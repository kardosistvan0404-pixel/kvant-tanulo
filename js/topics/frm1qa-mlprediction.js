/* FRM Part I · Quantitative Analysis · Machine Learning and Prediction
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const sig = z => 1 / (1 + Math.exp(-z));
  const CR = (() => { const R = rng(52); return Array.from({ length: 200 }, () => { const x = normal(R), y = normal(R), p = sig(-0.6 + 1.5 * x - 1.3 * y + 0.8 * x * y); return [x, y, R() < p ? 1 : 0]; }); })();

  function vizLasso(root) {
    const f = frame(root, 'Ridge and LASSO', 'Twelve features, only the first three matter (true 1.0; 0.7; −0.5). 40 observations.');
    const l = slider(f.ctr, { label: 'Penalty λ', min: 0, max: 2, step: 0.05, value: 0.3, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'Mixture: 0 = ridge, 1 = LASSO', min: 0, max: 1, step: 0.1, value: 1, format: n1 }, upd);
    const TR = [1, 0.7, -0.5].concat(Array(9).fill(0)), R = rng(35), mk = n => Array.from({ length: n }, () => { const z = normal(R), x = Array.from({ length: 12 }, () => 0.8 * normal(R) + 0.6 * z); return [x, x.reduce((u, v, i) => u + v * TR[i], 0) + 1.2 * normal(R)]; }), A = mk(40), B = mk(400);
    const fit = (L, m) => { const b = Array(12).fill(0), r = A.map(a => a[1]); for (let it = 0; it < 150; it++) for (let j = 0; j < 12; j++) { let c = 0, s = 0; A.forEach((a, i) => { c += a[0][j] * (r[i] + a[0][j] * b[j]); s += a[0][j] ** 2; }); c /= 40; s /= 40; const n = Math.sign(c) * Math.max(0, Math.abs(c) - L * m) / (s + L * (1 - m)); A.forEach((a, i) => { r[i] += a[0][j] * (b[j] - n); }); b[j] = n; } return b; }, er = (b, D) => mean(D.map(([x, y]) => (y - x.reduce((u, v, i) => u + v * b[i], 0)) ** 2));
    function upd() {
      const b = fit(l.value, w.value), o = fit(0, 0);
      f.plot.innerHTML = bars(b.map((v, i) => { const c = Math.max(-1.6, Math.min(1.6, v)); return { label: `β${i + 1}${i < 3 ? ' (real)' : ''}`, off: 50 + Math.min(0, c) * 31, w: Math.abs(c) * 31, color: v < 0 ? C2 : C1, text: Math.abs(v) < 1e-9 ? '0' : n2(v) }; }));
      f.out.innerHTML = `<span>Features used: <b>${b.filter(v => Math.abs(v) > 1e-9).length}</b> of 12</span><span>Error on new data: <b>${n2(er(b, B))}</b> (OLS ${n2(er(o, B))})</span><span>In training: <b>${n2(er(b, A))}</b> (OLS ${n2(er(o, A))})</span>`;
      explain(f.calc, [
        ['Objective:', w.value === 1 ? T`\text{RSS} + \lambda\sum|\beta_j|` : w.value === 0 ? T`\text{RSS} + \lambda\sum\beta_j^2` : T`\text{RSS} + \lambda\left[${F(1 - w.value, 1)}\sum\beta_j^2 + ${F(w.value, 1)}\sum|\beta_j|\right]\quad\text{(elastic net)}`],
        ['LASSO sets coefficients exactly to zero and thus selects features. Ridge shrinks all of them but removes none. λ is chosen on validation data, after scaling the features.', null],
      ]);
    }
    upd();
  }

  function vizLogit(root) {
    const f = frame(root, 'Logistic regression', 'Probability of default from the debt ratio and a score.');
    const a = slider(f.ctr, { label: 'Constant', min: -8, max: 0, step: 0.1, value: -5, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Coefficient of the debt ratio', min: 0, max: 12, step: 0.5, value: 6, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Debt ratio of the borrower', min: 0, max: 1.2, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const z = a.value + b.value * x.value, p = sig(z), X = linspace(0, 1.2, 80);
      draw(f.plot, { height: 210, x: { domain: [0, 1.2], label: 'Debt ratio', format: p0 }, y: { domain: [0, 1.02], label: 'Probability of default', format: p0 }, series: [{ type: 'line', data: X.map(v => [v, sig(a.value + b.value * v)]), color: C1, width: 3 }, { type: 'points', data: [[x.value, p]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>P(default) = <b>${p1(p)}</b></span><span>Odds: <b>${n3(p / (1 - p))}</b></span><span>+10 points of debt ratio multiply the odds by <b>${n2(Math.exp(b.value / 10))}</b></span>`;
      explain(f.calc, [
        ['Linear part:', T`z = ${FP(a.value, 1)} + ${F(b.value, 1)}\cdot ${F(x.value, 2)} = ${F(z, 2)}`],
        ['Logistic function:', T`P = \frac{1}{1 + e^{-z}} = \frac{1}{1 + e^{${F(-z, 2)}}} = ${P(p, 1)}`],
        ['The result always lies between 0 and 1. The coefficients are estimated by maximum likelihood, not by least squares.', null],
      ]);
    }
    upd();
  }

  function vizTree(root) {
    const f = frame(root, 'Growing a decision tree', '200 borrowers; red: default. The machine divides the plane into rectangles by the best split.');
    const d = slider(f.ctr, { label: 'Depth of the tree', min: 0, max: 7, step: 1, value: 2, format: n0 }, upd);
    const g = D => { const p = D.length ? D.reduce((u, v) => u + v[2], 0) / D.length : 0; return 2 * p * (1 - p); };
    const grow = (D, k, box) => { const p = D.reduce((u, v) => u + v[2], 0) / D.length; if (!k || p === 0 || p === 1 || D.length < 4) return [{ box, p, n: D.length }]; let best = null; for (const j of [0, 1]) { const V = D.map(v => v[j]).sort((a, b) => a - b); for (let i = 1; i < V.length; i++) { const c = (V[i] + V[i - 1]) / 2, L = D.filter(v => v[j] < c), H = D.filter(v => v[j] >= c); if (!L.length || !H.length) continue; const q = (L.length * g(L) + H.length * g(H)) / D.length; if (!best || q < best.q) best = { q, j, c, L, H }; } } if (!best) return [{ box, p, n: D.length }]; const l = box.slice(), h = box.slice(); l[best.j === 0 ? 1 : 3] = best.c; h[best.j === 0 ? 0 : 2] = best.c; const o = grow(best.L, k - 1, l).concat(grow(best.H, k - 1, h)); o.top = best; return o; };
    const R = rng(7001), N = Array.from({ length: 2000 }, () => { const x = normal(R), y = normal(R), p = sig(-0.6 + 1.5 * x - 1.3 * y + 0.8 * x * y); return [x, y, R() < p ? 1 : 0]; }), B0 = [-3, 3, -3, 3], hit = (T0, D) => D.filter(v => { const c = T0.find(q => v[0] >= q.box[0] && v[0] <= q.box[1] && v[1] >= q.box[2] && v[1] <= q.box[3]); return c && (c.p >= 0.5 ? 1 : 0) === v[2]; }).length / D.length, I = D => D.filter(v => Math.abs(v[0]) < 3 && Math.abs(v[1]) < 3);
    function upd() {
      const L = grow(CR, d.value, B0), t = L.top;
      draw(f.plot, { height: 290, x: { domain: [-3, 3], label: 'Debt (standardised)', format: n0 }, y: { domain: [-3, 3], label: 'Income (standardised)', format: n0 }, series: L.filter(q => q.p >= 0.5).map(q => ({ type: 'area', data: [[q.box[0], q.box[3]], [q.box[1], q.box[3]]], base: q.box[2], color: C2, opacity: 0.22 })).concat([{ type: 'points', data: CR.filter(v => !v[2] && Math.abs(v[0]) < 3 && Math.abs(v[1]) < 3).map(v => [v[0], v[1]]), color: C1, r: 3 }, { type: 'points', data: CR.filter(v => v[2] && Math.abs(v[0]) < 3 && Math.abs(v[1]) < 3).map(v => [v[0], v[1]]), color: C2, r: 3 }]) });
      f.out.innerHTML = `<span>Leaves: <b>${L.length}</b></span><span>Right in training: <b>${p0(hit(L, I(CR)))}</b></span><span>Right on 2,000 new borrowers: <b>${p0(hit(L, I(N)))}</b></span>`;
      explain(f.calc, [
        ['Gini impurity of the whole sample:', T`1 - p^2 - (1-p)^2 = 2p(1-p) = ${F(g(CR), 3)}`],
        t ? ['First split:', T`\text{${t.j ? 'income' : 'debt'}} \lt ${F(t.c, 2)}:\ \text{weighted Gini } ${F(t.q, 3)},\ \text{gain } ${F(g(CR) - t.q, 3)}`] : ['Depth 0: everybody gets the same forecast.', null],
        ['A deep tree learns every individual borrower by heart. It is therefore stopped early or cut back (pruning).', null],
      ]);
    }
    upd();
  }

  function vizEns(root) {
    const f = frame(root, 'Wisdom of the crowd', 'Majority decision of many models, each right with the same probability.');
    const p = slider(f.ctr, { label: 'Hit rate of a single model', min: 0.4, max: 0.9, step: 0.01, value: 0.6, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of their errors', min: 0, max: 1, step: 0.05, value: 0.1, format: n2 }, upd);
    const c = normInv, H = (n, pp, rr) => { const k = normInv(pp); if (rr > 0.999) return pp; let s = 0, W = 0; for (let m = -4; m <= 4; m += 0.1) { const w = normPdf(m), q = normCdf((k + Math.sqrt(rr) * m) / Math.sqrt(1 - rr)), sd = Math.sqrt(n * q * (1 - q)) + 1e-9; s += w * (n === 1 ? q : normCdf((n * q - n / 2) / sd)); W += w; } return s / W; };
    function upd() {
      const X = [1, 3, 5, 9, 15, 25, 41, 61, 81, 101], Y = X.map(n => H(n, p.value, r.value));
      draw(f.plot, { height: 200, x: { domain: [0, 101], label: 'Number of models', format: n0 }, y: { domain: [0, 1.02], label: 'Hit rate of the majority', format: p0 }, series: [{ type: 'line', data: X.map((n, i) => [n, Y[i]]), color: C1, width: 3 }, { type: 'points', data: X.map((n, i) => [n, Y[i]]), color: C1, r: 4 }, { type: 'hline', value: p.value, color: C4 }] });
      f.out.innerHTML = `<span>Single: <b>${p0(p.value)}</b></span><span>Majority of 101: <b>${p1(Y[9])}</b></span>`;
      explain(f.calc, [
        ['Independent models, expected number and scatter of correct votes out of 101:', T`101\cdot ${F(p.value, 2)} = ${F(101 * p.value, 1)} \pm \sqrt{101\cdot ${F(p.value, 2)}\cdot ${F(1 - p.value, 2)}} = ${F(Math.sqrt(101 * p.value * (1 - p.value)), 1)}`],
        ['What counts is diversity. Bagging gives each tree a different sample, the random forest also different features, so that their errors resemble each other less. Models worse than chance make the majority even worse.', null],
      ]);
    }
    upd();
  }

  function vizKnn(root) {
    const f = frame(root, 'K nearest neighbours', 'The same borrowers. A new applicant gets the majority vote of the nearest ones.');
    const x = slider(f.ctr, { label: 'Debt of the applicant', min: -2, max: 2, step: 0.1, value: 0.6, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'Income of the applicant', min: -2, max: 2, step: 0.1, value: 0.2, format: n1 }, upd);
    const k = slider(f.ctr, { label: 'K', min: 1, max: 51, step: 2, value: 9, format: n0 }, upd);
    function upd() {
      const S = CR.map(v => [...v, Math.hypot(v[0] - x.value, v[1] - y.value)]).sort((a, b) => a[3] - b[3]), N = S.slice(0, k.value), d = N.filter(v => v[2]).length, q = d / k.value, ok = v => Math.abs(v[0]) < 3 && Math.abs(v[1]) < 3;
      draw(f.plot, { height: 280, x: { domain: [-3, 3], label: 'Debt', format: n0 }, y: { domain: [-3, 3], label: 'Income', format: n0 }, legend: [{ label: 'healthy', color: C1 }, { label: 'default', color: C2 }, { label: 'applicant', color: C4 }], series: [{ type: 'points', data: S.slice(k.value).filter(v => ok(v)).map(v => [v[0], v[1]]), color: MUTED, r: 2 }, { type: 'points', data: N.filter(v => !v[2] && ok(v)).map(v => [v[0], v[1]]), color: C1, r: 5 }, { type: 'points', data: N.filter(v => v[2] && ok(v)).map(v => [v[0], v[1]]), color: C2, r: 5 }, { type: 'points', data: [[x.value, y.value]], color: C4, r: 8 }].filter(s => s.data.length) });
      f.out.innerHTML = `<span>Defaults among the neighbours: <b>${d} of ${k.value}</b></span><span>Forecast: <b>${q > 0.5 ? 'default' : 'no default'}</b> (${p0(q)})</span>`;
      explain(f.calc, [
        ['Distance to the nearest neighbour:', T`\sqrt{(\Delta x)^2 + (\Delta y)^2} = ${F(N[0][3], 2)}`],
        ['A small K reacts to every single case (overfitting), a large K blurs everything (underfitting). A common starting point is the root of the number of data, here 14. KNN is a lazy learner: it has no training, but every forecast requires searching all the data.', null],
      ]);
    }
    upd();
  }

  function vizConf(root) {
    const f = frame(root, 'Confusion matrix and ROC curve', '10,000 loans. Scores of good and bad borrowers overlap; move the threshold.');
    const t = slider(f.ctr, { label: 'Threshold: predicted default above', min: -2, max: 4, step: 0.1, value: 1, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Separation of the groups', min: 0, max: 3, step: 0.1, value: 1.5, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Share of defaults', min: 0.01, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const D = 1e4 * b.value, G = 1e4 - D, TP = Math.round(D * normCdf(s.value - t.value)), FN = D - TP, FP0 = Math.round(G * normCdf(-t.value)), TN = G - FP0, pr = TP + FP0 ? TP / (TP + FP0) : 0, re = TP / D, ac = (TP + TN) / 1e4, f1 = pr + re ? 2 * pr * re / (pr + re) : 0, X = linspace(-4, 7, 120);
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 230, x: { domain: [0, 1], label: 'False positive rate', format: p0 }, y: { domain: [0, 1.02], label: 'True positive rate', format: p0 }, series: [{ type: 'line', data: [[0, 0], [1, 1]], color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(v => [normCdf(-v), normCdf(s.value - v)]), color: C1, width: 3 }, { type: 'points', data: [[FP0 / G, re]], color: C2, r: 7 }] });
      f.plot.querySelector('.b').innerHTML = table(['', 'Predicted default', 'Predicted healthy'], [['Really default', `${n0(TP)} (TP)`, `${n0(FN)} (FN)`], ['Really healthy', `${n0(FP0)} (FP)`, `${n0(TN)} (TN)`]], []);
      f.out.innerHTML = `<span>Accuracy: <b>${p1(ac)}</b></span><span>Precision: <b>${p1(pr)}</b></span><span>Recall: <b>${p1(re)}</b></span><span>F1: <b>${n2(f1)}</b></span><span>Area under the ROC curve: <b>${n2(normCdf(s.value / Math.SQRT2))}</b></span>`;
      explain(f.calc, [
        ['Accuracy:', T`\frac{TP + TN}{N} = \frac{${TP} + ${F(TN, 0)}}{10{,}000} = ${P(ac, 1)}`],
        ['Precision and recall:', T`\frac{TP}{TP+FP} = ${P(pr, 1)},\quad \frac{TP}{TP+FN} = ${P(re, 1)}`],
        ['Whoever declares everybody healthy achieves an accuracy of ' + p0(1 - b.value) + ' here and is useless. With rare events look at precision, recall and the ROC curve.', null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'A small neural network', 'One input, three hidden neurons, one output. Trained on 40 implied volatilities across strikes.');
    const n = slider(f.ctr, { label: 'Training steps', min: 0, max: 3000, step: 100, value: 1500, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Learning rate', min: 0.01, max: 0.3, step: 0.01, value: 0.1, format: n2 }, upd);
    const Q = rng(81), D = Array.from({ length: 40 }, (_, i) => { const x = -1 + i / 19.5; return [x, 0.55 * x * x - 0.35 * x - 0.1 + 0.05 * normal(Q)]; });
    function upd() {
      const R = rng(6), W = Array.from({ length: 3 }, () => [2 * normal(R), normal(R), 0.5 * normal(R)]); let c = 0; const net = x => W.reduce((u, w) => u + w[2] * Math.tanh(w[0] * x + w[1]), c);
      for (let k = 0; k < n.value; k++) { const G = W.map(() => [0, 0, 0]); let gc = 0; D.forEach(([x, y]) => { const e = net(x) - y; gc += e; W.forEach((w, i) => { const h = Math.tanh(w[0] * x + w[1]); G[i][2] += e * h; const d = e * w[2] * (1 - h * h); G[i][0] += d * x; G[i][1] += d; }); }); W.forEach((w, i) => w.forEach((_, j) => { w[j] -= 2 * l.value * G[i][j] / 40; })); c -= 2 * l.value * gc / 40; }
      const er = Math.sqrt(mean(D.map(([x, y]) => (net(x) - y) ** 2))), v = y => 0.2 + 0.1 * y;
      draw(f.plot, { height: 220, x: { domain: [-1, 1], label: 'Moneyness (scaled)', format: n1 }, y: { domain: [0.12, 0.32], label: 'Implied volatility', format: p0 }, legend: [{ label: 'network', color: C2 }], series: [{ type: 'points', data: D.map(([x, y]) => [x, v(y)]), color: C1, r: 3.4 }, { type: 'line', data: linspace(-1, 1, 70).map(x => [x, Math.max(0.12, Math.min(0.32, v(net(x))))]), color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Average error: <b>${p2(0.1 * er)}</b> points of volatility</span><span>Parameters: <b>10</b></span>`;
      explain(f.calc, [
        ['Hidden neuron:', T`h_i = \tanh(w_i x + b_i)`],
        ['Output:', T`\hat y = c + \sum_{i=1}^{3} v_i h_i`],
        ['Number of parameters:', T`3\cdot 2 + 3 + 1 = 10`],
        ['Training by gradient descent: each step changes all weights a little in the direction that reduces the error. Backpropagation calculates the direction efficiently.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1qa/mlprediction', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 15',
    title: 'Machine Learning and Prediction',
    lead: 'Will this borrower default? Will this transaction prove to be fraud? This chapter collects the workhorses of prediction, from logistic regression to neural networks, and shows how to recognise whether they are any good. Hint: an accuracy of 95% may be worthless.',
    tex: T`P(\text{default}) = \frac{1}{1 + e^{-(\htmlClass{c-beta}{\alpha + \beta_1x_1 + \dots})}}`,
    legend: [['c-beta', 'linear score, squeezed between 0 and 1']],
    story: [
      ['mp-reg', '<path d="M60 8 L84 32 L60 56 L36 32 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="60" cy="8" r="6" fill="currentColor"/><ellipse cx="88" cy="14" rx="22" ry="8" fill="none" stroke="currentColor" stroke-width="3" transform="rotate(-20 88 14)"/>', 'Regularisation', 'Paying for complexity'],
      ['mp-tree', '<circle cx="60" cy="10" r="7" fill="var(--hero-accent)"/><path d="M56 16 L32 30 M64 16 L88 30 M30 38 L18 50 M34 38 L46 50 M86 38 L76 50 M90 38 L102 50" stroke="currentColor" stroke-width="4"/><circle cx="32" cy="34" r="6" fill="currentColor"/><circle cx="88" cy="34" r="6" fill="currentColor"/><g fill="currentColor"><rect x="13" y="50" width="10" height="8"/><rect x="41" y="50" width="10" height="8"/><rect x="71" y="50" width="10" height="8"/><rect x="97" y="50" width="10" height="8"/></g>', 'Trees and ensembles', 'Twenty questions'],
      ['mp-knn', '<path d="M20 58 L92 4" stroke="var(--hero-accent)" stroke-width="5"/><path d="M34 60 L106 8 M8 54 L78 2" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/><g fill="currentColor"><circle cx="22" cy="24" r="4"/><circle cx="36" cy="14" r="4"/><circle cx="84" cy="48" r="4" opacity=".5"/><circle cx="98" cy="38" r="4" opacity=".5"/></g>', 'KNN and SVM', 'Neighbours and widest street'],
      ['mp-eva', '<rect x="30" y="6" width="26" height="24" fill="var(--hero-accent)"/><rect x="60" y="6" width="26" height="24" fill="currentColor" opacity=".3"/><rect x="30" y="34" width="26" height="24" fill="currentColor" opacity=".3"/><rect x="60" y="34" width="26" height="24" fill="currentColor"/>', 'Evaluation', 'Four kinds of outcome'],
    ],
    secs: [
      ['mp-theory', '0. Theory', 'From data to a decision', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Classification</b><p>Prediction of a category: default or not.</p></div>
<div><b>Regression</b><p>Prediction of a number, for example a loss.</p></div>
<div><b>Encoding</b><p>Turning categories into numbers.</p></div>
<div><b>Maximum likelihood</b><p>Choosing parameters that make the data most probable.</p></div>
<div><b>Impurity</b><p>How mixed a group is; zero if all are equal.</p></div>
<div><b>Weak learner</b><p>Model only slightly better than chance.</p></div>
<div><b>Threshold</b><p>Probability from which a default is predicted.</p></div>
<div><b>ROC curve</b><p>All combinations of hit rate and false alarm rate.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Joseph Berkson coined the word “logit” in 1944. Robert Tibshirani presented LASSO in 1996. Leo Breiman created classification trees (1984), bagging (1996) and random forests (2001). Vladimir Vapnik’s support vector machine dominated the 1990s. The first artificial neuron dates back to 1943, the triumph of deep networks to 2012. ROC curves come from radar: how many aircraft may be missed in order not to shoot at birds? <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: all methods weigh fit against simplicity</h3>
<table class="t"><thead><tr><th>Method</th><th>What controls complexity</th></tr></thead><tbody>
<tr><td>Ridge, LASSO</td><td>penalty λ</td></tr>
<tr><td>Decision tree</td><td>depth, minimum size of leaves</td></tr>
<tr><td>KNN</td><td>number of neighbours K</td></tr>
<tr><td>Support vector machine</td><td>price of violating the margin</td></tr>
<tr><td>Neural network</td><td>layers, neurons, number of training steps</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. History has the right answers.</b> For rejected applicants we do not know whether they would have defaulted: the sample is distorted.</p>
<p><b>2. Errors have known costs.</b> Without them no threshold can be chosen.</p>
<p><b>3. Decisions must be explainable.</b> In lending often a legal requirement; this favours logistic regression and small trees.</p>
<p><b>4. No forbidden discrimination.</b> Postcodes may imply origin; the model does not know that it is discriminating.</p>
</div>`],
      ['mp-reg', '1. Regularisation', 'Paying for complexity', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Ridge</span>$$RSS + \lambda\sum\beta_j^2$$</div><div class="fcard"><span class="flabel">LASSO</span>$$RSS + \lambda\sum|\beta_j|$$</div></div>
<viz vizLasso>
<h3>Linear or logistic?</h3>
<p>For a yes/no target a linear regression would give probabilities below 0 and above 1. Logistic regression squeezes the score.</p>
<viz vizLogit>
<p><b>Encoding categories:</b> without natural order (sector) one 0/1 variable per category, minus one if the model has a constant; with an order (AAA to CCC) numbers 1, 2, 3 …</p>`],
      ['mp-tree', '2. Trees and ensembles', 'Twenty questions', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Entropy</span>$$-\sum p_i\log_2 p_i$$</div><div class="fcard"><span class="flabel">Gini</span>$$1 - \sum p_i^2$$</div></div>
<p>At each node the question with the greatest <b>information gain</b> is chosen: impurity before minus weighted impurity after.</p>
<viz vizTree>
<table class="t"><thead><tr><th>Ensemble</th><th>Procedure</th></tr></thead><tbody>
<tr><td>Bagging</td><td>many trees on bootstrap samples, average or majority</td></tr>
<tr><td>Random forest</td><td>as bagging, with a random selection of features at each split</td></tr>
<tr><td>Boosting</td><td>one after another; each new tree concentrates on the errors of its predecessors (AdaBoost: weights; gradient boosting: residuals)</td></tr>
</tbody></table>
<viz vizEns>`],
      ['mp-knn', '3. KNN and SVM', 'Neighbours and widest street', T`
<viz vizKnn>
<p>The <b>support vector machine</b> looks for the widest street between the two groups; its centre line is the boundary. Only the points on the kerb, the support vectors, determine it. If the groups overlap, violations are allowed at a price. For curved boundaries the data are lifted into higher dimensions (kernel). Width of the street with boundary $w_1x_1 + w_2x_2 + b = 0$ and margins ±1: $2/\sqrt{w_1^2 + w_2^2}$.</p>
<h3>Neural networks</h3>
<viz vizNet>
<p>More layers allow more complicated shapes, but the number of parameters explodes: with 10 features and three layers of 20 neurons each there are 1,081. Early stopping prevents memorising. More: <a href="#/cfa2q/neural">Neural Networks</a>.</p>`],
      ['mp-eva', '4. Evaluation', 'Four kinds of outcome', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Accuracy</span>$$\frac{TP+TN}{TP+TN+FP+FN}$$</div><div class="fcard"><span class="flabel">Precision</span>$$\frac{TP}{TP+FP}$$</div><div class="fcard"><span class="flabel">Recall</span>$$\frac{TP}{TP+FN}$$</div></div>
<viz vizConf>
<p>For numerical targets one uses the mean squared error on the test data. A perfect classifier has an area under the ROC curve (AUC) of 1, guessing 0.5.</p>`],
      ['mp-prac', 'In practice', 'Introducing a default model', T`
<ol class="steps">
<li><b>Define default</b><span class="who">credit risk</span><p>90 days in arrears or probably unable to pay.</p></li>
<li><b>Baseline</b><span class="who">data scientist</span><p>Logistic regression with ten good features. Everything else must beat it.</p></li>
<li><b>Handle rarity</b><span class="who">data scientist</span><p>With 2% defaults weight the rare class more strongly or resample.</p></li>
<li><b>Challengers</b><span class="who">data scientist</span><p>Random forest, boosting; tune by cross-validation.</p></li>
<li><b>Compare</b><span class="who">validation</span><p>AUC and costs on the latest year, not used until then.</p></li>
<li><b>Explain</b><span class="who">validation</span><p>Which features drive the result? Reasons for rejection for the customer.</p></li>
<li><b>Check fairness</b><span class="who">compliance</span><p>Rejection and error rates of protected groups.</p></li>
<li><b>Monitor</b><span class="who">monthly</span><p>Shift in the customer mix, calibration, falling AUC.</p></li>
</ol>`],
    ],
    viz: { vizLasso, vizLogit, vizTree, vizEns, vizKnn, vizNet, vizConf },
    qa: [
      ['Compare ridge regression and LASSO.', 'Both add a penalty for large coefficients to the sum of squares. Ridge uses the squares: all coefficients shrink, none becomes exactly zero; good with many correlated features. LASSO uses absolute values: some coefficients become exactly zero, so that it selects features and gives a simpler model. The strength λ is a hyperparameter chosen on validation data. The features must be scaled first.', ['squares: shrink', 'absolute values: zero', 'λ by validation, scaling']],
      ['Why is logistic instead of linear regression used for default prediction?', 'The target is 0 or 1. A linear regression can produce values below zero or above one. The logistic function maps the linear score to the range 0 to 1, so that the result can be interpreted as a probability. Coefficients are estimated by maximum likelihood; each multiplies the odds by its exponential. The decision needs a threshold which depends on the costs of the errors.', ['range 0 to 1', 'maximum likelihood, odds', 'threshold']],
      ['How is a decision tree built, and how do ensembles improve it?', 'At each node, the feature and threshold with the greatest reduction in impurity (entropy or Gini) are chosen until a stopping rule applies. Trees are easy to explain but unstable and prone to overfitting. Bagging averages trees from bootstrap samples, random forests also vary the features, both reducing variance. Boosting trains trees one after another on the errors of the previous ones, reducing bias.', ['information gain', 'averaging reduces variance', 'boosting']],
      ['Explain KNN and support vector machines.', 'KNN assigns a new case the majority class (or the average) of its K nearest neighbours. It needs no training but scaled features; small K overfits, large K underfits. The support vector machine finds the boundary with the widest margin between classes; only the support vectors on the margin matter. With overlapping classes a penalty governs the balance between width and violations.', ['neighbours, K', 'widest margin', 'penalty for violations']],
      ['Why is accuracy insufficient, and which measures are better?', 'If 2% default, a model that never predicts a default has an accuracy of 98%. Precision shows how many predicted defaults were real, recall how many real defaults were found; there is a trade-off, controlled by the threshold. The ROC curve shows the true against the false positive rate for all thresholds; the area below it summarises the discriminatory power regardless of the threshold.', ['rare events', 'precision and recall', 'ROC, AUC']],
    ],
    probs: [
      ['Confusion matrix (3 points)', 'TP 60, FN 40, FP 90, TN 810. Accuracy, precision, recall, false positive rate, F1?', [
        ['Accuracy', T`$$870/1000 = 87\%$$`],
        ['Precision, recall', T`$$60/150 = 40\%;\quad 60/100 = 60\%$$`],
        ['Others', T`$$90/900 = 10\%;\quad F1 = \frac{2\cdot 0.4\cdot 0.6}{1.0} = 0.48$$`]]],
      ['Logit (3 points)', 'z = −5 + 6·debt ratio − 0.8·(owner). Default probability with a debt ratio of 70% for a tenant and for an owner?', [
        ['Tenant', T`$$z = -0.8:\ \frac{1}{1 + e^{0.8}} = 31.0\%$$`],
        ['Owner', T`$$z = -1.6:\ 16.8\%$$`]]],
      ['Information gain (4 points)', '10 borrowers, 4 defaults. Split: left 5 with 4 defaults, right 5 with none. Gini before and after? Entropy before?', [
        ['Before', T`$$1 - 0.16 - 0.36 = 0.48$$`],
        ['After', T`$$0.5\cdot 0.32 + 0.5\cdot 0 = 0.16;\quad \text{gain } 0.32$$`],
        ['Entropy', T`$$-0.4\log_2 0.4 - 0.6\log_2 0.6 = 0.971$$`]]],
      ['Threshold and costs (3 points)', 'A default not recognised costs 40, a good customer rejected 5. From which default probability should an applicant be rejected?', [
        ['Condition', T`$$40p \gt 5(1 - p)$$`],
        ['Threshold', T`$$p \gt 5/45 = 11.1\%$$`],
        ['Meaning', 'Clearly below 50%, because the errors have unequal costs.']]],
      ['Network and margin (2 points)', '(a) 8 features, one hidden layer with 5 neurons, one output, constants everywhere: parameters? (b) Boundary 3x₁ + 4x₂ − 2 = 0 with margins ±1: width?', [
        ['Parameters', T`$$5\cdot 9 + 6 = 51$$`],
        ['Width', T`$$2/5 = 0.4$$`]]],
    ],
    mcq: [
      ['Which method can set coefficients exactly to zero?', ['LASSO', 'ridge', 'OLS', 'logistic regression without penalty'], 0, 'The penalty on absolute values has a corner at zero. Ridge shrinks coefficients but keeps them all.'],
      ['As λ in ridge regression rises, the coefficients:', ['move towards zero', 'grow', 'remain unchanged', 'become exactly zero one after another'], 0, 'The penalty makes large coefficients expensive. They approach zero without quite reaching it.'],
      ['Logistic regression is estimated by:', ['maximum likelihood', 'ordinary least squares', 'K-means', 'bagging'], 0, 'One looks for the parameters under which the observed defaults and non-defaults would be most likely. Least squares do not suit probabilities.'],
      ['TP 30, FP 20, FN 10, TN 140. Recall is:', ['75%', '60%', '85%', '30%'], 0, '30/40.'],
      ['Same data: precision is:', ['60%', '75%', '85%', '20%'], 0, '30/50.'],
      ['A random forest differs from plain bagging in that:', ['only a random subset of features is considered at each split', 'the trees are built one after another', 'no bootstrap is used', 'there is only one tree'], 0, 'Without this rule, the strongest feature would be at the top of every tree and all trees would be alike. Different trees average better.'],
      ['Boosting:', ['trains models sequentially on earlier errors', 'averages independent models', 'searches for the nearest neighbours', 'maximises the margin'], 0, 'Every new model concentrates on what the previous ones got wrong. Bagging, on the other hand, trains in parallel.'],
      ['In KNN with K = 1 the typical problem is:', ['overfitting', 'underfitting', 'too few parameters', 'missing labels'], 0, 'Every single neighbour decides alone, even if it is an outlier. With large K the opposite occurs.'],
      ['The Gini impurity of a group with 50% defaults is:', ['0.50', '0.25', '1.00', '0'], 0, '1 − 0.5² − 0.5² = 0.5, the maximum with two classes. A pure group has 0.'],
      ['An AUC of 0.5 means:', ['no better than guessing', 'a perfect model', '50% accuracy guaranteed', 'the model is always wrong'], 0, 'The probability that a random defaulter gets a worse score than a random good customer is one half.'],
      ['The support vectors in an SVM are:', ['the points that determine the margin', 'all data points', 'the centres of the clusters', 'the features with the largest weights'], 0, 'They lie on the edge of the margin. All others could be moved without changing the boundary.'],
      ['A sector with 6 categories in a regression with a constant is encoded by:', ['5 dummies', '6 dummies', 'the numbers 1 to 6', 'one dummy'], 0, 'The sixth category is recognised by all dummies being zero. With six plus a constant there would be perfect collinearity.'],
    ],
    sum: {
      formulas: [['logistic', T`$1/(1+e^{-z})$`, 'odds: e^z'], ['ridge, LASSO', T`$RSS + \lambda\sum\beta_j^2,\ \lambda\sum|\beta_j|$`, ''], ['Gini, entropy', T`$1-\sum p_i^2,\ -\sum p_i\log_2p_i$`, 'impurity'], ['precision, recall', T`$\frac{TP}{TP+FP},\ \frac{TP}{TP+FN}$`, 'accuracy: (TP + TN)/N'], ['cost threshold', T`$p^* = \frac{C_{FP}}{C_{FP}+C_{FN}}$`, '']],
      mistakes: [['98% accuracy = excellent.', 'Not if 2% default.'], ['Threshold always 50%.', 'Depends on the costs of the errors.'], ['Regularise without scaling.', 'The penalty then depends on the units.'], ['Ensembles of identical models help.', 'Diversity is what counts.']],
      terms: [['elastic net', 'mixture of ridge and LASSO'], ['pruning', 'cutting back a tree'], ['weak learner', 'slightly better than chance'], ['kernel', 'lift into higher dimensions'], ['AUC', 'area under the ROC curve']],
      goals: [['Linear and logistic prediction, encoding', 'Part 1, T2, P2'], ['Regularisation', '<a href="#mp-reg">Part 1</a>, T1'], ['Trees, ensembles', '<a href="#mp-tree">Part 2</a>, T3, P3'], ['KNN, SVM, neural networks', '<a href="#mp-knn">Part 3</a>, T4, P5'], ['Evaluation', '<a href="#mp-eva">Part 4</a>, T5, P1, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/mlmethods">Machine-Learning Methods</a>. Next: <a href="#/frm1fmp/banks">Banks</a>.',
    },
    defs: { l: ['Strength of the penalty', ''], b: ['Coefficient', ''], z: ['Linear score', ''], p: ['Probability or share', ''], TP: ['True positives', 'defaults recognised'], TN: ['True negatives', 'healthy ones recognised'], FP: ['False positives', 'false alarms'], FN: ['False negatives', 'defaults overlooked'], RSS: ['Residual sum of squares', ''] },
    symbols: [[T`\lambda`, 'l'], [T`\beta_j`, 'b'], ['z', 'z'], ['p_i', 'p'], ['TP', 'TP'], ['TN', 'TN'], ['FP', 'FP'], ['FN', 'FN'], ['RSS', 'RSS']],
    terms: [['odds', 'Probability divided by counter-probability.'], ['calibration', 'Agreement of predicted with actual frequencies.'], ['gradient descent', 'Improving parameters step by step downhill on the error surface.'], ['bootstrap samples', 'Samples drawn with replacement from the data.']],
  });
})();
