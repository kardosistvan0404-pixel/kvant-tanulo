/* FRM Part I · Foundations of Risk Management · Modern Portfolio Theory and the CAPM
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTwo(root) {
    const f = frame(root, 'Two assets, one frontier', 'A: expected return 5%, volatility 10%. B: expected return 11%, volatility 24%.');
    const w = slider(f.ctr, { label: 'Share of B', min: 0, max: 1, step: 0.02, value: 0.3, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -1, max: 1, step: 0.1, value: 0.1, format: n1 }, upd);
    function upd() {
      const E = x => 0.05 + 0.06 * x, S = x => Math.sqrt(Math.max(0, ((1 - x) * 0.1) ** 2 + (x * 0.24) ** 2 + 2 * x * (1 - x) * r.value * 0.024)), X = linspace(0, 1, 60), c = r.value * 0.024, mv = Math.max(0, Math.min(1, (0.01 - c) / (0.01 + 0.0576 - 2 * c)));
      draw(f.plot, { height: 220, x: { domain: [0, 0.26], label: 'Volatility', format: p0 }, y: { domain: [0.04, 0.12], label: 'Expected return', format: p0 }, legend: [{ label: 'combinations', color: C1 }, { label: 'least risk', color: C4 }], series: [{ type: 'line', data: X.map(x => [S(x), E(x)]), color: C1, width: 3 }, { type: 'points', data: [[0.1, 0.05], [0.24, 0.11]], color: MUTED, r: 6 }, { type: 'points', data: [[S(mv), E(mv)]], color: C4, r: 7 }, { type: 'points', data: [[S(w.value), E(w.value)]], color: C2, r: 7 }], labels: [{ x: 0.1, y: 0.05, text: 'A' }, { x: 0.24, y: 0.11, text: 'B' }] });
      f.out.innerHTML = `<span>Return: <b>${p2(E(w.value))}</b></span><span>Volatility: <b>${p2(S(w.value))}</b></span><span>Least risk with <b>${p0(mv)}</b> B: ${p2(S(mv))}</span>`;
      explain(f.calc, [
        ['Variance:', T`(${F(1 - w.value, 2)}\cdot 0.10)^2 + (${F(w.value, 2)}\cdot 0.24)^2 + 2\cdot ${F(w.value, 2)}\cdot ${F(1 - w.value, 2)}\cdot ${F(r.value, 1)}\cdot 0.10\cdot 0.24 = ${F(S(w.value) ** 2, 5)}`],
        ['Volatility:', T`\sqrt{${F(S(w.value) ** 2, 5)}} = ${P(S(w.value), 2)}`],
        ['Expected return is a weighted average, risk is not. The lower half of the curve, below the point of least risk, is never chosen: above it lies a portfolio with the same risk and more return.', null],
      ]);
    }
    upd();
  }

  function vizErr(root) {
    const f = frame(root, 'Tiny error, large effect', 'Two similar shares, both with volatility 20%. The optimal share in the risky part (tangency portfolio); risk-free rate 3%.');
    const d = slider(f.ctr, { label: 'Error in the expected return of A (points)', min: -0.02, max: 0.02, step: 0.0025, value: 0.005, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: 0, max: 0.95, step: 0.05, value: 0.8, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Error in the volatility of A (points)', min: -0.02, max: 0.02, step: 0.0025, value: 0, format: p2 }, upd);
    function upd() {
      const W = (dd, vv) => { const a = 0.05 + dd, b = 0.05, sa = 0.2 + vv, sb = 0.2, c = r.value * sa * sb, za = a * sb * sb - b * c, zb = b * sa * sa - a * c; return za / (za + zb); }, X = linspace(-0.02, 0.02, 40), Y = X.map(x => W(x, v.value)), Z = X.map(x => W(0, x)), now = W(d.value, v.value);
      draw(f.plot, { height: 210, x: { domain: [-0.02, 0.02], label: 'Error (percentage points)', format: p1 }, y: { domain: [Math.max(-3, Math.min(0, ...Y, ...Z)) - 0.05, Math.min(4, Math.max(1, ...Y, ...Z)) + 0.05], label: 'Optimal share of A', format: p0 }, legend: [{ label: 'error in the return', color: C2 }, { label: 'error in the volatility', color: C4 }], series: [{ type: 'hline', value: 0.5, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Y[i]]).filter(p => p[1] > -3 && p[1] < 4), color: C2, width: 3 }, { type: 'line', data: X.map((x, i) => [x, Z[i]]).filter(p => p[1] > -3 && p[1] < 4), color: C4, width: 3 }, { type: 'points', data: [[d.value, now]].filter(p => p[1] > -3 && p[1] < 4), color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Correct share: <b>50%</b></span><span>Share calculated by the optimiser: <b>${p0(now)}</b></span>`;
      explain(f.calc, [
        ['Excess returns fed into the calculation:', T`A:\ ${P(0.05 + d.value, 2)},\quad B:\ 5.00\%`],
        ['The more similar the assets (high correlation), the more violently the optimiser reacts, because it treats a tiny advantage as certain. Studies find that errors in expected returns do about ten times as much harm as errors in variances. Remedies: bounds, shrinkage, robust optimisation.', null],
      ]);
    }
    upd();
  }

  function vizCml(root) {
    const f = frame(root, 'Capital market line: how much of the market?', 'Market portfolio: expected return 8.5%, volatility 16%.');
    const w = slider(f.ctr, { label: 'Share in the market portfolio', min: 0, max: 2, step: 0.05, value: 0.6, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.06, step: 0.0025, value: 0.03, format: p2 }, upd);
    function upd() {
      const E = r.value + w.value * (0.085 - r.value), s = 0.16 * w.value, sh = (0.085 - r.value) / 0.16;
      draw(f.plot, { height: 220, x: { domain: [0, 0.34], label: 'Volatility', format: p0 }, y: { domain: [0, 0.18], label: 'Expected return', format: p0 }, series: [{ type: 'line', data: [[0, r.value], [0.34, r.value + sh * 0.34]], color: C1, width: 3 }, { type: 'points', data: [[0.16, 0.085]], color: C4, r: 7 }, { type: 'points', data: [[s, E]], color: C2, r: 7 }], labels: [{ x: 0.16, y: 0.085, text: 'market' }] });
      f.out.innerHTML = `<span>Expected return: <b>${p2(E)}</b></span><span>Volatility: <b>${p1(s)}</b></span><span>${w.value > 1 ? `Borrowed: ${p0(w.value - 1)} of own money` : `Risk-free: ${p0(1 - w.value)}`}</span>`;
      explain(f.calc, [
        ['Slope, price of one unit of volatility:', T`\frac{8.5\% - ${P(r.value, 2)}}{16\%} = ${F(sh, 3)}`],
        ['Expected return:', T`${P(r.value, 2)} + ${F(sh, 3)}\cdot ${P(s, 1)} = ${P(E, 2)}`],
        ['Everybody holds the same two building blocks, cautious and bold investors alike; only the mixture differs. This is the two-fund separation theorem.', null],
      ]);
    }
    upd();
  }

  function vizSml(root) {
    const f = frame(root, 'Security market line: is the share cheap?', 'Expected market return 8.5%, risk-free rate 3%.');
    const b = slider(f.ctr, { label: 'Beta of the share', min: -0.5, max: 2.2, step: 0.05, value: 1.3, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Return expected by the analyst', min: 0, max: 0.18, step: 0.0025, value: 0.115, format: p2 }, upd);
    function upd() {
      const L = x => 0.03 + 0.055 * x, a = e.value - L(b.value);
      draw(f.plot, { height: 210, x: { domain: [-0.5, 2.2], label: 'Beta', format: n1 }, y: { domain: [0, 0.18], label: 'Expected return', format: p0 }, series: [{ type: 'line', data: [[-0.5, L(-0.5)], [2.2, L(2.2)]], color: C1, width: 3 }, { type: 'line', data: [[b.value, L(b.value)], [b.value, e.value]], color: C2, dash: true, width: 2.4 }, { type: 'points', data: [[1, 0.085]], color: C4, r: 7 }, { type: 'points', data: [[b.value, e.value]], color: C2, r: 7 }], labels: [{ x: 1, y: 0.085, text: 'market' }] });
      f.out.innerHTML = `<span>Required: <b>${p2(L(b.value))}</b></span><span>Alpha: <b>${h2(a)}</b></span><span>${a > 0.0001 ? 'Above the line: cheap, buy' : a < -0.0001 ? 'Below the line: expensive, sell' : 'Fairly priced'}</span>`;
      explain(f.calc, [
        ['Required return:', T`3\% + ${F(b.value, 2)}\cdot(8.5\% - 3\%) = ${P(L(b.value), 2)}`],
        ['Alpha:', T`${P(e.value, 2)} - ${P(L(b.value), 2)} = ${P(a, 2)}`],
        ['Who buys a cheap share raises its price and thereby lowers its expected return until the point reaches the line. In equilibrium all securities lie on it, but only efficient portfolios lie on the capital market line.', null],
      ]);
    }
    upd();
  }

  function vizBeta(root) {
    const f = frame(root, 'Estimating beta from returns', '60 simulated months: excess return of the share against that of the market.');
    const b = slider(f.ctr, { label: 'True beta', min: 0, max: 2, step: 0.1, value: 1.2, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Company-specific volatility a month', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Number of months', min: 12, max: 240, step: 12, value: 60, format: n0 }, upd);
    function upd() {
      const R = rng(12), D = Array.from({ length: n.value }, () => { const m = 0.005 + 0.045 * normal(R); return [m, b.value * m + s.value * normal(R)]; }), mx = mean(D.map(d => d[0])), my = mean(D.map(d => d[1])), sxx = D.reduce((u, d) => u + (d[0] - mx) ** 2, 0), syy = D.reduce((u, d) => u + (d[1] - my) ** 2, 0), sxy = D.reduce((u, d) => u + (d[0] - mx) * (d[1] - my), 0), B = sxy / sxx, a = my - B * mx, R2 = syy ? sxy * sxy / sxx / syy : 1, se = Math.sqrt(Math.max(0, syy - B * sxy) / (n.value - 2) / sxx);
      draw(f.plot, { height: 230, x: { domain: [-0.16, 0.16], label: 'Market', format: p0 }, y: { domain: [-0.36, 0.36], label: 'Share', format: p0 }, legend: [{ label: 'months', color: MUTED }, { label: 'regression line', color: C1 }], series: [{ type: 'points', data: D.filter(d => Math.abs(d[0]) < 0.16 && Math.abs(d[1]) < 0.36), color: MUTED, r: 3.5 }, { type: 'line', data: [[-0.16, a - 0.16 * B], [0.16, a + 0.16 * B]], color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Estimated beta: <b>${n2(B)}</b></span><span>95% range: <b>${n2(B - 2 * se)} to ${n2(B + 2 * se)}</b></span><span>R²: <b>${p0(R2)}</b></span>`;
      explain(f.calc, [
        ['Slope:', T`\hat\beta = \frac{\text{Cov}(R_i, R_M)}{\text{Var}(R_M)} = \frac{${F(1e4 * sxy / (n.value - 1), 2)}}{${F(1e4 * sxx / (n.value - 1), 2)}} = ${F(B, 2)}`],
        ['Proportion of systematic risk:', T`R^2 = ${P(R2, 0)}`],
        ['Five years of monthly data still leave a wide range. For this reason many data providers shift the estimate one third of the way towards 1.', null],
      ]);
    }
    upd();
  }

  function vizPort(root) {
    const f = frame(root, 'Beta of a portfolio', 'Amounts in four positions (million).');
    const A = [['Technology, beta 1.5', 1.5, 40], ['Utilities, beta 0.5', 0.5, 30], ['Bank, beta 1.1', 1.1, 20], ['Risk-free, beta 0', 0, 10]].map(a => [a[1], slider(f.ctr, { label: a[0], min: 0, max: 100, step: 5, value: a[2], format: n0 }, upd), a[0]]);
    const t = slider(f.ctr, { label: 'Target beta', min: 0, max: 1.5, step: 0.05, value: 0.8, format: n2 }, upd);
    function upd() {
      const V = A.reduce((u, a) => u + a[1].value, 0) || 1, b = A.reduce((u, a) => u + a[1].value * a[0], 0) / V, h = (t.value - b) * V;
      f.plot.innerHTML = bars(A.map((a, i) => ({ label: a[2].split(',')[0], w: 100 * a[1].value * a[0] / V / 1.5, color: [C1, C4, C5, MUTED][i], text: n3(a[1].value * a[0] / V) })).concat([{ label: 'Portfolio', w: 100 * b / 1.5, color: C2, text: n2(b) }]));
      f.out.innerHTML = `<span>Portfolio beta: <b>${n2(b)}</b></span><span>Expected return: <b>${p2(0.03 + 0.055 * b)}</b></span><span>To reach the target: ${h < 0 ? 'sell' : 'buy'} index futures for <b>${n1(Math.abs(h))}</b> million</span>`;
      explain(f.calc, [
        ['Weighted average:', T`\frac{${A.map(a => T`${a[1].value}\cdot ${F(a[0], 1)}`).join(' + ')}}{${V}} = ${F(b, 3)}`],
        ['Index futures:', T`(${F(t.value, 2)} - ${F(b, 3)})\cdot ${V} = ${F(h, 1)}`],
        ['Betas may be averaged, volatilities may not. This is why beta is so practical for controlling market exposure.', null],
      ]);
    }
    upd();
  }

  function vizPerf(root) {
    const f = frame(root, 'Two managers, three verdicts', 'Risk-free rate 3%; market: return 9%, volatility 15%.');
    const ra = slider(f.ctr, { label: 'A: return', min: 0, max: 0.2, step: 0.005, value: 0.12, format: p1 }, upd), sa = slider(f.ctr, { label: 'A: volatility', min: 0.05, max: 0.4, step: 0.01, value: 0.26, format: p0 }, upd), ba = slider(f.ctr, { label: 'A: beta', min: 0.1, max: 2, step: 0.05, value: 0.9, format: n2 }, upd);
    const rb = slider(f.ctr, { label: 'B: return', min: 0, max: 0.2, step: 0.005, value: 0.095, format: p1 }, upd), sb = slider(f.ctr, { label: 'B: volatility', min: 0.05, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd), bb = slider(f.ctr, { label: 'B: beta', min: 0.1, max: 2, step: 0.05, value: 0.95, format: n2 }, upd);
    function upd() {
      const M = (r, s, b) => [(r - 0.03) / s, (r - 0.03) / b, r - 0.03 - b * 0.06], A = M(ra.value, sa.value, ba.value), B = M(rb.value, sb.value, bb.value), K = M(0.09, 0.15, 1), win = i => (Math.abs(A[i] - B[i]) < 1e-9 ? 'equal' : A[i] > B[i] ? 'A' : 'B');
      f.plot.innerHTML = table(['Measure', 'A', 'B', 'Market', 'Better'], [['Sharpe', n2(A[0]), n2(B[0]), n2(K[0]), win(0)], ['Treynor', p1(A[1]), p1(B[1]), p1(K[1]), win(1)], ['Jensen’s alpha', h2(A[2]), h2(B[2]), '0.00%', win(2)]], []);
      f.out.innerHTML = `<span>Sharpe prefers <b>${win(0)}</b>, Treynor <b>${win(1)}</b>, Jensen <b>${win(2)}</b></span>`;
      explain(f.calc, [
        ['Sharpe of A:', T`\frac{${P(ra.value, 1)} - 3\%}{${P(sa.value, 0)}} = ${F(A[0], 2)}`],
        ['Treynor of A:', T`\frac{${P(ra.value, 1)} - 3\%}{${F(ba.value, 2)}} = ${P(A[1], 1)}`],
        ['Jensen of A:', T`${P(ra.value, 1)} - [3\% + ${F(ba.value, 2)}\cdot 6\%] = ${P(A[2], 2)}`],
        ['If the fund is the investor’s entire wealth, total risk counts: Sharpe. If it is one of many, only its beta counts: Treynor or Jensen. A has much diversifiable risk and therefore looks good in a large portfolio only.', null],
      ]);
    }
    upd();
  }

  function vizTe(root) {
    const f = frame(root, 'Tracking error, information ratio, Sortino', 'Twelve quarters of a fund and its benchmark.');
    const BM = [2.1, -3.4, 4.2, 1.6, -1.2, 3.8, 2.4, -5.1, 6.0, 1.9, 0.7, 2.6], DV = [0.9, -0.6, 1.4, 0.2, -1.1, 0.8, 1.3, -0.4, 0.5, -0.7, 1.2, 0.6];
    const a = slider(f.ctr, { label: 'Constant extra return a quarter (points)', min: -1, max: 1, step: 0.1, value: 0, format: n1 }, upd);
    const k = slider(f.ctr, { label: 'Strength of active bets', min: 0, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Minimum acceptable return a quarter (points)', min: -1, max: 2, step: 0.1, value: 0.5, format: n1 }, upd);
    function upd() {
      const D = DV.map(d => a.value + k.value * d), R = BM.map((b, i) => b + D[i]), te = sdev(D), ar = mean(D), ir = te > 1e-9 ? ar / te : null, dn = Math.sqrt(mean(R.map(r => Math.min(0, r - m.value) ** 2))), so = dn > 1e-9 ? (mean(R) - m.value) / dn : null;
      draw(f.plot, { height: 200, x: { domain: [1, 12], label: 'Quarter', format: n0 }, y: { domain: [Math.min(...BM, ...R) - 1, Math.max(...BM, ...R) + 1], label: 'Return (%)', format: n0 }, legend: [{ label: 'fund', color: C1 }, { label: 'benchmark', color: MUTED }], series: [{ type: 'line', data: BM.map((b, i) => [i + 1, b]), color: MUTED, dash: true, width: 2.4 }, { type: 'line', data: R.map((b, i) => [i + 1, b]), color: C1, width: 3 }, { type: 'hline', value: m.value, color: C2 }] });
      f.out.innerHTML = `<span>Active return: <b>${s2(ar)}</b></span><span>Tracking error: <b>${n2(te)}</b></span><span>Information ratio: <b>${ir === null ? 'none' : n2(ir)}</b></span><span>Sortino: <b>${so === null ? 'none' : n2(so)}</b></span>`;
      explain(f.calc, [
        ['Information ratio, per quarter:', ir === null ? T`\text{no deviation, no ratio}` : T`\frac{${F(ar, 2)}}{${F(te, 2)}} = ${F(ir, 2)};\quad \text{per year } \cdot\sqrt 4 = ${F(2 * ir, 2)}`],
        ['Sortino, only shortfalls below the minimum count as risk:', so === null ? T`\text{no shortfall}` : T`\frac{${F(mean(R), 2)} - ${F(m.value, 1)}}{${F(dn, 2)}} = ${F(so, 2)}`],
        ['Doubling the active bets doubles active return and tracking error alike: the information ratio remains the same. It measures skill, not courage. Tracking error here is the standard deviation of the differences.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1fd/mpt', level: 'F1',
    kicker: 'FRM Part I · Foundations of Risk Management · Chapter 5',
    title: 'Modern Portfolio Theory and the CAPM',
    lead: 'Which risk is paid for by the market, and which is merely borne in vain? Markowitz answered the first half of the question, Sharpe and his colleagues the second. The model is demonstrably wrong and nevertheless in use everywhere, from the cost of capital to the evaluation of fund managers. Both facts are worth understanding.',
    tex: T`E(R_i) = r + \htmlClass{c-beta}{\beta_i}\,\htmlClass{c-prem}{[E(R_M) - r]}`,
    legend: [['c-beta', 'quantity of market risk'], ['c-prem', 'price of market risk']],
    story: [
      ['mp-mpt', '<path d="M94 10 C38 14 26 30 40 42 C48 48 62 52 84 56" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="35" cy="32" r="6" fill="var(--hero-accent)"/>', 'Portfolio theory', 'Risk that disappears'],
      ['mp-line', '<path d="M12 50 L108 10" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="30" r="8" fill="var(--hero-accent)"/>', 'Two lines', 'CML and SML'],
      ['mp-beta', '<path d="M14 54 L106 12" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="24" cy="42" r="4" fill="currentColor"/><circle cx="40" cy="48" r="4" fill="currentColor"/><circle cx="52" cy="28" r="4" fill="currentColor"/><circle cx="66" cy="38" r="4" fill="currentColor"/><circle cx="80" cy="18" r="4" fill="currentColor"/><circle cx="94" cy="26" r="4" fill="currentColor"/>', 'Beta', 'Estimate and combine'],
      ['mp-perf', '<rect x="16" y="34" width="22" height="22" fill="currentColor" opacity=".6"/><rect x="49" y="14" width="22" height="42" fill="var(--hero-accent)"/><rect x="82" y="26" width="22" height="30" fill="currentColor"/>', 'Performance', 'Sharpe, Treynor, Jensen and more'],
    ],
    secs: [
      ['mp-theory', '0. Theory', 'Which risk is rewarded?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Expected return</b><p>Average of possible returns, weighted by probability.</p></div>
<div><b>Volatility</b><p>Standard deviation of returns: total risk.</p></div>
<div><b>Correlation</b><p>Degree of common movement, from −1 to +1.</p></div>
<div><b>Efficient portfolio</b><p>No other offers more return for the same risk.</p></div>
<div><b>Market portfolio</b><p>All risky assets, weighted by market value.</p></div>
<div><b>Systematic risk</b><p>Common to all; cannot be diversified away.</p></div>
<div><b>Specific risk</b><p>Concerns one company; disappears in large portfolios.</p></div>
<div><b>Beta</b><p>Sensitivity to the market.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Before 1952 the advice was: buy the shares with the highest expected value. Harry Markowitz, a doctoral student, noticed that under this rule nobody would diversify, although everybody does. So he added risk to the calculation. His examiner Milton Friedman joked that this was not economics; in 1990 it earned the Nobel Prize, together with William Sharpe, who had asked what would happen to <b>prices</b> if everybody followed Markowitz. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: nobody pays you for an avoidable risk</h3>
<p>If specific risk can be eliminated free of charge by diversification, the market will not reward it: whoever diversifies would snap up the extra return and push up the price. Only the contribution to the risk of the market portfolio remains, measured by beta. Hence a very volatile share with a low beta may have a <b>low</b> expected return.</p>
<h3>Derivation in four steps</h3>
<ol>
<li>Everyone holds the market portfolio combined with the risk-free asset.</li>
<li>A share contributes $w_i\,\text{Cov}(R_i, R_M)$ to its variance.</li>
<li>In equilibrium excess return per unit of contribution must be the same for all shares, otherwise people would rearrange: $\dfrac{E(R_i) - r}{\text{Cov}(R_i,R_M)} = \dfrac{E(R_M) - r}{\sigma_M^2}$.</li>
<li>Rearranged this gives the CAPM, with $\beta_i = \text{Cov}(R_i,R_M)/\sigma_M^2 = \rho\,\sigma_i/\sigma_M$.</li>
</ol>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Only mean and variance count.</b> Returns are normally distributed or preferences quadratic. Real returns have crashes.</p>
<p><b>2. Perfect markets:</b> no taxes or costs, any quantity can be traded, nobody moves the price. Otherwise investors hold different portfolios.</p>
<p><b>3. Everyone borrows and lends at the same risk-free rate.</b> If not, the capital market line has a kink.</p>
<p><b>4. Everyone has the same expectations and horizon.</b> Only then do all hold the same risky portfolio.</p>
</div>
<p class="small">The basics with further derivations: <a href="#/cfa1pm/risk1">Portfolio Risk and Return: Part I</a> and <a href="#/cfa1pm/risk2">Part II</a>. Here we concentrate on what the FRM exam asks and on risk management use.</p>`],
      ['mp-mpt', '1. Portfolio theory', 'Risk that disappears', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Two assets</span>$$\sigma_P^2 = w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\rho\,\sigma_1\sigma_2$$</div></div>
<viz vizTwo>
<h3>The weak spot: input data</h3>
<viz vizErr>
<p>Further criticism: returns are skewed and have fat tails; correlations rise in crises; nobody can buy the true market portfolio, which would have to include houses, private firms and human capital.</p>`],
      ['mp-line', '2. Two lines', 'Capital market line and security market line', T`
<viz vizCml>
<viz vizSml>
<table class="t"><thead><tr><th></th><th>Capital market line (CML)</th><th>Security market line (SML)</th></tr></thead><tbody>
<tr><td>Risk on the axis</td><td>total risk σ</td><td>systematic risk β</td></tr>
<tr><td>Applies to</td><td>efficient portfolios only</td><td>every security and portfolio</td></tr>
<tr><td>Slope</td><td>$[E(R_M) - r]/\sigma_M$</td><td>$E(R_M) - r$</td></tr>
<tr><td>Points above</td><td>impossible in equilibrium</td><td>underpriced</td></tr>
</tbody></table>`],
      ['mp-beta', '3. Beta', 'Estimate and combine', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Beta of a security</span>$$\beta_i = \frac{\text{Cov}(R_i,R_M)}{\sigma_M^2} = \rho\frac{\sigma_i}{\sigma_M}$$</div><div class="fcard"><span class="flabel">Beta of a portfolio</span>$$\beta_P = \sum w_i\beta_i$$</div></div>
<viz vizBeta>
<viz vizPort>
<p>Uses: cost of equity in investment decisions, hedging with index futures, limits for market exposure, evaluation of managers. Empirically the line is flatter than the model claims: shares with a low beta earn more and those with a high beta less than predicted. This led to models with further factors: next chapter.</p>`],
      ['mp-perf', '4. Performance', 'Sharpe, Treynor, Jensen and more', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Sharpe</span>$$\frac{R_P - r}{\sigma_P}$$</div><div class="fcard"><span class="flabel">Treynor</span>$$\frac{R_P - r}{\beta_P}$$</div><div class="fcard"><span class="flabel">Jensen’s alpha</span>$$R_P - r - \beta_P(R_M - r)$$</div><div class="fcard"><span class="flabel">Information ratio</span>$$\frac{\overline{R_P - R_B}}{TE}$$</div><div class="fcard"><span class="flabel">Tracking error</span>$$TE = \sigma(R_P - R_B)$$</div><div class="fcard"><span class="flabel">Sortino</span>$$\frac{R_P - T}{\sqrt{\frac1N\sum\min(0, R_t - T)^2}}$$</div></div>
<viz vizPerf>
<viz vizTe>
<table class="t"><thead><tr><th>Measure</th><th>Risk used</th><th>Suitable for</th></tr></thead><tbody>
<tr><td>Sharpe</td><td>total</td><td>the entire wealth; comparison of different funds</td></tr>
<tr><td>Treynor, Jensen</td><td>systematic</td><td>a component of a well-diversified portfolio</td></tr>
<tr><td>Information ratio</td><td>deviation from the benchmark</td><td>active managers with a benchmark</td></tr>
<tr><td>Sortino</td><td>only shortfalls</td><td>skewed returns, investors with a minimum target</td></tr>
</tbody></table>
<p>A caveat: Jensen’s alpha grows with leverage, Treynor does not. Two funds with positive alpha may therefore rank differently. All measures can be embellished by selling options or by stale prices.</p>`],
      ['mp-prac', 'In practice', 'Cost of capital and control of a fund', T`
<ol class="steps">
<li><b>Risk-free rate</b><span class="who">finance</span><p>Government bond with the maturity of the project, in its currency.</p></li>
<li><b>Beta</b><span class="who">analyst</span><p>Regression on five years of monthly data, comparison with similar companies, adjustment for leverage.</p></li>
<li><b>Market premium</b><span class="who">finance</span><p>Usually between 4 and 6%; agree on one figure for the whole firm, otherwise every project calculates its own.</p></li>
<li><b>Hurdle rate</b><span class="who">board</span><p>Too high: good projects are rejected. Too low: value is destroyed.</p></li>
<li><b>Fund selection</b><span class="who">investment</span><p>Sharpe for the entire fund, information ratio against the benchmark, alpha after costs.</p></li>
<li><b>Significance</b><span class="who">risk</span><p>An information ratio of 0.5 needs about 16 years to become statistically clear (t-value 2).</p></li>
<li><b>Exposure</b><span class="who">risk</span><p>Portfolio beta daily, corrected with index futures if necessary.</p></li>
<li><b>Model check</b><span class="who">validation</span><p>Does alpha remain when size, value and momentum are included?</p></li>
</ol>`],
    ],
    viz: { vizTwo, vizErr, vizCml, vizSml, vizBeta, vizPort, vizPerf, vizTe },
    qa: [
      ['Explain why, according to the CAPM, specific risk is not rewarded.', 'Specific risk can be eliminated at no cost by diversification. If the market paid a premium for it, diversified investors would buy the share, since for them this risk does not exist, and drive up the price until the premium vanished. Only the risk which remains in the market portfolio, measured by beta, must be compensated.', ['diversifiable at no cost', 'competition removes the premium', 'beta remains']],
      ['Compare the capital market line and the security market line.', 'The CML shows combinations of the risk-free asset and the market portfolio; its risk measure is total volatility, and only efficient portfolios lie on it. The SML shows expected return as a function of beta and applies to every security and portfolio in equilibrium. An individual share normally lies below the CML because it contains specific risk, yet still on the SML if it is fairly priced.', ['total / systematic risk', 'efficient / all', 'share below the CML']],
      ['When do the Sharpe and Treynor ratios produce different rankings?', 'When the funds contain different amounts of specific risk. Sharpe penalises total volatility, Treynor only beta. A concentrated fund may have a good Treynor ratio and a poor Sharpe ratio. For an investor whose entire wealth is in the fund Sharpe is appropriate; for a component of a broad portfolio Treynor.', ['specific risk', 'entire wealth / component']],
      ['Name three objections to the use of mean-variance optimisation.', 'First, returns are not normally distributed, so variance does not capture crash risk. Second, optimal weights react extremely to small errors in expected returns, which can hardly be estimated; the result often consists of extreme positions. Third, correlations and volatilities are not constant and rise in crises. Remedies are bounds, shrinkage, robust procedures and stress tests.', ['distribution', 'estimation errors', 'instability']],
      ['What does the information ratio measure, and what is unaffected by it?', 'It divides the average return above the benchmark by the standard deviation of this difference, the tracking error. It shows how consistently a manager adds value per unit of active risk. If all active bets are doubled, numerator and denominator double, and the ratio stays the same. It therefore says nothing about the absolute level of the extra return.', ['active return / active risk', 'scale-free', 'consistency']],
    ],
    probs: [
      ['Portfolio (3 points)', 'A: 5% return, 10% volatility; B: 11%, 24%; correlation 0.1. Return and volatility with 30% B?', [
        ['Return', T`$$0.7\cdot 5 + 0.3\cdot 11 = 6.8\%$$`],
        ['Variance', T`$$0.07^2 + 0.072^2 + 2\cdot 0.1\cdot 0.07\cdot 0.072 = 0.01109$$`],
        ['Volatility', T`$$10.5\%$$`]]],
      ['Beta and CAPM (3 points)', 'Volatility of the share 30%, of the market 16%, correlation 0.6. Risk-free rate 3%, expected market return 8.5%. Beta and required return? An analyst expects 10%.', [
        ['Beta', T`$$0.6\cdot 30/16 = 1.125$$`],
        ['Required', T`$$3 + 1.125\cdot 5.5 = 9.19\%$$`],
        ['Alpha', T`$$+0.81\%:\ \text{buy}$$`]]],
      ['Performance (4 points)', 'Risk-free rate 3%, market 9%. A: 12%, volatility 26%, beta 0.9. B: 9.5%, volatility 15%, beta 0.95. Sharpe, Treynor and Jensen?', [
        ['A', T`$$0.35;\quad 10.0\%;\quad 12 - 8.4 = 3.6\%$$`],
        ['B', T`$$0.43;\quad 6.8\%;\quad 9.5 - 8.7 = 0.8\%$$`],
        ['Verdict', 'Entire wealth: B. Component of a large portfolio: A.']]],
      ['Information ratio (2 points)', 'Active return 0.34 percentage points per quarter, tracking error 0.85. Annual information ratio?', [
        ['Quarter', T`$$0.34/0.85 = 0.40$$`],
        ['Year', T`$$0.40\cdot\sqrt 4 = 0.80$$`]]],
      ['Control of beta (3 points)', 'Portfolio of 100 million: 40 with beta 1.5, 30 with 0.5, 20 with 1.1, 10 risk-free. Beta? Which futures position gives 0.8?', [
        ['Beta', T`$$0.6 + 0.15 + 0.22 = 0.97$$`],
        ['Futures', T`$$(0.8 - 0.97)\cdot 100 = -17\ \text{million: sell}$$`]]],
    ],
    mcq: [
      ['A share has a volatility of 40%, correlation with the market of 0.3, and market volatility is 15%. Its beta is:', ['0.80', '2.67', '0.30', '1.20'], 0, '0.3 · 40/15.'],
      ['Risk-free rate 2%, market premium 6%, beta 0.7. The required return is:', ['6.2%', '4.8%', '5.6%', '8.0%'], 0, '2% + 0.7 · 6%.'],
      ['Which of these is NOT an assumption of the CAPM?', ['Investors hold different expectations.', 'There are no transaction costs.', 'Borrowing and lending take place at the risk-free rate.', 'Investors judge by mean and variance.'], 0, 'Expectations are homogeneous.'],
      ['A fairly priced individual share typically lies:', ['on the SML and below the CML', 'on the CML and below the SML', 'on both lines', 'above both lines'], 0, 'Its expected return is appropriate for its beta (SML). But it also contains specific risk, which is not rewarded, and therefore lies to the right of the CML.'],
      ['An investor wants to add a fund to a broadly diversified portfolio. The most suitable measure is:', ['Treynor ratio', 'Sharpe ratio', 'standard deviation', 'maximum drawdown'], 0, 'In a broad portfolio only the systematic part of risk remains, so beta counts. The Sharpe ratio suits an entire fortune.'],
      ['Which statement about expected returns in optimisation is correct?', ['Errors in them do far more harm than errors in variances.', 'They can be estimated precisely from five years of data.', 'They are irrelevant for the tangency portfolio.', 'Their errors cancel out automatically.'], 0, 'Expected returns are difficult to estimate, and the optimiser reacts to them most strongly.'],
      ['A portfolio return of 11%, minimum target 5%, downside deviation 8%. The Sortino ratio is:', ['0.75', '1.38', '0.63', '0.48'], 0, '6/8.'],
      ['Doubling all active positions of a manager changes the information ratio:', ['not at all', 'to twice its value', 'to half its value', 'depending on beta'], 0, 'Active return and tracking error both double, so their ratio is unchanged.'],
      ['The slope of the capital market line is:', ['the Sharpe ratio of the market portfolio', 'the market premium', 'the beta of the market', 'the risk-free rate'], 0, 'Excess return per unit of standard deviation. The market premium is the slope of the SML, which uses beta.'],
      ['Fund: return 10%, beta 1.2; risk-free rate 2%, market 9%. Jensen’s alpha is:', ['−0.4%', '+1.0%', '−2.8%', '+0.4%'], 0, '10 − (2 + 8.4).'],
      ['According to two-fund separation cautious and bold investors differ:', ['only in the split between risk-free asset and market portfolio', 'in the composition of their risky portfolio', 'in their forecasts', 'in the beta of the market portfolio'], 0, 'Everyone holds the same risky portfolio. Risk aversion only determines how much money is invested in it.'],
      ['Empirical studies show that the actual security market line is:', ['flatter than the CAPM predicts', 'steeper than predicted', 'exactly as predicted', 'falling in all periods'], 0, 'Shares with low betas earned more and those with high betas less than the theory says. This is the origin of low-beta strategies.'],
    ],
    sum: {
      formulas: [['CAPM', T`$E(R_i) = r + \beta_i[E(R_M) - r]$`, 'required return'], ['beta', T`$\rho\,\sigma_i/\sigma_M$`, 'also covariance / variance'], ['Sharpe / Treynor', T`$(R_P - r)/\sigma_P,\ (R_P - r)/\beta_P$`, 'total / systematic risk'], ['Jensen', T`$R_P - [r + \beta_P(R_M - r)]$`, 'alpha'], ['information ratio', 'active return / tracking error', 'consistency']],
      mistakes: [['High volatility means high expected return.', 'Only high beta does.'], ['Shares lie on the CML.', 'Only efficient portfolios do.'], ['Average volatilities.', 'Only betas may be averaged.'], ['Tracking error is the mean difference.', 'It is its standard deviation.']],
      terms: [['efficient frontier', 'best return for each risk'], ['CML', 'risk-free asset plus market'], ['SML', 'required return by beta'], ['alpha', 'return above the required one'], ['tracking error', 'fluctuation of the active return'], ['Sortino', 'only downside counts']],
      goals: [['Portfolio theory and the efficient frontier', '<a href="#mp-mpt">Part 1</a>, T4, P1'], ['Derivation, components and assumptions of the CAPM', '<a href="#mp-theory">Part 0</a>, T1'], ['CML and SML', '<a href="#mp-line">Part 2</a>, T2'], ['Beta and expected return', '<a href="#mp-beta">Part 3</a>, P2, P5'], ['Performance measures', '<a href="#mp-perf">Part 4</a>, T3, T5, P3, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fd/transfer">Credit Risk Transfer Mechanisms</a>. Next: <a href="#/frm1fd/apt">Arbitrage Pricing Theory and Multifactor Models</a>.',
    },
    defs: { ERi: ['Expected return of security i', ''], ERM: ['Expected return of the market', ''], r: ['Risk-free rate', ''], b: ['Beta', 'sensitivity to the market'], s: ['Volatility', ''], rho: ['Correlation', ''], w: ['Weight', ''], TE: ['Tracking error', ''], RP: ['Portfolio return', ''], RB: ['Benchmark return', ''], T: ['Minimum acceptable return', ''] },
    symbols: [['E(R_i)', 'ERi'], ['E(R_M)', 'ERM'], ['r', 'r'], [T`\beta_i`, 'b'], [T`\beta_P`, 'b'], [T`\sigma_M`, 's'], [T`\sigma_P`, 's'], [T`\sigma_i`, 's'], [T`\rho`, 'rho'], ['w_i', 'w'], ['TE', 'TE'], ['R_P', 'RP'], ['R_B', 'RB'], ['T', 'T']],
    terms: [['shrinkage', 'Moving an uncertain estimate towards a plausible average.'], ['robust optimisation', 'Optimisation that takes the uncertainty of inputs into account.'], ['stale prices', 'Outdated valuations that make risk appear lower.'], ['hurdle rate', 'Minimum return that a project must achieve.'], ['momentum', 'Tendency of recent winners to continue winning for some months.']],
  });
})();
