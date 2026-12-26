/* CFA Level I 2027 · Quantitative Methods · Module 11: Introduction to Financial Data Science
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, button, bars, table, F, P, FP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, normPdf } = KT.tools;

  function vizCut(root) {
    const f = frame(root, 'Where should the alarm go off?', 'A model gives every company a score from 0 to 100. Among 1,000 companies 80 will fail. Above what score should we ring the alarm?');
    const c = slider(f.ctr, { label: 'Threshold', min: 20, max: 85, step: 1, value: 52, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Loss from a missed failure', min: 5, max: 100, step: 5, value: 50, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Cost of a false alarm', min: 1, max: 20, step: 1, value: 2, format: n0 }, upd);
    const m = t => { const TP = Math.round(80 * (1 - normCdf((t - 62) / 13))), FP = Math.round(920 * (1 - normCdf((t - 37) / 12))); return { TP, FN: 80 - TP, FP, TN: 920 - FP }; };
    function upd() {
      const x = m(c.value), C = t => { const q = m(t); return q.FN * a.value + q.FP * b.value; }, G = Array.from({ length: 66 }, (_, i) => 20 + i), best = G.reduce((u, t) => C(t) < C(u) ? t : u, 20), pr = x.TP + x.FP ? x.TP / (x.TP + x.FP) : 0, re = x.TP / 80, f1 = pr + re ? 2 * pr * re / (pr + re) : 0, Y = linspace(0, 100, 150);
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [0, 100], label: 'Score', format: n0 }, y: { domain: [0, 0.036], label: 'Frequency within the group', format: () => '' }, legend: [{ label: 'healthy (920)', color: C1 }, { label: 'will fail (80)', color: C2 }, { label: 'cheapest threshold', color: C3 }], series: [{ type: 'line', data: Y.map(t => [t, normPdf((t - 37) / 12) / 12]), color: C1, width: 3 }, { type: 'line', data: Y.map(t => [t, normPdf((t - 62) / 13) / 13]), color: C2, width: 3 }, { type: 'vline', value: best, color: C3 }, { type: 'segment', from: [c.value, 0], to: [c.value, 0.034], color: C4, width: 3 }] });
      f.plot.insertAdjacentHTML('beforeend', table(['', 'Will fail', 'Will not fail'], [['Alarm', `${x.TP} hits (TP)`, `${x.FP} false alarms (FP)`], ['No alarm', `${x.FN} missed (FN)`, `${x.TN} rightly left alone (TN)`]]));
      f.out.innerHTML = `<span>Precision: <b>${p0(pr)}</b></span><span>Recall: <b>${p0(re)}</b></span><span>Accuracy: <b>${p1((x.TP + x.TN) / 1000)}</b></span><span>Cost: <b>${n0(C(c.value))}</b> (at best ${n0(C(best))})</span>`;
      explain(f.calc, [
        ['How many of the alarms are right?', T`\text{precision} = \frac{${x.TP}}{${x.TP} + ${x.FP}} = ${P(pr, 1)}`],
        ['How many of the failures have we found?', T`\text{recall} = \frac{${x.TP}}{80} = ${P(re, 1)}`],
        ['The two together:', T`F1 = \frac{2\cdot ${F(pr, 3)}\cdot ${F(re, 3)}}{${F(pr, 3)} + ${F(re, 3)}} = ${F(f1, 3)}`],
        ['Cost, compared with having no model:', T`${x.FN}\cdot ${a.value} + ${x.FP}\cdot ${b.value} = ${F(C(c.value), 0)},\qquad 80\cdot ${a.value} = ${F(80 * a.value, 0)}`],
        ['A model that never rings the alarm would have an accuracy of 92%, and would be completely useless.', null],
      ]);
    }
    upd();
  }

  function vizLearn(root) {
    const f = frame(root, 'How does a machine learn? One step at a time', 'The true answer is 5, the input is 2, the machine estimates w · 2. It does not know that w should be 2.5: it only feels in which direction the error falls.');
    const e = slider(f.ctr, { label: 'Learning rate, η', min: 0.01, max: 0.27, step: 0.01, value: 0.05, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Number of steps', min: 0, max: 12, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const J = w => (2 * w - 5) ** 2, W = [1]; for (let i = 0; i < k.value; i++) { const w = W[i]; W.push(w - e.value * 2 * (2 * w - 5) * 2); }
      const vis = W.filter(w => w > -1.01 && w < 6.01), last = W[W.length - 1], g0 = -12;
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [-1, 6], label: 'Weight, w', format: n0 }, y: { domain: [0, 50], label: 'Error', format: n0 }, legend: [{ label: 'error for each weight', color: C1 }, { label: 'steps of learning', color: C2 }], series: [{ type: 'line', data: linspace(-1, 6, 120).map(w => [w, J(w)]), color: C1, width: 3 }, { type: 'line', data: vis.map(w => [w, J(w)]), color: C2, width: 1.5 }, { type: 'points', data: vis.map(w => [w, J(w)]), color: C2, r: 5 }] });
      f.out.innerHTML = `<span>Weight after ${k.value} step${k.value === 1 ? '' : 's'}: <b>${n2(last)}</b></span><span>Error: <b>${n2(J(last))}</b> (at first 9.00)</span><span>${e.value > 0.25 ? 'The steps are too long: the error grows' : e.value > 0.125 ? 'It jumps over the bottom, but gets closer' : 'It walks down calmly'}</span>`;
      explain(f.calc, [
        ['Error and its slope at the start, with w = 1:', T`(2\cdot 1 - 5)^2 = 9,\qquad\frac{dJ}{dw} = 2(2 - 5)\cdot 2 = -12`],
        ['The slope is negative, so w should be increased:', T`w_1 = 1 - ${F(e.value, 2)}\cdot(-12) = ${F(1 - e.value * g0, 2)},\qquad J = ${F(J(1 - e.value * g0), 2)}`],
        ['The distance from the best value (2.5) is multiplied by the same number in every step:', T`1 - 8\eta = ${F(1 - 8 * e.value, 2)}`],
        ['A large network does the same with billions of weights at the same time.', null],
      ]);
    }
    upd();
  }

  function vizLeak(root) {
    const f = frame(root, 'The best of the backtests', 'We try many worthless trading rules on ten years of past data, choose the best, and then trade with it for another ten years. The Sharpe ratio of each is really zero.');
    const n = slider(f.ctr, { label: 'Number of rules tried', min: 1, max: 1000, step: 1, value: 200, format: n0 }, upd);
    let seed = 2; button(f, 'New rules', () => { seed += 1; upd(); });
    function upd() {
      const g = rng(seed), s = 1 / Math.sqrt(10), A = [], B = []; for (let i = 0; i < n.value; i++) { A.push(s * normal(g)); B.push(s * normal(g)); }
      const b = A.reduce((u, v, i) => v > A[u] ? i : u, 0); let em = 0; const h = 0.01; for (let x = -6; x < 6; x += h) em += h * (1 - normCdf(x) ** n.value - (x < 0 ? 1 : 0)); em = Math.max(0, em) * s;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [-1.4, 1.4], label: 'Sharpe ratio on past data', format: n1 }, y: { domain: [-1.4, 1.4], label: 'Sharpe ratio on new data', format: n1 }, legend: [{ label: 'trading rules', color: C1 }, { label: 'the one we chose', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 0, color: MUTED }, { type: 'points', data: A.map((v, i) => [v, B[i]]), color: C1, r: 2.6 }, { type: 'points', data: [[A[b], B[b]]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>The chosen rule in the past: <b>${n2(A[b])}</b></span><span>On new data: <b>${n2(B[b])}</b></span><span>Best of ${n.value} on average, by pure luck: <b>${n2(em)}</b></span>`;
      explain(f.calc, [
        ['Uncertainty of a Sharpe ratio measured over ten years:', T`\approx\frac{1}{\sqrt{10}} = 0.316`],
        [`The largest of ${n.value} such random numbers on average:`, T`${F(em / s, 2)}\cdot 0.316 = ${F(em, 2)}`],
        ['On new data the expected value of each is zero, also that of the winner. The past result was the reward of searching, not of knowledge.', null],
      ]);
    }
    upd();
  }

  function vizToken(root) {
    const f = frame(root, 'How does a language model choose the next word?', '“The company raised its dividend because its profit …” The model gives a score to every possible word, turns the scores into probabilities, and then draws.');
    const t = slider(f.ctr, { label: 'Temperature', min: 0.2, max: 2.5, step: 0.1, value: 1, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Support in the text for “fell”', min: -1, max: 4, step: 0.5, value: 0.5, format: n1 }, upd);
    function upd() {
      const W = [['grew', 3.2], ['doubled', 1.8], ['remained', 1.2], ['fell', c.value], ['sang', -2.5]], e = W.map(w => Math.exp(w[1] / t.value)), s = e.reduce((a, b) => a + b, 0), p = e.map(x => x / s), i = p.indexOf(Math.max(...p));
      f.plot.innerHTML = table(['Word', 'Score', 'Exponential of score / temperature', 'Probability'], W.map((w, k) => ['… ' + w[0], n1(w[1]), n2(e[k]), p1(p[k])]), [i]) + bars(W.map((w, k) => ({ label: w[0], w: 100 * p[k], color: k === i ? C2 : C1, text: p1(p[k]) })));
      f.out.innerHTML = `<span>Most probable: <b>${W[i][0]}</b></span><span>Chance that something else comes out: <b>${p0(1 - p[i])}</b></span>`;
      explain(f.calc, [
        ['Sum of the exponentials:', T`${e.map(x => F(x)).join(' + ')} = ${F(s)}`],
        [`Probability of “${W[i][0]}”:`, T`\frac{e^{${F(W[i][1], 1)}/${F(t.value, 1)}}}{${F(s)}} = \frac{${F(e[i])}}{${F(s)}} = ${P(p[i], 1)}`],
        ['A low temperature always chooses the most probable word, a high one is more colourful, but errs more often. The model looks for a probable continuation, and does not check whether it is true: this is where invented statements come from.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1q27/datascience',
    kicker: 'CFA Level I 2027 · Quantitative Methods · Module 11',
    title: 'Introduction to Financial Data Science',
    lead: 'A model finds bankruptcies with an accuracy of 92%. Sounds good? If only 8% of companies fail, then a sheet of paper with the words “nobody will fail” is just as accurate. In this module we look into the workshop of big data, machine learning and language models, and above all we learn what to ask of a person who says: “the model is excellent”.',
    tex: T`\text{precision} = \frac{\htmlClass{c-beta}{TP}}{\htmlClass{c-beta}{TP} + \htmlClass{c-prem}{FP}},\qquad\text{recall} = \frac{\htmlClass{c-beta}{TP}}{\htmlClass{c-beta}{TP} + \htmlClass{c-prem}{FN}}`,
    legend: [['c-beta', 'hits'], ['c-prem', 'the two kinds of error']],
    story: [
      ['dn-data', '<g fill="none" stroke="currentColor" stroke-width="3"><ellipse cx="34" cy="14" rx="20" ry="7"/><path d="M14 14 V48 A20 7 0 0 0 54 48 V14 M14 31 A20 7 0 0 0 54 31"/></g><path d="M66 32 H84 M78 26 L85 32 L78 38" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="102" cy="32" r="10" fill="var(--hero-accent)"/>', 'Data', 'Much noise, little signal'],
      ['dn-ml', '<g fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 16 L60 12 L98 32 M22 16 L60 32 M22 16 L60 52 M22 48 L60 12 M22 48 L60 32 L98 32 M22 48 L60 52 L98 32"/></g><g fill="currentColor"><circle cx="22" cy="16" r="6"/><circle cx="22" cy="48" r="6"/><circle cx="60" cy="12" r="6"/><circle cx="60" cy="32" r="6"/><circle cx="60" cy="52" r="6"/></g><circle cx="98" cy="32" r="8" fill="var(--hero-accent)"/>', 'Learning', 'Rules from examples'],
      ['dn-eval', '<rect x="28" y="6" width="64" height="52" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 6 V58 M28 32 H92" stroke="currentColor" stroke-width="3"/><path d="M36 18 L42 25 L52 12" stroke="var(--hero-accent)" stroke-width="4" fill="none"/><path d="M68 38 L84 52 M84 38 L68 52" stroke="currentColor" stroke-width="3"/>', 'Measuring', 'Good at what?'],
      ['dn-llm', '<path d="M10 10 H88 V40 H42 L28 54 V40 H10 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M22 20 H74 M22 30 H52" stroke="currentColor" stroke-width="3"/><path d="M60 30 H72" stroke="var(--hero-accent)" stroke-width="5"/>', 'Language', 'The probable next word'],
    ],
    secs: [
      ['dn-theory', 'Theory', 'Theory: when the rule comes from the data', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Data science</b><p>Statistics, programming and expert knowledge together: from data to decisions.</p></div>
<div><b>Algorithm</b><p>An exact series of steps.</p></div>
<div><b>Machine learning</b><p>An algorithm that learns the rule from examples.</p></div>
<div><b>Feature</b><p>An input variable, for example debt ratio.</p></div>
<div><b>Label</b><p>The right answer, for example “it failed”.</p></div>
<div><b>Overfitting</b><p>The model has also learnt the noise of the past.</p></div>
<div><b>Data leakage</b><p>The model has used information that was not available at that time.</p></div>
<div><b>Fintech</b><p>Technology in designing and delivering financial services.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1959 <b>Arthur Samuel</b>, an engineer at IBM, wrote a program that played draughts. He did not explain the good moves to it, but let it play against itself thousands of times, and note which positions had led to victory. In the end the program played better than its creator. The expression “machine learning” became known from his article. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the only exam is new data</h3>
<p>A sufficiently complicated model can remember every detail of the past. This is not knowledge, just as a student who has memorised last year’s answers does not know the subject. Everything in this module is about how to test on data the model has never seen.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The training data resemble the world of use.</b> If the world changes, the model gets worse without any warning.</p>
<p><b>2. The labels are right.</b> From wrong answers one learns a wrong rule.</p>
<p><b>3. The sample is not biased.</b> If it contains only approved loans, we know nothing about the rejected ones.</p>
<p><b>4. Responsibility belongs to people.</b> “The model said so” is not a reasonable basis according to Standard V(A).</p>
</div>`],
      ['dn-data', 'Data', 'Big data and alternative data', T`
<table class="t"><tr><th>The four Vs</th><th>What does it mean?</th></tr>
<tr><td><b>Volume</b></td><td>huge quantity</td></tr>
<tr><td><b>Velocity</b></td><td>arrives and changes quickly</td></tr>
<tr><td><b>Variety</b></td><td>structured (price table), semi-structured (web page), unstructured (text, sound, image)</td></tr>
<tr><td><b>Veracity</b></td><td>how credible it is</td></tr></table>
<table class="t"><tr><th>Source of alternative data</th><th>Example</th><th>Question before purchase</th></tr>
<tr><td>Individuals</td><td>social media, reviews, searches</td><td>is it personal data? who is missing from it?</td></tr>
<tr><td>Business processes</td><td>card payments, supply chain</td><td>was it lawfully collected and sold?</td></tr>
<tr><td>Sensors</td><td>satellite images, ship positions</td><td>is its history long enough?</td></tr></table>
<div class="box warn"><p>If the data contain <b>material nonpublic information</b>, they must not be used for trading, however modern the source is.</p></div>
<h3>Why is financial data harder than photos of cats?</h3>
<ol class="steps">
<li><b>Little signal, much noise</b><p>A cat is always a cat. The same news, however, sometimes raises the price and sometimes lowers it.</p></li>
<li><b>The world changes</b><p>The rules of 2010 are not those of today.</p></li>
<li><b>Observations are related</b><p>Ten thousand daily data are not ten thousand independent experiments.</p></li>
<li><b>The observed fights back</b><p>If many discover a pattern, their trading makes it disappear.</p></li>
</ol>`],
      ['dn-ml', 'Learning', 'How does a machine learn?', T`
<table class="t"><tr><th>Type</th><th>Aim</th><th>Financial example</th></tr>
<tr><td><b>Supervised</b></td><td>predicting a label: a class or a number</td><td>credit scoring</td></tr>
<tr><td><b>Unsupervised</b></td><td>finding structure without labels: groups, fewer dimensions</td><td>groups of shares moving together</td></tr>
<tr><td><b>Reinforcement</b></td><td>maximizing a reward by trial and error</td><td>splitting a large order</td></tr>
<tr><td><b>Deep learning</b></td><td>network with many layers, for any of the above</td><td>understanding text and images</td></tr></table>
<viz learn>
<h3>Overfitting: bias and variance</h3>
<p>The error on new data has three parts. <b>Bias</b>: the model is too rigid. <b>Variance</b>: the model is too flexible, and changes with every sample. The third is <b>noise that cannot be reduced</b>. Greater complexity reduces the first and increases the second, therefore there is a best middle.</p>
<table class="t"><tr><th>Part of the data</th><th>What for?</th></tr>
<tr><td>Training</td><td>learning the weights</td></tr>
<tr><td>Validation</td><td>choosing the complexity</td></tr>
<tr><td>Test</td><td>a single final examination</td></tr></table>
<div class="box key"><p>In a time series always cut <b>by time</b>. If we shuffle the days, the model learns from tomorrow about yesterday.</p></div>`],
      ['dn-eval', 'Measuring', 'How good is the model? And at what?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Precision</span>$$P = \frac{TP}{TP + FP}$$</div>
<div class="fcard"><span class="flabel">Recall</span>$$R = \frac{TP}{TP + FN}$$</div>
<div class="fcard"><span class="flabel">F1</span>$$F1 = \frac{2PR}{P + R}$$</div>
<div class="fcard"><span class="flabel">Accuracy</span>$$\footnotesize\frac{TP + TN}{\text{all}}$$</div>
</div>
<p>T and F: whether the model was right (true) or wrong (false). P and N: whether it raised an alarm (positive) or not (negative).</p>
<viz cut>
<div class="compare">
<div><b>When is precision important?</b><p>If a false alarm is expensive: freezing the account of an honest client.</p></div>
<div><b>When is recall important?</b><p>If a missed case is expensive: fraud, money laundering, serious illness.</p></div>
</div>
<viz leak>`],
      ['dn-llm', 'Language', 'Text processing and language models', T`
<ol class="steps">
<li><b>Cleaning</b><p>Removing web tags, tables, repeated parts.</p></li>
<li><b>Tokenization</b><p>Cutting into words or parts of words.</p></li>
<li><b>Turning into numbers</b><p>Counting words, or vectors in which similar words are close to each other.</p></li>
<li><b>Model</b><p>Simple sentiment: (positive − negative) / all evaluated words. Or a language model.</p></li>
</ol>
<p>A <b>large language model</b> is a network with a transformer structure that estimates the next piece of text. It is first trained on a huge amount of text, and then tuned for tasks with human feedback. Its <b>attention</b> mechanism weighs which earlier words are important for the next one.</p>
<viz token>
<table class="t"><tr><th>Use</th><th>Risk</th><th>Check</th></tr>
<tr><td>Summary of a report</td><td>invented statement</td><td>look it up in the original</td></tr>
<tr><td>Calculation</td><td>wrong arithmetic</td><td>separate calculator, code</td></tr>
<tr><td>Writing code</td><td>hidden mistake</td><td>tests, review</td></tr>
<tr><td>Letter to a client</td><td>leakage of confidential data</td><td>closed system, Standard III(E)</td></tr></table>`],
      ['dn-prac', 'In practice', 'How is it done in practice? A bank tests a bankruptcy model', T`
<ol class="steps">
<li><b>Question</b><span class="who">credit manager</span><p>“Which clients should we visit in the next quarter?” There is time for 150 visits.</p></li>
<li><b>Data</b><span class="who">data scientist</span><p>Eight years of accounts and payments. She deletes the feature “transferred to the collection department”: it is only known after the trouble. This would have been leakage.</p></li>
<li><b>Cutting</b><p>Six years for training, one for validation, the last for the test.</p></li>
<li><b>Result</b><p>Out of 150 alarms 60 were right, and 20 of 80 failures were missed. Precision 40%, recall 75%.</p></li>
<li><b>Comparison</b><p>The old rule of thumb would have found 35 with the same number of visits.</p></li>
<li><b>Introduction</b><span class="who">model risk</span><p>For half a year they run side by side. The final word is that of the credit officer, who writes down why they differ from the model.</p></li>
<li><b>Watching</b><p>Every month: do the inputs still have the same distribution? If not, retraining.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { learn: vizLearn, cut: vizCut, leak: vizLeak, token: vizToken },
    qa: [
      ['Why is an excellent backtest not enough?', 'A good past result may come from a real relationship, from luck after many attempts, or from data leakage, that is, from information not available at that time. Those who search only show the best one, so luck plays a large role. It is convincing if the hypothesis was fixed in advance, the number of trials is known, it also works in a new period, remains after costs, and has an economic reason.', ['real, luck, leakage', 'number of trials', 'new period, costs', 'economic reason']],
      ['Why is accuracy misleading for rare events?', 'If only 1–8% of companies fail, a model that never gives warning is 92–99% accurate, and finds nothing. Precision and recall should be used, which concentrate on the rare class, and the threshold should be chosen according to the cost of the two kinds of error.', ['never warns: still accurate', 'precision, recall', 'cost of errors']],
      ['Compare supervised and unsupervised learning.', 'In supervised learning the right answers are known for past cases, and the model learns to predict them for new cases: classification or regression. In unsupervised learning there are no labels, the algorithm looks for structure, such as groups or fewer common dimensions. The first can be tested on new data directly, evaluating the second needs expert judgement.', ['labels or none', 'prediction vs structure', 'examples']],
      ['What does overfitting mean, and how can we protect against it?', 'The model also learns the noise of the training data, so its error is small there, but large on new data. Protection: separate validation and test data, a simpler model, a penalty for complexity, more data, and for time series a split by time. The test data may be used only once.', ['noise learnt', 'training error small, test error large', 'split, penalty, simplicity']],
      ['What must an analyst pay attention to when using a language model?', 'The model gives a probable, not necessarily true continuation, so facts must be checked in the source and calculations separately. Confidential data must not be entered into an open system. The analyst remains responsible, needs a reasonable basis, and should disclose the significant role of the tool where rules or the employer require it.', ['invented statements', 'confidentiality', 'responsibility, reasonable basis']],
    ],
    probs: [
      ['Evaluating a model', '1,000 firms, 80 failures. The model gives 150 alarms, 60 of them right. Precision, recall, F1, accuracy? Cost, if a missed failure is 50 and a false alarm is 2?', [
        ['Table', T`$$TP = 60,\ FP = 90,\ FN = 20,\ TN = 830$$`],
        ['Precision, recall', T`$$\frac{60}{150} = 40\%,\qquad\frac{60}{80} = 75\%$$`],
        ['F1', T`$$\frac{2\cdot 0.40\cdot 0.75}{1.15} = 0.522$$`],
        ['Accuracy', T`$$\frac{890}{1000} = 89\%$$ Without any alarm it would be 92%.`],
        ['Cost', T`$$20\cdot 50 + 90\cdot 2 = 1{,}180$$ Without a model $80\cdot 50 = 4{,}000$, so the model is still very useful.`]]],
      ['Sentiment', 'There are 52 positive and 28 negative words in a report. What is the sentiment? In the previous quarter it was 0.55.', [
        ['Value', T`$$\frac{52 - 28}{80} = 0.30$$`],
        ['Meaning', 'Still positive, but worse than before. The change often says more than the level, because the management always likes to write optimistically.']]],
      ['How much should we believe a discovery?', '5% of trading ideas are real. A real one gives a good test with 90% chance, a false one with 10%. What is the chance that an idea with a good test is real? And after a second, independent good test?', [
        ['First', T`$$\frac{0.05\cdot 0.9}{0.05\cdot 0.9 + 0.95\cdot 0.1} = \frac{0.045}{0.140} = 32.1\%$$`],
        ['Second', T`$$\frac{0.321\cdot 0.9}{0.321\cdot 0.9 + 0.679\cdot 0.1} = 81.0\%$$`]]],
      ['One learning step', 'Estimate w·x, x = 2, true value 5, w = 1, error (wx − y)². New weight and error with a learning rate of 0.05 and of 0.3?', [
        ['Slope', T`$$2(2 - 5)\cdot 2 = -12$$`],
        ['η = 0.05', T`$$w = 1 + 0.6 = 1.6,\qquad (3.2 - 5)^2 = 3.24$$`],
        ['η = 0.3', T`$$w = 1 + 3.6 = 4.6,\qquad (9.2 - 5)^2 = 17.64$$ Too long a step: the error has grown from 9.`]]],
      ['Diagnosis', 'Training and test errors: model A 12% and 13%, model B 4% and 5%, model C 1% and 25%. What do you think of each of them?', [
        ['A', 'Underfitting: large error everywhere, so the bias is high. A more flexible model or better features are needed.'],
        ['B', 'Good: small error, small difference.'],
        ['C', 'Overfitting: it has memorised the past. Simplify it, add a penalty or more data.']]],
    ],
    mcq: [
      ['Grouping without labels:', ['reinforcement learning', 'supervised learning', 'unsupervised learning'], 2, 'No right answer is given.'],
      ['TP = 30, FP = 10. Precision:', ['25%', '30%', '75%'], 2, '30/40.'],
      ['The right split of a time series:', ['random shuffling', 'by time', 'even and odd days'], 1, 'The future must not leak in.'],
      ['Training error 1%, test error 25%:', ['overfitting', 'underfitting', 'good model'], 0, 'It has learnt the noise.'],
      ['A missed fraud is very expensive. More important:', ['precision', 'recall', 'accuracy'], 1, 'How many of the frauds are found.'],
      ['A satellite image is:', ['alternative data', 'structured data', 'an accounting figure'], 0, 'Unstructured, from a sensor.'],
      ['Which “V” means credibility?', ['Variety', 'Velocity', 'Veracity'], 2, 'How far the data can be trusted.'],
      ['Splitting a large order by trial and error with rewards:', ['supervised', 'reinforcement', 'unsupervised'], 1, 'It learns from its own actions.'],
      ['We lower the alarm threshold. Recall:', ['cannot fall', 'cannot rise', 'does not change'], 0, 'More alarms, so at least as many hits.'],
      ['A feature is known only after the failure. This is:', ['data leakage', 'cross-validation', 'tokenization'], 0, 'It would not be available when used.'],
      ['A language model basically:', ['searches in a database of facts', 'estimates the next piece of text', 'solves equations'], 1, 'Therefore its facts must be checked.'],
      ['The model’s penalty term serves:', ['to reduce complexity', 'to speed up trading', 'to add more features'], 0, 'Protection against overfitting.'],
    ],
    sum: {
      formTitle: 'Which measure should I use?',
      formulas: [['how many alarms are right?', T`$\dfrac{TP}{TP + FP}$`, 'precision'], ['how many cases have we found?', T`$\dfrac{TP}{TP + FN}$`, 'recall'], ['balance of the two', T`$\dfrac{2PR}{P + R}$`, 'F1'], ['right decisions among all', T`$\dfrac{TP + TN}{\text{all}}$`, 'misleading for rare events'], ['sentiment of a text', T`$\dfrac{\text{pos} - \text{neg}}{\text{pos} + \text{neg}}$`, 'watch the change']],
      mistakes: [['Being satisfied with accuracy.', 'Look at the rare class.'], ['Shuffling a time series.', 'Cut by time.'], ['Using the test data several times.', 'After that it is no longer a test.'], ['Hiding behind the model.', 'Responsibility stays with people.']],
      terms: [['alternative data', 'from non-traditional sources'], ['supervised learning', 'learning from labelled examples'], ['overfitting', 'learning the noise too'], ['data leakage', 'using information from the future'], ['token', 'a word or a part of it'], ['hallucination', 'an invented statement that sounds true']],
      goals: [['Big data, machine learning, artificial intelligence in finance', '<a href="#dn-data">Part 1</a>, <a href="#dn-ml">Part 2</a>, <a href="#dn-eval">Part 3</a>, <a href="#dn-llm">Part 4</a>, T1–T5, P1–P5']],
      note: '<b>Which year is your exam?</b> This is a rebuilt module from <b>2027</b>. Its 2026 counterpart: <a href="#/cfa1/bigdata">Introduction to Big Data Techniques</a>. The chapter follows the published learning outcomes; the explanations, including the part on language models, are our own.',
    },
    defs: { TP: ['True positive', 'An alarm that was right.'], FP: ['False positive', 'A false alarm.'], FN: ['False negative', 'A missed case.'], TN: ['True negative', 'Rightly left alone.'], w: ['Weight', 'What the machine has to learn.'], eta: ['Learning rate', 'Length of a step.'], J: ['Error function', ''] },
    symbols: [[/(?<![A-Za-z\\])TP/, 'TP'], [/(?<![A-Za-z\\])FP/, 'FP'], [/(?<![A-Za-z\\])FN/, 'FN'], [/(?<![A-Za-z\\])TN/, 'TN'], [T`\eta`, 'eta'], ['J', 'J'], ['w', 'w']],
    terms: [['backtest', 'Testing a trading rule on past data.'], ['threshold', 'The score above which the model raises an alarm.'], ['transformer', 'A network structure that processes the whole text at once, weighing the relationships between its words.'], ['temperature', 'A setting of how much chance plays a role in choosing the next word.'], ['material nonpublic information', 'Information that would move the price, and has not been published yet.'], ['money laundering', 'Hiding the criminal origin of money.']],
  });
})();
