/* CAIA Level II · Volatility and Complexity · Volatility as a Factor Exposure (chapter 36)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, normPdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  // Black–Scholes with a riskless rate of zero
  const bs = (S, K, v, t, put) => { const w = v * Math.sqrt(t), d = (Math.log(S / K) + w * w / 2) / w, c = S * normCdf(d) - K * normCdf(d - w), n = normPdf(d); return { v: put ? c - S + K : c, d: put ? normCdf(d) - 1 : normCdf(d), g: n / (S * w), ve: S * n * Math.sqrt(t), th: -S * n * v / (2 * Math.sqrt(t)), n }; };

  function vizSame(root) {
    const f = frame(root, 'Same volatility, different worlds', 'Three paths of one year. The daily volatility measured is exactly 20% for all of them.');
    const a = slider(f.ctr, { label: 'Trend (+) or reversal (−) from day to day', min: 0, max: 0.6, step: 0.05, value: 0.35, format: n2 }, upd);
    const j = slider(f.ctr, { label: 'Share of the variance on a single day', min: 0, max: 0.9, step: 0.05, value: 0.6, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Sample', min: 1, max: 20, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const N = 250, tgt = 0.2 / Math.sqrt(N), mk = (rho, jmp, seed) => { const R = rng(seed), z = []; let p = 0; for (let i = 0; i < N; i++) { p = rho * p + Math.sqrt(1 - rho * rho) * normal(R); z.push(p); } const m = mean(z), sd = sdev(z); let q = z.map(x => (x - m) / sd * tgt * Math.sqrt(1 - jmp)); if (jmp > 0) q[180] = -tgt * Math.sqrt(jmp * N); const k = tgt / Math.sqrt(q.reduce((u, x) => u + x * x, 0) / N); return q.map(x => x * k); }, A = mk(a.value, 0, 10 + s.value), B = mk(-a.value, 0, 10 + s.value), C = mk(0, j.value, 40 + s.value), path = r => { let v = 100; return [[0, 100]].concat(r.map((x, i) => [i + 1, v *= Math.exp(x)])); }, wk = r => { const w = []; for (let i = 0; i < N; i += 5) w.push(r.slice(i, i + 5).reduce((u, x) => u + x, 0)); return Math.sqrt(w.reduce((u, x) => u + x * x, 0) / w.length * 50); }, ps = [A, B, C].map(path), all = ps.flat().map(x => x[1]);
      draw(f.plot, { height: 220, x: { domain: [0, N], label: 'Trading day', format: n0 }, y: { domain: [Math.min(...all) * 0.97, Math.max(...all) * 1.03], label: 'Price', format: n0 }, legend: [{ label: 'trending', color: C1 }, { label: 'reverting', color: C3 }, { label: 'one shock', color: C2 }], series: [{ type: 'line', data: ps[0], color: C1, width: 2.4 }, { type: 'line', data: ps[1], color: C3, width: 2.4 }, { type: 'line', data: ps[2], color: C2, width: 2.4 }] });
      const row = (n, r) => [n, '20.0%', p1(wk(r)), p1(Math.max(...r.map(Math.abs)))];
      f.out.innerHTML = table(['Path', 'From daily returns', 'From weekly returns', 'Largest daily move'], [row('trending', A), row('reverting', B), row('one shock', C)]);
      explain(f.calc, [
        ['Realised volatility, around zero:', T`\sigma = \sqrt{\frac{250}{250}\sum_{t=1}^{250} r_t^2} = 20\%`],
        ['With trends the weekly returns fluctuate more than the daily ones suggest, with reversals less. Measured with a different interval, “the” volatility is a different number.', null],
        ['Whoever has sold options and hedges once a day earns roughly the same on the first two paths, but loses heavily on the third. A single number says nothing about the shape of the distribution, the order of the moves, or their timing.', null],
      ]);
    }
    upd();
  }

  function vizGreek(root) {
    const f = frame(root, 'Vega, gamma and theta live near the strike', 'Call with a strike of 100 and a riskless rate of zero.');
    const S = slider(f.ctr, { label: 'Price of the underlying', min: 50, max: 160, step: 1, value: 100, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Implied volatility', min: 0.08, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Time to expiration (months)', min: 0.5, max: 24, step: 0.5, value: 3, format: n1 }, upd);
    function upd() {
      const X = linspace(50, 160, 110), tt = t.value / 12, G = X.map(x => bs(x, 100, v.value, tt)), o = bs(S.value, 100, v.value, tt), mv = Math.max(...G.map(g => g.ve)), mg = Math.max(...G.map(g => g.g)), mt = Math.max(...G.map(g => -g.th));
      draw(f.plot, { height: 200, x: { domain: [50, 160], label: 'Price of the underlying', format: n0 }, y: { domain: [0, 1.08], label: 'Share of the maximum', format: n1 }, legend: [{ label: 'vega', color: C1 }, { label: 'gamma', color: C2 }, { label: 'time decay', color: C4 }], series: [{ type: 'line', data: X.map((x, i) => [x, G[i].ve / mv]), color: C1, width: 3 }, { type: 'line', data: X.map((x, i) => [x, G[i].g / mg]), color: C2, width: 2.4 }, { type: 'line', data: X.map((x, i) => [x, -G[i].th / mt]), color: C4, width: 2.4, dash: true }, { type: 'vline', value: S.value, color: MUTED }] });
      f.out.innerHTML = `<span>Value: <b>${n2(o.v)}</b></span><span>Vega per volatility point: <b>${n3(o.ve / 100)}</b></span><span>Gamma: <b>${o.g.toFixed(4)}</b></span><span>Decay per trading day: <b>${n3(-o.th / 252)}</b></span>`;
      explain(f.calc, [
        ['Vega:', T`S\,N'(d)\sqrt{T} = ${S.value}\cdot ${F(o.n, 3)}\cdot\sqrt{${F(tt, 3)}} = ${F(o.ve, 2)}\ \Rightarrow\ ${F(o.ve / 100, 3)}\ \text{per point}`],
        ['Gamma from vega:', T`\gamma = \frac{\nu}{\sigma S^2 T} = \frac{${F(o.ve, 2)}}{${F(v.value, 2)}\cdot ${S.value}^2\cdot ${F(tt, 3)}} = ${F(o.g, 4)}`],
        ['All three contain the density N′(d), which vanishes far away from the strike. Shorten the time: gamma and decay grow at the strike, vega shrinks. An option about to expire lives on moves, a long-dated one on opinions about volatility.', null],
      ]);
    }
    upd();
  }

  function vizFin(root) {
    const f = frame(root, 'Vega is only the tangent', 'Change in value of a call when implied volatility jumps.');
    const K = slider(f.ctr, { label: 'Strike (price 100)', min: 70, max: 160, step: 5, value: 120, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility now', min: 0.1, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Change in points', min: -8, max: 40, step: 1, value: 15, format: s0 }, upd);
    function upd() {
      const t = 0.25, a = bs(100, K.value, v.value, t), X = linspace(Math.max(0.02, v.value - 0.1), v.value + 0.42, 80), Y = X.map(x => bs(100, K.value, x, t).v), L = X.map(x => a.v + a.ve * (x - v.value)), nw = Math.max(0.02, v.value + d.value / 100), b = bs(100, K.value, nw, t), ap = a.ve * (nw - v.value);
      draw(f.plot, { height: 200, x: { domain: [X[0], X[80]], label: 'Implied volatility', format: p0 }, y: { domain: [Math.min(...Y, ...L), Math.max(...Y, ...L) * 1.05], label: 'Value of the call', format: n0 }, legend: [{ label: 'true value', color: C1 }, { label: 'estimate with vega', color: MUTED }], series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'line', data: X.map((x, i) => [x, L[i]]), color: MUTED, dash: true, width: 2 }, { type: 'points', data: [[v.value, a.v], [nw, b.v]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>With vega: <b>${s2(ap)}</b></span><span>True change: <b>${s2(b.v - a.v)}</b></span><span>Error: <b>${s2(b.v - a.v - ap)}</b></span>`;
      explain(f.calc, [
        ['First-order approximation:', T`\Delta p \approx \nu\,\Delta\sigma = ${F(a.ve / 100, 3)}\cdot ${pr(100 * (nw - v.value), 0)} = ${F(ap, 2)}`],
        ['At the money the curve is almost a straight line and vega suffices. Out of the money vega itself rises with volatility: whoever has sold “cheap” distant options loses far more in a jump than the report of the day before indicated.', null],
      ]);
    }
    upd();
  }

  function vizGT(root) {
    const f = frame(root, 'Gamma against theta: what does one day bring?', 'Long call at the money, delta-hedged, over one trading day.');
    const v = slider(f.ctr, { label: 'Implied volatility paid', min: 0.1, max: 0.6, step: 0.01, value: 0.22, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Time to expiration (months)', min: 0.5, max: 12, step: 0.5, value: 3, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Move of the underlying today', min: -0.08, max: 0.08, step: 0.005, value: 0.03, format: h1 }, upd);
    function upd() {
      const o = bs(100, 100, v.value, t.value / 12), th = -o.th / 252, pl = x => 0.5 * o.g * (100 * x) ** 2 - th, X = linspace(-0.08, 0.08, 80), be = v.value / Math.sqrt(252);
      draw(f.plot, { height: 200, x: { domain: [-0.08, 0.08], label: 'Move of the underlying', format: p0 }, y: { domain: [-th * 1.6, pl(0.08) * 1.05], label: 'Profit per option', format: n2 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, pl(x)]), color: C1, width: 3 }, { type: 'vline', value: be, color: C4 }, { type: 'vline', value: -be, color: C4 }, { type: 'points', data: [[m.value, pl(m.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Profit from the move: <b>${s2(pl(m.value) + th)}</b></span><span>Time decay: <b>${s2(-th)}</b></span><span>Net: <b>${s2(pl(m.value))}</b></span><span>Break-even move: <b>±${p2(be)}</b></span>`;
      explain(f.calc, [
        ['Profit from curvature:', T`\tfrac12\gamma(\Delta S)^2 = \tfrac12\cdot ${F(o.g, 4)}\cdot ${pr(100 * m.value, 1)}^2 = ${F(pl(m.value) + th, 3)}`],
        ['Decay per day:', T`\frac{S N'(d)\,\sigma}{2\sqrt T}\cdot\frac{1}{252} = ${F(th, 3)}`],
        ['Break-even:', T`\frac{\sigma}{\sqrt{252}} = \frac{${P(v.value, 0)}}{15.9} = ${P(be, 2)}`],
        ['The buyer of the option pays rent for curvature every day. The rent is just covered if the underlying moves by the amount that the implied volatility promises. So the buyer bets that realised volatility will exceed implied volatility.', null],
      ]);
    }
    upd();
  }

  function vizLong(root) {
    const f = frame(root, 'Positive vega, and yet “short volatility”?', 'Correlation of a long call’s value with market volatility if prices and volatility move together.');
    const r = slider(f.ctr, { label: 'Correlation between index and volatility', min: -0.95, max: 0.5, step: 0.05, value: -0.75, format: s2 }, upd);
    const v = slider(f.ctr, { label: 'Daily change in volatility (points)', min: 0.2, max: 4, step: 0.1, value: 1.2, format: n1 }, upd);
    const k = slider(f.ctr, { label: 'Strike in % of the price', min: 0.6, max: 1.3, step: 0.01, value: 0.9, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Time to expiration (months)', min: 0.5, max: 12, step: 0.5, value: 2, format: n1 }, upd);
    function upd() {
      const sg = 0.2, sd = 100 * sg / Math.sqrt(252), cor = (K, put) => { const o = bs(100, 100 * K, sg, t.value / 12, put), a = o.d * sd, b = o.ve * v.value / 100; return (a * r.value + b) / Math.sqrt(Math.max(1e-12, a * a + b * b + 2 * a * b * r.value)); }, X = linspace(0.6, 1.3, 90), o = bs(100, 100 * k.value, sg, t.value / 12);
      draw(f.plot, { height: 200, x: { domain: [0.6, 1.3], label: 'Strike / price', format: p0 }, y: { domain: [-1.05, 1.05], label: 'Correlation with volatility', format: n1 }, legend: [{ label: 'long call', color: C1 }, { label: 'long put', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, cor(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, cor(x, true)]), color: C4, width: 2.2 }, { type: 'points', data: [[k.value, cor(k.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Vega: <b>${s2(o.ve / 100)}</b> per point, positive</span><span>Correlation of the call with volatility: <b>${s2(cor(k.value))}</b></span><span>${cor(k.value) < 0 ? '<b>empirically short volatility</b>' : '<b>long volatility</b>'}</span>`;
      const a = o.d * sd, b = o.ve * v.value / 100;
      explain(f.calc, [
        ['Typical daily effect of the price:', T`\Delta\cdot S\sigma_d = ${F(o.d, 2)}\cdot ${F(sd, 2)} = ${F(a, 2)}`],
        ['Typical daily effect of volatility:', T`\nu\cdot\Delta\sigma = ${F(o.ve / 100, 3)}\cdot ${F(v.value, 1)} = ${F(b, 2)}`],
        ['Correlation:', T`\frac{${F(a, 2)}\cdot(${F(r.value, 2)}) + ${F(b, 2)}}{\text{standard deviation of the sum}} = ${F(cor(k.value), 2)}`],
        ['Vega is a partial derivative: everything else is held constant. In reality the index usually falls when volatility rises. For a call deep in the money the price effect outweighs, just as with the index itself, whose vega is zero and which is nevertheless regarded as short volatility.', null],
      ]);
    }
    upd();
  }

  const vizSign = root => caseLab(root, 'Vega and volatility: which signs?', 'Broad stock index. First sign: vega. Second: observed relation with market volatility.', [
    ['Long put at the money', 0, '', 'Earns when volatility rises and when the index falls.'],
    ['The index itself', 1, '', 'No option, no vega; falls when volatility rises.'],
    ['Long call with a strike at half of the price', 2, '', 'Behaves almost like the index.'],
    ['Short straddle at the money', 3, '', 'The classical sale of volatility.'],
    ['Long straddle, delta-hedged', 0, '', ''],
    ['A bond of an over-indebted company', 4, '', 'The bond holder has sold a put on the firm’s assets: vega negative, and it falls in crises.'],
  ], ['vega +, long volatility', 'vega 0, short volatility', 'vega +, short volatility', 'vega −, short volatility', 'vega −, in disguise short volatility']);

  function vizPrem(root) {
    const f = frame(root, 'The premium for insuring against turmoil', 'Every month a one-month straddle at the money is sold. Result in % of the index level.');
    const p = slider(f.ctr, { label: 'Implied minus expected realised volatility (points)', min: -2, max: 8, step: 0.5, value: 3.5, format: s1 }, upd);
    const c = slider(f.ctr, { label: 'Monthly probability of turmoil', min: 0, max: 0.15, step: 0.01, value: 0.04, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Volatility during turmoil', min: 0.3, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Sample', min: 1, max: 30, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const R = rng(500 + s.value), N = 120, q = 0.14, avg = Math.sqrt((1 - c.value) * q * q + c.value * m.value ** 2), iv = avg + p.value / 100, prem = 0.7979 * iv * Math.sqrt(1 / 12); let w = 0; const W = [[0, 0]], X = [];
      for (let i = 1; i <= N; i++) { const h = R() < c.value, mv = Math.abs((h ? m.value : q) * Math.sqrt(1 / 12) * normal(R)), x = prem - mv; X.push(x); w += x; W.push([i, 100 * w]); }
      const ys = W.map(x => x[1]), ex = prem - 0.7979 * Math.sqrt(1 / 12) * ((1 - c.value) * q + c.value * m.value);
      draw(f.plot, { height: 200, x: { domain: [0, N], label: 'Month', format: n0 }, y: { domain: [Math.min(0, ...ys) - 1, Math.max(...ys) + 2], label: 'Cumulative, % of the index', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: W, color: w >= 0 ? C1 : C2, width: 3 }] });
      f.out.innerHTML = `<span>Premium received a month: <b>${p2(prem)}</b></span><span>Expected result a month: <b>${h2(ex)}</b></span><span>Months with a gain: <b>${p0(X.filter(x => x > 0).length / N)}</b></span><span>Worst month: <b>${h1(Math.min(...X))}</b></span>`;
      explain(f.calc, [
        ['Straddle at the money, approximately:', T`0.8\,\sigma\sqrt{T} = 0.8\cdot ${P(iv, 1)}\cdot\sqrt{\tfrac{1}{12}} = ${P(prem, 2)}`],
        ['The seller earns in most months a little and in rare ones loses a multiple. Because these losses fall in the worst times for everyone, buyers are willing to pay more than the actuarial value: the risk premium of the volatility factor is <b>negative for the buyer, positive for the seller</b>.', null],
      ]);
    }
    upd();
  }

  function vizProc(root) {
    const f = frame(root, 'Volatility that breathes, and jumps', 'A path of volatility: pull towards the average, many small changes, rare jumps.');
    const k = slider(f.ctr, { label: 'Speed of return to the average (per year)', min: 0, max: 15, step: 0.5, value: 6, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'Diffusion: small changes', min: 0, max: 0.6, step: 0.02, value: 0.2, format: n2 }, upd);
    const j = slider(f.ctr, { label: 'Jumps per year', min: 0, max: 6, step: 0.5, value: 1.5, format: n1 }, upd);
    const h = slider(f.ctr, { label: 'Average height of a jump (points)', min: 0, max: 40, step: 1, value: 16, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Sample', min: 1, max: 30, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const R = rng(900 + s.value), dt = 1 / 250; let v = 0.16, n = 0; const W = [[0, v]];
      for (let i = 1; i <= 750; i++) { const jp = R() < j.value * dt; if (jp) n++; v = Math.max(0.05, v + k.value * (0.16 - v) * dt + d.value * Math.sqrt(dt) * normal(R) + (jp ? h.value / 100 * (0.5 + R()) : 0)); W.push([i / 250, v]); }
      const ys = W.map(x => x[1]);
      draw(f.plot, { height: 200, x: { domain: [0, 3], label: 'Years', format: n0 }, y: { domain: [0, Math.max(...ys) * 1.08], label: 'Volatility', format: p0 }, series: [{ type: 'hline', value: 0.16, color: MUTED }, { type: 'line', data: W, color: C1, width: 2 }] });
      f.out.innerHTML = `<span>Jumps: <b>${n}</b></span><span>Highest value: <b>${p0(Math.max(...ys))}</b></span><span>Half of a shock has gone after <b>${k.value > 0 ? n0(250 * Math.log(2) / k.value) + ' trading days' : 'never'}</b></span>`;
      explain(f.calc, [
        ['Change in a small step:', T`\Delta\sigma = \underbrace{\kappa(\bar\sigma - \sigma)\Delta t}_{\text{pull}} + \underbrace{\delta\,\Delta W}_{\text{diffusion}} + \underbrace{\phi\,\Delta J}_{\text{jump}}`],
        ['Half-life:', k.value > 0 ? T`\frac{\ln 2}{${F(k.value, 1)}}\cdot 250 = ${F(250 * Math.log(2) / k.value, 0)}\ \text{days}` : null],
        ['Sellers of volatility are compensated for two different risks: the many small changes and the rare jumps. The second kind cannot be hedged by continuous trading, because there is no time between before and after.', null],
      ]);
    }
    upd();
  }

  function vizGarch(root) {
    const f = frame(root, 'GARCH: how long does a shock last?', 'Forecast of daily volatility after a large move today, annualised.');
    const a = slider(f.ctr, { label: 'Weight of the latest squared return (α)', min: 0.01, max: 0.2, step: 0.01, value: 0.08, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Weight of yesterday’s variance (β)', min: 0.5, max: 0.97, step: 0.01, value: 0.9, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Return today (%)', min: -10, max: 10, step: 0.5, value: -4, format: s1 }, upd);
    function upd() {
      const ph = Math.min(0.995, a.value + b.value), be = ph - a.value, V = 1, o = V * (1 - ph), s1v = o + a.value * r.value ** 2 + be * V, an = x => Math.sqrt(x * 252) / 100, X = linspace(1, 120, 119), Y = X.map(t => an(V + ph ** (t - 1) * (s1v - V))), hl = Math.log(0.5) / Math.log(ph);
      draw(f.plot, { height: 200, x: { domain: [0, 120], label: 'Trading days ahead', format: n0 }, y: { domain: [Math.min(an(V), ...Y) * 0.85, Math.max(an(V), ...Y) * 1.08], label: 'Volatility a year', format: p0 }, legend: [{ label: 'forecast', color: C1 }, { label: 'long-term average', color: MUTED }], series: [{ type: 'hline', value: an(V), color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Tomorrow: <b>${p1(an(s1v))}</b></span><span>Long-term: <b>${p1(an(V))}</b></span><span>Half-life of the shock: <b>${n0(hl)}</b> days</span>${a.value + b.value > 0.995 ? '<span>(sum limited to 0.995)</span>' : ''}`;
      explain(f.calc, [
        ['Variance tomorrow (in %²):', T`\omega + \alpha r^2 + \beta\sigma^2 = ${F(o, 3)} + ${F(a.value, 2)}\cdot ${pr(r.value, 1)}^2 + ${F(be, 2)}\cdot 1 = ${F(s1v, 2)}`],
        ['Annualised:', T`\sqrt{${F(s1v, 2)}\cdot 252}\,\% = ${P(an(s1v), 1)}`],
        ['Half-life:', T`\frac{\ln 0.5}{\ln(\alpha + \beta)} = \frac{-0.693}{\ln ${F(ph, 3)}} = ${F(hl, 0)}\ \text{days}`],
        ['That volatility returns to its average is no secret and therefore not free money: nobody can buy “volatility at today’s level” and hold it. The futures price already contains the expected decline.', null],
      ]);
    }
    upd();
  }

  function vizReg(root) {
    const f = frame(root, 'Two regimes make fat tails', 'Monthly stock returns: a mixture of calm and turmoil.');
    const w = slider(f.ctr, { label: 'Share of time in turmoil', min: 0, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Average return in turmoil', min: -0.05, max: 0.01, step: 0.0025, value: -0.015, format: h2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility in turmoil (a month)', min: 0.03, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Loss threshold', min: 0.05, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const a = 0.008, s = 0.03, q = w.value, mu = (1 - q) * a + q * m.value, V = (1 - q) * (s * s + a * a) + q * (v.value ** 2 + m.value ** 2) - mu * mu, sd = Math.sqrt(V), k4 = (1 - q) * ((a - mu) ** 4 + 6 * (a - mu) ** 2 * s * s + 3 * s ** 4) + q * ((m.value - mu) ** 4 + 6 * (m.value - mu) ** 2 * v.value ** 2 + 3 * v.value ** 4), mix = x => (1 - q) * normPdf((x - a) / s) / s + q * normPdf((x - m.value) / v.value) / v.value, nor = x => normPdf((x - mu) / sd) / sd, X = linspace(-0.25, 0.25, 160), pm = (1 - q) * normCdf((-l.value - a) / s) + q * normCdf((-l.value - m.value) / v.value), pn = normCdf((-l.value - mu) / sd), e = x => (x < 0.00005 ? '&lt; 0.01%' : p2(x));
      draw(f.plot, { height: 200, x: { domain: [-0.25, 0.25], label: 'Monthly return', format: p0 }, y: { domain: [0, Math.max(...X.map(mix), nor(mu)) * 1.05], label: 'Density', format: n0 }, legend: [{ label: 'mixture', color: C1 }, { label: 'normal, same mean and volatility', color: MUTED }], series: [{ type: 'area', data: X.map(x => [x, mix(x)]), base: 0, color: C1 }, { type: 'line', data: X.map(x => [x, mix(x)]), color: C1, width: 2.6 }, { type: 'line', data: X.map(x => [x, nor(x)]), color: MUTED, width: 2, dash: true }, { type: 'vline', value: -l.value, color: C2 }] });
      f.out.innerHTML = `<span>Mean <b>${h2(mu)}</b>, volatility <b>${p2(sd)}</b></span><span>Excess kurtosis: <b>${n1(k4 / V ** 2 - 3)}</b></span><span>Loss beyond ${p0(l.value)}: mixture <b>${e(pm)}</b>, normal <b>${e(pn)}</b></span>`;
      explain(f.calc, [
        ['Mean:', T`${F(1 - q, 2)}\cdot 0.8\% + ${F(q, 2)}\cdot(${P(m.value, 2)}) = ${P(mu, 2)}`],
        ['Variance:', T`${F(1 - q, 2)}(0.03^2 + 0.008^2) + ${F(q, 2)}(${F(v.value, 3)}^2 + ${F(Math.abs(m.value), 4)}^2) - \mu^2\ \Rightarrow\ \sigma = ${P(sd, 2)}`],
        ['Each regime by itself is normally distributed, the mixture is not: it is more peaked, has fat tails and leans to the left. Since regimes last, bad months come in groups.', null],
      ]);
    }
    upd();
  }

  function vizSkew(root) {
    const f = frame(root, 'Where does the skew come from?', 'Options are valued with the two-regime distribution; from their prices the Black–Scholes volatility is then calculated.');
    const w = slider(f.ctr, { label: 'Probability of turmoil until expiration', min: 0, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Price drop on turmoil', min: 0, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility in turmoil (a year)', min: 0.15, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const t = 1 / 12, q = w.value, F2 = 100 * (1 - g.value), F1 = (100 - q * F2) / (1 - q), call = K => (1 - q) * bs(F1, K, 0.13, t).v + q * bs(F2, K, v.value, t).v, iv = K => { const c = call(K); let lo = 0.01, hi = 2; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (bs(100, K, m, t).v < c) lo = m; else hi = m; } return (lo + hi) / 2; }, X = linspace(85, 108, 60), Y = X.map(iv);
      draw(f.plot, { height: 200, x: { domain: [85, 108], label: 'Strike (price 100)', format: n0 }, y: { domain: [Math.min(...Y) * 0.85, Math.max(...Y) * 1.1], label: 'Implied volatility', format: p0 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'vline', value: 100, color: MUTED }, { type: 'points', data: [[90, iv(90)], [100, iv(100)], [105, iv(105)]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Strike 90: <b>${p1(iv(90))}</b></span><span>Strike 100: <b>${p1(iv(100))}</b></span><span>Strike 105: <b>${p1(iv(105))}</b></span>`;
      explain(f.calc, [
        ['Price of each option:', T`(1 - ${F(q, 2)})\cdot C_{\text{calm}} + ${F(q, 2)}\cdot C_{\text{turmoil}}`],
        ['Without a price drop but with higher volatility in turmoil there is a symmetrical <b>smile</b>. With a drop there is a <b>skew</b>: protection against falling prices becomes expensive. The market is not irrational; it is the assumption of one constant volatility that is wrong. In addition there is a premium because everybody wants to buy this protection and few want to sell it.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2vc/factor', level: 'C2',
    kicker: 'CAIA Level II · Volatility and Complexity · Chapter 36',
    title: 'Volatility as a Factor Exposure',
    lead: 'Shares go up by the stairs and down in the lift. Whoever insures others against the lift ride earns a premium in quiet years and pays when everything goes wrong. This chapter explains how one owns, measures and sells volatility, and why an index fund is also a bet on calm markets.',
    tex: T`\tfrac12\gamma\,S^2\left(\htmlClass{c-beta}{\sigma_{\text{real}}^2} - \htmlClass{c-prem}{\sigma_{\text{impl}}^2}\right)`,
    legend: [['c-beta', 'what happens'], ['c-prem', 'what was paid for']],
    story: [
      ['vf-meas', '<path d="M8 40 L20 30 L30 44 L42 20 L52 48 L64 28 L76 40 L88 34 L100 42 L112 36" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 34 H112" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="6 5"/>', 'Measures', 'Implied and realised'],
      ['vf-greek', '<path d="M8 54 C40 54 44 12 60 12 S80 54 112 54" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="12" r="6" fill="var(--hero-accent)"/>', 'Vega, gamma, theta', 'And long volatility'],
      ['vf-mod', '<path d="M8 48 L30 44 L44 46 L48 12 L60 26 L76 38 L112 46" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="48" cy="12" r="6" fill="var(--hero-accent)"/>', 'Models', 'Premium, jumps, regimes'],
      ['vf-surf', '<path d="M10 12 C40 40 70 48 110 44" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 58 H112 M10 58 V6" stroke="currentColor" stroke-width="3"/>', 'Implied volatility structure', 'Smile, skew, surface'],
    ],
    secs: [
      ['vf-theory', '0. Theory', 'Why should fluctuation have a price?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Realised volatility</b><p>Standard deviation of the returns that actually occurred, usually annualised.</p></div>
<div><b>Implied volatility</b><p>The volatility that must be entered in the pricing model to obtain the market price of an option.</p></div>
<div><b>Moneyness</b><p>Relation of price to strike: in, at or out of the money.</p></div>
<div><b>Vega</b><p>Change in the option’s value when implied volatility changes and nothing else does.</p></div>
<div><b>Gamma</b><p>Change in delta when the price of the underlying changes: the curvature.</p></div>
<div><b>Theta</b><p>Change in value through the passage of time.</p></div>
<div><b>Delta-neutral</b><p>Hedged with the underlying such that small price moves have no effect.</p></div>
<div><b>Risk premium</b><p>Average reward for bearing a risk that others want to get rid of.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>When Black, Scholes and Merton published their model in 1973, volatility was a constant that had to be estimated somehow. Traders soon turned the question around: not “What is the option worth at this volatility?” but “<b>What volatility does the market price assume?</b>” Until autumn 1987 the answer was about the same for all strikes of an index. After the crash of 19 October, when the American stock market lost more than a fifth in one day, distant puts became permanently more expensive. Since then, volatility has been a quantity with a price of its own, which can be bought and sold. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a factor that pays in bad times</h3>
<p>From <a href="#/caia2mod/multifactor">multi-factor models</a> we know: an investment that performs badly in bad times must offer a premium. The converse holds as well. <b>Long volatility</b> gains when markets collapse, when money is worth most. Such protection is desired by everyone, so one accepts a <b>negative expected return</b>, as with fire insurance. The seller receives the premium and bears the loss at the worst possible time.</p>
<table class="t"><thead><tr><th></th><th>Buyer of volatility</th><th>Seller of volatility</th></tr></thead><tbody>
<tr><td>Beta to the stock market</td><td>negative</td><td>positive</td></tr>
<tr><td>Expected risk premium</td><td>negative</td><td>positive</td></tr>
<tr><td>Typical path</td><td>many small losses, rare large gains</td><td>many small gains, rare large losses</td></tr>
<tr><td>Comparable with</td><td>insured person</td><td>insurance company</td></tr>
</tbody></table>
<viz vizPrem>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Volatility and stock returns are negatively correlated.</b> The entire story of the premium rests on this observation. It is well established for broad stock indices. For single shares, currencies or commodities it is weaker or even the opposite: with oil, volatility may rise with rising prices.</p>
<p><b>2. Black–Scholes assumes constant volatility, normal and independent returns.</b> None of the three is true. We use the model nevertheless as a <b>translator</b> from prices into comparable numbers, not as a description of reality.</p>
<p><b>3. Implied volatility is not a pure forecast.</b> It contains the risk premium. Whoever reads it as a forecast overestimates future fluctuation on average.</p>
<p><b>4. Greeks hold for small changes.</b> They are tangents. In a jump they fail precisely when they are needed most.</p>
</div>`],
      ['vf-meas', '1. Measures', 'Implied and realised volatility', T`
<h3>Looking back and looking ahead</h3>
<table class="t"><thead><tr><th></th><th>Realised</th><th>Implied</th></tr></thead><tbody>
<tr><td>Source</td><td>returns that occurred</td><td>price of an option</td></tr>
<tr><td>Direction</td><td>past</td><td>remaining life of the option</td></tr>
<tr><td>Depends on</td><td>interval of measurement (day, week), length of the window</td><td>pricing model and its assumptions</td></tr>
<tr><td>Contains a risk premium?</td><td>no</td><td>yes</td></tr>
</tbody></table>
<h3>Three things realised volatility does not tell you</h3>
<ol><li>the <b>shape</b> of the distribution: one enormous day or many middling ones?</li><li>the <b>order</b>: trend or reversal?</li><li>the <b>timing</b>: did it happen at the beginning or at the end, at high or at low prices?</li></ol>
<viz vizSame>
<p>For strategies with options these three points decide between profit and loss. Whoever is short an option suffers a shock near expiration and near the strike far more than the same shock elsewhere.</p>
<h3>Six regularities of realised volatility</h3>
<table class="t"><thead><tr><th>Observation</th><th>Consequence</th></tr></thead><tbody>
<tr><td><b>It is not constant</b>, it clusters and returns slowly to an average</td><td>today’s value is the best single clue to tomorrow’s</td></tr>
<tr><td>It is <b>low for a long time</b>, then rises abruptly</td><td>quiet years say little about risk</td></tr>
<tr><td>It is <b>itself volatile</b>, but tied to a long-term level</td><td>distant forecasts are more stable than near ones</td></tr>
<tr><td>High volatility <b>raises risk aversion</b></td><td>prices fall when volatility rises</td></tr>
<tr><td>It rises in <b>falling</b> markets; indebted companies become riskier (leverage effect)</td><td>negative correlation with returns</td></tr>
<tr><td>It rises <b>faster</b> than it falls</td><td>asymmetric risk of the seller</td></tr>
</tbody></table>`],
      ['vf-greek', '2. Vega, gamma, theta', 'What does an option owner own?', T`
<h3>Three sensitivities, one source</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Vega</span>$$\nu = \frac{\partial p}{\partial\sigma} = S\,N'(d)\sqrt{T}$$</div><div class="fcard"><span class="flabel">Gamma</span>$$\gamma = \frac{N'(d)}{S\sigma\sqrt T} = \frac{\nu}{\sigma S^2 T}$$</div><div class="fcard"><span class="flabel">Theta (riskless rate zero)</span>$$\theta = -\frac{S\,N'(d)\,\sigma}{2\sqrt T}$$</div></div>
<viz vizGreek>
<p>A frequent source of error is the <b>unit</b>. The formula gives the change for a volatility change of 1.00, that is 100 points. In practice vega is stated <b>per volatility point</b>, i.e. divided by 100 (the CAIA text calls this “per basis point”, although it means a full percentage point).</p>
<h3>Four properties of vega</h3>
<ul><li>For every <b>bought</b> simple option vega is positive, for a sold one negative.</li><li>Call and put with the same strike and term have <b>the same</b> vega: by put-call parity their difference is a financed share, and a share has no vega.</li><li>It approaches zero as <b>expiration</b> comes near.</li><li>It approaches zero <b>far away</b> from the strike.</li></ul>
<div class="fgrid"><div class="fcard"><span class="flabel">Approximation for a change in volatility</span>$$\Delta p \approx \nu\,\Delta\sigma$$</div></div>
<viz vizFin>
<h3>No free lunch: gamma costs theta</h3>
<p>The owner of an option enjoys an asymmetry: if the price rises, the gain accelerates; if it falls, the loss slows down. The rent for this is time decay. With a delta-hedged option both meet every day:</p>
<viz vizGT>
<div class="fgrid"><div class="fcard"><span class="flabel">Result over a short time Δt</span>$$\tfrac12\gamma S^2\left(\sigma_{\text{real}}^2 - \sigma_{\text{impl}}^2\right)\Delta t$$</div></div>
<h3>Positive vega is not the same as long volatility</h3>
<p><b>Vega</b> is a calculation: what happens if only implied volatility changes? <b>Long volatility</b> is an observation: does the position gain when volatility rises in reality, with everything that goes along with it? An index has a vega of zero, but is short volatility. A call deep in the money has a positive vega and is short volatility nonetheless.</p>
<viz vizLong>
<viz vizSign>
<p>If someone says that long option positions are long volatility, they usually mean <b>delta-neutral</b> positions, in which the influence of the price has been removed.</p>`],
      ['vf-mod', '3. Models', 'Premium, jumps and regimes', T`
<h3>Why volatility counts as a factor of its own</h3>
<p>A factor should be economically significant, have a premium of its own and not merely be another name for known factors. Studies such as that of Rennison and Pedersen found that the return from selling straddles was correlated by less than 0.3 with the underlying market in many markets, and that premiums existed in stocks, interest rates, currencies and commodities. The volatility factor cannot be observed directly; one uses implied or realised volatility as a substitute, and special products to trade it (<a href="#/caia2vc/products">next chapter</a>).</p>
<h3>Evidence for the premium</h3>
<ul><li>Implied volatility of options on the S&amp;P 500 exceeded the subsequently realised one in nearly nine out of ten quarters between 1990 and 2019.</li><li>The best-known exchange-traded note with a constant long position in volatility futures lost more than 99% in its ten years.</li></ul>
<p>The size of the premium depends on <b>supply and demand</b>: many natural buyers of protection face few who may and will bear unlimited losses. After a crisis the premium is especially high, because sellers have lost capital and buyers have just been frightened.</p>
<h3>Processes: diffusion and jump</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Return with changing volatility</span>$$\frac{\Delta S}{S} = \mu_t\,\Delta t + \sigma_t\,\Delta W$$</div><div class="fcard"><span class="flabel">Volatility with jumps</span>$$\Delta\sigma = \kappa(\bar\sigma - \sigma)\Delta t + \delta\,\Delta W' + \phi\,\Delta J$$</div></div>
<viz vizProc>
<p>Nossman and Wilhelmsson distinguish two premiums accordingly: for <b>diffusion risk</b> (many small changes) and for <b>jump risk</b> (sudden large ones). Named models of this family are those of Heston (volatility as a random process) and Bates (jumps of the price in addition).</p>
<h3>GARCH: volatility with a memory</h3>
<viz vizGarch>
<div class="fgrid"><div class="fcard"><span class="flabel">GARCH(1,1)</span>$$\sigma_{t+1}^2 = \omega + \alpha r_t^2 + \beta\sigma_t^2$$</div><div class="fcard"><span class="flabel">Long-term variance</span>$$\frac{\omega}{1 - \alpha - \beta}$$</div></div>
<h3>Regimes</h3>
<viz vizReg>
<p>In a <b>regime switching model</b> the market changes at random between two states. Because the probability of staying is higher than that of switching, turmoil clusters. If the probability of staying is q, a regime lasts 1/(1 − q) periods on average.</p>
<h3>Why volatility strategies recover quickly, and why this is no arbitrage</h3>
<p>Losses of volatility sellers have historically often been made good within a year, whereas stock markets need longer. There are two reasons: volatility <b>returns to its average</b>, and after a crisis <b>premiums are higher</b>. But the expected decline is already contained in option and futures prices. Volatility itself is not an asset one could buy today and sell tomorrow; hence mean reversion can be visible to all without anybody being able to earn riskless money with it.</p>
<p>The historical pattern is also no guarantee. A seller with leverage does not live to see the recovery.</p>`],
      ['vf-surf', '4. Implied volatility structure', 'Smile, skew and surface', T`
<h3>One share, many volatilities</h3>
<p>If the Black–Scholes model were right, all options on the same underlying would have the same implied volatility. In fact it depends on two things: the strike (<b>smile, smirk or skew</b>) and the term (<b>term structure</b>). Together they form the <b>volatility surface</b>.</p>
<viz vizSkew>
<table class="t"><thead><tr><th>Shape</th><th>Typical for</th><th>Reason</th></tr></thead><tbody>
<tr><td><b>Skew</b>: low strikes expensive</td><td>stock indices</td><td>fear of crashes, demand for protection</td></tr>
<tr><td><b>Smile</b>: both sides expensive</td><td>currencies</td><td>large moves in both directions possible</td></tr>
<tr><td><b>Reverse skew</b>: high strikes expensive</td><td>some commodities</td><td>fear of shortages</td></tr>
</tbody></table>
<h3>Four reasons for the structure</h3>
<ol><li><b>Volatility does not describe the distribution completely.</b> Skewness and fat tails are translated by the model into higher volatility at the edges.</li><li><b>Expected changes over time</b>: quarterly figures, elections, harvests, tax dates.</li><li><b>Dependence between returns</b>: with trends or reversals long horizons fluctuate differently from short ones.</li><li><b>Risk premiums</b>: they differ depending on which risk an option covers.</li></ol>
<h3>Why are distant index puts so expensive?</h3>
<p>There are two explanations that do not exclude each other. First, the <b>probability</b> of a crash is actually higher than the normal distribution says. Second, sellers demand a <b>high premium</b>, because everybody wants to buy such puts and hardly anybody wants to sell them. Evidence on which portion is larger is mixed. For the buyer the answer matters: in the first case protection is fairly priced, in the second it is expensive.</p>
<h3>Hedging a portfolio with volatility</h3>
<p>Since stocks are short volatility, a long position in volatility reduces the risk of a portfolio. The question is the price. Compare the costs with simpler solutions: fewer stocks, more bonds, trend following. More in <a href="#/caia2rm/hedging">hedging</a>.</p>`],
      ['vf-prac', 'In practice', 'How a volatility position is planned', T`
<ol class="steps">
<li><b>Determine the purpose</b><span class="who">investor</span><p>Earn a premium or buy protection? The two require opposite signs. Mixing them ends with paying for both.</p></li>
<li><b>Measure existing exposure</b><span class="who">risk team</span><p>Stocks, credit, callable bonds and merger arbitrage are already short volatility.</p></li>
<li><b>Compare implied and expected</b><span class="who">analyst</span><p>GARCH forecast, historical range, difference from implied volatility. Is the premium adequate?</p></li>
<li><b>Choose strike and term</b><span class="who">trader</span><p>Look at the surface: where is volatility expensive, where cheap, and for what reason?</p></li>
<li><b>Limit the size</b><span class="who">risk team</span><p>Not by normal volatility but by the loss in a stress scenario: index −20%, volatility +40 points.</p></li>
<li><b>Hedge delta</b><span class="who">trader, daily</span><p>So that the position depends on volatility rather than direction. Lay down in advance when it is adjusted.</p></li>
<li><b>Keep liquidity for margin</b><span class="who">treasury</span><p>Whoever sells volatility must be able to pay in the worst week without selling anything.</p></li>
<li><b>Attribute the result</b><span class="who">monthly</span><p>Separate gamma, theta and vega. Did we earn from the premium, or from an undetected bet on direction?</p></li>
</ol>`],
    ],
    deals: {},
    viz: { vizPrem, vizSame, vizGreek, vizFin, vizGT, vizLong, vizSign, vizProc, vizGarch, vizReg, vizSkew },
    qa: [
      ['Distinguish positive vega from being long volatility and give an example in which they differ.', 'Vega is the partial derivative of the value with respect to implied volatility, other variables held constant; it is positive for every bought simple option. Being long volatility is an empirical statement: the price of the position is positively correlated with the level of volatility. A call on an index deep in the money has a positive vega, but moves like the index, which falls when volatility rises, and is therefore short volatility.', ['partial derivative', 'observed correlation', 'deep in-the-money call']],
      ['Why does the volatility factor have a negative risk premium for the holder of a long position?', 'Long volatility gains in crises, when marginal utility is highest, so it has a negative beta. Investors accept a low or negative expected return for such insurance. Supply and demand reinforce this: there are many hedgers and few who can bear the potentially unlimited losses of a seller. Evidence is that implied volatility mostly exceeds realised volatility.', ['pays in bad times', 'negative beta', 'supply and demand']],
      ['Name three limitations of realised volatility as a measure of dispersion.', 'It says nothing about the shape of the distribution, for example one jump compared with many moderate moves. It does not show whether returns trended or reverted, which also makes it depend on the interval of measurement. And it does not show when the dispersion occurred, early or late, at high or low prices, although this strongly affects the result of option strategies.', ['shape', 'order', 'timing']],
      ['Why can mean reversion of volatility be visible to all and still not be arbitraged away?', 'In the case of an asset, a predictable price decline would be exploited by selling it until it disappeared. Volatility is not an asset; it cannot be bought, held or lent. Only derivatives are tradable, and their prices already contain the expected return to the average plus a risk premium. So predictability of volatility does not mean a predictable excess return.', ['not tradable', 'derivatives', 'expectation priced in']],
      ['Give four reasons why implied volatility differs across strikes and terms.', 'First, distributions with skewness and fat tails cannot be described by one volatility. Second, volatility is expected to change over time, for instance around quarterly results. Third, autocorrelation makes volatility differ with the horizon. Fourth, risk aversion leads to premiums that differ by option, notably for distant index puts.', ['shape', 'timing', 'autocorrelation', 'premium']],
    ],
    probs: [
      ['Vega and gamma (4 points)', 'An option on a share at 80 has three months to expiration, N′(d) = 0.39 and an implied volatility of 22%. Vega per point? Gamma? Change in value if volatility rises to 25%?', [
        ['Vega', T`$$80\cdot 0.39\cdot\sqrt{0.25} = 15.6\ \Rightarrow\ 0.156\ \text{per point}$$`],
        ['Gamma', T`$$\frac{15.6}{0.22\cdot 6400\cdot 0.25} = 0.0443$$`],
        ['Change', T`$$0.156\cdot 3 = +0.47$$`]]],
      ['Gamma against theta (4 points)', 'The same option, delta-hedged, riskless rate zero, 252 trading days. Decay per day? What move of the share covers it?', [
        ['Decay per year', T`$$\frac{80\cdot 0.39\cdot 0.22}{2\cdot 0.5} = 6.86$$`],
        ['Per day', T`$$6.86/252 = 0.0272$$`],
        ['Break-even', T`$$\tfrac12\cdot 0.0443\cdot m^2 = 0.0272\ \Rightarrow\ m = 1.11$$`],
        ['In percent', T`$$1.11/80 = 1.39\% = 22\%/\sqrt{252}$$`]]],
      ['Regimes (5 points)', 'Calm (80% of the time): mean 0.8%, volatility 3% a month. Turmoil (20%): −1.5% and 8%. Mean and volatility of the mixture? The probability of remaining is 95% in calm and 80% in turmoil: how long do the regimes last?', [
        ['Mean', T`$$0.8\cdot 0.8 - 0.2\cdot 1.5 = 0.34\%$$`],
        ['Variance (in %²)', T`$$0.8(9 + 0.64) + 0.2(64 + 2.25) - 0.34^2 = 20.8$$`],
        ['Volatility', T`$$\sqrt{20.8} = 4.57\%$$`],
        ['Duration', T`$$\frac{1}{1 - 0.95} = 20;\quad \frac{1}{1 - 0.80} = 5\ \text{months}$$`],
        ['Check', T`$$\frac{20}{20 + 5} = 80\%$$`]]],
      ['GARCH (4 points)', 'Daily values in %²: ω = 0.02, α = 0.08, β = 0.90. Current variance 1.0, today’s return −4%. Volatility tomorrow (annualised)? Long-term volatility? Half-life?', [
        ['Tomorrow', T`$$0.02 + 0.08\cdot 16 + 0.90 = 2.20$$`],
        ['Annualised', T`$$\sqrt{2.20\cdot 252} = 23.5\%$$`],
        ['Long-term', T`$$\frac{0.02}{0.02} = 1.0\ \Rightarrow\ \sqrt{252} = 15.9\%$$`],
        ['Half-life', T`$$\frac{\ln 0.5}{\ln 0.98} = 34\ \text{days}$$`]]],
      ['Selling a straddle (5 points)', 'Index at 4,000, one month, implied volatility 19%, expected realised volatility 15.5%. Approximate the price of a straddle at the money (0.8 Sσ√T, more precisely 0.798). Expected profit? How often may a crash with a loss of 305 occur before the strategy no longer pays?', [
        ['Price', T`$$0.798\cdot 4000\cdot 0.19\cdot 0.2887 = 175$$`],
        ['Expected payment', T`$$0.798\cdot 4000\cdot 0.155\cdot 0.2887 = 143$$`],
        ['Expected profit without crash', T`$$175 - 143 = 32$$`],
        ['Break-even', T`$$q\cdot 305 = (1 - q)\cdot 32\ \Rightarrow\ q = 9.5\%$$`],
        ['Interpretation', 'A crash in about every tenth month would use up the premium; a crash in every 25th leaves something.']]],
    ],
    vignette: '<p><b>Case.</b> Tomasz Achterberg heads risk management at the Fernhill Pension Fund, which holds 55% stocks. A colleague proposes investing in the <b>Sable Volatility Premium Fund</b>. Every month it sells straddles at the money on a stock index and hedges delta daily. Presentation: “low correlation with stocks, 11% a year, volatility 5%, seven years without a losing year”.</p><p>Current data: index at 5,000, implied volatility of one-month options at the money 16%, of puts with a strike of 90% 27%. GARCH model: α + β = 0.97, long-term volatility 15%. Realised volatility over the past month 9% from daily and 13% from weekly returns. Vega of the fund per 100 million of assets: −0.9 million per point. As an alternative, a second colleague wants to buy calls deep in the money, “because long options are always long volatility”.</p>',
    mcq: [
      ['Implied volatility rises by 25 points. Loss of the fund from vega alone (per 100 million):', ['about 22.5 million', 'about 2.25 million', 'none, since delta is hedged', 'about 0.9 million'], 0, '0.9 · 25, as a first approximation.'],
      ['The actual loss would most likely differ, because:', ['vega and gamma change during large moves', 'vega is always exact', 'calls and puts have different vegas', 'theta becomes negative'], 0, 'Vega describes a small change. In a large movement, gamma losses are added and vega itself changes.'],
      ['The correlation reported by Sable of the fund with stocks probably:', ['understates the relation in a crisis', 'overstates it', 'is constant', 'is negative in a crisis'], 0, 'It was measured over seven quiet years. In a crash volatility rises and shares fall at the same time, so the fund loses with them.'],
      ['For Fernhill the fund mainly means:', ['more of an exposure that stocks already contain', 'a hedge of the stock portfolio', 'a position independent of volatility', 'a bond substitute'], 0, 'Both are short volatility.'],
      ['That weekly returns show a higher volatility than daily ones indicates:', ['positive autocorrelation (trend)', 'reversal', 'an error in calculation', 'constant volatility'], 0, 'Daily movements in the same direction add up over the week. With independent returns both would be equal, with reversal the weekly one would be lower.'],
      ['The daily move at which gamma and theta of a one-month option just balance:', ['1.0%', '1.6%', '0.6%', '4.6%'], 0, '16% / √252.'],
      ['The high volatility of the puts with a strike of 90% is best called:', ['skew', 'contango', 'theta', 'a regime change'], 0, 'Options with different strike prices have different implied volatilities. Contango describes different maturities.'],
      ['It may be explained by:', ['a higher probability of crashes and by a risk premium', 'an arbitrage opportunity', 'the lower vega of puts', 'the riskless rate'], 0, 'Crashes are more frequent than under a normal distribution, and many investors want precisely this protection and pay for it.'],
      ['The half-life of a volatility shock in the GARCH model is about:', ['23 days', '97 days', '3 days', '250 days'], 0, 'ln 0.5 / ln 0.97 = 22.8.'],
      ['The second colleague’s statement is:', ['wrong: such calls behave like the index and are short volatility', 'right, since vega is positive', 'right only for puts deep in the money', 'wrong, because their vega is negative'], 0, 'With a delta near one, the call falls along with the index in a crash, just when volatility rises. Vega is tiny here.'],
      ['Which position would really offset Fernhill’s exposure in a crisis?', ['long puts or long volatility futures', 'short straddles', 'calls deep in the money', 'short puts'], 0, 'They gain when shares fall and volatility rises. All others are short volatility or long the market.'],
      ['The cost of this protection on average is:', ['a negative risk premium', 'zero', 'the riskless rate', 'the management fee only'], 0, 'Insurance costs more than it pays on average. This is why one buys only as much of it as is necessary.'],
    ],
    sum: {
      formulas: [['vega', T`$S N'(d)\sqrt T$`, 'per point: divide by 100'], ['gamma', T`$\dfrac{\nu}{\sigma S^2 T}$`, 'same sign as vega'], ['theta', T`$-\dfrac{S N'(d)\sigma}{2\sqrt T}$`, 'riskless rate zero'], ['break-even daily move', T`$\sigma/\sqrt{252}$`, 'delta-hedged'], ['GARCH', T`$\omega + \alpha r^2 + \beta\sigma^2$`, T`half-life $\ln 0.5/\ln(\alpha+\beta)$`], ['duration of a regime', T`$1/(1-q)$`, 'q: probability of staying']],
      mistakes: [['Implied volatility = forecast.', 'Forecast plus premium.'], ['Bought option = long volatility.', 'Not for index calls deep in the money.'], ['Vega holds for a jump.', 'Only a tangent.'], ['Volatility returns to its average, so sell when it is high.', 'Already in the price.']],
      terms: [['volatility skew', 'implied volatility depends on the strike, mostly falling'], ['volatility surface', 'implied volatility by strike and term'], ['jump risk', 'risk of sudden change that cannot be hedged continuously'], ['regime', 'state of the market with its own distribution'], ['leverage effect', 'falling prices raise debt ratio and volatility'], ['volatility clustering', 'turbulent days follow turbulent days']],
      goals: [['Measures', '<a href="#vf-meas">Part 1</a>, T3'], ['Vega, gamma, theta', '<a href="#vf-greek">Part 2</a>, T1, P1–P2'], ['Models and premium', '<a href="#vf-mod">Part 3</a>, T2, T4, P3–P5'], ['Implied volatility structure', '<a href="#vf-surf">Part 4</a>, T5']],
      note: 'Option basics: <a href="#/cfa2der/claims">Valuation of Contingent Claims</a>, <a href="#/cfa3der/options">Options Strategies</a>. Next: <a href="#/caia2vc/products">Volatility, Correlation, Dispersion</a>.',
    },
    defs: { nu: ['Vega', 'change in value per unit of volatility'], g: ['Gamma', 'curvature'], th: ['Theta', 'time decay per year'], S: ['Price of the underlying', ''], T: ['Time to expiration in years', ''], s: ['Volatility', ''], Nd: ['Density of the normal distribution at d', ''], p: ['Value of the option', ''], sr: ['Realised volatility', ''], si: ['Implied volatility', ''], ka: ['Speed of return to the average', ''], sb: ['Long-term average volatility', ''], de: ['Size of the diffusion', ''], ph: ['Size of a jump', ''], om: ['Constant of the GARCH model', ''], al: ['Weight of the last squared return', ''], be: ['Weight of the last variance', ''], q: ['Probability of staying in the regime', ''] },
    symbols: [[T`\nu`, 'nu'], [T`\gamma`, 'g'], [T`\theta`, 'th'], ['S', 'S'], ['T', 'T'], [T`\sigma`, 's'], [`N'(d)`, 'Nd'], ['p', 'p'], [T`\sigma_{\text{real}}`, 'sr'], [T`\sigma_{\text{impl}}`, 'si'], [T`\kappa`, 'ka'], [T`\bar\sigma`, 'sb'], [T`\delta`, 'de'], [T`\phi`, 'ph'], [T`\omega`, 'om'], [T`\alpha`, 'al'], [T`\beta`, 'be'], ['q', 'q']],
    terms: [['straddle', 'Call and put with the same strike and term.'], ['put-call parity', 'Call minus put equals share minus present value of the strike.'], ['fat tails', 'Extreme events more frequent than with a normal distribution.'], ['autocorrelation', 'Correlation of a series with its own past.'], ['merger arbitrage', 'Buying takeover targets and hedging with the buyer’s shares.'], ['marginal utility', 'Value of an additional unit of money.'], ['kurtosis', 'Measure of how heavy the tails are.']],
  });
})();
