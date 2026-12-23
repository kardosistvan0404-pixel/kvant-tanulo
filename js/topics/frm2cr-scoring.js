/* FRM Part II · Credit Risk · Credit Scoring and Retail Credit Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function vizCard(root) {
    const f = frame(root, 'A small scorecard', 'Own example with invented points. Starting value 420.');
    const G = [['Home', ['tenant', 'with parents', 'owner'], [0, 12, 38]], ['Years in the job', ['under 1', '1 to 5', 'over 5'], [0, 18, 35]], ['Late payments in 2 years', ['none', 'one', 'several'], [70, 25, 0]], ['Use of credit limits', ['under 30%', '30 to 80%', 'over 80%'], [55, 25, 0]], ['Debt service / income', ['under 25%', '25 to 40%', 'over 40%'], [42, 20, 0]]], sel = [0, 1, 0, 1, 1];
    G.forEach((g, i) => slider(f.ctr, { label: g[0], min: 0, max: 2, step: 1, value: sel[i], format: v => g[1][v] }, v => { sel[i] = typeof v === 'number' ? v : sel[i]; upd(); }));
    const inputs = f.ctr.querySelectorAll('input[type=range]');
    function upd() {
      const p = G.map((g, i) => { const k = inputs[i] ? +inputs[i].value : sel[i]; return [g[0], g[1][k], g[2][k]]; }), S = 420 + p.reduce((a, x) => a + x[2], 0), odds = 30 * 2 ** ((S - 600) / 32), pd = 1 / (1 + odds);
      f.plot.innerHTML = table(['Characteristic', 'Answer', 'Points'], [...p.map(x => [x[0], x[1], String(x[2])]), ['Total with starting value', '', String(S)]], [5]);
      f.out.innerHTML = `<span>Score: <b>${S}</b></span><span>Odds good : bad <b>${n1(odds)} : 1</b></span><span>Default probability: <b>${p1(pd)}</b></span><span>${S >= 580 ? 'Accepted automatically' : S >= 540 ? 'To be examined by a person' : 'Rejected'}</span>`;
      explain(f.calc, [
        ['Calibration: 600 points correspond to 30 : 1, every 32 points double the odds:', T`\text{odds} = 30\cdot 2^{(${S} - 600)/32} = ${F(odds, 1)}`],
        ['Default probability:', T`\frac{1}{1 + ${F(odds, 1)}} = ${P(pd, 1)}`],
        ['The points come from a logistic regression: characteristics are divided into classes, and coefficients converted into handy numbers. Origin, religion or sex must not be used.', null],
      ]);
    }
    upd();
  }

  function vizCut(root) {
    const f = frame(root, 'Where should the cut-off be?', '10,000 applications. Average good customer scores 640, bad one 560 (standard deviation 55).');
    const c = slider(f.ctr, { label: 'Cut-off score', min: 420, max: 760, step: 5, value: 560, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Share of bad customers', min: 0.01, max: 0.3, step: 0.01, value: 0.06, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Profit from a good customer', min: 50, max: 1000, step: 10, value: 300, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Loss from a bad customer', min: 200, max: 8000, step: 100, value: 3000, format: n0 }, upd);
    function upd() {
      const sg = k => 1 - N((k - 640) / 55), sb = k => 1 - N((k - 560) / 55), pr = k => 1e4 * ((1 - b.value) * sg(k) * g.value - b.value * sb(k) * l.value), X = linspace(420, 760, 68), Y = X.map(k => [k, pr(k) / 1e6]), best = Y.reduce((a, q) => (q[1] > a[1] ? q : a)), acc = (1 - b.value) * sg(c.value) + b.value * sb(c.value), bad = b.value * sb(c.value) / acc;
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 150, x: { domain: [420, 760], label: 'Score', format: n0 }, y: { domain: [0, 0.0085], label: 'Frequency', format: n3 }, legend: [{ label: 'good', color: C1 }, { label: 'bad (enlarged to equal area)', color: C2 }], series: [{ type: 'line', data: X.map(k => [k, phi((k - 640) / 55) / 55]), color: C1, width: 3 }, { type: 'line', data: X.map(k => [k, phi((k - 560) / 55) / 55]), color: C2, width: 3 }, { type: 'vline', value: c.value, color: MUTED }] });
      const lo = Math.min(0, ...Y.map(q => q[1])), hi = Math.max(0.05, ...Y.map(q => q[1]));
      draw(f.plot.querySelector('.b'), { height: 150, x: { domain: [420, 760], label: 'Cut-off', format: n0 }, y: { domain: [lo * 1.1, hi * 1.1], label: 'Profit (million)', format: n1 }, series: [{ type: 'line', data: Y, color: C4, width: 3 }, { type: 'points', data: [[c.value, pr(c.value) / 1e6]], color: C2, r: 7 }, { type: 'hline', value: 0, color: MUTED }] });
      const v = pr(c.value) / 1e6;
      f.out.innerHTML = `<span>Accepted: <b>${p0(acc)}</b></span><span>Bad among them: <b>${p1(bad)}</b></span><span>Profit: <b>${v < 0 ? '−' : ''}${n2(Math.abs(v))} million</b></span><span>Best cut-off: <b>${n0(best[0])}</b></span>`;
      explain(f.calc, [
        ['Profit:', T`10^4\,\big(${F((1 - b.value) * sg(c.value), 3)}\cdot ${F(g.value, 0)} - ${F(b.value * sb(c.value), 4)}\cdot ${F(l.value, 0)}\big) = ${F(v * 1e6, 0)}`],
        ['The optimum is where the last customer accepted brings exactly zero: odds of good to bad = loss / profit =', T`${F(l.value, 0)}/${F(g.value, 0)} = ${F(l.value / g.value, 1)} : 1`],
        ['Lowest losses are not the goal: whoever accepts nobody has no bad customers either.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Cumulative accuracy profile and accuracy ratio', 'Customers sorted from the lowest to the highest score.');
    const d = slider(f.ctr, { label: 'Separation of good and bad (standard deviations)', min: 0, max: 4, step: 0.05, value: 1.45, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Share of defaults', min: 0.01, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Reject the worst ... of applicants', min: 0, max: 1, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const Z = linspace(-6, 6 + d.value, 200), pts = [[0, 0], ...Z.map(z => { const fb = N(z), fg = N(z - d.value); return [b.value * fb + (1 - b.value) * fg, fb]; }), [1, 1]]; let A = 0; for (let i = 1; i < pts.length; i++) A += (pts[i][0] - pts[i - 1][0]) * (pts[i][1] + pts[i - 1][1]) / 2; const ar = (A - 0.5) / (0.5 * (1 - b.value)), at = q => { for (let i = 1; i < pts.length; i++) if (pts[i][0] >= q) { const [u, v] = pts[i - 1], [w, y] = pts[i]; return w - u < 1e-12 ? y : v + (y - v) * (q - u) / (w - u); } return 1; }, c = at(x.value);
      draw(f.plot, { height: 240, x: { domain: [0, 1], label: 'Share of all customers (worst score first)', format: p0 }, y: { domain: [0, 1.02], label: 'Share of defaults captured', format: p0 }, legend: [{ label: 'model', color: C1 }, { label: 'perfect', color: C4 }, { label: 'random', color: MUTED }], series: [{ type: 'line', data: [[0, 0], [b.value, 1], [1, 1]], color: C4, width: 2 }, { type: 'line', data: [[0, 0], [1, 1]], color: MUTED, width: 2 }, { type: 'line', data: pts, color: C1, width: 3 }, { type: 'points', data: [[x.value, c]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Accuracy ratio: <b>${p0(Math.max(0, ar))}</b></span><span>The worst ${p0(x.value)} contain <b>${p0(c)}</b> of defaults</span><span>AUC: ${n2((ar + 1) / 2)}</span>`;
      explain(f.calc, [
        ['Area between model and diagonal divided by area between perfect curve and diagonal:', T`AR = \frac{${F(A - 0.5, 3)}}{${F(0.5 * (1 - b.value), 3)}} = ${P(ar, 0)}`],
        ['0% = random, 100% = perfect. Relation with the area under the ROC curve:', T`AR = 2\cdot AUC - 1`],
        ['The accuracy ratio only measures ranking, not whether default probabilities are of the right size.', null],
      ]);
    }
    upd();
  }

  function vizRbp(root) {
    const f = frame(root, 'Risk-based pricing', 'Consumer loan. One price for everyone or a price by score?');
    const c = slider(f.ctr, { label: 'Funding and administration costs', min: 0.02, max: 0.1, step: 0.005, value: 0.055, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'LGD', min: 0.2, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Uniform price', min: 0.05, max: 0.25, step: 0.0025, value: 0.095, format: p2 }, upd);
    function upd() {
      const G = [['Very good', 0.005, 0.25], ['Good', 0.015, 0.35], ['Medium', 0.04, 0.25], ['Weak', 0.1, 0.15]], cap = 0.01, R = G.map(([n, p, w]) => { const r = (1 + c.value + cap) / (1 - p * l.value) - 1; return [n, p, w, r, (1 + m.value) * (1 - p * l.value) - 1 - c.value - cap]; });
      f.plot.innerHTML = table(['Class', 'PD', 'Fair price', 'Profit at the uniform price'], R.map(r => [r[0], p1(r[1]), p2(r[3]), h2(r[4])]));
      const avg = R.reduce((a, r) => a + r[2] * r[4], 0), w3 = R.slice(1).reduce((a, r) => a + r[2] * r[4], 0) / 0.75;
      f.out.innerHTML = `<span>Average profit: <b>${h2(avg)}</b></span><span>If the very good ones go to a competitor: <b>${h2(w3)}</b></span>`;
      explain(f.calc, [
        ['Fair price of the medium class (including 1% for capital):', T`\frac{1 + ${F(c.value, 3)} + 0.01}{1 - 0.04\cdot ${F(l.value, 2)}} - 1 = ${P(R[2][3], 2)}`],
        ['A uniform price subsidises weak customers at the expense of good ones. The latter leave (adverse selection), and the average gets worse.', null],
      ]);
    }
    upd();
  }

  function vizDark(root) {
    const f = frame(root, 'The dark side: what if everybody defaults together?', '100,000 consumer loans of 10,000 each.');
    const p = slider(f.ctr, { label: 'PD in a normal year', min: 0.005, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Common factor: PD fluctuates by (standard deviation)', min: 0, max: 0.05, step: 0.0025, value: 0.008, format: p2 }, upd);
    function upd() {
      const id = Math.sqrt(p.value * (1 - p.value) / 1e5), tot = Math.sqrt(id * id + s.value * s.value), hi = p.value + 4 * Math.max(tot, id) + 0.005, lo = Math.max(0, p.value - 4 * tot), X = linspace(lo, hi, 160), top = 1 / tot * 0.399;
      draw(f.plot, { height: 180, x: { domain: [lo, hi], label: 'Loss rate of the year', format: p1 }, y: { domain: [0, top * 1.1], label: 'Density', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, phi((x - p.value) / tot) / tot]), color: s.value > 0 ? C2 : C1, width: 3 }] });
      f.out.innerHTML = `<span>From individual fates: <b>±${p2(id)}</b></span><span>With the common factor: <b>±${p2(tot)}</b></span><span>Bad year (99%): <b>${p1(p.value + 2.326 * tot)}</b></span>`;
      explain(f.calc, [
        ['Independent defaults almost cancel out:', T`\sqrt{${F(p.value, 3)}\cdot ${F(1 - p.value, 3)}/100000} = ${P(id, 3)}`],
        ['Therefore retail losses are considered plannable and are included in the price. The dark side: a common cause, such as falling house prices, rising unemployment, a new law on personal insolvency or unknown new products, hits all at once.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/scoring', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 15',
    title: 'Credit Scoring and Retail Credit Risk',
    lead: 'Your loan application is decided in two seconds. No human reads it. A few points for the length of your job, a few for punctual payments, then a line: above it yes, below it no. This chapter shows how such a scorecard is made, how to measure whether it is any good, and where the line should be drawn.',
    tex: T`\ln\frac{\htmlClass{c-beta}{P(\text{good})}}{P(\text{bad})} = \htmlClass{c-prem}{a + b\cdot\text{score}}`,
    legend: [['c-beta', 'odds'], ['c-prem', 'points']],
    story: [
      ['sr-card', '<rect x="22" y="6" width="76" height="52" rx="5" fill="none" stroke="currentColor" stroke-width="5"/><path d="M32 20 H70 M32 32 H70 M32 44 H70" stroke="currentColor" stroke-width="4"/><path d="M80 20 H90 M80 32 H90 M80 44 H90" stroke="var(--hero-accent)" stroke-width="6"/>', 'Scorecards', 'Points for answers'],
      ['sr-cut', '<path d="M8 54 C28 54 30 14 46 14 C62 14 62 54 80 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M40 54 C58 54 62 14 78 14 C94 14 96 54 112 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M62 6 V58" stroke="var(--hero-accent)" stroke-width="5"/>', 'Cut-off', 'Yes or no'],
      ['sr-ar', '<path d="M14 54 V8 M14 54 H106" stroke="currentColor" stroke-width="4"/><path d="M14 54 L104 10" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/><path d="M14 54 C22 20 50 12 104 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Accuracy ratio', 'How good is the model?'],
      ['sr-rbp', '<path d="M18 54 V42 M42 54 V34 M66 54 V24 M90 54 V10" stroke="var(--hero-accent)" stroke-width="13"/><path d="M8 32 H112" stroke="currentColor" stroke-width="4" stroke-dasharray="7 4"/>', 'Risk-based pricing', 'To each their own price'],
    ],
    secs: [
      ['sr-theory', '0. Theory', 'Small amounts, large numbers', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Retail banking</b><p>Mortgages, credit cards, instalment loans, small businesses.</p></div>
<div><b>Score</b><p>Number summarising creditworthiness.</p></div>
<div><b>Odds</b><p>Good customers per bad one.</p></div>
<div><b>Cut-off</b><p>Limit from which applications are accepted.</p></div>
<div><b>CAP curve</b><p>Share of defaults found among the worst x% of customers.</p></div>
<div><b>Accuracy ratio</b><p>Quality of ranking, 0 to 100%.</p></div>
<div><b>Credit bureau</b><p>Collects payment data from many lenders.</p></div>
<div><b>DTI, LTV</b><p>Debt service to income; loan to value of the house.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Engineer Bill Fair and mathematician Earl Isaac offered the first credit scoring system to US lenders in 1958. The breakthrough came with credit cards: millions of applications could no longer be read by people. The FICO score for all consumers dates from 1989. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: rank, do not judge</h3>
<p>A scorecard does not know whether a certain person will pay. It says that of a hundred people with the same answers, three did not pay. With 100,000 customers this is enough.</p>
<table class="t"><thead><tr><th></th><th>Retail</th><th>Corporate</th></tr></thead><tbody>
<tr><td>Amounts</td><td>small, many</td><td>large, few</td></tr>
<tr><td>Loss</td><td>predictable average, included in the price</td><td>rare but heavy</td></tr>
<tr><td>Early warning</td><td>visible in behaviour, action possible (limits, prices)</td><td>often late</td></tr>
<tr><td>Capital</td><td>low per unit</td><td>higher</td></tr>
<tr><td>Decision</td><td>automatic</td><td>committee</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Future customers resemble past ones.</b> A new sales channel attracts other people.</p>
<p><b>2. Rejected applicants are taken into account.</b> Data exist only for accepted ones (reject inference).</p>
<p><b>3. Defaults are nearly independent.</b> The dark side: sometimes they are not.</p>
</div>`],
      ['sr-card', '1. Scorecards', 'Points for answers', T`
<table class="t"><thead><tr><th>Type</th><th>Data</th><th>Assessment</th></tr></thead><tbody>
<tr><td>Bureau score</td><td>credit bureau: payment history, debts, enquiries</td><td>cheap, quick, comparable; not specific to the bank</td></tr>
<tr><td>Pooled model</td><td>several lenders with similar portfolios</td><td>more specific, moderate cost</td></tr>
<tr><td>Custom model</td><td>the bank’s own applications</td><td>best fit, expensive</td></tr>
</tbody></table>
<viz vizCard>
<h3>Mortgages</h3>
<p>Key variables: score, loan-to-value ratio (LTV), debt-to-income ratio (DTI), documentation, type of loan and use of the property. LTV works on both PD (equity as motivation) and LGD.</p>
<viz vizDark>
<p>Other risks: operational, business, reputational, interest rate risk and prepayment, valuation of assets such as residual values in leasing.</p>`],
      ['sr-cut', '2. Cut-off', 'Yes or no', T`
<viz vizCut>
<p>Moving the cut-off up reduces losses and volume. Default rate and loss rate should be observed separately: a class may default often but lose little.</p>`],
      ['sr-ar', '3. Accuracy ratio', 'How good is the model?', T`
<viz vizCap>
<h3>Monitoring</h3>
<ul><li>Has the population changed compared with development (stability)?</li><li>How many decisions were overruled by people, and with what result?</li><li>Do predicted and actual default rates agree per class?</li><li>Rebuild after two to three years or when the accuracy ratio drops.</li></ul>`],
      ['sr-rbp', '4. Risk-based pricing', 'To each their own price', T`
<viz vizRbp>
<h3>The customer relationship cycle</h3>
<table class="t"><thead><tr><th>Phase</th><th>Scorecard</th><th>Decision</th></tr></thead><tbody>
<tr><td>Marketing</td><td>response and bureau score</td><td>whom to approach?</td></tr>
<tr><td>Application</td><td>application score</td><td>accept, amount, price</td></tr>
<tr><td>Use</td><td>behaviour score, profit score</td><td>limit, additional products, retention</td></tr>
<tr><td>Trouble</td><td>collection score</td><td>reminder, deferral, sale of the claim</td></tr>
</tbody></table>
<p>The best payer is not the best customer: whoever always pays the card in full brings little; whoever pays late but reliably brings a lot. Therefore creditworthiness and profitability are assessed together.</p>
<p>Statistics behind it: <a href="#/frm2cr/ratings">Rating assignment</a> and <a href="#/frm1qa/mlmethods">Machine learning methods</a>.</p>`],
      ['sr-prac', 'In practice', 'Introducing a new scorecard', T`
<ol class="steps">
<li><b>Define “bad”</b><span class="who">risk department</span><p>90 days late within 24 months.</p></li>
<li><b>Take a sample</b><span class="who">data team</span><p>40,000 good, 4,000 bad, plus rejected ones.</p></li>
<li><b>Form classes</b><span class="who">statistician</span><p>Each characteristic in three to six groups.</p></li>
<li><b>Estimate, assign points</b><span class="who">statistician</span><p>Logistic regression; 12 characteristics.</p></li>
<li><b>Check the law</b><span class="who">legal department</span><p>No forbidden characteristics, reasons for rejection can be given.</p></li>
<li><b>Test on new data</b><span class="who">validation</span><p>Accuracy ratio 58% (development 61%).</p></li>
<li><b>Set the cut-off</b><span class="who">business and risk</span><p>By profit, not only by losses.</p></li>
<li><b>Monitor</b><span class="who">risk controller</span><p>Monthly; champion against challenger.</p></li>
</ol>`],
    ],
    viz: { vizCard, vizDark, vizCut, vizCap, vizRbp },
    qa: [
      ['How does retail credit risk differ from corporate credit risk?', 'Retail portfolios consist of many small, largely independent loans, so losses are predictable and can be included in the price; a single default does not matter. Changes in behaviour give early warning, and lenders can react quickly with limits and prices. Corporate portfolios contain large, concentrated loans, with rare but heavy losses that often become visible late.', ['small and many', 'predictable loss', 'early signals']],
      ['What is the “dark side” of retail credit risk?', 'Losses can suddenly be higher than expected owing to a systematic cause that affects all: new products without history, a general recession with falling house prices, changes in legal or social attitudes to insolvency, or operational weaknesses in granting loans. Diversification then does not help. Countermeasures are economic capital for this risk, stress tests, limits on LTV and DTI, and consumer protection rules.', ['systematic factor', 'new products, house prices, law', 'capital, stress tests']],
      ['Which types of credit scoring models exist and what are the key variables?', 'Bureau scores based on data of credit agencies, pooled models based on several lenders’ data, and custom models based on the bank’s own data. Variables are payment history, debt and utilisation, length of credit history, income, employment and housing. For mortgages, loan-to-value, debt-to-income, documentation and type of loan are added.', ['bureau, pooled, custom', 'payment behaviour', 'LTV, DTI']],
      ['Explain CAP curve and accuracy ratio.', 'Customers are sorted by score from worst to best. The CAP curve shows what share of all defaults lies in the worst x per cent. A random model gives the diagonal, a perfect one captures all defaults immediately. The accuracy ratio is the area between model and diagonal divided by the area between the perfect curve and diagonal. It measures the ranking, not the calibration.', ['sorted by score', 'area ratio', 'only ranking']],
      ['What are the benefits of risk-based pricing?', 'Prices reflect default probability, loss, capital and costs per class. Weak customers who would be rejected at a uniform price can be served; good customers get better offers and stay. This avoids adverse selection and increases profit and market share. Conditions are a reliable scorecard, understanding of price sensitivity, and compliance with law and reputation.', ['price per class', 'no adverse selection', 'serving more customers']],
    ],
    probs: [
      ['Odds and PD (2 points)', '600 points correspond to 30 : 1, every 32 points double the odds. PD at 632 and at 536 points?', [
        ['632', T`$$60 : 1 \Rightarrow 1/61 = 1.6\%$$`],
        ['536', T`$$30/4 = 7.5 : 1 \Rightarrow 1/8.5 = 11.8\%$$`]]],
      ['Cut-off (3 points)', 'Profit per good customer 300, loss per bad 3,000. From what odds is acceptance worthwhile? In terms of the scale above?', [
        ['Odds', T`$$3000/300 = 10 : 1$$`],
        ['Score', T`$$600 + 32\log_2(10/30) = 600 - 50.7 = 549$$`]]],
      ['Accuracy ratio (3 points)', '5% of customers default. The area under the CAP curve is 0.83. Accuracy ratio? AUC?', [
        ['AR', T`$$\frac{0.83 - 0.5}{0.5\cdot 0.95} = 69\%$$`],
        ['AUC', T`$$(0.69 + 1)/2 = 0.85$$`]]],
      ['Price (3 points)', 'Costs 5.5%, capital 1%, PD 4%, LGD 70%. Fair interest rate? Result at a uniform rate of 9.5%?', [
        ['Fair', T`$$\frac{1.065}{1 - 0.028} - 1 = 9.57\%$$`],
        ['Uniform', T`$$1.095\cdot 0.972 - 1.065 = -0.07\%$$`]]],
      ['Independence (2 points)', '100,000 loans, PD 3%. Standard deviation of the loss rate with independence? With an additional common fluctuation of 0.8 points?', [
        ['Independent', T`$$\sqrt{0.03\cdot 0.97/100000} = 0.054\%$$`],
        ['Together', T`$$0.80\%:\ \text{fifteen times as much}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Online bank Pico grants consumer loans with a scorecard bought from a credit bureau (accuracy ratio 45%). Accepted from 560 points: 70% of applicants, bad rate 4%. Everybody pays 9%. A competitor starts to offer very good customers 6.5%. Since advertising via a gaming app began, the average score has remained unchanged but the default rate has risen from 4 to 7%. A custom model would have an accuracy ratio of 62%.</p>',
    mcq: [
      ['Case: the competitor’s offer leads to:', ['adverse selection at Pico', 'lower losses at Pico', 'a higher average score', 'no change'], 0, 'The very good customers leave; those for whom 9% is too cheap remain.'],
      ['Case: the rising default rate with unchanged scores indicates that:', ['the population differs from that for which the model was developed', 'the cut-off is too high', 'the accuracy ratio is 100%', 'LGD has risen'], 0, 'The same score now means a different default probability: the model must be recalibrated.'],
      ['Case: an advantage of the custom model is that:', ['it separates better and fits Pico’s applicants', 'it is cheaper', 'it needs no data', 'it removes systematic risk'], 0, 'With a higher accuracy ratio, more good customers can be accepted with the same loss.'],
      ['Case: raising the cut-off to 600 would:', ['reduce both the bad rate and volume', 'increase volume', 'reduce the bad rate and increase volume', 'leave profit unchanged in any case'], 0, 'Whether profit rises depends on the ratio of loss to profit per customer.'],
      ['Retail credit losses are often regarded as a cost of business because:', ['with many small loans they can be predicted well', 'they do not exist', 'they are insured', 'customers always pay'], 0, 'The average is priced in.'],
      ['Which belongs to the “dark side” of retail credit risk?', ['A systematic factor such as falling house prices', 'Default of an individual customer', 'Costs of paper', 'A large corporate default'], 0, 'It overrides diversification since it hits all at once.'],
      ['A model with an accuracy ratio of 0% is:', ['as good as tossing a coin', 'perfect', 'worse than any other', 'calibrated'], 0, 'Its CAP curve coincides with the diagonal.'],
      ['For a mortgage, a low loan-to-value ratio reduces:', ['both default probability and loss given default', 'only default probability', 'only loss given default', 'neither'], 0, 'Owners with equity in the house try harder to pay, and the sale covers the loan.'],
      ['The profit-maximising cut-off is where:', ['the expected profit of the last accepted customer is zero', 'losses are zero', 'all customers are accepted', 'the accuracy ratio is highest'], 0, 'Stricter means giving up profitable customers, more lenient taking loss-making ones.'],
      ['Behaviour scoring is used:', ['for existing customers, for example to adapt limits', 'before advertising', 'only when applying', 'after the sale of the claim'], 0, 'It is based on account movements and payment behaviour.'],
      ['The accuracy ratio does not say whether:', ['the predicted default probabilities have the right size', 'the ranking is good', 'bad customers get low scores', 'the model is better than chance'], 0, 'Calibration must be tested separately.'],
      ['A customer who always repays the credit card balance in full is for the bank:', ['very creditworthy, but not very profitable', 'unprofitable and risky', 'the most profitable', 'a default'], 0, 'No interest accrues, only fees from merchants.'],
    ],
    sum: {
      formulas: [['odds', T`$\text{good}/\text{bad};\ PD=\tfrac{1}{1+\text{odds}}$`, ''], ['cut-off', 'odds = loss / profit', ''], ['accuracy ratio', T`$\tfrac{A-0.5}{0.5(1-\pi)}=2AUC-1$`, ''], ['fair price', T`$\tfrac{1+c}{1-PD\cdot LGD}-1$`, '']],
      mistakes: [['Lowest bad rate = best cut-off.', 'Maximum profit.'], ['High accuracy ratio = right PDs.', 'Only ranking.'], ['Diversified = safe.', 'Systematic factor.'], ['Good payer = good customer.', 'Consider profitability.']],
      terms: [['reject inference', 'estimating how rejected applicants would have paid'], ['champion, challenger', 'model in use against a new one'], ['utilisation', 'share of the credit limit used'], ['residual value', 'value of a leased car at the end'], ['adverse selection', 'good risks leave, bad ones stay']],
      goals: [['Retail risks, dark side, types, variables', '<a href="#sr-card">Theory and Part 1</a>, T1 to T3, P1, P5'], ['Cut-off, default and loss rate', '<a href="#sr-cut">Part 2</a>, P2'], ['CAP, accuracy ratio', '<a href="#sr-ar">Part 3</a>, T4, P3'], ['Customer cycle, pricing', '<a href="#sr-rbp">Part 4</a>, T5, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/cpstress">Stress Testing Counterparty Exposures</a>. Next: <a href="#/frm2cr/transfer">The Credit Transfer Markets</a>.',
    },
    defs: { a: ['Constant of the regression', ''], b: ['Points to odds conversion', ''], AR: ['Accuracy ratio', ''], AUC: ['Area under the ROC curve', ''] },
    symbols: [['AR', 'AR'], ['AUC', 'AUC']],
    terms: [['logistic regression', 'Statistical method for yes/no outcomes.'], ['calibrated', 'Predicted probabilities agree with actual frequencies.'], ['economic capital', 'Buffer for unexpected losses.']],
  });
})();
