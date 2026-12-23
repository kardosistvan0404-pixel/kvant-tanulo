/* CAIA Level I · Introduction and Tools · Measures of Risk and Performance
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, normPdf, normCdf, normInv, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s2 = sp(n2), days = v => n0(v) + ' days';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });
  const avg = a => a.reduce((s, x) => s + x, 0) / a.length;

  function vizSemi(root) {
    const f = frame(root, 'Only the bad side counts', 'Ten monthly returns. Red: below the threshold, only these enter the downside measures.');
    const t = slider(f.ctr, { label: 'Target return a month', min: -0.03, max: 0.03, step: 0.0025, value: 0.005, format: h2 }, upd);
    const x = slider(f.ctr, { label: 'Best month', min: 0.02, max: 0.2, step: 0.01, value: 0.09, format: h0 }, upd);
    function upd() {
      const R = [0.02, -0.03, 0.01, 0.04, -0.05, x.value, 0, 0.02, -0.01, 0.03], m = avg(R), sd = Math.sqrt(R.reduce((s, r) => s + (r - m) ** 2, 0) / 9), low = c => R.filter(r => r < c), ss = c => low(c).reduce((s, r) => s + (r - c) ** 2, 0), semi = Math.sqrt(ss(m) / 10), vol = Math.sqrt(ss(m) / Math.max(1, low(m).length)), ts = Math.sqrt(ss(t.value) / 10);
      f.plot.innerHTML = bars(R.map((r, i) => ({ label: 'Month ' + (i + 1), ...mid(r, 240), color: r < t.value ? C2 : C1, text: h0(r) })));
      f.out.innerHTML = `<span>Volatility <b>${p2(sd)}</b></span><span>Semistandard deviation <b>${p2(semi)}</b></span><span>Semivolatility <b>${p2(vol)}</b></span><span>Relative to target <b>${p2(ts)}</b></span>`;
      explain(f.calc, [
        [`Mean, and the ${low(m).length} months below it:`, T`\bar{R} = ${P(m, 2)},\quad \sum_{R \lt \bar{R}}(R - \bar{R})^2 = ${F(ss(m), 5)}`],
        ['Semistandard deviation: divided by all ten months', T`\sqrt{${F(ss(m), 5)}/10} = ${P(semi, 2)}`],
        ['Semivolatility: divided only by the months below the mean', T`\sqrt{${F(ss(m), 5)}/${low(m).length}} = ${P(vol, 2)}`],
        ['With the target as the threshold (downside deviation):', T`\sqrt{${F(ss(t.value), 5)}/10} = ${P(ts, 2)}`],
        ['Raise the best month: volatility punishes it, the target measure does not react at all.', null],
      ]);
    }
    upd();
  }

  function vizDd(root) {
    const f = frame(root, 'Drawdown, and how often we look', 'Simulated daily values for three years. The same path observed at rarer intervals.');
    const v = slider(f.ctr, { label: 'Yearly volatility', min: 0.05, max: 0.5, step: 0.01, value: 0.22, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Observed every', min: 1, max: 63, step: 1, value: 21, format: days }, upd);
    let seed = 11; button(f, 'New random run', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), V = [100]; for (let i = 1; i <= 756; i++) V.push(V[i - 1] * Math.exp((0.06 - v.value ** 2 / 2) / 252 + v.value / Math.sqrt(252) * normal(R)));
      const dd = a => { let h = -1, H = 0, w = [0, 0, 0]; a.forEach(([i, x]) => { if (x > h) { h = x; H = i; } if (1 - x / h > w[0]) w = [1 - x / h, H, i]; }); return w; }, all = V.map((x, i) => [i, x]), ob = all.filter(q => q[0] % k.value === 0), A = dd(all), B = dd(ob), ys = V;
      draw(f.plot, { height: 210, x: { domain: [0, 756], label: 'Trading days', format: n0 }, y: { domain: [Math.min(...ys) * 0.95, Math.max(...ys) * 1.03], label: 'Value', format: n0 }, legend: [{ label: 'daily', color: C1 }, { label: 'observed', color: C4 }], series: [{ type: 'line', data: all, color: C1, width: 1.5 }, { type: 'line', data: ob, color: C4, width: 2.5 }, ...(A[0] ? [{ type: 'line', data: [[A[1], V[A[1]]], [A[2], V[A[2]]]], color: C2, width: 2 }] : [])] });
      f.out.innerHTML = `<span>Maximum drawdown, daily: <b>${p1(A[0])}</b></span><span>With rarer observation: <b>${p1(B[0])}</b></span><span>Recovery requires <b>${h1(1 / (1 - A[0]) - 1)}</b></span>`;
      explain(f.calc, [
        ['Peak and later lowest point:', T`${F(V[A[1]], 1)}\to ${F(V[A[2]], 1)}`],
        ['Drawdown:', T`1 - \frac{${F(V[A[2]], 1)}}{${F(V[A[1]], 1)}} = ${P(A[0], 1)}`],
        ['Gain needed to return to the peak:', T`\frac{1}{1 - ${F(A[0], 3)}} - 1 = ${P(1 / (1 - A[0]) - 1, 1)}`],
        ['Quarterly valued funds seem to have smaller drawdowns simply because the worst days fall between two valuations.', null],
      ]);
    }
    upd();
  }

  function vizVar(root) {
    const f = frame(root, 'Value at risk with a normal distribution', 'Position of 10 million, expected return taken as zero.');
    const s = slider(f.ctr, { label: 'Daily volatility', min: 0.002, max: 0.05, step: 0.001, value: 0.012, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Horizon', min: 1, max: 60, step: 1, value: 10, format: days }, upd);
    const c = slider(f.ctr, { label: 'Confidence', min: 0.9, max: 0.995, step: 0.005, value: 0.99, format: p1 }, upd);
    function upd() {
      const S = s.value * Math.sqrt(d.value) * 10, z = normInv(c.value), v = z * S, cv = S * normPdf(z) / (1 - c.value), g = x => normPdf(x / S) / S, X = linspace(-4 * S, 4 * S, 160), X2 = linspace(-4 * S, -v, 50);
      draw(f.plot, { height: 210, x: { domain: [-4 * S, 4 * S], label: 'Gain or loss (million)', format: n1 }, y: { domain: [0, g(0) * 1.08], label: 'Density', format: n2 }, series: [{ type: 'area', data: X2.map(x => [x, g(x)]), base: 0, color: C2 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'vline', value: -v, color: C2 }, { type: 'vline', value: -cv, color: C5 }] });
      f.out.innerHTML = `<span>VaR: <b>${n2(v)} million</b></span><span>Average loss beyond it (CVaR): <b>${n2(cv)} million</b></span>`;
      explain(f.calc, [
        ['Number of standard deviations at this confidence:', T`N = ${F(z, 2)}`],
        ['VaR:', T`N\cdot\sigma\cdot\sqrt{\text{days}}\cdot\text{value} = ${F(z, 2)}\cdot ${P(s.value, 1)}\cdot\sqrt{${d.value}}\cdot 10 = ${F(v, 2)}`],
        ['Conditional VaR for the normal distribution:', T`\frac{\varphi(${F(z, 2)})}{${F(1 - c.value, 3)}}\cdot ${F(S, 3)} = ${F(cv, 2)}`],
        ['VaR is not the largest loss: with the given probability it will be exceeded, and it does not tell by how much.', null],
      ]);
    }
    upd();
  }

  function vizTrap(root) {
    const f = frame(root, 'VaR can be blind', 'A fund sells disaster insurance: it nearly always earns 2, but loses a large sum with small probability.');
    const p = slider(f.ctr, { label: 'Probability of disaster', min: 0.002, max: 0.08, step: 0.002, value: 0.018, format: p1 }, upd);
    const L = slider(f.ctr, { label: 'Loss in a disaster', min: 10, max: 150, step: 5, value: 80, format: n0 }, upd);
    function upd() {
      const lv = [0.9, 0.95, 0.975, 0.99, 0.995], va = c => p.value > 1 - c ? L.value : -2, cv = c => { const q = 1 - c; return p.value >= q ? L.value : (p.value * L.value - (q - p.value) * 2) / q; };
      f.plot.innerHTML = table(['Confidence', 'VaR', 'CVaR'], lv.map(c => [p1(c), va(c) > 0 ? n0(va(c)) : '−2 (a gain)', n1(cv(c))]), lv.map((c, i) => va(c) > 0 ? i : -1).filter(i => i >= 0));
      f.out.innerHTML = `<span>Expected result: <b>${s2(2 * (1 - p.value) - L.value * p.value)}</b></span><span>VaR jumps at a confidence of <b>${p1(1 - p.value)}</b></span>`;
      explain(f.calc, [
        ['Below this confidence level VaR does not see the danger:', T`1 - ${F(p.value, 3)} = ${P(1 - p.value, 1)}`],
        ['CVaR at 95% averages the worst 5%:', p.value >= 0.05 ? T`\text{all of it is disaster: } ${L.value}` : T`\frac{${F(p.value, 3)}\cdot ${L.value} - ${F(0.05 - p.value, 3)}\cdot 2}{0.05} = ${F(cv(0.95), 1)}`],
        ['Two funds with the same VaR may be entirely different beyond it. That is why several confidence levels and CVaR should be looked at.', null],
      ]);
    }
    upd();
  }

  function vizAgg(root) {
    const f = frame(root, 'May two VaR figures be added?', 'Two normally distributed positions.');
    const a = slider(f.ctr, { label: 'VaR of the first', min: 0, max: 200, step: 5, value: 90, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'VaR of the second', min: 0, max: 200, step: 5, value: 120, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -1, max: 1, step: 0.05, value: 0.2, format: s2 }, upd);
    function upd() {
      const g = q => Math.sqrt(Math.max(0, a.value ** 2 + b.value ** 2 + 2 * q * a.value * b.value)), X = linspace(-1, 1, 80);
      draw(f.plot, { height: 200, x: { domain: [-1, 1], label: 'Correlation', format: n1 }, y: { domain: [0, Math.max(10, a.value + b.value) * 1.08], label: 'VaR together', format: n0 }, series: [{ type: 'hline', value: a.value + b.value, color: MUTED }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, g(r.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Together: <b>${n1(g(r.value))}</b></span><span>Simple sum: <b>${n0(a.value + b.value)}</b></span><span>Diversification: <b>${n1(a.value + b.value - g(r.value))}</b></span>`;
      explain(f.calc, [
        ['As with standard deviations:', T`\sqrt{${a.value}^2 + ${b.value}^2 + 2\cdot(${F(r.value, 2)})\cdot ${a.value}\cdot ${b.value}} = ${F(g(r.value), 1)}`],
        ['Addition is right only with perfect correlation: it assumes that the worst day is the same for everyone.', null],
        ['In a crisis correlations rise, and the true figure moves towards the simple sum.', null],
      ]);
    }
    upd();
  }

  function vizRatio(root) {
    const f = frame(root, 'One fund, six verdicts', 'Riskless rate 3%, market 8% with 16% volatility. Reference fund: 9% return, 14% volatility, beta 0.7.');
    const r = slider(f.ctr, { label: 'Return of our fund', min: -0.05, max: 0.25, step: 0.005, value: 0.08, format: h1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.02, max: 0.4, step: 0.01, value: 0.09, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Beta', min: 0.1, max: 2, step: 0.05, value: 0.4, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Downside deviation (target 3%)', min: 0.02, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    function upd() {
      const m = (R, S, B, D) => { const te = Math.sqrt(Math.max(1e-6, S * S + 0.0256 - 2 * B * 0.0256)); return [(R - 0.03) / S, (R - 0.03) / B, (R - 0.03) / D, (R - 0.08) / te, R - 0.03 - B * 0.05, 0.03 + (R - 0.03) / S * 0.16]; }, X = m(r.value, s.value, b.value, d.value), Y = m(0.09, 0.14, 0.7, 0.09), nm = ['Sharpe', 'Treynor', 'Sortino', 'Information ratio', 'Jensen’s alpha', 'M²'], fm = [n2, h1, n2, n2, h1, h1];
      f.plot.innerHTML = table(['Measure', 'Our fund', 'Reference', 'Better'], nm.map((q, i) => [q, fm[i](X[i]), fm[i](Y[i]), Math.abs(X[i] - Y[i]) < 1e-9 ? 'equal' : X[i] > Y[i] ? 'ours' : 'reference']));
      const w = X.filter((x, i) => x > Y[i] + 1e-9).length; f.out.innerHTML = `<span>Our fund wins by <b>${w} of 6</b> measures</span>${b.value * 0.16 > s.value + 1e-9 ? '<span>Such a beta is not possible with this volatility (correlation above 1)</span>' : ''}`;
      explain(f.calc, [
        ['Sharpe:', T`\frac{${P(r.value, 1)} - 3\%}{${P(s.value, 0)}} = ${F(X[0], 2)}`],
        ['Treynor:', T`\frac{${P(r.value, 1)} - 3\%}{${F(b.value, 2)}} = ${P(X[1], 1)}`],
        ['Jensen’s alpha:', T`${P(r.value, 1)} - [3\% + ${F(b.value, 2)}\cdot 5\%] = ${P(X[4], 1)}`],
        ['M²: what return would it have at the risk of the market?', T`3\% + ${F(X[0], 3)}\cdot 16\% = ${P(X[5], 1)}`],
        ['Which is decisive? For a complete portfolio Sharpe and M²; for a small part of a diversified portfolio Treynor and alpha.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'The Sharpe ratio depends on the unit of time', 'Yearly figures; returns independent over time, no compounding.');
    const e = slider(f.ctr, { label: 'Yearly excess return', min: 0.01, max: 0.2, step: 0.005, value: 0.06, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Yearly volatility', min: 0.02, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const U = [['Yearly', 1], ['Quarterly', 4], ['Monthly', 12], ['Daily', 252]];
      f.plot.innerHTML = table(['Unit', 'Excess return', 'Volatility', 'Sharpe', 'Treynor (beta 0.5)'], U.map(([n, k]) => [n, p2(e.value / k), p2(s.value / Math.sqrt(k)), n3(e.value / s.value / Math.sqrt(k)), p2(e.value / k / 0.5)]));
      f.out.innerHTML = `<span>Yearly Sharpe: <b>${n2(e.value / s.value)}</b></span><span>The same fund monthly: <b>${n2(e.value / s.value / Math.sqrt(12))}</b></span>`;
      explain(f.calc, [
        ['Return falls in proportion to time, volatility only to its square root:', T`\frac{${P(e.value, 1)}/12}{${P(s.value, 0)}/\sqrt{12}} = \frac{${F(e.value / s.value, 2)}}{\sqrt{12}} = ${F(e.value / s.value / Math.sqrt(12), 3)}`],
        ['Treynor falls in full proportion to time, since beta does not depend on it.', null],
        ['So only ratios with the same unit may be compared. Usual: everything converted to yearly.', null],
      ]);
    }
    upd();
  }

  function vizGame(root) {
    const f = frame(root, 'How can a Sharpe ratio be beautified?', 'A passive portfolio (8% return, 15% volatility, riskless 3%), on which calls are sold above a limit; the premium is paid out evenly.');
    const k = slider(f.ctr, { label: 'Upper limit of yearly return', min: 0.05, max: 0.6, step: 0.01, value: 0.15, format: h0 }, upd);
    const p = slider(f.ctr, { label: 'Premium compared with fair value', min: 0.8, max: 1.3, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      const X = linspace(0.08 - 0.9, 0.08 + 0.9, 3000), dx = X[1] - X[0], w = X.map(x => normPdf((x - 0.08) / 0.15) / 0.15 * dx), q = X.map(x => normPdf((x - 0.03) / 0.15) / 0.15 * dx), pr = p.value * X.reduce((s, x, i) => s + q[i] * Math.max(0, x - k.value), 0), y = X.map(x => Math.min(x, k.value) + pr), m = y.reduce((s, v, i) => s + w[i] * v, 0), sd = Math.sqrt(y.reduce((s, v, i) => s + w[i] * (v - m) ** 2, 0)), sk = y.reduce((s, v, i) => s + w[i] * (v - m) ** 3, 0) / sd ** 3, sh = (m - 0.03) / sd, Z = linspace(-0.4, 0.6, 100);
      draw(f.plot, { height: 200, x: { domain: [-0.4, 0.6], label: 'Return of the passive portfolio', format: p0 }, y: { domain: [-0.4, 0.6], label: 'Return with sold calls', format: p0 }, series: [{ type: 'line', data: Z.map(z => [z, z]), color: MUTED, dash: true }, { type: 'line', data: Z.map(z => [z, Math.min(z, k.value) + pr]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Sharpe: <b>${n2(sh)}</b> (original 0.33)</span><span>Expected return <b>${p1(m)}</b>, volatility <b>${p1(sd)}</b></span><span>Skewness <b>${s2(sk)}</b></span>`;
      explain(f.calc, [
        ['Premium received:', T`${P(pr, 2)}`],
        ['Sharpe ratio:', T`\frac{${P(m, 2)} - 3\%}{${P(sd, 2)}} = ${F(sh, 3)}`],
        ['Dispersion on the good side disappears, and the ratio looks better, even though there was no skill and the losses are all still there. The trace is negative skewness.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1in/measures', level: 'C1',
    kicker: 'CAIA Level I · Introduction and Tools',
    title: 'Measures of Risk and Performance',
    lead: 'One number for risk, one for performance: everybody wants it, and nobody can give a perfect one. We go through downside measures, drawdown and value at risk, then the ratios, and see which question each answers, and how it can be deceived.',
    tex: T`VaR = \htmlClass{c-beta}{N}\cdot\sigma\cdot\sqrt{\text{days}}\cdot\htmlClass{c-prem}{\text{value}}`,
    legend: [['c-beta', 'standard deviations for the confidence level'], ['c-prem', 'size of the position']],
    story: [
      ['me-down', '<path d="M8 56 C40 56 46 12 62 12 C78 12 84 56 112 56" fill="none" stroke="currentColor" stroke-width="4"/><path d="M10 56 C34 56 44 34 50 24 V56 Z" fill="var(--hero-accent)"/>', 'Downside risk', 'Semideviation, tracking error, drawdown'],
      ['me-var', '<path d="M8 56 H112 M30 56 V10" stroke="currentColor" stroke-width="4"/><path d="M34 54 C56 50 60 14 74 14 C88 14 90 50 110 54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 54 L26 46" stroke="var(--hero-accent)" stroke-width="6"/>', 'Value at risk', 'Estimation and its blind spots'],
      ['me-ratio', '<path d="M12 32 H108" stroke="var(--hero-accent)" stroke-width="5"/><path d="M24 20 H96" stroke="currentColor" stroke-width="6"/><path d="M34 46 H86" stroke="currentColor" stroke-width="6"/>', 'Ratios', 'Sharpe, Treynor, Sortino, information'],
      ['me-other', '<path d="M12 54 L108 18" stroke="currentColor" stroke-width="4"/><path d="M12 40 L108 6" stroke="var(--hero-accent)" stroke-width="5"/>', 'Measured in return', 'Alpha, M², benchmarks'],
    ],
    secs: [
      ['me-theory', 'Theory', 'Theory: one number, many questions', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Volatility</b><p>Standard deviation of returns, in both directions.</p></div>
<div><b>Downside deviation</b><p>Dispersion only below a threshold.</p></div>
<div><b>Drawdown</b><p>Fall from the previous peak.</p></div>
<div><b>Tracking error</b><p>Standard deviation of the difference from the benchmark.</p></div>
<div><b>Value at risk (VaR)</b><p>Loss not exceeded with the given probability.</p></div>
<div><b>Conditional VaR</b><p>Average of the losses beyond VaR.</p></div>
<div><b>Sharpe ratio</b><p>Excess return per unit of volatility.</p></div>
<div><b>Jensen’s alpha</b><p>Return above the reward for beta.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Harry Markowitz</b> already mentioned semivariance in 1959, but found variance easier to compute. Performance ratios were born one after the other: <b>Jack Treynor</b> 1965, <b>William Sharpe</b> 1966, <b>Michael Jensen</b> 1968. Value at risk became widespread at J.P. Morgan: according to the story, chairman <b>Dennis Weatherstone</b> wanted one page every day at a quarter past four, showing how much the bank might lose by the next day. M² bears the name of <b>Franco Modigliani</b> and his granddaughter <b>Leah Modigliani</b> (1997). <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Every measure answers <b>one</b> question. What is the usual fluctuation (volatility)? How bad was the worst period (drawdown)? How bad is a bad day (VaR)? How much did we get for the risk (ratios)? A wrong decision usually follows not from a miscalculated number, but from the right answer to another question.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Returns are normal.</b> Then volatility tells everything. If not, two funds with equal volatility may differ in danger.</p>
<p><b>2. Values are true and frequent.</b> Appraised values hide both volatility and drawdown.</p>
<p><b>3. Returns are independent over time.</b> The square-root rule in VaR and in Sharpe requires it.</p>
<p><b>4. The benchmark fits the risk.</b> With a wrong one, alpha and the information ratio measure the mismatch.</p>
</div>`],
      ['me-down', 'Downside', 'Risk measures beside volatility', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Semivariance ($T$: every observation)</span>$$\small \frac{1}{T}\sum_{R_t \lt \bar{R}}(R_t - \bar{R})^2$$</div><div class="fcard"><span class="flabel">Semivolatility ($T^*$: only those below)</span>$$\small \sqrt{\frac{1}{T^*}\sum_{R_t \lt \bar{R}}(R_t - \bar{R})^2}$$</div></div>
<viz semi>
<table class="t"><tr><th>Measure</th><th>Threshold</th><th>Name of its square root</th></tr>
<tr><td>Semivariance</td><td>mean</td><td>semistandard deviation</td></tr>
<tr><td>Target semivariance</td><td>target return of the investor</td><td>target semistandard (downside) deviation</td></tr></table>
<p><b>Shortfall risk</b> is even simpler: the probability that return falls below the target.</p>
<h3>Tracking error</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">With the average deviation removed</span>$$\small TE = \sqrt{\frac{1}{T-1}\sum_t (R_t - R_{B,t} - \bar{A})^2}$$</div></div>
<p>If a fund beats its index by exactly 1% every month, its tracking error is zero: this measure is about irregularity, not about deviation. In everyday use the word sometimes also means the average deviation itself; always ask which.</p>
<h3>Drawdown</h3>
<viz dd>
<p>Clients leave not because of volatility but because of drawdown. In contracts it is often a limit: for example at −20% the fund is wound up.</p>`],
      ['me-var', 'VaR', 'Value at risk', T`
<viz var>
<p>Always three data belong together: amount, horizon, confidence. “VaR is 3 million” means nothing alone.</p>
<h3>Ways of estimation</h3>
<table class="t"><tr><th>Method</th><th>How?</th><th>Weakness</th></tr>
<tr><td>Parametric</td><td>from volatility and the normal distribution; for options with delta (and gamma)</td><td>fat tails</td></tr>
<tr><td>Historical</td><td>percentile of past returns</td><td>the past must be long and similar to the present</td></tr>
<tr><td>Monte Carlo</td><td>many simulated futures</td><td>model error; labour</td></tr></table>
<p><b>Volatility</b> comes from past data (with GARCH, giving more weight to recent ones) or from option prices (implied volatility, for example the VIX index). <b>Fat tails</b> can be handled in two ways: with another distribution (Student’s t, mixtures), or simply with a larger multiplier, for example 3 instead of 2.33 at 99%.</p>
<viz trap>
<viz agg>
<p>More: <a href="#/cfa2pm/var">Measuring and Managing Market Risk</a>.</p>`],
      ['me-ratio', 'Ratios', 'Return-to-risk ratios', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Sharpe</span>$$\frac{E(R_p) - R_f}{\sigma_p}$$</div><div class="fcard"><span class="flabel">Treynor</span>$$\frac{E(R_p) - R_f}{\beta_p}$$</div><div class="fcard"><span class="flabel">Sortino</span>$$\frac{E(R_p) - R_T}{TSSD}$$</div><div class="fcard"><span class="flabel">Information ratio</span>$$\frac{E(R_p) - R_B}{TE}$$</div></div>
<viz ratio>
<table class="t"><tr><th>Ratio</th><th>When does it fit?</th><th>Caution</th></tr>
<tr><td>Sharpe</td><td>for the entire portfolio</td><td>ignores diversification; can be manipulated with options</td></tr>
<tr><td>Treynor</td><td>for part of a well-diversified portfolio</td><td>blind to idiosyncratic risk</td></tr>
<tr><td>Sortino</td><td>for skewed returns</td><td>different targets cannot be compared</td></tr>
<tr><td>Information</td><td>for active managers</td><td>depends on the benchmark</td></tr>
<tr><td>Return on VaR</td><td>for similar distributions</td><td>inherits the errors of VaR</td></tr></table>
<viz stime>
<viz game>`],
      ['me-other', 'In return', 'Performance measured in return, and benchmarks', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Jensen’s alpha</span>$$\small \alpha_p = E(R_p) - R_f - \beta_p[E(R_m) - R_f]$$</div><div class="fcard"><span class="flabel">M²</span>$$\small R_f + \frac{\sigma_m}{\sigma_p}[E(R_p) - R_f]$$</div></div>
<p><b>M²</b> ranks funds in the same order as the Sharpe ratio, but is easier to understand: by mixing with the riskless asset (or with a loan) we bring the fund to the risk of the market, and read what it would have returned. <b>Average tracking error</b>, in this sense, is simply the average deviation from the benchmark, that is the numerator of the information ratio.</p>
<deal which>
<h3>With what should we compare?</h3>
<table class="t"><tr><th>Benchmark</th><th>Advantage</th><th>Danger</th></tr>
<tr><td>Index</td><td>known in advance, can be bought</td><td>for illiquid assets there is none</td></tr>
<tr><td>Peer group</td><td>similar strategy</td><td>failed funds are missing; the average itself cannot be bought</td></tr></table>
<p>The simplest <b>performance attribution</b> has two parts: benchmark return + active return. Finer methods also separate timing and selection: <a href="#/cfa3perf/evaluation">Portfolio Performance Evaluation</a>.</p>
<viz pick>`],
      ['me-prac', 'In practice', 'How is it done in practice? The monthly risk report', T`
<ol class="steps">
<li><b>Data</b><span class="who">risk</span><p>Fund of 250 million, daily volatility 0.7%.</p></li>
<li><b>VaR</b><p>1 day, 99%: 2.33 · 0.7% · 250 = 4.1 million. Ten days: 12.9 million.</p></li>
<li><b>Correction</b><p>Excess kurtosis is 4: a multiplier of 3 is used: 5.3 million.</p></li>
<li><b>Backtest</b><span class="who">validation</span><p>In 250 days the loss exceeded the one-day VaR 6 times instead of 2–3. The correction was justified.</p></li>
<li><b>Drawdown</b><p>−8% from the peak; contractual limit −15%.</p></li>
<li><b>Ratios</b><p>Sharpe 0.9, Sortino 1.0. Little difference in place of the usual 1.4 times: the losses are concentrated.</p></li>
<li><b>Stress test</b><p>March 2020 repeated: −14%. This is not in VaR.</p></li>
<li><b>Decision</b><span class="who">committee</span><p>Short option positions are halved.</p></li>
</ol>`],
    ],
    deals: {
      which: { w: 740, h: 290, aria: 'Choice of a measure', nodes: { Q: { x: 110, y: 140, label: 'Is it the whole', sub: 'or a part?', kind: 'me', w: 140 }, A: { x: 400, y: 50, label: 'Whole portfolio', sub: 'total risk', kind: 'bank', w: 150 }, B: { x: 400, y: 225, label: 'Part of a portfolio', sub: 'systematic risk', kind: 'bank', w: 160 }, X: { x: 650, y: 50, label: 'Sharpe, M²', sub: 'Sortino, if skewed', kind: 'mkt', w: 140 }, Y: { x: 650, y: 225, label: 'Treynor, alpha', sub: 'information ratio', kind: 'mkt', w: 140 } }, edges: [{ from: 'Q', to: 'A', label: 'whole', color: 'c1' }, { from: 'Q', to: 'B', label: 'part', color: 'c4' }, { from: 'A', to: 'X', color: 'c1' }, { from: 'B', to: 'Y', color: 'c4' }], caption: 'First the question, then the measure. Not the other way round, according to which is the most favourable.' },
    },
    viz: { semi: vizSemi, dd: vizDd, var: vizVar, trap: vizTrap, agg: vizAgg, ratio: vizRatio, stime: vizTime, game: vizGame, pick: root => caseLab(root, 'Which measure would you ask for?', '', [
      ['An investor puts all their wealth into a single fund, and returns are close to normal.', 0, '', 'Total risk matters: Sharpe.', ['Sharpe ratio', 'Treynor ratio', 'Tracking error']],
      ['A pension fund adds a 2% position to a widely diversified portfolio.', 1, '', 'Only systematic risk counts at the margin.', ['Sharpe ratio', 'Treynor ratio or alpha', 'Drawdown']],
      ['The client’s contract ends if the value falls by 15% from its peak.', 2, '', 'Drawdown is what the contract speaks of.', ['Information ratio', 'Beta', 'Drawdown']],
      ['How consistently does an active manager beat the chosen index?', 0, '', 'Active return per unit of tracking error.', ['Information ratio', 'Sortino ratio', 'VaR']],
      ['A foundation must earn at least 5% a year, and does not regard gains above it as risk.', 2, '', 'Target 5%, downside deviation.', ['Treynor ratio', 'Volatility', 'Sortino ratio']],
      ['If a loss exceeds VaR, how large is it on average?', 1, '', 'Expected tail loss.', ['Higher VaR', 'Conditional VaR', 'Semivariance']],
    ], ['', '', '']) },
    qa: [
      ['When is semivariance a better measure than variance, and when do they say the same?', 'With asymmetric returns: variance treats large gains as risk, too, while semivariance takes only deviations below the mean (or a target). With symmetric distributions the two rank investments identically, so semivariance brings nothing new. It is also less precisely estimated, since it uses fewer observations.', ['skewed returns', 'symmetric: same ranking', 'fewer observations']],
      ['What does a 10-day 99% VaR of 5 million mean, and what does it not mean?', 'With 99% probability the loss over ten days will not exceed 5 million; with 1% it will. It does not say how large the loss may be beyond that, is not the maximum loss, and is valid only if the model behind it is right. The average size beyond it is given by conditional VaR.', ['probability and horizon', 'not the maximum', 'conditional VaR']],
      ['Compare the Sharpe and the Treynor ratio.', 'Both have excess return over the riskless rate in the numerator. Sharpe divides by total volatility, so it suits entire portfolios; Treynor divides by beta, so it suits parts of well-diversified portfolios. Sharpe is proportional to the square root of the time unit, Treynor to the unit itself. Neither takes account of skewness.', ['total or systematic risk', 'whole or part', 'time unit']],
      ['How can a manager improve the Sharpe ratio without skill, and how can it be noticed?', 'By selling options: the premium raises usual returns, good extremes are cut off, and rare large losses do not appear for years. Smoothing of illiquid values has a similar effect. Signs: negative skewness, high kurtosis, autocorrelation, too few negative months. Conditional VaR and examination of positions help.', ['selling options', 'smoothing', 'skewness, autocorrelation']],
      ['Why may the VaR of parts not simply be added?', 'Because the sum assumes that every part suffers its worst day at the same time, that is, perfect correlation. In reality diversification reduces the total; with normal distributions it can be calculated like standard deviation, with correlations. In a crisis, however, correlations rise, so the simple sum is a cautious upper estimate.', ['perfect correlation', 'diversification', 'crisis']],
    ],
    probs: [
      ['Downside deviation', 'Yearly returns: 12%, −4%, 7%, −9%, 14%. Target: 5%. Target semistandard deviation (divided by every observation) and Sortino ratio?', [
        ['Below the target', T`$$(-9\%)^2 + (-14\%)^2 = 81 + 196 = 277$$`],
        ['Deviation', T`$$\sqrt{277/5} = 7.44\%$$`],
        ['Mean and ratio', T`$$\frac{20\%}{5} = 4\%,\quad \frac{4\% - 5\%}{7.44\%} = -0.13$$`]]],
      ['Parametric VaR', 'Position of 40 million, yearly volatility 24%, 250 trading days. 5-day VaR at 95% confidence (1.65)?', [
        ['Daily volatility', T`$$\frac{24\%}{\sqrt{250}} = 1.518\%$$`],
        ['Five days', T`$$1.65\cdot 1.518\%\cdot\sqrt{5} = 5.60\%$$`],
        ['Amount', T`$$5.60\%\cdot 40 = 2.24\ \text{million}$$`]]],
      ['Aggregation', 'VaR of two portfolios: 6 and 8 million, correlation 0.25. Together (normal distribution)? Benefit of diversification?', [
        ['Together', T`$$\sqrt{36 + 64 + 2\cdot 0.25\cdot 48} = \sqrt{124} = 11.1$$`],
        ['Sum', T`$$6 + 8 = 14$$`],
        ['Benefit', T`$$14 - 11.1 = 2.9\ \text{million}$$`]]],
      ['Three ratios and alpha', 'Fund: return 11%, volatility 15%, beta 0.6, tracking error 8%. Market = benchmark: 9%, volatility 18%, riskless rate 2%.', [
        ['Sharpe and Treynor', T`$$\frac{9\%}{15\%} = 0.60,\quad \frac{9\%}{0.6} = 15\%$$`],
        ['Information ratio', T`$$\frac{11\% - 9\%}{8\%} = 0.25$$`],
        ['Alpha and M²', T`$$11\% - (2\% + 0.6\cdot 7\%) = 4.8\%,\quad 2\% + 0.60\cdot 18\% = 12.8\%$$`]]],
      ['Time unit', 'Monthly excess return 0.4%, monthly volatility 2%. Yearly Sharpe ratio with independent returns? With monthly returns perfectly correlated?', [
        ['Monthly', T`$$0.4/2 = 0.20$$`],
        ['Independent', T`$$0.20\cdot\sqrt{12} = 0.69$$`],
        ['Perfectly correlated', T`$$\frac{12\cdot 0.4}{12\cdot 2} = 0.20$$`]]],
    ],
    mcq: [
      ['Which measure takes only values below the mean into account?', ['semivariance', 'variance', 'beta', 'tracking error'], 0, 'It adds up only squared deviations below the mean. Variance also counts pleasant surprises.'],
      ['A fund beats its index by exactly 0.5% every month. Its tracking error (as a standard deviation):', ['0', '0.5%', '6%', '1.7%'], 0, 'The difference does not fluctuate.'],
      ['Value rises from 100 to 130, falls to 91, then rises to 140. Maximum drawdown:', ['30%', '9%', '39%', '35%'], 0, '1 − 91/130.'],
      ['Which one increases VaR?', ['higher confidence level', 'shorter horizon', 'lower volatility', 'smaller position'], 0, 'One looks further into the tail, for example at the worst 1% instead of 5%. The other three changes reduce VaR.'],
      ['1-day VaR is 2 million. Over 16 days, with independent returns:', ['8 million', '32 million', '2 million', '4 million'], 0, '√16 = 4.'],
      ['Conditional VaR is:', ['at least as large as VaR', 'always smaller than VaR', 'the maximum loss', 'the average of all losses'], 0, 'It is the average of the losses beyond VaR, all of which are at least as large.'],
      ['Leptokurtic returns can be handled in parametric VaR by:', ['a larger multiplier', 'a smaller multiplier', 'a shorter sample', 'a lower confidence level'], 0, 'Fat tails mean that extreme losses lie further out than 1.65 or 2.33 standard deviations.'],
      ['Return 7%, riskless rate 3%, volatility 8%, beta 0.5. The Treynor ratio:', ['8%', '0.50', '14%', '4%'], 0, '4%/0.5.'],
      ['A monthly Sharpe ratio of 0.30 corresponds yearly (independent returns) to:', ['1.04', '3.60', '0.30', '0.09'], 0, '0.30 · √12.'],
      ['Which two always rank funds in the same order?', ['Sharpe and M²', 'Sharpe and Treynor', 'Sortino and alpha', 'VaR and beta'], 0, 'M² is a linear transformation of the Sharpe ratio, only expressed in percent. Treynor uses beta and may give a different order.'],
      ['Return 6%, riskless rate 2%, market 7%, beta 0.4. Jensen’s alpha:', ['2%', '4%', '−1%', '3.2%'], 0, '6 − 2 − 0.4 · 5.'],
      ['Selling out-of-the-money options typically makes returns:', ['negatively skewed', 'positively skewed', 'symmetric', 'independent of the market'], 0, 'Premiums bring many small gains, and rarely a very large loss arises.'],
    ],
    sum: {
      formulas: [['parametric VaR', T`$N\sigma\sqrt{\text{days}}\cdot\text{value}$`, 'N: 1.65 (95%), 2.33 (99%)'], ['joint VaR', T`$\sqrt{V_1^2 + V_2^2 + 2\rho V_1V_2}$`, 'normal distribution'], ['Sharpe', T`$(E(R_p) - R_f)/\sigma_p$`, ''], ['Sortino', T`$(E(R_p) - R_T)/TSSD$`, 'R_T: target'], ['alpha', T`$E(R_p) - R_f - \beta_p[E(R_m) - R_f]$`, ''], ['M²', T`$R_f + SR\cdot\sigma_m$`, '']],
      mistakes: [['VaR = maximum loss.', 'It will be exceeded with the given probability.'], ['A higher Sharpe is always better.', 'Not for a small part, nor with skewed returns.'], ['Quarterly and yearly ratios can be compared.', 'Only in the same unit.'], ['Tracking error = active return.', 'It is its standard deviation.']],
      terms: [['TSSD', 'target semistandard deviation'], ['shortfall risk', 'probability of a return below target'], ['RoVaR', 'expected return / VaR'], ['peer group', 'group of similar funds'], ['implied volatility', 'volatility contained in option prices'], ['backtest', 'checking a model on past data']],
      goals: [['Downside measures, drawdown', '<a href="#me-down">Part 1</a>, T1, P1'], ['VaR', '<a href="#me-var">Part 2</a>, T2, T5, P2–P3'], ['Ratios', '<a href="#me-ratio">Part 3</a>, T3–T4, P4–P5'], ['Alpha, M², benchmarks', '<a href="#me-other">Part 4</a>, P4']],
      note: 'Belongs to the introductory topic of CAIA Level I, in 2026 and 2027 alike. Previous: <a href="#/caia1in/derivatives">Derivatives and Risk-Neutral Valuation</a>. Next: <a href="#/caia1in/alpha">Alpha, Beta, and Hypothesis Testing</a>.',
    },
    defs: { VaR: ['Value at risk', ''], N: ['Number of standard deviations', 'Belongs to the confidence level.'], s: ['Volatility', ''], T: ['Number of observations', ''], Ts: ['Observations below the threshold', ''], R: ['Return in period t', ''], Rb: ['Mean return', ''], RB: ['Return of the benchmark', ''], A: ['Average active return', ''], TE: ['Tracking error', ''], ERp: ['Expected return of the fund', ''], ERm: ['Expected return of the market', ''], Rf: ['Riskless rate', ''], RT: ['Target return', ''], TS: ['Target semistandard deviation', 'Downside deviation.'], beta: ['Beta', ''], al: ['Jensen’s alpha', ''], rho: ['Correlation', ''], V: ['VaR of the parts', ''], SR: ['Sharpe ratio', ''] },
    symbols: [['VaR', 'VaR'], ['N', 'N'], ['\\sigma', 's'], ['\\sigma_p', 's'], ['\\sigma_m', 's'], ['T', 'T'], ['T^*', 'Ts'], ['R_t', 'R'], ['\\bar{R}', 'Rb'], ['R_B', 'RB'], ['R_{B,t}', 'RB'], ['\\bar{A}', 'A'], ['TE', 'TE'], ['E(R_p)', 'ERp'], ['E(R_m)', 'ERm'], ['R_f', 'Rf'], ['R_T', 'RT'], ['TSSD', 'TS'], ['\\beta_p', 'beta'], ['\\alpha_p', 'al'], ['\\rho', 'rho'], ['V_1', 'V'], ['V_2', 'V'], ['V_1^2', 'V'], ['V_2^2', 'V'], ['SR', 'SR']],
    terms: [['out-of-the-money', 'An option not worth exercising at today’s price.'], ['Stress test', 'Loss in an assumed or historical crisis.'], ['excess kurtosis', 'Fatness of the tails compared with the normal.'], ['benchmark', 'Standard to which performance is compared.'], ['wound up', 'Closed down, with the assets paid out.']],
  });
})();
