/* CFA Level I · Financial Statement Analysis · Reading 33: Analysis of Long-Term Assets
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, ap, bars, table } = KT.tools;

  function vizBuild(root) {
    const f = frame(root, 'Build or buy a brand?', 'Two shoe makers with the same shoes. Both earn 100 a year before brand costs, and have other assets of 400. One builds its brand by advertising, the other has bought a brand for ten years.');
    const a = slider(f.ctr, { label: 'Yearly spending on building', min: 0, max: 60, step: 2, value: 20, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Price of the purchased brand', min: 0, max: 400, step: 10, value: 200, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Year', min: 1, max: 10, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const pa = 100 - a.value, pb = 100 - b.value / 10, A = 400, B = 400 + b.value * (1 - y.value / 10);
      f.plot.innerHTML = bars([{ label: 'Builder: profit', w: pa * 0.9, color: C1, text: n0(pa) }, { label: 'Buyer: profit', w: pb * 0.9, color: C4, text: n0(pb) }, { label: 'Builder: assets', w: A * 0.12, color: C1, text: n0(A) }, { label: 'Buyer: assets', w: B * 0.12, color: C4, text: n0(B) }]);
      f.out.innerHTML = `<span>Return on assets, builder: <b>${p1(pa / A)}</b></span><span>buyer: <b>${p1(pb / B)}</b></span>`;
      explain(f.calc, [
        ['Builder: everything is an expense at once, no asset arises.', T`\frac{100 - ${a.value}}{400} = ${P(pa / A, 1)}`],
        ['Buyer: the price is an asset, one tenth of it is written off yearly.', T`400 + ${b.value}\cdot\Big(1 - \frac{${y.value}}{10}\Big) = ${F(B, 0)}`],
        ['Return on assets of the buyer:', T`\frac{100 - ${F(b.value / 10, 0)}}{${F(B, 0)}} = ${P(pb / B, 1)}`],
        ['Even with equal profit the builder’s return looks better, because its most important asset is missing from the balance sheet.', null],
      ]);
    }
    upd();
  }

  function vizImp(root) {
    const f = frame(root, 'Impaired or not? Two standards, two answers', 'A printing plant has a book value of 500 (million). Set what the estimates say.');
    const u = slider(f.ctr, { label: 'Future cash flows, undiscounted', min: 300, max: 700, step: 10, value: 520, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Value in use (discounted)', min: 200, max: 700, step: 10, value: 440, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Fair value', min: 200, max: 700, step: 10, value: 450, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Selling costs', min: 0, max: 50, step: 5, value: 20, format: n0 }, upd);
    function upd() {
      const rec = Math.max(m.value - c.value, v.value), I = Math.max(0, 500 - rec), bad = v.value > u.value, U = u.value < 500 ? Math.max(0, 500 - m.value) : 0, k = 0.14;
      f.plot.innerHTML = bars([{ label: 'Book value', w: 500 * k, color: MUTED, text: '500' }, { label: 'Fair value − selling costs', w: (m.value - c.value) * k, color: C5, text: n0(m.value - c.value) }, { label: 'Value in use', w: v.value * k, color: C1, text: n0(v.value) }, { label: 'After test, IFRS', w: (500 - I) * k, color: C3, text: n0(500 - I) }, { label: 'After test, US GAAP', w: (500 - U) * k, color: C4, text: n0(500 - U) }]);
      f.out.innerHTML = `<span>Loss, IFRS: <b>${n0(I)}</b></span><span>Loss, US GAAP: <b>${n0(U)}</b></span>${bad ? '<span><b>Attention:</b> the discounted value cannot be greater than the undiscounted.</span>' : ''}`;
      explain(f.calc, [
        ['IFRS: recoverable amount, the greater of the two.', T`\max(${m.value} - ${c.value};\ ${v.value}) = ${rec}`],
        ['Loss under IFRS:', T`\max(0;\ 500 - ${rec}) = ${I}`],
        ['US GAAP, step 1: do undiscounted cash flows cover book value?', T`${u.value} ${u.value < 500 ? T`\lt` : T`\ge`} 500\ \Rightarrow\ \text{${u.value < 500 ? 'impaired' : 'not impaired'}}`],
        ['US GAAP, step 2: the loss is measured by fair value, without selling costs.', u.value < 500 ? T`\max(0;\ 500 - ${m.value}) = ${U}` : T`\text{no step 2, no loss}`],
        ['It is therefore possible for a plant to be impaired under IFRS but not under US GAAP.', null],
      ]);
    }
    upd();
  }

  function vizAfter(root) {
    const f = frame(root, 'After the bad year come the good ones', 'A machine with a book value of 600 will work for six more years. It earns 160 a year before depreciation. Other assets of 400 earn 40 a year. At the end of year 1 there may be a write-down.');
    const w = slider(f.ctr, { label: 'Impairment at the end of year 1', min: 0, max: 400, step: 20, value: 200, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Year examined', min: 1, max: 6, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const Y = [1, 2, 3, 4, 5, 6], ni = (t, x) => 200 - (t === 1 ? 100 + x : (500 - x) / 5), as = (t, x) => 400 + (500 - x) * (6 - t) / 5, roa = (t, x) => ni(t, x) / as(t, x), t = y.value, x = w.value;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0.6, 6.4], label: 'Year', format: an, ticks: Y }, y: { domain: [-0.45, 0.5], label: 'Return on assets', format: ap }, legend: [{ label: 'With impairment', color: C4 }, { label: 'Without', color: MUTED }], series: [{ type: 'hline', value: 0 }, { type: 'line', data: Y.map(q => [q, roa(q, 0)]), color: MUTED, width: 2.5, dash: '6 4' }, { type: 'line', data: Y.map(q => [q, roa(q, x)]), color: C4, width: 3 }, { type: 'points', data: Y.map(q => [q, roa(q, x)]), color: C4, r: 4 }, { type: 'points', data: [[t, roa(t, x)]], color: C1, r: 8 }] });
      f.out.innerHTML = `<span>Return in year ${t}: <b>${p1(roa(t, x))}</b></span><span>Without impairment: <b>${p1(roa(t, 0))}</b></span>`;
      explain(f.calc, [
        ['Net income (tax ignored):', t === 1 ? T`200 - 100 - ${x} = ${F(ni(1, x), 0)}` : T`200 - \frac{500 - ${x}}{5} = ${F(ni(t, x), 0)}`],
        ['Assets at year-end (profits are paid out, depreciation too):', T`400 + ${F(as(t, x) - 400, 0)} = ${F(as(t, x), 0)}`],
        ['Return on assets:', T`\frac{${F(ni(t, x), 0)}}{${F(as(t, x), 0)}} = ${P(roa(t, x), 1)}`],
        ['The total of the six years’ profit does not depend on the impairment. Smaller depreciation afterwards on a smaller asset: this is why a new management likes writing off a lot in its first year.', null],
      ]);
    }
    upd();
  }

  function vizAge(root) {
    const f = frame(root, 'How old are the machines?', 'Three figures from the notes are enough for an estimate. Assumption: straight-line depreciation, no residual value.');
    const g = slider(f.ctr, { label: 'Gross value (cost)', min: 200, max: 1000, step: 20, value: 600, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Accumulated depreciation, share', min: 0.05, max: 0.95, step: 0.01, value: 0.6, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Yearly depreciation', min: 10, max: 100, step: 5, value: 40, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Yearly capital expenditure', min: 0, max: 150, step: 5, value: 25, format: n0 }, upd);
    function upd() {
      const A = g.value * a.value, age = A / d.value, life = g.value / d.value, k = 100 / Math.max(life, 1);
      f.plot.innerHTML = bars([{ label: 'Total useful life', w: life * k, color: MUTED, text: n1(life) + ' yrs' }, { label: 'Average age', w: age * k, color: a.value > 0.65 ? C2 : C1, text: n1(age) + ' yrs' }, { label: 'Remaining life', off: age * k, w: (life - age) * k, color: C3, text: n1(life - age) + ' yrs' }]);
      f.out.innerHTML = `<span>Capital expenditure / depreciation: <b>${n2(c.value / d.value)}</b></span><span>${c.value < d.value * 0.95 ? 'the plant is getting older' : c.value > d.value * 1.05 ? 'the plant is being renewed or enlarged' : 'level is maintained'}</span>`;
      explain(f.calc, [
        ['Average age:', T`\frac{\text{accumulated depreciation}}{\text{depreciation}} = \frac{${F(A, 0)}}{${d.value}} = ${F(age, 1)}`],
        ['Total useful life:', T`\frac{\text{gross value}}{\text{depreciation}} = \frac{${g.value}}{${d.value}} = ${F(life, 1)}`],
        ['Remaining life:', T`\frac{\text{net value}}{\text{depreciation}} = \frac{${F(g.value - A, 0)}}{${d.value}} = ${F(life - age, 1)}`],
        ['Renewal:', T`\frac{${c.value}}{${d.value}} = ${F(c.value / d.value)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fsa/longlived',
    kicker: 'CFA Level I · Financial Statement Analysis · Reading 33',
    title: 'Analysis of Long-Term Assets',
    lead: 'Two newspapers have the same printing press. One believes that it will print for ten more years, the other knows that readers are moving to the internet. The machine is the same, but its value is not. This chapter shows when an asset must be written down, what this does to the ratios of the following years, and how to find out the age of a factory from three numbers.',
    tex: T`\text{impairment} = \htmlClass{c-beta}{\text{book value}} - \htmlClass{c-prem}{\text{recoverable amount}}`,
    legend: [['c-beta', 'what stands in the books'], ['c-prem', 'what it can still bring']],
    story: [
      ['ll-int', '<path d="M60 8 L72 26 L94 28 L78 42 L84 60 L60 50 L36 60 L42 42 L26 28 L48 26 Z" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Intangibles', 'Bought, built, acquired'],
      ['ll-imp', '<path d="M12 14 H52 V38 H108" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 54 H108" stroke="currentColor" stroke-width="3"/><path d="M52 14 H108" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>', 'Impairment', 'Two tests, two results'],
      ['ll-der', '<rect x="14" y="26" width="34" height="28" fill="currentColor"/><path d="M58 40 H104 M94 30 L106 40 L94 50" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Derecognition', 'Sold, scrapped, exchanged'],
      ['ll-age', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 32 V14 M60 32 L74 40" stroke="var(--hero-accent)" stroke-width="4"/>', 'Age', 'When must it be replaced?'],
    ],
    secs: [
      ['ll-theory', 'Theory', 'Theory: how does an asset get old in the books?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>PP&amp;E</b><p>Property, plant and equipment: tangible assets used for more than a year.</p></div>
<div><b>Gross value</b><p>Original cost.</p></div>
<div><b>Accumulated depreciation</b><p>The total written off since purchase.</p></div>
<div><b>Book (carrying) value</b><p>Gross value minus accumulated depreciation and impairment.</p></div>
<div><b>Residual value</b><p>What we expect to receive at the end of its useful life.</p></div>
<div><b>Value in use</b><p>Present value of the cash flows the asset will still bring.</p></div>
<div><b>Impairment</b><p>An unexpected fall in value below book value.</p></div>
<div><b>Derecognition</b><p>Removing the asset from the balance sheet: sale, scrapping, exchange.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Railways of the 19th century paid out as dividends everything that remained after wages and coal. When the rails had worn out, there was no money for new ones. Depreciation became general practice as a lesson from this: a machine is an expense paid in advance, which has to be distributed over the years of its life. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: depreciation is planned, impairment is a surprise</h3>
<p>Depreciation does not measure what the asset is worth. It <b>spreads a cost</b>. Therefore book value can be both above and below the true value. If it is below, nobody is worried (at most IFRS allows revaluation). If it is above, a loss has to be shown.</p>
<h3>Depreciation methods, briefly</h3>
<table class="t"><tr><th>Method</th><th>Yearly charge</th><th>Effect</th></tr>
<tr><td>Straight-line</td><td>(cost − residual value) / life</td><td>the same every year</td></tr>
<tr><td>Accelerated (double-declining)</td><td>2 / life · book value</td><td>a lot at first, little later</td></tr>
<tr><td>Units of production</td><td>in proportion to use</td><td>follows activity</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Useful life and residual value can be estimated.</b> A longer life means a higher profit now. A cheap way of embellishing.</p>
<p><b>2. Management forecasts cash flows honestly.</b> Value in use is based on their plan and their discount rate. This is the most subjective number in the balance sheet.</p>
<p><b>3. Inflation is low.</b> Cost of thirty years ago and today’s revenue are in different money. In old companies return on assets therefore looks too good.</p>
<p><b>4. For estimating age: straight-line depreciation, no residual value.</b> With another method or mixed assets the result is only a rough indication.</p>
</div>`],
      ['ll-int', 'Intangible assets', 'Bought, built, or acquired with a company', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Purchased</span><p>Capitalized at cost (usually fair value at purchase). If bought in a package, the price is allocated in proportion to fair values.</p></div>
<div class="fcard"><span class="flabel">Internally developed</span><p>Usually an <b>expense</b>. Exception: development costs under IFRS, and software after feasibility.</p></div>
<div class="fcard"><span class="flabel">Business combination</span><p>Acquisition method: every identifiable asset at <b>fair value</b>, even if the acquired company never recorded it. The rest is <b>goodwill</b>.</p></div>
</div>
<p>To be identifiable under IFRS an asset must be separable or arise from a right, the company must control it, and it must bring future benefits. For recognition the benefits have to be probable and the cost reliably measurable.</p>
<viz build>
<p><b>Software under US GAAP:</b> for sale, capitalized from technological feasibility. For internal use, from the time when completion and use are probable, which is earlier.</p>`],
      ['ll-imp', 'Impairment', 'Impairment under IFRS and US GAAP', T`
<viz imp>
<table class="t"><tr><th></th><th>IFRS</th><th>US GAAP</th></tr>
<tr><td><b>When do we test?</b></td><td>indications examined yearly</td><td>if events indicate it</td></tr>
<tr><td><b>Test</b></td><td>one step: book value against recoverable amount</td><td>two steps: first against <b>undiscounted</b> cash flows</td></tr>
<tr><td><b>Written down to</b></td><td>max(fair value − selling costs; value in use)</td><td><b>fair value</b></td></tr>
<tr><td><b>Reversal</b></td><td>allowed, up to the original loss</td><td>not allowed for assets in use</td></tr>
<tr><td><b>Assets held for sale</b></td><td colspan="2">no more depreciation; at most fair value − selling costs; reversal allowed under both, up to the original loss</td></tr>
<tr><td><b>Indefinite life, goodwill</b></td><td colspan="2">no amortization, impairment test at least yearly</td></tr></table>
<h3>What happens to the ratios?</h3>
<viz after>
<table class="t"><tr><th></th><th>Year of the impairment</th><th>Later</th></tr>
<tr><td>Net income, ROA, ROE</td><td>lower</td><td><b>higher</b></td></tr><tr><td>Assets, equity</td><td>lower</td><td>lower</td></tr><tr><td>Asset turnover</td><td>higher</td><td>higher</td></tr><tr><td>Debt-to-equity</td><td>higher</td><td>higher</td></tr><tr><td>Cash flow</td><td colspan="2">does not change</td></tr></table>
<div class="box key"><p><b>What does an impairment tell?</b> That earlier depreciation was too small, so earlier profits were too large. The timing is also telling: a new management likes writing off a lot (“big bath”), an old one likes hiding it in a good year.</p></div>`],
      ['ll-der', 'Derecognition', 'Selling, scrapping, exchanging, spinning off', T`
<deal sale>
$$\text{gain or loss} = \text{proceeds} - \text{book value}$$
<table class="t"><tr><th>What happens?</th><th>Accounting</th></tr>
<tr><td><b>Sale</b></td><td>gain or loss in the income statement; the whole proceeds in CFI; the gain is subtracted from CFO with the indirect method</td></tr>
<tr><td><b>Scrapping</b></td><td>loss equal to book value, no cash</td></tr>
<tr><td><b>Exchange</b></td><td>fair value of the old asset (or of the new, if more evident) minus book value; the new asset comes in at fair value. If there is no reliable fair value: at the old book value, without gain</td></tr>
<tr><td><b>Spin-off</b></td><td>a division becomes a separate company, and shareholders receive its shares. First the assets are reclassified as held for distribution. <b>No gain or loss</b></td></tr></table>`],
      ['ll-age', 'Disclosures and age', 'What can be read from the notes?', T`
<viz age>
<div class="compare">
<div><b>IFRS asks for</b><p>measurement basis, method, useful lives, opening and closing gross value and accumulated depreciation, <b>reconciliation</b> of the changes, pledged assets, commitments to buy. With revaluation: date, method, value at cost, surplus in OCI.</p></div>
<div><b>US GAAP asks for</b><p>yearly depreciation, main classes of assets, accumulated depreciation, description of methods, and for intangibles the expected amortization of the <b>next five years</b>.</p></div>
</div>
<p>For impairment both ask for: circumstances, amount, line of the income statement. IFRS also for reversals, US GAAP for the method of determining fair value.</p>
$$\text{fixed asset turnover} = \frac{\text{revenue}}{\text{average net fixed assets}}$$
<p>A high value may mean efficiency, but also an old, almost fully depreciated plant. So it has to be read together with the age.</p>
<p><b>Why is age important?</b> Old machines are less efficient, and we can estimate when a great investment, and with it financing, will be needed.</p>`],
      ['ll-prac', 'In practice', 'How does an analyst find the coming capital need?', T`
<p>A ferry company pays a high dividend. The analyst wants to know whether this can be maintained.</p>
<ol class="steps">
<li><b>Notes</b><span class="who">ships</span><p>Gross value 900 million, accumulated depreciation 650, yearly depreciation 36.</p></li>
<li><b>Age</b><span class="who">analyst</span><p>650/36 = 18 years old on average, total life 25 years, 7 remain.</p></li>
<li><b>Renewal</b><span class="who">cash flow statement</span><p>Capital expenditure in the last four years: 40% of depreciation. The fleet is getting older.</p></li>
<li><b>Today’s prices</b><span class="who">shipbuilders’ price lists</span><p>Replacing the fleet would cost 1,500 million, not 900.</p></li>
<li><b>Plan</b><span class="who">model</span><p>Within seven years about 215 million a year is needed. Operating cash flow is 170.</p></li>
<li><b>Conclusion</b><span class="who">report</span><p>“The dividend is being paid from the ships.” She halves the expected dividend from year three.</p></li>
</ol>`],
    ],
    deals: {
      sale: { type: 'cf', n: 4, ticks: ['cost 100', '80', '60', '40', 'sale'], rowH: 58, left: 150, right: 60, aria: 'A machine from purchase to sale', rows: [
        { name: 'Cash', sub: 'CFI', flows: [{ t: 0, v: -1, text: '−100', color: 'c2' }, { t: 4, v: 0.35, text: '+28', color: 'c3' }] },
        { name: 'Income statement', sub: 'depreciation, gain', flows: [{ t: 1, v: -0.25, text: '−20', color: 'c4' }, { t: 2, v: -0.25, text: '−20', color: 'c4' }, { t: 3, v: -0.25, text: '−20', color: 'c4' }, { t: 4, v: -0.35, text: '−20, +8', color: 'c4' }] }],
        caption: 'The figures under the axis are book values. After four years book value is 20, the price 28, the gain 8. Total cost in the income statement: 80 − 8 = 72, exactly as much as the net cash paid: 100 − 28.' },
    },
    viz: { build: vizBuild, imp: vizImp, after: vizAfter, age: vizAge },
    qa: [
      ['Compare the accounting for purchased, internally developed and acquired intangible assets.', 'A purchased one is capitalized at cost. An internally developed one is generally expensed; exceptions are development costs under IFRS if conditions are met, and software after technological feasibility. In a business combination the buyer records all identifiable intangible assets at fair value, even those the acquired company had never recorded, and the rest of the price is goodwill. So a company growing by acquisition has more assets and lower turnover than one developing from its own strength.', ['cost', 'mostly expensed', 'fair value and goodwill', 'comparability']],
      ['How is the impairment of an asset in use tested under IFRS and US GAAP?', 'Under IFRS book value is compared with the recoverable amount, which is the greater of fair value less selling costs and value in use, and the loss is the difference. It can be reversed later. Under US GAAP we first examine whether undiscounted future cash flows cover book value. Only if not do we measure the loss, by fair value. Reversal is not allowed. Because of the first step US GAAP recognizes impairment more rarely.', ['recoverable amount', 'undiscounted test', 'fair value', 'reversal']],
      ['How does an impairment affect ratios in the year of recognition and later?', 'In the year of recognition net income, assets and equity fall. ROA and ROE decrease, because income falls proportionately more, while asset turnover and debt ratios increase. Later depreciation is lower, so net income is higher, and is divided by lower assets and equity: ROA and ROE increase. Cash flow does not change, since impairment is not tax deductible until disposal. The better ratios of later years therefore do not mean better operation.', ['year of recognition', 'lower later depreciation', 'no cash effect', 'false improvement']],
      ['What does the timing of impairments tell an analyst?', 'Recognition depends to a large extent on management’s estimates, so it gives room for manipulation. In a good year a write-down smooths earnings. In a bad year, or when a new management takes over, a large one can be blamed on circumstances or predecessors, and makes later returns better. Every impairment means that earlier depreciation was insufficient, and earlier profits were overstated. The analyst therefore examines the history and compares competitors’ timing.', ['discretion', 'smoothing', 'big bath', 'earlier profits overstated']],
      ['How do we estimate the age of a company’s assets, and what is it good for?', 'Average age is accumulated depreciation divided by yearly depreciation, total life is gross value divided by it, remaining life is net value divided by it. This holds with straight-line depreciation and without residual value. From it we can see when replacement is due, how much investment and financing will be needed, and whether the company is at a disadvantage because of old machines. The ratio of capital expenditure to depreciation shows whether capacity is being maintained.', ['three ratios', 'assumptions', 'future capital need', 'capex to depreciation']],
    ],
    probs: [
      ['Impairment under both standards', 'Cost 720, accumulated depreciation 220. Undiscounted cash flows 490, value in use 430, fair value 445, selling costs 25.', [
        ['Book value', T`$$720 - 220 = 500$$`],
        ['IFRS: recoverable amount', T`$$\max(445 - 25;\ 430) = 430$$`],
        ['Loss, IFRS', T`$$500 - 430 = 70$$`],
        ['US GAAP: test', T`$$490 \lt 500\ \Rightarrow\ \text{impaired}$$`],
        ['Loss, US GAAP', T`$$500 - 445 = 55$$`]]],
      ['Age of a plant', 'Gross PP&E 840, accumulated depreciation 504, depreciation 56, capital expenditure 42. Calculate age, life, remaining life and assess renewal.', [
        ['Average age', T`$$\frac{504}{56} = 9\ \text{years}$$`],
        ['Total life', T`$$\frac{840}{56} = 15\ \text{years}$$`],
        ['Remaining', T`$$\frac{840 - 504}{56} = 6\ \text{years}$$`],
        ['Renewal', T`$$\frac{42}{56} = 0.75$$ Below one: capacity is slowly being used up.`]]],
      ['Before and after impairment', 'Net income 60, assets 800, equity 400. The company writes down 100 (no tax effect). The written-down machine had 5 more years. What are ROA and ROE this year and next year, if nothing else changes and all profit is paid out?', [
        ['Originally', T`$$ROA = 7.5\%,\qquad ROE = 15\%$$`],
        ['This year', T`$$\frac{60 - 100}{700} = -5.7\%,\qquad \frac{-40}{300} = -13.3\%$$`],
        ['Next year', T`$$60 + \frac{100}{5} = 80,\qquad \frac{80}{700} = 11.4\%,\qquad \frac{80}{300} = 26.7\%$$`],
        ['Interpretation', 'Operation has not improved by a cent. Year-end figures are used in the denominator.']]],
      ['Sale and exchange', 'A lorry with a cost of 90 and accumulated depreciation of 65 is (a) sold for 31; (b) scrapped; (c) exchanged for a machine, the fair value of the lorry being 28.', [
        ['Book value', T`$$90 - 65 = 25$$`],
        ['(a)', T`$$31 - 25 = 6\ \text{gain},\qquad CFI = +31$$`],
        ['(b)', T`$$\text{loss } 25,\qquad CFI = 0$$`],
        ['(c)', T`$$28 - 25 = 3\ \text{gain},\ \text{the new machine at } 28$$`]]],
    ],
    mcq: [
      ['An internally built brand:', ['is capitalized at fair value', 'is usually expensed', 'is amortized over ten years'], 1, 'Only purchased and acquired ones are in the balance sheet.'],
      ['In a business combination the patents of the acquired company are recorded at:', ['their earlier book value', 'fair value', 'zero, if they were developed internally'], 1, 'This is required by the acquisition method.'],
      ['Under IFRS the recoverable amount is:', ['the greater of value in use and fair value less selling costs', 'the smaller of the two', 'the sum of undiscounted cash flows'], 0, 'The company would choose the better of using and selling.'],
      ['Book value 300, undiscounted cash flows 310, fair value 250. The loss under US GAAP:', ['0', '50', '60'], 0, 'The first test is passed, so there is no loss.'],
      ['Under US GAAP, impairment of a machine in use:', ['can be reversed later', 'cannot be reversed', 'can be reversed up to cost'], 1, 'Only for assets held for sale.'],
      ['In the year after an impairment, with unchanged operation:', ['ROA falls', 'ROA rises', 'operating cash flow rises'], 1, 'Smaller depreciation, smaller assets.'],
      ['An asset held for sale:', ['is no longer depreciated', 'is depreciated faster', 'is measured at cost'], 0, 'It is measured at the lower of book value and fair value less selling costs.'],
      ['Gross value 500, accumulated depreciation 300, depreciation 25. Average age:', ['8 years', '12 years', '20 years'], 1, T`$300/25 = 12$.`],
      ['A machine with a book value of 40 is sold for 34. In the indirect cash flow statement:', ['6 is added to net income', '6 is subtracted from net income', '34 is added in CFO'], 0, 'The loss is taken out of operation; the 34 is in CFI.'],
      ['Capital expenditure is only half of depreciation for years. Most likely:', ['the company is expanding', 'its assets are ageing', 'its assets are being revalued'], 1, 'It does not replace what is being used up.'],
      ['The shares of a spun-off division:', ['are bought by an outside buyer', 'are distributed to existing shareholders', 'are withdrawn'], 1, 'No gain or loss arises.'],
      ['Which has to be disclosed only under US GAAP?', ['Expected amortization of intangibles for five years', 'Useful lives', 'Depreciation method'], 0, 'IFRS does not ask for it.'],
    ],
    sum: {
      formulas: [
        ['recoverable amount (IFRS)', T`$\max(FV - \text{selling costs};\ \text{value in use})$`, 'the greater'],
        ['test (US GAAP)', T`$\text{undiscounted CF} \lt \text{book value}$`, 'then loss = book value − fair value'],
        ['gain on a sale', T`$\text{proceeds} - \text{book value}$`, 'the proceeds are in CFI'],
        ['average age', T`$\dfrac{\text{accumulated depreciation}}{\text{depreciation}}$`, 'straight-line only'],
        ['total useful life', T`$\dfrac{\text{gross value}}{\text{depreciation}}$`, 'gross, not net'],
        ['remaining life', T`$\dfrac{\text{net value}}{\text{depreciation}}$`, 'total minus age'],
      ],
      mistakes: [['Using discounted cash flows in the first US GAAP test.', 'Undiscounted ones are needed there.'], ['Subtracting selling costs under US GAAP for an asset in use.', 'Only for assets held for sale.'], ['Seeing improvement in higher ROE after an impairment.', 'Only the denominator and depreciation have fallen.'], ['Believing that impairment reduces cash.', 'It is an accounting loss.'], ['Reading high fixed asset turnover in itself.', 'It may come from old, depreciated machines.']],
      terms: [['recoverable amount', 'the most that the asset can still bring'], ['value in use', 'present value of future cash flows'], ['held for sale', 'waiting to be sold, no longer depreciated'], ['derecognition', 'removal from the balance sheet'], ['spin-off', 'division turned into a separate company'], ['acquisition method', 'every asset at fair value, the rest goodwill'], ['big bath', 'writing off everything in one bad year']],
      goals: [['Purchased, internal and acquired intangibles', '<a href="#ll-int">Part 1</a>, T1'], ['Impairment and derecognition and their effect on ratios', '<a href="#ll-imp">Part 2</a>, <a href="#ll-der">Part 3</a>, T2, T3, T4, P1, P3, P4'], ['Disclosures on PP&E and intangibles', '<a href="#ll-age">Part 4</a>, T5, P2']],
      note: '<b>Which year is your exam?</b> The Financial Statement Analysis readings are the same in 2026 and 2027.',
    },
    defs: {},
    symbols: [],
    terms: [['goodwill', 'The part of the purchase price above the fair value of identifiable net assets.'], ['revaluation', 'IFRS allows an asset to be carried at its current fair value.'], ['fair value', 'The price in an orderly sale today.'], ['smooths earnings', 'Makes profit look more even than it is.'], ['capital expenditure', 'Spending on long-term assets.'], ['asset turnover', 'Revenue divided by average total assets.'], ['reconciliation', 'Table leading from the opening to the closing balance.'], ['technological feasibility', 'It has been proved that the product can be made.']],
  });
})();
