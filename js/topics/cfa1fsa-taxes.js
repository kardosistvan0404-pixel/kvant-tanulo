/* CFA Level I · Financial Statement Analysis · Reading 35: Analysis of Income Taxes
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, bars, table } = KT.tools;

  function vizDtl(root) {
    const f = frame(root, 'A machine with two lives', 'The machine costs 120. In the books it is written off straight-line over 6 years. The tax office allows a faster rate.');
    const n = slider(f.ctr, { label: 'Life by tax rules (years)', min: 1, max: 6, step: 1, value: 3, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate', min: 0.1, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'Year examined', min: 1, max: 6, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const N = n.value, bk = i => 120 - 20 * i, tb = i => Math.max(0, 120 - 120 / N * i), Y = [0, 1, 2, 3, 4, 5, 6], i = y.value, D = j => (bk(j) - tb(j)) * t.value;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 6.2], label: 'Year', format: an, ticks: Y }, y: { domain: [0, 128], label: 'Value', format: an }, legend: [{ label: 'Book value', color: C1 }, { label: 'Tax base', color: C4 }, { label: 'Deferred tax liability', color: C2 }], series: [{ type: 'line', data: Y.map(j => [j, bk(j)]), color: C1, width: 3 }, { type: 'line', data: Y.map(j => [j, tb(j)]), color: C4, width: 3 }, { type: 'line', data: Y.map(j => [j, D(j)]), color: C2, width: 3 }, { type: 'segment', from: [i, tb(i)], to: [i, bk(i)], color: C5, width: 5 }, { type: 'points', data: [[i, D(i)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Deferred tax liability at the end of year ${i}: <b>${n1(D(i))}</b></span><span>Change this year: <b>${D(i) - D(i - 1) >= 0 ? '+' : '−'}${n1(Math.abs(D(i) - D(i - 1)))}</b></span>`;
      explain(f.calc, [
        ['Book value:', T`120 - ${i}\cdot 20 = ${bk(i)}`],
        ['Tax base: what may still be deducted later.', T`\max\big(0;\ 120 - ${i}\cdot ${F(120 / N, 0)}\big) = ${F(tb(i), 0)}`],
        ['Temporary difference (purple section), and the tax on it:', T`(${bk(i)} - ${F(tb(i), 0)})\cdot ${F(t.value)} = ${F(D(i), 1)}`],
        [D(i) > D(i - 1) ? 'We pay less tax now than what belongs to accounting profit. The difference is a debt for later.' : 'The difference is shrinking: now we pay back the tax postponed earlier.', null],
      ]);
    }
    upd();
  }

  function vizExp(root) {
    const f = frame(root, 'From the tax return to the income statement', 'Pretax accounting profit is 200, tax rate 25%. Set what the tax office sees differently.');
    const d = slider(f.ctr, { label: 'Extra tax depreciation', min: 0, max: 100, step: 5, value: 40, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Warranty cost not yet accepted', min: 0, max: 60, step: 5, value: 20, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Fine, never accepted', min: 0, max: 60, step: 5, value: 0, format: n0 }, upd);
    function upd() {
      const ti = 200 - d.value + w.value + x.value, pay = ti * 0.25, a = d.value * 0.25, b = w.value * 0.25, ex = pay + a - b, k = 1.1;
      f.plot.innerHTML = bars([{ label: 'Taxes payable', w: pay * k, color: C1, text: n1(pay) }, { label: '+ increase in DTL', off: pay * k, w: a * k, color: C2, text: '+' + n1(a) }, { label: '− increase in DTA', off: (pay + a - b) * k, w: b * k, color: C3, text: '−' + n1(b) }, { label: 'Income tax expense', w: ex * k, color: C4, text: n1(ex) }]);
      f.out.innerHTML = `<span>Net income: <b>${n1(200 - ex)}</b></span><span>Effective tax rate: <b>${p1(ex / 200)}</b></span>`;
      explain(f.calc, [
        ['Taxable income:', T`200 - ${d.value} + ${w.value} + ${x.value} = ${ti}`],
        ['Taxes payable:', T`${ti}\cdot 25\% = ${F(pay, 1)}`],
        ['Faster tax depreciation: deferred tax liability. Warranty provision: deferred tax asset.', T`\Delta DTL = ${F(a, 1)},\qquad \Delta DTA = ${F(b, 1)}`],
        ['Income tax expense:', T`${F(pay, 1)} + ${F(a, 1)} - ${F(b, 1)} = ${F(ex, 1)}`],
        [x.value ? 'The fine is a permanent difference. It creates no deferred tax, but raises the effective rate above 25%.' : 'With only temporary differences the expense is exactly 25% of accounting profit, whatever we pay to the tax office this year.', null],
      ]);
    }
    upd();
  }

  function vizChg(root) {
    const f = frame(root, 'What if parliament changes the tax rate?', 'The company has taxable temporary differences of 400 (source of DTL) and deductible ones of 150 (source of DTA). Old rate 25%.');
    const t = slider(f.ctr, { label: 'New tax rate', min: 0.1, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Deductible differences', min: 0, max: 600, step: 10, value: 150, format: n0 }, upd);
    function upd() {
      const L0 = 100, L1 = 400 * t.value, A0 = a.value * 0.25, A1 = a.value * t.value, e = (L1 - L0) - (A1 - A0), k = 0.55;
      f.plot.innerHTML = bars([{ label: 'DTL, old', w: L0 * k, color: MUTED, text: '100' }, { label: 'DTL, new', w: L1 * k, color: C2, text: n1(L1) }, { label: 'DTA, old', w: A0 * k, color: MUTED, text: n1(A0) }, { label: 'DTA, new', w: A1 * k, color: C3, text: n1(A1) }]);
      f.out.innerHTML = `<span>One-off effect on tax expense: <b>${e > 0 ? '+' : e < 0 ? '−' : ''}${n1(Math.abs(e))}</b></span><span>Net income ${Math.abs(e) < 0.05 ? 'does not change' : e > 0 ? 'falls' : 'rises'}</span>`;
      explain(f.calc, [
        ['Deferred tax liability:', T`400\cdot ${P(t.value, 0)} = ${F(L1, 1)}`],
        ['Deferred tax asset:', T`${a.value}\cdot ${P(t.value, 0)} = ${F(A1, 1)}`],
        ['Effect on tax expense: change in DTL minus change in DTA.', T`(${F(L1, 1)} - 100) - (${F(A1, 1)} - ${F(A0, 1)}) = ${F(e, 1)}`],
        ['A company with more deferred tax liabilities than assets gains from a tax cut. One with more assets loses, although it will pay less tax in future.', null],
      ]);
    }
    upd();
  }

  function vizEtr(root) {
    const f = frame(root, 'Three tax rates of one company', 'Statutory rate at home 25%. Part of the profit arises in a country with a 10% rate. Total pretax profit: 400.');
    const s = slider(f.ctr, { label: 'Share of profit abroad', min: 0, max: 0.8, step: 0.05, value: 0.3, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Expense not deductible', min: 0, max: 80, step: 5, value: 20, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Extra tax depreciation (home)', min: 0, max: 200, step: 10, value: 80, format: n0 }, upd);
    function upd() {
      const h = 400 * (1 - s.value), a = 400 * s.value, ex = (h + x.value) * 0.25 + a * 0.1, dd = Math.min(d.value, h + x.value), pay = ex - dd * 0.25, k = 300;
      f.plot.innerHTML = bars([{ label: 'Statutory rate', w: 0.25 * k, color: MUTED, text: '25.0%' }, { label: 'Effective rate', w: ex / 400 * k, color: C4, text: p1(ex / 400) }, { label: 'Cash tax rate', w: pay / 400 * k, color: C1, text: p1(pay / 400) }]);
      f.out.innerHTML = `<span>Tax expense: <b>${n1(ex)}</b></span><span>Tax paid: <b>${n1(pay)}</b></span>`;
      explain(f.calc, [
        ['Tax expense. The non-deductible item is also taxed at home:', T`(${F(h, 0)} + ${x.value})\cdot 25\% + ${F(a, 0)}\cdot 10\% = ${F(ex, 1)}`],
        ['Effective rate:', T`\frac{${F(ex, 1)}}{400} = ${P(ex / 400, 1)}`],
        ['Faster depreciation postpones tax, but does not cancel it:', T`${F(ex, 1)} - ${dd}\cdot 25\% = ${F(pay, 1)}`],
        ['Cash tax rate:', T`\frac{${F(pay, 1)}}{400} = ${P(pay / 400, 1)}`],
        ['For forecasting profit we use the effective rate, for forecasting cash flow the cash tax rate. The latter may jump when the temporary difference reverses.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fsa/taxes',
    kicker: 'CFA Level I · Financial Statement Analysis · Reading 35',
    title: 'Analysis of Income Taxes',
    lead: 'Every company keeps two sets of books, and this is perfectly legal: one for investors, another for the tax office. In the first it likes to show a large profit, in the second a small one. The difference between the two appears in the balance sheet as deferred tax. This chapter shows where it comes from, and when it is a true debt.',
    tex: T`\text{tax expense} = \htmlClass{c-beta}{\text{taxes payable}} + \htmlClass{c-prem}{\Delta DTL - \Delta DTA}`,
    legend: [['c-beta', 'by this year’s tax return'], ['c-prem', 'postponed or prepaid']],
    story: [
      ['tx-two', '<rect x="16" y="10" width="36" height="46" fill="none" stroke="currentColor" stroke-width="3"/><rect x="68" y="10" width="36" height="46" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><path d="M24 22 H44 M24 32 H44 M24 42 H36 M76 22 H96 M76 32 H88" stroke="currentColor" stroke-width="3"/>', 'Two sets of books', 'Accounting and tax'],
      ['tx-dtl', '<path d="M10 50 C36 8 62 8 110 50" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M10 54 H110" stroke="currentColor" stroke-width="3"/>', 'Deferred tax', 'Comes and goes'],
      ['tx-val', '<rect x="22" y="14" width="76" height="38" fill="none" stroke="currentColor" stroke-width="3"/><path d="M22 14 L98 52" stroke="var(--hero-accent)" stroke-width="4"/>', 'Is it real?', 'Valuation allowance'],
      ['tx-rate', '<path d="M20 54 V18 M58 54 V28 M96 54 V40" stroke="currentColor" stroke-width="14"/><path d="M10 10 H110" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="6 4"/>', 'Three rates', 'Statutory, effective, cash'],
    ],
    secs: [
      ['tx-theory', 'Theory', 'Theory: why do two profits exist?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Accounting profit</b><p>Profit before tax in the income statement, by IFRS or US GAAP.</p></div>
<div><b>Taxable income</b><p>What we pay tax on, by the tax law.</p></div>
<div><b>Taxes payable</b><p>Taxable income times the rate. What this year’s tax return shows.</p></div>
<div><b>Income tax expense</b><p>The tax line of the income statement. Also contains deferred tax.</p></div>
<div><b>Tax base</b><p>Value of an asset or liability by the tax rules.</p></div>
<div><b>Temporary difference</b><p>Difference between book value and tax base that will disappear later.</p></div>
<div><b>Permanent difference</b><p>Something that one of the two will never recognize.</p></div>
<div><b>Tax loss carryforward</b><p>Loss of earlier years that can be deducted from later profits.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>States want investment, so they allow machines to be written off faster for tax purposes. Investors, on the other hand, want to see true wear. Two different aims, two different rules. Companies had two choices: either they show a tax cost that jumps up and down without any economic reason, or they record the tax postponed. The latter won. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: matching also applies to tax</h3>
<p>Tax belonging to this year’s profit is this year’s cost, no matter when it is paid. If we pay less now, a debt remains (<b>deferred tax liability, DTL</b>). If we have to pay in advance, we have a claim (<b>deferred tax asset, DTA</b>).</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The temporary difference will reverse.</b> A company that keeps buying new machines always creates new differences, and total deferred tax may never fall. Then it resembles equity rather than debt.</p>
<p><b>2. There will be enough profit in future.</b> A deferred tax asset is worth something only if there will be tax from which it can be deducted.</p>
<p><b>3. The tax rate remains the current one.</b> If the law changes, every deferred tax item has to be recalculated, and the difference goes into profit.</p>
<p><b>4. We do not discount.</b> Deferred tax is at face value in the balance sheet, though a tax payable in ten years is worth less today.</p>
</div>`],
      ['tx-two', 'Accounting and tax', 'Temporary and permanent differences', T`
<div class="compare">
<div><b>Temporary difference</b><p>The two books recognize the same amount in total, but at different times. <b>Creates deferred tax.</b></p></div>
<div><b>Permanent difference</b><p>One of them never recognizes it: tax-exempt interest, a fine, a tax credit. <b>No deferred tax</b>, but the effective rate differs from the statutory one.</p></div>
</div>
<viz exp>
<deal two>
<table class="t"><tr><th>What happens?</th><th>Example</th><th>Result</th></tr>
<tr><td>Expense deductible for tax <b>earlier</b> than in the books</td><td>accelerated depreciation</td><td>DTL</td></tr>
<tr><td>Revenue in the books <b>earlier</b> than for tax</td><td>profit of a subsidiary not yet paid as a dividend</td><td>DTL</td></tr>
<tr><td>Expense in the books <b>earlier</b> than for tax</td><td>warranty, pension, bad debts</td><td>DTA</td></tr>
<tr><td>Revenue taxed <b>earlier</b> than in the books</td><td>advance payment by customers</td><td>DTA</td></tr>
<tr><td>Loss of earlier years</td><td>tax loss carryforward</td><td>DTA</td></tr></table>`],
      ['tx-dtl', 'Deferred tax', 'How deferred tax arises and reverses', T`
<viz dtl>
<p>The balance sheet approach is the safest: compare book value with the tax base.</p>
<table class="t"><tr><th></th><th>Book value &gt; tax base</th><th>Book value &lt; tax base</th></tr>
<tr><td><b>Asset</b></td><td>DTL</td><td>DTA</td></tr>
<tr><td><b>Liability</b></td><td>DTA</td><td>DTL</td></tr></table>
<ul><li>The <b>tax base of an asset</b> is what may still be deducted in future.</li><li>The <b>tax base of a liability</b> is book value less what will be deductible in future. For a warranty provision usually zero.</li><li>For advances received: book value less what will not be taxed any more in future.</li></ul>
<h3>Changing tax rate</h3>
<viz chg>
<p>If the rate <b>rises</b>, both DTL and DTA rise, if it falls, both fall. The difference goes into tax expense at once.</p>`],
      ['tx-val', 'Analyst’s view', 'Is it an asset, a debt, or equity?', T`
<h3>Deferred tax asset: will it be recovered?</h3>
<div class="compare">
<div><b>IFRS</b><p>Directly reduces the asset to the amount that will probably be used.</p></div>
<div><b>US GAAP</b><p>The full asset remains, and a <b>valuation allowance</b> is set against it.</p></div>
</div>
<p>Both increase tax expense and reduce net income. If prospects improve, the reverse happens: profit rises without any improvement in operation. This is a popular means of <b>earnings management</b>.</p>
<ul><li>Signs in favour: signed contracts, large order book, stable past profits.</li><li>Signs against: several years of losses, carryforwards that expired unused.</li></ul>
<h3>Deferred tax liability: will it have to be paid?</h3>
<table class="t"><tr><th>What do we expect?</th><th>Treatment in analysis</th></tr>
<tr><td>It will reverse in the foreseeable future</td><td><b>debt</b></td></tr>
<tr><td>It will not reverse, because the company keeps growing and investing</td><td><b>equity</b>: subtract from liabilities, add to equity</td></tr></table>
<p>It has to be decided case by case. The question is: <i>when will the total DTL fall?</i></p>`],
      ['tx-rate', 'Three tax rates', 'Statutory, effective and cash tax rate', T`
<viz etr>
<div class="fgrid">
<div class="fcard"><span class="flabel">Statutory rate</span><p>The rate by law in the country of the company’s seat.</p></div>
<div class="fcard"><span class="flabel">Effective rate</span>$$\frac{\text{income tax expense}}{\text{pretax income}}$$</div>
<div class="fcard"><span class="flabel">Cash tax rate</span>$$\frac{\text{cash taxes paid}}{\text{pretax income}}$$</div>
</div>
<p>Why does the effective rate differ from the statutory one? Different rates in other countries, permanent differences, change of the law, tax holidays. <b>Temporary</b> differences alone do not cause a gap.</p>
<h3>Reconciliation in the notes</h3>
<p>Companies must derive the effective rate from the statutory one line by line. The analyst separates:</p>
<div class="compare">
<div><b>Lasting items</b><p>lower rates abroad, exempt income, non-deductible costs. We build these into the forecast.</p></div>
<div><b>One-off items</b><p>sale of a division, tax settlement, expiring tax holiday. We leave these out.</p></div>
</div>
<h3>Other disclosures</h3>
<p>Composition of deferred tax assets and liabilities, change in the valuation allowance, unused losses with their expiry dates, current and deferred part of the expense, undistributed profits of subsidiaries.</p>`],
      ['tx-prac', 'In practice', 'What does the tax note reveal?', T`
<p>A maker of electric bicycles reports: “Net income has risen by 60%.” The analyst turns to the tax note.</p>
<ol class="steps">
<li><b>Two lines above it</b><span class="who">income statement</span><p>Pretax profit rose from 40 to 44 million: only 10%.</p></li>
<li><b>Effective rate</b><span class="who">analyst</span><p>Last year 25%, now minus 9%. The company “received” tax.</p></li>
<li><b>Reason</b><span class="who">deferred tax table</span><p>The valuation allowance fell by 15 million: management now believes that old losses can be used.</p></li>
<li><b>Is this realistic?</b><span class="who">order book, earlier years</span><p>Two years of profit after four of losses. Possible, but brave.</p></li>
<li><b>Correction</b><span class="who">model</span><p>Net income with a normal rate of 25%: 33 million, 10% more than last year’s 30.</p></li>
<li><b>Cash flow</b><span class="who">next four years</span><p>The losses really reduce tax paid: about 4 million a year. She enters this separately, only until it is used up.</p></li>
</ol>`],
    ],
    deals: {
      two: { w: 720, h: 270, aria: 'The same company in two sets of books and the deferred tax between them', nodes: { C: { x: 360, y: 48, label: 'The same transactions', sub: 'one company, one year', kind: 'me', w: 210 }, A: { x: 150, y: 140, label: 'Income statement', sub: 'profit 200 → expense 50', w: 200 }, B: { x: 570, y: 140, label: 'Tax return', sub: 'income 160 → payable 40', kind: 'mkt', w: 200 }, D: { x: 360, y: 230, label: 'Balance sheet', sub: 'deferred tax liability +10', kind: 'bank', w: 200 } },
        edges: [{ from: 'C', to: 'A', label: 'slow depreciation', color: 'c1' }, { from: 'C', to: 'B', label: 'fast depreciation', color: 'c4' }, { from: 'A', to: 'D', label: '50', color: 'c1' }, { from: 'B', to: 'D', label: '40', color: 'c4' }],
        caption: 'With extra tax depreciation of 40 and a rate of 25%, 10 less tax is paid now. The deferred tax liability remembers that this 10 will have to be paid one day.' },
    },
    viz: { exp: vizExp, dtl: vizDtl, chg: vizChg, etr: vizEtr },
    qa: [
      ['Distinguish accounting profit, taxable income, taxes payable and income tax expense.', T`Accounting profit is profit before tax by accounting standards. Taxable income is profit by the tax law. Taxes payable is taxable income multiplied by the tax rate, that is, the obligation from this year’s return. Income tax expense is the item in the income statement: taxes payable plus the change in deferred tax liabilities minus the change in deferred tax assets. Cash paid may differ from all of these because of advance payments and earlier years.`, ['two profits', 'payable', 'expense formula', 'cash paid']],
      ['What is the difference between temporary and permanent differences?', 'A temporary difference reverses with time: the two systems recognize the same total, but in different years. It creates a deferred tax asset or liability. Example: faster depreciation for tax. A permanent difference never reverses: for example tax-exempt interest or a fine that cannot be deducted. It creates no deferred tax, but because of it the effective tax rate differs from the statutory one.', ['reverses', 'deferred tax', 'never reverses', 'effective rate']],
      ['How does a change in the tax rate affect a company with a net deferred tax liability?', 'Deferred tax must be measured at the rate expected at reversal, so it has to be recalculated. If the rate falls, both the liability and the asset fall. With a net liability the liability falls more, so tax expense decreases, and net income and equity rise once. If the rate rises, the opposite happens. The analyst must filter out this one-off effect, and then calculate later years with the new rate.', ['remeasure', 'both change', 'net liability gains from a cut', 'one-off']],
      ['When should an analyst treat a deferred tax liability as equity?', 'When it is not expected to reverse in the foreseeable future. In a steadily growing company new machines create new differences before the old ones reverse, so the total liability grows or stays the same, and no additional tax is actually paid. In this case it is subtracted from liabilities and added to equity, which reduces leverage. If capital expenditure is expected to fall, the difference reverses, and it must be treated as debt.', ['no reversal', 'growing capex', 'move to equity', 'case by case']],
      ['What is the role of the valuation allowance, and why is it a warning sign?', 'A deferred tax asset is worth something only if there will be enough taxable income. If this is doubtful, its value has to be reduced: under IFRS directly, under US GAAP with an allowance. This raises tax expense. The estimate depends on management’s forecast, so profit can be managed by it: a reduction of the allowance raises net income without any change in operation. The analyst compares the change with the history of profits and the order book.', ['probability of use', 'IFRS vs US GAAP', 'expense rises', 'earnings management']],
      ['Which tax rate should be used for what?', 'The statutory rate is the legal one, a starting point. The effective rate is tax expense divided by pretax income, and serves for forecasting net income, after one-off items have been removed. The cash tax rate is tax paid divided by pretax income, and is needed for forecasting cash flows. The gap between the last two shows deferred tax. If the cash rate is far below the effective one, the company is postponing tax, and it may have to pay it later.', ['legal', 'net income forecast', 'cash flow forecast', 'gap = deferral']],
    ],
    probs: [
      ['Machine with two depreciation methods', 'A machine costs 240. In the books: 8 years, straight-line. For tax: 4 years, straight-line. Tax rate 30%. What is the DTL at the end of years 1, 4 and 6?', [
        ['Year 1', T`$$(210 - 180)\cdot 0.3 = 9$$`],
        ['Year 4', T`$$(120 - 0)\cdot 0.3 = 36$$ This is the maximum.`],
        ['Year 6', T`$$(60 - 0)\cdot 0.3 = 18$$`],
        ['Interpretation', 'Until year 4 the company pays less tax, afterwards more. By year 8 the total is zero.']]],
      ['Income tax expense', 'Taxable income 520, tax rate 25%. The DTL rose from 48 to 61, the DTA from 20 to 27. Pretax accounting profit is 544. Calculate the expense and the effective rate.', [
        ['Taxes payable', T`$$520\cdot 25\% = 130$$`],
        ['Expense', T`$$130 + 13 - 7 = 136$$`],
        ['Effective rate', T`$$\frac{136}{544} = 25\%$$`],
        ['Conclusion', 'It equals the statutory rate, so there were no permanent differences.']]],
      ['Change of the tax rate', 'DTL 84, DTA 30, both at a rate of 30%. The rate falls to 24%. What is the effect on net income?', [
        ['New DTL', T`$$84\cdot\frac{24}{30} = 67.2$$`],
        ['New DTA', T`$$30\cdot\frac{24}{30} = 24$$`],
        ['Tax expense', T`$$(67.2 - 84) - (24 - 30) = -16.8 + 6 = -10.8$$`],
        ['Net income', T`$$+10.8$$`]]],
      ['DTL as equity', 'Debt 500, DTL 90, other liabilities 110, equity 600. How does (total liabilities)/(equity) change if the DTL will not reverse?', [
        ['Originally', T`$$\frac{700}{600} = 1.17$$`],
        ['Adjusted', T`$$\frac{610}{690} = 0.88$$`],
        ['Interpretation', 'The company is less indebted than the balance sheet suggests.']]],
      ['Three rates', 'Pretax income 300, statutory rate 25%. Of this 40 is tax-exempt interest. In addition tax depreciation is 60 higher than in the books. What are the expense, tax payable and the three rates? (All tax is paid this year.)', [
        ['Expense', T`$$(300 - 40)\cdot 25\% = 65$$`],
        ['Payable', T`$$(300 - 40 - 60)\cdot 25\% = 50$$`],
        ['Rates', T`$$25\%,\qquad \frac{65}{300} = 21.7\%,\qquad \frac{50}{300} = 16.7\%$$`],
        ['Change in DTL', T`$$65 - 50 = 15 = 60\cdot 25\%$$`]]],
    ],
    mcq: [
      ['Which creates a deferred tax liability?', ['Warranty provision', 'Accelerated depreciation in the tax return', 'Tax loss carryforward'], 1, 'Less tax now, more later.'],
      ['Which is a permanent difference?', ['Faster tax depreciation', 'A fine that cannot be deducted', 'Advance from customers'], 1, 'It will never be recognized by the tax office.'],
      ['Taxes payable 80, DTL increases by 12, DTA increases by 5. Income tax expense:', ['73', '87', '97'], 1, T`$80 + 12 - 5 = 87$.`],
      ['The book value of a machine is 50, its tax base 30, rate 20%. Deferred tax:', ['DTL of 4', 'DTA of 4', 'DTL of 20'], 0, T`$(50 - 30)\cdot 20\% = 4$, for an asset with a higher book value: DTL.`],
      ['The book value of a warranty liability is 40, its tax base 0, rate 25%. Deferred tax:', ['DTL of 10', 'DTA of 10', 'none'], 1, 'Liability with a higher book value: DTA.'],
      ['The tax rate rises. What happens to DTAs and DTLs?', ['Both rise', 'Both fall', 'DTA rises, DTL falls'], 0, 'Both are temporary differences times the rate.'],
      ['A company with a net DTL benefits from:', ['a tax increase', 'a tax cut', 'neither of them'], 1, 'Its liability falls more than its asset.'],
      ['An increase in the valuation allowance:', ['increases net income', 'decreases net income', 'increases the net DTA'], 1, 'Tax expense rises.'],
      ['A DTL that will not reverse in the foreseeable future should be treated as:', ['debt', 'equity', 'an asset'], 1, 'No actual payment is expected.'],
      ['Pretax income 150, tax expense 33, tax paid 24. The effective tax rate:', ['16%', '22%', '25%'], 1, T`$33/150 = 22\%$. The cash rate is 16%.`],
      ['Which does not in itself cause a difference between the effective and the statutory rate?', ['Tax-exempt income', 'Temporary difference in depreciation', 'Lower rate abroad'], 1, 'Deferred tax makes the expense complete.'],
      ['Deferred tax items in the balance sheet are:', ['at present value', 'not discounted', 'at fair value'], 1, 'Neither IFRS nor US GAAP permits discounting.'],
    ],
    sum: {
      formulas: [
        ['income tax expense', T`$\text{payable} + \Delta DTL - \Delta DTA$`, 'changes, not balances'],
        ['DTL on an asset', T`$(\text{book value} - \text{tax base})\cdot t$`, 'for a liability the sign is reversed'],
        ['effect of a rate change', T`$\text{balance}\cdot\dfrac{t_{new}}{t_{old}}$`, 'both DTA and DTL'],
        ['effective rate', T`$\dfrac{\text{tax expense}}{\text{pretax income}}$`, 'for forecasting profit'],
        ['cash tax rate', T`$\dfrac{\text{tax paid}}{\text{pretax income}}$`, 'for forecasting cash flow'],
      ],
      mistakes: [['Calculating deferred tax on a permanent difference.', 'It never reverses, so there is none.'], ['Mixing up the signs for DTL and DTA.', 'DTL increases the expense, DTA reduces it.'], ['“A DTA is always a good sign.”', 'It may come from losses, and is worth something only with future profits.'], ['Treating every DTL as debt.', 'If it does not reverse, it is more like equity.'], ['Explaining the effective rate by temporary differences.', 'Permanent ones and foreign rates explain it.']],
      terms: [['deferred tax liability', 'tax to be paid later'], ['deferred tax asset', 'tax saved later'], ['tax base', 'value by the tax rules'], ['valuation allowance', 'part of the DTA that will probably be lost'], ['tax loss carryforward', 'old loss deductible later'], ['reversal', 'the temporary difference disappears'], ['tax holiday', 'temporary exemption from tax'], ['reconciliation', 'the way from the statutory to the effective rate']],
      goals: [['Contrast profits, taxes and types of differences', '<a href="#tx-two">Part 1</a>, T1, T2, P2'], ['How DTLs and DTAs arise and how to treat them in analysis', '<a href="#tx-dtl">Part 2</a>, <a href="#tx-val">Part 3</a>, T3, T4, T5, P1, P3, P4'], ['Effective, statutory and cash tax rates', '<a href="#tx-rate">Part 4</a>, T6, P5'], ['Disclosures on deferred tax and the rate reconciliation', '<a href="#tx-rate">Part 4</a>']],
      note: '<b>Which year is your exam?</b> The Financial Statement Analysis readings are the same in 2026 and 2027.',
    },
    defs: { DTL: ['Deferred tax liability', 'Tax to be paid later.'], DTA: ['Deferred tax asset', 'Tax to be saved later.'] },
    symbols: [['DTL', 'DTL'], ['DTA', 'DTA']],
    terms: [['tax credit', 'Direct reduction of the tax, not of taxable income.'], ['tax holiday', 'Temporary exemption from tax, usually to attract investors.'], ['order book', 'Orders received but not yet delivered.'], ['earnings management', 'Steering reported profit by accounting choices.'], ['subsidiary', 'A company controlled by the parent.'], ['provision', 'Amount set aside for an expected cost.'], ['Accelerated depreciation', 'More is written off in the first years.'], ['accelerated depreciation', 'More is written off in the first years.']],
  });
})();
