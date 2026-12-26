/* CAIA Level II · Models · Asset Allocation Processes and the Mean-Variance Model
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));
  const NM = ['Equities', 'Bonds', 'Hedge funds'], MU = [0.075, 0.038, 0.06], SD = [0.16, 0.06, 0.07], CR = [[1, 0.1, 0.75], [0.1, 1, 0.15], [0.75, 0.15, 1]], RF = 0.02;
  const cov = (s, c = CR) => s.map((a, i) => s.map((b, j) => a * b * c[i][j]));
  /* Gauss elimination */
  function solve(A, b) { const n = b.length, M = A.map((r, i) => r.concat(b[i])); for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; for (let k = 0; k < n; k++) if (k !== i) { const q = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= q * M[i][j]; } } return M.map((r, i) => r[n] / r[i]); }
  /* maximises w'e - l/2 w'Sw, w >= 0, sum w <= cap */
  function opt(e, S, l, cap) {
    let best = [0, 0, 0], bv = 0; const n = e.length, val = w => w.reduce((s, x, i) => s + x * e[i] - l / 2 * x * w.reduce((t, y, j) => t + S[i][j] * y, 0), 0);
    for (let m = 1; m < 1 << n; m++) { const I = [...Array(n).keys()].filter(i => m >> i & 1), A = I.map(i => I.map(j => l * S[i][j])), a = solve(A, I.map(i => e[i])), o = solve(A, I.map(() => 1)); const sum = x => x.reduce((p, q) => p + q, 0); let w = a; if (cap && sum(a) > cap) { const g = (sum(a) - cap) / sum(o); w = a.map((x, k) => x - g * o[k]); } if (w.some(x => x < -1e-9)) continue; const W = Array(n).fill(0); I.forEach((i, k) => W[i] = w[k]); const v = val(W); if (v > bv) { bv = v; best = W; } }
    return best;
  }
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 25 + x * k) : 25, w: Math.min(x < 0 ? 25 : 75, Math.abs(x) * k) });

  function vizU(root) {
    const f = frame(root, 'Should I take the bet?', 'Wealth 100. A curved utility function makes a loss hurt more than an equal gain pleases.');
    const g = slider(f.ctr, { label: 'Gain', min: 0.02, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Loss', min: 0, max: 0.6, step: 0.01, value: 0.18, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of gain', min: 0.1, max: 0.95, step: 0.05, value: 0.55, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Curvature (0.5: square root, 1: logarithm)', min: 0, max: 8, step: 0.5, value: 0.5, format: n1 }, upd);
    function upd() {
      const G = c.value, u = w => Math.abs(G - 1) < 1e-9 ? Math.log(w / 100) : ((w / 100) ** (1 - G) - 1) / (1 - G), inv = y => 100 * (Math.abs(G - 1) < 1e-9 ? Math.exp(y) : (1 + (1 - G) * y) ** (1 / (1 - G))), A = 100 * (1 + g.value), B = 100 * (1 - l.value), E = p.value * u(A) + (1 - p.value) * u(B), ce = inv(E), ev = p.value * A + (1 - p.value) * B, X = linspace(35, 165, 70), lo = u(35), hi = u(165);
      draw(f.plot, { height: 210, x: { domain: [35, 165], label: 'Wealth', format: n0 }, y: { domain: [lo, hi + (hi - lo) * 0.05], label: 'Utility (100 = 0)', format: n1 }, series: [{ type: 'line', data: X.map(w => [w, u(w)]), color: C1, width: 3 }, { type: 'line', data: [[B, u(B)], [A, u(A)]], color: C2, dash: true, width: 2 }, { type: 'points', data: [[B, u(B)], [A, u(A)]], color: C2, r: 6 }, { type: 'points', data: [[ce, E]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Expected wealth: <b>${n1(ev)}</b></span><span>Certainty equivalent: <b>${n1(ce)}</b></span><span>${ce > 100 ? 'Take it' : 'Do not take it'}</span>`;
      explain(f.calc, [
        ['Expected wealth:', T`${F(p.value, 2)}\cdot ${F(A, 0)} + ${F(1 - p.value, 2)}\cdot ${F(B, 0)} = ${F(ev, 1)}`],
        G === 0.5 ? ['With the square root itself:', T`${F(p.value, 2)}\sqrt{${F(A, 0)}} + ${F(1 - p.value, 2)}\sqrt{${F(B, 0)}} = ${F(p.value * Math.sqrt(A) + (1 - p.value) * Math.sqrt(B), 3)}\quad\text{against } \sqrt{100} = 10`] : ['The certain amount giving the same utility:', T`${F(ce, 1)}`],
        ['Price of risk for this investor:', T`${F(ev, 1)} - ${F(ce, 1)} = ${F(ev - ce, 1)}`],
        ['Curvature 0 means a straight line: risk does not matter. The more curved, the further the certainty equivalent falls below the average.', null],
      ]);
    }
    upd();
  }

  function vizLam(root) {
    const f = frame(root, 'Which of two investments? It depends on λ', 'Expected utility from mean and variance.');
    const a = slider(f.ctr, { label: 'Calm: expected return', min: 0.02, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Calm: volatility', min: 0.02, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Lively: expected return', min: 0.02, max: 0.16, step: 0.005, value: 0.08, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Lively: volatility', min: 0.05, max: 0.4, step: 0.01, value: 0.16, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Risk aversion λ', min: 0, max: 12, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      const u = (m, s, x) => m - x / 2 * s * s, A = u(a.value, b.value, l.value), B = u(c.value, d.value, l.value), dv = d.value ** 2 - b.value ** 2, be = Math.abs(dv) > 1e-9 ? 2 * (c.value - a.value) / dv : NaN, lo = Math.min(u(a.value, b.value, 12), u(c.value, d.value, 12), 0), hi = Math.max(a.value, c.value);
      draw(f.plot, { height: 200, x: { domain: [0, 12], label: 'Risk aversion', format: n0 }, y: { domain: [lo * 1.05, hi * 1.1], label: 'Expected utility', format: p0 }, legend: [{ label: 'calm', color: C1 }, { label: 'lively', color: C2 }], series: [{ type: 'line', data: [[0, a.value], [12, u(a.value, b.value, 12)]], color: C1, width: 3 }, { type: 'line', data: [[0, c.value], [12, u(c.value, d.value, 12)]], color: C2, width: 3 }, { type: 'vline', value: l.value, color: C3, dash: true }] });
      f.out.innerHTML = `<span>Calm: <b>${p2(A)}</b>, lively: <b>${p2(B)}</b></span><span>Preferred: <b>${Math.abs(A - B) < 1e-9 ? 'indifferent' : A > B ? 'calm' : 'lively'}</b></span>`;
      explain(f.calc, [
        ['Calm:', T`${P(a.value, 1)} - \tfrac{${F(l.value, 1)}}{2}\cdot ${F(b.value, 2)}^2 = ${P(A, 2)}`],
        ['Lively:', T`${P(c.value, 1)} - \tfrac{${F(l.value, 1)}}{2}\cdot ${F(d.value, 2)}^2 = ${P(B, 2)}`],
        be > 0 && isFinite(be) ? ['They are equally good at:', T`\lambda = \frac{2\,(${P(c.value, 1)} - ${P(a.value, 1)})}{${F(d.value, 2)}^2 - ${F(b.value, 2)}^2} = ${F(be, 2)}`] : ['One of them dominates the other: more return with no more risk, or less risk with no less return. Risk aversion does not matter.', null],
      ]);
    }
    upd();
  }

  function vizMom(root) {
    const f = frame(root, 'Skewness and kurtosis in the utility', 'Fund X: 8%, volatility 7%, skewness −1.5, excess kurtosis 6. Fund Y: 6.5%, volatility 7.5%, skewness 0.3, kurtosis 1.');
    const a = slider(f.ctr, { label: 'λ₁: dislike of variance', min: 0, max: 20, step: 1, value: 8, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'λ₂: liking of skewness', min: 0, max: 0.03, step: 0.001, value: 0, format: n3 }, upd);
    const c = slider(f.ctr, { label: 'λ₃: dislike of kurtosis', min: 0, max: 0.01, step: 0.0005, value: 0, format: v => v.toFixed(4) }, upd);
    function upd() {
      const X = [0.08, 0.07, -1.5, 6], Y = [0.065, 0.075, 0.3, 1], u = q => q[0] - a.value / 2 * q[1] ** 2 + b.value * q[2] - c.value * q[3], x = u(X), y = u(Y), k = 700;
      f.plot.innerHTML = bars([['X: mean and variance', X[0] - a.value / 2 * X[1] ** 2, MUTED], ['X: with all moments', x, C1], ['Y: mean and variance', Y[0] - a.value / 2 * Y[1] ** 2, MUTED], ['Y: with all moments', y, C3]].map(([l, v, q]) => ({ label: l, ...mid(v, k), color: q, text: h1(v) })));
      f.out.innerHTML = `<span>Preferred: <b>${x > y ? 'X' : 'Y'}</b></span>`;
      explain(f.calc, [
        ['Fund X:', T`\small 8\% - \tfrac{${a.value}}{2}\cdot 0.07^2 + ${F(b.value, 3)}\cdot(-1.5) - ${F(c.value, 4)}\cdot 6 = ${P(x, 2)}`],
        ['Fund Y:', T`\small 6.5\% - \tfrac{${a.value}}{2}\cdot 0.075^2 + ${F(b.value, 3)}\cdot 0.3 - ${F(c.value, 4)}\cdot 1 = ${P(y, 2)}`],
        ['X earns its higher return partly by accepting rare large losses, as many alternative strategies do. An optimiser seeing only two moments does not notice it.', null],
      ]);
    }
    upd();
  }

  function vizW(root) {
    const f = frame(root, 'One risky asset: how much?', 'With a riskless asset, and optionally with liabilities to be covered.');
    const m = slider(f.ctr, { label: 'Excess return of the risky asset', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.06, max: 0.35, step: 0.01, value: 0.15, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Risk aversion λ', min: 1, max: 15, step: 0.5, value: 4, format: n1 }, upd);
    const L = slider(f.ctr, { label: 'Liabilities / assets', min: 0, max: 1.6, step: 0.05, value: 0, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Covariance with liability growth', min: -0.005, max: 0.01, step: 0.0005, value: 0.003, format: v => v.toFixed(4) }, upd);
    function upd() {
      const v = s.value ** 2, a = m.value / v / l.value, b = L.value * d.value / v, w = a + b, X = linspace(1, 15, 70), Y = X.map(x => [x, m.value / v / x + b]), hi = Math.min(4, Math.max(1.2, ...Y.map(q => q[1])));
      draw(f.plot, { height: 200, x: { domain: [1, 15], label: 'Risk aversion', format: n0 }, y: { domain: [Math.min(0, ...Y.map(q => q[1])), hi], label: 'Weight of the risky asset', format: p0 }, series: [{ type: 'hline', value: 1, color: MUTED, dash: true }, { type: 'line', data: Y.filter(q => q[1] <= hi), color: C1, width: 3 }].concat(w <= hi ? [{ type: 'points', data: [[l.value, w]], color: C3, r: 7 }] : []) });
      f.out.innerHTML = `<span>Weight: <b>${p0(w)}</b>${w > 1 ? ' (borrowing)' : ''}</span><span>of which hedging the liabilities: <b>${p0(b)}</b></span>`;
      explain(f.calc, [
        ['Demand for return:', T`\frac{1}{${F(l.value, 1)}}\cdot\frac{${F(m.value, 3)}}{${F(s.value, 2)}^2} = ${P(a, 1)}`],
        ['Demand for hedging (does not depend on λ):', T`${F(L.value, 2)}\cdot\frac{${F(d.value, 4)}}{${F(v, 4)}} = ${P(b, 1)}`],
        ['If the asset rises when liabilities rise, it reduces the risk that counts for the fund. Even an infinitely cautious pension fund would therefore hold it.', null],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'The optimiser at work, and how it goes astray', 'Equities 7.5% / 16%, bonds 3.8% / 6%, hedge funds 6% / 7%; riskless 2%. Correlations: 0.1, 0.75, 0.15.');
    const l = slider(f.ctr, { label: 'Risk aversion λ', min: 2, max: 40, step: 1, value: 10, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Expected return of equities', min: 0.04, max: 0.13, step: 0.0025, value: 0.075, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Volatility of hedge funds', min: 0.05, max: 0.16, step: 0.005, value: 0.07, format: p1 }, upd);
    let k = 0; const names = ['no limits', 'no short selling', 'no short selling, no borrowing'], btn = button(f, 'Constraint: no limits', () => { k = (k + 1) % 3; btn.textContent = 'Constraint: ' + names[k]; upd(); });
    function upd() {
      const mu = [e.value, MU[1], MU[2]], S = cov([SD[0], SD[1], h.value]), x = mu.map(q => q - RF), w = k === 0 ? solve(S, x).map(q => q / l.value) : opt(x, S, l.value, k === 2 ? 1 : 0), cash = 1 - w.reduce((a, b) => a + b, 0), m = RF + w.reduce((a, q, i) => a + q * x[i], 0), v = Math.sqrt(w.reduce((a, q, i) => a + q * w.reduce((t, y, j) => t + S[i][j] * y, 0), 0));
      f.plot.innerHTML = bars(NM.concat('Riskless').map((n, i) => { const q = i < 3 ? w[i] : cash; return { label: n, ...mid(q, 22), color: [C2, C1, C4, MUTED][i], text: p0(q) }; }));
      f.out.innerHTML = `<span>Expected return: <b>${p1(m)}</b>, volatility: <b>${p1(v)}</b></span><span>${v > 0 ? 'Sharpe ratio: <b>' + n2((m - RF) / v) + '</b>' : ''}</span>`;
      explain(f.calc, [
        ['Without limits:', T`w = \frac{1}{\lambda}\Sigma^{-1}(\mu - R_0)`],
        ['Move the expected return of equities from 7.5% to 9.5%: hedge funds, whose data have not changed, move as well, and strongly. Because of the correlation of 0.75 the optimiser sees near-substitutes and goes long in one and short in the other.', null],
        ['Without limits λ changes only the amount: the proportions of the three risky assets stay the same (two-fund separation). With a borrowing ban this is no longer true.', null],
        ['The hedge fund volatility of 7% comes from smoothed data. Set it to 11%: most of the allocation disappears.', null],
      ]);
    }
    upd();
  }

  function vizHur(root) {
    const f = frame(root, 'Hurdle rate for a new asset', 'It improves the portfolio if its expected return lies above the line.');
    const p = slider(f.ctr, { label: 'Expected return of the optimal portfolio', min: 0.03, max: 0.16, step: 0.005, value: 0.08, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.06, step: 0.005, value: 0.02, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Beta of the new asset to the portfolio', min: -1, max: 1.5, step: 0.05, value: 0.6, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Its expected return', min: -0.05, max: 0.2, step: 0.005, value: 0.07, format: p1 }, upd);
    function upd() {
      const g = x => r.value + x * (p.value - r.value), h = g(b.value);
      draw(f.plot, { height: 200, x: { domain: [-1, 1.5], label: 'Beta to the present portfolio', format: n1 }, y: { domain: [Math.min(-0.06, g(-1) * 1.1), Math.max(0.21, g(1.5) * 1.05)], label: 'Expected return', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: [[-1, g(-1)], [1.5, g(1.5)]], color: C1, width: 3 }, { type: 'points', data: [[b.value, e.value]], color: e.value > h ? C3 : C2, r: 8 }] });
      f.out.innerHTML = `<span>Hurdle: <b>${p1(h)}</b></span><span>${e.value > h ? 'Add it' : 'Leave it out (or sell it short)'}</span>`;
      explain(f.calc, [
        ['Hurdle:', T`${P(r.value, 1)} + ${b.value < 0 ? '(' + F(b.value, 2) + ')' : F(b.value, 2)}\cdot(${P(p.value, 1)} - ${P(r.value, 1)}) = ${P(h, 1)}`],
        ['An asset with a negative beta may even have an expected loss and still be useful: it is insurance. Beta here is measured to the investor’s own portfolio, not to the market index.', null],
      ]);
    }
    upd();
  }

  function vizEst(root) {
    const f = frame(root, 'Thirty analysts, thirty optimal portfolios', 'Everyone sees a different sample from the same true world, and optimises (λ = 10, no short selling, no borrowing).');
    const n = slider(f.ctr, { label: 'Length of the sample (years)', min: 3, max: 60, step: 1, value: 5, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Shrinkage of means towards a common Sharpe ratio', min: 0, max: 1, step: 0.05, value: 0, format: p0 }, upd);
    let seed = 2; button(f, 'New samples', () => { seed++; upd(); });
    const S0 = cov(SD), Lc = (() => { const L = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) { let q = S0[i][j]; for (let k = 0; k < j; k++) q -= L[i][k] * L[j][k]; L[i][j] = i === j ? Math.sqrt(q) : q / L[j][j]; } return L; })();
    const util = w => w.reduce((a, q, i) => a + q * (MU[i] - RF), 0) - 5 * w.reduce((a, q, i) => a + q * w.reduce((t, y, j) => t + S0[i][j] * y, 0), 0);
    function upd() {
      const R = rng(seed), W = [];
      for (let a = 0; a < 30; a++) { const z = [0, 1, 2].map(() => normal(R)), m = MU.map((q, i) => q - RF + Lc[i].reduce((t, c, k) => t + c * z[k], 0) / Math.sqrt(n.value)), sh = mean(m.map((q, i) => q / SD[i])), x = m.map((q, i) => (1 - s.value) * q + s.value * sh * SD[i]); W.push(opt(x, S0, 10, 1)); }
      const tr = opt(MU.map(q => q - RF), S0, 10, 1), res = [0, 1, 2].map(i => mean(W.map(w => w[i]))), D = [0, 1, 2].map(i => W.map((w, a) => [i + 1 + (a / 29 - 0.5) * 0.5, w[i]]));
      draw(f.plot, { height: 210, x: { domain: [0.5, 3.5], label: '1 equities · 2 bonds · 3 hedge funds', format: v => Number.isInteger(v) ? String(v) : '' }, y: { domain: [-0.03, 1.05], label: 'Weight', format: p0 }, series: D.map((d, i) => ({ type: 'points', data: d, color: [C2, C1, C4][i], r: 4 })).concat([0, 1, 2].map(i => ({ type: 'line', data: [[i + 0.7, tr[i]], [i + 1.3, tr[i]]], color: C3, width: 4 }))) });
      const u0 = util(tr), um = mean(W.map(util)), ur = util(res);
      f.out.innerHTML = `<span>True utility above cash: ideal <b>${p2(u0)}</b>, average analyst <b>${p2(um)}</b>, averaged (resampled) weights <b>${p2(ur)}</b></span>`;
      explain(f.calc, [
        ['The thick lines show the weights that would be right if the true parameters were known. The dots differ only by luck in the sample.', null],
        ['Standard error of the mean return of equities:', T`\frac{16\%}{\sqrt{${n.value}}} = ${P(0.16 / Math.sqrt(n.value), 1)}\quad\text{(premium: } 5.5\%)`],
        ['Resampling: the average of many optimisations:', T`${P(res[0], 0)}\ /\ ${P(res[1], 0)}\ /\ ${P(res[2], 0)}`],
        ['Shrinkage pulls estimated returns towards a structured model (here: equal return per unit of risk). The dots move together: a little bias, much less noise. Only means are estimated here; covariances are taken as known.', null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'Illiquidity as a penalty on return', 'Private equity with an excess return of 9% and a volatility of 25%; risk aversion 4.');
    const L = slider(f.ctr, { label: 'Illiquidity of the asset (0 liquid, 1 illiquid)', min: 0, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Investor’s aversion to illiquidity φ', min: 0, max: 0.2, step: 0.01, value: 0.06, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Smoothing in the data (autocorrelation)', min: 0, max: 0.8, step: 0.05, value: 0, format: n2 }, upd);
    function upd() {
      const v = 0.25 * Math.sqrt((1 + r.value) / (1 - r.value)), w = (e, s) => Math.max(0, e / 4 / s / s), a = w(0.09, 0.25), e = 0.09 - k.value * L.value, b = w(e, 0.25), c = w(e, v);
      f.plot.innerHTML = bars([['Raw data', a, MUTED], ['With liquidity penalty', b, C1], ['… and unsmoothed risk', c, C2]].map(([l, x, q]) => ({ label: l, off: 0, w: Math.min(100, 230 * x), color: q, text: p0(x) })));
      f.out.innerHTML = `<span>Return after penalty: <b>${p1(e)}</b></span><span>True volatility: <b>${p1(v)}</b></span><span>Weight: ${p0(a)} → <b>${p0(c)}</b></span>`;
      explain(f.calc, [
        ['Penalty:', T`9\% - ${P(k.value, 0)}\cdot ${F(L.value, 2)} = ${P(e, 1)}`],
        ['Volatility without smoothing:', T`25\%\cdot\sqrt{\frac{1 + ${F(r.value, 2)}}{1 - ${F(r.value, 2)}}} = ${P(v, 1)}`],
        ['Weight:', T`\max\left(0;\ \frac{${F(e, 3)}}{4\cdot ${F(v, 3)}^2}\right) = ${P(c, 0)}`],
        ['An endowment might set φ at 3%, a family needing money for taxes at 15%. The number is subjective, but it makes a hidden opinion explicit.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2mod/mv', level: 'C2',
    kicker: 'CAIA Level II · Models and Allocation',
    title: 'Asset Allocation and the Mean-Variance Model',
    lead: 'The best portfolio can be written on one line, and the first time you calculate it, it says: sell equities short and put twice your wealth into hedge funds. This chapter derives the formula from people’s dislike of risk, explains why it goes astray, and shows four ways of taming it.',
    tex: T`w = \htmlClass{c-beta}{\frac{1}{\lambda}}\cdot\htmlClass{c-prem}{\frac{E[R] - R_0}{\sigma^2}}`,
    legend: [['c-beta', 'the investor'], ['c-prem', 'the asset']],
    story: [
      ['mv-util', '<path d="M12 56 Q24 14 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 58 H112 M12 58 V6" stroke="currentColor" stroke-width="3"/>', 'Utility', 'What is risk worth?'],
      ['mv-opt', '<path d="M16 54 L104 10" stroke="currentColor" stroke-width="4"/><path d="M30 54 Q34 24 104 18" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Optimisation', 'Weights, frontier, hurdle'],
      ['mv-err', '<path d="M10 32 H110" stroke="currentColor" stroke-width="3"/><path d="M22 32 V10 M42 32 V56 M62 32 V6 M82 32 V42 M100 32 V22" stroke="var(--hero-accent)" stroke-width="8"/>', 'Estimation error', 'And its cures'],
      ['mv-ill', '<rect x="26" y="26" width="68" height="32" fill="none" stroke="currentColor" stroke-width="4"/><path d="M42 26 V16 Q42 6 60 6 Q78 6 78 16 V26" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Illiquidity', 'Penalty and limits'],
    ],
    secs: [
      ['mv-theory', 'Theory', 'Theory: what does “best” mean?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Strategic allocation</b><p>Long-term target weights following from goals and long-term expectations.</p></div>
<div><b>Tactical allocation</b><p>Deliberate temporary deviations from them.</p></div>
<div><b>Risk aversion</b><p>Reluctance to bear risk without reward.</p></div>
<div><b>Utility function</b><p>Converts wealth into satisfaction; concave if we are risk-averse.</p></div>
<div><b>Dominates</b><p>At least as good in both return and risk, better in one.</p></div>
<div><b>Efficient frontier</b><p>Set of portfolios that nothing dominates.</p></div>
<div><b>Covariance matrix</b><p>Table of joint movements of all pairs of assets.</p></div>
<div><b>Estimation error</b><p>Difference between the estimated and the true parameter.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Harry Markowitz was waiting for his professor in 1950 when a broker in the room suggested applying mathematics to shares. In the library he read that one should buy the share with the highest expected value, and thought: then everybody would hold a single share. At his doctoral defence Milton Friedman objected, half seriously, that this was not economics. Forty years later he got the Nobel Prize for it. When asked how he had divided his own pension savings, he admitted: half shares, half bonds, so that he would not regret it either way. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: reward per unit of variance, divided by fear</h3>
<p>The optimal weight has two parts. The <b>asset</b> brings its excess return per unit of variance; everybody calculates the same. The <b>investor</b> brings λ. With several assets the formula is the same with a matrix, which also takes into account what the others already do.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Mean and variance describe everything.</b> True for normal returns or quadratic utility; for many alternatives neither holds.</p>
<p><b>2. We know the parameters.</b> We only estimate them, and the optimiser prefers precisely the assets with the largest favourable error.</p>
<p><b>3. One period.</b> The real investor pays contributions, withdraws, rebalances.</p>
<p><b>4. Everything can be traded, in any amount.</b> A private equity fund cannot be sold short or halved tomorrow.</p>
</div>`],
      ['mv-util', 'Utility', 'Utility: measuring taste for risk', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Expected utility</span>$$E[U] = \pi_1 U(W_1) + \pi_2 U(W_2)$$</div><div class="fcard"><span class="flabel">From mean and variance</span>$$E[U] = \mu - \frac{\lambda}{2}\sigma^2$$</div></div>
<viz u>
<viz lam>
<div class="fgrid"><div class="fcard"><span class="flabel">With higher moments</span>$$\small E[U] = \mu - \frac{\lambda_1}{2}\sigma^2 + \lambda_2 S - \lambda_3 K$$</div><div class="fcard"><span class="flabel">With value at risk</span>$$\small E[U] = \mu - \frac{\lambda}{2}VaR_\alpha$$</div></div>
<viz mom>
<p><b>Reading λ backwards:</b> if somebody’s present portfolio is optimal for them, then</p>
<div class="fcard"><span class="flabel">Implied risk aversion</span>$$\lambda = \frac{E[R_P] - R_f}{\sigma_P^2}$$</div>
<p>In practice advisers show several model portfolios with their λ and ask the board to choose, instead of asking “what is your λ?”.</p>`],
      ['mv-opt', 'Optimisation', 'Optimisation: from one asset to many', T`
<div class="fgrid"><div class="fcard"><span class="flabel">One risky asset</span>$$w = \frac{1}{\lambda}\cdot\frac{E[R] - R_0}{\sigma^2}$$</div><div class="fcard"><span class="flabel">With liabilities</span>$$w = \frac{1}{\lambda}\cdot\frac{E[R] - R_0}{\sigma^2} + L\,\frac{\delta}{\sigma^2}$$</div><div class="fcard"><span class="flabel">Many risky assets</span>$$w = \frac{1}{\lambda}\,\Sigma^{-1}\,(\mu - R_0)$$</div><div class="fcard"><span class="flabel">Hurdle for a new asset</span>$$\footnotesize E[R_{New}] - R_f \gt \beta_{New}\left(E[R_P] - R_f\right)$$</div></div>
<viz w>
<viz opt>
<viz hur>
<p>With a riskless asset the efficient frontier is a <b>straight line</b>: everybody holds the same risky mixture, only in different amounts. If short selling is forbidden there is no closed formula; the weights are found numerically.</p>`],
      ['mv-err', 'Estimation error', 'Estimation error: the optimiser as error maximiser', T`
<viz est>
<table class="t"><tr><th>Remedy</th><th>What does it change?</th><th>How?</th></tr>
<tr><td><b>Resampling</b></td><td>the result, by averaging</td><td>many simulated histories (from estimated parameters, or drawing months from the past with replacement) → many optima → average</td></tr>
<tr><td><b>Shrinkage</b></td><td>the inputs</td><td>estimates are pulled towards a structure: equal correlations, factor model (Ledoit–Wolf)</td></tr>
<tr><td><b>Black–Litterman</b></td><td>expected returns, starting from market weights</td><td>equilibrium + our own views, weighted by confidence</td></tr>
<tr><td><b>Constraints</b></td><td>the permitted weights</td><td>no short selling (acts similarly to shrinkage), maximum weight, distance from the benchmark</td></tr></table>
<p><b>Size of the task:</b> for <i>n</i> assets <i>n</i>(<i>n</i> − 1)/2 covariances are needed: 45 for 10, but 124,750 for 500. A factor model reduces it to a few exposures for each asset.</p>
<p><b>Too many constraints</b> are no solution either: in the end the constraints make the portfolio, not the data. Similarly, if the analyst alters inputs until the result pleases, the model merely decorates a decision already taken. Details: <a href="#/caia2mod/bl">Black–Litterman</a>, <a href="#/caia2mod/approaches">Other Allocation Approaches</a>.</p>`],
      ['mv-ill', 'Illiquidity', 'Illiquidity, skewness, factor limits', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Objective with a liquidity penalty</span>$$\mu_P - \frac{\lambda}{2}\sigma_P^2 - \phi\,L_P$$</div><div class="fcard"><span class="flabel">Illiquidity of the portfolio</span>$$L_P = \sum_i w_i L_i,\quad 0 \le L_i \le 1$$</div></div>
<viz liq>
<p><b>Two liquidity risks:</b> <i>market liquidity</i>: only a low price attracts a buyer; <i>funding liquidity</i>: we ourselves have no money when it is needed. The penalty deals with the first.</p>
<p><b>Skewness, kurtosis:</b> three ways. 1. Include them in the objective. 2. Constrain them (kurtosis below a limit). 3. Limit directly the weight of assets with such returns. The first two need forecasts which depend on a few extreme observations, so the third is common in practice.</p>
<p><b>Limit on a factor</b> (oil, for example): regress each asset on the factor, and require</p>
<div class="fcard"><span class="flabel">Constraint on factor exposure</span>$$b_P = \sum_i w_i b_i \le \bar b$$</div>`],
      ['mv-prac', 'In practice', 'How is it done in practice? Allocation of a foundation', T`
<ol class="steps">
<li><b>Goal</b><span class="who">investment committee</span><p>400 million, spending 4% + inflation; at most 12% loss in a bad year.</p></li>
<li><b>Asset classes</b><p>Eight; for private ones unsmoothed data: private equity volatility 24% instead of 13%.</p></li>
<li><b>Expected returns</b><span class="who">consultant</span><p>Not historical averages: building blocks (yield, growth, premium), pulled half-way towards market-implied returns.</p></li>
<li><b>First run</b><p>No limits: 180% hedge funds, −35% developed equities. It is shown to the committee as a lesson.</p></li>
<li><b>Limits</b><p>No short selling, at most 25% illiquid, φ = 3%.</p></li>
<li><b>Resampling</b><p>1,000 simulated histories; average weights with a band: private equity 14% (6–23%).</p></li>
<li><b>Selection</b><p>Of three portfolios with λ = 3, 5 and 8 the committee chooses the middle one after seeing its result for 2008.</p></li>
<li><b>Bands and review</b><p>Weights rounded to 5%, bands of ±3–5%; assumptions are reviewed every year, the target every three.</p></li>
</ol>`],
    ],
    viz: { u: vizU, lam: vizLam, mom: vizMom, w: vizW, opt: vizOpt, hur: vizHur, est: vizEst, liq: vizLiq },
    qa: [
      ['Why is the mean-variance optimiser called an error maximiser?', 'It gives large weights to assets with high estimated return, low estimated risk and favourable correlation. But extreme estimates are likely to contain extreme favourable errors. So the errors are concentrated in the portfolio, and the realised result falls short of the calculated one. Especially assets with short, smoothed histories are affected.', ['extreme estimates', 'contain errors', 'short, smoothed data']],
      ['Explain resampling and shrinkage. How do they differ?', 'Resampling generates many possible histories, by simulation or by drawing from past months with replacement, optimises for each and averages the results. Shrinkage does not touch the weights: it pulls the estimated parameters towards a structured model, such as equal correlations or a factor model, before a single optimisation. Both exchange a little bias for much less noise.', ['many histories, average', 'inputs towards a structure', 'bias against noise']],
      ['How does the presence of liabilities change the optimal weight?', 'A second term appears: liabilities relative to assets times the covariance of the asset with liability growth, divided by variance. If the asset rises with the liabilities, more is held, because it reduces the risk of the surplus. The term does not depend on risk aversion: hedging is useful for everybody.', ['hedging term', 'covariance', 'independent of λ']],
      ['When may an asset with a negative expected return belong to the optimal portfolio?', 'When its beta to the portfolio is negative enough for its return to exceed the hurdle rate: riskless rate plus beta times the portfolio’s excess return. Then its contribution to lowering risk is worth more than the expected loss; it acts as insurance.', ['negative beta', 'hurdle rate', 'insurance']],
      ['Describe three ways of dealing with skewness and kurtosis in allocation.', 'Extend the objective function by terms for skewness and kurtosis. Keep mean-variance optimisation but add limits on the moments. Or limit directly the weight of assets with undesirable tails. The moments are hard to forecast as they depend on few observations, therefore the last method is simple and often used.', ['objective', 'limits on moments', 'limit on weight']],
    ],
    probs: [
      ['Expected utility (3 points)', 'Utility is the square root of wealth; wealth 100. A bet gains 25% with probability 55%, otherwise loses 18%. Should it be taken? What certain amount is it worth?', [
        ['Expected utility', T`$$0.55\sqrt{125} + 0.45\sqrt{82} = 10.224$$`],
        ['Decision', T`$$10.224 \gt \sqrt{100} = 10:\ \text{take it}$$`],
        ['Certainty equivalent', T`$$10.224^2 = 104.5$$`]]],
      ['Optimal weight (4 points)', 'Excess return 5%, volatility 15%, λ = 4. Calculate the weight. How does it change if liabilities are 1.1 times assets and the covariance is 0.003?', [
        ['Without liabilities', T`$$\frac{0.05}{4\cdot 0.0225} = 55.6\%$$`],
        ['Hedging', T`$$1.1\cdot\frac{0.003}{0.0225} = 14.7\%$$`],
        ['Together', T`$$70.2\%$$`]]],
      ['Hurdle (3 points)', 'Optimal portfolio 8%, riskless rate 2%. A forest fund: beta 0.6, expected return 6%. A tail-hedge fund: beta −0.2, expected return 0%. Which should be added?', [
        ['Forest', T`$$2\% + 0.6\cdot 6\% = 5.6\% \lt 6\%:\ \text{yes}$$`],
        ['Hedge', T`$$2\% - 0.2\cdot 6\% = 0.8\% \gt 0\%:\ \text{no}$$`]]],
      ['Implied risk aversion (2 points)', 'An investor considers a portfolio with an excess return of 4.5% and a volatility of 12% to be optimal. λ? What weight of an asset with 6% excess return and 20% volatility would suit them, next to the riskless one?', [
        ['λ', T`$$0.045/0.0144 = 3.13$$`],
        ['Weight', T`$$\frac{0.06}{3.13\cdot 0.04} = 48\%$$`]]],
      ['Private equity (4 points)', 'Reported volatility 9%, autocorrelation 0.5, excess return 6%, λ = 5. Weight from raw and from unsmoothed data? And with φ = 4%, L = 0.8 in addition?', [
        ['Raw', T`$$\frac{0.06}{5\cdot 0.0081} = 148\%$$`],
        ['Volatility', T`$$9\%\cdot\sqrt{1.5/0.5} = 15.6\%$$`],
        ['Unsmoothed', T`$$\frac{0.06}{5\cdot 0.0243} = 49\%$$`],
        ['With penalty', T`$$\frac{0.06 - 0.032}{5\cdot 0.0243} = 23\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Kestrel Pension Fund (assets 500, liabilities 550) may invest in a global index and riskless paper. Data: riskless rate 3%, expected return of the index 7.5%, volatility 15%, λ = 5; covariance of the index with liability growth 0.0025.</p><p>Analyst Ismay Thorburn also runs an optimisation with six asset classes, using data for 2019–2025. Result: 85% private credit (volatility 3.1%, quarterly appraisals), −30% global equities. “The computer has found the answer”, she reports. Consultant Baptiste Renaud suggests repeated drawing with replacement from the historical months and averaging the resulting optima. In addition, he would give private credit an illiquidity level of 0.7, with φ = 3%.</p>',
    mcq: [
      ['Weight of the index disregarding liabilities:', ['40%', '20%', '60%', '30%'], 0, '0.045 / (5 · 0.0225).'],
      ['Weight including liabilities:', ['about 52%', 'about 40%', 'about 28%', 'about 64%'], 0, '+ 1.1 · 0.0025 / 0.0225 = 12%.'],
      ['If λ were 10, the hedging part of the weight would be:', ['unchanged', 'halved', 'doubled', 'zero'], 0, 'The hedging part is covariance with liabilities divided by variance, times L/A. Risk aversion affects only the speculative part.'],
      ['The most likely reason for the 85% in private credit:', ['volatility understated by smoothing', 'its high liquidity', 'negative expected return', 'a too long sample'], 0, 'Appraisals once a quarter hide the fluctuations. 3.1% is lower than for many government bonds.'],
      ['Renaud’s suggestion is called:', ['resampling', 'shrinkage', 'Black–Litterman', 'hurdle rate'], 0, 'Many random samples from the past show how strongly the optimum depends on chance. The average is more stable.'],
      ['Reduction of private credit’s expected return in the model:', ['2.1%', '3.0%', '0.7%', '4.3%'], 0, '0.7 · 3%.'],
      ['Shrinkage would change:', ['the estimated parameters', 'the weights directly', 'λ', 'the liabilities'], 0, 'It pulls estimates towards a common value before optimising. Resampling only averages afterwards.'],
      ['A ban on short selling:', ['has an effect similar to shrinkage', 'always worsens actual results', 'makes the formula simpler', 'removes estimation error'], 0, 'Extreme estimates can no longer lead to extreme weights. In practice this often improves results outside the sample.'],
      ['Mean-variance optimisation is exact if:', ['returns are normal or utility is quadratic', 'data are monthly', 'λ is above 5', 'there are fewer than ten assets'], 0, 'Then mean and variance describe everything that matters. With skewed returns, the formula overlooks part of the risk.'],
      ['With a riskless asset and no limits, investors with different λ hold:', ['the same mix of risky assets in different amounts', 'entirely different risky assets', 'only the riskless asset', 'equal weights'], 0, 'All choose the tangency portfolio and vary only the share of riskless paper. This is the two-fund separation.'],
      ['Number of covariances for 20 assets:', ['190', '400', '20', '380'], 0, '20 · 19 / 2.'],
      ['Covariance estimates for thousands of shares are usually simplified by:', ['a factor model', 'longer trading hours', 'a higher λ', 'annual data'], 0, 'For 1,000 shares there would be about 500,000 covariances. With a few factors, only sensitivities and specific risks have to be estimated.'],
    ],
    sum: {
      formulas: [['utility', T`$\mu-\frac{\lambda}{2}\sigma^2$`, ''], ['weight', T`$\frac{E[R]-R_0}{\lambda\sigma^2}+L\frac{\delta}{\sigma^2}$`, 'second part: hedging'], ['many assets', T`$\frac1\lambda\Sigma^{-1}(\mu-R_0)$`, ''], ['hurdle', T`$R_f+\beta(E[R_P]-R_f)$`, ''], ['liquidity', T`$\mu_i-\phi L_i$`, 'adjusted return']],
      mistakes: [['Volatility instead of variance in the weight.', 'Divide by σ².'], ['Σ⁻¹ read as a sum.', 'It is the inverse of a matrix.'], ['Beta to the market in the hurdle.', 'To the investor’s own portfolio.'], ['Shrinkage = smaller weights.', 'Input parameters are pulled towards a structure.']],
      terms: [['concave', 'curving downwards'], ['certainty equivalent', 'certain amount as good as the bet'], ['with replacement', 'a month may be drawn several times'], ['non-stationary', 'its parameters change over time'], ['surplus', 'assets minus liabilities'], ['corner solution', 'weight at the limit']],
      goals: [['Utility', '<a href="#mv-util">Part 1</a>, P1, P4'], ['Optimisation', '<a href="#mv-opt">Part 2</a>, T3–T4, P2–P3'], ['Estimation error', '<a href="#mv-err">Part 3</a>, T1–T2'], ['Illiquidity', '<a href="#mv-ill">Part 4</a>, T5, P5']],
      note: 'Previous: <a href="#/caia2mod/multifactor">Multi-Factor Equity Pricing Models</a>. Next: <a href="#/caia2mod/approaches">Other Asset Allocation Approaches</a>. Related: <a href="#/cfa1pm/risk1">Portfolio Risk and Return (CFA)</a>.',
    },
    defs: { w: ['Weight (or vector of weights)', ''], lam: ['Risk aversion', 'The higher, the more variance hurts.'], l1: ['Dislike of variance', ''], l2: ['Liking of skewness', ''], l3: ['Dislike of kurtosis', ''], R: ['Return of the risky asset', ''], R0: ['Riskless return', ''], s: ['Volatility', ''], U: ['Utility', ''], W1: ['Wealth in the first case', ''], W2: ['Wealth in the second case', ''], p1: ['Probability of the first case', ''], p2: ['Probability of the second case', ''], mu: ['Expected return', ''], S: ['Skewness', ''], K: ['Kurtosis', ''], VaR: ['Value at risk', ''], RP: ['Return of the portfolio', ''], sP: ['Volatility of the portfolio', ''], L: ['Liabilities relative to assets', ''], d: ['Covariance of the asset with liability growth', ''], Sig: ['Covariance matrix', 'The exponent −1 means its inverse.'], RN: ['Return of the new asset', ''], bN: ['Beta of the new asset to the portfolio', ''], phi: ['Aversion to illiquidity', ''], LP: ['Illiquidity of the portfolio', ''], Li: ['Illiquidity of asset i', ''], wi: ['Weight of asset i', ''], bP: ['Factor exposure of the portfolio', ''], bi: ['Factor exposure of asset i', ''], bb: ['Permitted maximum', ''], muP: ['Expected return of the portfolio', ''], Rf: ['Riskless rate', ''] },
    symbols: [['w', 'w'], [T`\lambda`, 'lam'], [T`\lambda_1`, 'l1'], [T`\lambda_2`, 'l2'], [T`\lambda_3`, 'l3'], ['R', 'R'], ['R_0', 'R0'], ['R_f', 'Rf'], [T`\sigma`, 's'], ['U', 'U'], ['W_1', 'W1'], ['W_2', 'W2'], [T`\pi_1`, 'p1'], [T`\pi_2`, 'p2'], [T`\mu`, 'mu'], ['S', 'S'], ['K', 'K'], [T`VaR_\alpha`, 'VaR'], ['R_P', 'RP'], [T`\sigma_P`, 'sP'], ['L', 'L'], [T`\delta`, 'd'], [T`\Sigma`, 'Sig'], ['R_{New}', 'RN'], [T`\beta_{New}`, 'bN'], [T`\phi`, 'phi'], ['L_P', 'LP'], ['L_i', 'Li'], ['w_i', 'wi'], ['b_P', 'bP'], ['b_i', 'bi'], [T`\bar b`, 'bb'], [T`\mu_P`, 'muP']],
    terms: [['autocorrelation', 'Relation of consecutive returns to each other.'], ['appraisals', 'Estimates of value without a sale.'], ['skewness', 'Asymmetry of the distribution.'], ['kurtosis', 'Thickness of the tails.'], ['short selling', 'Selling a borrowed asset.'], ['Sharpe ratio', 'Excess return per unit of volatility.'], ['certainty equivalent', 'Certain amount giving the same utility as the bet.'], ['value at risk', 'Loss exceeded only with a small given probability.']],
  });
})();
