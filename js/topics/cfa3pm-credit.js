/* CFA Level III pathway · Portfolio Management · Fixed-Income Active Management: Credit Strategies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, normInv, normPdf, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h2 = sp(p2), bp = v => sp(n0)(v * 1e4) + ' bp', b0 = v => n0(v * 1e4) + ' bp';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  function vizFair(root) {
    const f = frame(root, 'What spread is fair for default?', 'What we receive above the government yield, and what we lose on average.');
    const p = slider(f.ctr, { label: 'Probability of default a year', min: 0, max: 0.12, step: 0.001, value: 0.02, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Market spread', min: 0, max: 0.12, step: 0.0005, value: 0.021, format: b0 }, upd);
    function upd() {
      const L = p.value * (1 - r.value), X = linspace(0, 0.12, 40);
      draw(f.plot, { height: 200, x: { domain: [0, 0.12], label: 'Probability of default', format: p0 }, y: { domain: [0, 0.12], label: 'Spread', format: p0 }, legend: [{ label: 'expected loss', color: C2 }, { label: 'market spread', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, x * (1 - r.value)]), color: C2, width: 3 }, { type: 'hline', value: s.value, color: C1 }, { type: 'points', data: [[p.value, L]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Expected loss: <b>${b0(L)}</b></span><span>Remains for risk and liquidity: <b>${bp(s.value - L)}</b></span>`;
      explain(f.calc, [
        ['Loss given default:', T`1 - ${F(r.value, 2)} = ${F(1 - r.value, 2)}`],
        ['Expected loss a year:', T`${P(p.value, 1)}\cdot ${F(1 - r.value, 2)} = ${P(L, 2)}`],
        [s.value > 0 && r.value < 1 ? 'Probability of default which the market spread would just cover:' : '', T`\frac{${P(s.value, 2)}}{${F(1 - r.value, 2)}} = ${P(s.value / (1 - r.value), 2)}`],
        ['A second-lien bond of the same firm has the same probability of default, but lower recovery, so its spread has to be larger.', null],
      ]);
    }
    upd();
  }

  function vizEmp(root) {
    const f = frame(root, 'Why does a high-yield bond hardly react to interest rates?', 'In a recession the government yield falls, but the spread rises.');
    const d = slider(f.ctr, { label: 'Analytical duration', min: 1, max: 10, step: 0.1, value: 4.4, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'Change of the government yield', min: -0.02, max: 0.02, step: 0.001, value: -0.01, format: bp }, upd);
    const b = slider(f.ctr, { label: 'Spread change per 1 unit of yield change', min: -1.2, max: 0, step: 0.05, value: -0.7, format: n2 }, upd);
    function upd() {
      const s = b.value * y.value, a = -d.value * y.value * 100, c = -d.value * s * 100;
      f.plot.innerHTML = bars([{ label: 'Government yield', color: C1, ...mid(a, 2.5), text: h2(a / 100) }, { label: 'Spread', color: C2, ...mid(c, 2.5), text: h2(c / 100) }, { label: 'Price', color: C3, ...mid(a + c, 2.5), text: h2((a + c) / 100) }]);
      f.out.innerHTML = `<span>Empirical duration: <b>${n2(d.value * (1 + b.value))}</b> instead of ${n1(d.value)}</span>`;
      explain(f.calc, [
        ['Change of the spread:', T`${F(b.value, 2)}\cdot ${FP(y.value * 1e4, 0)} = ${F(s * 1e4, 0)}\ \text{bp}`],
        ['Price:', T`-${F(d.value, 1)}\cdot(${F(y.value * 1e4, 0)} + ${FP(s * 1e4, 0)})\ \text{bp} = ${P((a + c) / 100, 2)}`],
        ['Duration measured from market prices:', T`${F(d.value, 1)}\cdot(1 - ${F(-b.value, 2)}) = ${F(d.value * (1 + b.value), 2)}`],
        ['The lower the rating, the stronger the opposite movement, so the smaller the empirical duration. For government bonds the two agree.', null],
      ]);
    }
    upd();
  }

  function vizMeas(root) {
    const f = frame(root, 'One bond, several spreads', 'Government yields: 5 years 2.6%, 10 years 3.1%, 20 years 3.6%. Swap spreads: 15, 25 and 30 bp.');
    const m = slider(f.ctr, { label: 'Maturity of the corporate bond', min: 5, max: 20, step: 0.5, value: 8, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'Its yield', min: 0.03, max: 0.1, step: 0.001, value: 0.052, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Its coupon', min: 0.03, max: 0.1, step: 0.001, value: 0.05, format: p1 }, upd);
    function upd() {
      const M = m.value, up = M > 10, S = up ? 10 : 5, L = up ? 20 : 10, g = { 5: 0.026, 10: 0.031, 20: 0.036 }, q = { 5: 0.0015, 10: 0.0025, 20: 0.003 }, w = (M - S) / (L - S), G = (1 - w) * g[S] + w * g[L], Q = (1 - w) * q[S] + w * q[L], N = M - S < L - M ? S : L, r = [['Yield spread', y.value - g[N]], ['G-spread', y.value - G], ['I-spread', y.value - G - Q], ['Asset swap spread', c.value - G - Q]];
      f.plot.innerHTML = bars(r.map(([a, v], i) => ({ label: a, color: [C1, C2, C3, C4][i], ...(v < 0 ? mid(v, 0) : { off: 0, w: v * 1200 }), text: b0(v) })));
      f.out.innerHTML = `<span>Interpolated government yield: <b>${p2(G)}</b></span><span>Swap rate: <b>${p2(G + Q)}</b></span>`;
      explain(f.calc, [
        ['Weight of the longer benchmark:', T`\frac{${F(M, 1)} - ${S}}{${L} - ${S}} = ${F(w, 2)}`],
        ['Interpolated yield:', T`${F(1 - w, 2)}\cdot ${P(g[S], 1)} + ${F(w, 2)}\cdot ${P(g[L], 1)} = ${P(G, 2)}`],
        ['G-spread and I-spread:', T`\begin{aligned}&${P(y.value, 1)} - ${P(G, 2)} = ${P(y.value - G, 2)}\\ &${P(y.value, 1)} - ${P(G + Q, 2)} = ${P(y.value - G - Q, 2)}\end{aligned}`],
        [T`The simple yield spread uses the nearest bond (${N} years), so it mixes in the slope of the curve.`, null],
      ]);
    }
    upd();
  }

  function vizFrn(root) {
    const f = frame(root, 'Floating-rate note: small rate risk, large spread risk', 'Quarterly payments, 100 of face value.');
    const m = slider(f.ctr, { label: 'Reference rate', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Quoted margin', min: 0, max: 0.05, step: 0.0005, value: 0.009, format: b0 }, upd);
    const d = slider(f.ctr, { label: 'Discount margin', min: 0, max: 0.08, step: 0.0005, value: 0.015, format: b0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    const pv = (M, Q, D, N) => { const c = 100 * (M + Q) / 4, r = (M + D) / 4; let s = 0; for (let t = 1; t <= 4 * N; t++) s += c / (1 + r) ** t; return s + 100 / (1 + r) ** (4 * N); };
    function upd() {
      const A = pv(m.value, q.value, d.value, n.value), X = linspace(0, 0.08, 50), e = 0.0001, sD = (pv(m.value, q.value, d.value - e, n.value) - pv(m.value, q.value, d.value + e, n.value)) / (2 * e * A), rD = (pv(m.value - e, q.value, d.value, n.value) - pv(m.value + e, q.value, d.value, n.value)) / (2 * e * A), Y = X.map(x => pv(m.value, q.value, x, n.value));
      draw(f.plot, { height: 200, x: { domain: [0, 0.08], label: 'Discount margin', format: p0 }, y: { domain: [Math.min(...Y) - 2, Math.max(...Y) + 2], label: 'Price', format: n0 }, series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'vline', value: q.value, color: C2 }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[d.value, A]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Price: <b>${n2(A)}</b></span><span>Rate duration: <b>${n2(rD)}</b></span><span>Spread duration: <b>${n2(sD)}</b></span>`;
      const c = 100 * (m.value + q.value) / 4, r = (m.value + d.value) / 4;
      explain(f.calc, [
        ['Quarterly payment:', T`100\cdot\frac{${P(m.value, 2)} + ${P(q.value, 2)}}{4} = ${F(c, 3)}`],
        ['Quarterly discount rate:', T`\frac{${P(m.value, 2)} + ${P(d.value, 2)}}{4} = ${P(r, 3)}`],
        ['Price:', T`\sum_{t=1}^{${4 * n.value}}\frac{${F(c, 3)}}{(${F(1 + r, 5)})^t} + \frac{100}{(${F(1 + r, 5)})^{${4 * n.value}}} = ${F(A, 2)}`],
        [d.value > q.value ? 'The market demands more than the note pays: price below par.' : d.value < q.value ? 'The note pays more than demanded: price above par.' : 'The two margins are equal: price is par.', null],
      ]);
    }
    upd();
  }

  function vizExc(root) {
    const f = frame(root, 'Expected excess spread: which rating is worth it?', 'Three classes of bonds. Spread changes are proportional to their level.');
    const s = slider(f.ctr, { label: 'Spreads change by', min: -0.4, max: 1, step: 0.05, value: 0.1, format: v => sp(p0)(v) }, upd);
    const l = slider(f.ctr, { label: 'Expected losses change by', min: -0.4, max: 1, step: 0.05, value: 0, format: v => sp(p0)(v) }, upd);
    const h = slider(f.ctr, { label: 'Horizon, years', min: 0, max: 2, step: 0.25, value: 1, format: n2 }, upd);
    const D = [['A', 0.009, 5.5, 0.0005], ['BBB', 0.017, 5.2, 0.0025], ['BB', 0.034, 4.1, 0.0105]];
    function upd() {
      const E = D.map(([n, o, d, x]) => [o * h.value, d * o * s.value, x * (1 + l.value) * h.value]), R = E.map(e => e[0] - e[1] - e[2]), i = R.indexOf(Math.max(...R)), b = D[2];
      f.plot.innerHTML = table(['Class', 'OAS', 'Duration × spread', 'Income', 'Spread change', 'Loss', 'Excess'], D.map((x, k) => [x[0], b0(x[1]), n0(x[2] * x[1] * 1e4), p2(E[k][0]), h2(-E[k][1]), h2(-E[k][2]), h2(R[k])]), [i]) + bars(D.map((x, k) => ({ label: x[0], color: R[k] < 0 ? C2 : C3, ...mid(R[k], 330), text: h2(R[k]) })));
      f.out.innerHTML = `<span>Best now: <b>${D[i][0]}</b></span>`;
      explain(f.calc, [
        ['BB: income for the horizon', T`340\ \text{bp}\cdot ${F(h.value, 2)} = ${P(E[2][0], 2)}`],
        ['Loss of price from the spread change:', T`4.1\cdot(${F(s.value, 2)}\cdot 3.40\%) = ${P(E[2][1], 2)}`],
        ['Expected default loss:', T`1.05\%\cdot ${F(1 + l.value, 2)}\cdot ${F(h.value, 2)} = ${P(E[2][2], 2)}`],
        ['Excess spread:', T`${P(E[2][0], 2)} - ${PP(E[2][1], 2)} - ${P(E[2][2], 2)} = ${P(R[2], 2)}`],
        ['Duration times spread (DTS) shows who loses most from the same proportional change.', null],
      ]);
    }
    upd();
  }

  function vizZ(root) {
    const f = frame(root, 'Altman’s z-score', 'A simple statistical (reduced-form style) model for industrial firms, from five ratios.');
    const a = slider(f.ctr, { label: 'Working capital / assets', min: -0.3, max: 0.6, step: 0.01, value: 0.15, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Retained earnings / assets', min: -0.5, max: 0.8, step: 0.01, value: 0.2, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'EBIT / assets', min: -0.2, max: 0.4, step: 0.01, value: 0.08, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Market value of equity / liabilities', min: 0, max: 4, step: 0.05, value: 0.9, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Sales / assets', min: 0, max: 2.5, step: 0.05, value: 1, format: n2 }, upd);
    function upd() {
      const v = [1.2 * a.value, 1.4 * b.value, 3.3 * c.value, 0.6 * d.value, 0.999 * e.value], z = v.reduce((x, y) => x + y, 0);
      f.plot.innerHTML = bars(['Liquidity', 'Past profit', 'Profitability', 'Leverage', 'Turnover'].map((n, i) => ({ label: n, color: v[i] < 0 ? C2 : C1, ...mid(v[i], 18), text: sp(n2)(v[i]) })));
      f.out.innerHTML = `<span>z = <b>${n2(z)}</b></span><span><b>${z > 3 ? 'low probability of default' : z < 1.8 ? 'high probability of default' : 'grey zone'}</b></span>`;
      explain(f.calc, [
        ['Sum:', T`\begin{aligned}&1.2\cdot ${FP(a.value, 2)} + 1.4\cdot ${FP(b.value, 2)} + 3.3\cdot ${FP(c.value, 2)}\\ &+ 0.6\cdot ${F(d.value, 2)} + 0.999\cdot ${F(e.value, 2)} = ${F(z, 2)}\end{aligned}`],
        ['Above 3: safe; below 1.8: distress is likely; between: uncertain.', null],
        ['A structural model asks something else: how many standard deviations is the value of assets above debt?', null],
      ]);
    }
    upd();
  }

  function vizCds(root) {
    const f = frame(root, 'Price of a CDS and profit of the two sides', 'Notional 10 million. The coupon is standard: 1% (investment grade) or 5% (high yield).');
    const t = slider(f.ctr, { label: 'Coupon', min: 0, max: 1, step: 1, value: 1, format: v => v ? '5%' : '1%' }, upd);
    const s = slider(f.ctr, { label: 'CDS spread today', min: 0.002, max: 0.1, step: 0.001, value: 0.042, format: b0 }, upd);
    const n = slider(f.ctr, { label: 'CDS spread later', min: 0.002, max: 0.1, step: 0.001, value: 0.05, format: b0 }, upd);
    const d = slider(f.ctr, { label: 'Spread duration', min: 1, max: 9, step: 0.1, value: 4.3, format: n1 }, upd);
    function upd() {
      const c = t.value ? 0.05 : 0.01, p = 1 + (c - s.value) * d.value, u = (s.value - c) * d.value, g = (n.value - s.value) * d.value;
      f.plot.innerHTML = bars([{ label: 'Protection buyer', color: C1, ...mid(g * 10, 12), text: sp(n2)(g * 10) + ' million' }, { label: 'Protection seller', color: C2, ...mid(-g * 10, 12), text: sp(n2)(-g * 10) + ' million' }]);
      f.out.innerHTML = `<span>CDS price: <b>${n2(100 * p)}</b></span><span>Upfront: <b>${n3(Math.abs(u) * 10)} million</b>, paid by the ${u > 0 ? 'buyer' : 'seller'}</span>`;
      explain(f.calc, [
        ['Price:', T`1 + (${P(c, 0)} - ${P(s.value, 1)})\cdot ${F(d.value, 1)} = ${F(p, 4)}`],
        ['Upfront premium:', T`(${P(s.value, 1)} - ${P(c, 0)})\cdot ${F(d.value, 1)}\cdot 10 = ${F(u * 10, 3)}`],
        ['After the change, for the protection buyer:', T`(${P(n.value, 1)} - ${P(s.value, 1)})\cdot ${F(d.value, 1)}\cdot 10 = ${F(g * 10, 3)}`],
        ['Who buys protection is short credit risk: profits when spreads widen. Who sells it behaves like the owner of a bond without paying for the bond.', null],
      ]);
    }
    upd();
  }

  function vizCurve(root) {
    const f = frame(root, 'Trading the slope of the spread curve', '5-year CDS: spread duration 4.7. 10-year: 8.9. Notional of the 5-year leg: 50 million; the other has the same BPV.');
    const t = slider(f.ctr, { label: 'View', min: 0, max: 1, step: 1, value: 0, format: v => v ? 'steepening' : 'flattening' }, upd);
    const a = slider(f.ctr, { label: '5-year spread changes', min: -0.01, max: 0.01, step: 0.0005, value: 0.0005, format: bp }, upd);
    const b = slider(f.ctr, { label: '10-year spread changes', min: -0.01, max: 0.01, step: 0.0005, value: -0.0015, format: bp }, upd);
    function upd() {
      const N = 50 * 4.7 / 8.9, q = t.value ? -1 : 1, x = q * a.value * 4.7 * 50, y = -q * b.value * 8.9 * N, k = 45 / Math.max(0.5, Math.abs(x), Math.abs(y), Math.abs(x + y));
      f.plot.innerHTML = bars([{ label: `5 years: ${t.value ? 'sold' : 'bought'}`, color: C1, ...mid(x, k), text: sp(n2)(x) }, { label: `10 years: ${t.value ? 'bought' : 'sold'}`, color: C2, ...mid(y, k), text: sp(n2)(y) }, { label: 'Together', color: C3, ...mid(x + y, k), text: sp(n2)(x + y) }]);
      f.out.innerHTML = `<span>Notional of 10 years: <b>${n1(N)} million</b></span><span>Result: <b>${sp(n2)(x + y)} million</b></span>`;
      explain(f.calc, [
        ['Notional of the other leg:', T`50\cdot\frac{4.7}{8.9} = ${F(N, 2)}`],
        ['One basis point on both legs:', T`50\ \text{m}\cdot 4.7\cdot 0.0001 = 23{,}500`],
        ['Result:', T`${t.value ? '-' : ''}23{,}500\cdot ${FP(a.value * 1e4, 0)} ${t.value ? '+' : '-'} 23{,}500\cdot ${FP(b.value * 1e4, 0)} = ${F((x + y) * 1e6, 0)}`],
        [t.value ? 'Steepening: long spreads rise relative to short ones, so protection is bought on the long maturity.' : 'Flattening: long spreads fall relative to short ones, so protection is sold on the long maturity.', null],
      ]);
    }
    upd();
  }

  function vizTail(root) {
    const f = frame(root, 'How large can the bad day be?', '500 simulated daily returns of a credit portfolio of 100 million; on some days the market jumps.');
    const v = slider(f.ctr, { label: 'Ordinary daily volatility', min: 0.001, max: 0.01, step: 0.0005, value: 0.003, format: p2 }, upd);
    const j = slider(f.ctr, { label: 'Days with a jump', min: 0, max: 0.08, step: 0.005, value: 0.02, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Confidence', min: 0.9, max: 0.99, step: 0.01, value: 0.99, format: p0 }, upd);
    let seed = 5; button(f, 'New sample', () => { seed++; upd(); });
    function upd() {
      const r = rng(seed), N = 500, x = Array.from({ length: N }, () => { const z = normal(r), u = r(), J = r(); return 0.0002 + v.value * z - (u < j.value ? 0.008 + 0.02 * J : 0); }), m = x.reduce((a, b) => a + b, 0) / N, s = Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / (N - 1)), S = x.slice().sort((a, b) => a - b), k = Math.max(1, Math.round((1 - c.value) * N)), H = -S[k - 1], E = -S.slice(0, k).reduce((a, b) => a + b, 0) / k, z = normInv(c.value), G = z * s - m;
      draw(f.plot, { height: 200, x: { domain: [0, N], label: 'Day', format: n0 }, y: { domain: [Math.min(S[0], -E) * 1.1, S[N - 1] * 1.2], label: 'Return', format: p1 }, legend: [{ label: 'parametric VaR', color: C4 }, { label: 'historical VaR', color: C2 }], series: [{ type: 'points', data: x.map((q, i) => [i, q]), color: C1, r: 1.8 }, { type: 'hline', value: -G, color: C4 }, { type: 'hline', value: -H, color: C2 }] });
      f.out.innerHTML = `<span>Parametric VaR: <b>${n2(100 * G)} million</b></span><span>Historical: <b>${n2(100 * H)} million</b></span><span>Average loss beyond it: <b>${n2(100 * E)} million</b></span>`;
      explain(f.calc, [
        ['Parametric VaR with the normal distribution:', T`100\cdot(${F(z, 2)}\cdot ${P(s, 2)} - ${PP(m, 2)}) = ${F(100 * G, 2)}`],
        [`Historical VaR: the ${k}. worst of 500 days.`, T`${F(100 * H, 2)}`],
        ['Conditional VaR: average of these days.', T`${F(100 * E, 2)}`],
        ['Credit losses have a fat tail: many small gains, some large falls. The normal distribution does not see that.', null],
      ]);
    }
    upd();
  }

  function vizTr(root) {
    const f = frame(root, 'Who loses first in a structured product?', 'Pool of loans: 100. Tranches: senior 75, mezzanine 17, equity 8.');
    const d = slider(f.ctr, { label: 'Loans in default', min: 0, max: 0.6, step: 0.01, value: 0.15, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Recovery', min: 0, max: 0.9, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const L = 100 * d.value * (1 - r.value), g = x => { const e = Math.min(8, x), m = Math.min(17, Math.max(0, x - 8)); return [Math.max(0, x - 25), m, e]; }, v = g(L), S = [75, 17, 8], X = linspace(0, 60, 60);
      draw(f.plot, { height: 200, x: { domain: [0, 60], label: 'Loss of the pool', format: n0 }, y: { domain: [0, 1.05], label: 'Lost part of the tranche', format: p0 }, legend: [{ label: 'equity', color: C2 }, { label: 'mezzanine', color: C4 }, { label: 'senior', color: C1 }], series: [...[2, 1, 0].map((i, k) => ({ type: 'line', data: X.map(x => [x, g(x)[i] / S[i]]), color: [C2, C4, C1][k], width: 2.5 })), { type: 'vline', value: L, color: MUTED }] });
      f.out.innerHTML = ['Senior', 'Mezzanine', 'Equity'].map((n, i) => `<span>${n}: <b>−${p0(v[i] / S[i])}</b></span>`).join('');
      explain(f.calc, [
        ['Loss of the pool:', T`100\cdot ${F(d.value, 2)}\cdot(1 - ${F(r.value, 2)}) = ${F(L, 1)}`],
        ['Equity takes the first 8:', T`\min(8;\ ${F(L, 1)}) = ${F(v[2], 1)}`],
        ['Mezzanine the next 17:', T`\min(17;\ \max(0;\ ${F(L, 1)} - 8)) = ${F(v[1], 1)}`],
        ['Who expects recovery buys junior and sells senior tranches; who fears a recession does the opposite.', null],
      ]);
    }
    upd();
  }

  const vizView = root => caseLab(root, 'View → position', '', [
    ['The credit market will stay exactly as it is.', 0, '', 'Income and rolldown of spreads are to be collected.', ['Longer spread duration, lower rating, sold protection', 'Only government bonds', 'Bought protection on long maturities']],
    ['Slowdown: high-yield spreads will rise much more than investment-grade ones.', 1, '', 'Flight to quality.', ['Sell protection on both', 'Sell protection on IG, buy it on HY', 'Buy HY bonds, short IG']],
    ['Recovery after a crisis; the HY curve will steepen from its inverted form as short spreads fall.', 2, '', 'The short end gains most.', ['Buy protection on short HY', 'Only cash', 'Buy short HY bonds or sell short protection, long protection on the long end']],
    ['House prices will rise strongly.', 0, '', 'Junior tranches gain most.', ['Buy junior, sell senior tranche of mortgage securities', 'Buy senior, sell junior tranche', 'Buy a covered bond']],
    ['The credit is good, but interest rates will rise.', 1, '', 'Spread duration without rate duration.', ['Fixed-rate long corporate bond', 'Floating-rate note or sold CDS protection', 'Government bond']],
  ], ['', '', '']);

  KT.chapter({
    id: 'cfa3pm/credit', level: 'III',
    kicker: 'CFA Level III pathway · Portfolio Management',
    title: 'Fixed-Income Active Management: Credit Strategies',
    lead: 'A corporate bond pays more than a government bond. Part of the difference will be lost through defaults, part of it is a reward for our nerves. The credit manager’s job is to tell the two apart, and to know when the reward is large enough.',
    tex: T`E[ES] \approx \htmlClass{c-prem}{s_0} - D_s\Delta s - \htmlClass{c-beta}{POD\cdot LGD}`,
    legend: [['c-prem', 'spread earned'], ['c-beta', 'expected default loss']],
    story: [
      ['cr-spr', '<path d="M12 50 C40 42 76 38 108 36" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 38 C40 22 76 14 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Spreads', 'Fair, G, I, Z, OAS, FRN'],
      ['cr-app', '<path d="M34 56 V12 M24 22 L34 10 L44 22" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M86 10 V54 M76 44 L86 56 L96 44" fill="none" stroke="currentColor" stroke-width="4"/>', 'Choosing', 'Bottom-up, top-down, factors, ESG'],
      ['cr-cds', '<path d="M60 6 L98 18 V34 C98 48 80 56 60 60 C40 56 22 48 22 34 V18 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M44 32 L56 44 L78 20" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'CDS and curves', 'Protection, long/short'],
      ['cr-risk', '<path d="M10 52 C40 52 46 12 62 12 C80 12 84 52 112 52" fill="none" stroke="currentColor" stroke-width="4"/><path d="M10 52 C22 52 32 48 38 40 V52 Z" fill="var(--hero-accent)"/>', 'Risk and special markets', 'Tail, liquidity, EM, structures'],
    ],
    secs: [
      ['cr-theory', 'Theory', 'Theory: what is a credit spread paid for?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Credit spread</b><p>Extra yield above a comparable government bond.</p></div>
<div><b>POD</b><p>Probability of default, usually per year.</p></div>
<div><b>LGD</b><p>Loss given default = 1 − recovery rate.</p></div>
<div><b>Investment grade / high yield</b><p>BBB− and above / BB+ and below.</p></div>
<div><b>Credit migration</b><p>Change of the rating without default.</p></div>
<div><b>Spread duration</b><p>Percentage price change for a 1% change of the spread.</p></div>
<div><b>OAS</b><p>Spread cleaned of embedded options.</p></div>
<div><b>CDS</b><p>Insurance-like contract against default.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Edward Altman</b> showed in 1968 that bankruptcy can be predicted quite well from five ratios. <b>Robert Merton</b> wrote in 1974 that a share is in fact a call option on the firm’s assets: the owners give up the firm if its value is below the debt. Nearly every modern credit model is a descendant of one of the two. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The spread is compensation for expected loss <b>plus</b> uncertainty and lack of liquidity. In the long run spreads were larger than losses, so bearing credit risk was rewarded. But not every spread is enough, and not at all times.</p>
<table class="t"><tr><th>Credit cycle</th><th>Spreads</th><th>IG curve</th><th>HY curve</th></tr>
<tr><td>Recovery</td><td>falling</td><td>steep</td><td>steepening</td></tr>
<tr><td>Expansion, late</td><td>low</td><td>flatter</td><td>flatter</td></tr>
<tr><td>Slowdown, recession</td><td>rising</td><td>flat</td><td>inverted: danger is near</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. POD and LGD can be estimated.</b> Historical averages hide that defaults come in waves.</p>
<p><b>2. Spread changes are proportional to level.</b> That is why DTS is used instead of duration.</p>
<p><b>3. Spread and rate move separately.</b> In fact they often move oppositely: empirical duration.</p>
<p><b>4. One can trade.</b> Corporate bonds may lose their market exactly when we want to sell.</p>
</div>`],
      ['cr-spr', 'Spreads', 'Credit risk and the measures of the spread', T`
<viz fair>
<viz emp>
<p>For investment-grade bonds actual default is very rare: the main danger is migration and rising spreads. For high yield it is default itself.</p>
<viz meas>
<table class="t"><tr><th>Measure</th><th>What is it?</th><th>Weakness</th></tr>
<tr><td>Yield spread</td><td>YTM − YTM of the nearest government bond</td><td>maturities differ</td></tr>
<tr><td>G-spread</td><td>against the interpolated government yield</td><td>one yield for all cash flows</td></tr>
<tr><td>I-spread</td><td>against the interpolated swap rate</td><td>the same</td></tr>
<tr><td>Asset swap spread</td><td>coupon − swap rate</td><td>only near par</td></tr>
<tr><td>Z-spread</td><td>constant added to all spot rates</td><td>does not handle options</td></tr>
<tr><td>CDS basis</td><td>CDS spread − Z-spread</td><td>needs a CDS market</td></tr>
<tr><td><b>OAS</b></td><td>added to rates on a tree, option removed</td><td>depends on the volatility assumed</td></tr></table>
<p><b>OAS is the best for portfolios</b>, since bonds with and without options can be compared, and it can be averaged by market value.</p>
<viz frn>`],
      ['cr-app', 'Choosing', 'Bottom-up, top-down, factors and ESG', T`
<viz exc>
<div class="fgrid">
<div class="fcard"><span class="flabel">Spread change and price</span>$$\scriptsize -D_s\Delta s + \tfrac{1}{2}C_s(\Delta s)^2$$</div>
<div class="fcard"><span class="flabel">Duration times spread</span>$$\small DTS \approx \sum w_i D_{s,i}\,s_i$$</div>
<div class="fcard"><span class="flabel">Excess spread, holding period t</span>$$\scriptsize s_0 t - D_s\Delta s - t\cdot POD\cdot LGD$$</div>
</div>
<viz z>
<table class="t"><tr><th></th><th>Bottom-up</th><th>Top-down</th></tr>
<tr><td>Question</td><td>Which bond of similar ones is cheap?</td><td>Which rating, sector, country?</td></tr>
<tr><td>Tools</td><td>ratios, structural and reduced-form models, issuer’s curve</td><td>growth, default rates, credit cycle, average OAS and DTS</td></tr>
<tr><td>Watch out for</td><td>liquidity, seniority, options, events (mergers)</td><td>spreads already contain the consensus</td></tr></table>
<p>When rating averages are calculated, ratings should be weighted by default probability and not by a simple 1, 2, 3 scale: risk grows much faster at the lower end.</p>
<p><b>Factors:</b> carry (OAS), defensive (low risk), momentum, value (spread compared with estimated risk). <b>ESG:</b> exclusion, ratings, green bonds. Poor governance and environmental liabilities also increase credit risk.</p>`],
      ['cr-cds', 'CDS and curves', 'Credit default swaps and strategies for the spread curve', T`
<deal cds>
<viz cds>
<viz curve>
<viz view>
<table class="t"><tr><th>View</th><th>Bonds</th><th>CDS</th></tr>
<tr><td>Static curve</td><td>longer maturity, lower rating</td><td>sell long or lower-rated protection</td></tr>
<tr><td>Slowdown</td><td>better rating, shorter spread duration</td><td>buy HY, sell IG protection</td></tr>
<tr><td>Recovery</td><td>worse rating, longer</td><td>sell HY, buy IG protection</td></tr></table>`],
      ['cr-risk', 'Risk and special markets', 'Tail risk, liquidity, emerging markets, structured products, tools', T`
<viz tail>
<p>Other measures: <b>incremental VaR</b> (effect of a new position), <b>relative VaR</b> (against the benchmark), stress scenarios. Defence: limits, diversification, options on CDS indices. <b>Liquidity:</b> cash and government bonds on top, liquid corporates next, then private and emerging market bonds; CDS, futures and ETFs replace trades in bonds, but may move differently from them.</p>
<table class="t"><tr><th>Emerging market question</th><th>What to look at</th></tr>
<tr><td>Willing to pay?</td><td>institutions, politics, legal enforcement</td></tr>
<tr><td>Able to pay?</td><td>debt/GDP, deficit, growth, external debt</td></tr>
<tr><td>Currency</td><td>regime, reserves/GDP</td></tr>
<tr><td>Company</td><td>state influence, sovereign ceiling, few liquid bonds, one dominant sector</td></tr></table>
<viz tr>
<p><b>CLO:</b> leveraged loans; <b>ABS, MBS:</b> cars, cards, mortgages; <b>covered bond:</b> the bank itself is also liable (dual recourse), so its risk is lower.</p>
<p><b>Analytical tools:</b> inputs (positions, prices, ratings) → parameters chosen by the user (models, volatility, horizon, filters) → outputs (exposures, risk, orders). Wrong input or assumption gives a precise but false answer.</p>`],
      ['cr-prac', 'In practice', 'How is it done in practice? A new corporate bond is offered', T`
<ol class="steps">
<li><b>Offer</b><span class="who">bank</span><p>Hydro Grid, BBB, 8 years, spread 185 bp.</p></li>
<li><b>Issuer’s curve</b><span class="who">analyst</span><p>Its 5-year bond is at 150, the 10-year at 190; interpolated 174. New issue concession: 11 bp.</p></li>
<li><b>Fundamentals</b><p>Debt/EBITDA 3.4 falling, interest coverage 5; POD 0.4%, recovery 40%.</p></li>
<li><b>Expected excess</b><p>185 − 24 = 161 bp without a spread change.</p></li>
<li><b>Break-even</b><p>With a spread duration of 6.5, a rise of 25 bp eats up a year’s excess.</p></li>
<li><b>Portfolio</b><span class="who">manager</span><p>DTS would grow by 2%; issuer limit is 1.5%.</p></li>
<li><b>Order</b><p>20 million at 180 or better.</p></li>
<li><b>After it</b><p>Spread, news, rating outlook; what would make us sell?</p></li>
</ol>`],
    ],
    deals: {
      cds: { w: 740, h: 250, aria: 'Payments of a credit default swap', nodes: { B: { x: 120, y: 85, label: 'Protection buyer', sub: 'short credit risk', kind: 'me', w: 160 }, S: { x: 610, y: 85, label: 'Protection seller', sub: 'long credit risk', kind: 'bank', w: 160 }, R: { x: 365, y: 205, label: 'Reference issuer', kind: 'mkt', w: 150 } }, edges: [{ from: 'B', to: 'S', label: 'coupon 1% or 5%', color: 'c1', lane: 1 }, { from: 'S', to: 'B', label: 'LGD after a credit event', color: 'c2', lane: 1, dash: true }], caption: 'The coupon is standard; the difference from the fair spread is settled at the start in one amount (upfront). The issuer is not party to the contract.' },
    },
    viz: { fair: vizFair, emp: vizEmp, meas: vizMeas, frn: vizFrn, exc: vizExc, z: vizZ, cds: vizCds, curve: vizCurve, view: vizView, tail: vizTail, tr: vizTr },
    qa: [
      ['Why is the OAS the most suitable spread for a portfolio?', 'Other measures contain the price of embedded options, too: the high spread of a callable bond partly rewards the option sold and not the credit risk. The OAS is calculated on an interest rate tree which takes the option into account, so what remains is credit and liquidity. Thus different bonds can be compared, and averaged by market value. It does depend on the volatility assumption and the model.', ['options removed', 'comparable', 'model-dependent']],
      ['What is the difference between analytical and empirical duration?', 'Analytical duration assumes that the spread does not change when the benchmark yield does. Empirical duration is measured by regression from market data, and therefore contains their joint movement. As spreads usually rise when safe yields fall, the empirical one is lower, above all for high yield. Whoever ignores this hedges too much rate risk.', ['spread constant?', 'negative correlation', 'high yield']],
      ['Why is duration times spread used?', 'Experience shows that spreads change in proportion to their level: from 400 bp to 440 as easily as from 100 to 110. The same spread duration therefore means more risk for a bond with a higher spread. DTS multiplies the two, so it measures how much the value changes for a given percentage change of spreads.', ['proportional change', 'level of spread', 'better risk measure']],
      ['How does a CDS help an active credit manager?', 'It separates credit risk from interest rate risk and from financing: exposure can be taken or removed quickly, without trading bonds. It allows shorting, positions on the shape of the spread curve, and between issuers or ratings. Its drawbacks are counterparty and margin requirements, and that its spread may differ from that of bonds (basis).', ['pure credit exposure', 'short, long/short', 'basis risk']],
      ['Compare structural and reduced-form credit models.', 'A structural model starts from the balance sheet and market value: default occurs if assets fall below a threshold; the measure is the distance to default. It explains why, but asset value and volatility have to be estimated. A reduced-form model searches statistically for the relation between observable variables and default intensity. It is flexible and uses the economic environment, but does not tell the cause.', ['assets below debt', 'default intensity', 'cause versus statistics']],
    ],
    probs: [
      ['Calculate spread measures (4 points)', 'A 13-year corporate bond yields 5.6%. Government: 10 years 3.0%, 20 years 3.8%; swap spreads 20 and 30 bp. Yield, G- and I-spread?', [
        ['Yield spread (10 years is nearest)', T`$$5.6 - 3.0 = 2.60\%$$`],
        ['Interpolation', T`$$0.7\cdot 3.0 + 0.3\cdot 3.8 = 3.24\%$$`],
        ['G-spread', T`$$5.60 - 3.24 = 2.36\%$$`],
        ['I-spread', T`$$2.36 - 0.23 = 2.13\%$$`]]],
      ['Excess spread for half a year (4 points)', 'Spread 260 bp, spread duration 4.8, POD 1.6% a year, recovery 35%. Expected excess spread in six months if the spread narrows by 15 bp? What widening makes it zero?', [
        ['Income', T`$$2.60\%/2 = 1.30\%$$`],
        ['Spread change', T`$$+4.8\cdot 0.15\% = 0.72\%$$`],
        ['Loss', T`$$0.5\cdot 1.6\%\cdot 0.65 = 0.52\%$$`],
        ['Excess', T`$$1.30 + 0.72 - 0.52 = 1.50\%$$`],
        ['Break-even', T`$$\frac{1.30 - 0.52}{4.8} = 16\ \text{bp}$$`]]],
      ['Portfolio DTS (3 points)', 'Two bonds, weights 40% and 60%; spreads 120 and 300 bp; spread durations 7 and 4. DTS? Loss if the index spread rises from 200 to 220 bp?', [
        ['DTS', T`$$0.4\cdot 7\cdot 120 + 0.6\cdot 4\cdot 300 = 1{,}056$$`],
        ['Relative change', T`$$20/200 = 10\%$$`],
        ['Loss', T`$$105.6\ \text{bp} \approx 1.06\%$$`]]],
      ['Long/short CDS (5 points)', 'IG index: spread 80 bp, spread duration 4.6. HY index: 450 bp, 4.2. 40 million each. The manager expects a slowdown; both spreads rise immediately, by 25% and 60%. Trades and result?', [
        ['Trades', 'Sell protection on IG, buy protection on HY.'],
        ['IG', T`$$-40\text{m}\cdot 0.0020\cdot 4.6 = -0.368\ \text{m}$$`],
        ['HY', T`$$+40\text{m}\cdot 0.0270\cdot 4.2 = +4.536\ \text{m}$$`],
        ['Together', T`$$+4.17\ \text{million}$$`],
        ['Note', 'If the slowdown is late, net coupon of 4% a year is paid while waiting.']]],
      ['Justify a sovereign choice (4 points)', 'Country P: debt 45% of GDP, of which 70% in foreign currency, fixed exchange rate, reserves 6% of GDP. Country Q: debt 62%, 15% in foreign currency, floating rate, reserves 21%. Which one is safer?', [
        ['P', 'Lower debt, but mostly foreign currency; the fixed rate has to be defended from few reserves.'],
        ['Q', 'More debt, but it can be paid in its own currency; the rate absorbs shocks, and there are reserves.'],
        ['Answer', 'Q is safer in ability to pay. Willingness (institutions, politics) still has to be examined.']]],
    ],
    vignette: '<p><b>Case.</b> Ruben Achterberg manages corporate bonds. Bond K matures in 8 years, yields 5.2%; its OAS is 220 bp, spread duration 6.1, yearly POD 1.2%, recovery 40%.</p><p>Government yields: 5 years 2.6%, 10 years 3.1%. Swap spreads: 15 and 25 bp.</p><p>The CDS index of high-yield issuers: spread 420 bp, spread duration 4.3, standard coupon 5%.</p><p>Achterberg also considers a floating-rate note (quoted margin 90 bp, discount margin 120 bp), a callable bond, and tranches of a CLO. He expects an economic slowdown.</p>',
    mcq: [
      ['The G-spread of bond K:', ['230 bp', '210 bp', '209 bp'], 0, '5.2 − (0.4·2.6 + 0.6·3.1).'],
      ['Its I-spread:', ['209 bp', '230 bp', '205 bp'], 0, 'Interpolated swap spread: 21 bp.'],
      ['Expected excess spread of K for a year if the spread does not change:', ['1.48%', '2.20%', '1.00%'], 0, '2.20 − 1.2·0.6.'],
      ['The same if the spread widens by 40 bp:', ['−0.96%', '−2.44%', '+1.08%'], 0, '1.48 − 6.1·0.4.'],
      ['The price of the CDS index, per 100:', ['103.44', '96.56', '100.80'], 0, '1 + (0.05 − 0.042)·4.3.'],
      ['Who pays the upfront premium?', ['the protection seller', 'the protection buyer', 'nobody'], 0, 'The seller will receive 5% instead of the fair 4.2%.'],
      ['According to his view he should:', ['buy protection on high yield, sell it on investment grade', 'sell protection on high yield, buy it on investment grade', 'sell protection on both'], 0, 'In a slowdown the spreads of weak companies widen most, so protection on them gains. Selling it on good ones finances part of the cost.'],
      ['The price of the floating-rate note is:', ['below par', 'above par', 'par'], 0, 'Discount margin exceeds quoted margin.'],
      ['To compare the callable bond with K he should use:', ['the OAS', 'the Z-spread', 'the yield spread'], 0, 'Only the OAS removes the value of the call and is thus comparable with bonds without options.'],
      ['The empirical duration of a high-yield bond compared with the analytical one is:', ['smaller', 'larger', 'equal'], 0, 'When government yields fall in bad times, spreads widen. The price of a high-yield bond therefore reacts less to government yields than calculated.'],
      ['With his view, among the tranches he should prefer:', ['the senior one', 'the equity one', 'the mezzanine one'], 0, 'Losses hit equity first, then mezzanine. The senior tranche has the thickest cushion.'],
      ['The short end of the high-yield spread curve in a recession is typically:', ['above the long end', 'below the long end', 'zero'], 0, 'The curve inverts.'],
    ],
    sum: {
      formulas: [['simplified spread', T`$s \approx POD\cdot LGD$`, ''], ['excess spread', T`$s_0 t - D_s\Delta s - t\cdot POD\cdot LGD$`, ''], ['DTS', T`$\sum w_iD_{s,i}s_i$`, ''], ['CDS price', T`$1 + (c - s_{CDS})D_s$`, ''], ['weight of the longer benchmark', T`$\frac{M - S}{L - S}$`, 'interpolation'], ['protection buyer’s gain', T`$\Delta s_{CDS}\cdot D_s\cdot NP$`, '']],
      mistakes: [['Protection buyer = long risk.', 'Short.'], ['High spread = cheap bond.', 'Maybe high expected loss.'], ['A floater has no price risk.', 'Its spread duration is large.'], ['Annual spread for half a year.', 'Income and loss must be scaled by time.']],
      terms: [['quoted margin', 'fixed margin paid by a floater'], ['discount margin', 'margin demanded by the market'], ['reference obligation', 'bond whose default the CDS covers'], ['sovereign ceiling', 'company rating is limited by that of the state'], ['CLO', 'tranched securities from leveraged loans'], ['covered bond', 'pool of loans + liability of the bank']],
      goals: [['Credit risk, spread measures', '<a href="#cr-spr">Part 1</a>, T1–T2, P1'], ['Bottom-up, top-down, factor-based strategies', '<a href="#cr-app">Part 2</a>, T3, T5, P2–P3'], ['Synthetic strategies, spread curve', '<a href="#cr-cds">Part 3</a>, T4, P4'], ['Liquidity and tail risk, global credit, structures, tools', '<a href="#cr-risk">Part 4</a>, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pm/curve">Yield Curve Strategies</a>. Next: <a href="#/cfa3pm/trade">Trade Strategy and Execution</a>.',
    },
    defs: { E: ['Expected excess spread', ''], s: ['Spread', '0: at the start; CDS: of the CDS.'], d: ['Change of the spread', ''], D: ['Spread duration', ''], C: ['Spread convexity', ''], p: ['Probability of default', ''], l: ['Loss given default', '1 − recovery rate.'], t: ['Holding period in years', ''], w: ['Weight by market value', ''], c: ['Standard CDS coupon', '1% or 5%.'], M: ['Maturity of the bond', ''], S: ['Shorter benchmark maturity', ''], L: ['Longer benchmark maturity', ''], N: ['Notional', ''], X: ['Duration times spread', ''] },
    symbols: [['E[ES]', 'E'], ['s_0', 's'], ['s_i', 's'], ['s', 's'], ['s_{CDS}', 's'], [T`\Delta s`, 'd'], [T`\Delta s_{CDS}`, 'd'], ['D_s', 'D'], ['D_{s,i}', 'D'], ['C_s', 'C'], ['POD', 'p'], ['LGD', 'l'], ['t', 't'], ['w_i', 'w'], ['c', 'c'], ['M', 'M'], ['S', 'S'], ['L', 'L'], ['NP', 'N'], ['DTS', 'X']],
    terms: [['on-the-run', 'Most recently issued.'], ['basis point', 'One hundredth of a percentage point.'], ['swap rate', 'Fixed rate exchanged for the floating one.'], ['Upfront premium', 'One-off payment at the start of the CDS.'], ['VaR', 'Loss not exceeded with a given probability.'], ['EBITDA', 'Earnings before interest, taxes, depreciation and amortisation.'], ['seniority', 'Order of payment in bankruptcy.'], ['tranche', 'Slice of a structured product with its own rank.'], ['ESG', 'Environmental, social and governance.']],
  });
})();
