/* CFA Level I · Derivatives · Reading 68: Derivative Benefits, Risks, and Issuer and Investor Uses
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, rng, normal, button, linspace } = KT.tools;

  function vizLev(root) {
    const f = frame(root, 'The same money in the cash market and in futures', 'You have 10,000. You either buy shares, or deposit it as futures margin.');
    const m = slider(f.ctr, { label: 'Margin requirement', min: 0.03, max: 0.5, step: 0.01, value: 0.08, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Price change', min: -0.2, max: 0.2, step: 0.005, value: -0.03, format: p1 }, upd);
    function upd() {
      const L = 1 / m.value, X = linspace(-0.2, 0.2, 3);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [-0.2, 0.2], label: 'Price change', format: p0 }, y: { domain: [-2.5, 2.5], label: 'Return on your money', format: p0 }, legend: [{ label: 'shares', color: C1 }, { label: 'futures', color: C2 }, { label: 'whole deposit lost', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'hline', value: -1, color: C4 }, { type: 'line', data: X.map(x => [x, x]), color: C1, width: 3 }, { type: 'line', data: [[Math.max(-0.2, -2.5 / L), Math.max(-0.2 * L, -2.5)], [Math.min(0.2, 2.5 / L), Math.min(0.2 * L, 2.5)]], color: C2, width: 3 }, ...(Math.abs(r.value * L) <= 2.5 ? [{ type: 'points', data: [[r.value, r.value * L]], color: C2, r: 7 }] : []), { type: 'points', data: [[r.value, r.value]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Leverage: <b>${n1(L)}×</b></span><span>Shares: <b>${n0(10000 * r.value)}</b></span><span>Futures: <b>${n0(10000 * r.value * L)}</b></span>`;
      explain(f.calc, [
        ['Exposure obtained for 10,000:', T`\frac{10{,}000}{${P(m.value, 0)}} = ${F(10000 * L, 0)}`],
        ['Leverage:', T`\frac{1}{${F(m.value)}} = ${F(L, 1)}`],
        ['Result of the price change:', T`${F(10000 * L, 0)}\cdot ${FP(r.value, 3)} = ${F(10000 * L * r.value, 0)}`],
        ['As a return on your own money:', T`${F(L, 1)}\cdot ${PP(r.value, 1)} = ${P(L * r.value, 0)}`],
        [r.value * L <= -1 ? 'More than the entire deposit has been lost. The difference must be paid.' : `The deposit runs out at a price change of ${p1(-m.value)}.`, null],
      ]);
    }
    upd();
  }

  function vizBasis(root) {
    const f = frame(root, 'Imperfect hedge: basis risk', 'You own a portfolio of 100, and sell an index forward for 100. Every point is a possible half-year.');
    const c = slider(f.ctr, { label: 'Correlation of portfolio and index', min: 0, max: 1, step: 0.05, value: 0.9, format: n2 }, upd);
    let seed = 3; button(f, 'New sample', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), g = () => normal(R), A = [], B = [];
      for (let i = 0; i < 220; i++) { const z = g(), e = g(), x = 0.03 + 0.1 * z, y = 0.03 + 0.1 * (c.value * z + Math.sqrt(1 - c.value ** 2) * e); A.push([x, y]); B.push([x, y - (x - 0.02)]); }
      const sd = a => { const m = a.reduce((s, v) => s + v[1], 0) / a.length; return Math.sqrt(a.reduce((s, v) => s + (v[1] - m) ** 2, 0) / (a.length - 1)); }, s0 = sd(A), s1 = sd(B);
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [-0.32, 0.38], label: 'Return of the index', format: p0 }, y: { domain: [-0.4, 0.45], label: 'Your return', format: p0 }, legend: [{ label: 'without hedge', color: MUTED }, { label: 'with hedge', color: C1 }], series: [{ type: 'points', data: A, color: MUTED, r: 3 }, { type: 'points', data: B, color: C1, r: 3.5 }] });
      f.out.innerHTML = `<span>Volatility without: <b>${p1(s0)}</b></span><span>with hedge: <b>${p1(s1)}</b></span>`;
      const th = 0.1 * Math.sqrt(2 - 2 * c.value);
      explain(f.calc, [
        ['The risk that remains comes from the difference between the two returns. In theory, with equal volatilities of 10%:', T`10\%\cdot\sqrt{2 - 2\cdot ${F(c.value)}} = ${P(th, 1)}`],
        ['In the sample:', P(s1, 1)],
        [c.value === 1 ? 'The index moves exactly with the portfolio: the hedge is perfect.' : c.value < 0.5 ? 'With such a weak relationship the hedge even increases risk. A wrong underlying is worse than none.' : 'The hedge works, but not perfectly: this is basis risk.', null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'Right in the long run, bankrupt in the short run', 'A farmer sells 1,000 tonnes of grain forward in futures at 200. The harvest is in six months. The price rises evenly, then stays.');
    const s = slider(f.ctr, { label: 'Price at harvest', min: 140, max: 300, step: 5, value: 260, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cash of the farmer (thousand)', min: 0, max: 120, step: 5, value: 40, format: n0 }, upd);
    function upd() {
      const X = [0, 1, 2, 3, 4, 5, 6], pr = t => 200 + (s.value - 200) * Math.min(1, t / 5), B = X.map(t => [t, c.value - (pr(t) - 200)]), bust = B.find(b => b[1] < -1e-9), y = Math.max(150, ...B.map(b => b[1])) + 20;
      const ks = c.value / (s.value - 200) * 5;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 6.2], label: 'Month', format: n0 }, y: { domain: [Math.min(-20, ...B.map(b => b[1])) - 10, y], label: 'Cash of the farmer (thousand)', format: n0 }, legend: [{ label: 'cash after margin calls', color: C1 }, { label: 'zero', color: C2 }], series: [{ type: 'hline', value: 0, color: C2 }, { type: 'line', data: B, color: C1, width: 3 }, ...(bust ? [{ type: 'points', data: [[ks, 0]], color: C4, r: 8 }] : [])] });
      f.out.innerHTML = `<span>Margin payments: <b>${n0(Math.max(0, s.value - 200))} thousand</b></span><span>${bust ? 'The position is closed: the hedge is gone' : 'The hedge survives until harvest'}</span>`;
      explain(f.calc, [
        ['Result of the short futures:', T`1{,}000\cdot(200 - ${s.value}) = ${F(1000 * (200 - s.value), 0)}`],
        ['Sale of the harvest:', T`1{,}000\cdot ${s.value} = ${F(1000 * s.value, 0)}`],
        ['Together it is always the same:', T`${F(1000 * s.value, 0)} ${s.value > 200 ? '-' : '+'} ${F(Math.abs(1000 * (200 - s.value)), 0)} = 200{,}000`],
        [bust ? `But the loss has to be paid before the harvest. The cash runs out in month ${n1(ks)}. From then on there is no hedge: if the price falls back, both sides lose.` : 'The daily payments can be covered, so the hedge does what it promised.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1der/uses',
    kicker: 'CFA Level I · Derivatives · Reading 68',
    title: 'Benefits, Risks and Uses of Derivatives',
    lead: 'Derivatives have been called “weapons of mass destruction”, and at the same time every airline, bank and pension fund uses them daily. Both are justified. With the same futures contract a farmer sleeps more calmly, and a trader can lose everything in a week. This chapter collects what they are good for, how trouble arises, and how companies and investors use them.',
    story: [
      ['du-ben', '<path d="M20 34 L48 54 L104 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M16 12 H60" stroke="currentColor" stroke-width="3"/>', 'Benefits', 'Risk, information, costs'],
      ['du-risk', '<path d="M60 8 L104 54 H16 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 24 V40 M60 45 V49" stroke="var(--hero-accent)" stroke-width="5"/>', 'Risks', 'Five warnings'],
      ['du-iss', '<path d="M16 54 V30 L36 40 V30 L56 40 V30 L76 40 V14 H100 V54 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 48 H92" stroke="var(--hero-accent)" stroke-width="4"/>', 'Issuers', 'Three kinds of hedges'],
      ['du-inv', '<path d="M60 32 V10 A22 22 0 0 1 82 32 Z" fill="var(--hero-accent)"/><circle cx="58" cy="34" r="22" fill="none" stroke="currentColor" stroke-width="3"/>', 'Investors', 'More risk or less'],
    ],
    secs: [
      ['du-theory', 'Theory', 'Theory: a tool, not good, not bad', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Leverage</b><p>Large exposure with little own money.</p></div>
<div><b>Implied volatility</b><p>What fluctuation does the price of an option assume?</p></div>
<div><b>Basis risk</b><p>The hedge does not move exactly with what it is meant to protect.</p></div>
<div><b>Liquidity risk</b><p>The hedge requires cash earlier than the other side brings it in.</p></div>
<div><b>Systemic risk</b><p>The trouble of one institution drags down the others.</p></div>
<div><b>Issuer</b><p>Here: a company that uses derivatives because of its own business and debts.</p></div>
<div><b>Hedge accounting</b><p>Gain and loss of the hedge and of the hedged item appear at the same time.</p></div>
<div><b>Structured security</b><p>A bond with a built-in derivative.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1993 <b>Metallgesellschaft</b>, a German company, had promised its customers fuel at a fixed price for up to ten years. It hedged this with oil futures: if oil becomes more expensive, the futures bring in what the customers do not pay. Oil became cheaper. The long-term contracts were now worth more, but this profit would have come only over ten years, while the losses on the futures had to be paid <i>immediately</i>. More than a billion dollars were lost. Economists still argue about whether it was a bad hedge, or only a good one without enough cash. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the instrument moves risk, the user decides where to</h3>
<p>Derivatives <b>reduce</b> risk if there is an opposite exposure, and <b>increase</b> it if there is none. In addition they create <b>new kinds</b> of risk even for hedgers: basis, liquidity, counterparty. Whoever hedges exchanges a large risk for several smaller ones.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. We know the exposure.</b> If a company hedges revenue that never arrives, the hedge itself becomes a bet.</p>
<p><b>2. There is cash for margin calls.</b> Otherwise the hedge is closed at the worst moment.</p>
<p><b>3. The relationship between hedge and exposure is stable.</b> In a crisis usual correlations may break down.</p>
<p><b>4. Accounting follows the economics.</b> Without hedge accounting a perfect hedge may still make reported profit fluctuate.</p>
</div>`],
      ['du-ben', 'Benefits', 'Benefits of derivatives', T`
<table class="t"><tr><th>Benefit</th><th>What does it mean?</th><th>Example</th></tr>
<tr><td><b>Allocation and transfer of risk</b></td><td>exposure can be changed without selling the asset; even such payoffs can be created that do not exist in the cash market</td><td>the owner of a share buys a put: a floor under the price</td></tr>
<tr><td><b>Information discovery</b></td><td>prices tell what the market expects</td><td>options: expected volatility; futures: expected price; rate futures: steps of the central bank</td></tr>
<tr><td><b>Operational advantages</b></td><td>easier short sale, lower transaction costs, more leverage, more liquidity</td><td>whoever sells an index futures does not have to borrow 500 shares</td></tr>
<tr><td><b>Market efficiency</b></td><td>mispricing can be exploited cheaply, therefore it disappears sooner</td><td>arbitrage between index and futures</td></tr></table>
<viz lev>
<p>Leverage is at the same time an operational <b>advantage</b> (little cash is needed) and a <b>risk</b> (a small move brings a large loss).</p>`],
      ['du-risk', 'Risks', 'Risks of derivatives', T`
<table class="t"><tr><th>Risk</th><th>In what form does it appear?</th></tr>
<tr><td><b>Implicit leverage</b></td><td>with a margin of 4% a 1% fall takes away 25% of the deposit</td></tr>
<tr><td><b>Lack of transparency</b></td><td>the buyer of a structured security does not understand what is in it</td></tr>
<tr><td><b>Basis risk</b></td><td>different underlying (own portfolio and index), or a different date (harvest on 15 September, futures until 1 October)</td></tr>
<tr><td><b>Liquidity risk</b></td><td>daily settlement takes away cash, while the profit of the other side comes only later</td></tr>
<tr><td><b>Counterparty credit risk</b></td><td>the other party does not pay</td></tr>
<tr><td><b>Systemic risk</b></td><td>excessive speculation shakes the entire financial system</td></tr></table>
<viz basis>
<viz liq>
<h3>Who bears counterparty risk?</h3>
<table class="t"><tr><th>Contract</th><th>Buyer</th><th>Seller</th></tr>
<tr><td>Forward</td><td>yes</td><td>yes</td></tr>
<tr><td>Option</td><td>yes: the writer may not pay</td><td><b>no</b>: has already received the premium, and is owed nothing more</td></tr>
<tr><td>Futures</td><td colspan="2">minimal: margin, daily settlement, clearing house</td></tr></table>`],
      ['du-iss', 'Issuers', 'How do companies use them?', T`
<p>A company does not want to earn money from derivatives, but to have a smoother cash flow and profit. Accounting distinguishes three kinds of hedges:</p>
<table class="t"><tr><th>Hedge</th><th>What does it protect?</th><th>Example</th></tr>
<tr><td><b>Cash flow hedge</b></td><td>a future, uncertain cash flow</td><td>forward sale of expected dollar revenue; swap from a floating to a fixed-rate debt</td></tr>
<tr><td><b>Fair value hedge</b></td><td>the market value of an asset or a debt</td><td>forward sale of inventory; swap from a fixed-rate debt to a floating one</td></tr>
<tr><td><b>Net investment hedge</b></td><td>the equity of a foreign subsidiary</td><td>forward sale of the currency of the subsidiary</td></tr></table>
<deal iss>
<div class="box warn"><p><b>The most frequent mix-up:</b> floating → fixed is a <b>cash flow</b> hedge, because the interest to be paid becomes certain. Fixed → floating is a <b>fair value</b> hedge, because the market value of a floating-rate debt hardly changes.</p></div>
<p><b>Hedge accounting</b> allows the result of the derivative to be recognized in the same period as that of the hedged item. Conditions apply: the relationship has to be documented and effective.</p>`],
      ['du-inv', 'Investors', 'How do investors use them?', T`
<p>An investor may <b>reduce</b>, <b>change</b>, or even <b>increase</b> exposure on purpose.</p>
<table class="t"><tr><th>Goal</th><th>Instrument</th></tr>
<tr><td>Exposure to silver without buying silver</td><td>long silver forward</td></tr>
<tr><td>Longer duration</td><td>swap: receive fixed, pay floating</td></tr>
<tr><td>Shorter duration</td><td>swap: pay fixed, receive floating</td></tr>
<tr><td>Less equity risk for a few weeks</td><td>sell index futures</td></tr>
<tr><td>More equity risk</td><td>buy index futures</td></tr>
<tr><td>Protection against a fall, keeping the gains</td><td>buy index puts</td></tr></table>
<div class="compare">
<div><b>Selling futures</b><p>Costs nothing at the start, but takes away the gain along with the loss.</p></div>
<div><b>Buying a put</b><p>Costs a premium, but gains are kept.</p></div>
</div>`],
      ['du-prac', 'In practice', 'How is it done in practice? Hedging policy of an airline', T`
<p>Fuel makes up 28% of the costs of “Nordwing”. Last year an oil price rise took away the whole year’s profit. The board asks for rules.</p>
<ol class="steps">
<li><b>What is the exposure?</b><span class="who">treasury</span><p>Next year 90 million gallons of jet fuel. One cent on the price: 0.9 million on the profit.</p></li>
<li><b>With what?</b><p>There is hardly any market in jet fuel futures. Heating oil is similar: correlation 0.93. So there will be basis risk.</p></li>
<li><b>How much?</b><p>75% for the next quarter, 50, 35 and 20% for the following ones. Not 100%, because it is not certain how many flights there will be.</p></li>
<li><b>Which instrument?</b><p>Half in swaps with banks, half in call options: if oil becomes cheap, competitors will lower fares.</p></li>
<li><b>Liquidity</b><span class="who">finance director</span><p>In a stress test oil falls by 40%: margin of 60 million would have to be paid. A credit line is arranged in advance.</p></li>
<li><b>Accounting</b><span class="who">auditor</span><p>Cash flow hedge, documented and with a test of effectiveness.</p></li>
<li><b>Control</b><span class="who">risk committee</span><p>Prohibited: hedging more than 80%, and writing options. Whoever trades does not record the trades.</p></li>
</ol>`],
    ],
    deals: {
      iss: { w: 720, h: 180, aria: 'Swap that turns fixed-rate debt into floating', nodes: { B: { x: 95, y: 80, label: 'Bondholders', sub: 'fixed coupon', kind: 'mkt', w: 140 }, C: { x: 350, y: 80, label: 'Company', sub: 'floating payer', kind: 'me', w: 130 }, D: { x: 625, y: 80, label: 'Swap dealer', sub: 'pays fixed', kind: 'bank', w: 140 } }, edges: [{ from: 'C', to: 'B', label: '4%', color: 'c4' }, { from: 'D', to: 'C', label: 'fixed 4%', color: 'c4', lane: 1 }, { from: 'C', to: 'D', label: 'floating rate', color: 'c1', lane: 1 }], caption: 'Fair value hedge: the fixed coupon passes through, the company is left with floating interest. The market value of its debt hardly changes.' },
    },
    viz: { lev: vizLev, basis: vizBasis, liq: vizLiq },
    qa: [
      ['What are the main benefits of derivatives?', 'First, risk can be transferred and reallocated without trading the asset, and payoffs can be created that do not exist in the cash market. Second, prices contain information: options about expected volatility, futures about expected prices and interest rates. Third, there are operational advantages: easier short positions, lower transaction costs, less cash and more liquidity. Finally, since mispricing can be exploited cheaply, markets become more efficient.', ['risk transfer', 'information discovery', 'operational advantages', 'efficiency']],
      ['How can a correct hedge still cause a liquidity problem?', 'If the hedge is settled daily, but the profit on the hedged item arrives only later. A farmer who sold futures has to pay margin calls as prices rise, although the harvest, which will bring the same amount, is months away. If there is not enough cash, the position is closed, the hedge ceases to exist, and the loss becomes final.', ['timing mismatch', 'margin calls', 'forced closing', 'example']],
      ['What is basis risk, and how does it arise?', 'It is the risk that the value of the derivative does not change exactly as that of the hedged position. It arises if the underlying differs, for example a portfolio of 50 shares is hedged with a broad index, or if the date differs, for example the futures expire later than the harvest is sold. The hedge may still be useful, but some risk remains.', ['imperfect match', 'different underlying', 'different date', 'residual risk']],
      ['Distinguish cash flow, fair value and net investment hedges.', 'A cash flow hedge reduces the uncertainty of future payments, such as foreign currency revenue or floating interest. A fair value hedge offsets changes in the market value of an asset or a liability, such as inventory or fixed-rate debt. A net investment hedge reduces the effect of exchange rates on the reported equity of a foreign subsidiary. Under hedge accounting the result of the derivative is recognized together with that of the hedged item.', ['uncertain cash flows', 'balance sheet value', 'foreign subsidiary', 'matching in time']],
      ['Who faces counterparty credit risk in an option contract and in a forward?', 'In an option only the buyer does: if the option is in the money, the writer owes them. The writer has received the premium at the start, and will never be owed anything. In a forward either party may be in profit at settlement, so both of them bear the risk. It can be reduced with collateral, mark-to-market and central clearing.', ['option buyer only', 'both sides of a forward', 'who will be owed', 'mitigation']],
    ],
    probs: [
      ['Leverage', 'The margin requirement of a futures is 5%. The futures price falls by 2.4%. What percentage of the margin has been lost by the buyer? What fall takes away all of it?', [
        ['Leverage', T`$$\frac{1}{0.05} = 20$$`],
        ['Loss', T`$$20\cdot 2.4\% = 48\%$$`],
        ['Entire margin', T`$$\frac{100\%}{20} = 5\%$$`]]],
      ['Portfolio hedge', 'A manager has shares worth 24 million, and sells an index forward for 24 million at a forward price of 4,040 (index now 4,000). In three months the index stands at 3,680, the portfolio has fallen by 9.2%. How much is the total result?', [
        ['Portfolio', T`$$-9.2\%\cdot 24 = -2.208$$`],
        ['Number of index units', T`$$\frac{24{,}000{,}000}{4{,}000} = 6{,}000$$`],
        ['Forward', T`$$6{,}000\cdot(4{,}040 - 3{,}680) = 2{,}160{,}000$$`],
        ['Together', T`$$-2.208 + 2.160 = -0.048\ \text{million}$$ The index fell by 8%, the portfolio by 9.2%: this is basis risk.`]]],
      ['Which kind of hedge?', 'Classify: (a) a car maker sells the yen expected next year; (b) a gold trader sells its inventory forward; (c) a company with a fixed-rate bond enters a swap where it receives fixed; (d) a Swiss parent sells dollars forward because of its American subsidiary’s equity.', [
        ['(a)', 'Cash flow hedge: future revenue.'],
        ['(b)', 'Fair value hedge: value of inventory.'],
        ['(c)', 'Fair value hedge: value of debt.'],
        ['(d)', 'Net investment hedge.']]],
      ['Swap and duration', 'A bond portfolio of 200 million has a duration of 6.5. The manager enters a swap with a notional of 50 million as a fixed payer; the duration of the swap for the fixed payer is −4. What is the new duration?', [
        ['Contributions', T`$$200\cdot 6.5 = 1{,}300,\qquad 50\cdot(-4) = -200$$`],
        ['New duration', T`$$\frac{1{,}300 - 200}{200} = 5.5$$`]]],
    ],
    mcq: [
      ['Option prices provide information mainly on:', ['past dividends', 'expected volatility', 'credit ratings'], 1, 'Volatility is the only unobservable input.'],
      ['Which one is an operational advantage of derivatives?', ['Easier short positions', 'Elimination of all risk', 'No margin calls'], 0, 'Nothing has to be borrowed.'],
      ['With a margin of 10%, a 3% fall in the futures price causes the buyer a loss of:', ['3% of the margin', '10% of the margin', '30% of the margin'], 2, 'Tenfold leverage.'],
      ['Hedging a portfolio of bank shares with a broad index futures creates mainly:', ['basis risk', 'systemic risk', 'no risk'], 0, 'The underlying is different.'],
      ['A hedger who cannot meet margin calls suffers from:', ['basis risk', 'liquidity risk', 'operational risk'], 1, 'Cash flows do not match in time.'],
      ['Who bears no counterparty credit risk?', ['The buyer of a call', 'The writer of a put', 'The seller of a forward'], 1, 'They have already been paid.'],
      ['Swapping a floating-rate loan to fixed is a:', ['cash flow hedge', 'fair value hedge', 'net investment hedge'], 0, 'Interest payments become certain.'],
      ['Swapping a fixed-rate debt to floating is a:', ['cash flow hedge', 'fair value hedge', 'net investment hedge'], 1, 'The value of the debt becomes stable.'],
      ['An investor wishes to increase the duration of a portfolio. In a swap they should:', ['pay fixed, receive floating', 'receive fixed, pay floating', 'pay both'], 1, 'As if they bought a fixed-rate bond.'],
      ['Best for limiting losses while keeping gains:', ['selling index futures', 'buying index puts', 'writing index calls'], 1, 'In return for a premium.'],
      ['Hedge accounting:', ['recognizes results of hedge and hedged item together', 'hides the losses of derivatives', 'is required for speculation'], 0, 'So reported profit does not fluctuate needlessly.'],
      ['Central clearing of swaps is primarily meant to reduce:', ['systemic risk', 'basis risk', 'interest rate risk'], 0, 'Through lower counterparty risk.'],
    ],
    sum: {
      formulas: [
        ['leverage from margin', T`$\dfrac{1}{\text{margin requirement}}$`, ''],
        ['loss compared with the deposit', T`$\text{leverage}\cdot\text{price change}$`, ''],
        ['remaining risk of a hedge', T`$\sigma\sqrt{2 - 2\rho}$`, 'equal volatility, full hedge; extra'],
      ],
      mistakes: [['Regarding leverage only as an advantage or only as a risk.', 'It is both.'], ['Classifying fixed → floating as a cash flow hedge.', 'It is a fair value hedge.'], ['Thinking the writer of an option bears counterparty risk.', 'Only the buyer does.'], ['Forgetting about cash.', 'A hedge can fail because of margin calls.']],
      terms: [['basis risk', 'imperfect match'], ['liquidity risk', 'mismatch of cash flows'], ['implied volatility', 'volatility derived from the option price'], ['cash flow hedge', 'protects payments'], ['fair value hedge', 'protects value'], ['net investment hedge', 'protects the equity of a subsidiary']],
      goals: [['Benefits and risks of derivatives', '<a href="#du-ben">Part 1</a>, <a href="#du-risk">Part 2</a>, T1, T2, T3, T5, P1, P2'], ['Use by issuers and investors', '<a href="#du-iss">Part 3</a>, <a href="#du-inv">Part 4</a>, T4, P3, P4']],
      note: '<b>Which year is your exam?</b> The Derivatives readings are the same in 2026 and 2027.',
    },
    defs: { sig: ['Volatility', 'Standard deviation of returns.'], rho: ['Correlation', 'How closely the hedge and the portfolio move together.'] },
    symbols: [[T`\sigma`, 'sig'], [T`\rho`, 'rho']],
    terms: [['credit line', 'The bank lends when it is needed, up to a limit.'], ['duration', 'How many percent the price falls if yields rise by one percentage point.'], ['payoffs', 'What is paid at the end.'], ['subsidiary', 'A company owned by another company.'], ['treasury', 'Department managing cash and debts.'], ['stress test', 'What happens in a very bad case?']],
  });
})();
