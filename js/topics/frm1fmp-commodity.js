/* FRM Part I · Financial Markets and Products · Commodity Forwards and Futures
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizStore(root) {
    const f = frame(root, 'Storing until later', 'Commodity at 50 today, stored for a year on credit.');
    const r = slider(f.ctr, { label: 'Interest rate (continuous)', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const u = slider(f.ctr, { label: 'Storage cost (% of price a year)', min: 0, max: 0.1, step: 0.005, value: 0.02, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Convenience yield', min: 0, max: 0.25, step: 0.005, value: 0, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Months', min: 1, max: 24, step: 1, value: 12, format: n0 }, upd);
    function upd() {
      const c = r.value + u.value - y.value, g = x => 50 * Math.exp(c * x), X = linspace(0, 24, 50), Y = X.map(x => g(x / 12)), a = Math.min(...Y, 50), b = Math.max(...Y, 50);
      draw(f.plot, { height: 200, x: { domain: [0, 24], label: 'Months to delivery', format: n0 }, y: { domain: [a - 2, b + 2], label: 'Forward price', format: n0 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'hline', value: 50, color: MUTED }, { type: 'points', data: [[t.value, g(t.value / 12)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Forward price: <b>${n2(g(t.value / 12))}</b></span><span>Curve: <b>${c > 0.0001 ? 'contango (rising)' : c < -0.0001 ? 'backwardation (falling)' : 'flat'}</b></span>`;
      explain(f.calc, [
        ['Cost of carry:', T`c = r + u - y = ${P(r.value, 1)} + ${P(u.value, 1)} - ${P(y.value, 1)} = ${PP(c, 1)}`],
        ['Forward price:', T`50\,e^{${FP(c, 3)}\cdot ${F(t.value / 12, 2)}} = ${F(g(t.value / 12), 2)}`],
        ['The convenience yield cannot be observed; it is calculated backwards from the forward price. It is high when stocks are low.', null],
      ]);
    }
    upd();
  }

  function vizArb(root) {
    const f = frame(root, 'Why the price has an upper but no lower limit', 'Copper at 9,000 per tonne, one year, interest 5% and storage 1% (continuous).');
    const q = slider(f.ctr, { label: 'Forward price quoted', min: 8000, max: 10500, step: 50, value: 9800, format: n0 }, upd);
    function upd() {
      const c = 9000 * Math.exp(0.06), d = q.value - c;
      f.plot.innerHTML = d > 0 ? table(['Cash and carry', 'Today', 'In a year'], [['Borrow and buy copper', '0', '0'], ['Repay loan and storage', '', n0(-c)], ['Sell forward, deliver', '', s0(q.value)], ['Profit', '0', s0(d)]], [3]) : table(['Reverse', 'Today', 'In a year'], [['Sell copper from stock', '+9,000', ''], ['Invest and save storage', '−9,000', s0(c)], ['Buy back forward', '', n0(-q.value)], ['Would remain', '0', s0(-d)]], [3]);
      f.out.innerHTML = `<span>Upper limit: <b>${n0(c)}</b></span><span>${d > 0 ? 'Everyone can do this: <b>arbitrage</b>' : `Only holders of stocks can do this. A manufacturer keeps the copper: implied convenience yield <b>${p1(0.06 - Math.log(q.value / 9000))}</b>`}</span>`;
      explain(f.calc, [
        ['Upper limit:', T`9000\,e^{0.05+0.01} = ${F(c, 0)}`],
        ['Implied convenience yield:', T`y = r + u - \ln\frac{F}{S} = 6\% - \ln\frac{${F(q.value, 0)}}{9000} = ${PP(0.06 - Math.log(q.value / 9000), 1)}`],
        ['Whoever needs copper for production does not sell it because of a small gain: without it the factory stands still.', null],
      ]);
    }
    upd();
  }

  function vizLease(root) {
    const f = frame(root, 'Lease rate: interest paid in gold', 'Gold at 2,000. A mine or a jeweller borrows gold and returns the same quantity later.');
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Lease rate', min: 0, max: 0.06, step: 0.0025, value: 0.01, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Months', min: 1, max: 24, step: 1, value: 12, format: n0 }, upd);
    function upd() {
      const T0 = t.value / 12, Fw = 2000 * Math.exp((r.value - l.value) * T0), a = 100 * Math.exp(-l.value * T0);
      f.plot.innerHTML = table(['Way to 100 ounces later', 'Today', 'Later'], [['Buy forward', '0', `${n0(100)} ounces for ${n0(100 * Fw)}`], [`Buy ${n2(a)} ounces and lend them`, n0(-2000 * a), '100 ounces'], ['Amount borrowed for it grows to', '', n0(2000 * a * Math.exp(r.value * T0))]], [2]);
      f.out.innerHTML = `<span>Forward price: <b>${n1(Fw)}</b></span><span>Implied lease rate from it: <b>${p2(r.value - Math.log(Fw / 2000) / T0)}</b></span>`;
      explain(f.calc, [
        ['Forward price:', T`F = S\,e^{(r-l)T} = 2000\,e^{(${F(r.value, 4)} - ${F(l.value, 4)})\cdot ${F(T0, 2)}} = ${F(Fw, 1)}`],
        ['The lease rate plays the part that the dividend yield has for shares: it is what the owner gives up by buying forward. Central banks lend some of their gold in this way.', null],
      ]);
    }
    upd();
  }

  function vizExp(root) {
    const f = frame(root, 'Forward price and expected price', 'Expected price in a year: 60. How much return do investors demand for the systematic risk?');
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Beta of the commodity', min: -1, max: 1.5, step: 0.05, value: 0.5, format: n2 }, upd);
    function upd() {
      const k = r.value + b.value * 0.05, Fw = 60 * Math.exp((r.value - k)), S0 = b.value;
      f.plot.innerHTML = bars([{ label: 'Expected price', w: 60 / 0.8, color: MUTED, text: '60.00' }, { label: 'Futures price', w: Fw / 0.8, color: C1, text: n2(Fw) }]);
      f.out.innerHTML = `<span>Required return: <b>${p2(k)}</b></span><span><b>${S0 > 0.001 ? 'Normal backwardation: futures below expectation' : S0 < -0.001 ? '“Normal contango”: futures above expectation' : 'Futures equals expectation'}</b></span><span>Expected gain of the buyer: <b>${s2(60 - Fw)}</b></span>`;
      explain(f.calc, [
        ['Required return with a market premium of 5%:', T`k = ${P(r.value, 1)} + ${FP(b.value, 2)}\cdot 5\% = ${PP(k, 2)}`],
        ['Futures price:', T`F = E(S_T)\,e^{(r-k)T} = 60\,e^{${F(r.value - k, 4)}} = ${F(Fw, 2)}`],
        ['Keynes and Hicks argued differently: whoever hedges more pays. If producers dominate, the futures price is below the expectation, if consumers do, above it.', null],
      ]);
    }
    upd();
  }

  function vizSpread(root) {
    const f = frame(root, 'Crack spread: the margin of a refinery', '3:2:1: from three barrels of crude oil come two of petrol and one of diesel (prices per barrel).');
    const c = slider(f.ctr, { label: 'Crude oil', min: 40, max: 120, step: 1, value: 75, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Petrol', min: 50, max: 160, step: 1, value: 95, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Diesel', min: 50, max: 160, step: 1, value: 102, format: n0 }, upd);
    function upd() {
      const v = (2 * g.value + h.value - 3 * c.value) / 3;
      f.plot.innerHTML = bars([{ label: 'Products per barrel of crude', w: (2 * g.value + h.value) / 3 / 1.8, color: C1, text: n1((2 * g.value + h.value) / 3) }, { label: 'Crude oil', w: c.value / 1.8, color: C2, text: n1(c.value) }]);
      f.out.innerHTML = `<span>Margin: <b>${s2(v)}</b> per barrel of crude oil</span><span>${v < 0 ? 'The refinery loses with every barrel' : ''}</span>`;
      explain(f.calc, [
        ['Spread:', T`\frac{2\cdot ${F(g.value, 0)} + ${F(h.value, 0)} - 3\cdot ${F(c.value, 0)}}{3} = ${F(v, 2)}`],
        ['The refinery hedges by buying three crude oil futures and selling two petrol and one diesel futures. For soybeans (crush spread) and electricity from gas (spark spread) it works in the same way.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which property explains it?', 'Choose the feature that causes the price pattern.', [
    ['Natural gas for January costs 40% more than for October.', 0, 'Part 1', 'Seasonal demand, storage limited and expensive.'],
    ['Electricity in the afternoon costs three times as much as at night.', 0, 'Part 1', 'It can hardly be stored, so arbitrage over time fails.'],
    ['Copper stocks are almost empty; near contract well above distant ones.', 1, 'Part 2', ''],
    ['A car maker does not lend its platinum although a high fee is offered.', 1, 'Part 2', ''],
    ['A central bank earns 0.5% a year on part of its gold.', 2, 'Part 3', ''],
    ['Wheat for May and for September (after the harvest) differ strongly in price.', 0, 'Part 1', 'Nobody wants to store old grain when the new harvest comes.'],
  ], ['Storage and season', 'Convenience yield', 'Lease rate']);

  KT.chapter({
    id: 'frm1fmp/commodity', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 11',
    title: 'Commodity Forwards and Futures',
    lead: 'A share can be kept in a drawer, a tanker load of oil cannot. Commodities rot, need tanks and pipelines, grow in one season and are consumed in another. This is why their forward prices tell more than those of shares: about scarcity, stocks and the weather.',
    tex: T`F = S\,e^{(r + \htmlClass{c-beta}{u} - \htmlClass{c-prem}{y})T}`,
    legend: [['c-beta', 'storage cost'], ['c-prem', 'convenience yield: the benefit of having it']],
    story: [
      ['cm-store', '<path d="M22 24 C22 14 58 14 58 24 V52 H22 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M66 24 C66 14 102 14 102 24 V52 H66 Z" fill="none" stroke="currentColor" stroke-width="5"/><rect x="25" y="34" width="30" height="16" fill="var(--hero-accent)"/><rect x="69" y="42" width="30" height="8" fill="var(--hero-accent)"/>', 'Storage costs', 'Tanks, silos, insurance'],
      ['cm-conv', '<path d="M14 54 V30 L34 18 V30 L54 18 V30 L74 18 V54 Z" fill="currentColor"/><rect x="82" y="30" width="24" height="24" fill="var(--hero-accent)"/>', 'Convenience yield', 'The factory keeps running'],
      ['cm-lease', '<path d="M28 44 L38 22 H66 L76 44 Z" fill="var(--hero-accent)"/><path d="M82 24 H108 M100 16 L110 24 L100 32 M108 46 H82 M92 38 L82 46 L92 54" stroke="currentColor" stroke-width="4" fill="none"/>', 'Lease rate', 'Interest in ounces'],
      ['cm-curve', '<path d="M12 50 C44 44 78 30 108 12" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 14 C40 26 76 40 108 48" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Contango and backwardation', 'What the curve says'],
    ],
    secs: [
      ['cm-theory', '0. Theory', 'Goods that are used up', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Consumption asset</b><p>Bought in order to be used.</p></div>
<div><b>Storage cost</b><p>Rent, insurance, spoilage.</p></div>
<div><b>Convenience yield</b><p>Benefit of having the goods physically.</p></div>
<div><b>Lease rate</b><p>Fee for lending a commodity, in units of itself.</p></div>
<div><b>Contango</b><p>Forward prices rise with maturity.</p></div>
<div><b>Backwardation</b><p>Forward prices fall with maturity.</p></div>
<div><b>Carry market</b><p>Market in which the forward price covers interest and storage.</p></div>
<div><b>Synthetic commodity</b><p>Long forward plus risk-free bond.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Nicholas Kaldor introduced the convenience yield in 1939, and Holbrook Working showed with wheat stocks in Chicago that the price differences between months are the price of storage. Keynes had spoken of “normal backwardation” as early as 1923. When oil storage was full in April 2020, traders rented supertankers: the May contract fell below zero, whereas October cost almost 30 dollars. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: arbitrage works in one direction only</h3>
<p>If a forward price is too high, anybody can buy the goods, store them and deliver. If it is too low, one would have to sell goods from stock, and only those who have some can do so. They do not, if they need them. So the equation for shares becomes an inequality, and the gap is given a name: convenience yield.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Storage space is available.</b> If it is full, prices for immediate delivery may collapse.</p>
<p><b>2. Goods today and in a year are the same.</b> Not for electricity, fresh fruit or eggs.</p>
<p><b>3. The convenience yield is constant.</b> It fluctuates with stocks, and this is the reason why near contracts are more volatile than distant ones.</p>
</div>`],
      ['cm-store', '1. Storage costs', 'Tanks, silos, insurance', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Storage as amount (present value U)</span>$$F = (S + U)(1+r)^T$$</div><div class="fcard"><span class="flabel">Storage as rate u</span>$$F = S\,e^{(r+u)T}$$</div></div>
<table class="t"><thead><tr><th>Group</th><th>Storage</th><th>What drives the price</th></tr></thead><tbody>
<tr><td>Agricultural (maize, wheat, coffee, cattle)</td><td>limited, costly, perishable</td><td>harvest, weather, disease; seasonality</td></tr>
<tr><td>Metals</td><td>easy, cheap in relation to value</td><td>economy, mines, exchange rate; no season</td></tr>
<tr><td>Oil</td><td>possible, tanks limited</td><td>OPEC, world economy, politics; easy to transport</td></tr>
<tr><td>Natural gas</td><td>expensive, transport by pipeline or LNG</td><td>heating and cooling; strongly regional and seasonal</td></tr>
<tr><td>Electricity</td><td>hardly possible</td><td>demand of the hour; peaks of several thousand percent</td></tr>
<tr><td>Weather</td><td>no goods at all</td><td>heating and cooling degree days, measured in temperature</td></tr>
</tbody></table>
<viz vizStore>
<p><b>Degree days:</b> heating degree days are max(0, 65 − average temperature in °F), cooling degree days max(0, average temperature − 65), added up over a month. An energy company sells futures on heating degree days if it fears a mild winter.</p>
<viz vizSpread>`],
      ['cm-conv', '2. Convenience yield', 'The factory keeps running', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Only an upper limit</span>$$F \le S\,e^{(r+u)T}$$</div><div class="fcard"><span class="flabel">With convenience yield</span>$$F = S\,e^{(r+u-y)T}$$</div><div class="fcard"><span class="flabel">Cost of carry</span>$$c = r + u - y$$</div></div>
<viz vizArb>
<viz vizCase>`],
      ['cm-lease', '3. Lease rate', 'Interest in ounces', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Forward price</span>$$F = S\,e^{(r-l)T}$$</div><div class="fcard"><span class="flabel">Lease rate</span>$$l = r - \frac{1}{T}\ln\frac{F}{S}$$</div></div>
<viz vizLease>
<p>Gold and silver are investment assets, so arbitrage works in both directions and the lease rate can be observed. If storage costs are included, the lease rate is approximately $y - u$: whoever lends saves storage but gives up the convenience. A <b>synthetic commodity</b> consists of a long forward and a risk-free bond that pays the forward price at maturity; it costs $F e^{-rT}$ and avoids storage.</p>`],
      ['cm-curve', '4. Contango and backwardation', 'What the curve says', T`
<viz vizExp>
<table class="t"><thead><tr><th>Term</th><th>Compares</th></tr></thead><tbody>
<tr><td>Contango / backwardation</td><td>distant futures price with near one or with the spot price (observable)</td></tr>
<tr><td>Normal backwardation / “normal contango”</td><td>futures price with the <b>expected</b> spot price (not observable)</td></tr>
</tbody></table>
<p>Whoever regularly rolls long futures pays in contango and earns in backwardation. In portfolio terms: <a href="#/cfa2alt/commodities">Commodities</a> and <a href="#/caia1ra/commodities">Commodities as an investment</a>.</p>`],
      ['cm-prac', 'In practice', 'A gas storage operator plans the summer', T`
<ol class="steps">
<li><b>Read the curve</b><span class="who">trader</span><p>July 2.60, January 4.10: difference 1.50.</p></li>
<li><b>Add up costs</b><span class="who">trader</span><p>Injection 0.05, withdrawal 0.05, interest 0.06, losses 0.04.</p></li>
<li><b>Decide</b><span class="who">trader</span><p>1.30 remains per unit: store.</p></li>
<li><b>Lock in the margin</b><span class="who">trader</span><p>Buy July futures, sell January futures at the same time.</p></li>
<li><b>Take delivery and store</b><span class="who">operations</span><p>Observe maximum injection per day.</p></li>
<li><b>Stay flexible</b><span class="who">trader</span><p>If November suddenly costs more, shift the sale: the storage is an option.</p></li>
<li><b>Watch margin</b><span class="who">treasury</span><p>If January rises, the futures demand money although the gas in storage gains.</p></li>
<li><b>Deliver</b><span class="who">operations</span><p>Withdraw in winter and invoice.</p></li>
</ol>`],
    ],
    viz: { vizStore, vizSpread, vizArb, vizCase, vizLease, vizExp },
    qa: [
      ['Explain the convenience yield and what determines it.', 'It is the benefit that the holder of physical goods has but the holder of a forward does not: production continues, customers can be supplied, local shortages can be exploited. It is measured as the return that explains why the forward price is below the cost of financing and storage. It is high when stocks are low and shortages likely, and near zero when storage is full.', ['benefit of physical goods', 'F below S·e^{(r+u)T}', 'depends on stocks']],
      ['Why can the forward price of a consumption asset be below the cost-of-carry price without arbitrage?', 'The reverse transaction would require selling the goods today and buying them back forward. Those who hold stocks for production are not willing to, and nobody will lend them the goods without compensation. Therefore only the upper limit is enforced: if the forward is too dear, anybody can buy, store and deliver.', ['reverse needs stocks', 'holders need them', 'only an upper limit']],
      ['What is a lease rate, and how does it affect forward prices?', 'It is the return that the lender of a commodity demands, usually expressed as a percentage in units of the commodity. The forward price equals the spot price growing at the risk-free rate minus the lease rate, just as with a dividend yield. If the lease rate exceeds the interest rate, the curve is in backwardation. It can be calculated from spot and forward prices.', ['fee in units of the commodity', 'like dividend yield', 'r − l']],
      ['Compare the pricing of agricultural commodities, metals and energy.', 'Agricultural goods are seasonal, perishable and depend on weather; prices rise until the harvest and then fall, so the curve has a saw-tooth shape. Metals are easy to store, have no season and depend on the economy. Oil can be transported worldwide, natural gas is expensive to transport and store and therefore seasonal and regional; electricity can hardly be stored and shows extreme peaks.', ['season, weather', 'storable, economy', 'gas seasonal, electricity peaks']],
      ['When does the futures price equal the expected future spot price?', 'If the commodity has no systematic risk, investors demand only the risk-free rate, and the futures price is an unbiased expectation. With positive systematic risk the futures price is lower, so that the buyer earns a premium (normal backwardation); with negative systematic risk it is higher. Keynes’s argument leads to the same distinction via the net position of hedgers.', ['no systematic risk', 'positive: below', 'hedging pressure']],
    ],
    probs: [
      ['Storage (3 points)', 'Silver at 24; storage 0.60 a year, payable in advance quarterly at 0.15; r = 4% continuous. Nine-month forward price?', [
        ['Present value of storage', T`$$0.15(1 + e^{-0.01} + e^{-0.02}) = 0.4455$$`],
        ['Forward', T`$$24.4455\,e^{0.03} = 25.19$$`]]],
      ['Convenience yield (3 points)', 'Oil 80, six-month forward 78, r = 5%, storage 3% (both continuous). Convenience yield?', [
        ['Growth', T`$$\frac{1}{0.5}\ln\frac{78}{80} = -5.06\%$$`],
        ['Yield', T`$$5\% + 3\% + 5.06\% = 13.06\%$$`]]],
      ['Lease rate (2 points)', 'Gold 2,000, one-year forward 2,070, r = 4.5% continuous. Lease rate?', [
        ['Rate', T`$$4.5\% - \ln\frac{2070}{2000} = 4.5\% - 3.44\% = 1.06\%$$`]]],
      ['Arbitrage (3 points)', 'Copper 9,000, r + u = 6% continuous, one-year forward 9,800. Action and profit per tonne?', [
        ['Limit', T`$$9000\,e^{0.06} = 9{,}556.5$$`],
        ['Action', 'Borrow, buy, store, sell forward.'],
        ['Profit', T`$$243.5$$`]]],
      ['Expectation (3 points)', 'Expected price in a year 60, r = 4%, required return on the commodity 6.5% (continuous). Futures price? Expected gain of the buyer?', [
        ['Futures', T`$$60\,e^{-0.025} = 58.52$$`],
        ['Gain', T`$$1.48$$`],
        ['Name', 'Normal backwardation.']]],
    ],
    mcq: [
      ['Futures prices falling with maturity are called:', ['backwardation', 'contango', 'convergence', 'carry market'], 0, 'Near delivery is worth more than distant, typically because of low stocks. A rising curve would be contango.'],
      ['A high convenience yield is associated with:', ['low stocks', 'full storage', 'low demand', 'high interest rates only'], 0, 'Having the goods is worth most when nobody else does. With full tanks an additional barrel brings no benefit.'],
      ['S = 100, r = 5%, u = 2%, y = 4%, continuous, one year. Forward price:', ['103.05', '111.63', '107.25', '99.00'], 0, '100 · e^(0.05 + 0.02 − 0.04) = 100 · e^0.03.'],
      ['For a consumption asset the relationship F ≤ S·e^{(r+u)T} can be violated downwards because:', ['holders do not want to give up their stocks', 'short selling is always free', 'forwards are illegal', 'interest rates are negative'], 0, 'The formula only sets an upper limit. The gain from selling the stock would be smaller than the damage of a halted production.'],
      ['Lease rate 6%, risk-free rate 4%. The forward curve of the metal is:', ['in backwardation', 'in contango', 'flat', 'undetermined'], 0, 'The price grows at 4% − 6% = −2% a year with maturity.'],
      ['Which commodity is hardest to store?', ['electricity', 'gold', 'crude oil', 'wheat'], 0, 'It must be consumed at the moment of production. Therefore each hour is practically a commodity of its own.'],
      ['A synthetic commodity is created from:', ['a long forward and a risk-free bond', 'a short forward and a loan', 'a call and a put', 'a share in a mine'], 0, 'At maturity the bond supplies exactly the money for the delivery, so one ends up with the goods without having stored them.'],
      ['The futures price is below the expected future spot price. This is:', ['normal backwardation', 'contango', 'a carry market', 'arbitrage'], 0, 'The buyer receives the difference as an average reward for risk. It is not riskless, so it is not arbitrage.'],
      ['Heating degree days on a day with an average of 50 °F amount to:', ['15', '0', '50', '115'], 0, 'max(0, 65 − 50) = 15. On a day above 65 °F the value would be zero.'],
      ['A soybean processor buys soybean futures and sells futures on meal and oil. This hedges the:', ['crush spread', 'crack spread', 'spark spread', 'calendar spread'], 0, 'It fixes the margin between raw material and products. Crack refers to oil refineries, spark to gas-fired power stations.'],
      ['Rolling a long futures position in contango typically leads to:', ['a loss compared with the spot price', 'a gain compared with the spot price', 'no difference', 'physical delivery'], 0, 'The new contract is dearer than the expiring one and then falls towards the spot price.'],
      ['The commodity has a beta of zero. The futures price is then:', ['equal to the expected spot price', 'below it', 'above it', 'equal to today’s spot price'], 0, 'Without systematic risk nobody demands a premium, so k = r and the discount disappears.'],
    ],
    sum: {
      formulas: [['storage rate', T`$F = Se^{(r+u)T}$`, 'amount: (S + U)(1+r)^T'], ['convenience yield', T`$y = r + u - \tfrac1T\ln\tfrac FS$`, 'calculated backwards'], ['lease rate', T`$F = Se^{(r-l)T}$`, 'like a dividend yield'], ['expectation', T`$F = E(S_T)e^{(r-k)T}$`, 'k > r: below expectation']],
      mistakes: [['Backwardation means that prices will fall.', 'It shows scarcity and carry, not a forecast.'], ['Convenience yield is paid out.', 'It is a benefit, calculated from prices.'], ['Contango = normal contango.', 'One compares maturities, the other expectation.'], ['Gold is a consumption asset.', 'It is an investment asset.']],
      terms: [['carry market', 'forward covers interest and storage'], ['crack spread', 'margin of a refinery'], ['degree days', 'deviation from 65 °F'], ['synthetic commodity', 'long forward plus bond'], ['stocks', 'quantities stored']],
      goals: [['Storage costs, commodity types', '<a href="#cm-store">Part 1</a>, T4, P1'], ['Convenience yield, arbitrage', '<a href="#cm-conv">Part 2</a>, T1, T2, P2, P4'], ['Lease rate, synthetic commodity', '<a href="#cm-lease">Part 3</a>, T3, P3'], ['Expected spot, systematic risk, backwardation and contango', '<a href="#cm-curve">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/forwards">Pricing Financial Forwards and Futures</a>. Next: <a href="#/frm1fmp/optmarkets">Options Markets</a>.',
    },
    defs: { F: ['Forward or futures price', ''], S: ['Spot price', ''], r: ['Risk-free rate', ''], u: ['Storage cost as a yearly rate', ''], y: ['Convenience yield', ''], l: ['Lease rate', ''], T: ['Time in years', ''], U: ['Present value of storage costs', ''], k: ['Required return on the commodity', ''] },
    symbols: [['F', 'F'], ['S', 'S'], ['r', 'r'], ['u', 'u'], ['y', 'y'], ['l', 'l'], ['T', 'T'], ['U', 'U'], ['k', 'k']],
    terms: [['LNG', 'Liquefied natural gas, transported by ship.'], ['OPEC', 'Organisation of oil exporting countries.'], ['saw-tooth', 'Rising slowly and falling abruptly, again and again.']],
  });
})();
