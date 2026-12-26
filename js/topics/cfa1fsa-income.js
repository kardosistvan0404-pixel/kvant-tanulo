/* CFA Level I · Financial Statement Analysis · Reading 28: Analyzing Income Statements
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, bars, table } = KT.tools;

  function vizPoc(root) {
    const f = frame(root, 'Revenue on a three-year construction', 'A bridge: price 60 million, planned cost 45 million. Revenue is recognized in proportion to the costs incurred.');
    const a = slider(f.ctr, { label: 'Cost in year 1', min: 0, max: 30, step: 1, value: 18, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Cost in year 2', min: 0, max: 30, step: 1, value: 15, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Total planned cost', min: 40, max: 75, step: 1, value: 45, format: n0 }, upd);
    function upd() {
      const C = c.value, x = Math.min(a.value, C), y = Math.min(b.value, C - x), z = C - x - y, R = q => 60 * q / C;
      f.plot.innerHTML = bars([['Year 1', x, 0], ['Year 2', y, x], ['Year 3', z, x + y]].map((q, i) => ({ label: q[0], off: q[2] / C * 100, w: q[1] / C * 100, color: [C1, C3, C5][i], text: n1(R(q[1])) })));
      f.out.innerHTML = `<span>Profit on the whole: <b>${n0(60 - C)}</b></span><span>Profit in year 2: <b>${n1(R(y) - y)}</b></span>`;
      explain(f.calc, [
        ['Stage of completion after the first year:', T`\frac{${x}}{${C}} = ${P(x / C, 1)}\ \Rightarrow\ \text{revenue}\ ${P(x / C, 1)}\cdot 60 = ${F(R(x), 1)}`],
        ['After the second year, cumulatively:', T`\frac{${x} + ${y}}{${C}} = ${P((x + y) / C, 1)}\ \Rightarrow\ ${F(R(x + y), 1)}`],
        ['Revenue of the second year is the difference:', T`${F(R(x + y), 1)} - ${F(R(x), 1)} = ${F(R(y), 1)}`],
        [C > 60 ? 'The project makes a loss. In this case the whole expected loss has to be recognized at once, so the yearly profits above no longer apply.' : 'What the customer has paid so far does not matter. Payment affects only receivables and contract liabilities.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'One machine, two pictures', 'A company earns 100 each year before this machine and tax. The tax rate is 25%, and equity is 500 at the start. Profits stay in the company.');
    const m = slider(f.ctr, { label: 'Price of the machine', min: 20, max: 80, step: 5, value: 60, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Useful life (years)', min: 2, max: 6, step: 1, value: 4, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Look at the calculation of year', min: 1, max: 6, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const N = n.value, M = m.value, Y = [1, 2, 3, 4, 5, 6], cap = t => 0.75 * (100 - (t <= N ? M / N : 0)), exp = t => 0.75 * (100 - (t === 1 ? M : 0));
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0.5, 6.5], label: 'Year', format: an, ticks: Y }, y: { domain: [0, 85], label: 'Net income', format: an }, legend: [{ label: 'Capitalized', color: C1 }, { label: 'Expensed', color: C4 }], series: [{ type: 'line', data: Y.map(t => [t, cap(t)]), color: C1, width: 3 }, { type: 'line', data: Y.map(t => [t, exp(t)]), color: C4, width: 3 }, { type: 'points', data: Y.map(t => [t, cap(t)]), color: C1, r: 5 }, { type: 'points', data: Y.map(t => [t, exp(t)]), color: C4, r: 5 }] });
      const t = y.value, eq = g => { let e = 500; for (let i = 1; i <= t; i++) e += g(i); return e; }, ec = eq(cap), ee = eq(exp), roe = (g, e) => g(t) / (e - g(t) / 2);
      f.out.innerHTML = `<span>Net income in year ${t}: <b>${n1(cap(t))}</b> and <b>${n1(exp(t))}</b></span><span>ROE: <b>${p1(roe(cap, ec))}</b> and <b>${p1(roe(exp, ee))}</b></span>`;
      explain(f.calc, [
        ['Capitalized: only one year’s depreciation is a cost.', T`(100 - ${F(t <= N ? M / N : 0, 1)})\cdot 0.75 = ${F(cap(t), 1)}`],
        ['Expensed: everything in the first year, nothing afterwards.', T`(100 - ${t === 1 ? M : 0})\cdot 0.75 = ${F(exp(t), 1)}`],
        ['Difference in equity at the end of the year (first number: capitalized):', T`${F(ec, 1)} - ${F(ee, 1)} = ${F(ec - ee, 1)}`],
        ['The total profit of all years is the same. Capitalization only shifts it forward in time and smooths it. At the end of the useful life the two companies are identical.', null],
      ]);
    }
    upd();
  }

  function vizInt(root) {
    const f = frame(root, 'Hidden interest: the true coverage', 'EBIT is 200, interest in the income statement is 40. Part of the interest was built into the cost of a new plant.');
    const c = slider(f.ctr, { label: 'Interest capitalized this year', min: 0, max: 60, step: 2, value: 20, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Depreciation of earlier capitalized interest', min: 0, max: 30, step: 1, value: 8, format: n0 }, upd);
    function upd() {
      const a = 200 / 40, b = (200 + d.value) / (40 + c.value);
      f.plot.innerHTML = bars([{ label: 'Reported coverage', w: a * 16, color: MUTED, text: n1(a) }, { label: 'Adjusted coverage', w: b * 16, color: b < 3 ? C2 : C3, text: n1(b) }]);
      f.out.innerHTML = `<span>Adjusted interest coverage: <b>${n2(b)}</b></span>`;
      explain(f.calc, [
        ['Reported:', T`\frac{200}{40} = 5.0`],
        ['Numerator: we add back the depreciation, since it is in fact old interest. Denominator: all interest of this year.', T`\frac{200 + ${d.value}}{40 + ${c.value}} = ${F(b)}`],
        ['The bank expects the capitalized interest to be paid as well. In the cash flow statement it appears among investments, so operating cash flow also looks better than it is.', null],
      ]);
    }
    upd();
  }

  function vizEps(root) {
    const f = frame(root, 'Which securities dilute earnings?', 'Net income 5.0 million, preferred dividend 0.4 million, 2 million shares. Tax rate 25%.');
    const cb = slider(f.ctr, { label: 'Shares per 1,000 of convertible bond', min: 0, max: 80, step: 5, value: 40, format: n0 }, upd);
    const cp = slider(f.ctr, { label: 'Shares from convertible preferred (thousand)', min: 50, max: 400, step: 10, value: 250, format: n0 }, upd);
    const pr = slider(f.ctr, { label: 'Average share price (options: 300 thousand at 20)', min: 10, max: 50, step: 1, value: 30, format: n0 }, upd);
    function upd() {
      // convertible bond: 5 million at 6%; thousands of shares, thousand euros
      const basic = 4600 / 2000, int = 5000 * 0.06 * 0.75, nb = 5 * cb.value, rb = nb ? int / nb : Infinity, rp = 400 / cp.value, no = pr.value > 20 ? 300 * (1 - 20 / pr.value) : 0;
      // most dilutive first
      let N = 4600, S = 2000 + no, used = []; if (no) used.push('options');
      [['preferred shares', 400, cp.value, rp], ['bond', int, nb, rb]].sort((a, b) => a[3] - b[3]).forEach(q => { if (q[3] < N / S) { N += q[1]; S += q[2]; used.push(q[0]); } });
      const dil = N / S;
      f.plot.innerHTML = bars([{ label: 'Basic EPS', w: basic * 35, color: C1, text: n2(basic) }, { label: 'Diluted EPS', w: dil * 35, color: C3, text: n2(dil) }, { label: 'Bond: per new share', w: Math.min(100, rb * 35), color: used.includes('bond') ? C4 : MUTED, text: nb ? n2(rb) : 'none' }, { label: 'Preferred: per new share', w: Math.min(100, rp * 35), color: used.includes('preferred shares') ? C5 : MUTED, text: n2(rp) }]);
      f.out.innerHTML = `<span>Diluted EPS: <b>${n2(dil)}</b></span><span>Dilutive: <b>${used.join(', ') || 'none'}</b></span>`;
      explain(f.calc, [
        ['Basic EPS:', T`\frac{5000 - 400}{2000} = 2.30`],
        ['Options by the treasury stock method (in thousand shares):', no ? T`300\cdot\Big(1 - \frac{20}{${pr.value}}\Big) = ${F(no, 1)}` : T`\text{price} \le 20:\ \text{nobody would exercise them}`],
        ['Convertible bond: after-tax interest on one new share.', nb ? T`\frac{5000\cdot 6\%\cdot 0.75}{${nb}} = \frac{225}{${nb}} = ${F(rb)}` : T`\text{no new shares}`],
        ['Convertible preferred: dividend on one new share.', T`\frac{400}{${cp.value}} = ${F(rp)}`],
        ['We put in only what reduces EPS, beginning with the smallest:', T`\frac{${F(N, 0)}}{${F(S, 1)}} = ${F(dil)}`],
      ]);
    }
    upd();
  }

  function vizCs(root) {
    const f = frame(root, 'From revenue to net income', 'Every step in percent of revenue. This is the vertical common-size income statement.');
    const g = slider(f.ctr, { label: 'Cost of goods sold', min: 0.2, max: 0.8, step: 0.01, value: 0.55, format: p0 }, upd);
    const o = slider(f.ctr, { label: 'Selling, general, research', min: 0.05, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Interest', min: 0, max: 0.1, step: 0.005, value: 0.02, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Effective tax rate', min: 0, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const gm = 1 - g.value, om = gm - o.value, pm = om - i.value, tx = Math.max(0, pm) * t.value, nm = pm - tx, w = x => Math.max(0, x) * 100;
      f.plot.innerHTML = bars([{ label: 'Revenue', w: 100, color: MUTED, text: '100%' }, { label: 'Gross profit', w: w(gm), color: C1, text: p1(gm) }, { label: 'Operating profit', w: w(om), color: C5, text: p1(om) }, { label: 'Pretax profit', w: w(pm), color: C4, text: p1(pm) }, { label: 'Net income', w: w(nm), color: C3, text: p1(nm) }]);
      f.out.innerHTML = `<span>Net profit margin: <b>${p1(nm)}</b></span>`;
      explain(f.calc, [
        ['Gross profit margin:', T`100\% - ${P(g.value, 0)} = ${P(gm, 0)}`],
        ['Operating margin:', T`${P(gm, 0)} - ${P(o.value, 0)} = ${P(om, 0)}`],
        ['Pretax margin:', T`${P(om, 0)} - ${P(i.value, 1)} = ${P(pm, 1)}`],
        ['Net profit margin. We give tax in percent of pretax profit, not of revenue:', pm > 0 ? T`${P(pm, 1)}\cdot(1 - ${F(t.value)}) = ${P(nm, 1)}` : T`\text{loss: no tax}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fsa/income',
    kicker: 'CFA Level I · Financial Statement Analysis · Reading 28',
    title: 'Analyzing Income Statements',
    lead: 'When does a gym earn the money of a yearly pass: in January, when we pay, or over twelve months, while we (perhaps) go there? The income statement consists of such decisions. This chapter shows when revenue and costs may be recorded, how profit can be moved in time without breaking a rule, and how much of it belongs to one share.',
    tex: T`\text{EPS} = \frac{\htmlClass{c-beta}{\text{net income} - \text{preferred dividends}}}{\htmlClass{c-prem}{\text{weighted average number of shares}}}`,
    legend: [['c-beta', 'what belongs to common shareholders'], ['c-prem', 'weighted by time']],
    story: [
      ['is-rev', '<path d="M14 52 V44 H34 V34 H56 V24 H78 V12 H106" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 54 H108" stroke="currentColor" stroke-width="3"/>', 'Revenue', 'When has it been earned?'],
      ['is-exp', '<rect x="14" y="16" width="16" height="38" fill="currentColor"/><path d="M40 34 H52 M46 28 L54 34 L46 40" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><path d="M62 44 h10 v10 h-10z M76 44 h10 v10 h-10z M90 44 h10 v10 h-10z" fill="currentColor"/>', 'Expenses', 'Now or over years?'],
      ['is-non', '<path d="M10 44 H48 L56 12 L64 54 L70 44 H110" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="56" cy="12" r="5" fill="var(--hero-accent)"/>', 'One-off items', 'Will it happen again?'],
      ['is-eps', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 32 V8 M60 32 L80 44 M60 32 L40 44" stroke="var(--hero-accent)" stroke-width="3"/>', 'EPS', 'What one share gets'],
    ],
    secs: [
      ['is-theory', 'Theory', 'Theory: profit is an opinion', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Revenue</b><p>The value of goods and services transferred to customers, less discounts and expected returns.</p></div>
<div><b>Cost of goods sold (COGS)</b><p>What the goods sold cost to buy or make.</p></div>
<div><b>Gross profit</b><p>Revenue minus cost of goods sold.</p></div>
<div><b>Operating profit (EBIT)</b><p>What remains after overheads, before interest and tax.</p></div>
<div><b>Net income</b><p>What remains at the end. The “bottom line”.</p></div>
<div><b>Accounts receivable</b><p>Already earned, not yet paid by the customer.</p></div>
<div><b>Unearned (deferred) revenue</b><p>Already paid by the customer, not yet earned. A liability.</p></div>
<div><b>EPS</b><p>Earnings per share: the profit belonging to one common share.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>For ships of the Middle Ages accounts were settled at the end of the voyage: everything was sold, and the money divided. A company that lives for ever has no end of voyage. <b>Yearly</b> profit therefore had to be invented, and with it the question of which year an event belongs to. The rules for revenue were made largely uniform by IFRS 15 and the American ASC 606, in force since 2018. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: cash is a fact, profit is an opinion</h3>
<p>Under <b>accrual accounting</b> we record revenue when we have <b>performed</b>, and a cost when its benefit has been <b>used up</b>. This gives a better picture of performance than the bank account, but it requires estimates. The more estimates, the more room for embellishment.</p>
<div class="compare">
<div><b>Aggressive accounting</b><p>Revenue earlier, costs later. More profit now, less in future.</p></div>
<div><b>Conservative accounting</b><p>Revenue later, costs earlier. Less profit now, more in future.</p></div>
</div>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The customer will probably pay.</b> Without this there is no contract in the accounting sense, and no revenue either.</p>
<p><b>2. Progress can be measured reliably.</b> On long projects revenue depends on the planned total cost. If the plan is too optimistic, so is the profit.</p>
<p><b>3. Costs can be matched to revenue.</b> For goods sold this is easy, for the salary of an accountant impossible, so the latter is a cost of the period.</p>
<p><b>4. In diluted EPS everything was converted at the beginning of the year.</b> This is a “what if” calculation. It shows the worst case for existing owners.</p>
</div>`],
      ['is-rev', 'Revenue', 'Recognizing revenue', T`
<p>The central principle: we recognize revenue when we have <b>transferred control</b> of the good or service to the customer. Five steps:</p>
<ol class="steps">
<li><b>Identify the contract</b><p>Rights and obligations are fixed, and payment is probable.</p></li>
<li><b>Identify the performance obligations</b><p>What have we promised that is useful in itself? Phone and two years of service: two obligations.</p></li>
<li><b>Determine the transaction price</b><p>The amount expected. It can also be variable, for example a bonus for early completion.</p></li>
<li><b>Allocate the price</b><p>Among the obligations.</p></li>
<li><b>Recognize revenue when the obligation is satisfied</b><p>At a point in time or over time.</p></li>
</ol>
<p><b>Over time</b> we recognize it if any of these holds: the customer benefits continuously (cleaning), we work on the customer’s asset (building on their land), or the asset is useless to others <i>and</i> we are entitled to payment for work already done.</p>
<viz poc>
<h3>Special cases</h3>
<table class="t"><tr><th>Case</th><th>What is the revenue?</th></tr>
<tr><td><b>Agent or principal</b></td><td>The principal bears inventory and credit risk and is responsible for performance: <b>full price</b>. An agent only mediates: <b>commission</b>. Same profit, quite different margin.</td></tr>
<tr><td><b>Franchise</b></td><td>Own restaurants, fees and royalties, and supplies: three separate categories. The entrance fee is spread over the term.</td></tr>
<tr><td><b>Software licence</b></td><td>“As is” licence: <b>at once</b>. If the supplier keeps updating it, or it runs in the cloud: <b>over the term</b>.</td></tr>
<tr><td><b>Bill-and-hold</b></td><td>Before delivery only if the customer asked for it, the goods are ready, separated, and cannot be given to another customer.</td></tr></table>
<p>Commissions paid to obtain a long-term contract have to be capitalized and spread over the contract. Disclosures: revenue by category, contract balances, remaining obligations, judgements.</p>`],
      ['is-exp', 'Expenses', 'Recognizing expenses: now or later?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Matching</span><p>In the same period as the revenue it produces. Cost of goods sold, expected warranty repairs, expected bad debts.</p></div>
<div class="fcard"><span class="flabel">Period cost</span><p>Cannot be tied to revenue. Office rent, administration: when incurred.</p></div>
<div class="fcard"><span class="flabel">Capitalization</span><p>Benefits for several years: first an asset, then depreciation (machine), amortization (patent) or depletion (mine).</p></div>
</div>
<h3>What belongs to the cost of the asset?</h3>
<p>Purchase price, taxes, transport, installation: everything <b>needed to put the asset into use</b>. A later replacement that lengthens its life as well. <b>Not</b> included: training of employees, regular maintenance, repairs.</p>
<viz cap>
<table class="t"><tr><th>Compared with expensing, capitalizing means</th><th>First year</th><th>Later years</th></tr>
<tr><td>Net income, ROE, ROA</td><td>higher</td><td>lower</td></tr><tr><td>Assets, equity</td><td>higher</td><td>higher, but converging</td></tr><tr><td>Operating cash flow (CFO)</td><td>higher</td><td>nearly the same (only taxes differ)</td></tr><tr><td>Investing cash flow (CFI)</td><td>lower</td><td>the same</td></tr><tr><td>Debt ratios</td><td>lower</td><td>lower, but converging</td></tr><tr><td>Volatility of profit</td><td>lower</td><td></td></tr></table>
<p>A growing company that capitalizes more every year than it writes off can show the higher profit <b>permanently</b>.</p>
<h3>Capitalized interest</h3>
<p>During the construction of our own plant interest becomes part of the cost of the plant. It appears not as interest but later as depreciation.</p>
<viz int>
<h3>Research and development</h3>
<table class="t"><tr><th></th><th>IFRS</th><th>US GAAP</th></tr><tr><td>Research</td><td>expense</td><td>expense</td></tr><tr><td>Development</td><td>asset, if conditions are met</td><td>expense</td></tr><tr><td>Software for sale</td><td>like development</td><td>asset after technological feasibility</td></tr></table>`],
      ['is-non', 'One-off items', 'Nonrecurring items and changes in accounting', T`
<div class="compare">
<div><b>Unusual or infrequent items</b><p>Restructuring, impairment, sale of a plant. <b>Before</b> tax, <b>within</b> income from continuing operations.</p></div>
<div><b>Discontinued operations</b><p>A distinct business that management has decided to dispose of. <b>After</b> tax, <b>below</b> income from continuing operations.</p></div>
</div>
<p>In forecasts we usually leave out discontinued operations. With the first group we must think: if a company has “one-off” restructuring every second year, that is a normal cost.</p>
<h3>If the accounting changes</h3>
<table class="t"><tr><th>What changed?</th><th>Example</th><th>Treatment</th></tr>
<tr><td><b>Accounting policy</b></td><td>from LIFO to FIFO</td><td><b>retrospective</b>: previous years are restated</td></tr>
<tr><td><b>Accounting estimate</b></td><td>life of a machine from 8 to 10 years</td><td><b>prospective</b>: only from now on</td></tr>
<tr><td><b>Correction of an error</b></td><td>a cost left out earlier</td><td><b>restatement</b> of previous years, with disclosure</td></tr></table>
<p>With <b>modified retrospective</b> application only the opening balances are corrected. None of the three usually changes cash. An error correction is a sign of weak internal controls.</p>
<div class="box warn"><p><b>Hidden change:</b> after an acquisition, or when exchange rates move, revenue also changes without the original business having grown. Companies do not have to disclose this separately, so we have to look for it.</p></div>`],
      ['is-eps', 'EPS', 'Basic and diluted earnings per share', T`
<h3>Basic EPS</h3>
$$\text{basic EPS} = \frac{\text{net income} - \text{preferred dividends}}{\text{weighted average number of common shares}}$$
<deal shares>
<ul><li>Newly issued shares count from the day of issue, repurchased ones until the day of repurchase.</li><li>A <b>stock split</b> or <b>stock dividend</b> has to be applied <b>retroactively</b> to everything before it, since nobody has become richer or poorer.</li><li>Dividends on <i>common</i> shares are not subtracted.</li></ul>
<h3>Diluted EPS</h3>
$$\text{diluted EPS} = \frac{NI - D_{pref} + D_{conv} + I(1-t)}{N + N_{conv} + N_{opt}}$$
<viz eps>
<table class="t"><tr><th>Security</th><th>Numerator</th><th>Denominator</th></tr>
<tr><td>Convertible preferred</td><td>+ its dividend</td><td>+ new shares</td></tr>
<tr><td>Convertible bond</td><td>+ interest · (1 − t)</td><td>+ new shares</td></tr>
<tr><td>Options, warrants</td><td>nothing</td><td>+ N · (1 − exercise price / average price)</td></tr></table>
<details class="derive"><summary>Where does the treasury stock method come from?</summary>
<p>Suppose all $N$ options are exercised at the price $X$. The company receives $NX$, and buys back shares with it at the average market price $\bar S$: $NX/\bar S$ of them. The increase is</p>
$$N - \frac{NX}{\bar S} = N\Big(1 - \frac{X}{\bar S}\Big)$$
<p>If $\bar S \le X$, nobody exercises the option, so there is no dilution.</p></details>
<div class="box warn"><p><b>Antidilutive securities</b> would increase EPS. They must be left out. So diluted EPS can never be greater than basic EPS. Quick test: is the addition to the numerator per new share smaller than EPS?</p></div>`],
      ['is-cs', 'Common-size, margins', 'Common-size income statement and margins', T`
<viz cs>
<div class="fgrid">
<div class="fcard"><span class="flabel">Gross profit margin</span>$$\frac{\text{revenue} - \text{COGS}}{\text{revenue}}$$<p>Pricing power and production efficiency.</p></div>
<div class="fcard"><span class="flabel">Operating margin</span>$$\frac{\text{operating profit}}{\text{revenue}}$$<p>Also contains overheads.</p></div>
<div class="fcard"><span class="flabel">Net profit margin</span>$$\frac{\text{net income}}{\text{revenue}}$$<p>After interest and tax as well.</p></div>
</div>
<p>The comparison can go through time (<b>time-series</b>) or across companies (<b>cross-sectional</b>). Differences reveal strategy: high gross margin with high research spending suggests differentiation, low margins with large volume cost leadership.</p>`],
      ['is-prac', 'In practice', 'How does an analyst “clean” the profit?', T`
<p>A maker of medical devices reports 35% growth in profit. The analyst wants to know how much of this can be repeated.</p>
<ol class="steps">
<li><b>Revenue note</b><span class="who">analyst</span><p>From this year three-year service contracts are recognized at delivery. This moved 14 million from the future to the present.</p></li>
<li><b>Capitalized costs</b><span class="who">note on intangible assets</span><p>Development costs capitalized rose from 5 to 19 million. She recalculates as if both years had been expensed.</p></li>
<li><b>One-off items</b><span class="who">below operating profit</span><p>8 million gain on the sale of an office building. She takes it out.</p></li>
<li><b>Table</b><span class="who">spreadsheet</span><p>Reported profit 104 million. Less 14, less 19 of capitalized development, less 8: together 41 before tax, about 31 after tax. About 73 remains.</p></li>
<li><b>Same with last year</b><span class="who">analyst</span><p>Last year’s reported profit was 77 million. Less 5 of capitalized development, about 4 after tax: 73. True growth is practically zero, not 35%.</p></li>
<li><b>Question on the earnings call</b><span class="who">to the CFO</span><p>“What would revenue have been under last year’s policy?” The answer, or its absence, goes into the report.</p></li>
</ol>`],
    ],
    deals: {
      shares: { type: 'cf', n: 12, ticks: ['Jan 1', '', '', 'Apr 1', '', '', '', '', 'Sep 1', '', '', '', 'Dec 31'], rowH: 58, left: 150, right: 60, aria: 'Weighted average number of shares over the year', rows: [
        { name: 'Shares', sub: 'thousand', flows: [{ t: 0, v: 1, text: '1,000', color: 'c1' }, { t: 3, v: 0.4, text: '+400 issue', color: 'c3' }, { t: 8, v: -0.3, text: '−300 buyback', color: 'c2' }] }],
        caption: 'Weighted average: 1,000 · 12/12 + 400 · 9/12 − 300 · 4/12 = 1,000 + 300 − 100 = 1,200 thousand. If there were a 2-for-1 split on October 1, all of it would have to be doubled: 2,400 thousand.' },
    },
    viz: { poc: vizPoc, cap: vizCap, int: vizInt, eps: vizEps, cs: vizCs },
    qa: [
      ['State the five steps of revenue recognition and explain them on an example.', 'Example: a telephone company sells a phone with two years of service for 960. (1) The contract is signed and payment is probable. (2) Two obligations: the phone and the service, both useful in themselves. (3) The transaction price is 960. (4) Allocated by stand-alone prices, for example 400 and 560. (5) The 400 is recognized when the phone is handed over, the 560 evenly over 24 months. When and how the customer pays affects only receivables and contract liabilities, not the timing of revenue.', ['five steps', 'separate obligations', 'allocation', 'control transferred']],
      ['How does capitalizing affect the financial statements compared with expensing?', 'In the first year net income, assets, equity, ROE and ROA are higher, and the debt ratios are lower. In later years depreciation reduces profit, so net income and ROE are lower than with expensing. Total profit over the whole life is the same. The payment appears in CFI rather than CFO, so operating cash flow is higher. Total cash differs only because of the timing of taxes. A growing firm may keep the advantage as long as it capitalizes more than it writes off.', ['higher profit first', 'lower later', 'CFO up, CFI down', 'total equal']],
      ['Why must an analyst treat capitalized interest separately?', 'The interest on loans financing construction is added to the cost of the asset, so it is missing from interest expense, and reaches the income statement later as depreciation. Reported interest coverage therefore looks too good, and so does CFO, because the payment is among investments. The analyst adds this year’s capitalized interest to interest expense, and adds back to EBIT the depreciation of interest capitalized earlier.', ['part of the asset', 'coverage overstated', 'CFO overstated', 'adjustment']],
      ['What is the difference between a change in accounting policy and a change in an estimate?', 'A change in policy means a different method, for example another inventory method. It has to be applied retrospectively: earlier years are restated so that the series remains comparable. A change in an estimate, for example the useful life of a machine, follows from new information, and affects only the current and future periods. The correction of an error also requires restatement and may point to weak internal controls. An analyst should ask why the estimate was changed, since a longer life raises profit immediately.', ['policy retrospective', 'estimate prospective', 'error restated', 'motive']],
      ['How do we calculate diluted EPS, and what is an antidilutive security?', T`Starting from basic EPS we calculate what would have happened if the potential shares had existed from the beginning of the year. For a convertible preferred we add its dividend to the numerator, for a convertible bond the after-tax interest, and in both cases the new shares to the denominator. For options we use the treasury stock method: only $N(1 - X/\bar S)$ new shares count. A security is antidilutive if EPS would <i>rise</i> with it. This has to be left out, and so each security has to be examined separately.`, ['if converted', 'after-tax interest', 'treasury stock method', 'antidilutive left out']],
      ['How would you use one-off items in forecasting?', 'Discontinued operations are shown separately, after tax, and will not produce profit in future, so I leave them out. Unusual items are within continuing operations, before tax. I look at their history: if there are restructuring costs every few years, part of them belongs in the normal cost level. I take out a gain on the sale of a building. It is important to be symmetrical and remove one-off gains just as one-off losses.', ['discontinued left out', 'look at history', 'symmetrical', 'tax effect']],
    ],
    probs: [
      ['Long-term contract', 'A shipyard builds a ferry for 80 million; planned cost is 64 million. Costs: year 1 24 million, year 2 28 million. The customer has paid 50 million so far. What are the revenue and profit in year 2?', [
        ['Year 1', T`$$\frac{24}{64} = 37.5\%\ \Rightarrow\ 30\ \text{million}$$`],
        ['Year 2, cumulatively', T`$$\frac{52}{64} = 81.25\%\ \Rightarrow\ 65\ \text{million}$$`],
        ['Revenue of year 2', T`$$65 - 30 = 35\ \text{million}$$`],
        ['Profit of year 2', T`$$35 - 28 = 7\ \text{million}$$`],
        ['Remark', 'The payment of 50 million has no influence on revenue. Recognized so far: 65, paid: 50, so there is a contract asset of 15 million.']]],
      ['Weighted average number of shares', 'At the start of the year there are 600 thousand shares. On May 1 the company issues 150 thousand. On July 1 there is a 20% stock dividend. On October 1 it buys back 80 thousand. What is the weighted average?', [
        ['Opening shares, adjusted', T`$$600\cdot 1.2\cdot \tfrac{12}{12} = 720$$`],
        ['Issue, adjusted (before the stock dividend)', T`$$150\cdot 1.2\cdot \tfrac{8}{12} = 120$$`],
        ['Buyback, not adjusted (after it)', T`$$-80\cdot \tfrac{3}{12} = -20$$`],
        ['Total', T`$$720 + 120 - 20 = 820\ \text{thousand}$$`]]],
      ['Diluted EPS', 'Net income 3.2 million, preferred dividend 0.2 million (not convertible), 1 million shares. Convertible bond: 4 million, 5%, 200 thousand shares. Options: 100 thousand, exercise price 24, average price 32. Tax rate 25%.', [
        ['Basic EPS', T`$$\frac{3.2 - 0.2}{1.0} = 3.00$$`],
        ['Bond', T`$$\frac{4\,000\,000\cdot 5\%\cdot 0.75}{200\,000} = \frac{150\,000}{200\,000} = 0.75 \lt 3.00$$ Dilutive.`],
        ['Options', T`$$100\,000\cdot\Big(1 - \frac{24}{32}\Big) = 25\,000$$`],
        ['Diluted EPS', T`$$\frac{3\,000\,000 + 150\,000}{1\,000\,000 + 200\,000 + 25\,000} = \frac{3.15}{1.225} = 2.57$$`]]],
      ['What do we capitalize?', 'A printing machine: price 400,000, transport 12,000, installation 18,000, training of operators 9,000, yearly maintenance 6,000. In year 6 a new engine for 70,000 extends its life by four years. Classify the items.', [
        ['Capitalized at the beginning', T`$$400 + 12 + 18 = 430\ \text{thousand}$$`],
        ['Expensed', 'Training (it makes the people ready, not the machine) and maintenance.'],
        ['Year 6', 'The 70,000 is capitalized, since it lengthens the life.'],
        ['Yearly depreciation if the life is 10 years and there is no residual value', T`$$\frac{430}{10} = 43\ \text{thousand}$$`]]],
      ['Capitalized interest', 'EBIT 90 million, interest expense 18 million. 12 million of interest was capitalized this year, and depreciation contains 3 million of earlier capitalized interest. Operating cash flow is 75 million. Adjust.', [
        ['Reported coverage', T`$$\frac{90}{18} = 5.0$$`],
        ['Adjusted coverage', T`$$\frac{90 + 3}{18 + 12} = 3.1$$`],
        ['Adjusted CFO', T`$$75 - 12 = 63\ \text{million}$$`],
        ['Interpretation', 'The company’s debt is noticeably heavier than the reported ratio suggests.']]],
    ],
    mcq: [
      ['The last step of revenue recognition is:', ['identifying the contract', 'recognizing revenue when the obligation is satisfied', 'allocating the price'], 1, 'The five steps end with this.'],
      ['A customer pays 1,200 on October 1 for a year of insurance. The insurer’s revenue this year is:', ['300', '900', '1,200'], 0, 'Three months out of twelve. The remaining 900 is a liability.'],
      ['Project: price 50, planned cost 40, costs so far 10. Revenue so far:', ['10', '12.5', '25'], 1, T`$10/40 = 25\%$, and $25\%\cdot 50 = 12.5$.`],
      ['An online platform mediates the sale of a flat for 300,000 at a commission of 2%. Its revenue is:', ['6,000', '300,000', '294,000'], 0, 'It is an agent, so its revenue is the commission.'],
      ['Compared with expensing, capitalizing causes in the first year:', ['lower operating cash flow', 'higher net income', 'lower equity'], 1, 'Only part of the amount reaches the income statement.'],
      ['Which cannot be capitalized as part of the cost of a machine?', ['Installation', 'Transport', 'Training of workers'], 2, 'It is not needed to make the asset ready for use.'],
      ['Under IFRS, development costs:', ['must always be expensed', 'may be capitalized if conditions are met', 'are always capitalized'], 1, 'Research costs, however, have to be expensed.'],
      ['Results of discontinued operations are shown:', ['before tax, among operating costs', 'after tax, below income from continuing operations', 'only in the notes'], 1, 'Separately, because they are not expected to recur.'],
      ['A company changes the useful life of its machines from 10 to 14 years. This is:', ['a change in estimate, applied prospectively', 'a change in policy, applied retrospectively', 'a correction of an error'], 0, 'New information about the future.'],
      ['Net income 2.0 million, preferred dividend 0.2 million, common dividend 0.5 million, 1.2 million shares on average. Basic EPS:', ['1.08', '1.50', '1.67'], 1, T`$(2.0 - 0.2)/1.2 = 1.50$. The common dividend does not count.`],
      ['200 thousand options, exercise price 30, average price 40, year-end price 50. How many new shares are in the denominator of diluted EPS?', ['50 thousand', '80 thousand', '150 thousand'], 0, T`$200\cdot(1 - 30/40) = 50$. The average price counts.`],
      ['Diluted EPS:', ['may be greater than basic EPS', 'cannot be greater than basic EPS', 'is always equal to basic EPS'], 1, 'Antidilutive securities have to be left out.'],
    ],
    sum: {
      formulas: [
        ['revenue on a long project', T`$\dfrac{\text{costs so far}}{\text{planned total}}\cdot \text{price}$`, 'cumulatively, then subtract earlier years'],
        ['basic EPS', T`$\dfrac{NI - D_{pref}}{\bar N}$`, 'common dividends do not count'],
        ['shares from options', T`$N\Big(1 - \dfrac{X}{\bar S}\Big)$`, 'average price, not year-end price'],
        ['convertible bond', T`numerator $+I(1-t)$, denominator $+$ new shares`, 'interest after tax'],
        ['adjusted interest coverage', T`$\dfrac{\text{EBIT} + \text{depreciation of cap. interest}}{\text{interest} + \text{capitalized interest}}$`, 'both places'],
        ['effective tax rate', T`$\dfrac{\text{tax expense}}{\text{pretax profit}}$`, 'not in percent of revenue'],
      ],
      mistakes: [['Recording revenue when the money comes in.', 'Transfer of control matters.'], ['Applying a stock dividend also to shares issued after it.', 'Only to everything before it.'], ['Using the year-end share price for options.', 'The average of the year is needed.'], ['Including an antidilutive security.', 'It would raise EPS, so it is left out.'], ['“Capitalizing increases the total profit.”', 'It only shifts it in time.'], ['Adding back interest without tax.', 'The tax advantage is also lost on conversion.']],
      terms: [['performance obligation', 'a promise of a distinct good or service'], ['matching principle', 'cost in the same period as the revenue'], ['capitalizing', 'recording as an asset'], ['discontinued operation', 'a distinct business to be disposed of'], ['retrospective application', 'earlier years are restated'], ['prospective application', 'only from now on'], ['dilutive security', 'reduces EPS when converted'], ['treasury stock method', 'the company would buy back shares with the exercise price'], ['common-size', 'everything in percent of revenue'], ['bill-and-hold', 'invoiced but kept by the seller']],
      goals: [['Principles of revenue recognition and their implications', '<a href="#is-rev">Part 1</a>, T1, P1'], ['Expense recognition, capitalizing and expensing', '<a href="#is-exp">Part 2</a>, T2, T3, P4, P5'], ['Nonrecurring items and changes in accounting policies', '<a href="#is-non">Part 3</a>, T4, T6'], ['Calculate basic and diluted EPS', '<a href="#is-eps">Part 4</a>, T5, P2, P3'], ['Common-size income statements and ratios', '<a href="#is-cs">Part 5</a>']],
      note: '<b>Which year is your exam?</b> The Financial Statement Analysis readings are the same in 2026 and 2027.',
    },
    defs: { NI: ['Net income', ''], Dp: ['Preferred dividends', 'Paid on all preferred shares.'], Dc: ['Convertible preferred dividends', 'Not paid if the shares are converted.'], I: ['Interest on the convertible bond', ''], t: ['Tax rate', ''], N: ['Number of shares', 'Weighted average, or number of options.'], X: ['Exercise price', 'The price at which the option holder may buy.'], S: ['Average market price', 'Average over the year.'] },
    symbols: [['NI', 'NI'], ['D_{pref}', 'Dp'], ['D_{conv}', 'Dc'], [T`\bar S`, 'S'], [T`\bar N`, 'N']],
    terms: [['treasury stock method', 'The company would use the exercise price to buy back shares.'], ['warrants', 'Options issued by the company itself on its own shares.'], ['stock dividend', 'Additional shares instead of cash, in proportion to holdings.'], ['stock split', 'One share is divided into several.'], ['restructuring', 'Reorganization: closing plants, dismissing staff.'], ['impairment', 'Writing down an asset that is worth less than its book value.'], ['depreciation', 'Spreading the cost of a tangible asset over its life.'], ['amortization', 'Spreading the cost of an intangible asset over its life.'], ['depletion', 'Spreading the cost of a mine or oil field.'], ['royalties', 'Fees in proportion to sales for using a brand or right.'], ['contract liabilities', 'Money received for work not yet done.'], ['contract asset', 'Work done but not yet invoiced or paid.'], ['pricing power', 'The ability to raise prices without losing many customers.'], ['cost leadership', 'Strategy of being the cheapest producer.']],
  });
})();
