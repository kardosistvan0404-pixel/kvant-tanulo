/* CFA Level III pathway · Portfolio Management · Yield Curve Strategies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, normCdf, normPdf, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h2 = sp(p2), bp = v => sp(n0)(v * 1e4) + ' bp', b0 = v => n0(v * 1e4) + ' bp';
  const B = { 2: [1.9, 5, 0.03], 10: [8.4, 82, 0.039], 30: [18.5, 460, 0.043] };
  const chg = (k, d) => -B[k][0] * d + 0.5 * B[k][1] * d * d;
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  function vizShape(root) {
    const f = frame(root, 'Level, slope, curvature', 'Every movement of the curve can be put together from these three. Before: 2 years 3.0%, 10 years 3.9%, 30 years 4.3%.');
    const l = slider(f.ctr, { label: 'Level', min: -0.015, max: 0.015, step: 0.001, value: 0.003, format: bp }, upd);
    const s = slider(f.ctr, { label: 'Slope (30y − 2y)', min: -0.015, max: 0.015, step: 0.001, value: 0.005, format: bp }, upd);
    const c = slider(f.ctr, { label: 'Curvature (butterfly spread)', min: -0.015, max: 0.015, step: 0.001, value: 0, format: bp }, upd);
    function upd() {
      const a = l.value - s.value / 2 - c.value / 4, m = l.value + c.value / 4, z = l.value + s.value / 2 - c.value / 4, y = [0.03, 0.039, 0.043], q = [y[0] + a, y[1] + m, y[2] + z];
      const L = (t, v) => { const x = Math.log(t), X = [2, 10, 30].map(Math.log); return v[0] * (x - X[1]) * (x - X[2]) / ((X[0] - X[1]) * (X[0] - X[2])) + v[1] * (x - X[0]) * (x - X[2]) / ((X[1] - X[0]) * (X[1] - X[2])) + v[2] * (x - X[0]) * (x - X[1]) / ((X[2] - X[0]) * (X[2] - X[1])); }, X = linspace(2, 30, 70), all = X.map(t => L(t, q));
      draw(f.plot, { height: 210, x: { domain: [0, 31], label: 'Maturity, years', format: n0 }, y: { domain: [Math.min(0.025, ...all) - 0.002, Math.max(0.047, ...all) + 0.002], label: 'Yield', format: p1 }, legend: [{ label: 'before', color: MUTED }, { label: 'after', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, L(t, y)]), color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: X.map((t, i) => [t, all[i]]), color: C1, width: 3 }, { type: 'points', data: [[2, q[0]], [10, q[1]], [30, q[2]]], color: C3, r: 5 }] });
      const n = s.value === 0 ? (l.value === 0 ? 'no change of level or slope' : 'parallel shift') : (l.value < 0 ? 'bull ' : l.value > 0 ? 'bear ' : '') + (s.value > 0 ? 'steepener' : 'flattener');
      f.out.innerHTML = `<span><b>${n}</b></span><span>Slope: <b>${b0(q[2] - q[0])}</b></span><span>Butterfly spread: <b>${b0(2 * q[1] - q[0] - q[2])}</b></span>`;
      explain(f.calc, [
        ['Changes of the three yields (bp):', T`${F(a * 1e4, 0)};\quad ${F(m * 1e4, 0)};\quad ${F(z * 1e4, 0)}`],
        ['Slope:', T`${P(q[2], 2)} - ${P(q[0], 2)} = ${P(q[2] - q[0], 2)}`],
        ['Butterfly spread = −short + 2 · medium − long:', T`\begin{aligned}&-${P(q[0], 2)} + 2\cdot ${P(q[1], 2)} - ${P(q[2], 2)}\\ &= ${P(2 * q[1] - q[0] - q[2], 2)}\end{aligned}`],
        [c.value > 0 ? 'Curvature grows: the middle “frowns”. This is called a negative butterfly.' : c.value < 0 ? 'Curvature falls: the wings rise relative to the middle. This is a positive butterfly.' : 'By far the largest part of price changes is explained by the level, then come slope and curvature.', null],
      ]);
    }
    upd();
  }

  function vizBar(root) {
    const f = frame(root, 'Bullet against barbell', 'Bullet: 10-year bond. Barbell: 2 and 30 years with the same duration. The barbell yields a little less.');
    const d = slider(f.ctr, { label: 'Parallel shift', min: -0.02, max: 0.02, step: 0.001, value: 0.01, format: bp }, upd);
    const g = slider(f.ctr, { label: 'Yield given up a year', min: 0, max: 0.01, step: 0.0005, value: 0.002, format: b0 }, upd);
    const w = (8.4 - 1.9) / (18.5 - 1.9), cv = (1 - w) * 5 + w * 460;
    function upd() {
      const a = x => -8.4 * x + 41 * x * x, b = x => -8.4 * x + cv / 2 * x * x - g.value, X = linspace(-0.02, 0.02, 60), be = Math.sqrt(2 * g.value / (cv - 82));
      draw(f.plot, { height: 200, x: { domain: [-0.02, 0.02], label: 'Parallel shift', format: bp }, y: { domain: [-0.011, 0.022], label: 'Barbell − bullet', format: p1 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, b(x) - a(x)]), color: C1, width: 3 }, { type: 'points', data: [[d.value, b(d.value) - a(d.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Bullet: <b>${h2(a(d.value))}</b></span><span>Barbell: <b>${h2(b(d.value))}</b></span><span>Break-even: <b>±${b0(be)}</b></span>`;
      explain(f.calc, [
        ['Share of the 30-year bond:', T`\frac{8.4 - 1.9}{18.5 - 1.9} = ${P(w, 1)}`],
        ['Convexity of the barbell; that of the bullet is 82:', T`${F(1 - w, 3)}\cdot 5 + ${F(w, 3)}\cdot 460 = ${F(cv, 1)}`],
        ['Difference:', T`\begin{aligned}&\tfrac{1}{2}(${F(cv, 1)} - 82)\cdot ${F(Math.abs(d.value), 3)}^2 - ${P(g.value, 2)}\\ &= ${P(b(d.value) - a(d.value), 2)}\end{aligned}`],
        ['Convexity pays only if yields move much. In a quiet year one pays for it in vain.', null],
      ]);
    }
    upd();
  }

  function vizRoll(root) {
    const f = frame(root, 'If the curve does not change: ride it', 'One-year return of zero-coupon bonds on an unchanged curve.');
    const s = slider(f.ctr, { label: 'Slope, 1 to 20 years', min: -0.02, max: 0.04, step: 0.0025, value: 0.02, format: bp }, upd);
    const n = slider(f.ctr, { label: 'Maturity bought', min: 2, max: 20, step: 1, value: 7, format: n0 }, upd);
    const L = slider(f.ctr, { label: 'Leverage with repo', min: 1, max: 5, step: 0.5, value: 1, format: v => n1(v) + '×' }, upd);
    function upd() {
      const y = t => 0.03 + s.value * (1 - Math.exp(-(t - 1) / 5)) / (1 - Math.exp(-19 / 5)), R = m => (1 + y(m)) ** m / (1 + y(m - 1)) ** (m - 1) - 1, X = Array.from({ length: 19 }, (_, i) => i + 2), N = n.value, r = R(N), rp = 0.03, lev = r + (L.value - 1) * (r - rp), Y = X.flatMap(m => [y(m), R(m)]);
      draw(f.plot, { height: 210, x: { domain: [1, 20], label: 'Maturity, years', format: n0 }, y: { domain: [Math.min(...Y) - 0.005, Math.max(...Y) + 0.005], label: 'A year', format: p1 }, legend: [{ label: 'yield', color: MUTED }, { label: 'one-year return', color: C1 }], series: [{ type: 'line', data: X.map(m => [m, y(m)]), color: MUTED, width: 2 }, { type: 'line', data: X.map(m => [m, R(m)]), color: C1, width: 3 }, { type: 'points', data: [[N, r]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Yield: <b>${p2(y(N))}</b></span><span>Return with rolldown: <b>${p2(r)}</b></span><span>With leverage: <b>${p2(lev)}</b></span>`;
      explain(f.calc, [
        ['Price today and after a year:', T`\begin{aligned}&\frac{100}{(${F(1 + y(N), 4)})^{${N}}} = ${F(100 / (1 + y(N)) ** N, 2)}\\ &\frac{100}{(${F(1 + y(N - 1), 4)})^{${N - 1}}} = ${F(100 / (1 + y(N - 1)) ** (N - 1), 2)}\end{aligned}`],
        ['Of the return, carry is the yield; the rest is rolldown:', T`${P(r, 2)} - ${P(y(N), 2)} = ${P(r - y(N), 2)}`],
        ['With repo at 3%:', T`${P(r, 2)} + ${F(L.value - 1, 1)}\cdot(${P(r, 2)} - 3\%) = ${P(lev, 2)}`],
        ['The one-year return equals the forward rate. So the bet is that today’s forward rates will not come true.', null],
      ]);
    }
    upd();
  }

  const vizView = root => caseLab(root, 'What is the view, and what position fits it?', '', [
    ['The central bank cuts quickly in a recession; long yields fall only a little.', 0, '', 'Bull steepener: long duration in the short maturities.', ['Long at the short end, net long duration', 'Long at the long end, net long duration', 'Short at the short end, net short duration']],
    ['Panic: investors flee into long government bonds, short rates stay.', 1, '', 'Bull flattener.', ['Long at the short end only', 'Long at the long end, net long duration', 'Short at the long end']],
    ['Inflation expectations grow, the central bank is late.', 2, '', 'Bear steepener: long yields rise more.', ['Long at the long end', 'Short at the short end only', 'Short at the long end, net short duration']],
    ['The central bank starts a series of rises.', 0, '', 'Bear flattener.', ['Short at the short end, net short duration', 'Long at the short end', 'Long duration everywhere']],
    ['Medium yields will rise relative to both ends, the level does not change.', 1, '', 'Negative butterfly.', ['Long the body, short the wings', 'Short the body, long the wings', 'Long the body only']],
    ['The upward-sloping curve will remain exactly like this for a year.', 2, '', 'Carry and rolldown.', ['Barbell for convexity', 'Pay fixed in a swap', 'Longer maturities, repo or receive-fixed swap']],
  ], ['', '', '']);

  function vizSteep(root) {
    const f = frame(root, 'Duration-neutral steepener', 'Long 100 million of 2-year bonds, short 30-year bonds with the same BPV.');
    const a = slider(f.ctr, { label: '2-year yield changes', min: -0.01, max: 0.01, step: 0.0005, value: -0.002, format: bp }, upd);
    const b = slider(f.ctr, { label: '30-year yield changes', min: -0.01, max: 0.01, step: 0.0005, value: 0.002, format: bp }, upd);
    const h = slider(f.ctr, { label: 'Size of the short leg against neutral', min: 0, max: 1.5, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      const M = 100 * 1.9 / 18.5 * h.value, x = 100 * chg(2, a.value), y = -M * chg(30, b.value), k = 25 / Math.max(1, Math.abs(x), Math.abs(y), Math.abs(x + y)) * 1.9;
      f.plot.innerHTML = bars([{ label: 'Long 2 years', color: C1, ...mid(x, k), text: sp(n2)(x) }, { label: 'Short 30 years', color: C2, ...mid(y, k), text: sp(n2)(y) }, { label: 'Together', color: C3, ...mid(x + y, k), text: sp(n2)(x + y) }]);
      f.out.innerHTML = `<span>Short position: <b>${n2(M)} million</b></span><span>Profit: <b>${sp(n2)(x + y)} million</b></span><span>Net duration: <b>${h.value === 1 ? 'zero' : h.value < 1 ? 'long (bullish)' : 'short (bearish)'}</b></span>`;
      explain(f.calc, [
        ['Size of the short leg:', T`${F(h.value, 2)}\cdot 100\cdot\frac{1.9}{18.5} = ${F(M, 2)}`],
        ['2 years:', T`\begin{aligned}&100(-1.9\cdot ${FP(a.value, 4)} + \tfrac{5}{2}\cdot ${FP(a.value, 4)}^2)\\ &= ${F(x, 2)}\end{aligned}`],
        ['30 years, short:', T`\begin{aligned}&-${F(M, 2)}(-18.5\cdot ${FP(b.value, 4)} + \tfrac{460}{2}\cdot ${FP(b.value, 4)}^2)\\ &= ${F(y, 2)}\end{aligned}`],
        ['If both yields change equally, the two legs almost cancel: only the slope is played.', null],
      ]);
    }
    upd();
  }

  function vizFly(root) {
    const f = frame(root, 'Butterfly: the body against the wings', 'Body: 100 million of 10-year bonds. Wings: 2 and 30 years, equal market values, together with the same BPV.');
    const s = slider(f.ctr, { label: 'Position', min: 0, max: 1, step: 1, value: 0, format: v => v ? 'short body, long wings' : 'long body, short wings' }, upd);
    const a = slider(f.ctr, { label: '2 years', min: -0.01, max: 0.01, step: 0.0005, value: 0.001, format: bp }, upd);
    const b = slider(f.ctr, { label: '10 years', min: -0.01, max: 0.01, step: 0.0005, value: -0.001, format: bp }, upd);
    const c = slider(f.ctr, { label: '30 years', min: -0.01, max: 0.01, step: 0.0005, value: 0.001, format: bp }, upd);
    function upd() {
      const W = 100 * 8.4 / (1.9 + 18.5), q = s.value ? -1 : 1, v = [-q * W * chg(2, a.value), q * 100 * chg(10, b.value), -q * W * chg(30, c.value)], S = v[0] + v[1] + v[2], k = 48 / Math.max(1, ...v.map(Math.abs), Math.abs(S)), d = 2 * b.value - a.value - c.value;
      f.plot.innerHTML = bars([...['2 years', '10 years', '30 years'].map((n, i) => ({ label: n, color: i === 1 ? C1 : C2, ...mid(v[i], k), text: sp(n2)(v[i]) })), { label: 'Together', color: C3, ...mid(S, k), text: sp(n2)(S) }]);
      f.out.innerHTML = `<span>Butterfly spread changes by <b>${bp(d)}</b></span><span>Profit: <b>${sp(n2)(S)} million</b></span>`;
      explain(f.calc, [
        ['Each wing:', T`100\cdot\frac{8.4}{1.9 + 18.5} = ${F(W, 2)}`],
        ['Price changes of 2, 10 and 30 years:', T`${P(chg(2, a.value), 2)};\quad ${P(chg(10, b.value), 2)};\quad ${P(chg(30, c.value), 2)}`],
        ['Together:', T`${F(v[0], 2)} + ${FP(v[1], 2)} + ${FP(v[2], 2)} = ${F(S, 2)}`],
        [s.value ? 'Long wings: long convexity too. Large parallel moves help.' : 'Short wings: short convexity. Even with a good view, a large parallel move hurts.', null],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'What volatility does to callable and putable bonds', '10-year bond, coupon 5%. The option may be exercised at 100. Simplified model: one exercise date in two years.');
    const v = slider(f.ctr, { label: 'Yield volatility a year', min: 0.002, max: 0.025, step: 0.001, value: 0.01, format: b0 }, upd);
    const y = slider(f.ctr, { label: 'Yield', min: 0.02, max: 0.09, step: 0.0025, value: 0.045, format: p2 }, upd);
    const pr = x => { let s = 0; for (let t = 1; t <= 10; t++) s += 5 / (1 + x) ** t; return s + 100 / (1 + x) ** 10; };
    function opt(x, call) { const S = pr(x), D = (pr(x - 1e-4) - pr(x + 1e-4)) / 2e-4, sd = v.value * Math.sqrt(2) * D, d = (S - 100) / sd; return call ? (S - 100) * normCdf(d) + sd * normPdf(d) : (100 - S) * normCdf(-d) + sd * normPdf(d); }
    function upd() {
      const g = [x => pr(x), x => pr(x) - opt(x, true), x => pr(x) + opt(x, false)], X = linspace(0.02, 0.09, 60), N = ['option-free', 'callable', 'putable'], cl = [MUTED, C2, C3], e = 0.0025, D = g.map(q => (q(y.value - e) - q(y.value + e)) / (2 * e * q(y.value))), C = g.map(q => (q(y.value - e) + q(y.value + e) - 2 * q(y.value)) / (e * e * q(y.value)));
      draw(f.plot, { height: 210, x: { domain: [0.02, 0.09], label: 'Yield', format: p0 }, y: { domain: [70, 130], label: 'Price', format: n0 }, legend: N.map((n, i) => ({ label: n, color: cl[i] })), series: [{ type: 'vline', value: y.value, color: MUTED }, ...g.map((q, i) => ({ type: 'line', data: X.map(x => [x, q(x)]), color: cl[i], width: i ? 3 : 2, dash: i ? undefined : '5 4' }))] });
      f.out.innerHTML = N.map((n, i) => `<span>${n}: <b>${n2(g[i](y.value))}</b>, eff. duration ${n1(D[i])}, convexity ${n0(C[i])}</span>`).join('');
      explain(f.calc, [
        ['Callable = option-free − call:', T`${F(pr(y.value), 2)} - ${F(opt(y.value, true), 2)} = ${F(g[1](y.value), 2)}`],
        ['Putable = option-free + put:', T`${F(pr(y.value), 2)} + ${F(opt(y.value, false), 2)} = ${F(g[2](y.value), 2)}`],
        ['Effective duration of the callable, with a step of 25 bp:', T`\frac{${F(g[1](y.value - e), 2)} - ${F(g[1](y.value + e), 2)}}{2\cdot 0.0025\cdot ${F(g[1](y.value), 2)}} = ${F(D[1], 2)}`],
        ['Volatility increases both options: the callable owner sold one, the putable owner bought one. Both options shorten duration.', null],
      ]);
    }
    upd();
  }

  function vizKrd(root) {
    const f = frame(root, 'What does the manager believe? Read it from key rate durations', 'Zero-coupon bonds with durations 1.9, 9.6 and 28.8. Benchmark: a third each.');
    const a = slider(f.ctr, { label: 'Weight of 2 years', min: -1, max: 2, step: 0.05, value: 1.1, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Weight of 10 years', min: -1, max: 2, step: 0.05, value: -0.4, format: p0 }, upd);
    function upd() {
      const D = [1.9, 9.6, 28.8], w = [a.value, b.value, 1 - a.value - b.value], K = w.map((x, i) => x * D[i]), Q = D.map(x => x / 3), A = K.map((x, i) => x - Q[i]), S = A.reduce((x, y) => x + y, 0);
      f.plot.innerHTML = table(['Maturity', 'Weight', 'Portfolio', 'Benchmark', 'Active'], ['2 years', '10 years', '30 years'].map((n, i) => [n, p0(w[i]), n2(K[i]), n2(Q[i]), sp(n2)(A[i])]).concat([['Together', p0(1), n2(K[0] + K[1] + K[2]), n2(Q[0] + Q[1] + Q[2]), sp(n2)(S)]]), [3]) + bars(['2 years', '10 years', '30 years'].map((n, i) => ({ label: n, color: A[i] < 0 ? C2 : C3, ...mid(A[i], 1.2), text: sp(n2)(A[i]) })));
      const lv = Math.abs(S) < 0.15 ? 'no view of the level' : S < 0 ? 'yields rise (bearish)' : 'yields fall (bullish)', sl = Math.abs(A[0] - A[2]) < 0.15 ? 'no view of the slope' : A[0] > A[2] ? 'curve steepens' : 'curve flattens', cu = A[1] < Math.min(A[0], A[2]) ? 'medium yields rise most (negative butterfly)' : A[1] > Math.max(A[0], A[2]) ? 'medium yields fall most (positive butterfly)' : 'no pure view of curvature';
      f.out.innerHTML = `<span><b>${lv}</b></span><span><b>${sl}</b></span><span><b>${cu}</b></span>`;
      explain(f.calc, [
        ['Key rate duration of a zero = weight · duration:', T`${F(w[1], 2)}\cdot 9.6 = ${F(K[1], 2)}`],
        ['Benchmark:', T`9.6/3 = ${F(Q[1], 2)}`],
        ['Active:', T`${F(K[1], 2)} - ${F(Q[1], 2)} = ${F(A[1], 2)}`],
        ['The sum tells the view of the level, the pattern tells the view of slope and curvature. A positive value means: he expects that yield to fall.', null],
      ]);
    }
    upd();
  }

  function vizFx(root) {
    const f = frame(root, 'Carry between two currencies', 'We borrow in the home currency, and invest in the foreign one for a year.');
    const a = slider(f.ctr, { label: 'Home interest', min: 0, max: 0.08, step: 0.0025, value: 0.0125, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Foreign interest', min: 0, max: 0.12, step: 0.0025, value: 0.0575, format: p2 }, upd);
    const x = slider(f.ctr, { label: 'Foreign currency changes', min: -0.2, max: 0.15, step: 0.005, value: -0.03, format: h1 }, upd);
    const h = slider(f.ctr, { label: 'Hedged with a forward', min: 0, max: 1, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const fw = (1 + a.value) / (1 + b.value) - 1, g = z => (1 + b.value) * (1 + h.value * fw + (1 - h.value) * z) - 1 - a.value, X = linspace(-0.2, 0.15, 40);
      draw(f.plot, { height: 200, x: { domain: [-0.2, 0.15], label: 'Change of the foreign currency', format: p0 }, y: { domain: [-0.27, 0.27], label: 'Result', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: fw, color: MUTED }, { type: 'line', data: X.map(z => [z, g(z)]), color: C1, width: 3 }, { type: 'points', data: [[x.value, g(x.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Result: <b>${h2(g(x.value))}</b></span><span>Break-even: <b>${h2(fw)}</b></span><span>Forward premium of the foreign currency: <b>${h2(fw)}</b></span>`;
      explain(f.calc, [
        ['Without hedge:', T`(1 + ${P(b.value, 2)})(1 + ${PP(x.value, 1)}) - 1 - ${P(a.value, 2)} = ${P((1 + b.value) * (1 + x.value) - 1 - a.value, 2)}`],
        ['The change that eats up the whole advantage, equal to the forward premium:', T`\frac{${F(1 + a.value, 4)}}{${F(1 + b.value, 4)}} - 1 = ${P(fw, 2)}`],
        ['With this hedge:', T`${P(g(x.value), 2)}`],
        ['A fully hedged carry earns zero (covered parity). Unhedged it earned something on average in the past, with rare, very large losses.', null],
      ]);
    }
    upd();
  }

  function vizExp(root) {
    const f = frame(root, 'Expected return of a curve strategy, step by step', 'Zero-coupon bonds abroad. Bullet: 5 years. Barbell: 2 and 8 years.');
    const y = slider(f.ctr, { label: 'Yield change expected', min: -0.02, max: 0.02, step: 0.0025, value: -0.0025, format: bp }, upd);
    const r = slider(f.ctr, { label: 'Rolldown of the bullet', min: -0.01, max: 0.04, step: 0.001, value: 0.022, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Rolldown of the barbell', min: -0.01, max: 0.04, step: 0.001, value: 0.019, format: p1 }, upd);
    const x = slider(f.ctr, { label: 'Foreign currency changes', min: -0.1, max: 0.1, step: 0.005, value: -0.01, format: h1 }, upd);
    function upd() {
      const G = [[r.value, 3.9, 20], [q.value, 3.9, 34]].map(([a, D, C]) => { const p = -D * y.value + C / 2 * y.value ** 2; return [a, p, (1 + a + p) * (1 + x.value) - 1]; });
      f.plot.innerHTML = table(['Component', 'Bullet', 'Barbell'], [['Coupon', p2(0), p2(0)], ['Rolldown (carry)', h2(G[0][0]), h2(G[1][0])], ['Change of the yield', h2(G[0][1]), h2(G[1][1])], ['Currency', h2(x.value), h2(x.value)], ['Expected return', h2(G[0][2]), h2(G[1][2])]], [4]);
      f.out.innerHTML = `<span>Difference: <b>${bp(G[0][2] - G[1][2])}</b> for the bullet</span>`;
      explain(f.calc, [
        ['Bullet: duration at the horizon 3.9, convexity 20.', T`-3.9\cdot ${FP(y.value, 4)} + 10\cdot ${FP(y.value, 4)}^2 = ${P(G[0][1], 2)}`],
        ['Together with currency:', T`(1 + ${P(G[0][0], 1)} + ${PP(G[0][1], 2)})(1 + ${PP(x.value, 1)}) - 1 = ${P(G[0][2], 2)}`],
        ['Barbell: duration the same, convexity 34:', T`${P(G[1][2], 2)}`],
        ['The yield change is multiplied by the duration at the end of the horizon, since the rolldown part has already been counted.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3pm/curve', level: 'III',
    kicker: 'CFA Level III pathway · Portfolio Management',
    title: 'Yield Curve Strategies',
    lead: 'The yield curve moves all the time, but it can move in only three ways: up or down, steeper or flatter, more or less curved. For each there is a trade. And if somebody believes that nothing will happen, there is a trade for that, too.',
    tex: T`\%\Delta P \approx \htmlClass{c-prem}{-D\,\Delta y} + \htmlClass{c-beta}{\tfrac{1}{2}C(\Delta y)^2}`,
    legend: [['c-prem', 'duration: view of the direction'], ['c-beta', 'convexity: view of the size']],
    story: [
      ['yc-move', '<path d="M12 48 C34 26 66 18 108 14" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 56 C34 44 66 24 108 6" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'How it moves', 'Level, slope, curvature'],
      ['yc-stat', '<path d="M14 14 C40 18 70 30 106 52" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="48" cy="17" r="8" fill="var(--hero-accent)"/>', 'If it stays', 'Riding, carry, repo'],
      ['yc-view', '<circle cx="60" cy="40" r="9" fill="var(--hero-accent)"/><path d="M50 34 C36 6 14 10 14 24 C14 38 36 40 50 40 M70 34 C84 6 106 10 106 24 C106 38 84 40 70 40" fill="none" stroke="currentColor" stroke-width="4"/>', 'If it changes', 'Steepener, butterfly, options'],
      ['yc-cur', '<circle cx="36" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="84" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M52 32 H68" stroke="currentColor" stroke-width="4"/>', 'Other currencies', 'Carry, hedge, expected return'],
    ],
    secs: [
      ['yc-theory', 'Theory', 'Theory: three movements, one opinion', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Yield curve</b><p>Yields of government bonds by maturity.</p></div>
<div><b>Slope</b><p>Long yield minus short yield, e.g. “2s30s”.</p></div>
<div><b>Butterfly spread</b><p>−short + 2 · medium − long yield.</p></div>
<div><b>Bullet</b><p>All money near one maturity.</p></div>
<div><b>Barbell</b><p>Short and long bonds, nothing in between.</p></div>
<div><b>Carry</b><p>Income of the position minus its financing.</p></div>
<div><b>Rolldown</b><p>Price gain while a bond moves on a rising curve towards shorter maturities.</p></div>
<div><b>Key rate duration</b><p>Sensitivity to one point of the curve.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1991 <b>Robert Litterman</b> and <b>José Scheinkman</b> examined with statistics how American yields move together. Three common factors explained nearly everything: level, slope and curvature, the first one by itself most of it. Since then traders all over the world think in these three words. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The curve already contains the market’s expectations as forward rates. So a view brings excess return only if it <b>differs from the forward rates</b>. Even “nothing will change” is a strong opinion: the forward curve says something else.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. No credit risk.</b> Here only government yields move; spreads are the subject of the next chapter.</p>
<p><b>2. Duration and convexity describe price well.</b> For very large moves and for bonds with options effective measures are needed.</p>
<p><b>3. Short selling and financing are possible.</b> In reality repo costs money, and may disappear in crises.</p>
<p><b>4. The published curve is true.</b> It is partly interpolated, and new “on-the-run” bonds have special prices.</p>
</div>`],
      ['yc-move', 'How it moves', 'Movements of the curve, and the value of convexity', T`
<viz shape>
<viz bar>
<table class="t"><tr><th></th><th>Bullet</th><th>Barbell</th></tr>
<tr><td>Convexity at the same duration</td><td>lower</td><td>higher</td></tr>
<tr><td>Good if</td><td>the curve steepens, or little happens</td><td>the curve flattens, or volatility is large</td></tr></table>`],
      ['yc-stat', 'If it stays', 'If the curve stays as it is', T`
<viz roll>
<table class="t"><tr><th>Strategy</th><th>Source of return</th><th>Danger</th></tr>
<tr><td>Buy and hold, longer than the benchmark</td><td>higher coupon</td><td>rising yields</td></tr>
<tr><td>Riding the curve</td><td>coupon + rolldown</td><td>the steep part flattens or rises</td></tr>
<tr><td>Repo carry</td><td>long yield − repo rate</td><td>leverage, rise of short rates</td></tr>
<tr><td>Long futures</td><td>exposure for little capital</td><td>daily margin</td></tr>
<tr><td>Receive-fixed swap</td><td>fixed − floating</td><td>rise of the swap rate, collateral</td></tr></table>`],
      ['yc-view', 'If it changes', 'If the curve changes: level, slope, curvature, volatility', T`
<p>View of the <b>level</b>: longer duration if a fall is expected, shorter if a rise. Instruments: bonds, futures, swaps ($NP = \Delta BPV / BPV_{swap}$).</p>
<viz view>
<viz steep>
<viz fly>
<viz opt>
<table class="t"><tr><th>Lengthens duration</th><th>Shortens duration</th></tr>
<tr><td>call on a bond or bond future</td><td>put on a bond or bond future</td></tr>
<tr><td>receiver swaption</td><td>payer swaption</td></tr>
<tr><td>receive-fixed swap, long futures</td><td>pay-fixed swap, short futures</td></tr></table>
<viz krd>`],
      ['yc-cur', 'Other currencies', 'Curves of several currencies and expected return', T`
<p>$1 + R_{DC} = (1 + R_{FC})(1 + R_{FX})$, where the exchange rate is quoted as home currency per foreign unit. With a hedge covered interest parity gives back the home rate; $F = S\left(\dfrac{1 + r_{DC}}{1 + r_{FC}}\right)^T$.</p>
<viz fx>
<deal ccs>
<p>If only one part of the hedge is made, a view remains: for example without the swap from fixed to floating the investor keeps foreign duration. General rule: receive fixed where yields are expected to fall, pay fixed where they are expected to rise.</p>
<viz exp>`],
      ['yc-prac', 'In practice', 'How is it done in practice? A steepener from idea to exit', T`
<ol class="steps">
<li><b>Opinion</b><span class="who">economist</span><p>The central bank will cut 100 bp in a year; forwards show only 50.</p></li>
<li><b>Curve</b><p>2s30s is 130 bp; in earlier cycles it rose to 200.</p></li>
<li><b>Position</b><span class="who">manager</span><p>Long 2-year, short 30-year futures, equal BPV: 40,000 each.</p></li>
<li><b>Carry</b><p>The position costs 0.8 bp a month: time works against us.</p></li>
<li><b>Risk</b><p>If the curve flattens by 25 bp: −1 million. That is the stop.</p></li>
<li><b>Approval</b><span class="who">risk control</span><p>Key rate durations are within limits.</p></li>
<li><b>Watching</b><p>BPV drifts apart as yields change: rebalance.</p></li>
<li><b>Exit</b><p>Half at 170 bp, the rest at 200 or after a year.</p></li>
</ol>`],
    ],
    deals: {
      ccs: { w: 740, h: 190, aria: 'Foreign bond hedged with a fixed-for-fixed cross-currency swap', nodes: { B: { x: 100, y: 95, label: 'US bond', sub: 'fixed USD', kind: 'mkt', w: 130 }, I: { x: 370, y: 95, label: 'European investor', kind: 'me', w: 160 }, D: { x: 645, y: 95, label: 'Swap dealer', kind: 'bank', w: 130 } }, edges: [{ from: 'B', to: 'I', label: 'USD coupon', color: 'c1' }, { from: 'I', to: 'D', label: 'USD fixed', color: 'c1', lane: 1 }, { from: 'D', to: 'I', label: 'EUR fixed', color: 'c3', lane: 1 }], caption: 'The dollars only pass through; what remains is a euro bond. At the start and the end the principals are exchanged, too. The swap can be split into three: two interest rate swaps and a basis swap.' },
    },
    viz: { shape: vizShape, bar: vizBar, roll: vizRoll, view: vizView, steep: vizSteep, fly: vizFly, opt: vizOpt, krd: vizKrd, fx: vizFx, exp: vizExp },
    qa: [
      ['Why does the assumption “the curve does not change” bring excess return?', 'On a rising curve forward rates lie above today’s yields: the market price already contains a rise. If the curve stays, bonds yield more than cash: the higher coupon, and the price gain while the bond moves towards lower yields. The return is thus a reward for the forecast in the forward rates not coming true, and for bearing this risk.', ['forward rates', 'carry + rolldown', 'risk']],
      ['When is a barbell better than a bullet?', 'At equal duration payments of the barbell are more dispersed, so it has more convexity. It gains more after a large fall and loses less after a large rise. It is also better if the curve flattens, as it holds long bonds. In a calm or steepening market the bullet wins, because it usually has a higher yield and rolldown.', ['more convexity', 'flattening or volatility', 'cost in yield']],
      ['What do the four combinations of level and slope mean?', 'Bull means falling, bear rising yields. Steepening means that the difference between long and short yields grows, flattening that it falls. In a bull steepener short yields fall more (central bank cuts), in a bull flattener long ones (flight to safety). In a bear steepener long yields rise more (inflation fear), in a bear flattener short ones (rate rises).', ['bull, bear', 'which end moves?', 'economic situation']],
      ['How does higher expected volatility influence the choice of bonds?', 'The owner of a callable bond has sold a call; the owner of a putable one has bought a put. With rising volatility both options become dearer, so the callable falls relative to an option-free bond and the putable rises. Those expecting volatility therefore buy convexity: barbells, putable bonds, options; those expecting calm sell it.', ['short call, long put', 'convexity', 'yield given up']],
      ['Why is a hedged carry trade not profitable?', 'The higher interest of the foreign currency is just offset by the forward discount at which it can be sold: this is covered interest parity. A profit arises only if the exchange rate risk is left open. Then the bet is that the currency will weaken less than the forward indicates. On average this happened often, but the rare falls are sudden and large.', ['covered parity', 'forward discount', 'crash risk']],
    ],
    probs: [
      ['Calculate a steepener (5 points)', '5-year bond: duration 4.6, convexity 25; 20-year: 13.8 and 260. Long 150 million of 5-year. How much 20-year has to be sold? Result if the former falls by 15 bp and the latter rises by 10 bp?', [
        ['Short leg', T`$$150\cdot\frac{4.6}{13.8} = 50\ \text{million}$$`],
        ['5 years', T`$$150(4.6\cdot 0.0015 + 12.5\cdot 0.0015^2) = 1.039$$`],
        ['20 years', T`$$-50(-13.8\cdot 0.001 + 130\cdot 0.001^2) = 0.684$$`],
        ['Together', T`$$1.72\ \text{million}$$`]]],
      ['Match a barbell (4 points)', 'Durations: 3 years 2.8, 7 years 6.2, 20 years 13.0; convexities 9, 45, 235. A barbell of 3 and 20 years with the duration of the 7-year? Its advantage for ±80 bp?', [
        ['Weight of 20 years', T`$$\frac{6.2 - 2.8}{13.0 - 2.8} = 33.3\%$$`],
        ['Convexity', T`$$0.667\cdot 9 + 0.333\cdot 235 = 84.3$$`],
        ['Advantage', T`$$\tfrac{1}{2}(84.3 - 45)\cdot 0.008^2 = 0.126\%$$`]]],
      ['Shorten with a swap (3 points)', 'Portfolio 400 million, duration 7.0. The manager expects a rise and wants 5.5. The pay-fixed swap has a duration of −7.8. Notional?', [
        ['Necessary change', T`$$400\text{m}\cdot(5.5 - 7.0)\cdot 0.0001 = -60{,}000$$`],
        ['Swap', T`$$\frac{-60{,}000}{-7.8\cdot 0.0001} = 76.9\ \text{million}$$`]]],
      ['Interpret key rate durations (4 points)', 'Active key rate durations: 2 years −0.6; 10 years +0.1; 30 years +1.9. What does the manager expect? What happens to the active return if the three yields change by +30, +10, −10 bp?', [
        ['Level', T`$$-0.6 + 0.1 + 1.9 = +1.4:\ \text{falling yields}$$`],
        ['Slope', 'Negative at the short end, positive at the long end: flattening. Together a bull flattener.'],
        ['Result', T`$$0.6\cdot 0.3\% - 0.1\cdot 0.1\% + 1.9\cdot 0.1\% = +0.36\%$$`]]],
      ['Expected return abroad (4 points)', 'A 4-year zero is bought at 86.40; on an unchanged curve it will be worth 89.60 in a year. Expected yield change +20 bp, duration then 2.9, convexity 11. The currency is expected to rise by 1%.', [
        ['Rolldown', T`$$89.60/86.40 - 1 = 3.70\%$$`],
        ['Yield change', T`$$-2.9\cdot 0.002 + 5.5\cdot 0.002^2 = -0.58\%$$`],
        ['Home currency', T`$$(1 + 0.0370 - 0.0058)\cdot 1.01 - 1 = 4.16\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Freya Lindqvist manages government bonds.</p><table class="t"><tr><th>Maturity</th><th>Yield</th><th>Duration</th><th>Convexity</th></tr><tr><td>2 years</td><td>3.0%</td><td>1.9</td><td>5</td></tr><tr><td>10 years</td><td>3.9%</td><td>8.4</td><td>82</td></tr><tr><td>30 years</td><td>4.3%</td><td>18.5</td><td>460</td></tr></table><p>She considers a duration-neutral trade: long 100 million of 2-year bonds, short 30-year ones. Her scenario: 2 years −10 bp, 30 years +30 bp. She also compares the 10-year bond with a barbell of 2 and 30 years having the same duration.</p><p>Her colleague’s active key rate durations: +0.6 (2 years), −1.2 (10 years), +0.3 (30 years).</p><p>In another mandate she borrows for a year at 1.2% in currency A and invests at 5.8% in currency B.</p>',
    mcq: [
      ['The butterfly spread is:', ['50 bp', '130 bp', '−50 bp'], 0, '2·3.9 − 3.0 − 4.3.'],
      ['The size of the short leg:', ['10.3 million', '100 million', '22.6 million'], 0, '100·1.9/18.5.'],
      ['The result of the trade in her scenario:', ['+0.74 million', '+0.19 million', '−0.36 million'], 0, '0.190 + 0.549.'],
      ['If she now believes in a bull steepener, she should:', ['reduce the short 30-year position', 'increase the short 30-year position', 'sell the 2-year bonds'], 0, 'Net duration becomes positive.'],
      ['Weight of the 30-year bond in the barbell:', ['39.2%', '60.8%', '50.0%'], 0, '6.5/16.6.'],
      ['The advantage of the barbell for a parallel rise of 100 bp:', ['0.51%', '1.01%', '0.05%'], 0, '½·(183.2 − 82)·0.01².'],
      ['What does the colleague expect?', ['rising medium yields relative to both ends', 'falling medium yields', 'a parallel fall'], 0, 'Negative butterfly.'],
      ['The colleague’s view of the level:', ['slightly bearish', 'strongly bullish', 'neutral'], 0, 'Sum −0.3.'],
      ['Result of the carry trade if B falls by 3%:', ['+1.4%', '+4.6%', '−3.0%'], 0, '1.058·0.97 − 1.012.'],
      ['At what change of B does the trade break even?', ['−4.3%', '−4.6%', '−1.2%'], 0, '1.012/1.058 − 1.'],
      ['If she hedged B with a forward, the result would be about:', ['zero', '+4.6%', '+1.2%'], 0, 'Covered interest parity sets the forward price such that it takes away exactly the interest rate difference. The gain arises only by bearing currency risk.'],
      ['If volatility is expected to grow, the relatively best bond is:', ['the putable', 'the callable', 'the option-free bullet'], 0, 'The investor owns the option, whose value grows with volatility. In the callable bond the option belongs to the issuer.'],
    ],
    sum: {
      formulas: [['price change', T`$-D\Delta y + \frac{1}{2}C(\Delta y)^2$`, ''], ['money duration', T`$BPV = MV\cdot D\cdot 0.0001$`, ''], ['butterfly spread', T`$-y_s + 2y_m - y_l$`, ''], ['effective duration', T`$\frac{PV_- - PV_+}{2\,\Delta y\,PV_0}$`, ''], ['key rate duration', T`$-\frac{1}{PV}\frac{\Delta PV}{\Delta r_k}$`, ''], ['foreign return', T`$(1+R_{FC})(1+R_{FX}) - 1$`, '']],
      mistakes: [['Negative butterfly = falling butterfly spread.', 'The opposite: the spread grows.'], ['Bull steepener = long yields rise.', 'Both fall, short ones more.'], ['Convexity is free.', 'It costs yield.'], ['Yield = one-year return.', 'Only without rolldown.']],
      terms: [['riding the yield curve', 'buying longer than needed, selling after the rolldown'], ['repo', 'loan against bonds'], ['body, wings', 'medium bond; short and long bonds'], ['bear flattener', 'short yields rise more'], ['cross-currency basis', 'deviation from covered parity'], ['on-the-run', 'most recently issued bond']],
      goals: [['Factors of return, benchmark yield changes', '<a href="#yc-move">Part 1</a>, T2, P2'], ['Strategies for a static curve', '<a href="#yc-stat">Part 2</a>, T1'], ['Dynamic views, volatility, key rate durations', '<a href="#yc-view">Part 3</a>, T3–T4, P1, P3–P4'], ['Several currencies, expected return', '<a href="#yc-cur">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pm/ldi">Liability-Driven and Index-Based Strategies</a>. Next: <a href="#/cfa3pm/credit">Fixed-Income Active Management: Credit Strategies</a>.',
    },
    defs: { D: ['Modified (or effective) duration', ''], C: ['Convexity', ''], y: ['Yield', 's: short, m: medium, l: long.'], d: ['Change of the yield', ''], B: ['Basis point value', 'Change of value for one basis point.'], M: ['Market value', ''], P: ['Price, present value', 'With −: after a fall of yields, with +: after a rise.'], R: ['Return', 'DC: in home, FC: in foreign currency, FX: of the exchange rate.'], F: ['Forward exchange rate', ''], S: ['Spot exchange rate', ''], r: ['Interest rate', ''], T: ['Time in years', ''], N: ['Notional', ''] },
    symbols: [['D', 'D'], ['C', 'C'], ['y_s', 'y'], ['y_m', 'y'], ['y_l', 'y'], [T`\Delta y`, 'd'], ['BPV', 'B'], ['BPV_{swap}', 'B'], ['MV', 'M'], ['P', 'P'], ['PV_-', 'P'], ['PV_+', 'P'], ['PV_0', 'P'], ['PV', 'P'], ['R_{DC}', 'R'], ['R_{FC}', 'R'], ['R_{FX}', 'R'], ['F', 'F'], ['S', 'S'], ['r_{DC}', 'r'], ['r_{FC}', 'r'], ['r_k', 'r'], ['T', 'T'], ['NP', 'N']],
    terms: [['forward rates', 'Rates for later periods contained in today’s curve.'], ['basis point', 'One hundredth of a percentage point.'], ['receiver swaption', 'Right to receive fixed in a swap.'], ['payer swaption', 'Right to pay fixed in a swap.'], ['covered interest parity', 'Forward price offsets the interest difference.'], ['basis swap', 'Exchange of floating payments in two currencies.'], ['callable', 'The issuer may repay earlier.'], ['putable', 'The owner may demand repayment earlier.'], ['repo', 'Loan against bonds, usually overnight.']],
  });
})();
