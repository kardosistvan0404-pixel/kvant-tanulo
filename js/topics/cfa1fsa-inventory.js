/* CFA Level I · Financial Statement Analysis · Reading 32: Analysis of Inventories
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, table } = KT.tools;

  function vizNrv(root) {
    const f = frame(root, 'At what price does the coat stand in the balance sheet?', 'We bought a winter coat for 100. A normal profit margin is 20. The winter was mild, so prices are falling.');
    const s = slider(f.ctr, { label: 'Expected selling price', min: 60, max: 160, step: 2, value: 104, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Selling costs', min: 0, max: 30, step: 1, value: 12, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Replacement cost', min: 40, max: 140, step: 2, value: 80, format: n0 }, upd);
    function upd() {
      const nrv = s.value - c.value, lo = nrv - 20, mk = Math.min(nrv, Math.max(lo, r.value)), a = Math.min(100, nrv), b = Math.min(100, mk), k = 0.7;
      f.plot.innerHTML = bars([{ label: 'Cost', w: 100 * k, color: MUTED, text: '100' }, { label: 'Net realizable value', w: nrv * k, color: C1, text: n0(nrv) }, { label: 'Market (LIFO, US GAAP)', w: Math.max(0, mk) * k, color: C5, text: n0(mk) }, { label: 'Balance sheet, IFRS', w: a * k, color: C3, text: n0(a) }, { label: 'Balance sheet, LIFO, US GAAP', w: Math.max(0, b) * k, color: C4, text: n0(b) }]);
      f.out.innerHTML = `<span>Write-down, IFRS: <b>${n0(100 - a)}</b></span><span>Write-down, LIFO under US GAAP: <b>${n0(100 - b)}</b></span>`;
      explain(f.calc, [
        ['Net realizable value (NRV):', T`${s.value} - ${c.value} = ${nrv}`],
        ['IFRS (and US GAAP with FIFO or average cost): the smaller of the two.', T`\min(100;\ ${nrv}) = ${a}`],
        ['LIFO under US GAAP: “market” is the replacement cost, but it has to lie between two limits.', T`${nrv} - 20 = ${lo}\ \le\ \text{market}\ \le\ ${nrv}\ \Rightarrow\ \text{market} = ${mk}`],
        ['The smaller of cost and market:', T`\min(100;\ ${mk}) = ${b}`],
      ]);
    }
    upd();
  }

  const layers = (g, sold) => { const L = [[100, 20], [100, 20 * (1 + g)], [100, 20 * (1 + g) ** 2]], tot = L.reduce((s, x) => s + x[0] * x[1], 0); const take = A => { let q = sold, c = 0; for (const [n, p] of A) { const m = Math.min(q, n); c += m * p; q -= m; } return c; }; return { L, tot, fifo: take(L), lifo: take([...L].reverse()), avg: tot / 300 * sold }; };

  function vizFlow(root) {
    const f = frame(root, 'Which box did we sell?', 'A wine merchant had 100 bottles at 20 euros each, and later bought 100 more twice. Selling price: 40 euros.');
    const g = slider(f.ctr, { label: 'Price change between purchases', min: -0.25, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Bottles sold', min: 20, max: 300, step: 10, value: 200, format: n0 }, upd);
    function upd() {
      const { L, tot, fifo, lifo, avg } = layers(g.value, q.value), rev = 40 * q.value, k = 100 / tot, R = x => p1((rev - x) / rev);
      f.plot.innerHTML = bars([['FIFO', fifo], ['Average cost', avg], ['LIFO', lifo]].flatMap(([n, x], i) => [{ label: `${n}: cost of sales`, w: x * k, color: [C1, C5, C4][i], text: n0(x) }, { label: 'remaining inventory', off: x * k, w: (tot - x) * k, color: MUTED, text: n0(tot - x) }]));
      f.out.innerHTML = `<span>Gross margin, FIFO: <b>${R(fifo)}</b></span><span>average: <b>${R(avg)}</b></span><span>LIFO: <b>${R(lifo)}</b></span>`;
      explain(f.calc, [
        ['Prices of the three purchases:', T`20,\quad ${F(L[1][1])},\quad ${F(L[2][1])}`],
        ['Cost of everything available:', T`100\cdot 20 + 100\cdot ${F(L[1][1])} + 100\cdot ${F(L[2][1])} = ${F(tot, 0)}`],
        ['FIFO: the oldest ones leave first. LIFO: the newest ones. Average:', T`\frac{${F(tot, 0)}}{300} = ${F(tot / 300)}\ \text{per bottle}`],
        [Math.abs(g.value) < 0.005 ? 'With stable prices the three methods give the same result.' : g.value > 0 ? 'Prices are rising, so LIFO gives the highest cost and lowest profit, FIFO the highest inventory.' : 'Prices are falling, so everything is reversed: here FIFO gives the higher cost.', null],
        ['The bottles in the cellar are the same in all three cases. Only the assumption about costs differs.', null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'LIFO liquidation: old prices come to the surface', 'A steel dealer sells 100 tonnes a year at 60. Old layers of inventory: 40 t at 20, 40 t at 28, 40 t at 36. This year’s purchase price is 45.');
    const b = slider(f.ctr, { label: 'Tonnes bought this year', min: 0, max: 120, step: 5, value: 60, format: n0 }, upd);
    function upd() {
      let q = 100, c = 0; const S = []; for (const [n, p] of [[b.value, 45], [40, 36], [40, 28], [40, 20]]) { const m = Math.min(q, n); c += m * p; q -= m; if (m) S.push([m, p]); }
      const un = q, gp = 6000 - c, no = 100 * 45, ex = no - c;
      f.plot.innerHTML = un ? '<p>There is not enough goods.</p>' : bars([{ label: 'Normal gross profit', w: 1500 / 45, color: MUTED, text: '1,500' }, { label: 'Reported gross profit', w: gp / 45, color: ex > 0 ? C2 : C3, text: n0(gp) }, { label: 'Of this, from old layers', off: 1500 / 45, w: ex / 45, color: C4, text: n0(ex) }]);
      f.out.innerHTML = un ? '' : `<span>Gross margin: <b>${p1(gp / 6000)}</b></span><span>Without liquidation: <b>25.0%</b></span>`;
      explain(f.calc, un ? [['With so few purchases 100 tonnes cannot be sold.', null]] : [
        ['Which layers does cost of sales come from?', T`${S.map(x => T`${x[0]}\cdot ${x[1]}`).join(' + ')} = ${F(c, 0)}`],
        ['Gross profit:', T`6000 - ${F(c, 0)} = ${F(gp, 0)}`],
        ['If everything had been bought at today’s price:', T`6000 - 100\cdot 45 = 1500`],
        [ex > 0 ? 'The difference is inflation of past years, which appears as this year’s profit. It cannot be repeated, since old layers can be sold only once.' : 'We have bought at least as much as we sold, so old layers remain untouched.', null],
      ]);
    }
    upd();
  }

  function vizRat(root) {
    const f = frame(root, 'What does a write-down do to the ratios?', 'Before: revenue 1,000, cost of sales 600, net income 80. Current assets 300 (inventory 120), current liabilities 150, total assets 800, debt 300, equity 350. Tax is ignored.');
    const w = slider(f.ctr, { label: 'Write-down', min: 0, max: 100, step: 5, value: 40, format: n0 }, upd);
    function upd() {
      const x = w.value, R = (a, b) => [a, b, b > a + 1e-9 ? '↑' : b < a - 1e-9 ? '↓' : '=']; const rows = [
        ['Gross margin', ...R(0.4, (400 - x) / 1000), p1], ['Current ratio', ...R(2, (300 - x) / 150), n2], ['Quick ratio', ...R(1.2, 1.2), n2], ['Inventory turnover (year-end inventory)', ...R(5, (600 + x) / (120 - x)), n2], ['Total asset turnover', ...R(1.25, 1000 / (800 - x)), n2], ['Debt-to-equity', ...R(300 / 350, 300 / (350 - x)), n2], ['Return on equity', ...R(80 / 350, (80 - x) / (350 - x)), p1]];
      f.plot.innerHTML = table(['Ratio', 'Before', 'After', ''], rows.map(r => [r[0], r[4](r[1]), r[4](r[2]), r[3]]));
      f.out.innerHTML = `<span>Net income: <b>${n0(80 - x)}</b></span><span>Cash flow: <b>unchanged</b></span>`;
      explain(f.calc, [
        ['Inventory, total assets and equity all fall by the same amount:', T`120 - ${x} = ${120 - x},\qquad 800 - ${x} = ${800 - x},\qquad 350 - ${x} = ${350 - x}`],
        ['Inventory turnover seems to improve, although nothing has been sold faster:', T`\frac{600 + ${x}}{${120 - x}} = ${F((600 + x) / (120 - x))}`],
        ['The quick ratio does not contain inventory, so it does not change:', T`\frac{300 - 120}{150} = 1.20`],
        ['In the following year cost of sales will be lower, because we sell goods written down. So next year’s margin will look better.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fsa/inventory',
    kicker: 'CFA Level I · Financial Statement Analysis · Reading 32',
    title: 'Analysis of Inventories',
    lead: 'In the tank of a petrol station the old and new fuel are mixed. If the price rises from 1.50 to 1.70, which litre did the driver buy: the cheap or the expensive one? It is impossible to tell, but accounting has to decide. The decision moves profit, tax and half a dozen ratios, while the same fuel flows from the pump.',
    tex: T`\text{inventory} = \min\big(\htmlClass{c-beta}{\text{cost}};\ \htmlClass{c-prem}{\text{net realizable value}}\big)`,
    legend: [['c-beta', 'what we paid for it'], ['c-prem', 'what we shall receive for it']],
    story: [
      ['iv-nrv', '<path d="M16 14 H104" stroke="currentColor" stroke-width="3" stroke-dasharray="6 4"/><path d="M16 24 L50 28 L78 44 L104 50" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Measurement', 'The lower of the two'],
      ['iv-flow', '<rect x="14" y="40" width="26" height="14" fill="currentColor"/><rect x="14" y="24" width="26" height="14" fill="currentColor" opacity=".6"/><rect x="14" y="8" width="26" height="14" fill="var(--hero-accent)"/><path d="M50 15 H104 M96 8 L104 15 L96 22 M50 47 H104 M96 40 L104 47 L96 54" fill="none" stroke="currentColor" stroke-width="3"/>', 'FIFO and LIFO', 'Which one leaves first?'],
      ['iv-liq', '<path d="M20 10 H100 V54 H20 Z" fill="none" stroke="currentColor" stroke-width="3"/><rect x="22" y="42" width="76" height="10" fill="var(--hero-accent)"/><path d="M60 16 V34 M52 27 L60 36 L68 27" fill="none" stroke="currentColor" stroke-width="3"/>', 'LIFO liquidation', 'Old layers, false profit'],
      ['iv-disc', '<rect x="30" y="8" width="60" height="48" fill="none" stroke="currentColor" stroke-width="3"/><path d="M40 44 V34 M54 44 V24 M68 44 V28 M80 44 V16" stroke="var(--hero-accent)" stroke-width="5"/>', 'Disclosures', 'What does the warehouse tell?'],
    ],
    secs: [
      ['iv-theory', 'Theory', 'Theory: a pile of goods and a pile of assumptions', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Inventory</b><p>Goods for sale, products being made, and materials.</p></div>
<div><b>Cost of sales (COGS)</b><p>The cost of what we have sold.</p></div>
<div><b>FIFO</b><p>First in, first out: we assume that the oldest item leaves first.</p></div>
<div><b>LIFO</b><p>Last in, first out: the newest leaves first. Only under US GAAP.</p></div>
<div><b>Weighted average cost</b><p>Every piece costs the average.</p></div>
<div><b>Specific identification</b><p>We know of each item what it cost, for example cars or jewels.</p></div>
<div><b>Net realizable value (NRV)</b><p>Expected selling price minus the costs of completion and sale.</p></div>
<div><b>LIFO reserve</b><p>The difference between FIFO and LIFO inventory. Companies using LIFO disclose it.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>LIFO became widespread in the United States from 1939, when the tax authority accepted it. At a time of inflation it shows less profit, so less tax has to be paid. The <b>LIFO conformity rule</b> says that whoever uses it for tax must use it in the financial statements too. This is why some American companies still willingly show a lower profit. IFRS prohibits the method. <span class="small">(The history is extra background, not exam material.)</span></p>
<h3>The key idea: one total, two places</h3>
$$\text{opening inventory} + \text{purchases} = \text{cost of sales} + \text{closing inventory}$$
<p>The left side is a fact. The question is only how we divide it on the right. Whatever we do not put into cost of sales stays in inventory. So a method that shows a <b>lower cost</b> now also shows a <b>higher inventory</b>, and vice versa.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The cost flow is not the physical flow.</b> A milk trader also sells the oldest milk first, even if the accounts use LIFO. The method decides about costs, not about the shelves.</p>
<p><b>2. Inventory quantities are stable or increasing.</b> The well-known statement “LIFO gives lower profit at rising prices” holds only then. If inventory shrinks, it may be reversed.</p>
<p><b>3. The selling price can be estimated.</b> NRV looks into the future. An optimistic management will write down too late.</p>
<p><b>4. We apply the method consistently.</b> A change of method requires restating earlier years.</p>
</div>`],
      ['iv-nrv', 'Measurement', 'Lower of cost and net realizable value', T`
<viz nrv>
<table class="t"><tr><th></th><th>IFRS</th><th>US GAAP</th></tr>
<tr><td><b>Rule</b></td><td>lower of cost and NRV</td><td>the same, but with LIFO or the retail method: lower of cost and <b>market</b></td></tr>
<tr><td><b>“Market”</b></td><td></td><td>replacement cost, at most NRV, at least NRV − normal profit margin</td></tr>
<tr><td><b>If the value recovers</b></td><td>reversal, at most up to the original cost</td><td><b>no</b> reversal</td></tr></table>
<p>The write-down appears in the income statement as part of cost of sales or on a separate line. The amount is often kept in a <b>valuation allowance</b>, so that the original cost remains visible.</p>
<p><b>Exception:</b> dealers and producers of grain, metals and other commodities may show inventory at NRV, even above cost. The change goes into the income statement.</p>
<p><b>Which company writes down more rarely?</b> With rising prices the one using LIFO, because its inventory stands in the books at old, low prices.</p>
<h3>Effect on the ratios</h3>
<viz rat>`],
      ['iv-flow', 'FIFO, LIFO, average', 'Inventory methods under inflation and deflation', T`
<viz flow>
<table class="t"><tr><th>With rising prices, stable or growing inventory</th><th>LIFO</th><th>FIFO</th></tr>
<tr><td>Cost of sales</td><td>higher</td><td>lower</td></tr>
<tr><td>Gross profit, net income, margins</td><td>lower</td><td>higher</td></tr>
<tr><td>Closing inventory, current ratio, working capital</td><td>lower</td><td>higher</td></tr>
<tr><td>Inventory turnover</td><td>higher</td><td>lower</td></tr>
<tr><td>Assets, equity</td><td>lower</td><td>higher</td></tr>
<tr><td>Debt ratio, debt-to-equity</td><td>higher</td><td>lower</td></tr>
<tr><td>Tax, if also used for tax</td><td>lower</td><td>higher</td></tr></table>
<p>Average cost is always between the two. With <b>falling</b> prices every sign is reversed.</p>
<div class="compare">
<div><b>FIFO: good balance sheet</b><p>Inventory is at recent prices, close to economic value.</p></div>
<div><b>LIFO: good income statement</b><p>Cost of sales is at recent prices, so the margin shows today’s situation.</p></div>
</div>
<h3>Conversion from LIFO to FIFO</h3>
$$\text{Inventory}_{FIFO} = \text{Inventory}_{LIFO} + \text{LIFO reserve}$$
$$\text{COGS}_{FIFO} = \text{COGS}_{LIFO} - \Delta\,\text{LIFO reserve}$$
<p>With this a LIFO and a FIFO company become comparable.</p>`],
      ['iv-liq', 'LIFO liquidation', 'LIFO liquidation', T`
<p>If a LIFO company sells more than it buys, old layers are also used up. Their low cost raises profit suddenly.</p>
<viz liq>
<ul><li>It may be <b>deliberate</b>: management runs down inventory at the end of the year to improve profit.</li><li>It may be <b>forced</b>: strike, shortage of material, falling demand.</li><li>Sign: the <b>LIFO reserve decreases</b>. The analyst removes the effect from the margin.</li></ul>
<div class="box warn"><p><b>Price for the profit:</b> old profit becomes taxable, so more tax has to be paid as well.</p></div>`],
      ['iv-disc', 'Disclosures and analysis', 'What does the inventory note tell?', T`
<p>To be disclosed: the cost method; total inventory by type; inventory at fair value less selling costs; cost of sales; write-downs and (only under IFRS) reversals with reasons; inventory pledged as collateral.</p>
<deal stages>
<table class="t"><tr><th>What do we see?</th><th>What may it mean?</th></tr>
<tr><td>Raw materials and work in progress grow</td><td>the company expects more orders</td></tr>
<tr><td>Finished goods grow, materials fall</td><td>demand is weakening, write-downs may come</td></tr>
<tr><td>Finished goods grow faster than sales</td><td>unsold, possibly obsolete goods</td></tr>
<tr><td>High turnover, fast sales growth</td><td>efficiency</td></tr>
<tr><td>High turnover, slow sales growth</td><td>too little inventory, lost sales, or a write-down</td></tr></table>
$$\text{inventory turnover} = \frac{\text{cost of sales}}{\text{average inventory}},\qquad \text{days of inventory} = \frac{365}{\text{turnover}}$$`],
      ['iv-prac', 'In practice', 'How do we compare an American and a European distributor?', T`
<p>U (American, LIFO) and E (European, FIFO) both sell metal products. U: inventory 400, LIFO reserve 90 (a year ago 60), cost of sales 2,100, revenue 2,600. E: inventory 510, cost of sales 2,150, revenue 2,700.</p>
<ol class="steps">
<li><b>Which method?</b><span class="who">accounting policies</span><p>U: LIFO. E: FIFO. Without conversion the comparison is worthless.</p></li>
<li><b>Inventory of U in FIFO</b><span class="who">analyst</span><p>400 + 90 = 490.</p></li>
<li><b>Cost of sales of U in FIFO</b><span class="who">analyst</span><p>2,100 − (90 − 60) = 2,070. Gross margin: 20.4% instead of 19.2%.</p></li>
<li><b>Comparison</b><span class="who">E: 20.4%</span><p>(2,700 − 2,150)/2,700 = 20.4%. The two companies are equally profitable. The apparent disadvantage of U came purely from accounting.</p></li>
<li><b>Turnover</b><span class="who">year-end inventory</span><p>U: 2,070/490 = 4.2. E: 2,150/510 = 4.2. The same as well.</p></li>
<li><b>Other questions</b><span class="who">notes</span><p>Has the reserve ever fallen? Were there write-downs? How do finished goods grow compared with sales?</p></li>
</ol>`],
    ],
    deals: {
      stages: { w: 720, h: 150, aria: 'The way of inventory from raw materials to cost of sales', nodes: { R: { x: 95, y: 75, label: 'Raw materials', sub: 'flour, sugar', w: 140 }, W: { x: 275, y: 75, label: 'Work in progress', sub: 'dough', w: 150 }, F: { x: 455, y: 75, label: 'Finished goods', sub: 'biscuits in the warehouse', kind: 'bank', w: 175 }, C: { x: 640, y: 75, label: 'Cost of sales', sub: 'income statement', kind: 'me', w: 140 } },
        edges: [{ from: 'R', to: 'W', label: '', color: 'c1' }, { from: 'W', to: 'F', label: '', color: 'c1' }, { from: 'F', to: 'C', label: '', color: 'c4' }],
        caption: 'Capitalized in inventory: materials, direct labour, production overheads, transport to the factory. Expensed at once: abnormal waste, storage of finished goods, administration and selling costs. A trader has only one type of inventory.' },
    },
    viz: { nrv: vizNrv, rat: vizRat, flow: vizFlow, liq: vizLiq },
    qa: [
      ['How is inventory measured under IFRS and US GAAP?', 'Under IFRS at the lower of cost and net realizable value, which is the expected selling price less costs of completion and sale. If value recovers, the write-down is reversed, at most up to the original cost. US GAAP uses the same rule for FIFO and average cost, but with LIFO and the retail method the lower of cost and market applies, where market is the replacement cost between NRV less a normal margin and NRV. Reversal is not allowed under US GAAP.', ['lower of cost and NRV', 'market with floor and ceiling', 'reversal only IFRS']],
      ['How do FIFO and LIFO differ at a time of inflation?', 'If prices rise and inventory does not shrink, LIFO charges the newest, most expensive purchases, so cost of sales is higher and profit, tax, inventory, current ratio and equity are lower. Inventory turnover is higher, debt ratios are also higher. FIFO gives a more realistic balance sheet, LIFO a more realistic cost of sales. With falling prices everything is reversed, with stable prices there is no difference.', ['assumption on quantities', 'cost and profit', 'balance sheet', 'reversed in deflation']],
      ['What is LIFO liquidation, and why should an analyst correct for it?', 'It occurs when a LIFO company sells more units than it buys, so old, cheap layers get into cost of sales. Gross margin rises, although neither prices nor efficiency has improved. This gain comes from inflation of earlier years and cannot be repeated. It can be recognized from the fall of the LIFO reserve. The analyst removes the effect in order to see the sustainable margin, and asks whether running down inventory was deliberate.', ['units fall', 'old costs', 'not sustainable', 'LIFO reserve falls']],
      ['How does an inventory write-down affect ratios now and later?', 'In the year of the write-down cost of sales grows, so margins, ROA and ROE fall. Current assets, total assets and equity fall: the current ratio decreases, debt ratios increase, inventory turnover and asset turnover increase. The quick ratio does not change, and neither does cash flow. In the following period cost of sales is lower because of the lower book value, so margins and returns look better. The improvement in turnover does not mean efficiency.', ['margins fall', 'turnover rises', 'quick ratio unchanged', 'later improvement']],
      ['What can be concluded from the composition of inventory?', 'Growth of raw materials and work in progress may indicate that management expects higher demand. Growth of finished goods together with falling materials indicates weakening demand, and future write-downs. If finished goods grow faster than sales, part of them may be obsolete. The conclusion has to be checked with other sources: management commentary, industry data, competitors, because inventory may also fall owing to a supply problem.', ['raw materials up', 'finished goods up', 'compared with sales', 'other sources']],
    ],
    probs: [
      ['Three methods', 'Opening inventory: 50 units at 12. Purchases: 80 at 14, then 70 at 17. Sold: 150 units at 25. Calculate cost of sales and gross profit under all three methods.', [
        ['Available', T`$$50\cdot 12 + 80\cdot 14 + 70\cdot 17 = 600 + 1120 + 1190 = 2910$$`],
        ['FIFO', T`$$600 + 1120 + 20\cdot 17 = 2060,\qquad 3750 - 2060 = 1690$$`],
        ['LIFO', T`$$1190 + 80\cdot 14 = 2310,\qquad 3750 - 2310 = 1440$$`],
        ['Average', T`$$\frac{2910}{200} = 14.55,\qquad 150\cdot 14.55 = 2182.5,\qquad 1567.5$$`],
        ['Check', 'Average is between the two. Closing inventory: 850 (FIFO), 600 (LIFO), 727.5 (average).']]],
      ['Write-down and recovery', 'Cost 48, selling price 50, selling cost 8, replacement cost 38, normal margin 6. A year later the selling price is 55. Balance sheet value under IFRS, and with LIFO under US GAAP?', [
        ['NRV', T`$$50 - 8 = 42$$`],
        ['IFRS', T`$$\min(48; 42) = 42,\quad \text{loss } 6$$`],
        ['LIFO: market', T`$$\text{limits } 36 \text{ and } 42,\ \text{replacement cost } 38 \Rightarrow 38,\quad \text{loss } 10$$`],
        ['After a year, IFRS', T`$$NRV = 55 - 8 = 47 \Rightarrow \text{write-up to } 47$$`],
        ['After a year, US GAAP', 'Remains 38. The profit will be greater when it is sold.']]],
      ['From LIFO to FIFO', 'A company using LIFO: inventory 220, LIFO reserve 45 (last year 38), cost of sales 900, revenue 1,200, current assets 500, current liabilities 250. Convert it.', [
        ['Inventory', T`$$220 + 45 = 265$$`],
        ['Cost of sales', T`$$900 - (45 - 38) = 893$$`],
        ['Gross margin', T`$$\frac{300}{1200} = 25.0\%\ \to\ \frac{307}{1200} = 25.6\%$$`],
        ['Current ratio', T`$$\frac{500}{250} = 2.00\ \to\ \frac{545}{250} = 2.18$$`]]],
      ['LIFO liquidation', 'Layers: 30 units at 10, 50 at 16. This year’s purchases: 60 units at 22. Sold: 90 units at 35. How much of gross profit comes from the liquidation?', [
        ['Cost of sales', T`$$60\cdot 22 + 30\cdot 16 = 1320 + 480 = 1800$$`],
        ['Gross profit', T`$$3150 - 1800 = 1350$$`],
        ['At current prices', T`$$3150 - 90\cdot 22 = 1170$$`],
        ['From liquidation', T`$$1350 - 1170 = 180$$`],
        ['Margin', T`$$42.9\%\ \text{reported},\qquad 37.1\%\ \text{sustainable}$$`]]],
    ],
    mcq: [
      ['Under IFRS inventory is measured at:', ['the lower of cost and replacement cost', 'the lower of cost and net realizable value', 'fair value'], 1, 'Replacement cost plays a part only with LIFO under US GAAP.'],
      ['Cost 80, selling price 90, selling costs 15. The write-down under IFRS is:', ['0', '5', '15'], 1, T`NRV $= 90 - 15 = 75$, and $80 - 75 = 5$.`],
      ['Which method is prohibited by IFRS?', ['FIFO', 'LIFO', 'Weighted average cost'], 1, 'US GAAP allows it.'],
      ['With rising prices and growing inventory, LIFO compared with FIFO gives:', ['higher net income', 'lower closing inventory', 'lower inventory turnover'], 1, 'Old, low prices remain in inventory.'],
      ['With falling prices the higher gross profit is given by:', ['FIFO', 'LIFO', 'both the same'], 1, 'LIFO charges the newest, cheapest purchases.'],
      ['A company has written down inventory. Which ratio does not change?', ['Current ratio', 'Quick ratio', 'Debt-to-equity ratio'], 1, 'The quick ratio does not contain inventory.'],
      ['The LIFO reserve rose from 20 to 26, and LIFO cost of sales is 310. FIFO cost of sales is:', ['284', '304', '316'], 1, T`$310 - 6 = 304$.`],
      ['A sign of LIFO liquidation is:', ['the LIFO reserve falling', 'raw materials rising', 'the write-down being reversed'], 0, 'Old layers have been sold.'],
      ['The extra profit from LIFO liquidation is:', ['sustainable', 'a one-off effect', 'free of tax'], 1, 'Old layers can be used up only once.'],
      ['Finished goods grew by 30%, sales by 4%. The most likely conclusion:', ['the company is more efficient', 'demand is weaker than expected', 'suppliers do not deliver'], 1, 'There may be a write-down.'],
      ['Reversal of an inventory write-down is allowed:', ['under IFRS, up to the original cost', 'under US GAAP, up to the original cost', 'under both without limit'], 0, 'US GAAP prohibits it.'],
      ['Which belongs to the cost of inventory?', ['Sales commission', 'Transport of raw materials to the factory', 'Abnormal waste'], 1, 'It is needed to bring the material to its place.'],
    ],
    sum: {
      formulas: [
        ['net realizable value', T`$\text{selling price} - \text{completion} - \text{selling costs}$`, 'not the purchase price'],
        ['market (LIFO)', T`$NRV - \text{margin} \le \text{replacement cost} \le NRV$`, 'the middle one of the three'],
        ['FIFO inventory', T`$\text{LIFO inventory} + \text{LIFO reserve}$`, 'the whole reserve'],
        ['FIFO cost of sales', T`$\text{LIFO COGS} - \Delta\text{LIFO reserve}$`, 'only the change'],
        ['inventory turnover', T`$\dfrac{\text{COGS}}{\text{average inventory}}$`, 'not revenue in the numerator'],
      ],
      mistakes: [['Subtracting the whole LIFO reserve from cost of sales.', 'Only its change this year.'], ['“Higher turnover is always better.”', 'It may come from a write-down or empty shelves.'], ['Forgetting the condition of the LIFO rule.', 'It holds only if inventory does not shrink.'], ['Writing up above the original cost under IFRS.', 'The original cost is the upper limit.'], ['Believing that the method shows the physical movement of goods.', 'It is only an assumption about costs.']],
      terms: [['net realizable value', 'what we shall really receive'], ['replacement cost', 'what it would cost to buy again today'], ['valuation allowance', 'account containing the write-down'], ['LIFO reserve', 'FIFO minus LIFO inventory'], ['LIFO liquidation', 'selling old layers'], ['LIFO conformity rule', 'same method for tax and statements'], ['work in progress', 'half-finished products'], ['obsolete', 'out of date, hard to sell']],
      goals: [['Lower of cost and NRV and its implications', '<a href="#iv-nrv">Part 1</a>, T1, T4, P2'], ['Effects of inflation and deflation on methods', '<a href="#iv-flow">Part 2</a>, <a href="#iv-liq">Part 3</a>, T2, T3, P1, P3, P4'], ['Presentation and disclosures', '<a href="#iv-disc">Part 4</a>, T5']],
      note: '<b>Which year is your exam?</b> The Financial Statement Analysis readings are the same in 2026 and 2027.',
    },
    defs: {},
    symbols: [],
    terms: [['replacement cost', 'What it would cost to buy the same item today.'], ['retail method', 'Estimates inventory from selling prices and the usual margin.'], ['valuation allowance', 'A separate account for the write-down, so the original cost stays visible.'], ['collateral', 'An asset pledged for a loan.'], ['obsolete', 'Out of date, so it can hardly be sold.'], ['working capital', 'Current assets minus current liabilities.'], ['quick ratio', 'Liquidity ratio without inventory.'], ['commodities', 'Uniform raw products: grain, metals, oil.']],
  });
})();
