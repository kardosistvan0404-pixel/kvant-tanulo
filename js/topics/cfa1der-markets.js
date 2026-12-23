/* CFA Level I · Derivatives · Reading 66: Derivative Instrument and Derivative Market Features
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, an } = KT.tools;

  function vizFwd(root) {
    const f = frame(root, 'The result of a forward at settlement', 'Agreed today: 200 shares in three months at the forward price. What is the share worth on that day?');
    const k = slider(f.ctr, { label: 'Forward price', min: 30, max: 60, step: 1, value: 45, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Spot price at settlement', min: 10, max: 80, step: 1, value: 52, format: n0 }, upd);
    function upd() {
      const g = 200 * (s.value - k.value), m = 200 * 70;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [10, 80], label: 'Spot price at settlement', format: n0 }, y: { domain: [-10500, 10500], label: 'Result', format: n0 }, legend: [{ label: 'buyer (long)', color: C3 }, { label: 'seller (short)', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: k.value, color: MUTED }, { type: 'line', data: [[10, 200 * (10 - k.value)], [80, 200 * (80 - k.value)]], color: C3, width: 3 }, { type: 'line', data: [[10, -200 * (10 - k.value)], [80, -200 * (80 - k.value)]], color: C2, width: 3 }, { type: 'points', data: [[s.value, g]], color: C3, r: 7 }, { type: 'points', data: [[s.value, -g]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Buyer: <b>${n0(g)}</b></span><span>Seller: <b>${n0(-g)}</b></span><span>Together: <b>0</b></span>`;
      explain(f.calc, [
        ['The buyer pays the agreed price, and receives something that is worth the spot price:', T`200\cdot(${s.value} - ${k.value}) = ${F(g, 0)}`],
        ['The seller gets the same with opposite sign:', T`200\cdot(${k.value} - ${s.value}) = ${F(-g, 0)}`],
        ['With physical delivery the shares and the full price change hands:', T`200\cdot ${k.value} = ${F(200 * k.value, 0)}`],
        [g === 0 ? 'The two prices are equal: nobody owes anything.' : `With cash settlement only the difference is paid, by the ${g > 0 ? 'seller to the buyer' : 'buyer to the seller'}. The economic result is the same.`, null],
      ]);
    }
    upd();
  }

  function vizHedge(root) {
    const f = frame(root, 'What does a hedge do to the farmer?', 'Harvest: 500 tonnes of wheat. The forward price is 210 per tonne. Which part should be sold in advance?');
    const h = slider(f.ctr, { label: 'Part sold forward', min: 0, max: 1.5, step: 0.05, value: 0.6, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Price at harvest', min: 120, max: 300, step: 5, value: 160, format: n0 }, upd);
    function upd() {
      const R = x => 500 * x + h.value * 500 * (210 - x), c = 500 * s.value, g = h.value * 500 * (210 - s.value);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [120, 300], label: 'Price at harvest', format: n0 }, y: { domain: [40, 160], label: 'Revenue (thousand)', format: n0 }, legend: [{ label: 'without forward', color: MUTED }, { label: 'with forward', color: C1 }], series: [{ type: 'line', data: [[120, 60], [300, 150]], color: MUTED, width: 2.5, dash: '5 4' }, { type: 'line', data: [[120, R(120) / 1000], [300, R(300) / 1000]], color: C1, width: 3 }, { type: 'points', data: [[s.value, R(s.value) / 1000]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Revenue: <b>${n0(R(s.value))}</b></span><span>${h.value === 0 ? 'No hedge' : h.value < 1 ? 'Partial hedge' : h.value === 1 ? 'Full hedge' : 'More than hedged: this is already speculation'}</span>`;
      explain(f.calc, [
        ['Sale of the harvest in the market:', T`500\cdot ${s.value} = ${F(c, 0)}`],
        ['Result of the short forward:', T`${F(h.value)}\cdot 500\cdot(210 - ${s.value}) = ${F(g, 0)}`],
        ['Together:', T`${F(c, 0)} ${g < 0 ? '-' : '+'} ${F(Math.abs(g), 0)} = ${F(c + g, 0)}`],
        [h.value === 1 ? 'The line is horizontal: whatever happens to the price, revenue is 105,000.' : h.value < 1 ? 'The steeper the line, the more risk has been kept.' : 'The line slopes downwards: now a rising price would hurt.', null],
      ]);
    }
    upd();
  }

  function vizCcp(root) {
    const f = frame(root, 'What if somebody does not pay?', 'Three dealers owe each other from earlier trades: A owes B 80, B owes C 60, C owes A 50 (million).');
    const m = slider(f.ctr, { label: 'Market', min: 0, max: 1, step: 1, value: 0, format: x => ['bilateral (OTC)', 'central counterparty'][x] }, upd);
    const r = slider(f.ctr, { label: 'If A fails, it still pays', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Margin deposited by A', min: 0, max: 40, step: 5, value: 20, format: n0 }, upd);
    function upd() {
      const L = m.value ? Math.max(0, 30 * (1 - r.value) - g.value) : 80 * (1 - r.value);
      f.plot.innerHTML = bars(m.value ? [{ label: 'A owes the CCP (net)', w: 30, color: C2, text: '30' }, { label: 'CCP owes B (net)', w: 20, color: C3, text: '20' }, { label: 'CCP owes C (net)', w: 10, color: C3, text: '10' }, { label: 'Unpaid by A', w: 30 * (1 - r.value), color: C4, text: n1(30 * (1 - r.value)) }, { label: 'Left after margin', w: L, color: C5, text: n1(L) }] : [{ label: 'A owes B', w: 80, color: C2, text: '80' }, { label: 'B owes C', w: 60, color: C1, text: '60' }, { label: 'C owes A', w: 50, color: C1, text: '50' }, { label: 'Loss of B', w: L, color: C5, text: n1(L) }]);
      f.out.innerHTML = `<span>${m.value ? 'Loss borne by the clearing house' : 'Loss of dealer B alone'}: <b>${n1(L)}</b></span>`;
      explain(f.calc, m.value ? [
        ['The central counterparty stands between everyone, so only net amounts remain. A owes 80, and is owed 50:', T`80 - 50 = 30`],
        ['A fails, and pays only a part:', T`30\cdot(1 - ${F(r.value)}) = ${F(30 * (1 - r.value), 1)}`],
        ['The margin of A is used first:', T`\max(0;\ ${F(30 * (1 - r.value), 1)} - ${g.value}) = ${F(L, 1)}`],
        ['B and C are paid in full. The price: risk is concentrated in one place, so the clearing house itself must never fail.', null],
      ] : [
        ['Every claim exists separately. A pays only a part of 80 to B:', T`80\cdot(1 - ${F(r.value)}) = ${F(L, 1)}`],
        ['B still owes C 60, and may get into trouble itself. The failure can go round.', null],
        ['No margin is required here (in reality it can be agreed upon).', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1der/markets',
    kicker: 'CFA Level I · Derivatives · Reading 66',
    title: 'Derivative Instruments and Derivative Markets',
    lead: 'A farmer is afraid that wheat will be cheap in autumn. A baker is afraid that it will be expensive. If they agree on the price today, neither has to be afraid. This is a derivative: an agreement on the future, whose value depends on something else. The chapter shows the parts of such a contract, who is on which side, and where it is traded.',
    story: [
      ['dm-def', '<circle cx="34" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="3"/><path d="M52 32 H72" stroke="var(--hero-accent)" stroke-width="4"/><path d="M76 14 H108 V50 H76 Z M82 24 H102 M82 32 H102 M82 40 H96" fill="none" stroke="currentColor" stroke-width="3"/>', 'The contract', 'Price today, trade later'],
      ['dm-risk', '<path d="M12 12 L108 52" stroke="currentColor" stroke-width="3"/><path d="M12 32 H108" stroke="var(--hero-accent)" stroke-width="5"/>', 'Hedging', 'Who takes the risk?'],
      ['dm-und', '<path d="M18 54 V30 M38 54 V18 M58 54 V38 M78 54 V12 M98 54 V26" stroke="currentColor" stroke-width="7"/><path d="M78 54 V12" stroke="var(--hero-accent)" stroke-width="7"/>', 'Underlying', 'Share, rate, weather'],
      ['dm-mkt', '<circle cx="60" cy="32" r="12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M20 12 L48 26 M20 52 L48 38 M100 12 L72 26 M100 52 L72 38" stroke="currentColor" stroke-width="3"/>', 'Markets', 'Exchange or dealer'],
    ],
    secs: [
      ['dm-theory', 'Theory', 'Theory: selling risk', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Derivative</b><p>A contract whose value is derived from something else.</p></div>
<div><b>Underlying</b><p>That something: a share, bond, index, currency, rate, commodity.</p></div>
<div><b>Spot price</b><p>Price in the cash market, for immediate delivery.</p></div>
<div><b>Forward price</b><p>Price agreed today for a future trade.</p></div>
<div><b>Settlement (maturity) date</b><p>When the contract is fulfilled.</p></div>
<div><b>Long / short</b><p>Who buys / who sells. The long gains if the price rises.</p></div>
<div><b>Hedge</b><p>Reducing an existing risk with an opposite position.</p></div>
<div><b>Counterparty credit risk</b><p>The danger that the other party will not pay.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>From 1730 rice was traded in <b>Dojima</b>, Osaka, not only in sacks, but also “on the books”. The samurai received their salary in rice, and wanted to know months ahead how much money they would have. Merchants sold and bought rice to be delivered later, differences were settled in cash, and a clearing house stood behind the trades. It had almost everything a modern futures exchange has, a hundred years before Chicago. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: risk does not disappear, it changes hands</h3>
<p>If somebody wants to get rid of a risk, somebody else has to take it. This may be a person with the <b>opposite</b> risk (then both are calmer), or a <b>speculator</b>, who takes it on in the hope of a profit. A derivative is a zero-sum game: the gain of one party is the loss of the other. The benefit is still real, because the risk ends up with those who bear it more easily.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. At the start the contract is worth zero.</b> The forward price is chosen so that it is fair to both. Therefore nobody pays anything on the first day. (Options are different.)</p>
<p><b>2. The other party pays.</b> In a dealer market this is not certain. Clearing houses were invented for this reason.</p>
<p><b>3. The size matches the exposure.</b> A hedge works fully only if size, date and underlying are the same as in the original risk.</p>
<p><b>4. We ignore trading costs.</b> With them physical delivery and cash settlement would differ slightly.</p>
</div>`],
      ['dm-def', 'Contract', 'Parts of a derivative contract', T`
<p>“Party A buys 200 shares of Norvik from party B three months from now at 45 each.” Everything is in this one sentence:</p>
<table class="t"><tr><th>Element</th><th>Here</th></tr>
<tr><td>Underlying</td><td>share of Norvik</td></tr>
<tr><td>Contract size</td><td>200 shares</td></tr>
<tr><td>Forward price</td><td>45</td></tr>
<tr><td>Settlement date</td><td>in three months</td></tr>
<tr><td>Settlement</td><td>physical (deliverable) or in cash</td></tr>
<tr><td>Value today</td><td>0 for both parties</td></tr></table>
<deal fwd>
<viz fwd>
<div class="compare">
<div><b>Deliverable contract</b><p>The seller really hands over the shares, the buyer pays the whole price.</p></div>
<div><b>Cash-settled contract</b><p>Only the difference is paid. Shares may be bought in the market. For the parties it comes to the same thing.</p></div>
</div>`],
      ['dm-risk', 'Risk', 'Hedger and speculator', T`
<viz hedge>
<div class="box key"><p><b>Rule for remembering:</b> do now in the derivatives market what you will have to do later in the real one. The baker will <i>buy</i> wheat, therefore they buy forward. The farmer will <i>sell</i> wheat, so they sell forward.</p></div>
<table class="t"><tr><th>Who?</th><th>Risk before</th><th>Risk after</th></tr>
<tr><td><b>Hedger</b></td><td>present</td><td>smaller (partial hedge) or none (full hedge)</td></tr>
<tr><td><b>Speculator</b></td><td>none</td><td>present, deliberately</td></tr></table>
<h3>Why not simply sell the share?</h3>
<ul>
<li><b>Little money</b> is enough for a large exposure (high leverage).</li>
<li><b>Transaction costs</b> are often lower.</li>
<li>It <b>moves the price of the underlying</b> less than a large order in the cash market.</li>
</ul>`],
      ['dm-und', 'Underlying', 'What can the underlying be?', T`
<table class="t"><tr><th>Underlying</th><th>Uncertainty</th><th>Example of a user</th></tr>
<tr><td><b>Share, share index</b></td><td>price or level of the index</td><td>a fund manager sells an index forward for a few weeks, without selling a single share</td></tr>
<tr><td><b>Bond, bond index</b></td><td>bond price</td><td>an insurer obtains corporate bond exposure quickly</td></tr>
<tr><td><b>Interest rate</b></td><td>future level of the rate</td><td>a borrower fixes the interest of a future loan</td></tr>
<tr><td><b>Currency</b></td><td>exchange rate</td><td>an exporter sells the pounds they will receive</td></tr>
<tr><td><b>Commodity</b></td><td>price; hard (mined: gold, oil) and soft (grown: coffee, cattle)</td><td>an airline buys fuel forward</td></tr>
<tr><td><b>Credit</b></td><td>default of a borrower</td><td>a bank buys protection on a loan (CDS)</td></tr>
<tr><td><b>Other</b></td><td>weather, cryptocurrency, longevity</td><td>a ski resort insures itself against a winter without snow</td></tr></table>
<div class="box warn"><p><b>Watch the direction with interest rates.</b> The buyer of an interest rate forward gains if the <b>rate rises</b>. The buyer of a bond forward loses in the same case, because the price of the bond falls.</p></div>
<h3>Four families in one sentence each</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Forward, futures</span><p>Both parties are obliged to trade later at the agreed price.</p></div>
<div class="fcard"><span class="flabel">Swap</span><p>A series of exchanges, for example fixed for floating interest.</p></div>
<div class="fcard"><span class="flabel">Option</span><p>Right to buy (call) or sell (put), without obligation.</p></div>
<div class="fcard"><span class="flabel">Credit derivative</span><p>Pays if a borrower fails.</p></div>
</div>`],
      ['dm-mkt', 'Markets', 'Exchange-traded and over-the-counter markets', T`
<deal clear>
<table class="t"><tr><th></th><th>Exchange-traded</th><th>Over-the-counter (OTC)</th></tr>
<tr><td>Where?</td><td>centralized exchange</td><td>network of dealers</td></tr>
<tr><td>Contract</td><td>standardized</td><td>custom-made</td></tr>
<tr><td>Liquidity, costs</td><td>more liquid, cheaper</td><td>less liquid, more expensive</td></tr>
<tr><td>Transparency, regulation</td><td>high</td><td>low</td></tr>
<tr><td>Counterparty risk</td><td>taken over by the clearing house</td><td>borne by the parties</td></tr>
<tr><td>Collateral</td><td>initial deposit, and more if the position loses</td><td>by agreement, often none</td></tr>
<tr><td>Examples</td><td>futures, many options</td><td>forwards, most swaps, some options</td></tr>
<tr><td>Why is it chosen?</td><td>easy to close: a trade in the opposite direction is enough</td><td>exact size and date, privacy</td></tr></table>
<p><b>Dealers</b> live from the difference between bid and ask prices, not from betting. <b>Clearing</b> is recording and checking the trade and handling the payments; <b>settlement</b> is the final exchange.</p>
<h3>After 2008: central clearing of OTC trades</h3>
<ol class="steps">
<li><b>Two dealers agree on a swap</b><p>As before, directly.</p></li>
<li><b>The trade is sent to a platform</b><span class="who">swap execution facility (SEF)</span></li>
<li><b>Novation</b><span class="who">central counterparty (CCP)</span><p>One contract becomes two. The CCP is the partner in both.</p></li>
<li><b>Margin</b><p>Both of them deposit collateral.</p></li>
</ol>
<viz ccp>
<p>Counterparty risk falls, disclosure improves. In return, the remaining risk is <b>concentrated</b> in one institution.</p>`],
      ['dm-prac', 'In practice', 'How is it done in practice? A furniture maker hedges pounds', T`
<p>“Lark Furniture” in Austria will receive 2 million pounds from a British customer in five months. Costs are in euros.</p>
<ol class="steps">
<li><b>Risk</b><span class="who">finance director</span><p>If the pound weakens from 1.16 to 1.08 euros, 160,000 euros are missing, which is the entire profit of the order.</p></li>
<li><b>Exchange or bank?</b><p>Futures exist only for standard dates and sizes. The payment is due on the 17th: a forward from a bank fits.</p></li>
<li><b>Offer</b><span class="who">bank</span><p>2 million pounds in five months at 1.152.</p></li>
<li><b>Contract</b><p>Lark sells the pounds forward. It pays nothing now, but the bank checks its creditworthiness.</p></li>
<li><b>Five months later</b><p>The spot rate is 1.20. Lark hands over the pounds, and receives 2,304,000 euros. In the market it would have got 2,400,000.</p></li>
<li><b>Was it a mistake?</b><span class="who">finance director</span><p>No. The aim was not to earn from the pound, but to be able to count on the revenue. Not hedging would have been the bet.</p></li>
<li><b>The bank</b><p>It did not bet either. On the same day it sold the pounds on to an importer and to other dealers. It lives from the spread.</p></li>
</ol>`],
    ],
    deals: {
      fwd: { w: 720, h: 160, aria: 'Forward contract', nodes: { A: { x: 120, y: 85, label: 'Party A', sub: 'long, buyer', kind: 'me', w: 140 }, B: { x: 600, y: 85, label: 'Party B', sub: 'short, seller', kind: 'bank', w: 140 } }, edges: [{ from: 'A', to: 'B', label: 'in 3 months: 200 × 45 = 9,000', color: 'c4', lane: 1 }, { from: 'B', to: 'A', label: 'in 3 months: 200 shares', color: 'c1', lane: 1 }], caption: 'Today only the promise is exchanged. Both parties are obliged.' },
      clear: { w: 720, h: 230, aria: 'Clearing house between buyer and seller', nodes: { A: { x: 100, y: 65, label: 'Buyer', sub: 'long', kind: 'me', w: 120 }, H: { x: 360, y: 65, label: 'Clearing house', sub: 'partner of both', kind: 'bank', w: 160 }, B: { x: 620, y: 65, label: 'Seller', sub: 'short', kind: 'me', w: 120 }, X: { x: 360, y: 185, label: 'Exchange', sub: 'rules, trading', kind: 'mkt', w: 140 } }, edges: [{ from: 'A', to: 'H', label: 'margin', color: 'c4' }, { from: 'B', to: 'H', label: 'margin', color: 'c4' }, { from: 'X', to: 'H', label: 'trades', color: 'c1', dash: true }], caption: 'Novation: the buyer and the seller do not depend on each other any more, only on the clearing house.' },
    },
    viz: { fwd: vizFwd, hedge: vizHedge, ccp: vizCcp },
    qa: [
      ['Define a derivative, and list the basic elements of a forward contract.', 'A derivative is a contract whose value depends on the value of another asset or variable, the underlying. A forward is an agreement between two parties to trade the underlying later. It specifies the underlying, the contract size, the forward price, the settlement date, and whether it is settled by delivery or in cash. The forward price is set so that the contract is worth zero to both at the start.', ['value from underlying', 'size, price, date', 'settlement form', 'zero initial value']],
      ['Explain the difference between hedging and speculating with the same contract.', 'The contract is the same, what differs is the situation of the user. A hedger already has a risk and takes an opposite position, so the total risk falls. A speculator has no such exposure, so the contract creates a new risk for them, in the hope of a profit. For example, an airline that buys oil forward is hedging, while a fund that does the same without needing oil is speculating.', ['existing exposure', 'offsetting', 'new risk', 'example']],
      ['Compare exchange-traded and OTC derivatives.', 'Exchange-traded contracts are standardized, traded in a central place, more liquid, more transparent, more strictly regulated and cheaper to trade. A clearing house becomes the partner of both parties and requires margin, so counterparty risk is minimal. OTC contracts are made by dealers and can be tailored to size, date and underlying. The price of this is lower liquidity and transparency, higher costs, and counterparty credit risk, unless the trade is centrally cleared.', ['standardized vs custom', 'liquidity, transparency', 'clearing house', 'counterparty risk']],
      ['What is the central clearing mandate, and what are its advantage and disadvantage?', 'After the crisis of 2008 regulators required many swaps to be cleared by a central counterparty. Dealers report the trade, and the CCP replaces it with two contracts, being the counterparty in both. The advantage is lower counterparty risk, netting and better transparency. The disadvantage is that risk is concentrated in the CCP, so its failure would threaten the entire system.', ['swaps', 'novation', 'lower credit risk', 'concentration']],
      ['Why may someone use a derivative instead of buying or selling the underlying?', 'Because exposure can be obtained or removed with little cash, transaction costs are often lower, and a large trade moves the price of the underlying less. A fund manager can, for example, reduce equity exposure for a month by selling an index forward, without selling dozens of shares and buying them back.', ['small cash requirement', 'lower costs', 'less market impact']],
    ],
    probs: [
      ['Settlement of a forward', 'You sold 1,500 barrels of oil forward at 72. At settlement the spot price is 66.5. How much is your result, and who pays with cash settlement?', [
        ['Short position', T`$$1{,}500\cdot(72 - 66.5) = 8{,}250$$`],
        ['Cash settlement', 'The buyer pays you 8,250.']]],
      ['Partial hedge', 'A mine will sell 4,000 ounces. It sells 70% forward at 1,900. The spot price at delivery is 1,780. How much is the average price it achieves?', [
        ['Hedged part', T`$$0.7\cdot 1{,}900 = 1{,}330$$`],
        ['Unhedged part', T`$$0.3\cdot 1{,}780 = 534$$`],
        ['Average', T`$$1{,}330 + 534 = 1{,}864$$ Without a hedge it would be 1,780.`]]],
      ['Currency hedge', 'A company has to pay 3 million dollars in half a year. The forward rate is 0.92 euros per dollar. In half a year the spot rate is 0.97. What did the company do, how much does it pay, and how much did the hedge save?', [
        ['Position', 'It will have to buy dollars, so it buys dollars forward.'],
        ['Payment', T`$$3{,}000{,}000\cdot 0.92 = 2{,}760{,}000$$`],
        ['Saving', T`$$3{,}000{,}000\cdot(0.97 - 0.92) = 150{,}000$$`]]],
      ['Netting', 'Dealer X owes 45 to Y, and is owed 38 by Z and 12 by Y (million). How much is its gross debt, and how much is its net position towards a CCP?', [
        ['Gross debt', T`$$45$$`],
        ['Net', T`$$38 + 12 - 45 = 5$$ The CCP owes it 5.`]]],
    ],
    mcq: [
      ['A derivative always has:', ['a physical underlying', 'a value that depends on an underlying', 'an exchange that guarantees it'], 1, 'This is the definition.'],
      ['At the start, a fairly priced forward is worth:', ['the forward price', 'the spot price', 'zero to both parties'], 2, 'So nobody pays.'],
      ['Forward price 80, spot at settlement 74, size 100. The buyer:', ['gains 600', 'loses 600', 'loses 8,000'], 1, '100·(74 − 80).'],
      ['With cash settlement compared with delivery, the economic result (ignoring costs) is:', ['the same', 'better for the buyer', 'better for the seller'], 0, 'Only the difference changes hands.'],
      ['A coffee roaster that will need beans should:', ['sell coffee forward', 'buy coffee forward', 'do nothing'], 1, 'They will be a buyer later.'],
      ['Somebody without any exposure to gold buys a gold forward. They are:', ['hedging', 'speculating', 'arbitraging'], 1, 'They create a new risk.'],
      ['Interest rates rise. Who gains?', ['The buyer of an interest rate forward', 'The buyer of a bond forward', 'Both'], 0, 'Bond prices fall.'],
      ['Typical of exchange-traded derivatives:', ['custom terms', 'novation by a clearing house', 'lack of margin'], 1, 'The clearing house is partner to both.'],
      ['Compared with exchange-traded contracts, OTC contracts are:', ['more transparent', 'more liquid', 'more customizable'], 2, 'This is their main advantage.'],
      ['A disadvantage of central clearing is that:', ['counterparty risk is concentrated', 'collateral is not required', 'trades are less transparent'], 0, 'Everything depends on the CCP.'],
      ['Which one is a soft commodity?', ['Oil', 'Gold', 'Cotton'], 2, 'It is grown.'],
      ['Derivatives dealers earn mainly from:', ['the bid-ask spread', 'price forecasts', 'membership fees'], 0, 'They pass on the risk.'],
    ],
    sum: {
      formulas: [
        ['long forward at settlement', T`$S_T - F_0(T)$`, 'per unit'],
        ['short forward at settlement', T`$F_0(T) - S_T$`, ''],
        ['hedged revenue', T`$Q\,S_T + h\,Q\,(F_0(T) - S_T)$`, T`$h$: hedged part`],
      ],
      mistakes: [['Thinking the forward price is paid at the start.', 'It is paid at settlement.'], ['Buying forward something you will sell.', 'Do now what you will have to do later.'], ['Judging a hedge by its profit.', 'Its aim is certainty, not gain.'], ['Thinking that a clearing house eliminates every risk.', 'It concentrates it.']],
      terms: [['underlying', 'what the value depends on'], ['long / short', 'buyer / seller'], ['OTC', 'dealer market without a central place'], ['novation', 'one contract is replaced by two'], ['CCP', 'central counterparty'], ['SEF', 'swap execution facility'], ['hard / soft commodity', 'mined / grown']],
      goals: [['Definition and basic features of a derivative', '<a href="#dm-def">Part 1</a>, <a href="#dm-risk">Part 2</a>, <a href="#dm-und">Part 3</a>, T1, T2, T5'], ['Features of derivative markets; OTC and exchange-traded', '<a href="#dm-mkt">Part 4</a>, T3, T4']],
      note: '<b>Which year is your exam?</b> The Derivatives readings are the same in 2026 and 2027.',
    },
    defs: { S: ['Spot price at settlement', 'Market price of the underlying on the day T.'], F0: ['Forward price', 'Agreed today for a trade at time T.'], h: ['Hedged part', ''], Q: ['Quantity', ''] },
    symbols: [['S_T', 'S'], ['F_0(T)', 'F0'], ['Q', 'Q']],
    terms: [['longevity', 'How long people live. It is a risk for pension providers.'], ['netting', 'Only the difference of mutual debts is paid.'], ['high leverage', 'Large exposure from little own money.'], ['corporate bond exposure', 'It gains and loses as if it owned corporate bonds.'], ['bid and ask', 'The dealer buys at the bid, sells at the ask.']],
  });
})();
