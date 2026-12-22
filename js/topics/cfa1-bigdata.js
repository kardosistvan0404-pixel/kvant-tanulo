/* CFA Level I · Quantitative Methods · Reading 11: Introduction to Big Data Techniques
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, big, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, bars, table, rng, normal, button } = KT.tools;

  // least squares polynomial in a Legendre basis on [-1, 1]
  const basis = (x, d) => { const p = [1, x]; for (let k = 1; k < d; k++) p.push(((2 * k + 1) * x * p[k] - k * p[k - 1]) / (k + 1)); return p.slice(0, d + 1); };
  const fit = (X, Y, d) => { const m = d + 1, A = Array.from({ length: m }, () => Array(m + 1).fill(0)); X.forEach((x, i) => { const b = basis(x, d); for (let r = 0; r < m; r++) { for (let c = 0; c < m; c++) A[r][c] += b[r] * b[c]; A[r][m] += b[r] * Y[i]; } });
    for (let c = 0; c < m; c++) { let q = c; for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[q][c])) q = r; [A[c], A[q]] = [A[q], A[c]]; for (let r = 0; r < m; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let j = c; j <= m; j++) A[r][j] -= k * A[c][j]; } }
    const w = A.map((r, i) => r[m] / r[i]); return x => basis(x, d).reduce((s, b, i) => s + b * w[i], 0); };
  const TRUE = x => 4 + 2.2 * x - 3 * x * x + 1.2 * x * x * x, g0 = rng(17), N = 12, TX = linspace(-1, 1, N - 1), TY = TX.map(x => TRUE(x) + 0.75 * normal(g0)), VX = linspace(-0.92, 0.92, 19), VY = VX.map(x => TRUE(x) + 0.75 * normal(g0));
  const rmse = (h, X, Y) => Math.sqrt(X.reduce((s, x, i) => s + (Y[i] - h(x)) ** 2, 0) / X.length), ERR = Array.from({ length: 10 }, (_, i) => { const h = fit(TX, TY, i + 1); return [i + 1, rmse(h, TX, TY), rmse(h, VX, VY)]; });
  function vizFit(root) {
    const f = frame(root, 'Too simple, just right, too clever', 'The model learns from the blue points only. The amber points are new data. The slider sets the complexity of the model.');
    const d = slider(f.ctr, { label: 'Complexity (degree of the curve)', min: 1, max: 10, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const D = d.value, h = fit(TX, TY, D), a = document.createElement('div'), b = document.createElement('div'), e = ERR[D - 1], best = ERR.reduce((p, q) => q[2] < p[2] ? q : p);
      f.plot.innerHTML = ''; f.plot.append(a, b);
      draw(a, { height: 300, autoFit: false, x: { domain: [-1.05, 1.05], label: 'Input', format: an, ticks: 8 }, y: { domain: [-4, 8], label: 'Output', format: an }, legend: [{ label: 'Training data', color: C1 }, { label: 'New data', color: C4 }, { label: 'What the model learned', color: C3 }], series: [{ type: 'line', data: linspace(-1, 1, 200).map(x => [x, h(x)]), color: C3, width: 3, hover: false }, { type: 'points', data: VX.map((x, i) => [x, VY[i]]), color: C4, r: 4 }, { type: 'points', data: TX.map((x, i) => [x, TY[i]]), color: C1, r: 6 }] });
      const mx = Math.min(4, Math.max(...ERR.map(q => q[2]))) * 1.1;
      draw(b, { height: 230, autoFit: false, x: { domain: [0.5, 10.5], label: 'Complexity', format: n0, ticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }, y: { domain: [0, mx], label: 'Average error', format: an, ticks: 5 }, legend: [{ label: 'Error on the training data', color: C1 }, { label: 'Error on new data', color: C4 }], series: [{ type: 'line', data: ERR.map(q => [q[0], q[1]]), color: C1, width: 2.5 }, { type: 'line', data: ERR.map(q => [q[0], Math.min(q[2], 4)]), color: C4, width: 2.5 }, { type: 'vline', value: D }] });
      f.out.innerHTML = `<span>Error on training data: <b>${n2(e[1])}</b></span><span>Error on new data: <b>${n2(e[2])}</b></span>`;
      explain(f.calc, [
        ['The error on the training data gets smaller with every step of complexity:', T`${ERR.map(q => F(q[1])).join(',\\ ')}`],
        ['The error on new data falls first, then it rises:', T`${ERR.map(q => F(q[2])).join(',\\ ')}`],
        [e[2] < best[2] * 1.1 ? 'The model is close to the best complexity.' : D < best[0] ? 'This model is probably too simple (underfitting): it treats real structure as noise.' : 'This model is too complex (overfitting): it has learned the noise of the training data as if it were structure.', null],
        ['The best complexity on new data here:', T`\text{degree } ${best[0]}, \quad \text{error } ${F(best[2])}`],
      ]);
    }
    upd();
  }

  const g1 = rng(41), PTS = [[3, 8, 0.8], [8, 3, 0.9], [10, 9, 1]].flatMap(([a, b, s]) => Array.from({ length: 22 }, () => [a + s * normal(g1) * 1.1, b + s * normal(g1)])), COL = [C1, C2, C3, C4, C5], ST = [[2, 4], [12, 4], [7, 12], [5, 6], [13, 12]];
  function vizClu(root) {
    const f = frame(root, 'Unsupervised learning: finding groups without labels', '66 shares by valuation and momentum. Nobody told the computer which group they belong to.');
    const k = slider(f.ctr, { label: 'Number of groups', min: 1, max: 5, step: 1, value: 3, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Learning steps', min: 0, max: 8, step: 1, value: 0, format: n0 }, upd);
    function run(K, S) { let c = ST.slice(0, K).map(p => [...p]), a; const as = () => PTS.map(p => { let b = 0, m = 1e9; c.forEach((q, i) => { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < m) { m = d; b = i; } }); return b; }); a = as(); for (let t = 0; t < S; t++) { c = c.map((q, i) => { const m = PTS.filter((_, j) => a[j] === i); return m.length ? [m.reduce((u, p) => u + p[0], 0) / m.length, m.reduce((u, p) => u + p[1], 0) / m.length] : q; }); a = as(); } return { c, a, e: Math.sqrt(PTS.reduce((u, p, j) => u + (p[0] - c[a[j]][0]) ** 2 + (p[1] - c[a[j]][1]) ** 2, 0) / PTS.length) }; }
    function upd() {
      const r = run(k.value, s.value), r2 = run(k.value, s.value + 1);
      draw(f.plot, { height: 340, autoFit: false, x: { domain: [0, 14], label: 'Valuation score', format: an, ticks: 8 }, y: { domain: [0, 13], label: 'Momentum score', format: an }, series: [...r.c.map((_, i) => ({ type: 'points', data: PTS.filter((p, j) => r.a[j] === i), color: COL[i], r: 5, name: 'Group ' + (i + 1) })), ...r.c.map((q, i) => ({ type: 'points', data: [q], color: COL[i], r: 13, opacity: 0.45, name: 'Centre ' + (i + 1) }))] });
      f.out.innerHTML = `<span>Members: <b>${r.c.map((_, i) => r.a.filter(v => v === i).length).join(' / ')}</b></span><span>Average distance from the centre: <b>${n2(r.e)}</b></span>`;
      explain(f.calc, [
        ['Each share belongs to the nearest centre (large pale circle). Then each centre moves to the middle of its own group. These two steps are repeated.', null],
        ['Average distance from the centres now and after one more step:', T`${F(r.e)} \;\to\; ${F(r2.e)}`],
        [Math.abs(r.e - r2.e) < 1e-9 ? 'Nothing changes any more: the learning is finished.' : 'The groups are still changing. Increase the number of steps.', null],
        ['The computer finds the groups, but it does not say what they mean. The analyst has to give them a name, and also has to choose their number.', null],
      ]);
    }
    upd();
  }

  const POS = ['record', 'growth', 'strong', 'improved', 'confident'], NEG = ['decline', 'uncertain', 'impairment', 'weak', 'litigation'];
  const TXT = [['Company A, letter to shareholders', 'This was a record year with strong growth in all regions. Margins improved and we are confident about the next year, although demand in one market remains uncertain.'], ['Company B, letter to shareholders', 'Results reflect a decline in orders and an impairment of goodwill. The outlook is uncertain. Our service business improved, but weak prices and pending litigation will affect next year.'], ['Company C, letter to shareholders', 'We do not see growth. Nothing about the last quarter was strong, and calling the outlook confident would be wrong.']];
  function vizTxt(root) {
    const f = frame(root, 'Counting words: a simple text analysis', 'Positive words are green, negative words pink. The score is their balance.');
    const k = slider(f.ctr, { label: 'Text', min: 0, max: 2, step: 1, value: 0, format: v => TXT[v][0] }, upd);
    function upd() {
      const t = TXT[k.value][1], w = t.toLowerCase().match(/[a-z]+/g), p = w.filter(x => POS.includes(x)).length, n = w.filter(x => NEG.includes(x)).length, s = (p - n) / (p + n);
      f.plot.innerHTML = `<p style="font-size:18px;line-height:1.8;padding:8px 4px">${t.replace(/[A-Za-z]+/g, x => { const y = x.toLowerCase(); return POS.includes(y) ? `<b style="color:${C3}">${x}</b>` : NEG.includes(y) ? `<b style="color:${C2}">${x}</b>` : x; })}</p>` + bars([{ label: 'Positive words', w: p * 16, color: C3, text: String(p) }, { label: 'Negative words', w: n * 16, color: C2, text: String(n) }]);
      f.out.innerHTML = `<span>Words: <b>${w.length}</b></span><span>Sentiment score: <b>${n2(s)}</b></span>`;
      explain(f.calc, [
        ['The score lies between −1 (only negative words) and +1 (only positive words):', T`\frac{${p} - ${n}}{${p} + ${n}} = ${F(s)}`],
        [k.value === 2 ? 'The score is as positive as it can be, and it is completely wrong. Word counting does not understand “do not”, “nothing” or “would be wrong”. Natural language processing tries to understand whole sentences.' : 'For this text the score agrees with what a reader would feel. Look at Company C as well.', null],
      ]);
    }
    upd();
  }

  function vizAlgo(root) {
    const f = frame(root, 'Splitting a large order', 'We have to buy 400,000 shares today. In one piece we push the price up. In many small pieces the price may run away.');
    const n = slider(f.ctr, { label: 'Number of pieces', min: 1, max: 60, step: 1, value: 1, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0.5, max: 3, step: 0.5, value: 1, format: x => n1(x) + '×' }, upd);
    const im = x => 90 / Math.sqrt(x), ti = (x, V) => 5 * V * Math.sqrt(x - 1);
    function upd() {
      const X = n.value, V = v.value, tot = x => im(x) + ti(x, V), xs = linspace(1, 60, 118); let b = 1; for (let i = 2; i <= 60; i++) if (tot(i) < tot(b)) b = i;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 60], label: 'Number of pieces', format: an, ticks: 7 }, y: { domain: [0, 100], label: 'Cost in basis points', format: an }, legend: [{ label: 'Price impact', color: C2 }, { label: 'Risk of waiting', color: C1 }, { label: 'Together', color: C3 }],
        series: [{ type: 'line', data: xs.map(x => [x, im(x)]), color: C2, width: 2, name: 'Price impact' }, { type: 'line', data: xs.map(x => [x, ti(x, V)]), color: C1, width: 2, name: 'Risk of waiting' }, { type: 'line', data: xs.map(x => [x, tot(x)]), color: C3, width: 3, name: 'Together' }, { type: 'points', data: [[X, tot(X)]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Together: <b>${n1(tot(X))} basis points</b></span><span>Best number of pieces: <b>${b}</b></span>`;
      explain(f.calc, [
        ['Each piece contains this many shares:', T`\frac{400{,}000}{${X}} = ${KT.tools.bigTex(400000 / X)}`],
        ['In this simple model the impact falls with the square root of the number of pieces:', T`\frac{90}{\sqrt{${X}}} = ${F(im(X), 1)}`],
        ['The risk of waiting grows with the time needed:', T`5\cdot ${F(V, 1)}\cdot\sqrt{${X} - 1} = ${F(ti(X, V), 1)}`],
        ['The algorithm looks for the lowest sum and recalculates it during the day from live prices and volumes. The numbers here are only an illustration.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1/bigdata',
    kicker: 'CFA Level I · Quantitative Methods · Reading 11',
    title: 'Introduction to Big Data Techniques',
    lead: 'A satellite counts the cars in front of a shopping centre. A program reads ten thousand annual reports in a night. An algorithm buys a million shares without anyone noticing. This chapter is about what these techniques are, how machines learn from data, and where they fool us. There is little to calculate, but many concepts have to be told apart precisely.',
    tex: T`\htmlClass{c-beta}{\text{Volume}} \cdot \htmlClass{c-prem}{\text{Velocity}} \cdot \text{Variety}`,
    legend: [['c-beta', 'how much data'], ['c-prem', 'how fast it arrives']],
    story: [
      ['bd-data', '<g fill="none" stroke="currentColor" stroke-width="3"><ellipse cx="60" cy="12" rx="30" ry="7"/><path d="M30 12 V50 C30 60 90 60 90 50 V12"/><path d="M30 31 C30 41 90 41 90 31" stroke="var(--hero-accent)"/></g>', 'Big Data', 'Three Vs and new sources'],
      ['bd-ml', '<g fill="currentColor"><circle cx="20" cy="16" r="6"/><circle cx="20" cy="46" r="6"/><circle cx="60" cy="8" r="6"/><circle cx="60" cy="54" r="6"/></g><circle cx="60" cy="31" r="6" fill="var(--hero-accent)"/><circle cx="100" cy="31" r="7" fill="var(--hero-accent)"/><path d="M20 16 L60 8 L100 31 L60 54 L20 46 L60 31 L20 16 M60 31 H100" stroke="currentColor" stroke-width="1.5" fill="none"/>', 'Machine learning', 'With or without labels'],
      ['bd-fit', '<path d="M8 50 C14 0 24 64 36 30 C46 4 52 62 64 26 C74 2 84 60 94 24 L112 10" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><g fill="currentColor"><circle cx="20" cy="38" r="4"/><circle cx="50" cy="30" r="4"/><circle cx="80" cy="28" r="4"/><circle cx="106" cy="14" r="4"/></g>', 'Overfitting', 'Learning the noise'],
      ['bd-app', '<rect x="14" y="8" width="52" height="46" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 20 H56 M24 31 H56 M24 42 H44" stroke="currentColor" stroke-width="3"/><path d="M78 46 L90 30 L98 38 L112 14" stroke="var(--hero-accent)" stroke-width="3.5" fill="none"/>', 'Applications', 'Text, risk, trading'],
    ],
    secs: [
      ['bd-theory', 'Theory', 'Theory: from rules to learning', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Fintech</b><p>Technology applied to financial services, and also the companies that develop it.</p></div>
<div><b>Big Data</b><p>All the potentially useful information produced in the economy, from traditional and new sources, in enormous amounts and in many forms.</p></div>
<div><b>Alternative data</b><p>Data from non-traditional sources: posts, card payments, sensors, satellite pictures.</p></div>
<div><b>Data science</b><p>The methods for extracting information from data: processing and visualization.</p></div>
<div><b>Artificial intelligence</b><i>AI</i><p>Computer systems that imitate human thinking.</p></div>
<div><b>Machine learning</b><i>ML</i><p>A part of AI: the algorithm finds the relationships in the data itself, instead of following rules written by people.</p></div>
<div><b>Algorithm</b><p>A precise sequence of steps that a computer carries out.</p></div>
<div><b>Neural network</b><p>A model that passes information through layers of simple connected units, inspired by the brain.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The expression “machine learning” was made popular by <b>Arthur Samuel</b> in 1959. His program learned to play draughts by playing against itself, and in the end it beat its creator. The first simple neural network, the perceptron, was built by <b>Frank Rosenblatt</b> in 1958. The ideas are old. What changed around 2010 was that there was finally enough data and cheap computing power. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: turning the question round</h3>
<p>A traditional analyst starts with a theory, writes down a model with assumptions about distributions, and estimates a few parameters. Machine learning starts from the data. It is given examples and looks for whatever pattern predicts well, <b>without assuming a probability distribution</b>. This makes it flexible. It is also the source of its greatest weakness: with enough freedom it will find patterns even in pure noise.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The data are good.</b> Errors, gaps, outliers and one-sided samples do not disappear because there is a lot of data. A million records from users of one app describe the users of that app.</p>
<p><b>2. The future resembles the training data.</b> A model that has learned only from calm years knows nothing about a crisis.</p>
<p><b>3. The test data have not been used before.</b> Whoever looks at the test result, changes the model and tests again has turned the test data into training data.</p>
<p><b>4. We are allowed to use the data.</b> Privacy, copyright and inside information set limits, however useful the data would be.</p>
</div>`],
      ['bd-data', 'Big Data', 'What makes data “big”?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Volume</span><p>The amount. From megabytes and gigabytes we have arrived at terabytes (1,000 gigabytes) and petabytes (1,000 terabytes).</p></div>
<div class="fcard"><span class="flabel">Velocity</span><p>The speed of arrival. <b>Low latency</b>: almost no delay, such as live share prices. <b>High latency</b>: periodic or delayed, such as quarterly GDP.</p></div>
<div class="fcard"><span class="flabel">Variety</span><p>The form. <b>Structured</b>: tables, databases. <b>Semi-structured</b>: web page code, photos. <b>Unstructured</b>: video, voice, free text.</p></div>
</div>
<h3>Where does it come from?</h3>
<table class="t"><tr><th>Source</th><th>Examples</th><th>What can an analyst use it for?</th></tr>
<tr><td><b>Traditional</b></td><td>market prices, financial statements, official statistics</td><td>valuation, risk models</td></tr>
<tr><td><b>Individuals</b></td><td>posts, reviews, e-mails, website visits</td><td>popularity of a product, mood</td></tr>
<tr><td><b>Businesses</b> (corporate exhaust)</td><td>card payments, scanner data from shops, bank records</td><td>sales estimates before the quarterly report</td></tr>
<tr><td><b>Sensors</b> (Internet of Things)</td><td>smartphones, buildings, vehicles, satellites</td><td>traffic, stocks of oil, harvest</td></tr></table>
<p>“Corporate exhaust” is a by-product: a shop records its sales in order to run the shop, and the data turn out to be useful for something quite different.</p>
<h3>What does a data scientist do with it?</h3>
<deal pipe>
<ol class="steps">
<li><b>Capture</b><p>Collecting the data and turning them into a usable form.</p></li>
<li><b>Curation</b><p>Ensuring quality: finding and correcting bad or missing data.</p></li>
<li><b>Storage</b><p>Saving them so that they can be found again. Live data need a different solution from yearly reports.</p></li>
<li><b>Search</b><p>Finding the information we need in the stored data.</p></li>
<li><b>Transfer</b><p>Moving the data from the source or the store to the analysis.</p></li>
</ol>
<p><b>Visualization</b> makes the result understandable. For structured data this means ordinary charts and tables. For text it may be a <b>word cloud</b>, where the size of a word shows how often it occurs, or a <b>mind map</b>, which shows how ideas are connected.</p>
<div class="box warn"><p><b>Three questions before using a new data set.</b> Is the quality good enough (outliers, gaps, errors)? Is there enough of it for the purpose? Does it represent what we want to know, or only a part of it?</p></div>`],
      ['bd-ml', 'Machine learning', 'How do machines learn?', T`
<table class="t"><tr><th></th><th>Supervised learning</th><th>Unsupervised learning</th></tr>
<tr><td><b>Data</b></td><td>labelled: inputs <i>and</i> right answers</td><td>unlabelled: only inputs</td></tr>
<tr><td><b>Task</b></td><td>learn to predict the output from the inputs</td><td>describe the structure of the data</td></tr>
<tr><td><b>Example</b></td><td>loans of the past, with the information whether they were repaid. Will the new client repay?</td><td>which shares behave alike? Which payments look unusual?</td></tr></table>
<p><b>Deep learning</b> uses <b>neural networks</b> with many layers. The first layers recognize simple patterns (edges in a picture), and later ones build more complex patterns from them (an eye, a face). It can be supervised or unsupervised. Typical uses: recognizing images and speech.</p>
<viz clu>
<h3>Three data sets, three roles</h3>
<deal sets>
<div class="fgrid">
<div class="fcard"><span class="flabel">Training data</span><p>The algorithm looks for the relationships here. Like the exercises in a textbook.</p></div>
<div class="fcard"><span class="flabel">Validation data</span><p>The model is refined and adjusted here. Like a mock exam.</p></div>
<div class="fcard"><span class="flabel">Test data</span><p>Used once, at the end, to measure how well it predicts. The real exam.</p></div>
</div>`],
      ['bd-fit', 'Over- and underfitting', 'Overfitting, underfitting and the black box', T`
<viz fit>
<div class="compare">
<div><b>Underfitting</b><p>The model is too simple. It treats real relationships as noise. The error is large everywhere, on the training data too.</p></div>
<div><b>Overfitting</b><p>The model is too complex. It treats noise as real relationships and “finds” patterns that do not exist. The error is tiny on the training data and large on new data.</p></div>
</div>
<div class="box key"><p><b>How to recognize it:</b> compare the two errors. Both large: underfitting. Small on training and large on new data: overfitting. Both small: a good model.</p></div>
<p>The third danger is the <b>black box</b>. The model gives an answer but cannot say why. In finance this is not just inconvenient. A bank has to explain to a client why a loan was refused, and a portfolio manager has to know whether the model bets on something that has just ceased to exist.</p>`],
      ['bd-app', 'Applications', 'What is it used for in investment management?', T`
<h3>Text analytics and natural language processing</h3>
<p><b>Text analytics</b> analyses unstructured text or voice data by computer, for example by counting words and phrases in company filings. <b>Natural language processing (NLP)</b> goes further: it uses artificial intelligence to interpret human language, including speech recognition and translation.</p>
<viz txt>
<p>Typical uses: checking the messages of employees for breaches of rules, or reading thousands of analysts’ reports to notice small changes in tone. An analyst rarely changes “buy” to “sell”, but the wording becomes cooler much earlier.</p>
<h3>Risk governance</h3>
<p>Regulators require firms to assess their risks and to carry out stress tests. These need huge amounts of quantitative and qualitative data. Machine learning can help to model the risks, to check the quality of the data, and with live data to watch exposures continuously and not only at the end of the day.</p>
<h3>Algorithmic trading</h3>
<p>A computer trades according to rules fixed in advance. It decides about timing, size and the exchange. Two important uses:</p>
<ol class="steps">
<li><b>Executing large orders</b><p>The order is divided into small pieces over time and among exchanges, so that it moves the price as little as possible.</p></li>
<li><b>High-frequency trading</b><p>Uses tiny price differences within the day, in fractions of a second. Low latency is vital here.</p></li>
</ol>
<viz algo>`],
      ['bd-prac', 'In practice', 'How is it done in practice? Predicting sales from card data', T`
<ol class="steps">
<li><b>The question</b><span class="who">portfolio manager</span><p>Can we estimate the sales of a retail chain three weeks before its report?</p></li>
<li><b>Permission</b><span class="who">legal department</span><p>May the supplier sell the data? Are they anonymous? Could they count as inside information?</p></li>
<li><b>Capture and curation</b><span class="who">data engineer</span><p>Card payments of 2 million people. Double entries, returned goods and closed cards are removed.</p></li>
<li><b>Is it representative?</b><span class="who">analyst</span><p>The clients of this bank are younger than the average buyer and never pay in cash. The data have to be weighted.</p></li>
<li><b>Model</b><span class="who">data scientist</span><p>Supervised learning: inputs are the weekly card payments, the output is the reported sales. 40 past quarters are few, so the model must be simple.</p></li>
<li><b>Test</b><span class="who">independent colleague</span><p>On the last 8 quarters, which nobody has touched so far.</p></li>
<li><b>Use</b><span class="who">portfolio manager</span><p>As one opinion among others. The advantage disappears as soon as everyone buys the same data.</p></li>
</ol>
<div class="tiles"><div class="tile"><b>Good data</b><p>beat clever models.</p></div><div class="tile"><b>Untouched test</b><p>or no test at all.</p></div><div class="tile"><b>An explanation</b><p>is part of the result.</p></div></div>`],
    ],
    deals: {
      pipe: { w: 860, h: 150, aria: 'From data source to decision', nodes: { A: { x: 80, y: 55, label: 'Sources', sub: 'people, firms, sensors', w: 145, kind: 'mkt' }, B: { x: 255, y: 55, label: 'Processing', sub: 'five steps', w: 130 }, C: { x: 425, y: 55, label: 'Analysis', sub: 'often AI', w: 125, kind: 'bank' }, D: { x: 600, y: 55, label: 'Visualization', sub: 'charts, word clouds', w: 145 }, E: { x: 775, y: 55, label: 'Decision', sub: 'by people', w: 120, kind: 'me' } }, edges: [{ from: 'A', to: 'B', color: 'c1' }, { from: 'B', to: 'C', color: 'c1' }, { from: 'C', to: 'D', color: 'c1' }, { from: 'D', to: 'E', color: 'c3' }], caption: 'Most of the time is spent in the second box. A model can only be as good as the data that reach it.' },
      sets: { w: 760, h: 165, aria: 'Training, validation and test data', nodes: { A: { x: 110, y: 60, label: 'Training', sub: 'find relationships', w: 165 }, B: { x: 370, y: 60, label: 'Validation', sub: 'refine the model', w: 165, kind: 'bank' }, C: { x: 640, y: 60, label: 'Test', sub: 'measure prediction', w: 165, kind: 'me' } }, edges: [{ from: 'A', to: 'B', color: 'c1', label: 'model' }, { from: 'B', to: 'C', color: 'c3', label: 'final model' }], notes: [{ x: 370, y: 125, text: 'going back and forth is allowed between the first two only' }], caption: 'The three sets must not overlap. With time series the test data should be the latest period, because in reality we also predict the future from the past.' },
    },
    viz: { fit: vizFit, clu: vizClu, txt: vizTxt, algo: vizAlgo },
    qa: [
      ['What are the three main characteristics of Big Data?', '<b>Volume</b> is the amount of data, which has grown from megabytes to terabytes and petabytes. <b>Velocity</b> is the speed at which data are generated and communicated: real-time data have low latency, periodic data have high latency. <b>Variety</b> is the range of forms: structured data such as tables, semi-structured data such as web page code, and unstructured data such as video or free text. Together they explain why traditional tools are not enough. Quality is a separate question: large data sets can also be wrong or one-sided.', ['volume', 'velocity and latency', 'variety and structure', 'quality is separate']],
      ['Compare supervised, unsupervised and deep learning.', 'In <b>supervised</b> learning the data are labelled: the algorithm sees inputs together with the right outputs, learns the relationship and applies it to new inputs. Example: predicting loan defaults. In <b>unsupervised</b> learning there are no labels, and the algorithm describes the structure of the data, for example by forming groups of similar shares. <b>Deep learning</b> is not a third type of the same kind but a technique: neural networks with many layers that build complex patterns from simple ones. It can be used in both ways, for example to recognize images and speech.', ['labels or no labels', 'prediction against structure', 'layers of neural networks', 'deep learning can be either']],
      ['What are overfitting and underfitting, and how can we protect ourselves?', 'An overfitted model is too complex: it treats noise as true structure, so it is excellent on the training data and poor on new data. An underfitted model is too simple: it treats true structure as noise, so it is poor on both. Protection begins with dividing the data: training for learning, validation for refining, test for the final judgement. The complexity is chosen where the error on the validation data is smallest. More data, simpler models and an economic explanation of the relationships also help.', ['noise as structure', 'structure as noise', 'three data sets', 'compare the two errors']],
      ['What is meant by the “black box” problem, and why is it important in finance?', 'Some models, deep neural networks above all, produce results whose reasons cannot be understood from outside. In finance decisions have to be justified: to clients, to regulators and to the firm’s own risk management. If we do not know what a strategy is based on, we do not notice when the basis disappears. The model may also have learned something we would never accept, such as discrimination against a group of clients. Possible answers are simpler models, tools that show the influence of each input, and human control.', ['results without reasons', 'duty to explain', 'hidden risks', 'human control']],
      ['Describe three applications of Big Data and data science in investment management.', '<b>Text analytics and natural language processing</b>: evaluating company filings, checking employees’ messages for compliance, noticing changes of tone in research reports. <b>Risk governance</b>: the data needed for stress tests and scenario analysis, watching exposures in real time. <b>Algorithmic trading</b>: splitting large orders to reduce their effect on the price, choosing the exchange, and high-frequency trading, which uses price differences within the day. In all of them the computer does what people cannot do because of the amount or the speed, but the rules and the responsibility remain human.', ['text and language', 'risk monitoring', 'order execution', 'high-frequency trading']],
      ['What are alternative data, and what are their risks?', 'Alternative data come from non-traditional sources: individuals (posts, reviews), businesses (card payments, scanner data, the so-called corporate exhaust) and sensors (the Internet of Things, satellites). They can show developments before official reports do. Their risks: they are often unstructured and full of errors, they usually have a short history, and they represent only a part of the population. There are legal questions too: personal data, the right to use them, and whether they contain inside information. Finally, the advantage gets smaller as more investors buy the same data.', ['three sources', 'earlier information', 'sampling bias', 'legal limits']],
    ],
    probs: [
      ['Which problem does the model have?', 'Average prediction errors of three models. A: training 4.8, new data 5.0. B: training 0.3, new data 6.1. C: training 1.9, new data 2.2. Judge each of them.', [
        ['Model A', 'Both errors are large and similar: underfitting. A more complex model or better inputs are needed.'],
        ['Model B', 'Almost perfect on the training data and the worst on new data: overfitting. It has learned the noise.'],
        ['Model C', 'Both are small and close to each other. This is the one to use, although model B looks far better on the training data.']]],
      ['A sentiment score', 'A program found 18 positive and 6 negative words in this year’s annual report, and 20 positive and 4 negative ones in last year’s. Calculate the score (positive − negative) / (positive + negative) and interpret the change.', [
        ['This year', T`$$\frac{18 - 6}{18 + 6} = 0.50$$`],
        ['Last year', T`$$\frac{20 - 4}{20 + 4} = 0.67$$`],
        ['Interpretation', 'Both reports sound positive, as nearly all do. The information is in the <i>change</i>: the management has become more careful. The next step is to read the passages with the new negative words.']]],
      ['Classify the task', 'Which kind of learning is needed? (a) Estimating the probability of default from the data of 50,000 old loans, of which we know whether they were repaid. (b) Dividing 3,000 funds into groups of similar behaviour. (c) Recognizing full car parks on satellite pictures, using 100,000 pictures labelled “full” or “empty”.', [
        ['(a)', 'Supervised: the right answers are known.'],
        ['(b)', 'Unsupervised: there are no predefined groups. The number and the meaning of the groups are decided by the analyst.'],
        ['(c)', 'Deep learning, and at the same time supervised, because the pictures are labelled.']]],
      ['Data volume', 'An exchange produces 40 gigabytes of price data on each of 250 trading days. How much is this in 10 years? What could be the reason to store it at all?', [
        ['One year', T`$$40\cdot 250 = 10{,}000\ \text{GB} = 10\ \text{TB}$$`],
        ['Ten years', T`$$10\cdot 10 = 100\ \text{TB} = 0.1\ \text{PB}$$`],
        ['The reason', 'Trading algorithms can only be tested on complete, detailed history. For a yearly strategy one closing price per day would be enough: the volume must fit the purpose.']]],
    ],
    mcq: [
      ['Data that arrive with almost no delay have:', ['high latency', 'low latency', 'high variety'], 1, 'Latency is the delay between creation and availability.'],
      ['Which is the best example of unstructured data?', ['A table of daily closing prices', 'The video of a press conference', 'A database of balance sheets'], 1, 'Video has no predefined structure that a program could read directly.'],
      ['“Corporate exhaust” means:', ['data produced as a by-product of a company’s operations', 'the costs of data storage', 'data deleted by companies'], 0, 'For example the scanner data of a supermarket.'],
      ['The network of devices with sensors that communicate with each other is called:', ['neural network', 'Internet of Things', 'deep learning'], 1, 'Smartphones, buildings, vehicles and so on.'],
      ['Correcting errors and filling in missing data belongs to:', ['capture', 'curation', 'transfer'], 1, 'Curation ensures the quality of the data.'],
      ['An algorithm receives data without labels and forms groups of similar bonds. This is:', ['supervised learning', 'unsupervised learning', 'natural language processing'], 1, 'There is no right answer to learn from, only structure to discover.'],
      ['A model has a very small error on the training data and a large one on the test data. It is:', ['overfitted', 'underfitted', 'a black box'], 0, 'It has learned the noise of the training data.'],
      ['An underfitted model:', ['treats noise as true parameters', 'treats true parameters as noise', 'is too complex'], 1, 'It is not complex enough to describe the data.'],
      ['The final predictive ability of a model is measured on the:', ['training data', 'validation data', 'test data'], 2, 'These must not have been used for building or refining the model.'],
      ['Compared with traditional statistical methods, machine learning:', ['makes no assumption about the distribution of the data', 'needs less data', 'always gives results that are easy to explain'], 0, 'It usually needs very large amounts of data, and its results may be difficult to explain.'],
      ['Checking employees’ e-mails for breaches of rules by computer is an application of:', ['algorithmic trading', 'natural language processing', 'the Internet of Things'], 1, 'The program has to interpret human language.'],
      ['A fund uses a program that divides a large order among exchanges and over the day. This is:', ['algorithmic trading', 'risk governance', 'text analytics'], 0, 'Trading according to rules fixed in advance.'],
    ],
    sum: {
      formulas: [
        ['three Vs', 'Volume, Velocity, Variety', 'amount, speed, form'],
        ['data processing', 'capture, curation, storage, search, transfer', 'five steps'],
        ['data units', T`$1\ \text{TB} = 1{,}000\ \text{GB}$, $1\ \text{PB} = 1{,}000\ \text{TB}$`, ''],
        ['three data sets', 'training, validation, test', 'they must not overlap'],
      ],
      mistakes: [['High latency as something fast.', 'Latency is delay. Real-time data have low latency.'], ['Deep learning is always supervised.', 'It can be either.'], ['Overfitting means a model that is too simple.', 'It is too complex. Underfitting is the simple one.'], ['“More data solve every problem.”', 'They do not correct a one-sided sample.']],
      terms: [['fintech', 'technology applied to financial services'], ['Big Data', 'very large and varied data from many sources'], ['alternative data', 'data from non-traditional sources'], ['corporate exhaust', 'data as a by-product of business'], ['Internet of Things', 'connected devices with sensors'], ['latency', 'the delay in communicating data'], ['supervised learning', 'learning from labelled data'], ['unsupervised learning', 'finding structure in unlabelled data'], ['deep learning', 'neural networks with many layers'], ['overfitting', 'learning noise as if it were structure'], ['natural language processing', 'interpreting human language by computer'], ['algorithmic trading', 'computerized trading by fixed rules']],
      goals: [['Describe the aspects of fintech relevant for financial data', '<a href="#bd-theory">Theory</a> and <a href="#bd-data">part 1</a>, T1, T6, P4'], ['Describe Big Data, artificial intelligence and machine learning', '<a href="#bd-data">Parts 1 to 3</a>, T1 to T4, P1, P3'], ['Describe applications in investment management', '<a href="#bd-app">Parts 4 and 5</a>, T5, P2']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. The 2027 curriculum has its own module on data science, which gets a separate chapter. Machine learning returns in detail at Level II.',
    },
    defs: {},
    symbols: [],
    terms: [['latency', 'The delay between the creation of data and their availability.'], ['word cloud', 'A picture in which the size of each word shows how often it occurs.'], ['mind map', 'A diagram that shows the logical connections among ideas.'], ['stress test', 'Examining what would happen to a portfolio or bank in an extreme situation.'], ['price impact', 'The change in price caused by our own order.'], ['inside information', 'Important information that is not public. Trading on it is forbidden.'], ['neural network', 'A model of connected simple units arranged in layers.'], ['basis points', 'One basis point is 0.01%.'], ['momentum', 'The tendency of recent winners to keep winning for some time.'], ['goodwill', 'The amount paid for a company above the fair value of its net assets.'], ['impairment', 'A reduction in the recorded value of an asset.'], ['labelled', 'Labelled data', 'Data that also contain the right answer.'], ['outliers', 'Values far away from all the others.']],
  });
})();
