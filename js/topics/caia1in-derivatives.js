/* CAIA Level I · Introduction and Tools · Derivatives and Risk-Neutral Valuation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, rng, normal, normPdf, normCdf, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h2 = sp(p2), s2 = sp(n2), s1 = sp(n1), s0 = sp(n0), yr = v => n2(v) + ' years';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });
  const bs = (S, K, v, t, r, call) => { if (t <= 0 || v <= 0) return Math.max(0, call ? S - K : K - S); const d1 = (Math.log(S / K) + (r + v * v / 2) * t) / (v * Math.sqrt(t)), d2 = d1 - v * Math.sqrt(t), D = Math.exp(-r * t); return call ? S * normCdf(d1) - K * D * normCdf(d2) : K * D * normCdf(-d2) - S * normCdf(-d1); };

  function vizFwd(root) {
    const f = frame(root, 'The only forward price without a free lunch', 'Share at 80. We compare the market forward price with the theoretical one; rates are continuous.');
    const r = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.08, step: 0.005, value: 0.045, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Dividend yield', min: 0, max: 0.08, step: 0.005, value: 0.02, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Time to delivery', min: 0.25, max: 3, step: 0.25, value: 1.5, format: yr }, upd);
    const m = slider(f.ctr, { label: 'Forward price on the market', min: 70, max: 100, step: 0.5, value: 85, format: n1 }, upd);
    function upd() {
      const g = x => 80 * Math.exp((r.value - d.value) * x), X = linspace(0, 3, 40), e = m.value - g(t.value);
      draw(f.plot, { height: 200, x: { domain: [0, 3], label: 'Time to delivery (years)', format: n1 }, y: { domain: [Math.min(70, g(3)) - 1, Math.max(90, m.value, g(3)) + 1], label: 'Forward price', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[t.value, g(t.value)]], color: C4, r: 6 }, { type: 'points', data: [[t.value, m.value]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Theoretical: <b>${n2(g(t.value))}</b></span><span>${Math.abs(e) < 0.05 ? 'No arbitrage' : e > 0 ? 'Too expensive: <b>buy the share on credit, sell forward</b>' : 'Too cheap: <b>sell the share short, buy forward</b>'}</span><span>Riskless profit at delivery: <b>${n2(Math.abs(e))}</b></span>`;
      explain(f.calc, [
        ['Cost of carry: interest minus dividend', T`F = 80\cdot e^{(${F(r.value, 3)} - ${F(d.value, 3)})\cdot ${F(t.value, 2)}} = ${F(g(t.value), 2)}`],
        ['Difference:', T`${F(m.value, 1)} - ${F(g(t.value), 2)} = ${F(e, 2)}`],
        ['Where is the expected return of the share? It does not appear. Whoever buys forward bears the risk, and receives the premium by paying a forward price which contains only the riskless rate.', null],
      ]);
    }
    upd();
  }

  function vizFra(root) {
    const f = frame(root, 'Forward rate agreement', 'Notional 10 million, for a three-month period. The buyer fixes the borrowing rate.');
    const k = slider(f.ctr, { label: 'Agreed rate', min: 0, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Market rate at settlement', min: 0, max: 0.1, step: 0.0025, value: 0.055, format: p2 }, upd);
    function upd() {
      const g = x => 1e4 * 0.25 * (x - k.value), pv = g(m.value) / (1 + 0.25 * m.value), X = [0, 0.1];
      draw(f.plot, { height: 200, x: { domain: [0, 0.1], label: 'Market rate at settlement', format: p0 }, y: { domain: [Math.min(-60, g(0)) * 1.1, Math.max(60, g(0.1)) * 1.1], label: 'Received by the buyer (thousand)', format: n0 }, legend: [{ label: 'buyer', color: C1 }, { label: 'seller', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, -g(x)]), color: C2, width: 2 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[m.value, g(m.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Payment to the buyer: <b>${s1(g(m.value))} thousand</b></span><span>Discounted, paid at the start: <b>${s1(pv)}</b></span><span>Total borrowing cost: <b>${p2(k.value)}</b></span>`;
      explain(f.calc, [
        ['Difference of interest:', T`10\,000\cdot\frac{3}{12}\cdot(${P(m.value, 2)} - ${P(k.value, 2)}) = ${F(g(m.value), 1)}`],
        ['If it is settled at the beginning of the period, discounted:', T`\frac{${F(g(m.value), 1)}}{1 + ${F(m.value, 4)}\cdot 0.25} = ${F(pv, 1)}`],
        ['The loan itself costs the market rate; with the payment it is exactly the agreed rate.', null],
      ]);
    }
    upd();
  }

  function vizComm(root) {
    const f = frame(root, 'Commodity forward curve', 'Spot price 60. Storage cost raises, convenience yield lowers the forward price; both may be seasonal.');
    const c = slider(f.ctr, { label: 'Storage cost', min: 0, max: 0.15, step: 0.005, value: 0.04, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Convenience yield', min: 0, max: 0.3, step: 0.005, value: 0.02, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Seasonal effect', min: 0, max: 0.15, step: 0.01, value: 0.06, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const b = r.value + c.value - y.value, g = x => 60 * Math.exp(b * x), s = x => g(x) * (1 + a.value * (1 - Math.cos(2 * Math.PI * x)) / 2), X = linspace(0, 3, 120), Y = X.map(x => [x, s(x)]), ys = [...Y, [0, g(3)], [0, 60]].map(q => q[1]);
      draw(f.plot, { height: 210, x: { domain: [0, 3], label: 'Years to delivery', format: n1 }, y: { domain: [Math.min(...ys) - 2, Math.max(...ys) + 2], label: 'Forward price', format: n0 }, legend: [{ label: 'with season', color: C1 }, { label: 'without', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C4, dash: true }, { type: 'line', data: Y, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Net cost of carry: <b>${h1(b)}</b></span><span>${Math.abs(b) < 1e-9 ? 'Flat on average' : b > 0 ? 'Rising curve: <b>contango</b>' : 'Falling curve: <b>backwardation</b>'}</span><span>One year: <b>${n2(g(1))}</b></span>`;
      explain(f.calc, [
        ['Net cost of carry:', T`r + c - y = ${P(r.value, 1)} + ${P(c.value, 1)} - ${P(y.value, 1)} = ${P(b, 1)}`],
        ['One-year forward price:', T`60\cdot e^{${F(b, 3)}} = ${F(g(1), 2)}`],
        ['A physical commodity can hardly be borrowed, so short selling does not work: the formula is only an upper limit. Below it, arbitrage does not push the forward price up.', null],
      ]);
    }
    upd();
  }

  function vizVal(root) {
    const f = frame(root, 'What is an existing forward contract worth?', 'We agreed to buy a share without dividends at 100, in two years. Interest rate 4%.');
    const s = slider(f.ctr, { label: 'Spot price now', min: 60, max: 140, step: 1, value: 108, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Time left', min: 0, max: 2, step: 0.1, value: 1.2, format: v => n1(v) + ' years' }, upd);
    function upd() {
      const D = Math.exp(-0.04 * t.value), v = s.value - 100 * D, X = [60, 140];
      draw(f.plot, { height: 200, x: { domain: [60, 140], label: 'Spot price', format: n0 }, y: { domain: [-45, 50], label: 'Value of the contract', format: n0 }, legend: [{ label: 'long side', color: C1 }, { label: 'short side', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, 100 * D - x]), color: C2, width: 2 }, { type: 'line', data: X.map(x => [x, x - 100 * D]), color: C1, width: 3 }, { type: 'points', data: [[s.value, v]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Value for the long side: <b>${s2(v)}</b></span><span>New forward price today: <b>${n2(s.value / D)}</b></span>`;
      explain(f.calc, [
        ['Present value of the price to be paid:', T`100\cdot e^{-0.04\cdot ${F(t.value, 1)}} = ${F(100 * D, 2)}`],
        ['Value:', T`${s.value} - ${F(100 * D, 2)} = ${F(v, 2)}`],
        ['The same from the new forward price:', T`(${F(s.value / D, 2)} - 100)\cdot ${F(D, 4)} = ${F(v, 2)}`],
      ]);
    }
    upd();
  }

  function vizMtm(root) {
    const f = frame(root, 'Daily settlement and margin', 'Long position of 10 contracts of 1,000 units, bought at 50. Initial margin 4,000, maintenance margin 3,000 a contract.');
    const v = slider(f.ctr, { label: 'Daily volatility', min: 0.005, max: 0.05, step: 0.0025, value: 0.02, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Average daily change', min: -0.01, max: 0.01, step: 0.001, value: -0.002, format: h1 }, upd);
    let seed = 5; button(f, 'New random run', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), I = 40, M = 30; let p = 50, a = I, paid = 0, calls = 0; const A = [[0, a]], C = []; for (let t = 1; t <= 20; t++) { const q = p * Math.exp(d.value + v.value * normal(R)); a += 10 * (q - p); p = q; A.push([t, a]); if (a < M) { C.push([t, a]); paid += I - a; calls++; a = I; A.push([t, a]); } }
      const ys = A.map(q => q[1]);
      draw(f.plot, { height: 210, x: { domain: [0, 20], label: 'Trading days', format: n0 }, y: { domain: [Math.min(20, ...ys) - 2, Math.max(50, ...ys) + 2], label: 'Margin account (thousand)', format: n0 }, series: [{ type: 'hline', value: 30, color: C2 }, { type: 'hline', value: 40, color: MUTED }, { type: 'line', data: A, color: C1, width: 3 }, ...(C.length ? [{ type: 'points', data: C, color: C2, r: 6 }] : [])] });
      f.out.innerHTML = `<span>Futures price at the end: <b>${n2(p)}</b></span><span>Margin calls: <b>${calls}</b>, paid in ${n1(paid)} thousand</span><span>Total result: <b>${s1(10 * (p - 50))} thousand</b></span>`;
      explain(f.calc, [
        ['Every day the account changes by:', T`10\cdot 1000\cdot(F_t - F_{t-1})`],
        ['If it is below 30, it has to be topped up to 40 (not to 30):', T`\text{calls: } ${calls},\ \text{total: } ${F(paid, 1)}`],
        ['Balance = initial margin + top-ups + result:', T`40 + ${F(paid, 1)} ${p < 50 ? '-' : '+'} ${F(Math.abs(10 * (p - 50)), 1)} = ${F(a, 1)}`],
        ['The result is that of a forward, only spread over days. The buyer may be right at delivery and still fail on the way there for lack of cash.', null],
      ]);
    }
    upd();
  }

  const STR = [['Covered call', 1, [[1, 0, 1, -1]], 'Asset + sold call: gives up the rise above K₂ for a premium. Same shape as a sold put.'], ['Protective put', 1, [[0, 1, 0, 1]], 'Asset + bought put: insurance below K₁. Same shape as a call.'], ['Bull call spread', 0, [[1, 0, 0, 1], [1, 0, 1, -1]], 'Bought at the lower, sold at the higher strike price.'], ['Bear put spread', 0, [[0, 0, 1, 1], [0, 0, 0, -1]], 'Bought at the higher, sold at the lower strike price.'], ['Straddle', 0, [[1, 0, 0, 1], [0, 0, 0, 1]], 'Call + put at the same K₁: profits from large moves in either direction.'], ['Strangle', 0, [[1, 0, 1, 1], [0, 0, 0, 1]], 'Call at K₂ + put at K₁: cheaper, but needs an even larger move.'], ['Risk reversal', 0, [[1, 0, 1, 1], [0, 0, 0, -1]], 'Bought call + sold put, both out of the money: resembles a long position with a flat middle.'], ['Collar', 1, [[0, 0, 0, 1], [1, 0, 1, -1]], 'Asset + bought put − sold call: result between two limits.']];
  function vizStrat(root) {
    const f = frame(root, 'Eight option strategies', 'Share at 100, half a year, riskless rate 3%, volatility 22%. Profit at expiry with option prices from Black-Scholes.');
    const i = slider(f.ctr, { label: 'Strategy', min: 1, max: 8, step: 1, value: 8, format: v => STR[v - 1][0] }, upd);
    const a = slider(f.ctr, { label: 'K₁', min: 80, max: 100, step: 1, value: 93, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'K₂', min: 101, max: 125, step: 1, value: 110, format: n0 }, upd);
    function upd() {
      const [nm, as, legs, txt] = STR[i.value - 1], K = [a.value, b.value], cost = legs.reduce((s, [c, , k, q]) => s + q * bs(100, K[k], 0.22, 0.5, 0.03, c), 0), D = Math.exp(-0.015), g = S => as * (S - 100) + legs.reduce((s, [c, , k, q]) => s + q * Math.max(0, c ? S - K[k] : K[k] - S), 0) - cost / D, X = linspace(60, 145, 170), Y = X.map(x => [x, g(x)]), ys = Y.map(q => q[1]);
      const be = []; for (let j = 1; j < X.length; j++) if (Y[j - 1][1] * Y[j][1] < 0) be.push(X[j - 1] + (X[j] - X[j - 1]) * Math.abs(Y[j - 1][1]) / (Math.abs(Y[j - 1][1]) + Math.abs(Y[j][1])));
      draw(f.plot, { height: 220, x: { domain: [60, 145], label: 'Price of the share at expiry', format: n0 }, y: { domain: [Math.min(-20, ...ys) - 2, Math.max(20, ...ys) + 2], label: 'Profit', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, ...(as ? [{ type: 'line', data: X.map(x => [x, x - 100]).filter(q => q[1] >= Math.min(-20, ...ys) - 2 && q[1] <= Math.max(20, ...ys) + 2), color: MUTED, dash: true }] : []), { type: 'line', data: Y, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>${cost >= 0 ? 'Cost of options' : 'Premium received'}: <b>${n2(Math.abs(cost))}</b></span><span>Break-even: <b>${be.map(n1).join(' and ') || 'none in this range'}</b></span>`;
      explain(f.calc, [
        [txt, null],
        ...legs.map(([c, , k, q]) => [`${q > 0 ? 'Bought' : 'Sold'} ${c ? 'call' : 'put'} at a strike price of ${K[k]}:`, T`${q > 0 ? '-' : '+'}${F(bs(100, K[k], 0.22, 0.5, 0.03, c), 2)}`]),
        ['Net cost with interest until expiry:', T`${F(cost, 2)}\cdot e^{0.03\cdot 0.5} = ${F(cost / D, 2)}`],
      ]);
    }
    upd();
  }

  function vizExch(root) {
    const f = frame(root, 'Every option is an exchange option', 'Right to exchange asset K for asset S in one year. If K is a fixed amount of money, it is an ordinary call.');
    const s = slider(f.ctr, { label: 'Value of S', min: 60, max: 140, step: 2, value: 104, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Volatility of S', min: 0.05, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Volatility of K', min: 0, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -0.95, max: 0.95, step: 0.05, value: 0.4, format: s2 }, upd);
    function upd() {
      const vv = q => Math.sqrt(Math.max(1e-8, a.value ** 2 + b.value ** 2 - 2 * q * a.value * b.value)), v = vv(r.value), g = q => bs(s.value, 100, vv(q), 1, 0, 1), d1 = (Math.log(s.value / 100) + v * v / 2) / v, X = linspace(-0.95, 0.95, 60), Y = X.map(x => [x, g(x)]);
      draw(f.plot, { height: 200, x: { domain: [-1, 1], label: 'Correlation of the two assets', format: n1 }, y: { domain: [0, Math.max(5, ...Y.map(q => q[1])) * 1.12], label: 'Value of the option', format: n0 }, series: [{ type: 'hline', value: Math.max(0, s.value - 100), color: MUTED }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [[r.value, g(r.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Volatility of the pair: <b>${p1(v)}</b></span><span>Value: <b>${n2(g(r.value))}</b>, of which intrinsic ${n0(Math.max(0, s.value - 100))}</span>`;
      explain(f.calc, [
        ['Volatility of the difference:', T`v = \sqrt{${F(a.value, 2)}^2 + ${F(b.value, 2)}^2 - 2\cdot(${F(r.value, 2)})\cdot ${F(a.value, 2)}\cdot ${F(b.value, 2)}} = ${P(v, 1)}`],
        ['The two arguments:', T`d_1 = \frac{\ln(${s.value}/100) + v^2/2}{v} = ${F(d1, 3)},\quad d_2 = d_1 - v = ${F(d1 - v, 3)}`],
        ['Value:', T`${s.value}\cdot N(d_1) - 100\cdot N(d_2) = ${F(g(r.value), 2)}`],
        ['The less the two move together, the more the right of choice is worth. This idea is behind merger offers, spreads and convertible bonds.', null],
      ]);
    }
    upd();
  }

  function vizGreek(root) {
    const f = frame(root, 'Sensitivities of a call', 'Strike price 100, volatility 25%, riskless rate 3%.');
    const s = slider(f.ctr, { label: 'Price of the share', min: 60, max: 150, step: 1, value: 104, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Time to expiry', min: 0.05, max: 2, step: 0.05, value: 0.5, format: yr }, upd);
    function upd() {
      const V = 0.25, R = 0.03, q = Math.sqrt(t.value), d = S => (Math.log(S / 100) + (R + V * V / 2) * t.value) / (V * q), g = S => bs(S, 100, V, t.value, R, 1), S = s.value, D = normCdf(d(S)), c = g(S), G = normPdf(d(S)) / (S * V * q), ve = S * normPdf(d(S)) * q, th = -S * normPdf(d(S)) * V / (2 * q) - R * 100 * Math.exp(-R * t.value) * normCdf(d(S) - V * q), rh = 100 * t.value * Math.exp(-R * t.value) * normCdf(d(S) - V * q), X = linspace(60, 150, 90);
      draw(f.plot, { height: 200, x: { domain: [60, 150], label: 'Price of the share', format: n0 }, y: { domain: [0, 58], label: 'Price of the call', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, Math.max(0, x - 100)]), color: MUTED, dash: true }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, c + D * (x - S)]).filter(p => p[1] >= 0 && p[1] <= 57), color: C4, width: 2 }, { type: 'points', data: [[S, c]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Price <b>${n2(c)}</b></span><span>Delta <b>${n2(D)}</b></span><span>Gamma <b>${n3(G)}</b></span><span>Vega <b>${n2(ve / 100)}</b> a point</span><span>Theta <b>${s2(th / 365)}</b> a day</span><span>Rho <b>${n2(rh / 100)}</b> a point</span><span>Elasticity <b>${c > 0.005 ? n1(D * S / c) : 'very large'}</b></span>`;
      explain(f.calc, [
        ['If the share rises by 1:', T`\Delta = ${F(D, 2)}\ \text{(first)},\quad \tfrac{1}{2}\Gamma = ${F(G / 2, 4)}\ \text{(curvature)}`],
        c > 0.005 ? ['Elasticity: percentage reaction to 1%', T`\Omega = \Delta\cdot\frac{S}{c} = ${F(D, 2)}\cdot\frac{${S}}{${F(c, 2)}} = ${F(D * S / c, 1)}`] : ['The option is practically worthless here.', null],
        ['Real new price at a share price higher by 1:', T`${F(g(S + 1), 2)} \approx ${F(c, 2)} + ${F(D, 2)} + ${F(G / 2, 3)} = ${F(c + D + G / 2, 2)}`],
        ['Theta and gamma are two sides of the same coin: whoever pays for curvature loses with time.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1in/derivatives', level: 'C1',
    kicker: 'CAIA Level I · Introduction and Tools',
    title: 'Derivatives and Risk-Neutral Valuation',
    lead: 'Forwards, futures and options from the point of view of the alternative investor: what follows from the cost of carry, why daily settlement matters, how payoffs can be put together, and why every option can be regarded as an exchange option.',
    tex: T`F(T) = S\,e^{(\htmlClass{c-beta}{r + c} - \htmlClass{c-prem}{y})T}`,
    legend: [['c-beta', 'interest and storage'], ['c-prem', 'dividend or convenience yield']],
    story: [
      ['dr-fwd', '<path d="M10 50 L110 14" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 32 H110" stroke="currentColor" stroke-width="3" stroke-dasharray="7 6"/>', 'Forward contracts', 'Pricing without forecasting'],
      ['dr-fut', '<rect x="12" y="30" width="14" height="26" fill="currentColor"/><rect x="34" y="18" width="14" height="38" fill="currentColor"/><rect x="56" y="38" width="14" height="18" fill="var(--hero-accent)"/><rect x="78" y="24" width="14" height="32" fill="currentColor"/><path d="M8 34 H112" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="6 5"/>', 'Futures', 'Daily settlement, margin, rolling'],
      ['dr-opt', '<path d="M8 48 H50 L104 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 34 H112" stroke="currentColor" stroke-width="3"/>', 'Option strategies', 'Spreads, combinations, collars'],
      ['dr-price', '<path d="M8 54 C46 54 66 44 112 8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 56 H62 L112 14" fill="none" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="7 5"/>', 'Pricing and sensitivities', 'Exchange option, Greeks'],
    ],
    secs: [
      ['dr-theory', 'Theory', 'Theory: a price that follows from other prices', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Forward</b><p>Obligation to buy or sell later at a price fixed today.</p></div>
<div><b>Futures</b><p>Standardised forward traded on an exchange, settled daily.</p></div>
<div><b>Cost of carry</b><p>What it costs to hold the asset until delivery.</p></div>
<div><b>Convenience yield</b><p>Benefit of having the commodity physically at hand.</p></div>
<div><b>Marked to market</b><p>Gains and losses are settled every day.</p></div>
<div><b>Call / put option</b><p>Right to buy / sell at the strike price.</p></div>
<div><b>Spread</b><p>Options of the same type with opposite signs.</p></div>
<div><b>Delta</b><p>Change of the option price for a unit change of the asset.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Aristotle tells of <b>Thales</b>, who foresaw a rich olive harvest, paid small deposits for the use of all oil presses in Miletus, and hired them out dear at harvest time: he bought call options. In 1900 <b>Louis Bachelier</b> derived option prices from random motion in his dissertation. <b>Fischer Black</b>, <b>Myron Scholes</b> and <b>Robert Merton</b> published their formula in 1973, and in 1978 <b>William Margrabe</b> showed the general case: the right to exchange one asset for another. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>We do not have to know where the price is heading. If the derivative can be put together from the asset and a loan, <b>its price is the cost of putting it together</b>. That is why the riskless rate stands in these formulas, not the expected return, even though nobody believes that the share really grows at the riskless rate.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The asset can be bought and sold short freely.</b> True for shares, hardly for oil or wheat.</p>
<p><b>2. Rates are known and the same for borrowing and lending.</b> The real borrower pays more, so there is a band, not a single price.</p>
<p><b>3. The counterparty performs.</b> With forwards this is a matter of trust, with futures of margin.</p>
<p><b>4. Volatility is constant.</b> The Black-Scholes model assumes it; the market does not.</p>
</div>`],
      ['dr-fwd', 'Forwards', 'Forward contracts', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Financial asset</span>$$F(T) = S\,e^{(r - d)T}$$</div><div class="fcard"><span class="flabel">Commodity</span>$$\small F(T) \le S\,e^{(r + c - y)T}$$</div><div class="fcard"><span class="flabel">Bill, delivered at t, due at T</span>$$F_{t,T} = \frac{B(T)}{B(t)}$$</div></div>
<viz fwd>
<p><b>Forward price and expected price:</b> they would only be equal among risk-neutral people. If the asset has a positive risk premium, the forward price is below the expected spot price: the long side earns this difference for bearing risk.</p>
<h3>On interest rates</h3>
<viz fra>
<p>The no-arbitrage rate of the agreement is the implied forward rate of the previous chapter. A <b>swap</b> is a string of such forward contracts at regular dates, therefore it can be priced as a portfolio of forwards.</p>
<h3>On commodities</h3>
<viz comm>
<h3>Value along the way</h3>
<viz val>
<p>At the start the contract is worth zero; later its value is the present value of the difference between the new and the old forward price. In general, for a commodity: $P_t e^{(c - y)(T - t)} - F_0 e^{-r(T - t)}$.</p>`],
      ['dr-fut', 'Futures', 'Futures: what does the exchange add?', T`
<deal clearing>
<table class="t"><tr><th></th><th>Forward</th><th>Futures</th></tr>
<tr><td>Terms</td><td>negotiated</td><td>standardised</td></tr>
<tr><td>Market</td><td>over the counter</td><td>exchange</td></tr>
<tr><td>Counterparty</td><td>the other party</td><td>clearing house</td></tr>
<tr><td>Settlement</td><td>at the end</td><td>daily</td></tr>
<tr><td>Closing</td><td>only with the same party</td><td>with an opposite trade</td></tr></table>
<viz mtm>
<p><b>Crisis at maturity:</b> if losses accumulate for years without payment, it may turn out only at the last moment that the other party cannot pay. Daily settlement is the cure: there is never more than one day’s debt.</p>
<p><b>Effect of time on risk:</b> futures bring gains and losses earlier, so the same price move has a larger present value than with a forward. <b>Effect on price:</b> if the asset and interest rates move together, the long side reinvests gains at high rates, and finances losses at low ones, so the futures price is somewhat <i>higher</i> than the forward; with negative correlation lower, with zero the same.</p>
<h3>Rolling</h3>
<p>Whoever wants permanent exposure must from time to time close the near contract and open a more distant one. The timing of the roll is a decision, therefore two investors in “oil” may have quite different returns: see <a href="#/caia1ra/commodities">Commodity Forward Pricing and Indexes</a>.</p>`],
      ['dr-opt', 'Options', 'Option strategies', T`
<viz strat>
<table class="t"><tr><th>Name</th><th>What characterises it?</th></tr>
<tr><td>Vertical spread</td><td>same expiry, different strike price</td></tr>
<tr><td>Horizontal (calendar) spread</td><td>same strike price, different expiry</td></tr>
<tr><td>Diagonal spread</td><td>both differ</td></tr>
<tr><td>Ratio spread</td><td>different quantities, for example buying two, selling one</td></tr>
<tr><td>Combination</td><td>contains both a call and a put</td></tr></table>
<h3>Put-call parity</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">The basic relation</span>$$\text{call} + \text{bond} - \text{put} = \text{asset}$$</div><div class="fcard"><span class="flabel">With symbols</span>$$c + Ke^{-rT} - p = S$$</div></div>
<p>Two consequences worth remembering: a covered call = a riskless bond minus a put; a protective put = a riskless bond plus a call. So whoever regularly writes covered calls is in fact selling insurance. Details: <a href="#/cfa1der/parity">Option Replication Using Put–Call Parity</a>.</p>`],
      ['dr-price', 'Pricing', 'Pricing options and their sensitivities', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Exchange option</span>$$\small S\,N(d_1) - K\,N(d_2)$$</div><div class="fcard"><span class="flabel">Volatility of the pair</span>$$\small v^2 = \sigma_S^2 + \sigma_K^2 - 2\rho\sigma_S\sigma_K$$</div></div>
<viz exch>
<table class="t"><tr><th>Special case</th><th>Received</th><th>Given</th></tr>
<tr><td>Black-Scholes call</td><td>share: $S$</td><td>bond: $Ke^{-rT}$</td></tr>
<tr><td>Black-Scholes put</td><td>bond: $Ke^{-rT}$</td><td>share: $S$</td></tr>
<tr><td>Black (on forward price)</td><td>$Fe^{-rT}$</td><td>$Ke^{-rT}$</td></tr>
<tr><td>Currency option</td><td>foreign bond: $S^* e^{-r^* T}$</td><td>domestic bond: $S e^{-rT}$</td></tr></table>
<h3>Greeks</h3>
<table class="t"><tr><th>Name</th><th>Sensitivity to</th><th>Long call</th><th>Long put</th></tr>
<tr><td>Delta</td><td>price of the asset</td><td>0 to 1</td><td>−1 to 0</td></tr>
<tr><td>Gamma</td><td>how delta itself changes</td><td>+</td><td>+</td></tr>
<tr><td>Vega</td><td>volatility</td><td>+</td><td>+</td></tr>
<tr><td>Theta</td><td>passing of time</td><td>−</td><td>usually −</td></tr>
<tr><td>Rho</td><td>interest rate</td><td>+</td><td>−</td></tr>
<tr><td>Lambda (omega)</td><td>percentage to percentage</td><td>above 1</td><td>negative</td></tr></table>
<viz greek>
<p>Greeks of a portfolio are the sums of those of its parts. This is why option funds manage limits on delta, gamma and vega, not on individual positions.</p>`],
      ['dr-prac', 'In practice', 'How is it done in practice? Protecting a private stake', T`
<ol class="steps">
<li><b>Situation</b><span class="who">private equity fund</span><p>After the listing of a portfolio company the fund holds 2 million shares at 40. It may sell only in nine months.</p></li>
<li><b>Danger</b><p>A fall of 30% would cost 24 million.</p></li>
<li><b>Forward sale?</b><p>40 · exp((4% − 1%) · 0.75) = 40.91. Full protection, but no share in a rise.</p></li>
<li><b>Bought put</b><p>At 36 it costs 2.16 a share: 4.3 million in cash.</p></li>
<li><b>Collar</b><span class="who">bank</span><p>Put at 36, sold call at 47.6: the two prices are equal, no cost.</p></li>
<li><b>Result</b><p>Value between 72 and 95 million.</p></li>
<li><b>Contract</b><span class="who">lawyer</span><p>Does the lock-up allow hedging? Is it a sale for tax purposes?</p></li>
<li><b>Collateral</b><p>The shares themselves are pledged, so a rise does not cause a cash call.</p></li>
</ol>`],
    ],
    deals: {
      clearing: { w: 740, h: 230, aria: 'Clearing house', nodes: { L: { x: 100, y: 110, label: 'Long side', sub: 'buyer', kind: 'me', w: 120 }, H: { x: 370, y: 110, label: 'Clearing house', sub: 'party to both', kind: 'bank', w: 150 }, S: { x: 640, y: 110, label: 'Short side', sub: 'seller', kind: 'mkt', w: 120 } }, edges: [{ from: 'L', to: 'H', label: 'margin', lane: 1, color: 'c4' }, { from: 'H', to: 'L', label: 'daily gain', lane: 1, color: 'c3' }, { from: 'S', to: 'H', label: 'daily loss', lane: 1, color: 'c2' }, { from: 'H', to: 'S', label: 'daily gain', lane: 1, color: 'c3' }], caption: 'If one party does not pay, only its position is closed; the other does not even notice.' },
    },
    viz: { fwd: vizFwd, fra: vizFra, comm: vizComm, val: vizVal, mtm: vizMtm, strat: vizStrat, exch: vizExch, greek: vizGreek },
    qa: [
      ['Why does the forward price of a share contain the riskless rate and not the expected return?', 'Because it is fixed by arbitrage: buying the share on credit and selling it forward is riskless, so it may cost only the riskless rate, less dividends. The expected return is already in the spot price. As a result, for an asset with a positive risk premium the forward price is lower than the expected spot price, and this is the reward of the long side.', ['cost of carry', 'riskless strategy', 'premium goes to the long side']],
      ['How do storage cost and convenience yield shape the forward curve of a commodity, and why is the formula only an upper limit?', 'Storage raises, convenience yield lowers the forward price. With scarce stocks the latter is high, and the curve falls. An excessive forward price can be exploited by buying and storing. A too low one could be exploited only by short selling the commodity, which mostly cannot be borrowed, so there is no lower limit.', ['storage up, convenience down', 'scarcity: falling curve', 'no short selling']],
      ['Compare counterparty risk in forwards and futures.', 'A forward is settled at the end, so gains accumulate as a claim on the other party, up to a crisis at maturity. With futures the clearing house stands between them, initial and maintenance margin are required, and gains are settled daily. The price of this safety: liquidity risk, since losses must be paid at once.', ['accumulating claim', 'clearing house, margin', 'liquidity risk']],
      ['What is the difference between a spread and a combination among option strategies? Give an example of each.', 'A spread contains only calls or only puts, bought and sold, with different strike price or expiry: for example a bull spread. A combination contains both: a straddle (same strike price), a strangle (different ones), a risk reversal (bought call, sold put). Spreads limit both gain and loss; a bought straddle profits from large moves.', ['only one type', 'both types', 'bull spread, straddle']],
      ['In what sense is every European option an exchange option?', 'The owner may exchange one asset for another. With a call one gives a riskless bond of value K and receives the share; with a put the reverse; with a currency option one bond for another. Value depends on the volatility of the relative value, so on both volatilities and the correlation. For a bond maturing at expiry this simplifies to the volatility of the share.', ['two assets', 'relative volatility', 'call, put, currency']],
    ],
    probs: [
      ['Forward on an index', 'Index 3,200, dividend yield 1.5%, riskless rate 4.5%, delivery in 8 months (continuous). Forward price? What would you do if the market quoted 3,240?', [
        ['Forward price', T`$$3200\cdot e^{(0.045 - 0.015)\cdot 8/12} = 3200\cdot e^{0.02} = 3264.6$$`],
        ['Market', T`$$3240 \lt 3264.6$$`],
        ['Strategy', 'Too cheap: buy forward, sell the shares of the index short, invest the proceeds. Profit at delivery 24.6 per index unit, before costs.']]],
      ['Forward on a bill', 'A 3-month riskless bill costs 99.00, a 9-month one 96.80 (face value 100). Forward price of a 6-month bill deliverable in 3 months?', [
        ['Two routes to month 9', T`$$\frac{100}{96.80} = \frac{100}{99.00}\cdot\frac{100}{F}$$`],
        ['Forward price', T`$$F = \frac{96.80}{99.00}\cdot 100 = 97.78$$`],
        ['Check', T`$$0.9900\cdot 97.78 = 96.80$$`]]],
      ['Margin call', 'Short position of 8 contracts of 5,000 units at a price of 12.00. Initial margin 6,000, maintenance margin 4,500 a contract. The price rises to 12.35. Balance? Is there a call, and how much?', [
        ['Loss', T`$$8\cdot 5000\cdot 0.35 = 14\,000$$`],
        ['Balance', T`$$48\,000 - 14\,000 = 34\,000 \lt 36\,000$$`],
        ['Call', T`$$48\,000 - 34\,000 = 14\,000\ \text{(up to the initial margin)}$$`]]],
      ['Bull spread', 'Bought call at 50 for 4.20, sold call at 60 for 1.10. Largest gain, largest loss, break-even?', [
        ['Cost', T`$$4.20 - 1.10 = 3.10$$`],
        ['Extremes', T`$$\text{loss } 3.10,\quad \text{gain } 10 - 3.10 = 6.90$$`],
        ['Break-even', T`$$50 + 3.10 = 53.10$$`]]],
      ['Elasticity', 'A call costs 5, the share 80, delta is 0.55. By what percentage does the option change if the share rises by 2%? Compare with the exact movement.', [
        ['Elasticity', T`$$0.55\cdot\frac{80}{5} = 8.8$$`],
        ['Reaction', T`$$8.8\cdot 2\% = 17.6\%$$`],
        ['Remark', 'In reality somewhat more: because of positive gamma, delta itself increases as the share rises.']]],
    ],
    mcq: [
      ['Share at 50, no dividend, riskless rate 6% (continuous). Half-year forward price:', ['51.52', '53.09', '50.00', '48.52'], 0, '50 · e^0.03.'],
      ['If the asset’s expected return rises while its spot price is unchanged, the forward price:', ['does not change', 'rises', 'falls', 'becomes negative'], 0, 'The forward price follows from spot price, interest and income by arbitrage. Expectations are already contained in the spot price.'],
      ['Interest 5%, storage cost 3%, convenience yield 12%. The curve is:', ['falling', 'rising', 'flat', 'impossible'], 0, 'Net −4%.'],
      ['The buyer of a forward rate agreement profits if:', ['interest rates rise', 'interest rates fall', 'nothing changes', 'the counterparty fails'], 0, 'The buyer has fixed the borrowing rate. The higher the market rate later, the greater the compensation.'],
      ['A forward to buy at 100 has one year left; the asset (no income) is at 100, the rate is 5%. Value for the long side:', ['about +4.9', '0', 'about −4.9', '+100'], 0, '100 − 100e^−0.05.'],
      ['After a margin call the account must be filled up to:', ['the initial margin', 'the maintenance margin', 'zero', 'the value of the contract'], 0, 'The maintenance margin is the threshold that triggers the call. Once triggered, the initial margin has to be restored.'],
      ['The purpose of marking to market is mainly:', ['to prevent accumulation of losses unpaid', 'to raise expected return', 'to abolish volatility', 'to avoid tax'], 0, 'Daily payment keeps the debt small, so a default can at most cost about one day’s movement.'],
      ['If the asset price and interest rates are positively correlated, compared with the forward price the futures price is:', ['higher', 'lower', 'the same', 'zero'], 0, 'Gains then arrive when they can be invested at high rates, and losses when borrowing is cheap. For this advantage one pays a little more.'],
      ['Bought call and bought put with the same strike price and expiry:', ['straddle', 'strangle', 'bull spread', 'collar'], 0, 'One gains from a large movement in either direction. In a strangle the strike prices would differ.'],
      ['Asset + bought put at 90 − sold call at 115 is a:', ['collar', 'straddle', 'covered call only', 'calendar spread'], 0, 'The put limits the loss, the sold call pays for it and caps the gain. This encloses the value between 90 and 115.'],
      ['Asset + bought put − sold call with the same strike price equals:', ['a riskless bond', 'a call', 'a short position', 'a straddle'], 0, 'Put-call parity.'],
      ['If the correlation between the two assets of an exchange option falls, its value:', ['rises', 'falls', 'does not change', 'becomes zero'], 0, 'Relative volatility increases.'],
    ],
    sum: {
      formulas: [['forward, financial', T`$S e^{(r - d)T}$`, 'd: dividend yield'], ['forward, commodity', T`$S e^{(r + c - y)T}$`, 'upper limit'], ['put-call parity', T`$c + Ke^{-rT} - p = S$`, ''], ['exchange option', T`$S N(d_1) - K N(d_2)$`, ''], ['its volatility', T`$\sqrt{\sigma_S^2 + \sigma_K^2 - 2\rho\sigma_S\sigma_K}$`, ''], ['elasticity', T`$\Delta\cdot S/c$`, '']],
      mistakes: [['Forward price = forecast.', 'It is spot price + cost of carry.'], ['A margin call is up to the maintenance margin.', 'It is up to the initial margin.'], ['A covered call is protection.', 'It gives only a premium; the fall is ours.'], ['Commodity curves always follow the formula.', 'Below it there is no arbitrage.']],
      terms: [['front month', 'nearest contract'], ['deferred contract', 'any later one'], ['moneyness', 'relation of price to strike price'], ['intrinsic value', 'value of immediate exercise'], ['synthetic position', 'replicated from other instruments'], ['counterparty', 'the other party to the contract']],
      goals: [['Forward pricing', '<a href="#dr-fwd">Part 1</a>, T1–T2, P1–P2'], ['Futures', '<a href="#dr-fut">Part 2</a>, T3, P3'], ['Option strategies, parity', '<a href="#dr-opt">Part 3</a>, T4, P4'], ['Option models, Greeks', '<a href="#dr-price">Part 4</a>, T5, P5']],
      note: 'Belongs to the introductory topic of CAIA Level I. According to the announced changes risk-neutral valuation gets a larger role from 2027. Previous: <a href="#/caia1in/econ">Foundations of Financial Economics</a>. Next: <a href="#/caia1in/measures">Measures of Risk and Performance</a>.',
    },
    defs: { S: ['Price of the asset today', ''], F: ['Forward price', ''], r: ['Riskless rate', 'Continuous.'], d: ['Dividend yield', ''], c: ['Storage cost, or price of the call', 'Depending on context.'], y: ['Convenience yield', ''], K: ['Strike price, or the asset given in exchange', ''], p: ['Price of the put', ''], B: ['Discount factor', ''], s: ['Volatility', ''], v: ['Volatility of the relative value', ''], rho: ['Correlation', ''], D: ['Delta', ''], G: ['Gamma', ''], O: ['Elasticity (omega, lambda)', ''], d1: ['First argument of the formula', ''], d2: ['Second argument of the formula', ''], T: ['Time to delivery or expiry', 'In years.'], Pt: ['Spot price at time t', ''], F0: ['Forward price fixed at the start', ''] },
    symbols: [['S', 'S'], ['F(T)', 'F'], ['F', 'F'], ['r', 'r'], ['d', 'd'], ['c', 'c'], ['y', 'y'], ['K', 'K'], ['p', 'p'], ['B(T)', 'B'], ['B(t)', 'B'], ['\\sigma_S', 's'], ['\\sigma_K', 's'], ['\\sigma_S^2', 's'], ['\\sigma_K^2', 's'], ['v', 'v'], ['v^2', 'v'], ['\\rho', 'rho'], ['\\Delta', 'D'], ['\\Gamma', 'G'], ['\\Omega', 'O'], ['d_1', 'd1'], ['d_2', 'd2'], ['T', 'T'], ['P_t', 'Pt'], ['F_0', 'F0'], ['F_{t,T}', 'F']],
    terms: [['contango', 'Forward prices rise with time to delivery.'], ['backwardation', 'Forward prices fall with time to delivery.'], ['initial margin', 'Deposit required when opening a position.'], ['maintenance margin', 'Below this balance there is a margin call.'], ['lock-up', 'Period in which shares may not be sold.'], ['European option', 'May be exercised only at expiry.'], ['over the counter', 'Outside an exchange, directly between two parties.']],
  });
})();
