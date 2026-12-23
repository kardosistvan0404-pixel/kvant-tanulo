/* CAIA Level II · Emerging Topics · From ELIZA to ChatGPT (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));
  const softmax = A => { const m = Math.max(...A), e = A.map(a => Math.exp(a - m)), s = e.reduce((u, v) => u + v, 0); return e.map(v => v / s); };

  function vizEliza(root) {
    const f = frame(root, 'Talking to ELIZA', 'The program knows only a few patterns. Choose a sentence.');
    const S = [['I am worried about my portfolio', 'I am …', 'How long have you been worried about your portfolio?'], ['My fund lost money', 'My …', 'Tell me more about your fund.'], ['I am a duration of seven years', 'I am …', 'How long have you been a duration of seven years?'], ['Rates rose, so bonds fell', '(no pattern)', 'Please go on.'], ['I am not worried at all', 'I am …', 'How long have you been not worried at all?']];
    let k = 0;
    S.forEach((s, i) => button(f, s[0], () => { k = i; upd(); }));
    function upd() {
      f.plot.innerHTML = table(['Step', 'What happens'], [['You', S[k][0]], ['Pattern found', S[k][1]], ['ELIZA', `<b>${S[k][2]}</b>`]], [2]);
      f.out.innerHTML = `<span>${k === 2 || k === 4 ? 'The rule fits, the meaning does not' : k === 3 ? 'No pattern: evasive phrase' : 'Appears understanding'}</span>`;
      explain(f.calc, [['The program exchanges “my” for “your” and inserts the rest into a prepared sentence. Nothing is learnt, stored or understood. That people nevertheless confided in it is known as the <b>ELIZA effect</b>: we attribute understanding to whatever answers fluently. This warning applies to today’s models too, although they work completely differently.', null]]);
    }
    upd();
  }

  function vizDict(root) {
    const f = frame(root, 'Counting good and bad words', 'Two dictionaries judge the same sentence.');
    const S = ['The liability and tax expense declined', 'Growth was not good', 'Strong demand improved margins', 'We depreciate capital over ten years', 'Losses were lower than feared'];
    const G = { good: 1, strong: 1, improved: 1, growth: 1, liability: -1, tax: -1, declined: -1, losses: -1, lower: -1, feared: -1, depreciate: -1, capital: 0 }, FN = { strong: 1, improved: 1, good: 1, losses: -1, declined: -1, feared: -1 }, truth = ['positive', 'negative', 'positive', 'neutral', 'positive'];
    let k = 0; S.forEach((s, i) => button(f, `Sentence ${i + 1}`, () => { k = i; upd(); }));
    const val = (D, w) => D[w.toLowerCase()] || 0, lab = x => (x > 0 ? 'positive' : x < 0 ? 'negative' : 'neutral');
    function upd() {
      const W = S[k].split(' '), a = W.reduce((u, w) => u + val(G, w), 0), b = W.reduce((u, w) => u + val(FN, w), 0);
      f.plot.innerHTML = table(['Word', 'General dictionary', 'Financial dictionary'], W.map(w => [w, val(G, w) ? s0(val(G, w)) : '0', val(FN, w) ? s0(val(FN, w)) : '0']), []);
      f.out.innerHTML = `<span>General: <b>${lab(a)}</b> (${s0(a)})</span><span>Financial: <b>${lab(b)}</b> (${s0(b)})</span><span>A human would say: <b>${truth[k]}</b></span>`;
      explain(f.calc, [['A financial dictionary knows that “liability” and “tax” are ordinary words in an annual report. But neither recognises that “not” reverses a word, and that falling expenses are good. This needs context, and that is exactly what later models add.', null]]);
    }
    upd();
  }

  function vizTf(root) {
    const f = frame(root, 'How characteristic is a word?', 'TF-IDF for one word in one of 1,000 reports.');
    const t = slider(f.ctr, { label: 'Occurrences in this report', min: 0, max: 30, step: 1, value: 4, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Reports out of 1,000 that contain the word', min: 1, max: 1000, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const id = Math.log(1000 / d.value), X = linspace(1, 1000, 100);
      draw(f.plot, { height: 190, x: { domain: [1, 1000], label: 'Reports containing the word', format: n0 }, y: { domain: [0, 7.2], label: 'Rarity (IDF)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, Math.log(1000 / x)]), color: C1, width: 3 }, { type: 'points', data: [[d.value, id]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>TF-IDF: <b>${n1(t.value * id)}</b></span><span>${d.value > 900 ? 'Word such as “the”: weight almost zero' : d.value < 30 ? 'Rare word: high weight' : 'Moderately informative'}</span>`;
      explain(f.calc, [
        ['Weight:', T`${t.value}\cdot\ln\frac{1000}{${d.value}} = ${F(t.value * id, 1)}`],
        ['A word counts if it occurs often <b>here</b> and rarely <b>elsewhere</b>. “Covenant breach” four times in one report, and in only 20 out of 1,000 others: worth a look. The method still knows nothing about the meaning.', null],
      ]);
    }
    upd();
  }

  function vizEmb(root) {
    const f = frame(root, 'Words as points', 'Invented map with two dimensions. Similar meaning: small angle.');
    const W = { bond: [0.9, 0.3], loan: [0.8, 0.42], share: [0.72, -0.35], equity: [0.8, -0.42], river: [-0.75, 0.5], shore: [-0.85, 0.35], bank: [0.1, 0.62] }, K = Object.keys(W);
    const a = slider(f.ctr, { label: 'First word', min: 0, max: 6, step: 1, value: 0, format: x => K[x] }, upd);
    const b = slider(f.ctr, { label: 'Second word', min: 0, max: 6, step: 1, value: 1, format: x => K[x] }, upd);
    const c = slider(f.ctr, { label: 'Context of “bank”: from river to finance', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const V = { ...W, bank: [-0.75 + 1.55 * c.value, 0.55 - 0.15 * c.value] }, x = V[K[a.value]], y = V[K[b.value]], dot = x[0] * y[0] + x[1] * y[1], nx = Math.hypot(...x), ny = Math.hypot(...y), cs = dot / nx / ny;
      const pts = K.map(k => ({ type: 'points', data: [V[k]], color: k === K[a.value] ? C1 : k === K[b.value] ? C2 : k === 'bank' ? C4 : MUTED, r: k === K[a.value] || k === K[b.value] ? 8 : 5 }));
      draw(f.plot, { height: 220, x: { domain: [-1.1, 1.1], label: 'Dimension 1 (nature … finance)', format: n1 }, y: { domain: [-0.7, 0.9], label: 'Dimension 2', format: n1 }, legend: [{ label: K[a.value], color: C1 }, { label: K[b.value], color: C2 }, { label: 'bank', color: C4 }], series: pts, labels: K.map(k => ({ x: V[k][0], y: V[k][1], text: k })) });
      f.out.innerHTML = `<span>Similarity ${K[a.value]} / ${K[b.value]}: <b>${s2(cs)}</b></span><span>${cs > 0.8 ? 'Closely related' : cs < 0 ? 'Different worlds' : 'Loosely related'}</span>`;
      explain(f.calc, [
        ['Cosine similarity:', T`\frac{${pr(x[0], 2)}\cdot ${pr(y[0], 2)} + ${pr(x[1], 2)}\cdot ${pr(y[1], 2)}}{${F(nx, 2)}\cdot ${F(ny, 2)}} = ${F(cs, 2)}`],
        ['Simple embeddings give each word one fixed place: “bank” lies helplessly between river and money. Transformers calculate a new place for each sentence: “the bank lends” moves the word to the right. Real embeddings have hundreds of dimensions without names.', null],
      ]);
    }
    upd();
  }

  function vizCtx(root) {
    const f = frame(root, 'How far does memory reach?', 'Influence of a word on the prediction, depending on its distance.');
    const d = slider(f.ctr, { label: 'Distance (words)', min: 1, max: 400, step: 1, value: 60, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'LSTM: memory kept per word', min: 0.9, max: 0.995, step: 0.005, value: 0.97, format: p1 }, upd);
    const w = slider(f.ctr, { label: 'Transformer: window (words)', min: 50, max: 400, step: 10, value: 300, format: n0 }, upd);
    function upd() {
      const X = Array.from({ length: 400 }, (_, i) => i + 1), L = x => g.value ** x, M = x => (x <= 2 ? 1 : 0), A = x => (x <= w.value ? 1 : 0);
      draw(f.plot, { height: 200, x: { domain: [1, 400], label: 'Distance in words', format: n0 }, y: { domain: [0, 1.08], label: 'Reachable information', format: p0 }, legend: [{ label: 'three-word model', color: MUTED }, { label: 'LSTM', color: C2 }, { label: 'transformer', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, M(x)]), color: MUTED, width: 2.4 }, { type: 'line', data: X.map(x => [x, L(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, A(x)]), color: C1, width: 3 }, { type: 'vline', value: d.value, color: C4 }] });
      f.out.innerHTML = `<span>At a distance of ${d.value}: LSTM <b>${p1(L(d.value))}</b>, transformer <b>${p0(A(d.value))}</b></span><span>Half of the LSTM’s memory is gone after <b>${n0(Math.log(0.5) / Math.log(g.value))}</b> words</span>`;
      explain(f.calc, [
        ['LSTM (simplified):', T`${F(g.value, 3)}^{${d.value}} = ${P(L(d.value), 1)}`],
        ['The transformer looks directly at every word in its window, no matter how far away. The price: every word is compared with every other, so twice the text means four times the comparisons. Beyond the window it sees nothing, and even inside it real models do not use everything equally well.', null],
      ]);
    }
    upd();
  }

  function vizAtt(root) {
    const f = frame(root, 'Attention calculated by hand', 'To which words does “it” refer in “The fund sold the bond because it matured”?');
    const N = ['fund', 'sold', 'bond', 'matured'];
    const S = [[1, 1.5], [0.5, 0.5], [2, 3], [1.5, 2]].map((v, i) => slider(f.ctr, { label: `Score for “${N[i]}”`, min: 0, max: 12, step: 0.5, value: v[1], format: n1 }, upd));
    const d = slider(f.ctr, { label: 'Dimension d', min: 1, max: 64, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const q = S.map(s => s.value / Math.sqrt(d.value)), w = softmax(q), u = softmax(S.map(s => s.value));
      f.plot.innerHTML = bars(N.map((n, i) => ({ label: n, off: 0, w: 100 * w[i], color: w[i] === Math.max(...w) ? C1 : MUTED, text: p0(w[i]) })));
      f.out.innerHTML = `<span>Greatest weight: <b>${N[w.indexOf(Math.max(...w))]}</b></span><span>Without division by √d it would have: <b>${p0(Math.max(...u))}</b></span>`;
      explain(f.calc, [
        ['Divided by √d:', T`${q.map(x => F(x, 2)).join(',\\ ')}`],
        ['Exponential function:', T`${q.map(x => F(Math.exp(x), 2)).join(',\\ ')};\quad \text{sum } ${F(q.reduce((a, x) => a + Math.exp(x), 0), 2)}`],
        ['The weights sum to 100%. The new meaning of “it” is the weighted mix of the other words. With many dimensions scores become large; without the division one word would take almost everything and learning would stall.', null],
      ]);
    }
    upd();
  }

  function vizLook(root) {
    const f = frame(root, 'Prediction or memory?', 'Backtest of a signal from a language model, 2015 to 2026. The true signal is weak.');
    const c = slider(f.ctr, { label: 'End of the training data', min: 2016, max: 2025, step: 1, value: 2022, format: x => String(Math.round(x)) }, upd);
    const m = slider(f.ctr, { label: 'Additional return through memory a year', min: 0, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'True additional return a year', min: -0.02, max: 0.05, step: 0.005, value: 0.01, format: h1 }, upd);
    function upd() {
      const R = rng(63), Y = []; let v = 100; Y.push([2015, 100]); let a = [], b = []; for (let y = 2016; y <= 2026; y++) { const r = (y <= c.value ? s.value + m.value : s.value) + 0.03 * normal(R); (y <= c.value ? a : b).push(r); v *= 1 + r; Y.push([y, v]); }
      draw(f.plot, { height: 200, x: { domain: [2015, 2026], label: 'Year', format: x => String(Math.round(x)) }, y: { domain: [Math.min(...Y.map(y => y[1])) * 0.95, Math.max(...Y.map(y => y[1])) * 1.05], label: 'Value', format: n0 }, series: [{ type: 'line', data: Y, color: C1, width: 3 }, { type: 'vline', value: c.value, color: C2 }] });
      f.out.innerHTML = `<span>Before the end of training: <b>${h1(mean(a))}</b> a year</span><span>Afterwards: <b>${h1(mean(b))}</b></span><span>Entire backtest: <b>${h1(mean([...a, ...b]))}</b></span>`;
      explain(f.calc, [['A model that has read the newspapers of 2020 “predicts” March 2020 brilliantly. Only the period <b>after</b> the end of its training data is a genuine test, and that is usually short. Removing names and dates from the text helps only partly, since the model may recognise the events.', null]]);
    }
    upd();
  }

  function vizSig(root) {
    const f = frame(root, 'Is there a signal in the sentiment?', 'Share of correct predictions and significance.');
    const n = slider(f.ctr, { label: 'Number of independent trades', min: 20, max: 2000, step: 20, value: 400, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Hit rate', min: 0.45, max: 0.65, step: 0.005, value: 0.54, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Signals tried', min: 1, max: 100, step: 1, value: 15, format: n0 }, upd);
    function upd() {
      const z = (h.value - 0.5) / Math.sqrt(0.25 / n.value), p = 1 - normCdf(z), any = 1 - (1 - p) ** k.value, X = linspace(1, 100, 60);
      draw(f.plot, { height: 190, x: { domain: [1, 100], label: 'Signals tried', format: n0 }, y: { domain: [0, 1.02], label: 'At least one this good by chance', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, 1 - (1 - p) ** x]), color: C1, width: 3 }, { type: 'points', data: [[k.value, any]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>z = <b>${n2(z)}</b></span><span>Single test, one-sided: <b>${p1(p)}</b></span><span>With ${k.value} attempts: <b>${p0(any)}</b></span>`;
      explain(f.calc, [
        ['Test statistic:', T`\frac{${F(h.value, 3)} - 0.5}{\sqrt{0.25/${n.value}}} = ${F(z, 2)}`],
        ['At least one by chance:', T`1 - (1 - ${F(p, 4)})^{${k.value}} = ${P(any, 0)}`],
        ['With language models it is particularly easy to try many things: every wording of the question is a new signal. Note how many versions were tried.', null],
      ]);
    }
    upd();
  }

  function vizRev(root) {
    const f = frame(root, 'Who checks the machine?', '20,000 documents. The model flags the cases in which it is uncertain.');
    const a = slider(f.ctr, { label: 'Accuracy of the model', min: 0.8, max: 0.995, step: 0.005, value: 0.96, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Share flagged for people', min: 0, max: 1, step: 0.05, value: 0.1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Quality of the flags', min: 0, max: 1, step: 0.05, value: 0.8, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Cost of an undetected error (euros)', min: 10, max: 5000, step: 10, value: 300, format: n0 }, upd);
    function upd() {
      const E = 20000 * (1 - a.value), found = x => Math.min(1, c.value * (1 - Math.exp(-x * 20)) + (1 - c.value) * x + c.value * Math.exp(-20) * x), left = x => E * (1 - found(x)), H = x => 20000 * x * 0.25, cost = x => H(x) * 60 + left(x) * e.value, X = linspace(0, 1, 60), best = X.reduce((u, x) => (cost(x) < cost(u) ? x : u), 0);
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Share checked by people', format: p0 }, y: { domain: [0, Math.max(...X.map(cost)) / 1000 * 1.05], label: 'Total cost (thousand euros)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, cost(x) / 1000]), color: C1, width: 3 }, { type: 'points', data: [[q.value, cost(q.value) / 1000]], color: C2, r: 7 }, { type: 'vline', value: best, color: MUTED }] });
      f.out.innerHTML = `<span>Errors: <b>${n0(E)}</b>, remaining: <b>${n0(left(q.value))}</b></span><span>Working hours: <b>${n0(H(q.value))}</b></span><span>Cheapest share: <b>${p0(best)}</b></span>`;
      explain(f.calc, [
        ['Errors of the model:', T`20{,}000\cdot(1 - ${F(a.value, 3)}) = ${F(E, 0)}`],
        ['Cost (15 minutes per document, 60 euros an hour):', T`${F(H(q.value), 0)}\cdot 60 + ${F(left(q.value), 0)}\cdot ${e.value} = ${F(cost(q.value), 0)}`],
        ['The decisive figure is not accuracy but whether the model knows when it is wrong. A model that errs confidently leaves its errors in the unflagged pile. And if one error is very expensive, everything must be checked by people.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Hand over to the model?', 'Choose the appropriate way of working.', [
    ['Preselect 5,000 press releases by topic.', 0, 'Part 4', 'Errors are cheap and traceable.'],
    ['Reject a loan application finally.', 2, 'Part 4', 'Expensive, needs justification, risk of discrimination.'],
    ['Extract key dates from a loan contract.', 1, 'Part 4', 'Checkable in the source.'],
    ['Draft the quarterly letter to investors.', 1, 'Part 4', ''],
    ['Give a private client a binding recommendation.', 2, 'Part 4', ''],
    ['Suggest keywords for a literature search.', 0, 'Part 4', ''],
  ], ['Automatic, with samples', 'Model drafts, a person approves', 'A person decides']);

  KT.chapter({
    id: 'caia2et/nlp', level: 'C2',
    kicker: 'CAIA Level II · Emerging Topics · New chapter',
    title: 'From ELIZA to ChatGPT',
    lead: 'In 1966 a program asked “How does that make you feel?”, and people poured out their hearts to it. It understood nothing. Sixty years later, models read thousands of annual reports in one night. What has changed in between, and what has not? The question behind both is the same: how much context can a machine take into account?',
    tex: T`\text{softmax}\left(\frac{\htmlClass{c-beta}{QK^\top}}{\sqrt d}\right)\htmlClass{c-prem}{V}`,
    legend: [['c-beta', 'who is relevant to whom'], ['c-prem', 'meanings to be mixed']],
    story: [
      ['np-early', '<rect x="10" y="10" width="62" height="24" rx="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M20 22 H60" stroke="currentColor" stroke-width="4"/><rect x="48" y="38" width="62" height="20" rx="6" fill="var(--hero-accent)"/>', 'Early language models', 'Patterns, counts, probabilities'],
      ['np-emb', '<path d="M14 56 V8 M14 56 H108" stroke="currentColor" stroke-width="3"/><circle cx="42" cy="22" r="6" fill="currentColor"/><circle cx="54" cy="28" r="6" fill="currentColor"/><circle cx="88" cy="44" r="6" fill="var(--hero-accent)"/><circle cx="98" cy="36" r="6" fill="var(--hero-accent)"/>', 'Embeddings', 'Meaning as a place'],
      ['np-tra', '<circle cx="18" cy="50" r="6" fill="currentColor"/><circle cx="46" cy="50" r="6" fill="currentColor"/><circle cx="74" cy="50" r="6" fill="currentColor"/><circle cx="102" cy="50" r="6" fill="var(--hero-accent)"/><path d="M102 44 C92 8 28 8 18 44 M102 44 C94 18 54 18 46 44 M102 44 C98 28 78 28 74 44" fill="none" stroke="currentColor" stroke-width="3"/>', 'Transformers', 'Every word looks at every other'],
      ['np-fin', '<rect x="16" y="8" width="36" height="48" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M24 20 H44 M24 30 H44 M24 40 H38" stroke="currentColor" stroke-width="3"/><path d="M58 32 H72 M66 25 L73 32 L66 39" stroke="currentColor" stroke-width="4" fill="none"/><path d="M80 48 L90 34 L98 40 L110 16" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Uses in finance', 'And where people must decide'],
    ],
    secs: [
      ['np-theory', '0. Theory', 'A word is known by its company', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>NLP</b><p>Natural language processing: machines work with human language.</p></div>
<div><b>Token</b><p>Word or part of a word with which a model calculates.</p></div>
<div><b>Embedding</b><p>A word as a list of numbers; similar meanings lie close to each other.</p></div>
<div><b>Language model</b><p>Model giving the probability of the next token.</p></div>
<div><b>Attention</b><p>Calculation of how important other words are for the present one.</p></div>
<div><b>Pre-training</b><p>General learning from huge amounts of text.</p></div>
<div><b>Fine-tuning</b><p>Further training with examples of a specific task.</p></div>
<div><b>Hallucination</b><p>Plausible but invented statement.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Joseph Weizenbaum wrote ELIZA at MIT between 1964 and 1966 in order to show how superficial a conversation with a machine is. He was alarmed when his secretary asked him to leave the room during her “conversation”, and became a critic of his own field. The other source is linguistics: in 1957 John Rupert Firth wrote that you shall know a word by the company it keeps. This sentence is the foundation of all modern language models. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: more and more context</h3>
<table class="t"><thead><tr><th>Period</th><th>Method</th><th>Context taken into account</th></tr></thead><tbody>
<tr><td>1960s</td><td>rules (ELIZA)</td><td>one pattern</td></tr>
<tr><td>1980s and 1990s</td><td>hidden Markov models, maximum entropy</td><td>a few neighbouring words</td></tr>
<tr><td>around 2000</td><td>topic models, dictionaries</td><td>words of the document, without their order</td></tr>
<tr><td>2010s</td><td>word embeddings, LSTM</td><td>one or several sentences</td></tr>
<tr><td>since 2017</td><td>transformers: BERT, GPT</td><td>entire documents</td></tr>
</tbody></table>
<p>A language model learns the <b>probable</b> continuation. This explains its strength (grammar, style, many facts) and its weakness: probable is not the same as true.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. New texts resemble the training texts.</b> In a new crisis new words appear, and old ones change their meaning.</p>
<p><b>2. The model has not seen the future.</b> If its training data overlap with the backtest, a good result is memory, not prediction.</p>
<p><b>3. The texts are honest.</b> Companies know that machines read them and write accordingly.</p>
<p><b>4. A signal is not yet known to everyone.</b> If all use the same model, its information is already in the price.</p>
</div>`],
      ['np-early', '1. Early language models', 'Patterns, counts, probabilities', T`
<viz vizEliza>
<h3>Dictionaries</h3>
<viz vizDict>
<h3>Weighting words</h3>
<viz vizTf>
<h3>Hidden Markov models and topic models</h3>
<table class="t"><thead><tr><th>Method</th><th>Idea</th><th>Finance example</th></tr></thead><tbody>
<tr><td><b>Hidden Markov model</b></td><td>invisible states change with given probabilities and produce visible words</td><td>recognise names of companies in text</td></tr>
<tr><td><b>Maximum entropy</b></td><td>chooses among all distributions that fit the data the most even one</td><td>classify documents using many hand-made features</td></tr>
<tr><td><b>Topic model</b></td><td>each document is a mixture of topics, each topic a list of words</td><td>which risks do annual reports write about more often?</td></tr>
</tbody></table>`],
      ['np-emb', '2. Embeddings', 'Meaning as a place', T`
<viz vizEmb>
<div class="fgrid"><div class="fcard"><span class="flabel">Cosine similarity</span>$$\cos\theta = \frac{x\cdot y}{|x|\,|y|}$$</div></div>
<p>Embeddings are learnt by predicting neighbouring words. “Bond” and “loan” occur in similar surroundings and therefore end up close to each other, although nobody explained this to the machine. Prejudices in texts are learnt in just the same way.</p>
<h3>LSTM: reading with memory</h3>
<p>An LSTM reads word by word and carries a memory along. It is good at sentences, but slow, because word 100 can be processed only after word 99, and forgetful in long texts.</p>
<viz vizCtx>`],
      ['np-tra', '3. Transformers', 'Every word looks at every other', T`
<viz vizAtt>
<div class="fgrid"><div class="fcard"><span class="flabel">Attention</span>$$\text{softmax}\left(\frac{QK^\top}{\sqrt d}\right)V$$</div></div>
<ul>
<li><b>Query Q:</b> what is the present word looking for?</li>
<li><b>Key K:</b> what does each word offer?</li>
<li><b>Value V:</b> which meaning does it contribute?</li>
</ul>
<table class="t"><thead><tr><th></th><th>BERT type</th><th>GPT type</th></tr></thead><tbody>
<tr><td>Learning task</td><td>fill in hidden words</td><td>predict the next word</td></tr>
<tr><td>Looks at</td><td>both directions</td><td>only backwards</td></tr>
<tr><td>Strength</td><td>understand and classify</td><td>write, answer, summarise</td></tr>
<tr><td>Finance</td><td>sentiment of a sentence (models fine-tuned on financial texts)</td><td>questions about a report, drafts, program code</td></tr>
</tbody></table>
<p>Why did transformers prevail? They can be calculated <b>in parallel</b>, and relations over long distances are captured <b>directly</b>. ChatGPT added a further step: people rated answers, and the model was trained to give the preferred ones. How the next word is selected can be tried out in <a href="#/cfa1q27/datascience">Introduction to Data Science</a>.</p>`],
      ['np-fin', '4. Uses in finance', 'And where people must decide', T`
<table class="t"><thead><tr><th>Area</th><th>Use</th></tr></thead><tbody>
<tr><td>Risk management</td><td>data from reports, credit risk, signs of fraud, compliance</td></tr>
<tr><td>Asset management</td><td>sentiment in news and calls with analysts, summaries, comparison of reports year by year</td></tr>
<tr><td>Client service</td><td>answers, drafts, translation</td></tr>
<tr><td>Private markets</td><td>reading contracts and data rooms, screening of thousands of small companies</td></tr>
</tbody></table>
<h3>Signals from texts</h3>
<viz vizSig>
<viz vizLook>
<h3>Limits</h3>
<ul>
<li><b>Hallucination:</b> confident errors. Demand a source for every figure.</li>
<li><b>Bias:</b> prejudices of the training texts.</li>
<li><b>Explanation:</b> why this answer? Often not answerable, but required by law for credit decisions.</li>
<li><b>Data protection:</b> what is entered may leave the company.</li>
<li><b>Hostile inputs:</b> hidden instructions in a document may mislead the model.</li>
</ul>
<viz vizRev>
<viz vizCase>`],
      ['np-prac', 'In practice', 'Introducing a model that reads reports', T`
<ol class="steps">
<li><b>One task</b><span class="who">department</span><p>Not “we use AI”, but for example “extract covenants from loan contracts”.</p></li>
<li><b>Simple comparison</b><span class="who">data team</span><p>How good is a keyword search? The model must beat it.</p></li>
<li><b>Test set</b><span class="who">experts</span><p>200 documents evaluated by people, never shown to the model.</p></li>
<li><b>Types of error</b><span class="who">risk</span><p>What does an omitted covenant cost, what does an invented one? The two are rarely equal.</p></li>
<li><b>Evidence</b><span class="who">data team</span><p>Every answer with the page reference; without a source it counts as “not found”.</p></li>
<li><b>Permissions</b><span class="who">data protection, law</span><p>Which data may be sent where? Is a copy stored?</p></li>
<li><b>Person in the process</b><span class="who">department</span><p>Name who approves. Take random samples among the “certain” cases as well.</p></li>
<li><b>Monitoring</b><span class="who">model risk</span><p>Repeat the test with every new model version; the provider may change it without your action.</p></li>
</ol>`],
    ],
    viz: { vizEliza, vizDict, vizTf, vizEmb, vizCtx, vizAtt, vizSig, vizLook, vizRev, vizCase },
    qa: [
      ['For which financial tasks would you use a large language model, and for which not?', 'It suits first screening, extraction and summaries of documents, since errors are cheap there and can be checked in the source. It does not suit final credit decisions or binding investment advice without human approval: errors are expensive and hidden, the decision must be justified, and bias creates legal risk.', ['checkable', 'cost of error', 'human approval']],
      ['Why do general sentiment dictionaries work poorly on financial texts?', 'The meaning of words depends on the field. “Liability”, “tax” or “capital” sound negative or special in everyday language, but are neutral in an annual report. Moreover, dictionaries ignore negation and sentence structure, so that “losses were lower” may appear negative. A financial dictionary solves the first problem, a context-based model also the second.', ['technical meaning', 'negation', 'context']],
      ['Why did the transformer replace the LSTM?', 'An LSTM processes words one after another; training is therefore slow, and information from distant words fades. The transformer compares every word directly with every other in its window. This captures long relations and permits parallel calculation, which made training on far larger amounts of text possible. The price is computation that grows with the square of the text length.', ['sequential vs parallel', 'long relations', 'quadratic cost']],
      ['What is look-ahead bias with language models, and how can it be reduced?', 'The model was trained on texts written after the date at which the simulated decision is made. It then “predicts” known events, and the backtest is worthless. The reliable test covers only the time after the end of the training data, or a model trained only on older texts. Hiding names and dates reduces the problem but does not remove it.', ['future in the training data', 'test after the cut-off', 'hiding is not enough']],
      ['Why do language models hallucinate?', 'They are trained to continue text in a probable way, not to state verified facts. If knowledge is missing, a well-formed invention is more probable than silence. In addition people tend to prefer confident answers when rating. Remedies are access to source documents, required references, permitted “I do not know” and human checks.', ['probable, not true', 'confident style', 'sources']],
    ],
    probs: [
      ['Attention by hand (4 points)', 'Query (1, 1); keys (1, 0), (0, 0), (1, 1); d = 2. Weights?', [
        ['Scores', T`$$1,\ 0,\ 2$$`],
        ['Divided by √2', T`$$0.707,\ 0,\ 1.414$$`],
        ['Exponential', T`$$2.028,\ 1,\ 4.113;\ \text{sum } 7.141$$`],
        ['Weights', T`$$28.4\%,\ 14.0\%,\ 57.6\%$$`]]],
      ['TF-IDF (2 points)', '“Going concern” appears 4 times in a report and occurs in 20 of 1,000 reports. “Company” appears 90 times and occurs in 990. Weights?', [
        ['Going concern', T`$$4\cdot\ln 50 = 15.6$$`],
        ['Company', T`$$90\cdot\ln\frac{1000}{990} = 0.90$$`]]],
      ['Similarity (2 points)', 'x = (0.9, 0.3), y = (0.8, −0.42). Cosine similarity?', [
        ['Product', T`$$0.72 - 0.126 = 0.594$$`],
        ['Similarity', T`$$\frac{0.594}{0.949\cdot 0.904} = 0.69$$`]]],
      ['Signal (3 points)', '400 trades, 54% hits. Test statistic? Is this significant at 5% (one-sided)? What if 15 signals were tried?', [
        ['z', T`$$\frac{0.04}{0.025} = 1.60$$`],
        ['Single test', T`$$p = 5.5\%\ \Rightarrow\ \text{just not}$$`],
        ['15 attempts', T`$$1 - 0.945^{15} = 57\%\ \text{by chance}$$`]]],
      ['Checking (4 points)', '20,000 documents, 96% accuracy. The model flags 10% as uncertain, containing 70% of the errors. A person needs 15 minutes per document. Hours, remaining errors, comparison with complete checking?', [
        ['Errors', T`$$800$$`],
        ['Hours', T`$$2{,}000\cdot 0.25 = 500$$`],
        ['Remaining', T`$$0.3\cdot 800 = 240$$`],
        ['Complete', T`$$5{,}000\ \text{hours}$$`]]],
    ],
    vignette: '<p><b>Case.</b> The credit fund <b>Tamarisk</b> tests a language model of the GPT type for three tasks: (A) extracting covenants from 8,000 loan contracts, (B) a trading signal from the tone of calls with analysts, (C) automatic rejection of loan applications.</p><p>For A the model achieves 97% accuracy; it flags 5% of the contracts as uncertain, and half of all errors are among them. One check takes 30 minutes. For B the backtest covers 2017 to 2025 with a hit rate of 56% in 900 trades; the model’s training data end in December 2024. In the 100 trades of 2025 the hit rate was 51%. The team tried 40 wordings of the question. A colleague proposes a general dictionary instead, which would rate the word “liability” as negative.</p>',
    mcq: [
      ['Task A: how many errors does the model make?', ['240', '80', '400', '776'], 0, '3% · 8,000.'],
      ['Errors remaining after the flagged contracts are checked:', ['120', '240', '12', '228'], 0, '3% of 8,000 are 240 errors. Half are among the flagged ones and are found, so 120 remain.'],
      ['Working hours for checking the flagged contracts:', ['200', '400', '4,000', '120'], 0, '400 · 0.5.'],
      ['Test statistic of the entire backtest in B:', ['3.6', '1.2', '6.0', '0.2'], 0, '0.06 / √(0.25/900).'],
      ['Yet this result is not convincing mainly because:', ['the training data cover almost the entire backtest period', 'the number of trades is too low', 'the hit rate is below 60%', 'calls contain no language'], 0, 'The model already “knows” what happened afterwards. In 2025, after the end of the training data, only 51% remains, that is, chance.'],
      ['Test statistic for 2025 alone:', ['0.2', '1.0', '2.0', '3.6'], 0, '0.01 / 0.05.'],
      ['40 wordings that were tried mean:', ['a good result by chance becomes much more likely', 'higher reliability', 'the test becomes stricter by itself', 'nothing, since only one was used'], 0, 'The best of 40 attempts always looks good. The test would have to be corrected for the number of attempts.'],
      ['Task C should be:', ['decided by a person, with the model at most preparing', 'fully automated because of the saving', 'done with ELIZA', 'tested on the training data'], 0, 'A rejection affects people and must be justifiable. The model’s errors and hidden prejudices would otherwise remain undetected.'],
      ['The colleague’s dictionary fails because:', ['words have a different meaning in financial texts', 'it is too slow', 'it needs too much training data', 'it hallucinates'], 0, '“Liability” is a normal accounting term. This is why Loughran and McDonald created their own list for finance.'],
      ['The GPT type is trained to:', ['predict the next token', 'fill in hidden words in both directions', 'count topics', 'exchange pronouns by rules'], 0, 'It continues a text word by word. Filling in gaps in both directions is the training task of BERT.'],
      ['Why is attention divided by the square root of the dimension?', ['so that large scores do not concentrate all weight on one word', 'so that the weights sum to 100%', 'to shorten the text', 'to remove prejudices'], 0, 'The sum of 100% is ensured by softmax.'],
      ['Doubling the text length changes the number of comparisons in attention by a factor of:', ['4', '2', '8', '1'], 0, 'Every token is compared with every other one, so the effort grows with the square of the length.'],
    ],
    sum: {
      formulas: [['attention', T`$\text{softmax}(QK^\top/\sqrt d)\,V$`, ''], ['softmax', T`$w_i = e^{s_i}/\sum_j e^{s_j}$`, 'sums to 1'], ['TF-IDF', T`$tf\cdot\ln(N/df)$`, ''], ['cosine similarity', T`$x\cdot y/(|x||y|)$`, ''], ['test of a hit rate', T`$z = (h - 0.5)/\sqrt{0.25/n}$`, '']],
      mistakes: [['The model knows the truth.', 'It continues probably.'], ['Fluent = understood.', 'ELIZA effect.'], ['Good backtest = good signal.', 'It may have read the future.'], ['97% accuracy is enough.', 'What do the 3% cost, and where are they?']],
      terms: [['token', 'unit of text'], ['embedding', 'word as a vector'], ['LSTM', 'network with a memory, word by word'], ['transformer', 'network based on attention'], ['BERT / GPT', 'understanding / writing'], ['hallucination', 'plausible invention'], ['look-ahead bias', 'knowledge of the future in a test']],
      goals: [['Early language models', '<a href="#np-early">Part 1</a>, T2, P2'], ['Embeddings', '<a href="#np-emb">Part 2</a>, T3, P3'], ['Transformers', '<a href="#np-tra">Part 3</a>, T3, T5, P1'], ['Uses in finance', '<a href="#np-fin">Part 4</a>, T1, T4, P4, P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2et/size">Size, Scope and Speed</a>. Next: <a href="#/caia2et/cio">The First 100 Days of a CIO</a>.',
    },
    defs: { Q: ['Queries', 'what each word is looking for'], K: ['Keys', 'what each word offers'], V: ['Values', 'meanings to be mixed'], d: ['Dimension of the vectors', ''], x: ['First vector', ''], y: ['Second vector', ''], tf: ['Occurrences in the document', ''], N: ['Number of documents', ''], df: ['Documents containing the word', ''], w: ['Attention weight', ''], s: ['Score', ''], h: ['Hit rate', ''], n: ['Number of trades', ''], z: ['Test statistic', ''], th: ['Angle between the vectors', ''] },
    symbols: [['Q', 'Q'], ['K', 'K'], ['V', 'V'], ['d', 'd'], ['x', 'x'], ['y', 'y'], ['tf', 'tf'], ['N', 'N'], ['df', 'df'], ['w_i', 'w'], ['s_i', 's'], ['h', 'h'], ['n', 'n'], ['z', 'z'], [T`\theta`, 'th']],
    terms: [['covenant', 'Condition in a loan contract.'], ['fine-tuned', 'Trained further with examples of a specific task.'], ['softmax', 'Turns arbitrary numbers into weights that sum to 100%.'], ['backtest', 'Simulation of a strategy with past data.'], ['in parallel', 'Many calculations at the same time.'], ['data room', 'Collection of documents for examining a company.']],
  });
})();
