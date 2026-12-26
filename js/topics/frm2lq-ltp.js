/* FRM Part II · Liquidity and Treasury Risk · Liquidity Transfer Pricing
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const curve = t => 0.0002 + 0.0024 * Math.sqrt(t);

  function vizApp(root) {
    const f = frame(root, 'Three ways of charging a loan', 'Liquidity premium of the bank over the swap curve, by maturity. Loan of one million.');
    const t0 = slider(f.ctr, { label: 'Maturity of the loan (years)', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Level of premiums (1 = calm, 5 = crisis)', min: 0.2, max: 6, step: 0.1, value: 1, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Average cost from books (bp)', min: 0, max: 100, step: 1, value: 25, format: n0 }, upd);
    function upd() {
      const c = t => k.value * curve(t) * 1e4;
      draw(f.plot, { height: 200, x: { domain: [0, 10], label: 'Maturity (years)', format: n0 }, y: { domain: [0, Math.max(c(10), a.value) * 1.1 + 1], label: 'Charge (bp a year)', format: n0 }, legend: [{ label: 'matched maturity', color: C1 }, { label: 'average cost', color: C4 }, { label: 'zero cost', color: C2 }], series: [{ type: 'line', data: linspace(0.05, 10, 60).map(t => [t, c(t)]), color: C1, width: 3 }, { type: 'hline', value: a.value, color: C4 }, { type: 'line', data: [[0, 0], [10, 0]], color: C2, width: 3 }, { type: 'points', data: [[t0.value, c(t0.value)]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Charge a year: zero <b>0</b></span><span>average <b>${n0(100 * a.value)}</b></span><span>matched maturity <b>${n0(100 * c(t0.value))}</b></span>`;
      explain(f.calc, [['', T`1{,}000{,}000\cdot ${F(c(t0.value), 1)}\ \text{bp} = ${F(100 * c(t0.value), 0)}`], ['Where the average line lies above the curve, short loans are too expensive; below it long ones are too cheap. That is the incentive to lend long.', null]]);
    }
    upd();
  }

  function vizInc(root) {
    const f = frame(root, 'What business units do then', 'Two loans: one year (margin 40 bp) and ten years (margin 75 bp) before the liquidity charge.');
    let m = 0; const N = ['Zero cost', 'Average cost', 'Matched maturity']; N.forEach((x, i) => button(f, x, () => { m = i; upd(); }));
    const k = slider(f.ctr, { label: 'Level of liquidity premiums', min: 0.5, max: 4, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const c = t => k.value * curve(t) * 1e4, A = 0.5 * c(1) + 0.5 * c(10), ch = [[0, 0], [A, A], [c(1), c(10)]][m], P0 = [40 - ch[0], 75 - ch[1]], R = [40 - c(1), 75 - c(10)], w = P0[1] > P0[0] ? 1 : 0;
      f.plot.innerHTML = table(['Loan', 'Margin', 'Charge', 'Reported profit', 'True profit'], [['1 year', '40', n0(ch[0]), s0(P0[0]), s0(R[0])], ['10 years', '75', n0(ch[1]), s0(P0[1]), s0(R[1])]], [w]);
      f.out.innerHTML = `<span>The unit prefers <b>${w ? 'ten years' : 'one year'}</b></span><span>For the bank <b>${R[1] > R[0] ? 'ten years' : 'one year'}</b> would be better</span><span>${w === (R[1] > R[0] ? 1 : 0) ? 'Consistent' : '<b>Incentive against the bank</b>'}</span>`;
      explain(f.calc, [['Basis points a year.', T`c(1) = ${F(c(1), 0)},\quad c(10) = ${F(c(10), 0)},\quad \text{average } ${F(A, 0)}`], ['The difference between reported and true profit is paid by treasury, that is by nobody visible.', null]]);
    }
    upd();
  }

  function vizAmo(root) {
    const f = frame(root, 'Charge for an amortising loan', 'Repaid in equal instalments; each instalment is financed to its own maturity.');
    const n = slider(f.ctr, { label: 'Maturity (years)', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Level of liquidity premiums', min: 0.5, max: 4, step: 0.1, value: 1, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'Annual prepayment', min: 0, max: 0.3, step: 0.01, value: 0, format: p0 }, upd);
    function upd() {
      const c = t => k.value * curve(t) * 1e4; let B = 1; const Q = []; for (let i = 1; i <= n.value; i++) { const s = 1 - i / n.value, b = Math.max(0, s * (1 - e.value) ** i); Q.push(B - b); B = b; }
      const w = Q.reduce((a, q, i) => a + q * (i + 1), 0), r = Q.reduce((a, q, i) => a + q * (i + 1) * c(i + 1), 0) / w;
      f.plot.innerHTML = table(['Year', 'Repayment', 'Premium (bp)', 'Weight × year'], Q.map((q, i) => [String(i + 1), p1(q), n1(c(i + 1)), n2(q * (i + 1))]).concat([['Loan', '100%', `<b>${n1(r)}</b>`, n2(w)]]), [Q.length]);
      f.out.innerHTML = `<span>Average life <b>${n2(w)}</b> years</span><span>Charge <b>${n1(r)} bp</b> instead of ${n1(c(n.value))} for a bullet loan</span>`;
      explain(f.calc, [['', T`\frac{\sum_i q_i\,t_i\,c(t_i)}{\sum_i q_i\,t_i} = ${F(r, 1)}`], ['Simplified in practice: read the premium at the average life.', T`c(${F(w, 1)}) = ${F(c(w), 1)}`]]);
    }
    upd();
  }

  function vizCon(root) {
    const f = frame(root, 'Price of contingent liquidity', 'Credit line of a company. The bank holds a liquidity cushion for possible drawings.');
    const L = slider(f.ctr, { label: 'Limit (million)', min: 1, max: 100, step: 1, value: 10, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Already drawn (million)', min: 0, max: 100, step: 1, value: 4, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Probability of drawing the rest (stress)', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost of the cushion (funding less yield, bp)', min: 0, max: 150, step: 1, value: 18, format: n0 }, upd);
    function upd() {
      const r = Math.max(0, L.value - u.value), K = r * q.value, x = K * c.value / 1e4;
      f.plot.innerHTML = bars([{ label: 'Drawn', off: 0, w: 100 * Math.min(u.value, L.value) / L.value, color: MUTED, text: n1(Math.min(u.value, L.value)) }, { label: 'Expected in stress', off: 100 * Math.min(u.value, L.value) / L.value, w: 100 * K / L.value, color: C2, text: n1(K) }, { label: 'Remaining', off: 100 * (Math.min(u.value, L.value) + K) / L.value, w: 100 * (r - K) / L.value, color: C1, text: n1(r - K) }]);
      f.out.innerHTML = `<span>Cushion <b>${n2(K)}</b> million</span><span>Charge a year <b>${n0(x * 1e6)}</b></span><span>${r > 0 ? `= ${n1(q.value * c.value)} bp on the undrawn amount` : ''}</span>`;
      explain(f.calc, [['', T`(${L.value} - ${Math.min(u.value, L.value)})\cdot ${F(q.value, 2)}\cdot ${c.value}\ \text{bp} = ${F(x * 1e6, 0)}`], ['Even if nobody ever draws: the insurance has a price, and those who offer it should see it.', null]]);
    }
    upd();
  }

  function vizGov(root) {
    caseLab(root, 'Weakness of the transfer pricing process', 'Findings from an examination.', [
      ['Traders finance bonds with overnight funds at the overnight rate and hold them for years.', 0, 'Wrong maturity', 'Charge by expected holding period, not by contract.'],
      ['Subsidiaries raise funds on their own; group treasury learns of it at the end of the month.', 1, 'Decentralised funding', 'Internal arbitrage and no overview.'],
      ['Branch managers receive a bonus on loans before liquidity cost.', 2, 'Remuneration not linked', 'The best transfer price is useless if nobody feels it.'],
      ['The system knows only the total of all deposits.', 3, 'Data not granular', 'Then only averages are possible.'],
      ['Treasury keeps the excess and reports a record profit.', 4, 'Treasury as a profit centre', 'It should pass on costs, not earn from them.'],
    ], ['Maturity', 'Central funding', 'Incentives', 'Information system', 'Role of treasury']);
  }

  KT.chapter({
    id: 'frm2lq/ltp', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 15',
    title: 'Liquidity Transfer Pricing',
    lead: 'For years, the bond trader was the star of the bank: 2 billion in super-safe securities, a small margin, no visible cost. In 2008 it was found that the liquidity for this had been free of charge, because nobody had sent the trader an invoice. Transfer pricing is this invoice. It shows what a loan really costs, and rewards the branch that has collected loyal deposits.',
    tex: T`\text{charge} = \htmlClass{c-beta}{N}\cdot \htmlClass{c-prem}{c(\text{maturity})}`,
    legend: [['c-beta', 'amount'], ['c-prem', 'liquidity premium of the same maturity']],
    story: [
      ['lt-zer', '<path d="M60 8 V56 M42 20 C42 10 78 10 78 20 C78 32 42 30 42 44 C42 54 78 54 78 44" fill="none" stroke="currentColor" stroke-width="6"/><path d="M24 58 L96 6" stroke="var(--hero-accent)" stroke-width="6"/>', 'Zero cost', 'Liquidity as a free good'],
      ['lt-avg', '<path d="M14 32 H106" stroke="var(--hero-accent)" stroke-width="7"/><circle cx="28" cy="16" r="5" fill="currentColor"/><circle cx="50" cy="46" r="5" fill="currentColor"/><circle cx="72" cy="18" r="5" fill="currentColor"/><circle cx="94" cy="50" r="5" fill="currentColor"/>', 'Average cost', 'The same for all'],
      ['lt-mat', '<path d="M12 54 C30 34 60 20 108 12" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M36 58 V34 M66 58 V22 M96 58 V14" stroke="currentColor" stroke-width="5"/>', 'Matched maturity', 'Each term its own price'],
      ['lt-con', '<path d="M20 44 C20 18 100 18 100 44 Z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 24 V54 C60 62 48 62 48 54" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Contingent liquidity', 'The umbrella costs too'],
    ],
    secs: [
      ['lt-theory', '0. Theory', 'An internal market', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Liquidity transfer pricing (LTP)</b><p>Attributes costs, benefits and risks of liquidity to business units.</p></div>
<div><b>Funds transfer pricing (FTP)</b><p>Wider term: also includes interest rate risk.</p></div>
<div><b>Funding centre</b><p>Treasury; buys and sells funds internally.</p></div>
<div><b>Term liquidity premium</b><p>Bank’s borrowing cost above the swap curve.</p></div>
<div><b>User and provider of funds</b><p>Loans use, deposits provide.</p></div>
<div><b>Behavioural maturity</b><p>Actual instead of contractual duration.</p></div>
<div><b>Liquidity cushion</b><p>Reserve of liquid assets for emergencies.</p></div>
<div><b>LMIS</b><p>Liquidity management information system.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>A survey by supervisors among large banks after 2007 revealed: many had no written policy; several charged nothing at all; those with large trading businesses knew least about it. The Basel principles of 2008 made transfer pricing a duty. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: whoever causes cost should see it</h3>
<p>A long-term loan forces the bank to borrow for a long time. If the lending unit does not see that price, it lends too much for too long, and calls the difference its profit.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. There is a curve of the bank’s own funding cost.</b> In 2008 there was hardly any issue at any price; the curve must then be estimated.</p>
<p><b>2. Behaviour is known.</b> A mortgage for 25 years lives on average 7; a sight deposit years.</p>
<p><b>3. Units react to prices.</b> Only if the charge enters profit and bonuses.</p>
</div>`],
      ['lt-zer', '1. Zero cost', 'Liquidity as a free good', T`
<p>Some banks before 2007 charged nothing: funds were plentiful and long-term funding only a few basis points dearer than short-term. Consequences:</p>
<ul><li>long-term, illiquid assets seem profitable (CDO tranches rated AAA financed overnight);</li><li>deposits receive no credit: branches do not try to win them;</li><li>treasury bears losses it cannot influence;</li><li>bonuses for profits that do not exist.</li></ul>
<viz vizInc>`],
      ['lt-avg', '2. Average cost', 'The same for all', T`
<viz vizApp>
<table class="t"><thead><tr><th>Approach</th><th>How</th><th>Advantage</th><th>Disadvantage</th></tr></thead><tbody>
<tr><td>Zero cost</td><td>no charge</td><td>none</td><td>rewards maturity transformation</td></tr>
<tr><td>Pooled average</td><td>one rate for all assets and deposits</td><td>simple</td><td>no maturity, old prices; short subsidise long loans</td></tr>
<tr><td>Separate average</td><td>one rate for users, one for providers</td><td>slightly better</td><td>the same basic faults</td></tr>
<tr><td>Matched-maturity marginal cost</td><td>by maturity, at current market prices</td><td>correct incentives</td><td>needs data and a curve</td></tr>
</tbody></table>`],
      ['lt-mat', '3. Matched maturity', 'Each term its own price', T`
<p>The curve: yields of the bank’s own bonds, converted by swaps to a floating rate. The spread above the reference rate is the <b>term liquidity premium</b> (it also contains the bank’s credit risk). Swap curves are the usual base, since changes in government yields would include other effects.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Bullet loan</span>$$\text{charge} = N\,c(T)$$</div>
<div class="fcard"><span class="flabel">Amortising loan</span>$$\bar c = \frac{\sum_i q_i t_i\,c(t_i)}{\sum_i q_i t_i}$$</div>
</div>
<viz vizAmo>
<table class="t"><thead><tr><th>Product</th><th>Maturity to be used</th></tr></thead><tbody>
<tr><td>Bullet loan, term deposit</td><td>contractual (term deposit less early withdrawals)</td></tr>
<tr><td>Amortising loan</td><td>each payment, or average life</td></tr>
<tr><td>Mortgage with prepayment</td><td>behavioural: average life of the portfolio</td></tr>
<tr><td>Revolving loans, credit cards</td><td>stable part long, variable part short</td></tr>
<tr><td>Sight deposits</td><td>credit by stability: insured, loyal ones as medium-term; large volatile ones almost none</td></tr>
<tr><td>Trading positions</td><td>expected holding period; funding with haircuts: secured part at repo cost, haircut at unsecured cost</td></tr>
</tbody></table>
<deal dealLtp>`],
      ['lt-con', '4. Contingent liquidity', 'The umbrella costs too', T`
<viz vizCon>
<p>The liquidity cushion costs money because safe securities yield less than its funding. This cost belongs to those who cause it: credit lines, volatile deposits, derivatives with collateral triggers, securitisation vehicles. The probability of drawing is derived from the <a href="#/frm2lq/stresstest">stress test</a>.</p>
<h3>Governance</h3>
<viz vizGov>
<ol><li>written policy approved by the board;</li><li>central funding centre; subsidiaries not on their own;</li><li>independent control by risk and finance; treasury not a profit centre;</li><li>trading book included, limits on illiquid positions and holding periods;</li><li>information system: detailed, daily;</li><li>remuneration on a risk-adjusted basis after liquidity cost;</li><li>regular recalibration of assumptions.</li></ol>
<p>Difficulties: data in many systems, resistance by losers, estimates of behaviour, competition (“our rival charges less”), and in crises jumps in the curve that would end all lending: hence some banks smooth, openly and with limits.</p>`],
      ['lt-prac', 'In practice', 'One loan, one deposit', T`
<ol class="steps">
<li><b>Loan</b><span class="who">branch</span><p>One million, five years, bullet, customer rate 4.90% fixed.</p></li>
<li><b>Swap</b><span class="who">treasury</span><p>Five-year swap rate 3.10%.</p></li>
<li><b>Premium</b><span class="who">treasury</span><p>Bank’s five-year bonds: 56 basis points above it.</p></li>
<li><b>Transfer price</b><span class="who">treasury</span><p>3.66%.</p></li>
<li><b>Margin</b><span class="who">finance</span><p>1.24% for credit risk, costs, capital and profit.</p></li>
<li><b>Deposit</b><span class="who">branch</span><p>Savings at 1.0%, behavioural maturity of three years: credited 3.05 + 0.44 = 3.49%.</p></li>
<li><b>Credit line</b><span class="who">finance</span><p>Undrawn 6 million: charged 10.8 bp.</p></li>
<li><b>Bonus</b><span class="who">HR</span><p>On the contribution after all these prices.</p></li>
</ol>`],
    ],
    deals: { dealLtp: { w: 740, h: 180, aria: 'Transfer prices through treasury', nodes: { D: { x: 110, y: 80, label: 'Deposit branch', sub: 'provides funds', kind: 'me', w: 150 }, T: { x: 370, y: 80, label: 'Treasury', sub: 'funding centre', kind: 'bank', w: 140 }, L: { x: 630, y: 80, label: 'Lending unit', sub: 'uses funds', kind: 'me', w: 150 } }, edges: [{ from: 'T', to: 'D', label: 'credit', color: 'c1' }, { from: 'L', to: 'T', label: 'charge', color: 'c2' }], caption: 'Both prices are read from the same curve, each at its own maturity. The difference remains in treasury, which bears and hedges the mismatch.' } },
    viz: { vizApp, vizInc, vizAmo, vizCon, vizGov },
    qa: [
      ['What is liquidity transfer pricing, and what is good governance of it?', 'LTP attributes costs, benefits and risks of liquidity to the businesses and products causing them. Good governance requires a written policy, centralised funding, independent oversight, inclusion of trading activities, adequate information systems with granular data, treasury that is not a profit centre, and remuneration based on risk-adjusted profits after liquidity costs.', ['definition', 'central funding', 'information, remuneration']],
      ['Which problems arise when implementing it?', 'Fragmented systems do not deliver data by transaction; the bank’s funding curve is hard to observe in illiquid markets; behavioural maturities are estimates; business units resist; decentralised funding encourages arbitrage; and competitors may not charge. Implementation takes years and requires support from top management.', ['data', 'curve, behaviour', 'resistance']],
      ['Compare zero-cost, average-cost and matched-maturity approaches.', 'Zero cost treats liquidity as free and favours long illiquid assets. Average cost charges the same rate for all maturities and is based on historical prices, so short loans subsidise long ones and price signals lag. Matched-maturity marginal cost uses the current premium for each term, giving correct incentives and insulating units from mismatch, but needs a curve and data.', ['incentives', 'historical vs marginal', 'subsidy']],
      ['How is a charge for amortising loans and mortgages determined?', 'Each repayment is financed to its own maturity; the charge is the weighted average of premiums, or in simplified form the premium at the average life. For mortgages, prepayments shorten the contractual term, so behavioural maturity from portfolio data is used and regularly checked.', ['weighted average', 'behavioural maturity']],
      ['How is contingent liquidity priced?', 'The bank holds a cushion for possible drawings on lines, withdrawals and collateral calls. Its net cost is funding cost less yield. The charge equals undrawn limit times drawdown probability in stress times cost of the cushion. It is paid by the unit granting the commitment, whether or not it is used.', ['cushion', 'formula', 'causer pays']],
    ],
    probs: [
      ['Matched maturity (3 points)', 'Premiums: 1 year 26 bp, 5 years 56, 10 years 78. Charge per year on one million each? With an average of 52 bp?', [
        ['Matched', T`$$2{,}600;\ 5{,}600;\ 7{,}800$$`],
        ['Average', T`$$5{,}200\ \text{each}$$`],
        ['Error', T`$$+2{,}600;\ -400;\ -2{,}600$$`]]],
      ['Amortising loan (3 points)', 'Two years, half repaid each year; premiums 26 and 36 bp. Charge?', [
        ['Weights', T`$$0.5\cdot 1 = 0.5;\quad 0.5\cdot 2 = 1$$`],
        ['Rate', T`$$\frac{0.5\cdot 26 + 1\cdot 36}{1.5} = 32.7\ \text{bp}$$`]]],
      ['Contingent liquidity (2 points)', 'Limit 10 million, drawn 4, drawdown probability 60%, cushion costs 18 bp. Annual charge?', [
        ['Result', T`$$6\cdot 0.6\cdot 0.0018 = 6{,}480$$`]]],
      ['Trading position (3 points)', 'Bonds of 50 million, repo with a haircut of 10% at reference +5 bp; haircut unsecured at +60 bp. Average premium?', [
        ['Result', T`$$0.9\cdot 5 + 0.1\cdot 60 = 10.5\ \text{bp}$$`]]],
      ['Loan and deposit (3 points)', 'Loan 4.90%, five-year swap 3.10%, premium 0.56%. Savings 1.0%, three-year swap 3.05%, premium 0.44%. Margins of both units and result of treasury?', [
        ['Loan', T`$$1.24\%$$`],
        ['Deposit', T`$$3.49 - 1.00 = 2.49\%$$`],
        ['Treasury', T`$$3.66 - 3.49 = 0.17\%\quad\text{(sum 3.90)}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Zenith charges all units 15 basis points for liquidity, the average of the last three years. Its own five-year bonds are now trading at 120 above swap, one-year funds at 55. The property unit grants seven-year loans with a margin of 90 “after funding”. The savings unit complains that it is credited only 15 basis points. Credit lines of 4 billion are undrawn; no charge is made for them. A trading desk holds structured bonds for over a year, but reports “overnight funding”.</p>',
    mcq: [
      ['Case: the property unit’s reported margin of 90 is:', ['in truth negative, because premiums of 120 or more replace 15', '75', 'exactly right', '105'], 0, '90 + 15 − at least 120 is below zero.'],
      ['Case: the savings unit’s complaint is:', ['justified: stable deposits replace expensive term funding', 'unfounded, because deposits cost nothing', 'a matter of tax', 'irrelevant to LTP'], 0, 'With matched maturity they would be credited several times as much.'],
      ['Case: for the lines a charge should be made according to:', ['undrawn amount, drawdown probability in stress and cost of the cushion', 'interest income', 'number of customers', 'nothing, as long as they are not drawn'], 0, 'The cushion costs money even without drawing.'],
      ['Case: the trading desk should be charged according to:', ['expected holding period of over a year', 'overnight rate', 'rating of the bonds', 'average of all desks'], 0, 'Precisely this mistake fed the accumulation of CDOs before 2007.'],
      ['The average cost approach leads in particular to:', ['long loans being subsidised by short ones', 'too few long loans', 'correct prices', 'higher deposits'], 0, 'All pay the same rate, whatever the maturity.'],
      ['The matched-maturity approach uses:', ['current marginal cost at the maturity of the transaction', 'historical cost', 'the central bank rate for all', 'competitors’ customer rates'], 0, 'So new business sees the price of today.'],
      ['Under a zero-cost approach during good times one finds:', ['growth of long-term illiquid assets', 'growth of deposits', 'falling bonuses', 'higher liquidity cushions'], 0, 'Costs are not visible to those deciding.'],
      ['Why are deposits given a credit?', ['They provide liquidity and save market funding', 'To raise interest expense', 'Because of insurance', 'They are assets'], 0, 'The benefit belongs to the unit that obtains them.'],
      ['Which maturity is suitable for a mortgage portfolio with prepayments?', ['Behavioural average life', 'Contract term of 30 years', 'One day', 'Time to next rate change'], 0, 'Repricing concerns interest rate risk, not liquidity.'],
      ['Treasury should not be a profit centre because:', ['it would then set prices in its own favour', 'it makes no transactions', 'supervisors prohibit profits', 'it has no staff'], 0, 'Its role is to pass on costs and manage mismatch.'],
      ['The usual base curve for calculating liquidity premiums is:', ['swap curve', 'government bonds', 'inflation curve', 'share index'], 0, 'It largely removes interest rate risk from the bank’s own bond yields.'],
      ['The annual contingent liquidity charge on 6 million undrawn, 60%, 18 bp:', ['6,480', '10,800', '64,800', '4,320'], 0, '6 million × 0.6 × 0.0018.'],
    ],
    sum: {
      formulas: [['bullet loan', T`$N\,c(T)$`, 'per year'], ['amortising', T`$\frac{\sum q_i t_i c(t_i)}{\sum q_i t_i}$`, ''], ['contingent', T`$(L-U)\,p\,c_B$`, ''], ['with haircut', T`$(1-h)c_{repo}+h\,c_{uns}$`, '']],
      mistakes: [['Liquidity is free.', 'Rarely, and never long.'], ['Repricing = liquidity maturity.', 'Two different ones.'], ['Undrawn = no cost.', 'Cushion.'], ['Price without bonus.', 'No effect.']],
      terms: [['internal arbitrage', 'using differences between internal prices'], ['bullet', 'repaid in one sum'], ['average life', 'average time to repayment'], ['CDO', 'collateralised debt obligation'], ['smoothing', 'evening out fluctuations']],
      goals: [['Process, governance', '<a href="#lt-con">Part 4</a>, T1'], ['Challenges', '<a href="#lt-con">Part 4</a>, T2'], ['Approaches', '<a href="#lt-zer">Parts 1</a> to <a href="#lt-mat">3</a>, T3, T4, P1, P2, P5'], ['Contingent risk', '<a href="#lt-con">Part 4</a>, T5, P3, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/repo">Repurchase Agreements and Financing</a>. Next: <a href="#/frm2lq/dollar">The US Dollar Shortage in Global Banking</a>.',
    },
    defs: { N: ['Amount', ''], c: ['Liquidity premium at a maturity', ''], T: ['Maturity', ''], q: ['Share repaid on date i', ''], t: ['Date i', ''], a: ['Average premium of the loan', ''], L: ['Limit', ''], U: ['Amount drawn', ''], p: ['Probability of drawing in stress', ''], B: ['Net cost of the liquidity cushion', ''], h: ['Haircut', ''], r: ['Premium for secured funding', ''], u: ['Premium for unsecured funding', ''] },
    symbols: [['c_{repo}', 'r'], ['c_{uns}', 'u'], ['\\bar c', 'a'], ['c_B', 'B'], ['q_i', 'q'], ['t_i', 't'], ['N', 'N'], ['c', 'c'], ['T', 'T'], ['L', 'L'], ['U', 'U'], ['p', 'p'], ['h', 'h']],
    terms: [['swap curve', 'Fixed rates of interest rate swaps by maturity.'], ['maturity transformation', 'Borrowing short and lending long.'], ['tranches', 'Classes of a securitisation with different risk.']],
  });
})();
