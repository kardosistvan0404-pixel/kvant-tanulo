/* CAIA Level II · Volatility and Complexity · Volatility, Correlation, and Dispersion Products and Strategies (chapter 37)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, normPdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));
  const bs = (S, K, v, t, put) => { const w = Math.max(1e-9, v * Math.sqrt(t)), d = (Math.log(S / K) + w * w / 2) / w, c = S * normCdf(d) - K * normCdf(d - w), n = normPdf(d); return { v: put ? c - S + K : c, d: put ? normCdf(d) - 1 : normCdf(d), ve: S * n * Math.sqrt(t), g: n / (S * w) }; };

  function vizTime(root) {
    const f = frame(root, 'Time value melts, faster and faster', 'Option at the money, riskless rate zero, nothing else changes.');
    const v = slider(f.ctr, { label: 'Implied volatility', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Months until expiration', min: 0.25, max: 12, step: 0.25, value: 3, format: n2 }, upd);
    function upd() {
      const val = m => bs(100, 100, v.value, m / 12).v, X = linspace(0.02, 12, 120), a = val(t.value), nx = val(Math.max(0.02, t.value - 0.25));
      draw(f.plot, { height: 200, x: { domain: [-12, 0], label: 'Months before expiration', format: x => n0(Math.abs(x)) }, y: { domain: [0, val(12) * 1.08], label: 'Option value', format: n1 }, series: [{ type: 'line', data: X.map(m => [-m, val(m)]).reverse(), color: C1, width: 3 }, { type: 'points', data: [[-t.value, a]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Value: <b>${n2(a)}</b></span><span>Share of the 12-month option: <b>${p0(a / val(12))}</b></span><span>Decay in the next week: <b>${n2(a - nx)}</b> = ${p1((a - nx) / a)} of the value</span>`;
      explain(f.calc, [
        ['At the money the value is almost proportional to the square root of time:', T`\frac{C(${F(t.value, 2)}\ \text{months})}{C(12)} \approx \sqrt{\frac{${F(t.value, 2)}}{12}} = ${P(Math.sqrt(t.value / 12), 0)}`],
        ['The seller of short-dated options therefore collects the most decay per day, but in return bears the highest gamma: a jump on the last day hits with full force. “Selling time” is a sale of insurance, not a source of free income.', null],
      ]);
    }
    upd();
  }

  function vizShort(root) {
    const f = frame(root, 'Four ways of selling volatility', '1 straddle, 2 strangle, 3 iron butterfly, 4 iron condor. Index 100, one month, result at expiration.');
    const k = slider(f.ctr, { label: 'Strategy', min: 1, max: 4, step: 1, value: 1, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Implied volatility when selling', min: 0.08, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Volatility that occurs', min: 0.05, max: 1, step: 0.01, value: 0.16, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Distance of the wings', min: 2, max: 20, step: 1, value: 8, format: n0 }, upd);
    function upd() {
      const t = 1 / 12, st = [0, 4, 0, 4][k.value - 1], wing = k.value > 2, L = [[-1, 100 + st, 0], [-1, 100 - st, 1]].concat(wing ? [[1, 100 + st + w.value, 0], [1, 100 - st - w.value, 1]] : []), prem = -L.reduce((u, [q, K, p]) => u + q * bs(100, K, v.value, t, p).v, 0), pay = S => prem + L.reduce((u, [q, K, p]) => u + q * Math.max(0, p ? K - S : S - K), 0), ex = prem + L.reduce((u, [q, K, p]) => u + q * bs(100, K, r.value, t, p).v, 0), X = linspace(70, 130, 240), ys = X.map(pay), worst = wing ? prem - w.value : null;
      const sr = r.value * Math.sqrt(t), pz = z => Math.exp(sr * z - sr * sr / 2) * 100, Z = linspace(-4, 4, 400), win = Z.filter(z => pay(pz(z)) > 0).reduce((u, z) => u + normPdf(z) * 0.02, 0);
      draw(f.plot, { height: 210, x: { domain: [70, 130], label: 'Index at expiration', format: n0 }, y: { domain: [Math.min(...ys) * 1.05, Math.max(...ys) + 2], label: 'Profit', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, ys[i]]), color: C1, width: 3 }, { type: 'vline', value: 100, color: MUTED }] });
      f.out.innerHTML = `<span>Premium received: <b>${n2(prem)}</b></span><span>Largest loss: <b>${worst === null ? 'very large' : n2(-worst)}</b></span><span>Expected profit: <b>${s2(ex)}</b></span><span>Probability of a gain: <b>${p0(Math.min(1, win))}</b></span>`;
      explain(f.calc, [
        ['Expected profit = value of the options at the volatility sold less value at the volatility that occurs:', T`${F(prem, 2)} - ${F(prem - ex, 2)} = ${F(ex, 2)}`],
        wing ? ['The bought wings limit the loss:', T`${w.value} - ${F(prem, 2)} = ${F(w.value - prem, 2)}`] : ['Break-even points:', T`${F(100 - st - prem, 1)}\ \text{and } ${F(100 + st + prem, 1)}`],
        ['The curve bends downwards (concave): short volatility. With wings the premium is lower, but the loss is known in advance. This makes the position possible for investors who may not take on unlimited risk.', null],
      ]);
    }
    upd();
  }

  function vizHedge(root) {
    const f = frame(root, 'Hedging a bought straddle: what remains?', 'Three months, 20% implied volatility paid. Distribution of the result over 300 simulated paths.');
    const r = slider(f.ctr, { label: 'Realised volatility', min: 0.05, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Hedge every … trading days', min: 1, max: 21, step: 1, value: 1, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Trend (+) or reversal (−) of daily returns', min: -0.3, max: 0.3, step: 0.05, value: 0, format: s2 }, upd);
    const c = slider(f.ctr, { label: 'Trading cost (% of turnover)', min: 0, max: 0.005, step: 0.0005, value: 0, format: p2 }, upd);
    function upd() {
      const R = rng(77), N = 63, dt = 1 / 252, iv = 0.2, X = [], C0 = 2 * bs(100, 100, iv, N * dt).v;
      for (let k = 0; k < 300; k++) { let S = 100, z = 0, d = 0, cash = -C0; for (let i = 0; i < N; i++) { if (i % h.value === 0) { const o = 2 * bs(S, 100, iv, (N - i) * dt).d - 1; cash += (o - d) * S - Math.abs(o - d) * S * c.value; d = o; } z = a.value * z + Math.sqrt(1 - a.value ** 2) * normal(R); S *= Math.exp(r.value * Math.sqrt(dt) * z - r.value ** 2 * dt / 2); } X.push(cash - d * S + Math.abs(S - 100)); }
      const lo = Math.min(...X), hi = Math.max(...X), n = 24, w = (hi - lo) / n, H = Array(n).fill(0); X.forEach(x => H[Math.min(n - 1, Math.floor((x - lo) / w))]++); const st = []; H.forEach((q, i) => { st.push([lo + i * w, q], [lo + (i + 1) * w, q]); });
      const th = 2 * (bs(100, 100, r.value, N * dt).v - bs(100, 100, iv, N * dt).v), m = mean(X);
      draw(f.plot, { height: 200, x: { domain: [lo, hi], label: 'Result per straddle', format: n0 }, y: { domain: [0, Math.max(...H) * 1.1], label: 'Paths', format: n0 }, series: [{ type: 'area', data: st, base: 0, color: C1 }, { type: 'line', data: st, color: C1, width: 1.6 }, { type: 'vline', value: 0, color: MUTED }, { type: 'vline', value: m, color: C2 }] });
      f.out.innerHTML = `<span>Average: <b>${s2(m)}</b></span><span>Dispersion: <b>${n2(sdev(X))}</b></span><span>Theory without trend and costs: <b>${s2(th)}</b></span>`;
      explain(f.calc, [
        ['Value at realised less value at implied volatility:', T`2C(${P(r.value, 0)}) - 2C(20\%) = ${F(th, 2)}`],
        ['Hedging more often narrows the dispersion but does not change the average if the price is a random walk. If returns revert, frequent hedging of a bought option earns more (sell at the top, buy at the bottom); with trends one should hedge less often. Costs always argue for less.', null],
      ]);
    }
    upd();
  }

  function vizNorm(root) {
    const f = frame(root, 'Vega-neutral, but not volatility-neutral', 'Long options on a quiet underlying, short options on a restless one.');
    const a = slider(f.ctr, { label: 'Implied volatility of A (long)', min: 0.05, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Implied volatility of B (short)', min: 0.1, max: 0.8, step: 0.01, value: 0.4, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'General rise in volatility, relative', min: -0.3, max: 0.5, step: 0.05, value: 0.1, format: h0 }, upd);
    function upd() {
      const vA = 0.2, vB = 0.2, dA = 100 * a.value * c.value, dB = 100 * b.value * c.value, n1b = vA / vB, n2b = vA * a.value / (vB * b.value), r1 = vA * dA * 100 - n1b * vB * dB * 100, r2 = vA * dA * 100 - n2b * vB * dB * 100;
      f.plot.innerHTML = table(['Hedge for 100 options A', 'Options B sold', 'Gain on A', 'Loss on B', 'Result'], [['Ordinary: same vega', n0(100 * n1b), s1(vA * dA * 100), s1(-n1b * vB * dB * 100), s1(r1)], ['Normalised: same vega · volatility', n0(100 * n2b), s1(vA * dA * 100), s1(-n2b * vB * dB * 100), s1(r2)]], [1]);
      f.out.innerHTML = `<span>A changes by <b>${s1(dA)}</b> points, B by <b>${s1(dB)}</b> points</span><span>Result of the ordinary hedge: <b>${s1(r1)}</b></span>`;
      explain(f.calc, [
        ['Ordinary vega assumes the same change in points for all options:', T`100\cdot 0.2\cdot ${pr(dA, 1)} - ${F(100 * n1b, 0)}\cdot 0.2\cdot ${pr(dB, 1)} = ${F(r1, 1)}`],
        ['Normalised: number of B chosen by vega times volatility:', T`100\cdot\frac{0.2\cdot ${P(a.value, 0)}}{0.2\cdot ${P(b.value, 0)}} = ${F(100 * n2b, 0)}`],
        ['A volatility of 40% typically fluctuates by more points than one of 10%. Assuming equal relative changes is more realistic. The same applies to terms: short-dated volatility moves more than long-dated.', null],
      ]);
    }
    upd();
  }

  const vizSpread = root => caseLab(root, 'Which spread is it?', 'Assign the option trade.', [
    ['Sell a put with strike 100, buy a put with strike 90, both March.', 0, '', 'Same underlying, same term, different strikes. Sells expensive volatility at the money and buys protection; delta-hedged it is a bet on the skew.'],
    ['Before the quarterly results: sell one-month options, buy three-month ones with the same strike.', 1, '', 'The short term has become especially expensive.'],
    ['Buy options on a small-cap index, sell those on a large-cap index.', 2, '', 'Bet on the relation of two implied volatilities.'],
    ['Buy one call with strike 100, sell two with strike 110.', 3, '', 'Unequal numbers; beyond a certain price unlimited loss.'],
    ['Sell index options, buy options on all its members.', 4, '', 'Sale of correlation.'],
  ], ['Vertical', 'Horizontal', 'Inter-asset', 'Ratio spread', 'Dispersion trade']);

  function vizVar(root) {
    const f = frame(root, 'Variance swap: convex in volatility', 'Payment to the buyer, depending on realised volatility.');
    const k = slider(f.ctr, { label: 'Strike (volatility)', min: 10, max: 50, step: 1, value: 20, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Vega notional (thousand per point)', min: 10, max: 500, step: 10, value: 100, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Realised volatility', min: 5, max: 90, step: 1, value: 26, format: n0 }, upd);
    function upd() {
      const N = v.value / (2 * k.value), pv = x => N * (x * x - k.value ** 2) / 1000, pl = x => v.value * (x - k.value) / 1000, X = linspace(5, 90, 100);
      draw(f.plot, { height: 200, x: { domain: [5, 90], label: 'Realised volatility', format: n0 }, y: { domain: [Math.min(pv(5), pl(5)) * 1.1, pv(90) * 1.05], label: 'Million', format: n0 }, legend: [{ label: 'variance swap', color: C1 }, { label: 'volatility swap', color: MUTED }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, pv(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, pl(x)]), color: MUTED, width: 2, dash: true }, { type: 'points', data: [[r.value, pv(r.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Payment to the buyer: <b>${s2(pv(r.value))}</b> million</span><span>Volatility swap: <b>${s2(pl(r.value))}</b> million</span>`;
      explain(f.calc, [
        ['Variance notional:', T`\frac{${v.value}{,}000}{2\cdot ${k.value}} = ${F(1000 * N, 0)}`],
        ['Payment:', T`${F(1000 * N, 0)}\cdot(${r.value}^2 - ${k.value}^2) = ${F(pv(r.value), 2)}\ \text{million}`],
        ['The seller loses more than in proportion as volatility rises. In 2008 this ruined some sellers; since then a cap on the realised volatility, often 2.5 times the strike, has been common.', null],
      ]);
    }
    upd();
  }

  function vizVix(root) {
    const f = frame(root, 'Futures on the VIX: rolling down the curve', 'A long position is held constantly at a term of one month and extended every day. The VIX itself does not change.');
    const s = slider(f.ctr, { label: 'VIX today', min: 10, max: 60, step: 1, value: 15, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Long-term level of the futures curve', min: 12, max: 35, step: 1, value: 21, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Curvature (speed of approach, per year)', min: 1, max: 8, step: 0.5, value: 4, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'Holding period (months)', min: 1, max: 60, step: 1, value: 12, format: n0 }, upd);
    function upd() {
      const Fu = m => l.value + (s.value - l.value) * Math.exp(-k.value * m / 12), a = 1, cst = -k.value * (l.value - s.value) * Math.exp(-k.value * a / 12) / 12 / Fu(a), W = 100 * Math.exp(cst * y.value), X = linspace(0, 9, 60);
      draw(f.plot, { height: 200, x: { domain: [0, 9], label: 'Months to settlement', format: n0 }, y: { domain: [Math.min(s.value, l.value) * 0.85, Math.max(s.value, l.value) * 1.1], label: 'Futures price', format: n0 }, series: [{ type: 'line', data: X.map(m => [m, Fu(m)]), color: C1, width: 3 }, { type: 'points', data: [[0, s.value]], color: C4, r: 6 }, { type: 'points', data: [1, 2, 3, 4, 5, 6, 7].map(m => [m, Fu(m)]), color: C2, r: 5 }] });
      f.out.innerHTML = `<span>${l.value > s.value ? 'Contango' : l.value < s.value ? 'Backwardation' : 'Flat curve'}: one-month future at <b>${n2(Fu(1))}</b></span><span>Roll result per month: <b>${h1(cst)}</b></span><span>100 become after ${n0(y.value)} months: <b>${n1(W)}</b></span>`;
      explain(f.calc, [
        ['Loss of the one-month contract per month, as it slides down the curve:', T`\frac{\text{slope}}{F} = ${P(cst, 1)}`],
        ['Compounded:', T`100\cdot e^{${F(cst, 4)}\cdot ${y.value}} = ${F(W, 1)}`],
        ['The settlement price must equal the VIX in the end. If the curve rises, the future falls although nothing happens. This is the insurance premium. In a crisis the curve is inverted and the holder even earns from rolling. It is a mistake to regard VIX products as a stock-like long-term investment.', null],
      ]);
    }
    upd();
  }

  function vizInter(root) {
    const f = frame(root, 'The constant 30-day future', 'Two futures contracts are mixed so that the average term is 30 days.');
    const a = slider(f.ctr, { label: 'Days to settlement of the near contract', min: 0, max: 29, step: 1, value: 12, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Days between the contracts', min: 28, max: 35, step: 7, value: 28, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Price of the near contract', min: 10, max: 50, step: 0.1, value: 18.4, format: n1 }, upd);
    const q = slider(f.ctr, { label: 'Price of the next contract', min: 10, max: 50, step: 0.1, value: 19.8, format: n1 }, upd);
    function upd() {
      const Tl = a.value + g.value, ok = Tl >= 30, w = Math.max(0, Math.min(1, (Tl - 30) / g.value)), H = w * p.value + (1 - w) * q.value;
      f.plot.innerHTML = bars([{ label: 'Near contract', off: 0, w: 100 * w, color: C1, text: p1(w) }, { label: 'Next contract', off: 0, w: 100 * (1 - w), color: C2, text: p1(1 - w) }]);
      f.out.innerHTML = `<span>Hypothetical 30-day price: <b>${n2(H)}</b></span>${ok ? '' : '<span>(both contracts settle earlier; the next pair would be used)</span>'}<span>Shifted into the next contract every day: about <b>${p1(1 / g.value)}</b> of the position</span>`;
      explain(f.calc, [
        ['Weights:', T`w = \frac{T_l - 30}{T_l - T_s} = \frac{${Tl} - 30}{${g.value}} = ${F(w, 3)},\qquad 1 - w = ${F(1 - w, 3)}`],
        ['Price:', T`${F(w, 3)}\cdot ${F(p.value, 1)} + ${F(1 - w, 3)}\cdot ${F(q.value, 1)} = ${F(H, 2)}`],
        ['Every day a little is sold of the near contract and bought of the next one. In contango one always sells the cheaper and buys the dearer. Note: the holder earns the price change of the contracts actually held, not the change in the interpolated price.', null],
      ]);
    }
    upd();
  }

  function vizCorr(root) {
    const f = frame(root, 'Volatility of the index reveals correlation', 'N shares with equal weights, equal volatility and the same correlation with each other.');
    const v = slider(f.ctr, { label: 'Volatility of the shares', min: 0.1, max: 0.8, step: 0.01, value: 0.3, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Average correlation', min: 0, max: 1, step: 0.01, value: 0.35, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Number of shares', min: 2, max: 500, step: 1, value: 50, format: n0 }, upd);
    function upd() {
      const V = x => v.value * Math.sqrt(1 / n.value + (1 - 1 / n.value) * x), L = x => v.value * Math.sqrt(x), X = linspace(0, 1, 80), si = V(r.value), est = (si / v.value) ** 2;
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Average correlation', format: n1 }, y: { domain: [0, v.value * 1.06], label: 'Volatility of the index', format: p0 }, legend: [{ label: `${n0(n.value)} shares`, color: C1 }, { label: 'infinitely many', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, V(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, L(x)]), color: MUTED, width: 2, dash: true }, { type: 'points', data: [[r.value, si]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Volatility of the index: <b>${p1(si)}</b></span><span>Correlation by the approximation: <b>${n3(est)}</b></span><span>exactly: <b>${n3(r.value)}</b></span>`;
      explain(f.calc, [
        ['Variance of the index:', T`\frac{\sigma^2}{N} + \left(1 - \frac1N\right)\bar\rho\,\sigma^2 = ${F(si * si, 4)}\ \Rightarrow\ \sigma_I = ${P(si, 1)}`],
        ['Approximation for many shares:', T`\bar\rho \approx \frac{\sigma_I^2}{\sigma^2} = \frac{${F(si * si, 4)}}{${F(v.value * v.value, 4)}} = ${F(est, 3)}`],
        ['With implied volatilities instead of realised ones this gives the <b>implied correlation</b>. When correlation rises, the index becomes more volatile although no single share has changed its behaviour. Diversification fails when it is needed.', null],
      ]);
    }
    upd();
  }

  function vizDisp(root) {
    const f = frame(root, 'Dispersion trade: sell the index, buy its members', 'Straddles, one month, 50 shares. Everything is sold and bought at implied volatility.');
    const v = slider(f.ctr, { label: 'Implied volatility of the shares', min: 0.15, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const ri = slider(f.ctr, { label: 'Implied correlation', min: 0.1, max: 0.9, step: 0.01, value: 0.45, format: n2 }, upd);
    const vr = slider(f.ctr, { label: 'Realised volatility of the shares', min: 0.1, max: 1, step: 0.01, value: 0.28, format: p0 }, upd);
    const rr = slider(f.ctr, { label: 'Realised correlation', min: 0, max: 1, step: 0.01, value: 0.32, format: n2 }, upd);
    function upd() {
      const I = (s, r) => s * Math.sqrt(1 / 50 + 0.98 * r), si = I(v.value, ri.value), sr = I(vr.value, rr.value), k = 0.7979 * Math.sqrt(1 / 12), h = Math.sqrt(1 / 50 + 0.98 * ri.value), idx = 100 * k * (si - sr), mem = 100 * k * (vr.value - v.value) * h, X = linspace(0, 1, 60), tot = r => 100 * k * (si - I(vr.value, r)) + mem;
      draw(f.plot, { height: 190, x: { domain: [0, 1], label: 'Realised correlation', format: n1 }, y: { domain: [Math.min(0, tot(1)) * 1.1 - 0.2, Math.max(0, tot(0)) * 1.1 + 0.2], label: 'Result, % of notional', format: n1 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, tot(x)]), color: C1, width: 3 }, { type: 'vline', value: ri.value, color: MUTED }, { type: 'points', data: [[rr.value, tot(rr.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Index: implied <b>${p1(si)}</b>, realised <b>${p1(sr)}</b></span><span>Sold index options: <b>${s2(idx)}</b></span><span>Bought share options: <b>${s2(mem)}</b></span><span>Total: <b>${s2(idx + mem)}</b></span>`;
      explain(f.calc, [
        ['Index straddle sold, per 100:', T`0.798\cdot(${P(si, 1)} - ${P(sr, 1)})\cdot\sqrt{\tfrac1{12}}\cdot 100 = ${F(idx, 2)}`],
        ['Share straddles bought, amount scaled so that a uniform rise in volatility has no effect (factor ' + n2(h) + '):', T`${F(h, 2)}\cdot 0.798\cdot(${P(vr.value, 0)} - ${P(v.value, 0)})\cdot\sqrt{\tfrac1{12}}\cdot 100 = ${F(mem, 2)}`],
        ['If the shares move a lot but in different directions, the bought options earn and the index stands still. If all move together, the sold index options cost more than the others bring. The trade is a sale of correlation: usually profitable, bitter in a crash.', null],
      ]);
    }
    upd();
  }

  const vizChar = root => caseLab(root, 'Crisis friend or fair-weather friend?', 'How does the position react in a crash, and what does it yield on average?', [
    ['Buyer of a correlation swap', 0, '', 'Correlation rises in the crash; the premium is paid for that.'],
    ['Dispersion trade with sold index options', 1, '', 'Short correlation.'],
    ['Long position in VIX futures', 0, '', ''],
    ['Seller of a variance swap', 1, '', ''],
    ['Short iron condor', 1, '', 'Limited loss, but the same direction.'],
    ['Dispersion trade with bought index options', 0, '', 'Long correlation.'],
  ], ['Gains in the crash, costs on average', 'Loses in the crash, earns on average']);

  function vizTail(root) {
    const f = frame(root, 'Insurance in the portfolio: is it worthwhile?', 'Portfolio of stocks and a tail risk fund that costs something every quiet year and pays in a crash.');
    const w = slider(f.ctr, { label: 'Share of the tail risk fund', min: 0, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost in a quiet year', min: 0, max: 0.4, step: 0.02, value: 0.14, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Gain in a crash year', min: 0.2, max: 6, step: 0.2, value: 1.4, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Probability of a crash year', min: 0.02, max: 0.25, step: 0.01, value: 0.08, format: p0 }, upd);
    function upd() {
      const up = 0.11, dn = -0.37, A = x => (1 - x) * up - x * c.value, B = x => (1 - x) * dn + x * g.value, ge = x => Math.exp((1 - q.value) * Math.log(1 + A(x)) + q.value * Math.log(Math.max(0.01, 1 + B(x)))) - 1, X = linspace(0, 0.2, 60), Y = X.map(ge), eF = (1 - q.value) * -c.value + q.value * g.value;
      draw(f.plot, { height: 190, x: { domain: [0, 0.2], label: 'Share of the tail risk fund', format: p0 }, y: { domain: [Math.min(...Y) - 0.005, Math.max(...Y) + 0.005], label: 'Growth of wealth a year', format: p1 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[w.value, ge(w.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Expected return of the fund alone: <b>${h1(eF)}</b></span><span>Portfolio in a quiet year: <b>${h1(A(w.value))}</b>, in a crash: <b>${h1(B(w.value))}</b></span><span>Long-term growth: <b>${p2(ge(w.value))}</b>, without the fund ${p2(ge(0))}</span>`;
      explain(f.calc, [
        ['Fund by itself:', T`${F(1 - q.value, 2)}\cdot(${P(-c.value, 0)}) + ${F(q.value, 2)}\cdot ${P(g.value, 0)} = ${P(eF, 1)}`],
        ['Crash year with the share chosen:', T`${F(1 - w.value, 2)}\cdot(-37\%) + ${F(w.value, 2)}\cdot ${P(g.value, 0)} = ${P(B(w.value), 1)}`],
        ['A fund with a negative return can improve the portfolio’s growth, since avoided large losses have a compound effect. Whether it does depends on the price of the insurance. With the usual historical figures the answer is often no, and then a lower share of stocks is the cheaper protection.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2vc/products', level: 'C2',
    kicker: 'CAIA Level II · Volatility and Complexity · Chapter 37',
    title: 'Volatility, Correlation, and Dispersion Products and Strategies',
    lead: 'Volatility can be bought and sold in many packages: as a straddle, as a swap, as a future on a fear index, as a wager that shares will all move together. The packages differ; the pattern stays the same: small regular gains in return for the risk of a very bad week.',
    tex: T`\htmlClass{c-beta}{\bar\rho} \approx \dfrac{\sigma_{\text{index}}^2}{\htmlClass{c-prem}{\sigma_{\text{shares}}^2}}`,
    legend: [['c-beta', 'average correlation'], ['c-prem', 'variance of the individual shares']],
    story: [
      ['vp-opt', '<path d="M8 54 L60 12 L112 54" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 34 H112" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>', 'Option strategies', 'From straddle to condor'],
      ['vp-var', '<path d="M10 46 C50 46 84 34 108 6" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 54 L108 22" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/>', 'Variance swaps', 'Pure volatility'],
      ['vp-vix', '<path d="M10 48 C40 24 70 18 110 14" fill="none" stroke="currentColor" stroke-width="5"/><path d="M86 28 L60 34 M60 34 L68 26 M60 34 L70 40" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'VIX', 'Futures and their curve'],
      ['vp-corr', '<path d="M10 46 L36 30 L62 38 L110 12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M10 52 L36 36 L62 44 L110 18" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Correlation and dispersion', 'Together or apart?'],
    ],
    secs: [
      ['vp-theory', '0. Theory', 'One risk, many packages', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Straddle</b><p>Call and put with the same strike and term: a bet on movement in whichever direction.</p></div>
<div><b>Strangle</b><p>The same with different strikes: cheaper, but a larger move is needed.</p></div>
<div><b>Delta hedge</b><p>Opposite position in the underlying that neutralises small price changes.</p></div>
<div><b>Variance</b><p>Square of volatility.</p></div>
<div><b>VIX</b><p>Index of the implied 30-day volatility of the S&amp;P 500, calculated from option prices.</p></div>
<div><b>Contango</b><p>Futures curve rising with the term.</p></div>
<div><b>Correlation</b><p>Degree to which returns move together, from −1 to +1.</p></div>
<div><b>Dispersion</b><p>Degree to which returns of the members of an index diverge.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>For a long time anyone wanting to trade volatility had to buy options and laboriously hedge the direction away. In 1993 the Chicago options exchange began to publish an index for the volatility expected by the market, the VIX; since 2003 it has been calculated from a wide range of strikes, and since 2004 there have been futures on it. Thus fear itself became tradable, soon also for private investors in the form of exchange-traded products. On 5 February 2018 one of these, which bet on <b>falling</b> volatility and had multiplied its value over the years, lost more than nine tenths of its value in a single day. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: volatility, variance and correlation are relatives</h3>
<p>All three rise in bad times. Whoever is long in one of them therefore has a negative beta and on average <b>pays</b> a premium; whoever sells one earns it. Dispersion is the opposite of correlation: it is low when everything falls together.</p>
<table class="t"><thead><tr><th>Position</th><th>In a crash</th><th>Beta</th><th>Average premium</th></tr></thead><tbody>
<tr><td>long volatility or variance</td><td>gain</td><td>negative</td><td>negative</td></tr>
<tr><td>buyer of a correlation swap</td><td>gain</td><td>negative</td><td>negative</td></tr>
<tr><td>dispersion trade, <b>long</b> index option</td><td>gain</td><td>negative</td><td>negative</td></tr>
<tr><td>dispersion trade, <b>short</b> index option</td><td>loss</td><td>positive</td><td>positive</td></tr>
</tbody></table>
<viz vizChar>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Implied exceeds realised volatility on average.</b> This has been observed over decades and is economically plausible, but not a law. If too many sellers compete, the premium shrinks, while the risk remains.</p>
<p><b>2. Hedging is possible at any time.</b> All formulas for delta-neutral positions assume continuous trading. When the market opens 5% lower, there was no opportunity to hedge.</p>
<p><b>3. The counterparty pays.</b> The buyer of protection needs a solvent seller precisely in a crisis. Exchange-traded products have a clearing house; over-the-counter swaps depend on collateral.</p>
<p><b>4. Expected returns of options depend on several things at once.</b> Vega, gamma, theta and delta act together. Whoever looks only at theta (“I earn every day”) disregards what they are being paid for.</p>
</div>`],
      ['vp-opt', '1. Option strategies', 'Selling and hedging', T`
<h3>Time decay</h3>
<viz vizTime>
<div class="fgrid"><div class="fcard"><span class="flabel">Theta (riskless rate zero)</span>$$\theta = -\frac{S\,N'(d)\,\sigma}{2\sqrt T}$$</div><div class="fcard"><span class="flabel">Option at the money</span>$$C \approx 0.4\,S\,\sigma\sqrt T$$</div></div>
<h3>From the straddle to the condor</h3>
<p>A single option is not a pure bet on volatility; it contains direction. In a <b>straddle</b> the deltas of call and put largely offset each other: at the money its beta is almost zero, but only at the beginning. If the price moves away, direction returns.</p>
<viz vizShort>
<table class="t"><thead><tr><th>Short position</th><th>Made of</th><th>Loss</th></tr></thead><tbody>
<tr><td><b>Straddle</b></td><td>sold call and put, same strike</td><td>practically unlimited</td></tr>
<tr><td><b>Strangle</b></td><td>sold call and put, out of the money</td><td>practically unlimited, begins later</td></tr>
<tr><td><b>Iron butterfly</b></td><td>straddle plus bought options further out</td><td>limited</td></tr>
<tr><td><b>Iron condor</b></td><td>strangle plus bought options further out</td><td>limited</td></tr>
</tbody></table>
<p>Rule of recognition: a payoff that bends <b>upwards</b> (convex) is long volatility, one that bends <b>downwards</b> (concave) is short. The iron positions are concave in the middle and flat outside: once the price is far away, further movement no longer matters.</p>
<h3>Delta-neutral portfolios: four statements</h3>
<viz vizHedge>
<ol>
<li>A bought, delta-hedged option earns if <b>realised</b> volatility exceeds the <b>implied</b> one at which it was bought. The effect is greatest when moves occur near the strike.</li>
<li>In a random walk the <b>frequency</b> of hedging does not affect the expected result, only its dispersion.</li>
<li>With <b>mean reversion</b> frequent hedging helps the owner of options, with <b>trends</b> it does harm. For the seller it is the other way round.</li>
<li>Hedging reduces directional risk and realises profits sooner, but creates no expected profit by itself.</li>
</ol>
<h3>Normalised vega</h3>
<viz vizNorm>
<h3>Spreads: relative value of volatility</h3>
<viz vizSpread>
<p>The <b>vertical spread</b> with sold puts at the money and bought distant puts, delta-hedged, is net short volatility but has limited loss. Since distant puts are expensive (skew), protection costs a lot. The <b>horizontal spread</b> uses differences between terms. An <b>inter-asset spread</b> between two indices has two sources: differing volatility of the members and differing correlation among them.</p>`],
      ['vp-var', '2. Variance swaps', 'Pure volatility without options', T`
<h3>The contract</h3>
<deal swap>
<p>No money flows at the beginning. At the end the parties compare the variance that occurred with the agreed one. The strike is guided by implied volatilities, because a portfolio of options with a delta hedge delivers the same result. It is usually somewhat higher than the volatility at the money, since distant, expensive options are part of the replication.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Payment to the buyer</span>$$N_{var}\,(\sigma_{\text{real}}^2 - K^2)$$</div><div class="fcard"><span class="flabel">Variance notional from vega notional</span>$$N_{var} = \frac{N_{vega}}{2K}$$</div></div>
<viz vizVar>
<table class="t"><thead><tr><th></th><th>Variance swap</th><th>Delta-hedged option</th></tr></thead><tbody>
<tr><td>Depends on</td><td>only on realised variance</td><td>also on where and when moves occur</td></tr>
<tr><td>Effort</td><td>none after signing</td><td>daily hedging</td></tr>
<tr><td>Counterparty</td><td>bank, collateral</td><td>clearing house</td></tr>
</tbody></table>
<p>Listed <b>variance futures</b> exist as well, but are little traded. A related exercise with units is in <a href="#/cfa3der/swaps">swaps, forwards, futures</a>.</p>`],
      ['vp-vix', '3. VIX', 'The fear index and its futures', T`
<h3>From option prices to the product</h3>
<deal chain>
<p>The VIX is <b>not</b> a Black–Scholes volatility: it is calculated directly from prices of a whole range of puts and calls with terms just under and just over 30 days, interpolated to exactly 30 days. It cannot be bought. What is traded are futures and options that settle at its value on the last day.</p>
<h3>Futures on the VIX</h3>
<p>One point is worth 1,000 dollars per contract (100 for the small one). A future with settlement in June relates to the volatility expected <b>at that time for the following 30 days</b>, not to that of today.</p>
<viz vizVix>
<p>The curve usually rises, because the VIX is low today and expected to be higher some time, and because buyers of protection pay a premium. In a crisis it falls steeply from a high level. The <b>slope</b> is thus the market price of insurance: steep means that protection is expensive and selling it is well paid, but not that selling is safe.</p>
<h3>Constant maturity: index and exchange-traded products</h3>
<viz vizInter>
<div class="fgrid"><div class="fcard"><span class="flabel">Weight of the near contract</span>$$w = \frac{T_l - 30}{T_l - T_s}$$</div><div class="fcard"><span class="flabel">Hypothetical 30-day price</span>$$w\,F_s + (1 - w)\,F_l$$</div></div>
<p>Exchange-traded notes on this index exist as long and inverse, short-term (one month) and medium-term (four to seven months), with and without leverage. They solve three problems: no margin, no unlimited loss, no rolling of one’s own. They create new ones: <b>rolling losses</b>, the issuer’s credit risk with notes, and daily readjustment in inverse and leveraged products, which reinforces moves in a panic.</p>
<p>There are similar indices for other stock markets, oil, gold and currencies, and even one for the volatility of VIX options (VVIX).</p>`],
      ['vp-corr', '4. Correlation and dispersion', 'Do shares move together or apart?', T`
<h3>Correlation swap</h3>
<p>The buyer pays the agreed correlation and receives the realised one: the weighted average over all pairs. With four shares there are six pairs, with N shares N(N − 1)/2.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Payment to the buyer</span>$$N\,(\bar\rho_{\text{real}} - \bar\rho_K)$$</div><div class="fcard"><span class="flabel">Approximate average correlation</span>$$\bar\rho \approx \frac{\sigma_I^2}{\sigma_i^2}$$</div></div>
<viz vizCorr>
<p>The approximation applies to many shares with equal weights, equal volatility and equal correlation. With few shares it overestimates, because the own fluctuations are not yet diversified away.</p>
<h3>Dispersion trade</h3>
<deal disp>
<viz vizDisp>
<p>Options on many single shares are always worth more than one option on their average, since each can expire in the money by itself. The difference depends on expected correlation. Historically the implied correlation was mostly <b>higher</b> than the realised one. Selling index options and buying those on members has therefore yielded a premium, except when everything fell at the same time.</p>
<p>Correlations in the stock market fall gradually in calm times and jump up in a collapse. A strategy that sells correlation is thus another relative of the insurance seller.</p>
<h3>Four types of volatility funds</h3>
<table class="t"><thead><tr><th>Type</th><th>What it does</th><th>Behaviour in a crash</th><th>Average return</th></tr></thead><tbody>
<tr><td><b>Short volatility</b></td><td>earns the premium by selling options, variance, correlation</td><td>loss</td><td>positive</td></tr>
<tr><td><b>Relative value</b></td><td>buys cheap and sells expensive volatility, small net position; also market making</td><td>varying</td><td>positive, low correlation</td></tr>
<tr><td><b>Long volatility</b></td><td>mostly long, but flexible</td><td>gain</td><td>low</td></tr>
<tr><td><b>Tail risk</b></td><td>constant insurance against large collapses</td><td>large gain</td><td>negative</td></tr>
</tbody></table>
<viz vizTail>
<p>Historical returns of such fund indices must be read with care: short period, survivorship bias, backfilled data.</p>`],
      ['vp-prac', 'In practice', 'How a dispersion trade is carried out', T`
<ol class="steps">
<li><b>Calculate implied correlation</b><span class="who">quantitative analyst</span><p>From the volatility of the index and of its members, weighted by market value. Compare with history and with realised correlation.</p></li>
<li><b>Choose members</b><span class="who">trader</span><p>Not all 500: the 40 to 60 largest with liquid options reproduce the index sufficiently.</p></li>
<li><b>Determine amounts</b><span class="who">trader</span><p>Usually vega-neutral: total vega of the shares equals that of the index. Then what remains is correlation.</p></li>
<li><b>Trade simultaneously</b><span class="who">trading desk</span><p>Index and shares within minutes; otherwise a move in between determines the result.</p></li>
<li><b>Hedge delta</b><span class="who">daily, automated</span><p>For each share and for the index.</p></li>
<li><b>Watch events</b><span class="who">trader</span><p>Takeovers, quarterly results, changes in the index. A takeover offer makes the volatility of a member collapse.</p></li>
<li><b>Stress test</b><span class="who">risk team</span><p>Correlation up to 0.8, volatility tripled, no hedging for one day. Is the loss bearable and is there enough collateral?</p></li>
<li><b>Close or roll</b><span class="who">before expiration</span><p>In the last days gamma dominates: small moves then decide more than correlation.</p></li>
</ol>`],
    ],
    deals: {
      swap: { w: 740, h: 170, aria: 'Variance swap', nodes: { B: { x: 130, y: 70, label: 'Buyer', sub: 'long volatility', kind: 'me', w: 150 }, S: { x: 610, y: 70, label: 'Seller', sub: 'short volatility', kind: 'mkt', w: 150 } }, edges: [{ from: 'B', to: 'S', label: 'agreed variance', color: 'c2', lane: 1 }, { from: 'S', to: 'B', label: 'realised variance', color: 'c1', lane: 1 }], caption: 'Only the difference is paid, at the end. A correlation swap has the same structure with correlations instead of variances.' },
      chain: { w: 740, h: 170, aria: 'From option prices to exchange-traded products', nodes: { A: { x: 80, y: 70, label: 'Option prices', sub: 'S&P 500', kind: 'mkt', w: 120 }, B: { x: 270, y: 70, label: 'VIX', sub: '30 days', kind: 'bank', w: 90 }, C: { x: 460, y: 70, label: 'Futures', sub: 'several terms', kind: 'bank', w: 110 }, D: { x: 655, y: 70, label: 'Products', sub: 'notes, funds', kind: 'me', w: 120 } }, edges: [{ from: 'A', to: 'B', label: 'formula', color: 'c1' }, { from: 'B', to: 'C', label: 'settles', color: 'c1' }, { from: 'C', to: 'D', label: 'rolled', color: 'c2' }], caption: 'The product tracks a strategy with futures, not the VIX. The premium is lost at the last arrow.' },
      disp: { w: 740, h: 270, aria: 'Dispersion trade', nodes: { F: { x: 140, y: 135, label: 'Fund', sub: 'delta-neutral', kind: 'me', w: 140 }, I: { x: 580, y: 65, label: 'Options on the index', kind: 'mkt', w: 190 }, M: { x: 580, y: 205, label: 'Options on the members', kind: 'mkt', w: 190 } }, edges: [{ from: 'F', to: 'I', label: 'sells', color: 'c2' }, { from: 'F', to: 'M', label: 'buys', color: 'c1' }], caption: 'Sold index volatility contains correlation, bought share volatility does not. The difference is a sale of correlation.' },
    },
    viz: { vizChar, vizTime, vizShort, vizHedge, vizNorm, vizSpread, vizVar, vizVix, vizInter, vizCorr, vizDisp, vizTail },
    qa: [
      ['Compare a short straddle with a short iron condor.', 'The short straddle consists of a sold call and put with the same strike; it receives the highest premium but has a practically unlimited loss on large moves. The short iron condor sells a call and a put out of the money and buys options still further out; the premium is smaller, the range with a gain is wider, and the loss is limited to the width of the wing less the premium. Both are concave in the middle and thus short volatility.', ['construction', 'premium', 'limited loss']],
      ['Under what circumstances is frequent delta hedging advantageous for the owner of an option?', 'If returns of the underlying revert to the mean, since the hedge sells after rises and buys after falls. With trends frequent hedging reduces the expected result. If prices follow a random walk, the frequency does not affect expected return, only the dispersion of the result; higher trading costs then argue for less frequent hedging.', ['mean reversion', 'trend', 'random walk, costs']],
      ['Why do long positions in VIX futures usually lose money, although the VIX does not fall in the long run?', 'The futures curve is mostly in contango: the future is above the current index. By settlement it must converge to the index, so it falls if the index remains unchanged. Rolling repeats this loss again and again. Economically it is the premium for an insurance that pays in crises.', ['contango', 'convergence', 'insurance premium']],
      ['Explain the exposure of a dispersion trade with sold index options.', 'The trader sells options on an index and buys options on its members, delta-neutral. The trade gains if the members diverge, that is if realised correlation is below the implied one, because the index then moves little while the individual shares move much. It loses when correlation jumps, typically in a crash. It is similar to a sold correlation swap and has on average earned a premium.', ['sell index, buy members', 'short correlation', 'loss in the crash']],
      ['Describe the four types of volatility hedge funds and their role in a portfolio.', 'Short volatility funds earn the premium and suffer in crises, thus increasing stock risk. Relative value funds buy cheap and sell expensive volatility with a small net position and offer diversification. Long volatility funds are flexible and gain in turmoil. Tail risk funds offer constant protection against collapse with a negative expected return, comparable to insurance.', ['short', 'relative value', 'long, tail risk']],
    ],
    probs: [
      ['Time value (3 points)', 'A one-year option at the money costs 10.00. What do options with 3 months and 1 month cost at the same volatility (riskless rate zero)? What portion of the three-month value is lost in the first two months?', [
        ['3 months', T`$$10\cdot\sqrt{3/12} = 5.00$$`],
        ['1 month', T`$$10\cdot\sqrt{1/12} = 2.89$$`],
        ['Lost', T`$$(5.00 - 2.89)/5.00 = 42\%\text{; the remaining } 58\% \text{ in the last month}$$`]]],
      ['Variance swap (4 points)', 'Vega notional 100,000 per point, strike 20. Payment with realised volatility of 26 and of 14? Compare the two.', [
        ['Variance notional', T`$$\frac{100{,}000}{2\cdot 20} = 2{,}500$$`],
        ['Realised 26', T`$$2{,}500\cdot(676 - 400) = +690{,}000$$`],
        ['Realised 14', T`$$2{,}500\cdot(196 - 400) = -510{,}000$$`],
        ['Interpretation', 'Same distance, but the buyer gains more than he loses: convexity. A volatility swap would pay 600,000 each time.']]],
      ['VIX futures (4 points)', 'A fund sells 5 contracts at 19.20 (1,000 per point). Result if the VIX settles at 16.70, and if it settles at 42.00? How many calm months of the first kind pay for one of the second?', [
        ['Calm', T`$$(19.20 - 16.70)\cdot 1000\cdot 5 = +12{,}500$$`],
        ['Crash', T`$$(19.20 - 42.00)\cdot 1000\cdot 5 = -114{,}000$$`],
        ['Ratio', T`$$114{,}000/12{,}500 = 9.1\ \text{months}$$`]]],
      ['Constant 30 days (4 points)', 'Near contract: 12 days, 18.40. Next: 40 days, 19.80. Hypothetical 30-day price? The following day the prices are 18.30 and 19.72. What does the holder of the mixture lose?', [
        ['Weight', T`$$w = \frac{40 - 30}{28} = 0.357$$`],
        ['Price', T`$$0.357\cdot 18.40 + 0.643\cdot 19.80 = 19.30$$`],
        ['Loss', T`$$0.357\cdot 0.10 + 0.643\cdot 0.08 = 0.087$$`],
        ['In percent', T`$$0.087/19.30 = 0.45\%\ \text{in one day}$$`]]],
      ['Correlation (5 points)', 'An index has a volatility of 18%, its members 30%. Average correlation by the approximation? Exactly, if there are only 25 members with equal weights? Payment under a correlation swap with strike 0.45 and notional of 1 million, if 0.36 is realised?', [
        ['Approximation', T`$$0.0324/0.0900 = 0.36$$`],
        ['Exactly', T`$$\bar\rho = \frac{0.0324 - 0.09/25}{0.09\cdot(1 - 1/25)} = \frac{0.0288}{0.0864} = 0.333$$`],
        ['Swap', T`$$1{,}000{,}000\cdot(0.36 - 0.45) = -90{,}000$$`],
        ['Interpretation', 'The buyer pays 90,000 to the seller.']]],
    ],
    vignette: '<p><b>Case.</b> The <b>Quillfeather Volatility Fund</b> has the following positions at the beginning of the month. <b>1.</b> Variance swaps sold: vega notional 200,000 per point, strike 18. <b>2.</b> Dispersion trade: sold options on a large index, bought options on its members, vega-neutral; the implied volatility of the index is 16%, of the members on average 32%. <b>3.</b> 40 VIX futures sold at 17.50 (1,000 per point). <b>4.</b> Short iron condors on the index: premium 2.10, wings 7 points wide.</p><p>Isolde Marchetti, investor in the fund, asks how these positions relate to each other. The manager replies: “We are diversified: variance, correlation, fear index, options. Four sources of return.” Two weeks later a banking crisis breaks out: realised volatility in the period is 36, the VIX settles at 41.50, and correlations in the market double.</p>',
    mcq: [
      ['Result of the variance swaps:', ['a loss of 5.4 million', 'a loss of 3.6 million', 'a gain of 5.4 million', 'a loss of 10.8 million'], 0, '200,000 / 36 = 5,555.6 · (1,296 − 324) = 5.4 million.'],
      ['A volatility swap with the same vega notional would have lost:', ['3.6 million', '5.4 million', '1.8 million', '7.2 million'], 0, '18 points · 200,000.'],
      ['Result of the futures position:', ['−960,000', '+960,000', '−96,000', '−1,660,000'], 0, '(17.50 − 41.50) · 1,000 · 40.'],
      ['The implied correlation at the start was approximately:', ['0.25', '0.50', '0.16', '0.32'], 0, '0.16² / 0.32².'],
      ['The effect of doubled correlation on the dispersion trade:', ['loss, since the fund is short correlation', 'gain, since shares move more', 'none, since it is vega-neutral', 'gain, since it is delta-neutral'], 0, 'Sold index options lose more than the bought single options gain when everything moves together.'],
      ['The largest possible loss per iron condor:', ['4.90', '7.00', '2.10', '9.10'], 0, '7.00 − 2.10.'],
      ['The manager’s statement on diversification is:', ['wrong: all four positions lose in the same event', 'right, since the instruments differ', 'right, since two are exchange-traded', 'wrong, because options cannot be combined'], 0, 'Different instruments, one common cause: all have sold calm. The number of positions is not diversification.'],
      ['Which position would have offset the losses?', ['buyer of a correlation swap', 'seller of a strangle', 'inverse VIX note', 'dispersion trade with more sold index options'], 0, 'It gains precisely when correlations rise. The other three belong to the losers in this event.'],
      ['Before the crisis the VIX curve was rising. A holder of short futures positions then earned mainly from:', ['convergence of the futures to the lower index', 'rising volatility', 'dividends', 'the credit risk of the issuer'], 0, 'The near futures falls towards the lower index as time passes. This is the reward for the danger that then became reality.'],
      ['In the crisis the futures curve most probably:', ['inverted into backwardation', 'became steeper in contango', 'remained unchanged', 'disappeared'], 0, 'Now fear is great, but one expects it to subside. Near contracts are therefore dearer than distant ones.'],
      ['Quillfeather belongs to the category:', ['short volatility', 'tail risk', 'long volatility', 'relative value with no net position'], 0, 'It receives premiums and pays in turbulence. Tail risk funds do the reverse.'],
      ['After the crisis the premium for selling volatility is typically:', ['higher, since sellers have lost capital', 'zero', 'lower, since the danger is over', 'negative for the seller'], 0, 'Fewer sellers with less capital face frightened buyers. Whoever still has money is paid well for the risk.'],
    ],
    sum: {
      formulas: [['option at the money', T`$C \approx 0.4\,S\sigma\sqrt T$`, T`proportional to $\sqrt T$`], ['variance swap', T`$\dfrac{N_{vega}}{2K}(\sigma_{\text{real}}^2 - K^2)$`, 'volatility in points'], ['30-day future', T`$wF_s + (1-w)F_l$`, T`$w = \frac{T_l-30}{T_l-T_s}$`], ['average correlation', T`$\sigma_I^2/\sigma_i^2$`, 'many equal shares'], ['correlation swap', T`$N(\bar\rho_{\text{real}} - \bar\rho_K)$`, 'to the buyer']],
      mistakes: [['VIX product = VIX.', 'Futures strategy with rolling costs.'], ['Straddle is always neutral.', 'Only as long as the price stays at the strike.'], ['More hedging = more profit.', 'Only less dispersion.'], ['Variance, correlation, VIX = diversified.', 'The same crash hits all.']],
      terms: [['iron condor', 'sold strangle with bought wings'], ['contango', 'rising futures curve'], ['roll yield', 'gain or loss as a future approaches settlement'], ['implied correlation', 'correlation derived from option prices'], ['dispersion trade', 'index options against options on its members'], ['vega notional', 'amount per volatility point']],
      goals: [['Option strategies', '<a href="#vp-opt">Part 1</a>, T1–T2, P1'], ['Variance swaps', '<a href="#vp-var">Part 2</a>, P2'], ['VIX', '<a href="#vp-vix">Part 3</a>, T3, P3–P4'], ['Correlation and dispersion', '<a href="#vp-corr">Part 4</a>, T4–T5, P5']],
      note: 'Previous: <a href="#/caia2vc/factor">Volatility as a Factor Exposure</a>. Next: <a href="#/caia2vc/structured">Complexity and Structured Products</a>.',
    },
    defs: { S: ['Price of the underlying', ''], s: ['Volatility', ''], T: ['Time to expiration in years', ''], th: ['Theta', ''], Nd: ['Density of the normal distribution', ''], C: ['Value of the option', ''], sr: ['Realised volatility', ''], K: ['Strike', 'agreed volatility'], Nv: ['Variance notional', ''], Ng: ['Vega notional', 'amount per volatility point'], w: ['Weight of the near contract', ''], Tl: ['Days to settlement, later contract', ''], Ts: ['Days to settlement, near contract', ''], Fs: ['Price of the near contract', ''], Fl: ['Price of the later contract', ''], r: ['Average correlation', ''], sI: ['Volatility of the index', ''], si: ['Volatility of the members', ''], N: ['Notional or number of shares', ''], rr: ['Realised average correlation', ''], rk: ['Agreed correlation', ''] },
    symbols: [['S', 'S'], [T`\sigma`, 's'], ['T', 'T'], [T`\theta`, 'th'], [`N'(d)`, 'Nd'], ['C', 'C'], [T`\sigma_{\text{real}}`, 'sr'], ['K', 'K'], ['N_{var}', 'Nv'], ['N_{vega}', 'Ng'], ['w', 'w'], ['T_l', 'Tl'], ['T_s', 'Ts'], ['F_s', 'Fs'], ['F_l', 'Fl'], [T`\bar\rho`, 'r'], [T`\sigma_I`, 'sI'], [T`\sigma_i`, 'si'], ['N', 'N'], [T`\bar\rho_{\text{real}}`, 'rr'], [T`\bar\rho_K`, 'rk']],
    terms: [['clearing house', 'Institution that steps between buyer and seller and guarantees settlement.'], ['skew', 'Implied volatility depends on the strike.'], ['backwardation', 'Futures curve falling with the term.'], ['survivorship bias', 'Failed funds are missing from the data.'], ['random walk', 'Price path without predictable pattern.'], ['market making', 'Constantly quoting bid and offer prices.'], ['notes', 'Debt securities whose return follows an index.']],
  });
})();
