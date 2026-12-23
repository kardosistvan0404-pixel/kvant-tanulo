/* CAIA Level I · Hedge Funds · Macro and Managed Futures Funds
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, normCdf, mean, sdev, F, P, FP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  /* price path with changing regimes */
  function path(seed, n, trend, vol, len) {
    const R = rng(seed); let p = 100, d = 1; const A = [100];
    for (let t = 1; t <= n; t++) { if (t % len === 1) d = R() < 0.5 ? -1 : 1; p *= Math.exp(d * trend + vol * normal(R)); A.push(p); }
    return A;
  }
  const sma = (A, t, n) => mean(A.slice(t - n, t));

  function vizPeg(root) {
    const f = frame(root, 'A bet against a fixed exchange rate', 'We borrow the weak currency and put it into the strong one: if the peg breaks we win a lot, if not, we lose the interest differential.');
    const p = slider(f.ctr, { label: 'Probability of devaluation within a year', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Size of devaluation', min: 0.02, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Interest differential paid', min: 0, max: 0.12, step: 0.005, value: 0.03, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Position / capital', min: 0.5, max: 5, step: 0.5, value: 2, format: v => n1(v) + '×' }, upd);
    function upd() {
      const w = l.value * (d.value - c.value), x = -l.value * c.value, e = p.value * w + (1 - p.value) * x, be = c.value / d.value;
      f.plot.innerHTML = bars([['Peg breaks', w, C3], ['Peg holds', x, C2], ['Expected', e, C1]].map(([t, v, q]) => ({ label: t, ...mid(v, 25), color: q, text: h1(v) })));
      f.out.innerHTML = `<span>Expected return on capital: <b>${h1(e)}</b></span><span>Break-even probability: <b>${p0(be)}</b></span>`;
      explain(f.calc, [
        ['If the peg breaks:', T`${F(l.value, 1)}\cdot(${P(d.value, 0)} - ${P(c.value, 1)}) = ${P(w, 1)}`],
        ['If it holds:', T`-${F(l.value, 1)}\cdot ${P(c.value, 1)} = ${P(x, 1)}`],
        ['Break-even probability:', T`\frac{${P(c.value, 1)}}{${P(d.value, 0)}} = ${P(be, 0)}`],
        ['The central bank keeps the price away from its equilibrium with its reserves: a rare situation in which the loss is limited and the gain is large. The defence, however, may hold for longer than the speculator’s capital.', null],
      ]);
    }
    upd();
  }

  function vizMA(root) {
    const f = frame(root, 'Trend following with two moving averages', 'Long when the short average is above the long one, short when below. Cost is deducted at each reversal.');
    const a = slider(f.ctr, { label: 'Short window (days)', min: 3, max: 30, step: 1, value: 10, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Long window (days)', min: 35, max: 100, step: 5, value: 45, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Daily drift in a trend', min: 0, max: 0.006, step: 0.0005, value: 0.003, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Daily noise', min: 0.002, max: 0.02, step: 0.001, value: 0.008, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Cost of a reversal', min: 0, max: 0.01, step: 0.0005, value: 0.001, format: p2 }, upd);
    let seed = 5; button(f, 'Another market', () => { seed++; upd(); });
    function upd() {
      const A = path(seed, 400, m.value, v.value, 90), S = [], L = []; let pos = 0, W = 1, n = 0; const E = [];
      for (let t = 100; t < 400; t++) { const s = sma(A, t, a.value), l = sma(A, t, b.value), q = s > l ? 1 : -1; if (pos && q !== pos) { n++; W *= 1 - c.value; } pos = q; S.push([t - 100, s]); L.push([t - 100, l]); W *= 1 + pos * (A[t + 1] / A[t] - 1); E.push(W); }
      const pr = A.slice(100, 401).map((x, i) => [i, x]), ys = pr.map(q => q[1]);
      draw(f.plot, { height: 240, x: { domain: [0, 300], label: 'Day', format: n0 }, y: { domain: [Math.min(...ys) * 0.97, Math.max(...ys) * 1.03], label: 'Price', format: n0 }, legend: [{ label: 'price', color: MUTED }, { label: 'short average', color: C1 }, { label: 'long average', color: C2 }], series: [{ type: 'line', data: pr, color: MUTED, width: 1.5 }, { type: 'line', data: S, color: C1, width: 2.5 }, { type: 'line', data: L, color: C2, width: 2.5 }] });
      f.out.innerHTML = `<span>Result of the rule: <b>${h1(W - 1)}</b></span><span>Buy and hold: ${h1(A[400] / A[100] - 1)}</span><span>Reversals: <b>${n}</b></span>`;
      explain(f.calc, [
        ['Signal on the last day:', T`${F(S[299][1], 1)} ${S[299][1] > L[299][1] ? '>' : T`\leq`} ${F(L[299][1], 1)}\ \Rightarrow\ \text{${S[299][1] > L[299][1] ? 'long' : 'short'}}`],
        ['Cost of all reversals, approximately:', T`${n}\cdot ${P(c.value, 2)} = ${P(n * c.value, 1)}`],
        ['Set the drift to zero: averages cross again and again in the noise, and the rule sells low and buys high. This is <b>whipsaw</b>. With a strong trend and little noise it earns nicely, but it always enters and leaves late.', null],
      ]);
    }
    upd();
  }

  const D10 = [52, 54, 53, 51, 50, 53, 57, 56, 58, 60];
  function vizAvg(root) {
    const f = frame(root, 'Three kinds of averages', 'Last ten daily prices: 52, 54, 53, 51, 50, 53, 57, 56, 58, 60. What weight does each day get?');
    const n = slider(f.ctr, { label: 'Window n', min: 2, max: 10, step: 1, value: 5, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'λ (exponential)', min: 0.05, max: 0.9, step: 0.05, value: 0.3, format: n2 }, upd);
    function upd() {
      const N = n.value, last = D10.slice(-N).reverse(), tot = N * (N + 1) / 2, S = mean(last), W = last.reduce((s, x, i) => s + x * (N - i), 0) / tot; let e = D10[0]; for (let i = 1; i < 10; i++) e = l.value * D10[i] + (1 - l.value) * e; let ep = D10[0]; for (let i = 1; i < 9; i++) ep = l.value * D10[i] + (1 - l.value) * ep;
      const X = [...Array(10).keys()];
      draw(f.plot, { height: 200, x: { domain: [0.5, 10.5], label: 'Days back', format: n0 }, y: { domain: [0, Math.max(1 / N, 2 / (N + 1), l.value) * 1.15], label: 'Weight', format: p0 }, legend: [{ label: 'simple', color: C1 }, { label: 'weighted', color: C4 }, { label: 'exponential', color: C3 }], series: [{ type: 'line', data: X.map(i => [i + 1, i < N ? 1 / N : 0]), color: C1, width: 2.5 }, { type: 'line', data: X.map(i => [i + 1, i < N ? (N - i) / tot : 0]), color: C4, width: 2.5 }, { type: 'line', data: X.map(i => [i + 1, l.value * (1 - l.value) ** i]), color: C3, width: 2.5 }] });
      f.out.innerHTML = `<span>Simple: <b>${n2(S)}</b></span><span>Weighted: <b>${n2(W)}</b></span><span>Exponential: <b>${n2(e)}</b></span><span>Last price: 60</span>`;
      explain(f.calc, [
        ['Simple:', T`\frac{${last.join('+')}}{${N}} = ${F(S, 2)}`],
        [`Weighted: the sum of the digits 1 to ${N} is ${tot}, the latest price gets ${N}/${tot}:`, T`${N <= 5 ? T`\frac{${last.map((x, i) => (N - i) + T`\cdot ` + x).join('+')}}{${tot}} = ` : T`\text{WMA} = `}${F(W, 2)}`],
        ['Exponential, from the previous value (start: 52):', T`${F(l.value, 2)}\cdot 60 + ${F(1 - l.value, 2)}\cdot ${F(ep, 2)} = ${F(e, 2)}`],
        ['The more weight recent prices have, the faster the average reacts, and the more often it gives false signals.', null],
      ]);
    }
    upd();
  }

  function vizRSI(root) {
    const f = frame(root, 'Countertrend: relative strength index', 'RSI above 70: overbought, short; below 30: oversold, long. Market oscillating around its mean.');
    const n = slider(f.ctr, { label: 'Periods n', min: 5, max: 30, step: 1, value: 14, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Speed of mean reversion', min: 0, max: 0.3, step: 0.02, value: 0.1, format: n2 }, upd);
    const g = slider(f.ctr, { label: 'Daily drift (long trend)', min: -0.5, max: 0.5, step: 0.05, value: 0, format: s1 }, upd);
    let seed = 3; button(f, 'Another path', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), A = [100]; for (let t = 1; t <= 160; t++) { const mu = 100 + g.value * t; A.push(A[t - 1] + g.value + k.value * (mu - A[t - 1]) + 1.5 * normal(R)); }
      const Q = []; let U, D, pos = 0, G = 0, tr = 0;
      for (let t = 30; t <= 160; t++) { const c = []; for (let i = t - n.value + 1; i <= t; i++) c.push(A[i] - A[i - 1]); U = c.filter(x => x > 0).reduce((a, b) => a + b, 0) / n.value; D = -c.filter(x => x < 0).reduce((a, b) => a + b, 0) / n.value; const r = U + D ? 100 * U / (U + D) : 50; Q.push([t - 30, r]); if (t < 160) { const q = r > 70 ? -1 : r < 30 ? 1 : (pos > 0 && r > 50) || (pos < 0 && r < 50) ? 0 : pos; if (q !== pos) tr++; pos = q; G += pos * (A[t + 1] - A[t]); } }
      const r = Q[130][1], pr = A.slice(30).map((x, i) => [i, x]), ys = pr.map(q => q[1]);
      draw(f.plot, { height: 170, x: { domain: [0, 130], label: 'Day', format: n0 }, y: { domain: [Math.min(...ys) - 2, Math.max(...ys) + 2], label: 'Price', format: n0 }, series: [{ type: 'line', data: pr, color: C1, width: 2.5 }] });
      const h = document.createElement('div'); f.plot.appendChild(h);
      draw(h, { height: 170, x: { domain: [0, 130], label: 'Day', format: n0 }, y: { domain: [0, 100], label: 'RSI', format: n0 }, series: [{ type: 'hline', value: 70, color: C2, dash: true }, { type: 'hline', value: 30, color: C3, dash: true }, { type: 'line', data: Q, color: C4, width: 2.5 }] });
      f.out.innerHTML = `<span>Last RSI: <b>${n0(r)}</b></span><span>Result of the rule: <b>${s1(G)} points</b></span><span>Trades: ${tr}</span>`;
      explain(f.calc, [
        ['Average rise and average fall over the last n days:', T`U = ${F(U, 3)},\qquad D = ${F(D, 3)}`],
        ['The index:', D > 0 ? T`100 - \frac{100}{1 + ${F(U, 3)}/${F(D, 3)}} = ${F(r, 1)}` : T`D = 0\ \Rightarrow\ 100`],
        ['The rule leaves the position when RSI returns to 50. Under a lasting trend it repeatedly bets against it: the RSI can remain above 70 for weeks.', null],
      ]);
    }
    upd();
  }

  function vizBreak(root) {
    const f = frame(root, 'Channel breakout', 'Highs of the last ten days: 71, 73, 70, 72, 75, 74, 73, 76, 74, 75; lows: 68, 70, 67, 69, 72, 71, 70, 73, 71, 72.');
    const H = [71, 73, 70, 72, 75, 74, 73, 76, 74, 75], L = [68, 70, 67, 69, 72, 71, 70, 73, 71, 72];
    const n = slider(f.ctr, { label: 'Look-back (days)', min: 2, max: 10, step: 1, value: 10, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Price today', min: 62, max: 82, step: 0.5, value: 77, format: n1 }, upd);
    function upd() {
      const hi = Math.max(...H.slice(-n.value)), lo = Math.min(...L.slice(-n.value)), s = x.value > hi ? 'long' : x.value < lo ? 'short' : 'no new signal';
      draw(f.plot, { height: 210, x: { domain: [-10.5, 0.5], label: 'Day (0 = today)', format: n0 }, y: { domain: [60, 84], label: 'Price', format: n0 }, legend: [{ label: 'daily high', color: C1 }, { label: 'daily low', color: C4 }, { label: 'price today', color: C3 }], series: [{ type: 'line', data: H.map((v, i) => [i - 10, v]), color: C1, width: 2.5 }, { type: 'line', data: L.map((v, i) => [i - 10, v]), color: C4, width: 2.5 }, { type: 'line', data: [[-n.value, hi], [0, hi]], color: C2, dash: true, width: 2 }, { type: 'line', data: [[-n.value, lo], [0, lo]], color: C2, dash: true, width: 2 }, { type: 'points', data: [[0, x.value]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Channel: <b>${lo} to ${hi}</b></span><span>Signal: <b>${s}</b></span>`;
      explain(f.calc, [
        ['Top of the channel:', T`\max(${H.slice(-n.value).join(',\\ ')}) = ${hi}`],
        ['Bottom of the channel:', T`\min(${L.slice(-n.value).join(',\\ ')}) = ${lo}`],
        ['Today’s price:', T`${F(x.value, 1)} ${x.value > hi ? '> ' + hi : x.value < lo ? T`\lt ` + lo : T`\in [${lo},\ ${hi}]`}`],
        ['A shorter look-back gives a narrower channel, earlier signals and more false alarms.', null],
      ]);
    }
    upd();
  }

  function vizSize(root) {
    const f = frame(root, 'How many contracts?', 'Fund of 80 million. Copper futures: 25 tonnes, price 9,000 per tonne. Volatility targeting.');
    const s = slider(f.ctr, { label: 'Signal (−1 … +1)', min: -1, max: 1, step: 0.1, value: 0.6, format: s1 }, upd);
    const a = slider(f.ctr, { label: 'Capital allocated to the market', min: 0.01, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Target volatility', min: 0.05, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Estimated volatility of copper', min: 0.08, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const nn = v => s.value * a.value * 80e6 / 225000 * t.value / v, N = nn(r.value), X = linspace(0.08, 0.6, 60), ys = X.map(nn);
      draw(f.plot, { height: 200, x: { domain: [0.08, 0.6], label: 'Estimated volatility', format: p0 }, y: { domain: [Math.min(0, ...ys) * 1.1, Math.max(1, ...ys) * 1.1], label: 'Contracts', format: n0 }, series: [{ type: 'line', data: X.map((x, i) => [x, ys[i]]), color: C1, width: 3 }, { type: 'points', data: [[r.value, N]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Contracts: <b>${sp(n1)(N)}</b> ≈ ${n0(Math.round(N))}</span><span>Notional: <b>${n2(Math.abs(N) * 0.225)} million</b></span>`;
      explain(f.calc, [
        ['Notional of one contract:', T`25\cdot 9{,}000 = 225{,}000`],
        ['Allocated capital:', T`${P(a.value, 0)}\cdot 80\text{ million} = ${F(a.value * 80, 1)}\text{ million}`],
        ['Number of contracts:', T`${FP(s.value, 1).replace('%', '')}\cdot\frac{${F(a.value * 80, 1)}\text{m}}{0.225\text{m}}\cdot\frac{${P(t.value, 0)}}{${P(r.value, 0)}} = ${F(N, 1)}`],
        ['If the market becomes more turbulent, the system automatically reduces the position, without any opinion on direction.', null],
      ]);
    }
    upd();
  }

  function vizCrisis(root) {
    const f = frame(root, 'Crisis alpha: long gamma', 'Stylised yearly return of trend following as a function of the market’s move: it earns on large moves in either direction, and pays for it in calm.');
    const g = slider(f.ctr, { label: 'Convexity', min: 0, max: 3, step: 0.1, value: 1.2, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Cost in trendless years', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const x = slider(f.ctr, { label: 'Market move', min: -0.45, max: 0.45, step: 0.01, value: -0.3, format: h0 }, upd);
    const w = slider(f.ctr, { label: 'Share of managed futures', min: 0, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const y = m => g.value * m * m - c.value + 0.02, X = linspace(-0.45, 0.45, 60), mix = m => (1 - w.value) * m + w.value * y(m);
      draw(f.plot, { height: 230, x: { domain: [-0.45, 0.45], label: 'Return of shares', format: h0 }, y: { domain: [-0.5, Math.max(0.5, y(0.45) * 1.1)], label: 'Return', format: h0 }, legend: [{ label: 'shares', color: MUTED }, { label: 'managed futures', color: C1 }, { label: 'mix', color: C3 }], series: [{ type: 'line', data: [[-0.45, -0.45], [0.45, 0.45]], color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(m => [m, y(m)]), color: C1, width: 3 }, { type: 'line', data: X.map(m => [m, mix(m)]), color: C3, width: 3 }, { type: 'points', data: [[x.value, mix(x.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Managed futures: <b>${h1(y(x.value))}</b></span><span>Mix: <b>${h1(mix(x.value))}</b> instead of ${h1(x.value)}</span>`;
      explain(f.calc, [
        ['Convex part, cost, and interest on the collateral (2%):', T`${F(g.value, 1)}\cdot(${P(x.value, 0)})^2 - ${P(c.value, 1)} + 2\% = ${P(y(x.value), 1)}`],
        ['Mix:', T`${P(1 - w.value, 0)}\cdot(${P(x.value, 0)}) + ${P(w.value, 0)}\cdot(${P(y(x.value), 1)}) = ${P(mix(x.value), 1)}`],
        ['The trend follower increases its long position in a rising market and its short one in a falling market: this is <b>long gamma</b>, similar to a straddle. It helps in slow, long declines (2008), but not in a sudden one-day crash or in a V-shaped return.', null],
      ]);
    }
    upd();
  }

  function vizTest(root) {
    const f = frame(root, 'How many rules did you try?', 'Useless rules: the true Sharpe ratio of each is zero. We keep the best one of the backtest.');
    const k = slider(f.ctr, { label: 'Number of rules tried', min: 1, max: 200, step: 1, value: 20, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Years of data', min: 2, max: 30, step: 1, value: 10, format: n0 }, upd);
    let seed = 11; button(f, 'New experiment', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), se = 1 / Math.sqrt(y.value), S = Array.from({ length: k.value }, () => se * normal(R)), O = S.map(() => se * normal(R)); let b = 0; S.forEach((s, i) => { if (s > S[b]) b = i; });
      const q = 1 - 0.95 ** k.value, ys = [...S, ...O];
      draw(f.plot, { height: 210, x: { domain: [0, k.value + 1], label: 'Rule', format: n0 }, y: { domain: [Math.min(...ys, -0.3) * 1.15, Math.max(...ys, 0.3) * 1.15], label: 'Sharpe ratio', format: n1 }, legend: [{ label: 'backtest', color: C1 }, { label: 'the best one in the backtest', color: C3 }, { label: 'the same rule on new data', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'points', data: S.map((s, i) => [i + 1, s]), color: C1, r: 3 }, { type: 'points', data: [[b + 1, S[b]]], color: C3, r: 7 }, { type: 'points', data: [[b + 1, O[b]]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>The best in the backtest: <b>${n2(S[b])}</b></span><span>On new data: <b>${n2(O[b])}</b></span><span>Chance of at least one “significant” one: <b>${p0(q)}</b></span>`;
      explain(f.calc, [
        ['Uncertainty of a Sharpe ratio from this much data:', T`\frac{1}{\sqrt{${y.value}}} = ${F(se, 2)}`],
        ['At least one false discovery at 5% significance:', T`1 - 0.95^{${k.value}} = ${P(q, 0)}`],
        ['Therefore a rule must be <b>validated</b> on data not used in its selection. Even a good rule wears out later: this is <b>degradation</b>.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which way of trading?', 'Two questions: who decides, and on what basis?', [
    ['The computer goes long in every market where the 20-day average exceeds the 100-day one.', 0, '', 'Rule and price data: systematic, technical.'],
    ['The manager believes that growth is slowing down, and buys government bonds.', 1, '', 'Human judgement of the economy.'],
    ['The model estimates the fair exchange rate from inflation and trade balance, and trades automatically.', 2, '', 'Systematic, but with fundamental data.'],
    ['An experienced trader sees support at 40 on the chart, and buys above it.', 3, '', 'Human judgement on the basis of prices.'],
    ['Automatic short selling when RSI exceeds 70.', 0, '', 'Rule and price data.'],
    ['After reading the central bank’s statement, the committee sells the yen.', 1, '', 'Judgement, macro analysis: typical global macro.'],
  ], ['Systematic, technical', 'Discretionary, fundamental', 'Systematic, fundamental', 'Discretionary, technical']);

  KT.chapter({
    id: 'caia1hf/macro', level: 'C1',
    kicker: 'CAIA Level I · Hedge Funds',
    title: 'Macro and Managed Futures Funds',
    lead: 'These funds do not search for one mispriced share; they bet on the great movements of the world. One of them trusts a person’s view of the economy, the other a program’s view of price charts. We build a trend-following system, and learn why it is liked in bad years.',
    tex: T`\text{contracts} = \htmlClass{c-prem}{s}\cdot\frac{\text{capital}}{\text{notional}}\cdot\htmlClass{c-beta}{\frac{\sigma_{target}}{\sigma_{est}}}`,
    legend: [['c-prem', 'signal: direction and strength'], ['c-beta', 'volatility targeting']],
    story: [
      ['mc-macro', '<circle cx="60" cy="32" r="25" fill="none" stroke="currentColor" stroke-width="4"/><path d="M35 32 H85 M60 7 C44 20 44 44 60 57 M60 7 C76 20 76 44 60 57" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Global macro', 'Currencies, bonds, policy, themes'],
      ['mc-trend', '<path d="M6 54 L26 40 L38 46 L62 24 L74 30 L112 8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M6 60 C40 54 70 40 112 20" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Trading systems', 'Averages, breakouts, RSI'],
      ['mc-build', '<rect x="10" y="38" width="18" height="20" fill="currentColor"/><rect x="38" y="26" width="18" height="32" fill="var(--hero-accent)"/><rect x="66" y="14" width="18" height="44" fill="currentColor"/><rect x="94" y="30" width="18" height="28" fill="var(--hero-accent)"/>', 'Building the portfolio', 'Size, allocation, validation'],
      ['mc-why', '<path d="M8 10 C30 66 90 66 112 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 50 H112" stroke="currentColor" stroke-width="3"/>', 'Why, and how to invest?', 'Crisis alpha, six risks, four vehicles'],
    ],
    secs: [
      ['mc-theory', 'Theory', 'Theory: the big picture', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Global macro</b><p>Bets on economy-wide movements, in any market.</p></div>
<div><b>Managed futures</b><p>Active trading of futures, usually by rules.</p></div>
<div><b>CTA</b><p>Commodity trading adviser: manages the futures account.</p></div>
<div><b>CPO</b><p>Commodity pool operator: collects the money, and hires CTAs.</p></div>
<div><b>Trend (momentum)</b><p>A rise tends to be followed by a rise.</p></div>
<div><b>Mean reversion</b><p>A rise tends to be followed by a fall.</p></div>
<div><b>Whipsaw</b><p>Series of false signals in a trendless market.</p></div>
<div><b>Slippage</b><p>Difference between the assumed and the actual price.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1983 Richard Dennis, a commodity trader, made a bet with his friend William Eckhardt: can trading be taught? He recruited beginners by a newspaper advertisement, taught them a simple breakout system for two weeks, and gave them his money. The “Turtles” earned well over a hundred million dollars in the following years, and many of them founded firms. Dennis won the bet: the rules were enough, if someone had the discipline to keep to them. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The surfer does not predict which wave will be big. They get on every one of them; they fall off most quickly, with a small bruise, and a few carry them to the shore. <b>The trend follower loses often and little, and wins rarely and much. It is the opposite of the strategies that sell insurance; this is why they go well together.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. There are trends.</b> In an efficient market with random prices, the rules earn only costs.</p>
<p><b>2. The past resembles the future.</b> Backtests rest on this; popular rules wear out.</p>
<p><b>3. The market is liquid.</b> Large positions must be reversed fast; this is why futures are used.</p>
<p><b>4. There is somebody to pay.</b> Futures are a zero-sum game: the counterparty must have a reason to lose, for example hedging.</p>
</div>`],
      ['mc-macro', 'Macro', 'Global macro', T`
<viz kind>
<table class="t"><tr><th></th><th>Global macro</th><th>Managed futures</th></tr>
<tr><td>Who decides?</td><td>mostly a person (discretionary)</td><td>mostly a program (systematic, “black box”)</td></tr>
<tr><td>Based on</td><td>fundamental analysis</td><td>technical analysis: prices, volume</td></tr>
<tr><td>Number of positions</td><td>few, concentrated themes</td><td>60 to 150 markets</td></tr>
<tr><td>Common</td><td colspan="2">liquid markets, large capacity, low counterparty risk, long and short, leverage</td></tr></table>
<h3>Four typical trades</h3>
<ul><li><b>Exchange rates:</b> a fixed or managed rate, which the government defends with its reserves. In 1992 the pound left the European exchange rate mechanism this way.</li>
<li><b>Government bonds:</b> convergence trades before joining the euro: yields of weaker countries fell towards the German one.</li>
<li><b>Economic policy:</b> Japan in 2012–2013: monetary easing, weaker yen, rising share prices: long shares, short yen.</li>
<li><b>Themes:</b> slow, long-term changes, such as the urbanisation of China or energy transition.</li></ul>
<viz peg>
<p><b>Three risks</b> are larger than in most strategies: <b>market risk</b> (directional bets), <b>event risk</b>, and <b>leverage</b>.</p>`],
      ['mc-trend', 'Systems', 'Trading systems', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Simple moving average</span>$$SMA_t(n) = \frac{1}{n}\sum_{i=1}^{n}P_{t-i}$$</div><div class="fcard"><span class="flabel">Exponential average</span>$$EMA_t = \lambda P_{t-1} + (1-\lambda)EMA_{t-1}$$</div></div>
<div class="fgrid"><div class="fcard"><span class="flabel">Weighted average</span>$$WMA_t(n) = \frac{\sum_{i=1}^{n}(n+1-i)P_{t-i}}{n(n+1)/2}$$</div><div class="fcard"><span class="flabel">Relative strength index</span>$$RSI = 100 - \frac{100}{1 + U/D}$$</div></div>
<viz avg>
<viz ma>
<viz brk>
<p>Two weaknesses of trend following: it is late at both ends of the trend, and in a competitive market a trend may cease just when it has become visible.</p>
<viz rsi>
<p><b>Relative value</b> systems apply the same rules to the <i>difference</i> or ratio of two prices (crude oil and petrol, two maturities): the outright direction does not matter. <b>Carry</b> strategies buy contracts with positive roll yield, and sell those with negative.</p>
<h3>Four dimensions</h3>
<table class="t"><tr><th>Dimension</th><th>Possibilities</th></tr>
<tr><td>Data</td><td>technical · fundamental</td></tr><tr><td>Implementation</td><td>systematic · discretionary</td></tr><tr><td>Focus</td><td>momentum · mean reversion · relative value · carry · multistrategy · macro</td></tr><tr><td>Horizon</td><td>short (days) · medium (weeks) · long (months)</td></tr></table>`],
      ['mc-build', 'Building', 'Building the portfolio', T`
<deal sys>
<p><b>Four core decisions:</b> when to enter (signal), how large a position, when to exit, and how much risk each market gets. Before them comes data processing: at expiry the prices of old and new contracts must be joined into a <b>continuous series</b>.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Volatility targeting</span>$$N = s\cdot\frac{\theta\cdot C}{V}\cdot\frac{\sigma_{T}}{\sigma_{R}}$$</div><div class="fcard"><span class="flabel">Dollar risk</span>$$N = s\cdot\frac{\theta\cdot C}{\sigma_K(\Delta P)\cdot PV}$$</div></div>
<p>$s$: signal, $\theta$: risk loading (share of capital), $C$: capital, $V$: notional value, $PV$: point value, $\sigma_K(\Delta P)$: volatility of price changes.</p>
<viz size>
<table class="t"><tr><th>Market allocation</th><th>Principle</th></tr>
<tr><td>Equal dollar risk</td><td>the same risk everywhere, without correlations (as 1/N)</td></tr>
<tr><td>Equal risk contribution</td><td>with correlations taken into account (risk parity)</td></tr>
<tr><td>Market capacity weighting</td><td>more to larger, more liquid markets; typical of large funds</td></tr></table>
<h3>Can we believe the backtest?</h3>
<viz test>
<p><b>Three questions for a system:</b> What is it, and how was it developed? When and why does it work, and when not? How is it implemented (data, orders, slippage, <b>alpha decay</b> when execution is delayed)?</p>`],
      ['mc-why', 'Investing', 'Why, and how to invest?', T`
<viz crisis>
<p><b>Why may it earn?</b> (1) Hedgers on one side of the futures market pay a premium to those who take over their risk; hedgers arriving gradually may cause trends. (2) Central banks smooth exchange rates and interest rates for policy reasons, so the adjustment is slow. (3) Investors react late, then join the crowd. Research found real timing ability in currencies, interest rates and commodities, but not in shares; funds of CTAs, however, often consumed the benefit through a second layer of fees.</p>
<p><b>Eight benefits:</b> diversification · performance · access to more than a hundred markets · transparency of prices · liquidity · size · no withholding tax · little exchange rate risk (only the margin and the profit are in foreign currency).</p>
<table class="t"><tr><th>Six risks</th><th>What is it?</th></tr>
<tr><td>Transparency</td><td>the black box does not show what it does</td></tr><tr><td>Model</td><td>the algorithm fails in new conditions</td></tr><tr><td>Capacity</td><td>too much money in a small market</td></tr><tr><td>Liquidity</td><td>everybody leaves by the same door</td></tr><tr><td>Regulatory</td><td>margins, position limits, taxes</td></tr><tr><td>Lack of trends</td><td>long, trendless period</td></tr></table>
<h3>Four vehicles</h3>
<table class="t"><tr><th></th><th>Single fund</th><th>Multi-manager fund</th><th>Managed account</th><th>Platform</th></tr>
<tr><td>Diversification</td><td>little</td><td>ready-made</td><td>own work</td><td>own choice from a list</td></tr>
<tr><td>Layers of fees</td><td>1</td><td>2</td><td>1</td><td>1 + platform fee</td></tr>
<tr><td>Transparency, control</td><td>low</td><td>low</td><td>complete</td><td>high</td></tr>
<tr><td>Own staff needed</td><td>some</td><td>hardly any</td><td>a lot</td><td>moderate</td></tr>
<tr><td>Liability</td><td>amount invested</td><td>amount invested</td><td>may be more, unless through an SPV</td><td>amount invested</td></tr></table>
<p>See also: <a href="#/caia1hf/industry">Structure of the Hedge Fund Industry</a> and <a href="#/caia1ra/commodities">Commodities</a>.</p>`],
      ['mc-prac', 'In practice', 'How is it done in practice? A pension fund adds trend following', T`
<ol class="steps">
<li><b>Why?</b><span class="who">investment committee</span><p>70% of the risk of the portfolio of 2 billion is in shares. Protection is needed for long declines, but options are too expensive.</p></li>
<li><b>Size</b><p>5% = 100 million. With a target volatility of 15% its effect is visible, too.</p></li>
<li><b>Vehicle</b><p>For 100 million, a multi-manager fund would cost an extra 1 million a year; an own analyst and four managers are cheaper.</p></li>
<li><b>Questions to managers</b><span class="who">analyst</span><p>How many rules were tried and discarded? What happened in 2011–2013, in the trendless years? How large can the fund grow?</p></li>
<li><b>Selection</b><p>Two medium-speed trend followers, one fast, one discretionary macro. Average correlation 0.5.</p></li>
<li><b>Contract</b><p>Managed accounts through a special-purpose vehicle: daily positions, liability limited.</p></li>
<li><b>Cash</b><span class="who">treasurer</span><p>Only 15 million is needed for margin; the rest is in treasury bills.</p></li>
<li><b>Expectation in writing</b><p>“Three losing years in succession are possible. We do not sell for that reason.” Without this, committees usually sell just before the crisis.</p></li>
</ol>`],
    ],
    deals: {
      sys: { w: 740, h: 160, aria: 'Steps of a futures trading system', nodes: { D: { x: 80, y: 65, label: 'Data', sub: 'continuous prices', kind: 'mkt', w: 130 }, S: { x: 275, y: 65, label: 'Signal', sub: '−1 … +1', kind: 'me', w: 100 }, P: { x: 465, y: 65, label: 'Position', sub: 'size, allocation', kind: 'me', w: 130 }, E: { x: 660, y: 65, label: 'Execution', sub: 'orders, roll', kind: 'bank', w: 130 } }, edges: [{ from: 'D', to: 'S', label: 'rule', color: 'c1' }, { from: 'S', to: 'P', label: 'risk', color: 'c4' }, { from: 'P', to: 'E', label: 'trade', color: 'c3' }], caption: 'Every step is automatic; people maintain the rules, and stop the system in an emergency.' },
    },
    viz: { peg: vizPeg, kind: vizCase, avg: vizAvg, ma: vizMA, brk: vizBreak, rsi: vizRSI, size: vizSize, test: vizTest, crisis: vizCrisis },
    qa: [
      ['Compare discretionary and systematic trading, and place global macro and managed futures funds.', 'In discretionary trading, human judgement makes the final decision, possibly with the help of computers; in systematic trading, rules coded in advance generate trades automatically. Global macro funds are mostly discretionary and fundamental, with a few concentrated themes; managed futures funds are mostly systematic and technical, with many markets. The boundary is not sharp.', ['human judgement', 'coded rules', 'fundamental vs technical']],
      ['When do moving-average strategies win and lose? What is whipsaw?', 'They win if there is a long, large move with low day-to-day noise. They lose in trendless or mean-reverting markets, where averages cross each other repeatedly: the rule buys just before falls and sells just before rises, and pays trading costs each time. This series of false signals is called whipsaw. They are always late at the beginning and end of trends.', ['extended move', 'false signals', 'costs', 'late']],
      ['Why is trend following described as long gamma rather than long volatility?', 'It does not directly own options or volatility; it raises its long position in rising markets and its short position in falling ones, as a long gamma position does when hedged dynamically. It earns on large moves in one direction, which may occur even with low volatility, and loses in high volatility without a direction.', ['increasing position with the trend', 'large move', 'volatility without direction']],
      ['What is the validation of a trading rule, and why must the number of tested rules be known?', 'Validation tests the rule on new data or with a new method, not on that from which it was derived. If many rules are tried, some will look good by chance alone: with 20 useless rules at a 5% significance level, one false discovery is expected. Without knowing how many were discarded, the backtest result cannot be interpreted.', ['out of sample', 'data dredging', 'false discovery']],
      ['What are the advantages and disadvantages of a managed account compared with a futures fund?', 'Advantages: assets remain in the investor’s own account, positions are visible daily, trading can be stopped immediately, leverage can be tailored, fraud risk is minimal. Disadvantages: high minimum amount, fewer available managers, operational work and staff needed, and liability may exceed the invested amount unless there is a special-purpose vehicle in between.', ['control', 'transparency', 'operational burden', 'liability']],
    ],
    probs: [
      ['Moving averages', 'Last five daily prices, oldest first: 40, 42, 41, 44, 48. Compute the simple and the weighted five-day average for today. If today’s price is 45, what does each say?', [
        ['Simple', T`$$(40+42+41+44+48)/5 = 43.0$$`],
        ['Weighted', T`$$\frac{1\cdot 40 + 2\cdot 42 + 3\cdot 41 + 4\cdot 44 + 5\cdot 48}{15} = \frac{663}{15} = 44.2$$`],
        ['Signal', 'Price is above both: long.']]],
      ['Exponential average', T`Yesterday’s exponential average was 80, yesterday’s price 86, $\lambda = 0.2$. Today’s average? And tomorrow’s if today’s price is 84?`, [
        ['Today', T`$$0.2\cdot 86 + 0.8\cdot 80 = 81.2$$`],
        ['Tomorrow', T`$$0.2\cdot 84 + 0.8\cdot 81.2 = 81.76$$`]]],
      ['RSI', 'Over 14 days the average rise was 0.9, the average fall 0.3 (each divided by 14). RSI and signal?', [
        ['RSI', T`$$100 - \frac{100}{1 + 3} = 75$$`],
        ['Signal', 'Above 70: overbought; a countertrend trader sells short.']]],
      ['Position size', 'Capital 50 million, risk loading 8%, signal 0.7, notional value of a contract 100,000, target volatility 15%, estimated volatility 21%. Number of contracts? What if volatility rises to 30%?', [
        ['At 21%', T`$$0.7\cdot\frac{4{,}000{,}000}{100{,}000}\cdot\frac{15}{21} = 20$$`],
        ['At 30%', T`$$0.7\cdot 40\cdot\frac{15}{30} = 14$$`],
        ['Reaction', '6 contracts must be sold.']]],
      ['Dollar risk', 'Capital 50 million, risk loading 0.15% a day, signal −0.5. Volatility of daily price changes is 2.5 points, value of a point 400. Position?', [
        ['Allocated risk', T`$$0.15\%\cdot 50{,}000{,}000 = 75{,}000$$`],
        ['Risk of a contract', T`$$2.5\cdot 400 = 1{,}000$$`],
        ['Position', T`$$-0.5\cdot 75 = -37.5$$ or about 37 contracts short.`]]],
    ],
    mcq: [
      ['Global macro funds are typically:', ['discretionary and fundamental', 'systematic and technical', 'market neutral', 'long-only'], 0, 'Managers form an opinion on economies and markets and decide by judgement. Systematic rules are typical of managed futures.'],
      ['Prices of the last 4 days, oldest first: 10, 12, 14, 20. The weighted 4-day average:', ['15.6', '14.0', '12.4', '16.4'], 0, '(1·10 + 2·12 + 3·14 + 4·20)/10.'],
      ['Which average reacts most quickly?', ['5-day simple', '50-day simple', '100-day weighted', '200-day simple'], 0, 'The shorter the period, the more weight each new price has. In return there are more false signals.'],
      ['The highest high of the past 20 days is 88, the lowest low 80. Price is 89. A breakout system:', ['goes long', 'goes short', 'does nothing', 'closes every position'], 0, 'The price is above the highest high of the period, which is a buy signal.'],
      ['U = 0.4, D = 0.6. RSI:', ['40', '60', '67', '30'], 0, '100 · 0.4/1.0.'],
      ['Trend-following systems suffer most in:', ['volatile, trendless markets', 'long, slow falls', 'long, slow rises', 'markets with positive autocorrelation'], 0, 'Repeated small reversals trigger one wrong signal after the other (whipsaw). Long trends, even downward ones, bring gains.'],
      ['If estimated volatility doubles, a volatility-targeting position:', ['halves', 'doubles', 'is unchanged', 'becomes zero'], 0, 'Position = risk target/volatility. Twice the volatility therefore halves the position.'],
      ['Which allocation takes correlations into account?', ['equal risk contribution', 'equal dollar risk', 'market capacity weighting', '1/N'], 0, 'A contribution to risk depends on how a position moves with the rest. The other three methods look at each market in isolation.'],
      ['A CPO:', ['pools investors’ money and hires CTAs', 'is an exchange', 'is a clearing house', 'audits hedge funds'], 0, 'The commodity pool operator runs the fund, commodity trading advisors decide on trades.'],
      ['“Slippage” is:', ['unfavourable difference between assumed and actual price', 'fee paid to the CTA', 'gap between two futures contracts', 'decline of alpha over the years'], 0, 'Between signal and execution the price moves, and large orders push it further. Backtests often ignore this.'],
      ['Euro-based investor with long yen-denominated index futures. Currency risk is on:', ['margin and accumulated gains or losses', 'the whole notional value', 'nothing at all', 'the dividends'], 0, 'The notional is never paid in yen. Only money that actually lies in the account is exposed to the exchange rate.'],
      ['The performance of a trading rule fades as many begin to use it. This is:', ['degradation', 'validation', 'backfill', 'whipsaw'], 0, 'If everyone trades by the same rule, the price moves before one gets one’s turn, and the advantage disappears.'],
    ],
    sum: {
      formulas: [['SMA', T`$\frac{1}{n}\sum P_{t-i}$`, 'equal weights'], ['WMA', 'weights n, n−1, …, 1 over n(n+1)/2', 'latest has the most'], ['EMA', T`$\lambda P_{t-1} + (1-\lambda)EMA_{t-1}$`, 'geometric weights'], ['RSI', T`$100 - 100/(1 + U/D)$`, '30 and 70'], ['contracts', T`$s\cdot\frac{\theta C}{V}\cdot\frac{\sigma_T}{\sigma_R}$`, 'volatility targeting']],
      mistakes: [['Trend following predicts.', 'It reacts.'], ['It needs volatility.', 'It needs direction.'], ['RSI above 70 = immediate fall.', 'In a trend it can stay there for long.'], ['An excellent backtest is enough.', 'Ask how many were tried.']],
      terms: [['managed account', 'separate account in the investor’s name, traded by the manager'], ['black box', 'system whose rules are not disclosed'], ['carry', 'return from holding if prices do not change'], ['alpha decay', 'loss of performance through delayed execution'], ['natural hedger', 'one who reduces an existing business risk by futures'], ['breakout', 'price leaving its recent range']],
      goals: [['Global macro', '<a href="#mc-macro">Part 1</a>, T1'], ['Trading systems', '<a href="#mc-trend">Part 2</a>, T2–T3, P1–P3'], ['Portfolio construction, validation', '<a href="#mc-build">Part 3</a>, T4, P4–P5'], ['Benefits, risks, vehicles', '<a href="#mc-why">Part 4</a>, T5']],
      note: 'Previous: <a href="#/caia1hf/industry">Structure of the Hedge Fund Industry</a>. Next: <a href="#/caia1hf/event">Event-Driven Hedge Funds</a>.',
    },
    defs: { n: ['Length of the window', 'In days or other periods.'], P: ['Price', 'Closing or settlement price.'], l: ['Weight of the latest price', 'Between 0 and 1.'], U: ['Average rise', ''], D: ['Average fall, as a positive number', ''], s: ['Signal (sizing function)', 'Direction and strength, between −1 and 1.'], th: ['Risk loading', 'Share of capital assigned to the market.'], C: ['Capital', ''], V: ['Notional value of a contract', ''], sT: ['Target volatility', ''], sR: ['Estimated (realised) volatility', ''], PV: ['Point value', 'Profit of a contract when the price moves by 1.'], N: ['Number of contracts', ''] },
    symbols: [['n', 'n'], ['P_{t-i}', 'P'], ['P_{t-1}', 'P'], ['\\lambda', 'l'], ['U', 'U'], ['D', 'D'], ['s', 's'], ['\\theta', 'th'], ['C', 'C'], ['V', 'V'], ['\\sigma_{T}', 'sT'], ['\\sigma_{R}', 'sR'], ['\\sigma_{target}', 'sT'], ['\\sigma_{est}', 'sR'], ['PV', 'PV'], ['N', 'N']],
    terms: [['technical analysis', 'Forecasting from past prices and volume.'], ['fundamental analysis', 'Estimating value from economic data.'], ['roll yield', 'Gain or loss as the futures price converges to the spot price.'], ['autocorrelation', 'Relationship between successive returns.'], ['straddle', 'Call and put with the same strike.'], ['withholding tax', 'Tax deducted from income paid abroad.']],
  });
})();
