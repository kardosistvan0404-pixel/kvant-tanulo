/* FRM Part I · Quantitative Analysis · Machine-Learning Methods
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizSplit(root) {
    const f = frame(root, 'Training, validation, test', 'Error of a model as its complexity increases (schematic default prediction with 1,000 loans).');
    const c = slider(f.ctr, { label: 'Complexity', min: 1, max: 20, step: 1, value: 6, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Training data', min: 100, max: 2000, step: 100, value: 600, format: n0 }, upd);
    function upd() {
      const bi = x => 0.09 + 0.22 * Math.exp(-x / 3), va = x => 0.9 * x / n.value * 6, tr = x => Math.max(0.005, bi(x) - 0.55 * va(x) - 0.004 * x * 600 / n.value * 0.3), te = x => bi(x) + va(x), X = linspace(1, 20, 60), best = Array.from({ length: 20 }, (_, i) => i + 1).reduce((u, v) => (te(v) < te(u) ? v : u), 1);
      draw(f.plot, { height: 220, x: { domain: [1, 20], label: 'Complexity (number of parameters)', format: n0 }, y: { domain: [0, 0.5], label: 'Error', format: p0 }, legend: [{ label: 'training', color: C1 }, { label: 'validation', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, tr(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, Math.min(0.5, te(x))]), color: C2, width: 3 }, { type: 'vline', value: c.value, color: C4 }] });
      f.out.innerHTML = `<span>Training error: <b>${p1(tr(c.value))}</b>, validation error: <b>${p1(te(c.value))}</b></span><span>Best complexity: <b>${best}</b></span><span><b>${c.value < best - 1 ? 'Underfitting: too simple' : c.value > best + 1 ? 'Overfitting: learns noise' : 'About right'}</b></span>`;
      explain(f.calc, [
        ['Gap between the two curves:', T`${P(te(c.value), 1)} - ${P(tr(c.value), 1)} = ${P(te(c.value) - tr(c.value), 1)}`],
        ['A large gap signals overfitting (high variance); two high errors close together signal underfitting (high bias). With more data the best complexity rises.', null],
      ]);
    }
    upd();
  }

  function vizScale(root) {
    const f = frame(root, 'Standardise or normalise?', 'Annual income of ten borrowers in thousands, plus one very rich one.');
    const o = slider(f.ctr, { label: 'Income of the eleventh', min: 50, max: 1000, step: 25, value: 400, format: n0 }, upd);
    const D = [28, 32, 35, 40, 44, 48, 55, 60, 72, 86];
    function upd() {
      const V = D.concat([o.value]), m = mean(V), s = sdev(V), a = Math.min(...V), b = Math.max(...V);
      f.plot.innerHTML = table(['Borrower', 'Income', 'Standardised', 'Normalised'], [0, 3, 6, 9, 10].map(i => [String(i + 1), n0(V[i]), s2(( V[i] - m) / s), n2((V[i] - a) / (b - a))]), [4]);
      f.out.innerHTML = `<span>Mean <b>${n1(m)}</b>, standard deviation <b>${n1(s)}</b>, range <b>${n0(a)} to ${n0(b)}</b></span>`;
      explain(f.calc, [
        ['Standardisation (borrower 7):', T`\frac{x - \mu}{\sigma} = \frac{55 - ${F(m, 1)}}{${F(s, 1)}} = ${F((55 - m) / s, 2)}`],
        ['Normalisation:', T`\frac{x - \min}{\max - \min} = \frac{55 - ${a}}{${b} - ${a}} = ${F((55 - a) / (b - a), 2)}`],
        ['One outlier squeezes all normalised values close to zero. Standardisation suffers less. Without scaling, distance-based methods would see only the variable with the largest numbers.', null],
      ]);
    }
    upd();
  }

  function vizPca(root) {
    const f = frame(root, 'Principal components of two yields', 'Daily changes of the 2-year and 10-year yield in basis points.');
    const r = slider(f.ctr, { label: 'Correlation', min: 0, max: 0.98, step: 0.02, value: 0.8, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Volatility of the 10-year yield', min: 2, max: 10, step: 0.5, value: 6, format: n1 }, upd);
    const R = rng(15), Z = Array.from({ length: 220 }, () => [normal(R), normal(R)]);
    function upd() {
      const sa = 5, A = sa * sa, B = b.value ** 2, C = r.value * sa * b.value, t = Math.sqrt((A - B) ** 2 + 4 * C * C), l1 = (A + B + t) / 2, l2 = (A + B - t) / 2, th = 0.5 * Math.atan2(2 * C, A - B), v = [Math.cos(th), Math.sin(th)], L = (q, l, s) => [[-q[0] * 2 * Math.sqrt(l), -q[1] * 2 * Math.sqrt(l)], [q[0] * 2 * Math.sqrt(l), q[1] * 2 * Math.sqrt(l)]];
      draw(f.plot, { height: 280, x: { domain: [-25, 25], label: '2-year yield', format: n0 }, y: { domain: [-25, 25], label: '10-year yield', format: n0 }, legend: [{ label: 'first component', color: C2 }, { label: 'second component', color: C4 }], series: [{ type: 'points', data: Z.map(([x, y]) => [sa * x, b.value * (r.value * x + Math.sqrt(1 - r.value ** 2) * y)]).filter(d => Math.abs(d[0]) < 25 && Math.abs(d[1]) < 25), color: C1, r: 2.6 }, { type: 'line', data: L(v, l1), color: C2, width: 4 }, { type: 'line', data: L([-v[1], v[0]], l2), color: C4, width: 4 }] });
      f.out.innerHTML = `<span>First component explains <b>${p0(l1 / (l1 + l2))}</b> of the variance</span><span>Weights: <b>${n2(v[0])}</b> and <b>${n2(v[1])}</b></span>`;
      explain(f.calc, [
        ['Eigenvalues of the covariance matrix:', T`\lambda_{1,2} = \frac{${F(A, 0)} + ${F(B, 1)} \pm \sqrt{(${F(A - B, 1)})^2 + 4\cdot ${F(C, 1)}^2}}{2} = ${F(l1, 1)};\ ${F(l2, 1)}`],
        ['Share explained:', T`\frac{\lambda_1}{\lambda_1+\lambda_2} = ${P(l1 / (l1 + l2), 0)}`],
        ['The first component is the joint movement (level), the second the opposite movement (slope). With ten maturities three components usually suffice for more than 95%.', null],
      ]);
    }
    upd();
  }

  function vizKm(root) {
    const f = frame(root, 'K-means step by step', '90 customers by (standardised) usage and arrears. Press the button repeatedly.');
    const k = slider(f.ctr, { label: 'Number of clusters K', min: 1, max: 6, step: 1, value: 3, format: n0 }, () => { reset(); upd(); });
    const Q = rng(27), D = [[-1.3, 1], [1.2, 1.1], [0.1, -1.2]].flatMap(([a, b]) => Array.from({ length: 30 }, () => [a + 0.5 * normal(Q), b + 0.5 * normal(Q)])), COL = [C1, C2, C4, C5, C3, MUTED]; let c = [], it = 0;
    const dist = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, near = p => c.reduce((u, q, i) => (dist(p, q) < dist(p, c[u]) ? i : u), 0), inert = () => D.reduce((u, p) => u + dist(p, c[near(p)]), 0);
    const reset = () => { it = 0; c = Array.from({ length: k.value }, (_, i) => D[(i * 7 + 2) % 30].slice()); };
    const step = () => { const g = c.map(() => [0, 0, 0]); D.forEach(p => { const i = near(p); g[i][0] += p[0]; g[i][1] += p[1]; g[i][2]++; }); c = c.map((q, i) => (g[i][2] ? [g[i][0] / g[i][2], g[i][1] / g[i][2]] : q)); it++; };
    button(f, 'One step', () => { step(); upd(); }); button(f, 'Start again', () => { reset(); upd(); });
    reset();
    function upd() {
      draw(f.plot, { height: 270, x: { domain: [-3, 3], label: 'Usage', format: n0 }, y: { domain: [-3, 3], label: 'Arrears', format: n0 }, series: c.map((_, i) => ({ type: 'points', data: D.filter(p => near(p) === i), color: COL[i], r: 3.4 })).filter(s => s.data.length).concat(c.map((q, i) => ({ type: 'points', data: [q], color: COL[i], r: 10 }))) });
      const I0 = inert(), sv = c, s0x = it, cur = I0; const E = [1, 2, 3, 4, 5, 6].map(m => { let best = Infinity; for (let s = 0; s < 6; s++) { const R = rng(s * 13 + 1); c = Array.from({ length: m }, () => D[Math.floor(R() * 90)].slice()); for (let i = 0; i < 12; i++) step(); best = Math.min(best, inert()); } return best; }); c = sv; it = s0x;
      f.out.innerHTML = `<span>Step <b>${it}</b></span><span>Inertia: <b>${n1(cur)}</b></span><span>Best possible for K = 1 to 6: <b>${E.map(n0).join(', ')}</b></span>`;
      explain(f.calc, [
        ['Each step: (1) assign every point to the nearest centre; (2) move every centre to the average of its points.', null],
        ['Inertia, the sum of squared distances:', T`I = \sum_{j}\min_k\lVert x_j - c_k\rVert^2 = ${F(cur, 1)}`],
        ['It always falls with K. The elbow in the sequence (here at 3) indicates a sensible number. Different starting points may lead to different solutions.', null],
      ]);
    }
    upd();
  }

  function vizRl(root) {
    const f = frame(root, 'Reinforcement learning: selling a block of shares', '6 lots in 4 steps. Cost of an action with a lots: a² (market impact); what is left at the end is sold at once at a cost of 1.5·a². The machine learns by trial and error.');
    const n = slider(f.ctr, { label: 'Trials (thousand)', min: 0, max: 60, step: 2, value: 30, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Exploration ε', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Learning rate α', min: 0.01, max: 0.5, step: 0.01, value: 0.05, format: n2 }, upd);
    function upd() {
      const R = rng(9), Q = {}, q = (t, s, x) => Q[`${t},${s},${x}`] ?? 0, best = (t, s) => { let b = 0; for (let x = 1; x <= s; x++) if (q(t, s, x) > q(t, s, b)) b = x; return b; };
      for (let i = 0; i < n.value * 1000; i++) { let s = 6; for (let t = 0; t < 3; t++) { const x = R() < e.value ? Math.floor(R() * (s + 1)) : best(t, s), r = -x * x + 0.8 * normal(R), nx = t === 2 ? -1.5 * (s - x) ** 2 : q(t + 1, s - x, best(t + 1, s - x)), key = `${t},${s},${x}`; Q[key] = q(t, s, x) + a.value * (r + nx - q(t, s, x)); s -= x; } }
      let s = 6, c = 0; const plan = []; for (let t = 0; t < 3; t++) { const x = best(t, s); plan.push(x); c += x * x; s -= x; } plan.push(s); c += 1.5 * s * s;
      let o = 1e9; for (let i = 0; i <= 6; i++) for (let j = 0; j + i <= 6; j++) for (let m = 0; m + i + j <= 6; m++) o = Math.min(o, i * i + j * j + m * m + 1.5 * (6 - i - j - m) ** 2);
      f.plot.innerHTML = bars(plan.map((x, i) => ({ label: `Step ${i + 1}${i === 3 ? ' (rest)' : ''}`, w: 100 * x / 6, color: i === 3 ? C2 : C1, text: `${x} lot${x === 1 ? '' : 's'}` })));
      f.out.innerHTML = `<span>Cost of the plan learned: <b>${n1(c)}</b></span><span>Minimum possible: <b>${n1(o)}</b></span>`;
      explain(f.calc, [
        ['Update of the Q-value after each experience:', T`Q(s,a)\ \leftarrow\ Q(s,a) + \alpha\left[r + \max_{a'}Q(s',a') - Q(s,a)\right]`],
        ['Without exploration the machine repeats what once looked good. With 100% exploration it learns, but never uses its knowledge while learning. In practice ε is reduced step by step.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which type of learning?', 'Classify each application.', [
    ['Grouping clients by behaviour without given categories.', 1, 'Part 3', ''],
    ['Predicting default from 50,000 past loans with known outcome.', 0, 'Part 1', ''],
    ['Execution algorithm that improves by its own trading results.', 2, 'Part 4', ''],
    ['Three factors that summarise the movements of the yield curve.', 1, 'Part 2', ''],
    ['Classifying news as positive or negative using labelled examples.', 0, 'Part 4', ''],
    ['Program that learns to hedge an option with transaction costs through rewards.', 2, 'Part 4', ''],
  ], ['Supervised', 'Unsupervised', 'Reinforcement']);

  KT.chapter({
    id: 'frm1qa/mlmethods', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 14',
    title: 'Machine-Learning Methods',
    lead: 'Econometrics asks: is my theory right? Machine learning asks: what works on data I have never seen? This chapter brings the working method (splitting, scaling, avoiding overfitting) and three techniques that need no labels: principal components, clusters, and learning by reward.',
    tex: T`I = \sum_{j}\,\lVert \htmlClass{c-beta}{x_j} - \htmlClass{c-prem}{c_{k(j)}}\rVert^2`,
    legend: [['c-beta', 'data point'], ['c-prem', 'centre of its cluster']],
    story: [
      ['mm-smp', '<rect x="10" y="22" width="60" height="20" fill="currentColor"/><rect x="74" y="22" width="18" height="20" fill="currentColor" opacity=".5"/><rect x="96" y="22" width="16" height="20" fill="var(--hero-accent)"/>', 'Samples and overfitting', 'Learn, tune, test'],
      ['mm-pca', '<g fill="currentColor"><circle cx="30" cy="48" r="3"/><circle cx="42" cy="38" r="3"/><circle cx="50" cy="42" r="3"/><circle cx="60" cy="30" r="3"/><circle cx="72" cy="28" r="3"/><circle cx="84" cy="16" r="3"/></g><path d="M18 56 L100 8" stroke="var(--hero-accent)" stroke-width="5"/><path d="M50 18 L68 46" stroke="currentColor" stroke-width="3"/>', 'PCA', 'Few directions, much variance'],
      ['mm-km', '<g fill="currentColor"><circle cx="26" cy="18" r="4"/><circle cx="36" cy="26" r="4"/><circle cx="22" cy="30" r="4"/></g><g fill="currentColor" opacity=".5"><circle cx="88" cy="16" r="4"/><circle cx="98" cy="24" r="4"/><circle cx="84" cy="28" r="4"/></g><g fill="var(--hero-accent)"><circle cx="54" cy="48" r="4"/><circle cx="66" cy="54" r="4"/><circle cx="62" cy="42" r="4"/></g>', 'K-means', 'Birds of a feather'],
      ['mm-rl', '<circle cx="32" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="5"/><rect x="74" y="18" width="30" height="28" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M46 20 H72 M64 13 L74 20 L64 27" stroke="currentColor" stroke-width="3" fill="none"/><path d="M72 44 H46 M54 37 L45 44 L54 51" stroke="currentColor" stroke-width="3" fill="none"/>', 'Reinforcement learning', 'Reward and punishment'],
    ],
    secs: [
      ['mm-theory', '0. Theory', 'Two cultures', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Feature</b><p>Explanatory variable in machine learning language.</p></div>
<div><b>Label (target)</b><p>Variable to be predicted.</p></div>
<div><b>Supervised</b><p>Learning with known answers.</p></div>
<div><b>Unsupervised</b><p>Finding structure without answers.</p></div>
<div><b>Overfitting</b><p>The model memorises peculiarities of the training data.</p></div>
<div><b>Hyperparameter</b><p>Setting that is not learned but chosen, such as K.</p></div>
<div><b>Inertia</b><p>Sum of squared distances to the cluster centres.</p></div>
<div><b>Q-value</b><p>Expected total reward of an action in a state.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Arthur Samuel coined the term machine learning in 1959, when his draughts program learned by playing against itself. PCA is much older: Karl Pearson 1901, Harold Hotelling 1933. In 2001 Leo Breiman described the “two cultures” of statistics: one assumes a model of the world, the other treats it as a black box and judges only predictions. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: judged on the unseen</h3>
<table class="t"><thead><tr><th></th><th>Classical econometrics</th><th>Machine learning</th></tr></thead><tbody>
<tr><td>Starting point</td><td>theory suggests variables and form</td><td>the data decide</td></tr>
<tr><td>Aim</td><td>test and explain, causality</td><td>predict</td></tr>
<tr><td>Quality</td><td>t-statistics, R²</td><td>error on test data</td></tr>
<tr><td>Number of variables</td><td>few</td><td>very many possible</td></tr>
<tr><td>Weakness</td><td>form too rigid</td><td>overfitting, hard to interpret</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The new data come from the same world.</b> A default model trained in the boom does not know a recession.</p>
<p><b>2. Test data have never been used.</b> Every glance at them makes them part of the training.</p>
<p><b>3. Features are on comparable scales.</b> Otherwise the unit of measurement decides.</p>
<p><b>4. Data are clean.</b> Duplicates, wrong labels and missing values are learned along with the rest.</p>
</div>`],
      ['mm-smp', '1. Samples and overfitting', 'Learn, tune, test', T`
<table class="t"><thead><tr><th>Sample</th><th>Purpose</th><th>Typical share</th></tr></thead><tbody>
<tr><td>Training</td><td>estimate parameters</td><td>about two thirds</td></tr>
<tr><td>Validation</td><td>compare models, choose hyperparameters</td><td>one sixth</td></tr>
<tr><td>Test</td><td>final, single assessment</td><td>one sixth</td></tr>
</tbody></table>
<p>For time series the split follows time: training first, test last. With little data use <b>k-fold cross-validation</b> instead of a fixed validation part.</p>
<viz vizSplit>
<viz vizScale>`],
      ['mm-pca', '2. PCA', 'Few directions, much variance', T`
<p>Principal component analysis replaces correlated features by uncorrelated combinations, ordered by variance. Whoever keeps only the first few reduces dimension while losing little information.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Component</span>$$z_1 = w_{11}x_1 + \dots + w_{1p}x_p$$</div><div class="fcard"><span class="flabel">Explained variance</span>$$\frac{\lambda_1}{\lambda_1+\dots+\lambda_p}$$</div></div>
<viz vizPca>
<p>The best-known application in risk management is the yield curve: level, slope, curvature; see <a href="#/frm1vrm/nonparallel">Modeling Non-Parallel Shifts</a>. A disadvantage: components often have no obvious meaning.</p>`],
      ['mm-km', '3. K-means', 'Birds of a feather', T`
<viz vizKm>
<p>Two common measures of distance: <b>Euclidean</b> (as the crow flies, root of the sum of squares) and <b>Manhattan</b> (street blocks, sum of absolute differences). Choosing K: the elbow of inertia, or the <b>silhouette</b>: for each point compare its mean distance a to its own cluster with the mean distance b to the next: $(b-a)/\max(a,b)$; the highest average wins.</p>`],
      ['mm-rl', '4. Reinforcement learning', 'Reward and punishment', T`
<p>Three building blocks: <b>states</b> (where am I?), <b>actions</b> (what can I do?), <b>rewards</b> (what does it bring?). The aim is a series of decisions, not a single forecast. The machine must weigh <b>exploitation</b> (doing what works) against <b>exploration</b> (trying something new).</p>
<viz vizRl>
<table class="t"><thead><tr><th>Method</th><th>What Q is updated with</th></tr></thead><tbody>
<tr><td>Monte Carlo</td><td>the total reward actually obtained until the end</td></tr>
<tr><td>Temporal difference</td><td>next reward plus current estimate for the next state</td></tr>
</tbody></table>
<h3>Natural language processing</h3>
<p>Text is turned into numbers in steps: <b>tokenise</b> (split into words), remove <b>stop words</b> (“the”, “has”), <b>stem</b> (“defaults” to “default”) or <b>lemmatise</b> (“worse” to “bad”), form <b>n-grams</b> (“credit risk”). The remaining bag of words is counted; dictionaries or labelled examples yield the tone. Uses: news, minutes of central banks, complaints, fraud.</p>
<viz vizCase>
<p>At CFA level with more algorithms: <a href="#/cfa2q/ml">Machine Learning</a>, <a href="#/cfa2q/bigdata">Big Data Projects</a>.</p>`],
      ['mm-prac', 'In practice', 'Segmenting customers of a bank', T`
<ol class="steps">
<li><b>Question</b><span class="who">sales, risk</span><p>What will we do differently for each group? Without an answer no project.</p></li>
<li><b>Collect features</b><span class="who">data team</span><p>Payment behaviour, products, length of the relationship.</p></li>
<li><b>Clean</b><span class="who">data team</span><p>Duplicates, impossible values, missing entries (delete, mean, or model).</p></li>
<li><b>Legal check</b><span class="who">compliance</span><p>Which features may be used? Do they indirectly encode origin or health?</p></li>
<li><b>Scale</b><span class="who">data scientist</span><p>Standardise; logarithms for amounts.</p></li>
<li><b>Reduce</b><span class="who">data scientist</span><p>PCA, if forty features measure five things.</p></li>
<li><b>Clusters</b><span class="who">data scientist</span><p>Several starting points; K by elbow and by common sense.</p></li>
<li><b>Name and check</b><span class="who">sales, risk</span><p>Can every group be described in one sentence? Are they stable next year?</p></li>
</ol>`],
    ],
    viz: { vizSplit, vizScale, vizPca, vizKm, vizRl, vizCase },
    qa: [
      ['How do machine learning and classical econometrics differ?', 'Econometrics starts from a theory, specifies a model with few variables and tests hypotheses about its coefficients; explanation is in the foreground. Machine learning lets the data determine form and variables, can process very many features and non-linear relationships, and is judged by its predictive error on unseen data. The price is the risk of overfitting and poor interpretability.', ['theory / data', 'explain / predict', 'overfitting']],
      ['What are the roles of training, validation and test data?', 'On the training data the parameters are estimated. On the validation data competing models and hyperparameters are compared. The test data are used only once at the end and give an honest estimate of the error on new data. Mixing them makes the estimate too optimistic. With time series the order in time must be retained.', ['estimate', 'choose', 'assess once']],
      ['Explain under- and overfitting.', 'An underfitted model is too simple: it has a high error both on training and on validation data (bias). An overfitted model adapts to noise: a very low training error, a high validation error (variance). Remedies for overfitting: fewer features, regularisation, more data, early stopping. For underfitting: more flexible forms or better features.', ['bias / variance', 'gap between the errors', 'remedies']],
      ['Describe the K-means algorithm and the choice of K.', 'Choose K centres at random; assign each point to the nearest centre; replace each centre by the mean of its points; repeat until nothing changes. The result depends on the starting points, so several runs are made and the one with the lowest inertia is kept. K is chosen by the elbow of the inertia curve or by the highest silhouette value. Features should be scaled beforehand.', ['assign, average, repeat', 'starting points', 'elbow, silhouette']],
      ['What is reinforcement learning? Explain Q-value, exploration and exploitation.', 'An agent makes a series of decisions, receives rewards and learns a strategy that maximises the total reward. The Q-value is the current estimate of the total reward for an action in a state; it is adjusted after each experience by a share of the surprise. Exploitation chooses the action with the highest Q-value, exploration tries others at random in order not to miss better ones. Finance: order execution, hedging with costs.', ['states, actions, rewards', 'update by the error', 'trade-off']],
    ],
    probs: [
      ['Scaling (2 points)', 'Values 10, 20, 30, 60. Standardise (unbiased σ) and normalise 60.', [
        ['Standardised', T`$$\mu = 30,\ \sigma = 21.6;\quad 30/21.6 = 1.39$$`],
        ['Normalised', T`$$50/50 = 1$$`]]],
      ['PCA (3 points)', 'Variances 25 and 36, covariance 24. Eigenvalues and share of the first component?', [
        ['Root', T`$$\sqrt{(25 - 36)^2 + 4\cdot 576} = \sqrt{2425} = 49.2$$`],
        ['Eigenvalues', T`$$(61 \pm 49.2)/2 = 55.1;\ 5.9$$`],
        ['Share', T`$$55.1/61 = 90\%$$`]]],
      ['K-means (4 points)', 'Points 1, 2, 4, 9, 10 on a line; starting centres 1 and 4. Carry out the steps until convergence; inertia?', [
        ['Step 1', 'Nearest to 1: {1, 2}; to 4: {4, 9, 10}. Centres 1.5 and 7.67.'],
        ['Step 2', '4 is closer to 1.5 (2.5 against 3.67): {1, 2, 4}, {9, 10}. Centres 2.33 and 9.5.'],
        ['Step 3', 'No change.'],
        ['Inertia', T`$$1.78 + 0.11 + 2.78 + 0.25 + 0.25 = 5.17$$`]]],
      ['Distances (2 points)', 'Standardised customers A (1, 2) and B (−2, 6). Euclidean and Manhattan distance?', [
        ['Euclidean', T`$$\sqrt{9 + 16} = 5$$`],
        ['Manhattan', T`$$3 + 4 = 7$$`]]],
      ['Q-learning (3 points)', 'Q(s, a) = 4.0; α = 0.1. After the action: reward 1; best Q-value in the next state 5. New value (temporal difference)? And with Monte Carlo if the total reward was 8?', [
        ['Temporal difference', T`$$4 + 0.1(1 + 5 - 4) = 4.2$$`],
        ['Monte Carlo', T`$$4 + 0.1(8 - 4) = 4.4$$`]]],
    ],
    mcq: [
      ['Which sample is used to choose hyperparameters?', ['validation', 'training', 'test', 'population'], 0, 'The training sample determines the parameters, the validation sample selects among the variants. The test sample must remain untouched for the final judgement.'],
      ['Very low training error, high validation error means:', ['overfitting', 'underfitting', 'good generalisation', 'too few features'], 0, 'The model has learned the training data by heart, including its noise. With underfitting both errors would be high.'],
      ['Normalisation maps a variable to:', ['the range 0 to 1', 'mean 0 and variance 1', 'ranks', 'logarithms'], 0, 'One subtracts the minimum and divides by the range. Mean 0 and variance 1 result from standardisation.'],
      ['K-means is an example of:', ['unsupervised learning', 'supervised learning', 'reinforcement learning', 'econometric testing'], 0, 'It has no labels, but looks for groups by itself.'],
      ['Principal components are:', ['mutually uncorrelated', 'always equal to the original variables', 'perfectly correlated', 'labels'], 0, 'Each new component describes what the previous ones have left over, and is therefore at right angles to them.'],
      ['As K increases, the inertia:', ['falls', 'rises', 'remains constant', 'becomes negative'], 0, 'More centres are always closer to the points. This is why one looks for the elbow instead of the minimum.'],
      ['The Manhattan distance between (0, 0) and (3, 4) is:', ['7', '5', '25', '3.5'], 0, '3 + 4 = 7, as along streets. The Euclidean distance would be √(9 + 16) = 5.'],
      ['In reinforcement learning, trying an action other than the best known one is called:', ['exploration', 'exploitation', 'inertia', 'validation'], 0, 'Only by trying does one find out whether something better exists. Exploitation uses what is known already.'],
      ['Eigenvalues 6, 2, 1, 1. The first two components explain:', ['80%', '60%', '20%', '90%'], 0, '(6 + 2)/(6 + 2 + 1 + 1) = 8/10.'],
      ['Removing words such as “the” and “of” from texts is called:', ['stop word removal', 'stemming', 'tokenising', 'lemmatising'], 0, 'They occur everywhere and say nothing about content. Stemming, by contrast, cuts words to their root.'],
      ['Compared with econometrics, machine learning attaches more importance to:', ['prediction', 'causality', 'theory', 'p-values'], 0, 'What counts is whether the forecast is right on new data, not why. Econometrics mostly wants to explain.'],
      ['For time series the test sample should be:', ['the most recent data', 'randomly selected days', 'the oldest data', 'identical with the training data'], 0, 'Otherwise the model would learn from the future. In use it also only knows the past.'],
    ],
    sum: {
      formulas: [['standardise', T`$(x-\mu)/\sigma$`, 'normalise: (x − min)/(max − min)'], ['explained variance', T`$\lambda_1/\sum\lambda_i$`, 'PCA'], ['inertia', T`$\sum d_j^2$`, 'falls with K'], ['silhouette', T`$(b-a)/\max(a,b)$`, 'highest is best'], ['Q update', T`$Q + \alpha[r + \max Q' - Q]$`, 'temporal difference']],
      mistakes: [['Tune on the test data.', 'Use the validation data.'], ['Choose K with the smallest inertia.', 'It always falls: look for the elbow.'], ['Forget scaling.', 'Then income in euros beats everything.'], ['PCA selects variables.', 'It forms combinations of all of them.']],
      terms: [['feature / label', 'input / answer'], ['hyperparameter', 'chosen, not learned'], ['centroid', 'centre of a cluster'], ['exploration', 'trying something new'], ['stemming', 'reducing words to the stem']],
      goals: [['ML against econometrics', 'Part 0, T1'], ['Rescaling, three samples, fitting', '<a href="#mm-smp">Part 1</a>, T2, T3, P1'], ['PCA', '<a href="#mm-pca">Part 2</a>, P2'], ['K-means', '<a href="#mm-km">Part 3</a>, T4, P3, P4'], ['NLP, types of learning, Q-values', '<a href="#mm-rl">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/simulation">Simulation and Bootstrapping</a>. Next: <a href="#/frm1qa/mlprediction">Machine Learning and Prediction</a>.',
    },
    defs: { x: ['Data point', ''], c: ['Cluster centre', ''], I: ['Inertia', ''], l: ['Eigenvalue', 'variance of a principal component'], w: ['Weight of a feature in the component', ''], Q: ['Q-value', 'expected total reward'], a: ['Learning rate', ''], K: ['Number of clusters', ''] },
    symbols: [['x_j', 'x'], ['c_k', 'c'], ['I', 'I'], [T`\lambda_1`, 'l'], ['w_{11}', 'w'], ['Q(s,a)', 'Q'], [T`\alpha`, 'a'], ['K', 'K']],
    terms: [['regularisation', 'Penalty for large coefficients that keeps a model simple.'], ['market impact', 'Price change caused by one’s own order.'], ['black box', 'System whose inner workings are not visible.']],
  });
})();
