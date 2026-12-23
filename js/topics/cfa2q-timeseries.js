/* CFA Level II · Quantitative Methods · Time-Series Analysis
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, button, bars, table, F, FP, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, MUTED, linspace, rng, normal, mols, mean, sdev } = KT.tools;
  const panes = f => { const a = document.createElement('div'), b = document.createElement('div'); f.plot.replaceChildren(a, b); return [a, b]; };
  const dw = e => e.slice(1).reduce((s, v, i) => s + (v - e[i]) ** 2, 0) / e.reduce((s, v) => s + v * v, 0);
  const acf = (e, k) => { const m = mean(e); let a = 0, b = 0; e.forEach((v, i) => { b += (v - m) ** 2; if (i >= k) a += (v - m) * (e[i - k] - m); }); return a / b; };
  const df = x => { const d = x.slice(1).map((v, i) => v - x[i]), m = mols(x.slice(0, -1).map(v => [v]), d); return { g: m.b[1], t: m.t[1] }; };

  function vizTrend(root) {
    const f = frame(root, 'Constant amount or constant rate?', 'Forty quarters of sales. A line is fitted to the sales, and another one to their logarithm. Look at the residuals of the linear trend on the lower chart.');
    const g = slider(f.ctr, { label: 'Growth per quarter', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Random deviation', min: 0.01, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    const R = rng(3), E = Array.from({ length: 40 }, () => normal(R));
    function upd() {
      const t = E.map((_, i) => i + 1), y = t.map((k, i) => 50 * Math.exp(g.value * k + s.value * E[i])), a = mols(t.map(k => [k]), y), b = mols(t.map(k => [k]), y.map(Math.log)), [A, B] = panes(f), hi = Math.max(...y, Math.exp(b.b[0] + b.b[1] * 44)) * 1.05, ex = v => Math.exp(b.b[0] + b.b[1] * v), M = Math.max(...a.e.map(Math.abs)) * 1.1;
      draw(A, { height: 220, autoFit: false, x: { domain: [1, 44], label: 'Quarter', format: n0 }, y: { domain: [Math.min(0, a.b[0] + a.b[1]), hi], label: 'Sales', format: n0 }, legend: [{ label: 'linear trend', color: C2 }, { label: 'log-linear trend', color: C3 }], series: [{ type: 'points', data: t.map((k, i) => [k, y[i]]), color: C1, r: 3.5 }, { type: 'line', data: [[1, a.b[0] + a.b[1]], [44, a.b[0] + 44 * a.b[1]]], color: C2, width: 2.5 }, { type: 'line', data: linspace(1, 44, 60).map(k => [k, ex(k)]), color: C3, width: 2.5 }] });
      draw(B, { height: 160, autoFit: false, x: { domain: [1, 44], label: 'Quarter', format: n0 }, y: { domain: [-M, M], label: 'Residual, linear', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: t.map((k, i) => [k, a.e[i]]), color: C2, width: 2 }] });
      f.out.innerHTML = `<span>DW of the linear trend: <b>${n2(dw(a.e))}</b></span><span>DW of the log-linear trend: <b>${n2(dw(b.e))}</b></span><span>Forecast for quarter 41: <b>${n0(a.b[0] + 41 * a.b[1])}</b> and <b>${n0(ex(41))}</b></span>`;
      explain(f.calc, [
        ['Linear trend: the same amount every quarter.', T`\hat y_{41} = ${F(a.b[0], 1)} + ${FP(a.b[1], 2)}\cdot 41 = ${F(a.b[0] + 41 * a.b[1], 1)}`],
        ['Log-linear trend: the same rate every quarter.', T`\ln\hat y_{41} = ${F(b.b[0], 3)} + ${FP(b.b[1], 4)}\cdot 41 = ${F(b.b[0] + 41 * b.b[1], 3)}`],
        ['Back from the logarithm:', T`\hat y_{41} = e^{${F(b.b[0] + 41 * b.b[1], 3)}} = ${F(ex(41), 1)}`],
        ['If the residuals of the linear trend are positive, then negative, then positive for a long time, the data are curved: the log-linear trend suits them better.', null],
      ]);
    }
    upd();
  }

  function vizAR(root) {
    const f = frame(root, 'How fast does it forget?', 'An AR(1) series, for example an inflation rate. On the right the forecast for twelve periods goes back to its long-term level.');
    const b1 = slider(f.ctr, { label: 'b₁: how much of the past remains', min: -0.8, max: 0.98, step: 0.02, value: 0.8, format: n2 }, upd);
    const b0 = slider(f.ctr, { label: 'b₀', min: 0, max: 2, step: 0.1, value: 0.6, format: n1 }, upd);
    const x0 = slider(f.ctr, { label: 'Value today', min: -2, max: 12, step: 0.5, value: 7, format: n1 }, upd);
    const R = rng(17), E = Array.from({ length: 60 }, () => 0.6 * normal(R));
    function upd() {
      const m = b0.value / (1 - b1.value), h = []; let v = m; for (let i = 0; i < 60; i++) { v = b0.value + b1.value * v + E[i]; h.push(v); }
      const sh = h.map((q, i) => [i - 59, q + (x0.value - h[59]) * Math.max(0, (i - 47) / 12)]), fc = [[0, x0.value]]; let z = x0.value; for (let k = 1; k <= 12; k++) { z = b0.value + b1.value * z; fc.push([k, z]); }
      const all = [...sh, ...fc].map(q => q[1]).concat(m), lo = Math.min(...all) - 0.5, hi = Math.max(...all) + 0.5, f1 = fc[1][1], f2 = fc[2][1];
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [-30, 12], label: 'Period (0 = today)', format: n0 }, y: { domain: [lo, hi], label: 'Value', format: KT.tools.an }, legend: [{ label: 'past', color: C1 }, { label: 'forecast', color: C2 }, { label: 'mean-reverting level', color: C3 }], series: [{ type: 'hline', value: m, color: C3 }, { type: 'vline', value: 0, color: MUTED }, { type: 'line', data: sh.filter(q => q[0] >= -30), color: C1, width: 2 }, { type: 'line', data: fc, color: C2, width: 3 }, { type: 'points', data: fc, color: C2, r: 3 }] });
      f.out.innerHTML = `<span>Mean-reverting level: <b>${n2(m)}</b></span><span>One period ahead: <b>${n2(f1)}</b></span><span>Two periods ahead: <b>${n2(f2)}</b></span>${b1.value > 0 && b1.value < 1 ? `<span>Half of the gap disappears in <b>${n1(Math.log(0.5) / Math.log(b1.value))}</b> periods</span>` : ''}`;
      explain(f.calc, [
        ['Mean-reverting level: where the next value is expected to equal the present one.', T`x = b_0 + b_1x\ \Rightarrow\ \frac{b_0}{1 - b_1} = \frac{${F(b0.value, 1)}}{1 - ${FP(b1.value, 2)}} = ${F(m, 2)}`],
        ['One step ahead:', T`\hat x_{t+1} = ${F(b0.value, 1)} + ${FP(b1.value, 2)}\cdot ${FP(x0.value, 1)} = ${F(f1, 3)}`],
        ['Two steps ahead (chain rule): in place of the unknown value we put its forecast.', T`\hat x_{t+2} = ${F(b0.value, 1)} + ${FP(b1.value, 2)}\cdot ${FP(f1, 3)} = ${F(f2, 3)}`],
        ['The further we go, the closer the forecast is to the long-term level, and the more uncertain it is.', null],
      ]);
    }
    upd();
  }

  function vizUnit(root) {
    const f = frame(root, 'Does it return, or just wander?', 'Series generated by the computer. If b₁ = 1, it is a random walk. Can the eye tell the difference? And the Dickey–Fuller test?');
    const b = slider(f.ctr, { label: 'True b₁', min: 0.5, max: 1, step: 0.01, value: 1, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Observations', min: 40, max: 500, step: 20, value: 160, format: n0 }, upd);
    let seed = 2; button(f, 'New series', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), x = []; let v = 0; for (let i = 0; i < n.value; i++) { v = b.value * v + normal(R); x.push(v); }
      const o = df(x), d = x.slice(1).map((q, i) => q - x[i]), [A, B] = panes(f), M = Math.max(...x.map(Math.abs)) * 1.1;
      draw(A, { height: 200, autoFit: false, x: { domain: [1, n.value], label: 'Period', format: n0 }, y: { domain: [-M, M], label: 'x', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: x.map((q, i) => [i + 1, q]), color: C1, width: 2 }] });
      draw(B, { height: 150, autoFit: false, x: { domain: [1, n.value], label: 'Period', format: n0 }, y: { domain: [-4, 4], label: 'First difference', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: d.map((q, i) => [i + 2, q]), color: C3, width: 1.5 }] });
      const rej = o.t < -2.88;
      f.out.innerHTML = `<span>Estimated g = b₁ − 1: <b>${n3(o.g)}</b></span><span>Dickey–Fuller statistic: <b>${n2(o.t)}</b> (critical about −2.88)</span><span>${rej ? 'We reject the unit root: covariance stationary' : 'We cannot reject the unit root: take first differences'}</span><span>${b.value === 1 ? (rej ? 'This is a false alarm' : 'Correct') : (rej ? 'Correct' : 'Wrong: the true b₁ is below 1, but the sample is too small to show it')}</span>`;
      explain(f.calc, [
        ['Subtract yesterday’s value from both sides of the AR(1) model:', T`x_t - x_{t-1} = b_0 + (b_1 - 1)x_{t-1} + \varepsilon_t = b_0 + g\,x_{t-1} + \varepsilon_t`],
        ['H₀: g = 0, that is b₁ = 1, there is a unit root. The estimate:', T`\hat g = ${F(o.g, 3)},\qquad t = ${F(o.t, 2)}`],
        ['The critical value is not the usual −1.65, but about −2.88, because under the null hypothesis the series is not stationary and the ordinary t-distribution does not apply.', null],
        ['The lower chart shows the first differences. They are stationary even if the series is a random walk.', null],
      ]);
    }
    upd();
  }

  function vizSeason(root) {
    const f = frame(root, 'December comes every year', 'Quarterly growth of a toy shop. First only the previous quarter is in the model, then also the same quarter of last year.');
    const a = slider(f.ctr, { label: 'Strength of the season', min: 0, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Seasonal lag in the model?', min: 0, max: 1, step: 1, value: 0, format: k => k ? 'yes' : 'no' }, upd);
    const R = rng(31), E = Array.from({ length: 84 }, () => 0.35 * normal(R));
    function upd() {
      const S = [-0.8, 0.1, -0.4, 1.1], x = []; E.forEach((e, i) => x.push(1 + a.value * S[i % 4] + 0.3 * ((x[i - 1] ?? 1) - 1 - a.value * S[(i + 3) % 4]) + e));
      const I = Array.from({ length: 80 }, (_, i) => i + 4), m = mols(I.map(i => s.value ? [x[i - 1], x[i - 4]] : [x[i - 1]]), I.map(i => x[i])), A = [1, 2, 3, 4].map(k => acf(m.e, k)), se = 1 / Math.sqrt(80), lim = 1.99 * se;
      draw(f.plot, { height: 240, autoFit: false, x: { domain: [0.4, 4.6], label: 'Lag, quarters', format: n0, ticks: [1, 2, 3, 4] }, y: { domain: [-1, 1], label: 'Autocorrelation of residuals', format: KT.tools.an }, legend: [{ label: 'limit of significance', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'hline', value: lim, color: C4 }, { type: 'hline', value: -lim, color: C4 }, ...A.map((v, i) => ({ type: 'segment', from: [i + 1, 0], to: [i + 1, v], color: Math.abs(v) > lim ? C2 : C1, width: 26 }))] });
      const last = x.length - 1, fc = m.b[0] + m.b[1] * x[last] + (s.value ? m.b[2] * x[last - 3] : 0);
      f.out.innerHTML = `<span>t at lag 4: <b>${n1(A[3] / se)}</b></span><span>R²: <b>${p0(m.r2)}</b></span><span>${Math.abs(A[3]) > lim ? '<b>Seasonality remained: the model is misspecified</b>' : 'No significant autocorrelation at lag 4'}</span><span>Forecast for the next quarter: <b>${n2(fc)}</b></span>`;
      explain(f.calc, [
        ['Standard error of every residual autocorrelation:', T`\frac{1}{\sqrt T} = \frac{1}{\sqrt{80}} = 0.112`],
        ['The one of the fourth lag:', T`t = \frac{${F(A[3], 3)}}{0.112} = ${F(A[3] / se, 2)}`],
        ['The estimated model:', s.value ? T`\hat x_t = ${F(m.b[0], 2)} + ${FP(m.b[1], 2)}x_{t-1} + ${FP(m.b[2], 2)}x_{t-4}` : T`\hat x_t = ${F(m.b[0], 2)} + ${FP(m.b[1], 2)}x_{t-1}`],
        ['The model with a seasonal lag is still called AR(1), not AR(2). With monthly data the seasonal lag is 12.', null],
      ]);
    }
    upd();
  }

  function vizArch(root) {
    const f = frame(root, 'Calm and storm', 'Errors of a return model. If a₁ is not zero, a large error is probably followed by a large one, of any sign. The orange line shows the predicted standard deviation.');
    const a1 = slider(f.ctr, { label: 'a₁', min: 0, max: 0.9, step: 0.05, value: 0.6, format: n2 }, upd);
    const e0 = slider(f.ctr, { label: 'Error today, %', min: 0, max: 8, step: 0.5, value: 4, format: n1 }, upd);
    const R = rng(23), Z = Array.from({ length: 160 }, () => normal(R));
    function upd() {
      const e = [], s = []; let p = 0; Z.forEach(z => { const v = 1 + a1.value * p * p; p = Math.sqrt(v) * z; s.push(Math.sqrt(v)); e.push(p); });
      const q = e.map(v => v * v), m = mols(q.slice(0, -1).map(v => [v]), q.slice(1)), M = Math.max(4, ...e.map(Math.abs)) * 1.08, V = 1 + a1.value * e0.value ** 2;
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [1, 160], label: 'Period', format: n0 }, y: { domain: [-M, M], label: 'Error, %', format: n0 }, legend: [{ label: 'error', color: C1 }, { label: 'predicted ±1 standard deviation', color: C4 }], series: [{ type: 'line', data: e.map((v, i) => [i + 1, v]), color: C1, width: 1.5 }, { type: 'line', data: s.map((v, i) => [i + 1, v]), color: C4, width: 2 }, { type: 'line', data: s.map((v, i) => [i + 1, -v]), color: C4, width: 2 }] });
      f.out.innerHTML = `<span>Estimated a₁: <b>${n2(m.b[1])}</b>, t = <b>${n1(m.t[1])}</b></span><span>${m.t[1] > 1.98 ? '<b>ARCH effect</b>' : 'No significant ARCH effect'}</span><span>Predicted standard deviation for tomorrow: <b>${n2(Math.sqrt(V))}%</b></span>`;
      explain(f.calc, [
        ['The squared residuals are regressed on their own previous value:', T`\hat\varepsilon_t^2 = ${F(m.b[0], 2)} + ${FP(m.b[1], 2)}\,\hat\varepsilon_{t-1}^2`],
        ['With the true parameters (a₀ = 1) the variance of tomorrow:', T`\hat\sigma_{t+1}^2 = 1 + ${F(a1.value, 2)}\cdot ${F(e0.value, 1)}^2 = ${F(V, 2)}`],
        ['Standard deviation:', T`\sqrt{${F(V, 2)}} = ${F(Math.sqrt(V), 2)}\%`],
        ['In the case of an ARCH effect the standard errors of the AR model are wrong; generalised least squares has to be used. The advantage: volatility becomes predictable.', null],
      ]);
    }
    upd();
  }

  function vizCoint(root) {
    const f = frame(root, 'Two drunks, or a drunk and a dog?', 'Two random walks. If there is no leash, any relationship between them is an illusion. If there is, they cannot get far from each other: they are cointegrated.');
    const k = slider(f.ctr, { label: 'Strength of the leash', min: 0, max: 0.6, step: 0.05, value: 0, format: n2 }, upd);
    let seed = 6; button(f, 'New pair', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), x = [20], y = [20]; for (let i = 1; i < 200; i++) { x.push(x[i - 1] + 0.5 * normal(R)); y.push(y[i - 1] + k.value * (x[i - 1] - y[i - 1]) + 0.5 * normal(R)); }
      const m = mols(x.map(v => [v]), y), o = df(m.e), al = [...x, ...y], bad = o.t > -3.37;
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [1, 200], label: 'Period', format: n0 }, y: { domain: [Math.min(...al) - 1, Math.max(...al) + 1], label: 'Value', format: n0 }, legend: [{ label: 'X', color: C1 }, { label: 'Y', color: C2 }], series: [{ type: 'line', data: x.map((v, i) => [i + 1, v]), color: C1, width: 2 }, { type: 'line', data: y.map((v, i) => [i + 1, v]), color: C2, width: 2 }] });
      f.out.innerHTML = `<span>R² = <b>${n2(m.r2)}</b>, t of the slope = <b>${n1(m.t[1])}</b></span><span>Dickey–Fuller on the residuals: <b>${n2(o.t)}</b> (Engle–Granger critical value about −3.37)</span><span>${bad ? '<b>Not proven to be cointegrated: do not believe the regression</b>' : 'Cointegrated: the regression may be used'}</span>`;
      explain(f.calc, [
        ['The regression as the program shows it:', T`\hat Y = ${F(m.b[0], 2)} + ${FP(m.b[1], 2)}X,\qquad R^2 = ${F(m.r2, 2)}`],
        ['Are the residuals stationary? Dickey–Fuller test with the critical values of Engle and Granger:', T`t = ${F(o.t, 2)}\ ${bad ? T`\gt` : T`\lt`}\ -3.37`],
        ['Press “New pair” a few times without a leash: the t of the slope is often huge, although the two series have nothing to do with each other. This is spurious regression.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2q/timeseries', level: 'II',
    kicker: 'CFA Level II · Quantitative Methods',
    title: 'Time-Series Analysis',
    lead: 'How high will sales be next quarter? The best starting point is often the past of the series itself. But a series with a past sets traps: it may wander without ever returning, repeat itself every year, or run beside another one by mere chance. This chapter shows how to find a model that really forecasts.',
    tex: T`x_t = \htmlClass{c-prem}{b_0} + \htmlClass{c-beta}{b_1}\,x_{t-1} + \varepsilon_t,\qquad \bar x = \frac{\htmlClass{c-prem}{b_0}}{1 - \htmlClass{c-beta}{b_1}}`,
    legend: [['c-beta', 'memory: how much of the last value remains'], ['c-prem', 'push in every period']],
    story: [
      ['ts-trend', '<path d="M12 54 C60 52 84 34 108 8" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 58 L108 20" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/>', 'Trend', 'Amount or rate?'],
      ['ts-ar', '<path d="M12 12 C30 12 34 34 60 38 S96 40 108 40" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 40 H108" stroke="currentColor" stroke-width="2" stroke-dasharray="5 5"/>', 'Autoregression', 'It returns to its mean'],
      ['ts-unit', '<path d="M12 40 L22 30 L30 36 L42 20 L52 26 L64 12 L74 22 L86 10 L98 18 L108 6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 54 H108" stroke="var(--hero-accent)" stroke-width="3"/>', 'Random walk', 'Unit root and differences'],
      ['ts-more', '<path d="M12 44 L24 44 L30 12 L36 44 L54 44 L60 12 L66 44 L84 44 L90 12 L96 44 H108" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Season, storm, pair', 'What else can be in it?'],
    ],
    secs: [
      ['ts-theory', 'Theory', 'Theory: what does the past know about the future?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Time series</b><p>Values of one variable at equal intervals.</p></div>
<div><b>Lag</b><p>Shift back in time: $x_{t-1}$ is the first lag.</p></div>
<div><b>Trend</b><p>Lasting direction of the series.</p></div>
<div><b>Autoregression (AR)</b><p>The series is explained by its own past.</p></div>
<div><b>Covariance stationary</b><p>Mean, variance and covariance with its own lags do not change over time.</p></div>
<div><b>Random walk</b><p>Tomorrow = today + surprise.</p></div>
<div><b>Unit root</b><p>The coefficient of the lagged value is exactly 1.</p></div>
<div><b>RMSE</b><p>Root mean squared error: typical size of the forecast errors.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1926 <b>George Udny Yule</b> gave a lecture with the title “Why do we sometimes get nonsense correlations between time series?” His example: between 1866 and 1911 the share of church marriages and mortality fell together in England, with a correlation of 0.95. Nobody thinks that weddings kill. Both simply changed slowly in one direction. A year later he invented autoregression to describe the cycles of sunspots. The solution of the nonsense correlation, cointegration, brought <b>Clive Granger</b> a Nobel Prize in 2003. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: first stationary, then everything else</h3>
<p>We can only learn from the past if the rules of the past still hold. This is what covariance stationarity says. If the mean or the variance wanders, then the average of the sample is the average of something that does not exist, and the t-tests are misleading. Therefore the first question about every series is not how it can be forecast, but whether it is stationary.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Constant and finite mean.</b> Otherwise there is nothing to return to.</p>
<p><b>2. Constant and finite variance.</b> Otherwise the confidence of the forecast changes without our noticing it.</p>
<p><b>3. Constant covariance at every lag.</b> The relationship of yesterday and today is the same as ten years ago.</p>
<p><b>4. The residuals have no memory.</b> If they do, something predictable has been left in them, and the model is incomplete.</p>
</div>
<p>Few economic series fulfil these in the long run. A longer sample is statistically more reliable, but it is more likely that the world has changed in it (rules, monetary policy, technology), and the coefficients are <b>unstable</b>.</p>`],
      ['ts-trend', 'Trend', 'Trend models', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Linear: the same amount every period</span>$$y_t = b_0 + b_1t + \varepsilon_t$$</div>
<div class="fcard"><span class="flabel">Log-linear: the same rate every period</span>$$\ln y_t = b_0 + b_1t + \varepsilon_t$$</div>
</div>
<viz trend>
<p><b>Which one?</b> Plot the data. If they are around a straight line evenly, linear. If they curve upwards (sales, prices, indexes), log-linear. <b>Limit of both:</b> if the residuals are serially correlated (Durbin–Watson far from 2), the trend model is not suitable, and the next step is autoregression.</p>`],
      ['ts-ar', 'Autoregression', 'Autoregressive models', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">AR(p): p lags</span>$$\footnotesize\begin{aligned}x_t = b_0 &+ b_1x_{t-1} + \dots\\ &+ b_px_{t-p} + \varepsilon_t\end{aligned}$$</div>
<div class="fcard"><span class="flabel">Mean-reverting level of AR(1)</span>$$\frac{b_0}{1 - b_1},\qquad |b_1| \lt 1$$</div>
<div class="fcard"><span class="flabel">Test of residual autocorrelation</span>$$t = \frac{r_k}{1/\sqrt T}$$</div>
</div>
<viz ar>
<h3>How many lags?</h3>
<ol class="steps">
<li><b>Estimate AR(1)</b></li>
<li><b>Autocorrelations of the residuals</b><p>For each lag, with the t-test above. The Durbin–Watson test is <b>not</b> valid here, because a lagged Y is among the variables.</p></li>
<li><b>Is one of them significant?</b><p>Add another lag, and start again. If none is, the model is well specified.</p></li>
</ol>
<h3>Which model forecasts better?</h3>
<p>An <b>in-sample</b> error shows how well the model describes the data from which it was estimated. The <b>out-of-sample</b> error shows how it performs on new data, and this is what matters. The model with the lower out-of-sample <b>RMSE</b> is chosen, even if it was worse in the sample.</p>
<div class="fcard">$$RMSE = \sqrt{\frac{1}{n}\sum(x_t - \hat x_t)^2}$$</div>
<table class="t"><tr><th>RMSE</th><th>In sample</th><th>Out of sample</th></tr>
<tr><td>AR(1)</td><td>2.31</td><td><b>2.48</b></td></tr>
<tr><td>AR(4)</td><td><b>1.94</b></td><td>3.10</td></tr></table>
<p>AR(4) learnt the noise too. We choose AR(1).</p>`],
      ['ts-unit', 'Random walk', 'Random walk and unit root', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Random walk</span>$$x_t = x_{t-1} + \varepsilon_t$$</div>
<div class="fcard"><span class="flabel">With drift</span>$$x_t = b_0 + x_{t-1} + \varepsilon_t$$</div>
<div class="fcard"><span class="flabel">First difference</span>$$y_t = x_t - x_{t-1}$$</div>
</div>
<p>With b₁ = 1 the mean-reverting level would be b₀/0: it does not exist. The variance grows with time without limit. Share prices and exchange rates are close to this: the best forecast of tomorrow’s price is today’s.</p>
<viz unit>
<div class="box key"><p>If there is a unit root, take the <b>first difference</b>, and build the AR model on that. For a random walk with drift the differences are b₀ + ε, whose mean-reverting level is b₀: stationary.</p></div>`],
      ['ts-more', 'Season, storm, pair', 'Seasonality, ARCH, cointegration', T`
<h3>Seasonality</h3>
<viz season>
<h3>ARCH: variance also has a memory</h3>
<p>Autoregressive conditional heteroskedasticity: the variance of today’s error depends on the size of yesterday’s.</p>
<div class="fcard">$$\hat\varepsilon_t^2 = a_0 + a_1\hat\varepsilon_{t-1}^2 + u_t,\qquad \hat\sigma_{t+1}^2 = \hat a_0 + \hat a_1\hat\varepsilon_t^2$$</div>
<viz arch>
<h3>Regression with two time series</h3>
<viz coint>
<table class="t"><tr><th>Unit root?</th><th>Can the regression be used?</th></tr>
<tr><td>neither has one</td><td>yes</td></tr>
<tr><td>only one has</td><td><b>no</b></td></tr>
<tr><td>both, not cointegrated</td><td><b>no</b> (spurious)</td></tr>
<tr><td>both, cointegrated</td><td>yes: it describes the long-term relationship</td></tr></table>`],
      ['ts-prac', 'In practice', 'How is it done in practice? Which model should I use?', T`
<ol class="steps">
<li><b>Purpose</b><p>Relationship with other variables: regression. Only the series itself: time-series model.</p></li>
<li><b>Plot</b><p>Is there a trend, season, or a break where the world changed? If there is a break, two separate models.</p></li>
<li><b>No season and no break: trend model</b><p>Linear or log-linear. Check the residuals with Durbin–Watson.</p></li>
<li><b>Serial correlation in the residuals: AR</b><p>First check stationarity. If not stationary: take the logarithm of an exponential trend, the first difference of a random walk.</p></li>
<li><b>AR(1), then the residuals</b><p>Add lags until no autocorrelation is left.</p></li>
<li><b>Season</b><p>Look at lag 4 (quarterly) or 12 (monthly). If significant, add it.</p></li>
<li><b>ARCH test</b><p>If there is an effect: generalised least squares.</p></li>
<li><b>Out-of-sample RMSE</b><p>The last word belongs to data that the model has not seen.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { trend: vizTrend, ar: vizAR, unit: vizUnit, season: vizSeason, arch: vizArch, coint: vizCoint },
    qa: [
      ['What does covariance stationary mean, and why is it needed?', 'The mean, the variance and the covariances with its own lagged values are finite and do not change over time. The least squares estimate of an autoregressive model is only valid in this case; otherwise the coefficients are biased and the tests are misleading. A random walk for example is not stationary, because it has no mean-reverting level and its variance grows with time. The first difference may help.', ['constant mean, variance, covariance', 'otherwise invalid inference', 'first difference']],
      ['Why is the Durbin–Watson test not used for an AR model?', 'Because a lagged value of the dependent variable is among the independent variables, and in this case the Durbin–Watson statistic is biased towards 2, so it would hide the problem. Instead, the autocorrelations of the residuals are calculated for each lag, and compared with their standard error of one divided by the square root of the sample size. If one is significant, the model lacks a lag.', ['lagged dependent variable', 'autocorrelations, 1/√T', 'add a lag']],
      ['How does the Dickey–Fuller test work?', 'Yesterday’s value is subtracted from both sides of the AR(1) model, so the change is regressed on the previous value. Its coefficient is g = b₁ − 1. The null hypothesis is that g = 0, that is there is a unit root; the alternative is that it is negative. The t-statistic is compared with special, larger critical values. If the null hypothesis is not rejected, the series is differenced.', ['g = b₁ − 1', 'null: unit root', 'special critical values']],
      ['What is an ARCH effect, and what is it good for?', 'The variance of the error of the present period depends on the squared error of the previous one, so calm and turbulent periods come in groups. It is tested by regressing the squared residuals on their lagged value. If the slope is significant, the standard errors of the model are not valid, and generalised least squares is needed. On the other hand, the variance of the next period can be forecast, which is useful in risk measurement and option pricing.', ['clusters of volatility', 'squared residuals', 'GLS', 'forecast of variance']],
      ['When may two series with unit roots be used in a regression?', 'If they are cointegrated: a common force ties them together, so that the difference from the long-term relationship is stationary. This is examined with a Dickey–Fuller test on the residuals of the regression, with the critical values of Engle and Granger. If there is no cointegration, the high R² and t-statistic are spurious. If only one has a unit root, they cannot be used either.', ['common force', 'residuals stationary', 'Engle–Granger', 'otherwise spurious']],
    ],
    probs: [
      ['Log-linear trend', 'ln(sales) = 3.20 + 0.025·t, estimated from 36 quarters. Forecast for quarter 38? By how many percent do sales grow a quarter?', [
        ['Logarithm', T`$$3.20 + 0.025\cdot 38 = 4.15$$`],
        ['Sales', T`$$e^{4.15} = 63.4$$`],
        ['Growth', T`$$e^{0.025} - 1 = 2.53\%$$`]]],
      ['Chain rule', 'AR(1): b₀ = 0.9, b₁ = 0.7, today’s value 5.0. Forecasts for one and two periods, mean-reverting level?', [
        ['One period', T`$$0.9 + 0.7\cdot 5.0 = 4.40$$`],
        ['Two periods', T`$$0.9 + 0.7\cdot 4.40 = 3.98$$`],
        ['Level', T`$$\frac{0.9}{1 - 0.7} = 3.0$$ We are above it, so the forecast falls.`]]],
      ['Is a lag missing?', 'T = 100. Residual autocorrelations of an AR(1) on quarterly data: 0.05; −0.11; 0.09; 0.42. Critical t: 1.98.', [
        ['Standard error', T`$$\frac{1}{\sqrt{100}} = 0.10$$`],
        ['t-values', '0.5; −1.1; 0.9; 4.2.'],
        ['Conclusion', 'The fourth is significant: seasonality. The value of four quarters earlier has to be included.']]],
      ['Seasonal forecast', 'Quarterly growth: x(t) = 0.4 + 0.2·x(t−1) + 0.7·x(t−4). The last four data (oldest first): 6.0; 1.0; 2.0; 3.0. Forecast for the next two quarters?', [
        ['Next quarter', T`$$0.4 + 0.2\cdot 3.0 + 0.7\cdot 6.0 = 5.2$$`],
        ['The one after that', T`$$0.4 + 0.2\cdot 5.2 + 0.7\cdot 1.0 = 2.14$$`]]],
      ['Dickey–Fuller', 'Change regressed on the previous value: g = −0.03, standard error 0.02, critical value −2.89. What about the series? What did b₁ turn out to be?', [
        ['Statistic', T`$$\frac{-0.03}{0.02} = -1.5 \gt -2.89$$ Unit root cannot be rejected.`],
        ['b₁', T`$$1 - 0.03 = 0.97$$`],
        ['Next step', 'First difference, then a new model.']]],
      ['ARCH', 'Squared residuals: a₀ = 0.8, a₁ = 0.35 (t = 4.1). Last residual −3.0. Predicted standard deviation?', [
        ['Is there an effect?', 'Yes, t = 4.1.'],
        ['Variance', T`$$0.8 + 0.35\cdot(-3)^2 = 3.95$$`],
        ['Standard deviation', T`$$\sqrt{3.95} = 1.99$$`]]],
    ],
    vignette: '<p><b>Case.</b> Iris Baum examines the monthly growth rate of card payments (%), 144 observations. Her AR(1): b₀ = 0.36 (standard error 0.10), b₁ = 0.55 (0.07). This month’s value: 1.4.</p><p>Residual autocorrelations: lag 1: 0.04; lag 2: −0.07; lag 3: 0.02; lag 12: 0.31. Squared residuals on their lagged value: a₁ = 0.05 (0.08). Dickey–Fuller statistic: −6.4 (critical value −2.88). Critical t: 1.98.</p>',
    mcq: [
      ['Mean-reverting level:', ['0.36', '0.65', '0.80'], 2, '0.36/0.45.'],
      ['Forecast for next month:', ['0.77', '1.13', '1.40'], 1, '0.36 + 0.55·1.4.'],
      ['Forecast for two months ahead:', ['0.98', '1.13', '0.80'], 0, '0.36 + 0.55·1.13 = 0.98.'],
      ['Based on the Dickey–Fuller test the series:', ['has a unit root', 'does not have a unit root', 'has to be differenced'], 1, '−6.4 < −2.88.'],
      ['Which residual autocorrelation is significant?', ['none', 'lag 2', 'lag 12'], 2, '0.31/(1/12) = 3.7.'],
      ['How should Baum improve the model?', ['include the value of 12 months earlier', 'take the first difference', 'use a log-linear trend'], 0, 'Seasonal lag.'],
      ['ARCH effect:', ['there is none that is significant', 'there is one', 'cannot be judged without DW'], 0, 't = 0.6.'],
      ['Testing the residuals of the AR model with Durbin–Watson:', ['is suitable', 'is not suitable', 'is only suitable for monthly data'], 1, 'Lagged dependent variable.'],
      ['Two models: A has an in-sample RMSE of 1.2 and out-of-sample 1.9; B has 1.4 and 1.6. For forecasting:', ['A', 'B', 'equal'], 1, 'Out of sample counts.'],
      ['Best forecast of a random walk without drift for next year:', ['its long-term average', 'its present value', 'zero'], 1, 'All future changes have an expected value of zero, so the last value is the best forecast for every horizon.'],
      ['X has a unit root, Y does not. Regressing Y on X:', ['is allowed', 'is not reliable', 'is allowed if R² is high'], 1, 'If only one of the two series has a unit root, the error term cannot be stationary. The t-statistics are then misleading.'],
      ['Sales curve upwards on the chart, their growth rate is steady. Suitable:', ['linear trend', 'log-linear trend', 'ARCH(1)'], 1, 'Constant percentage growth gives an exponential curve, whose logarithm is a straight line.'],
    ],
    sum: {
      formulas: [['constant rate of growth', T`$\ln y_t = b_0 + b_1t$`, 'convert back with e'], ['long-term level', T`$b_0/(1 - b_1)$`, 'only if |b₁| < 1'], ['is a lag missing?', T`$t = r_k\sqrt T$`, 'not Durbin–Watson'], ['unit root', T`$\Delta x_t = b_0 + g\,x_{t-1}$, H₀: g = 0`, 'special critical value'], ['which one forecasts better', T`$RMSE$`, 'out of sample'], ['volatility for tomorrow', T`$\hat a_0 + \hat a_1\hat\varepsilon_t^2$`, 'square root at the end']],
      mistakes: [['Rejecting H₀ of Dickey–Fuller = unit root.', 'On the contrary: no unit root.'], ['Seasonal lag = AR(2).', 'AR(1) with a seasonal lag.'], ['Two trending series, high R²: relationship.', 'Check cointegration.'], ['Leaving the forecast in logarithm.', 'Raise e to its power.']],
      terms: [['covariance stationary', 'stable mean, variance and covariances'], ['chain rule of forecasting', 'the forecast is fed back as input'], ['unit root', 'coefficient of the lagged value is 1'], ['first differencing', 'modelling changes instead of levels'], ['ARCH', 'today’s variance depends on yesterday’s squared error'], ['cointegration', 'two wandering series with a stable relationship']],
      goals: [['Trend models and their limits', '<a href="#ts-trend">Part 1</a>, P1'], ['Stationarity, AR models, forecasts, mean reversion, RMSE', '<a href="#ts-ar">Part 2</a>, T1–T2, P2–P3'], ['Random walk, unit root, differencing', '<a href="#ts-unit">Part 3</a>, T3, P5'], ['Seasonality, ARCH, two series', '<a href="#ts-more">Part 4</a>, T4–T5, P3–P4, P6'], ['Choosing a model', '<a href="#ts-prac">In practice</a>']],
      note: 'The same in 2026 and in 2027. Related: <a href="#/cfa2q/diagnostics">Regression Diagnostics</a> (serial correlation, heteroskedasticity).',
    },
    defs: { xt: ['Value of the series in period t', ''], x1: ['Lagged value', 'Value of the previous period.'], b0: ['Intercept', ''], b1: ['Lag coefficient', 'How much of the previous value remains.'], e: ['Error of period t', ''], T: ['Number of observations', ''], r: ['Autocorrelation of residuals at lag k', ''], g: ['g = b₁ − 1', 'Zero if there is a unit root.'], a: ['ARCH coefficients', ''], s: ['Predicted variance', ''], RM: ['Root mean squared error', 'Typical forecast error.'], y: ['Dependent variable in period t', ''] },
    symbols: [['x_{t-1}', 'x1'], [/\\hat x_t(?![A-Za-z])/, 'xt'], [/(?<![A-Za-z\\ ])x_t/, 'xt'], ['b_0', 'b0'], ['b_1', 'b1'], [T`\varepsilon_t`, 'e'], ['r_k', 'r'], ['RMSE', 'RM'], [/\\hat a_[01]|(?<![A-Za-z\\])a_[01]/, 'a'], [T`\hat\sigma_{t+1}^2`, 's'], ['y_t', 'y']],
    terms: [['Durbin–Watson', 'Test of serial correlation; 2 means there is none.'], ['generalised least squares', 'Estimation that takes into account the changing variance or correlation of errors.'], ['Engle–Granger', 'Test of cointegration with its own critical values.'], ['drift', 'Constant average step of a random walk.'], ['spurious', 'Only apparent, caused by common trends and not by a real relationship.']],
  });
})();
