/* CFA Level II · Fixed Income · Credit Default Swaps
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizSet(root) {
    const f = frame(root, 'After the credit event', 'Protection on 10 million, senior bonds. Which bond should be delivered? Prices after default, in % of face value.');
    const a = slider(f.ctr, { label: 'Senior bond A (3 years)', min: 0, max: 90, step: 1, value: 38, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Senior bond B (12 years)', min: 0, max: 90, step: 1, value: 31, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Subordinated bond C', min: 0, max: 60, step: 1, value: 12, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'We own bond A, million', min: 0, max: 20, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const m = Math.min(a.value, b.value), pay = 10 * (1 - m / 100), loss = h.value * (1 - a.value / 100), M = Math.max(pay, loss, 1), z = x => x / M * 100;
      f.plot.innerHTML = bars([{ label: 'Loss on our bond', w: z(loss), color: C2, text: n2(-loss) }, { label: 'Payment from the CDS', w: z(pay), color: C3, text: `+${n2(pay)}` }]) + table(['Bond', 'Price', 'Deliverable?'], [['A, senior', n0(a.value), a.value === m ? '<b>yes, cheapest</b>' : 'yes'], ['B, senior', n0(b.value), b.value === m ? '<b>yes, cheapest</b>' : 'yes'], ['C, subordinated', n0(c.value), 'no: lower ranking']]);
      f.out.innerHTML = `<span>Payment: <b>${n2(pay)} million</b></span><span>Together: <b>${n2(pay - loss)} million</b></span>`;
      explain(f.calc, [
        ['The cheapest-to-deliver among bonds of the same ranking:', T`\min(${a.value};\ ${b.value}) = ${m}`],
        ['Cash settlement: payout ratio × notional.', T`(1 - ${F(m / 100, 2)})\cdot 10 = ${F(pay, 2)}\ \text{million}`],
        ['Physical settlement gives the same: we deliver bonds worth little, and get 10 million.', null],
        ['Loss on our own position:', T`${h.value}\cdot(1 - ${F(a.value / 100, 2)}) = ${F(loss, 2)}`],
      ]);
    }
    upd();
  }

  function vizUp(root) {
    const f = frame(root, 'Who pays whom at the start?', 'Five-year CDS. The coupon is standard (1% or 5%), the true price of the risk is something else. The difference is settled in advance.');
    const s = slider(f.ctr, { label: 'Hazard rate', min: 0.001, max: 0.2, step: 0.001, value: 0.035, format: p1 }, upd);
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Coupon', min: 1, max: 5, step: 4, value: 1, format: v => `${v}%` }, upd);
    function upd() {
      const d = t => 1.03 ** -t; let v = 1, A = 0, L = 0; for (let t = 1; t <= 5; t++) { A += v * d(t); L += v * s.value * (1 - R.value) * d(t); v *= 1 - s.value; } const sp = L / A, C = c.value / 100, up = L - C * A, M = Math.max(L, C * A), z = x => x / M * 100;
      f.plot.innerHTML = bars([{ label: 'Protection leg', w: z(L), color: C3, text: p2(L) }, { label: 'Premium leg', w: z(C * A), color: C1, text: p2(C * A) }, { label: up >= 0 ? 'Upfront: buyer pays' : 'Upfront: seller pays', off: z(Math.min(L, C * A)), w: z(Math.abs(up)), color: C4, text: p2(Math.abs(up)) }]);
      f.out.innerHTML = `<span>CDS spread: <b>${n0(sp * 1e4)} bp</b></span><span>Upfront: <b>${p2(up)}</b> of notional</span><span>Price of the CDS: <b>${n2(100 - up * 100)}</b></span>`;
      explain(f.calc, [
        ['What the seller is expected to pay:', T`\sum_{t=1}^{5} S_{t-1}\cdot h\cdot(1 - R)\cdot DF_t = ${P(L, 2)}`],
        ['What the buyer is expected to pay (only as long as there is no default):', T`${P(C, 0)}\cdot\sum S_{t-1}\,DF_t = ${P(C, 0)}\cdot ${F(A, 3)} = ${P(C * A, 2)}`],
        ['The spread at which the two are equal, and its simple approximation:', T`\frac{${P(L, 2)}}{${F(A, 3)}} = ${P(sp, 2)}\approx h(1 - R) = ${P(s.value * (1 - R.value), 2)}`],
        ['Upfront premium with the approximate formula:', T`(${P(sp, 2)} - ${P(C, 0)})\cdot ${F(A, 2)} = ${P((sp - C) * A, 2)}`],
        ['Price of the CDS:', T`100 - ${FP(up * 100, 2)} = ${F(100 - up * 100, 2)}`],
      ]);
    }
    upd();
  }

  function vizMtm(root) {
    const f = frame(root, 'Profit without default', 'Protection bought on 20 million. The spread has changed since then.');
    const a = slider(f.ctr, { label: 'Spread at purchase, bp', min: 20, max: 600, step: 10, value: 120, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Spread now, bp', min: 20, max: 600, step: 10, value: 210, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Duration of the CDS', min: 0.5, max: 9, step: 0.1, value: 4.3, format: n1 }, upd);
    function upd() {
      const g = (b.value - a.value) / 1e4 * d.value, X = [20, 600], y = x => (x - a.value) / 1e4 * d.value * 20;
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [0, 620], label: 'Spread now, bp', format: n0 }, y: { domain: [Math.min(-0.3, y(20)) * 1.1, Math.max(0.3, y(600)) * 1.1], label: 'Profit, million', format: n1 }, legend: [{ label: 'protection buyer', color: C1 }, { label: 'protection seller', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, -y(x)]), color: C2, width: 2 }, { type: 'points', data: [[b.value, g * 20]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Protection buyer: <b>${n3(g * 20)} million</b></span><span>Seller: <b>${n3(-g * 20)} million</b></span>`;
      explain(f.calc, [
        ['Percentage change:', T`(${b.value} - ${a.value})\ \text{bp}\cdot ${F(d.value, 1)} = ${P(g, 2)}`],
        ['On the notional:', T`20\cdot ${PP(g, 2)} = ${F(g * 20, 3)}\ \text{million}`],
        ['The buyer has become “short credit”: earns if the credit quality deteriorates. To realise the profit they sell protection with the same terms (or close out the contract).', null],
      ]);
    }
    upd();
  }

  function vizCrv(root) {
    const f = frame(root, 'Curve trade', 'Same company, two maturities. We sell two-year protection and buy ten-year protection, so that a parallel shift does not hurt.');
    const a = slider(f.ctr, { label: 'Change in the 2-year spread, bp', min: -100, max: 300, step: 10, value: 10, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Change in the 10-year spread, bp', min: -100, max: 300, step: 10, value: 50, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Which trade?', min: 1, max: 2, step: 1, value: 1, format: v => v === 1 ? 'steepener' : 'flattener' }, upd);
    function upd() {
      const s = k.value === 1 ? 1 : -1, n2y = 10 * 7.8 / 1.9, A = -s * a.value / 1e4 * 1.9 * n2y, B = s * b.value / 1e4 * 7.8 * 10, M = Math.max(Math.abs(A), Math.abs(B), 0.05), z = x => Math.abs(x) / M * 50, w = (l, x, c) => ({ label: l, off: x < 0 ? 50 - z(x) : 50, w: z(x), color: c, text: n3(x) });
      f.plot.innerHTML = bars([w(s > 0 ? '2 years: protection sold' : '2 years: protection bought', A, C1), w(s > 0 ? '10 years: protection bought' : '10 years: protection sold', B, C4), { ...w('Together', Math.max(-M, Math.min(M, A + B)), A + B < 0 ? C2 : C3), text: n3(A + B) }]);
      f.out.innerHTML = `<span>Result: <b>${n3(A + B)} million</b></span><span>The curve has become ${b.value > a.value ? 'steeper' : b.value < a.value ? 'flatter' : 'neither steeper nor flatter'}</span>`;
      explain(f.calc, [
        ['Notional of the short side, so that durations are equal (10 million on 10 years; durations 1.9 and 7.8):', T`10\cdot\frac{7.8}{1.9} = ${F(n2y, 1)}\ \text{million}`],
        ['Two-year side:', T`${s > 0 ? '-' : ''}${a.value < 0 ? `(${a.value})` : a.value}\ \text{bp}\cdot 1.9\cdot ${F(n2y, 1)} = ${F(A, 3)}`],
        ['Ten-year side:', T`${s < 0 ? '-' : ''}${b.value < 0 ? `(${b.value})` : b.value}\ \text{bp}\cdot 7.8\cdot 10 = ${F(B, 3)}`],
        ['Steepening: the long-term outlook worsens compared with the short-term one. Flattening (or inversion): trouble in the near future.', null],
      ]);
    }
    upd();
  }

  function vizBasis(root) {
    const f = frame(root, 'Basis trade', 'The same company is priced differently in the bond market and the CDS market.');
    const b = slider(f.ctr, { label: 'Bond spread above the reference rate, bp', min: 50, max: 500, step: 5, value: 240, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'CDS spread, bp', min: 50, max: 500, step: 5, value: 180, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Financing and transaction cost, bp', min: 0, max: 100, step: 5, value: 20, format: n0 }, upd);
    function upd() {
      const g = b.value - c.value, net = Math.abs(g) - k.value, z = x => x / 500 * 100;
      f.plot.innerHTML = bars([{ label: 'Bond', w: z(b.value), color: C1, text: `${b.value} bp` }, { label: 'CDS', w: z(c.value), color: C4, text: `${c.value} bp` }, { label: 'Difference', off: z(Math.min(b.value, c.value)), w: z(Math.abs(g)), color: C3, text: `${Math.abs(g)} bp` }]);
      f.out.innerHTML = `<span>${net <= 0 ? 'Not worth it after costs' : g > 0 ? 'Buy the bond, buy protection' : 'Sell the bond short, sell protection'}</span><span>Result after costs: <b>${n0(net)} bp a year</b></span>`;
      explain(f.calc, [
        ['CDS basis = CDS spread − bond spread:', T`${c.value} - ${b.value} = ${-g}\ \text{bp}`],
        [g > 0 ? 'Negative basis: the bond pays more for the same risk than what the protection costs.' : 'Positive basis: protection is dearer than what the bond pays.', T`${Math.abs(g)} - ${k.value} = ${net}\ \text{bp}`],
        ['Not without risk: the difference may widen before it closes, and in 2008 financing disappeared just then. Reasons for the difference: cheapest-to-deliver option, liquidity, counterparty risk.', null],
      ]);
    }
    upd();
  }

  const O = ['Credit event', 'Not a credit event'];
  const vizEv = root => caseLab(root, 'Credit event or not?', 'The committee has to decide.', [
    ['The company files for bankruptcy protection.', 0, '', 'Bankruptcy.'],
    ['A coupon is not paid even after the grace period.', 0, '', 'Failure to pay.'],
    ['The rating is lowered from BBB to B.', 1, '', 'The spread widens, but there is no payment.'],
    ['The share price falls by 70% in one day.', 1, '', ''],
    ['A European company forces its bondholders to accept a cut of principal.', 0, '', 'Restructuring; in the US it is often not included in contracts.'],
    ['The company calls its bond early at par.', 1, '', 'It repays: good news, though protection may remain without an underlying.'],
  ], O);

  const O2 = ['Buy protection', 'Sell protection'];
  const vizUse = root => caseLab(root, 'Buy or sell protection?', 'What should be done with the CDS?', [
    ['A bank does not want to sell a client’s loan because of the relationship, but wants to reduce risk.', 0, '', ''],
    ['A fund wants exposure to the credit of a car maker, but its bonds are illiquid.', 1, '', 'Selling protection = long credit.'],
    ['We expect that company X will become worse, and we have none of its bonds.', 0, '', 'A naked CDS.'],
    ['We believe that investment-grade companies will do better than high-yield ones. What do we do on the investment-grade index?', 1, '', 'And buy protection on the high-yield index.'],
    ['Leveraged buyout is expected: the company takes on a lot of debt, the share price goes up. What about the CDS?', 0, '', 'Buy the share and protection at the same time.'],
    ['By our analysis the market overestimates the probability of default.', 1, '', 'We collect too high a premium.'],
  ], O2);

  KT.chapter({
    id: 'cfa2fi/cds', level: 'II',
    kicker: 'CFA Level II · Fixed Income',
    title: 'Credit Default Swaps',
    lead: 'Fire insurance for a bond: one side pays every year, the other pays if the house burns down. With the small difference that here anyone can insure someone else’s house, and the price of the insurance changes every minute. That is why CDS are watched as thermometers: they often show fever earlier than the ratings.',
    tex: T`\text{upfront} \approx (\htmlClass{c-beta}{\text{CDS spread}} - \htmlClass{c-prem}{\text{coupon}})\cdot D`,
    legend: [['c-beta', 'true price of the risk'], ['c-prem', 'standard 1% or 5%']],
    story: [
      ['cd-what', '<path d="M60 6 L92 18 V34 C92 46 78 54 60 60 C42 54 28 46 28 34 V18 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M48 32 L57 41 L74 22" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'What is it?', 'Insurance on a debtor'],
      ['cd-event', '<path d="M60 8 L96 54 H24 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 24 V38 M60 44 V48" stroke="var(--hero-accent)" stroke-width="5"/>', 'Credit event', 'Settlement'],
      ['cd-price', '<path d="M60 10 V50 M36 50 H84 M24 22 H96" stroke="currentColor" stroke-width="3" fill="none"/><path d="M14 40 L24 22 L34 40 Z" fill="var(--hero-accent)"/><path d="M86 34 L96 22 L106 34 Z" fill="none" stroke="currentColor" stroke-width="3"/>', 'Pricing', 'Two legs, upfront'],
      ['cd-use', '<path d="M14 46 C40 40 60 30 106 12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M14 52 C40 50 70 46 106 42" fill="none" stroke="currentColor" stroke-width="3"/><path d="M96 20 V38" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/>', 'Uses', 'Curve, basis, long/short'],
    ],
    secs: [
      ['cd-theory', 'Theory', 'Theory: separating the risk from the money', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Protection buyer</b><p>Pays the premium; “short” credit risk.</p></div>
<div><b>Protection seller</b><p>Receives the premium, pays in a credit event; “long” credit risk.</p></div>
<div><b>Reference entity</b><p>The debtor on whom the contract is written.</p></div>
<div><b>Reference obligation</b><p>The bond named in the contract.</p></div>
<div><b>Notional</b><p>Amount insured.</p></div>
<div><b>CDS spread</b><p>The fair yearly price of protection.</p></div>
<div><b>Credit event</b><p>What triggers payment.</p></div>
<div><b>Upfront premium</b><p>Payment at the start because of the standard coupon.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1994 the oil company <b>Exxon</b> asked for a huge credit line from <b>J.P. Morgan</b> because of the Valdez oil spill. The bank did not want to refuse an old client, but tying up capital was expensive. Blythe Masters’s team agreed with the European development bank (EBRD): it would take over the risk for a yearly fee, while the loan stayed with the bank. This is considered the first CDS. By 2007 the market had grown to more than 60 trillion dollars, and the insurer <b>AIG</b> had sold so much protection that in 2008 the state had to save it. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: lending without lending</h3>
<p>A corporate bond is two things: a risk-free loan plus sold insurance. The CDS cuts out the second one. Hence: <i>corporate bond + bought protection ≈ risk-free bond</i>, and its spread ≈ CDS spread.</p>
<deal swap>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The seller can pay.</b> If it fails together with the debtor, protection is worth nothing. This is why central clearing was introduced.</p>
<p><b>2. Recovery is estimated,</b> usually at 40%. In reality it ranges between 10 and 80%.</p>
<p><b>3. The two markets are connected.</b> The CDS and the bond price the same risk; if not, a basis trade closes the gap, as long as there is financing.</p>
<p><b>4. It only protects against credit risk,</b> not against changes in interest rates.</p>
</div>`],
      ['cd-what', 'What is it?', 'Types and parameters', T`
<table class="t"><tr><th>Type</th><th>What is it written on?</th></tr>
<tr><td><b>Single-name</b></td><td>one debtor; covers every bond of the same or higher ranking (pari passu)</td></tr>
<tr><td><b>Index</b></td><td>equal parts of many debtors: CDX (North America), iTraxx (Europe, Asia, Australia). If one fails, protection is paid on its part and the contract goes on with a smaller notional.</td></tr>
<tr><td><b>Tranche</b></td><td>a layer of the losses of the index</td></tr></table>
<div class="fgrid">
<div class="fcard"><span class="flabel">Coupon</span><p>1% for investment grade, 5% for high yield. Standard, so contracts can be exchanged.</p></div>
<div class="fcard"><span class="flabel">Maturity</span><p>1 to 10 years, most often 5; on fixed dates in March, June, September and December.</p></div>
<div class="fcard"><span class="flabel">Documents</span><p>ISDA Master Agreement.</p></div>
</div>
<p>The spread of an <b>index</b> depends on <b>credit correlation</b> too: whether defaults come together. Index and single-name CDS may differ: arbitrageurs watch this.</p>`],
      ['cd-event', 'Credit event', 'Credit events and settlement', T`
<viz ev>
<p>Whether there has been a credit event is decided by the <b>Determinations Committee</b> of ISDA: 15 members, 12 votes are needed. After a <b>succession event</b> (merger, separation), it also decides on whom the contract is continued.</p>
<viz set>
<table class="t"><tr><th>Settlement</th><th>How?</th></tr>
<tr><td>Physical</td><td>buyer delivers the bond, receives the full notional</td></tr>
<tr><td>Cash</td><td>(1 − recovery) × notional; the recovery rate comes from an auction</td></tr></table>`],
      ['cd-price', 'Pricing', 'Pricing', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">One period</span>$$\footnotesize \text{spread} \approx (1 - R)\cdot PD$$</div>
<div class="fcard"><span class="flabel">Upfront premium</span>$$\footnotesize PV(\text{protection}) - PV(\text{premium})$$</div>
<div class="fcard"><span class="flabel">Price of the CDS</span>$$\footnotesize 100 - \text{upfront}\ \%$$</div>
</div>
<viz up>
<viz mtm>
<p><b>Credit curve:</b> spreads by maturity. It rises if hazard rates increase with time, and is flat if they are constant.</p>`],
      ['cd-use', 'Uses', 'Uses: hedging, opinions, arbitrage', T`
<viz use>
<table class="t"><tr><th>Trade</th><th>Substance</th></tr>
<tr><td><b>Naked CDS</b></td><td>protection without owning the bond: a bet on deterioration</td></tr>
<tr><td><b>Long/short</b></td><td>protection sold on one, bought on another debtor or index</td></tr>
<tr><td><b>Curve trade</b></td><td>same debtor, two maturities</td></tr>
<tr><td><b>Basis trade</b></td><td>bond against CDS</td></tr>
<tr><td><b>Leveraged buyout</b></td><td>buy shares and protection</td></tr>
<tr><td><b>Index against components</b></td><td>synthetic and cash CDO, if one is cheaper</td></tr></table>
<viz crv>
<viz basis>`],
      ['cd-prac', 'In practice', 'How is it done in practice? Six weeks of an airline', T`
<ol class="steps">
<li><b>Week 1</b><span class="who">credit fund</span><p>Five-year CDS of an airline 320 bp, one-year 150 bp. The fund buys five-year protection on 10 million: coupon 5%, so the <i>seller</i> pays 7.4% upfront.</p></li>
<li><b>Week 3</b><p>Oil price jumps. 480 bp. Profit: 1.6% · 4.1 = 6.6%, 0.66 million.</p></li>
<li><b>Week 4</b><p>The curve turns over: one-year 900, five-year 700. The market is afraid of the coming months.</p></li>
<li><b>Week 5</b><p>Coupon missed, 30 days of grace.</p></li>
<li><b>Week 6</b><span class="who">Determinations Committee</span><p>“Failure to pay.” Auction: 28%.</p></li>
<li><b>Settlement</b><p>7.2 million is received by the fund.</p></li>
<li><b>On the other side</b><p>A pension fund had sold the protection “for a stable income”. It had received 0.06 million in coupons.</p></li>
</ol>`],
    ],
    deals: {
      swap: { w: 740, h: 230, aria: 'Structure of a CDS', nodes: { A: { x: 130, y: 60, label: 'Protection buyer', sub: 'owns the bond', kind: 'me', w: 180 }, B: { x: 610, y: 60, label: 'Protection seller', sub: 'takes over the risk', kind: 'bank', w: 190 }, C: { x: 130, y: 180, label: 'Reference entity', sub: 'debtor', kind: 'mkt', w: 180 } }, edges: [{ from: 'A', to: 'B', label: 'coupon every quarter', color: 'c1', lane: 1 }, { from: 'B', to: 'A', label: 'only in a credit event: notional × (1 − R)', color: 'c2', lane: 1, dash: true }, { from: 'C', to: 'A', label: 'interest', color: 'c3' }], caption: 'The debtor is not a party to the contract: often it does not even know about it.' },
    },
    viz: { ev: vizEv, set: vizSet, up: vizUp, mtm: vizMtm, use: vizUse, crv: vizCrv, basis: vizBasis },
    qa: [
      ['What is a CDS, and what do its parties undertake?', 'A contract in which the protection buyer pays a regular premium, and the protection seller compensates for the loss if a credit event occurs at the reference entity. The buyer is short, the seller long credit risk. It is similar to insurance, but the buyer does not have to own the underlying. It covers bonds of the same or higher ranking.', ['premium vs contingent payment', 'long and short credit', 'pari passu']],
      ['What are credit events, and how is a CDS settled?', 'Bankruptcy, failure to pay and restructuring; the decision is made by the ISDA Determinations Committee by a supermajority. In physical settlement a deliverable bond is exchanged for the notional; in cash settlement (1 − recovery rate) times notional is paid. The basis of payment is the cheapest-to-deliver bond of the same ranking.', ['three events', 'physical, cash', 'cheapest to deliver']],
      ['What determines the price of a CDS and the upfront premium?', 'Probability of default (hazard rate) and loss given default; approximately spread = PD · LGD. Because the coupon is standard, the present value of the difference is paid upfront: approximately (spread − coupon) × duration of the CDS. If the spread exceeds the coupon, the buyer pays, if below, the seller.', ['hazard rate, LGD', 'two legs', '(spread − coupon) × D']],
      ['How can a CDS be used to manage and express opinions on credit risk?', 'A lender reduces exposure by buying protection without selling the loan. An investor can go long with little capital by selling protection. A naked CDS, a long/short position between two debtors, and a curve trade (steepening: buy long-term, sell short-term protection) express opinions on absolute or relative deterioration.', ['hedging', 'long/short', 'curve trade']],
      ['What is a basis trade?', 'The credit spread of the bond and the CDS spread of the same debtor should be approximately equal. If the bond spread is higher, one buys the bond and protection, and earns the difference with credit risk eliminated; if lower, the reverse. The profit is realised if the two converge. Costs, financing and counterparty risk limit it.', ['bond vs CDS spread', 'buy bond + protection', 'convergence']],
    ],
    probs: [
      ['Upfront premium', 'Investment-grade CDS, notional 50 million, spread 145 bp, duration 4.6. Who pays how much? Price?', [
        ['Upfront', T`$$(1.45\% - 1\%)\cdot 4.6 = 2.07\%$$`],
        ['Amount', T`$$50\cdot 2.07\% = 1.035\ \text{million, paid by the buyer}$$`],
        ['Price', T`$$100 - 2.07 = 97.93$$`]]],
      ['High yield', 'High-yield CDS, spread 380 bp, duration 3.9, notional 20 million.', [
        ['Upfront', T`$$(3.80\% - 5\%)\cdot 3.9 = -4.68\%$$`],
        ['Amount', T`$$0.936\ \text{million: the seller pays it to the buyer}$$`]]],
      ['Change in value', 'We sold protection on 30 million at 260 bp. Now 215 bp, duration 3.5. Result?', [
        ['Change', T`$$-(2.15\% - 2.60\%)\cdot 3.5 = +1.575\%$$`],
        ['Amount', T`$$0.47\ \text{million profit}$$`]]],
      ['Index CDS', 'Notional 250 million, 125 names. Two fail, with recoveries of 25% and 50%. Payment? Remaining notional?', [
        ['Part of one name', T`$$250/125 = 2\ \text{million}$$`],
        ['Payment', T`$$2\cdot 0.75 + 2\cdot 0.50 = 2.5\ \text{million}$$`],
        ['Remaining', T`$$246\ \text{million}$$`]]],
      ['Hazard rates', 'Three-year CDS, hazard rates 2%, 3%, 4%, recovery 40%. Probability of survival? Probability of default in the third year? Expected loss without discounting?', [
        ['Survival', T`$$0.98\cdot 0.97\cdot 0.96 = 91.3\%$$`],
        ['Default in year 3', T`$$0.98\cdot 0.97\cdot 0.04 = 3.80\%$$`],
        ['Expected loss', T`$$0.6\cdot(2 + 2.94 + 3.80) = 5.24\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Noor Jansen works at a credit fund. The fund has 40 million of senior bonds of <b>Tarn Air</b>, and buys five-year protection on the same amount: spread 280 bp, coupon 1%, duration 4.4. She believes that the long-term prospects of <b>Belmont Media</b> are deteriorating compared with the short-term ones. For <b>Quarry Steel</b>, the spread of the bond above the reference rate is 330 bp, the CDS spread of the same maturity 265 bp. Three months later the spread of Tarn Air is 410 bp (duration 4.2). Half a year later Tarn Air fails: its senior bonds trade at 34 and 39%, the subordinated ones at 10%.</p>',
    mcq: [
      ['Upfront premium on the Tarn Air CDS:', ['3.17 million, paid by the fund', '3.17 million, paid by the seller', '7.92 million, paid by the fund'], 0, '1.8%·4.4·40.'],
      ['Price of the CDS per 100:', ['92.08', '107.92', '97.20'], 0, '100 − 7.92.'],
      ['Result of the fund on the CDS after three months:', ['+2.18 million', '−2.18 million', '+5.46 million'], 0, '1.3%·4.2·40.'],
      ['Payment after default (cash settlement):', ['26.4 million', '24.4 million', '36.0 million'], 0, '(1 − 0.34)·40: the cheapest senior one.'],
      ['Subordinated bonds cannot be delivered, because:', ['they rank lower than the reference obligation', 'they are too expensive', 'their maturity differs'], 0, 'Protection refers to the seniority of the reference obligation. Only bonds ranking equally or higher can be delivered.'],
      ['For Belmont Noor should:', ['buy long-term, sell short-term protection', 'sell long-term, buy short-term protection', 'sell protection on both'], 0, 'Steepener.'],
      ['Basis trade on Quarry:', ['buy the bond and protection', 'short the bond and sell protection', 'buy the bond, sell protection'], 0, 'The bond pays 330 for the credit risk, protection costs only 265. One collects the higher and pays the lower spread.'],
      ['Its gain before costs, yearly:', ['65 bp', '595 bp', '330 bp'], 0, '330 − 265 = 65 basis points, as long as the position is held and financed at the reference rate.'],
      ['The protection buyer’s position with respect to credit risk:', ['long', 'short', 'neutral'], 1, 'The buyer gains if credit quality deteriorates, like someone who has sold the bond short.'],
      ['Which is not a credit event?', ['bankruptcy', 'downgrade', 'failure to pay'], 1, 'A rating change is an opinion, not a missed payment. The spread rises, but the contract is not triggered.'],
      ['If the expected recovery rate falls with unchanged PD, the CDS spread:', ['rises', 'falls', 'does not change'], 0, 'The spread is approximately PD times loss given default. A lower recovery makes each default more expensive.'],
      ['A debtor’s credit curve slopes down. The market expects:', ['trouble in the near future', 'trouble in the far future', 'constant hazard rate'], 0, 'If short-term protection costs more than long-term, the near future is considered especially dangerous. If the company survives it, things will be calmer.'],
    ],
    sum: {
      formulas: [['one-period spread', T`$(1 - R)\cdot PD$`, ''], ['upfront premium', T`$(\text{spread} - \text{coupon})\cdot D$`, 'positive: buyer pays'], ['price of the CDS', T`$100 - \text{upfront}\,\%$`, ''], ['change in value', T`$\Delta\text{spread}\cdot D\cdot\text{notional}$`, 'for the buyer'], ['cash settlement', T`$(1 - R)\cdot\text{notional}$`, 'cheapest-to-deliver'], ['survival', T`$\prod(1 - h_t)$`, '']],
      mistakes: [['Buyer of protection is long credit.', 'Short.'], ['With a subordinated bond a larger payment.', 'Only the same ranking or higher.'], ['Downgrade: payment.', 'Only a change in market value.'], ['Duration of the bond in the formula.', 'Of the CDS.']],
      terms: [['pari passu', 'of equal ranking'], ['CTD', 'cheapest-to-deliver'], ['naked CDS', 'without owning the bond'], ['succession event', 'change of the debtor'], ['basis', 'CDS spread − bond spread'], ['protection, premium leg', 'the two sides of payments']],
      goals: [['Types, parameters', '<a href="#cd-what">Part 1</a>, T1'], ['Credit events, settlement', '<a href="#cd-event">Part 2</a>, T2, P4'], ['Pricing', '<a href="#cd-price">Part 3</a>, T3, P1–P3, P5'], ['Uses, relative value', '<a href="#cd-use">Part 4</a>, T4–T5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2fi/credit">Credit Analysis Models</a>.',
    },
    defs: { D: ['Duration of the CDS', ''], R: ['Recovery rate', ''], P: ['Probability of default', ''], h: ['Hazard rate', 'Conditional probability of default in year t.'], S: ['Survival probability', ''], F: ['Discount factor', ''] },
    symbols: [['D', 'D'], ['R', 'R'], ['PD', 'P'], ['h_t', 'h'], ['h', 'h'], ['S_{t-1}', 'S'], ['DF_t', 'F']],
    terms: [['ISDA', 'International Swaps and Derivatives Association.'], ['investment grade', 'Rated BBB− or better.'], ['high yield', 'Rated below BBB−.'], ['central clearing', 'A clearing house stands between the parties.'], ['CDO', 'Collateralised debt obligation: debts divided into tranches.'], ['Leveraged buyout', 'Purchase of a company mostly from debt.'], ['Counterparty risk', 'Risk that the other party does not pay.']],
  });
})();
