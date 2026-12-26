/* CFA Level II · Quantitative Methods · Big Data Projects
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, FP, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, MUTED, linspace, mean, sdev, normCdf, normInv, caseLab } = KT.tools;

  function vizScale(root) {
    const f = frame(root, 'One giant among small companies', 'Annual sales of eight companies in millions; the last one can be moved. What do the two scalings do with the others, if there is an outlier?');
    const x = slider(f.ctr, { label: 'Sales of the eighth company', min: 30, max: 2000, step: 10, value: 400, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Treatment of the outlier', min: 0, max: 2, step: 1, value: 0, format: k => ['none', 'winsorise at 100', 'trim'][k] }, upd);
    const B = [12, 18, 25, 31, 40, 52, 66];
    function upd() {
      let D = [...B, x.value]; if (w.value === 1) D = D.map(v => Math.min(100, v)); if (w.value === 2 && x.value > 100) D = [...B]; const lo = Math.min(...D), hi = Math.max(...D), m = mean(D), s = sdev(D), N = D.map(v => (v - lo) / (hi - lo)), Z = D.map(v => (v - m) / s), top = Math.max(3, ...Z) * 1.05;
      const a = document.createElement('div'), b = document.createElement('div'); f.plot.replaceChildren(a, b); const y = D.map(() => 0.5);
      draw(a, { height: 120, autoFit: false, x: { domain: [-0.05, 1.05], label: 'Normalised (0 to 1)', format: KT.tools.an }, y: { domain: [0, 1], label: '', format: () => '', ticks: [0.5] }, series: [{ type: 'points', data: N.map((v, i) => [v, y[i]]), color: C1, r: 7 }] });
      draw(b, { height: 120, autoFit: false, x: { domain: [-2, top], label: 'Standardised (in standard deviations)', format: KT.tools.an }, y: { domain: [0, 1], label: '', format: () => '', ticks: [0.5] }, series: [{ type: 'vline', value: 0, color: MUTED }, { type: 'points', data: Z.map((v, i) => [v, y[i]]), color: C3, r: 7 }] });
      f.out.innerHTML = `<span>The seven small companies occupy this part of the normalised scale: <b>${p0(N[6] - N[0])}</b></span><span>Standardised value of the largest: <b>${n2(Z[Z.length - 1])}</b></span>`;
      explain(f.calc, [
        ['Normalisation, for example for the company with sales of 40:', T`\frac{x - x_{min}}{x_{max} - x_{min}} = \frac{40 - ${lo}}{${F(hi, 0)} - ${lo}} = ${F(N[4], 3)}`],
        ['Standardisation, for the same company:', T`\frac{x - \bar x}{s} = \frac{40 - ${F(m, 1)}}{${F(s, 1)}} = ${F(Z[4], 2)}`],
        ['The normalised scale is stretched between the two extremes, so a single giant squeezes the others together. Standardisation is less sensitive to this (although the mean and the standard deviation move too), but it is easier to interpret if the data are roughly normal.', null],
      ]);
    }
    upd();
  }

  function vizText(root) {
    const f = frame(root, 'What remains of a sentence?', 'A machine cannot read, only count. Follow what happens to one sentence of a quarterly report on the way to the table.');
    const s = slider(f.ctr, { label: 'Step', min: 0, max: 6, step: 1, value: 0, format: n0 }, upd);
    const S = [
      ['Raw text from a web page', '&lt;p&gt;The Margins <b>improved</b> by 12%, and we are  improving our margin in 3 markets!&lt;/p&gt;', 'This is what a person can read, and a machine cannot.'],
      ['HTML tags removed', 'The Margins improved by 12%, and we are  improving our margin in 3 markets!', 'A regular expression finds everything between two angle brackets.'],
      ['Punctuation, numbers and spaces', 'The Margins improved by /number/ /percentSign/ and we are improving our margin in /number/ markets', 'What may be important (percent, number) is replaced by an annotation, the rest disappears.'],
      ['Lowercase', 'the margins improved by /number/ /percentsign/ and we are improving our margin in /number/ markets', '“Margin” and “margin” should not be two different words.'],
      ['Stop words removed', 'margins improved /number/ /percentsign/ improving margin /number/ markets', 'The, by, and, we, are, our, in carry little meaning.'],
      ['Stemming', 'margin improv /number/ /percentsign/ improv margin /number/ market', 'Improved and improving become the same. Lemmatisation would give “improve”: slower, but a real word.'],
      ['Bag of words', 'margin: 2 · improv: 2 · /number/: 2 · /percentsign/: 1 · market: 1', 'Order is lost, frequency remains. This is one row of the document term matrix.'],
    ];
    function upd() {
      const k = s.value, q = S[k];
      f.plot.innerHTML = `<div class="box key"><p><b>${k}. ${q[0]}</b></p><p style="font-family:monospace;font-size:14px;overflow-wrap:anywhere">${q[1]}</p><p class="small">${q[2]}</p></div>`;
      const c = [14, 14, 15, 15, 8, 8, 5][k];
      f.out.innerHTML = `<span>${k < 6 ? 'Number of tokens (words)' : 'Number of different tokens'}: <b>${c}</b></span>`;
      explain(f.calc, [
        ['Steps 1 and 2: cleansing. Steps 3 to 5: normalisation. Step 6: wrangling.', null],
        ['Bigrams from the lowercase text: the_margins, margins_improved, improved_by, … With n-grams stop words are kept, because they are part of the expression.', null],
        ['Caution: with stop words also “not” may disappear. “Not improved” and “improved” would become the same. This is why bigrams are useful.', null],
      ]);
    }
    upd();
  }

  function vizTfidf(root) {
    const f = frame(root, 'Which word is worth attention?', 'A word is characteristic of a document if it is frequent there, and rare elsewhere. TF-IDF multiplies the two.');
    const c = slider(f.ctr, { label: 'Times in the document', min: 0, max: 40, step: 1, value: 6, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Words in the document', min: 100, max: 2000, step: 50, value: 500, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Documents containing it (of 1,000)', min: 1, max: 1000, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const tf = c.value / l.value, idf = Math.log(1000 / d.value), X = linspace(1, 1000, 200), g = v => tf * Math.log(1000 / v), hi = Math.max(0.02, g(1)) * 1.05;
      draw(f.plot, { height: 240, autoFit: false, x: { domain: [1, 1000], label: 'Documents containing the word', format: n0, ticks: [1, 250, 500, 750, 1000] }, y: { domain: [0, hi], label: 'TF-IDF', format: v => v.toFixed(2) }, series: [{ type: 'line', data: X.map(v => [v, g(v)]), color: C1, width: 3 }, { type: 'points', data: [[d.value, tf * idf]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>TF: <b>${n3(tf)}</b></span><span>IDF: <b>${n2(idf)}</b></span><span>TF-IDF: <b>${n3(tf * idf)}</b></span>`;
      explain(f.calc, [
        ['Term frequency:', T`TF = \frac{${c.value}}{${l.value}} = ${F(tf, 4)}`],
        ['Inverse document frequency:', T`IDF = \ln\frac{1}{DF} = \ln\frac{1000}{${d.value}} = ${F(idf, 3)}`],
        ['Product:', T`TF\cdot IDF = ${F(tf * idf, 4)}`],
        ['A word that is in every document gets 0, however frequent it is: it does not distinguish anything.', null],
      ]);
    }
    upd();
  }

  function vizRoc(root) {
    const f = frame(root, 'Where should the threshold be?', 'Every loan application gets a score. Those above the threshold are classified as future defaults (positive). The two groups overlap, so there is no perfect threshold.');
    const t = slider(f.ctr, { label: 'Threshold', min: -3, max: 5, step: 0.1, value: 1, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'How well does the model separate?', min: 0, max: 4, step: 0.1, value: 1.6, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Real defaults of 1,000 loans', min: 10, max: 500, step: 10, value: 100, format: n0 }, upd);
    function upd() {
      const tpr = c => 1 - normCdf(c - s.value), fpr = c => 1 - normCdf(c), TP = Math.round(p.value * tpr(t.value)), FN = p.value - TP, N = 1000 - p.value, FP_ = Math.round(N * fpr(t.value)), TN = N - FP_, pr = TP + FP_ ? TP / (TP + FP_) : 0, re = TP / p.value, ac = (TP + TN) / 1000, f1 = pr + re ? 2 * pr * re / (pr + re) : 0, auc = normCdf(s.value / Math.SQRT2);
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, 1], label: 'False positive rate', format: p0 }, y: { domain: [0, 1], label: 'True positive rate (recall)', format: p0 }, legend: [{ label: 'ROC curve', color: C1 }, { label: 'coin toss', color: MUTED }], series: [{ type: 'line', data: [[0, 0], [1, 1]], color: MUTED, width: 1.5, dash: '5 4' }, { type: 'line', data: [[0, 0], ...linspace(6, -4, 160).map(c => [fpr(c), tpr(c)]), [1, 1]], color: C1, width: 3 }, { type: 'points', data: [[fpr(t.value), tpr(t.value)]], color: C2, r: 8 }] });
      const q = document.createElement('div'); q.innerHTML = table(['Forecast', 'Really defaulted', 'Really repaid'], [['default', `${TP} (TP)`, `${FP_} (FP, Type I)`], ['repayment', `${FN} (FN, Type II)`, `${TN} (TN)`]]); f.plot.appendChild(q);
      f.out.innerHTML = `<span>Precision: <b>${p0(pr)}</b></span><span>Recall: <b>${p0(re)}</b></span><span>F1: <b>${n2(f1)}</b></span><span>Accuracy: <b>${p1(ac)}</b> (always saying “repays”: ${p1(N / 1000)})</span><span>AUC: <b>${n2(auc)}</b></span>`;
      explain(f.calc, [
        ['Precision: how many of the alarms were justified?', T`P = \frac{TP}{TP + FP} = \frac{${TP}}{${TP + FP_}} = ${F(pr, 3)}`],
        ['Recall: how many of the defaults did we catch?', T`R = \frac{TP}{TP + FN} = \frac{${TP}}{${p.value}} = ${F(re, 3)}`],
        ['F1: harmonic mean of the two.', T`F1 = \frac{2PR}{P + R} = ${F(f1, 3)}`],
        ['Accuracy and false positive rate:', T`\frac{${TP} + ${TN}}{1000} = ${F(ac, 3)},\qquad\frac{FP}{FP + TN} = \frac{${FP_}}{${N}} = ${F(FP_ / N, 3)}`],
      ]);
    }
    upd();
  }

  function vizCost(root) {
    const f = frame(root, 'An error is not simply an error', 'Rejecting a good customer loses the interest margin, accepting a bad one loses a large part of the loan. The best threshold depends on the ratio of the two.');
    const a = slider(f.ctr, { label: 'Cost of a false alarm (lost margin)', min: 100, max: 3000, step: 100, value: 500, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Cost of a missed default', min: 1000, max: 20000, step: 500, value: 6000, format: n0 }, upd);
    function upd() {
      const C = c => (900 * (1 - normCdf(c)) * a.value + 100 * normCdf(c - 1.6) * b.value) / 1000, G = linspace(-3, 5, 160), y = G.map(C), m = y.indexOf(Math.min(...y)), th = G[m], M = Math.max(...y) * 1.05;
      draw(f.plot, { height: 240, autoFit: false, x: { domain: [-3, 5], label: 'Threshold', format: n0 }, y: { domain: [0, M], label: 'Expected cost, thousand', format: n0 }, series: [{ type: 'line', data: G.map((v, i) => [v, y[i]]), color: C1, width: 3 }, { type: 'points', data: [[th, y[m]]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Best threshold: <b>${n2(th)}</b></span><span>Cost there: <b>${n0(y[m])} thousand</b></span><span>Rejecting nobody: <b>${n0(0.1 * b.value)} thousand</b></span>`;
      explain(f.calc, [
        ['Cost of 1,000 applications, of which 100 would default:', T`900\cdot FPR\cdot ${a.value} + 100\cdot(1 - TPR)\cdot ${b.value}`],
        ['At the best threshold:', T`900\cdot ${F(1 - normCdf(th), 3)}\cdot ${a.value} + 100\cdot ${F(normCdf(th - 1.6), 3)}\cdot ${b.value} = ${F(y[m] * 1000, 0)}`],
        ['If missing a default is expensive, the threshold falls: recall is important. If false alarms are expensive, it rises: precision is important.', null],
      ]);
    }
    upd();
  }

  const O = ['Precision', 'Recall', 'F1 or AUC', 'RMSE'];
  const vizMeas = root => caseLab(root, 'Which measure should decide?', 'Think about which error is more expensive.', [
    ['Early warning of corporate bankruptcies: missing one costs millions, a false alarm an hour of an analyst’s work.', 1, '', 'Few false negatives are needed.'],
    ['Automatic buy signals; every wrong purchase is expensive, there are plenty of opportunities.', 0, '', 'The alarms should be right.'],
    ['Forecast of next year’s sales in millions.', 3, '', 'Continuous target: there is no confusion matrix.'],
    ['Comparing two models without knowing yet what threshold will be used.', 2, '', 'AUC measures the model over all thresholds.'],
    ['1% of transactions are suspicious, and both errors matter about equally.', 2, '', 'F1. Accuracy would be 99% even if we did nothing.'],
    ['Detecting money laundering: the fine for a missed case is enormous.', 1, '', ''],
  ], O);

  KT.chapter({
    id: 'cfa2q/bigdata', level: 'II',
    kicker: 'CFA Level II · Quantitative Methods',
    title: 'Big Data Projects',
    lead: 'The model is the smallest part of the work. Before it comes the cleaning of data, after it the question of what to believe of the result. In this chapter we take a project from the first question to the finished alarm system, turn sentences into numbers, and learn why a model that is 99% accurate may be worthless.',
    tex: T`P = \frac{TP}{TP + \htmlClass{c-prem}{FP}},\qquad R = \frac{TP}{TP + \htmlClass{c-beta}{FN}},\qquad F1 = \frac{2PR}{P + R}`,
    legend: [['c-prem', 'false alarms'], ['c-beta', 'missed cases']],
    story: [
      ['bd-steps', '<g fill="none" stroke="currentColor" stroke-width="3"><rect x="10" y="22" width="22" height="20"/><rect x="49" y="22" width="22" height="20"/><rect x="88" y="22" width="22" height="20"/></g><path d="M32 32 H49 M71 32 H88" stroke="var(--hero-accent)" stroke-width="4"/>', 'Steps', 'From question to model'],
      ['bd-prep', '<path d="M12 14 H60 M12 26 H52 M12 38 H58 M12 50 H46" stroke="currentColor" stroke-width="3"/><path d="M68 32 H84 M78 26 L85 32 L78 38" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><g fill="none" stroke="currentColor" stroke-width="3"><rect x="92" y="14" width="18" height="36"/><path d="M92 26 H110 M92 38 H110"/></g>', 'Preparation', 'Cleaning, scaling, text'],
      ['bd-feat', '<g fill="currentColor"><circle cx="24" cy="18" r="4"/><circle cx="40" cy="30" r="4"/><circle cx="22" cy="44" r="4"/><circle cx="50" cy="14" r="4"/><circle cx="54" cy="48" r="4"/></g><path d="M66 8 L86 32 L66 56" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="102" cy="32" r="8" fill="var(--hero-accent)"/>', 'Features', 'Select and create'],
      ['bd-eval', '<path d="M12 56 V8 M12 56 H108" stroke="currentColor" stroke-width="3"/><path d="M12 56 C18 20 40 12 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 56 L108 10" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>', 'Evaluation', 'Which error is worse?'],
    ],
    secs: [
      ['bd-theory', 'Theory', 'Theory: from raw data to a decision', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Volume, variety, velocity</b><p>The three V’s of big data: quantity, kinds, speed.</p></div>
<div><b>Veracity</b><p>The fourth V: can it be believed?</p></div>
<div><b>Structured data</b><p>Rows and columns: balance sheets, prices.</p></div>
<div><b>Unstructured data</b><p>Text, image, sound.</p></div>
<div><b>Token</b><p>The unit of text, usually a word.</p></div>
<div><b>Corpus</b><p>All the texts together.</p></div>
<div><b>Metadata</b><p>Data about the data: when, from where, in what unit.</p></div>
<div><b>Ground truth</b><p>The actual result with which the forecast is compared.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The ROC curve bears the name of a radar: <b>receiver operating characteristic</b>. In the Second World War operators had to decide whether a spot on the screen was an aeroplane or a flock of birds. Those who raised the alarm at everything missed no attack, but nobody slept. Those who were strict slept, but at a price. The curve showed the skill of the operator separately from how anxious they were. The idea of weighting rare words (IDF) is from <b>Karen Spärck Jones</b>, 1972, and to this day it is in every search engine. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: what goes in, comes out</h3>
<p>An error made at the beginning cannot be corrected by any algorithm at the end. If the sales of one company are in thousands, and of the others in millions, the machine will find a “small company effect”. This is why most of the time of a project is spent on preparation, and why the steps are repeated in a circle.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The data existed at the time of the decision.</b> A revised figure published later must not be used.</p>
<p><b>2. The labels are correct.</b> If analysts marked the tone of texts carelessly, the machine learns their carelessness.</p>
<p><b>3. Others may buy the same data too.</b> The advantage gained from purchased data wears off.</p>
<p><b>4. The two kinds of error have a price.</b> Without this no threshold can be chosen.</p>
</div>`],
      ['bd-steps', 'Steps', 'Five steps of a project', T`
<table class="t"><tr><th>Step</th><th>With numbers (structured)</th><th>With text (unstructured)</th></tr>
<tr><td><b>1. Concept</b></td><td>What is the output, who uses it, how does it fit into the process?</td><td>Formulation of the text problem: inputs and outputs</td></tr>
<tr><td><b>2. Collection</b></td><td>internal and external sources, API</td><td>curation: web pages, reports, labels</td></tr>
<tr><td><b>3. Preparation and wrangling</b></td><td>missing, wrong, repeated data; transformation, scaling</td><td>cleansing, normalisation, tokens, bag of words</td></tr>
<tr><td><b>4. Exploration</b></td><td>exploratory analysis, feature selection and engineering</td><td>word clouds, frequencies, selection of tokens</td></tr>
<tr><td><b>5. Training</b></td><td>choosing a method, evaluating performance, tuning</td><td>the same</td></tr></table>
<deal flow>
<p>The arrows also go backwards: if the model is weak, we return to the features, or even to the question. The finished result, for example the tone of a text, may be the input of another model.</p>`],
      ['bd-prep', 'Preparation', 'Preparation and wrangling', T`
<h3>Structured data: six typical errors</h3>
<table class="t"><tr><th>Error</th><th>Example</th></tr>
<tr><td><b>Incomplete</b></td><td>missing income</td></tr>
<tr><td><b>Invalid</b></td><td>year of birth: 1492</td></tr>
<tr><td><b>Inaccurate</b></td><td>“don’t know” in place of an address</td></tr>
<tr><td><b>Inconsistent</b></td><td>country: Hungary, city: Vienna</td></tr>
<tr><td><b>Non-uniform</b></td><td>03/04/2026 and 2026-04-03; euros and forints</td></tr>
<tr><td><b>Duplicate</b></td><td>the same customer twice</td></tr></table>
<h3>Transformation</h3>
<p><b>Extraction</b> (age from date of birth), <b>aggregation</b> (salary + other income), <b>filtration</b> (leaving out rows not needed), <b>selection</b> (leaving out columns not needed), <b>conversion</b> (text to category). <b>Outliers:</b> <b>trimming</b> deletes the most extreme percentages, <b>winsorisation</b> replaces them by the largest permitted value.</p>
<viz scale>
<h3>Text: from a sentence to a row of numbers</h3>
<viz text>
<table class="t"><tr><th>Document term matrix</th><th>margin</th><th>improv</th><th>debt</th><th>/number/</th></tr>
<tr><td>Report 1</td><td>2</td><td>2</td><td>0</td><td>2</td></tr>
<tr><td>Report 2</td><td>0</td><td>0</td><td>4</td><td>7</td></tr>
<tr><td>Report 3</td><td>1</td><td>0</td><td>1</td><td>3</td></tr></table>
<p>Every row is a document, every column a token. From here on it is the same as any other table.</p>`],
      ['bd-feat', 'Features', 'Exploration, feature selection and engineering', T`
<p><b>Exploratory data analysis (EDA):</b> with one feature: histogram, density plot, box plot, mean, standard deviation, skewness; for categories a bar chart. With several: correlation matrix, scatter plot, heat map. For text: <b>word cloud</b>, frequency, co-occurrence.</p>
<div class="compare">
<div><h4>Feature selection</h4><p>Which ones are needed? Fewer features mean less noise, faster training. It is a matter of ranking: statistical score, correlation, dimension reduction.</p></div>
<div><h4>Feature engineering</h4><p>Making better ones: logarithm of sales, debt/EBITDA from two columns, <b>one-hot encoding</b>: a separate 0–1 column for each category.</p></div>
</div>
<h3>Which words are to be kept?</h3>
<table class="t"><tr><th>Method</th><th>What does it do?</th></tr>
<tr><td><b>Document frequency (DF)</b></td><td>drops what appears in almost every document or in almost none</td></tr>
<tr><td><b>Chi-square test</b></td><td>which word is typical of one of the classes?</td></tr>
<tr><td><b>Mutual information (MI)</b></td><td>0 if the word appears in every class in the same way; approaches 1 if only in one</td></tr>
<tr><td><b>TF-IDF</b></td><td>weights the frequency by rarity</td></tr></table>
<viz tfidf>
<p><b>Text feature engineering:</b> numbers by their length (4 digits: probably a year), n-grams (“not_improved”), name entity recognition (“Apple” is a company here), parts of speech.</p>`],
      ['bd-eval', 'Evaluation', 'Training, evaluation, tuning', T`
<h3>Before training</h3>
<p>With labelled data we divide the sample into three: usually about 60% for training, 20% for validation and tuning, 20% for the test. Unsupervised learning does not need this. The choice of method depends on whether there are labels, on the type of data (numbers: trees; text: SVM, generalised linear models; images: neural network), and on their size. If one class is rare (<b>class imbalance</b>), it is oversampled, or the majority undersampled, but only in the training data.</p>
<h3>Confusion matrix and ROC curve</h3>
<viz roc>
<div class="fgrid">
<div class="fcard"><span class="flabel">Precision: when false alarms are expensive</span>$$P = \frac{TP}{TP + FP}$$</div>
<div class="fcard"><span class="flabel">Recall: when misses are expensive</span>$$R = \frac{TP}{TP + FN}$$</div>
<div class="fcard"><span class="flabel">Continuous target</span>$$\small RMSE = \sqrt{\frac{\sum(\hat y_i - y_i)^2}{n}}$$</div>
</div>
<viz cost>
<viz meas>
<h3>Tuning</h3>
<table class="t"><tr><th>Tool</th><th>What for?</th></tr>
<tr><td><b>Fitting curve</b></td><td>training and validation error as a function of a hyperparameter: slight regularisation → variance error, heavy → bias error</td></tr>
<tr><td><b>Grid search</b></td><td>tries every combination of the hyperparameters</td></tr>
<tr><td><b>Ceiling analysis</b></td><td>in a chain of models: which part should be improved? Give one part perfect input, and see how much the whole gets better.</td></tr></table>`],
      ['bd-prac', 'In practice', 'How is it done in practice? Sentiment of quarterly reports', T`
<ol class="steps">
<li><b>Question</b><span class="who">portfolio manager</span><p>“Is it worth selling if a report sounds gloomier than the figures?”</p></li>
<li><b>Data</b><span class="who">data engineer</span><p>18,000 reports of ten years, from the company websites. 700 appear twice.</p></li>
<li><b>Labels</b><span class="who">three analysts</span><p>Mark 2,000 sentences as positive, neutral, negative. They only agree on 81% of them. The rest are discussed.</p></li>
<li><b>Cleaning</b><p>“Liability” counts as negative in everyday language, but in accounting it is neutral. A specialised financial word list is needed.</p></li>
<li><b>Tokens</b><p>From 41,000 different tokens 1,900 are left after selection. Bigrams are kept because of “not_expect”.</p></li>
<li><b>Model</b><p>SVM: precision 74%, recall 69%, F1 0.71.</p></li>
<li><b>Ceiling analysis</b><p>With perfect labels it would be 0.83, with a better model at most 0.75. They spend money on labelling.</p></li>
<li><b>Answer</b><p>“There is an effect for two days, 0.4% on average. After trading costs 0.1% is left: only worth it if we want to sell anyway.”</p></li>
</ol>`],
    ],
    deals: {
      flow: { w: 760, h: 200, aria: 'Steps of a project', nodes: { A: { x: 75, y: 60, label: 'Concept', sub: 'what for?', kind: 'me', w: 118 }, B: { x: 228, y: 60, label: 'Collection', sub: 'from where?', kind: 'bank', w: 118 }, C: { x: 381, y: 60, label: 'Preparation', sub: 'cleaning', kind: 'bank', w: 118 }, D: { x: 534, y: 60, label: 'Exploration', sub: 'features', kind: 'bank', w: 118 }, E: { x: 687, y: 60, label: 'Training', sub: 'evaluation', kind: 'me', w: 118 } }, edges: [{ from: 'A', to: 'B', color: 'c1' }, { from: 'B', to: 'C', color: 'c1' }, { from: 'C', to: 'D', color: 'c1' }, { from: 'D', to: 'E', color: 'c1' }], caption: 'If the evaluation is poor, we go back to any of the earlier steps. Most time is spent on the third.' },
    },
    viz: { scale: vizScale, text: vizText, tfidf: vizTfidf, roc: vizRoc, cost: vizCost, meas: vizMeas },
    qa: [
      ['What are the steps of a data project with structured data?', 'First we clarify the task: what the output is and who will use it. Then come data collection from internal and external sources, preparation and wrangling (removing errors, transformation, scaling), exploration with feature selection and engineering, finally model training with evaluation and tuning. The steps are iterative: depending on the result we may go back to any of them.', ['concept', 'collection', 'preparation', 'exploration', 'training, iterative']],
      ['Compare normalisation and standardisation.', 'Normalisation maps the values between 0 and 1 with the help of the minimum and the maximum. It assumes nothing about the distribution, but it is sensitive to outliers, because an extreme value determines the scale. Standardisation subtracts the mean and divides by the standard deviation. It is less sensitive to outliers, but its interpretation assumes a normal distribution. Both are needed for methods based on distance or on weighting, such as SVM and neural networks.', ['0 to 1, sensitive', 'mean 0, st. dev. 1', 'SVM, neural network']],
      ['How does text become a table?', 'After cleansing (HTML tags, punctuation, numbers, spaces) the text is normalised: lowercase, removal of stop words, stemming or lemmatisation. Then it is split into tokens, and we collect them in a bag of words without their order. In the document term matrix every row is a document, every column a token, the value is the number of occurrences. If order is important, n-grams are used.', ['cleansing', 'normalisation', 'tokens, bag of words', 'matrix']],
      ['Why is accuracy misleading for rare events?', 'If only 1% of cases belong to the positive class, a model that always says “no” is 99% accurate, although it finds nothing. In this case precision, which measures the justification of the alarms, and recall, which measures the proportion of cases found, or their harmonic mean, F1, are more suitable. The choice depends on which error is more expensive.', ['class imbalance', 'precision, recall, F1', 'price of errors']],
      ['What does the ROC curve and the AUC show?', 'The ROC curve plots the true positive rate against the false positive rate for every possible threshold. A lower threshold gives more hits, but more false alarms as well. The area under the curve (AUC) is 0.5 for random guessing and 1 for perfect separation, so it measures the quality of the model independently of the threshold. The more convex the curve, the better.', ['all thresholds', '0.5 to 1', 'independent of the threshold']],
    ],
    probs: [
      ['Confusion matrix', 'Of 500 loans 60 defaulted. The model gave 80 alarms, 45 of which were justified. Precision, recall, F1, accuracy, false positive rate?', [
        ['The matrix', T`$$TP = 45,\ FP = 35,\ FN = 15,\ TN = 405$$`],
        ['Precision and recall', T`$$\frac{45}{80} = 56.3\%,\qquad\frac{45}{60} = 75\%$$`],
        ['F1', T`$$\frac{2\cdot 0.5625\cdot 0.75}{1.3125} = 0.643$$`],
        ['Accuracy', T`$$\frac{450}{500} = 90\%$$ Always saying “repays” would be 88%.`],
        ['False positive rate', T`$$\frac{35}{440} = 8.0\%$$`]]],
      ['Scaling', 'Ages of customers: 20, 30, 40, 50, 60. Normalised and standardised value of 50?', [
        ['Normalised', T`$$\frac{50 - 20}{60 - 20} = 0.75$$`],
        ['Standard deviation', T`$$s = \sqrt{\frac{1000}{4}} = 15.8$$`],
        ['Standardised', T`$$\frac{50 - 40}{15.8} = 0.63$$`]]],
      ['TF-IDF', 'In a report of 2,000 words “covenant” appears 8 times. It is in 50 of 5,000 reports. “Company” appears 40 times, and is in 4,900 reports. Which one is more characteristic?', [
        ['Covenant', T`$$\frac{8}{2000}\cdot\ln\frac{5000}{50} = 0.004\cdot 4.605 = 0.0184$$`],
        ['Company', T`$$0.02\cdot\ln\frac{5000}{4900} = 0.02\cdot 0.0202 = 0.0004$$`],
        ['Conclusion', '“Covenant” by far, although it appears five times less often.']]],
      ['Comparing two models by RMSE', 'Forecast errors of A on four test data: 1, −2, 1, 2. Those of B: 0, 0, 0, 4.', [
        ['A', T`$$\sqrt{\frac{1 + 4 + 1 + 4}{4}} = 1.58$$`],
        ['B', T`$$\sqrt{\frac{16}{4}} = 2.00$$`],
        ['Lesson', 'The average absolute error of B is smaller (1.0 against 1.5), but RMSE punishes the single large error.']]],
      ['Bigrams', 'Make bigrams from “we do not expect losses”, and explain why this is better than the bag of words with stop words removed.', [
        ['Bigrams', 'we_do, do_not, not_expect, expect_losses.'],
        ['Bag of words', 'After removing we, do, not: expect, losses. It sounds gloomy.'],
        ['Difference', '“not_expect” preserved the meaning.']]],
    ],
    vignette: '<p><b>Case.</b> Mara Lund’s team predicts from the text of annual reports whether a company will restate its accounts. The test set contains 1,000 reports; 50 companies really restated. The model raised 70 alarms, of which 35 were right.</p><p>During preparation the team removed HTML tags, replaced percent signs with /percentSign/, and reduced “restated”, “restating” to “restat”. A colleague proposes a perfect-looking alternative: “a model that always says no is 95% accurate”.</p>',
    mcq: [
      ['Precision of the model:', ['35%', '50%', '70%'], 1, '35/70.'],
      ['Recall:', ['50%', '65%', '70%'], 2, '35/50.'],
      ['F1:', ['0.58', '0.60', '0.65'], 0, '2·0.5·0.7/1.2 = 0.583.'],
      ['Accuracy:', ['93.5%', '95.0%', '96.5%'], 1, 'FP = 35, FN = 15: 950/1000.'],
      ['The colleague’s model has a recall of:', ['0%', '5%', '95%'], 0, 'It finds nothing.'],
      ['Reducing “restated” to “restat” is:', ['lemmatisation', 'stemming', 'tokenisation'], 1, 'Not a real word: stemming.'],
      ['If missing a restatement is much more expensive than a false alarm, the threshold should be:', ['lowered', 'raised', 'left alone'], 0, 'More alarms, higher recall.'],
      ['In the document term matrix a row is:', ['a document', 'a token', 'a sentence'], 0, 'Each row belongs to a text, each column to a token; the cell contains the number of occurrences.'],
      ['A token has a mutual information of 0. This token:', ['appears similarly in every class', 'appears only in one class', 'does not appear'], 0, 'Does not distinguish.'],
      ['Which scaling is more sensitive to outliers?', ['normalisation', 'standardisation', 'equally'], 0, 'Uses the extremes.'],
      ['Creating a 0–1 column for each sector is:', ['feature selection', 'one-hot encoding', 'winsorisation'], 1, 'Feature engineering.'],
      ['AUC of model A is 0.86, of B 0.50. Model B:', ['is better', 'is like a coin toss', 'always errs'], 1, 'The curve then lies on the diagonal: true and false alarms increase equally, as if one were guessing.'],
    ],
    sum: {
      formulas: [['scale from 0 to 1', T`$\dfrac{x - x_{min}}{x_{max} - x_{min}}$`, 'outliers'], ['in standard deviations', T`$\dfrac{x - \bar x}{s}$`, 'normal distribution'], ['characteristic word', T`$TF\cdot\ln(1/DF)$`, 'zero if it is everywhere'], ['justified alarms', T`$P = \dfrac{TP}{TP + FP}$`, 'false alarm expensive'], ['found cases', T`$R = \dfrac{TP}{TP + FN}$`, 'miss expensive'], ['both', T`$F1 = \dfrac{2PR}{P + R}$`, 'rare class'], ['continuous target', T`$RMSE$`, 'punishes large errors']],
      mistakes: [['High accuracy = good model.', 'Not with a rare class.'], ['Trimming = winsorising.', 'Deleting or replacing.'], ['Removing stop words before making n-grams.', 'They are needed there.'], ['Oversampling in the test data.', 'Only in training.']],
      terms: [['bag of words', 'tokens without order'], ['stemming', 'cutting a word back to its stem'], ['lemmatisation', 'returning to the dictionary form'], ['one-hot encoding', '0–1 columns from categories'], ['grid search', 'trying all combinations of hyperparameters'], ['ceiling analysis', 'which part of the chain is worth improving']],
      goals: [['Steps of a data analysis project', '<a href="#bd-steps">Part 1</a>, T1'], ['Preparing and wrangling data and text', '<a href="#bd-prep">Part 2</a>, T2–T3, P2'], ['Exploration, features, text features', '<a href="#bd-feat">Part 3</a>, P3, P5'], ['Training and evaluating the fit', '<a href="#bd-eval">Part 4</a>, T4–T5, P1, P4']],
      note: 'The same in 2026 and in 2027. The methods themselves: <a href="#/cfa2q/ml">Machine Learning</a>.',
    },
    defs: { TP: ['True positives', 'Justified alarms.'], FP: ['False positives', 'False alarms, Type I error.'], FN: ['False negatives', 'Missed cases, Type II error.'], TN: ['True negatives', ''], P: ['Precision', 'TP / (TP + FP).'], R: ['Recall', 'TP / (TP + FN), also called sensitivity.'], F1: ['F1 score', 'Harmonic mean of precision and recall.'], TF: ['Term frequency', ''], IDF: ['Inverse document frequency', 'ln(1/DF).'], DF: ['Document frequency', 'Share of documents containing the word.'], RM: ['Root mean squared error', ''], x: ['Value of the feature', ''], s: ['Standard deviation', ''] },
    symbols: [['TP', 'TP'], ['FP', 'FP'], ['FN', 'FN'], ['TN', 'TN'], ['F1', 'F1'], ['TF', 'TF'], ['IDF', 'IDF'], ['DF', 'DF'], ['RMSE', 'RM']],
    terms: [['API', 'Interface through which programs exchange data.'], ['regular expression', 'Pattern describing a piece of text to be searched for.'], ['stop words', 'Frequent words with little meaning: the, is, and.'], ['restate', 'Correct and republish earlier accounts.'], ['heat map', 'Table in which colour shows the size of the values.'], ['harmonic mean', 'Reciprocal of the average of reciprocals; stays close to the smaller number.'], ['covenant', 'Condition in a loan agreement that the borrower must keep.']],
  });
})();
