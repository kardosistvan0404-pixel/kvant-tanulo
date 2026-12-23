/* CFA Level II · Quantitative Methods · Neural Networks, Deep Learning and Reinforcement Learning
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, button, bars, table, F, FP, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, caseLab } = KT.tools;
  const sig = z => 1 / (1 + Math.exp(-z)), relu = z => Math.max(0, z);

  function vizAct(root) {
    const f = frame(root, 'One neuron: add, then bend', 'A neuron adds up its weighted inputs, and passes the sum through an activation function. Move the sum and compare three functions.');
    const w = slider(f.ctr, { label: 'Weight', min: -3, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Bias', min: -3, max: 3, step: 0.1, value: 0, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Input', min: -3, max: 3, step: 0.1, value: 1.5, format: n1 }, upd);
    function upd() {
      const z = v => w.value * v + b.value, G = linspace(-3, 3, 150), q = z(x.value);
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [-3, 3], label: 'Input', format: n0 }, y: { domain: [-1.2, 3], label: 'Output of the neuron', format: n0 }, legend: [{ label: 'ReLU', color: C1 }, { label: 'sigmoid', color: C2 }, { label: 'tanh', color: C3 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: x.value, color: MUTED }, { type: 'line', data: G.map(v => [v, Math.min(3, relu(z(v)))]), color: C1, width: 3 }, { type: 'line', data: G.map(v => [v, sig(z(v))]), color: C2, width: 3 }, { type: 'line', data: G.map(v => [v, Math.tanh(z(v))]), color: C3, width: 3 }] });
      f.out.innerHTML = `<span>Sum: <b>${n2(q)}</b></span><span>ReLU: <b>${n2(relu(q))}</b></span><span>Sigmoid: <b>${n3(sig(q))}</b></span><span>Tanh: <b>${n3(Math.tanh(q))}</b></span>`;
      explain(f.calc, [
        ['Summation:', T`z = w x + b = ${F(w.value, 1)}\cdot ${FP(x.value, 1)} + ${FP(b.value, 1)} = ${F(q, 2)}`],
        ['Rectified linear unit: negative values are cut off.', T`\max(0;\ ${F(q, 2)}) = ${F(relu(q), 2)}`],
        ['Sigmoid: between 0 and 1, therefore good for a probability.', T`\frac{1}{1 + e^{-(${F(q, 2)})}} = ${F(sig(q), 3)}`],
        ['The weight sets the steepness and direction, the bias shifts the curve sideways.', null],
      ]);
    }
    upd();
  }

  function vizStep(root) {
    const f = frame(root, 'A network learns one lesson', 'Two inputs, two hidden neurons (ReLU), one output (sigmoid). The company with inputs (1; 0.5) really went bankrupt, so the right answer is 1. Repeat the lesson.');
    const st = slider(f.ctr, { label: 'Lessons', min: 0, max: 30, step: 1, value: 1, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Learning rate', min: 0.05, max: 3, step: 0.05, value: 0.5, format: n2 }, upd);
    const fwd = m => { const x = [1, 0.5], z = m.W.map((r, i) => r[0] * x[0] + r[1] * x[1] + m.b[i]), a = z.map(relu), o = m.v[0] * a[0] + m.v[1] * a[1] + m.c, p = sig(o); return { z, a, o, p, L: -Math.log(Math.max(1e-12, p)) }; };
    const step = (m, e) => { const x = [1, 0.5], q = fwd(m), d = q.p - 1; return { v: m.v.map((v, i) => v - e * d * q.a[i]), c: m.c - e * d, W: m.W.map((r, i) => r.map((w, j) => w - e * d * m.v[i] * (q.z[i] > 0 ? 1 : 0) * x[j])), b: m.b.map((b, i) => b - e * d * m.v[i] * (q.z[i] > 0 ? 1 : 0)) }; };
    function upd() {
      let m = { W: [[0.6, -0.4], [-0.3, 0.8]], b: [0.1, 0], v: [1, -0.5], c: 0.2 }; const H = [fwd(m)], M = [m]; for (let i = 0; i < 30; i++) { m = step(m, h.value); M.push(m); H.push(fwd(m)); }
      const q = H[st.value], w = M[st.value], prev = H[Math.max(0, st.value - 1)];
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, 30], label: 'Lessons', format: n0 }, y: { domain: [0, 1], label: '', format: KT.tools.an }, legend: [{ label: 'forecast probability of bankruptcy', color: C1 }, { label: 'loss', color: C2 }], series: [{ type: 'line', data: H.map((v, i) => [i, v.p]), color: C1, width: 3 }, { type: 'line', data: H.map((v, i) => [i, Math.min(1, v.L)]), color: C2, width: 3 }, { type: 'vline', value: st.value, color: MUTED }] });
      const t = document.createElement('div'); t.innerHTML = table(['', 'Hidden 1', 'Hidden 2', 'Output'], [['Weights', w.W[0].map(n2).join('; '), w.W[1].map(n2).join('; '), w.v.map(n2).join('; ')], ['Bias', n2(w.b[0]), n2(w.b[1]), n2(w.c)], ['Value after activation', n3(q.a[0]), n3(q.a[1]), n3(q.p)]]); f.plot.appendChild(t);
      f.out.innerHTML = `<span>Forecast: <b>${n3(q.p)}</b></span><span>Loss: <b>${n3(q.L)}</b></span><span>Error signal p − y: <b>${n3(q.p - 1)}</b></span>`;
      explain(f.calc, [
        ['Forward propagation, hidden layer:', T`\begin{aligned}h_1 &= \max(0;\ ${F(w.W[0][0], 3)}\cdot 1 + ${FP(w.W[0][1], 3)}\cdot 0.5 + ${FP(w.b[0], 3)}) = ${F(q.a[0], 3)}\\ h_2 &= \max(0;\ ${F(w.W[1][0], 3)}\cdot 1 + ${FP(w.W[1][1], 3)}\cdot 0.5 + ${FP(w.b[1], 3)}) = ${F(q.a[1], 3)}\end{aligned}`],
        ['Output:', T`o = ${F(w.v[0], 3)}\cdot ${F(q.a[0], 3)} + ${FP(w.v[1], 3)}\cdot ${F(q.a[1], 3)} + ${FP(w.c, 3)} = ${F(q.o, 3)},\qquad p = \frac{1}{1 + e^{-${FP(q.o, 3)}}} = ${F(q.p, 3)}`],
        ['Loss, if the truth is 1:', T`L = -\ln ${F(q.p, 3)} = ${F(q.L, 3)}`],
        ['Backward propagation: the error signal goes backwards, and every weight moves by learning rate × its own responsibility:', T`v_1\leftarrow ${F(w.v[0], 3)} - ${F(h.value, 2)}\cdot ${FP(q.p - 1, 3)}\cdot ${F(q.a[0], 3)} = ${F(w.v[0] - h.value * (q.p - 1) * q.a[0], 3)}`],
      ]);
    }
    upd();
  }

  function vizLin(root) {
    const f = frame(root, 'Why does it have to be bent?', 'Risk of a portfolio is lowest with medium debt: too little and too much are both bad. Two hidden neurons solve this if they are allowed to bend.');
    const a = slider(f.ctr, { label: 'Activation of the hidden layer', min: 0, max: 1, step: 1, value: 0, format: k => k ? 'ReLU' : 'none' }, upd);
    const w = slider(f.ctr, { label: 'Weight of the second neuron', min: 0, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Where does it start working?', min: 0, max: 6, step: 0.25, value: 3, format: n1 }, upd);
    function upd() {
      const g = a.value ? relu : z => z, y = x => 1 + w.value * g(x - c.value) + 1 * g(3 - x), tr = x => 1 + Math.abs(x - 3), G = linspace(0, 6, 120), e = Math.sqrt(mean(G.map(x => (y(x) - tr(x)) ** 2)));
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [0, 6], label: 'Debt', format: n0 }, y: { domain: [-6, 8], label: 'Risk', format: n0 }, legend: [{ label: 'truth', color: C4 }, { label: 'network', color: C1 }], series: [{ type: 'line', data: G.map(x => [x, tr(x)]), color: C4, width: 5 }, { type: 'line', data: G.map(x => [x, y(x)]), color: C1, width: 2.5 }] });
      f.out.innerHTML = `<span>Typical error: <b>${n2(e)}</b></span><span>${a.value ? (e < 0.02 ? '<b>Perfect fit</b>' : 'Adjust the second neuron') : 'A straight line, however we set the weights'}</span>`;
      explain(f.calc, a.value ? [
        ['Output with ReLU:', T`1 + ${F(w.value, 1)}\cdot\max(0;\ x - ${F(c.value, 2)}) + 1\cdot\max(0;\ 3 - x)`],
        ['One neuron takes care of the left side, the other of the right. Each new neuron allows one more break in the line, so any curve can be approximated.', null],
      ] : [
        ['Without activation the layers can be merged:', T`1 + ${F(w.value, 1)}(x - ${F(c.value, 2)}) + (3 - x) = ${F(4 - w.value * c.value, 2)} ${w.value - 1 < 0 ? '-' : '+'} ${F(Math.abs(w.value - 1), 1)}x`],
        ['The result is always a straight line. A hundred layers without activation are just one linear regression.', null],
      ]);
    }
    upd();
  }

  function vizCount(root) {
    const f = frame(root, 'How many weights, how much data?', 'Every neuron has a weight for each of its inputs, plus a bias. Compare their number with twenty years of monthly data.');
    const i = slider(f.ctr, { label: 'Features', min: 1, max: 50, step: 1, value: 10, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Hidden layers', min: 0, max: 6, step: 1, value: 2, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Neurons in a layer', min: 1, max: 50, step: 1, value: 12, format: n0 }, upd);
    function upd() {
      const S = [i.value, ...Array(l.value).fill(h.value), 1], par = S.slice(1).map((n, k) => n * (S[k] + 1)), tot = par.reduce((a, b) => a + b, 0), M = Math.max(tot, 240), van = 0.25 ** l.value;
      f.plot.innerHTML = bars([{ label: 'Parameters', w: tot / M * 100, color: tot > 240 ? C2 : C3, text: n0(tot) }, { label: 'Monthly observations', w: 240 / M * 100, color: C1, text: '240' }]);
      f.out.innerHTML = `<span>Observations per parameter: <b>${n2(240 / tot)}</b></span><span>${tot > 240 ? 'More parameters than data: danger of overfitting' : tot > 24 ? 'Little data for this many parameters' : 'Fine'}</span>`;
      explain(f.calc, [
        ['Layer by layer (inputs + 1) · neurons:', T`${S.slice(1).map((n, k) => `(${S[k]} + 1)\\cdot ${n}`).join(' + ')} = ${F(tot, 0)}`],
        ['A linear regression with the same features has this many:', T`${i.value + 1}`],
        [l.value ? 'With a sigmoid the slope of the function is at most 0.25. Going backwards through the hidden layers, the error signal shrinks at least to' : 'Without a hidden layer and with a sigmoid output this is a logistic regression.', l.value ? T`0.25^{${l.value}} = ${van < 0.001 ? F(van, 5) : F(van, 3)}` : null],
        ['This is the vanishing gradient: the first layers hardly learn. This is why ReLU became widespread, whose slope is 1 on the positive side.', null],
      ]);
    }
    upd();
  }

  function vizRL(root) {
    const f = frame(root, 'Try something new, or use what has worked?', 'Four execution strategies; the average savings are unknown to the agent (0.2, 0.5, 0.8 and 1.0). With the chance set on the slider it tries a random one, otherwise the best so far.');
    const e = slider(f.ctr, { label: 'Exploration', min: 0, max: 1, step: 0.05, value: 0.1, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Number of trials', min: 50, max: 1000, step: 50, value: 400, format: n0 }, upd);
    let seed = 3; button(f, 'New run', () => { seed++; upd(); });
    const M = [0.2, 0.5, 0.8, 1.0], N = ['A', 'B', 'C', 'D'];
    const run = (ep, sd) => { const R = rng(sd), q = [0, 0, 0, 0], c = [0, 0, 0, 0], av = []; let s = 0; for (let t = 1; t <= 1000; t++) { const u = R(); let a; if (u < ep) a = Math.min(3, Math.floor(R() * 4)); else a = q.indexOf(Math.max(...q)); const r = M[a] + 0.8 * normal(R); c[a]++; q[a] += (r - q[a]) / c[a]; s += r; if (t <= n.value) av.push([t, s / t]); if (t === n.value) return { c, q, av, s: s / t }; } };
    function upd() {
      const o = run(e.value, seed), ex = e.value * 0.625 + (1 - e.value);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [1, n.value], label: 'Trials', format: n0 }, y: { domain: [-0.5, 1.5], label: 'Average reward so far', format: KT.tools.an }, legend: [{ label: 'agent', color: C1 }, { label: 'best possible', color: C3 }], series: [{ type: 'hline', value: 1, color: C3 }, { type: 'line', data: o.av.map(q => [q[0], Math.max(-0.5, Math.min(1.5, q[1]))]), color: C1, width: 2.5 }] });
      const t = document.createElement('div'); t.innerHTML = table(['Strategy', 'Times chosen', 'Estimated value', 'True value'], N.map((k, i) => [k, n0(o.c[i]), o.c[i] ? n2(o.q[i]) : 'never tried', n1(M[i])]), [o.c.indexOf(Math.max(...o.c))]); f.plot.appendChild(t);
      f.out.innerHTML = `<span>Average reward: <b>${n2(o.s)}</b></span><span>Mostly used: <b>${N[o.c.indexOf(Math.max(...o.c))]}</b></span>`;
      explain(f.calc, [
        ['After every trial the estimate of the strategy is corrected:', T`Q\leftarrow Q + \frac{1}{n}(\text{reward} - Q)`],
        ['Once the best is known, the average reward per trial is (0.625 is the average of the four):', T`${F(e.value, 2)}\cdot 0.625 + ${F(1 - e.value, 2)}\cdot 1.0 = ${F(ex, 2)}`],
        ['Without exploration the agent easily gets stuck at the first tolerable strategy. With too much it goes on wasting trials. There are no labels here: nobody tells the agent what the right move would have been, only how much it earned.', null],
      ]);
    }
    upd();
  }

  const O = ['Regression or tree', 'Deep network', 'Reinforcement learning', 'Clustering or PCA'];
  const vizPick = root => caseLab(root, 'Is a network needed for this?', 'Choose the most sensible tool.', [
    ['Counting cars in car parks on two million satellite images.', 1, '', 'Large, complex data, image recognition: convolutional network.'],
    ['Forecasting the yearly return of an index from 60 yearly data.', 0, '', 'Few and noisy data. A network would learn the noise.'],
    ['Selling a million shares in small parts within a day, reacting to the market.', 2, '', 'A series of decisions with rewards: reinforcement learning.'],
    ['Loan rejection that must be justified to the customer, 5,000 cases, 12 features.', 0, '', 'Explainability comes first.'],
    ['Finding the tone of 300,000 earnings calls.', 1, '', 'Text: transformer. Its result, an indicator, can then enter a simple model.'],
    ['Discovering groups of customers without any previous labels.', 3, '', 'Unsupervised learning.'],
  ], O);

  KT.chapter({
    id: 'cfa2q/neural', level: 'II',
    kicker: 'CFA Level II · Quantitative Methods · New chapter',
    title: 'Neural Networks and Reinforcement Learning',
    lead: 'The most talked-about tool of machine learning consists of surprisingly simple parts: addition, a bend, and correction after every error. In this chapter we calculate one whole lesson of a small network by hand, then see when it is worth using one with millions of parameters, and when it is not.',
    tex: T`h = f\Big(\sum_j \htmlClass{c-beta}{w_j}x_j + b\Big),\qquad \htmlClass{c-beta}{w}\leftarrow \htmlClass{c-beta}{w} - \htmlClass{c-prem}{\eta}\,\frac{\partial L}{\partial w}`,
    legend: [['c-beta', 'weights: what the network learns'], ['c-prem', 'learning rate: size of the correction']],
    story: [
      ['nn-neuron', '<circle cx="66" cy="32" r="14" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 12 L52 28 M12 32 H52 M12 52 L52 36 M80 32 H108" stroke="currentColor" stroke-width="3"/>', 'One neuron', 'Add, then bend'],
      ['nn-learn', '<path d="M14 12 C30 54 60 58 74 40 S96 26 108 34" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="50" r="6" fill="var(--hero-accent)"/><path d="M26 22 L44 44" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="4 3"/>', 'Learning', 'Forwards, then backwards'],
      ['nn-deep', '<g fill="currentColor"><circle cx="20" cy="18" r="5"/><circle cx="20" cy="46" r="5"/><circle cx="46" cy="10" r="5"/><circle cx="46" cy="32" r="5"/><circle cx="46" cy="54" r="5"/><circle cx="74" cy="18" r="5"/><circle cx="74" cy="46" r="5"/></g><circle cx="102" cy="32" r="7" fill="var(--hero-accent)"/>', 'Deep networks', 'Types and dangers'],
      ['nn-rl', '<rect x="14" y="20" width="32" height="24" fill="none" stroke="currentColor" stroke-width="3"/><rect x="74" y="20" width="32" height="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M46 26 H72 M66 21 L73 26 L66 31" fill="none" stroke="currentColor" stroke-width="3"/><path d="M74 40 H48 M54 35 L47 40 L54 45" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Reinforcement', 'Learning from rewards'],
    ],
    secs: [
      ['nn-theory', 'Theory', 'Theory: a machine that corrects itself', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Neuron (node)</b><p>Forms a weighted sum, then applies an activation function.</p></div>
<div><b>Weight and bias</b><p>The numbers learnt: the parameters.</p></div>
<div><b>Layer</b><p>Input, hidden and output layer.</p></div>
<div><b>Deep network</b><p>Network with many hidden layers: at least two, often more than twenty.</p></div>
<div><b>Activation function</b><p>Usually nonlinear: this makes the network capable of curves.</p></div>
<div><b>Loss function</b><p>How bad was the forecast? This is what learning reduces.</p></div>
<div><b>Learning rate</b><p>Size of one correction. Hyperparameter.</p></div>
<div><b>Epoch</b><p>One pass through all the training data.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1958 <b>Frank Rosenblatt</b> presented the perceptron, a machine that learnt to tell left from right. The newspapers wrote about a walking and talking computer. In 1969 a book by Minsky and Papert proved that a single layer cannot solve even the simplest “either one or the other, but not both” problem, and money ran out. The way out, many layers with backward propagation of errors, became widely known in 1986. The real breakthrough came in 2012, when a deep network won an image recognition contest by a wide margin: by then there were enough data and fast enough machines. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: features made by the machine</h3>
<p>In regression we decide that debt and coverage should be multiplied together. In a neural network the hidden layer finds out by itself which combination is useful. If there is no hidden layer and the output is a sigmoid, we get back <a href="#/cfa2q/diagnostics">logistic regression</a>. So a network is not something mysterious, but many small logistic regressions on top of each other.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The future data come from the same world as the training data.</b> After a change of regime the network has to be retrained.</p>
<p><b>2. The loss function measures the real goal.</b> A small forecast error does not yet mean a profitable trade after costs.</p>
<p><b>3. There are many more data than what is to be learnt.</b> Images are available in millions, yearly returns are not.</p>
<p><b>4. Features are on a similar scale.</b> Otherwise the largest one suppresses the others during learning.</p>
</div>`],
      ['nn-neuron', 'One neuron', 'One neuron', T`
<viz act>
<table class="t"><tr><th>Function</th><th>Formula</th><th>Where?</th></tr>
<tr><td><b>ReLU</b></td><td>$\max(0, z)$</td><td>hidden layers</td></tr>
<tr><td><b>Sigmoid</b></td><td>$1/(1 + e^{-z})$</td><td>probability at the output</td></tr>
<tr><td><b>Tanh</b></td><td>$(e^z - e^{-z})/(e^z + e^{-z})$</td><td>between −1 and 1</td></tr>
<tr><td><b>Softmax</b></td><td>$e^{z_k}/\sum_j e^{z_j}$</td><td>several classes at the output</td></tr></table>
<viz lin>`],
      ['nn-learn', 'Learning', 'Learning: forwards, then backwards', T`
<ol class="steps">
<li><b>Forward propagation</b><p>From the inputs through the layers to the forecast.</p></li>
<li><b>Loss</b><p>For a yes or no target: $L = -[y\ln p + (1 - y)\ln(1 - p)]$.</p></li>
<li><b>Backward propagation</b><p>With the chain rule, from the output backwards: which weight is responsible for the error, and to what extent?</p></li>
<li><b>Correction</b><p>Every weight moves a little in the direction that reduces the loss.</p></li>
</ol>
<viz step>
<details class="derive"><summary>Why is the error signal at the output simply p − y?</summary><p>With a sigmoid $p = 1/(1 + e^{-o})$, whose derivative is $p(1 - p)$. The derivative of the loss with respect to p, if y = 1, is $-1/p$. Their product is $-(1 - p) = p - 1$. If y = 0: $\frac{1}{1 - p}\cdot p(1 - p) = p$. The two together: $p - y$. The more confidently it was wrong, the larger the correction.</p></details>
<p>If the <b>learning rate</b> is too large, the loss jumps about, because the network overshoots. If it is too small, it learns very slowly. Try 3 and 0.05 in the chart.</p>`],
      ['nn-deep', 'Deep networks', 'Deep networks: types and dangers', T`
<viz count>
<table class="t"><tr><th>Type</th><th>Strength</th><th>Example in finance</th></tr>
<tr><td><b>Feed-forward</b></td><td>data in tables</td><td>credit rating</td></tr>
<tr><td><b>Convolutional (CNN)</b></td><td>local patterns, images</td><td>satellite images</td></tr>
<tr><td><b>Recurrent (RNN, LSTM)</b></td><td>order in time</td><td>series of transactions</td></tr>
<tr><td><b>Transformer</b></td><td>distant connections in text</td><td>annual reports, earnings calls</td></tr>
<tr><td><b>Autoencoder</b></td><td>compression, unusual cases</td><td>fraud detection</td></tr></table>
<h3>Against overfitting</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Dropout</span><p>Randomly switched off neurons during training: none can become indispensable.</p></div>
<div class="fcard"><span class="flabel">Early stopping</span><p>We stop when the validation error starts to rise.</p></div>
<div class="fcard"><span class="flabel">Smaller network, penalty, more data</span><p>As with any other model.</p></div>
</div>
<viz pick>`],
      ['nn-rl', 'Reinforcement', 'Reinforcement learning: from rewards', T`
<p>There are no labels here. The <b>agent</b> acts, the <b>environment</b> answers with a reward and a new state. The purpose is the largest total reward over time within the given constraints.</p>
<deal loop>
<viz rl>
<div class="box warn"><p>The market does not allow millions of repetitions under the same conditions. If the agent learns in a simulator, it learns the errors of the simulator too. Its usefulness in investment decisions has not been convincingly proven yet; it is mostly used for scheduling orders.</p></div>`],
      ['nn-prac', 'In practice', 'How is it done in practice? A network at a bank', T`
<ol class="steps">
<li><b>Task</b><span class="who">fraud department</span><p>30 million card payments a month, of which 0.05% is fraud.</p></li>
<li><b>First a simple model</b><span class="who">data scientist</span><p>Logistic regression catches 55% of fraud, with 20 false alarms for each hit.</p></li>
<li><b>Network</b><p>Three hidden layers. In the first training the loss does not fall: the amounts were not scaled.</p></li>
<li><b>Eighth epoch</b><p>The training error is still falling, validation has been rising since the sixth. Early stopping, back to the sixth.</p></li>
<li><b>Result</b><p>71% caught, 12 false alarms for each hit.</p></li>
<li><b>Objection</b><span class="who">compliance</span><p>“What do we say to the customer whose card we blocked?” They add an explanatory tool that approximately shows the three most important reasons.</p></li>
<li><b>Operation</b><p>Weekly check: do today’s data still resemble the training data?</p></li>
</ol>`],
    ],
    deals: {
      loop: { w: 740, h: 180, aria: 'Reinforcement learning loop', nodes: { A: { x: 150, y: 75, label: 'Agent', sub: 'strategy', kind: 'me', w: 160 }, E: { x: 590, y: 75, label: 'Environment', sub: 'market or simulator', kind: 'mkt', w: 180 } }, edges: [{ from: 'A', to: 'E', label: 'action: sell 5,000 now', color: 'c1', lane: 1 }, { from: 'E', to: 'A', label: 'reward and new state', color: 'c3', lane: 1 }], caption: 'The agent is not told what the right move would have been, only how much it earned with its own.' },
    },
    viz: { act: vizAct, lin: vizLin, step: vizStep, count: vizCount, pick: vizPick, rl: vizRL },
    qa: [
      ['How does a neural network work?', 'Its nodes are arranged in layers. Every neuron forms a weighted sum of the values received, adds a bias, then applies a usually nonlinear activation function, and passes the result on. This way from the input layer through the hidden layers the forecast is made in the output layer. During learning the error of the forecast is propagated backwards, and the weights are modified to reduce the loss.', ['weighted sum, activation', 'layers', 'backward propagation']],
      ['Why is a nonlinear activation function necessary?', 'Because the composition of linear functions is also linear. Without activation any number of layers could be merged into one, so the network could not do more than a linear regression. With a nonlinear function each neuron adds a bend to the relationship, so curves and interactions can be approximated too.', ['linear of linear is linear', 'bends, interactions']],
      ['When should a deep network not be used for forecasting returns?', 'If there are few data, the signal is weak, the market changes quickly, or the decision has to be explained. In these cases the network learns the noise, and out of sample a simple model may be better. A good compromise: a network processes text or images, where data are plentiful, and the indicator obtained is included in a simple, transparent model.', ['few data, weak signal', 'explainability', 'compromise']],
      ['How does reinforcement learning differ from supervised learning?', 'In supervised learning the right answer is known for every example. In reinforcement learning there are no labels: an agent acts, and only receives a reward from its environment, from which it learns by many trials. Its goal is the total reward, so it may accept a small loss for a later gain. It has to balance trying out new actions and exploiting what has worked.', ['no labels', 'reward, trials', 'exploration and exploitation']],
      ['What does the vanishing gradient mean?', 'During backward propagation the error signal is multiplied by the slope of the activation function at every layer. For the sigmoid this is at most 0.25, so after a few layers almost nothing is left of the signal, and the early layers do not learn. The remedy is among others the ReLU function, whose slope is 1 for positive values.', ['multiplication layer by layer', 'at most 0.25', 'ReLU']],
    ],
    probs: [
      ['One whole lesson', 'Inputs (1; 0.5), truth 1. Hidden weights (0.6; −0.4) and (−0.3; 0.8), biases 0.1 and 0; ReLU. Output weights (1; −0.5), bias 0.2; sigmoid. Learning rate 0.5. Calculate the forecast, the loss, and the new output weights.', [
        ['Hidden layer', T`$$\begin{aligned}h_1 &= 0.6 - 0.2 + 0.1 = 0.5\\ h_2 &= -0.3 + 0.4 = 0.1\end{aligned}$$`],
        ['Output', T`$$o = 0.5 - 0.05 + 0.2 = 0.65,\quad p = 0.657$$`],
        ['Loss and error signal', T`$$-\ln 0.657 = 0.420,\qquad p - y = -0.343$$`],
        ['New output weights', T`$$\begin{aligned}v_1 &= 1 + 0.5\cdot 0.343\cdot 0.5 = 1.086\\ v_2 &= -0.5 + 0.5\cdot 0.343\cdot 0.1 = -0.483\end{aligned}$$`],
        ['Check', 'If the hidden weights are corrected as well, the new forecast is 0.791 and the loss 0.234. It has learnt in the right direction.']]],
      ['Number of parameters', '10 features, hidden layers of 16 and 8 neurons, 1 output. How many parameters are there? Are 240 observations enough?', [
        ['Count', T`$$11\cdot 16 + 17\cdot 8 + 9\cdot 1 = 176 + 136 + 9 = 321$$`],
        ['Data', 'Fewer data than parameters: without strong restrictions it would overfit.']]],
      ['Early stopping', 'Training and validation error by epoch: 0.60/0.62; 0.45/0.50; 0.35/0.47; 0.25/0.52; 0.18/0.60. Which epoch do we return to?', [
        ['Validation', 'Lowest at the third: 0.47.'],
        ['Explanation', 'After this the training error still falls, but the network is only learning noise.']]],
      ['Softmax', 'The outputs of the network for three rating classes: 2.0; 1.0; 0.0. Probabilities?', [
        ['Exponentials', T`$$e^2 = 7.39,\quad e = 2.72,\quad 1$$`],
        ['Division', T`$$\frac{7.39}{11.11} = 66.5\%,\quad 24.5\%,\quad 9.0\%$$ The class with the highest probability wins.`]]],
      ['Estimate of the agent', 'A strategy has been tried four times with an average reward of 1.5. The fifth reward is −1.0. What is the new estimate?', [
        ['Correction', T`$$1.5 + \frac{1}{5}(-1.0 - 1.5) = 1.0$$`],
        ['Danger', 'If the agent never explores, after one unlucky trial it may give up the best strategy for ever.']]],
    ],
    mcq: [
      ['Without activation functions a deep network:', ['cannot be calculated', 'learns more deeply', 'is a linear model'], 2, 'Linear functions of linear functions are again linear, however many layers there are.'],
      ['The learning rate is:', ['a hyperparameter', 'a parameter', 'a label'], 0, 'Set in advance.'],
      ['Suitable for scheduling a large order:', ['clustering', 'reinforcement learning', 'PCA'], 1, 'Series of decisions.'],
      ['The input to a ReLU neuron is −2. Its output:', ['−2', '0', '0.12'], 1, 'ReLU returns max(0, x), so every negative input becomes zero.'],
      ['Network with 5 inputs, 4 hidden neurons and 1 output. Parameters:', ['20', '25', '29'], 2, '6·4 + 5.'],
      ['Backward propagation is for:', ['forecasting', 'revising the weights', 'normalising the inputs'], 1, 'The error is passed back from the output, and every weight is changed in the direction that reduces it.'],
      ['Which describes deep learning?', ['many hidden layers', 'many observations', 'many target variables'], 0, '“Deep” refers to the depth of the network. Many observations are useful, but do not define it.'],
      ['Validation error starts to rise while training error falls. The network:', ['has high bias', 'is overfitting', 'has too few parameters'], 1, 'The network is starting to learn the noise of the training data. One should stop early or use regularisation.'],
      ['An agent that always chooses the best action so far lacks:', ['exploration', 'reward', 'labels'], 0, 'Without occasionally trying something new, it never finds out whether another action would be even better.'],
      ['A network without a hidden layer, with a sigmoid output corresponds to:', ['a decision tree', 'logistic regression', 'KNN'], 1, 'Inputs are weighted, added up and transformed into a probability between 0 and 1. That is exactly logistic regression.'],
      ['Greatest drawback of deep networks for credit decisions:', ['they cannot handle nonlinearity', 'they are hard to explain', 'they need no data'], 1, 'Whoever refuses a loan must give reasons. With thousands of weights this is difficult, whereas nonlinearity is the strength of the networks.'],
      ['Structure 4-5-3-1. How many hidden layers are there?', ['1', '2', '4'], 1, 'Those with 5 and 3 neurons.'],
    ],
    sum: {
      formulas: [['output of a neuron', T`$f(\sum w_jx_j + b)$`, 'nonlinear f'], ['ReLU, sigmoid', T`$\max(0, z)$; $\dfrac{1}{1 + e^{-z}}$`, 'hidden layer; output'], ['loss', T`$-[y\ln p + (1 - y)\ln(1 - p)]$`, ''], ['correction', T`$w\leftarrow w - \eta\,\partial L/\partial w$`, 'too large η: jumps'], ['parameters of a layer', '(inputs + 1) · neurons', 'the bias too'], ['estimate from rewards', T`$Q\leftarrow Q + \frac{1}{n}(r - Q)$`, 'exploration needed']],
      mistakes: [['More layers = better forecast.', 'With few data worse.'], ['Reinforcement learning uses labels.', 'Only rewards.'], ['The number of layers is learnt.', 'It is a hyperparameter.'], ['Forgetting the biases when counting.', '+1 for every neuron.']],
      terms: [['hidden layer', 'layer between input and output'], ['activation function', 'bends the weighted sum'], ['backward propagation', 'distributing the error among the weights'], ['vanishing gradient', 'error signal dying out in deep networks'], ['dropout', 'randomly switching off neurons during training'], ['agent', 'decision maker of reinforcement learning']],
      goals: [['Describing neural networks and deep learning', '<a href="#nn-neuron">Parts 1</a>, <a href="#nn-learn">2</a>, <a href="#nn-deep">3</a>, T1–T3, T5, P1–P4'], ['Describing reinforcement learning', '<a href="#nn-rl">Part 4</a>, T4, P5'], ['Choosing a method', '<a href="#nn-deep">Part 3</a>']],
      note: '<b>Which year is your exam?</b> The objective only asks for a description, the calculations help understanding. In the 2026 list the separate objective on neural networks was left out according to our source, in the 2027 list the description of deep learning appears again. The other methods are in the <a href="#/cfa2q/ml">Machine Learning</a> chapter.',
    },
    defs: { w: ['Weight', 'Strength of a connection; learnt.'], x: ['Input', ''], b: ['Bias', 'Shifts the activation function.'], z: ['Weighted sum', 'Before activation.'], eta: ['Learning rate', 'Hyperparameter: size of a correction.'], L: ['Loss', 'What learning reduces.'], p: ['Forecast probability', ''], y: ['True value', '1 or 0.'], Q: ['Estimated value of an action', ''], h: ['Output of a hidden neuron', ''], o: ['Sum arriving at the output', ''] },
    symbols: [['w_j', 'w'], ['x_j', 'x'], [T`\eta`, 'eta'], [/(?<![A-Za-z\\])h_[12]/, 'h'], ['Q', 'Q']],
    terms: [['chain rule', 'Derivative of a composite function: the derivatives are multiplied.'], ['fraud', 'Payment made without the permission of the cardholder.'], ['simulator', 'Computer model of the market in which the agent practises.'], ['regime', 'Period in which the same rules hold.'], ['validation', 'Data used for setting hyperparameters, not for learning.']],
  });
})();
