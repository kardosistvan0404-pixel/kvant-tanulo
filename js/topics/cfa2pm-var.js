/* CFA Level II · Portfolio Management · Measuring and Managing Market Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, n4, rng, normal, mean, sdev, normPdf, normCdf, normInv, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;
  const bins = (A, lo, hi, k) => { const c = Array(k).fill(0), w = (hi - lo) / k; A.forEach(x => { const i = Math.floor((x - lo) / w); if (i >= 0 && i < k) c[i]++; }); const p = []; c.forEach((n, i) => { p.push([lo + i * w, n], [lo + (i + 1) * w, n]); }); return { p, max: Math.max(...c) }; };

  function vizParam(root) {
    const f = frame(root, 'Parametric VaR of two assets', 'Portfolio of 10 million. Shares: yearly return 8%, bonds 3%, volatility 5%. One year = 250 days.');
    const w = slider(f.ctr, { label: 'Share of equities', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of equities', min: 0.08, max: 0.5, step: 0.01, value: 0.18, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Correlation', min: -1, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Probability', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Horizon, days', min: 1, max: 250, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const x = w.value, y = 1 - x, m = (x * 0.08 + y * 0.03), s = Math.sqrt((x * v.value) ** 2 + (y * 0.05) ** 2 + 2 * x * y * c.value * v.value * 0.05), M = m * h.value / 250, S = Math.max(1e-6, s * Math.sqrt(h.value / 250)), z = -normInv(a.value), V = z * S - M, X = linspace(M - 4 * S, M + 4 * S, 160), g = q => normPdf((q - M) / S);
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [M - 4 * S, M + 4 * S], label: 'Return over the horizon', format: p1 }, y: { domain: [0, 0.43], format: () => '' }, series: [{ type: 'area', data: X.filter(q => q <= -V).map(q => [q, g(q)]), color: C2 }, { type: 'line', data: X.map(q => [q, g(q)]), color: C1, width: 3 }, { type: 'vline', value: -V, color: C2 }] });
      f.out.innerHTML = `<span>VaR (${p0(a.value)}): <b>${p2(V)}</b> = <b>${n0(V * 1e7)}</b></span><span>${V < 0 ? 'Negative: even in the bad case there is a gain' : `We lose at least this much in ${p0(a.value)} of such periods`}</span>`;
      explain(f.calc, [
        ['Yearly return and volatility of the portfolio:', T`\mu = ${P(m, 2)},\qquad \sigma = \sqrt{(${F(x, 2)}\cdot ${P(v.value, 0)})^2 + (${F(y, 2)}\cdot 5\%)^2 + 2\cdot ${F(x, 2)}\cdot ${F(y, 2)}\cdot(${F(c.value, 2)})\cdot ${P(v.value, 0)}\cdot 5\%} = ${P(s, 2)}`],
        ['For the horizon: return × time, volatility × square root of time.', T`\mu_h = ${P(M, 3)},\qquad \sigma_h = ${P(s, 2)}\cdot\sqrt{\frac{${h.value}}{250}} = ${P(S, 3)}`],
        ['VaR:', T`\left[${F(z, 3)}\cdot ${P(S, 3)} - ${P(M, 3)}\right]\cdot 10\,000\,000 = ${F(V * 1e7, 0)}`],
      ]);
    }
    upd();
  }

  function vizHist(root) {
    const f = frame(root, 'Historical simulation, VaR and CVaR', '500 past days. How does the shape of the distribution influence the two numbers? (Invented data.)');
    const j = slider(f.ctr, { label: 'Share of crisis days', min: 0, max: 0.1, step: 0.01, value: 0.04, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Volatility on crisis days', min: 0.01, max: 0.06, step: 0.005, value: 0.035, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Probability', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: p0 }, upd);
    let seed = 11; button(f, 'Another history', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), A = Array.from({ length: 500 }, () => { const u = R(), n = normal(R); return u < j.value ? -0.01 + k.value * n : 0.0004 + 0.009 * n; }).sort((x, y) => x - y), n = Math.round(500 * a.value), V = -A[n - 1], C = -mean(A.slice(0, n)), pa = -normInv(a.value) * sdev(A) - mean(A), H = bins(A, -0.08, 0.06, 56);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [-0.08, 0.06], label: 'Daily return', format: p0 }, y: { domain: [0, H.max * 1.1], label: 'Days', format: n0 }, legend: [{ label: 'VaR', color: C4 }, { label: 'CVaR', color: C2 }], series: [{ type: 'area', data: H.p, color: C1 }, { type: 'line', data: H.p, color: C1, width: 1.5 }, { type: 'vline', value: -V, color: C4 }, { type: 'vline', value: -C, color: C2 }] });
      f.out.innerHTML = `<span>VaR: <b>${p2(V)}</b></span><span>CVaR: <b>${p2(C)}</b></span><span>Parametric with the same data: ${p2(pa)}</span><span>CVaR / VaR: <b>${n2(C / V)}</b></span>`;
      explain(f.calc, [
        ['Put the 500 days in order, from the worst. How many belong to the tail?', T`500\cdot ${P(a.value, 0)} = ${n}`],
        [`VaR: the ${n}th worst day.`, T`${P(V, 2)}`],
        ['CVaR: average of the days in the tail.', T`\frac{${P(-A[0], 2)} + ${P(-A[1], 2)} + \dots + ${P(V, 2)}}{${n}} = ${P(C, 2)}`],
        ['For a normal distribution at 5% the ratio is about 1.25. If it is larger, the tail is fat.', null],
      ]);
    }
    upd();
  }

  function vizMc(root) {
    const f = frame(root, 'Monte Carlo: why the parametric method fails for options', 'We hold shares for 10 million, and have sold put options on them. Ten-day horizon, 2,000 random paths.');
    const n = slider(f.ctr, { label: 'Puts sold, per share', min: 0, max: 3, step: 0.25, value: 2, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Yearly volatility', min: 0.1, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    let seed = 2; button(f, 'New simulation', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), s = v.value * Math.sqrt(10 / 250), L0 = 0.25, put = (S, t) => { const q = v.value * Math.sqrt(t), d = (Math.log(S / 0.95) + v.value ** 2 / 2 * t) / q; return 0.95 * normCdf(q - d) - S * normCdf(-d); }, p0_ = put(1, L0), del = -normCdf(-((Math.log(1 / 0.95) + v.value ** 2 / 2 * L0) / (v.value * Math.sqrt(L0)))), g = r => r - n.value * (put(1 + r, L0 - 0.04) - p0_), A = Array.from({ length: 2000 }, () => g(Math.exp(s * normal(R) - s * s / 2) - 1)).sort((x, y) => x - y), V = -A[99], D = (1 - n.value * del) * s * 1.645, lo = Math.min(-0.3, A[2]), H = bins(A, lo, 0.2, 60);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [lo, 0.2], label: 'Ten-day result, relative to 10 million', format: p0 }, y: { domain: [0, H.max * 1.1], label: 'Paths', format: n0 }, legend: [{ label: 'VaR, simulation', color: C2 }, { label: 'VaR, parametric (delta only)', color: C4 }], series: [{ type: 'area', data: H.p, color: C1 }, { type: 'line', data: H.p, color: C1, width: 1.5 }, { type: 'vline', value: -V, color: C2 }, { type: 'vline', value: -D, color: C4 }] });
      f.out.innerHTML = `<span>VaR 5%, simulation: <b>${n0(V * 1e7)}</b></span><span>Parametric: <b>${n0(D * 1e7)}</b></span>`;
      explain(f.calc, [
        ['Volatility for 10 days:', T`${P(v.value, 0)}\cdot\sqrt{\frac{10}{250}} = ${P(s, 2)}`],
        ['Parametric, with the delta of the position:', T`1.645\cdot ${P(s, 2)}\cdot(1 + ${F(n.value, 2)}\cdot ${F(-del, 3)})\cdot 10\,000\,000 = ${F(D * 1e7, 0)}`],
        ['Simulation: revalue everything on 2,000 paths, take the 100th worst.', T`${F(V * 1e7, 0)}`],
        ['When the share falls, the puts sold lose faster and faster (gamma). The normal distribution does not see this; simulation does.', null],
      ]);
    }
    upd();
  }

  function vizInc(root) {
    const f = frame(root, 'What does one position add to the VaR?', 'Three positions in millions, yearly volatility 20%, 12%, 25%; correlation of A and B 0.3, of A and C 0.5, of B and C −0.2. Daily VaR at 5%.');
    const a = slider(f.ctr, { label: 'A', min: 0, max: 50, step: 1, value: 20, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'B', min: 0, max: 50, step: 1, value: 20, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'C', min: 0, max: 50, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const s = [0.2, 0.12, 0.25], R = [[1, 0.3, 0.5], [0.3, 1, -0.2], [0.5, -0.2, 1]], k = 1.645 / Math.sqrt(250), W = [a.value, b.value, c.value], q = W2 => { let t = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) t += W2[i] * W2[j] * s[i] * s[j] * R[i][j]; return Math.sqrt(t); }, V = k * q(W), rows = ['A', 'B', 'C'].map((l, i) => { const W2 = W.slice(); W2[i] = 0; const cov = W.reduce((t, x, j) => t + x * s[i] * s[j] * R[i][j], 0), mv = q(W) > 0 ? k * cov / q(W) : 0; return [l, k * W[i] * s[i], V - k * q(W2), mv, mv * W[i]]; });
      f.plot.innerHTML = table(['Position', 'VaR alone', 'Incremental VaR (if removed)', 'Marginal VaR (per 1 million)', 'Contribution'], rows.map(r => [r[0], n3(r[1]), n3(r[2]), n4(r[3]), n3(r[4])]));
      f.out.innerHTML = `<span>VaR of the portfolio: <b>${n3(V)} million</b></span><span>Sum of VaRs alone: <b>${n3(rows.reduce((t, r) => t + r[1], 0))}</b></span><span>Sum of contributions: <b>${n3(rows.reduce((t, r) => t + r[4], 0))}</b></span>`;
      explain(f.calc, [
        ['Incremental VaR of C: the whole with C, minus the whole without C.', T`${F(V, 3)} - ${F(V - rows[2][2], 3)} = ${F(rows[2][2], 3)}`],
        ['Marginal VaR: effect of the next small unit. Times the position gives its contribution:', T`${F(rows[0][3], 4)}\cdot ${a.value} = ${F(rows[0][4], 3)}`],
        ['Contributions add up exactly to the VaR of the portfolio. VaRs alone and incremental VaRs do not.', null],
      ]);
    }
    upd();
  }

  function vizScen(root) {
    const f = frame(root, 'Sensitivities and scenarios', 'Portfolio: shares 40 million (beta 1.1), bonds 60 million (duration 7, convexity 70), 100,000 call options sold (share 100, delta 0.55, gamma 0.015, vega 0.20).');
    const s = slider(f.ctr, { label: 'Share market', min: -0.35, max: 0.3, step: 0.01, value: -0.2, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'Yields', min: -0.03, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Implied volatility, points', min: -10, max: 40, step: 1, value: 15, format: n0 }, upd);
    function upd() {
      const E = 40 * 1.1 * s.value, B = 60 * (-7 * y.value + 0.5 * 70 * y.value ** 2), d = 100 * s.value, raw = 0.55 * d + 0.5 * 0.015 * d * d + 0.2 * v.value, O = -0.1 * raw, t = E + B + O, X = [['Shares', E], ['Bonds', B], ['Options sold', O], ['Together', t]], M = Math.max(...X.map(x => Math.abs(x[1])), 0.01);
      f.plot.innerHTML = bars(X.map(([l, x]) => ({ label: l, off: x < 0 ? 50 - Math.abs(x) / M * 50 : 50, w: Math.abs(x) / M * 50, color: x < 0 ? C2 : C3, text: n2(x) })));
      f.out.innerHTML = `<span>Result: <b>${n2(t)} million</b> (${p1(t / 100)})</span>`;
      explain(f.calc, [
        ['Shares, by beta:', T`40\cdot 1.1\cdot(${P(s.value, 0)}) = ${F(E, 2)}`],
        ['Bonds, by duration and convexity:', T`60\cdot\left[-7\cdot(${P(y.value, 2)}) + \tfrac{1}{2}\cdot 70\cdot(${P(y.value, 2)})^2\right] = ${F(B, 2)}`],
        ['Options, by delta, gamma and vega (in units of money per option, 0.1 million sold):', T`-0.1\cdot\left[0.55\cdot(${F(d, 0)}) + \tfrac{1}{2}\cdot 0.015\cdot(${F(d, 0)})^2 + 0.20\cdot(${v.value})\right] = ${F(O, 2)}`],
        ['For large moves these are only approximations; a serious scenario analysis reprices every position fully.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Reverse stress test: what would make us insolvent?', 'Assets = equity × leverage. How large a fall uses up the equity?');
    const l = slider(f.ctr, { label: 'Leverage (assets / equity)', min: 1, max: 30, step: 1, value: 8, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Yearly volatility of the assets', min: 0.01, max: 0.3, step: 0.01, value: 0.06, format: p0 }, upd);
    function upd() {
      const x = 1 / l.value, z = x / v.value, p = normCdf(-z), S = [['Shares in 2008', -0.37 * 0.4], ['Bond crash of 2022', -0.13], ['Spring 2020 (five weeks)', -0.34 * 0.4], ['Rates up by 1 point (duration 5)', -0.05]];
      f.plot.innerHTML = table(['Scenario', 'Loss on assets', 'Loss on equity', ''], S.map(([a, b]) => [a, p1(b), p0(b * l.value), -b * l.value >= 1 ? '<b>insolvent</b>' : 'survives']));
      f.out.innerHTML = `<span>Critical fall: <b>${p1(x)}</b></span><span>In standard deviations: <b>${n1(z)}</b></span><span>Probability in a year (normal): <b>${p2(p)}</b></span>`;
      explain(f.calc, [
        ['Equity is used up if assets fall by:', T`\frac{1}{${l.value}} = ${P(x, 1)}`],
        ['In standard deviations:', T`\frac{${P(x, 1)}}{${P(v.value, 0)}} = ${F(z, 2)}`],
        ['The first and third scenarios assume 40% shares in the assets. A reverse stress test starts from the end: which event would ruin us, and how could it come about?', null],
      ]);
    }
    upd();
  }

  const vizLimit = root => caseLab(root, 'Which limit has been set?', 'Risk budget, position limit, scenario limit or stop-loss?', [
    ['“If the desk loses 2 million in a month, half of its positions must be sold.”', 3, '', 'Stop-loss limit. Its cousin, drawdown control, reduces positions gradually.'],
    ['“No more than 5% in the bonds of one issuer.”', 1, '', 'Position limit: guards against concentration, also in risks that VaR does not see.'],
    ['“If the events of 2008 were repeated, loss must not exceed 15%.”', 2, '', 'Scenario limit.'],
    ['“The yearly VaR of the firm is 100 million: 40 for shares, 35 for bonds, 25 for currencies.”', 0, '', 'Risk budgeting: distributes the total risk.'],
    ['“Each manager has an active risk of 2% at their disposal.”', 0, '', 'Risk budget as well, relative to a benchmark.'],
  ], ['Risk budget', 'Position limit', 'Scenario limit', 'Stop-loss']);

  KT.chapter({
    id: 'cfa2pm/var', level: 'II',
    kicker: 'CFA Level II · Portfolio Management',
    title: 'Measuring and Managing Market Risk',
    lead: '“How much can we lose tomorrow?” Everything, of course. VaR turns the question round: what is the loss that we will reach on only one day in twenty? One number, understood even by the board. But precisely because it is so simple, one has to know what it leaves out: what happens on that twentieth day.',
    tex: T`VaR = \left(\htmlClass{c-beta}{z\,\sigma_p} - \htmlClass{c-prem}{\mu_p}\right)\cdot V`,
    legend: [['c-beta', 'bad case: number of standard deviations × volatility'], ['c-prem', 'expected return over the horizon']],
    story: [
      ['vr-three', '<path d="M12 54 C36 52 44 12 60 12 S84 52 108 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 54 C24 53 32 46 38 36 V54 Z" fill="var(--hero-accent)"/>', 'Three methods', 'Parametric, historical, simulation'],
      ['vr-ext', '<rect x="16" y="38" width="12" height="16" fill="var(--hero-accent)"/><rect x="34" y="28" width="12" height="26" fill="var(--hero-accent)" opacity=".7"/><rect x="52" y="12" width="12" height="42" fill="currentColor" opacity=".6"/><rect x="70" y="22" width="12" height="32" fill="currentColor" opacity=".6"/><rect x="88" y="40" width="12" height="14" fill="currentColor" opacity=".6"/>', 'Relatives of VaR', 'CVaR, incremental, marginal'],
      ['vr-scen', '<path d="M66 6 L42 34 H60 L50 58 L82 26 H62 Z" fill="var(--hero-accent)"/><path d="M14 50 H36 M88 50 H106" stroke="currentColor" stroke-width="3"/>', 'Sensitivity, scenario', 'Stress, reverse stress'],
      ['vr-use', '<path d="M60 8 L98 20 V34 C98 48 80 54 60 58 C40 54 22 48 22 34 V20 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M44 32 L56 44 L78 22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Limits and institutions', 'Who uses what'],
    ],
    secs: [
      ['vr-theory', 'Theory', 'Theory: one number for risk', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>VaR</b><p>Value at risk: the smallest loss in the worst x% of periods.</p></div>
<div><b>Horizon</b><p>Period to which it applies: a day, two weeks, a year.</p></div>
<div><b>CVaR</b><p>Average loss in the tail. Also expected shortfall.</p></div>
<div><b>Risk factor</b><p>Quantity on which value depends: price, interest rate, volatility.</p></div>
<div><b>Lookback period</b><p>Past period from which data are taken.</p></div>
<div><b>Sensitivity</b><p>Effect of a small change in one factor.</p></div>
<div><b>Scenario</b><p>Several factors change together.</p></div>
<div><b>Economic capital</b><p>Capital needed to survive very bad cases.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Around 1990 <b>Dennis Weatherstone</b>, chairman of J.P. Morgan, asked for one page every day at 4:15 p.m.: how much could the bank lose in the next 24 hours? From this “4:15 report” grew the method, which the bank published free of charge in 1994 under the name <b>RiskMetrics</b>, and which regulators soon adopted. In 2008 it turned out what it does not show: losses beyond VaR, and that the past two calm years are a bad guide. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>“The one-day 5% VaR is 1 million” means: on 5% of days we expect to lose <b>at least</b> 1 million. Equivalent: on 95% of days the loss is at most this. It does <b>not</b> mean the largest possible loss. Three elements belong to it, without which the number is meaningless: an amount, a probability, a horizon.</p>
<deal flow>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The portfolio does not change during the horizon.</b> And can be sold: VaR does not contain illiquidity.</p>
<p><b>2. The past resembles the future.</b> All three methods take their inputs from there.</p>
<p><b>3. Normal distribution (parametric only).</b> Real returns have fat tails, options are not linear.</p>
<p><b>4. Correlations are stable.</b> In a crisis they jump towards one, and diversification disappears.</p>
</div>`],
      ['vr-three', 'Three methods', 'Parametric, historical and Monte Carlo VaR', T`
<viz param>
<viz hist>
<viz mc>
<table class="t"><tr><th>Method</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td>Parametric (variance–covariance)</td><td>simple, quick</td><td>normal distribution; wrong for options</td></tr>
<tr><td>Historical simulation</td><td>real events with fat tails, no distribution needed</td><td>only what has happened; equal weight for old data</td></tr>
<tr><td>Monte Carlo</td><td>any distribution, any instrument</td><td>as good as its assumptions; computing time; false accuracy</td></tr></table>
<p><b>Conversion between horizons:</b> with zero expected return, VaR for h days = one-day VaR × √h.</p>`],
      ['vr-ext', 'Relatives of VaR', 'Limits of VaR and its extensions', T`
<div class="compare"><div><h4>Advantages of VaR</h4><p>Simple concept, one number, comparable across units and asset classes, basis for allocating capital and evaluating performance, can be verified afterwards (backtesting), accepted by regulators.</p></div><div><h4>Limitations</h4><p>Subjective choices; underestimates rare events; does not deal with illiquidity; correlation risk; sensitive to trends and volatility regimes; misunderstood as worst case; looks only at the left tail; oversimplifies.</p></div></div>
<table class="t"><tr><th>Measure</th><th>Question answered</th></tr>
<tr><td>CVaR</td><td>If it is worse than VaR, how bad is it on average?</td></tr>
<tr><td>Incremental VaR</td><td>How does VaR change if I change a position to a given extent?</td></tr>
<tr><td>Marginal VaR</td><td>And for a very small change (derivative)?</td></tr>
<tr><td>Relative VaR (ex ante tracking error)</td><td>How far may I lag behind the benchmark?</td></tr></table>
<viz inc>`],
      ['vr-scen', 'Sensitivity, scenario', 'Sensitivity, scenario and stress', T`
<viz scen>
<table class="t"><tr><th>Asset</th><th>First-order</th><th>Second-order</th></tr>
<tr><td>Share</td><td>beta</td><td></td></tr>
<tr><td>Bond</td><td>duration</td><td>convexity</td></tr>
<tr><td>Option</td><td>delta; vega for volatility</td><td>gamma</td></tr></table>
<div class="compare"><div><h4>Historical scenario</h4><p>October 1987, 2008, spring 2020 again, with today’s portfolio. Really happened, but will not happen the same way.</p></div><div><h4>Hypothetical scenario</h4><p>“What if a clearing house fails?” Can be more extreme than the past, but the probability is unknown.</p></div></div>
<viz lev>
<table class="t"><tr><th></th><th>Probability</th><th>Several factors together</th><th>Past needed</th></tr>
<tr><td>VaR</td><td>yes</td><td>yes</td><td>yes</td></tr>
<tr><td>Sensitivity</td><td>no</td><td>one at a time</td><td>no</td></tr>
<tr><td>Scenario</td><td>no</td><td>yes</td><td>no</td></tr></table>
<p>They complement each other: none is enough alone.</p>`],
      ['vr-use', 'Limits and institutions', 'Risk limits, capital, and who looks at what', T`
<viz limit>
<table class="t"><tr><th>Institution</th><th>Main measures</th></tr>
<tr><td>Bank</td><td>VaR of the trading book, stress tests, economic capital, leverage, mismatch of assets and liabilities (liquidity gap), sensitivities</td></tr>
<tr><td>Asset manager, traditional</td><td>ex ante tracking error, active weights, beta, duration, liquidity, redemption risk</td></tr>
<tr><td>Hedge fund</td><td>gross and net exposure, leverage, VaR, drawdown, stop-loss, sensitivities</td></tr>
<tr><td>Pension fund</td><td>surplus at risk: assets and liabilities together; interest rate and curve risk; hedging and return-seeking parts</td></tr>
<tr><td>Property and casualty insurer</td><td>economic capital, VaR, scenarios with market and catastrophe together</td></tr>
<tr><td>Life insurer</td><td>duration of assets and liabilities, long-term guarantees, scenarios for surplus</td></tr></table>
<h3>Capital allocation</h3>
<p>Capital goes where the return for the unit of risk is highest, not simply where return is highest. Example: unit X brings 12 million with a VaR of 60, unit Y 9 million with 30. Y is better: 0.30 against 0.20.</p>`],
      ['vr-prac', 'In practice', 'How is it done in practice? Exceeding the VaR', T`
<ol class="steps">
<li><b>7:00</b><span class="who">risk system</span><p>One-day 1% VaR 4.2 million (limit 5).</p></li>
<li><b>16:30</b><p>Result of the day: −6.1 million. An exception: the loss is larger than VaR.</p></li>
<li><b>First question</b><span class="who">risk manager</span><p>How many this year? The fourth in 210 days. Expected number: 2.1.</p></li>
<li><b>Bad luck or bad model?</b><p>Probability of at least four with a good model: 16%. Not yet proof, but a warning.</p></li>
<li><b>Investigation</b><span class="who">quantitative team</span><p>The lookback period is two calm years. With the data of 2020 VaR would be 6.8.</p></li>
<li><b>Explanation of the result</b><p>5.0 of the 6.1 million came from widening credit spreads, where the sensitivity limit was almost full.</p></li>
<li><b>Measures</b><span class="who">risk committee</span><p>A stressed VaR beside the normal one, credit positions reduced by 20%, scenario limit introduced.</p></li>
</ol>`],
    ],
    deals: {
      flow: { w: 740, h: 130, aria: 'Steps of calculating VaR', nodes: { A: { x: 95, y: 60, label: 'Positions', sub: 'what we hold today', kind: 'mkt', w: 145 }, B: { x: 285, y: 60, label: 'Risk factors', sub: 'price, rate, volatility', kind: 'mkt', w: 160 }, C: { x: 480, y: 60, label: 'Distribution', sub: 'one of three methods', kind: 'bank', w: 155 }, D: { x: 665, y: 60, label: 'VaR', sub: 'left tail', kind: 'me', w: 105 } }, edges: [{ from: 'A', to: 'B', color: 'c1' }, { from: 'B', to: 'C', color: 'c4' }, { from: 'C', to: 'D', color: 'c2' }], caption: 'First two decisions: probability and horizon. Only then the choice of method.' },
    },
    viz: { param: vizParam, hist: vizHist, mc: vizMc, inc: vizInc, scen: vizScen, lev: vizLev, limit: vizLimit },
    qa: [
      ['Interpret a one-day 5% VaR of 3 million in two ways. What does it not mean?', 'On 5% of days the loss is expected to be at least 3 million; equivalently, on 95% of days it is not more than 3 million. It does not mean that the largest loss is 3 million, and does not say how large it is when exceeded; for this CVaR is needed.', ['at least, in 5%', 'at most, in 95%', 'not a maximum']],
      ['Compare the three estimation methods.', 'The parametric method assumes normal distribution and is quick, but unsuitable for options. Historical simulation applies actual past changes to today’s portfolio, needs no distribution, but only knows what has happened. Monte Carlo draws from assumed distributions, is flexible, handles complicated instruments, but its quality depends on the assumptions and it requires much computation.', ['normality', 'past changes', 'random draws']],
      ['What do CVaR, incremental, marginal and relative VaR add?', 'CVaR is the average loss beyond VaR. Incremental VaR is the change in total VaR due to a definite change in a position, marginal VaR to a very small one, which lets us split VaR into contributions. Relative VaR measures the possible shortfall against a benchmark, that is ex ante tracking error.', ['tail average', 'effect of position', 'against benchmark']],
      ['Why are sensitivity and scenario analysis necessary beside VaR?', 'VaR relies on the past and gives a probability but no cause. Sensitivities show how exposed we are to single factors, scenarios how the portfolio behaves if several factors change at once, even to an extent never seen. They contain no probability, thus the three complement each other. A reverse stress test looks for events that would lead to failure.', ['exposure by factor', 'joint changes', 'no probability']],
      ['How do risk measures become constraints and decisions?', 'Risk budgeting distributes the permitted total risk among units or positions. Position limits prevent concentration, scenario limits restrict losses in given events, stop-loss limits require reduction after losses. Capital is allocated according to return on risk rather than return alone.', ['risk budget', 'three kinds of limits', 'risk-adjusted return']],
    ],
    probs: [
      ['Parametric VaR', 'Portfolio of 50 million; yearly expected return 7.5%, volatility 14%. Daily 5% VaR (250 days, z = 1.65)?', [
        ['Daily values', T`$$\mu = 0.03\%,\qquad \sigma = 14\%/\sqrt{250} = 0.885\%$$`],
        ['VaR', T`$$1.65\cdot 0.885\% - 0.03\% = 1.431\%$$`],
        ['In money', T`$$50\,000\,000\cdot 1.431\% = 715\,000$$`]]],
      ['Two assets', '70% shares (volatility 20%), 30% bonds (6%), correlation 0.1. Expected yearly return 7%. Yearly 1% VaR (z = 2.33)?', [
        ['Volatility', T`$$\sqrt{0.14^2 + 0.018^2 + 2\cdot 0.14\cdot 0.018\cdot 0.1} = 14.29\%$$`],
        ['VaR', T`$$2.33\cdot 14.29 - 7 = 26.3\%$$`]]],
      ['Historical VaR and CVaR', '100 days; the six worst returns: −4.8; −3.9; −3.1; −2.7; −2.5; −2.2%. 5% VaR and CVaR?', [
        ['VaR', T`The fifth worst: $2.5\%$.`],
        ['CVaR', T`$$\frac{4.8 + 3.9 + 3.1 + 2.7 + 2.5}{5} = 3.4\%$$`]]],
      ['Scenario', 'Bond portfolio of 80 million, duration 6, convexity 50. Yields rise by 2 points. Loss?', [
        ['Relative', T`$$-6\cdot 2\% + \tfrac{1}{2}\cdot 50\cdot(2\%)^2 = -12\% + 1\% = -11\%$$`],
        ['In money', T`$$-8.8\ \text{million}$$`]]],
      ['Conversion', 'Daily VaR 1.2 million, expected return negligible. Ten-day VaR? Why is it only an approximation?', [
        ['Square root rule', T`$$1.2\cdot\sqrt{10} = 3.79\ \text{million}$$`],
        ['Limits', T`It assumes independent days and an unchanged portfolio; in a crisis bad days follow one another.`]]],
    ],
    vignette: '<p><b>Case.</b> Keziah Romano is the risk manager of an asset manager. The multi-asset fund has 200 million, a yearly expected return of 5% and volatility of 10% (250 days). She calculates daily VaR at 5% with z = 1.65. In historical simulation with 500 days the 25 worst returns average −1.9%, the 25th worst is −1.25%. The fund holds 80 million in bonds with a duration of 5 (convexity negligible). A colleague writes many out-of-the-money puts in another fund. The president asks: “So we cannot lose more than the VaR in one day, right?”</p>',
    mcq: [
      ['Daily volatility:', ['0.63%', '0.04%', '1.00%'], 0, '10%/√250.'],
      ['Parametric daily 5% VaR:', ['2.05 million', '2.09 million', '1.25 million'], 0, '(1.65·0.632 − 0.02)%·200.'],
      ['VaR by historical simulation:', ['2.5 million', '3.8 million', '1.9 million'], 0, '1.25%.'],
      ['CVaR:', ['3.8 million', '2.5 million', '6.3 million'], 0, '1.9%.'],
      ['The right answer to the president is:', ['No: on 5% of days we expect to lose at least this much.', 'Yes, with a certainty of 95%.', 'Yes, since the horizon is one day.'], 0, 'VaR is a minimum loss for the worst 5% of days, not a maximum. It says nothing about how far beyond it the loss may go.'],
      ['Loss on the bonds if yields rise by 1.5 points:', ['6.0 million', '4.0 million', '1.2 million'], 0, '80·5·1.5%.'],
      ['For the fund with sold puts the least suitable method is:', ['parametric', 'historical simulation', 'Monte Carlo'], 0, 'Sold puts have a strongly skewed profit distribution. The parametric method replaces it with a symmetrical normal distribution.'],
      ['The effect of removing a position completely on VaR is:', ['incremental VaR', 'marginal VaR', 'CVaR'], 0, 'Incremental VaR compares VaR with and without the position. Marginal VaR refers to a very small change.'],
      ['The disadvantage of historical simulation:', ['it only knows events of the past', 'it assumes normal distribution', 'it cannot handle options'], 0, 'What did not occur in the 500 days does not exist for the method. In return, no distribution has to be assumed.'],
      ['A pension fund looks above all at:', ['the risk of assets and liabilities together', 'daily VaR of the trading book', 'gross exposure'], 0, 'What matters is whether the pensions can be paid. Falling interest rates may be more dangerous for it than falling shares.'],
      ['Which gives a probability?', ['VaR', 'sensitivity analysis', 'hypothetical scenario'], 0, 'VaR combines an amount with a probability and a horizon. Sensitivities and scenarios say how much is lost, but not how likely it is.'],
      ['“If the loss in a month reaches 3%, positions must be cut”: this is', ['a stop-loss limit', 'a position limit', 'a risk budget'], 0, 'The limit is triggered by accumulated losses in a period. A position limit would restrict the size from the beginning.'],
    ],
    sum: {
      formulas: [['parametric VaR', T`$(z\sigma - \mu)\cdot V$`, 'z: 1.65 for 5%, 2.33 for 1%'], ['time', T`$\mu_h = \mu h/250,\ \sigma_h = \sigma\sqrt{h/250}$`, ''], ['CVaR', 'average of losses beyond VaR', ''], ['contribution', 'marginal VaR × position', 'they add up'], ['bond', T`$-D\Delta y + \tfrac12 C(\Delta y)^2$`, ''], ['option', T`$\Delta\cdot\Delta S + \tfrac12\Gamma(\Delta S)^2 + \text{vega}\cdot\Delta\sigma$`, '']],
      mistakes: [['VaR is the largest loss.', 'The smallest one in the tail.'], ['Volatility divided by 250.', 'By its square root.'], ['Sign of μ wrong.', 'Expected return reduces VaR.'], ['Scenario has a probability.', 'It has not.']],
      terms: [['CVaR', 'conditional VaR, expected shortfall'], ['IVaR, MVaR', 'incremental, marginal VaR'], ['reverse stress test', 'starts from failure'], ['surplus at risk', 'VaR of assets minus liabilities'], ['drawdown', 'fall from the last peak'], ['exception', 'day with a loss larger than VaR']],
      goals: [['VaR: meaning, methods, calculation', '<a href="#vr-three">Part 1</a>, T1–T2, P1–P3, P5'], ['Advantages, limitations, extensions', '<a href="#vr-ext">Part 2</a>, T3'], ['Sensitivity, scenario, stress', '<a href="#vr-scen">Part 3</a>, T4, P4'], ['Limits, capital, institutions', '<a href="#vr-use">Part 4</a>, T5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2pm/factors">Using Multifactor Models</a>. Next: <a href="#/cfa2pm/backtest">Backtesting and Simulation</a>.',
    },
    defs: { z: ['Number of standard deviations', '1.65 for 5%, 2.33 for 1%.'], s: ['Volatility', 'Of the portfolio, over the horizon.'], m: ['Expected return over the horizon', ''], V: ['Value of the portfolio', ''], D: ['Duration', ''], C: ['Convexity', ''], h: ['Horizon in days', ''] },
    symbols: [['z', 'z'], [T`\sigma_p`, 's'], [T`\sigma_h`, 's'], [T`\sigma`, 's'], [T`\mu_p`, 'm'], [T`\mu_h`, 'm'], [T`\mu`, 'm'], ['V', 'V'], ['h', 'h']],
    terms: [['fat tails', 'Extreme events are more frequent than in a normal distribution.'], ['backtesting', 'Comparing past forecasts with what happened.'], ['trading book', 'Positions of a bank held for trading.'], ['leverage', 'Ratio of assets to own capital.'], ['regulators', 'Authorities supervising the markets.'], ['clearing house', 'Institution that stands between buyers and sellers.'], ['gamma', 'Change of delta when the price moves.']],
  });
})();
