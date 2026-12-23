/* CFA Level II · Financial Statement Analysis · Evaluating Quality of Financial Reports
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, normCdf, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, MUTED } = KT.tools;

  const O = ['Measurement and timing', 'Classification', 'Both'];
  const vizCls = root => caseLab(root, 'Which trick is it?', 'Measurement and timing: how much and when. Classification: under which name.', [
    ['On 29 December the wholesaler receives goods for four months, with the right to return them.', 0, '', 'Channel stuffing: revenue too early. Affects several items: revenue, profit, receivables, inventory.'],
    ['The gain on the sale of an office building is shown within operating income.', 1, '', 'Net income does not change, only operating profit looks better.'],
    ['Development expenses are shown as an asset, and so in the cash flow statement they are among investments.', 2, '', 'Profit is higher (timing), and operating cash flow is too (classification).'],
    ['A receivable that has not been paid for a year is among long-term assets instead of current ones.', 1, '', 'Days of sales outstanding look better this way.'],
    ['The useful life of machines has been raised from 8 to 14 years.', 0, '', 'Lower depreciation, higher assets and profit.'],
    ['Repeating restructuring costs are called “exceptional” every year.', 1, '', '“Core” profit looks better.'],
  ], O);

  function vizBen(root) {
    const f = frame(root, 'The Beneish M-score', 'Every index compares this year with last year; 1 means no change. How suspicious is the company?');
    const a = slider(f.ctr, { label: 'DSRI: receivables compared with revenue', min: 0.6, max: 2.5, step: 0.05, value: 1.3, format: n2 }, upd);
    const g = slider(f.ctr, { label: 'GMI: deterioration of the gross margin', min: 0.7, max: 1.6, step: 0.05, value: 1.1, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'SGI: growth of sales', min: 0.7, max: 2, step: 0.05, value: 1.25, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'DEPI: slowdown of depreciation', min: 0.7, max: 1.6, step: 0.05, value: 1.1, format: n2 }, upd);
    const q = slider(f.ctr, { label: 'Accruals / total assets', min: -0.15, max: 0.2, step: 0.01, value: 0.04, format: p0 }, upd);
    function upd() {
      const X = [['DSRI', 0.92, a.value], ['GMI', 0.528, g.value], ['AQI', 0.404, 1], ['SGI', 0.892, s.value], ['DEPI', 0.115, d.value], ['SGAI', -0.172, 1], ['LEVI', -0.327, 1]], M = -4.84 + X.reduce((z, x) => z + x[1] * x[2], 0) + 4.67 * q.value, base = -4.84 + X.reduce((z, x) => z + x[1], 0), pr = normCdf(M), z = v => ({ off: v < 0 ? 40 + Math.max(-40, v / 1.5 * 60) : 40, w: Math.min(v < 0 ? 40 : 60, Math.abs(v) / 1.5 * 60) });
      f.plot.innerHTML = bars([...X.filter(x => x[2] !== 1 || ['DSRI', 'GMI', 'SGI', 'DEPI'].includes(x[0])).map(x => { const v = x[1] * (x[2] - 1); return { label: x[0], ...z(v), color: v > 0 ? C2 : C3, text: n2(v) }; }), { label: 'Accruals', ...z(4.67 * q.value), color: q.value > 0 ? C2 : C3, text: n2(4.67 * q.value) }]);
      f.out.innerHTML = `<span>M-score: <b>${n2(M)}</b></span><span>Probability: <b>${p1(pr)}</b></span><span>${M > -1.78 ? '<b>Above −1.78: suspicious</b>' : 'Below −1.78: no alarm'}</span>`;
      explain(f.calc, [
        ['Score if nothing had changed (all indices 1, no accruals):', T`-4.84 + 0.920 + 0.528 + 0.404 + 0.892 + 0.115 - 0.172 - 0.327 = ${F(base, 2)}`],
        ['The bars show by how much each item moves the score away from this: weight times change.', null],
        ['Score:', T`M = ${F(M, 2)}`],
        ['Probability from the normal distribution (probit model):', T`N(${F(M, 2)}) = ${P(pr, 1)}`],
        ['A probability of 3.8% belongs to the limit of −1.78. It seems low, but a missed fraud costs an investor much more than an unnecessary investigation.', null],
      ]);
    }
    upd();
  }

  function vizZ(root) {
    const f = frame(root, 'Altman’s Z-score', 'Five ratios, one question: how far is the company from bankruptcy?');
    const a = slider(f.ctr, { label: 'Working capital / assets', min: -0.3, max: 0.5, step: 0.02, value: 0.1, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Retained earnings / assets', min: -0.5, max: 0.7, step: 0.02, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'EBIT / assets', min: -0.2, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Market value of equity / liabilities', min: 0, max: 4, step: 0.1, value: 0.9, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'Sales / assets', min: 0.2, max: 2.5, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const v = [1.2 * a.value, 1.4 * b.value, 3.3 * c.value, 0.6 * d.value, e.value], z = v.reduce((x, y) => x + y, 0), pos = Math.max(0, Math.min(100, (z + 1) / 7 * 100));
      f.plot.innerHTML = bars([{ label: 'Distress zone (under 1.81)', w: 2.81 / 7 * 100, color: C2, text: '' }, { label: 'Grey zone', off: 2.81 / 7 * 100, w: 1.19 / 7 * 100, color: C4, text: '' }, { label: 'Safe (over 3)', off: 4 / 7 * 100, w: 3 / 7 * 100, color: C3, text: '' }, { label: 'This company', off: Math.max(0, pos - 1), w: 2, color: C1, text: n2(z) }]);
      f.out.innerHTML = `<span>Z = <b>${n2(z)}</b></span><span>${z < 1.81 ? 'High probability of bankruptcy' : z < 3 ? 'Uncertain' : 'Low probability'}</span>`;
      explain(f.calc, [
        ['Weighted sum. The larger, the better:', T`Z = 1.2\cdot ${PP(a.value, 0)} + 1.4\cdot ${PP(b.value, 0)} + 3.3\cdot ${PP(c.value, 0)} + 0.6\cdot ${F(d.value, 1)} + 1.0\cdot ${F(e.value, 1)} = ${F(z, 2)}`],
        ['The market value contains the opinion of investors as well; the others are accounting data, so whoever falsifies them also falsifies the score.', null],
        ['It is a snapshot: it does not see the direction of change. For this reason newer models use market data and several periods.', null],
      ]);
    }
    upd();
  }

  function vizPers(root) {
    const f = frame(root, 'How long does an outstanding profit last?', 'Return on assets of a company compared with the average, in the coming years. Cash-based profit is more durable than accruals.');
    const e = slider(f.ctr, { label: 'Excess return this year', min: -0.1, max: 0.15, step: 0.01, value: 0.1, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Part of it from accruals', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const b1 = slider(f.ctr, { label: 'β₁: persistence of the cash part', min: 0.5, max: 0.95, step: 0.05, value: 0.85, format: n2 }, upd);
    const b2 = slider(f.ctr, { label: 'β₂: persistence of accruals', min: 0.1, max: 0.95, step: 0.05, value: 0.5, format: n2 }, upd);
    function upd() {
      const fwd = (ac, t) => t === 0 ? e.value : e.value * ((1 - ac) * b1.value + ac * b2.value) * b1.value ** (t - 1), X = [...Array(9).keys()], lo = Math.min(-0.01, e.value * 1.1), hi = Math.max(0.01, e.value * 1.1), y1 = fwd(s.value, 1), avg = (1 - s.value) * b1.value + s.value * b2.value;
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, 8], label: 'Years from now', format: n0 }, y: { domain: [lo, hi], label: 'Excess return', format: p0 }, legend: [{ label: 'this company', color: C2 }, { label: 'if all of it were cash', color: C3 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(t => [t, fwd(0, t)]), color: C3, width: 2.5, dash: '5 4' }, { type: 'line', data: X.map(t => [t, fwd(s.value, t)]), color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Expected next year: <b>${p1(y1)}</b></span><span>Common persistence: <b>${n2(avg)}</b></span>`;
      explain(f.calc, [
        ['Forecast from two parts:', T`E_{t+1} = \alpha + \beta_1\cdot\text{cash}_t + \beta_2\cdot\text{accruals}_t`],
        ['Parts of this year’s excess:', T`${P(e.value * (1 - s.value), 1)}\ \text{cash},\qquad ${P(e.value * s.value, 1)}\ \text{accruals}`],
        ['Next year:', T`${F(b1.value, 2)}\cdot ${PP(e.value * (1 - s.value), 1)} + ${F(b2.value, 2)}\cdot ${PP(e.value * s.value, 1)} = ${P(y1, 1)}`],
        ['After that we assume cash-type persistence. Extreme results return to the average: competition arrives where there is much to earn, and loss-making activities are closed. Accruals, especially discretionary ones, return faster.', null],
      ]);
    }
    upd();
  }

  function vizRev(root) {
    const f = frame(root, 'Stuffing the channel', 'Sales to end customers are 1,000 a year, and do not grow. In the last quarter goods are pushed on wholesalers. Customers normally pay in 45 days.');
    const s = slider(f.ctr, { label: 'Goods pushed in, % of revenue', min: 0, max: 0.4, step: 0.02, value: 0.15, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Gross margin', min: 0.1, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const x = 1000 * s.value, r = 1000 + x, ar = 1000 * 45 / 365 + x, dso = ar / r * 365, z = (v, M) => v / M * 100, ar0 = 1000 * 45 / 365;
      f.plot.innerHTML = bars([{ label: 'Growth of revenue', w: z(s.value, 3.5), color: C1, text: p0(s.value) }, { label: 'Growth of receivables', w: Math.min(100, z(ar / ar0 - 1, 3.5)), color: C2, text: p0(ar / ar0 - 1) }, { label: 'Days outstanding: before', w: z(45, 160), color: MUTED, text: '45' }, { label: 'Days outstanding: now', w: Math.min(100, z(dso, 160)), color: C4, text: n0(dso) }]);
      f.out.innerHTML = `<span>Gross profit: <b>${n0(r * m.value)}</b> (really ${n0(1000 * m.value)})</span><span>Extra cash: <b>${n0(-x * (1 - m.value))}</b></span><span>Growth next year, if it cannot be repeated: <b>${p0((1000 - x) / r - 1)}</b></span>`;
      explain(f.calc, [
        ['Reported revenue:', T`1000 + ${F(x, 0)} = ${F(r, 0)}`],
        ['Receivables: the usual 45 days plus everything pushed in, since nobody has paid for it yet.', T`1000\cdot\frac{45}{365} + ${F(x, 0)} = ${F(ar, 0)}`],
        ['Days of sales outstanding:', T`\frac{${F(ar, 0)}}{${F(r, 0)}}\cdot 365 = ${F(dso, 0)}`],
        ['Next year wholesalers first sell what is in the warehouse, so orders fall by the same amount. Therefore even more has to be pushed in: it cannot be stopped.', T`\frac{1000 - ${F(x, 0)}}{${F(r, 0)}} - 1 = ${P((1000 - x) / r - 1, 0)}`],
      ]);
    }
    upd();
  }

  function vizCapx(root) {
    const f = frame(root, 'An expense that became a machine', 'Revenue 1,000, real operating costs 900 a year, part of which the company capitalises and depreciates over 10 years. Operation without the trick: profit 100, cash flow 100.');
    const c = slider(f.ctr, { label: 'Capitalised a year', min: 0, max: 200, step: 10, value: 80, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Which year are we in?', min: 1, max: 15, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const Y = [...Array(15).keys()].map(i => i + 1), pr = y => 100 + c.value - c.value / 10 * Math.min(10, y), as = y => { let s = 0; for (let k = 0; k < Math.min(10, y); k++) s += c.value * (1 - (k + 1) / 10); return s; }, x = t.value;
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [1, 15], label: 'Year', format: n0 }, y: { domain: [0, Math.max(300, as(15) * 1.05)], label: 'Amount', format: n0 }, legend: [{ label: 'reported profit', color: C2 }, { label: 'real profit', color: C3 }, { label: 'asset that is not an asset', color: C4 }], series: [{ type: 'line', data: Y.map(y => [y, as(y)]), color: C4, width: 2.5 }, { type: 'line', data: Y.map(y => [y, 100]), color: C3, width: 2.5 }, { type: 'line', data: Y.map(y => [y, pr(y)]), color: C2, width: 3 }, { type: 'vline', value: x, color: MUTED }] });
      f.out.innerHTML = `<span>Reported profit: <b>${n0(pr(x))}</b> instead of 100</span><span>Operating cash flow: <b>${n0(100 + c.value)}</b> instead of 100</span><span>Free cash flow: <b>100</b></span><span>Air in the balance sheet: <b>${n0(as(x))}</b></span>`;
      explain(f.calc, [
        [`Expense in year ${x}: the part not capitalised, and depreciation of earlier ones.`, T`(900 - ${c.value}) + \frac{${c.value}}{10}\cdot ${Math.min(10, x)} = ${F(1000 - pr(x), 0)}`],
        ['Reported profit:', T`1000 - ${F(1000 - pr(x), 0)} = ${F(pr(x), 0)}`],
        ['Operating cash flow is lastingly higher, because the expense went over to investments:', T`100 + ${c.value} = ${100 + c.value}`],
        ['The trick is unmasked by free cash flow: investments are higher by the same amount. The other sign: non-current assets grow faster than revenue.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2fsa/quality', level: 'II',
    kicker: 'CFA Level II · Financial Statement Analysis',
    title: 'Evaluating the Quality of Financial Reports',
    lead: 'At most frauds, the numbers were there for everyone to see: receivables grew faster than sales, the profit never turned into cash, and once a year a surprising asset appeared. This chapter is about detective work: where to look, what to compare, and what a formula can say about the honesty of a balance sheet.',
    tex: T`M = -4.84 + \htmlClass{c-beta}{0.920\,DSRI + \dots} + \htmlClass{c-prem}{4.670\cdot\text{accruals}}`,
    legend: [['c-beta', 'changes compared with last year'], ['c-prem', 'profit without cash']],
    story: [
      ['qu-rep', '<rect x="30" y="8" width="60" height="50" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M40 20 H80 M40 30 H80 M40 40 H66" stroke="currentColor" stroke-width="3"/><circle cx="82" cy="46" r="10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M89 53 L98 62" stroke="var(--hero-accent)" stroke-width="4"/>', 'Quality of reports', 'Tricks and signs'],
      ['qu-mod', '<path d="M16 50 A44 44 0 0 1 104 50" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 50 L86 24" stroke="var(--hero-accent)" stroke-width="5"/>', 'Models', 'Beneish and Altman'],
      ['qu-earn', '<path d="M12 14 C30 14 40 40 60 42 C80 44 90 42 108 42" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 42 H108" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>', 'Quality of earnings', 'How lasting is it?'],
      ['qu-cf', '<path d="M60 8 C74 26 84 34 84 44 A24 16 0 0 1 36 44 C36 34 46 26 60 8 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M50 42 L58 50 L72 34" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Cash and balance sheet', 'Is there anything behind it?'],
    ],
    secs: [
      ['qu-theory', 'Theory', 'Theory: two questions, in this order', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Quality of reporting</b><p>Is the information accurate and useful for decisions?</p></div>
<div><b>Quality of earnings</b><p>Is the profit sustainable, and is it enough?</p></div>
<div><b>Accruals</b><p>Difference of profit and cash: income without cash, or expenses not yet paid.</p></div>
<div><b>Discretionary accruals</b><p>Not from the usual course of business, but from decisions of management.</p></div>
<div><b>Capitalisation</b><p>An expense is recorded as an asset, and reaches the profit gradually.</p></div>
<div><b>DSO</b><p>Days of sales outstanding: how many days’ sales are in receivables.</p></div>
<div><b>Persistence</b><p>How much of this year’s profit is repeated next year.</p></div>
<div><b>Red flag</b><p>A sign that is not proof, but a reason to ask.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1999 <b>Messod Beneish</b> compared the reports of 74 companies caught manipulating with those of more than two thousand others, and created a score from eight ratios. In 1998 students of Cornell University had already run his model on the then celebrated energy company <b>Enron</b>, and recommended selling it at 48 dollars. The share still rose to 90, then the company went bankrupt in December 2001. Being right and being right at the right time are two different things. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: first the mirror, then the face</h3>
<p>We need answers to two questions. First: does the report show reality, that is, is the mirror clean? Second: is the reality shown good? Bad reporting always makes the profit uncertain. But a clean mirror may also show an ugly face: accurate, honest accounts of a business that is getting worse.</p>
<deal two>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Compliance with the rules is necessary, but not sufficient.</b> Many tricks are entirely legal.</p>
<p><b>2. Similar companies have similar ratios.</b> Every comparison with an industry is based on this.</p>
<p><b>3. Accounting tricks turn back.</b> What is brought forward today will be missing tomorrow. This is why time series are so useful.</p>
<p><b>4. The model is not known to the fraudster.</b> It is. The predictive power of the Beneish model has fallen since it became famous.</p>
</div>`],
      ['qu-rep', 'Quality of reports', 'Quality of reports: tricks and warning signs', T`
<viz cls>
<table class="t"><tr><th>What do they improve?</th><th>How?</th><th>Warning sign</th></tr>
<tr><td><b>Profit</b></td><td>revenue too early: channel stuffing, bill-and-hold sales, fictitious sales; one-off gains as operating; losses in OCI</td><td>receivables grow faster than revenue; large revenue in the last quarter; many returns; operating cash flow below profit; long useful lives; changing classification; pay linked to profit</td></tr>
<tr><td><b>Balance sheet</b></td><td>too optimistic models; too small or too large allowances; low values of identifiable assets, therefore high goodwill</td><td>inventory or receivables among non-current assets; allowance differs from that of competitors, or fluctuates; jumping deferred tax; large off-balance-sheet items</td></tr>
<tr><td><b>Operating cash flow</b></td><td>paying suppliers late; selling receivables; shifting investment inflows into operations</td><td>payables rising while inventory and receivables fall; capitalised expenses; growing bank overdraft</td></tr></table>
<h3>Acquisitions are favourable terrain</h3>
<ul>
<li>With a cash purchase, the operating cash flow of the target appears in ours, while the price is among investments. If we pay with shares, the price does not appear in cash flow at all.</li>
<li>Whoever pays with shares is interested in a high share price before the deal; so are the owners of the target.</li>
<li>If a low value is given to machines and a high one to goodwill, there will be less depreciation later.</li>
<li>A large merger makes the time series incomparable, and may bury old problems.</li>
</ul>
<h3>Seven steps of the evaluation</h3>
<ol class="steps">
<li><b>Company</b><p>Industry, accounting policy, and why this one was chosen.</p></li>
<li><b>Management</b><p>How are they paid? Insider sales, related-party transactions.</p></li>
<li><b>Judgement</b><p>Which items depend on estimates?</p></li>
<li><b>Comparison</b><p>In time and with competitors.</p></li>
<li><b>Warning signs</b><p>From the table above.</p></li>
<li><b>Segments</b><p>Is profit being shifted into the part they want to show?</p></li>
<li><b>Numerical tools</b><p>For example the Beneish model.</p></li>
</ol>`],
      ['qu-mod', 'Models', 'Models: Beneish and Altman', T`
<viz ben>
<table class="t"><tr><th>Index (this year / last year)</th><th>If above 1</th></tr>
<tr><td><b>DSRI</b> days’ receivables</td><td>revenue may have been brought forward</td></tr>
<tr><td><b>GMI</b> gross margin (last year / this year)</td><td>margin has worsened: motive</td></tr>
<tr><td><b>AQI</b> non-current assets other than fixed assets, in proportion</td><td>expenses may have been capitalised</td></tr>
<tr><td><b>SGI</b> sales</td><td>fast growth: pressure to meet expectations</td></tr>
<tr><td><b>DEPI</b> depreciation rate (last year / this year)</td><td>slower depreciation</td></tr>
<tr><td><b>SGAI</b> administrative costs / sales</td><td>worsening efficiency; negative weight in practice</td></tr>
<tr><td><b>Accruals</b> (profit − operating cash flow) / assets</td><td>if positive: profit without cash</td></tr>
<tr><td><b>LEVI</b> debt / assets</td><td>loan covenants under pressure; negative weight in practice</td></tr></table>
<p>The coefficients need not be memorised, but the meaning of each index and of the limit −1.78 has to be known: the higher the score, the more suspicious.</p>
<viz alt>`],
      ['qu-earn', 'Quality of earnings', 'Quality of earnings: sustainable and sufficient', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Persistence</span>$$\footnotesize E_{t+1} = \alpha + \beta_1 E_t + \varepsilon$$<p>Larger β₁: more lasting.</p></div>
<div class="fcard"><span class="flabel">In two parts</span>$$\footnotesize\alpha + \beta_1\text{cash}_t + \beta_2\text{accr}_t$$<p>Usually β₁ &gt; β₂.</p></div>
<div class="fcard"><span class="flabel">Sufficient</span><p>Return above the cost of capital.</p></div>
</div>
<viz pers>
<viz rev>
<viz capx>
<p><b>Further indicators:</b> a company that always just reaches the expectations of analysts; positive profit with negative operating cash flow; corrected reports and penalties (but these arrive too late to be of use).</p>
<div class="compare">
<div><h4>Checking revenue</h4><p>Rules of recognition, right of return → age and turnover of receivables → ratio of cash → physical data (capacity, kilometres, visitors) → trend against competitors → related parties.</p></div>
<div><h4>Checking expenses</h4><p>What do they capitalise? → non-current assets in proportion → depreciation rate against competitors → investments against fixed assets → related parties: is a manager’s private company taking over costs?</p></div>
</div>`],
      ['qu-cf', 'Cash and balance sheet', 'Quality of cash flow and of the balance sheet; sources of information about risk', T`
<div class="compare">
<div><h4>Good cash flow</h4><p>Positive operating cash flow from sustainable sources, enough for investments, dividends and debt. Fluctuates less than that of competitors, and does not drift away from profit.</p></div>
<div><h4>What to check?</h4><p>Unusual items; more inventory and receivables; restructuring provisions (large now, released later); place of interest and dividends (IFRS allows a choice, US GAAP does not).</p></div>
</div>
<p>For a start-up negative operating cash flow is natural. For a mature company negative operating and positive financing cash flow together mean trouble.</p>
<table class="t"><tr><th>Good balance sheet</th><th>What to look for?</th></tr>
<tr><td><b>Complete</b></td><td>take-or-pay contracts, unconsolidated entities, associates close to 50% with much debt</td></tr>
<tr><td><b>Unbiased</b></td><td>pensions, goodwill (is the company worth less than its book value, but there is no impairment?), inventory, unlisted investments, deferred tax</td></tr>
<tr><td><b>Clear</b></td><td>are important items merged into “other”?</td></tr></table>
<h3>Where can we read about risk?</h3>
<table class="t"><tr><th>Source</th><th>What is it good for?</th></tr>
<tr><td>Financial statements</td><td>leverage, interest coverage, fluctuation</td></tr>
<tr><td>Auditor’s report</td><td>qualification, going-concern doubt; change of auditor. Written after the event, and based on data from the company.</td></tr>
<tr><td>Notes</td><td>contingencies, pensions, concentration, instruments</td></tr>
<tr><td>Management commentary</td><td>risks as they see them; compare with last year’s text</td></tr>
<tr><td>Other filings</td><td>late report, change of finance director</td></tr>
<tr><td>Press</td><td>often first, but has to be checked</td></tr></table>`],
      ['qu-prac', 'In practice', 'How is it done in practice? The company that always met expectations', T`
<ol class="steps">
<li><b>Suspicion</b><span class="who">forensic analyst</span><p>A software company has beaten the expected earnings by one cent for 14 quarters in a row.</p></li>
<li><b>Receivables</b><p>DSO: 62, 71, 88, 104 days. Competitors: 60.</p></li>
<li><b>Long-term receivables</b><p>New line: “unbilled revenue, over one year”. With it DSO would be 131.</p></li>
<li><b>Cash</b><p>In three years cumulative profit 410 million, operating cash flow 90 million. Of this 60 is from the sale of receivables.</p></li>
<li><b>Score</b><p>M = −1.2. DSRI 1.5, accruals 9% of assets.</p></li>
<li><b>People</b><p>The finance director left in May “for family reasons”; three board members sold shares.</p></li>
<li><b>Call</b><span class="who">two former salespeople</span><p>At the end of the quarter customers received a letter that they need not pay if they change their mind.</p></li>
<li><b>Decision</b><p>Sell. For five months the share rises further. Then the report is delayed.</p></li>
</ol>`],
    ],
    deals: {
      two: { w: 740, h: 190, aria: 'Two questions about quality', nodes: { R: { x: 115, y: 80, label: 'Report', sub: 'is it honest and useful?', kind: 'me', w: 180 }, N: { x: 380, y: 40, label: 'No', sub: 'earnings cannot be judged', kind: 'mkt', w: 195 }, Y: { x: 380, y: 130, label: 'Yes', sub: 'are earnings good?', kind: 'bank', w: 170 }, L: { x: 635, y: 130, label: 'Lasting, sufficient', sub: 'high quality', kind: 'me', w: 165 } }, edges: [{ from: 'R', to: 'N', color: 'c2' }, { from: 'R', to: 'Y', color: 'c3' }, { from: 'Y', to: 'L', color: 'c3' }], caption: 'High-quality earnings assume high-quality reporting. It is not true the other way round.' },
    },
    viz: { cls: vizCls, ben: vizBen, alt: vizZ, pers: vizPers, rev: vizRev, capx: vizCapx },
    qa: [
      ['What is the relationship between quality of reporting and quality of earnings?', 'High-quality reporting provides accurate, complete information useful for decisions. High-quality earnings are sustainable and give a sufficient return on investment. High-quality earnings assume high-quality reporting, since otherwise earnings cannot be judged. But high-quality reporting may also present low-quality earnings, for example an honest report of one-off gains. Compliance with the standards is a necessary, but not sufficient condition.', ['decision usefulness', 'sustainable, sufficient', 'necessary, not sufficient']],
      ['How should the Beneish model be interpreted, and what are its limits?', 'It is a probit model with eight variables that gives the probability of manipulation; the higher the M-score, the more likely it is, and the limit used is usually −1.78. The components also show where to look: for example a high receivables index refers to revenue brought forward. Its limits are that it uses accounting data, and that managers know it and adapt, so its predictive power has fallen.', ['higher = more suspicious', 'components as clues', 'gaming']],
      ['Why is the accrual component of earnings less lasting?', 'Accruals depend on estimates and judgement, and turn back later: a receivable is either paid or written off, a capitalised expense is depreciated. The cash part is a fact. Therefore in a regression of future earnings the coefficient of the cash part is usually higher. Extreme earnings return to the average, and they do so faster if they contain many accruals, especially discretionary ones.', ['estimates turn back', 'β of cash is higher', 'mean reversion']],
      ['How can aggressive revenue recognition be recognised?', 'Receivables grow faster than revenue, days of sales outstanding rise and are higher than those of competitors, operating cash flow lags behind profit. A large part of revenue comes in the last quarter, then returns grow. The analyst reads the rules of recognition, examines the age of receivables, compares revenue with physical data, and looks for sales to related parties.', ['receivables, DSO', 'cash flow lag', 'physical data, related parties']],
      ['What makes a balance sheet high quality?', 'Completeness: no significant obligations are left out, such as take-or-pay contracts or the debt of unconsolidated entities. Unbiased measurement: pension obligations, goodwill, inventory and unlisted investments are valued with realistic assumptions. Clear presentation: items are separated so that the analyst can understand and compare them with others.', ['completeness', 'unbiased measurement', 'clarity']],
    ],
    probs: [
      ['Receivables under suspicion', 'Revenue 500, then 560; receivables 70, then 98. Growth of both, DSO (closing), DSRI?', [
        ['Growth', T`$$+12\%\ \text{and}\ +40\%$$`],
        ['DSO', T`$$\frac{70}{500}\cdot 365 = 51,\qquad \frac{98}{560}\cdot 365 = 64\ \text{days}$$`],
        ['DSRI', T`$$\frac{64}{51} = 1.25$$ A sign of revenue brought forward.`]]],
      ['M-score', 'DSRI 1.25, GMI 1.10, AQI 1.05, SGI 1.12, DEPI 1.08, SGAI 0.98, accruals 0.03, LEVI 1.10. M? Is it suspicious?', [
        ['Positive items', T`$$1.150 + 0.581 + 0.424 + 0.999 + 0.124 + 0.140 = 3.418$$`],
        ['Negative items', T`$$-4.84 - 0.169 - 0.360 = -5.369$$`],
        ['M', T`$$-1.95 \lt -1.78$$ Not over the limit, but close: DSRI should be looked at.`]]],
      ['Persistence', 'Regression: next earnings = 2 + 0.80 · cash + 0.45 · accruals (percentage of assets). Company A earns 12: 11 cash, 1 accruals. Company B: 4 cash, 8 accruals. Forecasts?', [
        ['A', T`$$2 + 8.8 + 0.45 = 11.25$$`],
        ['B', T`$$2 + 3.2 + 3.6 = 8.8$$`],
        ['Meaning', 'With the same earnings today A is worth more.']]],
      ['Capitalised expenses', 'Operating profit 90, of this 30 of maintenance was capitalised this year (life 6 years, half-year depreciation now). Operating cash flow 140, investments 100. Corrected values?', [
        ['Profit', T`$$90 - 30 + \frac{30}{6}\cdot 0.5 = 62.5$$`],
        ['Operating cash flow', T`$$140 - 30 = 110$$`],
        ['Free cash flow', T`$$140 - 100 = 110 - 70 = 40$$ Unchanged: this cannot be deceived.`]]],
      ['Altman', 'Working capital 5% of assets, retained earnings −10%, EBIT 2%, market value/liabilities 0.4, sales/assets 1.1. Z and its meaning?', [
        ['Calculation', T`$$0.06 - 0.14 + 0.066 + 0.24 + 1.1 = 1.33$$`],
        ['Meaning', 'Below 1.81: high probability of bankruptcy.']]],
    ],
    vignette: '<p><b>Case.</b> Lena Brandt examines Ortex. Data in millions:</p><table class="t"><tr><th></th><th>Year 1</th><th>Year 2</th><th>Year 3</th></tr><tr><td>Revenue</td><td>800</td><td>900</td><td>1,000</td></tr><tr><td>Receivables</td><td>100</td><td>140</td><td>200</td></tr><tr><td>Net income</td><td>60</td><td>75</td><td>92</td></tr><tr><td>Operating cash flow</td><td>62</td><td>40</td><td>12</td></tr><tr><td>Other non-current assets / total assets</td><td>10%</td><td>14%</td><td>19%</td></tr><tr><td>Total assets</td><td>900</td><td>1,050</td><td>1,250</td></tr></table><p>The M-score in year 3 is −1.31. In year 3 the gain on the sale of a warehouse, 15 million, was shown within operating income.</p>',
    mcq: [
      ['DSO in year 3 (closing receivables):', ['46 days', '57 days', '73 days'], 2, '200/1000·365.'],
      ['DSRI in year 3 compared with year 2:', ['1.11', '1.29', '1.43'], 1, '0.200/0.1556.'],
      ['Accruals / total assets in year 3:', ['6.4%', '7.4%', '1.0%'], 0, '(92 − 12)/1250.'],
      ['The growth of other non-current assets suggests:', ['capitalisation of expenses', 'faster depreciation', 'fewer acquisitions'], 0, 'AQI above 1.'],
      ['Based on the M-score the probability of manipulation is:', ['above the usual limit', 'below the usual limit', 'zero'], 0, '−1.31 > −1.78.'],
      ['The treatment of the warehouse is a problem of:', ['measurement', 'classification', 'timing'], 1, 'The amount and the period may be right, but a one-off gain appears in the wrong line and embellishes operating profit.'],
      ['Because of the high accruals, expected earnings of the next year:', ['revert faster to the average', 'are more lasting', 'do not depend on it'], 0, 'The accrual component of earnings is less persistent than the cash component. High accruals therefore announce a faster return to the average.'],
      ['The most convincing single sign of low quality at Ortex is:', ['growth of revenue', 'profit and operating cash flow moving apart', 'growth of total assets'], 1, 'Net income rises from 60 to 92 while operating cash flow falls from 62 to 12. Profits exist more and more on paper only.'],
      ['Which would raise operating cash flow temporarily?', ['paying suppliers earlier', 'selling receivables', 'building up inventory'], 1, 'Tomorrow’s payments are collected today. The effect cannot be repeated without selling ever more receivables.'],
      ['In an acquisition, giving a low value to machines and a high value to goodwill:', ['raises later profits', 'reduces later profits', 'has no effect'], 0, 'Less depreciation.'],
      ['A DEPI of 1.2 means:', ['assets are depreciated faster', 'assets are depreciated more slowly', 'more was invested'], 1, 'The index divides last year’s depreciation rate by this year’s. Above 1 the rate has fallen, for example because useful lives were extended.'],
      ['The auditor’s report is of limited use as a risk indicator, because:', ['it does not deal with going concern', 'it is made after the event and relies on data from the company', 'it is not public'], 1, 'Auditors examine past data on the basis of samples and documents of the company. When their report raises doubts, the market usually already knows.'],
    ],
    sum: {
      formTitle: 'Signs and what they mean',
      formHead: ['Sign', 'Possible cause', 'What to do?'],
      formulas: [['receivables grow faster than revenue', 'revenue too early', 'DSO, age, returns'], ['non-current assets grow faster than revenue', 'capitalised expenses', 'free cash flow, policy'], ['profit above operating cash flow for years', 'accruals', 'persistence, provisions'], ['M > −1.78', 'manipulation is more likely', 'examine the components'], ['Z < 1.81', 'bankruptcy is more likely', 'liquidity, maturity of debt'], ['one-off items every year', 'misclassified operating cost', 'put back into core profit']],
      mistakes: [['Compliant with the rules = good quality.', 'Only a necessary condition.'], ['Higher M = safer.', 'More suspicious. (Z is the opposite.)'], ['High profit continues.', 'Returns to the average.'], ['Cash flow cannot be embellished.', 'Payables, sale of receivables, classification.']],
      terms: [['channel stuffing', 'pushing goods on distributors'], ['bill-and-hold', 'invoiced, but not delivered'], ['discretionary accruals', 'accruals by decision'], ['classification shifting', 'moving items between categories'], ['take-or-pay', 'must be paid even if not taken'], ['propping', 'supporting a listed company by related parties']],
      goals: [['Framework, problems, evaluation of reports', '<a href="#qu-theory">Theory</a>, <a href="#qu-rep">Part 1</a>, T1'], ['Beneish model and others', '<a href="#qu-mod">Part 2</a>, T2, P2, P5'], ['Quality of earnings, persistence, mean reversion', '<a href="#qu-earn">Part 3</a>, T3–T4, P1, P3–P4'], ['Cash flow, balance sheet, risk sources', '<a href="#qu-cf">Part 4</a>, T5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2fsa/banks">Analysis of Financial Institutions</a>, next: <a href="#/cfa2fsa/integration">Integration of Financial Statement Analysis Techniques</a>.',
    },
    defs: { M: ['M-score', 'Above −1.78: suspicious.'], Z: ['Z-score', 'Below 1.81: danger of bankruptcy.'], D: ['Days sales receivable index', ''], E: ['Earnings', ''], b1: ['Persistence of the cash part', ''], b2: ['Persistence of accruals', ''], a: ['Constant', ''] },
    symbols: [['M', 'M'], ['Z', 'Z'], ['DSRI', 'D'], ['E_{t+1}', 'E'], ['E_t', 'E'], [T`\beta_1`, 'b1'], [T`\beta_2`, 'b2'], [T`\alpha`, 'a']],
    terms: [['DSO', 'Days of sales outstanding.'], ['OCI', 'Other comprehensive income.'], ['probit', 'Regression that gives a probability from the normal distribution.'], ['related-party', 'Deal with a person or company close to management or owners.'], ['going-concern', 'Assumption that the company will continue to operate.'], ['covenants', 'Conditions in a loan contract.'], ['EBIT', 'Earnings before interest and taxes.'], ['deferred tax', 'Tax difference between accounting and tax rules, to be settled later.']],
  });
})();
