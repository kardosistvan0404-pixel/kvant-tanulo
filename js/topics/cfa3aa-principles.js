/* CFA Level III · Asset Allocation · Principles of Asset Allocation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, rng, normal, normInv, normCdf, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  // Négy eszközosztály: feltevések a fejezet összes ábrájához
  const NM = ['Global shares', 'Emerging shares', 'Government bonds', 'Property'], COL = [C1, C2, C5, C4];
  const MU = [0.065, 0.08, 0.03, 0.055], SD = [0.16, 0.23, 0.05, 0.12];
  const RHO = [[1, 0.75, 0.05, 0.55], [0.75, 1, 0, 0.45], [0.05, 0, 1, 0.1], [0.55, 0.45, 0.1, 1]];
  const V = SD.map((a, i) => SD.map((b, j) => RHO[i][j] * a * b));
  const variance = w => w.reduce((s, a, i) => s + a * w.reduce((t, b, j) => t + b * V[i][j], 0), 0);
  const GRID = (() => { const g = []; for (let a = 0; a <= 20; a++) for (let b = 0; b <= 20 - a; b++) for (let c = 0; c <= 20 - a - b; c++) { const w = [a, b, c, 20 - a - b - c].map(x => x / 20); g.push([w, variance(w)]); } return g; })();
  const best = (mu, l, cap = [1, 1, 1, 1]) => { let m = -9, r = GRID[0]; for (const g of GRID) { const w = g[0]; if (w[0] > cap[0] + 1e-9 || w[1] > cap[1] + 1e-9 || w[2] > cap[2] + 1e-9 || w[3] > cap[3] + 1e-9) continue; const u = w[0] * mu[0] + w[1] * mu[1] + w[2] * mu[2] + w[3] * mu[3] - 0.5 * l * g[1]; if (u > m) { m = u; r = g; } } return r; };
  const wbars = w => bars(w.map((x, i) => ({ label: NM[i], w: x * 100, color: COL[i], text: p0(x) })));

  function vizUtil(root) {
    const f = frame(root, 'Which allocation is worth more to this client?', 'Certainty equivalent: expected return minus the penalty for risk.');
    const l = slider(f.ctr, { label: 'Risk aversion λ', min: 1, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Minimum acceptable return', min: -0.05, max: 0.04, step: 0.005, value: 0.02, format: p1 }, upd);
    const A = [['Cautious', 0.042, 0.055], ['Balanced', 0.056, 0.095], ['Growth', 0.069, 0.15]];
    function upd() {
      const R = A.map(a => [a[0], a[1], a[2], a[1] - 0.5 * l.value * a[2] ** 2, (a[1] - r.value) / a[2]]), bu = R.reduce((a, b) => b[3] > a[3] ? b : a), bs = R.reduce((a, b) => b[4] > a[4] ? b : a);
      f.plot.innerHTML = table(['Allocation', 'Expected return', 'Volatility', 'Certainty equivalent', 'Safety-first ratio', 'Chance below the minimum'], R.map(x => [x[0], p1(x[1]), p1(x[2]), x === bu ? `<b style="color:${C3}">${p2(x[3])}</b>` : p2(x[3]), x === bs ? `<b style="color:${C3}">${n2(x[4])}</b>` : n2(x[4]), p0(normCdf(-x[4]))]));
      f.out.innerHTML = `<span>By utility: <b>${bu[0]}</b></span><span>By safety first: <b>${bs[0]}</b></span>`;
      explain(f.calc, [
        ['Certainty equivalent of the balanced one:', T`${P(A[1][1], 1)} - 0.5\cdot ${F(l.value, 1)}\cdot ${F(A[1][2], 3)}^2 = ${P(R[1][3], 2)}`],
        ['Safety-first ratio of the same:', T`\frac{${P(A[1][1], 1)} - (${P(r.value, 1)})}{${P(A[1][2], 1)}} = ${F(R[1][4], 2)}`],
        ['The two questions differ. One asks what the whole distribution is worth, the other only how likely it is that we fall below a limit.', null],
      ]);
    }
    upd();
  }

  function vizGigo(root) {
    const f = frame(root, 'Small change in, large change out', 'Optimal weights with four asset classes. Move one expected return by half a point.');
    const e = slider(f.ctr, { label: 'Expected return of emerging shares', min: 0.06, max: 0.1, step: 0.0025, value: 0.08, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Expected return of property', min: 0.035, max: 0.075, step: 0.0025, value: 0.055, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Risk aversion λ', min: 1, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Upper limit for each class', min: 0.25, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      const mu = [MU[0], e.value, MU[2], h.value], [w, v] = best(mu, l.value, Array(4).fill(c.value)), m = w.reduce((s, x, i) => s + x * mu[i], 0), z = w.filter(x => x < 0.001).length;
      f.plot.innerHTML = wbars(w);
      f.out.innerHTML = `<span>Expected return: <b>${p1(m)}</b></span><span>Volatility: <b>${p1(Math.sqrt(v))}</b></span><span>Classes with zero weight: <b>${z}</b></span>`;
      explain(f.calc, [
        ['The optimiser looks for the highest value of:', T`${P(m, 2)} - 0.5\cdot ${F(l.value, 1)}\cdot ${F(Math.sqrt(v), 3)}^2 = ${P(m - 0.5 * l.value * v, 2)}`],
        ['It treats estimates as if they were certain: it moves everything into the class that seems a little better. It buys the largest positive error.', null],
        ['An upper limit helps, but with many limits the result is what we wanted beforehand, not an optimum.', null],
      ]);
    }
    upd();
  }

  function vizBL(root) {
    const f = frame(root, 'Black and Litterman: start from the market, add an opinion', 'Reverse optimisation: which expected returns would explain the weights of the world market?');
    const l = slider(f.ctr, { label: 'Risk aversion of the market', min: 2, max: 5, step: 0.1, value: 3, format: n1 }, upd);
    const v = slider(f.ctr, { label: 'Our opinion: emerging shares, difference from the implied', min: -0.03, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'How sure are we?', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const W = [0.45, 0.08, 0.37, 0.1], rf = 0.02;
    function upd() {
      const pi = V.map(r => l.value * r.reduce((s, x, j) => s + x * W[j], 0)), d = k.value * v.value, adj = pi.map((x, i) => x + d * V[1][i] / V[1][1]), [w] = best(adj, l.value), vu = V[1][1];
      f.plot.innerHTML = table(['Asset class', 'Market weight', 'Implied return', 'After our opinion', 'New weight'], NM.map((n, i) => [n, p0(W[i]), p2(rf + pi[i]), p2(rf + adj[i]), `<b>${p0(w[i])}</b>`]));
      f.out.innerHTML = `<span>Emerging shares: <b>${p0(W[1])} → ${p0(w[1])}</b></span>`;
      explain(f.calc, [
        ['Implied excess return = risk aversion × covariance with the market portfolio. For emerging shares:', T`${F(l.value, 1)}\cdot ${F(pi[1] / l.value, 4)} = ${P(pi[1], 2)}`],
        ['With the riskless rate:', T`${P(pi[1], 2)} + 2\% = ${P(pi[1] + rf, 2)}`],
        ['The opinion enters in proportion to our certainty:', T`${P(k.value, 0)}\cdot(${P(v.value, 2)}) = ${P(d, 2)}`],
        ['Related classes also move a little (global shares: ' + PP(d * V[1][0] / vu, 2).replace('\\%', '%').replace('{,}', ',') + '), so the weights change smoothly. Weights are rounded to 5%, so small opinions do not always show.', null],
      ]);
    }
    upd();
  }

  function vizRes(root) {
    const f = frame(root, 'Resampling: average of many possible worlds', 'The expected returns are drawn 200 times around the estimate; each time we optimise; the weights are averaged.');
    const s = slider(f.ctr, { label: 'Uncertainty of the estimates', min: 0, max: 0.03, step: 0.0025, value: 0.015, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Risk aversion λ', min: 1, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    let seed = 3; button(f, 'New 200 worlds', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), a = [0, 0, 0, 0], N = 200, one = best(MU, l.value)[0];
      for (let i = 0; i < N; i++) best(MU.map((m, j) => m + s.value * (j === 2 ? 0.3 : 1) * normal(R)), l.value)[0].forEach((x, j) => a[j] += x / N);
      f.plot.innerHTML = table(['Asset class', 'One optimisation', 'Average of 200'], NM.map((n, i) => [n, p0(one[i]), `<b>${p0(a[i])}</b>`]));
      f.out.innerHTML = `<span>Classes with positive weight: ${one.filter(x => x > 0.001).length} → <b>${a.filter(x => x > 0.005).length}</b></span>`;
      explain(f.calc, [
        ['In each world another class wins, so the average is more diversified and stable: a small change in the estimate does not turn it upside down.', null],
        ['Criticism: it may favour risky classes (they win big in some worlds), it inherits the errors of the original estimates, and has no strict theoretical foundation.', null],
      ]);
    }
    upd();
  }

  function vizRisk(root) {
    const f = frame(root, 'Risk budget: where does the risk come from?', 'Three classes. Is the allocation optimal? Then excess return / marginal risk is the same everywhere.');
    const a = slider(f.ctr, { label: 'Global shares', min: 0, max: 1, step: 0.01, value: 0.6, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Property', min: 0, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const I = [0, 2, 3], ex = [0.045, 0.01, 0.035];
    function upd() {
      const pr = Math.min(p.value, 1 - a.value), w = [a.value, 1 - a.value - pr, pr], C = I.map(i => I.reduce((s, j, k) => s + V[i][j] * w[k], 0)), sd = Math.sqrt(w.reduce((s, x, i) => s + x * C[i], 0)), mc = C.map(c => c / sd), ac = mc.map((m, i) => m * w[i]), q = ex.map((e, i) => e / mc[i]), S = ex.reduce((s, e, i) => s + e * w[i], 0) / sd;
      f.plot.innerHTML = table(['Class', 'Weight', 'Marginal risk', 'Contribution', 'Share of risk', 'Excess return / marginal risk'], I.map((i, k) => [NM[i], p0(w[k]), n3(mc[k]), p2(ac[k]), `<b>${p0(ac[k] / sd)}</b>`, n2(q[k])]));
      f.out.innerHTML = `<span>Volatility: <b>${p1(sd)}</b></span><span>Sharpe ratio: <b>${n3(S)}</b></span><span>${Math.max(...q) - Math.min(...q) < 0.03 ? '<b>Practically optimal</b>' : `Buy more of: <b>${NM[I[q.indexOf(Math.max(...q))]]}</b>`}</span>`;
      explain(f.calc, [
        ['Marginal risk of shares = beta to the portfolio × volatility of the portfolio:', T`${F(C[0] / sd ** 2, 2)}\cdot ${P(sd, 1)} = ${F(mc[0], 3)}`],
        ['Contribution = weight × marginal risk:', T`${P(w[0], 0)}\cdot ${F(mc[0], 3)} = ${P(ac[0], 2)}`],
        ['Contributions add up to the whole volatility:', T`${ac.map(x => P(x, 2)).join(' + ')} = ${P(sd, 2)}`],
        ['At the optimum each ratio equals the Sharpe ratio of the portfolio. Here a lot of shares does not only mean a lot of money, but almost all the risk.', null],
      ]);
    }
    upd();
  }

  function vizMC(root) {
    const f = frame(root, 'Monte Carlo: how long does the money last?', 'Wealth 1,000 thousand. Withdrawals at the end of each year, rising with 2% inflation. 500 paths.');
    const w = slider(f.ctr, { label: 'Withdrawal, first year', min: 10, max: 100, step: 2, value: 46, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Shares', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 5, max: 40, step: 1, value: 30, format: n0 }, upd);
    let seed = 12; button(f, 'New paths', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), m = s.value * 0.065 + (1 - s.value) * 0.03, sd = Math.sqrt((s.value * 0.16) ** 2 + ((1 - s.value) * 0.05) ** 2 + 2 * s.value * (1 - s.value) * 0.05 * 0.16 * 0.05), P0 = []; let ok = 0;
      for (let i = 0; i < 500; i++) { let v = 1000; const p = [1000]; for (let t = 1; t <= n.value; t++) { v = v > 0 ? Math.max(0, v * (1 + m + sd * normal(R)) - w.value * 1.02 ** (t - 1)) : 0; p.push(v); } if (v > 0) ok++; P0.push(p); }
      const q = z => Array.from({ length: n.value + 1 }, (_, t) => { const c = P0.map(p => p[t]).sort((a, b) => a - b); return [t, c[Math.floor(z * 499)]]; }), hi = Math.max(1200, q(0.9)[n.value][1], ...q(0.9).map(x => x[1]));
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, n.value], label: 'Year', format: n0 }, y: { domain: [0, hi * 1.05], label: 'Wealth', format: n0 }, legend: [{ label: 'best tenth', color: C3 }, { label: 'median', color: C1 }, { label: 'worst tenth', color: C2 }], series: [{ type: 'line', data: q(0.9), color: C3, width: 2 }, { type: 'line', data: q(0.5), color: C1, width: 3 }, { type: 'line', data: q(0.1), color: C2, width: 2 }] });
      f.out.innerHTML = `<span>The money lasts in <b>${p0(ok / 500)}</b> of the paths</span><span>Return ${p1(m)}, volatility ${p1(sd)}</span>`;
      explain(f.calc, [
        ['One step on one path:', T`V_{t+1} = V_t(1 + r) - \text{withdrawal}`],
        ['Mean and variance know only one period. The simulation handles cash flows, taxes, rebalancing and the order of returns: a crash in the first years hurts much more than later.', null],
        ['For the client “eight times out of ten” says more than a volatility.', null],
      ]);
    }
    upd();
  }

  function vizLia(root) {
    const f = frame(root, 'Hedging portfolio + return-seeking portfolio', 'Liabilities 100. The hedge moves with the liabilities, the rest may take risk.');
    const a = slider(f.ctr, { label: 'Assets', min: 70, max: 160, step: 1, value: 118, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Hedging portfolio, % of liabilities', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'Change of liabilities (rates)', min: -0.25, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Return on the rest', min: -0.5, max: 0.4, step: 0.05, value: -0.3, format: p0 }, upd);
    function upd() {
      const H = Math.min(a.value, 100 * h.value), R = a.value - H, H1 = H * (1 + y.value), R1 = R * (1 + s.value), L1 = 100 * (1 + y.value), A1 = H1 + R1, M = Math.max(A1, L1, a.value);
      f.plot.innerHTML = bars([{ label: 'Hedge now', w: H / M * 100, color: C5, text: n1(H) }, { label: 'Return-seeking now', off: H / M * 100, w: R / M * 100, color: C4, text: n1(R) }, { label: 'Assets after', w: A1 / M * 100, color: C1, text: n1(A1) }, { label: 'Liabilities after', w: L1 / M * 100, color: C2, text: n1(L1) }]);
      f.out.innerHTML = `<span>Funding ratio: ${p0(a.value / 100)} → <b>${p0(A1 / L1)}</b></span><span>Surplus: ${n1(a.value - 100)} → <b>${n1(A1 - L1)}</b></span>`;
      explain(f.calc, [
        ['Assets afterwards:', T`${F(H, 1)}\cdot ${F(1 + y.value, 2)} + ${F(R, 1)}\cdot ${F(1 + s.value, 2)} = ${F(A1, 1)}`],
        ['Liabilities afterwards:', T`100\cdot ${F(1 + y.value, 2)} = ${F(L1, 1)}`],
        [a.value > 100 && h.value === 1 ? 'With a full hedge the pension is safe, whatever happens to the rest. Only an overfunded plan can do this.' : a.value < 100 ? 'An underfunded plan cannot hedge everything and also seek return. Either contributions are needed, or part of the hedge is given up.' : 'Partial hedge: more return, but the funding ratio depends on the market.', null],
      ]);
    }
    upd();
  }

  function vizMod(root) {
    const f = frame(root, 'Goals-based: which module is best for this goal?', 'For each module: the return achieved at least, with the required probability.');
    const h = slider(f.ctr, { label: 'Horizon, years', min: 1, max: 40, step: 1, value: 10, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Required probability', min: 0.5, max: 0.99, step: 0.01, value: 0.8, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Amount of the goal, thousand', min: 50, max: 3000, step: 50, value: 600, format: n0 }, upd);
    const M = [['A', 0.031, 0.025], ['B', 0.042, 0.05], ['C', 0.053, 0.085], ['D', 0.063, 0.125], ['E', 0.071, 0.17]];
    function upd() {
      const z = normInv(p.value), R = M.map(m => m[1] - z * m[2] / Math.sqrt(h.value)), i = R.indexOf(Math.max(...R)), hi = Math.max(...R.map(Math.abs), 0.01);
      f.plot.innerHTML = bars(M.map((m, k) => ({ label: `Module ${m[0]} (${p1(m[1])}, ${p1(m[2])})`, off: R[k] < 0 ? 40 - Math.abs(R[k]) / hi * 40 : 40, w: Math.abs(R[k]) / hi * (R[k] < 0 ? 40 : 60), color: k === i ? C3 : R[k] < 0 ? C2 : C1, text: p1(R[k]) })));
      f.out.innerHTML = `<span>Best: <b>module ${M[i][0]}</b>, at least ${p2(R[i])} a year</span><span>To be set aside now: <b>${n0(g.value / (1 + R[i]) ** h.value)} thousand</b></span>`;
      explain(f.calc, [
        ['Minimum return of module ' + M[i][0] + ' with a probability of ' + p0(p.value) + ':', T`${P(M[i][1], 1)} - ${F(z, 3)}\cdot\frac{${P(M[i][2], 1)}}{\sqrt{${h.value}}} = ${P(R[i], 2)}`],
        ['Amount needed today:', T`\frac{${g.value}}{(1 + ${F(R[i], 4)})^{${h.value}}} = ${n0(g.value / (1 + R[i]) ** h.value)}`],
        ['Weights of the modules together give the allocation of the client. Goals may be fulfilled also if the money is not enough for all: then the probability of the less important is lowered.', null],
      ]);
    }
    upd();
  }

  function vizHeur(root) {
    const f = frame(root, 'Rules of thumb side by side', 'Three classes: global shares, government bonds, property.');
    const a = slider(f.ctr, { label: 'Age of the client', min: 20, max: 90, step: 1, value: 45, format: n0 }, upd);
    function upd() {
      const I = [0, 2, 3], sg = w => Math.sqrt(w.reduce((s, x, i) => s + x * w.reduce((t, y, j) => t + y * V[I[i]][I[j]], 0), 0)), rc = w => { const s2 = sg(w) ** 2; return w[0] * w.reduce((t, y, j) => t + y * V[0][I[j]], 0) / s2; };
      let rp = [1 / 3, 1 / 3, 1 / 3]; for (let k = 0; k < 400; k++) { const s2 = sg(rp) ** 2, c = rp.map((x, i) => x * rp.reduce((t, y, j) => t + y * V[I[i]][I[j]], 0) / s2); rp = rp.map((x, i) => x * (1 / 3 / c[i]) ** 0.3); const t = rp[0] + rp[1] + rp[2]; rp = rp.map(x => x / t); }
      const e = Math.min(1, (120 - a.value) / 100), L = [['120 − age', [e, 1 - e, 0]], ['60/40', [0.6, 0.4, 0]], ['1/N', [1 / 3, 1 / 3, 1 / 3]], ['Risk parity', rp], ['Endowment model (sketch)', [0.4, 0.1, 0.5]]];
      f.plot.innerHTML = table(['Rule', 'Shares', 'Bonds', 'Property, alternatives', 'Volatility', 'Share of risk from shares'], L.map(([n, w]) => [n, ...w.map(p0), p1(sg(w)), `<b>${p0(rc(w))}</b>`]));
      f.out.innerHTML = `<span>By age, shares: <b>${p0(e)}</b></span>`;
      explain(f.calc, [
        ['Share weight by the age rule:', T`120 - ${a.value} = ${120 - a.value}\%`],
        ['Risk parity: each class contributes a third of the risk. Therefore it holds many bonds, and usually needs leverage to reach the desired return. It does not consider expected returns.', null],
        ['1/N does not estimate anything, and therefore does not go wrong in estimation. In practice it often does no worse than an optimiser.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3aa/principles', level: 'III',
    kicker: 'CFA Level III · Asset Allocation',
    title: 'Principles of Asset Allocation',
    lead: 'The optimiser of Markowitz is brilliant and naive: it believes every number we enter. This chapter shows how to tame it, how to include liabilities and goals, and why simple rules of thumb often do surprisingly well.',
    tex: T`U = \htmlClass{c-beta}{E(R)} - \tfrac{1}{2}\htmlClass{c-prem}{\lambda\sigma^2}`,
    legend: [['c-beta', 'expected return'], ['c-prem', 'penalty for risk: risk aversion × variance']],
    story: [
      ['pr-mvo', '<path d="M22 54 C22 30 50 14 104 10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="50" cy="24" r="6" fill="currentColor"/><path d="M12 54 H108 M12 54 V8" stroke="currentColor" stroke-width="2"/>', 'Mean and variance', 'And its cures'],
      ['pr-risk', '<path d="M60 32 L60 8 A24 24 0 0 1 82 42 Z" fill="var(--hero-accent)"/><path d="M60 32 L82 42 A24 24 0 1 1 60 8 Z" fill="currentColor" opacity=".55"/>', 'Risk and time', 'Risk budget, simulation'],
      ['pr-liab', '<rect x="22" y="14" width="30" height="40" fill="currentColor" opacity=".6"/><rect x="66" y="22" width="30" height="32" fill="currentColor"/><rect x="22" y="14" width="30" height="8" fill="var(--hero-accent)"/>', 'Liabilities', 'Three approaches'],
      ['pr-goal', '<circle cx="28" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="92" cy="32" r="12" fill="var(--hero-accent)"/>', 'Goals and rules of thumb', 'Modules, 1/N, parity'],
    ],
    secs: [
      ['pr-theory', 'Theory', 'Theory: the optimiser and its weaknesses', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Mean–variance optimisation</b><p>Weights that give the highest return for a given risk.</p></div>
<div><b>Efficient frontier</b><p>The set of such portfolios.</p></div>
<div><b>Risk aversion λ</b><p>From 1 to 10, on average about 4.</p></div>
<div><b>Certainty equivalent</b><p>A riskless return worth the same to the client.</p></div>
<div><b>Corner portfolio</b><p>Where a class enters or leaves the frontier.</p></div>
<div><b>Implied return</b><p>The expected return that explains the market weights.</p></div>
<div><b>Funding ratio</b><p>Assets / liabilities.</p></div>
<div><b>Module</b><p>A ready-made portfolio with a given return and risk.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>At Goldman Sachs around 1990 <b>Fischer Black</b> and <b>Robert Litterman</b> were struggling with an optimiser for bonds of several countries: if the forecast for German bonds changed by a tenth of a point, the whole portfolio turned upside down. Their solution was to begin with what the market already knows, and to move away from it only as far as our own opinion justifies. <b>Harry Markowitz</b> himself said that for his own pension he had simply divided his money half and half between shares and bonds. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The weak point is not the mathematics but the input. Every method of this chapter either improves the input (reverse optimisation, Black and Litterman), averages the output (resampling), limits it (constraints), or asks a different question (liabilities, goals).</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Only mean and variance count.</b> Real returns have fat tails and are skewed. Cure: other measures, such as CVaR.</p>
<p><b>2. One period.</b> No cash flows, tax or rebalancing. Cure: simulation.</p>
<p><b>3. Estimates are exact.</b> They are not; error of the expected return does the most damage.</p>
<p><b>4. There are only assets.</b> The liability and the goal are missing. Cure: the second half of the chapter.</p>
</div>`],
      ['pr-mvo', 'Mean and variance', 'Mean–variance optimisation and its cures', T`
<viz util>
<div class="fgrid">
<div class="fcard"><span class="flabel">Utility, numbers as decimals</span>$$U = E(R) - 0.5\lambda\sigma^2$$</div>
<div class="fcard"><span class="flabel">Utility, numbers in percent</span>$$U = E(R) - 0.005\lambda\sigma^2$$</div>
<div class="fcard"><span class="flabel">Safety first</span>$$\frac{E(R) - R_L}{\sigma}$$</div>
</div>
<viz gigo>
<table class="t"><tr><th>Criticism</th><th>Cure</th></tr>
<tr><td>1. Sensitive to inputs</td><td>reverse optimisation, Black–Litterman, constraints, resampling</td></tr>
<tr><td>2. Concentrated weights</td><td>the same</td></tr>
<tr><td>3. Ignores skewness and fat tails</td><td>CVaR or a wider utility function</td></tr>
<tr><td>4. Diversifies money, not risk sources</td><td>factor-based allocation, risk budget</td></tr>
<tr><td>5. Ignores liabilities</td><td>surplus optimisation, hedging portfolio</td></tr>
<tr><td>6. One period</td><td>Monte Carlo simulation</td></tr></table>
<viz bl>
<div class="fcard"><span class="flabel">Reverse optimisation</span>$$\pi_i = \lambda\,\beta_{i,M}\,\sigma_M^2$$</div>
<viz res>`],
      ['pr-risk', 'Risk and time', 'Human capital, simulation, illiquid assets, risk budget, factors', T`
<viz risk>
<div class="fgrid">
<div class="fcard"><span class="flabel">Marginal contribution</span>$$MCTR_i = \beta_{i,P}\,\sigma_P$$</div>
<div class="fcard"><span class="flabel">Absolute contribution</span>$$ACTR_i = w_i\cdot MCTR_i$$</div>
<div class="fcard"><span class="flabel">Optimum</span>$$\frac{E(R_i) - r_f}{MCTR_i} = SR_P$$</div>
</div>
<viz mc>
<h3>Three special inputs</h3>
<div class="compare">
<div class="card"><h4>Human capital, own house</h4><p>Enter as an asset whose weight is fixed at its present size. A safe salary is modelled as an inflation-linked bond, a risky one as a mixture with shares. Including them increases the capacity to bear risk.</p></div>
<div class="card"><h4>Illiquid assets</h4><p>Good index is lacking, and what there is, cannot be bought; a single fund has specific risk. Solutions: leave them out and set their weight separately; use data of the actual fund; or use data of the whole class, knowing that it differs.</p></div>
<div class="card"><h4>Factors instead of classes</h4><p>Factor portfolios are long–short: size, value, credit, duration. Correlations are low, but if the two sets of building blocks cover the same, the result is not better. Whoever forecasts in factors should allocate in factors.</p></div>
</div>`],
      ['pr-liab', 'Liabilities', 'Liability-relative allocation', T`
<table class="t"><tr><th>Characteristic of the liability</th><th>Why does it matter?</th></tr>
<tr><td>Fixed or contingent</td><td>a contingent one (pension, damage) is uncertain in amount and date</td></tr>
<tr><td>Legal or quasi-legal</td><td>how serious is it if we do not pay?</td></tr>
<tr><td>Duration, convexity</td><td>to be matched with bonds</td></tr>
<tr><td>Size relative to the sponsor</td><td>a small firm can hardly help its large pension fund</td></tr>
<tr><td>Factors of future payments</td><td>inflation, wages, longevity</td></tr>
<tr><td>Timing (longevity)</td><td>payments last as long as people live</td></tr>
<tr><td>Regulation</td><td>discount rate, minimum funding</td></tr></table>
<viz lia>
<table class="t"><tr><th></th><th>Surplus optimisation</th><th>Hedging / return-seeking</th><th>Integrated asset–liability</th></tr>
<tr><td>Idea</td><td>mean and variance on the surplus</td><td>two separate portfolios</td><td>assets and liabilities chosen together</td></tr>
<tr><td>Complexity</td><td>simple</td><td>simple</td><td>complex</td></tr>
<tr><td>Relation of assets and liabilities</td><td>linear correlation</td><td>linear or not</td><td>linear or not</td></tr>
<tr><td>Funding</td><td>any</td><td>overfunded (in the basic form)</td><td>any</td></tr>
<tr><td>Periods</td><td>one</td><td>one</td><td>several</td></tr>
<tr><td>Typical user</td><td>pension fund</td><td>conservative pension fund</td><td>bank, insurer</td></tr></table>
<div class="fcard"><span class="flabel">Surplus objective</span>$$U = E(R_S) - 0.5\lambda\sigma_S^2,\qquad R_S = \frac{\Delta A - \Delta L}{A_0}$$</div>`],
      ['pr-goal', 'Goals and rules of thumb', 'Goals-based allocation, rules of thumb, rebalancing', T`
<viz mod>
<p><b>Compared with the institutional method:</b> goals are fewer and may change; horizons are several; the measure of risk is probability; and tax of the individual matters. The modules have to be revised every year with market expectations.</p>
<viz heur>
<table class="t"><tr><th>Rule</th><th>Strength</th><th>Weakness</th></tr>
<tr><td>120 − age</td><td>simple, shares fall with age</td><td>ignores wealth, goals, salary</td></tr>
<tr><td>60/40</td><td>diversified, cheap</td><td>90% of the risk comes from shares</td></tr>
<tr><td>Endowment model</td><td>illiquidity premium, active skill</td><td>needs size, experience, long horizon</td></tr>
<tr><td>Risk parity</td><td>balanced risk</td><td>ignores expected return, needs leverage</td></tr>
<tr><td>1/N</td><td>no estimation error</td><td>depends on how we define classes</td></tr></table>
<h3>Rebalancing: what decides the corridor?</h3>
<table class="t"><tr><th>Factor</th><th>If it is higher, the corridor is</th></tr>
<tr><td>transaction cost</td><td>wider</td></tr>
<tr><td>risk tolerance</td><td>wider</td></tr>
<tr><td>correlation with the rest</td><td>wider</td></tr>
<tr><td>volatility of the class</td><td>narrower</td></tr>
<tr><td>volatility of the rest</td><td>narrower</td></tr></table>
<p>With taxes, asymmetric corridors and rebalancing within tax-free accounts help. Illiquid classes are often balanced with listed substitutes or futures.</p>`],
      ['pr-prac', 'In practice', 'How is it done in practice? An allocation study', T`
<ol class="steps">
<li><b>Baseline</b><span class="who">analyst</span><p>Weights of the global market, reverse optimisation: implied returns.</p></li>
<li><b>Opinions</b><span class="who">strategy team</span><p>Emerging shares +1%, certainty 50%.</p></li>
<li><b>Constraints</b><p>No short selling; illiquid at most 20%.</p></li>
<li><b>Optimisation, 500 resamplings</b><p>Three candidates on the frontier.</p></li>
<li><b>Simulation</b><p>Twenty years, with contributions and pensions. Candidate B: funding ratio below 80% in 12% of the cases.</p></li>
<li><b>Stress</b><p>2008 and 2022 again: how many contributions would be needed?</p></li>
<li><b>Decision</b><span class="who">committee</span><p>Candidate B with a somewhat larger hedge. Corridors, reasons and responsible persons in the minutes.</p></li>
</ol>`],
    ],
    viz: { util: vizUtil, gigo: vizGigo, bl: vizBL, res: vizRes, risk: vizRisk, mc: vizMC, lia: vizLia, mod: vizMod, heur: vizHeur },
    qa: [
      ['List the main criticisms of mean–variance optimisation and their cures.', 'It is very sensitive to inputs and gives concentrated weights: reverse optimisation, Black–Litterman, constraints and resampling help. It ignores skewness and fat tails: use CVaR. It may diversify money but not risk sources: use factors. It ignores liabilities and is single-period: use liability-relative methods and simulation.', ['inputs, concentration', 'higher moments', 'liabilities, one period']],
      ['How does the Black–Litterman model work?', 'It begins with market weights and calculates by reverse optimisation the expected returns that make them optimal. These are then adjusted by the investor’s own views, in proportion to certainty, and a new optimisation is run. The result is diversified and changes smoothly with the views.', ['implied returns', 'views with certainty', 'diversified result']],
      ['When is an allocation optimal from a risk budgeting perspective?', 'If the ratio of expected excess return to marginal contribution to risk is the same for every class, and equals the Sharpe ratio of the portfolio. Otherwise moving money to the class with the higher ratio improves the portfolio. Contributions to risk add up to total volatility.', ['equal ratios', 'Sharpe ratio', 'ACTR sums up']],
      ['Compare the three liability-relative approaches.', 'Surplus optimisation is mean–variance applied to the surplus; simple, single-period, for any funding ratio. The hedging/return-seeking approach covers liabilities with a hedging portfolio and invests the rest for return; in its basic form it needs an overfunded plan. The integrated approach chooses assets and liabilities together in several periods, for banks and insurers.', ['surplus', 'two portfolios', 'joint, multi-period']],
      ['What is the logic of goals-based allocation?', 'The client’s money is divided into sub-portfolios. For each goal, given the horizon and the required probability, the module with the highest minimum return is chosen. Discounting the goal at this return gives the capital needed. The weights of the modules together give the overall allocation.', ['minimum return', 'module', 'discounting']],
    ],
    probs: [
      ['Recommend and justify (5 points)', 'λ = 6. X: return 7%, volatility 12%. Y: 5.5%, 8%. Z: 4%, 4%. The client also wants to minimise the chance of less than 1%. Recommend.', [
        ['Utility', T`$$X: 7 - 3\cdot 1.44 = 2.68\%,\quad Y: 5.5 - 3\cdot 0.64 = 3.58\%,\quad Z: 4 - 3\cdot 0.16 = 3.52\%$$`],
        ['Safety first', T`$$X: 0.50,\quad Y: 0.56,\quad Z: 0.75$$`],
        ['Recommendation', 'By utility Y is minimally better (3.58 against 3.52), but by safety first Z clearly is. As the client also stated the second wish, Z is justified; the loss of utility is only 0.06 points.']]],
      ['Risk budget (4 points)', 'Portfolio volatility 11%, Sharpe ratio 0.36. Shares: weight 55%, beta to the portfolio 1.5, excess return 5.9%. Calculate MCTR, ACTR, and determine whether the weight is optimal.', [
        ['MCTR', T`$$1.5\cdot 11\% = 16.5\%$$`],
        ['ACTR', T`$$0.55\cdot 16.5\% = 9.1\%\ \ (82\%\ \text{of the risk})$$`],
        ['Ratio', T`$$5.9/16.5 = 0.36$$ equal to the Sharpe ratio: optimal.`]]],
      ['Goals (6 points)', 'Goal: 400 thousand in 9 years with 90% probability (z = 1.28). Module P: 4%, 4%; module Q: 6%, 9%. Calculate the capital needed.', [
        ['P', T`$$4 - 1.28\cdot 4/3 = 2.29\%$$`],
        ['Q', T`$$6 - 1.28\cdot 9/3 = 2.16\%$$`],
        ['Choice', 'P, by a hair.'],
        ['Capital', T`$$400/1.0229^{9} = 326\ \text{thousand}$$`]]],
      ['Reverse optimisation (3 points)', 'λ = 3, market volatility 11%, beta of property to the market portfolio 0.7, riskless rate 2%. Implied return? We expect 5%: what follows?', [
        ['Excess', T`$$3\cdot 0.7\cdot 0.0121 = 2.54\%$$`],
        ['Total', T`$$2 + 2.54 = 4.54\%$$`],
        ['Consequence', 'Our opinion is higher by 0.46 points, so in the Black–Litterman model property gets more than its market weight, in proportion to our certainty.']]],
      ['Liability-relative method (3 points)', 'Pension fund: assets 230, liabilities 200, very cautious sponsor. Recommend a method, and state the size of the portfolios.', [
        ['Method', 'Hedging/return-seeking: the plan is overfunded, and the sponsor cautious.'],
        ['Sizes', '200 in long bonds and swaps matching the liabilities, 30 in shares and alternatives.'],
        ['Limit', 'Longevity and wage growth cannot be hedged perfectly.']]],
    ],
    vignette: '<p><b>Case.</b> Rosalind Achebe compares allocations for three clients. Client 1 has λ = 5. Portfolio K: return 6%, volatility 10%; portfolio M: 7.5%, 14%. An optimiser run with historical means put 78% in private equity and nothing in three other classes. Her assistant proposes adding eleven constraints, until the weights “look right”.</p><p>Client 2 is a pension fund with assets of 90 and liabilities of 100. Client 3, a couple, wants 800 thousand in 16 years with 75% probability (z = 0.674). Module G: 6.4%, 12%; module H: 4%, 5%.</p><p>In a third portfolio volatility is 12%, shares have a weight of 50% and a beta of 1.6 to the portfolio; their excess return is 5%, the Sharpe ratio of the portfolio 0.30.</p>',
    mcq: [
      ['Certainty equivalent of K for client 1:', ['3.5%', '5.5%', '2.6%'], 0, '6 − 2.5·1.'],
      ['Client 1 should choose:', ['K', 'M', 'either of the two'], 0, 'M: 7.5 − 4.9 = 2.6%.'],
      ['The result with 78% private equity shows:', ['sensitivity to inputs and concentration', 'the advantage of illiquid assets', 'too high λ'], 0, 'Small errors in the expected returns lead to extreme weights. The high historical return and smoothed risk of private equity are taken as certain.'],
      ['The problem with the assistant’s proposal:', ['with so many constraints it is no longer an optimisation', 'constraints are never permitted', 'it raises the concentration'], 0, 'The result is then determined by the constraints, that is, by the wishes of the assistant. Better inputs would be the right path.'],
      ['Better input is given by:', ['reverse optimisation', 'a longer computer run', 'higher weights in the past winner'], 0, 'It derives the returns implied by market weights, which are plausible as a whole, and only then adds one’s own opinions (Black–Litterman).'],
      ['The hedging/return-seeking approach in its basic form for client 2:', ['cannot be used, because it is underfunded', 'is ideal', 'needs λ = 0'], 0, 'The hedging portfolio would have to cover liabilities of 100 completely, but only 90 are available. Nothing would remain for the second portfolio.'],
      ['The minimum return of module G for client 3:', ['4.4%', '6.4%', '3.2%'], 0, '6.4 − 0.674·12/4.'],
      ['The best module for client 3, and the capital needed:', ['G, about 403 thousand', 'H, about 488 thousand', 'G, about 296 thousand'], 0, '800/1.0438^16.'],
      ['Absolute contribution of shares to risk in the third portfolio:', ['9.6%', '19.2%', '6.0%'], 0, '0.5·1.6·12.'],
      ['The weight of shares in the third portfolio:', ['is a bit too high', 'is optimal', 'is too low'], 0, '5/19.2 = 0.26 < 0.30.'],
      ['Resampling produces weights that are:', ['more diversified and stable', 'more concentrated', 'the same'], 0, 'Many simulated optimisations are averaged, so the accidental extremes of a single one cancel.'],
      ['Risk parity ignores:', ['expected returns', 'volatility', 'correlation'], 0, 'It equalises contributions to risk and needs only volatilities and correlations. Whether an asset is rewarded plays no role.'],
    ],
    sum: {
      formulas: [['utility', T`$E(R) - 0.5\lambda\sigma^2$`, 'percent: 0.005'], ['safety first', T`$(E(R) - R_L)/\sigma$`, 'highest is best'], ['implied return', T`$r_f + \lambda\beta\sigma_M^2$`, ''], ['MCTR, ACTR', T`$\beta\sigma_P$, $w\beta\sigma_P$`, ''], ['minimum return of a module', T`$E(R) - z\sigma/\sqrt{T}$`, ''], ['funding ratio', T`$A/L$`, '']],
      mistakes: [['0.005 with decimals.', 'With decimals 0.5.'], ['60/40 has 60% of its risk in shares.', 'About 90%.'], ['Hedging portfolio for an underfunded plan.', 'Only in part.'], ['z for 90% is 1.645.', 'One-sided 90%: 1.28.']],
      terms: [['GIGO', 'garbage in, garbage out'], ['resampled frontier', 'average of many frontiers'], ['views', 'own opinions in the Black–Litterman model'], ['endowment model', 'many alternatives and active managers'], ['quasi-legal liability', 'not legally binding, but expected'], ['corner portfolio', 'point on the frontier where the set of classes changes']],
      goals: [['Mean–variance optimisation, recommending, global portfolio', '<a href="#pr-mvo">Part 1</a>, T1–T2, P1, P4'], ['Economic balance sheet, simulation, liquidity, risk budgets, factors', '<a href="#pr-risk">Part 2</a>, T3, P2'], ['Liabilities, liability-relative approaches', '<a href="#pr-liab">Part 3</a>, T4, P5'], ['Goals-based allocation, heuristics, rebalancing', '<a href="#pr-goal">Part 4</a>, T5, P3']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3aa/overview">Overview of Asset Allocation</a>. Next: <a href="#/cfa3aa/constraints">Asset Allocation with Real-World Constraints</a>.',
    },
    defs: { U: ['Utility', 'Return adjusted for risk; also the certainty equivalent.'], R: ['Expected return', 'i: class, S: surplus.'], l: ['Risk aversion', 'From 1 to 10, usually 4.'], s: ['Volatility', 'M: market, P: portfolio, S: surplus.'], L: ['Minimum acceptable return', ''], p: ['Implied excess return', 'Explains the market weights.'], b: ['Beta', 'To the market portfolio (M) or to our portfolio (P).'], m: ['Marginal contribution to total risk', 'How much the risk rises if the weight rises a little.'], a: ['Absolute contribution to total risk', 'Adds up to the volatility.'], w: ['Weight', ''], S: ['Sharpe ratio of the portfolio', ''], f: ['Riskless rate', ''], rs: ['Return on the surplus', ''], d: ['Change', 'A: assets, L: liabilities, compared with starting assets.'], v: ['Value of the portfolio', ''], r: ['Return of the year', 'Random.'] },
    symbols: [['U', 'U'], ['E(R)', 'R'], ['E(R_i)', 'R'], ['E(R_S)', 'R'], [T`\lambda`, 'l'], [T`\sigma^2`, 's'], [T`\sigma_M^2`, 's'], [T`\sigma_P`, 's'], [T`\sigma_S^2`, 's'], [T`\sigma`, 's'], ['R_L', 'L'], [T`\pi_i`, 'p'], [T`\beta_{i,M}`, 'b'], [T`\beta_{i,P}`, 'b'], ['MCTR_i', 'm'], ['ACTR_i', 'a'], ['w_i', 'w'], ['SR_P', 'S'], ['r_f', 'f'], ['R_S', 'rs'], [T`\Delta A`, 'd'], [T`\Delta L`, 'd'], ['A_0', 'd'], ['V_t', 'v'], ['V_{t+1}', 'v'], ['r', 'r']],
    terms: [['CVaR', 'Average loss in the worst cases.'], ['longevity', 'How long people live.'], ['swaps', 'Exchange of interest payments; adds duration without buying bonds.'], ['Risk parity', 'Each class contributes the same risk.'], ['leverage', 'Investing with borrowed money.'], ['sponsor', 'The employer behind the pension fund.'], ['fat tails', 'Extreme returns more often than in a normal distribution.']],
  });
})();
