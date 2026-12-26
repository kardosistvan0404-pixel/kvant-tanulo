/* CAIA Level II · Accessing Alternatives · Hedge Fund Replication (chapter 26)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, normInv, normPdf, mean, sdev, mols, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizFee(root) {
    const f = frame(root, 'What is left of the gross return?', 'Return above cash before all fees, and three ways to it. The clone earns only part of the gross return, but costs little.');
    const g = slider(f.ctr, { label: 'Gross return of the funds above cash', min: 0.02, max: 0.2, step: 0.005, value: 0.09, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Share captured by the clone', min: 0, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Fee of the clone', min: 0, max: 0.02, step: 0.001, value: 0.007, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Hedge fund: management fee', min: 0, max: 0.03, step: 0.0025, value: 0.02, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Hedge fund: performance fee', min: 0, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const net = (x, a, b) => x - a - b * Math.max(0, x - a), h = net(g.value, m.value, i.value), q = net(h, 0.01, 0.1), z = k.value * g.value - c.value, B = (l, v, col) => ({ label: l, off: 0, w: Math.max(0, v) / 0.21 * 100, color: col, text: h1(v) }), be = (h + c.value) / g.value;
      f.plot.innerHTML = bars([B('Before fees', g.value, MUTED), B('Hedge funds directly', h, C1), B('Fund of funds (1% and 10% on top)', q, C2), B('Clone', z, C3)]);
      f.out.innerHTML = `<span>Kept by the direct investor: <b>${p0(h / g.value)}</b></span><span>Via fund of funds: <b>${p0(q / g.value)}</b></span><span>Clone beats direct access from a captured share of <b>${p0(be)}</b></span>`;
      explain(f.calc, [
        ['Direct: management fee first, then the performance fee on the rest:', T`${P(g.value, 1)} - ${P(m.value, 2)} - ${P(i.value, 0)}\cdot ${P(Math.max(0, g.value - m.value), 2)} = ${P(h, 2)}`],
        ['Clone:', T`${P(k.value, 0)}\cdot ${P(g.value, 1)} - ${P(c.value, 1)} = ${P(z, 2)}`],
        ['A clone need not be as good as the fund. It only has to lose less through imperfection than the fund takes in fees. The lower the gross return, the more this favours the clone, because the management fee is due in any case.', null],
      ]);
    }
    upd();
  }

  function vizRoll(root) {
    const f = frame(root, 'Alpha fades, beta grows', 'Simulated index of funds of funds over 20 years, regressed on shares in a rolling window.');
    const a = slider(f.ctr, { label: 'True alpha at the start (per year)', min: 0, max: 0.12, step: 0.01, value: 0.08, format: p0 }, upd);
    const z = slider(f.ctr, { label: 'True alpha at the end', min: -0.04, max: 0.12, step: 0.01, value: -0.01, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'True beta at the end (start 0.10)', min: 0, max: 0.8, step: 0.05, value: 0.4, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'Window (months)', min: 12, max: 60, step: 6, value: 24, format: n0 }, upd);
    function upd() {
      const R = rng(9), x = [], y = []; for (let t = 0; t < 240; t++) { const u = t / 239, m = 0.004 + 0.042 * normal(R); x.push([m]); y.push((a.value + (z.value - a.value) * u) / 12 + (0.1 + (b.value - 0.1) * u) * m + 0.009 * normal(R)); }
      const A = [], B = []; for (let t = w.value; t <= 240; t += 3) { const M = mols(x.slice(t - w.value, t), y.slice(t - w.value, t)); A.push([t / 12, M.b[0] * 12]); B.push([t / 12, M.b[1]]); } const al = A.concat(B).map(q => q[1]);
      draw(f.plot, { height: 210, x: { domain: [0, 20], label: 'Year', format: n0 }, y: { domain: [Math.min(-0.05, ...al) - 0.02, Math.max(...al) + 0.05], label: 'Alpha per year; beta', format: n2 }, legend: [{ label: 'alpha', color: C1 }, { label: 'beta', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: [[0, a.value], [20, z.value]], color: C1, width: 1.4, dash: true }, { type: 'line', data: [[0, 0.1], [20, b.value]], color: C2, width: 1.4, dash: true }, { type: 'line', data: A, color: C1, width: 3 }, { type: 'line', data: B, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Last window: alpha <b>${h1(A[A.length - 1][1])}</b>, beta <b>${n2(B[B.length - 1][1])}</b></span><span>True: <b>${h1(z.value)}</b> and <b>${n2(b.value)}</b></span>`;
      explain(f.calc, [
        ['Regression in each window:', T`R_t - R_f = \alpha + \beta\,(R_{m,t} - R_f) + \varepsilon_t`],
        ['With beta growing and alpha fading, more and more of the return can be bought cheaply. This is the starting point of replication. With 12 months the measured alpha jumps by several percentage points although the true one (dashed) moves slowly; with 60 months the estimate lags behind.', null],
      ]);
    }
    upd();
  }

  function vizCash(root) {
    const f = frame(root, 'From betas to a portfolio', 'The betas are the weights; the cash position fills up to 100%.');
    const S = [['Shares', 0.35, C1], ['Credit', 0.4, C2], ['Emerging markets', 0.1, C4], ['US dollar', -0.15, C5]].map(([l, v]) => slider(f.ctr, { label: `Beta: ${l}`, min: -0.6, max: 1.2, step: 0.05, value: v, format: n2 }, upd));
    const x = slider(f.ctr, { label: 'Next month: shares above cash', min: -0.1, max: 0.1, step: 0.005, value: 0.02, format: h1 }, upd);
    function upd() {
      const b = S.map(q => q.value), s = b.reduce((u, v) => u + v, 0), c = 1 - s, r = [x.value, 0.008, 0.015, -0.01], y = b.map((v, i) => v * r[i]), t = y.reduce((u, v) => u + v, 0) + 0.003;
      f.plot.innerHTML = table(['Position', 'Weight', 'Return above cash', 'Contribution'], [...['Shares', 'Credit', 'Emerging markets', 'US dollar'].map((l, i) => [l, h0(b[i]), h1(r[i]), h2(y[i])]), [c >= 0 ? 'Cash' : 'Loan', h0(c), '', ''], ['Clone', '100%', 'cash 0.30%', h2(t)]], [4, 5]);
      f.out.innerHTML = `<span>${c >= 0 ? `Cash: <b>${p0(c)}</b>` : `Borrowed: <b>${p0(-c)}</b> of capital`}</span><span>Return of the clone: <b>${h2(t)}</b></span>`;
      explain(f.calc, [
        ['Cash weight:', T`1 - \left(${b.map(v => pr(v, 2)).join(' + ')}\right) = ${F(c, 2)}`],
        ['Out-of-sample return (cash 0.3%):', T`0.30\% ${y.map(v => (v < 0 ? '- ' : '+ ') + P(Math.abs(v), 2)).join(' ')} = ${P(t, 2)}`],
        [c < 0 ? 'The betas add up to more than one: the clone needs leverage, usually by futures.' : 'Hedge funds as a group have low net exposure, so clones often hold a lot of cash; futures do the work.', null],
      ]);
    }
    upd();
  }

  function vizClone(root) {
    const f = frame(root, 'Rolling clone: known past, unknown next month', 'Fund with beta to shares moving in cycles; the clone uses the betas of the last window. Ten years, monthly.');
    const w = slider(f.ctr, { label: 'Estimation window (months)', min: 12, max: 60, step: 6, value: 24, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Number of factors (only the first two are real)', min: 1, max: 9, step: 1, value: 4, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Swing of the fund’s beta (around 0.4)', min: 0, max: 0.6, step: 0.05, value: 0.3, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Specific monthly risk of the fund', min: 0, max: 0.03, step: 0.0025, value: 0.0125, format: p2 }, upd);
    function upd() {
      const R = rng(21), n = 180, X = [], y = []; for (let t = 0; t < n; t++) { const r = Array.from({ length: 9 }, () => 0.003 + 0.035 * normal(R)); X.push(r); y.push(0.001 + (0.4 + c.value * Math.sin(2 * Math.PI * t / 48)) * r[0] + 0.2 * r[1] + e.value * normal(R)); }
      const ys = [], h = [], r2 = []; for (let t = 60; t < n; t++) { const M = mols(X.slice(t - w.value, t).map(r => r.slice(0, k.value)), y.slice(t - w.value, t)); r2.push(M.r2); ys.push(y[t]); h.push(M.b.slice(1).reduce((s, b, j) => s + b * X[t][j], 0)); }
      const my = mean(ys), oo = 1 - ys.reduce((s, v, i) => s + (v - h[i]) ** 2, 0) / ys.reduce((s, v) => s + (v - my) ** 2, 0), cu = v => { let q = 100; return [[0, 100], ...v.map((r, i) => { q *= 1 + r; return [(i + 1) / 12, q]; })]; }, A = cu(ys), B = cu(h), al = A.concat(B).map(q => q[1]);
      draw(f.plot, { height: 200, x: { domain: [0, 10], label: 'Year', format: n0 }, y: { domain: [Math.min(...al) - 4, Math.max(...al) + 4], label: 'Value (above cash)', format: n0 }, legend: [{ label: 'fund', color: C1 }, { label: 'clone', color: C3 }], series: [{ type: 'line', data: A, color: C1, width: 2.6 }, { type: 'line', data: B, color: C3, width: 2.6 }] });
      f.out.innerHTML = `<span>R² in the sample: <b>${p0(mean(r2))}</b></span><span>R² out of sample: <b>${h0(oo)}</b></span><span>Tracking error: <b>${p1(sdev(ys.map((v, i) => v - h[i])) * Math.sqrt(12))}</b> a year</span>`;
      explain(f.calc, [
        ['Out-of-sample quality compares the errors of the next month with the variation of the fund:', T`R^2_{\text{out}} = 1 - \frac{\sum(R_t - \hat R_t)^2}{\sum(R_t - \bar R)^2} = ${P(oo, 0)}`],
        ['Add factors with a short window: in the sample the fit always improves, out of sample it deteriorates, down to negative values (worse than a constant). A longer window reduces chance, but reacts too late to a swinging beta.', null],
      ]);
    }
    upd();
  }

  function vizDist(root) {
    const f = frame(root, 'Copying the distribution', 'A payoff depending only on a share index whose monthly results have the same distribution as the fund.');
    const v = slider(f.ctr, { label: 'Monthly volatility of the fund', min: 0.005, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Skewness of the fund', min: -1, max: 1, step: 0.1, value: -0.6, format: s1 }, upd);
    const l = slider(f.ctr, { label: 'Yearly Sharpe ratio of the index', min: 0, max: 0.8, step: 0.05, value: 0.4, format: n2 }, upd);
    const m = slider(f.ctr, { label: 'Fund: mean monthly return above cash', min: -0.005, max: 0.015, step: 0.0005, value: 0.006, format: h2 }, upd);
    function upd() {
      const la = l.value / Math.sqrt(12), sd = 0.045, q = z => z + s.value * (z * z - 1) / 6, ex = v.value * (la - s.value * la * la / 6), X = linspace(-2.4, 2.4, 60), g = z => ex + v.value * q(z), D = X.map(z => [la * sd + sd * z, g(z)]), ys = D.map(d => d[1]);
      draw(f.plot, { height: 200, x: { domain: [D[0][0], D[60][0]], label: 'Index in the month (above cash)', format: h0 }, y: { domain: [Math.min(...ys) - 0.01, Math.max(...ys) + 0.01], label: 'Payoff of the clone', format: h0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 0, color: MUTED }, { type: 'line', data: D, color: C3, width: 3.4 }] });
      f.out.innerHTML = `<span>Mean of the clone: <b>${h2(ex)}</b> a month</span><span>Mean of the fund: <b>${h2(m.value)}</b></span><span>Gap that cannot be cloned: <b>${h2(m.value - ex)}</b></span>`;
      explain(f.calc, [
        ['Match the ranks: the worst index month gets the worst fund result, and so on. The expected excess return follows from the price of the payoff:', T`\lambda = \frac{${F(l.value, 2)}}{\sqrt{12}} = ${F(la, 3)},\quad \sigma\left(\lambda - \tfrac{S\lambda^2}{6}\right) = ${P(ex, 2)}`],
        ['Volatility and skewness can be chosen, the mean cannot: it is determined by what the market pays for the risk. With negative skewness the payoff flattens at the top: like a sold call option. The clone follows the index, not the fund: in a single month they can point in opposite directions.', null],
      ]);
    }
    upd();
  }

  function vizMerger(root) {
    const f = frame(root, 'Merger arbitrage as a recipe', 'Share swap: long one target share, short the offered number of acquirer shares. If it fails the target falls to 34, the acquirer rises by 5%. Four months.');
    const x = slider(f.ctr, { label: 'Acquirer share', min: 40, max: 80, step: 1, value: 60, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Offered acquirer shares per target share', min: 0.5, max: 1.1, step: 0.05, value: 0.8, format: n2 }, upd);
    const y = slider(f.ctr, { label: 'Target share now', min: 35, max: 60, step: 0.5, value: 43, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Probability of completion', min: 0.3, max: 1, step: 0.01, value: 0.9, format: p0 }, upd);
    function upd() {
      const sh = r.value * x.value, car = 0.3 - 0.5 * r.value + 0.03 * sh / 3, ok = sh - y.value + car, no = 34 - y.value - r.value * 0.05 * x.value + car, ev = p.value * ok + (1 - p.value) * no, be = ok - no !== 0 ? -no / (ok - no) : NaN;
      f.plot.innerHTML = table(['Per target share', 'Completed', 'Failed'], [['Price gap', s2(sh - y.value), s2(34 - y.value - r.value * 0.05 * x.value)], ['Dividend received', '+0.30', '+0.30'], ['Dividend paid on the short side', s2(-0.5 * r.value), s2(-0.5 * r.value)], ['Interest on the short sale (3%)', s2(0.03 * sh / 3), s2(0.03 * sh / 3)], ['Result', s2(ok), s2(no)], ['In % of the target price', h1(ok / y.value), h1(no / y.value)]], [4, 5]);
      f.out.innerHTML = `<span>Expected: <b>${s2(ev)}</b> (${h1(ev / y.value)} in four months)</span><span>Break-even probability: <b>${ok > 0 && no < 0 ? p0(be) : ok <= 0 ? 'never pays' : 'any'}</b></span>`;
      explain(f.calc, [
        ['Offer value today:', T`${F(r.value, 2)}\cdot ${x.value} = ${F(sh, 2)}`],
        ['Expected result:', T`${P(p.value, 0)}\cdot ${pr(ok, 2)} + ${P(1 - p.value, 0)}\cdot ${pr(no, 2)} = ${F(ev, 2)}`],
        ['After completion both sides cancel: the received acquirer shares close the short position, whatever their price then. A clone buys all announced deals satisfying a simple filter (size, liquidity) and does without a judgement on each one.', null],
      ]);
    }
    upd();
  }

  function vizConv(root) {
    const f = frame(root, 'Convertible arbitrage: a delta-hedged month', 'Convertible at 1,050, share at 36; 15 shares sold short per bond.');
    const d = slider(f.ctr, { label: 'Share price change in the month', min: -8, max: 8, step: 0.25, value: 3, format: s2 }, upd);
    const g = slider(f.ctr, { label: 'Gamma (additional shares of delta per 1 of price)', min: 0, max: 0.8, step: 0.05, value: 0.35, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Yearly coupon', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Loss of time value in the month', min: 0, max: 8, step: 0.25, value: 3, format: n2 }, upd);
    function upd() {
      const X = linspace(-8, 8, 64), cr = 1000 * c.value / 12 + 0.02 * 540 / 12 - h.value, y = q => 0.5 * g.value * q * q + cr, Y = X.map(y), bo = 15 * d.value + 0.5 * g.value * d.value ** 2, st = -15 * d.value;
      draw(f.plot, { height: 190, x: { domain: [-8, 8], label: 'Share price change', format: s0 }, y: { domain: [Math.min(0, ...Y) - 1, Math.max(...Y) + 1.5], label: 'Result per bond', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((q, i) => [q, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[d.value, y(d.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Convertible: <b>${s2(bo)}</b></span><span>Short shares: <b>${s2(st)}</b></span><span>Income less time value: <b>${s2(cr)}</b></span><span>Total: <b>${s2(bo + st + cr)}</b></span>`;
      explain(f.calc, [
        ['Movement beyond the hedge:', T`\tfrac12\,\Gamma\,(\Delta S)^2 = \tfrac12\cdot ${F(g.value, 2)}\cdot ${pr(d.value, 2)}^2 = ${F(0.5 * g.value * d.value ** 2, 2)}`],
        ['Coupon + interest on the short sale − time value:', T`${F(1000 * c.value / 12, 2)} + 0.90 - ${F(h.value, 2)} = ${F(cr, 2)}`],
        [`New hedge: ${n1(15 + g.value * d.value)} shares. ${d.value >= 0 ? 'After a rise more is sold short' : 'After a fall part of the short position is bought back'}: sell high, buy low. The strategy gains if the share moves more than the option price assumed, and loses if the issuer’s credit deteriorates or everybody sells convertibles at once.`, null],
      ]);
    }
    upd();
  }

  function vizTrend(root) {
    const f = frame(root, 'A trend rule in one line', 'Copper futures: compare today’s price with those of 20 and 50 days ago.');
    const a = slider(f.ctr, { label: 'Price today', min: 80, max: 120, step: 1, value: 104, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Price 20 days ago', min: 80, max: 120, step: 1, value: 101, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Price 50 days ago', min: 80, max: 120, step: 1, value: 96, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Yearly volatility of copper', min: 0.08, max: 0.6, step: 0.02, value: 0.24, format: p0 }, upd);
    function upd() {
      const u = Math.sign(a.value - b.value), w = Math.sign(a.value - c.value), pos = u > 0 && w > 0 ? 1 : u < 0 && w < 0 ? -1 : 0, sz = 0.01 / (v.value / Math.sqrt(12)) * pos;
      f.plot.innerHTML = table(['Comparison', 'Change', 'Signal'], [['with 20 days ago', h1(a.value / b.value - 1), u > 0 ? 'up' : u < 0 ? 'down' : 'none'], ['with 50 days ago', h1(a.value / c.value - 1), w > 0 ? 'up' : w < 0 ? 'down' : 'none'], ['Position', '', pos > 0 ? 'long' : pos < 0 ? 'short' : 'none: mixed signals']], [2]);
      f.out.innerHTML = `<span>Position: <b>${pos ? h0(sz) : '0%'}</b> of capital</span>`;
      explain(f.calc, [
        ['Size so that one monthly standard deviation costs 1% of capital:', T`\frac{1\%}{${P(v.value, 0)}/\sqrt{12}} = ${P(0.01 / (v.value / Math.sqrt(12)), 0)}`],
        ['The rule needs no opinion on copper. Applied to dozens of markets it reproduces a large part of what trend-following futures funds do: about two thirds of such funds are systematic themselves.', null],
      ]);
    }
    upd();
  }

  const vizApp = root => caseLab(root, 'Which approach fits?', 'Factor-based, payoff distribution, or algorithmic?', [
    ['“We want to follow the monthly return of a broad hedge fund index with liquid futures.”', 0, '', 'Weights from a regression on investable factors.'],
    ['“Buy every announced deal above 500 million, short the acquirer, hold until completion.”', 2, '', 'Rebuilds the trades of a strategy from below.'],
    ['“We need 6% volatility, positive skewness and low correlation with our portfolio. The month in which it earns is irrelevant.”', 1, '', 'Only the distribution counts.'],
    ['“The product should show the index’s exposures within weeks after the managers change them.”', 0, '', 'Rolling estimation of exposures.'],
    ['“The product trades 60 futures by moving averages, without looking at any fund.”', 2, '', 'No benchmark needed.'],
    ['“We dynamically trade one share index so that the outcomes resemble those of a sold option.”', 1, '', 'A payoff function on a reserve asset.'],
  ], ['Factor-based', 'Payoff distribution', 'Algorithmic (bottom-up)']);

  KT.chapter({
    id: 'caia2ac/replication', level: 'C2',
    kicker: 'CAIA Level II · Accessing Alternatives · Chapter 26',
    title: 'Hedge Fund Replication',
    lead: 'If most of what a hedge fund earns comes from exposures that can be bought for a few basis points, why pay two and twenty? Replication looks for the cheap copy, and shows at the same time which part of the original cannot be copied.',
    tex: T`R_t = \htmlClass{c-beta}{\textstyle\sum_k \beta_k F_{k,t}} + \htmlClass{c-prem}{\alpha + \varepsilon_t}`,
    legend: [['c-beta', 'can be cloned with liquid instruments'], ['c-prem', 'remains with the manager']],
    story: [
      ['rp-why', '<rect x="14" y="12" width="26" height="42" rx="3" fill="currentColor"/><path d="M48 33 H70 M62 25 L71 33 L62 41" stroke="currentColor" stroke-width="3" fill="none"/><rect x="80" y="12" width="26" height="42" rx="3" fill="none" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="5 3"/>', 'Why replicate?', 'Fees, alpha, beta'],
      ['rp-fac', '<circle cx="24" cy="18" r="8" fill="currentColor"/><circle cx="24" cy="46" r="8" fill="currentColor"/><path d="M32 18 L78 32 M32 46 L78 32" stroke="currentColor" stroke-width="3"/><circle cx="92" cy="32" r="14" fill="var(--hero-accent)"/>', 'Factor based', 'Weights from a regression'],
      ['rp-dis', '<path d="M8 54 C36 54 40 12 60 12 C80 12 84 54 112 54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 58 C36 58 40 20 60 20 C80 20 84 58 112 58" fill="none" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="6 4"/>', 'Payoff distribution', 'The same shape'],
      ['rp-alg', '<rect x="12" y="10" width="40" height="14" rx="3" fill="currentColor"/><rect x="12" y="28" width="40" height="14" rx="3" fill="currentColor" opacity=".6"/><rect x="12" y="46" width="40" height="12" rx="3" fill="currentColor" opacity=".35"/><path d="M58 34 H78" stroke="currentColor" stroke-width="3"/><rect x="82" y="18" width="28" height="32" rx="4" fill="var(--hero-accent)"/>', 'Algorithmic', 'Trades by recipe'],
    ],
    secs: [
      ['rp-theory', 'Theory', 'Theory: the original and the copy', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Clone, tracker</b><p>Product imitating the return of a hedge fund benchmark with liquid instruments.</p></div>
<div><b>Traditional beta</b><p>Exposure to shares, bonds, credit, currencies.</p></div>
<div><b>Alternative beta</b><p>Exposure to strategies such as carry, volatility, merger deals, trend.</p></div>
<div><b>Alpha</b><p>Return that no exposure explains.</p></div>
<div><b>In-sample, out-of-sample</b><p>Fit to known data; quality with data not used.</p></div>
<div><b>Look-back period</b><p>Length of the data window used in estimation.</p></div>
<div><b>Commonality</b><p>Many funds share the same exposures.</p></div>
<div><b>Exposure inertia</b><p>Exposures of the group change slowly.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1997 William Fung and David Hsieh showed that returns of trend followers resemble those of certain option portfolios. Ten years later Jasmina Hasanhodzic and Andrew Lo asked bluntly in the title of a paper: “Can hedge-fund returns be replicated?” They cloned over 1,600 funds with five simple factors. At about the same time large investment banks launched clone products, and in London Harry Kat proposed copying the distribution instead of the monthly returns. In 2008 the products got their first test: they fell, but investors could get out on any day, while many hedge funds closed their gates. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: individual funds differ, the crowd does not</h3>
<p>A single manager changes positions daily; nobody can follow. But in an index of hundreds of funds individual bets cancel out. What remains are <b>common exposures</b> that move <b>slowly</b>. Precisely these can be estimated from past returns and held cheaply.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. A considerable part of the return is beta.</b> Pure alpha cannot be cloned.</p>
<p><b>2. Exposures move slowly.</b> A clone always knows only yesterday’s positions.</p>
<p><b>3. The factors are investable.</b> A factor nobody can buy explains, but does not replicate.</p>
<p><b>4. Alternative beta persists.</b> When too many follow the same recipe, its premium shrinks.</p>
</div>`],
      ['rp-why', 'Why replicate?', 'Why replicate?', T`
<viz roll>
<p>Data on funds of funds show this pattern: since about 2001 aggregate alpha has faded to around zero, while beta to shares rose in the years of rising markets. Three <b>hypotheses</b>:</p>
<table class="t"><tr><th>Hypothesis</th><th>Statement</th><th>Consequence</th></tr>
<tr><td>Fund bubble</td><td>Inflows attracted poor managers; average quality fell</td><td>good managers still exist: selection pays</td></tr>
<tr><td>Capacity</td><td>Opportunities are limited; more capital shares the same gains</td><td>alpha falls with assets, even for good ones</td></tr>
<tr><td>Beta demand</td><td>Large investors allocate from active share funds and accept or want beta</td><td>beta is in the product: buy it cheaper</td></tr></table>
<p><b>A paradox.</b> Alpha is a zero-sum game before costs: the gain of one is the loss of another. After costs all active investors together must lag behind. So investing in active funds pays only for those who can <i>identify good managers in advance</i>. For everyone else the passive copy is better.</p>
<viz fee>
<h4>Eight advantages of clones</h4>
<table class="t"><tr><th>Advantage</th><th>Why?</th></tr>
<tr><td>Liquidity</td><td>no lockup, notice period or gate</td></tr>
<tr><td>Transparency</td><td>positions and rules are known</td></tr>
<tr><td>Flexibility</td><td>exposures can be adjusted or excluded</td></tr>
<tr><td>Lower fees</td><td>usually no performance fee</td></tr>
<tr><td>Hedging</td><td>a clone can be sold short, a hedge fund cannot</td></tr>
<tr><td>Less due diligence</td><td>no style drift, little fraud risk</td></tr>
<tr><td>Diversification</td><td>no risk of a single manager</td></tr>
<tr><td>Benchmark</td><td>shows what a manager adds beyond beta</td></tr></table>
<p>Clones serve as <b>return enhancer</b> or <b>diversifier</b>, as an interim place for capital not yet placed, and as a measuring rod. They may even contain a little alpha: through lower fees, and because investable instruments (volatility or convertible funds) open more and more strategies.</p>`],
      ['rp-fac', 'Factor based', 'The factor-based approach', T`
<div class="fcard"><span class="flabel">Three steps, repeated each month</span>$$\begin{aligned}&(1)\ \ R_t - R_f = \alpha + \textstyle\sum_k \beta_k\,(F_{k,t} - R_f) + \varepsilon_t\\ &(2)\ \ w_k = \hat\beta_k,\qquad w_{\text{cash}} = 1 - \textstyle\sum_k\hat\beta_k\\ &(3)\ \ \hat R_{t+1} = R_f + \textstyle\sum_k\hat\beta_k\,(F_{k,t+1} - R_f)\end{aligned}$$</div>
<viz cash>
<viz clone>
<h4>Four decisions</h4>
<table class="t"><tr><th>Decision</th><th>Trade-off</th></tr>
<tr><td>Benchmark</td><td>broad index: representative, but with survivorship and selection bias; investable index: realistic, but often weaker returns</td></tr>
<tr><td>Factors</td><td>must be liquid and make economic sense; options and volatility capture non-linear strategies</td></tr>
<tr><td>Length of the window</td><td>short: up to date but noisy; long: stable but late. Usual: 24 to 60 months</td></tr>
<tr><td>Number of factors</td><td>too few: exposures missing; too many: overfitting</td></tr></table>
<p><b>What does the evidence say?</b> Broad indices and equity-related strategies are reproduced fairly well in the sample; out of sample quality drops considerably. Market neutral and arbitrage funds can hardly be captured with linear factors. More recent studies with careful factor selection are more optimistic. On the regression technique: <a href="#/caia2me/multivariate">Multivariate Empirical Methods</a>.</p>`],
      ['rp-dis', 'Payoff distribution', 'The payoff-distribution approach', T`
<p>Here the target is not the return in each month, but the <b>distribution</b>: volatility, skewness, kurtosis, and possibly correlation with the investor’s portfolio. Two investors with the same final distribution are equally satisfied, so the argument goes, whichever month brought the gains.</p>
<viz dist>
<p><b>Procedure:</b> (1) estimate the desired distribution; (2) choose a reserve asset (e.g. futures on indices); (3) find the payoff function translating its distribution into the desired one; (4) calculate its price as with an option; (5) reproduce it by dynamic trading.</p>
<p>The price in step 4 at the same time gives a <b>performance measure</b>: if the same distribution can be had for less than 100, the fund is inefficient. Many funds failed this test.</p>
<table class="t"><tr><th></th><th>Factor clone</th><th>Distribution clone</th></tr>
<tr><td>Follows the monthly return?</td><td>yes, approximately</td><td>no</td></tr>
<tr><td>Volatility, skewness</td><td>by-product</td><td>target</td></tr>
<tr><td>Mean</td><td>beta part</td><td>not controllable</td></tr>
<tr><td>Time needed to judge it</td><td>months</td><td>years</td></tr>
<tr><td>Danger</td><td>overfitting</td><td>jumps, costs of dynamic trading</td></tr></table>`],
      ['rp-alg', 'Algorithmic', 'The algorithmic approach: from below', T`
<p>The third way does not look at fund returns at all. It asks: <i>what do these managers do?</i>, and does it systematically. Suitable for well-defined strategies: merger arbitrage, convertible arbitrage, trend following, carry. Unsuitable where judgement and negotiation bring the return: distressed debt, activists, global macro by discretion.</p>
<deal merger>
<viz merger>
<p>Real agreements contain further conditions: the exchange ratio may depend on the acquirer’s price (collar), part is paid in cash. Risks: financing falls through, competition authorities object, shareholders refuse; a higher bid from a third party is a gift for the long side, but the short side must be closed. More: <a href="#/caia1hf/event">Event-Driven Hedge Funds</a>.</p>
<viz conv>
<p>Basics of the instrument: <a href="#/caia1hf/relval">Relative Value Hedge Funds</a>. In practice leverage is used, as the unleveraged return is small.</p>
<viz trend>
<viz app>`],
      ['rp-prac', 'In practice', 'How is it done in practice? A clone as a waiting room', T`
<ol class="steps">
<li><b>Occasion</b><span class="who">pension fund</span><p>Allocation of 8% to hedge funds decided; selection of managers takes 15 months. Until then a clone.</p></li>
<li><b>Benchmark</b><p>Broad index, equally weighted, 5 strategies; macro and trend are treated separately.</p></li>
<li><b>Factors</b><span class="who">analyst</span><p>Out of 22 candidates 6 remain: all tradable as futures or index funds, each with a justification.</p></li>
<li><b>Test</b><p>Window 36 months, out of sample since 2008: R² 0.61, tracking error 3.1%, 0.9 points less return than the index.</p></li>
<li><b>Costs</b><p>Turnover 140% a year on futures: 0.12%. Fee 0.55%.</p></li>
<li><b>Implementation</b><span class="who">trader</span><p>Futures with 14% margin, the rest in short bills. Net exposure to shares 0.33.</p></li>
<li><b>Transition</b><p>Each commitment to a real fund is financed by selling part of the clone within two days.</p></li>
<li><b>Afterwards</b><p>The clone remains as a measuring rod: every manager is asked each year what they delivered beyond it.</p></li>
</ol>`],
    ],
    deals: {
      merger: { w: 740, h: 270, aria: 'Merger arbitrage with share swap', nodes: { M: { x: 370, y: 65, label: 'Clone', sub: 'rule-based', kind: 'me', w: 130 }, T: { x: 95, y: 65, label: 'Target', sub: 'market', kind: 'mkt', w: 120 }, L: { x: 645, y: 65, label: 'Lender', sub: 'of shares', kind: 'bank', w: 120 }, A: { x: 370, y: 205, label: 'Acquirer', sub: '', kind: 'mkt', w: 130 } }, edges: [{ from: 'T', to: 'M', label: '1. buys target', color: 'c1' }, { from: 'L', to: 'M', label: '1. borrows acquirer', color: 'c2', lane: 1 }, { from: 'M', to: 'L', label: '3. returns shares', color: 'c3', lane: 1 }, { from: 'A', to: 'M', label: '2. new shares', sub: 'at completion', color: 'c3' }], caption: 'The borrowed acquirer shares are sold at once. At completion the target shares become acquirer shares, and these close the short position.' },
    },
    viz: { roll: vizRoll, fee: vizFee, cash: vizCash, clone: vizClone, dist: vizDist, merger: vizMerger, conv: vizConv, trend: vizTrend, app: vizApp },
    qa: [
      ['State three hypotheses for the decline in aggregate hedge fund alpha, and what each implies for replication.', 'Bubble: inflows allowed weaker managers to enter, so the average fell although good managers still exist. Capacity: opportunities are limited, and more capital shares the same gains. Beta demand: large investors moved money from traditional active funds and accept beta in hedge funds. All make the average fund easier to copy; only under the first does careful selection fully restore alpha.', ['bubble', 'capacity', 'beta demand']],
      ['Explain the factor-based approach and its four main design decisions.', 'Excess returns of a benchmark are regressed on excess returns of investable factors over a rolling window; the betas become the weights for the next period and cash fills up to 100%. Decisions: the benchmark (broad or investable), the set of factors, the length of the window, and the number of factors. Each weighs up timeliness, stability and the danger of overfitting.', ['regression, weights, cash', 'rolling', 'four decisions']],
      ['Why is a high in-sample R² not proof of a good clone?', 'Each additional factor raises the in-sample fit, even if it is pure chance. The clone must work with data not used in the estimation, and exposures may meanwhile have changed. What counts is the out-of-sample R², the tracking error, and the return after costs.', ['overfitting', 'changing exposures', 'out-of-sample measures']],
      ['Compare the payoff-distribution approach with the factor approach.', 'The former reproduces the shape of the distribution, i.e. volatility, skewness and possibly correlation, by dynamically trading a reserve asset; it does not follow monthly returns, and the mean cannot be chosen. The latter tries to follow the benchmark’s return month by month. Judging a distribution clone therefore takes years.', ['distribution vs timing', 'mean not controllable', 'time to judge']],
      ['Which strategies suit algorithmic replication? Give an example of the rule and its risk.', 'Clearly defined strategies whose trades can be written down: merger arbitrage, convertible arbitrage, trend following. Example: buy the target of each announced share deal, sell the acquirer short in the exchange ratio, hold until completion. Risk: failed deals, clustered in crises. Unsuitable are strategies living on judgement or negotiation, such as activism.', ['well-defined rules', 'example', 'risk and limits']],
    ],
    probs: [
      ['Weights and return (4 points)', 'Betas of an index: shares 0.35, credit 0.50, US dollar −0.20, commodities 0.10. Next month the factors return above cash +2.0%, −0.5%, +1.0%, +3.0%; cash 0.3%. Weight of cash, return of the clone, and gap to the index (1.6%)?', [
        ['Cash', T`$$1 - (0.35 + 0.50 - 0.20 + 0.10) = 0.25$$`],
        ['Clone', T`$$0.30\% + 0.70\% - 0.25\% - 0.20\% + 0.30\% = 0.85\%$$`],
        ['Gap', T`$$1.60\% - 0.85\% = 0.75\%$$`]]],
      ['Fees (4 points)', 'Gross return 12% (above cash). Hedge fund 2% and 20% (after management fee); fund of funds a further 1% and 10%. A clone captures 70% and costs 0.8%. Net returns? From what captured share is the clone better than direct access?', [
        ['Direct', T`$$12 - 2 - 0.2\cdot 10 = 8.0\%\ (66.7\%)$$`],
        ['Fund of funds', T`$$8 - 1 - 0.1\cdot 7 = 6.3\%\ (52.5\%)$$`],
        ['Clone', T`$$0.7\cdot 12 - 0.8 = 7.6\%$$`],
        ['Break-even', T`$$(8.0 + 0.8)/12 = 73.3\%$$`]]],
      ['Merger arbitrage (4 points)', 'Target 27.50, acquirer 66; offer 0.45 acquirer shares per target share. If it fails: target 21, acquirer 68. Without dividends and interest: result in both cases, break-even probability?', [
        ['Completed', T`$$0.45\cdot 66 - 27.50 = 29.70 - 27.50 = +2.20$$`],
        ['Failed', T`$$(21 - 27.50) - 0.45\cdot 2 = -7.40$$`],
        ['Break-even', T`$$p = \frac{7.40}{2.20 + 7.40} = 77.1\%$$`]]],
      ['Delta-hedged convertible (4 points)', 'Delta 11 shares per bond, gamma 0.3, share price 50. Result of the hedged position when the share moves by +4 and by −4? New hedge at 54? Monthly income: coupon 2.50, short interest 0.92, time value −2.10.', [
        ['+4', T`$$(44 + \tfrac12\cdot 0.3\cdot 16) - 44 = +2.40$$`],
        ['−4', T`$$(-44 + 2.40) + 44 = +2.40$$`],
        ['Hedge', T`$$11 + 0.3\cdot 4 = 12.2\ \text{shares: sell 1.2 more}$$`],
        ['Total', T`$$2.40 + 2.50 + 0.92 - 2.10 = 3.72$$`]]],
      ['Distribution clone (3 points)', 'Fund: mean 0.80% a month, volatility 2%, no skewness; cash 0.25%. The reserve asset has a monthly Sharpe ratio of 0.12. Expected return of a clone with the same volatility? What is the difference?', [
        ['Clone', T`$$0.25\% + 0.12\cdot 2\% = 0.49\%$$`],
        ['Difference', T`$$0.80\% - 0.49\% = 0.31\%\ \text{a month}$$`],
        ['Interpretation', 'Not replicable with this reserve asset: alpha or an exposure to other premia.']]],
    ],
    vignette: '<p><b>Case.</b> Rosalind Achterberg evaluates products for the Dunmore Teachers’ Fund. <b>Product F</b> regresses a broad, non-investable hedge fund index on 12 factors over 24 months. Current betas: shares 0.30, credit 0.35, emerging markets 0.10, US dollar −0.15, others 0. R² in the sample 0.82, out of sample 0.38. Next month the four factors return above cash +2%, +1%, −1%, +1%; cash 0.2%.</p><p><b>Product D</b> trades index futures dynamically so that the returns have 6% volatility and slightly positive skewness. In the presentation it says: “Same distribution, therefore same return as the fund.” <b>Product A</b> buys the target in each announced share deal. A colleague asks for a fourth product that clones activist funds, and notes that average alpha of the industry has halved while assets have tripled.</p>',
    mcq: [
      ['Weight of cash in Product F:', ['40%', '60%', '10%', '−40%'], 0, '1 − 0.60.'],
      ['Return of Product F next month:', ['0.90%', '0.70%', '1.20%', '1.05%'], 0, '0.2 + 0.6 + 0.35 − 0.1 − 0.15.'],
      ['If the betas summed to 1.3, the product would have to:', ['borrow 30% of capital', 'hold 30% cash', 'drop a factor', 'lengthen the window'], 0, 'Betas are weights. What exceeds 100% of the capital must be financed with borrowed money.'],
      ['The difference between 0.82 and 0.38 most likely indicates:', ['overfitting and changing exposures', 'high alpha', 'too low fees', 'an error in the cash weight'], 0, '12 factors on 24 observations.'],
      ['Lengthening the window to 60 months would make the betas:', ['more stable but slower to adapt', 'less stable but more current', 'identical to the true ones', 'independent of the factors'], 0, 'More data reduce chance, but contain older positions of the funds. One trades accuracy against topicality.'],
      ['A problem of the benchmark of Product F:', ['its return contains biases and cannot be achieved by investors', 'it contains too few funds', 'it is too cheap', 'it cannot be regressed'], 0, 'Survivorship and selection bias.'],
      ['The sentence in the presentation of Product D is wrong because:', ['the mean cannot be set by the method', 'volatility cannot be matched', 'futures have no distribution', 'skewness is always negative'], 0, 'The method can shape volatility and skewness. The mean depends on what the underlying futures earn.'],
      ['In a single month Product D and the fund may:', ['move in opposite directions', 'differ at most by the fee', 'differ only by cash', 'never differ'], 0, 'Only the distribution is copied.'],
      ['Besides buying the target Product A must:', ['sell acquirer shares short in the exchange ratio', 'buy acquirer shares', 'sell the target short', 'buy a put on the market'], 0, 'In a share deal the target’s value moves with the acquirer’s share. The short sale locks in the exchange ratio.'],
      ['Why is the colleague’s fourth product hardly feasible?', ['return comes from negotiation and influence', 'activists have no benchmark', 'activists do not hold shares', 'short selling is prohibited'], 0, 'Buying the same shares does not change a company. The gain arises when somebody convinces management.'],
      ['The colleague’s observation fits best with the hypothesis of:', ['limited capacity', 'exposure inertia', 'instant history', 'covered parity'], 0, 'More capital, same opportunities.'],
      ['Which advantage does a clone offer that a hedge fund does not?', ['it can be sold short for hedging', 'guaranteed alpha', 'freedom from market risk', 'secret positions'], 0, 'It consists of liquid futures, for which short positions are possible. A fund can neither be borrowed nor sold short.'],
    ],
    sum: {
      formulas: [['cash weight', T`$1 - \sum_k\hat\beta_k$`, 'negative: leverage'], ['clone return', T`$R_f + \sum_k\hat\beta_k(F_k - R_f)$`, 'betas of the previous window'], ['merger spread', 'ratio · acquirer − target', ''], ['hedged convertible', T`$\tfrac12\Gamma(\Delta S)^2$ + income − time value`, ''], ['distribution clone', T`mean ≈ cash + $\lambda\sigma$`, 'Sharpe ratio of the reserve asset']],
      mistakes: [['High R² in the sample = good clone.', 'Test out of sample.'], ['Same distribution = same return.', 'Mean and timing differ.'], ['A clone delivers alpha.', 'Mainly beta, cheaper.'], ['Every strategy can be cloned.', 'Judgement cannot.']],
      terms: [['reserve asset', 'traded asset whose dynamic trading creates the payoff'], ['tracking error', 'standard deviation of the return difference'], ['short rebate', 'interest on the proceeds of a short sale'], ['collar', 'exchange ratio depending on the price'], ['style drift', 'manager leaves the agreed strategy'], ['zero-sum game', 'gains and losses add up to zero']],
      goals: [['Why replicate?', '<a href="#rp-why">Part 1</a>, T1, P2'], ['Factor based', '<a href="#rp-fac">Part 2</a>, T2–T3, P1'], ['Payoff distribution', '<a href="#rp-dis">Part 3</a>, T4, P5'], ['Algorithmic', '<a href="#rp-alg">Part 4</a>, T5, P3–P4']],
      note: 'Previous: <a href="#/caia2me/reval">Valuing Private Real Estate</a>. Next: <a href="#/caia2ac/diversified">Diversified Access to Hedge Funds</a>. Basics: <a href="#/caia1in/alpha">Alpha and Beta</a>.',
    },
    defs: { R: ['Return of the benchmark', 'in month t'], Rh: ['Return of the clone', ''], Rb: ['Average return', ''], Rf: ['Return on cash', ''], al: ['Alpha', 'return not explained by factors'], be: ['Beta to factor k', 'also the weight in the clone'], beh: ['Estimated beta', ''], F: ['Return of factor k', ''], eps: ['Specific return', ''], w: ['Weight of factor k', ''], wc: ['Weight of cash', ''], G: ['Gamma', 'change of delta per unit of price'], dS: ['Change of the share price', ''], la: ['Sharpe ratio of the reserve asset', 'for the same period'], sg: ['Volatility', ''], S: ['Skewness', ''], p: ['Probability of completion', ''] },
    symbols: [['R_t', 'R'], ['R_f', 'Rf'], [/\\hat R(_\{t\+1\}|_t)?/, 'Rh'], [T`\bar R`, 'Rb'], [T`\alpha`, 'al'], [T`\beta_k`, 'be'], [T`\hat\beta_k`, 'beh'], ['F_{k,t}', 'F'], ['F_{k,t+1}', 'F'], ['F_k', 'F'], [T`\varepsilon_t`, 'eps'], ['w_k', 'w'], [T`w_{\text{cash}}`, 'wc'], [T`\Gamma`, 'G'], [T`\Delta S`, 'dS'], [T`\lambda`, 'la'], [T`\sigma`, 'sg'], ['p', 'p']],
    terms: [['survivorship', 'Survivorship bias: failed funds are missing from the data.'], ['overfitting', 'The model reproduces chance in the data.'], ['skewness', 'Asymmetry of a distribution.'], ['gate', 'Limit on redemptions.'], ['lockup', 'Period without redemption.'], ['convertible', 'Bond exchangeable into shares.'], ['futures', 'Standardised, exchange-traded forward contracts.']],
  });
})();
