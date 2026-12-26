/* FRM Part II · Liquidity and Treasury Risk · Monitoring Liquidity
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizCls(root) {
    caseLab(root, 'Time and amount: certain or not?', 'Seen from today.', [
      ['Coupon of a fixed-rate bond issued by the bank itself', 0, 'Both certain', 'Deterministic in time and amount.'],
      ['Floating coupon in one year', 1, 'Time certain, amount uncertain', 'Depends on the index (credit aside).'],
      ['Payout of 1 million as soon as a barrier is hit', 2, 'Time uncertain, amount certain', 'One-touch option.'],
      ['Withdrawals from sight deposits', 3, 'Both uncertain', 'Behaviour of customers.'],
      ['Drawings on a credit line', 3, 'Both uncertain', 'A liquidity option of the customer.'],
    ], ['Both certain', 'Amount uncertain', 'Time uncertain', 'Both uncertain']);
  }

  function vizTs(root) {
    const f = frame(root, 'Term structure of cash flows', 'Assets: loans of 70 due in year 5, bond of 20 due in year 2. Funding: deposits, two-year bond of 30, equity. Interest left out.');
    const d = slider(f.ctr, { label: 'Deposits withdrawn per year (of 60)', min: 0, max: 30, step: 1, value: 6, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Loan prepayments per year', min: 0, max: 20, step: 1, value: 3, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cash today', min: 0, max: 30, step: 1, value: 10, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Liquidity generation capacity (repo, sales)', min: 0, max: 60, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      let dep = 60, loan = 70; const A = [], B = [[0, c.value]]; let cum = c.value; for (let t = 1; t <= 5; t++) { const w = Math.min(dep, d.value), q = t < 5 ? Math.min(loan, p.value) : loan; dep -= w; loan -= q; const x = q - w + (t === 2 ? 20 - 30 : 0); A.push(x); cum += x; B.push([t, cum]); } const lo = Math.min(...B.map(b => b[1])), hi = Math.max(...B.map(b => b[1] + g.value));
      draw(f.plot, { height: 200, x: { domain: [0, 5], label: 'Year', format: n0 }, y: { domain: [Math.min(0, lo) - 5, hi + 5], label: 'Cumulative', format: n0 }, legend: [{ label: 'cumulative cash flows', color: C2 }, { label: 'with generation capacity', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: B, color: C2, width: 3 }, { type: 'points', data: B, color: C2, r: 4 }, { type: 'line', data: B.map(b => [b[0], b[1] + g.value]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Lowest: <b>${n0(lo)}</b></span><span>${lo >= 0 ? 'Liquid without help' : lo + g.value >= 0 ? 'Only with measures' : '<b>Insolvent in spite of all measures</b>'}</span>`;
      explain(f.calc, [['Cash flows by year:', T`${A.map(x => F(x, 0)).join(';\\ ')}`], ['Every point must be non-negative, not just the end: a surplus in year 5 does not pay the bond in year 2.', null]]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'Cost of a liquidity option', 'The customer has a credit line of 100 for five years at a fixed spread. He draws it when borrowing elsewhere has become more expensive.');
    const k = slider(f.ctr, { label: 'Agreed spread (basis points)', min: 50, max: 500, step: 10, value: 150, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Customer’s market spread now', min: 50, max: 800, step: 10, value: 320, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Funding spread of the bank now', min: 0, max: 500, step: 10, value: 180, format: n0 }, upd);
    const t0 = slider(f.ctr, { label: 'Remaining years', min: 1, max: 5, step: 0.5, value: 3, format: n1 }, upd);
    function upd() {
      const X = s.value > k.value, u = Math.min(1, Math.max(0.15, 0.15 + (s.value - k.value) / 400)), a = u * 100 * t0.value * (k.value - b.value) / 1e4, fair = u * 100 * t0.value * (k.value - s.value) / 1e4;
      f.plot.innerHTML = bars([{ label: 'Drawn', off: 0, w: 100 * u, color: C1, text: p0(u) }, { label: 'Undrawn', off: 100 * u, w: 100 * (1 - u), color: MUTED, text: p0(1 - u) }]);
      f.out.innerHTML = `<span>Outflow: <b>${n0(100 * u)}</b></span><span>Result from funding: <b>${s2(a)}</b></span><span>Relative to a new loan at market terms: ${s2(fair)}</span>`;
      explain(f.calc, [['Drawing times years times difference between spread received and paid:', T`${F(100 * u, 0)}\cdot ${F(t0.value, 1)}\cdot\frac{${k.value} - ${b.value}}{10{,}000} = ${F(a, 2)}`], [X ? 'Two effects at the same time: money flows out (liquidity) and earns too little (profit). Unlike financial options, customers do not exercise optimally, which makes behaviour models necessary.' : 'The customer can borrow more cheaply elsewhere and draws only for convenience.', null]]);
    }
    upd();
  }

  function vizTra(root) {
    const f = frame(root, 'How do transactions change cash and available assets?', 'Bond worth 100, haircut in repo.');
    const h = slider(f.ctr, { label: 'Haircut', min: 0, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    let k = 0; const N = ['Buy bond', 'Repo (borrow cash)', 'Reverse repo', 'Lend bond', 'Borrow bond']; N.forEach((x, i) => button(f, x, () => { k = i; upd(); }));
    function upd() {
      const c = 100 * (1 - h.value), D = [[-100, 100, 'after maturity: +100', 'Money becomes a reserve that can be used later (with a discount).'], [c, -100, `at the end: ${s0(-c)} plus interest`, 'Capacity turned into cash; the bond is pledged.'], [-c, 100, `at the end: ${s0(c)} plus interest`, 'The bond received can be pledged on during the term.'], [0, -100, 'fee income', 'Ownership remains, availability does not.'], [0, 100, 'fee expense', 'Capacity without using cash: borrow bond, repo it.']];
      f.plot.innerHTML = table(['Transaction', 'Cash today', 'Available assets', 'Later'], N.map((x, i) => [x, s0(D[i][0]), s0(D[i][1]), D[i][2]]), [k]);
      f.out.innerHTML = `<span><b>${N[k]}</b>: ${D[k][3]}</span>`;
      explain(f.calc, [['Two books have to be kept: the term structure of cash flows and that of available assets (TSAA). Possession counts, not ownership.', null]]);
    }
    upd();
  }

  function vizCfar(root) {
    const f = frame(root, 'Cash flow at risk', 'Floating interest paid on 1,000 million; the rate follows a random walk with drift. Distribution over 5 years.');
    const s = slider(f.ctr, { label: 'Annual volatility of the rate (points)', min: 0.1, max: 2.5, step: 0.1, value: 0.9, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Confidence level', min: 0.9, max: 0.995, step: 0.005, value: 0.99, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Expected change per year (points)', min: -0.5, max: 0.5, step: 0.05, value: 0.1, format: s2 }, upd);
    function upd() {
      const z = tInv(a.value, 100000), T0 = [0, 1, 2, 3, 4, 5], e = t => 10 * (3 + m.value * t), w = t => 10 * z * s.value * Math.sqrt(t), hi = Math.max(...T0.map(t => e(t) + w(t))), lo = Math.min(0, ...T0.map(t => e(t) - w(t)));
      draw(f.plot, { height: 190, x: { domain: [0, 5], label: 'Year', format: n0 }, y: { domain: [lo - 2, hi + 5], label: 'Interest payment (million)', format: n0 }, legend: [{ label: 'expected', color: C1 }, { label: 'worst case', color: C2 }], series: [{ type: 'line', data: linspace(0, 5, 50).map(t => [t, e(t) + w(t)]), color: C2, width: 3 }, { type: 'line', data: linspace(0, 5, 50).map(t => [t, e(t) - w(t)]), color: MUTED, width: 2, dash: '6 4' }, { type: 'line', data: T0.map(t => [t, e(t)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Year 5: expected ${n1(e(5))}, at worst <b>${n1(e(5) + w(5))}</b></span><span>Cash flow at risk: <b>${n1(w(5))}</b></span>`;
      explain(f.calc, [['', T`cfaR_{${P(a.value, 1)}} = 1000\cdot ${F(z, 2)}\cdot ${F(s.value, 1)}\%\cdot\sqrt{5} = ${F(w(5), 1)}`], ['For liquidity, both tails matter in principle: too little inflow is as bad as too much outflow. A liquidity buffer is sized with the unfavourable side of the sum of all flows, not with the sum of the worst cases.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/monitoring', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 7',
    title: 'Monitoring Liquidity',
    lead: 'What does a bank know about its cash flows? The coupon on its own bond to the cent and the day. The next withdrawal of a saver not at all. In between lie loans repaid early and credit lines drawn when it hurts most. This chapter builds from all of them a single curve that answers one question: on which day will we run out of money, and what can we put against it?',
    tex: T`TSL(t) = \htmlClass{c-beta}{TSECCF(t)} + \htmlClass{c-prem}{TSLGC(t)} \ge 0`,
    legend: [['c-beta', 'expected cumulative cash flows'], ['c-prem', 'liquidity that can be generated']],
    story: [
      ['mo-typ', '<path d="M60 8 V56 M14 32 H106" stroke="currentColor" stroke-width="4"/><circle cx="36" cy="20" r="6" fill="currentColor"/><circle cx="84" cy="20" r="8" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="36" cy="45" r="8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M76 45 C80 36 88 54 94 44" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Cash flow types', 'Time and amount'],
      ['mo-opt', '<path d="M14 48 H56 L104 14" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M14 56 H108" stroke="currentColor" stroke-width="4"/>', 'Liquidity options', 'Rights of the customers'],
      ['mo-str', '<path d="M12 16 H28 V26 H46 V48 H64 V38 H82 V20 H108" fill="none" stroke="currentColor" stroke-width="6"/><path d="M12 42 H108" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="7 5"/>', 'Term structure', 'Never below zero'],
      ['mo-cfr', '<path d="M12 34 C40 32 70 18 108 8 M12 34 C40 36 70 48 108 58" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 34 H108" stroke="currentColor" stroke-width="5"/>', 'Cash flow at risk', 'Expected and worst'],
    ],
    secs: [
      ['mo-theory', '0. Theory', 'Liquidity risk needs its own language', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Deterministic</b><p>Known today.</p></div>
<div><b>Stochastic</b><p>Random in time, amount or both.</p></div>
<div><b>Quantitative liquidity risk</b><p>Danger of having less cash than needed.</p></div>
<div><b>Funding cost risk</b><p>Money available, but more expensive than planned.</p></div>
<div><b>TSECF, TSECCF</b><p>Term structure of expected (cumulated) cash flows.</p></div>
<div><b>LGC</b><p>Liquidity generation capacity: ability to raise additional cash.</p></div>
<div><b>TSAA</b><p>Term structure of available (unencumbered) assets.</p></div>
<div><b>cfaR</b><p>Cash flow at risk.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The maturity ladder, a table of payments by date, is as old as banking; the Medici kept one. What is new is that almost no line in it is certain any more, because bank products are full of customers’ rights. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two dimensions of risk</h3>
<p>Liquidity risk: the event that in future the bank receives less cash than expected. If it means that it cannot pay, it is a quantitative risk; if it has to pay more, a cost risk. From 2008 European banks experienced the second: funding spreads rose from 10 to over 300 basis points.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Behaviour can be modelled statistically.</b> For millions of small customers yes, for ten large ones no.</p>
<p><b>2. Expected values.</b> The average curve may be positive while bad cases are deep below zero.</p>
<p><b>3. Capacity remains.</b> Haircuts and prices belong to the scenario.</p>
</div>`],
      ['mo-typ', '1. Cash flow types', 'Time and amount', T`
<viz vizCls>
<table class="t"><thead><tr><th>Time \ amount</th><th>Certain</th><th>Uncertain</th></tr></thead><tbody>
<tr><td>Certain</td><td>fixed-rate bonds, amortisation of loans</td><td>indexed: floating coupons; contingent: options with a fixed date; credit-related</td></tr>
<tr><td>Uncertain</td><td>one-touch option, callable bond</td><td>behavioural: sight deposits, prepayments, credit lines; new business, renewals</td></tr>
</tbody></table>
<p>Credit risk makes all incoming flows somewhat uncertain; outgoing flows of the bank’s own obligations count as certain from its own point of view.</p>`],
      ['mo-opt', '2. Liquidity options', 'Rights of the customers', T`
<p><b>Liquidity option:</b> the right of a holder to receive cash from or give cash to the bank at predefined times and terms.</p>
<table class="t"><thead><tr><th>Option</th><th>Trigger</th><th>Effect on the bank</th></tr></thead><tbody>
<tr><td>Withdraw sight deposits</td><td>need, higher rates elsewhere, mistrust</td><td>outflow; replace cheap funds</td></tr>
<tr><td>Draw a credit line</td><td>own spread risen, crisis</td><td>outflow at too low a price</td></tr>
<tr><td>Prepay a mortgage</td><td>lower rates, moving house</td><td>inflow, reinvested at lower rates</td></tr>
</tbody></table>
<viz vizOpt>
<p>Difference from financial options: exercise is not always optimal, and besides profit it also affects liquidity. Therefore both effects need to be modelled and charged (<a href="#/frm2lq/ltp">transfer pricing</a>).</p>`],
      ['mo-str', '3. Term structure', 'Never below zero', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Cumulated cash flows</span>$$TSECCF(t) = \sum_{s\le t} cf_e(s)$$</div><div class="fcard"><span class="flabel">Expected liquidity</span>$$TSL_e = TSECCF + TSLGC$$</div></div>
<viz vizTs>
<h3>Sources of generation capacity</h3>
<deal dealLgc>
<table class="t"><thead><tr><th>Type</th><th>Examples</th></tr></thead><tbody>
<tr><td>Balance sheet expansion</td><td>new deposits, interbank loans, bonds, repo with received collateral</td></tr>
<tr><td>Balance sheet shrinkage (balance sheet liquidity)</td><td>selling available assets, repo of own bonds</td></tr>
<tr><td>Security-linked</td><td>sale and repo of eligible assets: reliable</td></tr>
<tr><td>Security-unlinked</td><td>unsecured loans: vanish in a crisis</td></tr>
</tbody></table>
<viz vizTra>`],
      ['mo-cfr', '4. Cash flow at risk', 'Expected and worst', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Positive and negative cash flow at risk</span>$$cfaR^+_\alpha = cf_\alpha - cf_e,\qquad cfaR^-_{1-\alpha} = cf_{1-\alpha} - cf_e$$</div></div>
<viz vizCfar>
<p>Beyond expected values: for each date the distribution of cash flows and their extreme percentiles. Their time series forms the term structure of cash flow at risk. Consequences: buffer against the unfavourable tail; maturity mismatch only up to a point where the worst curve plus capacity remains positive.</p>
<p>Next steps: <a href="#/frm2lq/stresstest">Liquidity stress testing</a>, <a href="#/frm2lq/reporting">Reporting</a>.</p>`],
      ['mo-prac', 'In practice', 'Building the liquidity ladder', T`
<ol class="steps">
<li><b>Contracts</b><span class="who">IT</span><p>2.3 million contracts with certain payments.</p></li>
<li><b>Behaviour</b><span class="who">models</span><p>Sight deposits: 78% stable core, half of it leaves in six years.</p></li>
<li><b>Prepayment</b><span class="who">models</span><p>6% a year, more if rates fall.</p></li>
<li><b>Lines</b><span class="who">models</span><p>Use 34% normally, 70% under stress.</p></li>
<li><b>Sum</b><span class="who">treasury</span><p>Cumulated: negative from month 7.</p></li>
<li><b>Capacity</b><span class="who">collateral desk</span><p>Free bonds 9.4 billion, after haircut 8.6.</p></li>
<li><b>Distribution</b><span class="who">risk</span><p>99% case: zero reached in month 11 even with capacity.</p></li>
<li><b>Decide</b><span class="who">committee</span><p>Issue 1.5 billion with a maturity of five years; horizon becomes 16 months.</p></li>
</ol>`],
    ],
    deals: { dealLgc: { w: 740, h: 180, aria: 'From cash flow to expected liquidity', nodes: { C: { x: 110, y: 80, label: 'Cash flows', sub: 'contract and behaviour', kind: 'mkt', w: 170 }, T: { x: 375, y: 80, label: 'Liquidity curve', sub: 'must stay above zero', kind: 'me', w: 180 }, G: { x: 640, y: 80, label: 'Capacity', sub: 'sale, repo, loans', kind: 'bank', w: 150 } }, edges: [{ from: 'C', to: 'T', label: '', color: 'c1' }, { from: 'G', to: 'T', label: '', color: 'c2' }], caption: 'Whatever is used on the right today is missing there tomorrow: a repoed bond lowers future capacity.' } },
    viz: { vizCls, vizTs, vizOpt, vizTra, vizCfar },
    qa: [
      ['Classify cash flows by certainty and give examples.', 'By time and amount, deterministic or stochastic: fixed coupons are certain in both; floating coupons have certain time and uncertain amount; one-touch options pay a certain amount at an uncertain time; withdrawals, prepayments and drawings are uncertain in both. Stochastic flows can be credit-related, indexed or contingent, behavioural, or come from new business.', ['four fields', 'reasons for uncertainty']],
      ['What are liquidity options, and how do they affect a bank?', 'Rights of customers to receive cash from or pay cash to the bank at predefined terms: withdrawing sight deposits, drawing credit lines, prepaying mortgages. Exercise changes cash flows and profit or loss, since replacement funds or reinvestment occur at market terms. Customers often do not exercise optimally, so statistical models are needed.', ['definition', 'examples', 'two effects']],
      ['Explain TSECF, TSECCF and the condition for solvency.', 'TSECF is the collection of expected positive and negative cash flows by date, TSECCF their cumulated sum including initial cash. If TSECCF is negative at some date, liquidity generation capacity must cover the gap; expected liquidity, the sum of both, must be non-negative at every date.', ['by date', 'cumulated', 'non-negative always']],
      ['What is liquidity generation capacity, and how do transactions influence it?', 'It is the ability to generate positive cash beyond contractual flows, by expanding the balance sheet through secured or unsecured borrowing or by selling assets. Purchase of a bond reduces cash and raises available assets; repo raises cash and removes the bond from available assets until its end; reverse repo and securities borrowing raise available assets temporarily; lending reduces them.', ['expansion, balance sheet liquidity', 'cash vs available assets']],
      ['What is cash flow at risk used for?', 'It is the difference between an extreme percentile of a cash flow and its expected value, positive or negative, for each date. It complements the expected term structure by the unfavourable tail, so that buffers and maturity mismatch can be set according to a confidence level, analogous to VaR.', ['percentile minus expected', 'both tails', 'buffer']],
    ],
    probs: [
      ['Ladder (4 points)', 'Cash 10. Annual withdrawals 6, prepayments 3; in year 2 a bond of 20 is received and one of 30 repaid. Cumulated position in years 1 to 4? Capacity required?', [
        ['Year 1', T`$$10 - 3 = 7$$`],
        ['Year 2', T`$$7 - 3 - 10 = -6$$`],
        ['Years 3, 4', T`$$-9;\ -12$$`],
        ['Need', T`$$12$$`]]],
      ['Repo (3 points)', '5 million bonds at price 99, accrued interest 1, haircut 10%, repo rate 4% for three months. Cash today and in three months?', [
        ['Today', T`$$5\cdot 1.00\cdot 0.9 = 4.50\ \text{million}$$`],
        ['Later', T`$$-4.50\cdot (1 + 0.04/4) = -4.545$$`]]],
      ['Credit line (3 points)', 'Line 100, use rises from 20 to 70% when the customer’s spread rises from 150 to 350 basis points. The bank finances itself at 200 above the base rate, agreed spread 150, remaining three years. Outflow and annual loss?', [
        ['Outflow', T`$$50$$`],
        ['Annually', T`$$70\cdot (1.5\% - 2.0\%) = -0.35$$`],
        ['Three years', T`$$-1.05$$`]]],
      ['Cash flow at risk (3 points)', 'Interest on 1,000 million; volatility of the rate 0.9 points a year; 99% (2.326); in 4 years. cfaR?', [
        ['Deviation', T`$$0.9\cdot 2 = 1.8\ \text{points}$$`],
        ['cfaR', T`$$1000\cdot 2.326\cdot 1.8\% = 41.9\ \text{million}$$`]]],
      ['Portfolio of flows (3 points)', 'Withdrawals: expected 100, standard deviation 20. Drawings: expected 50, standard deviation 15. Correlation 0.3. Buffer for 99% (including the expected amount)?', [
        ['Deviation', T`$$\sqrt{400 + 225 + 180} = 28.4$$`],
        ['Buffer', T`$$150 + 2.326\cdot 28.4 = 216$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Lyra: cash 5, free government bonds 40 (haircut 5%), of which 25 have been lent to a dealer for a year. Expected cumulated cash flows including cash: +3 after three months, −12 after six, −28 after nine, +15 after twelve months. In addition unused interbank lines of 30. Large companies have credit lines of 60, now 25% used.</p>',
    mcq: [
      ['Case: security-linked capacity available today:', ['14.25', '38', '40', '23.75'], 0, 'Only 15 of the bonds are available: 15 × 0.95.'],
      ['Case: relying only on this, the bank is without cash:', ['by month nine', 'by month three', 'never', 'only after a year'], 0, '14.25 − 12 is still positive, 14.25 − 28 is not.'],
      ['Case: the interbank lines should be regarded as:', ['unreliable in a crisis, as unsecured capacity', 'equal to cash', 'an asset', 'available assets'], 0, 'Lenders withdraw them just when needed.'],
      ['Case: the +15 after twelve months:', ['does not help against the gap in month nine', 'covers all gaps', 'proves solvency at any time', 'is a stochastic option'], 0, 'The condition applies at every date.'],
      ['Which cash flow is certain in time but not in amount?', ['Floating-rate coupon', 'Fixed coupon', 'Drawing on a credit line', 'Withdrawal of a sight deposit'], 0, 'It is indexed to a reference rate.'],
      ['Which is a liquidity option of the customer?', ['Prepayment of a mortgage', 'Fixed coupon of the bank’s bond', 'The bank’s dividend', 'Tax payment'], 0, 'The customer may give cash to the bank at predefined terms.'],
      ['Customers usually draw credit lines when:', ['their own funding elsewhere has become expensive', 'they have too much cash', 'rates are negative', 'the bank asks them to'], 0, 'Unfavourable for the bank: outflow and too low a spread.'],
      ['Funding cost risk means:', ['money is available, but at higher cost than expected', 'no money can be obtained', 'customers do not repay', 'exchange rates change'], 0, 'The lack of money itself is the quantitative risk.'],
      ['A repo of an own bond has the following effect:', ['cash rises, available assets fall until the end', 'cash falls, assets rise', 'both rise', 'none'], 0, 'At the end the relation reverses.'],
      ['Borrowing a bond (without cash):', ['raises available assets for the time being', 'raises cash directly', 'reduces assets', 'is the same as buying'], 0, 'The bond can then be repoed: collateral transformation.'],
      ['TSECCF differs from TSECF in that it:', ['cumulates the cash flows up to each date', 'contains only positive flows', 'ignores options', 'contains worst cases'], 0, 'It shows the level of cash rather than its changes.'],
      ['Cash flow at risk at 99% is:', ['the distance between the 99% percentile and the expected cash flow', 'the expected cash flow', 'the sum of all cash flows', '1% of the cash flow'], 0, 'Analogous to unexpected loss.'],
    ],
    sum: {
      formulas: [['cumulated', T`$TSECCF(t)=\sum_{s\le t}cf_e(s)$`, 'including cash'], ['liquidity', T`$TSL=TSECCF+TSLGC\ge0$`, 'every date'], ['cash flow at risk', T`$cf_\alpha-cf_e$`, ''], ['repo', T`$N\cdot P(1-h)$`, 'cash today']],
      mistakes: [['Only the end counts.', 'Every date.'], ['Own = available.', 'Unencumbered.'], ['Contract = cash flow.', 'Behaviour.'], ['Sum of worst cases.', 'Joint distribution.']],
      terms: [['BSL', 'balance sheet liquidity'], ['reverse repo', 'lending cash against securities'], ['one-touch option', 'pays when a barrier is hit'], ['prepayment', 'early repayment'], ['encumbered', 'pledged']],
      goals: [['Types of cash flows', '<a href="#mo-typ">Part 1</a>, T1'], ['Liquidity options', '<a href="#mo-opt">Part 2</a>, T2, P3'], ['Term structure, transactions', '<a href="#mo-str">Part 3</a>, T3, T4, P1, P2'], ['Cash flow at risk', '<a href="#mo-cfr">Part 4</a>, T5, P4, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/intraday">Intraday Liquidity Risk Management</a>. Next: <a href="#/frm2lq/dealer">The Failure Mechanics of Dealer Banks</a>.',
    },
    defs: { L: ['Term structure of expected liquidity', ''], C: ['Term structure of expected cumulated cash flows', ''], G: ['Term structure of liquidity generation capacity', ''], c: ['Expected cash flow', ''], q: ['Percentile of the cash flow', ''], a: ['Confidence level', ''], R: ['Cash flow at risk', ''], N: ['Nominal amount of the bond', ''], P: ['Price including accrued interest', ''], h: ['Haircut', ''] },
    symbols: [['TSECCF', 'C'], ['TSLGC', 'G'], ['TSL_e', 'L'], ['TSL', 'L'], ['cfaR', 'R'], ['cf_e', 'c'], [T`cf_\alpha`, 'q'], [T`cf_{1-\alpha}`, 'q'], [T`\alpha`, 'a'], ['N', 'N'], ['P', 'P'], ['h', 'h']],
    terms: [['sight deposits', 'Deposits payable at any time.'], ['amortisation', 'Repayment in instalments.'], ['eligible assets', 'Accepted as collateral by the central bank.']],
  });
})();
