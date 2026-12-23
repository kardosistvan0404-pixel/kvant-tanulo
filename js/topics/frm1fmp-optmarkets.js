/* FRM Part I · Financial Markets and Products · Options Markets
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const pay = { 'Long call': [1, 1], 'Short call': [1, -1], 'Long put': [-1, 1], 'Short put': [-1, -1] };
  function vizPay(root) {
    const f = frame(root, 'The four basic positions', 'Exercise price 50. Payoff (dashed) and profit after premium.');
    let k = 'Long call'; Object.keys(pay).forEach(n => button(f, n, () => { k = n; upd(); }));
    const S = slider(f.ctr, { label: 'Share price at expiration', min: 20, max: 80, step: 1, value: 60, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Premium', min: 1, max: 12, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      const [a, b] = pay[k], q = s => b * Math.max(0, a * (s - 50)), g = s => q(s) - b * p.value, X = linspace(20, 80, 60), be = 50 + a * p.value;
      draw(f.plot, { height: 230, x: { domain: [20, 80], label: 'Share price at expiration', format: n0 }, y: { domain: [-35, 35], label: 'Payoff and profit', format: n0 }, legend: [{ label: 'profit', color: C1 }, { label: 'payoff', color: MUTED }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(s => [s, q(s)]), color: MUTED, width: 2, dash: true }, { type: 'line', data: X.map(s => [s, g(s)]), color: C1, width: 3 }, { type: 'points', data: [[S.value, g(S.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span><b>${k}</b></span><span>Payoff: <b>${s1(q(S.value))}</b></span><span>Profit: <b>${s1(g(S.value))}</b></span><span>Break-even: <b>${n1(be)}</b></span>`;
      explain(f.calc, [
        ['Payoff:', a > 0 ? T`${b < 0 ? '-' : ''}\max(${F(S.value, 0)} - 50,\ 0) = ${F(q(S.value), 1)}` : T`${b < 0 ? '-' : ''}\max(50 - ${F(S.value, 0)},\ 0) = ${F(q(S.value), 1)}`],
        ['Profit:', T`${FP(q(S.value), 1)} ${b > 0 ? '-' : '+'} ${F(p.value, 1)} = ${F(g(S.value), 1)}`],
        ['What the buyer gains the seller loses: the two lines are mirror images.', null],
      ]);
    }
    upd();
  }

  function vizAdj(root) {
    const f = frame(root, 'Splits, stock dividends and cash dividends', 'You own one contract: call on 100 shares, exercise price 60, share price 66.');
    const n = slider(f.ctr, { label: 'New shares for each', min: 2, max: 5, step: 1, value: 3, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'old shares', min: 1, max: 2, step: 1, value: 1, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Cash dividend per share', min: 0, max: 20, step: 0.5, value: 1, format: n1 }, upd);
    function upd() {
      const q = n.value / m.value, big = d.value > 6.6;
      f.plot.innerHTML = table(['', 'Shares per contract', 'Exercise price', 'Share price (theory)', 'Intrinsic value of the contract'], [['Before', '100', '60.00', '66.00', '600'], [`Split ${n.value} for ${m.value}`, n1(100 * q), n2(60 / q), n2(66 / q), n0(100 * q * (66 - 60) / q)], ['Instead: cash dividend', '100', big ? n2(60 - d.value) : '60.00', n2(66 - d.value), n0(100 * Math.max(0, 66 - d.value - (big ? 60 - d.value : 60)))]], [1]);
      f.out.innerHTML = `<span>Split: the owner is <b>neither better nor worse off</b></span><span>Dividend: <b>${big ? 'exceptional (over 10%), usually adjusted' : 'no adjustment'}</b></span>`;
      explain(f.calc, [
        ['Split n for m: exercise price times m/n, number of shares times n/m', T`60\cdot\frac{${m.value}}{${n.value}} = ${F(60 / q, 2)};\quad 100\cdot\frac{${n.value}}{${m.value}} = ${F(100 * q, 1)}`],
        ['A stock dividend of 20% is a split of 6 for 5. Ordinary cash dividends are not adjusted; exceptionally large ones are decided by a committee of the clearing corporation, case by case.', null],
      ]);
    }
    upd();
  }

  function vizMargin(root) {
    const f = frame(root, 'Margin for a sold option (US rule)', 'One contract of 100 options sold without holding the shares.');
    let call = true; button(f, 'Call', () => { call = true; upd(); }); button(f, 'Put', () => { call = false; upd(); });
    const S = slider(f.ctr, { label: 'Share price', min: 30, max: 60, step: 1, value: 38, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Premium', min: 0.5, max: 15, step: 0.5, value: 5, format: n1 }, upd);
    function upd() {
      const K = 40, otm = Math.max(0, call ? K - S.value : S.value - K), a = 100 * (p.value + 0.2 * S.value - otm), b = 100 * (p.value + 0.1 * (call ? S.value : K));
      f.plot.innerHTML = bars([{ label: 'A: 20% of the share, less out of the money', w: a / 28, color: a >= b ? C1 : MUTED, text: n0(a) }, { label: `B: 10% of the ${call ? 'share' : 'exercise'} price`, w: b / 28, color: b > a ? C1 : MUTED, text: n0(b) }]);
      f.out.innerHTML = `<span>Initial margin: <b>${n0(Math.max(a, b))}</b></span><span>of which premium received: <b>${n0(100 * p.value)}</b></span>`;
      explain(f.calc, [
        ['A:', T`100\,(${F(p.value, 1)} + 0.2\cdot ${F(S.value, 0)} - ${F(otm, 0)}) = ${F(a, 0)}`],
        ['B:', T`100\,(${F(p.value, 1)} + 0.1\cdot ${F(call ? S.value : K, 0)}) = ${F(b, 0)}`],
        ['The larger applies; the same calculation is repeated every day with current prices. Buyers of options with less than nine months to expiration must pay the price in full. A covered call needs no margin, since the shares are there.', null],
      ]);
    }
    upd();
  }

  function vizWar(root) {
    const f = frame(root, 'Warrants: the company creates new shares', 'Company with 10 million shares at 40. It issues warrants with exercise price 45.');
    const m = slider(f.ctr, { label: 'Warrants (million)', min: 0, max: 10, step: 0.5, value: 2, format: n1 }, upd);
    const V = slider(f.ctr, { label: 'Value of the equity at expiration (million)', min: 300, max: 900, step: 10, value: 600, format: n0 }, upd);
    function upd() {
      const S0 = V.value / 10, ex = S0 > 45, S = ex ? (V.value + m.value * 45) / (10 + m.value) : S0;
      f.plot.innerHTML = table(['', 'Without exercise', 'After exercise'], [['Equity (million)', n0(V.value), ex ? n0(V.value + 45 * m.value) : '–'], ['Shares (million)', '10', ex ? n1(10 + m.value) : '–'], ['Price per share', n2(S0), ex ? n2(S) : '–'], ['Payoff per warrant', '', ex ? n2(S - 45) : '0.00']], [3]);
      f.out.innerHTML = `<span>Exchange-traded call would pay: <b>${n2(Math.max(0, S0 - 45))}</b></span><span>Warrant pays: <b>${n2(ex ? S - 45 : 0)}</b></span>`;
      explain(f.calc, [
        ['Price after exercise:', ex ? T`\frac{${F(V.value, 0)} + ${F(m.value, 1)}\cdot 45}{10 + ${F(m.value, 1)}} = ${F(S, 2)}` : null],
        ['Payoff:', ex ? T`\frac{10}{10 + ${F(m.value, 1)}}\,(${F(S0, 2)} - 45) = ${F(S - 45, 2)}` : null],
        ['When the issue is announced, an efficient market already reduces the share price, so that no additional dilution takes place at exercise. Employee stock options work in the same way.', null],
      ].filter(x => x[1] !== null || x[0].length > 40));
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'In, at or out of the money?', 'Share price 48.', [
    ['Call with exercise price 40', 0, 'Part 1', ''], ['Put with exercise price 40', 2, 'Part 1', ''], ['Call with exercise price 48', 1, 'Part 1', ''], ['Put with exercise price 55', 0, 'Part 1', ''], ['Call with exercise price 60', 2, 'Part 1', ''], ['Sold put with exercise price 60', 0, 'Part 1', 'Moneyness does not depend on whether the option was bought or sold.'],
  ], ['In the money', 'At the money', 'Out of the money']);

  KT.chapter({
    id: 'frm1fmp/optmarkets', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 12',
    title: 'Options Markets',
    lead: 'Unlike a forward, an option gives a right and no obligation. This asymmetry costs a premium, needs its own margin rules, and requires instructions for every eventuality: what happens to a call if the company splits its shares threefold tomorrow?',
    tex: T`\text{call: }\max(\htmlClass{c-beta}{S_T} - \htmlClass{c-prem}{K},0)\qquad \text{put: }\max(\htmlClass{c-prem}{K} - \htmlClass{c-beta}{S_T},0)`,
    legend: [['c-beta', 'price at expiration'], ['c-prem', 'exercise price']],
    story: [
      ['om-types', '<path d="M10 44 H58 L104 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 14 L58 50 H108" fill="none" stroke="currentColor" stroke-width="5"/>', 'Option types', 'Call, put, long, short'],
      ['om-trade', '<rect x="14" y="10" width="92" height="44" fill="none" stroke="currentColor" stroke-width="5"/><path d="M14 24 H106 M14 38 H106 M60 10 V54" stroke="currentColor" stroke-width="3"/><rect x="64" y="27" width="38" height="8" fill="var(--hero-accent)"/>', 'Trading', 'Series, margin, exercise'],
      ['om-split', '<rect x="14" y="16" width="34" height="34" fill="currentColor"/><path d="M54 33 H68 M62 25 L70 33 L62 41" stroke="currentColor" stroke-width="4" fill="none"/><rect x="78" y="16" width="12" height="15" fill="var(--hero-accent)"/><rect x="94" y="16" width="12" height="15" fill="var(--hero-accent)"/><rect x="78" y="35" width="12" height="15" fill="var(--hero-accent)"/>', 'Dividends and splits', 'Who is protected?'],
      ['om-war', '<path d="M20 8 H78 L98 26 V56 H20 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M32 26 H70 M32 38 H84" stroke="currentColor" stroke-width="4"/><circle cx="84" cy="48" r="8" fill="var(--hero-accent)"/>', 'Warrants', 'Options from the company'],
    ],
    secs: [
      ['om-theory', '0. Theory', 'A right without an obligation', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Call</b><p>Right to buy at the exercise price.</p></div>
<div><b>Put</b><p>Right to sell at the exercise price.</p></div>
<div><b>American / European</b><p>Exercise at any time / only at expiration.</p></div>
<div><b>Premium</b><p>Price of the option.</p></div>
<div><b>Intrinsic value</b><p>Value if exercised at once, at least zero.</p></div>
<div><b>Time value</b><p>Premium minus intrinsic value.</p></div>
<div><b>Option class / series</b><p>All calls on one share / those with the same exercise price and date.</p></div>
<div><b>Writer</b><p>Seller of the option.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Aristotle tells of Thales, who secured the use of all olive presses for a small down payment and earned a fortune with a good harvest. In April 1973 the Chicago Board Options Exchange opened in a former smokers’ lounge, with calls on 16 shares; in the same month Black and Scholes published their formula. Soon traders had it on calculators. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: asymmetry</h3>
<p>The buyer can lose the premium and gain a great deal; the seller can earn the premium and lose a great deal. All rules of the market follow from this: only the seller posts margin, only the buyer decides on exercise, and the premium has to be paid at once.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The seller performs.</b> Guaranteed on the exchange by the clearing corporation, in OTC trading only by the partner.</p>
<p><b>2. The option has no effect on the company.</b> True for exchange-traded ones; warrants increase the number of shares.</p>
<p><b>3. Profit diagrams ignore interest on the premium.</b> Over a few months this hardly matters.</p>
</div>`],
      ['om-types', '1. Option types', 'Call, put, long, short', T`
<viz vizPay>
<viz vizCase>
<p>Underlyings on exchanges: shares, ETFs, indices (European, cash settlement), currencies, futures. An option on a futures leads to a futures position when exercised, plus the difference to the last settlement price.</p>`],
      ['om-trade', '2. Trading', 'Series, margin, exercise', T`
<table class="t"><thead><tr><th>Specification</th><th>US equity options</th></tr></thead><tbody>
<tr><td>Size</td><td>100 shares, American</td></tr>
<tr><td>Expiration</td><td>third Friday of the month; also weekly ones; LEAPS up to about three years</td></tr>
<tr><td>Exercise prices</td><td>steps of 2.5, 5 or 10, depending on the share price; new ones are added as the price moves</td></tr>
<tr><td>Position and exercise limits</td><td>for example 250,000 contracts on the same side for the largest shares</td></tr>
<tr><td>Closing out</td><td>opposite trade; if one opens and one closes, open interest stays the same</td></tr>
<tr><td>Commissions</td><td>fixed amount plus fee per contract; exercising may cost more than selling</td></tr>
</tbody></table>
<viz vizMargin>
<p><b>Exercise:</b> the holder instructs the broker, the clearing corporation chooses by lot a member with a short position, and that member chooses a client, who is <b>assigned</b>. Options in the money at expiration are normally exercised automatically.</p>`],
      ['om-split', '3. Dividends and splits', 'Who is protected?', T`
<viz vizAdj>`],
      ['om-war', '4. Warrants', 'Options from the company', T`
<viz vizWar>
<table class="t"><thead><tr><th>Instrument</th><th>Issuer</th><th>Peculiarity</th></tr></thead><tbody>
<tr><td>Exchange-traded option</td><td>any investor</td><td>number changes daily, existing shares</td></tr>
<tr><td>Warrant</td><td>company or bank</td><td>fixed number; often attached to a bond to make it more attractive</td></tr>
<tr><td>Employee stock option</td><td>company</td><td>vesting period, not transferable, new shares, expense in the accounts at fair value on the grant date</td></tr>
<tr><td>Convertible bond</td><td>company</td><td>bond with the right to exchange it for shares at a fixed ratio; mostly callable</td></tr>
</tbody></table>
<p>More detail: <a href="#/cfa1der/instruments">Derivative instruments</a> and, on convertibles, <a href="#/cfa2fi/embedded">Bonds with embedded options</a>.</p>`],
      ['om-prac', 'In practice', 'From the idea to the option trade', T`
<ol class="steps">
<li><b>Formulate the view</b><span class="who">investor</span><p>Direction, size, date and what one is prepared to lose.</p></li>
<li><b>Look at the chain</b><span class="who">investor</span><p>Exercise prices, bid, ask, open interest.</p></li>
<li><b>Check liquidity</b><span class="who">investor</span><p>Is the spread larger than 5% of the premium? Then choose another series.</p></li>
<li><b>Look for dates</b><span class="who">investor</span><p>Dividends, results, split announcements before expiration.</p></li>
<li><b>Calculate margin</b><span class="who">broker</span><p>For sold options, including a stress case.</p></li>
<li><b>Limit order</b><span class="who">investor</span><p>Between bid and ask; market orders are expensive.</p></li>
<li><b>Monitor</b><span class="who">investor</span><p>Danger of assignment before ex-dividend days.</p></li>
<li><b>Close out</b><span class="who">investor</span><p>Usually sell, not exercise: otherwise the time value is lost.</p></li>
</ol>`],
    ],
    viz: { vizPay, vizCase, vizMargin, vizAdj, vizWar },
    qa: [
      ['Describe payoff and profit of the four basic option positions.', 'A long call pays max(S − K, 0) and has a break-even at K plus premium; its loss is limited to the premium. The short call is its mirror image with unlimited loss. A long put pays max(K − S, 0), with break-even at K minus premium and a maximum gain of K minus premium. The short put earns at most the premium and loses if the price falls. Profit is payoff minus or plus the premium.', ['max(S − K, 0)', 'max(K − S, 0)', 'mirror images']],
      ['How are exchange-traded options adjusted for splits, stock dividends and cash dividends?', 'In a split of n for m the exercise price is multiplied by m/n and the number of shares by n/m, so the holder’s position does not change. Stock dividends are treated in the same way. Ordinary cash dividends do not lead to an adjustment: calls lose and puts gain when the share goes ex-dividend. Exceptional dividends of more than about ten percent of the share price may be adjusted.', ['K·m/n, N·n/m', 'cash: none', 'exceptional ones']],
      ['Why do only option sellers post margin, and how is it determined?', 'The buyer has paid the premium and owes nothing else. The seller may have to deliver shares or money. For uncovered options US rules demand the premium plus 20% of the share value minus the amount out of the money, or at least the premium plus 10% of the share price (for puts of the exercise price). This is recalculated daily. With covered calls the shares serve as security.', ['only the seller owes', 'premium + 20% − OTM', 'at least + 10%']],
      ['How do warrants and employee stock options differ from exchange-traded options?', 'They are issued by the company itself, their number is fixed at issue, and on exercise new shares are created, against payment of the exercise price. Existing shares are thereby diluted, which the market takes into account on announcement. Employee options additionally have a vesting period, may not be sold, and are therefore often exercised early.', ['issued by the company', 'new shares, dilution', 'vesting, not transferable']],
      ['What role does the clearing corporation play in options trading?', 'It stands between buyer and seller, guarantees performance and keeps a record of all positions through its members. Sellers’ margin lies with members, and members’ margin with it. When an option is exercised, it assigns the obligation randomly to a member with a short position. In this way buyers need not worry about the creditworthiness of the writer.', ['guarantees', 'margin through members', 'random assignment']],
    ],
    probs: [
      ['Profit (3 points)', 'Put with K = 50, premium 4, 100 shares. Share price at expiration 43 and 52. Profit of the buyer? Break-even? Largest gain?', [
        ['43', T`$$(7 - 4)\cdot 100 = 300$$`],
        ['52', T`$$-400$$`],
        ['Break-even, maximum', T`$$46;\quad 46\cdot 100 = 4{,}600$$`]]],
      ['Margin (4 points)', 'An investor sells four contracts of calls without shares: premium 5, K = 40, S = 38. Initial margin?', [
        ['A', T`$$400(5 + 0.2\cdot 38 - 2) = 4{,}240$$`],
        ['B', T`$$400(5 + 0.1\cdot 38) = 3{,}520$$`],
        ['Result', T`$$4{,}240,\ \text{of which 2{,}000 premium, 2{,}240 to be added}$$`]]],
      ['Adjustment (3 points)', 'Call on 100 shares, K = 60. (a) Split 3 for 1. (b) Stock dividend 25%. (c) Cash dividend 1.', [
        ['a', T`$$300\ \text{shares},\ K = 20$$`],
        ['b', T`$$125\ \text{shares},\ K = 48$$`],
        ['c', 'No change.']]],
      ['Warrants (3 points)', '10 million shares, equity worth 600 million at expiration, 2 million warrants with K = 45. Payoff per warrant? Compared with a call?', [
        ['Price', T`$$\frac{600 + 90}{12} = 57.5$$`],
        ['Payoff', T`$$12.5$$`],
        ['Call', T`$$60 - 45 = 15\ \text{(without warrants)}$$`]]],
      ['Intrinsic and time value (2 points)', 'S = 52, call K = 50 costs 4.60, put K = 50 costs 1.90. Intrinsic and time values?', [
        ['Call', T`$$2;\quad 2.60$$`],
        ['Put', T`$$0;\quad 1.90$$`]]],
    ],
    mcq: [
      ['A call with exercise price 70 is in the money if the share price is:', ['75', '70', '65', '0'], 0, 'Exercise would bring 75 − 70 = 5. At 70 it is at the money, below that out of the money.'],
      ['Which position has unlimited possible loss?', ['short call', 'long call', 'long put', 'short put'], 0, 'The share price can rise without limit. With the short put the loss is large but limited to the exercise price less the premium.'],
      ['Split 2 for 1. A call on 100 shares with K = 80 becomes:', ['200 shares, K = 40', '100 shares, K = 40', '200 shares, K = 80', '50 shares, K = 160'], 0, 'The number of shares doubles and the exercise price halves, so 100 · 80 = 200 · 40 remains the same.'],
      ['After an ordinary cash dividend the exercise price of an exchange-traded option:', ['remains unchanged', 'falls by the dividend', 'rises by the dividend', 'is set anew by the company'], 0, 'Holders have to take expected dividends into account themselves, in the price. Only exceptional dividends may lead to an adjustment.'],
      ['Margin has to be deposited by:', ['writers of uncovered options', 'buyers of options', 'writers of covered calls', 'nobody'], 0, 'Only they may owe something without having it. The buyer has paid, and the covered writer already owns the shares.'],
      ['Exercise of a warrant issued by the company:', ['increases the number of shares', 'leaves the number of shares unchanged', 'reduces the number of shares', 'is only possible for employees'], 0, 'The company issues new shares and receives the exercise price. With an exchange-traded option existing shares change hands.'],
      ['Call K = 30, premium 2.50. The buyer breaks even at a share price of:', ['32.50', '27.50', '30.00', '2.50'], 0, 'The payoff must cover the premium: 30 + 2.50. For a put it would be 27.50.'],
      ['Who decides which writer must perform when an option is exercised?', ['the clearing corporation by random assignment', 'the buyer', 'the company', 'the market maker'], 0, 'It selects a member with a short position, who then selects a client. Buyer and original writer do not know each other.'],
      ['LEAPS are:', ['exchange-traded options with long maturities', 'leveraged ETFs', 'options on bonds only', 'warrants for employees'], 0, 'The abbreviation stands for long-term equity anticipation securities, which run for up to about three years.'],
      ['Time value of an option with a premium of 6, call, S = 45, K = 42:', ['3', '6', '9', '0'], 0, 'Premium minus intrinsic value: 6 − (45 − 42) = 3.'],
      ['Usually it is better to sell an American call than to exercise it early because:', ['the time value would be lost', 'margin becomes due', 'exercise is prohibited', 'the exercise price rises'], 0, 'Exercise only brings the intrinsic value. In the market the buyer also pays for the remaining time.'],
      ['Employee stock options are frequently exercised early because:', ['they cannot be sold', 'they have no exercise price', 'they pay dividends', 'the law requires it'], 0, 'Whoever wants money or to reduce the dependence on their employer can only exercise and sell the shares, giving up the time value.'],
    ],
    sum: {
      formulas: [['call', T`$\max(S_T-K,0)$`, 'break-even K + premium'], ['put', T`$\max(K-S_T,0)$`, 'break-even K − premium'], ['split n for m', T`$K\cdot\tfrac mn,\ N\cdot\tfrac nm$`, 'cash dividend: nothing'], ['warrant', T`$\tfrac{N}{N+M}\max(S-K,0)$`, 'S before exercise']],
      mistakes: [['Payoff = profit.', 'Deduct the premium.'], ['In the money = profit.', 'Only beyond break-even.'], ['The buyer posts margin.', 'Only the writer.'], ['American = traded in America.', 'It refers to exercise.']],
      terms: [['assignment', 'selection of a writer for performance'], ['covered call', 'sold call with own shares'], ['class', 'all calls (puts) on one share'], ['series', 'class with fixed K and date'], ['vesting', 'waiting period before exercise']],
      goals: [['Types, moneyness, payoff and profit', '<a href="#om-types">Part 1</a>, T1, P1, P5'], ['Specifications, trading, margin, exercise', '<a href="#om-trade">Part 2</a>, T3, T5, P2'], ['Dividends and splits', '<a href="#om-split">Part 3</a>, T2, P3'], ['Warrants, convertibles, employee options', '<a href="#om-war">Part 4</a>, T4, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/commodity">Commodity Forwards and Futures</a>. Next: <a href="#/frm1fmp/optprops">Properties of Options</a>.',
    },
    defs: { S: ['Share price at expiration', ''], K: ['Exercise (strike) price', ''], N: ['Number of existing shares', ''], M: ['Number of warrants', ''] },
    symbols: [['S_T', 'S'], ['K', 'K'], ['N', 'N'], ['M', 'M']],
    terms: [['option chain', 'List of all options on one underlying with prices.'], ['ex-dividend days', 'Days from which the buyer of the share no longer receives the dividend.'], ['uncovered', 'Without holding the underlying.']],
  });
})();
