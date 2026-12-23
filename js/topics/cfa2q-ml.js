/* CFA Level II · Quantitative Methods · Machine Learning
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, button, bars, table, F, FP, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mols, mean, caseLab } = KT.tools;
  const panes = f => { const a = document.createElement('div'), b = document.createElement('div'); f.plot.replaceChildren(a, b); return [a, b]; };

  function vizFit(root) {
    const f = frame(root, 'From too simple to too clever', 'The true relationship is a gentle curve. The model is estimated from 14 training points, and checked on 40 new ones. The degree of the polynomial is the complexity of the model.');
    const d = slider(f.ctr, { label: 'Complexity (degree)', min: 1, max: 9, step: 1, value: 3, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Noise', min: 0.1, max: 1, step: 0.1, value: 0.4, format: n1 }, upd);
    const R = rng(14), tx = linspace(-1, 1, 13), vx = linspace(-0.97, 0.97, 39), te = tx.map(() => normal(R)), ve = vx.map(() => normal(R)), g = x => Math.sin(2.2 * x) + 0.6 * x * x, B = (x, k) => Array.from({ length: k }, (_, i) => Math.cos((i + 1) * Math.acos(Math.max(-1, Math.min(1, x)))));
    function upd() {
      const y = tx.map((x, i) => g(x) + s.value * te[i]), v = vx.map((x, i) => g(x) + s.value * ve[i]), M = Array.from({ length: 9 }, (_, i) => mols(tx.map(x => B(x, i + 1)), y)), pr = (m, x) => m.b.reduce((a, b, i) => a + b * (i ? B(x, m.k)[i - 1] : 1), 0), rm = (m, X, Y) => Math.sqrt(mean(X.map((x, i) => (Y[i] - pr(m, x)) ** 2)));
      const tr = M.map(m => rm(m, tx, y)), va = M.map(m => rm(m, vx, v)), m = M[d.value - 1], best = va.indexOf(Math.min(...va)) + 1, [A, C] = panes(f), hi = Math.min(2.5, Math.max(...va) * 1.1);
      draw(A, { height: 240, autoFit: false, x: { domain: [-1.05, 1.05], label: 'Feature', format: KT.tools.an }, y: { domain: [-2.5, 3], label: 'Target', format: n0 }, legend: [{ label: 'training points', color: C1 }, { label: 'new points', color: MUTED }, { label: 'model', color: C2 }], series: [{ type: 'points', data: vx.map((x, i) => [x, v[i]]), color: MUTED, r: 2.5 }, { type: 'line', data: linspace(-1, 1, 160).map(x => [x, Math.max(-2.5, Math.min(3, pr(m, x)))]), color: C2, width: 3 }, { type: 'points', data: tx.map((x, i) => [x, y[i]]), color: C1, r: 5 }] });
      draw(C, { height: 200, autoFit: false, x: { domain: [1, 9], label: 'Complexity', format: n0 }, y: { domain: [0, hi], label: 'Typical error', format: KT.tools.an }, legend: [{ label: 'in sample', color: C1 }, { label: 'out of sample', color: C4 }], series: [{ type: 'vline', value: d.value, color: MUTED }, { type: 'line', data: tr.map((q, i) => [i + 1, q]), color: C1, width: 3 }, { type: 'line', data: va.map((q, i) => [i + 1, Math.min(hi, q)]), color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Error on training data: <b>${n2(tr[d.value - 1])}</b></span><span>On new data: <b>${n2(va[d.value - 1])}</b></span><span>Best complexity: <b>${best}</b></span><span>${d.value < best - 1 ? 'Too simple: bias error dominates' : d.value > best + 1 ? 'Too complex: variance error dominates' : 'About right'}</span>`;
      explain(f.calc, [
        ['Three parts of the error on new data: bias error (too rigid model), variance error (model bending after the noise), base error (noise that nobody can forecast).', null],
        ['The base error here equals the noise:', T`${F(s.value, 1)}`],
        ['The error on training data keeps falling with complexity:', T`${F(tr[0], 2)}\to ${F(tr[8], 2)}`],
        ['On new data it falls, then rises. The minimum is at a complexity of ' + best + ':', T`${F(va[best - 1], 2)}`],
      ]);
    }
    upd();
  }

  function vizLasso(root) {
    const f = frame(root, 'The variable that has to earn its place', 'Six standardised features explain a return. Their estimates without a penalty are given; λ is the price that every unit of coefficient has to pay.');
    const l = slider(f.ctr, { label: 'Penalty λ', min: 0, max: 1, step: 0.02, value: 0.3, format: n2 }, upd);
    const N = ['Value', 'Momentum', 'Size', 'Volatility', 'Number of employees', 'First letter of the name'], b = [0.9, 0.7, -0.45, -0.3, 0.12, 0.08], C = [C1, C2, C3, C4, C5, MUTED], sh = (v, k) => Math.sign(v) * Math.max(0, Math.abs(v) - k);
    function upd() {
      const L = l.value, w = b.map(v => sh(v, L)), G = linspace(0, 1, 100), left = w.filter(v => v).length, extra = b.reduce((s, v, i) => s + (v - w[i]) ** 2, 0), pen = 2 * L * w.reduce((s, v) => s + Math.abs(v), 0);
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, 1], label: 'Penalty λ', format: KT.tools.an }, y: { domain: [-0.5, 1], label: 'Coefficient', format: KT.tools.an }, legend: N.map((t, i) => ({ label: t, color: C[i] })), series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: L, color: MUTED }, ...b.map((v, i) => ({ type: 'line', data: G.map(k => [k, sh(v, k)]), color: C[i], width: 3 }))] });
      f.out.innerHTML = `<span>Features left: <b>${left} of 6</b></span><span>${N.filter((_, i) => w[i]).join(', ') || 'none'}</span>`;
      explain(f.calc, [
        ['LASSO minimises the squared errors plus the penalty:', T`SSE + \lambda\sum_k|\hat b_k|`],
        ['With uncorrelated, standardised features (and the penalty suitably scaled) the solution is simple: every coefficient gets closer to zero by λ, and stops there.', T`0.90\to ${F(w[0], 2)},\quad -0.45\to ${F(w[2], 2)},\quad 0.08\to ${F(w[5], 2)}`],
        ['The price of simplification is a slightly worse fit in the sample; the sum of the squared changes of the coefficients:', T`${F(extra, 3)}`],
        ['The penalty is a hyperparameter: chosen by us, usually with cross validation. It is only used for estimating; for forecasting the finished equation is applied.', null],
      ]);
    }
    upd();
  }

  function vizKnn(root) {
    const f = frame(root, 'Tell me who your neighbours are', 'Companies by debt and profitability: some went bankrupt, some did not. The new company (large point) gets the class of the majority of its k nearest neighbours.');
    const k = slider(f.ctr, { label: 'k: number of neighbours', min: 1, max: 39, step: 2, value: 5, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Debt of the new company', min: 0, max: 10, step: 0.25, value: 5.5, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'Its profitability', min: 0, max: 10, step: 0.25, value: 4.5, format: n1 }, upd);
    const R = rng(41), D = Array.from({ length: 50 }, (_, i) => { const b = i < 20; return [Math.max(0.2, Math.min(9.8, (b ? 6.7 : 3.9) + 1.7 * normal(R))), Math.max(0.2, Math.min(9.8, (b ? 3.4 : 6) + 1.7 * normal(R))), +b]; });
    function vote(a, b, K, skip) { return D.map((d, i) => [(d[0] - a) ** 2 + (d[1] - b) ** 2, d[2], i]).filter(q => q[2] !== skip).sort((p, q) => p[0] - q[0]).slice(0, K); }
    const err = K => D.filter((d, i) => (vote(d[0], d[1], K, i).reduce((s, q) => s + q[1], 0) > K / 2 ? 1 : 0) !== d[2]).length / 50;
    function upd() {
      const K = k.value, V = vote(x.value, y.value, K), bad = V.reduce((s, q) => s + q[1], 0), H = new Set(V.map(q => q[2]));
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 10], label: 'Debt', format: n0 }, y: { domain: [0, 10], label: 'Profitability', format: n0 }, legend: [{ label: 'survived', color: C3 }, { label: 'went bankrupt', color: C2 }], series: [...V.map(q => ({ type: 'segment', from: [x.value, y.value], to: [D[q[2]][0], D[q[2]][1]], color: MUTED, width: 1 })), { type: 'points', data: D.filter(d => !d[2]).map(d => [d[0], d[1]]), color: C3, r: 4 }, { type: 'points', data: D.filter(d => d[2]).map(d => [d[0], d[1]]), color: C2, r: 4 }, { type: 'points', data: [[x.value, y.value]], color: C1, r: 9 }] });
      f.out.innerHTML = `<span>Bankrupt among the ${K} neighbours: <b>${bad}</b></span><span>Classification: <b>${bad > K / 2 ? 'likely to go bankrupt' : 'likely to survive'}</b></span><span>Wrong classifications when each company is left out in turn: <b>${p0(err(K))}</b></span>`;
      explain(f.calc, [
        ['Distance from a neighbour (Euclidean):', T`d = \sqrt{(x_1 - x_2)^2 + (y_1 - y_2)^2}`],
        ['Vote of the nearest ones:', T`\frac{${bad}}{${K}} = ${P(bad / K, 0)}`],
        ['If k is too small, a single strange neighbour decides. If too large, everybody votes, and always the majority class of the whole sample wins. (Here 30 of 50 survived.) An odd k avoids a tie.', null],
        ['The scales matter as well: if debt were measured in thousands, it would determine the distance alone. This is why features are standardised.', null],
      ]);
    }
    upd();
  }

  function vizVote(root) {
    const f = frame(root, 'Wisdom of the crowd', 'Every tree is right only a little more often than a coin. How often is the majority right?');
    const n = slider(f.ctr, { label: 'Number of trees', min: 1, max: 101, step: 2, value: 25, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Accuracy of one tree', min: 0.4, max: 0.8, step: 0.01, value: 0.6, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Trees thinking alike', min: 0, max: 0.9, step: 0.1, value: 0, format: p0 }, upd);
    const bin = (N, q) => { let t = (1 - q) ** N, s = 0; for (let k = 0; k <= N; k++) { if (k > N / 2) s += t; t *= (N - k) / (k + 1) * q / (1 - q); } return s; };
    function upd() {
      const y = N => c.value * p.value + (1 - c.value) * bin(N, p.value), X = Array.from({ length: 51 }, (_, i) => 2 * i + 1), v = y(n.value);
      draw(f.plot, { height: 240, autoFit: false, x: { domain: [1, 101], label: 'Number of trees', format: n0, ticks: [1, 25, 50, 75, 101] }, y: { domain: [0, 1], label: 'Accuracy of the majority', format: p0 }, legend: [{ label: 'majority vote', color: C1 }, { label: 'one tree', color: C4 }], series: [{ type: 'hline', value: p.value, color: C4 }, { type: 'line', data: X.map(N => [N, y(N)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, v]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Accuracy of the majority: <b>${p1(v)}</b></span><span>Gain over one tree: <b>${p1(v - p.value)}</b></span>`;
      explain(f.calc, [
        [`If the trees err independently, the chance that more than half of ${n.value} are right:`, T`\sum_{k \gt ${n.value}/2}\binom{${n.value}}{k}${F(p.value, 2)}^k\,${F(1 - p.value, 2)}^{${n.value}-k} = ${P(bin(n.value, p.value), 1)}`],
        ['In a part of the cases, however, all trees think the same, and there is no benefit (simplified model):', T`${F(c.value, 1)}\cdot ${P(p.value, 0)} + ${F(1 - c.value, 1)}\cdot ${P(bin(n.value, p.value), 1)} = ${P(v, 1)}`],
        ['This is why a random forest gives each tree a different sample and a random part of the features: it makes them different on purpose. With an accuracy below 50% voting amplifies the error.', null],
      ]);
    }
    upd();
  }

  function vizPca(root) {
    const f = frame(root, 'Two numbers in one', 'Monthly changes of the 5-year and the 10-year yield. They mostly move together. Turn the axis: in which direction do the points spread the most?');
    const a = slider(f.ctr, { label: 'Angle of the axis, degrees', min: 0, max: 180, step: 1, value: 20, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of the two yields', min: -0.9, max: 0.98, step: 0.02, value: 0.9, format: n2 }, upd);
    const R = rng(19), Z = Array.from({ length: 120 }, () => [normal(R), normal(R)]); button(f, 'Find the first component', () => { a.value = Math.round(ang() * 180 / Math.PI); upd(); });
    const s1 = 1, s2 = 0.85, ang = () => { const c = r.value * s1 * s2, t = 0.5 * Math.atan2(2 * c, s1 ** 2 - s2 ** 2); return t < 0 ? t + Math.PI : t; };
    function upd() {
      const D = Z.map(z => [s1 * z[0], s2 * (r.value * z[0] + Math.sqrt(1 - r.value ** 2) * z[1])]), t = a.value * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], tot = s1 ** 2 + s2 ** 2, v = s1 ** 2 * u[0] ** 2 + s2 ** 2 * u[1] ** 2 + 2 * r.value * s1 * s2 * u[0] * u[1], q = ang(), best = (tot + Math.sqrt((s1 ** 2 - s2 ** 2) ** 2 + 4 * (r.value * s1 * s2) ** 2)) / 2;
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [-3.5, 3.5], label: 'Change of the 5-year yield (standardised)', format: n0 }, y: { domain: [-3.5, 3.5], label: 'Change of the 10-year yield', format: n0 }, legend: [{ label: 'months', color: C1 }, { label: 'chosen axis', color: C2 }, { label: 'projections', color: C4 }], series: [{ type: 'points', data: D, color: C1, r: 3 }, { type: 'segment', from: [-3.3 * u[0], -3.3 * u[1]], to: [3.3 * u[0], 3.3 * u[1]], color: C2, width: 2.5 }, { type: 'points', data: D.map(d => { const w = d[0] * u[0] + d[1] * u[1]; return [w * u[0], w * u[1]]; }), color: C4, r: 2.5 }] });
      f.out.innerHTML = `<span>Variance along the axis: <b>${p0(v / tot)}</b> of the total</span><span>The best axis (${n0(q * 180 / Math.PI)}°) captures <b>${p0(best / tot)}</b></span><span>Second component: <b>${p0(1 - best / tot)}</b></span>`;
      explain(f.calc, [
        ['Direction of the axis (its two weights):', T`(${F(u[0], 2)};\ ${F(u[1], 2)})`],
        ['Variance of the projections:', T`\footnotesize ${F(u[0], 2)}^2\cdot 1 + ${F(u[1], 2)}^2\cdot 0.7225 + 2\cdot ${FP(u[0], 2)}\cdot ${FP(u[1], 2)}\cdot ${FP(r.value * 0.85, 3)} = ${F(v, 3)}`],
        ['Compared with the total variance:', T`\frac{${F(v, 3)}}{1.7225} = ${P(v / tot, 0)}`],
        ['The best direction is the first eigenvector, its variance the first eigenvalue. The second is perpendicular to it. If the first captures 95%, one number describes both yields almost completely.', null],
      ]);
    }
    upd();
  }

  function vizMeans(root) {
    const f = frame(root, 'Finding groups without labels', 'Sixty shares by volatility and dividend yield. K-means repeats two steps: every point joins the nearest centre, then the centres move into the middle of their points.');
    const k = slider(f.ctr, { label: 'k: number of clusters', min: 1, max: 5, step: 1, value: 3, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Steps made', min: 0, max: 10, step: 1, value: 0, format: n0 }, upd);
    const R = rng(52), D = Array.from({ length: 60 }, (_, i) => { const c = [[2.5, 7], [6, 6.5], [6.5, 2.5]][i % 3]; return [c[0] + 0.85 * normal(R), c[1] + 0.85 * normal(R)].map(v => Math.max(0.2, Math.min(9.8, v))); }), S = [[1.5, 8.5], [7.5, 1.5], [4.4, 5.6], [9, 7.5], [2, 5]], COL = [C1, C2, C3, C4, C5];
    const run = (K, st) => { let c = S.slice(0, K).map(v => [...v]), w = []; const as = () => D.map(d => { let b = 0; c.forEach((q, j) => { if ((d[0] - q[0]) ** 2 + (d[1] - q[1]) ** 2 < (d[0] - c[b][0]) ** 2 + (d[1] - c[b][1]) ** 2) b = j; }); return b; }); w = as(); for (let i = 0; i < st; i++) { c = c.map((q, j) => { const g = D.filter((_, m) => w[m] === j); return g.length ? [mean(g.map(d => d[0])), mean(g.map(d => d[1]))] : q; }); w = as(); } return { c, w, ss: D.reduce((s, d, i) => s + (d[0] - c[w[i]][0]) ** 2 + (d[1] - c[w[i]][1]) ** 2, 0) }; };
    function upd() {
      const o = run(k.value, t.value), nx = run(k.value, t.value + 1), done = o.w.every((v, i) => v === nx.w[i]) && Math.abs(o.ss - nx.ss) < 1e-9;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 10], label: 'Volatility (scaled)', format: n0 }, y: { domain: [0, 10], label: 'Dividend yield (scaled)', format: n0 }, series: [...o.c.map((_, j) => ({ type: 'points', data: D.filter((_, i) => o.w[i] === j), color: COL[j], r: 4 })), ...o.c.map((c, j) => ({ type: 'points', data: [c], color: COL[j], r: 10 }))] });
      f.out.innerHTML = `<span>Sizes of the clusters: <b>${o.c.map((_, j) => o.w.filter(v => v === j).length).join(', ')}</b></span><span>Sum of squared distances from the centres: <b>${n0(o.ss)}</b></span><span>${done ? '<b>Nothing changes any more: finished</b>' : 'Not finished: move “Steps made”'}</span>`;
      explain(f.calc, [
        ['What the algorithm reduces in every step:', T`\sum_i\|x_i - \text{centre}_i\|^2 = ${F(o.ss, 1)}`],
        ['After the next step:', T`${F(nx.ss, 1)}`],
        ['With more clusters this sum always falls, so it cannot choose k alone. We look for the k after which the improvement becomes small (“elbow”).', T`${[1, 2, 3, 4, 5].map(K => `k = ${K}\\!: ${F(run(K, 25).ss, 0)}`).join(',\\ ')}`],
        ['The large dots are the centres. The result may depend on where they start from.', null],
      ]);
    }
    upd();
  }

  const O = ['Penalised regression', 'Tree or random forest', 'KNN or SVM', 'PCA', 'Clustering'];
  const vizPick = root => caseLab(root, 'Which algorithm for which question?', 'Choose the most suitable method.', [
    ['We want to forecast returns with 120 partly similar features. The relationship seems linear, and we would like a short equation.', 0, '', 'Continuous target, linear, too many features: LASSO.'],
    ['60 interest rates of different maturities are to be compressed into 3 factors.', 3, '', 'Dimension reduction without a target variable.'],
    ['500 shares have to be grouped by how similarly they move. Nobody knows how many groups there are.', 4, '', 'No labels: hierarchical clustering does not need the number of groups.'],
    ['Will the company go bankrupt? The credit officer wants to see the reasoning step by step, and there are complicated interactions.', 1, '', 'A classification tree can be drawn and explained.'],
    ['A new bond has to be given a rating similar to that of the bonds most like it.', 2, '', 'KNN: the class of the nearest neighbours.'],
    ['Companies must be separated into “buy” and “sell” with the widest possible margin.', 2, '', 'SVM looks for the boundary with the widest margin.'],
    ['The accuracy of a single tree is unstable: with slightly different data it draws something quite different.', 1, '', 'Random forest: many trees, a majority vote.'],
  ], O);

  KT.chapter({
    id: 'cfa2q/ml', level: 'II',
    kicker: 'CFA Level II · Quantitative Methods',
    title: 'Machine Learning',
    lead: 'Regression asks: how strong is the relationship I have thought of? Machine learning asks: is there any pattern in the data that would help me tomorrow? The freedom is larger, and so is the danger: whoever searches in enough places always finds something. This chapter is about the methods, and about how to keep them honest.',
    tex: T`\text{error on new data} = \htmlClass{c-beta}{\text{bias}} + \htmlClass{c-prem}{\text{variance}} + \text{base error}`,
    legend: [['c-beta', 'the model is too simple'], ['c-prem', 'the model has learnt the noise']],
    story: [
      ['ml-over', '<path d="M12 12 C40 48 70 50 108 14" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 12 C40 44 80 54 108 56" fill="none" stroke="currentColor" stroke-width="3"/>', 'Overfitting', 'Learning or cramming?'],
      ['ml-sup', '<path d="M20 56 L100 8" stroke="var(--hero-accent)" stroke-width="4"/><g fill="currentColor"><circle cx="26" cy="20" r="4"/><circle cx="44" cy="14" r="4"/><circle cx="38" cy="30" r="4"/></g><g fill="none" stroke="currentColor" stroke-width="3"><circle cx="78" cy="42" r="4"/><circle cx="94" cy="34" r="4"/><circle cx="90" cy="52" r="4"/></g>', 'Supervised', 'There is a right answer'],
      ['ml-ens', '<path d="M60 8 L34 28 M60 8 L86 28 M34 28 L22 50 M34 28 L46 50 M86 28 L74 50 M86 28 L98 50" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="46" cy="52" r="6" fill="var(--hero-accent)"/>', 'Trees and forests', 'Many weak votes'],
      ['ml-uns', '<g fill="currentColor"><circle cx="26" cy="20" r="4"/><circle cx="36" cy="14" r="4"/><circle cx="36" cy="28" r="4"/><circle cx="84" cy="42" r="4"/><circle cx="96" cy="36" r="4"/><circle cx="94" cy="50" r="4"/></g><g fill="none" stroke="var(--hero-accent)" stroke-width="3"><circle cx="33" cy="21" r="17"/><circle cx="91" cy="43" r="17"/></g>', 'Unsupervised', 'Structure without labels'],
    ],
    secs: [
      ['ml-theory', 'Theory', 'Theory: learning from examples', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Target</b><p>What we want to forecast (Y).</p></div>
<div><b>Feature</b><p>What we forecast it with (X).</p></div>
<div><b>Label</b><p>The known value of the target in the training data.</p></div>
<div><b>Supervised learning</b><p>There are labels. If the target is continuous: regression; if categories: classification.</p></div>
<div><b>Unsupervised learning</b><p>There are no labels. The machine looks for structure.</p></div>
<div><b>Hyperparameter</b><p>Set by us before learning, for example k or λ.</p></div>
<div><b>Generalisation</b><p>The model also performs well on data it has not seen.</p></div>
<div><b>Cross validation</b><p>The data take turns in the roles of training and checking.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1959 <b>Arthur Samuel</b>, an engineer at IBM, wrote a program that played draughts. He did not teach it good moves, but let it play against itself thousands of times, and it learnt from its own results. In 1962 it beat a strong amateur, and the expression “machine learning” spread with his paper. Random forests are from <b>Leo Breiman</b> (2001), who had earlier written about “two cultures”: one looks for the mechanism behind the data, the other only wants to forecast well. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: exam with unknown questions</h3>
<p>A student who memorises the answers of last year’s test gets full marks on that, and fails with new questions. This is overfitting. Therefore the data are divided into three: <b>training</b> data (textbook), <b>validation</b> data (mock exam, for setting the hyperparameters), <b>test</b> data (the real exam, once, at the end).</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The future resembles the past.</b> After a change of regime the best model may be useless.</p>
<p><b>2. The data are representative and large.</b> What is not in the sample cannot be learnt from it.</p>
<p><b>3. No distribution has to be assumed.</b> This is an advantage over regression, but in exchange there are no simple t-tests either.</p>
<p><b>4. The test data really remained untouched.</b> If we look at them ten times and always adjust, they have become training data.</p>
</div>`],
      ['ml-over', 'Overfitting', 'Overfitting, and two remedies', T`
<viz fit>
<table class="t"><tr><th>Error</th><th>Where can it be seen?</th><th>Typical for</th><th>With more data</th></tr>
<tr><td><b>Bias error</b></td><td>already large in sample</td><td>too simple, linear models</td><td>does not help</td></tr>
<tr><td><b>Variance error</b></td><td>small in sample, large out of sample</td><td>too complex, nonlinear models</td><td>helps</td></tr>
<tr><td><b>Base error</b></td><td>everywhere</td><td>noise of the world</td><td>does not help</td></tr></table>
<p>The <b>learning curve</b> shows accuracy as a function of the size of the training sample. In a good model the in-sample and the out-of-sample curves meet at a high level. If they meet low: bias. If there is a large gap between them: variance.</p>
<h3>Remedy 1: complexity costs</h3>
<p>A penalty is added for every feature, tree depth or coefficient (regularisation). See LASSO below.</p>
<h3>Remedy 2: k-fold cross validation</h3>
<ol class="steps">
<li><b>Divide</b><p>The data are divided randomly into k (say 5) equal parts.</p></li>
<li><b>Rotate</b><p>Learn on four, check on the fifth. Five times, always leaving out a different one.</p></li>
<li><b>Average</b><p>The average of the five errors is the estimate of the out-of-sample error.</p></li>
</ol>
<div class="box warn"><p>With time series data must not be mixed randomly: the model would learn from the future. There the check always has to come after the training period. More on this: <a href="#/cfa2pm/backtest">Backtesting</a>.</p></div>`],
      ['ml-sup', 'Supervised', 'Supervised learning I: penalty, margin, neighbours', T`
<h3>Penalised regression (LASSO)</h3>
<viz lasso>
<h3>Support vector machine (SVM)</h3>
<p>It looks for the line (in several dimensions a hyperplane) that separates two classes with the <b>widest margin</b>. Only the points lying on the edge of the margin, the <b>support vectors</b>, determine the boundary; a distant point may move without any effect. If the classes cannot be separated perfectly, <b>soft margin classification</b> allows some errors for a penalty. Uses: bankrupt or not, short or not, sorting texts.</p>
<div class="fcard"><span class="flabel">Width of the margin if the boundary is $w_1x_1 + w_2x_2 + b = 0$ and the support vectors give ±1</span>$$\frac{2}{\sqrt{w_1^2 + w_2^2}}$$</div>
<h3>K-nearest neighbours (KNN)</h3>
<viz knn>`],
      ['ml-ens', 'Trees and forests', 'Supervised learning II: trees and forests', T`
<h3>Classification and regression tree (CART)</h3>
<p>A series of yes or no questions. At every node the algorithm chooses the feature and the cutoff value that separate the classes best. A feature may return lower down with another cutoff. The bottom: terminal node, with the majority class (or, in the case of a continuous target, with the average).</p>
<deal tree>
<p><b>Advantage:</b> can be drawn, explained, handles nonlinear relationships and interactions. <b>Danger:</b> an unlimited tree gives each company its own branch. Therefore the depth and the number of nodes are limited, or weak branches are <b>pruned</b> afterwards.</p>
<h3>Ensemble learning: asking several</h3>
<table class="t"><tr><th>Method</th><th>How?</th></tr>
<tr><td><b>Voting classifier</b></td><td>different algorithms vote on the same data</td></tr>
<tr><td><b>Bagging</b> (bootstrap aggregating)</td><td>the same algorithm on different samples drawn with replacement</td></tr>
<tr><td><b>Random forest</b></td><td>many trees with bagging, and each only sees a random part of the features</td></tr></table>
<viz vote>
<p>The price of the forest: a hundred trees cannot be explained to a client. It is a <b>black box</b>.</p>`],
      ['ml-uns', 'Unsupervised', 'Unsupervised learning: compress and group', T`
<h3>Principal components analysis (PCA)</h3>
<viz pca>
<p>From many correlated features it makes a few <b>uncorrelated</b> components. In practice as many are kept as together explain 85 to 95% of the variance; the <b>scree plot</b> shows this. Drawback: a component is a mixture, so it is difficult to name. With yield curves we are lucky: the first three are almost always level, slope and curvature.</p>
<h3>Clustering</h3>
<viz means>
<table class="t"><tr><th></th><th>K-means</th><th>Hierarchical</th></tr>
<tr><td><b>Number of groups</b></td><td>has to be given in advance</td><td>need not be; the tree (dendrogram) can be cut anywhere</td></tr>
<tr><td><b>Process</b></td><td>centres move until nothing changes</td><td><b>agglomerative:</b> from single points upwards; <b>divisive:</b> from one large group downwards</td></tr>
<tr><td><b>Data size</b></td><td>also fast with many thousands</td><td>slower</td></tr></table>
<p><b>Use:</b> genuine diversification. Two shares of different sectors but of the same cluster do not diversify each other well.</p>`],
      ['ml-prac', 'In practice', 'How is it done in practice? Choosing an algorithm', T`
<ol class="steps">
<li><b>Too many features?</b><p>If yes: first reduce the dimension (PCA).</p></li>
<li><b>What is the target?</b><p>Continuous number, category, or none?</p></li>
<li><b>Continuous number</b><p>Linear: penalised regression. Complex: regression tree, random forest, neural network.</p></li>
<li><b>Category with labels</b><p>Linear: KNN or SVM. Complex: classification tree, random forest, neural network.</p></li>
<li><b>No labels</b><p>Linear data and the number of groups is known: k-means; not known: hierarchical. Complex: neural network.</p></li>
</ol>
<viz pick>
<h3>A day with a model</h3>
<ol class="steps">
<li><b>Monday</b><span class="who">analyst</span><p>The random forest is 91% accurate in forecasting downgrades.</p></li>
<li><b>Tuesday</b><span class="who">head of department</span><p>“How often are there downgrades?” 9% of cases. Whoever always says “no” is also 91% accurate.</p></li>
<li><b>Wednesday</b><p>It turns out that among the features is the change in the outlook, which is announced on the same day. Leaving it out, the advantage shrinks.</p></li>
<li><b>Thursday</b><p>Checked on later years: catches 40% of downgrades, with one false alarm for each hit.</p></li>
<li><b>Friday</b><p>That is useful: it tells which twenty companies should be examined by a person.</p></li>
</ol>`],
    ],
    deals: {
      tree: { w: 740, h: 300, aria: 'Classification tree', nodes: { A: { x: 370, y: 40, label: 'Coverage < 2?', sub: '100 companies, 20 bankrupt', kind: 'me', w: 210 }, B: { x: 190, y: 145, label: 'Debt > 5?', sub: '30, of which 17', kind: 'bank', w: 150 }, C: { x: 580, y: 145, label: 'Survives', sub: '70, of which 3 bankrupt', kind: 'mkt', w: 190 }, D: { x: 95, y: 250, label: 'Goes bankrupt', sub: '18, of which 15', kind: 'mkt', w: 150 }, E: { x: 310, y: 250, label: 'Survives', sub: '12, of which 2', kind: 'mkt', w: 150 } }, edges: [{ from: 'A', to: 'B', label: 'yes', color: 'c2' }, { from: 'A', to: 'C', label: 'no', color: 'c3' }, { from: 'B', to: 'D', label: 'yes', color: 'c2' }, { from: 'B', to: 'E', label: 'no', color: 'c3' }], caption: 'The tree is wrong in 3 + 3 + 2 = 8 cases of 100. Without the second question it would be wrong in 13 + 3 = 16.' },
    },
    viz: { fit: vizFit, lasso: vizLasso, knn: vizKnn, vote: vizVote, pca: vizPca, means: vizMeans, pick: vizPick },
    qa: [
      ['What is overfitting, and how is it reduced?', 'The model also learns the noise of the training data, therefore it is excellent in sample and weak on new data. It is typical if there are many features and few data, or the model is too complex. It is reduced in two ways. One is to penalise complexity, for example with LASSO or by limiting the depth of a tree. The other is cross validation, which measures the out-of-sample error while the model is being built. The final judgement is made on an untouched test sample.', ['noise learnt', 'penalty', 'cross validation', 'untouched test sample']],
      ['Distinguish bias error and variance error.', 'Bias error comes from the model being too simple: it does not even describe the training data well, and more data do not help. Variance error comes from the model being too complex: it fits the training data very well, but would look quite different with another sample. As complexity grows, bias falls and variance rises, so their sum has a minimum. Above both there is a base error, which cannot be removed.', ['too simple', 'too complex', 'minimum of the sum', 'base error']],
      ['Why is a random forest better than a single tree, and what do we pay for it?', 'A single tree is unstable: a few different observations may result in a completely different structure. In a random forest many trees vote, each trained on a different bootstrap sample and a random part of the features. Their errors are partly independent, so they cancel out, and overfitting is weaker. The price is transparency: the decision of a single tree can be drawn, that of a forest cannot.', ['bagging', 'random features', 'errors cancel', 'black box']],
      ['What does PCA do, and what is its disadvantage?', 'It produces uncorrelated components from many correlated features, in descending order of the variance explained. The components are the eigenvectors, their explained variance the eigenvalues. A few of them are enough to keep 85 to 95% of the information, so later models become simpler and less prone to overfitting. Its drawback is that the components are linear mixtures of the original features, therefore it is difficult to interpret them.', ['uncorrelated components', 'eigenvalue = explained variance', 'hard to interpret']],
      ['When do we use k-means, and when hierarchical clustering?', 'Both group observations without labels by similarity. For k-means the number of clusters has to be given in advance; it is fast and suitable for large data, but its result depends on k and on the starting centres. Hierarchical clustering does not need a number: it builds a tree from the bottom upwards or from the top downwards, which may be cut at any level. It is used if we do not know how many groups to expect.', ['k in advance', 'fast, large data', 'tree, no number needed']],
    ],
    probs: [
      ['Learning curves', 'Error rates of two models. A: in sample 24%, out of sample 26%. B: in sample 3%, out of sample 27%. The unavoidable error is 12%. Diagnosis and remedy?', [
        ['A', 'High bias: poor even in sample. A more complex model or better features are needed; more data do not help.'],
        ['B', 'High variance: a gap of 24 points. Simplification, a penalty, more data.']]],
      ['LASSO', 'Three models. SSE and sum of absolute slopes: I. 40 and 9; II. 46 and 5; III. 60 and 2. Which one wins with λ = 1, 3 and 6?', [
        ['λ = 1', T`$$49,\ 51,\ 62\ \Rightarrow\ \text{I}$$`],
        ['λ = 3', T`$$67,\ 61,\ 66\ \Rightarrow\ \text{II}$$`],
        ['λ = 6', T`$$94,\ 76,\ 72\ \Rightarrow\ \text{III}$$ The larger the penalty, the simpler the winner.`]]],
      ['Nearest neighbours', 'New company: (4; 6). Known ones: A (3; 6) good, B (5; 7) bad, C (4; 4) good, D (7; 6) bad, E (5; 6) bad. Classification with k = 1, 3?', [
        ['Distances', T`$$A: 1;\quad B: \sqrt 2 = 1.41;\quad C: 2;\quad D: 3;\quad E: 1$$`],
        ['k = 1', 'A tie: A and E are equally close, and they are of different classes. The result is arbitrary.'],
        ['k = 3', 'A, E, B: one good, two bad. Bad.']]],
      ['Voting', 'Three independent models, each right in 70% of cases. How often is the majority right?', [
        ['All three', T`$$0.7^3 = 0.343$$`],
        ['Exactly two', T`$$3\cdot 0.7^2\cdot 0.3 = 0.441$$`],
        ['Together', T`$$78.4\%$$ If their errors are not independent, less.`]]],
      ['Principal components', 'Eigenvalues of six yield series: 4.62; 0.90; 0.28; 0.12; 0.05; 0.03. How many components are needed for 90%, and how much does the first explain?', [
        ['Total', T`$$6.00$$`],
        ['First', T`$$\frac{4.62}{6} = 77\%$$`],
        ['Two', T`$$\frac{5.52}{6} = 92\%$$ Two are enough.`]]],
      ['One step of k-means', 'Values on a line: 1, 2, 4, 9, 11. Starting centres: 1 and 4. Carry out the algorithm.', [
        ['First grouping', '{1, 2} and {4, 9, 11}: 2 is closer to 1.'],
        ['New centres', T`$$1.5\quad\text{and}\quad 8$$`],
        ['Second grouping', '4 is 2.5 away from 1.5, and 4 away from 8: it changes sides. {1, 2, 4} and {9, 11}.'],
        ['Centres', T`$$2.33\quad\text{and}\quad 10$$ Nothing changes any more.`]]],
    ],
    vignette: '<p><b>Case.</b> The team of Ravi Menon would like to forecast which of 3,000 bond issuers will be downgraded within a year. They have 240 features, many of them strongly correlated, and ten years of data with known outcomes. The relationships are nonlinear.</p><p>The first model, a very deep single tree, has an error of 2% in the training data and 31% in the validation data. A second task: grouping the issuers by similarity, without knowing the number of groups in advance.</p>',
    mcq: [
      ['The first task is:', ['supervised classification', 'supervised regression', 'unsupervised learning'], 0, 'Known outcomes, categories.'],
      ['The first model suffers mostly from:', ['bias error', 'variance error', 'base error'], 1, 'A gap of 29 points.'],
      ['Which would most help the first model?', ['an even deeper tree', 'a random forest', 'leaving out the validation'], 1, 'The gap between 2% and 31% shows overfitting. Averaging many different trees reduces variance.'],
      ['For reducing 240 correlated features to a few:', ['PCA', 'k-means', 'SVM'], 0, 'Principal component analysis combines correlated features into a few uncorrelated ones. K-means groups observations, not features.'],
      ['For the second task the most suitable:', ['k-means', 'hierarchical clustering', 'KNN'], 1, 'The number of groups is not known.'],
      ['Which one is a hyperparameter?', ['a slope estimated by the regression', 'λ in LASSO', 'the cutoff value found by the tree'], 1, 'Set in advance.'],
      ['LASSO differs from ordinary regression in that:', ['it penalises the absolute value of the slopes', 'it uses only one feature', 'it needs no target variable'], 0, 'The penalty on absolute values pushes unimportant slopes to exactly zero, so features are selected at the same time.'],
      ['In 5-fold cross validation, training takes place each time on:', ['20% of the data', '80% of the data', 'all data'], 1, 'Four of the five parts are used for training and one for validation, in turn.'],
      ['Support vectors are:', ['the observations closest to the boundary', 'the centres of the classes', 'the slopes'], 0, 'Only the points at the edge of the margin determine the position of the boundary. The rest could be removed without changing it.'],
      ['In a random forest the trees differ because:', ['they receive different samples and features', 'they have different targets', 'they are pruned to different depths'], 0, 'Bootstrapped samples and a random choice of features at each split ensure that the trees make different errors.'],
      ['If k is very large in KNN:', ['a single neighbour decides', 'the majority class of the whole sample wins', 'the error is zero'], 1, 'Almost all observations are then neighbours, so every new case gets the same answer. Too small a k would lead to overfitting.'],
      ['The greatest disadvantage of PCA:', ['the components are correlated', 'the components are hard to interpret', 'it needs labels'], 1, 'A component mixes all 240 features with different weights, so it can hardly be described in words.'],
    ],
    sum: {
      formTitle: 'Which method, and when?',
      formHead: ['Task', 'Method', 'Watch out for'],
      formulas: [['continuous target, linear, many features', T`LASSO: $SSE + \lambda\sum|b_k|$`, 'λ is a hyperparameter'], ['two classes, linear', 'SVM', 'widest margin'], ['class by similarity', 'KNN', 'k, scaling, irrelevant features'], ['complex, but to be explained', 'CART', 'pruning'], ['complex, accuracy first', 'random forest, neural network', 'black box'], ['too many features', 'PCA', '85 to 95% of the variance'], ['no labels, k known / not known', 'k-means / hierarchical', 'result depends on scaling']],
      mistakes: [['Low in-sample error = good model.', 'The out-of-sample error counts.'], ['KNN and k-means are the same.', 'KNN has labels; k-means has none.'], ['LASSO only shrinks.', 'It also throws out.'], ['More data cure everything.', 'Not bias error.']],
      terms: [['supervised learning', 'learning from labelled examples'], ['overfitting', 'noise learnt as a pattern'], ['regularisation', 'penalty for complexity'], ['bagging', 'same algorithm on bootstrap samples'], ['centroid', 'centre of a cluster'], ['eigenvalue', 'variance explained by a component']],
      goals: [['Supervised, unsupervised and deep learning', '<a href="#ml-theory">Theory</a>, <a href="#/cfa2q/neural">Neural networks</a>'], ['Overfitting', '<a href="#ml-over">Part 1</a>, T1–T2, P1'], ['Supervised algorithms', '<a href="#ml-sup">Part 2</a>, <a href="#ml-ens">Part 3</a>, T3, P2–P4'], ['Unsupervised algorithms', '<a href="#ml-uns">Part 4</a>, T4–T5, P5–P6']],
      note: 'The third part of the reading, neural networks, has its own chapter: <a href="#/cfa2q/neural">Neural Networks and Reinforcement Learning</a>.',
    },
    defs: { l: ['Penalty term', 'Hyperparameter: the price of one unit of coefficient.'], SSE: ['Sum of squared errors', ''], b: ['Slope coefficient', ''], w: ['Weights of the boundary', ''] },
    symbols: [[T`\lambda`, 'l'], ['SSE', 'SSE'], [T`\hat b_k`, 'b'], ['b_k', 'b'], ['w_1', 'w'], ['w_2', 'w']],
    terms: [['bootstrap', 'Sample drawn with replacement from the data themselves.'], ['dendrogram', 'Tree-shaped diagram of merging clusters.'], ['scree plot', 'Chart of the variance explained by each component.'], ['standardised', 'Transformed to a mean of 0 and a standard deviation of 1.'], ['downgraded', 'Received a worse credit rating.'], ['regime', 'Period in which the same rules hold.'], ['black box', 'Its inner working cannot be followed.']],
  });
})();
