/* FRM Part II · Credit Risk · Derivatives and Counterparty Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function vizSiz(root) {
    const f = frame(root, 'Where is the dangerous part of the market?', 'Shares of notional; three filters.');
    const o = slider(f.ctr, { label: 'Share traded over the counter', min: 0.5, max: 1, step: 0.01, value: 0.91, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Of this centrally cleared', min: 0, max: 1, step: 0.01, value: 0.6, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Of the bilateral remainder collateralised', min: 0, max: 1, step: 0.01, value: 0.8, format: p0 }, upd);
    function upd() {
      const a = 1 - o.value, b = o.value * c.value, d = o.value * (1 - c.value) * m.value, e = o.value * (1 - c.value) * (1 - m.value); let s = 0;
      f.plot.innerHTML = bars([['On exchanges', a, MUTED], ['OTC, cleared', b, C1], ['Bilateral, collateralised', d, C4], ['Bilateral, without collateral', e, C2]].map(x => { const r = { label: x[0], off: 100 * s, w: 100 * x[1], color: x[2], text: p1(x[1]) }; s += x[1]; return r; }));
      f.out.innerHTML = `<span>Without collateral: <b>${p1(e)}</b> of the whole market</span>`;
      explain(f.calc, [
        ['Three filters one after another:', T`${F(o.value, 2)}\cdot ${F(1 - c.value, 2)}\cdot ${F(1 - m.value, 2)} = ${P(e, 1)}`],
        ['A small part of the notional, but mostly long-term, one-directional business with companies, funds and states: here most of the credit risk is found.', null],
      ]);
    }
    upd();
  }

  function vizExp(root) {
    const f = frame(root, 'Shape of exposure over time', 'Values are proportional to volatility; relative units.');
    let k = 0; ['Interest rate swap', 'Currency swap', 'With collateral'].forEach((n, i) => button(f, n, () => { k = i; upd(); }));
    const t0 = slider(f.ctr, { label: 'Term (years)', min: 1, max: 30, step: 1, value: 5, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the value (million per √year)', min: 1, max: 30, step: 1, value: 8, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Margin period of risk (days)', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const g = t => k === 0 ? s.value * Math.sqrt(t) * (t0.value - t) / t0.value : k === 1 ? s.value * Math.sqrt(t) : s.value * Math.sqrt(Math.min(t, m.value / 250)) * (t0.value - t > 0 ? 1 : 0), X = linspace(0, t0.value, 100), mx = Math.max(...X.map(g)) * 1.96;
      draw(f.plot, { height: 200, x: { domain: [0, t0.value], label: 'Years', format: n0 }, y: { domain: [0, mx * 1.08], label: 'Exposure (million)', format: n0 }, legend: [{ label: 'expected exposure', color: C1 }, { label: 'potential exposure 97.5%', color: C2 }], series: [{ type: 'line', data: X.map(t => [t, phi(0) * g(t)]), color: C1, width: 3 }, { type: 'line', data: X.map(t => [t, 1.96 * g(t)]), color: C2, width: 3 }] });
      const tm = X.reduce((a, t) => g(t) > g(a) + 1e-9 ? t : a, 0);
      f.out.innerHTML = `<span>Peak after <b>${n1(tm)} years</b>: expected <b>${n1(phi(0) * g(tm))}</b>, potential <b>${n1(1.96 * g(tm))} million</b></span>`;
      explain(f.calc, [
        ['Standard deviation σ√t, therefore:', T`EE = \frac{\sigma\sqrt t}{\sqrt{2\pi}}\approx 0.4\,\sigma\sqrt t,\qquad PFE_{97.5\%} = 1.96\,\sigma\sqrt t`],
        [['Two forces: volatility grows with √t, remaining cash flows shrink with T − t. Peak at a third of the term.', 'The exchange of principal at the end keeps the exposure growing until the last day.', 'Only what can happen between the last margin payment and closing out remains.'][k], k === 0 ? T`\sqrt t\,(T-t)\ \text{maximal at}\ t = T/3 = ${F(t0.value / 3, 2)}` : null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'One agreement, one sum', 'Values of four trades with the same partner (million). The partner fails.');
    const S = [12, -7, 5, -9].map((v, i) => slider(f.ctr, { label: `Trade ${i + 1}`, min: -30, max: 30, step: 1, value: v, format: s0 }, upd));
    const R = slider(f.ctr, { label: 'Recovery', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const v = S.map(s => s.value), g = v.reduce((a, x) => a + Math.max(0, x), 0), n = v.reduce((a, x) => a + x, 0), m = Math.max(...v.map(Math.abs), Math.abs(n), 1), row = (l, x) => ({ label: l, off: x < 0 ? 50 + 50 * x / m : 50, w: 50 * Math.abs(x) / m, color: x < 0 ? C2 : C1, text: s0(x) });
      f.plot.innerHTML = bars([...v.map((x, i) => row(`Trade ${i + 1}`, x)), row('Net', n)]);
      f.out.innerHTML = `<span>Exposure without netting: <b>${n0(g)}</b>, with netting: <b>${n0(Math.max(0, n))}</b></span><span>Loss: <b>${n1(g * (1 - R.value))}</b> or <b>${n1(Math.max(0, n) * (1 - R.value))} million</b></span>`;
      explain(f.calc, [
        ['Without a single agreement an administrator could “cherry-pick”: demand payment on trades with a positive value for the estate and leave us as a creditor with the others.', T`\text{gross} = \sum\max(V_i,0) = ${F(g, 0)},\qquad\text{net} = \max\left(\sum V_i,0\right) = ${F(Math.max(0, n), 0)}`],
        ['With n independent equal trades net exposure is on average only 1/√n of gross. Total loss does not disappear: holders of bonds receive correspondingly less.', null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'The dealer in a liquidity squeeze', 'Swap with a customer without collateral, hedge at a bank with daily margin.');
    const x = slider(f.ctr, { label: 'Value of the customer swap for the dealer (million)', min: -50, max: 50, step: 1, value: 20, format: s0 }, upd);
    const c = slider(f.ctr, { label: 'Collateral from the customer (share)', min: 0, max: 1, step: 0.05, value: 0, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Funding spread of the dealer', min: 0, max: 0.05, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const rec = Math.max(0, x.value) * c.value - Math.max(0, -x.value) * c.value, net = -x.value + rec, m = Math.max(Math.abs(x.value), 1), row = (l, v) => ({ label: l, off: v < 0 ? 50 + 50 * v / m : 50, w: 50 * Math.abs(v) / m, color: v < 0 ? C2 : C1, text: s1(v) });
      f.plot.innerHTML = bars([row('Customer swap', x.value), row('Hedge', -x.value), row('Result', 0), row('Margin: money in (+) or out (−)', net)]);
      f.out.innerHTML = `<span>Market risk: <b>0</b></span><span>${net < 0 ? 'Cash needed' : 'Cash received'}: <b>${n1(Math.abs(net))} million</b></span><span>${net < 0 ? 'Cost' : 'Benefit'} a year: <b>${n0(Math.abs(net) * s.value * 1e6)}</b></span>`;
      explain(f.calc, [
        ['Funding cost (FVA) per year:', T`${F(Math.abs(net), 1)}\ \text{m}\cdot ${P(s.value, 2)} = ${F(Math.abs(net) * s.value * 1e6, 0)}`],
        ['The dealer has hedged everything and may fail nevertheless: profit on the customer swap exists on paper, margin on the hedge must be paid in cash.', null],
      ]);
    }
    upd();
  }

  function vizEnt(root) {
    caseLab(root, 'Which structure, which failure?', 'Attempts to make counterparty risk disappear.', [
      ['Insurer with AAA rating guarantees billions of mortgage tranches without posting collateral.', 2, 'Monoline', 'Highly leveraged, one-directional, all on one risk. Downgrade and losses came together.'],
      ['Separately capitalised subsidiary of a bank with a better rating than the parent.', 1, 'Derivatives product company', 'When the parent wobbled, nobody trusted the subsidiary.'],
      ['Assets are transferred to a legally separate company in order to be out of reach of creditors.', 0, 'Special purpose vehicle', 'Danger: a court consolidates it with the parent after all.'],
      ['Specialised company selling credit protection with a sophisticated capital model.', 3, 'Credit derivatives product company', 'Similar errors to monolines, only smaller.'],
      ['After insolvency English and American judges decided differently on the same clause.', 0, 'Special purpose vehicle', 'The dispute about “flip clauses” after Lehman: legal instead of counterparty risk.'],
    ], ['SPV', 'DPC', 'Monoline', 'CDPC']);
  }

  KT.chapter({
    id: 'frm2cr/derivatives2', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · New reading',
    title: 'Derivatives and Counterparty Risk',
    lead: 'A derivative is a promise lasting up to thirty years between two companies that might both not exist by then. This chapter looks at the market from the point of view of those who have to live with this promise: who trades with whom, how one agreement turns a thousand trades into one, and which clever constructions of the past collapsed in 2008.',
    tex: T`EE(t) = \frac{\htmlClass{c-beta}{\sigma\sqrt t}}{\sqrt{2\pi}},\qquad \htmlClass{c-prem}{PFE}_{97.5\%}(t) = 1.96\,\sigma\sqrt t`,
    legend: [['c-beta', 'uncertainty grows with time'], ['c-prem', 'for limits; EE is for prices']],
    story: [
      ['d2-mkt', '<circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/><g fill="currentColor"><circle cx="20" cy="14" r="6"/><circle cx="20" cy="50" r="6"/><circle cx="100" cy="14" r="6"/><circle cx="100" cy="50" r="6"/></g><path d="M25 17 L51 28 M25 47 L51 36 M95 17 L69 28 M95 47 L69 36" stroke="currentColor" stroke-width="4"/>', 'Market structure', 'Dealers in the middle'],
      ['d2-clr', '<path d="M14 32 H104" stroke="currentColor" stroke-width="5"/><circle cx="18" cy="32" r="8" fill="currentColor"/><circle cx="102" cy="32" r="8" fill="currentColor"/><path d="M34 22 H86 V42 H34 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Clearing', 'Between deal and payment'],
      ['d2-mar', '<path d="M10 50 C30 12 60 8 110 50" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 46 H110" stroke="var(--hero-accent)" stroke-width="6"/>', 'Margin', 'What remains of the hump'],
      ['d2-leh', '<path d="M12 56 V34 H28 V56 M34 56 V22 H52 V56 M58 56 V10 H78 V56" fill="currentColor"/><path d="M84 14 L108 54" stroke="var(--hero-accent)" stroke-width="7"/>', 'Lehman lessons', 'Structures that did not last'],
    ],
    secs: [
      ['d2-theory', '0. Theory', 'A promise for thirty years', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Clearing</b><p>Everything between conclusion and fulfilment of a contract.</p></div>
<div><b>Settlement</b><p>Fulfilment of the obligation itself.</p></div>
<div><b>End user</b><p>Company, fund or state with few trades in the same direction.</p></div>
<div><b>ISDA Master Agreement</b><p>Standard contract: all trades form one agreement.</p></div>
<div><b>Close-out netting</b><p>On default everything is terminated and offset.</p></div>
<div><b>Variation margin</b><p>Covers the change in value so far.</p></div>
<div><b>Initial margin</b><p>Covers the possible change until closing out.</p></div>
<div><b>EE, PFE</b><p>Average; high percentile of future exposure.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1981 IBM and the World Bank exchanged payments in Swiss francs and marks for dollars: the first well-known swap. Every contract was negotiated from scratch until in 1987 a group of dealers wrote a common master agreement: the beginning of ISDA. When Lehman failed in 2008, it had about 900,000 open derivatives. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: exposure is an option</h3>
<p>If the partner fails and the contract has a positive value for us, we lose it. If it has a negative one, we still owe. Our exposure is <em>max(V, 0)</em>: we have sold the partner an option on their own failure. This is why it grows with volatility even if the contract is worth nothing today.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Normal value with mean zero.</b> Swaps often have a drift, for example with a steep curve.</p>
<p><b>2. Netting is enforceable.</b> Not in every country: legal opinions are necessary.</p>
<p><b>3. Default and value are independent.</b> See <a href="#/frm2cr/derivcredit">wrong-way risk</a>.</p>
</div>`],
      ['d2-mkt', '1. Market structure', 'Dealers in the middle', T`
<table class="t"><thead><tr><th></th><th>Exchange</th><th>Over the counter</th></tr></thead><tbody>
<tr><td>Terms</td><td>standardised</td><td>individual</td></tr>
<tr><td>Partner</td><td>clearing house</td><td>original partner or clearing house</td></tr>
<tr><td>Term</td><td>short</td><td>up to decades</td></tr>
<tr><td>Way out</td><td>opposite trade</td><td>often consent of the partner needed</td></tr>
</tbody></table>
<viz vizSiz>
<p>Notional exaggerates risk; gross market value is closer to replacement cost, and after netting even less remains.</p>
<table class="t"><thead><tr><th>Participant</th><th>Portfolio</th><th>Collateral</th></tr></thead><tbody>
<tr><td>Large dealers</td><td>broad, hedged, all asset classes</td><td>daily with each other</td></tr>
<tr><td>Medium banks</td><td>smaller, often regional</td><td>mostly</td></tr>
<tr><td>End users</td><td>few trades in one direction</td><td>often none</td></tr>
</tbody></table>`],
      ['d2-clr', '2. Clearing', 'Between deal and payment', T`
<p>With a share, clearing lasts one or two days. With a swap it lasts as long as the contract: valuing, paying, demanding margin, for years.</p>
<viz vizNet>
<h3>Events of default under the ISDA agreement</h3>
<p>Failure to pay; breach of agreement; failure of credit support; misrepresentation; default under a specified transaction; cross default; bankruptcy; merger without assumption of obligations.</p>
<p>Since 2009 (G20 in Pittsburgh): standardised contracts through clearing houses, reporting of all trades, higher capital for the rest; since 2011 margin for non-cleared contracts too. Clearing houses: <a href="#/frm2cr/ccp">Central clearing</a>.</p>`],
      ['d2-mar', '3. Margin', 'What remains of the hump', T`
<viz vizExp>
<viz vizLiq>
<deal dealSq>`],
      ['d2-leh', '4. Lehman lessons', 'Structures that did not last', T`
<viz vizEnt>
<table class="t"><thead><tr><th>Structure</th><th>Idea</th><th>What went wrong</th></tr></thead><tbody>
<tr><td>SPV</td><td>legal separation of assets</td><td>consolidation, contradictory judgments</td></tr>
<tr><td>DPC</td><td>separately capitalised subsidiary</td><td>shaken along with the parent</td></tr>
<tr><td>Monoline</td><td>AAA insurer</td><td>wrong-way risk, no collateral</td></tr>
<tr><td>CDPC</td><td>DPC for credit derivatives</td><td>the same mistake</td></tr>
</tbody></table>
<p><b>Common lesson:</b> counterparty risk did not disappear, it became legal, operational and market risk. Collateral likewise changes it into liquidity risk. General introduction: <a href="#/frm2cr/derivatives">Derivatives and counterparty risk</a>, <a href="#/frm1fmp/otc">OTC markets (Part I)</a>.</p>`],
      ['d2-prac', 'In practice', 'The first hour after a counterparty fails', T`
<ol class="steps">
<li><b>Confirm the event</b><span class="who">legal department</span><p>Bankruptcy filing at 1:45 in the morning.</p></li>
<li><b>Stop payments</b><span class="who">operations</span><p>Block all outgoing payments of the day.</p></li>
<li><b>Find all contracts</b><span class="who">operations</span><p>1,840 trades with seven legal entities.</p></li>
<li><b>Serve notice</b><span class="who">legal department</span><p>Early termination, in the prescribed form.</p></li>
<li><b>Value</b><span class="who">trading</span><p>Quotes from three dealers per class.</p></li>
<li><b>Net</b><span class="who">risk control</span><p>+312 and −274 million: claim 38.</p></li>
<li><b>Realise collateral</b><span class="who">treasury</span><p>31 million in government bonds.</p></li>
<li><b>Hedge anew</b><span class="who">trading</span><p>First roughly with futures, then swap by swap.</p></li>
</ol>`],
    ],
    deals: { dealSq: { w: 740, h: 180, aria: 'Dealer between customer and hedging bank', nodes: { C: { x: 95, y: 80, label: 'Customer', sub: 'no collateral', kind: 'mkt', w: 130 }, D: { x: 370, y: 80, label: 'Dealer', sub: 'market risk zero', kind: 'me', w: 140 }, H: { x: 645, y: 80, label: 'Hedging bank', sub: 'daily margin', kind: 'bank', w: 140 } }, edges: [{ from: 'C', to: 'D', label: 'owes 20', color: 'c1', dash: true }, { from: 'D', to: 'H', label: '20 in cash', color: 'c2' }], caption: 'The dealer’s gain is a claim, its loss is cash. The difference has to be borrowed.' } },
    viz: { vizSiz, vizNet, vizExp, vizLiq, vizEnt },
    qa: [
      ['How does counterparty risk differ from lending risk?', 'With a loan the amount is known and only the lender bears the risk. With a derivative the future value is uncertain and may be positive or negative, so the exposure is random and the risk bilateral. It behaves like an option sold to the counterparty. Notional says little; expected and potential exposure are measured instead.', ['random amount', 'bilateral', 'option']],
      ['Why is the single agreement in the ISDA contract so important?', 'All trades are parts of one contract. On default they are terminated together and combined into one net sum. Without it an administrator could demand payment on trades favourable to the estate and not perform the others (cherry-picking), so exposure would be the sum of all positive values.', ['one contract', 'net sum', 'no cherry-picking']],
      ['Explain the typical shape of exposure for interest rate and currency swaps.', 'With interest rate swaps uncertainty rises with the square root of time while the number of remaining payments falls: a hump with its peak at about one third of the term. With currency swaps principal is exchanged at the end, so exposure keeps growing until maturity and is considerably greater. Collateral reduces both to movements in the margin period of risk.', ['√t against remaining term', 'final exchange', 'margin period']],
      ['Why did monoline insurers fail?', 'They guaranteed mortgage securities with high leverage, relying on their AAA rating and therefore without posting collateral. Their portfolio was one-directional and concentrated on the US housing market. When losses occurred their own rating fell, at the very moment when protection was needed: wrong-way risk. Buyers had to write off their protection.', ['leverage', 'no collateral', 'wrong-way risk']],
      ['How can a perfectly hedged dealer get into liquidity difficulties?', 'A swap with a customer without collateral is hedged with a mirror-image swap subject to daily margin. If the customer swap gains value, the hedge loses the same amount: the overall result is zero, but margin has to be paid in cash while the gain is only a claim. The cost of funding is the funding valuation adjustment.', ['result zero', 'cash outflow', 'FVA']],
    ],
    probs: [
      ['Netting (2 points)', 'Values 12, −7, 5, −9 million. Gross and net exposure? Loss with 40% recovery?', [
        ['Exposure', T`$$17;\ 1$$`],
        ['Loss', T`$$10.2;\ 0.6\ \text{million}$$`]]],
      ['EE and PFE (3 points)', 'Annual standard deviation of the value 8 million. EE and 97.5% PFE after one and two years?', [
        ['One year', T`$$0.399\cdot 8 = 3.19;\quad 1.96\cdot 8 = 15.7$$`],
        ['Two years', T`$$4.51;\quad 22.2$$`],
        ['Reading', 'Twice the time, only 1.41 times the exposure.']]],
      ['Hump (3 points)', 'Swap over five years, exposure ∝ √t (5 − t). Compare 1, 1.67, 3 and 4 years.', [
        ['Values', T`$$4.00;\ 4.30;\ 3.46;\ 2.00$$`],
        ['Peak', T`$$t = 5/3$$`]]],
      ['Funding (2 points)', 'Customer swap +20 million without collateral, hedge with margin, funding spread 1%. Cash requirement and annual cost?', [
        ['Cash', T`$$20\ \text{million}$$`],
        ['Cost', T`$$200{,}000$$`]]],
      ['Market (2 points)', '91% OTC, of which 60% cleared, of the rest 80% collateralised. Share without collateral? Effect if the share cleared rises to 80%?', [
        ['Today', T`$$0.91\cdot 0.4\cdot 0.2 = 7.3\%$$`],
        ['With 80%', T`$$0.91\cdot 0.2\cdot 0.2 = 3.6\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Cassel has an interest rate swap (nine years) and a currency swap (nine years) of the same size with municipality Norden, neither with collateral. It hedged both at dealers with daily margin. Values: interest rate swap +14, currency swap −5 million. In addition it bought protection on mortgage bonds from monoline Aegis (AAA, no collateral). A master agreement with Norden exists, but the legal opinion on netting with municipalities is missing.</p>',
    mcq: [
      ['Case: exposure to Norden with cautious calculation:', ['14 million, because netting is not certain', '9 million', '19 million', '0'], 0, 'Without a legal opinion only gross positive values may be assumed.'],
      ['Case: exposure of the interest rate swap will peak after about:', ['three years', 'nine years', 'four and a half years', 'one month'], 0, 'At a third of the term, if simplified as √t (T − t).'],
      ['Case: cash situation from the hedges:', ['a net 9 million has been paid as margin', '9 million has been received', 'nothing, since Norden posts no collateral', '19 million has been paid'], 0, 'The hedges lost 14 and gained 5 million; both are settled in cash.'],
      ['Case: the main danger with Aegis is:', ['its failure would probably coincide with losses on mortgage bonds', 'excessively high collateral', 'interest rate risk', 'early repayment'], 0, 'Wrong-way risk: its AAA rating depends on the same market.'],
      ['Compared with an interest rate swap, a currency swap of the same term has:', ['higher exposure, growing until the end', 'lower exposure', 'exposure only on the first day', 'no exposure'], 0, 'Because principal amounts are exchanged at maturity.'],
      ['Initial margin covers:', ['possible changes in value during closing out', 'changes in value so far', 'the notional', 'operating costs'], 0, 'Changes to date are covered by variation margin.'],
      ['Twenty independent trades of equal size: net exposure is on average about ... of gross.', ['22%', '5%', '100%', '50%'], 0, '1/√20.'],
      ['Netting has the consequence for a bankrupt bank’s bondholders that:', ['less is left for them', 'they receive more', 'they are paid first', 'nothing changes'], 0, 'Derivative partners are satisfied in advance through offsetting; loss is only redistributed.'],
      ['A derivatives product company was intended to:', ['offer a better rating than its parent bank', 'avoid tax', 'trade shares', 'replace the ISDA agreement'], 0, 'In 2008 this rating proved to be dependent on the parent.'],
      ['Cross default means that:', ['default on another debt also counts as default here', 'both parties default', 'default on netting', 'the trade is cancelled at no cost'], 0, 'One may thus act before the partner has missed a payment here.'],
      ['The G20 decisions of 2009 demanded:', ['central clearing of standardised derivatives', 'a ban on OTC derivatives', 'abolition of margin', 'trading by states only'], 0, 'As well as reporting obligations and higher capital for non-cleared contracts.'],
      ['For setting credit limits one normally uses:', ['potential future exposure (high percentile)', 'expected exposure', 'notional', 'current value'], 0, 'Expected exposure is used for pricing.'],
    ],
    sum: {
      formulas: [['EE', T`$0.4\,\sigma\sqrt t$`, 'normal, mean zero'], ['PFE', T`$1.96\,\sigma\sqrt t$`, '97.5%'], ['peak of a swap', T`$T/3$`, ''], ['netting', T`$1/\sqrt n$`, 'independent trades']],
      mistakes: [['Notional = risk.', 'Replacement cost.'], ['Hedged = no danger.', 'Liquidity.'], ['AAA replaces collateral.', 'Monolines.'], ['Netting reduces total loss.', 'It redistributes.']],
      terms: [['ISDA', 'International Swaps and Derivatives Association'], ['cherry-picking', 'performing only favourable contracts'], ['FVA', 'funding valuation adjustment'], ['flip clause', 'order of payment changes on default'], ['bilateral', 'directly between two parties']],
      goals: [['Exchange and OTC, participants', '<a href="#d2-mkt">Part 1</a>, T1, P5'], ['Clearing, ISDA, netting', '<a href="#d2-clr">Part 2</a>, T2, P1'], ['Exposure profile, margin', '<a href="#d2-mar">Part 3</a>, T3, T5, P2, P3, P4'], ['SPV, DPC, monoline', '<a href="#d2-leh">Part 4</a>, T4']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2cr/creditderiv">Credit Derivatives</a>. Next: <a href="#/frm2cr/ccp">Central Clearing</a>.',
    },
    defs: { EE: ['Expected exposure', ''], PFE: ['Potential future exposure', ''], sig: ['Annual volatility of the value', ''], t: ['Time', 'In years.'], T: ['Term', ''], V: ['Value of the contract', ''] },
    symbols: [['EE', 'EE'], ['EE(t)', 'EE'], ['PFE', 'PFE'], [T`\sigma`, 'sig'], ['V_i', 'V']],
    terms: [['notional', 'Amount on which payments are calculated.'], ['wrong-way risk', 'Exposure rises when the partner weakens.'], ['administrator', 'Person appointed to manage an insolvent company.']],
  });
})();
