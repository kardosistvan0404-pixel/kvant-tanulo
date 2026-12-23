/* CFA Level II · Corporate Issuers · Analysis of Dividends and Share Repurchases
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizIrr(root) {
    const f = frame(root, 'Three ways to give money back', 'A company with 100 million shares, 1,000 million of business value and 200 million of cash. You own 1,000 shares.');
    const x = slider(f.ctr, { label: 'Money paid out, million', min: 0, max: 200, step: 10, value: 100, format: n0 }, upd);
    const td = slider(f.ctr, { label: 'Tax on dividends', min: 0, max: 0.4, step: 0.01, value: 0, format: p0 }, upd);
    const tg = slider(f.ctr, { label: 'Tax on capital gains', min: 0, max: 0.4, step: 0.01, value: 0, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'You bought the shares at', min: 0, max: 12, step: 0.5, value: 8, format: n1 }, upd);
    function upd() {
      const p = 12, d = x.value / 100, exd = p - d, bn = x.value / p, sold = 1000 * bn / 100, wd = 1000 * exd + 1000 * d * (1 - td.value), wb = (1000 - sold) * p + sold * (p - (p - b.value) * tg.value);
      f.plot.innerHTML = table(['', 'Nothing', 'Dividend', 'Buyback at market price'], [['Shares outstanding, million', '100.0', '100.0', n1(100 - bn)], ['Share price', n2(p), n2(exd), n2(p)], ['Your shares', '1,000', '1,000', n0(1000 - sold)], ['Value of your shares', '12,000', n0(1000 * exd), n0((1000 - sold) * p)], ['Cash after tax', '0', n0(1000 * d * (1 - td.value)), n0(sold * (p - (p - b.value) * tg.value))], ['<b>Your wealth</b>', '<b>12,000</b>', `<b>${n0(wd)}</b>`, `<b>${n0(wb)}</b>`]]);
      f.out.innerHTML = `<span>${td.value + tg.value ? (Math.abs(wd - wb) < 0.5 ? 'No difference' : wb > wd ? `The buyback is better by <b>${n0(wb - wd)}</b>` : `The dividend is better by <b>${n0(wd - wb)}</b>`) : '<b>Without taxes it does not matter</b> (Miller and Modigliani)'}</span>`;
      explain(f.calc, [
        ['Price before the payout:', T`\frac{1000 + 200}{100} = 12.00`],
        ['Dividend per share; the price falls by exactly this much on the ex-dividend day:', T`\frac{${x.value}}{100} = ${F(d, 2)},\qquad 12 - ${F(d, 2)} = ${F(exd, 2)}`],
        ['Buyback: number of shares repurchased. The price does not change, because value and number fall by the same proportion.', T`\frac{${x.value}}{12} = ${F(bn, 1)}\ \text{million},\qquad \frac{1200 - ${x.value}}{${F(100 - bn, 1)}} = ${F((1200 - x.value) / (100 - bn), 2)}`],
        ['You sell the same proportion of your shares. Tax: on dividends the whole amount, on sale only the gain.', T`${F(sold, 1)}\cdot(12 - ${F(b.value, 1)})\cdot ${P(tg.value, 0)} = ${F(sold * (12 - b.value) * tg.value, 0)}`],
      ]);
    }
    upd();
  }

  function vizTax(root) {
    const f = frame(root, 'How much reaches the owner?', '100 of pre-tax profit, everything is paid out. Three tax systems.');
    const c = slider(f.ctr, { label: 'Corporate tax', min: 0, max: 0.45, step: 0.01, value: 0.25, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Split rate: tax on distributed profit', min: 0, max: 0.45, step: 0.01, value: 0.15, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Tax of the shareholder', min: 0, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    function upd() {
      const a = c.value + (1 - c.value) * i.value, b = s.value + (1 - s.value) * i.value, d = i.value, z = v => v * 100;
      f.plot.innerHTML = bars([{ label: 'Double taxation', w: z(a), color: C2, text: p1(a) }, { label: 'Split rate', w: z(b), color: C4, text: p1(b) }, { label: 'Imputation', w: z(d), color: C3, text: p1(d) }]);
      f.out.innerHTML = `<span>From 100 the owner keeps: <b>${n1(100 * (1 - a))}</b>, <b>${n1(100 * (1 - b))}</b> and <b>${n1(100 * (1 - d))}</b></span>`;
      explain(f.calc, [
        ['Double taxation: first the company, then the shareholder on what is left.', T`${P(c.value, 0)} + (1 - ${P(c.value, 0)})\cdot ${P(i.value, 0)} = ${P(a, 1)}`],
        ['Split rate: the same, but with the lower corporate rate on distributed profit.', T`${P(s.value, 0)} + (1 - ${P(s.value, 0)})\cdot ${P(i.value, 0)} = ${P(b, 1)}`],
        ['Imputation: the shareholder receives a credit for the tax already paid by the company, so in the end only their own rate counts.', T`${P(i.value, 0)}`],
        [c.value > i.value ? 'Here the shareholder even gets tax back, since their own rate is lower than that of the company.' : 'Here the shareholder still pays the difference between the two rates.', T`(1 - ${P(c.value, 0)})\cdot 100 + 100\cdot(${P(c.value, 0)} - ${P(i.value, 0)}) = ${F(100 * (1 - i.value), 1)}`],
      ]);
    }
    upd();
  }

  function vizPol(root) {
    const f = frame(root, 'Smooth or honest?', 'Earnings of a company fluctuate. Below you see the dividend with a stable and a constant payout policy.');
    const t = slider(f.ctr, { label: 'Target payout ratio', min: 0.1, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years of adjustment', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Fluctuation of earnings', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const sh = [0, 0.4, 0.9, 0.3, -0.7, -1, -0.2, 0.5, 1, 0.6, -0.1], E = sh.map((q, y) => 4 * 1.05 ** y * (1 + v.value * q)); let d = 1.6; const S = [[0, d]];
      for (let y = 1; y < E.length; y++) { d = Math.max(d, d + (E[y] * t.value - d) / n.value); S.push([y, d]); }
      const last = E.length - 1, hi = Math.max(...E) * 1.05;
      draw(f.plot, { height: 240, autoFit: false, x: { domain: [0, last], label: 'Year', format: n0 }, y: { domain: [0, hi], label: 'Per share', format: n1 }, legend: [{ label: 'earnings', color: MUTED }, { label: 'stable policy', color: C1 }, { label: 'constant payout ratio', color: C2 }], series: [{ type: 'line', data: E.map((e, y) => [y, e]), color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: E.map((e, y) => [y, e * t.value]), color: C2, width: 2.5 }, { type: 'line', data: S, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Year 1: dividend from 1.60 to <b>${n2(S[1][1])}</b></span><span>Worst coverage with the stable policy: <b>${n1(Math.min(...S.map((q, y) => E[y] / q[1])))}×</b></span>`;
      explain(f.calc, [
        ['Target payout adjustment model: only part of the way to the target is covered each year.', T`D_1 = D_0 + \frac{1}{N}\left(E_1\cdot\text{target} - D_0\right)`],
        ['Year 1:', T`1.60 + \frac{${F(E[1], 2)}\cdot ${P(t.value, 0)} - 1.60}{${n.value}} = ${F(1.6 + (E[1] * t.value - 1.6) / n.value, 2)}`],
        ['If the formula would give a decrease, the company keeps the old amount: cutting is a bad signal.', null],
        ['Constant payout ratio: the dividend moves with earnings. Honest, but investors cannot plan with it.', T`${F(E[1], 2)}\cdot ${P(t.value, 0)} = ${F(E[1] * t.value, 2)}`],
      ]);
    }
    upd();
  }

  function vizBB(root) {
    const f = frame(root, 'Buyback: does the share become better?', 'Net income 200 million, 100 million shares, equity 1,000 million. The company buys back shares for 200 million.');
    const p = slider(f.ctr, { label: 'Repurchase price', min: 5, max: 80, step: 1, value: 25, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Part financed by debt', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest on debt (and lost interest on cash), before tax', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const n = 100 - 200 / p.value, ni = 200 - 200 * r.value * 0.75, e = ni / n, bv = 800 / n, G = linspace(5, 80, 60), eps = G.map(q => [q, ni / (100 - 200 / q)]);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [5, 80], label: 'Repurchase price', format: n0 }, y: { domain: [1.6, 3], label: 'Earnings per share', format: n2 }, legend: [{ label: 'after', color: C1 }, { label: 'before: 2.00', color: MUTED }], series: [{ type: 'hline', value: 2, color: MUTED }, { type: 'line', data: eps.filter(z => z[1] <= 3), color: C1, width: 3 }, { type: 'points', data: [[p.value, Math.min(3, e)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Earnings per share: <b>2.00 → ${n2(e)}</b></span><span>Book value per share: <b>10.00 → ${n2(bv)}</b></span><span>Earnings yield <b>${p1(2 / p.value)}</b>, after-tax cost <b>${p1(r.value * 0.75)}</b></span><span>New debt: <b>${n0(200 * w.value)}</b></span>`;
      explain(f.calc, [
        ['Shares left:', T`100 - \frac{200}{${p.value}} = ${F(n, 1)}\ \text{million}`],
        ['Net income after the cost of money (tax 25%):', T`200 - 200\cdot ${P(r.value, 1)}\cdot 0.75 = ${F(ni, 1)}`],
        ['Earnings per share:', T`\frac{${F(ni, 1)}}{${F(n, 1)}} = ${F(e, 2)}`],
        ['Rule: it grows if the earnings yield (E/P) is higher than the after-tax cost of financing.', T`\frac{2}{${p.value}} = ${P(2 / p.value, 1)}\ ${2 / p.value > r.value * 0.75 ? '\\gt' : '\\le'}\ ${P(r.value * 0.75, 1)}`],
        ['Book value per share: grows if we buy below 10, falls if above.', T`\frac{1000 - 200}{${F(n, 1)}} = ${F(bv, 2)}`],
        ['Higher earnings per share do not mean higher value: with debt, risk also grows.', null],
      ]);
    }
    upd();
  }

  function vizCov(root) {
    const f = frame(root, 'Can the dividend be kept?', 'Net income 100 million. How much cash really stays for shareholders?');
    const d = slider(f.ctr, { label: 'Dividend', min: 5, max: 150, step: 5, value: 60, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Share buyback', min: 0, max: 150, step: 5, value: 40, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Investment above depreciation', min: -40, max: 100, step: 5, value: 35, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Net new borrowing', min: -50, max: 100, step: 5, value: 10, format: n0 }, upd);
    function upd() {
      const fc = 100 - c.value + n.value, dc = 100 / d.value, fcc = fc / (d.value + b.value), z = v => Math.max(0, Math.min(100, v / 3 * 100));
      f.plot.innerHTML = bars([{ label: 'Dividend coverage', w: z(dc), color: dc >= 1.5 ? C3 : dc >= 1 ? C4 : C2, text: n2(dc) }, { label: 'FCFE coverage', w: z(fcc), color: fcc >= 1.2 ? C3 : fcc >= 1 ? C4 : C2, text: n2(fcc) }, { label: 'Needed at least', w: z(1), color: MUTED, text: '1.00' }]);
      f.out.innerHTML = `<span>Free cash flow to equity: <b>${n0(fc)}</b></span><span>Payout ratio: <b>${p0(d.value / 100)}</b></span><span>${fcc < 1 ? '<b>More is paid out than earned: from reserves or new debt</b>' : 'Covered by cash'}</span>`;
      explain(f.calc, [
        ['Dividend coverage:', T`\frac{100}{${d.value}} = ${F(dc, 2)}`],
        ['Free cash flow to equity: net income − investment above depreciation + net borrowing.', T`100 - ${FP(c.value, 0)} + ${FP(n.value, 0)} = ${fc}`],
        ['FCFE coverage, with the buyback:', T`\frac{${fc}}{${d.value} + ${b.value}} = ${F(fcc, 2)}`],
        ['The second one is the more complete: it takes investment and buybacks into account. An unusually high dividend yield is often not a gift, but the market’s opinion that the dividend will be cut.', null],
      ]);
    }
    upd();
  }

  const O = ['Open market', 'Fixed-price tender', 'Dutch auction', 'Direct negotiation'];
  const vizMeth = root => caseLab(root, 'How do they buy back?', '', [
    ['For 18 months the broker of the company buys small quantities whenever the price is low.', 0, '', 'Most flexible, no obligation, cheapest.'],
    ['“We buy 10 million shares at 48. The offer is open until the end of the month.” The price now is 42.', 1, '', 'Quick, with a premium. If too many apply, a proportion is accepted from everybody.'],
    ['Shareholders may name a price between 44 and 50. The company buys from the lowest upwards, and pays the last accepted price to all.', 2, '', 'The market finds the lowest sufficient price.'],
    ['A fund that has collected 9% and threatens with a takeover sells its shares to the company at a premium.', 3, '', 'Greenmail. The other shareholders pay for it.'],
    ['The founder’s family wants to sell 12% at once. The company takes it over, so that it does not press the price.', 3, '', 'Removes an overhang.'],
  ], O);

  KT.chapter({
    id: 'cfa2corp/payout', level: 'II',
    kicker: 'CFA Level II · Corporate Issuers',
    title: 'Analysis of Dividends and Share Repurchases',
    lead: 'Your company has money left over. It can send a cheque to everyone, or buy back its own shares. In a perfect world the two are the same. In ours, however, they tell different things to the market, are taxed differently, and one of them practically cannot be stopped once started.',
    tex: T`D_1 = D_0 + \htmlClass{c-prem}{\frac{1}{N}}\left(\htmlClass{c-beta}{E_1\cdot\text{target}} - D_0\right)`,
    legend: [['c-beta', 'where we would like to get'], ['c-prem', 'how carefully we go there']],
    story: [
      ['pa-theo', '<path d="M60 10 V54 M34 18 H86" stroke="currentColor" stroke-width="3"/><circle cx="34" cy="36" r="12" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="86" cy="36" r="12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Does it matter?', 'Three theories'],
      ['pa-pol', '<path d="M12 46 L30 30 L48 44 L66 14 L84 34 L108 18" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/><path d="M12 50 L108 36" stroke="var(--hero-accent)" stroke-width="5"/>', 'Payout policy', 'Factors, taxes, targets'],
      ['pa-bb', '<path d="M84 18 A30 22 0 1 0 90 42" fill="none" stroke="currentColor" stroke-width="4"/><path d="M76 8 L86 19 L72 24" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Buyback', 'Methods and effects'],
      ['pa-cov', '<path d="M22 50 H98 V22 L60 8 L22 22 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M44 36 L56 46 L78 26" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Safety', 'Can it be kept?'],
    ],
    secs: [
      ['pa-theory', 'Theory', 'Theory: whose money is it anyway?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Cash dividend</b><p>Cash from the company to the shareholders.</p></div>
<div><b>Stock dividend, split</b><p>More shares, the same total value. No cash moves.</p></div>
<div><b>Payout ratio</b><p>Dividend / net income.</p></div>
<div><b>Ex-dividend date</b><p>Whoever buys from this day does not receive the dividend.</p></div>
<div><b>Share repurchase</b><p>The company buys its own shares.</p></div>
<div><b>Signalling</b><p>Decisions reveal what management knows.</p></div>
<div><b>Agency cost</b><p>Loss from the fact that managers have interests of their own.</p></div>
<div><b>FCFE</b><p>Free cash flow to equity: cash that can be given to shareholders.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1956 <b>John Lintner</b> interviewed managers of 28 companies about how they decided on dividends. Nobody calculated an optimum. They all had a target ratio in mind, and moved towards it slowly, because they were afraid of one thing: that one day they would have to cut. Five years later <b>Miller and Modigliani</b> proved that the whole thing does not matter, if there are no taxes and everybody knows the same. Since then we have been looking for why it still does. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: payment does not create value, but it speaks</h3>
<p>If a company pays one euro, its value falls by one euro. Nobody becomes richer. But whoever pays shows that the money really exists, and also promises something: that there will be next year too. This promise has a value, and breaking it has a price.</p>
<deal flow>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. No taxes and transaction costs</b> (irrelevance). If dividends are taxed more, buyback is better.</p>
<p><b>2. Everyone has the same information.</b> If not, a dividend is a signal.</p>
<p><b>3. Managers do not waste cash.</b> If they do, the money is better outside.</p>
<p><b>4. Investment decisions are fixed.</b> The dividend does not take money from good projects.</p>
</div>`],
      ['pa-theo', 'Does it matter?', 'Does the dividend matter?', T`
<viz irr>
<table class="t"><tr><th>Theory</th><th>Statement</th><th>Price of high dividend payers</th></tr>
<tr><td><b>Irrelevance</b> (Miller–Modigliani)</td><td>anyone can create a “homemade dividend” by selling a few shares</td><td>the same</td></tr>
<tr><td><b>Dividend preference</b> (“bird in the hand”)</td><td>cash today is more certain than a gain tomorrow</td><td>higher</td></tr>
<tr><td><b>Tax aversion</b></td><td>if dividends are taxed more heavily, investors do not want them</td><td>lower</td></tr></table>
<h3>What does a change tell us?</h3>
<ul>
<li><b>Start or increase:</b> management believes the profit is lasting. Good news. But for a fast-growing company it may also mean that opportunities have run out.</li>
<li><b>Cut or omission:</b> bad news. Sometimes, however, the money goes to a good investment; this has to be explained.</li>
</ul>
<h3>Agency problems</h3>
<ul>
<li><b>Managers and shareholders:</b> too much cash tempts managers to build empires. A high payout takes the money away from them.</li>
<li><b>Shareholders and bondholders:</b> a large dividend takes the collateral away from lenders. This is why bond contracts limit it.</li>
</ul>
<table class="t"><tr><th>Effect on ratios</th><th>Liquidity</th><th>Leverage</th></tr>
<tr><td>Cash dividend</td><td>falls</td><td>rises</td></tr>
<tr><td>Stock dividend, split</td><td colspan="2">no change</td></tr>
<tr><td>Buyback from cash</td><td>falls</td><td>rises</td></tr>
<tr><td>Buyback from debt</td><td>unchanged</td><td>rises even more</td></tr></table>`],
      ['pa-pol', 'Payout policy', 'Payout policy: factors, taxes, targets', T`
<table class="t"><tr><th>Factor</th><th>Dividend is lower if…</th></tr>
<tr><td>investment opportunities</td><td>there are many good ones</td></tr>
<tr><td>volatility of earnings</td><td>it is high</td></tr>
<tr><td>financial flexibility</td><td>the company wants to remain free: rather a buyback</td></tr>
<tr><td>taxes</td><td>they are higher on dividends than on gains</td></tr>
<tr><td>flotation costs</td><td>new shares are expensive to issue</td></tr>
<tr><td>contracts and law</td><td>loan covenants or capital rules limit it</td></tr></table>
<viz tax>
<viz pol>
<p><b>World trends:</b> the proportion of companies paying dividends is falling, buybacks have been growing in the USA since the 1980s, in Europe since the 1990s. In countries with strong shareholder protection more is paid out.</p>`],
      ['pa-bb', 'Buyback', 'Share repurchases', T`
<viz meth>
<viz bb>
<h3>Why buy back rather than pay a dividend?</h3>
<ol class="steps">
<li><b>Tax</b><p>if capital gains are taxed less, or later.</p></li>
<li><b>Signal</b><p>“Our share is cheap.” The value of the signal depends on whether managers also buy with their own money.</p></li>
<li><b>Flexibility</b><p>it can be stopped without a scandal.</p></li>
<li><b>Dilution</b><p>offsets shares received by employees.</p></li>
<li><b>Leverage</b><p>quick way to increase it.</p></li>
</ol>`],
      ['pa-cov', 'Safety', 'Is the dividend safe?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Dividend coverage</span>$$\frac{\text{net income}}{\text{dividends}}$$</div>
<div class="fcard"><span class="flabel">FCFE coverage</span>$$\footnotesize\frac{FCFE}{\text{dividends + buybacks}}$$</div>
<div class="fcard"><span class="flabel">Effective tax rate</span>$$\footnotesize t_c + (1 - t_c)\,t_i$$</div>
</div>
<viz cov>
<p><b>Danger signs:</b> coverage below 1 or falling, below the industry average; dividend yield far above the usual level; dividends paid from borrowed money; profit falling while the payout ratio rises.</p>`],
      ['pa-prac', 'In practice', 'How is it done in practice? The 9% dividend yield', T`
<ol class="steps">
<li><b>Tempting</b><span class="who">private investor</span><p>A telecom company: dividend 1.35, price 15. A yield of 9%.</p></li>
<li><b>Coverage</b><p>Earnings per share 1.42: coverage 1.05. Five years ago 1.8.</p></li>
<li><b>Cash</b><p>Free cash flow to equity 0.95 per share, and this contains 0.40 of new debt. Coverage 0.70.</p></li>
<li><b>What does the market think?</b><p>Competitors yield 4.5%. If this share were priced like that, the market expects a dividend of 0.68: half of it.</p></li>
<li><b>Management</b><p>“We are committed to the dividend.” It has been said by everyone who cut it three months later.</p></li>
<li><b>Autumn</b><p>The dividend is reduced to 0.65. The price falls by only 4%: it was already in it.</p></li>
<li><b>Lesson</b><p>A high yield is often not income, but a question.</p></li>
</ol>`],
    ],
    deals: {
      flow: { w: 740, h: 180, aria: 'Where can the cash go', nodes: { C: { x: 370, y: 60, label: 'Free cash', sub: 'after investments', kind: 'me', w: 150 }, D: { x: 105, y: 60, label: 'Dividend', sub: 'sticky promise', kind: 'mkt', w: 145 }, B: { x: 635, y: 60, label: 'Buyback', sub: 'may be stopped', kind: 'mkt', w: 145 }, K: { x: 370, y: 145, label: 'Keep it', sub: 'or repay debt', kind: 'bank', w: 145 } }, edges: [{ from: 'C', to: 'D', color: 'c1' }, { from: 'C', to: 'B', color: 'c3' }, { from: 'C', to: 'K', color: 'muted' }], caption: '' },
    },
    viz: { irr: vizIrr, tax: vizTax, pol: vizPol, meth: vizMeth, bb: vizBB, cov: vizCov },
    qa: [
      ['Compare the three theories about dividend policy.', 'According to Miller and Modigliani, without taxes and costs dividend policy does not affect value or the cost of capital, because investors can create a homemade dividend. According to the preference theory investors regard dividends as safer than future capital gains, so they pay more for high payers. According to tax aversion, if dividends are taxed more, investors prefer low payout and buybacks.', ['irrelevance, homemade dividend', 'bird in the hand', 'tax']],
      ['How does payout policy affect agency costs?', 'Between managers and shareholders: paying out free cash flow takes away the money that managers could spend on projects of negative value; in mature companies this is especially important. Between shareholders and bondholders: a large payout transfers value from bondholders, since fewer assets remain as security. Bond covenants therefore limit payments.', ['free cash flow', 'overinvestment', 'covenants']],
      ['What are the methods of share repurchase?', 'Open market purchase: flexible, cheap, no obligation. Fixed-price tender offer: a given number at a premium, quickly. Dutch auction: shareholders give prices within a range, the company accepts from the lowest upwards, and pays the last accepted price to all. Direct negotiation: from one large shareholder, for example to remove an overhang or in case of greenmail.', ['four methods', 'premium', 'price discovery']],
      ['When does a debt-financed buyback increase earnings per share, and does this create value?', 'If the earnings yield (E/P) is higher than the after-tax cost of debt. This, however, does not automatically mean an increase in value: leverage grows, and with it the required return on equity and the volatility of earnings. Therefore the share price does not necessarily rise. Value is transferred if the company buys below or above intrinsic value.', ['E/P > after-tax cost', 'higher leverage', 'EPS is not value']],
      ['How do we evaluate the sustainability of dividends?', 'With dividend coverage (net income / dividends) and, more completely, FCFE coverage (FCFE / dividends and buybacks). Values below the industry average, falling, or lower than 1 are warning signs, as is an unusually high dividend yield. The analyst also examines whether the payout is financed from debt, and how stable the earnings are.', ['two ratios', 'trend, industry', 'high yield as warning']],
    ],
    probs: [
      ['Target payout', 'Last year: earnings 3.00, dividend 0.75. This year earnings 4.00. Target ratio 40%, five years of adjustment. Expected dividend?', [
        ['Difference from the target', T`$$4.00\cdot 40\% - 0.75 = 0.85$$`],
        ['Step', T`$$\frac{0.85}{5} = 0.17$$`],
        ['Dividend', T`$$0.75 + 0.17 = 0.92$$ A payout ratio of 23%.`]]],
      ['Tax systems', 'Corporate tax 30%, on distributed profit 20%, tax of the shareholder 25%. Effective rates in the three systems?', [
        ['Double', T`$$0.30 + 0.70\cdot 0.25 = 47.5\%$$`],
        ['Split', T`$$0.20 + 0.80\cdot 0.25 = 40\%$$`],
        ['Imputation', T`$$25\%$$ The shareholder receives back 5 out of every 100.`]]],
      ['Debt-financed buyback', '50 million shares, price 40, earnings per share 2.40. Buys 5 million shares from debt at 6% (tax 25%). New earnings per share?', [
        ['Net income', T`$$120 - 200\cdot 6\%\cdot 0.75 = 111$$`],
        ['Per share', T`$$\frac{111}{45} = 2.47$$`],
        ['Rule', T`$$\frac{2.40}{40} = 6\% \gt 4.5\%$$ It grows.`]]],
      ['Book value after a buyback', 'Equity 900 million, 60 million shares. Buys back for 90 million at a) 30, b) 10. Book value per share?', [
        ['Before', T`$$15$$`],
        ['At 30', T`$$\frac{810}{57} = 14.21$$ Falls, bought above book value.`],
        ['At 10', T`$$\frac{810}{51} = 15.88$$ Rises.`]]],
      ['Coverage', 'Net income 240, operating cash flow 310, investment 180, net borrowing 30, dividend 120, buyback 60. Ratios?', [
        ['Dividend coverage', T`$$240/120 = 2.0$$`],
        ['FCFE', T`$$310 - 180 + 30 = 160$$`],
        ['FCFE coverage', T`$$\frac{160}{180} = 0.89$$ Looks safe by profit, not by cash.`]]],
    ],
    vignette: '<p><b>Case.</b> Mirela Popa compares two companies in the same industry. The average FCFE coverage of the industry is 1.4.</p><table class="t"><tr><th>Million</th><th>Ardent</th><th>Bastion</th></tr><tr><td>Net income</td><td>300</td><td>150</td></tr><tr><td>FCFE</td><td>240</td><td>75</td></tr><tr><td>Dividends</td><td>90</td><td>120</td></tr><tr><td>Buybacks</td><td>60</td><td>0</td></tr><tr><td>Shares, million</td><td>150</td><td>50</td></tr><tr><td>Share price</td><td>32</td><td>30</td></tr></table><p>Ardent plans to buy back 15 million shares at the current price from debt with a pre-tax cost of 5%; its tax rate is 20%. Bastion’s target payout ratio is 50%.</p>',
    mcq: [
      ['Dividend coverage of Bastion:', ['0.63', '1.25', '1.60'], 1, '150/120.'],
      ['FCFE coverage of Ardent:', ['1.60', '2.67', '2.00'], 0, '240/150.'],
      ['FCFE coverage of Bastion:', ['0.63', '1.25', '0.80'], 0, '75/120.'],
      ['The dividend in danger is that of:', ['Ardent', 'Bastion', 'both'], 1, 'Bastion’s free cash flow of 75 does not cover dividends of 120 (coverage 0.63), whereas Ardent covers dividends and buybacks 1.6 times.'],
      ['After its buyback Ardent’s earnings per share will be:', ['2.08', '2.22', '2.00'], 0, '(300 − 480·5%·0.8)/135 = 2.08.'],
      ['They grow, because:', ['earnings yield 6.25% is above the after-tax cost 4%', 'the share price is high', 'leverage falls'], 0, 'Earnings per share rise if the earnings yield given up (2/32 = 6.25%) exceeds the after-tax cost of the borrowed money (5% · 0.8 = 4%).'],
      ['Bastion’s dividend yield is 8%. The market probably:', ['expects a cut', 'expects a rise', 'has made a mistake'], 0, 'An unusually high yield mostly results from a fallen price. The market doubts that the dividend will last.'],
      ['By the tax aversion theory, higher dividends mean:', ['a higher price', 'a lower price', 'no effect'], 1, 'If dividends are taxed more heavily than capital gains, investors want a higher return on shares that pay high dividends and thus pay less for them.'],
      ['The effect of a 10% stock dividend on debt/equity:', ['rises', 'falls', 'unchanged'], 2, 'A stock dividend only moves amounts within equity. Neither assets, debt nor total equity change.'],
      ['Which policy leads to the most volatile dividend?', ['stable', 'constant payout ratio', 'target payout adjustment'], 1, 'A fixed share of profit makes the dividend fluctuate as much as profit. The other two policies smooth it.'],
      ['Under an imputation system dividends are effectively taxed at:', ['the corporate rate', 'the shareholder’s rate', 'both'], 1, 'Shareholders receive a credit for the tax already paid by the company, so in the end only their personal rate counts.'],
      ['A company bought back shares above book value per share. Book value per share:', ['falls', 'rises', 'does not change'], 0, 'The company gives away more equity per share than the average contained in the books, so less remains for each of the other shares.'],
    ],
    sum: {
      formulas: [['effective rate, double taxation', T`$t_c + (1 - t_c)t_i$`, 'split rate: with the rate on distributions'], ['target payout', T`$D_1 = D_0 + \frac{1}{N}(E_1\cdot\text{target} - D_0)$`, ''], ['EPS after buyback', T`$\dfrac{NI - \text{after-tax cost}}{\text{shares} - \text{bought back}}$`, T`grows if E/P > after-tax cost`], ['BVPS', 'falls if price > BVPS', ''], ['dividend coverage', 'net income / dividends', ''], ['FCFE coverage', 'FCFE / (dividends + buybacks)', 'more complete']],
      mistakes: [['A dividend makes you richer.', 'The price falls by the same amount.'], ['Higher EPS = higher value.', 'Leverage rises too.'], ['A split changes leverage.', 'It does not.'], ['High dividend yield = safe income.', 'Often the opposite.']],
      terms: [['homemade dividend', 'selling a few shares yourself'], ['Dutch auction', 'tender with a price range'], ['greenmail', 'buying out a threatening shareholder'], ['residual dividend', 'what is left after investments'], ['imputation', 'tax credit for the shareholder'], ['overhang', 'large quantity waiting to be sold']],
      goals: [['Effects on ratios, theories, signals, agency', '<a href="#pa-theo">Part 1</a>, T1–T2'], ['Factors, taxes, policies, trends', '<a href="#pa-pol">Part 2</a>, P1–P2'], ['Repurchase: methods, EPS, book value, reasons', '<a href="#pa-bb">Part 3</a>, T3–T4, P3–P4'], ['Coverage, sustainability', '<a href="#pa-cov">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Next: <a href="#/cfa2corp/esg">ESG Considerations in Investment Analysis</a>.',
    },
    defs: { D0: ['Dividend of last year', ''], D1: ['Expected dividend', ''], N: ['Years of adjustment', ''], E: ['Expected earnings per share', ''], tc: ['Corporate tax rate', ''], ti: ['Tax rate of the shareholder', ''], F: ['Free cash flow to equity', ''], NI: ['Net income', ''] },
    symbols: [['D_0', 'D0'], ['D_1', 'D1'], ['N', 'N'], ['E_1', 'E'], ['t_c', 'tc'], ['t_i', 'ti'], ['FCFE', 'F'], ['NI', 'NI']],
    terms: [['FCFE', 'Free cash flow to equity: operating cash flow − investments + net borrowing.'], ['flotation costs', 'Fees of issuing new securities.'], ['covenants', 'Conditions in a loan contract.'], ['tender offer', 'Public offer to buy shares by a deadline.'], ['Greenmail', 'Threatening with a takeover in order to be bought out at a premium.'], ['dividend yield', 'Dividend divided by price.'], ['BVPS', 'Book value per share.']],
  });
})();
