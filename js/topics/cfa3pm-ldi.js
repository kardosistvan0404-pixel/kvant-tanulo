/* CFA Level III pathway · Portfolio Management · Liability-Driven and Index-Based Strategies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h2 = sp(p2), bp = v => sp(n0)(v * 1e4) + ' bp';

  function vizImm(root) {
    const f = frame(root, 'Two risks which cancel each other', '10-year bond bought at a yield of 5%. The yield changes once, immediately, and then we hold the bond until the horizon.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Horizon, years', min: 1, max: 10, step: 1, value: 8, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Change of the yield', min: -0.03, max: 0.03, step: 0.0025, value: 0.01, format: bp }, upd);
    const pv = (y, n) => { let s = 0; for (let t = 1; t <= n; t++) s += c.value / (1 + y) ** t; return s + 1 / (1 + y) ** n; };
    function upd() {
      const P0 = pv(0.05, 10); let D = 0; for (let t = 1; t <= 10; t++) D += t * (c.value + (t === 10 ? 1 : 0)) / 1.05 ** t / P0;
      const H = h.value, cp = y => { let s = 0; for (let t = 1; t <= H; t++) s += c.value * (1 + y) ** (H - t); return s; }, R = x => ((cp(0.05 + x) + pv(0.05 + x, 10 - H)) / P0) ** (1 / H) - 1, X = linspace(-0.03, 0.03, 60), Y = X.map(R), y = 0.05 + d.value;
      draw(f.plot, { height: 210, x: { domain: [-0.03, 0.03], label: 'Change of the yield', format: bp }, y: { domain: [Math.min(0.03, ...Y) - 0.004, Math.max(0.07, ...Y) + 0.004], label: 'Return to horizon, a year', format: p0 }, series: [{ type: 'hline', value: 0.05, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[d.value, R(d.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Macaulay duration: <b>${n2(D)} years</b></span><span>Realised return: <b>${p2(R(d.value))}</b>, planned 5%</span>`;
      const a = 100 * (cp(y) - cp(0.05)), b = 100 * (pv(y, 10 - H) - pv(0.05, 10 - H));
      explain(f.calc, [
        ['Per 100 face value, coupons and their reinvestment grow by:', T`${F(100 * cp(y), 2)} - ${F(100 * cp(0.05), 2)} = ${F(a, 2)}`],
        ['The price at the horizon changes by:', T`${F(100 * pv(y, 10 - H), 2)} - ${F(100 * pv(0.05, 10 - H), 2)} = ${F(b, 2)}`],
        ['Together:', T`${F(a, 2)} + ${FP(b, 2)} = ${F(a + b, 2)}`],
        [H < D - 0.5 ? 'The horizon is shorter than duration: the price effect is stronger, a rise of yields hurts.' : H > D + 0.5 ? 'The horizon is longer than duration: reinvestment is stronger, a fall of yields hurts.' : 'The horizon is near duration: the two effects almost cancel. This is immunisation.', null],
      ]);
    }
    upd();
  }

  function vizTwist(root) {
    const f = frame(root, 'Durations match. What if the curve twists?', 'Liability: 100 in 5 years. Assets with the same present value and duration: 2-year and 9-year zeros. All yields start at 4%.');
    const a = slider(f.ctr, { label: '2-year yield changes', min: -0.02, max: 0.02, step: 0.0025, value: -0.01, format: bp }, upd);
    const b = slider(f.ctr, { label: '5-year yield changes', min: -0.02, max: 0.02, step: 0.0025, value: 0, format: bp }, upd);
    const c = slider(f.ctr, { label: '9-year yield changes', min: -0.02, max: 0.02, step: 0.0025, value: 0.01, format: bp }, upd);
    function upd() {
      const L0 = 100 / 1.04 ** 5, c2 = L0 * 4 / 7 * 1.04 ** 2, c9 = L0 * 3 / 7 * 1.04 ** 9, A = c2 / (1.04 + a.value) ** 2 + c9 / (1.04 + c.value) ** 9, L = 100 / (1.04 + b.value) ** 5;
      let lo = -0.05, hi = 0.2; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; c2 / (1 + m) ** 2 + c9 / (1 + m) ** 9 > A ? lo = m : hi = m; }
      const x = a.value, y = b.value, z = c.value, k = x === y && y === z ? (x === 0 ? 'No change' : 'Parallel shift') : x > y && z > y ? 'Positive butterfly' : x < y && z < y ? 'Negative butterfly' : z - x > 0 ? 'Steepening' : 'Flattening';
      f.plot.innerHTML = bars([{ label: 'Assets', off: 0, w: A * 0.85, color: C1, text: n2(A) }, { label: 'Liability', off: 0, w: L * 0.85, color: C2, text: n2(L) }]);
      f.out.innerHTML = `<span><b>${k}</b></span><span>Surplus now: <b>${sp(n2)(A - L)}</b></span><span>Portfolio IRR: <b>${p2(lo)}</b></span>`;
      explain(f.calc, [
        ['Payments of the portfolio: in 2 and in 9 years.', T`${F(c2, 2)}\ \text{and}\ ${F(c9, 2)}`],
        ['Value of the assets:', T`\frac{${F(c2, 2)}}{(${F(1.04 + x, 4)})^2} + \frac{${F(c9, 2)}}{(${F(1.04 + z, 4)})^9} = ${F(A, 2)}`],
        ['Value of the liability:', T`\frac{100}{(${F(1.04 + y, 4)})^5} = ${F(L, 2)}`],
        ['If the assets earned the new IRR for 5 years, their value would be:', T`${F(A, 2)}\cdot(1 + ${F(lo, 4)})^5 = ${F(A * (1 + lo) ** 5, 2)}`],
        ['A parallel shift never hurts, because assets are more dispersed and more convex. The same dispersion makes twists dangerous: this is structural risk.', null],
      ]);
    }
    upd();
  }

  const vizPick = root => caseLab(root, 'Which portfolio suits the liability?', 'Liabilities: BPV 84,000, convexity 95. All candidates cover the present value.', [
    ['A: BPV 84,100, convexity 101. B: BPV 78,000, convexity 140. C: BPV 84,050, convexity 82. Several liabilities, moderate changes of rates.', 0, '', 'BPV matches, convexity is slightly above.'],
    ['Same candidates; very large parallel shifts are expected, and a small duration gap is allowed.', 1, '', 'High convexity earns on large moves.'],
    ['Single liability. A: convexity 31. B: 38. C: 55. BPV of all matches; the convexity of the liability is 30.', 0, '', 'For one liability: least convexity, that is least dispersion.'],
    ['Single liability, no need for cheapness, no wish for any structural risk. A: ladder, B: barbell, C: zero-coupon bond of the same date.', 2, ''],
  ], ['A', 'B', 'C']);

  function vizCf(root) {
    const f = frame(root, 'Cash flow matching: start at the end', 'Three liabilities, three bonds maturing on the same days. All have the same coupon.');
    const a = slider(f.ctr, { label: 'Liability in year 1', min: 50, max: 200, step: 5, value: 100, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Year 2', min: 50, max: 200, step: 5, value: 120, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Year 3', min: 50, max: 200, step: 5, value: 150, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const q = k.value, n3_ = c.value / (1 + q), n2_ = (b.value - q * n3_) / (1 + q), n1_ = (a.value - q * (n3_ + n2_)) / (1 + q);
      f.plot.innerHTML = table(['Year', 'Maturing', 'Coupons', 'Together', 'Liability'], [[1, n2(n1_), n2(q * (n1_ + n2_ + n3_)), n2(n1_ + q * (n1_ + n2_ + n3_)), a.value], [2, n2(n2_), n2(q * (n2_ + n3_)), n2(n2_ + q * (n2_ + n3_)), b.value], [3, n2(n3_), n2(q * n3_), n2(n3_ * (1 + q)), c.value]].map(r => r.map(String)));
      f.out.innerHTML = `<span>Face values to buy: <b>${n1(n1_)}, ${n1(n2_)}, ${n1(n3_)}</b></span>`;
      explain(f.calc, [
        ['3-year bond: its last payment covers the last liability.', T`\frac{${c.value}}{1 + ${F(q, 3)}} = ${F(n3_, 2)}`],
        ['2-year bond: the coupon of the longer one helps already.', T`\frac{${b.value} - ${F(q * n3_, 2)}}{1 + ${F(q, 3)}} = ${F(n2_, 2)}`],
        ['1-year bond:', T`\frac{${a.value} - ${F(q * (n3_ + n2_), 2)}}{1 + ${F(q, 3)}} = ${F(n1_, 2)}`],
        ['There is nothing to reinvest and nothing to sell, so movements of rates do not matter. Default still does.', null],
      ]);
    }
    upd();
  }

  function vizCon(root) {
    const f = frame(root, 'Contingent immunisation: how long may we play?', 'The liability is worth 100 today, and its value grows by the immunised rate.');
    const s = slider(f.ctr, { label: 'Surplus at the start', min: 0, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Immunised rate', min: 0.01, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Active return a year', min: -0.2, max: 0.15, step: 0.005, value: -0.01, format: h1 }, upd);
    function upd() {
      const A = t => 100 * (1 + s.value) * (1 + a.value) ** t, L = t => 100 * (1 + r.value) ** t, t = a.value < r.value ? Math.log(1 + s.value) / Math.log((1 + r.value) / (1 + a.value)) : Infinity, X = linspace(0, 6, 60), hit = t <= 6;
      draw(f.plot, { height: 210, x: { domain: [0, 6], label: 'Years', format: n0 }, y: { domain: [Math.min(95, A(Math.min(t, 6))) - 5, Math.max(L(6), A(0), A(6)) + 5], label: 'Value', format: n0 }, legend: [{ label: 'needed for immunisation', color: C2 }, { label: 'assets', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, L(x)]), color: C2, width: 2.5 }, { type: 'line', data: X.map(x => [x, x <= t ? A(x) : L(x)]), color: C1, width: 3 }, ...(hit ? [{ type: 'points', data: [[t, L(t)]], color: C3, r: 7 }] : [])] });
      f.out.innerHTML = hit ? `<span>Switch to immunisation after <b>${n1(t)} years</b></span>` : `<span>Surplus after 6 years: <b>${n1(A(6) - L(6))}</b></span>`;
      explain(f.calc, [
        ['Assets and need after one year:', T`${F(A(1), 1)}\ \text{and}\ ${F(L(1), 1)}`],
        hit ? ['The surplus is used up when:', T`t = \frac{\ln ${F(1 + s.value, 2)}}{\ln(${F(1 + r.value, 3)}/${F(1 + a.value, 3)})} = ${F(t, 1)}`] : ['The surplus is not exhausted within six years; active management may continue.', null],
        ['At that point there is no more discussion: active assets are sold and the portfolio is immunised. That is why assets have to be liquid.', null],
      ]);
    }
    upd();
  }

  function vizFut(root) {
    const f = frame(root, 'Closing the gap with futures', 'Pension plan: liabilities 1,200 million, modified duration 10; bonds 700 million.');
    const d = slider(f.ctr, { label: 'Duration of the bonds', min: 1, max: 16, step: 0.5, value: 5, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'BPV of the cheapest bond', min: 40, max: 180, step: 5, value: 120, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Conversion factor', min: 0.7, max: 1.2, step: 0.01, value: 0.92, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Hedge ratio', min: 0, max: 1.5, step: 0.05, value: 1, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'Yields change', min: -0.01, max: 0.01, step: 0.0005, value: -0.005, format: bp }, upd);
    function upd() {
      const L = 1200 * 10 * 100, A = 700 * d.value * 100, g = L - A, fb = c.value / k.value, N = Math.round(g / fb * h.value), m = -y.value * 1e4 / 1e6, q = x => ({ off: x < 0 ? 50 + x / 3.2 : 50, w: Math.abs(x) / 3.2, text: sp(n1)(x) });
      f.plot.innerHTML = bars([{ label: 'Bonds', color: C1, ...q(A * m) }, { label: 'Futures', color: C3, ...q(N * fb * m) }, { label: 'Liabilities', color: C2, ...q(-L * m) }, { label: 'Surplus', color: C4, ...q((A + N * fb - L) * m) }]);
      f.out.innerHTML = `<span>${N >= 0 ? 'Buy' : 'Sell'} <b>${n0(Math.abs(N))}</b> contracts</span><span>Change of the surplus: <b>${sp(n1)((A + N * fb - L) * m)} million</b></span>`;
      explain(f.calc, [
        ['BPV of liabilities and assets:', T`\begin{aligned}&1{,}200\text{m}\cdot 10\cdot 0.0001 = ${F(L, 0)}\\ &700\text{m}\cdot ${F(d.value, 1)}\cdot 0.0001 = ${F(A, 0)}\end{aligned}`],
        ['BPV of a contract:', T`\frac{${c.value}}{${F(k.value, 2)}} = ${F(fb, 2)}`],
        ['Contracts:', T`${F(h.value, 2)}\cdot\frac{${F(L, 0)} - ${F(A, 0)}}{${F(fb, 2)}} = ${F(N, 0)}`],
        ['Who expects falling yields hedges above 100%, who expects rising ones below it. This is already an opinion, not a hedge.', null],
      ]);
    }
    upd();
  }

  function vizSwap(root) {
    const f = frame(root, 'Swap, swaption or collar?', 'The plan needs longer duration. Result at expiry per 100 of notional; swap duration 8, convexity neglected.');
    const s = slider(f.ctr, { label: 'Receive-fixed swap rate', min: 0.02, max: 0.05, step: 0.001, value: 0.03, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Receiver swaption: strike below it by', min: 0, max: 0.01, step: 0.001, value: 0.003, format: bp }, upd);
    const q = slider(f.ctr, { label: 'Payer swaption: strike above it by', min: 0, max: 0.015, step: 0.001, value: 0.006, format: bp }, upd);
    const p = slider(f.ctr, { label: 'Premium of both', min: 0, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'Swap rate at expiry', min: 0.01, max: 0.07, step: 0.001, value: 0.035, format: p1 }, upd);
    function upd() {
      const K = s.value - r.value, U = s.value + q.value, a = x => 800 * (s.value - x), b = x => 800 * Math.max(0, K - x) - p.value, c = x => 800 * (Math.max(0, K - x) - Math.max(0, x - U)), X = linspace(0.01, 0.07, 120), v = [a(n.value), b(n.value), c(n.value)], best = v.indexOf(Math.max(...v)), N = ['Swap', 'Receiver swaption', 'Collar'], cl = [C1, C2, C3];
      draw(f.plot, { height: 220, x: { domain: [0.01, 0.07], label: 'Swap rate at expiry', format: p0 }, y: { domain: [a(0.07) - 1, a(0.01) + 1], label: 'Result', format: n0 }, legend: N.map((t, i) => ({ label: t, color: cl[i] })), series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: n.value, color: MUTED }, ...[a, b, c].map((g, i) => ({ type: 'line', data: X.map(x => [x, g(x)]), color: cl[i], width: 2.5 }))] });
      f.out.innerHTML = N.map((t, i) => `<span>${t}: <b>${sp(n1)(v[i])}</b></span>`).join('') + `<span>Best now: <b>${N[best]}</b></span>`;
      explain(f.calc, [
        ['Swap:', T`100\cdot 8\cdot(${P(s.value, 1)} - ${P(n.value, 1)}) = ${F(v[0], 1)}`],
        ['Receiver swaption, after its premium:', T`800\cdot\max(0;\ ${P(K, 1)} - ${P(n.value, 1)}) - ${F(p.value, 1)} = ${F(v[1], 1)}`],
        ['Zero-cost collar: receiver bought, payer sold.', T`\begin{aligned}&800\cdot[\max(0;\ ${P(K, 1)} - ${P(n.value, 1)})\\ &- \max(0;\ ${P(n.value, 1)} - ${P(U, 1)})] = ${F(v[2], 1)}\end{aligned}`],
        ['Low rate expected: swap. Between the swap rate and the upper strike: collar. Much higher rates: only the swaption limits the loss.', null],
      ]);
    }
    upd();
  }

  const vizRisk = root => caseLab(root, 'Which risk of a liability-driven strategy is it?', '', [
    ['Liabilities are discounted with corporate yields; assets are government bond futures. Corporate spreads narrow.', 0, '', 'Liabilities grow, assets do not.'],
    ['Durations match, but the 2-year and 30-year yields rise while the 10-year one falls.', 1, ''],
    ['The actuary overestimated how long employees stay with the firm.', 2, ''],
    ['Yields rise quickly; the futures hedge requires 40 million in cash until tomorrow.', 3, '', 'The liability also fell, but that brings no cash.'],
    ['Average duration of the bonds was used instead of the duration of the total cash flow, on a steep curve.', 2, ''],
    ['The cheapest-to-deliver bond changed, and the contract’s BPV with it.', 2, '', 'The BPV relied on an assumed bond.'],
  ], ['Spread risk', 'Curve (structural) risk', 'Model and measurement risk', 'Collateral / liquidity risk']);

  function vizPvd(root) {
    const f = frame(root, 'Present value distribution of cash flows', 'A bond with annual coupon. If a portfolio has the same distribution as the index, it reacts the same way to any change of the curve.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Yield', min: 0.01, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Maturity, years', min: 1, max: 6, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const N = n.value, v = [...Array(N)].map((_, i) => (100 * c.value + (i === N - 1 ? 100 : 0)) / (1 + y.value) ** (i + 1)), S = v.reduce((a, b) => a + b, 0), D = v.reduce((a, x, i) => a + (i + 1) * x / S, 0);
      f.plot.innerHTML = table(['Year', 'Present value', 'Weight', 'Contribution to duration'], v.map((x, i) => [String(i + 1), n2(x), p1(x / S), n3((i + 1) * x / S)])) + bars(v.map((x, i) => ({ label: 'Year ' + (i + 1), off: 0, w: x / S * 100, color: C1, text: p1(x / S) })));
      f.out.innerHTML = `<span>Price: <b>${n2(S)}</b></span><span>Macaulay duration: <b>${n2(D)}</b></span><span>Modified: <b>${n2(D / (1 + y.value))}</b></span>`;
      explain(f.calc, [
        ['Last payment:', T`\frac{${F(100 * c.value + 100, 1)}}{(${F(1 + y.value, 3)})^{${N}}} = ${F(v[N - 1], 2)}`],
        ['Its weight and contribution to duration:', T`\frac{${F(v[N - 1], 2)}}{${F(S, 2)}} = ${P(v[N - 1] / S, 1)},\qquad ${N}\cdot ${F(v[N - 1] / S, 3)} = ${F(N * v[N - 1] / S, 3)}`],
        ['The contributions add up to duration; each one tells about how sensitive the bond is to that point of the curve.', null],
      ]);
    }
    upd();
  }

  const vizInd = root => caseLab(root, 'How would you gain the exposure?', '', [
    ['Private investor with 20,000 wants the global bond market.', 0, ''],
    ['Institution wants index exposure for six months, with little capital, and accepts counterparty risk.', 1, ''],
    ['Fund of 5 billion, tracking an index of 12,000 bonds as cheaply as possible.', 2, ''],
    ['Index of 14 liquid government bonds; no deviation is allowed.', 3, ''],
    ['Tactical position which may have to be sold within an hour.', 0, '', 'An ETF trades continuously.'],
  ], ['Fund or ETF', 'Total return swap', 'Enhanced indexing (cells)', 'Full replication']);

  KT.chapter({
    id: 'cfa3pm/ldi', level: 'III',
    kicker: 'CFA Level III pathway · Portfolio Management',
    title: 'Liability-Driven and Index-Based Strategies',
    lead: 'A pension fund does not have to beat the market: it has to pay pensions. Its bonds must therefore move together with its promises. In the other half of the chapter the thing to follow is an index, which contains thousands of bonds that can hardly be bought.',
    tex: T`N_f = \frac{\htmlClass{c-prem}{BPV_L} - \htmlClass{c-beta}{BPV_A}}{BPV_f}`,
    legend: [['c-prem', 'sensitivity of the liabilities'], ['c-beta', 'sensitivity of the assets']],
    story: [
      ['ld-one', '<circle cx="60" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="32" r="8" fill="var(--hero-accent)"/>', 'One liability', 'Duration, convexity, twists'],
      ['ld-many', '<rect x="16" y="34" width="16" height="22" fill="currentColor"/><rect x="42" y="24" width="16" height="32" fill="currentColor"/><rect x="68" y="14" width="16" height="42" fill="currentColor"/><path d="M12 38 L100 6" stroke="var(--hero-accent)" stroke-width="4"/>', 'Several liabilities', 'Matching, contingent'],
      ['ld-der', '<path d="M18 22 H92 M80 12 L94 22 L80 32" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M102 46 H28 M40 36 L26 46 L40 56" fill="none" stroke="currentColor" stroke-width="4"/>', 'Overlay', 'Futures, swaps, swaptions'],
      ['ld-idx', '<path d="M16 10 H104 V54 H16 Z M45 10 V54 M75 10 V54 M16 32 H104" fill="none" stroke="currentColor" stroke-width="4"/><rect x="47" y="12" width="26" height="18" fill="var(--hero-accent)"/>', 'Following an index', 'Cells, funds, TRS, benchmark'],
    ],
    secs: [
      ['ld-theory', 'Theory', 'Theory: assets that dance with the liabilities', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Liability</b><p>A payment promised for later.</p></div>
<div><b>Macaulay duration</b><p>Average time of payments, weighted by present value.</p></div>
<div><b>Modified duration</b><p>Percentage price change for a 1% change of yield.</p></div>
<div><b>BPV</b><p>Change of value in money for one basis point (money duration).</p></div>
<div><b>Convexity</b><p>Curvature: with large moves it helps the owner.</p></div>
<div><b>Dispersion</b><p>How spread payments are around duration.</p></div>
<div><b>Immunisation</b><p>Structure in which price and reinvestment risk cancel.</p></div>
<div><b>Surplus</b><p>Assets minus the present value of liabilities.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Frank Redington</b>, a British actuary, wrote in 1952 about how life insurers could defend themselves against changes of interest: duration should be equal, and the convexity of assets larger. He called it immunisation, a word borrowed from medicine. His article is still the basis of the whole industry. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>For somebody with liabilities a zero-coupon bond paying on the right day is the riskless asset, and not cash. If there is no such bond, we build one: a portfolio behaving like it.</p>
<table class="t"><tr><th>Liability type</th><th>Amount</th><th>Date</th><th>Example</th></tr>
<tr><td>I</td><td>known</td><td>known</td><td>fixed-rate bond</td></tr>
<tr><td>II</td><td>known</td><td>uncertain</td><td>callable bond, life insurance</td></tr>
<tr><td>III</td><td>uncertain</td><td>known</td><td>floating-rate or inflation-linked bond</td></tr>
<tr><td>IV</td><td>uncertain</td><td>uncertain</td><td>defined-benefit pension, damage insurance</td></tr></table>
<p>Duration can be calculated for type I; for the others models and <b>effective</b> duration are needed.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The curve moves in parallel.</b> Sufficient, but not necessary for success; twists are the true test.</p>
<p><b>2. The portfolio is rebalanced.</b> Durations of assets and liability drift apart as time passes.</p>
<p><b>3. Yields of assets and liabilities move together.</b> If not, spread risk arises.</p>
<p><b>4. Nobody defaults.</b> That is why high quality is used.</p>
</div>`],
      ['ld-one', 'One liability', 'Immunising a single liability', T`
<viz imm>
<viz twist>
<table class="t"><tr><th>Rule for one liability</th><th>Reason</th></tr>
<tr><td>Value of assets ≥ present value of the liability</td><td>there must be enough money</td></tr>
<tr><td>Macaulay duration = date of the liability</td><td>price and reinvestment risk cancel</td></tr>
<tr><td>Smallest possible convexity</td><td>smallest dispersion, least structural risk</td></tr>
<tr><td>Regular rebalancing</td><td>duration drifts; weigh against costs</td></tr></table>
<p>The aim is to earn the portfolio’s <b>IRR</b> calculated from its total cash flow, not the average yield of bonds. On a rising curve both the IRR and the duration of the total cash flow are higher than the weighted averages.</p>`],
      ['ld-many', 'Several liabilities', 'Several liabilities and contingent immunisation', T`
<viz cf>
<table class="t"><tr><th></th><th>Cash flow matching</th><th>Duration matching</th><th>Contingent immunisation</th></tr>
<tr><td>How?</td><td>every payment covered</td><td>equal BPV, assets somewhat more convex</td><td>active until the surplus lasts</td></tr>
<tr><td>Cost</td><td>high, lower yield</td><td>lower</td><td>may even bring a gain</td></tr>
<tr><td>Risk</td><td>default</td><td>twists, rebalancing</td><td>exhaustion of surplus, liquidity</td></tr></table>
<p>A company with a cash flow matched government portfolio may in some systems remove both debt and assets from its balance sheet (defeasance).</p>
<viz pick>
<viz con>`],
      ['ld-der', 'Overlay', 'Derivatives overlay and risks of the strategy', T`
<viz fut>
<p>For swaps: $NP = \dfrac{\text{gap}\cdot\text{hedge ratio}}{\text{swap BPV per unit}}$, where the swap’s duration is that of the fixed leg minus that of the floating leg. A <b>receive-fixed</b> swap lengthens, a pay-fixed one shortens duration.</p>
<deal swap>
<viz sw>
<viz risk>`],
      ['ld-idx', 'Following an index', 'Following a bond index and choosing a benchmark', T`
<p>Following a bond index is more difficult than a share index: many thousand bonds, several from the same issuer, rare trading, estimated (matrix) prices, and an ever-changing composition.</p>
<viz pvd>
<p><b>What enhanced indexing matches:</b> modified (effective) duration; key rate durations or present value distribution; weights of sectors and ratings; cells of sector, coupon and maturity; spread duration; weights of issuers. Between bonds of the same cell the manager may choose cheap ones, or those fitting ESG rules.</p>
<viz ind>
<deal trs>
<p><b>Benchmark:</b> must fit the client’s goals (duration, credit risk), be clear, investable and known in advance. Beware: indices change with new issues, and value weighting favours the largest debtors (“bums problem”). A tailored alternative: for example a <b>credit barbell</b>, that is short corporate bonds for spread and long government bonds for duration.</p>`],
      ['ld-prac', 'In practice', 'How is it done in practice? A pension fund closes half of its gap', T`
<ol class="steps">
<li><b>Liabilities</b><span class="who">actuary</span><p>Expected obligation 1.2 billion, effective duration 10: BPV 1.2 million.</p></li>
<li><b>Assets</b><p>Bonds of 700 million, duration 5: BPV 350,000. Shares: 0.</p></li>
<li><b>Gap</b><p>850,000 per basis point; a fall of 50 bp would cost 42.5 million.</p></li>
<li><b>Decision</b><span class="who">trustees</span><p>50% of the gap is closed, the rest step by step as yields rise.</p></li>
<li><b>Instrument</b><span class="who">manager</span><p>Receive-fixed swap, duration 8.5: 500 million of notional.</p></li>
<li><b>Collateral</b><p>For a rise of 100 bp, 42.5 million is kept in short bonds.</p></li>
<li><b>Monthly</b><p>BPV of both sides, key rates, hedge ratio, counterparties.</p></li>
<li><b>Report</b><p>Funding ratio and surplus at risk, not only return.</p></li>
</ol>`],
    ],
    deals: {
      swap: { w: 740, h: 170, aria: 'Receive-fixed interest rate swap of a pension fund', nodes: { P: { x: 130, y: 85, label: 'Pension fund', sub: 'BPV too small', kind: 'me', w: 150 }, D: { x: 600, y: 85, label: 'Dealer', kind: 'bank', w: 140 } }, edges: [{ from: 'D', to: 'P', label: 'fixed 3.0%', color: 'c1', lane: 1 }, { from: 'P', to: 'D', label: 'floating reference rate', color: 'c2', lane: 1 }], caption: 'As if the fund had bought a fixed-rate bond on credit: if yields fall, the swap gains value, like the liabilities.' },
      trs: { w: 740, h: 170, aria: 'Total return swap on a bond index', nodes: { I: { x: 130, y: 85, label: 'Investor', sub: 'receives the index', kind: 'me', w: 150 }, D: { x: 600, y: 85, label: 'Dealer', kind: 'bank', w: 140 } }, edges: [{ from: 'D', to: 'I', label: 'total return of the index', color: 'c1', lane: 1 }, { from: 'I', to: 'D', label: 'reference rate + spread', color: 'c2', lane: 1 }], caption: 'If the index falls, the investor also pays the loss. Little capital, no ownership of the bonds, counterparty risk, renewal risk.' },
    },
    viz: { imm: vizImm, twist: vizTwist, pick: vizPick, cf: vizCf, con: vizCon, fut: vizFut, sw: vizSwap, risk: vizRisk, pvd: vizPvd, ind: vizInd },
    qa: [
      ['Why should the convexity of assets be minimal for a single liability, although convexity is good?', 'Convexity helps after large parallel shifts. But at a given duration larger convexity means payments more dispersed around the date of the liability, so twists of the curve hit assets and liability differently. The goal of immunisation is certainty of the final amount, not gain, so dispersion is minimised. The limiting case is a zero-coupon bond.', ['dispersion', 'non-parallel moves', 'goal: certainty']],
      ['Compare cash flow matching with duration matching.', 'With cash flow matching every liability is covered by a payment of the same date; there is no reinvestment, no sale and no rebalancing, only credit risk. But it is expensive and rigid. Duration matching needs only equal value, equal BPV and somewhat higher convexity of assets; it is cheaper and more flexible, but has to be rebalanced and is exposed to twists.', ['no reinvestment', 'cheaper, flexible', 'structural risk']],
      ['When is a receiver swaption better than a receive-fixed swap for a pension fund?', 'The fund is hurt by falling yields. The swap defends without a premium, but loses if yields rise. The swaption costs a premium, but the loss is limited to it. So if the manager considers a large rise of yields likely, yet still wants defence, the swaption is better. If the rate is expected to stay slightly above the current one, a zero-cost collar is the best.', ['protection against falling yields', 'premium', 'view of rates']],
      ['Why is full replication rare with bond indices?', 'There are thousands of bonds, many of which practically do not trade; bid-ask spreads are wide, and composition changes every month. Enhanced indexing therefore buys a sample which matches the main risk factors: duration, key rates, sector, rating, issuer. A small tracking error is accepted for much lower costs.', ['illiquid issues', 'changing index', 'matched risk factors']],
      ['Explain spread risk in a liability-driven strategy.', 'Liabilities are usually discounted with yields of good-quality corporate bonds, while the hedge consists of government bond futures or swaps. If the yields of the two do not change equally, BPV-neutral positions also gain or lose. For example, if corporate spreads narrow, liabilities rise while the hedge does not.', ['different yields', 'narrowing spread', 'BPV match is not enough']],
    ],
    probs: [
      ['Calculate the hedge (4 points)', 'Liabilities 800 million, duration 12. Assets 900 million: 50% bonds with duration 6, the rest shares. CTD BPV 105, conversion factor 0.84. Contracts for a hedge of 80%?', [
        ['BPV of liabilities', T`$$800\text{m}\cdot 12\cdot 0.0001 = 960{,}000$$`],
        ['BPV of assets', T`$$450\text{m}\cdot 6\cdot 0.0001 = 270{,}000$$`],
        ['Contract', T`$$105/0.84 = 125$$`],
        ['Number', T`$$0.8\cdot\frac{690{,}000}{125} = 4{,}416\ \text{bought}$$`]]],
      ['Calculate the swap notional (3 points)', 'Gap 690,000. Durations of the swap’s legs: 9.1 and 0.3. Notional for 100%? And for 40%?', [
        ['Swap BPV per unit', T`$$(9.1 - 0.3)\cdot 0.0001 = 0.00088$$`],
        ['100%', T`$$690{,}000/0.00088 = 784.1\ \text{million}$$`],
        ['40%', T`$$313.6\ \text{million, receive fixed}$$`]]],
      ['Cash flow matching (4 points)', 'Liabilities: 104 in one year, 208 in two. Bonds: 1-year coupon 2%, 2-year coupon 4%. Face values?', [
        ['2-year', T`$$208/1.04 = 200$$`],
        ['Its coupon in year 1', T`$$8$$`],
        ['1-year', T`$$(104 - 8)/1.02 = 94.12$$`]]],
      ['Adjust a hedge with a swaption (4 points)', 'A fund has a receive-fixed swap closing 60% of its gap; 100% would be 500 million. The manager expects rising rates and may go down to 45%, but does not want to lose if wrong. What instrument, what notional, when is it exercised?', [
        ['Instrument', 'Buy a payer swaption: the right to pay fixed, which would offset part of the swap.'],
        ['Notional', T`$$0.15\cdot 500 = 75\ \text{million}$$`],
        ['Exercise', 'If the new swap rate is above the strike. If wrong, only the premium is lost.']]],
      ['Recommend and justify (4 points)', 'Liabilities: BPV 52,000, convexity 140. Portfolio X: BPV 52,060, convexity 88. Y: 51,980 and 149. Z: 52,010 and 320. The IRR of all is similar. Which one?', [
        ['X out', 'Its convexity is below that of the liabilities: large shifts cause a deficit.'],
        ['Z out', 'Very dispersed: large structural risk with twists.'],
        ['Y', 'BPV matches almost exactly, convexity is moderately higher.']]],
    ],
    vignette: '<p><b>Case.</b> The Norrland Pension Fund’s obligation is 1.8 billion with an effective duration of 11. Assets are 2.1 billion, 45% in bonds with a duration of 5.0; the rest is in shares, whose duration is taken as 0.</p><p>The government bond future: CTD BPV 110, conversion factor 0.88. A 10-year swap: duration of the fixed leg 8.60, of the floating leg 0.35, swap rate 3.0%. The policy allows a hedge ratio between 30% and 70%; 50% is neutral.</p><p>The manager, Eskil Dahlberg, considers three tools: a receive-fixed swap at 3.0%; a receiver swaption at 2.7% for a premium; and a collar of that receiver with a sold payer swaption at 3.6%, at no cost.</p><p>In a separate mandate Dahlberg follows a corporate bond index of 9,000 issues.</p>',
    mcq: [
      ['The BPV of the obligation:', ['1,980,000', '198,000', '2,310,000'], 0, '1.8bn · 11 · 0.0001.'],
      ['The duration gap in BPV:', ['1,507,500', '930,000', '1,980,000'], 0, '1,980,000 − 472,500.'],
      ['The number of contracts for a 100% hedge:', ['12,060 bought', '13,705 bought', '12,060 sold'], 0, '1,507,500 / 125.'],
      ['If Dahlberg expects falling yields, the swap’s notional will be about:', ['1.28 billion', '0.55 billion', '1.83 billion'], 0, '0.7 · 1,507,500 / 0.000825.'],
      ['If the swap rate will be 3.3%, the best tool is:', ['the collar', 'the swap', 'the receiver swaption'], 0, 'It costs nothing, and nobody exercises.'],
      ['If he expects 2.4%, the best tool is:', ['the swap', 'the collar', 'the receiver swaption'], 0, 'He receives 3.0%, not only 2.7%.'],
      ['If the rate rises to 5.5%, the smallest loss comes from:', ['the receiver swaption', 'the collar', 'the swap'], 0, 'Only the premium is lost.'],
      ['Liabilities are discounted with corporate yields. The futures hedge therefore contains:', ['spread risk', 'no risk', 'inflation risk only'], 0, 'The futures follows government yields. If only the corporate spread narrows, liabilities rise and the hedge gains nothing.'],
      ['The obligation is a liability of type:', ['IV', 'I', 'II'], 0, 'Neither amount nor date is certain.'],
      ['The most suitable method for the index mandate:', ['sampling by cells with matched risk factors', 'full replication', 'cash flow matching'], 0, 'Nobody can buy 9,000 issues, many of which are never traded. One divides the index into cells and copies its risk characteristics.'],
      ['To limit tracking error from non-parallel changes he should match:', ['key rate durations', 'total duration only', 'number of bonds'], 0, 'Total duration only protects against parallel shifts. Key rate durations match the sensitivity at each point of the curve.'],
      ['For a single liability, among immunised portfolios we choose the one with:', ['the smallest convexity', 'the largest convexity', 'the largest dispersion'], 0, 'If present value and Macaulay duration match, lower convexity means less dispersion of the cash flows, and so less risk from twists of the curve.'],
    ],
    sum: {
      formulas: [['money duration', T`$BPV = D_{mod}\cdot V\cdot 0.0001$`, ''], ['modified duration', T`$D_{mod} = \frac{D_{Mac}}{1+y}$`, 'y per period'], ['futures', T`$N_f = \frac{BPV_L - BPV_A}{BPV_f}$`, ''], ['contract', T`$BPV_f \approx \frac{BPV_{CTD}}{CF_{CTD}}$`, ''], ['swap', T`$NP = \frac{BPV_L - BPV_A}{BPV_{swap}}$`, 'per unit of notional']],
      mistakes: [['Modified duration equals the horizon.', 'For one liability Macaulay does.'], ['Immunised = nothing to do.', 'It must be rebalanced.'], ['Shares have duration, too.', 'Their BPV is taken as 0, unreliable.'], ['Payer swaption for lengthening.', 'Receiver.']],
      terms: [['CTD', 'cheapest-to-deliver bond'], ['conversion factor', 'makes deliverable bonds comparable'], ['key rate duration', 'sensitivity to one point of the curve'], ['spread duration', 'sensitivity to a change of the credit spread'], ['defeasance', 'debt removed by dedicated assets'], ['total return swap', 'index return against a floating rate']],
      goals: [['Liability-based mandates, single liability', '<a href="#ld-one">Part 1</a>, T1'], ['Several liabilities, evaluation of strategies', '<a href="#ld-many">Part 2</a>, T2, P3, P5'], ['Overlay; risks of the strategy', '<a href="#ld-der">Part 3</a>, T3, T5, P1–P2, P4'], ['Indexing, passive exposure, benchmark', '<a href="#ld-idx">Part 4</a>, T4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pm/construct">Active Equity Investing: Portfolio Construction</a>. Next: <a href="#/cfa3pm/curve">Yield Curve Strategies</a>.',
    },
    defs: { L: ['BPV of liabilities', ''], A: ['BPV of assets', ''], f: ['BPV of one futures contract', ''], N: ['Number of contracts', 'Positive: buy.'], D: ['Duration', 'Mac: Macaulay, mod: modified.'], V: ['Market value', ''], y: ['Yield per period', ''], C: ['CTD bond', 'BPV and conversion factor of the cheapest-to-deliver bond.'], Q: ['Notional of the swap', ''], S: ['BPV of the swap for one unit', 'Fixed leg minus floating leg.'], B: ['Basis point value', ''] },
    symbols: [['BPV_L', 'L'], ['BPV_A', 'A'], ['BPV_f', 'f'], ['N_f', 'N'], ['D_{mod}', 'D'], ['D_{Mac}', 'D'], ['V', 'V'], ['y', 'y'], ['BPV_{CTD}', 'C'], ['CF_{CTD}', 'C'], ['NP', 'Q'], ['BPV_{swap}', 'S'], ['BPV', 'B']],
    terms: [['IRR', 'Internal rate of return of the total cash flow.'], ['basis point', 'One hundredth of a percentage point.'], ['tracking error', 'Volatility of the difference from the index.'], ['receiver swaption', 'Right to enter a swap receiving the fixed rate.'], ['payer swaption', 'Right to enter a swap paying the fixed rate.'], ['ladder', 'Equal amounts in every maturity.'], ['barbell', 'Short and long bonds, nothing in the middle.'], ['Structural risk', 'Risk from non-parallel changes of the curve.']],
  });
})();
