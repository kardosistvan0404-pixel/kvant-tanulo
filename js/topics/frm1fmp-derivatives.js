/* FRM Part I · Financial Markets and Products · Introduction to Derivatives
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const seg = (f, lo, hi) => linspace(lo, hi, 80).map(x => [x, f(x)]);
  function vizPay(root) {
    const f = frame(root, 'Forward, call, put: payoff and profit', 'Underlying currently 50, strike and forward price adjustable.');
    let m = 0; const N = ['Forward', 'Call', 'Put']; N.forEach((n, i) => button(f, n, () => { m = i; upd(); }));
    let q = 1; button(f, 'Bought or sold', () => { q = -q; upd(); });
    const K = slider(f.ctr, { label: 'Strike / forward price', min: 35, max: 65, step: 1, value: 50, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Premium (options)', min: 0, max: 12, step: 0.5, value: 4, format: n1 }, upd);
    const S = slider(f.ctr, { label: 'Price at maturity', min: 20, max: 80, step: 1, value: 58, format: n0 }, upd);
    function upd() {
      const pay = x => q * (m === 0 ? x - K.value : m === 1 ? Math.max(0, x - K.value) : Math.max(0, K.value - x)), pr = x => pay(x) - (m ? q * c.value : 0);
      draw(f.plot, { height: 230, x: { domain: [20, 80], label: 'Price at maturity', format: n0 }, y: { domain: [-50, 50], label: 'Profit', format: n0 }, legend: m ? [{ label: 'profit', color: C1 }, { label: 'payoff', color: MUTED }] : [{ label: 'profit', color: C1 }], series: (m ? [{ type: 'line', data: seg(pay, 20, 80), color: MUTED, dash: true, width: 2.4 }] : []).concat([{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: seg(pr, 20, 80), color: C1, width: 3 }, { type: 'points', data: [[S.value, pr(S.value)]], color: C2, r: 7 }]) });
      const be = m === 0 ? K.value : m === 1 ? K.value + c.value : K.value - c.value;
      f.out.innerHTML = `<span><b>${N[m]}, ${q > 0 ? 'bought' : 'sold'}</b></span><span>Payoff <b>${s1(pay(S.value))}</b>, profit <b>${s1(pr(S.value))}</b></span><span>Break-even: <b>${n1(be)}</b></span>`;
      explain(f.calc, [
        ['Payoff of the buyer:', [T`S_T - K = ${F(S.value, 0)} - ${F(K.value, 0)}`, T`\max(${F(S.value, 0)} - ${F(K.value, 0)},\,0)`, T`\max(${F(K.value, 0)} - ${F(S.value, 0)},\,0)`][m] + T` = ${F(q * pay(S.value), 0)}`],
        m ? ['Profit (interest on the premium neglected):', T`${FP(pay(S.value), 0)} ${q > 0 ? '-' : '+'} ${F(c.value, 1)} = ${F(pr(S.value), 1)}`] : ['A forward costs nothing at the beginning; payoff and profit coincide.', null],
        ['Linear: each euro of price change has the same effect. Options are non-linear: loss limited for the buyer, for the seller of a call unlimited.', null],
      ]);
    }
    upd();
  }

  function vizHedge(root) {
    const f = frame(root, 'Two ways of hedging', 'An importer must pay 1 million dollars in three months. Forward rate 0.92 euros per dollar.');
    const S = slider(f.ctr, { label: 'Dollar rate in three months', min: 0.75, max: 1.1, step: 0.01, value: 0.98, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Call premium (euros per dollar)', min: 0, max: 0.05, step: 0.005, value: 0.02, format: n3 }, upd);
    function upd() {
      const X = linspace(0.75, 1.1, 70), o = x => 1000 * (Math.min(x, 0.92) + c.value), v = [1000 * S.value, 920, o(S.value)], best = v.indexOf(Math.min(...v));
      draw(f.plot, { height: 220, x: { domain: [0.75, 1.1], label: 'Euros per dollar', format: n2 }, y: { domain: [700, 1120], label: 'Cost (thousand euros)', format: n0 }, legend: [{ label: 'unhedged', color: C2 }, { label: 'forward', color: C1 }, { label: 'call option', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, 1000 * x]), color: C2, width: 2.4 }, { type: 'hline', value: 920, color: C1 }, { type: 'line', data: X.map(x => [x, o(x)]), color: C4, width: 3 }, { type: 'vline', value: S.value, color: MUTED }] });
      f.out.innerHTML = `<span>Unhedged: <b>${n0(v[0])}</b></span><span>Forward: <b>${n0(v[1])}</b></span><span>Option: <b>${n0(v[2])}</b></span><span>With hindsight best: <b>${['nothing', 'forward', 'option'][best]}</b></span>`;
      explain(f.calc, [
        ['Option: exercise only if the dollar is dearer than 0.92:', T`1000\cdot(\min(${F(S.value, 2)};\,0.92) + ${F(c.value, 3)}) = ${F(v[2], 0)}`],
        ['The forward removes the risk and the opportunity; the option is insurance: it costs a premium but leaves the opportunity. Judge a hedge by whether it did its job, not by whether it turned out to be the cheapest.', null],
      ]);
    }
    upd();
  }

  function vizSpec(root) {
    const f = frame(root, 'Leverage in speculation', '2,000 euros to invest. Share at 20; call with strike 22 costs 1; futures margin 15% of the value.');
    const S = slider(f.ctr, { label: 'Share price at maturity', min: 10, max: 35, step: 0.5, value: 27, format: n1 }, upd);
    function upd() {
      const g = [x => 100 * (x - 20), x => 2000 * Math.max(0, x - 22) - 2000, x => Math.floor(2000 / 3) * (x - 20)], N = ['Shares (100)', 'Calls (2,000)', 'Futures on 666 shares'], v = g.map(h => h(S.value)), X = linspace(10, 35, 80);
      draw(f.plot, { height: 230, x: { domain: [10, 35], label: 'Share price', format: n0 }, y: { domain: [-8000, 24000], label: 'Profit in euros', format: n0 }, legend: N.map((n, i) => ({ label: n, color: [MUTED, C1, C2][i] })), series: g.map((h, i) => ({ type: 'line', data: X.map(x => [x, Math.min(24000, h(x))]), color: [MUTED, C1, C2][i], width: 3 })).concat([{ type: 'vline', value: S.value, color: C4 }]) });
      f.out.innerHTML = N.map((n, i) => `<span>${n}: <b>${s0(v[i])}</b> (${h0(v[i] / 2000)})</span>`).join('');
      explain(f.calc, [
        ['Shares:', T`100\cdot(${F(S.value, 1)} - 20) = ${F(v[0], 0)}`],
        ['Calls:', T`2000\cdot\max(${F(S.value, 1)} - 22,\,0) - 2000 = ${F(v[1], 0)}`],
        ['Futures:', T`666\cdot(${F(S.value, 1)} - 20) = ${F(v[2], 0)}`],
        ['Option buyers can lose at most their stake, futures speculators far more. The leverage works in both directions.', null],
      ]);
    }
    upd();
  }

  function vizArb(root) {
    const f = frame(root, 'Riskless profit', 'A share is traded in New York and London.');
    const a = slider(f.ctr, { label: 'New York (dollars)', min: 120, max: 160, step: 0.5, value: 140, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'London (pounds)', min: 90, max: 130, step: 0.5, value: 112, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Dollars per pound', min: 1.1, max: 1.5, step: 0.01, value: 1.27, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Costs per share (dollars)', min: 0, max: 3, step: 0.1, value: 0.5, format: n1 }, upd);
    function upd() {
      const L = b.value * x.value, d = L - a.value, g = Math.abs(d) - k.value;
      f.plot.innerHTML = bars([{ label: 'New York', w: a.value / 2, color: C1, text: `${n2(a.value)} USD` }, { label: 'London, converted', w: L / 2, color: C4, text: `${n2(L)} USD` }]);
      f.out.innerHTML = `<span>${g > 0 ? `Buy in <b>${d > 0 ? 'New York' : 'London'}</b>, sell in <b>${d > 0 ? 'London' : 'New York'}</b>` : '<b>No arbitrage after costs</b>'}</span><span>Profit for 100 shares: <b>${n0(100 * Math.max(0, g))}</b> dollars</span>`;
      explain(f.calc, [
        ['London price in dollars:', T`${F(b.value, 1)}\cdot ${F(x.value, 2)} = ${F(L, 2)}`],
        ['Profit per share:', T`|${F(L, 2)} - ${F(a.value, 2)}| - ${F(k.value, 1)} = ${F(g, 2)}`],
        ['The transaction itself eliminates the difference: purchases raise the cheap price and sales lower the dear one. This is why prices in this course are derived from the absence of arbitrage.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Hedger, speculator or arbitrageur?', 'What is the motive?', [
    ['An airline buys oil futures.', 0, 'Part 3', ''],
    ['A fund without oil business buys oil futures because it expects rising prices.', 1, 'Part 3', ''],
    ['A bank buys shares and sells the index futures that is too dear.', 2, 'Part 4', ''],
    ['A farmer sells wheat futures in spring.', 0, 'Part 3', ''],
    ['An airline buys three times as much oil by futures as it needs.', 1, 'Part 3', 'Hedging turned into speculation.'],
    ['A trader buys a bond and sells its coupons separately at a higher total price.', 2, 'Part 4', ''],
  ], ['Hedger', 'Speculator', 'Arbitrageur']);

  KT.chapter({
    id: 'frm1fmp/derivatives', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 4',
    title: 'Introduction to Derivatives',
    lead: 'The value of a derivative depends on that of something else: a share, a currency, a barrel of oil. With the same contract an airline sleeps better, a gambler loses the house, and an arbitrageur keeps prices honest. It is not the instrument that is dangerous, but the use made of it.',
    tex: T`\text{payoff} = \max(\htmlClass{c-beta}{S_T} - \htmlClass{c-prem}{K},\,0)`,
    legend: [['c-beta', 'price at maturity'], ['c-prem', 'strike price']],
    story: [
      ['dv-mk', '<circle cx="60" cy="32" r="12" fill="var(--hero-accent)"/><g fill="currentColor"><circle cx="18" cy="12" r="6"/><circle cx="102" cy="12" r="6"/><circle cx="18" cy="52" r="6"/><circle cx="102" cy="52" r="6"/></g><path d="M24 15 L49 27 M96 15 L71 27 M24 49 L49 37 M96 49 L71 37" stroke="currentColor" stroke-width="4"/>', 'Markets', 'Exchange or over the counter'],
      ['dv-in', '<path d="M8 44 H54 L104 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 58 L104 24" stroke="currentColor" stroke-width="4"/>', 'Forwards and options', 'Obligation or right'],
      ['dv-hs', '<path d="M34 8 C46 12 56 12 56 12 C56 34 48 46 34 52 C20 46 12 34 12 12 C12 12 22 12 34 8 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M72 50 L84 34 L94 42 L110 14" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Hedgers and speculators', 'Shedding or seeking risk'],
      ['dv-arb', '<path d="M14 20 H90 M78 10 L92 20 L78 30" fill="none" stroke="currentColor" stroke-width="5"/><path d="M106 46 H30 M42 36 L28 46 L42 56" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Arbitrage', 'Buying cheap, selling dear, simultaneously'],
    ],
    secs: [
      ['dv-theory', '0. Theory', 'Contracts about the future', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Underlying</b><p>The thing on whose price the derivative depends.</p></div>
<div><b>Long / short</b><p>Bought / sold position.</p></div>
<div><b>Spot price</b><p>Price for immediate delivery.</p></div>
<div><b>Strike price K</b><p>Agreed price at which an option may be exercised.</p></div>
<div><b>Premium</b><p>Price of the option, paid at the beginning.</p></div>
<div><b>Notional</b><p>Amount to which the contract refers; not the amount at risk.</p></div>
<div><b>OTC</b><p>Over the counter: agreed directly between two parties.</p></div>
<div><b>Arbitrage</b><p>Riskless profit from price differences.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Aristotle tells of Thales of Miletus, who, expecting a rich harvest, secured the right to rent all the olive presses, an option some 2,600 years ago. In Osaka rice receipts were traded for future delivery from about 1730. The Chicago Board of Trade was founded in 1848, the options exchange CBOE in 1973, the same year in which Black, Scholes and Merton published their formula. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a zero-sum game with purpose</h3>
<p>What one party of a derivative gains the other loses. Nevertheless both may be better off: the farmer, who no longer has to fear the harvest price, and the mill, which can calculate its costs. Risk goes to where it is easier to bear.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The counterparty pays.</b> With OTC contracts not a matter of course; see <a href="#/frm1fmp/otc">Exchanges and OTC Markets</a>.</p>
<p><b>2. Interest on premiums is neglected.</b> In simple profit diagrams; for exact comparison compound the premium.</p>
<p><b>3. Markets are liquid.</b> Arbitrage works only if both sides can be traded at once.</p>
<p><b>4. Limits are respected.</b> The greatest losses (Barings, Société Générale) came from traders who were supposed to hedge or arbitrage and secretly speculated.</p>
</div>`],
      ['dv-mk', '1. Markets', 'Exchange or over the counter', T`
<table class="t"><thead><tr><th></th><th>Exchange</th><th>OTC</th></tr></thead><tbody>
<tr><td>Contracts</td><td>standardised</td><td>tailor-made</td></tr>
<tr><td>Counterparty</td><td>clearing house</td><td>the partner; standard contracts now also centrally cleared</td></tr>
<tr><td>Size of the trades</td><td>smaller, many</td><td>large, few</td></tr>
<tr><td>Transparency</td><td>prices public</td><td>low; reporting to registers since 2010</td></tr>
<tr><td>Volume (notional)</td><td>smaller</td><td>several times larger; market value only a few percent of it</td></tr>
</tbody></table>
<p>OTC customers (end users) trade with dealers who quote a purchase and a sale price at the same time; dealers balance their positions among each other through brokers.</p>`],
      ['dv-in', '2. Forwards and options', 'Obligation or right', T`
<table class="t"><thead><tr><th></th><th>Forward</th><th>Futures</th><th>Option</th></tr></thead><tbody>
<tr><td>Obligation</td><td>both</td><td>both</td><td>only the seller</td></tr>
<tr><td>Price at the beginning</td><td>zero</td><td>zero (but margin)</td><td>premium</td></tr>
<tr><td>Traded</td><td>OTC</td><td>exchange</td><td>both</td></tr>
<tr><td>Settlement</td><td>at the end</td><td>daily</td><td>on exercise</td></tr>
<tr><td>Payoff</td><td>linear</td><td>linear</td><td>non-linear</td></tr>
</tbody></table>
<p>European options can be exercised only at maturity, American ones at any time. <b>Swaps</b> exchange whole series of payments.</p>
<viz vizPay>`],
      ['dv-hs', '3. Hedgers and speculators', 'Shedding or seeking risk', T`
<viz vizHedge>
<viz vizSpec>
<viz vizCase>`],
      ['dv-arb', '4. Arbitrage', 'Buying cheap, selling dear, simultaneously', T`
<viz vizArb>
<p><b>Risks of derivatives:</b> market, credit, liquidity and operational risk, plus the special danger that the mandate changes unnoticed: hedgers become speculators. Therefore: limits, independent control, daily valuation, separation of trading and settlement. At CFA level: <a href="#/cfa1der/instruments">Forward Commitments and Contingent Claims</a> and <a href="#/cfa1der/uses">Benefits and Risks</a>.</p>`],
      ['dv-prac', 'In practice', 'A company hedges its dollar costs', T`
<ol class="steps">
<li><b>Measure the exposure</b><span class="who">treasury</span><p>How many dollars, when, and how certain?</p></li>
<li><b>Policy</b><span class="who">board</span><p>For example: hedge 80% of firm orders, 50% of planned ones; no speculation.</p></li>
<li><b>Instrument</b><span class="who">treasury</span><p>Forward for firm orders, option for uncertain ones.</p></li>
<li><b>Quotes</b><span class="who">treasury</span><p>Ask at least three banks.</p></li>
<li><b>Trade and confirm</b><span class="who">treasury, back office</span><p>Two different people trade and confirm.</p></li>
<li><b>Value</b><span class="who">controlling</span><p>Monthly; hedged item and derivative shown together.</p></li>
<li><b>Settlement</b><span class="who">back office</span><p>Dollars arrive on the day of payment.</p></li>
<li><b>Look back</b><span class="who">board</span><p>Was the exposure hedged as planned? Not: did we earn money?</p></li>
</ol>`],
    ],
    viz: { vizPay, vizHedge, vizSpec, vizCase, vizArb },
    qa: [
      ['Compare forwards, futures and options.', 'Forwards are individual OTC agreements with an obligation for both parties and settlement at the end. Futures are standardised, traded on an exchange, settled daily and guaranteed by a clearing house. Options give the buyer a right, the seller an obligation, and cost a premium. Forwards and futures have linear payoffs, options non-linear ones.', ['obligation on both sides', 'standardised, daily settlement', 'right against premium']],
      ['Compare hedging with forwards and with options.', 'A forward fixes the price at no initial cost; it eliminates both unfavourable and favourable developments. An option costs a premium but limits only the unfavourable side. The forward is suitable for certain payments, the option for uncertain ones or if one wants to keep the opportunity. After the event one of the alternatives was always cheaper; this is no criticism of the hedge.', ['fixing', 'insurance', 'hindsight']],
      ['Why are derivatives attractive to speculators? What is the difference between options and futures?', 'Because of leverage: with little capital a position many times larger can be taken. With options the loss is limited to the premium, but it is total if the price does not move far enough. With futures, only margin must be deposited, and losses can exceed it many times over. In addition short positions are easy to set up and transaction costs are low.', ['leverage', 'limited to the premium', 'beyond the margin']],
      ['What is arbitrage and why is it important for pricing?', 'Simultaneous purchase and sale of equivalent positions at different prices, with a riskless profit without own capital. Arbitrageurs react quickly, and their trades eliminate the difference. In efficient markets one may therefore assume that no arbitrage opportunities exist, and derive derivative prices from the cost of a replicating position.', ['simultaneous, riskless', 'eliminates itself', 'pricing principle']],
      ['Which risks does the use of derivatives entail, and how are they controlled?', 'Market, credit, liquidity and operational risk. In particular, traders with a mandate to hedge or arbitrage may take speculative positions, because leverage makes it easy and gains tempt. Countermeasures: clear mandates and limits, daily independent valuation, separation of front and back office, monitoring also of profitable traders, compulsory holidays.', ['four risks', 'change of mandate', 'limits, separation']],
    ],
    probs: [
      ['Options (3 points)', 'Call strike 50, premium 4; put strike 50, premium 3. Profit of the buyer at 58 and at 44, break-even points?', [
        ['Call', T`$$8 - 4 = 4;\quad -4;\quad \text{break-even } 54$$`],
        ['Put', T`$$-3;\quad 6 - 3 = 3;\quad \text{break-even } 47$$`]]],
      ['Hedge (3 points)', '1 million dollars to be paid; forward 0.92; call 0.92 at 0.02. Costs at 0.98 and at 0.85?', [
        ['0.98', 'Unhedged 980; forward 920; option 940 (thousand euros).'],
        ['0.85', 'Unhedged 850; forward 920; option 870.']]],
      ['Speculation (3 points)', '3,000 euros; share 30; call strike 32 costs 1.50. Profit in percent at 36 with shares and with calls? And at 31?', [
        ['At 36', T`$$100\cdot 6 = 600 = 20\%;\quad 2000\cdot 4 - 3000 = 5000 = 167\%$$`],
        ['At 31', T`$$+3.3\%;\quad -100\%$$`]]],
      ['Arbitrage (2 points)', 'New York 140 dollars, London 112 pounds, 1.27 dollars per pound, costs 0.50 per share. Strategy and profit for 1,000 shares?', [
        ['Price', T`$$112\cdot 1.27 = 142.24$$`],
        ['Profit', T`$$1000(2.24 - 0.50) = 1{,}740\ \text{dollars: buy NY, sell London}$$`]]],
      ['Forward (2 points)', 'Short forward for 5,000 ounces of silver at 28. Payoff at 25 and at 32?', [
        ['25', T`$$5000\cdot 3 = 15{,}000$$`],
        ['32', T`$$-20{,}000$$`]]],
    ],
    mcq: [
      ['Which derivative has a non-linear payoff?', ['call option', 'forward', 'futures', 'commodity swap'], 0, 'Below the strike nothing happens, above it the payoff rises. The other three rise and fall in a straight line.'],
      ['The maximum loss of the buyer of an option is:', ['the premium', 'unlimited', 'the strike price', 'zero'], 0, 'If exercising does not pay, the buyer lets the option expire. More than what was paid cannot be lost.'],
      ['The seller of a put with strike 40 and premium 3 breaks even at:', ['37', '43', '40', '3'], 0, '40 − 3 = 37: up to there the premium covers the loss.'],
      ['OTC markets differ from exchanges by:', ['tailor-made contracts', 'a compulsory clearing house for every contract', 'public prices', 'standardised maturities'], 0, 'Amount, date and underlying are freely agreed. In return liquidity is lower and counterparty risk higher.'],
      ['An airline that buys fuel futures is a:', ['hedger', 'speculator', 'arbitrageur', 'market maker'], 0, 'It already has the risk of rising fuel prices and reduces it. A speculator would take on a new risk.'],
      ['A long forward at 105, spot price at maturity 98. The payoff is:', ['−7', '+7', '0', '−105'], 0, 'S − K = 98 − 105 = −7. A forward has to be honoured, even if this is unfavourable.'],
      ['European options can be exercised:', ['only at maturity', 'at any time', 'only in Europe', 'on fixed dates only in the first half'], 0, 'American options may be exercised at any time. The names have nothing to do with the place of trading.'],
      ['The notional of the OTC market is misleading because:', ['it greatly exceeds the actual market value of the contracts', 'it is always negative', 'it is not measured', 'it equals the potential loss'], 0, 'It is only the basis for calculating payments. The market value is a few percent of it.'],
      ['An arbitrage profit is by definition:', ['riskless', 'expected but risky', 'achieved only with futures', 'dependent on price forecasts'], 0, 'Two prices for the same thing are used at the same moment. If a forecast is needed, it is speculation.'],
      ['Hedging with a forward rather than an option means:', ['giving up favourable price movements', 'paying a premium', 'limiting only the loss', 'keeping all opportunities'], 0, 'The price is fixed in both directions. An option keeps the good side but costs a premium.'],
      ['Call: strike 60, price at maturity 72, premium 5. The buyer’s profit is:', ['7', '12', '−5', '67'], 0, 'max(72 − 60, 0) − 5 = 7.'],
      ['A trader who is supposed to hedge but takes positions of his or her own is an example of:', ['operational risk', 'credit risk', 'basis risk', 'liquidity risk'], 0, 'Rules and controls have failed, as with Barings or Société Générale. The market movement only reveals the damage.'],
    ],
    sum: {
      formulas: [['long forward', T`$S_T - K$`, 'short: K − S_T'], ['long call', T`$\max(S_T-K,0) - c$`, 'break-even K + c'], ['long put', T`$\max(K-S_T,0) - p$`, 'break-even K − p'], ['hedge with call', T`$\min(S_T,K) + c$`, 'cost ceiling']],
      mistakes: [['Payoff = profit.', 'For options deduct the premium.'], ['Notional = risk.', 'Market value and scenarios count.'], ['The hedge lost money, so it was wrong.', 'The hedged item gained.'], ['Selling options is safe income.', 'Losses may be unlimited.']],
      terms: [['underlying', 'reference asset'], ['linear', 'constant sensitivity'], ['end user', 'customer of a dealer'], ['leverage', 'large position with little capital'], ['arbitrageur', 'exploits price differences without risk']],
      goals: [['Features and uses, exchange against OTC', '<a href="#dv-mk">Parts 1</a> and 2, T1'], ['Payoffs of options and forwards', '<a href="#dv-in">Part 2</a>, P1, P5'], ['Hedging and speculating', '<a href="#dv-hs">Part 3</a>, T2, T3, P2, P3'], ['Arbitrage', '<a href="#dv-arb">Part 4</a>, T4, P4'], ['Risks of derivatives', 'Part 4, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/funds">Fund Management</a>. Next: <a href="#/frm1fmp/otc">Exchanges and OTC Markets</a>.',
    },
    defs: { ST: ['Price of the underlying at maturity', ''], K: ['Strike or agreed price', ''], c: ['Premium of a call', ''], p: ['Premium of a put', ''] },
    symbols: [['S_T', 'ST'], ['K', 'K'], ['c', 'c'], ['p', 'p']],
    terms: [['break-even', 'Price at which profit is exactly zero.'], ['back office', 'Department that confirms and settles trades.'], ['margin', 'Security deposited to cover possible losses.']],
  });
})();
