/* CFA Level I · Financial Statement Analysis · Reading 36: Financial Reporting Quality
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, bars, table } = KT.tools;

  function vizJar(root) {
    const f = frame(root, 'The cookie jar: profit for bad days', 'True profits of six years fluctuate around 100. Management puts part of the good years into provisions, and takes it out in the bad ones.');
    const s = slider(f.ctr, { label: 'Smoothing', min: 0, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'Year examined', min: 1, max: 6, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const X = [110, 135, 120, 80, 65, 90], R = X.map(x => 100 + (x - 100) * (1 - s.value)); let r = 0; const J = X.map((x, i) => (r += x - R[i])), i = y.value - 1, d = X[i] - R[i];
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0.6, 6.4], label: 'Year', format: an, ticks: [1, 2, 3, 4, 5, 6] }, y: { domain: [0, 150], label: 'Profit', format: an }, legend: [{ label: 'True profit', color: MUTED }, { label: 'Reported profit', color: C4 }, { label: 'Content of the jar', color: C5 }], series: [{ type: 'line', data: X.map((v, k) => [k + 1, v]), color: MUTED, width: 2.5, dash: '6 4' }, { type: 'line', data: R.map((v, k) => [k + 1, v]), color: C4, width: 3 }, { type: 'line', data: J.map((v, k) => [k + 1, v]), color: C5, width: 3 }, { type: 'points', data: [[i + 1, R[i]]], color: C4, r: 7 }, { type: 'points', data: [[i + 1, J[i]]], color: C5, r: 7 }] });
      f.out.innerHTML = `<span>Reported profit in year ${i + 1}: <b>${n1(R[i])}</b></span><span>In the jar: <b>${n1(J[i])}</b></span>`;
      explain(f.calc, [
        ['Part of the deviation from 100 is hidden:', T`${X[i]} - 100 = ${X[i] - 100},\qquad ${F(s.value)}\cdot ${FP(X[i] - 100, 0)} = ${F(d, 1)}`],
        ['Reported profit:', T`${X[i]} - ${FP(d, 1)} = ${F(R[i], 1)}`],
        [d >= 0 ? 'The provision for warranties or bad debts is raised: conservative accounting.' : 'The provision is released: aggressive accounting. The market does not see that business is bad.', null],
        ['The six-year total is the same. What disappears is the information on risk.', null],
      ]);
    }
    upd();
  }

  function vizStuff(root) {
    const f = frame(root, 'Channel stuffing: borrowing from the next quarter', 'True demand is 100 a quarter. Customers pay after 45 days. In the third quarter the company forces extra goods on its distributors, on credit.');
    const x = slider(f.ctr, { label: 'Extra shipment in Q3', min: 0, max: 60, step: 2, value: 24, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Of this, returned in Q4', min: 0, max: 1, step: 0.05, value: 0.25, format: p0 }, upd);
    function upd() {
      const Q = [100, 100, 100 + x.value, 100 - x.value], ret = x.value * r.value, q4 = Q[3], rec = 50 + x.value, dso = rec / Q[2] * 90;
      f.plot.innerHTML = bars(Q.map((v, i) => ({ label: `Q${i + 1} revenue`, w: v * 0.6, color: i === 2 ? C4 : i === 3 ? C2 : C1, text: n0(v) })));
      f.out.innerHTML = `<span>Growth in Q3: <b>${p0(x.value / 100)}</b></span><span>Collection period: <b>${n0(dso)} days</b> instead of 45</span><span>Q4 with returns: <b>${n0(q4 - ret)}</b></span>`;
      explain(f.calc, [
        ['Third quarter:', T`100 + ${x.value} = ${Q[2]}`],
        ['Receivables at quarter-end: half of normal sales plus the whole extra, since it was sold on credit.', T`50 + ${x.value} = ${rec}`],
        ['Days of sales outstanding:', T`\frac{${rec}}{${Q[2]}}\cdot 90 = ${F(dso, 0)}\ \text{days}`],
        ['Fourth quarter: distributors order less, and send part back.', T`100 - ${x.value} - ${F(ret, 0)} = ${F(q4 - ret, 0)}`],
        ['The trace is in the balance sheet: receivables grow faster than revenue.', null],
      ]);
    }
    upd();
  }

  function vizScreen(root) {
    const f = frame(root, 'Which numbers contradict each other?', 'Set what you have found in a company’s report. The table marks what has to be examined.');
    const a = slider(f.ctr, { label: 'Revenue growth', min: -0.1, max: 0.6, step: 0.01, value: 0.12, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Growth of receivables', min: -0.1, max: 1, step: 0.01, value: 0.34, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Growth of inventories', min: -0.1, max: 1, step: 0.01, value: 0.15, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'CFO / net income', min: -0.5, max: 2, step: 0.05, value: 0.6, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Useful life compared with the industry', min: 0.5, max: 2, step: 0.05, value: 1.4, format: q => n2(q) + '×' }, upd);
    function upd() {
      const t = (1 + a.value) / (1 + b.value), v = (1 + a.value) / (1 + c.value);
      const R = [['Receivables turnover', `${n2(t)}× last year’s`, t < 0.95, 'revenue recognized too early? slow payers?'], ['Inventory turnover', `${n2(v)}× last year’s`, v < 0.95, 'unsold goods? missing write-down?'], ['Cash behind profit', n2(d.value), d.value < 0.9, 'profit without money'], ['Depreciation', `${p0(1 / e.value)} of the usual`, e.value > 1.15, 'longer life, smaller cost']], k = R.filter(q => q[2]).length;
      f.plot.innerHTML = table(['Examined', 'Value', 'Sign', 'Question'], R.map(q => [q[0], q[1], q[2] ? '⚠ suspicious' : '✓ fine', q[2] ? q[3] : ''])).replace(/<td>⚠/g, `<td style="color:${C2}">⚠`);
      f.out.innerHTML = `<span>Warning signs: <b>${k} of 4</b></span><span>${k === 0 ? 'Nothing special.' : k < 3 ? 'Read the notes before going on.' : 'Without a satisfactory explanation it is better to stay away.'}</span>`;
      explain(f.calc, [
        ['Receivables turnover compared with last year (year-end receivables):', T`\frac{1 + ${FP(a.value)}}{1 + ${FP(b.value)}} = ${F(t)}`],
        ['Inventory turnover, if cost of sales grows with revenue:', T`\frac{1 + ${FP(a.value)}}{1 + ${FP(c.value)}} = ${F(v)}`],
        ['Yearly depreciation compared with the industry:', T`\frac{1}{${F(e.value)}} = ${P(1 / e.value, 0)}`],
        ['A warning sign is not evidence. It tells us only where we should ask. The limits (0.95, 0.9 and 1.15) are our own rules of thumb.', null],
      ]);
    }
    upd();
  }

  function vizAdj(root) {
    const f = frame(root, 'How “adjusted” is adjusted profit?', 'Net income by the rules: 20. Management adds back what it considers “not typical”.');
    const a = slider(f.ctr, { label: 'Restructuring costs', min: 0, max: 60, step: 2, value: 24, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'In how many of the last 5 years did it occur?', min: 0, max: 5, step: 1, value: 4, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Share-based pay', min: 0, max: 60, step: 2, value: 18, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Fire damage, truly one-off', min: 0, max: 60, step: 2, value: 10, format: n0 }, upd);
    function upd() {
      const m = 20 + a.value + b.value + c.value, w = 20 + a.value * (1 - n.value / 5) + c.value, k = 0.5;
      f.plot.innerHTML = bars([{ label: 'Net income by the rules', w: 20 * k, color: MUTED, text: '20' }, { label: 'Management’s “adjusted”', w: m * k, color: C2, text: n0(m) }, { label: 'Analyst’s own', w: w * k, color: C3, text: n1(w) }]);
      f.out.innerHTML = `<span>Management shows <b>${n1(m / 20)} times</b> the official profit.</span>`;
      explain(f.calc, [
        ['Management adds back everything:', T`20 + ${a.value} + ${b.value} + ${c.value} = ${m}`],
        ['Restructuring recurs, so we add back only the part that is not usual:', T`${a.value}\cdot\Big(1 - \frac{${n.value}}{5}\Big) = ${F(a.value * (1 - n.value / 5), 1)}`],
        ['Share-based pay is a true cost: we do not add it back. The fire we do.', T`20 + ${F(a.value * (1 - n.value / 5), 1)} + ${c.value} = ${F(w, 1)}`],
        ['For simplicity we have left out taxes.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fsa/quality',
    kicker: 'CFA Level I · Financial Statement Analysis · Reading 36',
    title: 'Financial Reporting Quality',
    lead: 'If a student always gets exactly the mark needed for the scholarship, sooner or later the teacher becomes suspicious. It is the same with a company that beats expectations by one cent for forty quarters in a row. This chapter is about the grey zone between honest and false statements, and about where such things leave traces.',
    tex: T`\text{decision usefulness} = \htmlClass{c-beta}{\text{relevance}} + \htmlClass{c-prem}{\text{faithful representation}}`,
    legend: [['c-beta', 'could it change a decision?'], ['c-prem', 'complete, neutral, without error']],
    story: [
      ['qu-spec', '<path d="M10 40 H110" stroke="currentColor" stroke-width="4"/><circle cx="20" cy="40" r="7" fill="var(--hero-accent)"/><circle cx="42" cy="40" r="6" fill="currentColor"/><circle cx="64" cy="40" r="6" fill="currentColor"/><circle cx="86" cy="40" r="6" fill="currentColor"/><path d="M100 30 L112 50 M112 30 L100 50" stroke="currentColor" stroke-width="4"/>', 'The spectrum', 'From best to fraud'],
      ['qu-mot', '<path d="M60 10 L104 54 H16 Z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="10" r="6" fill="var(--hero-accent)"/><circle cx="16" cy="54" r="6" fill="var(--hero-accent)"/><circle cx="104" cy="54" r="6" fill="var(--hero-accent)"/>', 'Why?', 'Motive, opportunity, excuse'],
      ['qu-how', '<rect x="38" y="18" width="44" height="40" rx="8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M34 12 H86" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="52" cy="44" r="6" fill="currentColor"/><circle cx="68" cy="46" r="6" fill="currentColor"/><circle cx="60" cy="32" r="6" fill="currentColor"/>', 'How?', 'The tools of embellishment'],
      ['qu-sign', '<path d="M60 8 L104 56 H16 Z" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M60 24 V40" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="48" r="3" fill="currentColor"/>', 'Warning signs', 'Where do we look for traces?'],
    ],
    secs: [
      ['qu-theory', 'Theory', 'Theory: two kinds of quality', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Financial reporting quality</b><p>How useful and true the <i>report</i> is.</p></div>
<div><b>Earnings quality</b><p>How sustainable and sufficient the <i>profit</i> itself is.</p></div>
<div><b>Relevance</b><p>Information that could influence a decision, and is material.</p></div>
<div><b>Faithful representation</b><p>Complete, neutral and free from error.</p></div>
<div><b>Neutral</b><p>Leans neither towards a better nor a worse picture.</p></div>
<div><b>Earnings management</b><p>Steering profit within (or beyond) the rules.</p></div>
<div><b>Provision</b><p>Amount set aside for an expected cost, for example warranty.</p></div>
<div><b>Non-GAAP measure</b><p>A number defined by the company itself, for example “adjusted EBITDA”.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Enron was named the most innovative American company for six years in a row by a business magazine, and went bankrupt in 2001. WorldCom simply recorded ordinary operating costs as investment. Both had auditors, boards and enthusiastic analysts. The picture of the three conditions of fraud (motive, opportunity, excuse) goes back to the criminologist <b>Donald Cressey</b>, who interviewed embezzlers in prison in the 1950s. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the mirror and the face</h3>
<p>Reporting quality is the quality of the <b>mirror</b>, earnings quality is that of the <b>face</b>. A good mirror can show an ugly face: a company honestly reports that its profit came from selling its headquarters. The reverse does not work: from a distorting mirror we cannot find out what the face is like. If the report is unreliable, earnings quality <b>cannot be judged</b> at all.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Following the rules is not enough.</b> The rules leave a choice, so a report can be both lawful and misleading.</p>
<p><b>2. Conservative is not the same as good.</b> Whoever hides profit in a good year can use it in a bad one. Neutral is good.</p>
<p><b>3. A clean audit opinion is not a guarantee.</b> It gives reasonable assurance, and the auditor is chosen and paid by the company.</p>
<p><b>4. A sign is not proof.</b> Receivables may grow because of a large customer. The sign tells us where to ask.</p>
</div>`],
      ['qu-spec', 'The quality spectrum', 'From best to fiction', T`
<ol class="steps">
<li><b>By the rules, useful, with sustainable and sufficient profit</b><span class="who">best</span><p>We can value the company from it.</p></li>
<li><b>By the rules, useful, but profit is weak</b><span class="who">good mirror, ugly face</span><p>Not sustainable or too low.</p></li>
<li><b>By the rules, but with biased choices</b><span class="who">bias</span><p>Always the more favourable estimate, or the opposite.</p></li>
<li><b>By the rules, but profit is actively managed</b><span class="who">earnings management</span><p>Timing of sales, postponing research, smoothing.</p></li>
<li><b>Not by the rules, but the transactions are real</b><span class="who">breach</span><p>For example a cost recorded as an asset.</p></li>
<li><b>Fiction</b><span class="who">fraud</span><p>Customers who do not exist.</p></li>
</ol>
<div class="compare">
<div><b>Sustainable profit</b><p>From higher efficiency, growing market share. One euro of it adds much to value.</p></div>
<div><b>Not sustainable profit</b><p>From exchange rates, asset sales. One euro of it adds only one euro.</p></div>
</div>
<h3>Conservative and aggressive</h3>
<viz jar>
<table class="t"><tr><th>Aggressive: more profit now</th><th>Conservative: less profit now</th></tr>
<tr><td>capitalizing costs</td><td>expensing them at once</td></tr><tr><td>longer useful life, higher residual value</td><td>shorter life, lower residual value</td></tr><tr><td>straight-line depreciation</td><td>accelerated depreciation</td></tr><tr><td>small provision for bad debts and warranty</td><td>large provision</td></tr><tr><td>delayed impairment</td><td>early impairment</td></tr><tr><td>small valuation allowance on DTAs</td><td>large allowance</td></tr></table>
<p>The rules themselves lean towards caution: research has to be expensed, probable losses are recorded early, gains only later. Advantages: fewer lawsuits, sometimes less tax, protection of lenders.</p>`],
      ['qu-mot', 'Motives, control', 'Why do they do it, and what holds them back?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Motive</span><p>Reaching a benchmark: own guidance, analysts’ expectations, last year. Bonus, share price, career, reputation. For an indebted company: avoiding breach of a covenant.</p></div>
<div class="fcard"><span class="flabel">Opportunity</span><p>Weak internal controls, sleepy board, rules leaving a wide choice, small punishment.</p></div>
<div class="fcard"><span class="flabel">Rationalization</span><p>“Only this quarter.” “Everybody does it.” “I am protecting jobs.”</p></div>
</div>
<h3>What disciplines management?</h3>
<deal guard>
<table class="t"><tr><th>Mechanism</th><th>What does it do?</th><th>Its limit</th></tr>
<tr><td>Regulatory authorities</td><td>registration, compulsory disclosure, review, signature of managers, fines, prosecution</td><td>acts afterwards, examines a sample</td></tr>
<tr><td>Auditors</td><td>independent opinion, in the USA on internal controls too</td><td>paid by the company, reasonable assurance only</td></tr>
<tr><td>Private contracts</td><td>loan covenants define the numbers, and banks verify them</td><td>may themselves be a motive for embellishment</td></tr>
<tr><td>The market</td><td>good reputation means cheaper capital</td><td>can be deceived for years</td></tr></table>`],
      ['qu-how', 'The tools', 'How can the numbers be steered?', T`
<h3>Presentation: non-GAAP measures</h3>
<viz adj>
<p>In the <b>United States</b> the closest official measure has to be shown with equal prominence, the difference reconciled, usefulness explained, and items likely to recur may not be called one-off. <b>IFRS</b> requires a definition, explanation of relevance and reconciliation.</p>
<h3>Revenue</h3>
<viz stuff>
<ul><li><b>Shipping terms:</b> FOB shipping point: revenue on departure (earlier). FOB destination: on arrival.</li><li><b>Speeding up or slowing down</b> shipments at the end of the quarter, discounts, easy credit.</li><li><b>Channel stuffing:</b> more goods to distributors than they can sell.</li><li><b>False bill-and-hold:</b> invoiced, but the goods are still with us and nobody has asked for that.</li></ul>
<h3>Estimates and other choices</h3>
<table class="t"><tr><th>Tool</th><th>More profit now, if…</th><th>What happens later?</th></tr>
<tr><td>Provision for bad debts, warranty</td><td>it is reduced</td><td>actual loss exceeds it</td></tr>
<tr><td>Valuation allowance on DTAs</td><td>it is reduced</td><td>has to be raised again</td></tr>
<tr><td>Depreciation</td><td>longer life, higher residual value</td><td>loss at sale</td></tr>
<tr><td>Goodwill</td><td>impairment is postponed</td><td>one large write-down</td></tr>
<tr><td>Inventory, rising prices</td><td>FIFO instead of average cost</td><td>margin contains inflation</td></tr>
<tr><td>Capitalization</td><td>cost becomes an asset</td><td>amortization for years</td></tr>
<tr><td>Related parties</td><td>they sell to us cheaply</td><td>the price can be turned round</td></tr></table>
<h3>Operating cash flow</h3>
<ul><li>Paying suppliers later (<b>stretching payables</b>): CFO rises now, falls later. Profit is unaffected.</li><li>Capitalizing costs or interest: moves from operating to investing.</li><li>Under IFRS, moving interest and dividends paid to financing.</li></ul>`],
      ['qu-sign', 'Warning signs', 'Warning signs', T`
<viz screen>
<div class="fgrid">
<div class="fcard"><span class="flabel">Revenue</span><p>Change of method; bill-and-hold; barter; rebates that need estimates; growth out of line with peers; falling receivables turnover; falling asset turnover; one-off sales in revenue.</p></div>
<div class="fcard"><span class="flabel">Inventory</span><p>Falling turnover; LIFO liquidation.</p></div>
<div class="fcard"><span class="flabel">Capitalization</span><p>Capitalizes what others in the industry expense.</p></div>
<div class="fcard"><span class="flabel">Cash</span><p>CFO/net income is persistently below one, or falling.</p></div>
<div class="fcard"><span class="flabel">Other</span><p>Estimates out of line with peers; strange fourth quarter; related parties; “one-off” items every year; margins too good; scanty disclosure; emphasis on own measures; many acquisitions.</p></div>
</div>
<p><b>Large restructuring or impairment:</b> many see good news in it (“it is behind us”). In fact it corrects earlier costs that were too low. It is worth spreading it back over earlier years to see the true trend.</p>
<div class="box key"><p><b>Rule:</b> each sign has to be investigated. If there are several of them and no satisfactory explanation, not investing is also a decision.</p></div>`],
      ['qu-prac', 'In practice', 'Case: the maker of coffee machines', T`
<p>Fictitious company, fictitious numbers, but typical signs. Revenue +24%, profit +31%, the share has tripled.</p>
<ol class="steps">
<li><b>Compared with peers</b><span class="who">analyst</span><p>The market grows by 6%, two competitors by 5 and 7%. What does this one do better?</p></li>
<li><b>Receivables</b><span class="who">balance sheet</span><p>+58%. Collection period from 52 to 66 days.</p></li>
<li><b>Notes</b><span class="who">revenue recognition</span><p>“In December some customers asked us to store the machines.” That is bill-and-hold: 11% of yearly revenue.</p></li>
<li><b>Cash</b><span class="who">cash flow statement</span><p>Net income 41 million, CFO 6 million.</p></li>
<li><b>Two phone calls</b><span class="who">distributors</span><p>“We have machines for eight months. They promised to take back what we do not sell.”</p></li>
<li><b>Correction</b><span class="who">model</span><p>Without bill-and-hold and the extra stock, revenue has grown by about 5%, just like the market.</p></li>
<li><b>Decision</b><span class="who">fund manager</span><p>Sells the shares. Half a year later the company corrects its revenue.</p></li>
</ol>`],
    ],
    deals: {
      guard: { w: 720, h: 280, aria: 'Who watches over the quality of financial reports', nodes: { M: { x: 360, y: 140, label: 'Management', sub: 'prepares the report', kind: 'me', w: 175 }, R: { x: 110, y: 50, label: 'Authority', sub: 'fines, prosecution', kind: 'bank', w: 155 }, A: { x: 610, y: 50, label: 'Auditor', sub: 'opinion', kind: 'bank', w: 130 }, B: { x: 110, y: 230, label: 'Lenders', sub: 'covenants', kind: 'mkt', w: 130 }, I: { x: 610, y: 230, label: 'Investors', sub: 'price of capital', kind: 'mkt', w: 150 } },
        edges: [{ from: 'R', to: 'M', label: 'rules', color: 'c1' }, { from: 'A', to: 'M', label: 'examination', color: 'c1' }, { from: 'B', to: 'M', label: 'contract', color: 'c4' }, { from: 'I', to: 'M', label: 'trust', color: 'c4' }],
        caption: 'Four forces hold management back. The same four may also tempt: a covenant or an expectation about to be missed is the strongest motive for embellishment.' },
    },
    viz: { jar: vizJar, stuff: vizStuff, screen: vizScreen, adj: vizAdj },
    qa: [
      ['What is the difference between reporting quality and earnings quality?', 'Reporting quality refers to the report: whether it is useful for decisions, relevant and a faithful representation. Earnings quality refers to the result itself: whether it is sustainable and sufficient to give investors an adequate return. High reporting quality can go together with low earnings quality, for example if the company honestly discloses that profit came from a one-off sale. The opposite cannot be determined: if the report is unreliable, earnings quality cannot be judged.', ['report', 'sustainable and adequate', 'can differ', 'low reporting hides earnings']],
      ['Describe the spectrum of financial reporting quality.', 'At the top there are reports that follow the rules, are useful, and contain sustainable, adequate earnings. Next come those where only earnings are weak. Then reports that are lawful but biased, then ones where earnings are actively managed. After that come reports that break the rules though based on real transactions, and at the bottom fictitious ones. The boundary between lawful and unlawful lies between the fourth and fifth level.', ['six levels', 'bias', 'earnings management', 'noncompliance', 'fraud']],
      ['Why is conservative accounting not necessarily better?', 'Because it also deviates from neutral. If management shows too large provisions in good years, it can release them in bad ones, and thus smooths earnings. Investors then do not see how risky the business is. Advantages of conservatism are the lower chance of lawsuits, possibly lower tax and protection of lenders, who know less than management. But for decision usefulness neutral reporting is the ideal.', ['not neutral', 'cookie jar', 'hides volatility', 'some benefits']],
      ['What conditions favour low-quality reporting?', 'Three things must meet. Motive: reaching expectations, a bonus, a career, a covenant. Opportunity: weak internal controls, an inactive board, standards leaving a wide choice, mild punishment. Rationalization: management finds an explanation that acquits it. The disciplining mechanisms are the regulator, the auditor, private contracts and the market, but each has limits: an audit is based on samples and paid by the client.', ['motive', 'opportunity', 'rationalization', 'mechanisms and limits']],
      ['Which signs in revenue and cash flow would make you suspicious?', 'If revenue grows faster than the industry without an obvious reason, and receivables grow even faster, so receivables turnover falls. If the company uses bill-and-hold or barter, has changed its recognition method, or a large part of its sales falls in the last weeks of the year. If operating cash flow is persistently below net income. Any of these may have an innocent explanation, so I would check the notes, ask management and compare competitors.', ['receivables turnover', 'bill-and-hold', 'CFO vs net income', 'verify']],
      ['What must be observed with non-GAAP measures?', 'They are defined by management, so usually those costs are left out that spoil the picture. In the United States the comparable official figure must be shown with equal prominence and reconciled, and recurring items may not be called non-recurring. IFRS requires definition, explanation and reconciliation. The analyst goes through the items one by one, asks whether they recur, and calculates an own figure, the same way for every company.', ['chosen by management', 'reconciliation', 'recurring items', 'own calculation']],
    ],
    probs: [
      ['Capitalizing a cost', 'A company spends 9 million on a marketing campaign and capitalizes it for three years, although others in the industry expense it. Pretax profit without the campaign is 20 million a year, CFO before the campaign 24. What does it show in year 1, and what would be right?', [
        ['Reported profit', T`$$20 - \frac93 = 17\ \text{million}$$`],
        ['Correct profit', T`$$20 - 9 = 11\ \text{million}$$`],
        ['CFO', T`$$24\ \text{reported},\qquad 24 - 9 = 15\ \text{correct}$$`],
        ['Years 2 and 3', 'Reported 17, correct 20: the advantage is paid back.']]],
      ['Changing an estimate', 'Machines of 180 million are depreciated over 9 years without residual value. Management raises the life to 12 years at the beginning of a year when nothing has been written off yet. Net income was 50 million, tax rate 25%. By how much does it rise?', [
        ['Old depreciation', T`$$\frac{180}{9} = 20$$`],
        ['New depreciation', T`$$\frac{180}{12} = 15$$`],
        ['Net income', T`$$50 + 5\cdot 0.75 = 53.75\ \text{million}$$`],
        ['Interpretation', '7.5% “growth” with one stroke of the pen. Cash flow has not changed.']]],
      ['Bad debt provision', 'Receivables: last year 200, provision 12. This year 260, provision 10. What would profit be with an unchanged percentage?', [
        ['Last year’s rate', T`$$\frac{12}{200} = 6\%$$`],
        ['This year’s rate', T`$$\frac{10}{260} = 3.8\%$$`],
        ['Provision with the old rate', T`$$260\cdot 6\% = 15.6$$`],
        ['Effect on pretax profit', T`$$15.6 - 10 = 5.6$$ By this much is profit higher because of the milder estimate.`]]],
      ['Collection period', 'Revenue of the last quarter 180 million (a year ago 150), receivables 112 (a year ago 75). Calculate the days with a 90-day quarter and draw a conclusion.', [
        ['A year ago', T`$$\frac{75}{150}\cdot 90 = 45\ \text{days}$$`],
        ['Now', T`$$\frac{112}{180}\cdot 90 = 56\ \text{days}$$`],
        ['At 45 days receivables would be', T`$$180\cdot\frac{45}{90} = 90$$`],
        ['Conclusion', 'The surplus is 22 million, 12% of quarterly revenue. Revenue has grown by 30 million, so up to three quarters of the growth may have come from sales brought forward. The notes have to be read.']]],
    ],
    mcq: [
      ['A company honestly reports that its profit comes from a one-off sale of land. This is:', ['high reporting quality, low earnings quality', 'low reporting quality, high earnings quality', 'low in both respects'], 0, 'Good mirror, not sustainable profit.'],
      ['Which belongs to faithful representation?', ['Neutrality', 'Conservatism', 'High profit'], 0, 'Complete, neutral, free from error.'],
      ['The worst level of the quality spectrum:', ['biased estimates', 'smoothed profit', 'fictitious transactions'], 2, 'Fraud.'],
      ['Which is an aggressive choice?', ['Accelerated depreciation', 'Shorter useful life', 'Capitalizing advertising costs'], 2, 'It postpones the cost.'],
      ['Putting profit aside with large provisions in good years is called:', ['channel stuffing', 'cookie jar accounting', 'bill-and-hold'], 1, 'The jar is opened in bad years.'],
      ['Which is an opportunity for fraud, not a motive?', ['Bonus depending on the share price', 'Weak internal controls', 'Covenant about to be breached'], 1, 'The other two are motives.'],
      ['An unqualified audit opinion:', ['excludes fraud', 'gives reasonable assurance', 'certifies the quality of earnings'], 1, 'It is not a guarantee.'],
      ['Which shipping term brings revenue forward?', ['FOB shipping point', 'FOB destination', 'The two are the same'], 0, 'The customer becomes the owner on departure.'],
      ['Delaying payment to suppliers to the next period:', ['raises net income', 'raises operating cash flow of this period', 'raises investing cash flow'], 1, 'There is no effect on profit.'],
      ['Which ratio is a warning sign for revenue?', ['Rising receivables turnover', 'Falling receivables turnover', 'Rising asset turnover'], 1, 'Receivables grow faster than sales.'],
      ['CFO/net income has been 0.5 for four years. This suggests:', ['good earnings quality', 'low earnings quality', 'high dividends'], 1, 'Profit is not backed by cash.'],
      ['For a US company using a non-GAAP measure:', ['reconciliation to the comparable GAAP measure is compulsory', 'the GAAP measure may be placed in the notes', 'recurring costs may be excluded freely'], 0, 'And the GAAP figure has to be equally prominent.'],
    ],
    sum: {
      formulas: [
        ['quality of earnings, cash', T`$\dfrac{CFO}{\text{net income}}$`, 'persistently below 1: suspicious'],
        ['days of sales outstanding', T`$\dfrac{\text{receivables}}{\text{revenue}}\cdot \text{days}$`, 'for a quarter 90 days'],
        ['provision rate', T`$\dfrac{\text{provision}}{\text{receivables}}$`, 'compare with last year and peers'],
        ['effect of a longer life', T`$\dfrac{\text{cost}}{n_{old}} - \dfrac{\text{cost}}{n_{new}}$`, 'pretax, no cash'],
      ],
      mistakes: [['“By the rules, so it is good quality.”', 'The rules leave a choice.'], ['“Conservative is good, aggressive is bad.”', 'Neutral is good.'], ['Treating a warning sign as proof of fraud.', 'It is only a question.'], ['Accepting “one-off” costs without looking back.', 'If they recur yearly, they are normal costs.'], ['Looking only at profit.', 'The trace is usually in receivables, inventory and cash flow.']],
      terms: [['faithful representation', 'complete, neutral, free from error'], ['earnings smoothing', 'making profit look even'], ['channel stuffing', 'pushing extra goods to distributors'], ['bill-and-hold', 'invoiced, but not delivered'], ['stretching payables', 'paying suppliers later'], ['non-GAAP measure', 'defined by the company'], ['covenant', 'condition in a loan contract'], ['related party', 'person or company connected with management']],
      goals: [['Reporting quality and quality of results', '<a href="#qu-theory">Theory</a>, T1'], ['Spectrum of quality', '<a href="#qu-spec">Part 1</a>, T2'], ['Conservative and aggressive accounting', '<a href="#qu-spec">Part 1</a>, T3, P2'], ['Motivations and conditions', '<a href="#qu-mot">Part 2</a>, T4'], ['Disciplining mechanisms and their limits', '<a href="#qu-mot">Part 2</a>'], ['Presentation choices and non-GAAP measures', '<a href="#qu-how">Part 3</a>, T6'], ['Methods for managing earnings, cash flow, balance sheet', '<a href="#qu-how">Part 3</a>, P1, P2, P3'], ['Warning signs', '<a href="#qu-sign">Part 4</a>, T5, P4']],
      note: '<b>Which year is your exam?</b> The Financial Statement Analysis readings are the same in 2026 and 2027.',
    },
    defs: {},
    symbols: [],
    terms: [['covenant', 'Condition in a loan contract, for example a maximum debt ratio.'], ['valuation allowance', 'Part of the deferred tax asset that will probably be lost.'], ['barter', 'Exchange of goods without money.'], ['rebates', 'Subsequent discount, the amount of which has to be estimated.'], ['residual value', 'What the asset will be worth at the end of its life.'], ['guidance', 'Forecast published by the management itself.'], ['internal controls', 'Procedures of the company against mistakes and fraud.'], ['LIFO liquidation', 'Old, cheap layers of inventory get into cost of sales.'], ['Related parties', 'Persons or companies connected with management.']],
  });
})();
