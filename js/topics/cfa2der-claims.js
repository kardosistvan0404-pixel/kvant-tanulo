/* CFA Level II · Derivatives · Valuation of Contingent Claims
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, tree, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, normCdf, normPdf, root: solve } = KT.tools;

  const bsm = (S, K, r, d, v, T) => {
    if (T <= 0) return { c: Math.max(0, S - K), p: Math.max(0, K - S), d1: S > K ? 9 : -9, d2: S > K ? 9 : -9, delta: S > K ? 1 : 0, gamma: 0, vega: 0, theta: 0, rho: 0 };
    const q = Math.sqrt(T), d1 = (Math.log(S / K) + (r - d + v * v / 2) * T) / (v * q), d2 = d1 - v * q, a = Math.exp(-d * T), b = Math.exp(-r * T);
    return { d1, d2, c: S * a * normCdf(d1) - K * b * normCdf(d2), p: K * b * normCdf(-d2) - S * a * normCdf(-d1), delta: a * normCdf(d1), gamma: a * normPdf(d1) / (S * v * q), vega: S * a * normPdf(d1) * q / 100, theta: (-S * a * normPdf(d1) * v / (2 * q) - r * K * b * normCdf(d2) + d * S * a * normCdf(d1)) / 365, rho: K * T * b * normCdf(d2) / 100 };
  };

  function vizOne(root) {
    const f = frame(root, 'One step: the option is put together from shares and a loan', 'Share 60 today, call with exercise price 60, one year.');
    const u = slider(f.ctr, { label: 'Up factor', min: 1.1, max: 1.6, step: 0.05, value: 1.25, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Down factor', min: 0.5, max: 0.95, step: 0.05, value: 0.8, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.09, step: 0.01, value: 0.04, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Market price of the call', min: 3, max: 15, step: 0.1, value: 8.5, format: n1 }, upd);
    function upd() {
      const U = 60 * u.value, D = 60 * d.value, cu = Math.max(0, U - 60), cd = Math.max(0, D - 60), h = (cu - cd) / (U - D), B = (h * D - cd) / (1 + r.value), c = h * 60 - B, q = (1 + r.value - d.value) / (u.value - d.value), g = m.value - c;
      f.plot.innerHTML = tree([[{ a: 'share 60.00', b: 'call ' + n2(c) }], [{ a: 'share ' + n2(U), b: 'call ' + n2(cu), ex: cu > 0 }, { a: 'share ' + n2(D), b: 'call ' + n2(cd) }]], ['Today', 'In one year']);
      f.out.innerHTML = `<span>Hedge ratio: <b>${n3(h)}</b> share per call</span><span>Risk-neutral probability of up: <b>${p1(q)}</b></span><span>Value: <b>${n2(c)}</b></span><span>${Math.abs(g) < 0.05 ? 'No arbitrage' : g > 0 ? `Sell the call, buy ${n3(h)} shares: riskless profit today <b>${n2(g)}</b>` : `Buy the call, short ${n3(h)} shares: riskless profit today <b>${n2(-g)}</b>`}</span>`;
      explain(f.calc, [
        ['Hedge ratio: spread of the option divided by the spread of the share.', T`h = \frac{${F(cu, 2)} - ${F(cd, 2)}}{${F(U, 2)} - ${F(D, 2)}} = ${F(h, 3)}`],
        ['Loan whose repayment covers the down state:', T`B = \frac{${F(h, 3)}\cdot ${F(D, 2)} - ${F(cd, 2)}}{1 + ${P(r.value, 0)}} = ${F(B, 2)}`],
        ['Value of the call = own money needed for this package:', T`${F(h, 3)}\cdot 60 - ${F(B, 2)} = ${F(c, 2)}`],
        ['The same with the risk-neutral probability:', T`\pi = \frac{1 + ${P(r.value, 0)} - ${F(d.value, 2)}}{${F(u.value, 2)} - ${F(d.value, 2)}} = ${F(q, 3)},\qquad c = \frac{${F(q, 3)}\cdot ${F(cu, 2)} + ${F(1 - q, 3)}\cdot ${F(cd, 2)}}{1 + ${P(r.value, 0)}} = ${F(c, 2)}`],
        ['The real probability of rising appears in neither: it is already in the share price.', null],
      ]);
    }
    upd();
  }

  function vizTwo(root) {
    const f = frame(root, 'Two steps, European and American put', 'Share 60, each step one year, up factor 1.25, down factor 0.80. Yellow: early exercise pays.');
    const K = slider(f.ctr, { label: 'Exercise price', min: 45, max: 80, step: 1, value: 62, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.09, step: 0.01, value: 0.05, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Exercise', min: 0, max: 1, step: 1, value: 1, format: v => v ? 'American' : 'European' }, upd);
    function upd() {
      const q = (1 + r.value - 0.8) / 0.45, S = [[60], [75, 48], [93.75, 60, 38.4]], I = s => Math.max(0, K.value - s), V2 = S[2].map(I), val = (x, y) => (q * x + (1 - q) * y) / (1 + r.value), A = a.value === 1;
      const h1 = [val(V2[0], V2[1]), val(V2[1], V2[2])], V1 = h1.map((h, j) => A ? Math.max(h, I(S[1][j])) : h), h0 = val(V1[0], V1[1]), V0 = A ? Math.max(h0, I(60)) : h0, E0 = val(h1[0], h1[1]);
      f.plot.innerHTML = tree([[{ a: 'share 60.00', b: n2(V0), ex: A && I(60) > h0 + 1e-9 }], S[1].map((s, j) => ({ a: 'share ' + n2(s), b: n2(V1[j]), ex: A && I(s) > h1[j] + 1e-9 })), S[2].map((s, j) => ({ a: 'share ' + n2(s), b: n2(V2[j]) }))], ['Today', 'Year 1', 'Year 2']);
      f.out.innerHTML = `<span>Put: <b>${n2(V0)}</b></span><span>European: <b>${n2(E0)}</b></span><span>Value of early exercise: <b>${n2(V0 - E0)}</b></span>`;
      explain(f.calc, [
        ['Risk-neutral probability:', T`\pi = \frac{1 + ${P(r.value, 0)} - 0.80}{1.25 - 0.80} = ${F(q, 4)}`],
        ['Lower node of year 1, if we wait:', T`\frac{${F(q, 4)}\cdot ${F(V2[1], 2)} + ${F(1 - q, 4)}\cdot ${F(V2[2], 2)}}{1 + ${P(r.value, 0)}} = ${F(h1[1], 2)}`],
        [`If we exercise there: ${n2(I(48))}.` + (A ? ' The American holder takes the larger.' : ' The European holder may not.'), null],
        ['Today:', T`\frac{${F(q, 4)}\cdot ${F(V1[0], 2)} + ${F(1 - q, 4)}\cdot ${F(V1[1], 2)}}{1 + ${P(r.value, 0)}} = ${F(h0, 2)}`],
        ['Why does early exercise pay for a put? We receive the exercise price earlier and it earns interest. For a call on a share without dividends it is the other way round: never exercise early.', null],
      ]);
    }
    upd();
  }

  function vizRate(root) {
    const f = frame(root, 'Interest rate option on a rate tree', 'Two-year option on the one-year rate, paid at expiration, notional 10 million. Probability of up and down is one half.');
    const K = slider(f.ctr, { label: 'Exercise rate', min: 0.01, max: 0.07, step: 0.0025, value: 0.0325, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Width of the tree', min: 0, max: 0.35, step: 0.01, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Type', min: 0, max: 1, step: 1, value: 1, format: x => x ? 'call (against rising rates)' : 'put (against falling rates)' }, upd);
    function upd() {
      const g = Math.exp(v.value), r = [[0.03], [0.035 * g, 0.035 / g], [0.04 * g * g, 0.04, 0.04 / g / g]], I = x => 1e7 * Math.max(0, (x - K.value) * (c.value ? 1 : -1)), V2 = r[2].map(I), V1 = r[1].map((x, j) => (V2[j] + V2[j + 1]) / 2 / (1 + x)), V0 = (V1[0] + V1[1]) / 2 / 1.03;
      f.plot.innerHTML = tree([[{ a: 'rate 3.00%', b: n0(V0) }], r[1].map((x, j) => ({ a: 'rate ' + p2(x), b: n0(V1[j]) })), r[2].map((x, j) => ({ a: 'rate ' + p2(x), b: n0(V2[j]), ex: V2[j] > 0 }))], ['Today', 'Year 1', 'Year 2']);
      f.out.innerHTML = `<span>Value of the option: <b>${n0(V0)}</b></span><span>as a share of the notional: <b>${KT.tools.pct(3)(V0 / 1e7)}</b></span>`;
      explain(f.calc, [
        ['Payoff in the top node:', T`10\,000\,000\cdot\max(0;\ ${c.value ? `${P(r[2][0], 2)} - ${P(K.value, 2)}` : `${P(K.value, 2)} - ${P(r[2][0], 2)}`}) = ${F(V2[0], 0)}`],
        ['Upper node of year 1, discounted at its own rate:', T`\frac{0.5\cdot ${F(V2[0], 0)} + 0.5\cdot ${F(V2[1], 0)}}{1 + ${P(r[1][0], 2)}} = ${F(V1[0], 0)}`],
        ['Today:', T`\frac{0.5\cdot ${F(V1[0], 0)} + 0.5\cdot ${F(V1[1], 0)}}{1.03} = ${F(V0, 0)}`],
        ['On a rate tree probabilities are one half by construction, and each node discounts at its own rate.', null],
      ]);
    }
    upd();
  }

  function vizBsm(root) {
    const f = frame(root, 'Black–Scholes–Merton', 'Exercise price 60. Drag the sliders and see what the two terms do.');
    const s = slider(f.ctr, { label: 'Share price', min: 30, max: 100, step: 1, value: 62, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Months', min: 1, max: 24, step: 1, value: 9, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate (continuous)', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Dividend yield', min: 0, max: 0.08, step: 0.005, value: 0.01, format: p1 }, upd);
    function upd() {
      const L = t.value / 12, o = bsm(s.value, 60, r.value, d.value, v.value, L), xs = linspace(30, 100, 71), x = s.value * Math.exp(-d.value * L) * normCdf(o.d1), y = 60 * Math.exp(-r.value * L) * normCdf(o.d2);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [30, 100], label: 'Share price', format: n0 }, y: { domain: [0, 45], label: 'Value', format: n0 }, legend: [{ label: 'call', color: C1 }, { label: 'put', color: C2 }, { label: 'at expiration', color: MUTED }], series: [{ type: 'line', data: [[30, 0], [60, 0], [100, 40]], color: MUTED, dash: true }, { type: 'line', data: [[30, 30], [60, 0], [100, 0]], color: MUTED, dash: true }, { type: 'line', data: xs.map(z => [z, bsm(z, 60, r.value, d.value, v.value, L).c]), color: C1, width: 3 }, { type: 'line', data: xs.map(z => [z, bsm(z, 60, r.value, d.value, v.value, L).p]), color: C2, width: 3 }, { type: 'points', data: [[s.value, o.c], [s.value, o.p]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Call: <b>${n2(o.c)}</b></span><span>Put: <b>${n2(o.p)}</b></span><span>N(d₂), probability of exercise: <b>${p1(normCdf(o.d2))}</b></span>`;
      explain(f.calc, [
        ['Distance from the exercise price, measured in volatility:', T`d_1 = \frac{\ln\frac{${s.value}}{60} + (${P(r.value, 1)} - ${P(d.value, 1)} + \tfrac{1}{2}\cdot ${F(v.value, 2)}^2)\cdot ${F(L, 3)}}{${F(v.value, 2)}\sqrt{${F(L, 3)}}} = ${F(o.d1, 3)},\qquad d_2 = ${F(o.d2, 3)}`],
        ['Shares held (own money and loan together):', T`${s.value}\cdot e^{-${F(d.value, 3)}\cdot ${F(L, 3)}}\cdot ${F(normCdf(o.d1), 4)} = ${F(x, 2)}`],
        ['Loan:', T`60\cdot e^{-${F(r.value, 3)}\cdot ${F(L, 3)}}\cdot ${F(normCdf(o.d2), 4)} = ${F(y, 2)}`],
        ['Call:', T`${F(x, 2)} - ${F(y, 2)} = ${F(o.c, 2)}`],
        ['Put from put-call parity:', T`${F(o.c, 2)} + 60e^{-rT} - S_0e^{-\delta T} = ${F(o.p, 2)}`],
      ]);
    }
    upd();
  }

  function vizSwaption(root) {
    const f = frame(root, 'Black model: a swaption', 'Right to enter a five-year swap in one year, notional 50 million, yearly payments.');
    const s = slider(f.ctr, { label: 'Forward swap rate', min: 0.01, max: 0.07, step: 0.001, value: 0.036, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Exercise rate', min: 0.01, max: 0.07, step: 0.001, value: 0.038, format: p1 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of the swap rate', min: 0.05, max: 0.6, step: 0.01, value: 0.28, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Years to expiration', min: 1, max: 5, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const q = Math.sqrt(t.value), d1 = (Math.log(s.value / k.value) + v.value ** 2 / 2 * t.value) / (v.value * q), d2 = d1 - v.value * q, A = [1, 2, 3, 4, 5].reduce((x, i) => x + 1.033 ** -(t.value + i), 0), pay = 5e7 * A * (s.value * normCdf(d1) - k.value * normCdf(d2)), rec = 5e7 * A * (k.value * normCdf(-d2) - s.value * normCdf(-d1)), M = Math.max(pay, rec, 1);
      f.plot.innerHTML = bars([{ label: 'Payer swaption', w: pay / M * 100, color: C1, text: n0(pay) }, { label: 'Receiver swaption', w: rec / M * 100, color: C2, text: n0(rec) }, { label: 'Difference = forward swap', w: Math.abs(pay - rec) / M * 100, color: C4, text: n0(pay - rec) }]);
      f.out.innerHTML = `<span>Payer: <b>${n0(pay)}</b> (${p2(pay / 5e7)} of the notional)</span><span>Receiver: <b>${n0(rec)}</b></span>`;
      explain(f.calc, [
        ['Discount factors of the five payment dates added up (curve flat at 3.3%):', T`PVA = ${F(A, 4)}`],
        ['Black: the forward swap rate takes the place of the share price, without interest in d₁.', T`d_1 = \frac{\ln\frac{${P(s.value, 1)}}{${P(k.value, 1)}} + \tfrac{1}{2}\cdot ${F(v.value, 2)}^2\cdot ${t.value}}{${F(v.value, 2)}\sqrt{${t.value}}} = ${F(d1, 3)},\qquad d_2 = ${F(d2, 3)}`],
        ['Payer swaption:', T`50\,000\,000\cdot ${F(A, 4)}\cdot\left[${P(s.value, 1)}\cdot ${F(normCdf(d1), 4)} - ${P(k.value, 1)}\cdot ${F(normCdf(d2), 4)}\right] = ${F(pay, 0)}`],
        ['Long payer and short receiver with the same exercise rate = a forward swap paying that fixed rate.', null],
      ]);
    }
    upd();
  }

  function vizGreeks(root) {
    const f = frame(root, 'The Greeks', 'Call, exercise price 60, interest rate 3%, no dividend.');
    const N = ['Delta', 'Gamma', 'Vega', 'Theta (per day)', 'Rho'], Ke = ['delta', 'gamma', 'vega', 'theta', 'rho'];
    const w = slider(f.ctr, { label: 'Which one', min: 0, max: 4, step: 1, value: 0, format: v => N[v] }, upd);
    const s = slider(f.ctr, { label: 'Share price', min: 30, max: 100, step: 1, value: 60, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Months', min: 1, max: 24, step: 1, value: 3, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const txt = ['Change of the option if the share moves by 1. Between 0 and 1 for a call; for a put one less.', 'Change of delta if the share moves by 1. The same for call and put. Largest at the money, close to expiration.', 'Change of the option if volatility rises by one percentage point. The same for call and put. Grows with time to expiration.', 'Change with the passing of one day. Almost always negative for a long option.', 'Change if the interest rate rises by one percentage point. Positive for a call, negative for a put.'];
    function upd() {
      const L = t.value / 12, k = Ke[w.value], g = (x, l) => bsm(x, 60, 0.03, 0, v.value, l)[k], xs = linspace(30, 100, 141), a = xs.map(x => [x, g(x, L)]), b = xs.map(x => [x, g(x, 1)]), all = a.concat(b).map(z => z[1]), lo = Math.min(0, ...all), hi = Math.max(0, ...all), e = (hi - lo) * 0.08, o = bsm(s.value, 60, 0.03, 0, v.value, L), dg = k === 'delta' ? 2 : 3;
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [30, 100], label: 'Share price', format: n0 }, y: { domain: [lo - (lo < 0 ? e : 0), hi + (hi > 0 ? e : 0)], label: N[w.value], format: x => F(x, dg) }, legend: [{ label: `${t.value} months`, color: C1 }, { label: '12 months', color: MUTED }], series: [{ type: 'line', data: b, color: MUTED, dash: true, width: 2 }, { type: 'line', data: a, color: C1, width: 3 }, { type: 'points', data: [[s.value, g(s.value, L)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Delta <b>${n3(o.delta)}</b></span><span>Gamma <b>${n4(o.gamma)}</b></span><span>Vega <b>${n3(o.vega)}</b></span><span>Theta <b>${n3(o.theta)}</b> per day</span><span>Rho <b>${n3(o.rho)}</b></span>`;
      explain(f.calc, [
        [txt[w.value], null],
        ['Value now and when the share rises by 2, approximated with delta and gamma:', T`${F(o.c, 2)} + ${F(o.delta, 3)}\cdot 2 + \tfrac{1}{2}\cdot ${F(o.gamma, 4)}\cdot 2^2 = ${F(o.c + 2 * o.delta + 2 * o.gamma, 3)}`],
        ['Exact value:', T`c(${s.value + 2}) = ${F(bsm(s.value + 2, 60, 0.03, 0, v.value, L).c, 3)}`],
      ]);
    }
    upd();
  }

  function vizHedge(root) {
    const f = frame(root, 'Delta hedge and what is left over', 'We have sold 1,000 calls (exercise price 60, 3 months, volatility 25%, share 60) and bought delta times as many shares. The share jumps before we could trade.');
    const j = slider(f.ctr, { label: 'Jump of the share', min: -15, max: 15, step: 0.5, value: 6, format: n1 }, upd);
    const h = slider(f.ctr, { label: 'Shares bought, share of delta', min: 0, max: 1.5, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      const o = bsm(60, 60, 0.03, 0, 0.25, 0.25), H = 1000 * o.delta * h.value, G = x => H * x - 1000 * (bsm(60 + x, 60, 0.03, 0, 0.25, 0.25).c - o.c), xs = linspace(-15, 15, 61), y = G(j.value);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [-15, 15], label: 'Jump of the share', format: n0 }, y: { domain: [-10000, 4000], label: 'Profit', format: n0 }, legend: [{ label: 'calls and shares together', color: C1 }, { label: 'calls alone', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: xs.map(x => [x, G(x) - H * x]), color: C2, width: 2, dash: true }, { type: 'line', data: xs.map(x => [x, G(x)]), color: C1, width: 3 }, { type: 'points', data: [[j.value, y]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Shares held: <b>${n0(H)}</b></span><span>Result: <b>${n0(y)}</b></span><span>Without the hedge: <b>${n0(y - H * j.value)}</b></span>`;
      explain(f.calc, [
        ['Shares for a delta-neutral position:', T`1\,000\cdot ${F(o.delta, 3)} = ${F(1000 * o.delta, 0)}`],
        ['Gain on the shares:', T`${F(H, 0)}\cdot ${FP(j.value, 1)} = ${F(H * j.value, 0)}`],
        ['Change in value of the calls sold:', T`-1\,000\cdot(${F(bsm(60 + j.value, 60, 0.03, 0, 0.25, 0.25).c, 3)} - ${F(o.c, 3)}) = ${F(y - H * j.value, 0)}`],
        ['A perfect hedge is flat only near zero. After large jumps we lose both ways: this is gamma risk. Whoever sold the option receives theta in return.', null],
      ]);
    }
    upd();
  }

  function vizImpl(root) {
    const f = frame(root, 'Implied volatility', 'Share 60, exercise price 65, 6 months, interest rate 3%. What volatility is the market calculating with?');
    const c = slider(f.ctr, { label: 'Market price of the call', min: 0.5, max: 9, step: 0.05, value: 3.1, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Volatility I expect', min: 0.05, max: 0.6, step: 0.01, value: 0.24, format: p0 }, upd);
    function upd() {
      const g = v => bsm(60, 65, 0.03, 0, v, 0.5).c, iv = solve(v => g(v) - c.value, 0.01, 1), my = g(h.value);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0.05, 0.65], label: 'Volatility', format: p0 }, y: { domain: [0, 10], label: 'Call value', format: n0 }, series: [{ type: 'line', data: linspace(0.05, 0.65, 61).map(v => [v, g(v)]), color: C1, width: 3 }, { type: 'segment', from: [0.05, c.value], to: [iv, c.value], color: C4, dash: true }, { type: 'segment', from: [iv, 0], to: [iv, c.value], color: C4, dash: true }, { type: 'points', data: [[iv, c.value]], color: C4, r: 7 }, { type: 'points', data: [[h.value, my]], color: C3, r: 6 }] });
      f.out.innerHTML = `<span>Implied volatility: <b>${p1(iv)}</b></span><span>Value with my volatility: <b>${n2(my)}</b></span><span>${Math.abs(iv - h.value) < 0.005 ? 'In agreement' : iv > h.value ? 'To me the option is dear: sell and delta hedge' : 'To me the option is cheap: buy and delta hedge'}</span>`;
      explain(f.calc, [
        ['There is no formula: we try until BSM returns the market price.', T`c_{BSM}(\sigma = ${P(iv, 1)}) = ${F(c.value, 2)}`],
        ['With my own forecast:', T`c_{BSM}(\sigma = ${P(h.value, 0)}) = ${F(my, 2)}`],
        ['For different exercise prices we get different implied volatilities (smile, skew): the market does not believe in the assumption of constant volatility either.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2der/claims', level: 'II',
    kicker: 'CFA Level II · Derivatives',
    title: 'Valuation of Contingent Claims',
    lead: 'An option pays only if its holder wants it to. What is such a right worth? The surprising answer: it does not matter how likely the share is to rise. What matters is how much it can swing. We first put the option together from shares and a loan, in one step, then in two, then in infinitely many: this is Black, Scholes and Merton.',
    tex: T`c = \htmlClass{c-beta}{S_0 e^{-\delta T}N(d_1)} - \htmlClass{c-prem}{K e^{-rT}N(d_2)}`,
    legend: [['c-beta', 'shares held'], ['c-prem', 'loan taken']],
    story: [
      ['cl-bin', '<path d="M18 32 L52 18 M18 32 L52 46 M52 18 L90 8 M52 18 L90 32 M52 46 L90 32 M52 46 L90 56" stroke="currentColor" stroke-width="3"/><circle cx="90" cy="8" r="6" fill="var(--hero-accent)"/><circle cx="90" cy="32" r="6" fill="var(--hero-accent)"/><circle cx="90" cy="56" r="6" fill="var(--hero-accent)"/>', 'Binomial model', 'Shares and rates'],
      ['cl-bsm', '<path d="M14 52 H60 L104 14" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 50 C52 48 62 40 104 10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Black–Scholes–Merton', 'Shares minus loan'],
      ['cl-black', '<path d="M14 40 H70" stroke="currentColor" stroke-width="3"/><path d="M70 40 L104 16 M70 40 H104" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="70" cy="40" r="7" fill="currentColor"/>', 'Black model', 'Futures, rates, swaptions'],
      ['cl-greeks', '<path d="M12 52 C44 52 48 14 60 14 S76 52 108 52" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M60 14 V52" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4"/>', 'Greeks', 'Hedging, implied volatility'],
    ],
    secs: [
      ['cl-theory', 'Theory', 'Theory: price without a probability', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Call</b><p>Right to buy at the exercise price K.</p></div>
<div><b>Put</b><p>Right to sell at K.</p></div>
<div><b>European, American</b><p>Exercise only at the end, or at any time.</p></div>
<div><b>Exercise value</b><p>What immediate exercise would bring. Never negative.</p></div>
<div><b>Time value</b><p>What the option is worth above that.</p></div>
<div><b>Hedge ratio</b><p>How many shares move as one option does.</p></div>
<div><b>Risk-neutral probability</b><p>A probability with which every asset is expected to earn the risk-free rate.</p></div>
<div><b>Volatility</b><p>Yearly standard deviation of the return.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1900 <b>Louis Bachelier</b> already priced options in his dissertation in Paris, but nobody took notice. In 1973 <b>Fischer Black</b> and <b>Myron Scholes</b> published their formula, after two journals had rejected it; <b>Robert Merton</b> gave it a more general foundation in the same year. The options exchange in Chicago had opened one month before, and soon traders walked about with calculators programmed for the formula. The binomial tree came later, in 1979, as a teaching tool by <b>Cox, Ross and Rubinstein</b>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>If the share can move only in two ways, then with a suitable number of shares and a loan exactly the payments of the option can be produced. Two unknowns, two states. The cost of the package is the price of the option. Whoever expects the share to rise and whoever expects a fall will arrive at the same price.</p>
<deal repl>
<h3>Assumptions of BSM, and why they matter</h3>
<div class="assume">
<p><b>1. The share price follows a lognormal process, without jumps.</b> Without this, continuous hedging does not work.</p>
<p><b>2. Volatility is known and constant.</b> The weakest assumption: implied volatilities show the contrary.</p>
<p><b>3. The risk-free rate is known and constant,</b> borrowing and lending are possible at it.</p>
<p><b>4. Frictionless market,</b> continuous trading, short selling, no costs or taxes. The option is European, the dividend yield constant.</p>
</div>`],
      ['cl-bin', 'Binomial model', 'Binomial model: shares, early exercise, interest rates', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Risk-neutral probability</span>$$\pi = \frac{1 + r - d}{u - d}$$</div>
<div class="fcard"><span class="flabel">Value</span>$$\footnotesize c = \frac{\pi c^+ + (1 - \pi)c^-}{1 + r}$$</div>
<div class="fcard"><span class="flabel">Hedge ratio</span>$$h = \frac{c^+ - c^-}{S^+ - S^-}$$</div>
</div>
<viz one>
<viz two>
<table class="t"><tr><th>American option</th><th>May early exercise pay?</th></tr>
<tr><td>Call, no dividend</td><td>never: selling it brings more</td></tr>
<tr><td>Call, with dividend</td><td>yes, just before the ex-dividend date</td></tr>
<tr><td>Put</td><td>yes, if deep in the money</td></tr></table>
<viz rate>`],
      ['cl-bsm', 'Black–Scholes–Merton', 'The Black–Scholes–Merton model', T`
<viz bsm>
<div class="compare"><div><h4>Reading 1: a portfolio</h4><p>Call = e<sup>−δT</sup>N(d₁) shares, with a loan of N(d₂) zero-coupon bonds of face value K. Put = N(−d₂) bonds bought, e<sup>−δT</sup>N(−d₁) shares sold short.</p></div><div><h4>Reading 2: an expectation</h4><p>N(d₂) is the risk-neutral probability of exercise. The value is the present value of the expected payoff.</p></div></div>
<p><b>Carry benefits.</b> For an index δ is the dividend yield. For currencies the interest rate of the foreign currency takes its place. In both, the benefit lowers the value of the call and raises that of the put.</p>`],
      ['cl-black', 'Black model', 'The Black model: futures, interest rates, swaptions', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Option on futures</span>$$\footnotesize c = e^{-rT}\left[F_0N(d_1) - KN(d_2)\right]$$</div>
<div class="fcard"><span class="flabel">Payer swaption</span>$$\footnotesize PVA\left[SFR\,N(d_1) - KN(d_2)\right]$$</div>
</div>
<p>The futures price already contains interest and dividends, so neither appears in d₁. Discounting is still necessary.</p>
<table class="t"><tr><th>Instrument</th><th>Underlying</th><th>Watch out</th></tr>
<tr><td>Interest rate call (caplet)</td><td>FRA rate</td><td>payment at the end of the loan period: discount to there, times the length of the period</td></tr>
<tr><td>Cap, floor</td><td>series of caplets, floorlets</td><td>long cap + short floor at the same rate = payer swap</td></tr>
<tr><td>Payer swaption</td><td>swap rate</td><td>gains if rates rise</td></tr>
<tr><td>Receiver swaption</td><td>swap rate</td><td>gains if rates fall</td></tr></table>
<viz swaption>
<div class="box key"><b>A callable bond with other tools.</b> Issuing a callable bond ≈ issuing a normal bond and buying a receiver swaption: if rates fall, the issuer gets out of the high coupon in both cases.</div>`],
      ['cl-greeks', 'Greeks', 'Greeks, delta hedging, implied volatility', T`
<viz greeks>
<table class="t"><tr><th>Input rises</th><th>Greek</th><th>Call</th><th>Put</th></tr>
<tr><td>Share price</td><td>delta</td><td>+</td><td>−</td></tr>
<tr><td>Volatility</td><td>vega</td><td>+</td><td>+</td></tr>
<tr><td>Interest rate</td><td>rho</td><td>+</td><td>−</td></tr>
<tr><td>Passing of time</td><td>theta</td><td>−</td><td>− (deep in the money possibly +)</td></tr>
<tr><td>Exercise price</td><td></td><td>−</td><td>+</td></tr></table>
<viz hedge>
<div class="fcard"><span class="flabel">Options needed to hedge shares</span>$$\text{number of calls sold} = \frac{\text{number of shares}}{\Delta_c}$$</div>
<viz impl>`],
      ['cl-prac', 'In practice', 'How is it done in practice? A day on the option desk', T`
<ol class="steps">
<li><b>8:15, book opened</b><span class="who">trader</span><p>Delta +12,000 shares, gamma −3,500 per euro, vega −48,000 euros per point, theta +21,000 euros a day.</p></li>
<li><b>Reading</b><p>We sold options: we earn time value every day and are afraid of large jumps.</p></li>
<li><b>8:40, delta</b><p>12,000 shares sold. Delta zero.</p></li>
<li><b>11:20, news</b><p>The share jumps by 2 euros. New delta: −3,500 · 2 = −7,000. Loss about ½ · 3,500 · 2² = 7,000 euros.</p></li>
<li><b>11:21, hedge again</b><p>7,000 shares bought, at the higher price.</p></li>
<li><b>14:00, volatility</b><span class="who">risk manager</span><p>Implied volatility up by 1.5 points: −72,000 euros. Vega limit almost reached.</p></li>
<li><b>14:30, purchase of options</b><p>Shares cannot reduce vega or gamma, only options can.</p></li>
<li><b>17:30, explanation of the day’s result</b><p>Theta +21,000, gamma −7,000, vega −72,000, margins from clients +64,000. Total +6,000.</p></li>
</ol>`],
    ],
    deals: {
      repl: { w: 740, h: 200, aria: 'Replication of a call', nodes: { A: { x: 370, y: 100, label: 'Replicating package', sub: 'behaves like the call', kind: 'me', w: 185 }, B: { x: 100, y: 45, label: 'Bank', sub: 'loan B', kind: 'bank', w: 130 }, C: { x: 100, y: 155, label: 'Own money', sub: '= call price', kind: 'mkt', w: 140 }, D: { x: 640, y: 100, label: 'Share market', sub: 'h shares', kind: 'mkt', w: 145 } }, edges: [{ from: 'B', to: 'A', label: 'loan', color: 'c2' }, { from: 'C', to: 'A', label: 'price c', color: 'c1' }, { from: 'A', to: 'D', label: 'h · S', color: 'c4' }], caption: 'c = h · S − B. In every state the package is worth as much as the call.' },
    },
    viz: { one: vizOne, two: vizTwo, rate: vizRate, bsm: vizBsm, swaption: vizSwaption, greeks: vizGreeks, hedge: vizHedge, impl: vizImpl },
    qa: [
      ['Why does the probability of the share rising not appear in the price of an option?', 'Because the option can be replicated with shares and a loan. The cost of this package depends on today’s share price, the possible states and the risk-free rate, but not on probabilities; these are already contained in the share price. The valuation can also be written as an expectation, with a risk-neutral probability, under which every asset earns the risk-free rate.', ['replication', 'no-arbitrage', 'risk-neutral probability']],
      ['When is it worth exercising an American option early?', 'A call on a share without dividends never: its value is at least the share price minus the present value of the exercise price, which is more than exercise brings. With dividends it may pay just before the ex-dividend date. A put may be worth exercising when deep in the money, because the exercise price is received earlier and earns interest.', ['call without dividend: never', 'before the ex-dividend date', 'put deep in the money']],
      ['Interpret the two terms of the BSM formula.', 'The value of a call is a leveraged position in the share: we hold e to the minus delta T times N(d1) shares, financed by selling N(d2) zero-coupon bonds with the exercise price as face value. N(d2) is at the same time the risk-neutral probability that the option finishes in the money.', ['shares: N(d1)', 'bonds: N(d2)', 'probability of exercise']],
      ['How does the Black model differ, and what is it used for?', 'It is for options on futures and forwards: the forward price replaces the spot price, so carry does not appear separately. With it we value options on futures, interest rate options with the FRA rate as underlying, and swaptions with the swap rate, where the present value of an annuity takes the place of the discount factor.', ['forward price as the underlying', 'caps, floors', 'swaptions: PVA']],
      ['What is a delta hedge, and what risk remains?', 'We hold so many shares against the option that small changes in the share price do not change the value of the position. As delta itself changes, the hedge must be rebuilt again and again. Gamma risk remains: a sudden jump causes a loss for whoever sold options. Volatility risk (vega) remains too; both can only be reduced with other options.', ['delta-neutral', 'rebalancing', 'gamma and vega remain']],
    ],
    probs: [
      ['One-period call', 'Share 40, u = 1.3, d = 0.8, r = 5%, K = 42. Value of the call, hedge ratio? Market price 6: what do we do?', [
        ['Payoffs', T`$$S^+ = 52,\ c^+ = 10;\qquad S^- = 32,\ c^- = 0$$`],
        ['Probability', T`$$\pi = \frac{1.05 - 0.8}{0.5} = 0.5,\qquad c = \frac{0.5\cdot 10}{1.05} = 4.76$$`],
        ['Hedge ratio', T`$$h = 10/20 = 0.5$$`],
        ['Arbitrage', T`Sell the call for 6, buy 0.5 share for 20, borrow 14. In one year the share position net of the call is worth $16$ in both states, the loan costs $14.70$. Profit $1.30$ in one year (today $1.24$).`]]],
      ['American put, two periods', 'Share 40, u = 1.3, d = 0.8, r = 5%, K = 42, two years. European and American put?', [
        ['Payoffs', T`$$S: 67.6;\ 41.6;\ 25.6\qquad p: 0;\ 0.4;\ 16.4$$`],
        ['Year 1, up', T`$$\frac{0.5\cdot 0 + 0.5\cdot 0.4}{1.05} = 0.190$$`],
        ['Year 1, down', T`$$\frac{0.5\cdot 0.4 + 0.5\cdot 16.4}{1.05} = 8.00$$ Exercise: $42 - 32 = 10$.`],
        ['European', T`$$\frac{0.5\cdot 0.190 + 0.5\cdot 8.00}{1.05} = 3.90$$`],
        ['American', T`$$\frac{0.5\cdot 0.190 + 0.5\cdot 10}{1.05} = 4.85$$ (immediate exercise: 2)`]]],
      ['BSM as a portfolio', 'S = 85, K = 80, T = 0.5, r = 4% (continuous), no dividend, N(d₁) = 0.714, N(d₂) = 0.637. Call, put, and the replicating portfolio of 100 calls?', [
        ['Present value of the exercise price', T`$$80e^{-0.02} = 78.42$$`],
        ['Call', T`$$85\cdot 0.714 - 78.42\cdot 0.637 = 60.69 - 49.95 = 10.74$$`],
        ['Put', T`$$78.42\cdot 0.363 - 85\cdot 0.286 = 28.47 - 24.31 = 4.16$$`],
        ['100 calls', T`Buy $71.4$ shares (6,069), borrow $4\,995$.`]]],
      ['Payer swaption', 'Notional 20 million, swap rate 4.2%, exercise rate 4.0%, PVA = 3.75, N(d₁) = 0.60, N(d₂) = 0.53.', [
        ['In brackets', T`$$4.2\%\cdot 0.60 - 4.0\%\cdot 0.53 = 0.40\%$$`],
        ['Value', T`$$20\,000\,000\cdot 3.75\cdot 0.0040 = 300\,000$$`]]],
      ['Delta and gamma', 'Call price 5.20, delta 0.56, gamma 0.045. The share rises by 3. New price approximately? How many calls must be sold for 14,000 shares to be delta-neutral?', [
        ['With delta alone', T`$$5.20 + 0.56\cdot 3 = 6.88$$`],
        ['With gamma', T`$$6.88 + \tfrac{1}{2}\cdot 0.045\cdot 9 = 7.08$$`],
        ['Hedge', T`$$14\,000/0.56 = 25\,000\ \text{calls sold}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Linnea Bakari values options. A share costs 100; in one year it will be 120 or 90. The risk-free rate is 5%. The call and the put have an exercise price of 105. For a longer option BSM gives N(d₁) = 0.62, N(d₂) = 0.54, delta (no dividend) 0.62, gamma 0.02, price 9.40. Linnea has a client who holds 31,000 shares and wants to be delta-neutral with calls of this kind. Another client will issue a floating-rate bond in a year and is afraid of rising rates.</p>',
    mcq: [
      ['Risk-neutral probability of the rise:', ['0.50', '0.60', '0.33'], 0, '(1.05 − 0.9)/0.3.'],
      ['Value of the call:', ['7.14', '7.50', '15.00'], 0, '0.5·15/1.05.'],
      ['Value of the put:', ['7.14', '6.80', '15.00'], 0, '0.5·15/1.05; parity: 7.14 − 100 + 105/1.05.'],
      ['Hedge ratio of the call:', ['0.50', '0.62', '1.00'], 0, '15/30.'],
      ['The first client should:', ['sell 50,000 calls', 'sell 31,000 calls', 'sell 19,220 calls'], 0, '31,000/0.62.'],
      ['If the share rises by 4, the price of the longer option will be about:', ['12.04', '11.88', '13.40'], 0, '9.40 + 2.48 + 0.16.'],
      ['For the second client the suitable tool is:', ['a payer swaption', 'a receiver swaption', 'a floor'], 0, 'It gives the right to enter into a swap as fixed-rate payer. If rates rise, the right gains and offsets the higher interest cost. A receiver swaption gains when rates fall.'],
      ['An American call on a share that pays no dividend, compared with a European one:', ['is worth more', 'is worth the same', 'is worth less'], 1, 'Without dividends early exercise is never worthwhile: one would give up time value and pay the exercise price sooner. The additional right is therefore worth nothing.'],
      ['N(d₂) means:', ['number of shares in the hedge', 'risk-neutral probability of exercise', 'real probability of rising'], 1, 'N(d₂) is the probability of ending in the money in the risk-neutral world. The number of shares in the hedge is given by N(d₁).'],
      ['After selling options and delta hedging, a large jump of the share in either direction:', ['causes a loss', 'causes a profit', 'has no effect'], 0, 'Short gamma.'],
      ['In the Black model for options on futures, compared with BSM:', ['the interest rate does not appear in d₁', 'there is no discounting', 'volatility is not needed'], 0, 'A futures contract needs no initial outlay, so its expected growth under risk-neutral probabilities is zero. The interest rate remains only in the discounting.'],
      ['If the implied volatility of an option is higher than the volatility we expect, the option is:', ['cheap to us', 'dear to us', 'correctly priced'], 1, 'The option price rises with volatility. Whoever expects less volatility than the price contains would rather sell the option.'],
    ],
    sum: {
      formulas: [['risk-neutral probability', T`$\pi = \dfrac{1+r-d}{u-d}$`, 'not the real one'], ['hedge ratio', T`$h = \dfrac{c^+ - c^-}{S^+ - S^-}$`, 'shares per option'], ['BSM call', T`$S_0e^{-\delta T}N(d_1) - Ke^{-rT}N(d_2)$`, 'shares minus loan'], ['BSM put', T`$Ke^{-rT}N(-d_2) - S_0e^{-\delta T}N(-d_1)$`, ''], ['d₁, d₂', T`$\dfrac{\ln(S_0/K) + (r - \delta + \sigma^2/2)T}{\sigma\sqrt{T}},\ d_1 - \sigma\sqrt{T}$`, ''], ['payer swaption', T`$PVA\,[SFR\,N(d_1) - KN(d_2)]$`, 'Black model'], ['delta and gamma', T`$\Delta c \approx \Delta\cdot\Delta S + \tfrac12\Gamma(\Delta S)^2$`, '']],
      mistakes: [['Real probabilities in the binomial tree.', 'Risk-neutral ones.'], ['Early exercise checked only at the end.', 'At every node of an American option.'], ['Interest in d₁ of the Black model.', 'The futures price contains it.'], ['Gamma hedged with shares.', 'Only options have gamma.']],
      terms: [['exercise value', 'value if exercised now'], ['caplet', 'one interest rate call of a cap'], ['swaption', 'option on a swap'], ['PVA', 'present value of an annuity'], ['implied volatility', 'volatility which returns the market price'], ['delta-neutral', 'insensitive to small moves']],
      goals: [['Binomial model, arbitrage, early exercise, rate options', '<a href="#cl-bin">Part 1</a>, T1–T2, P1–P2'], ['BSM: assumptions, interpretation, carry', '<a href="#cl-bsm">Part 2</a>, T3, P3'], ['Black model: futures, interest rates, swaptions', '<a href="#cl-black">Part 3</a>, T4, P4'], ['Greeks, delta hedge, gamma risk, implied volatility', '<a href="#cl-greeks">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2der/commitments">Pricing and Valuation of Forward Commitments</a>. Next: <a href="#/cfa2alt/commodities">Commodities</a>.',
    },
    defs: { c: ['Value of the call', '+ and −: after a rise and a fall.'], S: ['Share price', '0: today; + and −: after a rise and a fall.'], K: ['Exercise price', ''], pi: ['Risk-neutral probability of a rise', ''], u: ['Up factor', 'One plus the return in the up state.'], d: ['Down factor', ''], h: ['Hedge ratio', 'Shares per option.'], r: ['Risk-free rate', ''], q: ['Dividend yield, continuous', ''], n1: ['N(d₁)', 'N is the cumulative distribution function of the standard normal. Shares in the replicating portfolio.'], n2: ['N(d₂)', 'Risk-neutral probability of exercise.'], T: ['Time to expiration in years', ''], F: ['Futures price', ''], A: ['Present value of an annuity', 'Sum of the discount factors of the payments, times length of the periods.'], R: ['Forward swap rate', ''], D: ['Delta', 'Change in the option per unit of change in the share.'], s: ['Volatility', ''] },
    symbols: [['c^+', 'c'], ['c^-', 'c'], ['c', 'c'], ['S^+', 'S'], ['S^-', 'S'], ['S_0', 'S'], ['K', 'K'], [T`\pi`, 'pi'], ['u', 'u'], ['d', 'd'], ['h', 'h'], ['r', 'r'], [T`\delta`, 'q'], ['d_1', 'n1'], ['d_2', 'n2'], ['F_0', 'F'], ['PVA', 'A'], ['SFR', 'R'], [T`\Delta_c`, 'D'], [T`\sigma`, 's']],
    terms: [['put-call parity', 'Call + present value of the exercise price = put + share.'], ['in the money', 'Exercise would bring money now.'], ['at the money', 'Share price is about equal to the exercise price.'], ['ex-dividend date', 'From this day the buyer no longer gets the dividend.'], ['short selling', 'Selling a borrowed security.'], ['lognormal', 'The logarithm is normally distributed.'], ['callable bond', 'The issuer may repay it early.'], ['caplet', 'One element of a cap: a call on an interest rate.']],
  });
})();
