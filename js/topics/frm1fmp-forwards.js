/* FRM Part I · Financial Markets and Products · Pricing Financial Forwards and Futures
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizShort(root) {
    const f = frame(root, 'A short sale from beginning to end', '500 shares sold at 60. Before buying back, a dividend is due.');
    const S = slider(f.ctr, { label: 'Price at which bought back', min: 20, max: 100, step: 1, value: 52, format: n0 }, upd);
    const D = slider(f.ctr, { label: 'Dividend per share', min: 0, max: 5, step: 0.25, value: 1, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Borrowing fee a year', min: 0, max: 0.3, step: 0.005, value: 0.01, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Months', min: 1, max: 12, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const fee = 30000 * b.value * m.value / 12, g = 500 * (60 - S.value - D.value) - fee;
      f.plot.innerHTML = table(['Cash flow', 'Short seller', 'Investor who bought'], [['Beginning', '+30,000', '−30,000'], ['Dividend', n0(-500 * D.value), s0(500 * D.value)], ['Borrowing fee', n0(-fee), '0'], ['End', n0(-500 * S.value), s0(500 * S.value)], ['Total', s0(g), s0(-30000 + 500 * (S.value + D.value))]], [4]);
      f.out.innerHTML = `<span>Profit of the short seller: <b>${s0(g)}</b></span>`;
      explain(f.calc, [
        ['Profit:', T`500\cdot(60 - ${F(S.value, 0)} - ${F(D.value, 2)}) - ${F(fee, 0)} = ${F(g, 0)}`],
        ['The short seller must replace the dividend for the lender of the share. If the lender wants the share back and no other can be found, the position must be closed immediately (short squeeze).', null],
      ]);
    }
    upd();
  }

  function vizFwd(root) {
    const f = frame(root, 'The forward price', 'Spot price 100. Income as a known amount (present value) or a yield.');
    const r = slider(f.ctr, { label: 'Interest rate (annual)', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Dividend yield (annual)', min: 0, max: 0.12, step: 0.005, value: 0.02, format: p1 }, upd);
    const I = slider(f.ctr, { label: 'Present value of fixed income', min: 0, max: 10, step: 0.5, value: 0, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Years', min: 0.25, max: 5, step: 0.25, value: 1, format: n2 }, upd);
    function upd() {
      const g = x => (100 - I.value) * ((1 + r.value) / (1 + q.value)) ** x, X = linspace(0, 5, 60), Y = X.map(g), a = Math.min(...Y, 100), b = Math.max(...Y, 100);
      draw(f.plot, { height: 200, x: { domain: [0, 5], label: 'Maturity (years)', format: n0 }, y: { domain: [a - 3, b + 3], label: 'Forward price', format: n0 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'hline', value: 100, color: MUTED }, { type: 'points', data: [[t.value, g(t.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Forward price: <b>${n2(g(t.value))}</b></span><span>${g(t.value) > 100 ? 'Financing costs exceed income' : g(t.value) < 100 ? 'Income exceeds financing costs' : ''}</span>`;
      explain(f.calc, [
        ['Forward price:', T`F = (S - I)\left(\frac{1+r}{1+q}\right)^T = ${F(100 - I.value, 1)}\cdot\left(\frac{${F(1 + r.value, 3)}}{${F(1 + q.value, 3)}}\right)^{${F(t.value, 2)}} = ${F(g(t.value), 2)}`],
        ['The expected share price does not appear: whoever sells forward can buy the share today on credit and hold it. The costs of this determine the price.', null],
      ]);
    }
    upd();
  }

  function vizArb(root) {
    const f = frame(root, 'Cash-and-carry arbitrage', 'Share at 40 without dividends, interest rate 6% a year, three months.');
    const q = slider(f.ctr, { label: 'Forward price quoted', min: 36, max: 45, step: 0.1, value: 42, format: n1 }, upd);
    const S = slider(f.ctr, { label: 'Share price at the end', min: 20, max: 60, step: 1, value: 33, format: n0 }, upd);
    function upd() {
      const fair = 40 * 1.06 ** 0.25, up = q.value > fair, d = Math.abs(q.value - fair);
      f.plot.innerHTML = table([up ? 'Forward too dear' : 'Forward too cheap', 'Today', 'In three months'], up ? [['Borrow 40', '+40.00', n2(-fair)], ['Buy the share', '−40.00', s2(S.value)], ['Sell forward', '0', s2(q.value - S.value)], ['Total', '0.00', s2(q.value - fair)]] : [['Sell the share short', '+40.00', n2(-S.value)], ['Invest 40', '−40.00', s2(fair)], ['Buy forward', '0', s2(S.value - q.value)], ['Total', '0.00', s2(fair - q.value)]], [3]);
      f.out.innerHTML = `<span>Fair: <b>${n2(fair)}</b></span><span>Riskless profit: <b>${n2(d)}</b> per share, whatever the share price</span>`;
      explain(f.calc, [
        ['Fair price:', T`40\cdot 1.06^{0.25} = ${F(fair, 2)}`],
        ['Profit:', T`|${F(q.value, 2)} - ${F(fair, 2)}| = ${F(d, 2)}`],
        ['Move the second slider: the last line does not change.', null],
      ]);
    }
    upd();
  }

  function vizVal(root) {
    const f = frame(root, 'Value of an existing forward', 'Six months ago you agreed to buy at 100 in one year; six months remain. Interest rate as chosen, no income.');
    const S = slider(f.ctr, { label: 'Spot price now', min: 60, max: 140, step: 1, value: 110, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate (annual)', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const g = s => s - 100 / (1 + r.value) ** 0.5, X = linspace(60, 140, 50), Fw = S.value * (1 + r.value) ** 0.5;
      draw(f.plot, { height: 200, x: { domain: [60, 140], label: 'Spot price', format: n0 }, y: { domain: [-45, 50], label: 'Value of the long position', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(s => [s, g(s)]), color: C1, width: 3 }, { type: 'points', data: [[S.value, g(S.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Value: <b>${s2(g(S.value))}</b></span><span>New forward price: <b>${n2(Fw)}</b></span>`;
      explain(f.calc, [
        ['Direct:', T`S - \frac{K}{(1+r)^T} = ${F(S.value, 0)} - \frac{100}{${F(1 + r.value, 3)}^{0.5}} = ${F(g(S.value), 2)}`],
        ['Via the new forward price:', T`\frac{F - K}{(1+r)^T} = \frac{${F(Fw, 2)} - 100}{${F((1 + r.value) ** 0.5, 4)}} = ${F((Fw - 100) / (1 + r.value) ** 0.5, 2)}`],
        ['Price and value are two things: the forward <b>price</b> is set so that the <b>value</b> is zero at the beginning.', null],
      ]);
    }
    upd();
  }

  function vizIdx(root) {
    const f = frame(root, 'Index arbitrage', 'Index at 5,000. Futures with a multiplier of 50.');
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Dividend yield', min: 0, max: 0.05, step: 0.0025, value: 0.015, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Months', min: 1, max: 12, step: 1, value: 3, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Futures price', min: 4900, max: 5200, step: 5, value: 5060, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Trading costs (index points)', min: 0, max: 30, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const Fa = 5000 * ((1 + r.value) / (1 + q.value)) ** (m.value / 12), d = x.value - Fa;
      draw(f.plot, { height: 130, x: { domain: [4900, 5200], label: 'Futures price', format: n0 }, y: { domain: [0, 2], label: '', format: () => '' }, series: [{ type: 'line', data: [[Fa - k.value, 1], [Fa + k.value, 1]], color: C1, width: 14 }, { type: 'vline', value: Fa, color: C4 }, { type: 'points', data: [[x.value, 1]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Fair value: <b>${n1(Fa)}</b></span><span><b>${Math.abs(d) <= k.value ? 'Within the band: no arbitrage' : d > 0 ? 'Buy the shares, sell futures' : 'Sell the shares, buy futures'}</b></span><span>Profit per contract: <b>${n0(50 * Math.max(0, Math.abs(d) - k.value))}</b></span>`;
      explain(f.calc, [
        ['Fair value:', T`5000\left(\frac{${F(1 + r.value, 4)}}{${F(1 + q.value, 4)}}\right)^{${m.value}/12} = ${F(Fa, 1)}`],
        ['Difference minus costs:', T`${F(Math.abs(d), 1)} - ${F(k.value, 0)} = ${F(Math.abs(d) - k.value, 1)}\ \text{points}`],
        ['Computers send orders for all shares at once (program trading). On 19 October 1987 the orders could no longer be processed, and futures were almost 10% below the index.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1fmp/forwards', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 10',
    title: 'Pricing Financial Forwards and Futures',
    lead: 'What is the fair price for a share to be delivered in a year? Not what one expects it to be worth, but what it costs to buy it today and store it until then. This single thought, no profit without risk or capital, carries the pricing of all derivatives.',
    tex: T`F = (\htmlClass{c-beta}{S - I})\left(\frac{1+\htmlClass{c-prem}{r}}{1+q}\right)^{T}`,
    legend: [['c-beta', 'price today without the income one does not receive'], ['c-prem', 'cost of financing']],
    story: [
      ['fo-sho', '<path d="M14 14 H70 M58 6 L72 14 L58 22" stroke="currentColor" stroke-width="4" fill="none"/><path d="M106 48 H50 M62 40 L48 48 L62 56" stroke="var(--hero-accent)" stroke-width="4" fill="none"/><rect x="82" y="6" width="22" height="16" fill="currentColor"/><rect x="14" y="40" width="22" height="16" fill="currentColor" opacity=".4"/>', 'Short selling', 'Borrow, sell, buy back'],
      ['fo-pri', '<path d="M12 50 C50 46 80 34 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 50 H108" stroke="currentColor" stroke-width="4" stroke-dasharray="6 4"/>', 'Forward price', 'Cost of carrying'],
      ['fo-val', '<path d="M10 54 L110 10" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 32 H110" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="6" fill="currentColor"/>', 'Forward value', 'Zero at the beginning, then not'],
      ['fo-idx', '<rect x="14" y="30" width="10" height="26" fill="currentColor"/><rect x="28" y="20" width="10" height="36" fill="currentColor"/><rect x="42" y="26" width="10" height="30" fill="currentColor"/><path d="M62 34 H78 M62 42 H78" stroke="var(--hero-accent)" stroke-width="4"/><rect x="86" y="14" width="22" height="42" fill="var(--hero-accent)"/>', 'Index arbitrage', 'Five hundred orders in a second'],
    ],
    secs: [
      ['fo-theory', '0. Theory', 'Price by replication', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Investment asset</b><p>Held for investment by enough people: shares, bonds, gold.</p></div>
<div><b>Consumption asset</b><p>Needed for use: oil, wheat.</p></div>
<div><b>Short selling</b><p>Selling borrowed securities.</p></div>
<div><b>Known income</b><p>Certain payments, for example coupons.</p></div>
<div><b>Known yield</b><p>Income as percentage of the value.</p></div>
<div><b>Cost of carry</b><p>Financing costs minus income (plus storage).</p></div>
<div><b>Forward price</b><p>Delivery price at which a new contract is worth nothing.</p></div>
<div><b>Value of the forward</b><p>What the existing contract is worth today.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first known short seller was the merchant Isaac le Maire, who sold shares of the Dutch East India Company in 1609 that he did not have, and spread bad news; a year later the first ban on short sales followed. The exact relationship between spot and futures prices was set out by Keynes and by Working in the 1930s and 1940s, for storable goods; for shares it became important with the introduction of index futures in 1982. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two ways of owning the share in a year</h3>
<p>(1) Buy forward and deposit the money. (2) Buy today on credit. Both lead to the same share on the same day; therefore they must cost the same. Forecasts of the share price are contained in the spot price already.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. No transaction costs, equal borrowing and lending rates.</b> In reality there is a band within which arbitrage does not pay.</p>
<p><b>2. Short selling is possible,</b> or enough holders are willing to sell: this is true for investment assets.</p>
<p><b>3. Arbitrageurs react.</b> They need capital and nerves.</p>
<p><b>4. Income is known.</b> Dividends for one year usually, for ten years not.</p>
</div>`],
      ['fo-sho', '1. Short selling', 'Borrow, sell, buy back', T`
<viz vizShort>`],
      ['fo-pri', '2. Forward price', 'Cost of carrying', T`
<table class="t"><thead><tr><th>Underlying</th><th>Annual compounding</th><th>Continuous</th></tr></thead><tbody>
<tr><td>No income</td><td>$S(1+r)^T$</td><td>$Se^{rT}$</td></tr>
<tr><td>Income with present value I</td><td>$(S-I)(1+r)^T$</td><td>$(S-I)e^{rT}$</td></tr>
<tr><td>Yield q</td><td>$S\left(\frac{1+r}{1+q}\right)^T$</td><td>$Se^{(r-q)T}$</td></tr>
<tr><td>Currency (foreign rate $r_f$)</td><td>$S\left(\frac{1+r}{1+r_f}\right)^T$</td><td>$Se^{(r-r_f)T}$</td></tr>
</tbody></table>
<viz vizFwd>
<viz vizArb>
<h3>Forward against futures price</h3>
<p>With constant interest rates both are equal. If the underlying correlates positively with interest rates, the long futures position is more attractive: gains arrive when they can be reinvested at a high rate, losses are financed at a low one; so the futures price is slightly higher. With negative correlation it is lower. For contracts over a few months the difference is negligible, for long-dated interest rate futures it is not.</p>`],
      ['fo-val', '3. Forward value', 'Zero at the beginning, then not', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Long, general</span>$$V = \frac{F - K}{(1+r)^T}$$</div><div class="fcard"><span class="flabel">With income I</span>$$V = S - I - \frac{K}{(1+r)^T}$$</div><div class="fcard"><span class="flabel">With yield q</span>$$V = \frac{S}{(1+q)^T} - \frac{K}{(1+r)^T}$$</div></div>
<viz vizVal>`],
      ['fo-idx', '4. Index arbitrage', 'Five hundred orders in a second', T`
<viz vizIdx>
<p>An index is an investment asset whose dividends can be regarded as a yield. The formula assumes that the index is a tradable portfolio; it fails if the multiplier is in another currency (a yen index with a dollar multiplier: quanto). CFA perspective: <a href="#/cfa1der/carry">Arbitrage, Replication, and Cost of Carry</a>.</p>`],
      ['fo-prac', 'In practice', 'Checking a forward offer', T`
<ol class="steps">
<li><b>Spot price</b><span class="who">treasury</span><p>At the same moment as the offer.</p></li>
<li><b>Which income?</b><span class="who">treasury</span><p>Dividends, coupons between today and delivery.</p></li>
<li><b>Interest rate</b><span class="who">treasury</span><p>For the exact term, in the right compounding.</p></li>
<li><b>Calculate</b><span class="who">treasury</span><p>Fair forward price.</p></li>
<li><b>Compare</b><span class="who">treasury</span><p>Convert the difference into basis points a year: this is the margin of the bank.</p></li>
<li><b>Ask</b><span class="who">treasury</span><p>If it deviates greatly: is the share hard to borrow, a special dividend expected?</p></li>
<li><b>Negotiate</b><span class="who">treasury</span><p>With the own figure in mind, not the bank’s.</p></li>
<li><b>Revalue</b><span class="who">monthly</span><p>Value of the open contract for accounts and collateral.</p></li>
</ol>`],
    ],
    viz: { vizShort, vizFwd, vizArb, vizVal, vizIdx },
    qa: [
      ['Describe short selling and its costs.', 'The investor borrows shares through a broker, sells them, and later buys them back in order to return them. Dividends must be paid to the lender, in addition a fee, and margin must be deposited. The profit is the sale price minus the repurchase price minus dividends and fees. Losses are theoretically unlimited, and if the shares are recalled, the position may have to be closed at an unfavourable time.', ['borrow, sell, return', 'dividends, fee', 'unlimited loss, squeeze']],
      ['Derive the forward price of an asset without income by an arbitrage argument.', 'Suppose the price is above S(1 + r)^T: borrow S, buy the asset, sell forward; at the end deliver, receive F, repay S(1 + r)^T and keep the difference. If it is below: sell short, invest S, buy forward; at the end receive S(1 + r)^T, pay F and return the asset. Both are riskless, so only equality is possible.', ['cash and carry', 'reverse', 'equality']],
      ['How do income and yield change the forward price?', 'Whoever holds the asset receives the income, whoever buys it forward does not. The forward buyer therefore pays less: the present value of the income is deducted from the spot price, or the interest rate is reduced by the yield. If the yield exceeds the interest rate, the forward price is below the spot price. For currencies the foreign interest rate plays the role of the yield.', ['holder receives income', 'S − I or r − q', 'currency']],
      ['Distinguish between the forward price and the value of a forward contract.', 'The forward price is the delivery price at which a new contract has a value of zero. After conclusion the delivery price K remains fixed, whereas the forward price changes with the spot price. The value of the long position is the difference between the current forward price and K, discounted. It may be positive or negative and for the short position has the opposite sign.', ['price: value zero', '(F − K) discounted', 'opposite signs']],
      ['Under what circumstances do forward and futures prices differ?', 'With known or constant interest rates they are equal. With uncertain rates daily settlement matters: if the underlying correlates positively with interest rates, gains can be reinvested at higher rates, so that futures are more valuable and their price slightly higher; with negative correlation lower. In addition taxes, liquidity, and counterparty risk play a role. For short maturities the difference is usually negligible.', ['constant rates: equal', 'correlation with interest rates', 'long maturities']],
    ],
    probs: [
      ['Short sale (2 points)', '500 shares sold short at 60, dividend 1, bought back at 52, borrowing fee 75. Profit?', [
        ['Profit', T`$$500(60 - 52 - 1) - 75 = 3{,}425$$`]]],
      ['Forward prices (4 points)', 'r = 5% annual, one year. (a) S = 80 without income. (b) S = 80 with a dividend of 2 in six months. (c) Index 5,000, yield 2%. ', [
        ['a', T`$$84.00$$`],
        ['b', T`$$I = 2/1.05^{0.5} = 1.952;\quad 78.048\cdot 1.05 = 81.95$$`],
        ['c', T`$$5000\cdot 1.05/1.02 = 5{,}147.1$$`]]],
      ['Arbitrage (3 points)', 'S = 40, r = 6%, three months; a bank quotes 42. Steps and profit?', [
        ['Fair', T`$$40\cdot 1.06^{0.25} = 40.59$$`],
        ['Steps', 'Borrow 40, buy the share, sell forward at 42.'],
        ['Profit', T`$$1.41\ \text{per share}$$`]]],
      ['Value (3 points)', 'Long forward with K = 100, six months remaining, S = 110, r = 4%. Value? With a remaining dividend of present value 3?', [
        ['Without', T`$$110 - 100/1.04^{0.5} = 11.94$$`],
        ['With', T`$$8.94$$`]]],
      ['Index arbitrage (3 points)', 'Index 5,000, r = 4.5%, q = 1.5%, three months, futures 5,060, costs 6 points. Profit per contract (multiplier 50)?', [
        ['Fair', T`$$5000(1.045/1.015)^{0.25} = 5{,}036.5$$`],
        ['Profit', T`$$(23.5 - 6)\cdot 50 = 874$$`],
        ['Action', 'Buy shares, sell futures.']]],
    ],
    mcq: [
      ['A share at 50 without dividends, 4% annual, two years. Forward price:', ['54.08', '54.00', '46.23', '52.00'], 0, '50 · 1.04² = 54.08. Interest is compounded in the second year.'],
      ['Short sellers must pay dividends to:', ['the lender of the shares', 'the exchange', 'the company', 'nobody'], 0, 'The company pays the dividend to the new owner. The lender would otherwise lose it through lending.'],
      ['If the dividend yield exceeds the interest rate, the forward price is:', ['below the spot price', 'above the spot price', 'equal to the spot price', 'negative'], 0, 'Holding the asset brings more than financing costs, so buying later must be cheaper.'],
      ['The value of a forward at conclusion is normally:', ['zero', 'the spot price', 'the forward price', 'the margin'], 0, 'The delivery price is chosen so that neither side has to pay the other.'],
      ['K = 90, current forward price 99, one year remaining, r = 10%. Value of the long position:', ['8.18', '9.00', '9.90', '−8.18'], 0, '9/1.1.'],
      ['Futures price above fair value. The index arbitrageur:', ['buys the shares and sells futures', 'sells the shares and buys futures', 'buys both', 'sells both'], 0, 'One buys what is cheap, holds it on credit and delivers at the high price.'],
      ['If the underlying correlates positively with interest rates, futures prices compared with forward prices are:', ['slightly higher', 'slightly lower', 'equal', 'twice as high'], 0, 'Gains arrive when they can be invested at high rates. Buyers pay a little for this advantage.'],
      ['The forward price of an investment asset depends directly on:', ['spot price, interest rate, income', 'the expected future spot price', 'volatility', 'the risk aversion of the buyer'], 0, 'Replication needs only these. Expectations have already flowed into the spot price.'],
      ['Present value of income 4, spot 104, r = 5%, one year. Forward price:', ['105.00', '109.20', '100.00', '105.20'], 0, '100 · 1.05.'],
      ['Which is a consumption asset?', ['copper', 'gold', 'a government bond', 'a share'], 0, 'It is mostly held for use in production. Gold is held by many for investment, although jewellery is also made of it.'],
      ['Continuous rate 3%, yield 1%, two years, S = 200. Forward price:', ['208.2', '216.6', '192.2', '212.4'], 0, '200·e^{0.04}.'],
      ['Forward price too low relative to fair value. The arbitrageur sells the asset short and:', ['invests the proceeds and buys forward', 'borrows and sells forward', 'buys a put', 'waits'], 0, 'At maturity the investment pays for the forward, and the asset received is returned to the lender.'],
    ],
    sum: {
      formulas: [['no income', T`$S(1+r)^T$`, 'continuous: Se^{rT}'], ['income I', T`$(S-I)(1+r)^T$`, ''], ['yield q', T`$S\left(\frac{1+r}{1+q}\right)^T$`, 'currency: q = r_f'], ['value long', T`$(F-K)/(1+r)^T$`, 'short: minus']],
      mistakes: [['Forward price = expected price.', 'Cost of carrying.'], ['Price = value.', 'Value is zero at the beginning.'], ['Add income.', 'Deduct it: the forward buyer does not receive it.'], ['Mix annual and continuous rates.', 'First convert.']],
      terms: [['cash and carry', 'buy and hold on credit'], ['cost of carry', 'interest − income + storage'], ['short squeeze', 'forced buying back'], ['program trading', 'simultaneous orders by computer'], ['quanto', 'multiplier in another currency']],
      goals: [['Short selling', '<a href="#fo-sho">Part 1</a>, T1, P1'], ['Forward price with and without income', '<a href="#fo-pri">Part 2</a>, T2, T3, P2, P3'], ['Price against value', '<a href="#fo-val">Part 3</a>, T4, P4'], ['Forward against futures', 'Part 2, T5'], ['Index futures, arbitrage', '<a href="#fo-idx">Part 4</a>, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/fx">Foreign Exchange Markets</a>. Next: <a href="#/frm1fmp/commodity">Commodity Forwards and Futures</a>.',
    },
    defs: { F: ['Forward price', ''], S: ['Spot price', ''], I: ['Present value of known income', ''], r: ['Risk-free interest rate', ''], q: ['Yield of the asset', 'for currencies: foreign interest rate'], T: ['Time to delivery in years', ''], K: ['Agreed delivery price', ''], V: ['Value of the long position', ''] },
    symbols: [['F', 'F'], ['S', 'S'], ['I', 'I'], ['r', 'r'], ['q', 'q'], ['T', 'T'], ['K', 'K'], ['V', 'V']],
    terms: [['replication', 'Reproducing a payoff with other instruments.'], ['basis points', 'Hundredths of a percent.'], ['reinvested', 'Invested again.']],
  });
})();
