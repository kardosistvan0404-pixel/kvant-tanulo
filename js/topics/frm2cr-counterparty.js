/* FRM Part II · Credit Risk · Counterparty Risk and Beyond
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTwo(root) {
    const f = frame(root, 'Loan or swap: who can lose, and how much?', 'Ten years, amount 100 million. One random path of interest rates.');
    let sd = 3; button(f, 'Another path', () => { sd++; upd(); });
    const v = slider(f.ctr, { label: 'Volatility of interest rates (bp a year)', min: 20, max: 200, step: 10, value: 90, format: n0 }, upd);
    function upd() {
      const R = rng(sd * 11), n = 60; let r = 0; const P = [[0, 0]]; for (let i = 1; i <= n; i++) { r += v.value / 1e4 * Math.sqrt(10 / n) * normal(R); const t = i * 10 / n; P.push([t, 100 * r * (10 - t) * 0.9]); }
      const pos = Math.max(...P.map(p => p[1])), neg = Math.min(...P.map(p => p[1])), m = Math.max(pos, -neg, 5);
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 150, x: { domain: [0, 10], label: 'Years (loan)', format: n0 }, y: { domain: [0, 110], label: 'Amount at risk', format: n0 }, series: [{ type: 'area', data: [[0, 100], [10, 100]], color: C4 }] });
      draw(f.plot.querySelector('.b'), { height: 190, x: { domain: [0, 10], label: 'Years (swap)', format: n0 }, y: { domain: [-m * 1.1, m * 1.1], label: 'Value for us', format: n0 }, series: [{ type: 'area', data: P.map(p => [p[0], Math.max(0, p[1])]), color: C1 }, { type: 'area', data: P.map(p => [p[0], Math.min(0, p[1])]), color: C2 }, { type: 'line', data: P, color: MUTED, width: 2 }, { type: 'hline', value: 0, color: MUTED }] });
      f.out.innerHTML = `<span>Swap: highest claim of ours <b>${n1(pos)}</b>, highest claim of the partner <b>${n1(-neg)}</b> million</span>`;
      explain(f.calc, [['Loan: the amount at risk is known, and only the lender bears credit risk.', null], ['Swap: the amount is a few per cent of the notional, unknown in advance and can change sides. Counterparty risk is bilateral.', null]]);
    }
    upd();
  }

  function vizLoss(root) {
    const f = frame(root, 'What is lost when the counterparty fails?', 'Replacement cost, margin and recovery.');
    const V = slider(f.ctr, { label: 'Value of all contracts for us (million)', min: -30, max: 50, step: 1, value: 20, format: x => (x < 0 ? '−' : '') + n0(Math.abs(x)) }, upd);
    const M = slider(f.ctr, { label: 'Margin received', min: 0, max: 40, step: 1, value: 8, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cost of replacing (bid-offer, % of value)', min: 0, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'PD in the year', min: 0, max: 0.2, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const cl = V.value + Math.abs(V.value) * c.value, E = Math.max(0, cl - (V.value > 0 ? M.value : 0)), L = E * (1 - R.value), m = Math.max(Math.abs(V.value), cl, 1);
      f.plot.innerHTML = bars([['Mark-to-market value', Math.max(0, V.value), MUTED], ['Close-out amount', Math.max(0, cl), C4], ['Exposure after margin', E, C1], ['Loss given default', L, C2]].map(x => ({ label: x[0], off: 0, w: 100 * x[1] / m, color: x[2], text: n1(x[1]) })));
      f.out.innerHTML = `<span>${V.value <= 0 ? 'Negative value: we owe the counterparty, and still have to pay' : `Loss on default: <b>${n2(L)} million</b>`}</span><span>Expected loss in the year: <b>${n0(L * p.value * 1000)} thousand</b></span>`;
      explain(f.calc, [
        ['Exposure:', T`\max(${F(cl, 1)} - ${F(V.value > 0 ? M.value : 0, 0)},\ 0) = ${F(E, 1)}`],
        ['Loss:', T`${F(E, 1)}\cdot(1 - ${F(R.value, 2)}) = ${F(L, 2)}`],
        ['Asymmetry: with a positive value we become a creditor in insolvency proceedings; with a negative value we have to pay in full. This is a short option position.', null],
      ]);
    }
    upd();
  }

  function vizWho(root) {
    caseLab(root, 'Which transactions carry counterparty risk?', 'Judge from the point of view of the party named first.', [
      ['A pension fund has a 20-year interest rate swap with a bank, without margin.', 0, 'High', 'Long term, no margin: the classic case.'],
      ['A trader sells futures on an exchange with daily margin.', 2, 'Very low', 'The central counterparty stands in between, and profits are settled daily.'],
      ['A bank lends money against government bonds overnight (reverse repo, haircut 2%).', 2, 'Very low', 'Short and overcollateralised with good bonds.'],
      ['A bank bought a CDS on a construction company from another construction company.', 0, 'High', 'Wrong-way risk: both would probably fail at the same time.'],
      ['Two large banks trade swaps with daily variation margin in cash, no threshold.', 1, 'Medium to low', 'What remains is the movement of value during the days until close-out.'],
      ['A company has bought dollars forward for three months and the forward currently has a negative value for it.', 1, 'Medium to low', 'No current exposure, but one may arise by maturity.'],
      ['Bank A pays euros in the morning and receives dollars only in the evening.', 0, 'High', 'Settlement risk: for a few hours the entire amount is at stake.'],
    ], ['High', 'Medium to low', 'Very low']);
  }

  function vizLim(root) {
    const f = frame(root, 'Credit limit or CVA?', 'A new trade with a counterparty.');
    const u = slider(f.ctr, { label: 'Limit already used', min: 0, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Additional potential exposure (% of the limit)', min: 0, max: 0.8, step: 0.05, value: 0.2, format: p0 }, upd);
    const ep = slider(f.ctr, { label: 'Average exposure of the trade (million)', min: 0.5, max: 20, step: 0.5, value: 4, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'CDS spread of the counterparty (bp)', min: 20, max: 1000, step: 10, value: 200, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Years', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Profit of the trade before CVA (thousand)', min: 0, max: 2000, step: 50, value: 600, format: n0 }, upd);
    function upd() {
      const cva = ep.value * 1000 * s.value / 1e4 * t.value, ok = u.value + e.value <= 1, w = Math.max(g.value, cva, 1);
      f.plot.innerHTML = bars([{ label: 'Limit used', off: 0, w: Math.min(100, 100 * u.value), color: MUTED, text: p0(u.value) }, { label: 'New trade', off: Math.min(100, 100 * u.value), w: Math.min(100 - Math.min(100, 100 * u.value), 100 * e.value), color: ok ? C1 : C2, text: `+${p0(e.value)}` }, { label: 'Profit', off: 0, w: 100 * g.value / w, color: C1, text: n0(g.value) }, { label: 'CVA', off: 0, w: 100 * cva / w, color: C2, text: n0(cva) }]);
      f.out.innerHTML = `<span>Limit says: <b>${ok ? 'yes' : 'no'}</b></span><span>CVA says: <b>${g.value > cva ? 'yes' : 'no'}</b> (${s0((g.value - cva))} thousand)</span>`;
      explain(f.calc, [
        ['Approximation (undiscounted):', T`CVA\approx \text{EPE}\cdot\text{spread}\cdot\text{years} = ${F(ep.value * 1000, 0)}\cdot ${F(s.value / 1e4, 4)}\cdot ${F(t.value, 0)} = ${F(cva, 0)}`],
        ['The limit is binary: yes or no, and does not ask about profit. CVA is a price: it says what the trade must earn. Limits prevent concentration, CVA encourages spreading over many counterparties. Banks use both.', null],
      ]);
    }
    upd();
  }

  function vizXva(root) {
    const f = frame(root, 'From the base value to the actual price', 'Swap with a customer. Adjustments in thousand.');
    const b = slider(f.ctr, { label: 'Base value for us (risk-free, fully margined)', min: 0, max: 3000, step: 50, value: 1500, format: n0 }, upd);
    const L = [['CVA: counterparty may fail', 420, -1], ['DVA: we may fail', 110, 1], ['FVA: funding of uncovered value', 180, -1], ['ColVA: terms of the margin agreement', 30, -1], ['KVA: cost of capital', 260, -1], ['MVA: cost of initial margin', 90, -1]].map(([l, v, s]) => [slider(f.ctr, { label: l, min: 0, max: 1000, step: 10, value: v, format: n0 }, upd), s, l.split(':')[0]]);
    function upd() {
      let x = b.value; const rows = [{ label: 'Base value', off: 0, w: x, color: C1, text: n0(x) }]; L.forEach(([s, g, n]) => { const y = x + g * s.value; rows.push({ label: n, off: Math.min(x, y), w: Math.abs(y - x), color: g < 0 ? C2 : C4, text: s0(g * s.value) }); x = y; }); rows.push({ label: 'Actual value', off: Math.min(0, x), w: Math.abs(x), color: C1, text: (x < 0 ? '−' : '') + n0(Math.abs(x)) });
      const lo = Math.min(0, ...rows.map(r => r.off)), hi = Math.max(...rows.map(r => r.off + r.w), 1);
      f.plot.innerHTML = bars(rows.map(r => ({ ...r, off: 100 * (r.off - lo) / (hi - lo), w: 100 * r.w / (hi - lo) })));
      f.out.innerHTML = `<span>Actual value: <b>${(x < 0 ? '−' : '') + n0(Math.abs(x))} thousand</b></span><span>Total adjustment: <b>${s0(x - b.value)}</b></span>`;
      explain(f.calc, [
        ['Actual value = base value + xVA:', T`${F(b.value, 0)} - CVA + DVA - FVA - ColVA - KVA - MVA = ${F(x, 0)}`],
        ['Each adjustment can be avoided or shifted: margin lowers CVA but creates funding needs; clearing lowers KVA but requires initial margin (MVA).', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/counterparty', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 9',
    title: 'Counterparty Risk and Beyond',
    lead: 'A bet is only worth something if the loser pays. With loans one knows from the beginning who owes how much. With derivatives neither the amount nor the debtor is known, and the bet may run for thirty years. In 2008 it became clear how expensive it is to forget this.',
    tex: T`\text{actual value} = \text{base value} + \htmlClass{c-beta}{xVA},\qquad \text{exposure} = \htmlClass{c-prem}{\max(V, 0)}`,
    legend: [['c-beta', 'costs of default, funding, capital, margin'], ['c-prem', 'only a claim can be lost']],
    story: [
      ['cy-risk', '<circle cx="26" cy="32" r="14" fill="currentColor"/><circle cx="94" cy="32" r="14" fill="var(--hero-accent)"/><path d="M42 26 H78 M42 38 H78" stroke="currentColor" stroke-width="5" stroke-dasharray="7 4"/>', 'Counterparty risk', 'In both directions'],
      ['cy-exp', '<path d="M10 40 L24 34 L38 42 L54 22 L68 28 L84 12 L98 24 L110 18" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 40 H110" stroke="currentColor" stroke-width="4"/>', 'Exposure', 'What would have to be replaced?'],
      ['cy-mit', '<path d="M14 12 H106 M24 26 H96 M36 40 H84 M48 54 H72" stroke="currentColor" stroke-width="7"/><path d="M48 54 H72" stroke="var(--hero-accent)" stroke-width="7"/>', 'Mitigation', 'Netting, margin, clearing'],
      ['cy-xva', '<path d="M14 54 V12 M34 26 V12 M52 34 V26 M70 42 V34 M88 48 V42 M106 54 V48" stroke="currentColor" stroke-width="10"/><path d="M106 54 V48" stroke="var(--hero-accent)" stroke-width="10"/>', 'xVA', 'The price of everything else'],
    ],
    secs: [
      ['cy-theory', '0. Theory', 'What if the other side does not pay?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Counterparty</b><p>The other party to a contract.</p></div>
<div><b>OTC derivative</b><p>Contract agreed directly between two parties, not on an exchange.</p></div>
<div><b>Mark-to-market</b><p>Current value of all contracts with a counterparty.</p></div>
<div><b>Replacement cost</b><p>What it costs to conclude the lost contract anew, including bid-offer spread.</p></div>
<div><b>Credit exposure</b><p>Loss if nothing were recovered.</p></div>
<div><b>Credit migration</b><p>Change of credit quality over time.</p></div>
<div><b>Central counterparty (CCP)</b><p>Steps between buyer and seller.</p></div>
<div><b>xVA</b><p>All valuation adjustments: C, D, F, K, M, Col.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Until 2007 large banks traded without margin because they were “too big to fail”. According to the Basel Committee about two thirds of the losses attributed to counterparty risk in the crisis were due not to defaults but to revaluations of CVA. Since then every bank has had an xVA desk. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a product of market risk and credit risk</h3>
<p>For a loss two things must come together: the market has moved in our favour, and the counterparty fails. This makes the calculation hard: one needs the future distribution of values <em>and</em> of defaults, and the connection between them.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Exposure and default are independent.</b> If not, one speaks of wrong-way risk.</p>
<p><b>2. On default contracts can be replaced at fair value.</b> When a large bank fails everyone wants to do so at the same time.</p>
<p><b>3. Netting is legally enforceable.</b> Otherwise all positive values count separately.</p>
</div>`],
      ['cy-risk', '1. Counterparty risk', 'In both directions', T`
<viz vizTwo>
<table class="t"><thead><tr><th></th><th>Lending risk</th><th>Counterparty risk</th></tr></thead><tbody>
<tr><td>Amount at risk</td><td>known fairly well</td><td>uncertain, depends on markets</td></tr>
<tr><td>Who bears it?</td><td>only the lender</td><td>both, depending on the sign of the value</td></tr>
<tr><td>Size relative to notional</td><td>all of it</td><td>usually a few per cent</td></tr>
</tbody></table>
<h3>Which transactions, which institutions?</h3>
<viz vizWho>
<table class="t"><thead><tr><th>Group</th><th>Characteristics</th></tr></thead><tbody>
<tr><td>Large dealers</td><td>thousands of counterparties, all products, margin nearly always</td></tr>
<tr><td>Medium-sized institutions</td><td>many customers, not all products, margin sometimes one-sided</td></tr>
<tr><td>End users</td><td>companies, states, pension funds: few trades in one direction, often no margin</td></tr>
<tr><td>Others</td><td>CCPs, brokers, software and data providers, lawyers</td></tr>
</tbody></table>
<p>Settlement risk is a matter of hours and of the full amount; pre-settlement risk one of years and of the value.</p>`],
      ['cy-exp', '2. Exposure', 'What would have to be replaced?', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Loss on default</span>$$(1 - R)\cdot\max(V - M,\,0)$$</div><div class="fcard"><span class="flabel">Default until T</span>$$PD(0,T) = 1 - e^{-\lambda T}$$</div></div>
<viz vizLoss>
<p>With companies of good quality the annual default probability rises with time, since they may deteriorate; with poor ones it falls. Default probabilities may be actual (from history) or risk-neutral (from CDS): see <a href="#/frm2cr/spread">Spread risk</a>.</p>`],
      ['cy-mit', '3. Mitigation', 'Netting, margin, clearing', T`
<table class="t"><thead><tr><th>Means</th><th>Effect</th><th>New problem</th></tr></thead><tbody>
<tr><td>Trade only with good names</td><td>PD lower</td><td>even AAA institutions have failed</td></tr>
<tr><td>Netting</td><td>offsets positive and negative values</td><td>legal risk; other creditors get less</td></tr>
<tr><td>Margin</td><td>covers the exposure</td><td>liquidity and operational risk</td></tr>
<tr><td>Contract terms</td><td>termination on downgrade, periodic resetting</td><td>cliff effects in a crisis</td></tr>
<tr><td>Hedging</td><td>CDS on the counterparty</td><td>rarely liquid</td></tr>
<tr><td>CCP</td><td>multilateral netting, loss sharing</td><td>concentration at the CCP</td></tr>
<tr><td>Diversification, limits</td><td>less with a single name</td><td>may prevent good business</td></tr>
</tbody></table>
<viz vizLim>
<p>Details: <a href="#/frm2cr/netting">Netting</a>, <a href="#/frm2cr/margin">Margin</a>, <a href="#/frm2cr/ccp">Central clearing</a>.</p>`],
      ['cy-xva', '4. xVA', 'The price of everything else', T`
<deal dealOtc>
<table class="t"><thead><tr><th>Term</th><th>Pays for</th></tr></thead><tbody>
<tr><td>CVA, DVA</td><td>default of the counterparty; own default</td></tr>
<tr><td>FVA</td><td>funding of value not covered by margin</td></tr>
<tr><td>ColVA</td><td>options in the margin agreement: choice of currency, type of collateral</td></tr>
<tr><td>KVA</td><td>return on regulatory capital over the whole term</td></tr>
<tr><td>MVA</td><td>funding of initial margin</td></tr>
</tbody></table>
<viz vizXva>`],
      ['cy-prac', 'In practice', 'Pricing a customer’s swap', T`
<ol class="steps">
<li><b>Enquiry</b><span class="who">sales</span><p>A municipality wants a 15-year swap of 60 million, no margin.</p></li>
<li><b>Base value</b><span class="who">trader</span><p>From the discount curve.</p></li>
<li><b>Exposure</b><span class="who">xVA desk</span><p>Together with existing trades of the customer.</p></li>
<li><b>Credit quality</b><span class="who">credit department</span><p>No CDS: spread from region and rating.</p></li>
<li><b>Check limit</b><span class="who">credit risk</span><p>Potential exposure 11 of 20 million.</p></li>
<li><b>Add up xVA</b><span class="who">xVA desk</span><p>11 bp a year on the fixed rate.</p></li>
<li><b>Trade</b><span class="who">sales, trader</span><p>Trader hedges rates in the market.</p></li>
<li><b>Manage</b><span class="who">xVA desk</span><p>Takes over credit and funding risk for an internal fee.</p></li>
</ol>`],
    ],
    deals: { dealOtc: { w: 740, h: 210, aria: 'Bank between a customer without margin and the market with margin', nodes: { K: { x: 95, y: 90, label: 'Customer', sub: 'no margin', kind: 'mkt', w: 140 }, B: { x: 370, y: 90, label: 'Bank', sub: 'market-neutral', kind: 'me', w: 140 }, M: { x: 645, y: 90, label: 'Interbank market', sub: 'daily margin', kind: 'bank', w: 150 } }, edges: [{ from: 'K', to: 'B', label: 'fixed', color: 'c1', lane: 1 }, { from: 'B', to: 'K', label: 'floating', color: 'c4', lane: 1 }, { from: 'B', to: 'M', label: 'fixed', color: 'c1', lane: 1 }, { from: 'M', to: 'B', label: 'floating', color: 'c4', lane: 1 }], caption: 'Market risk is zero, but not the rest. If the swap gains value against the customer, the hedge loses: the bank posts margin in the market and has received none (FVA). If the customer then fails, the gain is lost while the hedge must still be paid (CVA).' } },
    viz: { vizTwo, vizWho, vizLoss, vizLim, vizXva },
    qa: [
      ['How does counterparty risk differ from lending risk?', 'With a loan the amount at risk is known approximately, and only the lender bears the risk. With a derivative the future value is uncertain and can be positive or negative, so the risk is bilateral: each party may become a creditor. The amount is usually a small share of the notional, but may rise with market movements.', ['uncertain amount', 'bilateral', 'fraction of notional']],
      ['Explain the terms exposure, replacement cost, recovery and loss given default.', 'Credit exposure is the positive value of contracts after netting and margin that is lost if nothing is recovered. Replacement cost is what one pays to conclude the contracts anew, including transaction costs. Recovery is the share paid from the insolvency estate; loss given default is one minus recovery. The loss is the product of exposure and LGD.', ['max(V, 0)', 'plus transaction costs', '1 − R']],
      ['Compare credit limits and CVA.', 'Limits restrict the potential exposure per counterparty. They are binary, prevent concentration, but do not consider profitability. CVA is the price of counterparty risk: each trade must earn at least its CVA, so good and bad counterparties are distinguished by price. CVA looks at the counterparty level and encourages diversification; limits act at portfolio level. Both complement each other.', ['yes/no', 'price', 'complement']],
      ['How can counterparty risk be mitigated and what does it cost?', 'By choosing good counterparties, netting, margin, termination clauses, hedging with CDS, central clearing and diversification. Every method converts the risk into another: margin leads to liquidity, operational and legal risk, clearing to concentration at the CCP and to costs of initial margin, hedges to new counterparties.', ['netting, margin, CCP', 'risk is converted']],
      ['Name the components of xVA.', 'CVA and DVA for the default of the counterparty and one’s own, FVA for funding of unmargined positions, ColVA for the features of the margin agreement, KVA for the cost of capital, and MVA for the cost of initial margin. The base value applies only to an idealised contract with perfect margining; the actual value is the base value plus adjustments.', ['CVA, DVA', 'FVA, ColVA', 'KVA, MVA']],
    ],
    probs: [
      ['Loss on default (3 points)', 'Value for us 20 million, margin received 8 million, replacement cost 5% of value, recovery 40%. Loss? With a value of −20 million?', [
        ['Exposure', T`$$20\cdot 1.05 - 8 = 13$$`],
        ['Loss', T`$$13\cdot 0.6 = 7.8\ \text{million}$$`],
        ['Negative', 'No credit loss; the 20 million have to be paid to the estate.']]],
      ['CVA approximation (2 points)', 'Average exposure 4 million, spread 200 bp, five years. CVA? The trade earns 600,000. Worthwhile?', [
        ['CVA', T`$$4\text{m}\cdot 0.02\cdot 5 = 400{,}000$$`],
        ['Result', T`$$+200{,}000,\ \text{before FVA, KVA}$$`]]],
      ['Default probability (2 points)', 'CDS spread 200 bp, recovery 40%. Hazard rate? Default within five years?', [
        ['λ', T`$$0.02/0.6 = 3.33\%$$`],
        ['PD', T`$$1 - e^{-0.1667} = 15.4\%$$`]]],
      ['xVA (2 points)', 'Base value 1,500 thousand; CVA 420, DVA 110, FVA 180, ColVA 30, KVA 260, MVA 90. Actual value?', [
        ['Sum', T`$$1500 - 420 + 110 - 180 - 30 - 260 - 90 = 630$$`]]],
      ['Settlement risk (2 points)', 'A bank sells 100 million euros for dollars. It pays at 9:00 and receives at 18:00. What is at stake at noon, and what the day before (contract value 0.4 million)?', [
        ['Noon', 'The entire 100 million.'],
        ['The day before', 'Only the replacement value of 0.4 million.']]],
    ],
    vignette: '<p><b>Case.</b> Bank Corvo concluded a 20-year swap with a hospital group that posts no margin, and hedged it with a large bank with daily margin. The swap is now worth +18 million for Corvo. The hospital group’s spread has risen from 120 to 300 bp. The average expected exposure for the remaining 15 years is 12 million. The credit limit of 25 million is used up to 24 million; a new trade would add 3 million of potential exposure and earn 900 thousand after all xVA.</p>',
    mcq: [
      ['Case: although Corvo is hedged against interest rates, it has:', ['counterparty risk and funding costs', 'no risk', 'only market risk', 'only legal risk'], 0, 'It posted 18 million of margin for the hedge and has received none from the customer.'],
      ['Case: CVA has risen approximately by:', ['3.2 million', '2.2 million', '5.4 million', '0.2 million'], 0, '12 million · 1.8% · 15 years = 3.24 million (undiscounted).'],
      ['Case: the loss from the wider spread occurs:', ['although the customer has not defaulted', 'only on default', 'only at maturity', 'only if rates rise'], 0, 'This is how most losses attributed to counterparty risk arose in the crisis.'],
      ['Case: the new trade is:', ['rejected by the limit although CVA pricing approves it', 'approved by both', 'rejected by both', 'approved by the limit only'], 0, 'The limit does not ask about return. One could reduce exposure by means of margin or a hedge.'],
      ['Counterparty risk differs from lending risk in that:', ['the amount and the direction of the claim are uncertain', 'default is impossible', 'only the lender bears it', 'the notional is always at risk'], 0, 'Value can change sign during the term.'],
      ['Which contract has the lowest counterparty risk?', ['Exchange-traded future', 'Ten-year OTC swap without margin', 'Long-dated FX forward without margin', 'CDS bought from a hedge fund'], 0, 'Daily settlement and the central counterparty reduce it to a minimum.'],
      ['If a counterparty fails while the contracts have a negative value for us, we:', ['have to pay the amount to the insolvency estate', 'make a gain', 'owe nothing', 'lose the notional'], 0, 'So losses are one-sided: exposure is max(V, 0).'],
      ['Compared with CVA, credit limits have the disadvantage that they:', ['do not take the profitability of a trade into account', 'do not prevent concentration', 'are expressed in money', 'are calculated daily'], 0, 'They only answer yes or no.'],
      ['Which adjustment pays for the return on regulatory capital?', ['KVA', 'FVA', 'MVA', 'DVA'], 0, 'K stands for capital.'],
      ['End users such as companies typically:', ['trade in one direction and often post no margin', 'have balanced portfolios', 'trade only with CCPs', 'have thousands of counterparties'], 0, 'They hedge the same risk again and again, so netting helps little.'],
      ['A replacement cost above the mark-to-market value results from:', ['bid-offer spread when concluding the contracts anew', 'the recovery', 'netting', 'DVA'], 0, 'One pays the offer price for the new contract, and even more in disorderly markets.'],
      ['The base value of a derivative assumes:', ['perfect margining and no default, funding or capital costs', 'a default probability of 50%', 'no margin', 'a holding period of one day'], 0, 'Actual contracts deviate from it, which xVA takes into account.'],
    ],
    sum: {
      formulas: [['exposure', T`$\max(V-M,0)$`, ''], ['loss', T`$(1-R)\cdot$ exposure`, ''], ['CVA', T`$\approx EPE\cdot s\cdot T$`, 'rough'], ['actual value', 'base value + xVA', '']],
      mistakes: [['Notional = exposure.', 'Only the positive value.'], ['Hedged = no risk.', 'Counterparty and funding risk remain.'], ['Losses only on default.', 'Also from spread changes (CVA).'], ['Settlement risk = pre-settlement risk.', 'Full amount for hours versus value for years.']],
      terms: [['bilateral', 'affecting both sides'], ['reverse repo', 'lending against securities'], ['xVA desk', 'team that prices and manages adjustments'], ['notional', 'amount on which payments are calculated'], ['cliff effect', 'sudden jump when a limit is crossed']],
      goals: [['Definition, transactions, institutions', '<a href="#cy-risk">Part 1</a>, T1, P5'], ['Exposure, replacement, recovery', '<a href="#cy-exp">Part 2</a>, T2, P1, P3'], ['Mitigation, limits and CVA', '<a href="#cy-mit">Part 3</a>, T3, T4, P2'], ['xVA', '<a href="#cy-xva">Part 4</a>, T5, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/structured">Structured Credit Risk</a>. Next: <a href="#/frm2cr/netting">Netting, Close-Out and Related Aspects</a>.',
    },
    defs: { V: ['Value of contracts for us', ''], M: ['Margin held', ''], R: ['Recovery rate', ''], l: ['Hazard rate', ''], PD: ['Probability of default', ''], xVA: ['Sum of valuation adjustments', ''], CVA: ['Credit value adjustment', ''], DVA: ['Debt value adjustment', 'Own default.'], FVA: ['Funding value adjustment', ''], KVA: ['Capital value adjustment', ''], MVA: ['Margin value adjustment', ''], Col: ['Collateral value adjustment', ''] },
    symbols: [['V', 'V'], ['M', 'M'], ['R', 'R'], [T`\lambda`, 'l'], ['PD', 'PD'], ['xVA', 'xVA'], ['CVA', 'CVA'], ['DVA', 'DVA'], ['FVA', 'FVA'], ['KVA', 'KVA'], ['MVA', 'MVA'], ['ColVA', 'Col']],
    terms: [['haircut', 'Discount on the value of collateral.'], ['bid-offer spread', 'Difference between buying and selling price.'], ['wrong-way risk', 'Exposure rises when the counterparty weakens.']],
  });
})();
