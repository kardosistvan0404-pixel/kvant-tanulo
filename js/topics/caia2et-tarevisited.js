/* CAIA Level II · Emerging Topics · Takahashi and Alexander Revisited (new for 2026/2027)
   All explanations, examples and questions are original. The fund library is simulated. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, normInv, normPdf, mean, sdev, band, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));
  const qt = (A, q) => { const S = [...A].sort((a, b) => a - b); return S[Math.min(S.length - 1, Math.max(0, Math.floor(q * S.length)))]; };
  const CALL = [0.25, 0.33, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5];

  function ta(G, L, B) {
    let nav = 0, un = 100; const c = [], d = [], v = [];
    for (let t = 1; t <= L; t++) { const C = CALL[Math.min(11, t - 1)] * un; un -= C; const g = nav * (1 + G), D = t === L ? g + C : g * (t / L) ** B; c.push(C); d.push(D); nav = g + C - D; v.push(nav); }
    return { c, d, v };
  }

  /* simulated library: 25 vintages of 12 funds, common market years, own quality */
  function library(seed) {
    const R = rng(seed), mk = Array.from({ length: 40 }, (_, y) => (y % 9 === 7 ? -0.28 : 0.02) + 0.09 * normal(R)), out = [];
    for (let v = 0; v < 25; v++) for (let i = 0; i < 12; i++) {
      const q = 0.075 * normal(R); let nav = 0, un = 100; const c = [], d = [], a = [];
      for (let t = 1; t <= 12; t++) { const m = mk[v + t - 1], g = Math.max(-0.7, 0.12 + q + 1.0 * m + 0.1 * normal(R)), C = Math.min(un, CALL[t - 1] * un * Math.max(0.3, 1 + 0.6 * m + 0.15 * normal(R))); un -= C; const w = nav * (1 + g), r = t === 12 ? 1 : Math.min(0.9, Math.max(0, (t / 12) ** 2.3 * (1 + 2.2 * m + 1.5 * q + 0.2 * normal(R)))), D = w * r; c.push(C); d.push(D); nav = w - D + (t === 12 ? 0 : C); if (t === 12) d[11] += C; a.push(nav); }
      out.push({ v, q, c, d, a, crisis: v % 9 >= 3 && v % 9 <= 7, tvpi: d.reduce((x, y) => x + y, 0) / c.reduce((x, y) => x + y, 0) });
    }
    return out;
  }
  const LIB = library(2027), VIN = Array.from({ length: 25 }, (_, v) => LIB.filter(f => f.v === v));

  function vizTa(root) {
    const f = frame(root, 'The original: one line into the future', 'Commitment of 100; calls 25%, 33%, then half of the rest each year.');
    const G = slider(f.ctr, { label: 'Growth a year G', min: -0.05, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const B = slider(f.ctr, { label: 'Bow factor B', min: 0.5, max: 5, step: 0.1, value: 2.3, format: n1 }, upd);
    const L = slider(f.ctr, { label: 'Life L (years)', min: 8, max: 16, step: 1, value: 12, format: n0 }, upd);
    function upd() {
      const m = ta(G.value, L.value, B.value), g = Y => [[0, 0], ...Y.map((y, i) => [i + 1, y])], cum = m.c.map((_, i) => m.d.slice(0, i + 1).reduce((a, b) => a + b, 0) - m.c.slice(0, i + 1).reduce((a, b) => a + b, 0)), tv = m.d.reduce((a, b) => a + b, 0) / m.c.reduce((a, b) => a + b, 0), z = [...cum, ...m.v];
      draw(f.plot, { height: 210, x: { domain: [0, L.value], label: 'Year', format: n0 }, y: { domain: [Math.min(...z) * 1.1, Math.max(...z) * 1.08], label: 'Per 100 of commitment', format: n0 }, legend: [{ label: 'net asset value', color: C1 }, { label: 'cumulative net cash flow', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: g(m.v), color: C1, width: 3 }, { type: 'line', data: g(cum), color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Multiple (TVPI): <b>${n2(tv)}</b></span><span>Greatest cash need: <b>${n0(-Math.min(...cum))}</b></span><span>Year of return to zero: <b>${cum.findIndex((x, i) => x >= 0 && i > 0) + 1 || 'never'}</b></span>`;
      explain(f.calc, [
        ['Distribution rate in year 6:', T`\left(\frac{6}{${L.value}}\right)^{${F(B.value, 1)}} = ${P((6 / L.value) ** B.value, 0)}`],
        ['Distribution in year 6:', T`${P((6 / L.value) ** B.value, 0)}\cdot ${F(m.v[4], 1)}\cdot(1 + ${pr(G.value, 2)}) = ${F(m.d[5], 1)}`],
        ['A few understandable assumptions, a complete plan. But the line looks more certain than it is: whoever enters G = 12% gets exactly the world in which 12% is earned every year.', null],
      ]);
    }
    upd();
  }

  function vizJen(root) {
    const f = frame(root, 'The average need is not the need on average', 'Net call next year is uncertain. Only a positive net call needs cash.');
    const m = slider(f.ctr, { label: 'Average net call (million)', min: -40, max: 40, step: 1, value: 0, format: s0 }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation (million)', min: 1, max: 50, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const z = m.value / s.value, E = m.value * normCdf(z) + s.value * normPdf(z), X = linspace(m.value - 3.5 * s.value, m.value + 3.5 * s.value, 90), D = X.map(x => normPdf((x - m.value) / s.value) / s.value);
      draw(f.plot, { height: 180, x: { domain: [X[0], X[90]], label: 'Net call (million)', format: n0 }, y: { domain: [0, Math.max(...D) * 1.1], label: 'Density', format: n2 }, series: [{ type: 'area', data: X.map((x, i) => [x, x > 0 ? D[i] : 0]), base: 0, color: C2 }, { type: 'line', data: X.map((x, i) => [x, D[i]]), color: C1, width: 3 }, { type: 'vline', value: 0, color: MUTED }] });
      f.out.innerHTML = `<span>Need calculated from the average: <b>${n1(Math.max(0, m.value))}</b></span><span>Average of the need: <b>${n1(E)}</b></span><span>Probability of needing cash: <b>${p0(normCdf(z))}</b></span>`;
      explain(f.calc, [
        ['Average of the need:', T`${pr(m.value, 0)}\cdot\Phi(${F(z, 2)}) + ${s.value}\cdot\varphi(${F(z, 2)}) = ${F(E, 1)}`],
        ['Jensen’s inequality: for a curved function the average of results differs from the result of averages. Cash needs, carried interest and loss of value upon forced sale are all curved. A single average path therefore systematically conceals the need.', null],
      ]);
    }
    upd();
  }

  function sim(nF, N, mode, seed, crisisOnly) {
    const R = rng(seed), V = crisisOnly ? VIN.filter(x => x[0].crisis) : VIN, out = [], all = V.flat();
    for (let k = 0; k < N; k++) { const net = Array(12).fill(0), v = V[Math.floor(R() * V.length)]; for (let j = 0; j < nF; j++) { const z = mode === 'same' ? v[Math.floor(R() * v.length)] : all[Math.floor(R() * all.length)]; for (let t = 0; t < 12; t++) net[t] += (z.d[t] - z.c[t]) / nF; } out.push(net); }
    return out;
  }

  function vizBoot(root) {
    const f = frame(root, 'Drawing from history instead of assuming', 'Library of 300 simulated funds from 25 vintages. Your portfolio is copied by funds drawn from it, 1,500 times.');
    const n = slider(f.ctr, { label: 'Funds in the portfolio', min: 1, max: 30, step: 1, value: 8, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Draw only vintages hit by a crisis (0 no, 1 yes)', min: 0, max: 1, step: 1, value: 0, format: x => (x ? 'yes' : 'no') }, upd);
    function upd() {
      const S = sim(n.value, 1500, 'same', 11 + n.value, c.value === 1).map(a => { let u = 0; return a.map(x => (u += x)); }), Q = q => [[0, 0], ...Array.from({ length: 12 }, (_, t) => [t + 1, qt(S.map(a => a[t]), q)])], lo = Q(0.05), md = Q(0.5), hi = Q(0.95), m = ta(0.12, 12, 2.3); let u = 0; const line = [[0, 0], ...m.c.map((x, i) => [i + 1, (u += m.d[i] - x)])], z = [...lo, ...hi, ...line].map(p => p[1]), need = S.map(a => -Math.min(...a));
      draw(f.plot, { height: 230, x: { domain: [0, 12], label: 'Year', format: n0 }, y: { domain: [Math.min(...z) * 1.1, Math.max(...z) * 1.05], label: 'Cumulative net cash flow per 100', format: n0 }, legend: [{ label: '5th, 50th, 95th percentile', color: C1 }, { label: 'single line of the original model', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: lo, color: C1, width: 2, dash: true }, { type: 'line', data: hi, color: C1, width: 2, dash: true }, { type: 'line', data: md, color: C1, width: 3 }, { type: 'line', data: line, color: C2, width: 2.6 }] });
      f.out.innerHTML = `<span>After 12 years: 5% <b>${s0(lo[12][1])}</b>, median <b>${s0(md[12][1])}</b>, 95% <b>${s0(hi[12][1])}</b></span><span>Single line: <b>${s0(line[12][1])}</b></span><span>Cash need in 95% of cases at most: <b>${n0(qt(need, 0.95))}</b>, single line ${n0(-Math.min(...line.map(p => p[1])))}</span>`;
      explain(f.calc, [
        ['Procedure: draw a vintage, take from it as many real courses as your portfolio has funds, scale them to your commitments, add them up. Repeat. Finally sort the results of each year.', null],
        ['The percentiles are read off, not assumed. More funds narrow the band, but never to zero: all funds of the same time share the same economy. The library here is simulated; the bandwidths are only an illustration.', null],
      ]);
    }
    upd();
  }

  function vizCyc(root) {
    const f = frame(root, 'Drawing each fund separately deceives', 'The same library, two ways of drawing. Distribution of the net cash flow in a given year.');
    const n = slider(f.ctr, { label: 'Funds in the portfolio', min: 1, max: 40, step: 1, value: 20, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Year of the funds’ life', min: 2, max: 12, step: 1, value: 7, format: n0 }, upd);
    function upd() {
      const g = md => sim(n.value, 1500, md, 5, false).map(a => a[y.value - 1]), A = g('same'), B = g('mix'), lo = Math.min(...A, ...B), hi = Math.max(...A, ...B, lo + 1), K = 24, w = (hi - lo) / K, H = Z => { const h = Array(K).fill(0); Z.forEach(z => h[Math.min(K - 1, Math.floor((z - lo) / w))]++); return h.map((c, i) => [lo + (i + 0.5) * w, c / Z.length]); }, a = H(A), b = H(B);
      draw(f.plot, { height: 200, x: { domain: [lo, hi], label: `Net cash flow in year ${y.value} per 100`, format: n0 }, y: { domain: [0, Math.max(...a.map(p => p[1]), ...b.map(p => p[1])) * 1.1], label: 'Share', format: p0 }, legend: [{ label: 'funds of the same vintage', color: C1 }, { label: 'each fund from any vintage', color: C2 }], series: [{ type: 'line', data: a, color: C1, width: 3 }, { type: 'line', data: b, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Standard deviation: same vintage <b>${n1(sdev(A))}</b>, mixed <b>${n1(sdev(B))}</b></span><span>5th percentile: <b>${n1(qt(A, 0.05))}</b> against <b>${n1(qt(B, 0.05))}</b></span>`;
      explain(f.calc, [
        ['Independent draws let the risk fall with the root of the number of funds:', T`\frac{\sigma}{\sqrt{${n.value}}}`],
        ['In reality all funds experience the same recession. If you draw from the same calendar period, this common part remains. If you mix the vintages, it is averaged away, and the portfolio seems safer than it is.', null],
      ]);
    }
    upd();
  }

  function vizRes(root) {
    const f = frame(root, 'How large should the reserve be?', 'Net call of the coming year from the simulation.');
    const m = slider(f.ctr, { label: 'Average net call (million)', min: -20, max: 60, step: 1, value: 18, format: s0 }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation (million)', min: 1, max: 40, step: 1, value: 14, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Desired certainty', min: 0.5, max: 0.995, step: 0.005, value: 0.95, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Cost of cash (yearly shortfall in return)', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const K = p => Math.max(0, m.value + s.value * normInv(p)), X = linspace(0.5, 0.995, 80), r = K(q.value);
      draw(f.plot, { height: 180, x: { domain: [0.5, 1], label: 'Certainty', format: p0 }, y: { domain: [0, Math.max(1, K(0.995)) * 1.05], label: 'Reserve (million)', format: n0 }, series: [{ type: 'line', data: X.map(p => [p, K(p)]), color: C1, width: 3 }, { type: 'points', data: [[q.value, r]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Reserve: <b>${n1(r)}</b> million</span><span>The average model would say: <b>${n1(Math.max(0, m.value))}</b></span><span>Yearly cost: <b>${n2(r * c.value)}</b> million</span>`;
      explain(f.calc, [
        ['Reserve:', T`${pr(m.value, 0)} + ${F(normInv(q.value), 3)}\cdot ${s.value} = ${F(m.value + s.value * normInv(q.value), 1)}`],
        ['With the average the money is insufficient in half of the cases. The last percentage points of certainty are the most expensive. In practice one covers the usual fluctuation with cash and the rest with a credit line or liquid bonds.', null],
      ]);
    }
    upd();
  }

  function vizNum(root) {
    const f = frame(root, 'How many funds must the library contain?', 'The estimate of the 5th percentile fluctuates if there are few comparable funds. 300 imaginary libraries.');
    const n = slider(f.ctr, { label: 'Comparable funds in the library', min: 10, max: 300, step: 10, value: 40, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Percentile', min: 0.02, max: 0.5, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const R = rng(99), true_ = 1.6 * Math.exp(0.4 * normInv(p.value)), A = []; for (let k = 0; k < 300; k++) A.push(qt(Array.from({ length: n.value }, () => 1.6 * Math.exp(0.4 * normal(R))), p.value));
      const lo = Math.min(...A), hi = Math.max(...A, lo + 0.05), K = 22, w = (hi - lo) / K, h = Array(K).fill(0); A.forEach(a => h[Math.min(K - 1, Math.floor((a - lo) / w))]++);
      draw(f.plot, { height: 180, x: { domain: [lo, hi], label: 'Estimated percentile of the multiple', format: n2 }, y: { domain: [0, Math.max(...h) / 300 * 1.1], label: 'Share of libraries', format: p0 }, series: [{ type: 'line', data: h.map((c, i) => [lo + (i + 0.5) * w, c / 300]), color: C1, width: 3 }, { type: 'vline', value: Math.min(hi, Math.max(lo, true_)), color: C2 }] });
      f.out.innerHTML = `<span>True value: <b>${n2(true_)}</b></span><span>90% of estimates lie between <b>${n2(qt(A, 0.05))}</b> and <b>${n2(qt(A, 0.95))}</b></span><span>Observations below the percentile: <b>${n1(n.value * p.value)}</b></span>`;
      explain(f.calc, [
        ['Observations that determine the percentile:', T`${n.value}\cdot ${P(p.value, 0)} = ${F(n.value * p.value, 1)}`],
        ['The median is estimated well with 40 funds, the edge is not: there two funds decide. Whoever filters the library too finely (strategy, size, region, vintage) gets “similar” funds and useless percentiles. Filter as roughly as you can justify.', null],
      ]);
    }
    upd();
  }

  function vizBias(root) {
    const f = frame(root, 'If the weak funds are missing', 'Some managers stop reporting when things go badly.');
    const m = slider(f.ctr, { label: 'Share of missing funds in the weakest third', min: 0, max: 0.9, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const A = LIB.map(x => x.tvpi).sort((a, b) => a - b), R = rng(8), B = A.filter((_, i) => i >= 100 || R() >= m.value), row = (l, q) => [l, n2(qt(A, q)), n2(qt(B, q)), s2(qt(B, q) - qt(A, q))];
      f.plot.innerHTML = table(['Multiple (TVPI)', 'All funds', 'In the database', 'Error'], [row('5th percentile', 0.05), row('25th percentile', 0.25), row('Median', 0.5), ['Average', n2(mean(A)), n2(mean(B)), s2(mean(B) - mean(A))]], [0]);
      f.out.innerHTML = `<span>Funds in the database: <b>${B.length}</b> of 300</span><span>Share below 1: truly <b>${p0(A.filter(x => x < 1).length / A.length)}</b>, visible <b>${p0(B.filter(x => x < 1).length / B.length)}</b></span>`;
      explain(f.calc, [
        ['The distortion is largest exactly where one looks for safety: at the lower edge. A simulation with real funds is only as honest as the database. Ask how the provider obtains its data: from investors (more complete) or from managers voluntarily (more optimistic).', null],
      ]);
    }
    upd();
  }

  function vizCal(root) {
    const f = frame(root, 'Did the model state its uncertainty correctly?', 'Backtest with 200 past forecasts. A model states a 90% band; how often is the outcome outside?');
    const w = slider(f.ctr, { label: 'Width of the band relative to the correct one', min: 0.05, max: 2, step: 0.05, value: 0.6, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Systematic error (in standard deviations)', min: -1.5, max: 1.5, step: 0.1, value: 0.3, format: s1 }, upd);
    function upd() {
      const h = 1.645 * w.value, up = 1 - normCdf(h + b.value), dn = normCdf(-h + b.value), e = up + dn, z = (e * 200 - 20) / Math.sqrt(200 * 0.1 * 0.9), R = rng(41), pts = Array.from({ length: 200 }, (_, i) => [i + 1, normal(R)]), out = pts.filter(q => Math.abs(q[1] - b.value) > h), inn = pts.filter(q => Math.abs(q[1] - b.value) <= h);
      draw(f.plot, { height: 210, x: { domain: [0, 201], label: 'Forecast no.', format: n0 }, y: { domain: [-5, 5], label: 'Outcome (standard deviations)', format: n0 }, legend: [{ label: 'inside', color: MUTED }, { label: 'outside', color: C2 }], series: [{ type: 'hline', value: b.value + h, color: C1 }, { type: 'hline', value: b.value - h, color: C1 }, { type: 'points', data: inn, color: MUTED, r: 3 }, { type: 'points', data: out, color: C2, r: 4 }] });
      f.out.innerHTML = `<span>Expected outside: 10% = 20</span><span>With this model on average: <b>${p0(e)}</b>, in the sample <b>${out.length}</b></span><span>${Math.abs(z) > 1.96 ? '<b>Significantly wrong</b>' : 'No contradiction'} (z = ${s1(z)})</span>`;
      explain(f.calc, [
        ['Test:', T`z = \frac{${F(e * 200, 0)} - 20}{\sqrt{200\cdot 0.1\cdot 0.9}} = ${F(z, 1)}`],
        ['A model with only one line has a band of width zero: it is practically always “wrong”, without saying so. The better model is not only the one with smaller errors, but the one that knows its errors. Test on years the model has not seen.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which model would you use?', 'Formula model or historical simulation?', [
    ['A first plan in half an hour, understandable for the whole board.', 0, 'Part 3', ''],
    ['Size of the cash reserve that suffices in 95% of cases.', 1, 'Part 3', 'Needs a distribution.'],
    ['A new strategy without any comparable history.', 0, 'Part 3', 'Nothing to draw from.'],
    ['What would happen to our 14 existing funds in a year like 2009?', 1, 'Part 3', 'Choose the period.'],
    ['Only next year’s capital calls are of interest.', 0, 'Part 3', 'For calls no significant difference was found.'],
    ['Rating of a securitisation backed by fund shares.', 1, 'Part 3', 'Tranches depend on the tails.'],
  ], ['Takahashi–Alexander', 'Historical simulation']);

  KT.chapter({
    id: 'caia2et/tarevisited', level: 'C2',
    kicker: 'CAIA Level II · Emerging Topics · New chapter',
    title: 'Takahashi and Alexander Revisited',
    lead: 'Since 2002 investors have planned their private equity programmes with a model that has five inputs and one answer. It is simple, transparent and almost always wrong, because the future does not consist of one line. The new approach replaces assumptions with the real courses of earlier funds and supplies a whole range of answers.',
    tex: T`\htmlClass{c-beta}{f(E[X])} \ne \htmlClass{c-prem}{E[f(X)]}`,
    legend: [['c-beta', 'one average path'], ['c-prem', 'average over many paths']],
    story: [
      ['tr-orig', '<path d="M10 40 C30 60 50 56 66 34 S98 12 110 10" fill="none" stroke="currentColor" stroke-width="5"/>', 'The original model', 'One line'],
      ['tr-sim', '<path d="M10 40 C30 60 50 56 66 34 S98 12 110 6 M10 40 C30 56 50 54 66 44 S98 34 110 34 M10 40 C30 64 50 62 66 54 S98 56 110 56" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Historical simulation', 'Many real courses'],
      ['tr-test', '<path d="M12 18 H108 M12 46 H108" stroke="currentColor" stroke-width="4" stroke-dasharray="8 5"/><circle cx="28" cy="30" r="5" fill="currentColor"/><circle cx="52" cy="36" r="5" fill="currentColor"/><circle cx="76" cy="8" r="5" fill="var(--hero-accent)"/><circle cx="98" cy="28" r="5" fill="currentColor"/>', 'Backtest', 'Which one is better?'],
      ['tr-use', '<rect x="20" y="28" width="80" height="28" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><rect x="24" y="40" width="72" height="12" fill="var(--hero-accent)"/><path d="M60 6 V24 M52 16 L60 24 L68 16" stroke="currentColor" stroke-width="4" fill="none"/>', 'Use', 'Reserve, stress, portfolio'],
    ],
    secs: [
      ['tr-theory', '0. Theory', 'Why does one line not suffice?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Capital call</b><p>The fund demands part of the committed money.</p></div>
<div><b>Distribution</b><p>The fund returns money to investors.</p></div>
<div><b>Net asset value (NAV)</b><p>Estimated value of the investments still held.</p></div>
<div><b>Vintage</b><p>Year in which a fund begins to invest.</p></div>
<div><b>Deterministic model</b><p>The same inputs always give the same result.</p></div>
<div><b>Bootstrap</b><p>Drawing with replacement from real observations instead of an assumed distribution.</p></div>
<div><b>Percentile</b><p>Value below which a given percentage of cases lie.</p></div>
<div><b>Out-of-sample test</b><p>Measurement in a period that the model has not seen.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Dean Takahashi and Seth Alexander worked in the Yale University investment office, the pioneer of large private equity allocations, when they published their model in 2002. It was deliberately simple enough for a spreadsheet. Twenty years later large databases exist with the actual cash flows of thousands of funds, and computing time costs almost nothing. The bootstrap, invented by Bradley Efron in 1979, thus became usable for this question as well. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: average in, average out? No</h3>
<p>Imagine a river that is one metre deep on average. The average does not tell you whether you can cross it. The same applies to cash: the reserve is not used in the average year but in the bad one. Mathematically: if a function is curved, then <b>the average of the results is not the result of the average</b> (Jensen’s inequality).</p>
<viz vizJen>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Earlier funds resemble today’s.</b> Today companies are held longer, and <a href="#/caia2et/continuation">continuation funds</a> postpone exits. Older distribution rates may therefore be too fast.</p>
<p><b>2. The library is complete.</b> If weak funds are missing, the simulation is optimistic, above all at the lower edge.</p>
<p><b>3. Similar funds can be found.</b> For new strategies there is no history to draw from.</p>
<p><b>4. Funds are drawn from the same period.</b> Only then does the common economic cycle remain in the result.</p>
</div>`],
      ['tr-orig', '1. The original model', 'Strengths and weaknesses', T`
<p>The model is derived in detail in <a href="#/caia2rm/pacing">Commitment Pacing and Cash Flow</a>. Here only the core:</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Call</span>$$C_t = RC_t\,(CC - PIC_t)$$</div><div class="fcard"><span class="flabel">Distribution</span>$$D_t = RD_t\,NAV_{t-1}(1 + G)$$</div><div class="fcard"><span class="flabel">Distribution rate</span>$$RD_t = \left(\frac tL\right)^B$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Net asset value</span>$$NAV_t = NAV_{t-1}(1 + G) + C_t - D_t$$</div></div>
<viz vizTa>
<table class="t"><thead><tr><th>Strength</th><th>Weakness</th></tr></thead><tbody>
<tr><td>few inputs, easily explained</td><td>the result depends entirely on the user’s assumptions</td></tr>
<tr><td>applicable to new strategies as well</td><td>one estimate per period, no uncertainty</td></tr>
<tr><td>good starting point for stress scenarios</td><td>crises must be entered by hand</td></tr>
<tr><td>calls are estimated just as well as by newer models</td><td>growth and distribution rate are independent of each other, in reality not</td></tr>
</tbody></table>
<p>The most serious weakness is psychological: a single line suggests certainty. Decision makers forget that it was an assumption.</p>`],
      ['tr-sim', '2. Historical simulation', 'Copying your portfolio from real courses', T`
<h3>Procedure</h3>
<ol>
<li>Describe each fund in the <b>existing portfolio</b>: vintage, strategy, size, region, commitment, undrawn amount, current NAV.</li>
<li>Find <b>comparable real funds</b> in the library, at the same age.</li>
<li><b>Draw</b> one of them at random for each and scale its further cash flows to your own exposure.</li>
<li>Add up over all funds: one possible future of the portfolio.</li>
<li>Repeat thousands of times: a <b>distribution</b> of calls, distributions and NAV for each year.</li>
</ol>
<viz vizBoot>
<h3>What is better than a random formula?</h3>
<p>One could also add a random number to the formula model (as in <a href="#/caia2rm/pacing">the pacing chapter</a>). But a real course preserves the <b>connections within a fund</b>: weak funds call as much, distribute more slowly and live longer. Whoever invents these connections usually forgets some.</p>
<h3>The most important detail: common cycle</h3>
<viz vizCyc>
<h3>The library</h3>
<viz vizNum>
<viz vizBias>`],
      ['tr-test', '3. Backtest', 'Which model forecasts better?', T`
<table class="t"><thead><tr><th></th><th>Takahashi–Alexander</th><th>Historical simulation</th></tr></thead><tbody>
<tr><td>Input</td><td>assumptions G, L, B and call rates</td><td>data of the portfolio and fund history</td></tr>
<tr><td>Result</td><td>one path</td><td>entire distribution</td></tr>
<tr><td>Crisis</td><td>set by hand</td><td>choose the period</td></tr>
<tr><td>Calls</td><td colspan="2">no statistically significant difference in accuracy</td></tr>
<tr><td>Distributions, NAV</td><td>larger errors</td><td>significantly better up to about the fifth year</td></tr>
<tr><td>Weak point</td><td>arbitrary parameters</td><td>need for data; the past need not recur</td></tr>
</tbody></table>
<p>These results are reported by publications accompanying the new model. Two explanations are plausible: calls depend mainly on age and contract, hence little on the market, so a simple rule suffices. Distributions depend on quality, market and the existing NAV, all of which the simulation takes over from the actual portfolio. After about five years, however, the knowledge about today’s portfolio fades.</p>
<h3>How to test a band?</h3>
<viz vizCal>
<p>Three questions for each backtest: Was it <b>out of sample</b>? Was the library cut off at the time of the forecast, or did it contain later funds? Who conducted the test, and do they sell the model? General pitfalls are described in <a href="#/cfa2pm/backtest">Backtesting and Simulation</a>.</p>
<viz vizCase>`],
      ['tr-use', '4. Use', 'From the distribution to a decision', T`
<h3>Cash reserve</h3>
<viz vizRes>
<h3>Four fields of application</h3>
<table class="t"><thead><tr><th>Application</th><th>Question</th><th>Key figure</th></tr></thead><tbody>
<tr><td><b>Portfolio construction</b></td><td>How much must be committed to reach 20%?</td><td>probability of over- and undershooting the target</td></tr>
<tr><td><b>Cash management</b></td><td>How much must be available at any time?</td><td>95th percentile of net calls</td></tr>
<tr><td><b>Funds of funds</b></td><td>How much overcommitment is acceptable?</td><td>probability that calls cannot be met</td></tr>
<tr><td><b>Securitisation, fund loans</b></td><td>How safe is the senior tranche?</td><td>probability and size of loss at the lower edge</td></tr>
</tbody></table>
<h3>How to show it to a board</h3>
<ul>
<li>Never just one number: show median, 5th and 95th percentiles.</li>
<li>Translate them into sentences: “In one of twenty cases we need more than 45 million next year.”</li>
<li>Add a <b>real</b> crisis: “This is what the years from 2008 on would do to our present portfolio.”</li>
<li>Finally state the plan: which assets do we sell first, which credit line do we have?</li>
</ul>
<p>Both models complement each other: the formula for overview and for new strategies, the simulation for reserves and tails.</p>`],
      ['tr-prac', 'In practice', 'A foundation changes its model', T`
<ol class="steps">
<li><b>Inventory</b><span class="who">analyst, 2 weeks</span><p>All commitments with age, undrawn amount, NAV and strategy in one table.</p></li>
<li><b>Data source</b><span class="who">head of private markets</span><p>Choose a library; ask about origin, completeness and weak funds.</p></li>
<li><b>Comparison groups</b><span class="who">analyst</span><p>At least 50, better 100 funds per group; combine narrow strategies.</p></li>
<li><b>Base run</b><span class="who">analyst</span><p>Several thousand draws, common vintages, results for ten years.</p></li>
<li><b>Comparison</b><span class="who">team</span><p>The old model beside it: where does it lie within the band? Explain major deviations.</p></li>
<li><b>Stress</b><span class="who">risk manager</span><p>Only vintages before a crisis; additionally distributions delayed by two years.</p></li>
<li><b>Decision</b><span class="who">investment committee</span><p>Pacing, reserve, credit line, sale of old funds on the secondary market.</p></li>
<li><b>Review</b><span class="who">yearly</span><p>Did the outcome lie within the band? If it lies outside too often, revise the library.</p></li>
</ol>`],
    ],
    viz: { vizJen, vizTa, vizBoot, vizCyc, vizNum, vizBias, vizCal, vizCase, vizRes },
    qa: [
      ['When would you still choose the original model?', 'If there are few data, if the strategy is new, or if a quick and transparent plan is required. For capital calls its accuracy is not significantly worse. Its parameters can easily be explained to a board. It should be supplemented by stress scenarios, because it provides no uncertainty by itself.', ['lack of data', 'transparency', 'stress in addition']],
      ['Describe the steps of historical simulation.', 'First the characteristics of each existing fund are recorded: vintage, strategy, size, undrawn amount and NAV. For each fund similar real funds are sought in a library. One is drawn at random, and its cash flows are scaled to the own exposure. Summed over all funds this gives one course of the portfolio. Thousands of repetitions provide the distribution of calls, distributions and values.', ['characteristics', 'draw and scale', 'distribution']],
      ['Why does a deterministic model underestimate the need for liquidity?', 'The need is a curved function: only positive net calls require cash, and surpluses in good cases do not help in bad ones. By Jensen’s inequality the average need is therefore greater than the need in the average case. Moreover the reserve must cover not the average but an unfavourable percentile, which a single path cannot show.', ['non-linear', 'Jensen', 'percentile']],
      ['Why must funds be drawn from the same calendar period?', 'Funds of the same time experience the same economy, interest rates and exit markets. If every fund is drawn independently from any vintage, this common factor averages out, and risk seems to fall with the root of the number of funds. Drawing from the same period preserves the common cycle, so the lower percentiles remain realistic.', ['common factor', 'false diversification', 'tails']],
      ['Where is the simulation better according to backtests, and why only for a limited time?', 'It is significantly more accurate for distributions and net asset values up to about the fifth year, but not for calls. It uses the present state of the portfolio: age, value and type of funds. The further ahead the forecast, the more it depends on future investments and markets, about which today’s portfolio says nothing.', ['distributions, NAV', 'to the fifth year', 'initial information fades']],
    ],
    probs: [
      ['Small bootstrap (4 points)', 'Net cash flow in the fourth year of five past funds per 100 of commitment: −24, −8, 3, 14, 30. Average and median? Need with 300 of commitments in the worst fifth? Probability that two funds drawn independently both hit the worst case? And with a completely common cycle?', [
        ['Average, median', T`$$15/5 = 3;\quad 3$$`],
        ['Worst fifth', T`$$3\cdot 24 = 72$$`],
        ['Independent', T`$$0.2^2 = 4\%$$`],
        ['Common', T`$$20\%$$`],
        ['Interpretation', 'On average money comes in; nevertheless a reserve of 72 may be necessary.']]],
      ['Reserve (3 points)', 'Average net call 18 million, standard deviation 14 million. Reserve for 95% certainty? Yearly cost at a return shortfall of 4%? Reserve for 99%?', [
        ['95%', T`$$18 + 1.645\cdot 14 = 41.0$$`],
        ['Cost', T`$$41.0\cdot 4\% = 1.64\ \text{million}$$`],
        ['99%', T`$$18 + 2.326\cdot 14 = 50.6$$`]]],
      ['Jensen (3 points)', 'Net call is normally distributed with an average of 0 and a standard deviation of 20 million. What need does the average case show, and what is the average need?', [
        ['Average case', T`$$\max(0, 0) = 0$$`],
        ['Average need', T`$$\sigma\,\varphi(0) = 20\cdot 0.3989 = 8.0\ \text{million}$$`]]],
      ['Formula model (4 points)', 'NAV at the end of year 5: 80. G = 12%, L = 12, B = 2.3, call in year 6: 3. Distribution rate, distribution and NAV in year 6?', [
        ['Rate', T`$$(6/12)^{2.3} = 20.3\%$$`],
        ['Distribution', T`$$0.203\cdot 80\cdot 1.12 = 18.2$$`],
        ['NAV', T`$$89.6 + 3 - 18.2 = 74.4$$`]]],
      ['Backtest (4 points)', 'A model stated 90% bands for 200 forecasts. 35 outcomes were outside. Is this compatible with the model? What if there had been 24?', [
        ['Expectation', T`$$20,\ \text{standard deviation } \sqrt{200\cdot 0.1\cdot 0.9} = 4.24$$`],
        ['35', T`$$z = 15/4.24 = 3.5\ \Rightarrow\ \text{band too narrow}$$`],
        ['24', T`$$z = 0.9\ \Rightarrow\ \text{compatible}$$`],
        ['Note', 'The test assumes independent forecasts; overlapping years make it too strict.']]],
    ],
    vignette: '<p><b>Case.</b> The <b>Lindqvist Foundation</b> (600 million) holds 16 buyout funds with a NAV of 150 million and undrawn commitments of 110 million. Its spreadsheet by Takahashi and Alexander (G = 15%, B = 2.5) shows for next year: calls 38, distributions 41 million. The treasurer therefore keeps a cash reserve of 5 million.</p><p>Analyst Oona Marchetti runs a historical simulation with 60 comparable funds, drawing vintages jointly. Net call next year: average 2, standard deviation 16 million. Fifth percentile of the distributions: 19 million. In a second run a colleague draws each fund independently and gets a standard deviation of only 6 million.</p><p>The provider of the database collects data from managers who report voluntarily.</p>',
    mcq: [
      ['Net cash flow according to the spreadsheet:', ['+3 million', '−3 million', '+79 million', '−38 million'], 0, '41 − 38.'],
      ['Reserve for 95% certainty according to the joint simulation (normal approximation):', ['28.3 million', '5.0 million', '11.9 million', '18.0 million'], 0, '2 + 1.645 · 16.'],
      ['The current reserve of 5 million is sufficient with a probability of about:', ['57%', '95%', '43%', '80%'], 0, '(5 − 2) / 16 = 0.19; Φ = 57%.'],
      ['The colleague’s lower standard deviation results from:', ['neglect of the common cycle', 'a larger library', 'better data', 'longer life of the funds'], 0, 'If every fund comes from a different year, good and bad years cancel. In reality, all funds experience the same crisis together.'],
      ['Voluntary reporting probably distorts the results:', ['upwards, because weak funds are missing', 'downwards', 'not at all', 'only for calls'], 0, 'Whoever has poor results has no reason to report them.'],
      ['The estimate of the 5th percentile rests with 60 funds on about how many observations?', ['3', '60', '12', '30'], 0, '60 · 5%.'],
      ['In which quantity should the two models differ least?', ['calls', 'distributions', 'NAV', 'lower percentile of the NAV'], 0, 'Calls depend mainly on the age of the fund and are similar in both. Distributions and values depend on the market.'],
      ['Marchetti’s model is especially superior:', ['for distributions and NAV in the next years', 'for the tenth year', 'for new strategies without history', 'for calls next month'], 0, 'Over the next few years it uses the actual age and values of the funds. In distant years or for new strategies history helps little.'],
      ['To show the board the effect of a crisis, she should:', ['draw only vintages that experienced a crisis at the corresponding age', 'set G to 20%', 'draw every fund independently', 'only show the median'], 0, 'This shows directly what happened to funds of the same age. A higher growth rate or the median would do the opposite.'],
      ['Continuation funds have recently postponed exits. The simulation then probably shows distributions that are:', ['too early', 'too late', 'exactly right', 'negative'], 0, 'History contains few such extensions. The money therefore comes later than the simulation assumes.'],
      ['Which statement on the spreadsheet is right?', ['G and B are assumptions of the user, not results', 'It supplies the 95% band', 'It draws from real funds', 'It takes the common cycle into account'], 0, 'They are entered by hand, and results follow from them. Without distributions of outcomes the model cannot indicate a band.'],
      ['The best way to cover the need between 5 and 28 million:', ['a mixture of cash, liquid bonds and a committed credit line', 'sale of all funds', 'hope for distributions', 'new commitments'], 0, 'Only the likely part is kept in cash, the rest is accessible quickly without costing return all the time.'],
    ],
    sum: {
      formulas: [['distribution rate', T`$(t/L)^B$`, 'original model'], ['net asset value', T`$NAV_{t-1}(1+G) + C_t - D_t$`, ''], ['reserve', T`$\mu + z\,\sigma$`, 'or percentile of the simulation directly'], ['average need', T`$\mu\,\Phi(\mu/\sigma) + \sigma\,\varphi(\mu/\sigma)$`, ''], ['test of a band', T`$\dfrac{x - np}{\sqrt{np(1-p)}}$`, 'x: cases outside']],
      mistakes: [['The average plan covers the need.', 'Only in about half of the cases.'], ['Draw every fund independently.', 'Same period.'], ['The new model is always better.', 'Not for calls, not without data.'], ['Many draws = much information.', 'The number of real funds decides.']],
      terms: [['bootstrap', 'drawing with replacement from observations'], ['bow factor', 'determines how late distributions occur'], ['vintage', 'first investment year'], ['TVPI', 'total value divided by paid-in capital'], ['calibration', 'stated and actual frequencies agree'], ['pacing', 'plan of yearly commitments']],
      goals: [['The original model', '<a href="#tr-orig">Part 1</a>, T1, P4'], ['Historical simulation', '<a href="#tr-sim">Part 2</a>, T2, T4, P1'], ['Backtest', '<a href="#tr-test">Part 3</a>, T5, P5'], ['Use', '<a href="#tr-use">Part 4</a>, T3, P2–P3']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. The fund library in the charts is simulated. Previous: <a href="#/caia2et/web3">Web 3.0, Tokenisation and DeFi</a>. Next: <a href="#/caia2et/longterm">Long-Term Performance</a>.',
    },
    defs: { C: ['Capital call in year t', ''], RC: ['Call rate', 'share of the undrawn commitment'], CC: ['Commitment', ''], PIC: ['Capital paid in so far', ''], D: ['Distribution in year t', ''], RD: ['Distribution rate', ''], N: ['Net asset value', 'at the end of year t'], N1: ['Net asset value', 'at the end of the previous year'], G: ['Growth a year', ''], L: ['Life of the fund', ''], B: ['Bow factor', ''], t: ['Year', ''], mu: ['Average', ''], s: ['Standard deviation', ''], z: ['Quantile or test statistic', ''], Ph: ['Cumulative normal distribution', ''], ph: ['Normal density', ''], n: ['Number of forecasts', ''], p: ['Expected share outside', ''], x: ['Cases outside', ''], X: ['Uncertain input', ''], E: ['Expected value', ''], f: ['Function', 'for example the need for cash'] },
    symbols: [['C_t', 'C'], ['RC_t', 'RC'], ['CC', 'CC'], ['PIC_t', 'PIC'], ['D_t', 'D'], ['RD_t', 'RD'], ['NAV_t', 'N'], ['NAV_{t-1}', 'N1'], ['G', 'G'], ['L', 'L'], ['B', 'B'], ['t', 't'], [T`\mu`, 'mu'], [T`\sigma`, 's'], ['z', 'z'], [T`\Phi`, 'Ph'], [T`\varphi`, 'ph'], ['n', 'n'], ['p', 'p'], ['x', 'x'], ['X', 'X'], ['E', 'E'], ['f', 'f']],
    terms: [['overcommitment', 'Committing more than is available in cash, in expectation of distributions.'], ['credit line', 'Agreed possibility to borrow at any time.'], ['secondary market', 'Market in which existing fund shares are sold.'], ['securitisation', 'Conversion of assets into tradable securities.'], ['bootstrap', 'Drawing with replacement from real observations.'], ['out of sample', 'Data the model has not seen.']],
  });
})();
