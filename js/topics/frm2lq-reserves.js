/* FRM Part II · Liquidity and Treasury Risk · Liquidity and Reserve Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizNet(root) {
    const f = frame(root, 'Net liquidity position', 'Expected flows of the next week, in millions.');
    const D = [['Incoming deposits', 0, 200, 80, 1], ['Loan repayments by customers', 0, 200, 60, 1], ['Fees, asset sales, new borrowing', 0, 200, 45, 1], ['Deposit withdrawals', 0, 200, 95, -1], ['Acceptable loan requests', 0, 200, 110, -1], ['Repayment of borrowing, costs, dividends', 0, 200, 30, -1]], S = D.map(d => slider(f.ctr, { label: d[0], min: d[1], max: d[2], step: 1, value: d[3], format: n0 }, upd));
    function upd() {
      const v = S.map(s => s.value), a = v[0] + v[1] + v[2], b = v[3] + v[4] + v[5], L = a - b, m = Math.max(a, b, 1);
      f.plot.innerHTML = bars([{ label: 'Supplies', off: 0, w: 100 * a / m, color: C1, text: n0(a) }, { label: 'Demands', off: 0, w: 100 * b / m, color: C2, text: n0(b) }]);
      f.out.innerHTML = `<span>${L < 0 ? `<b>Deficit ${n0(-L)}</b>: raise funds in time` : L > 0 ? `<b>Surplus ${n0(L)}</b>: invest profitably` : 'Balanced'}</span>`;
      explain(f.calc, [['', T`(${v[0]} + ${v[1]} + ${v[2]}) - (${v[3]} + ${v[4]} + ${v[5]}) = ${F(L, 0)}`], ['Supply rarely equals demand at any moment. Two rules: there is always a deficit or a surplus; and liquidity costs return.', null]]);
    }
    upd();
  }

  function vizTrend(root) {
    const f = frame(root, 'Sources and uses: trend, season, cycle', 'Forecast for deposits and loans, in millions. Months of next year.');
    const g = slider(f.ctr, { label: 'Trend growth of loans per year', min: 0, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Trend growth of deposits per year', min: 0, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Strength of seasonal pattern', min: 0, max: 60, step: 5, value: 25, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cyclical deviation of deposits', min: -60, max: 60, step: 5, value: -20, format: s0 }, upd);
    function upd() {
      const L = t => 800 * (1 + g.value) ** (t / 12) + s.value * Math.sin(2 * Math.PI * (t - 1) / 12), D = t => 1000 * (1 + d.value) ** (t / 12) - 0.8 * s.value * Math.sin(2 * Math.PI * (t - 1) / 12) + c.value * t / 12, N = Array.from({ length: 12 }, (_, i) => { const t = i + 1; return (D(t) - D(t - 1)) * 0.9 - (L(t) - L(t - 1)); }), m = Math.max(...N.map(Math.abs), 1) * 1.15;
      draw(f.plot, { height: 180, x: { domain: [1, 12], label: 'Month', format: n0 }, y: { domain: [-m, m], label: 'Surplus (+) or gap (−)', format: s0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: N.map((x, i) => [i + 1, x]), color: C1, width: 3 }, { type: 'points', data: N.map((x, i) => [i + 1, x]).filter(x => x[1] < 0), color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Months with a gap: <b>${N.filter(x => x < 0).length}</b></span><span>Largest: <b>${n0(-Math.min(...N, 0))} million</b></span><span>Year in total: ${s0(N.reduce((a, b) => a + b, 0))}</span>`;
      explain(f.calc, [['Change in deposits less reserves (here 10%) minus change in loans, for instance in month 1:', T`0.9\cdot ${FP(D(1) - D(0), 1)} - ${FP(L(1) - L(0), 1)} = ${F(N[0], 1)}`]]);
    }
    upd();
  }

  function vizStr(root) {
    const f = frame(root, 'Structure of funds approach', 'Liabilities by probability of withdrawal (millions). Legal reserve 3%.');
    const h = slider(f.ctr, { label: 'Hot money (reserve 95%)', min: 0, max: 200, step: 5, value: 40, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Vulnerable funds (30%)', min: 0, max: 200, step: 5, value: 60, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Stable (core) funds (15%)', min: 0, max: 400, step: 5, value: 150, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Loans today', min: 50, max: 400, step: 5, value: 180, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Highest loan volume possible', min: 50, max: 500, step: 5, value: 195, format: n0 }, upd);
    function upd() {
      const a = [0.95 * h.value * 0.97, 0.3 * v.value * 0.97, 0.15 * s.value * 0.97, Math.max(0, m.value - l.value)], t = a.reduce((x, y) => x + y, 0), M = Math.max(...a, 1);
      f.plot.innerHTML = bars(['Hot', 'Vulnerable', 'Stable', 'Loan growth'].map((x, i) => ({ label: x, off: 0, w: 100 * a[i] / M, color: [C2, C4, C1, MUTED][i], text: n1(a[i]) })));
      f.out.innerHTML = `<span>Liquidity requirement: <b>${n1(t)} million</b></span>`;
      explain(f.calc, [['', T`0.97\,(0.95\cdot ${h.value} + 0.30\cdot ${v.value} + 0.15\cdot ${s.value}) + ${F(a[3], 0)} = ${F(t, 1)}`], ['Loans count in full: whoever rejects good customers loses deposits and future business (customer relationship doctrine).', null]]);
    }
    upd();
  }

  function vizRes(root) {
    const f = frame(root, 'Required reserves: average, not daily', 'Requirement on average 500 million over 14 days. So far 10 days are over.');
    const a = slider(f.ctr, { label: 'Average balance of the first 10 days', min: 300, max: 700, step: 5, value: 465, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Balance on days 11 to 13', min: 200, max: 1000, step: 10, value: 520, format: n0 }, upd);
    function upd() {
      const need = 14 * 500 - 10 * a.value - 3 * b.value, X = Array.from({ length: 14 }, (_, i) => [i + 1, i < 10 ? a.value : i < 13 ? b.value : Math.max(0, need)]);
      f.plot.innerHTML = bars([{ label: 'Days 1 to 10', off: 0, w: a.value / 20, color: C1, text: n0(a.value) }, { label: 'Days 11 to 13', off: 0, w: b.value / 20, color: C1, text: n0(b.value) }, { label: 'Day 14 required', off: 0, w: Math.min(100, Math.max(0, need) / 20), color: C2, text: n0(Math.max(0, need)) }]);
      f.out.innerHTML = `<span>On the last day <b>${n0(Math.max(0, need))} million</b></span><span>${need > 700 ? '<b>Large borrowing on the last day: expensive if everybody does the same</b>' : need < 300 ? 'Surplus earns less than it could' : 'Under control'}</span>`;
      explain(f.calc, [['', T`14\cdot 500 - 10\cdot ${a.value} - 3\cdot ${b.value} = ${F(need, 0)}`], ['A Friday counts three times, as the balance also applies to Saturday and Sunday: an error there is particularly costly, a large balance particularly helpful.', null]]);
    }
    upd();
  }

  function vizCho(root) {
    caseLab(root, 'Which source fits?', 'Needs differ in speed and duration.', [
      ['40 million missing until this evening', 0, 'Overnight interbank loan', 'Minutes, one day.'],
      ['Collateral available, money needed for two weeks, no signal to the market', 1, 'Term repo', 'Secured and hence cheaper.'],
      ['Persistent need because loans grow faster than deposits', 2, 'Long-term debt or new deposits', 'A permanent gap needs permanent money.'],
      ['Payment system disrupted, market closed, 17:45', 3, 'Central bank credit', 'Last resort.'],
      ['Seasonal need each autumn for three months', 4, 'Certificates of deposit maturing in winter', 'Maturity matched to the need.'],
    ], ['Overnight', 'Term repo', 'Long-term', 'Central bank', 'CDs']);
  }

  KT.chapter({
    id: 'frm2lq/reserves', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 5',
    title: 'Liquidity and Reserve Management',
    lead: 'A bank without liquid funds fails today, one with too many fails slowly because it earns nothing. In between, somebody sits at a desk and asks every morning: what will come in, what will go out, and where do I get the difference? This chapter is about the craft of this desk, from simple addition to choosing the cheapest source.',
    tex: T`L_t = \htmlClass{c-beta}{\text{supplies}_t} - \htmlClass{c-prem}{\text{demands}_t}`,
    legend: [['c-beta', 'deposits, repayments, sales, borrowing'], ['c-prem', 'withdrawals, loans, repayments, costs']],
    story: [
      ['re-net', '<path d="M14 24 H54 M44 14 L56 24 L44 34" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M106 44 H66 M76 34 L64 44 L76 54" fill="none" stroke="currentColor" stroke-width="6"/>', 'Net liquidity position', 'In minus out'],
      ['re-est', '<path d="M12 46 C24 26 34 26 44 40 C54 54 64 34 74 26 C84 18 96 26 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 58 H108" stroke="currentColor" stroke-width="4"/>', 'Estimating needs', 'Four methods'],
      ['re-res', '<rect x="22" y="22" width="76" height="32" fill="none" stroke="currentColor" stroke-width="6"/><path d="M22 40 H98" stroke="var(--hero-accent)" stroke-width="6"/><path d="M14 20 L60 6 L106 20" fill="none" stroke="currentColor" stroke-width="5"/>', 'Reserves', 'Average over a period'],
      ['re-sou', '<circle cx="28" cy="18" r="9" fill="currentColor"/><circle cx="28" cy="46" r="9" fill="currentColor"/><circle cx="92" cy="32" r="14" fill="var(--hero-accent)"/><path d="M38 20 L78 30 M38 44 L78 34" stroke="currentColor" stroke-width="4"/>', 'Sources', 'Speed, duration, price'],
    ],
    secs: [
      ['re-theory', '0. Theory', 'Enough, but not too much', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Net liquidity position</b><p>Supplies minus demands at a point in time.</p></div>
<div><b>Liquidity gap</b><p>Difference between uses and sources of funds in a period.</p></div>
<div><b>Asset liquidity</b><p>Storing liquidity in assets that can be sold.</p></div>
<div><b>Liability management</b><p>Borrowing liquidity when needed.</p></div>
<div><b>Core deposits</b><p>Stable deposits, hardly sensitive to rates.</p></div>
<div><b>Hot money</b><p>Leaves for a few basis points.</p></div>
<div><b>Legal reserves</b><p>Vault cash and central bank balances required by law.</p></div>
<div><b>Money desk</b><p>People managing the reserve account daily.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Until the 1960s banks stored liquidity in government bonds. Then the certificate of deposit was invented in New York in 1961, and liquidity could suddenly be bought. “Liability management” made banks grow faster and more vulnerable. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: timing and price</h3>
<p>Almost every bank can obtain money; the question is when and at what cost. Liquidity management means knowing the need earlier than others and holding several sources ready.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Behaviour follows patterns.</b> Season and trend yes, panic no; hence reserves above the forecast.</p>
<p><b>2. Categories are right.</b> “Core” deposits became hot in 2023 when customers discovered money market funds.</p>
<p><b>3. The market lends.</b> To the healthy. Those who rely on borrowing lose it when they need it most.</p>
</div>`],
      ['re-net', '1. Net liquidity position', 'In minus out', T`
<viz vizNet>
<h3>Three strategies</h3>
<table class="t"><thead><tr><th>Strategy</th><th>Advantage</th><th>Disadvantage</th></tr></thead><tbody>
<tr><td>Asset liquidity (sell bills, bonds)</td><td>less dependent on creditors; suitable for small banks</td><td>forgone earnings, transaction costs, price losses, weaker balance sheet</td></tr>
<tr><td>Borrowed liquidity</td><td>only when needed; assets remain unchanged; the interest offered is a control lever</td><td>rates and availability uncertain; weak banks pay more and are watched</td></tr>
<tr><td>Balanced</td><td>expected needs from assets and credit lines, surprises by borrowing</td><td>requires planning</td></tr>
</tbody></table>
<p>Four guidelines: contact with all users of funds in the bank; know in advance when large customers will move; clear priorities; analyse needs continuously and avoid both surplus and deficit.</p>`],
      ['re-est', '2. Estimating needs', 'Four methods', T`
<h3>1. Sources and uses of funds</h3>
<viz vizTrend>
<p>Liquidity rises with deposits, falls with loans. Forecast = trend + seasonal + cyclical component.</p>
<h3>2. Structure of funds</h3>
<viz vizStr>
<p>Extended by probabilities: expected requirement = sum of scenario results times probabilities.</p>
<h3>3. Liquidity indicators</h3>
<table class="t"><thead><tr><th>Indicator</th><th>High value means</th></tr></thead><tbody>
<tr><td>cash position / assets; liquid securities / assets</td><td>more liquidity</td></tr>
<tr><td>net federal funds and repo position / assets</td><td>more liquidity</td></tr>
<tr><td>capacity ratio: net loans and leases / assets</td><td>less liquidity</td></tr>
<tr><td>pledged securities / total securities</td><td>less liquidity</td></tr>
<tr><td>hot money ratio: money market assets / volatile liabilities</td><td>more liquidity</td></tr>
<tr><td>brokered deposits / deposits</td><td>less stability</td></tr>
<tr><td>core deposits / assets</td><td>more stability</td></tr>
<tr><td>unused loan commitments / assets</td><td>greater need</td></tr>
</tbody></table>
<h3>4. Signals from the marketplace</h3>
<p>Confidence of the public, share price, premium on own CDs, losses from emergency sales, whether commitments to customers can be met, frequency of central bank credit.</p>`],
      ['re-res', '3. Reserves', 'Average over a period', T`
<p>The book describes the American system: requirements on transaction deposits (0, 3 and 10% by size), computed over 14 days, held about 30 days later for another 14 days (lagged reserve accounting), as a daily average.</p>
<viz vizRes>
<table class="t"><thead><tr><th></th><th>Today</th></tr></thead><tbody>
<tr><td>US</td><td>requirement reduced to <b>zero</b> in March 2020; the Fed pays interest on balances and steers rates with it</td></tr>
<tr><td>Euro area</td><td>1% of deposits and debt up to two years, average over about six weeks; no interest since September 2023</td></tr>
<tr><td>UK, Canada, Australia</td><td>no compulsory reserves</td></tr>
</tbody></table>
<p>The task of the desk remains: enough for payments and the LCR, not more. <b>Sweep accounts</b> move balances overnight into accounts without reserve requirements.</p>`],
      ['re-sou', '4. Sources', 'Speed, duration, price', T`
<viz vizCho>
<deal dealSou>
<p>Ten questions when choosing a source: immediacy of need; duration; access to the market; seasonal or cyclical; monetary policy; possibility of hedging; outlook for rates; shape of the yield curve; risk of the source and how it affects others’ opinion; regulations.</p>
<p>More: <a href="#/frm2lq/deposits">Pricing deposits</a>, <a href="#/frm2lq/nondeposit">Nondeposit liabilities</a>, <a href="#/frm2lq/investment">Investment portfolio</a>.</p>`],
      ['re-prac', 'In practice', 'One day at the money desk', T`
<ol class="steps">
<li><b>07:30</b><span class="who">money desk</span><p>Opening balance 610, target 550.</p></li>
<li><b>08:00</b><span class="who">branches and loans</span><p>Large payments reported: company draws 120.</p></li>
<li><b>09:00</b><span class="who">money desk</span><p>Forecast for the evening 430: 120 short.</p></li>
<li><b>09:30</b><span class="who">money desk</span><p>Compare: interbank 3.42%, repo 3.36%, bills sale 3.30% plus spread.</p></li>
<li><b>10:00</b><span class="who">money desk</span><p>Repo of 100 for a week, as the need will last.</p></li>
<li><b>15:00</b><span class="who">payments</span><p>Unexpected inflow of 45.</p></li>
<li><b>16:30</b><span class="who">money desk</span><p>Closing forecast 575; nothing else to do.</p></li>
<li><b>Next day</b><span class="who">treasury</span><p>Deviation from forecast recorded: 25.</p></li>
</ol>`],
    ],
    deals: { dealSou: { w: 740, h: 270, aria: 'Sources for covering a deficit', nodes: { A: { x: 110, y: 65, label: 'Own assets', sub: 'sell bills', kind: 'me', w: 140 }, D: { x: 375, y: 135, label: 'Deficit', sub: '120 million', kind: 'me', w: 140 }, B: { x: 110, y: 210, label: 'Other banks', sub: 'overnight, repo', kind: 'bank', w: 150 }, C: { x: 635, y: 65, label: 'Customers', sub: 'raise deposit rates', kind: 'mkt', w: 160 }, Z: { x: 635, y: 210, label: 'Central bank', sub: 'last resort', kind: 'bank', w: 140 } }, edges: [{ from: 'A', to: 'D', label: '', color: 'c1' }, { from: 'B', to: 'D', label: '', color: 'c1' }, { from: 'C', to: 'D', label: '', color: 'c1' }, { from: 'Z', to: 'D', label: '', color: 'c2', dash: true }], caption: 'Left: fast. Upper right: slow but lasting. A balanced bank keeps all four paths open and uses them occasionally, so that using one is not a signal.' } },
    viz: { vizNet, vizTrend, vizStr, vizRes, vizCho },
    qa: [
      ['What determines a bank’s net liquidity position?', 'Supplies are incoming deposits, revenues from services, loan repayments, asset sales and borrowings; demands are withdrawals, acceptable loan requests, repayment of borrowings, operating expenses, taxes and dividends. The difference is a surplus to be invested or a deficit to be financed. Demands have an immediate component and a longer-term one from season, cycle and trend.', ['supplies', 'demands', 'time']],
      ['Compare the strategies for liquidity management.', 'Asset liquidity management stores liquidity in marketable securities; it is safe but costs return and transaction fees. Borrowed liquidity obtains funds as needed at flexible prices; it is efficient but risky since cost and availability vary with market and reputation. Balanced management covers expected needs by assets and credit lines, unexpected ones by short-term borrowing.', ['asset', 'liability', 'balanced']],
      ['Describe methods of estimating liquidity needs.', 'Sources and uses forecast changes in deposits and loans from trend, seasonal and cyclical components. Structure of funds divides liabilities into hot, vulnerable and stable, applies reserve percentages and adds potential loan growth, possibly weighted by scenarios. Liquidity indicators compare ratios with own history and similar banks. Market signals show whether confidence exists.', ['forecast', 'categories', 'ratios', 'market']],
      ['How are legal reserves calculated, and why does the desk look at averages?', 'Required reserves are percentages of average reservable deposits in a computation period, to be held on average over a later maintenance period; vault cash counts. Deficits on some days can therefore be offset by surpluses on others, with weekends counting threefold. In the US the ratios have been zero since 2020, in the euro area 1% applies.', ['percentages', 'average', 'today']],
      ['Which factors influence the choice of a reserve source?', 'Immediacy and duration of need, access to the market, seasonality, monetary policy, hedging possibilities, interest outlook, yield curve, risk including reputation, and regulation. A deficit for hours is covered overnight or by the central bank, a permanent one by longer-term funds; cost is compared after collateral and transaction costs.', ['speed', 'duration', 'cost, risk', 'rules']],
    ],
    probs: [
      ['Net position (2 points)', 'Supplies: deposits 80, repayments 60, other 45. Demands: withdrawals 95, loans 110, other 30. Position?', [
        ['Result', T`$$185 - 235 = -50\ \text{million}$$`]]],
      ['Structure of funds (4 points)', 'Hot 40 (95%), vulnerable 60 (30%), stable 150 (15%); legal reserve 3% of each; loans 180, at most 195. Requirement?', [
        ['Hot', T`$$0.95\cdot 38.8 = 36.9$$`],
        ['Others', T`$$0.3\cdot 58.2 = 17.5;\quad 0.15\cdot 145.5 = 21.8$$`],
        ['Total', T`$$76.1 + 15 = 91.1$$`]]],
      ['Scenarios (3 points)', 'Best +60 (15%), probable +10 (60%), worst −80 (25%). Expected position? What should the manager do?', [
        ['Expected', T`$$9 + 6 - 20 = -5$$`],
        ['Reading', 'Prepare for −5 and have a plan for −80.']]],
      ['Average reserves (3 points)', 'Requirement 500 on average over 14 days. After ten days average 465, then three days 520. Last day?', [
        ['Result', T`$$7{,}000 - 4{,}650 - 1{,}560 = 790$$`]]],
      ['Cheapest source (3 points)', '50 million for 30 days. CD at 3.6% plus 0.10% insurance and handling; repo at 3.4%, for which bonds must be bought back into the pool costing 9,000. Which one (360 days)?', [
        ['CD', T`$$50\ \text{million}\cdot 0.037/12 = 154{,}167$$`],
        ['Repo', T`$$141{,}667 + 9{,}000 = 150{,}667$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Isar (assets 2,000 million): deposits 1,600, of which hot 200, vulnerable 400, stable 1,000. No legal reserves. Loans 1,300, possible 1,350. Liquid securities 300, of which 180 pledged. In December large companies withdraw 90 for taxes, as every year. The treasurer relies on overnight loans, since they are cheapest on average.</p>',
    mcq: [
      ['Case: liquidity requirement by the structure of funds approach (95, 30, 15%):', ['510 million', '460 million', '190 million', '650 million'], 0, '190 + 120 + 150 + 50.'],
      ['Case: liquid securities actually available:', ['120 million', '300 million', '180 million', '480 million'], 0, 'Pledged ones cannot be sold.'],
      ['Case: the December withdrawal is:', ['a seasonal component', 'a cyclical component', 'a trend', 'a crisis'], 0, 'It repeats annually and can be planned.'],
      ['Case: relying on overnight loans only is dangerous because:', ['availability and price change just when the bank needs them', 'they are illegal', 'they raise assets', 'they have to be repaid after a year'], 0, 'For a foreseeable or lasting need, a longer maturity fits.'],
      ['Which is a demand for liquidity?', ['Acceptable loan request', 'Loan repayment', 'New deposit', 'Sale of bonds'], 0, 'Money leaves the bank.'],
      ['Which indicator points to lower liquidity when high?', ['Net loans and leases / assets', 'Cash / assets', 'Core deposits / assets', 'Hot money ratio'], 0, 'Loans are among the least liquid assets.'],
      ['Balanced liquidity management covers unexpected needs by:', ['short-term borrowing', 'selling loans', 'reducing dividends', 'closing accounts'], 0, 'Expected needs are stored in assets or covered by prearranged lines.'],
      ['The customer relationship doctrine says that:', ['good loan requests should be met, borrowing if necessary', 'deposits come before loans', 'customers must hold shares', 'all loans must be secured'], 0, 'A relationship brings deposits and further business.'],
      ['A balance on Friday is so important because it:', ['counts for three days', 'counts double', 'is not counted', 'must be zero'], 0, 'The closing balance applies to Saturday and Sunday as well.'],
      ['The US reserve requirement since March 2020 is:', ['0%', '10%', '3%', '1%'], 0, 'In exams based on older texts, the historical percentages are still used.'],
      ['Which signal indicates weakening confidence?', ['The bank has to pay more on CDs than similar banks', 'Its share price rises', 'Loan demand rises', 'Central bank credit is not used'], 0, 'Risk premium demanded by the market.'],
      ['Sweep accounts:', ['move balances overnight into other accounts to reduce reserves', 'clean up overdue loans', 'are insured twice', 'increase required reserves'], 0, 'Transaction deposits subject to reserves decrease thereby.'],
    ],
    sum: {
      formulas: [['net position', T`$\text{supplies}-\text{demands}$`, ''], ['structure of funds', T`$\sum r_i(D_i-R_i)+(\text{max}-\text{loans})$`, ''], ['expected need', T`$\sum p_s L_s$`, 'scenarios'], ['remaining reserve', T`$n\bar R-\sum \text{balances}$`, 'last days']],
      mistakes: [['Pledged = liquid.', 'Not available.'], ['Daily requirement.', 'Average.'], ['Only the cheapest.', 'Speed and duration.'], ['Average scenario is enough.', 'Worst case too.']],
      terms: [['federal funds', 'balances lent between US banks'], ['CD', 'certificate of deposit'], ['vault cash', 'notes in the bank’s safe'], ['brokered deposits', 'placed through intermediaries'], ['maintenance period', 'period in which the average must be held']],
      goals: [['Net position, strategies', '<a href="#re-net">Part 1</a>, T1, T2, P1'], ['Estimation', '<a href="#re-est">Part 2</a>, T3, P2, P3'], ['Reserves', '<a href="#re-res">Part 3</a>, T4, P4'], ['Sources', '<a href="#re-sou">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/investment">The Investment Function</a>. Next: <a href="#/frm2lq/intraday">Intraday Liquidity Risk Management</a>.',
    },
    defs: { L: ['Net liquidity position', ''], r: ['Percentage held as a liquidity reserve', ''], D: ['Deposits of a category', ''], R: ['Legal reserves', ''], p: ['Probability of the scenario', ''], n: ['Days in the maintenance period', ''] },
    symbols: [['L_t', 'L'], ['L_s', 'L'], ['r_i', 'r'], ['D_i', 'D'], ['R_i', 'R'], [T`\bar R`, 'R'], ['p_s', 'p'], ['n', 'n']],
    terms: [['repo', 'Loan against securities in the form of sale and repurchase.'], ['money market funds', 'Funds investing in short-term debt.'], ['LCR', 'Liquidity coverage ratio.']],
  });
})();
