/* FRM Part II · Liquidity and Treasury Risk · Managing and Pricing Deposit Services
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTyp(root) {
    caseLab(root, 'Which kind of deposit?', 'US terms, with their function.', [
      ['Company’s current account without interest, payable at any time', 0, 'Demand deposit', 'Transaction deposit; costs mainly services.'],
      ['Interest-bearing account of a private person from which payments can be made', 1, 'NOW account', 'Negotiable order of withdrawal.'],
      ['Account with a variable rate and limited number of cheques', 2, 'Money market deposit account', 'Competes with money market funds.'],
      ['100,000 for six months at a fixed rate', 3, 'Time deposit (CD)', 'Certificate of deposit; early withdrawal is penalised.'],
      ['Passbook savings, small amounts, low rate', 4, 'Savings deposit', 'Often the most loyal customers.'],
    ], ['Demand', 'NOW', 'MMDA', 'CD', 'Savings']);
  }

  function vizCost(root) {
    const f = frame(root, 'Cost-plus pricing', 'Current account, cost per month.');
    const o = slider(f.ctr, { label: 'Operating expense per month', min: 0, max: 12, step: 0.25, value: 4.5, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Allocated overhead', min: 0, max: 8, step: 0.25, value: 1.75, format: n2 }, upd);
    const m = slider(f.ctr, { label: 'Planned profit margin', min: 0, max: 4, step: 0.25, value: 0.75, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Average balance', min: 0, max: 10000, step: 100, value: 1200, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Investment return on balances', min: 0, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    function upd() {
      const c = o.value + h.value + m.value, y = b.value * r.value / 12, z = r.value > 0 ? c * 12 / r.value : Infinity, w = Math.max(c, y, 0.1);
      f.plot.innerHTML = bars([{ label: 'Operating', off: 0, w: 100 * o.value / w, color: C2, text: n2(o.value) }, { label: '+ overhead', off: 100 * o.value / w, w: 100 * h.value / w, color: C2, text: n2(h.value) }, { label: '+ profit', off: 100 * (o.value + h.value) / w, w: 100 * m.value / w, color: C4, text: n2(m.value) }, { label: 'Income from balance', off: 0, w: 100 * y / w, color: C1, text: n2(y) }]);
      f.out.innerHTML = `<span>Full price per month: <b>${n2(c)}</b></span><span>Fee necessary: <b>${n2(Math.max(0, c - y))}</b></span><span>Free from a balance of <b>${isFinite(z) ? n0(z) : '–'}</b></span>`;
      explain(f.calc, [['', T`${F(o.value, 2)} + ${F(h.value, 2)} + ${F(m.value, 2)} = ${F(c, 2)};\qquad ${b.value}\cdot ${P(r.value, 2)}/12 = ${F(y, 2)}`], ['That is why “free from 1,000” only works in times of high rates.', null]]);
    }
    upd();
  }

  function vizMar(root) {
    const f = frame(root, 'Marginal cost pricing', 'A higher rate attracts new money, but must be paid on all. Own example, millions.');
    const A = slider(f.ctr, { label: 'Deposits at the lowest rate', min: 10, max: 100, step: 5, value: 40, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'New deposits for each additional half point', min: 5, max: 60, step: 1, value: 25, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Yield on investment of new money (marginal revenue)', min: 0.02, max: 0.1, step: 0.0025, value: 0.06, format: p2 }, upd);
    function upd() {
      const r0 = [0.02, 0.025, 0.03, 0.035, 0.04, 0.045, 0.05], V = r0.map((_, i) => A.value + g.value * i), M = r0.map((r, i) => i ? (r * V[i] - r0[i - 1] * V[i - 1]) / (V[i] - V[i - 1]) : r), Z = r0.map((r, i) => (y.value - r) * V[i]), k = Z.indexOf(Math.max(...Z));
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 150, x: { domain: [0.02, 0.05], label: 'Deposit rate', format: p1 }, y: { domain: [0, Math.max(0.1, ...M) * 1.05], label: 'Marginal cost, yield', format: p0 }, legend: [{ label: 'marginal cost', color: C2 }, { label: 'marginal revenue', color: C1 }], series: [{ type: 'line', data: r0.map((r, i) => [r, M[i]]), color: C2, width: 3 }, { type: 'hline', value: y.value, color: C1 }, { type: 'vline', value: r0[k] }] });
      f.plot.querySelector('.b').innerHTML = table(['Rate', 'Deposits', 'Interest', 'Marginal cost rate', 'Profit'], r0.map((r, i) => [p1(r), n0(V[i]), n2(r * V[i]), i ? p2(M[i]) : '–', n2(Z[i])]), [k]);
      f.out.innerHTML = `<span>Best rate: <b>${p1(r0[k])}</b>, profit <b>${n2(Z[k])}</b> million</span>`;
      const i = Math.min(k + 1, 6); explain(f.calc, [[`One step from ${p1(r0[i - 1])} to ${p1(r0[i])}:`, T`\frac{${F(r0[i] * V[i], 3)} - ${F(r0[i - 1] * V[i - 1], 3)}}{${F(V[i] - V[i - 1], 0)}} = ${P(M[i], 2)}\ \ \text{vs}\ \ ${P(y.value, 2)}`], ['As long as marginal cost is below marginal revenue, raise the rate. The marginal cost rate is always above the rate itself, because old customers get more too.', null]]);
    }
    upd();
  }

  function vizCond(root) {
    const f = frame(root, 'Conditional pricing: which account does a customer choose?', 'Three accounts; fee per month depends on balance and activity.');
    const b = slider(f.ctr, { label: 'Average balance', min: 0, max: 6000, step: 50, value: 900, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Payments per month', min: 0, max: 80, step: 1, value: 18, format: n0 }, upd);
    function upd() {
      const X = [['Basis: 0.40 per payment', 0.4 * n.value], ['Standard: 6 a month, free from 1,500', b.value >= 1500 ? 0 : 6], ['Premium: 14 a month, free from 5,000, 2% interest', (b.value >= 5000 ? 0 : 14) - b.value * 0.02 / 12]], k = X.map(x => x[1]).indexOf(Math.min(...X.map(x => x[1]))), m = Math.max(...X.map(x => Math.abs(x[1])), 1);
      f.plot.innerHTML = bars(X.map((x, i) => ({ label: x[0].split(':')[0], off: 0, w: Math.max(0, 100 * x[1] / m), color: i === k ? C1 : MUTED, text: n2(x[1]).replace('-', '−') })));
      f.out.innerHTML = `<span>Cheapest: <b>${X[k][0]}</b></span>`;
      explain(f.calc, [['By choosing, the customer reveals who they are: few payments, small balance (basis) or large stable balance (premium). The bank does not have to ask. Fees are examples.', null]]);
    }
    upd();
  }

  function vizIns(root) {
    const f = frame(root, 'Deposit insurance: what is covered?', 'US: 250,000 per depositor, bank and ownership category. EU: 100,000 euros per depositor and bank.');
    const a = slider(f.ctr, { label: 'Single account', min: 0, max: 1000, step: 10, value: 400, format: x => n0(x) + 'k' }, upd);
    const j = slider(f.ctr, { label: 'Joint account of a couple', min: 0, max: 1500, step: 10, value: 620, format: x => n0(x) + 'k' }, upd);
    const p = slider(f.ctr, { label: 'Retirement account (one person)', min: 0, max: 800, step: 10, value: 180, format: x => n0(x) + 'k' }, upd);
    function upd() {
      const R = [['Single', a.value, Math.min(250, a.value)], ['Joint', j.value, Math.min(500, j.value)], ['Retirement', p.value, Math.min(250, p.value)]], S = R.reduce((s, x) => [s[0] + x[1], s[1] + x[2]], [0, 0]);
      f.plot.innerHTML = table(['Category', 'Deposit', 'Insured', 'Not insured'], R.concat([['Sum', S[0], S[1]]]).map(x => [x[0], n0(x[1]) + 'k', n0(x[2]) + 'k', n0(x[1] - x[2]) + 'k']), [3]);
      f.out.innerHTML = `<span>Insured: <b>${S[0] > 0 ? p0(S[1] / S[0]) : '–'}</b></span><span>Not insured: <b>${n0(S[0] - S[1])}k</b></span>`;
      explain(f.calc, [['Joint account: each person has an equal share, limit of 250k each.', T`${a.value - Math.min(250, a.value)} + ${j.value - Math.min(500, j.value)} + ${p.value - Math.min(250, p.value)} = ${S[0] - S[1]}`], ['Second bank: the same limits again. Second branch of the same bank: not.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/deposits', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 12',
    title: 'Managing and Pricing Deposit Services',
    lead: 'A bank raises its savings rate from 3.0 to 3.5% and attracts 25 million of new deposits. How much do they cost? Not 3.5%. For the 90 million that would have stayed anyway now also earn half a point more. In truth the new money costs over 5%, and it is this number that decides whether growth is a success or an expensive mistake.',
    tex: T`MC = \frac{\htmlClass{c-prem}{r_1 V_1} - r_0 V_0}{\htmlClass{c-beta}{V_1 - V_0}}`,
    legend: [['c-prem', 'interest at the new rate on all'], ['c-beta', 'only the new money']],
    story: [
      ['dp-typ', '<rect x="14" y="14" width="26" height="40" fill="none" stroke="currentColor" stroke-width="5"/><rect x="47" y="14" width="26" height="40" fill="var(--hero-accent)"/><rect x="80" y="14" width="26" height="40" fill="none" stroke="currentColor" stroke-width="5"/>', 'Types', 'Paying, saving, fixing'],
      ['dp-cos', '<path d="M20 54 H100" stroke="currentColor" stroke-width="5"/><rect x="40" y="34" width="40" height="18" fill="currentColor"/><rect x="40" y="20" width="40" height="12" fill="currentColor" opacity=".5"/><rect x="40" y="8" width="40" height="10" fill="var(--hero-accent)"/>', 'Cost-plus pricing', 'What a free account costs'],
      ['dp-mar', '<path d="M14 40 H106" stroke="currentColor" stroke-width="5"/><path d="M14 54 C50 52 80 36 102 8" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Marginal cost', 'The last euro is the dearest'],
      ['dp-ins', '<path d="M60 8 L98 20 V36 C98 50 78 58 60 62 C42 58 22 50 22 36 V20 Z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M46 34 L57 45 L77 24" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Insurance', 'Up to the limit'],
    ],
    secs: [
      ['dp-theory', '0. Theory', 'Raw material of banking', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Transaction deposit</b><p>Account for payments; available on demand.</p></div>
<div><b>Nontransaction (thrift) deposit</b><p>For saving: savings and time deposits.</p></div>
<div><b>Core deposit</b><p>Stable deposits of loyal customers, little sensitive to interest rates.</p></div>
<div><b>Implicit interest</b><p>Free services instead of interest.</p></div>
<div><b>Unbundled pricing</b><p>Each service has a price of its own.</p></div>
<div><b>APY</b><p>Annual percentage yield including compound interest.</p></div>
<div><b>Cost-plus pricing</b><p>Cost, overhead and profit margin.</p></div>
<div><b>Marginal cost</b><p>Additional cost of additional deposits.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>From 1933 US banks were not allowed to pay interest on current accounts, and savings rates were capped (Regulation Q). They competed with toasters, long opening hours and free services. When the caps fell from 1980, banks had to learn what a deposit costs. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two prices for one euro</h3>
<p>The average cost says whether the business as a whole is profitable. The marginal cost says whether the next campaign is. Whoever confuses the two grows at a loss.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. All customers receive the same rate.</b> Banks avoid this by separate brands, welcome offers and new product names: marginal cost falls, trust sometimes too.</p>
<p><b>2. The reaction of deposits to rates is known.</b> It is estimated from own tests, and depends on competitors.</p>
<p><b>3. New money can be invested at the marginal yield.</b> With the same risk and maturity.</p>
</div>`],
      ['dp-typ', '1. Types', 'Paying, saving, fixing', T`
<viz vizTyp>
<table class="t"><thead><tr><th>Group</th><th>Kinds</th><th>Interest cost</th><th>Stability</th></tr></thead><tbody>
<tr><td>Transaction</td><td>demand deposits without interest, NOW, mobile and share accounts</td><td>lowest, but highest service cost</td><td>loyal if insured; companies’ balances mobile</td></tr>
<tr><td>Hybrid</td><td>MMDA, Super NOW, sweep accounts</td><td>medium, variable</td><td>rate-sensitive</td></tr>
<tr><td>Savings</td><td>passbook, statement savings</td><td>low</td><td>high</td></tr>
<tr><td>Time</td><td>CDs: bump-up, step-up, liquid, index CDs; retirement accounts (IRA, Keogh, Roth)</td><td>highest</td><td>until maturity</td></tr>
</tbody></table>
<p>Trends: from interest-free to interest-bearing deposits, more sensitivity to rates; core deposits are most valuable, especially to small banks. The decline in cheques, internet banks and apps lower service cost but make departure easier.</p>
<h3>What do customers look for?</h3>
<p>With current accounts: location (today: app), low fees, safety, other services. With savings: familiarity, rate, transactional convenience. With loans: service quality, relationship. Price is seldom first, otherwise banks with the lowest rates would long be empty.</p>
<p>Related: <a href="#/frm2lq/nondeposit">Nondeposit funds</a>, <a href="#/frm1fmp/banks">Banks</a>.</p>`],
      ['dp-cos', '2. Cost-plus pricing', 'What a free account costs', T`
<div class="fgrid">
<div class="fcard" style="grid-column:1/-1"><span class="flabel">Price of a deposit service</span>$$\text{price} = \text{operating expense} + \text{overhead} + \text{planned profit}$$</div>
<div class="fcard" style="grid-column:1/-1"><span class="flabel">Break-even balance</span>$$B^* = \frac{12\,(\text{price}-\text{fee})}{y}$$</div>
</div>
<viz vizCost>
<h3>Conditional pricing</h3>
<p>Fee depends on number of transactions, average balance and maturity. Four variants: flat fee, free, free from a minimum balance, combination.</p>
<viz vizCond>
<h3>Relationship pricing</h3>
<p>Customers who use many services pay less per service: loyalty rises, sensitivity to competitors’ rates falls. Other forms: upscale target pricing (wealthy customers), market penetration pricing (temporarily below cost for market share).</p>`],
      ['dp-mar', '3. Marginal cost', 'The last euro is the dearest', T`
<viz vizMar>
<div class="fgrid">
<div class="fcard"><span class="flabel">Marginal cost</span>$$\Delta C = r_1V_1 - r_0V_0$$</div>
<div class="fcard"><span class="flabel">Marginal cost rate</span>$$MC = \frac{\Delta C}{V_1-V_0}$$</div>
</div>
<p>Rule: expand as long as marginal revenue exceeds marginal cost. The historical average cost is misleading: when interest rates fall, it is too high (good business is refused), when they rise, too low (loss-making business is accepted).</p>`],
      ['dp-ins', '4. Insurance', 'Up to the limit', T`
<viz vizIns>
<p>US deposit insurance (FDIC): limit 250,000 dollars since 2008 (permanent since 2010) per depositor, bank and ownership category. Not insured: shares, funds, bonds, insurance, safe deposit boxes. Premiums depend on risk (capital, rating) and since 2011 on total liabilities; the target reserve ratio of the fund is at least 1.35% (2% desired).</p>
<p>Difficulties: moral hazard, uninsured deposits (over 90% at SVB in 2023, reimbursed by way of exception), arrangements to spread large deposits over many banks, special levies after crises.</p>
<h3>Disclosure: Truth in Savings Act (1991)</h3>
<p>Banks must disclose rate, APY, minimum balance, fees and penalties before opening. </p>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Annual percentage yield</span>$$APY = \left(1+\frac{\text{interest}}{\text{average balance}}\right)^{365/\text{days}}-1$$</div></div>
<h3>Overdraft protection</h3>
<p>The bank pays despite insufficient funds and charges a fee, often 20 to 35. Useful in single cases, criticised as an expensive short-term loan mainly to poorer customers. US banks need consent for card payments and cash machines (since 2010). A US rule of December 2024 to limit such fees at large banks was repealed by Congress in 2025.</p>
<h3>Basic (lifeline) banking</h3>
<p>Should everybody have access to an account? For: without an account no job, no rent. Against: who pays the cost? The EU granted a right to a basic payment account in 2014; in the US it is voluntary or regulated by single states.</p>
<deal dealDep>`],
      ['dp-prac', 'In practice', 'A new savings campaign', T`
<ol class="steps">
<li><b>Aim</b><span class="who">treasury</span><p>200 million for mortgages by summer.</p></li>
<li><b>Limit</b><span class="who">treasury</span><p>Same maturity costs 4.2% on the bond market: maximum marginal cost.</p></li>
<li><b>Test</b><span class="who">product</span><p>Three rates in three regions for four weeks.</p></li>
<li><b>Migration</b><span class="who">data</span><p>At 3.5%, 38% of the “new” money comes from own old accounts.</p></li>
<li><b>Calculate</b><span class="who">treasury</span><p>Marginal cost 4.6%: too expensive.</p></li>
<li><b>Change</b><span class="who">product</span><p>Only for money from other banks, 12 months fixed.</p></li>
<li><b>Disclosure</b><span class="who">legal</span><p>APY, conditions, what happens afterwards.</p></li>
<li><b>Look back</b><span class="who">risk</span><p>After 12 months 55% remain: assumption for run-off is adjusted.</p></li>
</ol>`],
    ],
    deals: { dealDep: { w: 740, h: 270, aria: 'Deposit business of a bank', nodes: { C: { x: 100, y: 60, label: 'Depositors', sub: 'balances, fees', kind: 'mkt', w: 140 }, B: { x: 370, y: 60, label: 'Bank', sub: 'services', kind: 'me', w: 130 }, A: { x: 640, y: 60, label: 'Loans, bonds', sub: 'yield y', kind: 'mkt', w: 140 }, F: { x: 370, y: 210, label: 'Deposit insurer', sub: 'up to the limit', kind: 'bank', w: 160 } }, edges: [{ from: 'C', to: 'B', label: 'money', color: 'c1', both: true }, { from: 'B', to: 'A', label: 'investment', color: 'c1', both: true }, { from: 'B', to: 'F', label: 'premium', color: 'muted' }, { from: 'F', to: 'C', label: 'if the bank fails', color: 'c3', dash: true }], caption: 'The bank’s earnings: yield on investment less interest, services and insurance premium.' } },
    viz: { vizTyp, vizCost, vizMar, vizCond, vizIns },
    qa: [
      ['Differentiate transaction and nontransaction deposits.', 'Transaction deposits are payable on demand and serve payments: noninterest-bearing demand deposits, NOW accounts and similar. They have low interest and high service costs. Nontransaction or thrift deposits attract savings: passbook and statement savings, CDs, retirement accounts, with higher interest, longer maturities and lower service costs. MMDAs are in between.', ['purpose', 'interest vs service', 'examples']],
      ['Explain and compare cost-plus, marginal cost and conditional pricing.', 'Cost-plus adds operating expense, overhead and margin and charges for each service. Marginal cost pricing compares the cost of additional deposits, including higher interest on existing balances, with the return on them. Conditional pricing makes fees depend on balance, number of transactions and maturity, so that customers sort themselves. In practice they are combined with relationship pricing.', ['three methods', 'marginal vs average', 'self-selection']],
      ['Why is historical average cost a poor basis for decisions?', 'It reflects old interest rates. If rates have fallen, average cost is above the cost of new money and profitable investments are rejected; if they have risen, unprofitable ones are accepted. Decisions about new business require marginal cost.', ['old rates', 'falling / rising', 'marginal']],
      ['Which challenges does deposit insurance involve?', 'It prevents runs by insured depositors but creates moral hazard, so premiums are graded by risk. The fund must be large enough for crises, limits leave large deposits uninsured and mobile, and exceptional full coverage undermines discipline. Complex rules on ownership categories require clear information.', ['runs vs moral hazard', 'risk-based premium', 'uninsured']],
      ['What are the issues with overdraft protection and basic banking?', 'Overdraft protection avoids rejected payments, but fees can correspond to extremely high interest rates and hit weaker customers; consent and disclosure are required. Basic banking raises the question whether everybody is entitled to a low-cost account and who bears its costs. Both combine business, regulation and social policy.', ['effective rate', 'consent', 'access and cost']],
    ],
    probs: [
      ['Cost-plus (3 points)', 'Operating expense 4.50, overhead 1.75, margin 0.75 a month. Price? Fee with a balance of 1,200 and return of 4%? Balance for a free account?', [
        ['Price', T`$$7.00$$`],
        ['Fee', T`$$7 - 1200\cdot 0.04/12 = 3.00$$`],
        ['Balance', T`$$84/0.04 = 2100$$`]]],
      ['Marginal cost (4 points)', 'Rate 3.0%: 90 million; 3.5%: 115 million; 4.0%: 140 million. Marginal cost rate of both steps? Yield 6%: best rate?', [
        ['First', T`$$\frac{4.025 - 2.7}{25} = 5.30\%$$`],
        ['Second', T`$$\frac{5.6 - 4.025}{25} = 6.30\%$$`],
        ['Best', T`$$3.5\%:\ \text{profit } 115\cdot 2.5\% = 2.875$$`]]],
      ['APY (2 points)', 'Average balance 5,000; interest of 41 in 90 days. APY?', [
        ['Result', T`$$1.0082^{365/90} - 1 = 3.37\%$$`]]],
      ['Insurance (3 points)', 'US bank: single account 400k, joint account with spouse 620k, retirement account 180k. Uninsured?', [
        ['Single', T`$$150$$`],
        ['Joint', T`$$120$$`],
        ['Sum', T`$$270\text{k}$$`]]],
      ['Overdraft fee as an interest rate (3 points)', 'Overdraft of 80 for five days, fee 30. Simple annual rate?', [
        ['Rate', T`$$\frac{30}{80}\cdot\frac{365}{5} = 2738\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Poplar has savings of 300 million at 2.0%. In order to grow, it proposes 2.5% for all; the product manager expects 340 million and says: “The new money costs us only 2.5%, and we invest it at 5%.” Treasury replies that the bond market offers the same maturity at 4.4%. Poplar also advertises “free current accounts”; balances average 800, costs are 6.50 a month, and money can be invested at 4%.</p>',
    mcq: [
      ['Case: marginal cost rate of the new 40 million:', ['6.25%', '2.5%', '5.0%', '4.4%'], 0, '(8.5 − 6.0) / 40 = 6.25%.'],
      ['Case: the proposal should be:', ['rejected: marginal cost exceeds the yield of 5% and the market rate of 4.4%', 'accepted because 2.5 < 5', 'accepted because average cost is 2.5%', 'postponed because of insurance'], 0, 'Profit falls from 9.0 to 8.5 million.'],
      ['Case: what does the “free” account earn or cost per month?', ['Loss of about 3.83', 'Profit of 6.50', 'Zero', 'Profit of 2.67'], 0, '800 × 4% / 12 = 2.67, less 6.50.'],
      ['Case: a better way to raise 40 million would be:', ['a separate product only for new money, below 4.4%', 'raising the rate for all even more', 'closing accounts', 'raising fees for all'], 0, 'Then old balances do not become more expensive.'],
      ['Which deposit has the highest service cost and usually no interest cost?', ['Demand deposit', 'CD', 'Retirement account', 'Index CD'], 0, 'Payments and statements are laborious.'],
      ['A NOW account is:', ['an interest-bearing account from which payments can be made', 'a loan', 'a money market fund', 'a deposit with a maturity of a year'], 0, 'Negotiable order of withdrawal.'],
      ['Core deposits are valued because they:', ['are stable and react little to interest rates', 'pay the highest rates', 'are uninsured', 'come from brokers'], 0, 'They lower funding cost and liquidity risk.'],
      ['Conditional pricing leads customers to:', ['choose accounts that reveal their behaviour', 'pay identical fees', 'withdraw deposits', 'be interviewed'], 0, 'Self-selection according to balance and activity.'],
      ['If market rates have risen sharply, using historical average cost leads to:', ['accepting business that is in fact unprofitable', 'rejecting all business', 'correct decisions', 'lower deposits'], 0, 'Old, cheap money makes cost look too low.'],
      ['Two accounts of the same person in two branches of one bank are insured:', ['together up to one limit', 'each up to the limit', 'not at all', 'twice if different currencies'], 0, 'What matters is the bank, not the branch.'],
      ['The APY differs from the simple rate by including:', ['compounding', 'fees only', 'taxes', 'inflation'], 0, 'So offers become comparable.'],
      ['Risk-based insurance premiums are to:', ['reduce moral hazard', 'raise deposits', 'replace capital', 'abolish the limit'], 0, 'Riskier banks pay more for the protection.'],
    ],
    sum: {
      formulas: [['cost-plus', T`$\text{expense}+\text{overhead}+\text{margin}$`, ''], ['marginal cost rate', T`$\dfrac{r_1V_1-r_0V_0}{V_1-V_0}$`, 'versus yield'], ['APY', T`$(1+I/B)^{365/n}-1$`, ''], ['break-even balance', T`$12(\text{price}-\text{fee})/y$`, '']],
      mistakes: [['New money costs the new rate.', 'More.'], ['Average cost decides.', 'Marginal.'], ['Insured per branch.', 'Per bank.'], ['Free account is free.', 'Paid by low interest.']],
      terms: [['sweep account', 'automatic transfer of surplus balances'], ['bump-up CD', 'rate can be raised once'], ['jumbo CD', '100,000 or more'], ['lifeline banking', 'basic account for everybody'], ['cannibalisation', 'new product draws on own old ones']],
      goals: [['Types', '<a href="#dp-typ">Part 1</a>, T1'], ['Pricing', '<a href="#dp-cos">Parts 2</a> and <a href="#dp-mar">3</a>, T2, T3, P1, P2'], ['Insurance, disclosure', '<a href="#dp-ins">Part 4</a>, T4, P3, P4'], ['Overdraft, basic banking', '<a href="#dp-ins">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/cfp">Contingency Funding Planning</a>. Next: <a href="#/frm2lq/nondeposit">Managing Nondeposit Liabilities</a>.',
    },
    defs: { r: ['Deposit rate before (0) and after (1)', ''], V: ['Deposits before (0) and after (1)', ''], M: ['Marginal cost rate', ''], y: ['Return on invested balances', ''], I: ['Interest received', ''], B: ['Average balance', ''], n: ['Days', ''], C: ['Additional cost', ''] },
    symbols: [['\\Delta C', 'C'], ['MC', 'M'], ['r_1', 'r'], ['r_0', 'r'], ['V_1', 'V'], ['V_0', 'V'], ['B^*', 'B'], ['B', 'B'], ['I', 'I'], ['y', 'y'], ['n', 'n']],
    terms: [['moral hazard', 'More risk because others bear the damage.'], ['money market funds', 'Funds investing cash for a short time.'], ['overhead', 'General costs shared by all products.']],
  });
})();
