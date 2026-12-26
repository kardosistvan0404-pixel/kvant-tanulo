/* CFA Level I · Corporate Issuers · Reading 23: Working Capital and Liquidity
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, n0, n1, n2, big, bigTex, C1, C2, C3, C4, C5, MUTED, an, linspace, bars } = KT.tools;

  function vizCcc(root) {
    const f = frame(root, 'How long is the money away?', 'A furniture maker with yearly sales of 36.5 million and yearly cost of goods sold of 29.2 million, that is 100,000 and 80,000 a day.');
    const i = slider(f.ctr, { label: 'Days of inventory (DOH)', min: 0, max: 120, step: 1, value: 60, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Days until customers pay (DSO)', min: 0, max: 120, step: 1, value: 45, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Days until we pay (DPO)', min: 0, max: 120, step: 1, value: 30, format: n0 }, upd);
    function upd() {
      const c = i.value + r.value - p.value, need = 80000 * i.value + 100000 * r.value - 80000 * p.value, k = 100 / 240;
      f.plot.innerHTML = bars([{ label: 'Goods in the warehouse', w: i.value * k, color: C1, text: i.value + ' days' }, { label: 'Waiting for customers', off: i.value * k, w: r.value * k, color: C4, text: r.value + ' days' }, { label: 'Supplier’s credit', w: p.value * k, color: C3, text: '−' + p.value + ' days' }, { label: 'Own money is tied up', off: Math.min(p.value, i.value + r.value) * k, w: Math.max(0, c) * k, color: c >= 0 ? C2 : C3, text: n0(c) + ' days' }]);
      f.out.innerHTML = `<span>Cash conversion cycle: <b>${n0(c)} days</b></span><span>Money tied up: <b>${n1(need / 1e6)} million</b></span>`;
      explain(f.calc, [
        ['The cycle:', T`${i.value} + ${r.value} - ${p.value} = ${F(c, 0)}\ \text{days}`],
        ['Inventory and payables are measured at cost, receivables at sales:', T`\text{inventory} = 80{,}000\cdot ${i.value} = ${F(0.08 * i.value, 2)}\ \text{million}`],
        ['Receivables and payables:', T`100{,}000\cdot ${r.value} = ${F(0.1 * r.value, 2)},\qquad 80{,}000\cdot ${p.value} = ${F(0.08 * p.value, 2)}\ \text{million}`],
        ['Money tied up:', T`${F(0.08 * i.value, 2)} + ${F(0.1 * r.value, 2)} - ${F(0.08 * p.value, 2)} = ${F(need / 1e6, 2)}\ \text{million}`],
        [c < 0 ? 'The cycle is negative: customers pay before the suppliers have to be paid. Suppliers finance the growth of the firm, as at large supermarkets and online shops.' : 'Every day by which the cycle is shortened releases money that can be used elsewhere.', null],
      ]);
    }
    upd();
  }

  function vizDisc(root) {
    const f = frame(root, 'What does it cost not to use the discount?', 'The yearly rate of supplier credit, for different discounts and payment terms.');
    const d = slider(f.ctr, { label: 'Discount', min: 0.0025, max: 0.05, step: 0.0025, value: 0.02, format: KT.tools.p2 }, upd);
    const b = slider(f.ctr, { label: 'Discount period (days)', min: 0, max: 20, step: 1, value: 10, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Full payment (days)', min: 30, max: 120, step: 1, value: 30, format: n0 }, upd);
    function upd() {
      const y = (n, x) => (1 + x / (1 - x)) ** (365 / n) - 1, n = c.value - b.value, e = y(n, d.value);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [10, 120], label: 'Extra days gained', format: n0 }, y: { domain: [0, 1], label: 'Yearly cost (EAR)', format: p0 }, legend: [{ label: 'With this discount', color: C1 }, { label: 'Bank loan at 8%', color: C3 }], series: [{ type: 'hline', value: 0.08, color: C3, width: 2.5 }, { type: 'line', data: linspace(10, 120, 110).map(x => [x, y(x, d.value)]).filter(q => q[1] <= 1), color: C1, width: 3 }, ...(e <= 1 ? [{ type: 'points', data: [[n, e]], color: C4, r: 8 }] : [])] });
      f.out.innerHTML = `<span>Cost of supplier credit: <b>${p1(e)}</b></span><span><b>${e > 0.08 ? 'Better: take a bank loan and use the discount' : 'Better: pay on the last day'}</b></span>`;
      explain(f.calc, [
        ['Extra time:', T`${c.value} - ${b.value} = ${n}\ \text{days}`],
        [`On an invoice of 100 we keep ${n2(100 * (1 - d.value))} for these days, and pay ${n2(100 * d.value)} for it:`, T`\frac{${F(100 * d.value)}}{${F(100 * (1 - d.value))}} = ${P(d.value / (1 - d.value), 3)}`],
        ['This can be repeated in a year:', T`\frac{365}{${n}} = ${F(365 / n)}\ \text{times}`],
        ['With compounding:', T`(1 + ${F(d.value / (1 - d.value), 5)})^{${F(365 / n)}} - 1 = ${P(e, 1)}`],
      ]);
    }
    upd();
  }

  function vizRat(root) {
    const f = frame(root, 'Three stricter and stricter tests', 'Current liabilities are 100. What are the current assets made of?');
    const c = slider(f.ctr, { label: 'Cash and securities', min: 0, max: 150, step: 5, value: 35, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Receivables', min: 0, max: 150, step: 5, value: 55, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Inventory', min: 0, max: 150, step: 5, value: 80, format: n0 }, upd);
    function upd() {
      const a = c.value + r.value + i.value, k = 100 / 450, z = [c.value / 100, (c.value + r.value) / 100, a / 100];
      f.plot.innerHTML = bars([{ label: 'Cash ratio', w: c.value * k, color: C3, text: n2(z[0]) }, { label: 'Quick ratio', w: (c.value + r.value) * k, color: C4, text: n2(z[1]) }, { label: 'Current ratio', w: a * k, color: C1, text: n2(z[2]) }, { label: 'Current liabilities', w: 100 * k, color: MUTED, text: '1.00' }]);
      f.out.innerHTML = `<span>${z[0] >= 1 ? '<b>Everything could be paid today</b>' : z[1] >= 1 ? '<b>Enough if customers pay</b>' : z[2] >= 1 ? '<b>Enough only if the inventory is sold as well</b>' : '<b>Not enough even if everything is sold</b>'}</span>`;
      explain(f.calc, [
        ['Cash ratio:', T`\frac{${c.value}}{100} = ${F(z[0])}`],
        ['Quick ratio, receivables added:', T`\frac{${c.value} + ${r.value}}{100} = ${F(z[1])}`],
        ['Current ratio, inventory added:', T`\frac{${c.value} + ${r.value} + ${i.value}}{100} = ${F(z[2])}`],
        [i.value > c.value + r.value ? 'More than half of the current assets is inventory, so the current ratio paints too nice a picture.' : 'The composition matters more than the total.', null],
      ]);
    }
    upd();
  }

  function vizAppr(root) {
    const f = frame(root, 'Three ways of financing seasonal needs', 'A garden centre: 60 million of permanent current assets, plus a peak in spring. What part should be covered from long-term funds?');
    const l = slider(f.ctr, { label: 'Long-term funds (million)', min: 40, max: 110, step: 2, value: 60, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Short-term rate in a crisis', min: 0.03, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const need = m => 60 + 40 * Math.max(0, Math.sin((m - 1) / 12 * 2 * Math.PI)) ** 2, ms = linspace(0, 12, 120), st = ms.map(m => Math.max(0, need(m) - l.value)), ex = ms.map(m => Math.max(0, l.value - need(m)));
      const avg = a => a.reduce((q, v) => q + v, 0) / a.length, S = avg(st), X = avg(ex), cost = l.value * 0.06 + S * s.value - X * 0.02, max = Math.max(...st);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 12], label: 'Months', format: n0, ticks: linspace(0, 12, 12) }, y: { domain: [0, 120], label: 'Million', format: an }, legend: [{ label: 'Current assets', color: C1 }, { label: 'Long-term funds', color: C3 }, { label: 'Short-term loan', color: C2 }], series: [KT.tools.band(ms, () => Math.min(l.value, 200), m => Math.max(l.value, need(m)), C2, 0.35), { type: 'line', data: ms.map(m => [m, need(m)]), color: C1, width: 3 }, { type: 'hline', value: l.value, color: C3, width: 2.5 }] });
      f.out.innerHTML = `<span>Approach: <b>${l.value >= 90 ? 'conservative' : l.value >= 56 ? 'moderate' : 'aggressive'}</b></span><span>Yearly cost: <b>${n2(cost)} million</b></span><span>Largest short-term loan: <b>${n0(max)} million</b></span>`;
      explain(f.calc, [
        ['Long-term funds cost 6% all year round, even when they are not needed:', T`${l.value}\cdot 6\% = ${F(l.value * 0.06)}`],
        ['Average short-term loan:', T`${F(S, 1)}\cdot ${P(s.value, 0)} = ${F(S * s.value)}`],
        ['Unused funds earn 2%:', T`${F(X, 1)}\cdot 2\% = ${F(X * 0.02)}`],
        ['Together:', T`${F(l.value * 0.06)} + ${F(S * s.value)} - ${F(X * 0.02)} = ${F(cost)}`],
        ['Raise the short-term rate to see the danger of the aggressive approach. What this does not show: in a crisis the bank may not renew the loan at all.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1corp/working',
    kicker: 'CFA Level I · Corporate Issuers · Reading 23',
    title: 'Working Capital and Liquidity',
    lead: 'A profitable company can also go bankrupt. The goods are in the warehouse, the customers will pay in two months, but wages are due on Friday. This chapter shows how long a company’s money is on its way, what a delay costs, and how to see in time that the cash is running out.',
    tex: T`\text{CCC} = \htmlClass{c-beta}{\text{DOH} + \text{DSO}} - \htmlClass{c-prem}{\text{DPO}}`,
    legend: [['c-beta', 'money goes out before it comes back'], ['c-prem', 'suppliers wait for their money']],
    story: [
      ['wc-ccc', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="100 50"/><path d="M80 10 L86 22 L73 22" fill="var(--hero-accent)"/><text x="60" y="39" text-anchor="middle" font-size="18" font-weight="800" fill="var(--hero-accent)">€</text>', 'The cash cycle', 'From purchase to payment'],
      ['wc-sup', '<rect x="28" y="8" width="64" height="48" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><text x="60" y="38" text-anchor="middle" font-size="15" font-weight="800" fill="var(--hero-accent)">2/10 net 30</text>', 'Supplier credit', 'Free or expensive?'],
      ['wc-liq', '<path d="M60 8 C44 28 38 36 38 44 A22 16 0 0 0 82 44 C82 36 76 28 60 8 Z" fill="none" stroke="var(--hero-accent)" stroke-width="3.5"/><path d="M46 44 H74" stroke="currentColor" stroke-width="3"/>', 'Liquidity', 'Sources and ratios'],
      ['wc-appr', '<path d="M12 50 C34 50 38 16 60 16 S86 50 108 50" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 36 H108" stroke="var(--hero-accent)" stroke-width="3.5"/>', 'Three approaches', 'Safe or cheap?'],
    ],
    secs: [
      ['wc-theory', 'Theory', 'Theory: profit is an opinion, cash is a fact', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Current assets</b><p>Cash, securities, receivables, inventory: things that become money within a year.</p></div>
<div><b>Current liabilities</b><p>Debts due within a year: suppliers, short-term loans, wages, taxes.</p></div>
<div><b>Working capital</b><p>Current assets minus current liabilities.</p></div>
<div><b>Receivables</b><p>Sold, but not yet paid for by the customer.</p></div>
<div><b>Payables</b><p>Bought, but not yet paid for by us.</p></div>
<div><b>Inventory</b><p>Raw materials, half-finished and finished goods.</p></div>
<div><b>Liquidity</b><p>For an asset: how quickly it can be turned into cash. For a company: whether it can pay its debts on time.</p></div>
<div><b>Solvency</b><p>Long-term ability to pay: are the assets and future income enough for all debts?</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The expression “working capital” is said to come from American pedlars, whose horse was the fixed asset and the goods on the cart the working capital: only what they sold brought money. The cash conversion cycle was developed as an indicator by <b>Richards and Laughlin</b> in 1980. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a bathtub</h3>
<p>Cash is the water in a bathtub. Customers fill it, suppliers, employees and lenders drain it. Profit says how much water flows through in a year. Liquidity asks whether the tub becomes empty on any day in the meantime. If the drain is opened wider than the tap, even a growing company runs dry, and growth itself makes it worse, because more goods and more waiting customers have to be financed.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The balance sheet day is typical.</b> Ratios are often calculated from one day’s figures. A seasonal firm may look excellent in January and terrible in May.</p>
<p><b>2. Book values are realistic.</b> Old inventory and hopeless receivables may be worth much less than their book value.</p>
<p><b>3. Firms compared are in the same industry.</b> A cycle of 5 days in a restaurant and 200 days in a wine cellar may both be healthy.</p>
<p><b>4. Credit is available.</b> A credit line that the bank can withdraw is no help exactly when it would be needed.</p>
</div>`],
      ['wc-ccc', 'Cash conversion cycle', 'The cash conversion cycle', T`
<deal cyc>
$$\text{CCC} = \text{DOH} + \text{DSO} - \text{DPO}$$
<table class="t"><tr><th>Part</th><th>What does it measure?</th><th>Formula</th></tr>
<tr><td><b>DOH</b> days of inventory on hand</td><td>how long goods wait in the warehouse</td><td>$\dfrac{\text{average inventory}}{\text{COGS}/365}$</td></tr>
<tr><td><b>DSO</b> days sales outstanding</td><td>how long customers take to pay</td><td>$\dfrac{\text{average receivables}}{\text{revenue}/365}$</td></tr>
<tr><td><b>DPO</b> days payable outstanding</td><td>how long we take to pay</td><td>$\dfrac{\text{average payables}}{\text{purchases}/365}$</td></tr></table>
<p class="small">COGS is often used instead of purchases if purchases are not known. The three indicators appear in detail in the Financial Statement Analysis chapters.</p>
<viz ccc>
<h3>A shorter cycle is better, but not at any price</h3>
<div class="tiles">
<div class="tile"><b>Less inventory</b><p>Danger: a supply problem stops production, or a sudden demand cannot be served.</p></div>
<div class="tile"><b>Stricter credit to customers</b><p>Danger: they buy from someone else.</p></div>
<div class="tile"><b>Later payment to suppliers</b><p>Danger: lost discounts, worse service, damaged relationship.</p></div>
</div>
<p><b>Differences by industry:</b> drug makers have a long cycle, because they hold large stocks of high-margin products. Airlines have a short or even negative one, because passengers pay in advance and there is hardly any inventory. Compare only firms in the same industry, or the same firm over time.</p>
<div class="box"><p><b>Net working capital:</b> operating current assets minus operating current liabilities, that is, <i>without</i> cash, securities and interest-bearing debt. Divided by sales, it can be compared between large and small firms.</p></div>`],
      ['wc-sup', 'Supplier credit', 'What does supplier credit really cost?', T`
<p>The notation <b>2/10 net 30</b> means: 2% discount if we pay within 10 days, otherwise the full amount is due on day 30. Whoever does not use the discount in fact takes a <b>loan for 20 days</b> from the supplier.</p>
$$\text{EAR} = \Big(1 + \frac{d}{1-d}\Big)^{365/(c-b)} - 1$$
<viz disc>
<div class="box key"><p><b>Decision rule:</b> if the EAR of the supplier credit is higher than the bank’s interest rate, borrow from the bank and pay within the discount period. This is almost always the case.</p></div>
<div class="box warn"><p><b>Why divide by $1-d$?</b> Because the loan is not 100 but 98: this is the amount we could pay today. And if we do not use the discount, it is worth waiting until the last day, not paying on day 20.</p></div>`],
      ['wc-liq', 'Liquidity', 'Liquidity: sources, dangers, ratios', T`
<div class="compare">
<div><b>Primary sources</b><p>Used in normal operation: cash and securities, cash from operations, bank loans and credit lines.</p></div>
<div><b>Secondary sources</b><p>Used in trouble: suspending dividends, postponing investments, selling assets, issuing shares, restructuring debt, bankruptcy protection. More expensive, and send a bad signal to the market.</p></div>
</div>
<h3>What does it cost to need money suddenly?</h3>
<p>The <b>cost of liquidity</b> is the discount to fair value at which we have to sell because there is no time to wait. For example, a building worth 5 million is sold for 4.4 million within a week: the cost is 0.6 million, that is 12%.</p>
<h3>Drags and pulls</h3>
<div class="compare">
<div><b>Drag on liquidity</b><p>Money <b>comes in later</b>: slow customers, uncollectible claims, obsolete inventory. DSO or DOH rises.</p></div>
<div><b>Pull on liquidity</b><p>Money <b>goes out earlier</b>: suppliers shorten their terms, the bank reduces the credit line. DPO falls.</p></div>
</div>
<h3>The three ratios</h3>
<table class="t"><tr><th>Ratio</th><th>Numerator (denominator: current liabilities)</th><th>How strict?</th></tr>
<tr><td><b>Current ratio</b></td><td>all current assets</td><td>least</td></tr>
<tr><td><b>Quick ratio</b></td><td>cash + marketable securities + receivables</td><td>stricter: without inventory</td></tr>
<tr><td><b>Cash ratio</b></td><td>cash + marketable securities</td><td>strictest</td></tr></table>
<viz rat>
<div class="box warn"><p><b>A high ratio is not always good.</b> It may also mean unsold inventory, slow customers or idle cash. Always look at the reasons for the change.</p></div>`],
      ['wc-appr', 'Management approaches', 'Conservative, moderate, aggressive', T`
<table class="t"><tr><th></th><th>Conservative</th><th>Moderate</th><th>Aggressive</th></tr>
<tr><td><b>Current assets</b></td><td>many (relative to sales)</td><td>medium</td><td>few</td></tr>
<tr><td><b>Financed by</b></td><td>long-term debt and equity</td><td>permanent part long-term, seasonal part short-term</td><td>mostly short-term debt</td></tr>
<tr><td><b>Advantage</b></td><td>safe, flexible, no need for constant renewal</td><td>balance</td><td>cheaper, higher return</td></tr>
<tr><td><b>Disadvantage</b></td><td>more expensive, lower return, stricter covenants from long-term lenders</td><td>needs planning</td><td>vulnerable: the loan may not be renewed, or only at a high rate</td></tr></table>
<p><b>Permanent current assets</b> are needed all year, <b>variable (seasonal)</b> ones only at times. The moderate approach matches the maturity of the financing to the lifetime of the asset.</p>
<viz appr>
<h3>What does the choice of short-term funding depend on?</h3>
<ul>
<li><b>Size</b>: a large firm can also issue commercial paper, a small one depends on its bank.</li>
<li><b>Creditworthiness</b>: affects the rate and the conditions.</li>
<li><b>Legal system</b>: where lenders are well protected, there are more possibilities.</li>
<li><b>Regulation</b>: banks and utilities have special limits.</li>
<li><b>Collateral</b>: receivables and inventory can be pledged.</li>
</ul>
<p>The basic rule: several sources, and they should be agreed <i>before</i> they are needed.</p>`],
      ['wc-prac', 'In practice', 'How does a treasurer prepare for the season?', T`
<p>A toy maker earns 60% of its revenue in November and December, but has to buy materials in the summer.</p>
<ol class="steps">
<li><b>Weekly cash forecast</b><span class="who">treasurer</span><p>For 26 weeks ahead: wages, materials, expected payments from customers. The lowest point is in the third week of October: −7.2 million.</p></li>
<li><b>Reserve</b><span class="who">treasurer</span><p>If the largest customer pays 30 days late, the lowest point is −10.5 million. So a credit line of 12 million is needed.</p></li>
<li><b>Negotiation in March</b><span class="who">CFO</span><p>Not in September, when the bank also sees that there is no other choice. A committed line costs 0.4% a year, even if it is not used.</p></li>
<li><b>Shortening the cycle</b><span class="who">sales</span><p>Shops get 3% discount if they pay in October. The treasurer compares the yearly cost of this discount with the cost of the loan it replaces, and offers it only to customers who would otherwise pay much later.</p></li>
<li><b>Investing the surplus</b><span class="who">treasurer</span><p>In January 25 million are waiting. They go into three-month government securities, not into shares: they will be needed in the summer.</p></li>
</ol>`],
    ],
    deals: {
      cyc: { type: 'cf', n: 4, rowH: 150, left: 120, right: 90, ticks: ['day 0: goods arrive', 'day 30: we pay', 'day 60: goods sold', '', 'day 105: customer pays'], aria: 'Timeline of the cash conversion cycle', rows: [{ name: 'Cash', sub: 'not to scale', flows: [{ t: 1, v: -80, text: '−80 to supplier' }, { t: 4, v: 100, text: '+100' }] }],
        caption: 'Inventory 60 days + receivables 45 days = 105 days from the arrival of the goods to the payment. The supplier waits 30 days, so our own money is away for 75 days.' },
    },
    viz: { ccc: vizCcc, disc: vizDisc, rat: vizRat, appr: vizAppr },
    qa: [
      ['What does the cash conversion cycle measure, and how can it be shortened?', 'It measures how many days pass from paying the supplier until the customer’s money arrives. It is the sum of days of inventory and days sales outstanding minus days payable outstanding. It can be shortened with less inventory, faster collection and later payment to suppliers. Each has a price: supply problems, lost customers, lost discounts and worse supplier relations. A shorter cycle generally means less capital tied up, but it makes sense to compare only firms in the same industry.', ['formula', 'three ways', 'side effects', 'same industry']],
      ['Why is supplier credit expensive if the discount is not used?', T`With terms of 2/10 net 30 we pay 2% for 20 extra days, which seems small. But this period occurs more than 18 times in a year, and the basis is only 98. The yearly rate is $(1 + 2/98)^{365/20} - 1 = 44.6\%$. A bank loan is usually much cheaper, so it is worth borrowing to use the discount. The cost falls if the discount is smaller or the extra period longer.`, ['implicit loan', 'short period', 'annualizing', 'comparison with bank rate']],
      ['Compare primary and secondary sources of liquidity.', 'Primary sources are available in the normal course of business: cash, marketable securities, operating cash flow, bank loans. Their use does not change the operation of the company. Secondary sources are used when these are not enough: cutting dividends, postponing investments, selling assets, issuing shares, renegotiating debts, bankruptcy protection. They are more expensive and signal financial weakness to the market, so the share price may fall and lenders become more careful.', ['normal operation', 'emergency', 'cost', 'negative signal']],
      ['What is the difference between a drag and a pull on liquidity?', 'A <b>drag</b> means that cash comes in later: customers pay slowly, claims become uncollectible, inventory gets stuck. A <b>pull</b> means that cash goes out earlier: suppliers demand quicker payment, or a bank reduces the credit line. Both lengthen the cash conversion cycle and reduce liquidity. They need different treatment: against a drag better collection and inventory management help, against a pull several suppliers and lines agreed in advance.', ['inflow slower', 'outflow faster', 'both lengthen CCC']],
      ['Compare the conservative and the aggressive approach to working capital.', 'With the <b>conservative</b> approach the firm holds many current assets, and finances them with long-term debt and equity. It is safe and does not depend on renewal of loans, but it costs more and the return is lower. With the <b>aggressive</b> approach it has few current assets and uses short-term debt. This is cheaper as long as short-term rates are low and loans are renewed, but in a crisis it can quickly become illiquid. The <b>moderate</b> approach finances permanent needs long-term and seasonal needs short-term.', ['amount of current assets', 'source of funding', 'return against risk', 'moderate as match']],
    ],
    probs: [
      ['Cash conversion cycle', 'Revenue 73 million, cost of goods sold 54.75 million, inventory 9 million, receivables 12 million, payables 6 million (average values, COGS instead of purchases). Calculate the cycle.', [
        ['DOH', T`$$\frac{9}{54.75/365} = \frac{9}{0.15} = 60\ \text{days}$$`],
        ['DSO', T`$$\frac{12}{73/365} = \frac{12}{0.2} = 60\ \text{days}$$`],
        ['DPO', T`$$\frac{6}{0.15} = 40\ \text{days}$$`],
        ['CCC', T`$$60 + 60 - 40 = 80\ \text{days}$$`],
        ['Interpretation', 'If customers paid 10 days earlier, 10 · 0.2 = 2 million would be released.']]],
      ['Supplier credit', 'The terms are 1/15 net 45. The bank lends at 9%. What should the company do?', [
        ['Length of the loan', T`$$45 - 15 = 30\ \text{days}$$`],
        ['Cost for the period', T`$$\frac{0.01}{0.99} = 1.0101\%$$`],
        ['Yearly', T`$$1.010101^{365/30} - 1 = 13.0\%$$`],
        ['Decision', 'More expensive than the bank’s 9%, so borrow from the bank, and pay on day 15 with the discount.']]],
      ['Liquidity ratios', 'Cash 40, securities 20, receivables 90, inventory 150, current liabilities 200. A year earlier: 60, 30, 80, 90 and 180. What has changed?', [
        ['This year', T`$$\text{current: } \frac{300}{200} = 1.50$$$$\text{quick: } \frac{150}{200} = 0.75$$$$\text{cash: } \frac{60}{200} = 0.30$$`],
        ['Last year', T`$$\frac{260}{180} = 1.44,\quad \frac{170}{180} = 0.94,\quad \frac{90}{180} = 0.50$$`],
        ['Interpretation', 'The current ratio has improved, the other two have worsened. The improvement is only growing inventory, possibly unsold goods. Liquidity has in fact become worse.']]],
      ['Cost of liquidity', 'A company needs 9 million by Monday. It can sell securities (value 3 million, no loss), receivables (value 4 million, 5% discount) and a warehouse (value 3 million, 25% discount). Is it enough, and what does it cost?', [
        ['Proceeds', T`$$3 + 4\cdot 0.95 + 3\cdot 0.75 = 3 + 3.8 + 2.25 = 9.05\ \text{million}$$`],
        ['Cost', T`$$10 - 9.05 = 0.95\ \text{million}$$`],
        ['In percent', T`$$\frac{0.95}{10} = 9.5\%$$`],
        ['Interpretation', 'It is just enough. If it had had a committed credit line, it would have paid only a few weeks’ interest instead of 0.95 million.']]],
      ['Drag, pull or neither?', '(a) The bank reduces the credit line. (b) A large customer goes bankrupt. (c) The company buys government securities with its cash. (d) Last year’s fashion remains in the shops.', [
        ['(a)', 'Pull: money has to be paid out earlier.'], ['(b)', 'Drag: the receivable does not come in.'], ['(c)', 'Neither: one liquid asset is replaced by another.'], ['(d)', 'Drag: inventory sells more slowly.']]],
    ],
    mcq: [
      ['Days of inventory 50, days sales outstanding 40, days payable 35. The cash conversion cycle is:', ['25 days', '55 days', '125 days'], 1, T`$50 + 40 - 35 = 55$.`],
      ['Which step shortens the cash conversion cycle?', ['Longer payment terms for customers', 'Paying suppliers later', 'Larger safety stock'], 1, 'DPO rises, and it is subtracted.'],
      ['An airline’s cash conversion cycle is typically short because:', ['it has a high profit margin', 'passengers pay in advance and there is little inventory', 'it pays its suppliers quickly'], 1, 'Both DSO and DOH are low.'],
      ['The terms “2/10 net 40” mean that:', ['2% discount is given if payment is made within 10 days, otherwise the full amount is due on day 40', '10% discount is given for payment within 2 days', '2% interest is due after day 40'], 0, 'The extra 30 days are an implicit loan.'],
      ['The yearly cost of not using a discount of 2/10 net 60 is closest to:', ['2%', '16%', '45%'], 1, T`$(1 + 2/98)^{365/50} - 1 = 15.9\%$.`],
      ['Which is a secondary source of liquidity?', ['A bank credit line', 'Cash flow from operations', 'Selling a plant'], 2, 'It is used when normal sources are not enough.'],
      ['A supplier who used to wait 60 days now requires payment within 30. This is:', ['a drag on liquidity', 'a pull on liquidity', 'an improvement in liquidity'], 1, 'Cash goes out earlier.'],
      ['Which ratio leaves out inventory but includes receivables?', ['Current ratio', 'Quick ratio', 'Cash ratio'], 1, 'The cash ratio also leaves out receivables.'],
      ['The current ratio has risen and the quick ratio has fallen. The most likely reason is:', ['more inventory', 'more cash', 'fewer receivables and less inventory'], 0, 'Inventory is only in the first one.'],
      ['Financing seasonal current assets with long-term debt is typical of:', ['the aggressive approach', 'the conservative approach', 'no approach'], 1, 'Safe but more expensive.'],
      ['The greatest danger of the aggressive approach is that:', ['long-term interest rates rise', 'short-term loans cannot be renewed', 'too much cash is held'], 1, 'This is rollover risk.'],
      ['The cost of liquidity is:', ['the interest on long-term debt', 'the discount to fair value in a forced sale', 'the fee of the auditor'], 1, 'The price of haste.'],
    ],
    sum: {
      formulas: [
        ['cash conversion cycle', T`$\text{DOH} + \text{DSO} - \text{DPO}$`, 'payables are subtracted'],
        ['days of inventory', T`$\dfrac{\text{inventory}}{\text{COGS}/365}$`, 'with cost, not revenue'],
        ['days sales outstanding', T`$\dfrac{\text{receivables}}{\text{revenue}/365}$`, 'with revenue'],
        ['cost of supplier credit', T`$\Big(1 + \dfrac{d}{1-d}\Big)^{365/(c-b)} - 1$`, T`the extra days are $c-b$`],
        ['quick ratio', T`$\dfrac{\text{cash} + \text{securities} + \text{receivables}}{\text{current liabilities}}$`, 'without inventory'],
      ],
      mistakes: [['Adding DPO.', 'Our own delay helps, so it is subtracted.'], ['Using 30 days instead of 20 with 2/10 net 30.', 'The first 10 days are free in any case.'], [T`Using $d$ instead of $d/(1-d)$.`, 'The amount borrowed is the discounted price.'], ['“A higher current ratio is always better.”', 'It may be the result of unsold goods.'], ['Mixing up drag and pull.', 'Drag: inflow slower. Pull: outflow faster.']],
      terms: [['working capital', 'current assets minus current liabilities'], ['net working capital', 'only operating items, without cash and interest-bearing debt'], ['cash conversion cycle', 'days from our payment until the customer’s payment'], ['supplier credit', 'implicit loan through later payment'], ['drag and pull', 'later inflow, earlier outflow'], ['cost of liquidity', 'loss of value in a forced sale'], ['current, quick, cash ratio', 'three stricter and stricter liquidity indicators'], ['rollover risk', 'the loan cannot be renewed, or only at a higher rate']],
      goals: [['Explain and compare the cash conversion cycle', '<a href="#wc-ccc">Parts 1 and 2</a>, T1, T2, P1, P2'], ['Explain liquidity and compare the liquidity of companies', '<a href="#wc-liq">Part 3</a>, T3, T4, P3, P4, P5'], ['Describe the objectives of working capital management and its approaches', '<a href="#wc-appr">Part 4</a>, T5']],
      note: '<b>Which year is your exam?</b> The Corporate Issuers readings are the same in 2026 and 2027.',
    },
    defs: { CCC: ['Cash conversion cycle (CCC)', 'Days from paying the supplier until the customer pays.'], DOH: ['Days of inventory on hand (DOH)', 'How long goods stay in the warehouse.'], DSO: ['Days sales outstanding (DSO)', 'How long customers take to pay.'], DPO: ['Days payable outstanding (DPO)', 'How long the firm takes to pay its suppliers.'], EAR: ['Effective annual rate (EAR)', 'Yearly rate with compounding.'], d: ['Discount', 'For example 0.02 with terms of 2/10 net 30.'], c: ['Final due day', 'For example 30.'], b: ['Last day of the discount', 'For example 10.'], COGS: ['Cost of goods sold (COGS)', 'What the sold goods cost the firm.'] },
    symbols: [[T`\text{CCC}`, 'CCC'], [T`\text{DOH}`, 'DOH'], [T`\text{DSO}`, 'DSO'], [T`\text{DPO}`, 'DPO'], [T`\text{EAR}`, 'EAR'], [T`\text{COGS}`, 'COGS']],
    terms: [['marketable securities', 'Securities that can be sold quickly at market price.'], ['credit line', 'An agreed limit up to which the firm may borrow at any time.'], ['commercial paper', 'Short-term debt securities of large companies.'], ['bankruptcy protection', 'A legal procedure that temporarily stops the claims of creditors.'], ['covenants', 'Conditions in a debt contract.'], ['fair value', 'The price between informed parties who are not in a hurry.'], ['collateral', 'An asset given as security for a loan.'], ['uncollectible', 'It will probably never be paid.'], ['committed line', 'A credit line that the bank must keep available.'], ['obsolete', 'Out of date, hard to sell.']],
  });
})();
