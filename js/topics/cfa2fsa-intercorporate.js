/* CFA Level II · Financial Statement Analysis · Intercorporate Investments
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { slider, frame, explain, bars, table, caseLab, F, FP, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4 } = KT.tools;

  const O = ['Financial asset', 'Associate or joint venture: equity method', 'Subsidiary: acquisition method'];
  const vizCat = root => caseLab(root, 'Which drawer does it belong in?', 'The percentage is only a clue. What matters is how much say the investor has.', [
    ['We hold 6% of a listed bank, and hope that its price rises.', 0, '', 'No influence. Fair value.'],
    ['We hold 15%, one of our directors sits on the board, and half of their production is bought by us.', 1, '', 'Below 20%, but influence is significant.'],
    ['We hold 48%, the rest belongs to thousands of small shareholders, and we have elected the majority of the board for ten years.', 2, '', 'Control without a majority.'],
    ['We hold 30%, but the founder has 70%, and does not even let us see the accounts.', 0, '', 'No significant influence despite 30%.'],
    ['Two energy companies build a wind park together, half and half, and can only decide jointly.', 1, '', 'Joint venture: shared control, equity method.'],
    ['We own 80% of a company, but it is under bankruptcy administration, and the court decides everything.', 0, '', 'Majority without control or influence.'],
    ['We hold 2% of a company that buys our receivables, but we absorb almost all of its losses.', 2, '', 'Variable interest entity: we are the primary beneficiary, so we consolidate.'],
  ], O);

  function vizFA(root) {
    const f = frame(root, 'One bond, three profits', 'We buy a three-year bond with face value 1,000. At the end of the year its market price has changed. What appears in the accounts?');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Yield at purchase', min: 0.01, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    const z = slider(f.ctr, { label: 'Yield at the end of the year', min: 0.01, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const C = 1000 * c.value, pv = (r, n) => C * (1 - (1 + r) ** -n) / r + 1000 * (1 + r) ** -n, p = pv(y.value, 3), int = p * y.value, ac = p + int - C, fv = pv(z.value, 2), g = fv - ac;
      f.plot.innerHTML = table(['', 'Amortised cost', 'Fair value through profit or loss', 'Fair value through OCI'], [['Balance sheet', n1(ac), n1(fv), n1(fv)], ['Interest income', n1(int), n1(int), n1(int)], ['Unrealised gain in the income statement', '0', n1(g), '0'], ['Unrealised gain in OCI (equity)', '0', '0', n1(g)], ['<b>Profit</b>', `<b>${n1(int)}</b>`, `<b>${n1(int + g)}</b>`, `<b>${n1(int)}</b>`]]);
      f.out.innerHTML = `<span>Purchase price: <b>${n1(p)}</b></span><span>Unrealised gain: <b>${n1(g)}</b></span>`;
      explain(f.calc, [
        ['Interest income: purchase price times the yield at purchase, not the coupon:', T`${F(p, 1)}\cdot ${P(y.value, 1)} = ${F(int, 1)}`],
        ['Amortised cost: the difference between interest income and the coupon is added:', T`${F(p, 1)} + (${F(int, 1)} - ${F(C, 1)}) = ${F(ac, 1)}`],
        ['Gain from market price: fair value compared with amortised cost, not with the purchase price:', T`${F(fv, 1)} - ${F(ac, 1)} = ${F(g, 1)}`],
        ['The bond is the same, cash is the same. Only the place where the change in value is shown differs.', null],
      ]);
    }
    upd();
  }

  function vizEq(root) {
    const f = frame(root, 'The one-line investment', 'We buy a share in a company with net assets of 500 in the books. Its machines are worth more than their book value; the difference is depreciated over 10 years.');
    const w = slider(f.ctr, { label: 'Share acquired', min: 0.2, max: 0.5, step: 0.05, value: 0.3, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Price paid', min: 100, max: 400, step: 10, value: 200, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Machines: fair value above book value', min: 0, max: 200, step: 10, value: 100, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Net income of the associate', min: -100, max: 200, step: 10, value: 120, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Its dividends', min: 0, max: 100, step: 5, value: 40, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Unconfirmed internal profit', min: 0, max: 50, step: 5, value: 10, format: n0 }, upd);
    function upd() {
      const a = w.value, gw = p.value - a * (500 + m.value), dep = a * m.value / 10, inc = a * e.value - dep - a * u.value, end = p.value + inc - a * d.value;
      f.plot.innerHTML = table(['Investment account', 'Amount'], [['Price paid', n1(p.value)], ['+ our share of net income', n1(a * e.value)], ['− extra depreciation', n1(-dep)], ['− our share of unconfirmed profit', n1(-a * u.value)], ['− dividends received', n1(-a * d.value)], ['<b>Year-end value</b>', `<b>${n1(end)}</b>`]]);
      f.out.innerHTML = `<span>${gw >= 0 ? 'Goodwill' : 'Bargain'} within the price: <b>${n1(Math.abs(gw))}</b></span><span>Income from the associate: <b>${n1(inc)}</b></span><span>Cash received: <b>${n1(a * d.value)}</b></span>`;
      explain(f.calc, [
        ['Division of the price paid: share of book value, share of the hidden value of machines, the rest is goodwill.', T`${p.value} - ${P(a, 0)}\cdot 500 - ${P(a, 0)}\cdot ${m.value} = ${F(gw, 1)}`],
        ['Extra depreciation a year (goodwill is not depreciated):', T`\frac{${P(a, 0)}\cdot ${m.value}}{10} = ${F(dep, 1)}`],
        ['Income from the associate:', T`${P(a, 0)}\cdot ${e.value < 0 ? `(${e.value})` : e.value} - ${F(dep, 1)} - ${P(a, 0)}\cdot ${u.value} = ${F(inc, 1)}`],
        ['Year-end value. Dividends are not income here, but the return of part of the investment.', T`${p.value} + ${FP(inc, 1)} - ${F(a * d.value, 1)} = ${F(end, 1)}`],
      ]);
    }
    upd();
  }

  function vizAcq(root) {
    const f = frame(root, 'Same purchase, three balance sheets', 'Parent: assets 150, liabilities 70, revenue 100, net income 20. It buys a share of a company at book value for cash. Which method makes it look better?');
    const w = slider(f.ctr, { label: 'Share acquired', min: 0.2, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Equity of the target', min: 10, max: 60, step: 5, value: 30, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Liabilities of the target', min: 0, max: 150, step: 5, value: 70, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Its net income (revenue 80)', min: -10, max: 20, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const a = w.value, S = q.value + l.value, ni = 20 + a * e.value, M = [
        ['Equity method', 150, 70, 80, 0, 100],
        ['Proportionate', 150 - a * q.value + a * S, 70 + a * l.value, 80, 0, 100 + 80 * a],
        ['Acquisition', 150 - a * q.value + S, 70 + l.value, 80 + (1 - a) * q.value, (1 - a) * q.value, 180]];
      const row = (n, g) => [n, ...M.map(g)];
      f.plot.innerHTML = table(['', ...M.map(m => m[0])], [row('Assets', m => n1(m[1])), row('Liabilities', m => n1(m[2])), row('Total equity', m => n1(m[3])), row('of which noncontrolling interest', m => n1(m[4])), row('Revenue', m => n1(m[5])), row('Net income of the parent', () => n1(ni)), row('Net margin', m => p1(ni / m[5])), row('Return on assets', m => p1(ni / m[1])), row('Return on total equity', m => p1(ni / m[3])), row('Liabilities / equity', m => n2(m[2] / m[3]))]);
      f.out.innerHTML = `<span>Net income is always <b>${n1(ni)}</b></span><span>Hidden debt with the equity method: <b>${n0(l.value)}</b></span>`;
      explain(f.calc, [
        ['The price paid leaves in cash:', T`${P(a, 0)}\cdot ${q.value} = ${F(a * q.value, 1)}`],
        ['Acquisition: 100% of assets and liabilities, even if we own less.', T`150 - ${F(a * q.value, 1)} + ${S} = ${F(M[2][1], 1)}`],
        ['The part belonging to others is within equity:', T`${P(1 - a, 0)}\cdot ${q.value} = ${F(M[2][4], 1)}`],
        ['Net income does not depend on the method:', T`20 + ${P(a, 0)}\cdot ${e.value < 0 ? `(${e.value})` : e.value} = ${F(ni, 1)}`],
        ['So ratios are usually best with the equity method: profit is included, but revenue, assets and debt behind it are not.', null],
      ]);
    }
    upd();
  }

  function vizGW(root) {
    const f = frame(root, 'Goodwill: born at the purchase, dies at the test', 'We buy part of a company whose identifiable net assets have a fair value of 400. Later the business becomes worth less.');
    const w = slider(f.ctr, { label: 'Share acquired', min: 0.55, max: 1, step: 0.05, value: 0.8, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Price paid', min: 200, max: 800, step: 10, value: 440, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Fair value of the whole unit at the test', min: 200, max: 800, step: 10, value: 500, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Fair value of net assets at the test', min: 200, max: 600, step: 10, value: 410, format: n0 }, upd);
    function upd() {
      const a = w.value, full = p.value / a - 400, part = p.value - a * 400, car = 400 + Math.max(0, full), l1 = Math.min(Math.max(0, full), Math.max(0, car - v.value)), imp = Math.max(0, v.value - n.value), l2 = v.value < car ? Math.max(0, Math.max(0, full) - imp) : 0;
      f.plot.innerHTML = table(['', 'Full goodwill', 'Partial goodwill'], [['Allowed by', 'US GAAP (required), IFRS', 'IFRS only'], ['Goodwill', n1(full), n1(part)], ['Noncontrolling interest', n1((1 - a) * p.value / a), n1((1 - a) * 400)], ['Difference in total assets', n1(full - part), '0']]);
      f.out.innerHTML = full < 0 ? '<span><b>Bargain purchase:</b> no goodwill; the gain goes to the income statement immediately</span>' : `<span>Carrying value of the unit (full goodwill): <b>${n0(car)}</b></span><span>Impairment, one step: <b>${n1(l1)}</b></span><span>Old two-step method: <b>${n1(l2)}</b></span>`;
      explain(f.calc, [
        ['Full goodwill: value of the whole company calculated from the price, minus net assets at fair value.', T`\frac{${p.value}}{${F(a, 2)}} - 400 = ${F(full, 1)}`],
        ['Partial goodwill: only our part.', T`${p.value} - ${F(a, 2)}\cdot 400 = ${F(part, 1)}`],
        ['Test in one step: carrying value above the value of the unit, but at most the goodwill.', T`\min\left(${F(Math.max(0, full), 1)};\ \max(0;\ ${F(car, 1)} - ${v.value})\right) = ${F(l1, 1)}`],
        ['Two steps: if there is an impairment, implied goodwill has to be recalculated from the present values.', T`${v.value} - ${n.value} = ${F(v.value - n.value, 0)},\qquad \text{loss} = ${F(l2, 1)}`],
        ['The impairment does not touch cash and cannot be reversed. But it is a confession: we paid too much.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2fsa/intercorporate', level: 'II',
    kicker: 'CFA Level II · Financial Statement Analysis',
    title: 'Intercorporate Investments',
    lead: 'A company buys part of another one. If it owns 5%, we see a price in its balance sheet. If 30%, a single line. If 51%, suddenly all the factories, employees and debts of the other company, as if they were its own. The business is the same, the ratios are completely different. This chapter shows how to see behind them.',
    tex: T`\text{investment}_1 = \text{investment}_0 + \htmlClass{c-beta}{\text{share of net income}} - \htmlClass{c-prem}{\text{dividends received}}`,
    legend: [['c-beta', 'our share, even if no cash arrives'], ['c-prem', 'our own money comes back']],
    story: [
      ['ic-fa', '<rect x="20" y="16" width="34" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 46 L74 32 L84 38 L104 14" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Financial assets', 'Below 20%: no say'],
      ['ic-eq', '<circle cx="44" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="80" cy="32" r="16" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Associates', '20–50%: one line'],
      ['ic-acq', '<circle cx="60" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="66" cy="36" r="12" fill="var(--hero-accent)"/>', 'Subsidiaries', 'Control: everything'],
      ['ic-comp', '<path d="M26 54 V34 M60 54 V22 M94 54 V10" stroke="currentColor" stroke-width="14"/><path d="M14 20 H106" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="5 4"/>', 'Comparison', 'Same profit, other ratios'],
    ],
    secs: [
      ['ic-theory', 'Theory', 'Theory: how much of it is ours?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Significant influence</b><p>We can take part in decisions, but cannot decide alone.</p></div>
<div><b>Control</b><p>We direct the other company and benefit from it.</p></div>
<div><b>Associate</b><p>Company under our significant influence.</p></div>
<div><b>Subsidiary</b><p>Company under our control. We are the parent.</p></div>
<div><b>Consolidation</b><p>Presenting parent and subsidiary as one company.</p></div>
<div><b>Noncontrolling interest</b><p>The part of a subsidiary that belongs to others.</p></div>
<div><b>Goodwill</b><p>What we paid beyond the fair value of identifiable net assets.</p></div>
<div><b>OCI</b><p>Other comprehensive income: goes to equity, bypassing the income statement.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Around 1900 the American holding companies owned hundreds of factories through shares, and in their balance sheet there was only one line: “investments”. In 1902 <b>U.S. Steel</b> published consolidated accounts, one of the first to do so, and readers saw the steelworks behind the papers. A century later <b>Enron</b> did the opposite: it hid its debts in thousands of partnerships that did not have to be consolidated according to the letter of the rules. After its collapse the rules changed: what matters now is not only the votes, but who bears the risk. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the more say, the more lines</h3>
<p>If we have no say, the share is just a security: its price matters. If we do, its profit is partly ours, even if it is not paid out. If we control it, its assets work for us, so they have to be shown in full, and the part of others as well.</p>
<deal ladder>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Influence can be recognised.</b> 20% and 50% are only guidelines; board seats, contracts and technology may outweigh them.</p>
<p><b>2. Fair values can be estimated.</b> The division of the purchase price into machines, brands and goodwill depends on this, and with it the depreciation of the next ten years.</p>
<p><b>3. The parent and subsidiary are one economic unit.</b> Therefore transactions between them are eliminated.</p>
<p><b>4. The profit of an associate is worth something to us.</b> If it never pays a dividend, this is questionable.</p>
</div>`],
      ['ic-fa', 'Financial assets', 'Financial assets: where does the change in price go?', T`
<viz cat>
<table class="t"><tr><th>Category (IFRS 9)</th><th>What belongs here?</th><th>US GAAP counterpart</th></tr>
<tr><td><b>Amortised cost</b></td><td>only debt; two tests: held in order to collect the cash flows, and these are only principal and interest</td><td>held to maturity</td></tr>
<tr><td><b>Fair value through OCI</b></td><td>debt held for collection and sale; shares, if chosen at purchase</td><td>available for sale (debt only)</td></tr>
<tr><td><b>Fair value through profit or loss</b></td><td>everything held for trading; derivatives not used for hedging; the whole instrument if it contains an embedded derivative; other shares</td><td>trading; shares usually belong here</td></tr></table>
<viz fa>
<h3>Reclassification and impairment</h3>
<ul>
<li><b>Shares:</b> the choice made at the beginning is final.</li>
<li><b>Debt:</b> can only be reclassified if the business model changes. From amortised cost to fair value the difference goes to the income statement.</li>
<li><b>Expected credit loss:</b> for performing loans the expected loss of the next 12 months has to be booked immediately; if credit risk has risen significantly, the loss expected over the whole life. Earlier the loss had to happen first.</li>
</ul>`],
      ['ic-eq', 'Associates', 'Associates and joint ventures: the equity method', T`
<viz eq>
<ul>
<li><b>Loss:</b> if the account falls to zero, we stop, and only start again when later profits have made up for the losses not recognised.</li>
<li><b>Impairment:</b> under IFRS if there is evidence (a loss event); under US GAAP if fair value falls below carrying value and this is not temporary. It cannot be reversed.</li>
<li><b>Fair value option:</b> under US GAAP anybody may choose it, under IFRS only venture capital, investment funds and the like. Final.</li>
<li><b>Upstream sale</b> (associate sells to us) and <b>downstream sale</b> (we sell to it): in both cases our share of the profit still in stock is deferred until the goods get to a third party.</li>
</ul>
<div class="box warn"><b>Three questions of the analyst:</b> Is there really influence, or is the method only used because of its profit? How much debt is hidden behind the single line? Does cash come from it, or only profit?</div>`],
      ['ic-acq', 'Subsidiaries', 'Subsidiaries: the acquisition method', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Full goodwill</span>$$\footnotesize\frac{\text{price}}{\text{share}} - FV_{\text{net assets}}$$</div>
<div class="fcard"><span class="flabel">Partial goodwill</span>$$\footnotesize\text{price} - \text{share}\cdot FV_{\text{net assets}}$$</div>
<div class="fcard"><span class="flabel">Relationship</span>$$\footnotesize\text{partial} = \text{share}\cdot\text{full}$$</div>
</div>
<viz gw>
<p>Under IFRS the test is done in one step: carrying value of the cash-generating unit against its recoverable amount; the loss first reduces goodwill, then the other assets. Under US GAAP earlier (and in several textbooks) in two steps; since 2020 for large companies also in one step, up to the amount of goodwill. In the exam, follow the method given in the question.</p>
<h3>Other issues at the purchase</h3>
<table class="t"><tr><th>Item</th><th>Treatment</th></tr>
<tr><td><b>Contingent liabilities</b></td><td>IFRS: if their fair value can be measured reliably; contingent assets never. US GAAP: contractual ones always, others if they more likely than not exist.</td></tr>
<tr><td><b>Contingent price</b> (earn-out)</td><td>at fair value immediately; later changes go to the income statement (unless classified as equity)</td></tr>
<tr><td><b>Research in progress</b></td><td>capitalised as an intangible asset, then amortised or impaired</td></tr>
<tr><td><b>Restructuring costs</b></td><td>expensed when incurred, not part of the price</td></tr>
<tr><td><b>Bargain purchase</b></td><td>the difference is an immediate gain</td></tr></table>
<h3>Special purpose entities</h3>
<deal spe>
<p>A special purpose entity takes over receivables from the sponsor, and borrows against them. If the sponsor controls it (IFRS), or is the <b>primary beneficiary</b> of a <b>variable interest entity</b> (US GAAP: own capital is insufficient, or the owners have no real decision rights, losses or profits), it has to be consolidated. Then the debt returns to the balance sheet, as if the sponsor had borrowed directly.</p>`],
      ['ic-comp', 'Comparison', 'Comparison: same profit, different ratios', T`
<viz acq>
<table class="t"><tr><th></th><th>Equity method</th><th>Proportionate</th><th>Acquisition</th></tr>
<tr><td>Net income</td><td>same</td><td>same</td><td>same</td></tr>
<tr><td>Total equity</td><td>lower</td><td>lower</td><td>higher: includes noncontrolling interest</td></tr>
<tr><td>Assets, liabilities, revenue, costs</td><td>lowest</td><td>in between</td><td>highest</td></tr>
<tr><td>Net margin, return on assets</td><td>usually highest</td><td>in between</td><td>usually lowest</td></tr></table>
<p>Proportionate consolidation is rare today. In the past there was also the pooling of interests, where book values were simply added up and goodwill was not visible at all. It has been abolished, but old mergers may still be in the books that way.</p>
<p><b>Full or partial goodwill?</b> With full goodwill assets and equity are higher, therefore return on assets and on equity is lower.</p>`],
      ['ic-prac', 'In practice', 'How is it done in practice? The 49% question', T`
<ol class="steps">
<li><b>Annual report</b><span class="who">credit analyst</span><p>A brewery has debts of 1.2 billion and EBITDA of 480 million: 2.5 times. Looks good.</p></li>
<li><b>One line</b><p>“Investments in associates: 310 million.” Its income is 70 million, 20% of the net income.</p></li>
<li><b>Notes</b><p>49% of a bottling company. It has debts of 1.5 billion, EBITDA of 300 million.</p></li>
<li><b>Who decides?</b><p>The brewery appoints the managing director, supplies everything, and has guaranteed part of the loans.</p></li>
<li><b>Own calculation</b><p>With full consolidation: 2.7 billion / 780 million = 3.5 times. The loan contract allows 3.0.</p></li>
<li><b>Call</b><span class="who">treasurer</span><p>“By the rules it is not a subsidiary.” That is true. The guarantee, however, is real.</p></li>
<li><b>Decision</b><p>The rating model uses 3.5. Lending limit reduced by a third.</p></li>
</ol>`],
    ],
    deals: {
      ladder: { w: 740, h: 175, aria: 'Accounting method by influence', nodes: { A: { x: 115, y: 60, label: 'No influence', sub: 'usually under 20%', kind: 'mkt', w: 170 }, B: { x: 370, y: 60, label: 'Significant influence', sub: 'usually 20–50%', kind: 'me', w: 180 }, C: { x: 625, y: 60, label: 'Control', sub: 'usually over 50%', kind: 'bank', w: 170 } }, edges: [{ from: 'A', to: 'B', color: 'c1' }, { from: 'B', to: 'C', color: 'c1' }], notes: [{ x: 115, y: 125, text: 'fair value or cost' }, { x: 370, y: 125, text: 'equity method: one line' }, { x: 625, y: 125, text: 'acquisition: line by line' }], caption: 'The percentages are guidelines. Actual influence decides.' },
      spe: { w: 740, h: 180, aria: 'Special purpose entity', nodes: { S: { x: 105, y: 65, label: 'Sponsor', sub: 'textile factory', kind: 'me', w: 145 }, E: { x: 370, y: 65, label: 'SPE', sub: 'owns the receivables', kind: 'mkt', w: 165 }, L: { x: 640, y: 65, label: 'Lenders', sub: 'secured by receivables', kind: 'bank', w: 170 } }, edges: [{ from: 'S', to: 'E', label: 'receivables', color: 'c3', lane: 1 }, { from: 'E', to: 'S', label: 'cash 100', color: 'c1', lane: 1 }, { from: 'L', to: 'E', label: 'loan 100', color: 'c1', lane: 1 }, { from: 'E', to: 'L', label: 'interest', color: 'c4', lane: 1 }], caption: 'Without consolidation the loan disappears from the sponsor’s balance sheet. If the sponsor bears the losses, it must not.' },
    },
    viz: { cat: vizCat, fa: vizFA, eq: vizEq, gw: vizGW, acq: vizAcq },
    qa: [
      ['On what does the accounting method of an intercorporate investment depend?', 'On the actual influence of the investor. Without significant influence it is a financial asset, shown at fair value or amortised cost. With significant influence (usually 20–50%) or joint control the equity method applies. With control (usually above 50%) the acquisition method, that is full consolidation. Percentages are only guidelines: board representation, material transactions or technological dependence may show influence with a smaller share too.', ['influence, not percentage', 'equity method', 'consolidation']],
      ['Describe the equity method.', 'The investment is recorded at cost. Later it is increased by our share of the net income of the associate, and decreased by dividends received; these are not income, but the return of capital. The part of the price above book value is allocated to assets at fair value, and its extra depreciation reduces our income; the rest is goodwill, which is not amortised. Our share of unconfirmed profits from internal transactions has to be deferred.', ['share of net income', 'dividends reduce the account', 'extra depreciation, internal profit']],
      ['How do ratios differ between the equity and acquisition methods?', 'Net income is the same. With the acquisition method, however, all assets, liabilities, revenues and expenses of the subsidiary are included, and equity contains the noncontrolling interest. Therefore margin and return on assets are usually lower, and leverage typically higher. The equity method shows a better picture, because it includes the profit without the revenue and debt behind it.', ['same net income', 'higher assets, debt, revenue', 'equity method flatters']],
      ['What is the difference between full and partial goodwill?', 'Full goodwill is the difference between the fair value of the whole acquired company and its identifiable net assets; it is required by US GAAP and allowed by IFRS. Partial goodwill only contains the part belonging to the acquirer, and is only allowed by IFRS. In the full version the noncontrolling interest is measured at the fair value of the company, therefore assets and equity are higher, and return ratios are lower.', ['whole company vs own share', 'US GAAP / IFRS', 'noncontrolling interest']],
      ['When does a special purpose entity have to be consolidated?', 'Under IFRS if the sponsor controls it. Under US GAAP, if it is a variable interest entity, that is, its capital at risk is insufficient, or its owners lack decision rights, loss absorption or residual return, then the primary beneficiary consolidates it, which bears the majority of losses or receives the majority of benefits. The purpose of the rule is that debts cannot be hidden off the balance sheet.', ['control', 'variable interest entity', 'primary beneficiary']],
    ],
    probs: [
      ['Bond in three categories', 'A bond with a face value of 1,000 and a coupon of 3% was bought for 943 at a yield of 5%. Its price at the end of the year: 975. Balance sheet value and profit in the three categories?', [
        ['Interest income', T`$$943\cdot 5\% = 47.2$$`],
        ['Amortised cost', T`$$943 + 47.2 - 30 = 960.2$$ Profit 47.2.`],
        ['Profit or loss', T`Balance sheet 975, profit $$47.2 + (975 - 960.2) = 62.0$$`],
        ['OCI', 'Balance sheet 975, profit 47.2, and 14.8 directly in equity.']]],
      ['Equity method with excess price', 'We buy 25% of a company for 90. Its book net assets are 240; its building is worth 80 more than its book value (20 years). Net income 48, dividends 16. Goodwill, income, year-end value?', [
        ['Goodwill', T`$$90 - 0.25\cdot 240 - 0.25\cdot 80 = 10$$`],
        ['Income', T`$$0.25\cdot 48 - \frac{0.25\cdot 80}{20} = 12 - 1 = 11$$`],
        ['Year-end', T`$$90 + 11 - 0.25\cdot 16 = 97$$`]]],
      ['Upstream and downstream sale', 'We hold 40%. a) The associate sold us goods with a profit of 50, 30% of which are still in our stock. b) We sold it goods with a profit of 20, half of which it has already sold. Deduction from our income?', [
        ['Upstream', T`$$50\cdot 0.3\cdot 0.4 = 6$$`],
        ['Downstream', T`$$20\cdot 0.5\cdot 0.4 = 4$$`],
        ['Total', 'Income falls by 10 this year, and returns next year when the goods are sold.']]],
      ['Goodwill and noncontrolling interest', '70% of a company costs 420. Fair value of its identifiable net assets: 500. Calculate both versions.', [
        ['Full goodwill', T`$$\frac{420}{0.7} - 500 = 100$$ Noncontrolling interest: $0.3\cdot 600 = 180$.`],
        ['Partial goodwill', T`$$420 - 0.7\cdot 500 = 70$$ Noncontrolling interest: $0.3\cdot 500 = 150$.`],
        ['Check', 'Goodwill differs by 30, noncontrolling interest too: the balance sheet balances.']]],
      ['Impairment test', 'Carrying value of a unit: 640, of which goodwill 120. Its fair value (and recoverable amount): 590, identifiable net assets at fair value: 500. Loss in one and in two steps?', [
        ['One step', T`$$640 - 590 = 50$$ Less than the goodwill, so 50.`],
        ['Two steps', T`$$590 - 500 = 90\ \text{implied},\qquad 120 - 90 = 30$$`],
        ['Remaining goodwill', '70 and 90.']]],
      ['Consolidated balance sheet', 'Parent: assets 500, liabilities 300. It buys 75% of a company (assets 200, liabilities 120) at book value for cash. Assets, liabilities, equity and liabilities/equity with both methods?', [
        ['Price', T`$$0.75\cdot 80 = 60$$`],
        ['Equity method', T`$$500,\ 300,\ 200:\qquad \frac{300}{200} = 1.5$$`],
        ['Acquisition', T`$$500 - 60 + 200 = 640,\quad 420,\quad 200 + 20 = 220:\qquad \frac{420}{220} = 1.91$$`]]],
    ],
    vignette: '<p><b>Case.</b> On 1 January Orla Group (IFRS) made two purchases. (1) 30% of Mira for 180 million: book value of net assets 400, equipment worth 100 more than book value, remaining life 10 years. Mira’s net income in the year is 90, its dividends 30. (2) 80% of Tessa for 400 million: fair value of identifiable net assets 450. Orla uses the partial goodwill method for Tessa. Tessa’s revenue is 300, net income 40.</p>',
    mcq: [
      ['Goodwill included in the investment in Mira:', ['30 million', '60 million', '50 million'], 0, '180 − 120 − 30.'],
      ['Orla’s income from Mira:', ['27 million', '24 million', '9 million'], 1, '27 − 100·0.3/10.'],
      ['Year-end value of the investment in Mira:', ['204 million', '195 million', '207 million'], 1, '180 + 24 − 9.'],
      ['Goodwill for Tessa:', ['40 million', '50 million', '−50 million'], 0, '400 − 0.8·450.'],
      ['With the full goodwill method it would be:', ['40 million', '50 million', '62.5 million'], 1, '500 − 450.'],
      ['Noncontrolling interest with partial goodwill:', ['80 million', '90 million', '100 million'], 1, '0.2·450.'],
      ['If Orla used full goodwill, its return on assets would be:', ['higher', 'lower', 'the same'], 1, 'More assets.'],
      ['How much of Tessa’s revenue appears in Orla’s consolidated revenue (no internal sales)?', ['0', '240', '300'], 2, '100%.'],
      ['If Tessa were accounted for by the equity method, Orla’s net income would be:', ['the same', 'lower', 'higher'], 0, 'In both methods the group’s share of the subsidiary’s profit remains. Full consolidation shows all revenue and expenses, but deducts the minority share again.'],
      ['Shares classified as fair value through OCI at purchase:', ['may be reclassified any time', 'may not be reclassified', 'may be reclassified if the business model changes'], 1, 'Only for debt.'],
      ['A bond was reclassified from amortised cost to fair value through profit or loss. The unrecognised gain goes to:', ['OCI', 'the income statement', 'nowhere'], 1, 'From now on, all value changes are to appear in profit or loss, so the difference between fair value and amortised cost at the date of reclassification goes there as well.'],
      ['An entity in which the sponsor holds 1% but absorbs most losses:', ['is shown at fair value', 'is consolidated', 'is not shown'], 1, 'Primary beneficiary.'],
    ],
    sum: {
      formulas: [['equity method, year-end', 'opening + share of net income − extra depreciation − dividends', 'one line'], ['goodwill at an associate', 'price − share · fair value of net assets', 'not amortised'], ['full goodwill', T`$\dfrac{\text{price}}{\text{share}} - FV$`, 'US GAAP, IFRS'], ['partial goodwill', T`price − share · $FV$`, 'IFRS only'], ['noncontrolling interest', T`full: $(1-w)\cdot\frac{\text{price}}{w}$; partial: $(1-w)\cdot FV$`, 'in equity'], ['internal profit', 'profit · unsold part · share', 'deferred']],
      mistakes: [['Dividends from an associate are income.', 'They reduce the investment.'], ['Consolidation raises net income.', 'It does not, only the lines above it.'], ['80% ownership: 80% of the assets.', '100%, and noncontrolling interest.'], ['Goodwill is depreciated.', 'It is tested yearly.']],
      terms: [['equity method', 'one-line consolidation'], ['acquisition method', 'full consolidation'], ['proportionate consolidation', 'only own share of each line'], ['variable interest entity', 'control not based on votes'], ['bargain purchase', 'price below net asset value'], ['expected credit loss', 'loss booked before it happens']],
      goals: [['Classification, IFRS and US GAAP', '<a href="#ic-fa">Parts 1</a>–<a href="#ic-acq">3</a>, T1, P1'], ['Equity method, goodwill, impairment', '<a href="#ic-eq">Parts 2</a>–<a href="#ic-acq">3</a>, T2, T4, P2–P5'], ['Special purpose entities', '<a href="#ic-acq">Part 3</a>, T5'], ['Effect on statements and ratios', '<a href="#ic-comp">Part 4</a>, T3, P6']],
      note: 'The same in 2026 and in 2027. Next: <a href="#/cfa2fsa/benefits">Employee Compensation</a>.',
    },
    defs: { FV: ['Fair value', 'Price at which it could be sold in an orderly market.'], w: ['Share acquired', ''] },
    symbols: [['FV', 'FV'], [T`FV_{\text{net assets}}`, 'FV'], ['w', 'w']],
    terms: [['EBITDA', 'Earnings before interest, taxes, depreciation and amortisation.'], ['face value', 'Amount repaid at maturity.'], ['embedded derivative', 'Option hidden in another instrument, such as in a convertible bond.'], ['recoverable amount', 'The higher of fair value less costs of sale and value in use.'], ['cash-generating unit', 'Smallest group of assets with its own cash inflow.'], ['earn-out', 'Part of the price that is only paid if the acquired company reaches a target.'], ['receivables', 'Money owed by customers.']],
  });
})();
