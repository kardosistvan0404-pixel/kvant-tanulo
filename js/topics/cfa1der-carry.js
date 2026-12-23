/* CFA Level I · Derivatives · Reading 69: Arbitrage, Replication, and the Cost of Carry in Pricing Derivatives
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, bars, linspace } = KT.tools;

  function vizArb(root) {
    const f = frame(root, 'Find the free money', 'Share with a spot price of 80, no dividend, one-year forward. What forward price is quoted in the market?');
    const q = slider(f.ctr, { label: 'Quoted forward price', min: 76, max: 92, step: 0.5, value: 86, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Share price in a year', min: 40, max: 130, step: 1, value: 95, format: n0 }, upd);
    function upd() {
      const F0 = 80 * (1 + r.value), g = q.value - F0, up = g > 0, e = Math.abs(g) < 1e-9;
      const k = 40 / 130, row = (l, v, c) => ({ label: l, off: v < 0 ? 44 + v * k : 44, w: Math.abs(v) * k, color: c, text: n1(v) });
      f.plot.innerHTML = bars(e || up ? [row('Share handed over', 0, C1), row('Price received from the forward', q.value, C3), row('Loan repaid', -F0, C2), row('Profit', g, C4)] : [row('Deposit matures', F0, C3), row('Price paid in the forward', -q.value, C2), row('Share returned to its lender', 0, C1), row('Profit', -g, C4)]);
      f.out.innerHTML = `<span>No-arbitrage price: <b>${n2(F0)}</b></span><span>Riskless profit: <b>${n2(Math.abs(g))}</b></span><span>${e ? 'No arbitrage' : up ? 'Sell the forward, buy the share' : 'Buy the forward, sell the share short'}</span>`;
      explain(f.calc, [
        ['What does it cost to have the share in a year, if we buy it today on credit?', T`80\cdot ${F(1 + r.value, 3)} = ${F(F0)}`],
        [e ? 'The quote is the same: there is nothing to earn.' : up ? 'The forward is too expensive. Today: borrow 80, buy the share, sell the forward. Net cost: 0.' : 'The forward is too cheap. Today: borrow the share and sell it for 80, deposit the money, buy the forward. Net cost: 0.', null],
        [up || e ? 'In a year: we hand over the share for the forward price, and repay the loan.' : 'In a year: the deposit matures, we buy the share at the forward price, and give it back.', up || e ? T`${F(q.value, 1)} - ${F(F0)} = ${F(g)}` : T`${F(F0)} - ${F(q.value, 1)} = ${F(-g)}`],
        [`Move the share price: with ${s.value} the forward is worth ${n2(Math.abs(s.value - q.value))} ${s.value > q.value ? 'to its buyer' : 'to its seller'}, but the profit does not change, because we have an opposite position in the share.`, up || e ? T`\underbrace{${s.value} - ${F(F0)}}_{\text{share on credit}} + \underbrace{${F(q.value, 1)} - ${s.value}}_{\text{short forward}} = ${F(g)}` : T`\underbrace{${F(F0)} - ${s.value}}_{\text{short share}} + \underbrace{${s.value} - ${F(q.value, 1)}}_{\text{long forward}} = ${F(-g)}`],
      ]);
    }
    upd();
  }

  function vizRep(root) {
    const f = frame(root, 'Replication: two roads, the same line', 'Long forward on a share of 80 for a year, and what replaces it: buying the share on credit.');
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Share price in a year', min: 40, max: 130, step: 1, value: 100, format: n0 }, upd);
    function upd() {
      const K = 80 * (1 + r.value), X = [40, 130];
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [40, 130], label: 'Share price in a year', format: n0 }, y: { domain: [-90, 135], label: 'Value in a year', format: n0 }, legend: [{ label: 'share', color: C1 }, { label: 'loan', color: C2 }, { label: 'together = long forward', color: C3 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, x]), color: C1, width: 2.5 }, { type: 'line', data: X.map(x => [x, -K]), color: C2, width: 2.5 }, { type: 'line', data: X.map(x => [x, x - K]), color: C3, width: 3.5 }, { type: 'points', data: [[s.value, s.value - K]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Share: <b>${s.value}</b></span><span>Loan: <b>−${n2(K)}</b></span><span>Together: <b>${n2(s.value - K)}</b></span>`;
      explain(f.calc, [
        ['Today we borrow 80, and buy the share: our own money needed is 0.', null],
        ['In a year we have the share, and owe the loan with interest:', T`${s.value} - 80\cdot ${F(1 + r.value, 3)} = ${F(s.value - K)}`],
        ['A long forward at the no-arbitrage price pays:', T`S_T - F_0(T) = ${s.value} - ${F(K)} = ${F(s.value - K)}`],
        ['They are equal for every share price, so a dealer who has sold a forward can hedge by buying the share on credit.', null],
      ]);
    }
    upd();
  }

  function vizCarry(root) {
    const f = frame(root, 'What raises and what lowers the forward price?', 'Spot price 100. Rates are annual, continuously compounded.');
    const r = slider(f.ctr, { label: 'Risk-free rate r', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Storage cost c', min: 0, max: 0.08, step: 0.005, value: 0.02, format: p1 }, upd);
    const i = slider(f.ctr, { label: 'Benefit i (dividend, convenience)', min: 0, max: 0.15, step: 0.005, value: 0.03, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Maturity (years)', min: 0.25, max: 5, step: 0.25, value: 2, format: n2 }, upd);
    function upd() {
      const n = r.value + c.value - i.value, X = linspace(0, 5, 40), y = 100 * Math.exp(n * t.value), lo = 100 * Math.exp(Math.min(n, 0) * 5), hi = 100 * Math.exp(Math.max(n, r.value) * 5);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 5], label: 'Maturity (years)', format: n0 }, y: { domain: [lo - 5, hi + 5], label: 'Forward price', format: n0 }, legend: [{ label: 'only interest', color: MUTED }, { label: 'with costs and benefits', color: C1 }], series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: X.map(x => [x, 100 * Math.exp(r.value * x)]), color: MUTED, width: 2.5, dash: '5 4' }, { type: 'line', data: X.map(x => [x, 100 * Math.exp(n * x)]), color: C1, width: 3 }, { type: 'points', data: [[t.value, y]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Forward price: <b>${n2(y)}</b></span><span>${n > 1e-9 ? 'Above the spot price' : n < -1e-9 ? 'Below the spot price' : 'Equal to the spot price'}</span>`;
      explain(f.calc, [
        ['Net cost of holding the asset:', T`r + c - i = ${P(r.value, 1)} + ${P(c.value, 1)} - ${P(i.value, 1)} = ${P(n, 1)}`],
        ['Forward price:', T`F_0(T) = 100\cdot e^{${FP(n, 3)}\cdot ${F(t.value)}} = ${F(y)}`],
        [n < -1e-9 ? 'Holding is more useful than costly, so the forward price is below the spot price. This does not mean that the market expects a fall.' : 'Whoever sells forward has to finance and store the asset until then: they ask for this in the price.', null],
      ]);
    }
    upd();
  }

  function vizFx(root) {
    const f = frame(root, 'Two currencies, two deposits', 'You have 1,000 euros for a year. You either deposit them, or exchange them for dollars, deposit those, and sell the result forward.');
    const s = slider(f.ctr, { label: 'Spot: euros per dollar', min: 0.8, max: 1.1, step: 0.01, value: 0.92, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Euro interest rate', min: 0, max: 0.08, step: 0.0025, value: 0.025, format: p2 }, upd);
    const u = slider(f.ctr, { label: 'Dollar interest rate', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Quoted forward', min: 0.75, max: 1.15, step: 0.005, value: 0.92, format: n3 }, upd);
    function upd() {
      const F0 = s.value * (1 + e.value) / (1 + u.value), A = 1000 * (1 + e.value), U = 1000 / s.value * (1 + u.value), B = U * q.value, k = 80 / Math.max(A, B);
      f.plot.innerHTML = bars([{ label: 'Euro deposit', w: A * k, color: C1, text: n1(A) }, { label: 'Through dollars, hedged', w: B * k, color: C4, text: n1(B) }]);
      f.out.innerHTML = `<span>No-arbitrage forward: <b>${n4(F0)}</b></span><span>Difference: <b>${n1(B - A)} euros</b></span>`;
      explain(f.calc, [
        ['Euro deposit:', T`1000\cdot ${F(1 + e.value, 4)} = ${F(A)}`],
        ['In dollars, with interest:', T`\frac{1000}{${F(s.value)}}\cdot ${F(1 + u.value, 4)} = ${F(U)}`],
        ['Exchanged back at the quoted forward rate:', T`${F(U)}\cdot ${F(q.value, 3)} = ${F(B)}`],
        ['The forward rate at which the two are equal:', T`F = ${F(s.value)}\cdot\frac{${F(1 + e.value, 4)}}{${F(1 + u.value, 4)}} = ${F(F0, 4)}`],
        [u.value > e.value ? 'The dollar pays more interest, therefore it is cheaper forward than spot. What you gain in interest, you lose in the exchange rate.' : u.value < e.value ? 'The dollar pays less interest, therefore it is more expensive forward than spot.' : 'Equal interest rates: forward = spot.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1der/carry',
    kicker: 'CFA Level I · Derivatives · Reading 69',
    title: 'Arbitrage, Replication and Cost of Carry',
    lead: 'How much should we agree on today for a share that changes hands in a year? Most people would start forecasting the price. It is not necessary. The seller can buy the share now, keep it for a year, and hand it over. So the forward price is simply what buying and holding costs. No forecast, no opinion on risk. This idea is the foundation of all derivative pricing.',
    tex: T`F_0(T) = \left[S_0 + PV_0(\text{costs}) - PV_0(\text{benefits})\right](1 + R_f)^T`,
    legend: [['c-beta', 'spot price and net cost of holding'], ['c-prem', 'riskless interest until maturity']],
    story: [
      ['dc-arb', '<path d="M60 10 V52 M24 20 H96 M24 20 L14 38 H34 Z M96 20 L86 38 H106 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M42 54 H78" stroke="var(--hero-accent)" stroke-width="5"/>', 'Arbitrage', 'Same payoff, same price'],
      ['dc-rep', '<rect x="12" y="14" width="40" height="34" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M58 26 H66 M58 36 H66" stroke="var(--hero-accent)" stroke-width="4"/><path d="M72 14 H108 V28 H72 Z M72 34 H108 V48 H72 Z" fill="none" stroke="currentColor" stroke-width="3"/>', 'Replication', 'Build it yourself'],
      ['dc-carry', '<path d="M16 54 V26 L60 10 L104 26 V54 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M34 54 V38 H52 V54 M68 54 V38 H86 V54" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Cost of carry', 'Storage, dividend'],
      ['dc-fx', '<circle cx="40" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="80" cy="32" r="18" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Currencies', 'Difference in interest'],
    ],
    secs: [
      ['dc-theory', 'Theory', 'Theory: there is no free lunch', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Arbitrage</b><p>Riskless profit without own money, from a difference in prices.</p></div>
<div><b>Law of one price</b><p>What pays the same in every case must cost the same.</p></div>
<div><b>Replication</b><p>Producing the payoff of a derivative from other instruments.</p></div>
<div><b>Risk-free rate</b><p>At which a safe borrower or lender can trade.</p></div>
<div><b>Short sale</b><p>Selling something borrowed, to be returned later.</p></div>
<div><b>Cost of carry</b><p>Everything it costs to hold the asset, minus what it brings.</p></div>
<div><b>Convenience yield</b><p>Benefit of having a commodity at hand, not in money.</p></div>
<div><b>Spot price today</b><p>$S_0$: the only price we need.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Thales of Miletus</b>, as Aristotle tells it, foresaw a rich olive harvest from the stars, and in winter leased all the olive presses cheaply. In autumn he rented them out at a high price. He became rich because he <i>guessed well</i>. For more than two thousand years people thought that the price of a future contract depends on such foresight. Only in the 20th century did it become clear that if the asset can be bought and stored, then nobody needs to see into the future: <b>arbitrage</b> settles the price. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: risk drops out</h3>
<p>We value shares by discounting <i>expected</i> cash flows with a rate that contains a risk premium. With derivatives we do something else. We build a portfolio that has <b>the same payoff in every case</b>. If the payoffs are the same, so must be the price. It does not matter how likely a rise is, or how much investors fear a fall: this is already contained in $S_0$.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. There are no transaction costs.</b> In reality there is a band around the no-arbitrage price, in which it is not worth trading.</p>
<p><b>2. We can borrow and lend at the risk-free rate.</b> Large dealers can approximately do so, private investors cannot.</p>
<p><b>3. The asset can be sold short.</b> If not, a forward that is too cheap may stay cheap.</p>
<p><b>4. The asset can be stored.</b> Electricity can hardly be. There expectation does matter.</p>
</div>`],
      ['dc-arb', 'Arbitrage', 'Arbitrage: the forward price from today’s price', T`
<p>We would like to own one share in a year. There are two ways:</p>
<div class="compare">
<div><b>A: forward + bond</b><p>We buy a zero-coupon bond that pays $F_0(T)$, and enter a long forward. In a year the bond pays exactly the price of the share. Cost today: $\dfrac{F_0(T)}{(1 + R_f)^T}$</p></div>
<div><b>B: share now</b><p>We buy the share, and wait. Cost today: $S_0$</p></div>
</div>
<p>In a year we have one share in both cases, so the costs must be equal:</p>
<div class="fgrid"><div class="fcard"><span class="flabel">No-arbitrage forward price</span>$$F_0(T) = S_0(1 + R_f)^T$$</div></div>
<viz arb>
<table class="t"><tr><th>The forward price is</th><th>Today</th><th>At maturity</th></tr>
<tr><td><b>too high</b></td><td>sell the forward, borrow, buy the asset</td><td>deliver the asset, repay the loan</td></tr>
<tr><td><b>too low</b></td><td>buy the forward, sell the asset short, lend the money</td><td>receive the money, take over the asset, return it</td></tr></table>
<p>Arbitrageurs push the price back: if many people sell the forward and buy the share, the former falls and the latter rises.</p>`],
      ['dc-rep', 'Replication', 'Replication: how is a forward built?', T`
<deal rep>
<viz rep>
<div class="fgrid">
<div class="fcard"><span class="flabel">Long forward</span><p>borrow + buy the asset</p>$$S_T - S_0(1 + R_f)^T$$</div>
<div class="fcard"><span class="flabel">Short forward</span><p>sell the asset short + lend</p>$$S_0(1 + R_f)^T - S_T$$</div>
</div>
<p>From the three elements any one can be produced from the other two. For example: buying the asset and selling the forward gives a <b>riskless investment</b>. If this yields more than $R_f$, there is an arbitrage.</p>`],
      ['dc-carry', 'Cost of carry', 'Costs and benefits of holding the asset', T`
<div class="compare">
<div><b>Costs raise the forward price</b><p>Storage, insurance, spoilage. And the interest that has to be paid on the purchase price.</p></div>
<div><b>Benefits lower it</b><p>Dividend, coupon, convenience yield. The buyer of the forward does not receive these, so pays less.</p></div>
</div>
<div class="fgrid">
<div class="fcard"><span class="flabel">In money (present values)</span>$$\small F_0(T) = \left[S_0 + PV_0(C) - PV_0(I)\right](1 + R_f)^T$$</div>
<div class="fcard"><span class="flabel">As continuous rates</span>$$F_0(T) = S_0\,e^{(r + c - i)T}$$</div>
</div>
<viz carry>
<h3>Example: share with a dividend</h3>
<p>Spot price 60, a dividend of 1.5 in six months, one-year forward, interest rate 5%.</p>
$$PV_0(I) = \frac{1.5}{1.05^{0.5}} = 1.464$$
$$F_0(1) = (60 - 1.464)\cdot 1.05 = 61.46$$
<h3>Convenience yield</h3>
<p>An oil refinery cannot process a forward contract. If there is a shortage, it is worth a lot to have oil in the tank. This benefit does not appear in cash, but lowers the forward price below the spot price. We cannot measure it directly, only <b>derive</b> it from prices.</p>
<div class="box warn"><p><b>Forward price ≠ expected price.</b> $F_0(T)$ comes from the spot price and the cost of carry. The expected future price also contains the risk premium. If investors demand a premium for bearing the risk of the asset, the expected price is higher than the forward price.</p></div>`],
      ['dc-fx', 'Currencies', 'Forwards on currencies', T`
<p>With a foreign currency the “benefit” is the foreign interest: whoever holds dollars can deposit them. Therefore only the <b>difference in interest rates</b> counts.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Discrete rates (price currency / base currency)</span>$$F = S\cdot\frac{(1 + r_{price})^T}{(1 + r_{base})^T}$$</div>
<div class="fcard"><span class="flabel">Continuous rates</span>$$F = S\, e^{(r_{price} - r_{base})T}$$</div>
</div>
<viz fx>
<div class="box key"><p>The currency with the <b>higher</b> interest rate is <b>cheaper</b> in the forward market. If this were not so, everybody would deposit in that currency, and sell the result forward without risk.</p></div>`],
      ['dc-prac', 'In practice', 'How is it done in practice? Index arbitrage', T`
<p>At the arbitrage desk of a bank a program compares an index with its futures several times a second.</p>
<ol class="steps">
<li><b>Data</b><p>Index 5,000; risk-free rate 3.6%, dividend yield 1.4% (continuous); three months to expiration.</p></li>
<li><b>Fair price</b><span class="who">program</span><p>$5{,}000\cdot e^{(0.036 - 0.014)\cdot 0.25} = 5{,}027.6$</p></li>
<li><b>Market price</b><p>The futures are traded at 5,036. The difference is 8.4 points.</p></li>
<li><b>Costs</b><p>Trading all the shares and the futures costs 5 points. So the band without arbitrage is 5,022.6 to 5,032.6.</p></li>
<li><b>Trade</b><p>Sell the futures, buy the shares with borrowed money. 3.4 points are left: for 100 million euros of shares this is about 68 thousand euros.</p></li>
<li><b>The effect</b><p>Dozens of competitors do the same. In a second the difference is below 5 points, and the opportunity is over.</p></li>
<li><b>Until expiration</b><p>The position has no market risk. What can go wrong: a company cuts its dividend, or a part of the shares cannot be bought at the price seen.</p></li>
</ol>`],
    ],
    deals: {
      rep: { type: 'cf', n: 1, ticks: ['today', 'in a year'], rowH: 92, left: 190, right: 90, aria: 'Replication of a long forward', rows: [{ name: 'Loan', sub: 'at 5%', flows: [{ t: 0, v: 80, text: '+80', color: 'c4' }, { t: 1, v: -84, text: '−84', color: 'c4' }] }, { name: 'Purchase of the share', sub: 'then we have it', flows: [{ t: 0, v: -80, text: '−80', color: 'c1' }, { t: 1, v: 80, text: '+S(T)', color: 'c1' }] }, { name: 'Together', sub: '= long forward at 84', flows: [{ t: 1, v: 40, text: 'S(T) − 84', color: 'c3' }] }], caption: 'No money is needed today, and in a year we receive the price of the share minus 84. This is exactly the payoff of a forward at 84.' },
    },
    viz: { arb: vizArb, rep: vizRep, carry: vizCarry, fx: vizFx },
    qa: [
      ['How do arbitrage and replication determine the price of a forward?', 'The payoff of a long forward can be replicated by borrowing the spot price at the risk-free rate and buying the asset. At maturity the value of the portfolio is the price of the asset minus the loan with interest. As the two have the same payoff in every case, and neither costs anything today, the forward price must be equal to the spot price compounded at the risk-free rate. If it differed, arbitrageurs could earn a riskless profit, and their trades would move prices back.', ['borrow and buy', 'same payoff', 'law of one price', 'arbitrageurs restore']],
      ['What do you do if the quoted forward price is too high?', 'Sell the forward, borrow the spot price at the risk-free rate, and buy the asset. At maturity deliver the asset for the forward price, and repay the loan. The profit is the quoted price minus the compounded spot price, and does not depend on where the price of the asset goes. This is called cash-and-carry arbitrage. If the price is too low, the opposite has to be done: buy the forward, sell the asset short, and lend the money.', ['sell forward', 'borrow and buy', 'deliver and repay', 'independent of the price']],
      ['Why does the expected future price of the asset not appear in the forward price?', 'Because the seller of the forward can hedge completely by buying the asset today. Their cost is then the spot price plus the cost of carry, whatever happens. Expectations and risk premiums are already contained in the spot price. If the asset cannot be stored or bought, this argument does not hold, and expectations become important.', ['hedge by buying', 'spot contains expectations', 'cost of carry only', 'storability']],
      ['How do costs and benefits of holding the asset affect the forward price?', 'The seller of the forward has to hold the asset until maturity, so storage and insurance costs raise the forward price. If the asset pays a dividend or a coupon, or has a convenience yield, the holder benefits from this, while the buyer of the forward does not, so the forward price is lower. The formula is the spot price plus the present value of costs minus the present value of benefits, compounded at the risk-free rate. If benefits are larger than interest and costs together, the forward price is below the spot price.', ['costs raise', 'benefits lower', 'formula', 'below spot possible']],
      ['What determines the forward exchange rate?', 'The spot rate and the difference between the risk-free rates of the two currencies. An investor can deposit in the home currency, or exchange, deposit abroad and sell the proceeds forward. Both are riskless, so they must bring the same. Therefore the currency with the higher interest rate is traded at a forward discount.', ['two riskless routes', 'interest differential', 'forward discount', 'arbitrage']],
    ],
    probs: [
      ['Forward price and arbitrage', 'Spot price 250, no dividend, risk-free rate 4.4%, maturity 9 months. The quoted forward price is 260. How much is the arbitrage profit per share, and how is it obtained?', [
        ['No-arbitrage price', T`$$250\cdot 1.044^{0.75} = 258.21$$`],
        ['Comparison', T`$$260 - 258.21 = 1.79$$ The forward is too expensive.`],
        ['Trade', 'Borrow 250, buy the share, sell the forward. In nine months deliver it for 260, repay 258.21.']]],
      ['With a cost and a benefit', 'Spot price of a commodity 400. Storage of 6 has to be paid today, the convenience yield has a present value of 10. Interest rate 3%, maturity 2 years. How much is the forward price?', [
        ['Net price', T`$$400 + 6 - 10 = 396$$`],
        ['Forward', T`$$396\cdot 1.03^2 = 420.12$$`]]],
      ['Index forward', 'Index 3,200, continuous dividend yield 2.1%, risk-free rate 3.5% (continuous), maturity 6 months. How much is the forward price?', [
        ['Exponent', T`$$(0.035 - 0.021)\cdot 0.5 = 0.007$$`],
        ['Price', T`$$3{,}200\cdot e^{0.007} = 3{,}222.48$$`]]],
      ['Currency forward', 'The spot rate is 1.25 dollars per pound. Dollar interest 4%, pound interest 5.5%, one year. How much is the forward rate? What to do if a bank quotes 1.25?', [
        ['Forward (dollar: price currency)', T`$$1.25\cdot\frac{1.04}{1.055} = 1.2322$$`],
        ['The quote is too high for the pound', 'Borrow dollars, buy pounds, deposit them, sell pounds forward at 1.25.'],
        ['Profit on 1,000 dollars borrowed', T`$$\frac{1{,}000}{1.25}\cdot 1.055\cdot 1.25 - 1{,}040 = 1{,}055 - 1{,}040 = 15$$`]]],
      ['Implied convenience yield', 'Spot price of oil 80, one-year forward 78, interest rate 5%, storage cost 3% (both continuous). What convenience yield follows from the prices?', [
        ['Net rate', T`$$\ln\frac{78}{80} = -2.53\%$$`],
        ['Convenience yield', T`$$i = r + c - (-2.53\%) = 5\% + 3\% + 2.53\% = 10.53\%$$`]]],
    ],
    mcq: [
      ['The no-arbitrage forward price of a share without dividends is:', ['its expected price', 'the spot price compounded at the risk-free rate', 'the spot price compounded at the cost of equity'], 1, 'This is what holding it costs.'],
      ['The forward price is lower than the no-arbitrage one. The arbitrageur:', ['sells the forward and buys the asset', 'buys the forward and sells the asset short', 'buys both'], 1, 'They buy what is cheap.'],
      ['A long forward is replicated by:', ['lending and selling the asset short', 'borrowing and buying the asset', 'lending and buying the asset'], 1, 'No own money is needed.'],
      ['A higher dividend makes the forward price:', ['higher', 'lower', 'unchanged'], 1, 'The buyer of the forward does not get the dividend.'],
      ['Higher storage costs make the forward price:', ['higher', 'lower', 'unchanged'], 0, 'The seller has to store it.'],
      ['S = 50, R = 6%, T = 1, dividend 2 at maturity. The forward price:', ['51', '53', '55'], 0, '50·1.06 − 2.'],
      ['Convenience yield is:', ['a cash payment to the owner', 'a nonmonetary benefit of holding a commodity', 'a cost of storage'], 1, 'For example security of supply.'],
      ['The forward price is below the spot price if:', ['benefits exceed interest and costs', 'costs exceed benefits', 'the market always expects a fall'], 0, 'Net cost of carry is negative.'],
      ['Buying an asset and selling it forward at the no-arbitrage price yields:', ['more than the risk-free rate', 'the risk-free rate', 'zero'], 1, 'The position is riskless.'],
      ['The interest rate of currency A is higher than that of B. In the forward market A is:', ['more expensive than spot', 'cheaper than spot', 'the same as spot'], 1, 'Otherwise there would be an arbitrage.'],
      ['Small deviations from the no-arbitrage price persist because of:', ['transaction costs', 'risk premiums', 'dividends'], 0, 'It is not worth trading.'],
      ['If the expected return of a share rises but its spot price does not change, the forward price:', ['rises', 'falls', 'does not change'], 2, 'Expectations are not in the formula.'],
    ],
    sum: {
      formulas: [
        ['without costs and benefits', T`$F_0(T) = S_0(1 + R_f)^T$`, ''],
        ['general', T`$F_0(T) = [S_0 + PV_0(C) - PV_0(I)](1 + R_f)^T$`, T`$C$: costs, $I$: benefits`],
        ['continuous', T`$F_0(T) = S_0 e^{(r + c - i)T}$`, ''],
        ['currency', T`$F = S\left(\dfrac{1 + r_{price}}{1 + r_{base}}\right)^T$`, 'price currency / base currency'],
        ['long forward', T`$\text{borrowing} + \text{asset}$`, 'replication'],
      ],
      mistakes: [['Compounding with the expected return of the share.', 'With the risk-free rate.'], ['Adding the dividend to the forward price.', 'It has to be subtracted.'], ['Buying the expensive forward.', 'Sell what is expensive, buy what is cheap.'], ['Swapping the two rates in a currency forward.', 'The rate of the price currency is in the numerator.'], ['Taking the forward price for a forecast.', 'It contains only the spot price and the cost of carry.']],
      terms: [['law of one price', 'same payoff, same price'], ['cash and carry', 'buy, hold, sell forward'], ['cost of carry', 'interest + costs − benefits'], ['convenience yield', 'nonmonetary benefit of holding'], ['short sale', 'selling a borrowed asset'], ['forward discount', 'cheaper forward than spot']],
      goals: [['Arbitrage and replication in pricing derivatives', '<a href="#dc-arb">Part 1</a>, <a href="#dc-rep">Part 2</a>, T1, T2, P1'], ['Spot price, expected future price, cost of carry', '<a href="#dc-carry">Part 3</a>, <a href="#dc-fx">Part 4</a>, T3, T4, T5, P2, P3, P4, P5']],
      note: '<b>Which year is your exam?</b> The Derivatives readings are the same in 2026 and 2027.',
    },
    defs: { S0: ['Spot price today', ''], ST: ['Spot price at maturity', 'Not known yet.'], F0: ['Forward price', 'Agreed today for a trade at time T.'], R: ['Risk-free rate', 'Effective, for a year.'], r: ['Continuous risk-free rate', ''], c: ['Cost rate', 'Storage and insurance as a percentage of the price, for a year.'], i: ['Benefit rate', 'Dividend yield or convenience yield, for a year.'], PV: ['Present value today', 'Discounted at the risk-free rate.'] },
    symbols: [['S_0', 'S0'], ['S_T', 'ST'], ['F_0(T)', 'F0'], ['R_f', 'R'], ['PV_0', 'PV']],
    terms: [['nonmonetary', 'Not received in cash.'], ['risk premium', 'Extra return for bearing risk.'], ['zero-coupon bond', 'Pays only at maturity.'], ['price currency', 'In which the price is expressed: dollars per pound: dollar.'], ['base currency', 'Whose one unit is priced: dollars per pound: pound.']],
  });
})();
