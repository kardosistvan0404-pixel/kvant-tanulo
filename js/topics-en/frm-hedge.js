/* English version of js/topics/frm-hedge.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, rng, normal, wireJumps, frame, explain, fmtTex, pTex } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const grp = (v, sep) => (v < 0 ? '−' : '') + String(Math.abs(Math.round(v))).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const gh = v => grp(v, ','), gt = v => grp(v, '{,}').replace('−', '-');
  const sg = (v, f) => (v > 0 ? '+' : '') + String(f(v)).replace('-', '−');
  const linspace = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    short: { w: 720, h: 145, aria: 'Parties of a short hedge',
      nodes: { R: party(105, 80, 'Refinery', 'buyer of the physical oil', 'mkt', 170), V: party(360, 80, 'Oil producer', 'sells later', 'me'), T: party(615, 80, 'Exchange', 'short futures', 'bank') },
      edges: [{ from: 'V', to: 'R', label: 'oil', color: 'muted', lane: 1, dash: '4 4' }, { from: 'R', to: 'V', label: 'market price (S)', color: 'c1', lane: 1 }, { from: 'T', to: 'V', label: '72 − S', color: 'c3' }],
      caption: 'The producer receives the price S prevailing then on the market, and the difference (72 − S) from the exchange. In total: S + (72 − S) = 72 dollars per barrel. If S is larger than 72, the difference is negative, that is, the producer pays the exchange.' },
    long: { w: 720, h: 145, aria: 'Parties of a long hedge',
      nodes: { R: party(105, 80, 'Copper merchant', 'seller of the physical copper', 'mkt', 170), V: party(360, 80, 'Cable manufacturer', 'buys later', 'me'), T: party(615, 80, 'Exchange', 'long futures', 'bank') },
      edges: [{ from: 'R', to: 'V', label: 'copper', color: 'muted', lane: 1, dash: '4 4' }, { from: 'V', to: 'R', label: 'market price (S)', color: 'c2', lane: 1 }, { from: 'T', to: 'V', label: 'S − 4.20', color: 'c3' }],
      caption: 'The manufacturer pays the price S for the copper on the market, and receives a difference of (S − 4.20) from the exchange. The net cost: S − (S − 4.20) = 4.20 dollars per pound.' },
    mg: { w: 720, h: 175, aria: 'Fixed-price delivery and rolled hedge',
      nodes: { U: party(105, 80, 'Customers', 'fixed price for 10 years', 'mkt', 160), V: party(360, 80, 'Supplier', '', 'me'), T: party(615, 80, 'Exchange', 'long, near maturity', 'bank', 165) },
      edges: [{ from: 'V', to: 'U', label: 'fuel', color: 'muted', lane: 1, dash: '4 4' }, { from: 'U', to: 'V', label: 'fixed price', color: 'c3', lane: 1 }, { from: 'V', to: 'T', label: 'daily margin', color: 'c2' }],
      notes: [{ x: 360, y: 160, text: 'When the price falls, the margin is due today, while the gain from the fixed price comes in only over years, month by month.' }] },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">FRM Part I · Financial Markets and Products · Chapter 8</p>
  <h1>Hedging with futures</h1>
  <p class="hero-lead">A producer is afraid of a fall in the price, a user of a rise. An exchange-traded futures contract helps both: it exchanges the uncertain future price for a price known today, and leaves only a much smaller risk, the basis risk.</p>
  <div class="hero-formula">$$\text{net price} = \htmlClass{c-beta}{F_0} + \htmlClass{c-prem}{b_t}, \qquad N^{*} = \rho\,\frac{\sigma_S}{\sigma_F}\cdot\frac{Q_A}{Q_F}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>the futures price known when the hedge is opened</span><span><i class="c-prem-bg"></i>the basis at closing: this remains uncertain</span></div>
  </div>
  <ol class="story">
    <li><a href="#fh-irany"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 52 L110 12" stroke="currentColor" stroke-width="3"/><path d="M10 12 L110 52" stroke="var(--hero-accent)" stroke-width="3"/><path d="M10 32 H110" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/></svg><b>1. Direction</b><span>Short or long hedge?</span></a></li>
    <li><a href="#fh-bazis"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 C 35 20, 60 44, 110 30" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 16 C 35 6, 65 36, 110 30" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>2. Basis</b><span>What cannot be hedged</span></a></li>
    <li><a href="#fh-arany"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M12 10 C 36 72, 72 72, 108 10" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="56" r="5" fill="var(--hero-accent)"/></svg><b>3. How much?</b><span>Optimal hedge ratio</span></a></li>
    <li><a href="#fh-roll"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="12" width="40" height="10" rx="3" fill="currentColor"/><rect x="42" y="28" width="40" height="10" rx="3" fill="var(--hero-accent)"/><rect x="76" y="44" width="36" height="10" rx="3" fill="currentColor"/></svg><b>4. Rolling</b><span>Long exposure, short contract</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#fh-hatter">Theory</a><a href="#fh-irany">Short and long hedge</a><a href="#fh-miert">Is it worth hedging?</a><a href="#fh-bazis">Basis risk</a><a href="#fh-arany">Hedge ratio</a><a href="#fh-index">Equity portfolio</a> <a href="#fh-roll">Rolling, cash needs</a><a href="#fh-elm">Model answers on theory</a><a href="#fh-szam">Worked problems</a><a href="#fh-teszt">Test</a><a href="#fh-ossz">Summary</a>
</nav>
<p class="hint">Tip: move the mouse over a variable in a formula or over a term with a dotted underline, and its definition appears.</p>

<section class="sec" id="fh-hatter">
<h2><span class="num">0</span>Theoretical background: what does hedging mean?</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Exposure</b><i>what is at risk</i><p>The quantity whose value depends on a market price. If a company sells 500,000 barrels of oil in three months, every fall of 1 dollar in the price costs it 500,000 dollars. Only what has first been measured in numbers can be hedged.</p></div>
  <div><b>Futures contract</b><i>standardised, exchange-traded</i><p>An exchange-traded agreement to buy and sell a standard quantity in a later month at a price fixed today. The <i>long</i> party undertakes to buy (gains when the price rises), the <i>short</i> party to sell (gains when the price falls). Its value is zero when it is entered into, only margin has to be posted.</p></div>
  <div><b>Daily settlement</b><i>marking to market</i><p>The exchange settles the price change of the day every evening: it transfers money from the margin account of the loser to that of the winner. So the profit and loss of futures appears not at the end but daily, in cash. This will play a large role at the end of the chapter.</p></div>
  <div><b>Spot price</b><i>price for immediate delivery</i><p>The price at which the commodity can be bought now, with immediate delivery. The hedger almost always carries out the actual sale or purchase on the spot market, and the futures contract is only a financial supplement to it.</p></div>
  <div><b>Konvergencia</b><i>convergence</i><p>In the delivery month the futures price and the spot price converge. If this were not so, one could earn without risk by buying the cheaper and selling the more expensive. It is this arbitrage that pulls the two prices together.</p></div>
  <div><b>Hedging</b><i>an offsetting position</i><p>Taking a position whose result moves opposite to the existing exposure. Its aim is to <b>reduce uncertainty, not to increase profit</b>. The same futures contract is speculation without an exposure, and hedging with one.</p></div>
  <div><b>Basis</b><i>spot minus futures</i><p>The spot price of the asset to be hedged minus the price of the futures contract used. The book uses this sign throughout. For financial products it is sometimes defined the other way round (futures minus spot), so always look at the text of the problem.</p></div>
  <div><b>Closing out</b><i>ending the position</i><p>Entering into a contract opposite to the original one, by which the position ceases to exist. The great majority of futures contracts are closed out before delivery, and actual delivery rarely happens.</p></div>
</div>

<h3>Where does the idea come from?</h3>
<p>In the middle of the 19th century the Chicago grain trade gave the first impulse: the farmer sold at a low price at harvest time, the mill bought at a high price in spring, and both would have been glad to fix the price in advance. The Chicago Board of Trade was founded in 1848, and standardised futures contracts appeared in the 1860s. According to the early view the hedger simply hands over the risk to the speculator, and the two positions cancel each other.</p>
<p>In the 20th century this was refined twice. In the 1950s <b>Holbrook Working</b> emphasised that the hedger does not in fact make the risk disappear but exchanges it: instead of the risk of the price level the hedger bears that of the basis. <b>Leland Johnson</b> (1960) and <b>Jerome Stein</b> (1961) applied portfolio theory: the physical commodity and the futures together are a portfolio of two elements, and the quantity of futures has to be chosen at which the variance of the portfolio is the smallest. In 1979 <b>Louis Ederington</b> introduced the measure of hedge effectiveness from this. The two main formulas of the chapter (net price = $F_0 + b_t$, and the optimal ratio) are exactly these two ideas. <span class="small">(This historical part is a supplement, not exam material.)</span></p>

<h3>The most important idea: two amounts that cancel each other</h3>
<p>A hedged position always consists of two parts. One is the original transaction, whose result depends on $S_t$. The other is the futures contract, whose result is the difference of $F_0$ and $F_t$. Hedging works because $S_t$ and $F_t$ <b>move almost together</b>. The “almost” is the basis risk. If the two moved together perfectly, all uncertainty would disappear.</p>
<details class="derive"><summary>Derivation: why is F₀ + b the net price for both the seller and the buyer?</summary>
<p>The <b>seller</b> (short hedge) receives $S_t$ on the market. The short futures was opened at $F_0$ and closed at $F_t$, its result is $F_0 - F_t$. In total:</p>
$$S_t + (F_0 - F_t) = F_0 + (S_t - F_t) = F_0 + b_t$$
<p>The <b>buyer</b> (long hedge) pays $S_t$ on the market, and the result of the long futures is $F_t - F_0$, which reduces the cost:</p>
$$S_t - (F_t - F_0) = F_0 + (S_t - F_t) = F_0 + b_t$$
<p>The two final results are identical. We know $F_0$ when the hedge is opened, so all uncertainty of the hedged price is in $b_t$: $\operatorname{Var}(\text{net price}) = \operatorname{Var}(b_t)$.</p>
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. The futures behaves like a forward.</b> In most of the formulas we calculate as if the whole profit or loss arrived on the day of closing. In reality it is settled daily, so the amounts earn interest, and a need for cash arises in the meantime. The effect is small for a short hedge, but can be fatal for one of several years.</p>
<p><b>2. The quantity to be hedged is known in advance.</b> The output of a mine or the crop of a farmer is uncertain. If the crop is smaller than expected, the company is overhedged, and the superfluous futures are already speculation.</p>
<p><b>3. The past relationship is valid in the future too.</b> We estimate the correlation and the standard deviations from past data. In market turmoil the relationship of the two prices can loosen, exactly when the hedge would be needed the most.</p>
<p><b>4. The measure of risk is the variance.</b> The optimal ratio minimises the variance, that is, it penalises favourable and unfavourable deviations equally. For someone who fears only losses, an option may be more suitable.</p>
<p><b>5. The futures market is liquid.</b> We assume that the position can be opened and closed at the market price. This is why we choose a contract with a slightly different underlying or a shorter maturity but lively trading rather than one that fits perfectly but is hardly traded.</p>
</div>
</section>

<section class="sec" id="fh-irany">
<h2><span class="num">1</span>Short hedge and long hedge</h2>
<p>A single question decides the direction: <b>what is the company afraid of?</b> If of a fall in the price, a contract is needed that gains when the price falls, that is, short futures. If of a rise in the price, then long futures.</p>
<div class="compare">
  <div><b style="color:var(--accent)">Short hedge: I sell later</b><p>It is needed when the company owns an asset that it is going to sell, or knows that it will receive some in the future and wants to sell it. Examples: an oil producer, a farmer, an exporter who will receive euros and convert them into forints.</p></div>
  <div><b style="color:var(--accent)">Long hedge: I buy later</b><p>It is needed when the company knows that it has to buy something in the future. Examples: the copper needs of a cable manufacturer, the fuel of an airline, an importer who has to pay in dollars.</p></div>
</div>
<h3>Short hedge: an oil producer</h3>
<p>A producer sells 500,000 barrels of oil in three months. The spot price is 71.20 dollars, the three-month futures 72.00 dollars, and one contract is for 1000 barrels. So the company sells 500 contracts (short).</p>
<div class="deal" data-deal="short"></div>
<table class="t"><tr><th>Oil price in 3 months</th><th>Revenue on the market</th><th>Result of the futures</th><th>Total</th><th>Per barrel</th></tr>
<tr><td>60 $</td><td>30.0 M$</td><td>+6.0 M$</td><td>36.0 M$</td><td><b>72 $</b></td></tr>
<tr><td>72 $</td><td>36.0 M$</td><td>0</td><td>36.0 M$</td><td><b>72 $</b></td></tr>
<tr><td>85 $</td><td>42.5 M$</td><td>−6.5 M$</td><td>36.0 M$</td><td><b>72 $</b></td></tr></table>
<div class="callout"><b>Notice:</b> the company does not lock in today's spot price (71.20) but today's <b>futures</b> price (72.00). This is one of the most frequent exam traps.</div>
<h3>Long hedge: a cable manufacturer</h3>
<p>A cable manufacturer will need 500,000 pounds of copper in two months. The futures price is 4.20 dollars per pound and one contract is 25,000 pounds, so 20 long contracts are needed.</p>
<div class="deal" data-deal="long"></div>
<p><b>Why does the manufacturer not buy the copper today?</b> It could, but then it has to finance the stock for two months, and has to pay for storage. Compared with this the futures requires only margin. If the futures were much more expensive than today's price plus the cost of financing and storage, anybody could carry out an arbitrage: buy the commodity, store it, and sell it forward. So the cost of the two solutions cannot move away from each other arbitrarily.</p>
<div class="viz" id="viz-dir"></div>

<h3>How does a hedge take place in practice?</h3>
<ol class="steps">
  <li><b>Assessing the exposure</b><span class="who">finance department (treasury)</span><p>Quantity, date, currency, quality. This is where it turns out whether the exposure of the company is real at all, or the selling price follows the price of the raw material anyway (see the <a href="#fh-miert">next part</a>).</p></li>
  <li><b>Hedging policy</b><span class="who">board of directors</span><p>The board decides how much may be hedged and with what instruments, and tells the shareholders about it too. Without this the treasurer alone would bear the consequences of the decision.</p></li>
  <li><b>Choosing the contract</b><span class="who">treasury</span><p>Which underlying moves most closely together with the exposure, and which maturity is the first after the end of the hedge?</p></li>
  <li><b>Calculating the number of contracts</b><span class="who">treasury, risk management</span><p>On the basis of the <a href="#fh-arany">optimal hedge ratio</a> and the contract size, rounded to a whole number.</p></li>
  <li><b>Margin and trade</b><span class="who">broker, clearing house</span><p>The company posts an initial margin and enters into the contract. The credit line for later margin calls has to be secured in advance too.</p></li>
  <li><b>Daily settlement</b><span class="who">clearing house</span><p>With an unfavourable price change cash has to be paid in, even if the profit of the physical transaction comes only later.</p></li>
  <li><b>Closing out</b><span class="who">treasury</span><p>On the day of the physical sale or purchase the company sells or buys on the market, and at the same time closes out the futures position with an opposite contract.</p></li>
</ol>
</section>

<section class="sec" id="fh-miert">
<h2><span class="num">2</span>Is it worth hedging at all?</h2>
<p>An argument for hedging is that the company can pay attention to its own business: a cable manufacturer understands making cables, not forecasting the price of copper. A more predictable result can mean easier planning and cheaper credit. Still, many companies do not hedge, and there are serious arguments for this.</p>
<div class="compare" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))">
  <div><b>“The shareholder can hedge too.”</b><p>The shareholder holds many companies, so a fall in the oil price is a loss on one of the shares and a gain on another. If the shareholder diversifies the risk, the company does not have to pay for it.</p><p class="ok">✓ Counterargument: the management knows the risk better than the shareholder, and the exposure of a small investor is often less than a single contract.</p></div>
  <div><b>“There is no real exposure.”</b><p>If in the industry the selling price follows the price of the raw material, the margin of the company is stable by itself. In this case hedging <b>creates</b> the risk instead of removing it.</p><p class="ok">✓ To do: the sensitivity of the whole result has to be measured, not only that of the purchases.</p></div>
  <div><b>“The competitors do not hedge either.”</b><p>If everybody else raises prices when the raw material becomes more expensive, the hedged company differs from the field: its margin will sometimes be much better, sometimes much worse.</p><p class="ok">✓ This is the industry version of the previous argument.</p></div>
  <div><b>“Hedging can bring a loss.”</b><p>If the oil price rises, the producer loses on the futures while its competitors are happy. The treasurer may be called to account, although the decision was a good one.</p><p class="ok">✓ Solution: a policy accepted in advance, or an option, which works as insurance but has a premium.</p></div>
</div>
<h3>When does hedging create value?</h3>
<p>In a perfect market, without taxes and bankruptcy costs, hedging would not increase the value of the company, because the shareholder could do the same for free (this is the Modigliani–Miller idea). So the value of hedging always comes from some <b>friction</b>. <span class="small">(A supplement to the arguments of the book.)</span></p>
<div class="tiles">
  <div class="tile t1"><b>Bankruptcy cost</b><p>Large swings increase the chance of insolvency. Bankruptcy goes with legal fees, lost customers and forced sales, and a stable result reduces this expected cost.</p></div>
  <div class="tile t2"><b>Tax</b><p>If profit is taxed but there is no immediate refund after a loss, volatility increases the expected tax. Example: a tax of 20%, and the result is +100 or −60 with equal chance. The expected tax is 10. When hedged the result is 20 for certain, and the tax 4.</p></div>
  <div class="tile t3"><b>Investment</b><p>A company that gets no credit in a bad year postpones its good investments too. Hedging protects its own funds exactly in the difficult period.</p></div>
</div>
<h3>When hedging increases the risk</h3>
<p>A jewellery manufacturer buys gold and sells jewellery. Suppose that the price of gold is 2400 dollars per ounce, and the margin of the company 300 dollars. If gold becomes more expensive, the price of the jewellery rises somewhat too. Let $\theta$ denote what proportion of the change of the gold price appears in the price of the jewellery (<i>pass-through</i>).</p>
$$\text{margin} = 300 + (\theta - 1 + h)\,(G - 2400)$$
<p>The margin is independent of the gold price if $h = 1 - \theta$. If the market passes on the gold price in full ($\theta = 1$), the correct hedge ratio is zero. Move the sliders:</p>
<div class="viz" id="viz-pass"></div>
</section>

<section class="sec" id="fh-bazis">
<h2><span class="num">3</span>Basis and basis risk</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The basis</span>$$b_t = S_t - F_t$$<p class="small">$S_t$: the spot price of the asset hedged, $F_t$: the price of the futures used.</p></div>
  <div class="fcard"><span class="flabel">Net price, for both the seller and the buyer</span>$$F_0 + b_t$$<p class="small">The seller is happy with a large basis (receives more), the buyer with a small one (pays less).</p></div>
  <div class="fcard"><span class="flabel">Two components if the underlying is different</span>$$b_t = \underbrace{(S_t^{*} - F_t)}_{\text{timing}} + \underbrace{(S_t - S_t^{*})}_{\text{different product}}$$<p class="small">$S_t^{*}$ is the spot price of the underlying of the futures.</p></div>
</div>
<h3>What does basis risk come from?</h3>
<div class="tiles">
  <div class="tile t1"><b>Different date</b><p>The hedge ends before the delivery month, when the futures and the spot have not yet converged. The difference depends on interest, storage costs and shortages, and these change.</p></div>
  <div class="tile t2"><b>Different product or quality</b><p>The company buys jet fuel but hedges with heating oil futures. The two prices move similarly, but not identically.</p></div>
  <div class="tile t3"><b>Different location</b><p>The price of grain differs in Szolnok (a town in Hungary) and in Chicago because of the transport cost and the local demand. The local price can move independently of that on the exchange too.</p></div>
</div>
<p>The basis is <b>more uncertain for commodities</b> than for financial products. For a stock index or a currency the difference between the spot and the futures is essentially given by interest rates and dividends, so arbitrage keeps it tight. A commodity has to be stored and transported, and a shortage can suddenly make the spot commodity more expensive.</p>
<h3>Which maturity should we choose?</h3>
<p>The basis risk is the smaller, the closer the maturity of the futures is to the end of the hedge. In the delivery month, however, the price can be erratic, and the long party may receive a physical delivery as an unpleasant surprise. From this comes the rule of thumb: <b>choose the earliest delivery month after the end of the hedge.</b></p>
<table class="t"><tr><th>End of the hedge</th><th>Maturity chosen if there are March, May, July, September and December contracts</th></tr>
<tr><td>December, January, February</td><td><b>March</b></td></tr><tr><td>March, April</td><td><b>May</b></td></tr><tr><td>May, June</td><td><b>July</b></td></tr><tr><td>July, August</td><td><b>szeptember</b></td></tr><tr><td>September, October, November</td><td><b>december</b></td></tr></table>
<div class="viz" id="viz-basis"></div>
</section>

<section class="sec" id="fh-arany">
<h2><span class="num">4</span>Cross hedging and the optimal hedge ratio</h2>
<p>So far one unit of futures belonged to one unit of exposure. This is good if the two prices move one for one. In <b>cross hedging</b> the underlying of the futures is different from the asset hedged, so we have to ask: <i>if the futures moves 1 dollar, how much does our asset move on average?</i> This is a regression slope.</p>
$$\Delta S = a + b\,\Delta F + \varepsilon$$
<p>The <b>hedge ratio</b> ($h$) tells how many units of futures go with one unit of the exposure. The best ratio is exactly the slope of the regression:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Optimal hedge ratio</span>$$h^{*} = \rho\,\frac{\sigma_S}{\sigma_F}$$<p class="small">The standard deviations are those of the <b>price changes</b> over a period corresponding to the length of the hedge.</p></div>
  <div class="fcard"><span class="flabel">Number of contracts</span>$$N^{*} = \frac{h^{*}\,Q_A}{Q_F}$$<p class="small">$Q_A$: the quantity of the exposure, $Q_F$: the size of one contract. At the end we round to a whole number.</p></div>
  <div class="fcard"><span class="flabel">Hedge effectiveness</span>$$R^2 = \rho^2$$<p class="small">The optimal hedge removes this proportion of the variance.</p></div>
</div>
<details class="derive" open><summary>Derivation: the minimum variance hedge ratio</summary>
<p>The change in value of the hedged position per unit is $\Delta S - h\,\Delta F$ (short hedge). Its variance:</p>
$$V(h) = \sigma_S^2 - 2h\,\rho\,\sigma_S\sigma_F + h^2\sigma_F^2$$
<p>In $h$ this is a parabola opening upwards, so it has a single minimum. We set the derivative to zero:</p>
$$V'(h) = -2\rho\,\sigma_S\sigma_F + 2h\,\sigma_F^2 = 0 \quad\Rightarrow\quad h^{*} = \rho\,\frac{\sigma_S}{\sigma_F}$$
<p>Substituting back we get how much risk remains, and what proportion disappeared:</p>
$$V(h^{*}) = \sigma_S^2\,(1 - \rho^2), \qquad 1 - \frac{V(h^{*})}{\sigma_S^2} = \rho^2$$
<p>Since the regression slope is $b = \operatorname{Cov}(\Delta S, \Delta F)/\sigma_F^2 = \rho\,\sigma_S/\sigma_F$, the optimal ratio is indeed the slope. The same idea gives the beta of the <a href="#/bnp/capm">CAPM</a> too.</p>
</details>
<h3>How do we read the formula?</h3>
<ul>
<li><b>The correlation gives the usefulness.</b> If $\rho = 0$, the futures says nothing about our asset, so $h^{*} = 0$: let us not use it.</li>
<li><b>The ratio of the standard deviations gives the size.</b> If the correlation is perfect but our asset moves 20% more violently, then $h^{*} = 1.2$, that is, more futures are needed than the exposure.</li>
<li><b>The effectiveness depends only on the correlation.</b> A large standard deviation is not a problem in itself, because it can be balanced with the size. A weak relationship cannot.</li>
</ul>
<div class="viz" id="viz-ratio"></div>

<h3>Tailing the hedge: adjustment for daily settlement</h3>
<p>The previous formula is exact for a forward, where everything is settled at the end. Futures, however, are settled daily, so the hedge is in fact a <b>series of one-day hedges</b>. For one day it is worth calculating with the standard deviation and correlation of the daily returns, because the fluctuation in per cent is more stable in time than that measured in dollars.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Hedge ratio from returns</span>$$\hat h = \hat\rho\,\frac{\hat\sigma_S}{\hat\sigma_F}$$<p class="small">The symbols with a hat refer to the daily <b>percentage</b> changes.</p></div>
  <div class="fcard"><span class="flabel">Number of contracts</span>$$N^{*} = \hat h\,\frac{V_A}{V_F}$$<p class="small">$V_A = S\,Q_A$ is the value of the exposure, $V_F = F\,Q_F$ the value of one contract.</p></div>
</div>
<details class="derive"><summary>Derivation: how does quantity become value?</summary>
<p>If the standard deviation of the daily return is $\hat\sigma_S$, the standard deviation of the daily price change is $S\,\hat\sigma_S$, and that of the futures $F\,\hat\sigma_F$. Substituting into the earlier formula:</p>
$$N^{*} = \hat\rho\,\frac{S\,\hat\sigma_S}{F\,\hat\sigma_F}\cdot\frac{Q_A}{Q_F} = \hat\rho\,\frac{\hat\sigma_S}{\hat\sigma_F}\cdot\frac{S\,Q_A}{F\,Q_F} = \hat h\,\frac{V_A}{V_F}$$
<p>In principle the number of contracts should be adjusted daily, because $S$ and $F$ change, and today's profit also earns interest until the end of the hedge (so we should multiply by a discount factor). In practice the initial ratio $V_A/V_F$ is used, and the discounting is mostly left out.</p>
</details>
<div class="box warn"><p><b>Do not mix the two pairs of formulas!</b> The standard deviation of price changes goes with the ratio of <b>quantities</b> ($Q_A/Q_F$), the standard deviation of returns with the ratio of <b>values</b> ($V_A/V_F$). If the problem gives a volatility in per cent, the second is needed.</p></div>
</section>

<section class="sec" id="fh-index">
<h2><span class="num">5</span>Hedging an equity portfolio with index futures</h2>
<p>A stock index futures changes the market sensitivity of a whole portfolio with a single transaction. This is useful if the investor wants to get out of the market <b>for a short time</b> but does not want to sell and then buy back the shares, or if the investor <b>selects shares well</b> but has no opinion about the direction of the market: the market is hedged out, and only the outperformance of the shares remains.</p>
<p>For a well-diversified portfolio the standard deviation of the return is roughly the product of beta and the market standard deviation, and the correlation with the market is close to 1. So $\hat h = \beta$, and the formula becomes simple:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Full market hedge</span>$$N^{*} = \beta\,\frac{V_A}{V_F}$$<p class="small">This many contracts have to be sold for beta to become zero.</p></div>
  <div class="fcard"><span class="flabel">Reducing beta to $\beta^{*}$</span>$$(\beta - \beta^{*})\,\frac{V_A}{V_F}\ \text{short}$$<p class="small">For protection, if $\beta \gt \beta^{*}$.</p></div>
  <div class="fcard"><span class="flabel">Increasing beta to $\beta^{*}$</span>$$(\beta^{*} - \beta)\,\frac{V_A}{V_F}\ \text{long}$$<p class="small">Expecting a rise, if $\beta \lt \beta^{*}$.</p></div>
</div>
<p>The value of the E-mini S&P 500 contract is the price of the index futures multiplied by 50 dollars, so at 5000 points $V_F = 250{,}000$ dollars.</p>
<div class="callout"><b>What does a fully hedged equity portfolio earn?</b> Roughly the <b>risk-free return</b>, not zero. If there is no market risk, according to the CAPM there is no premium for it either. If somebody permanently wants only this, it is simpler to buy a Treasury bill.</div>
<div class="viz" id="viz-beta"></div>
</section>

<section class="sec" id="fh-roll">
<h2><span class="num">6</span>Long exposure: rolling and cash needs</h2>
<p>In most markets only the near maturities are liquid. If the company has to sell in 18 months but only the six-month contract is traded well, the solution is <b>rolling</b> (<i>stack and roll</i>): opening a short futures, closing it slightly before the delivery month, opening a new, later contract, and so on.</p>
<div class="deal"><svg class="dealsvg" viewBox="0 0 720 190" role="img" aria-label="Rolling with three contracts" style="min-width:520px">
  <line x1="60" x2="680" y1="160" y2="160" class="cfl-axis"/>
  <g class="d-node me"><rect x="60" y="20" width="200" height="34" rx="8"/></g><g class="d-node bank"><rect x="262" y="64" width="200" height="34" rx="8"/></g><g class="d-node ccp"><rect x="464" y="108" width="200" height="34" rx="8"/></g>
  <text x="160" y="42" text-anchor="middle" class="d-nl">Contract 1</text><text x="362" y="86" text-anchor="middle" class="d-nl">Contract 2</text><text x="564" y="130" text-anchor="middle" class="d-nl">Contract 3</text>
  <line x1="261" x2="261" y1="14" y2="160" class="cfl-tick"/><line x1="463" x2="463" y1="14" y2="160" class="cfl-tick"/>
  <text x="60" y="180" text-anchor="middle" class="d-ns">today</text><text x="261" y="180" text-anchor="middle" class="d-ns">month 6: rolling</text><text x="463" y="180" text-anchor="middle" class="d-ns">month 12: rolling</text><text x="655" y="180" text-anchor="middle" class="d-ns">month 18: sale</text></svg>
  <div class="deal-cap">At every rolling the company closes the old and opens the new contract. The difference of the two prices is not known in advance: this is the rollover risk.</div></div>
<p>If the company has an exposure in every month, it enters into short-maturity contracts for all future months at once (this is the “stack”), and rolls this on, always reduced by the part already delivered.</p>
<details class="derive"><summary>Derivation: what is hidden in the price of a rolled hedge?</summary>
<p>We sell contract $i$ at the price $F_i^{\text{open}}$, and close it at the price $F_i^{\text{close}}$. The net selling price with three contracts:</p>
$$S_t + \sum_{i=1}^{3}\big(F_i^{\text{open}} - F_i^{\text{close}}\big)$$
<p>Rearranged so that the first opening price stands at the front:</p>
$$F_1^{\text{open}} + \underbrace{\big(F_2^{\text{open}} - F_1^{\text{close}}\big) + \big(F_3^{\text{open}} - F_2^{\text{close}}\big)}_{\text{result of the rollings}} + \underbrace{\big(S_t - F_3^{\text{close}}\big)}_{\text{closing basis}}$$
<p>So the sources of the uncertainty are the closing basis <b>and</b> the price difference at every single rolling. If the later contract is more expensive (<i>contango</i>), the rolling is a gain for the short party and a loss for the long. If it is cheaper (<i>backwardation</i>), the other way round.</p>
</details>
<h3>The cash trap</h3>
<p>A rolled hedge can be perfect on paper and still drive the company into bankruptcy. The loss on the futures has to be paid <b>daily, in cash</b>, while the profit of the transaction hedged appears only later, at delivery. So the hedge protects <i>value</i>, not <i>liquidity</i>.</p>
<div class="box key"><p><b>Case study: Metallgesellschaft (1993).</b> The American subsidiary of the German industrial group sold fixed-price fuel supply contracts for 5–10 years, and hedged these with short-maturity long futures, rolling them continuously. When the oil price fell, the value of the long contracts grew, but the futures caused an immediate, enormous cash outflow. The company could not (and the owners did not want to) finance it any further, the position was liquidated, and the loss exceeded 1 billion dollars.</p>
<p><b>Lesson:</b> before starting the hedge it has to be planned where the money for the margin calls will come from, even on the worst acceptable price path.</p></div>
<div class="deal" data-deal="mg"></div>
<div class="viz" id="viz-mg"></div>
</section>

<section class="sec" id="fh-elm">
<h2><span class="num">7</span>Model answers on theory</h2>
<p>This is how it is worth answering a theoretical question: <b>definition, reasoning, example, limitation.</b> First try to formulate it yourself, then open the model answer and check the key elements.</p>
<div class="qa-list">
<div class="qa"><div class="qa-q"><span class="qa-n">E1</span>When do we use a short and when a long hedge? Give an example of both!</div><details><summary>Model answer</summary>
<p>A short hedge is needed if the company is going to <b>sell</b> an asset in the future and is afraid of a fall in its price. Such is an oil producer or an exporter expecting foreign currency revenue. The short futures gains when the price falls, and this makes up for the lost revenue. A long hedge is needed if the company is going to <b>buy</b> in the future and is afraid of a rise in the price, for example a cable manufacturer because of copper. In both cases the <b>futures</b> price at the opening of the hedge is locked in (apart from the basis), not today's spot price.</p>
<ul class="qa-k"><li>the direction of the contract follows from the direction of the fear</li><li>one example of each</li><li>the futures price is locked in, not the spot</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E2</span>“A good hedge makes a profit.” Is this true?</div><details><summary>Model answer</summary>
<p>No. The aim of hedging is to <b>reduce the fluctuation</b> of the result, not to increase it. If the price moves favourably, the hedged company fares worse than without hedging, because it loses on the futures. This is not a mistake but the price of security. So the hedge should be judged not by the result of the futures account but by the two legs together and the information available when the hedge was opened. Since the treasurer may be called to account afterwards all the same, a hedging policy accepted in advance by the board is important.</p>
<ul class="qa-k"><li>aim: smaller standard deviation</li><li>there can be a loss in hindsight</li><li>the two legs have to be evaluated together</li><li>organisational consequence: a written policy</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E3</span>Argue for and against corporate hedging from the point of view of the shareholders!</div><details><summary>Model answer</summary>
<p><b>Against:</b> the shareholder can also reduce the risk, moreover more cheaply, because of being able to hold many companies at the same time. The shareholder may have bought a mining share exactly in order to have an exposure to the gold price, and hedging takes this away. It is also possible that the company has no real exposure, because its selling price follows the cost.</p>
<p><b>For:</b> the management knows more about the risks of the company than the shareholder, and trades in larger size, more efficiently. The exposure of a small investor is often less than one contract. A more stable result reduces the cost of financial distress.</p>
<p><b>Conclusion:</b> there is no universal answer. The point is that the strategy should be determined by the board and known to the shareholders, because in this way everybody can buy the company that suits their taste.</p>
<ul class="qa-k"><li>diversification by the shareholder</li><li>information advantage of the management</li><li>contract size</li><li>transparency as the resolution</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E4</span>What is basis risk, and what are its sources? Why is it larger for commodities?</div><details><summary>Model answer</summary>
<p>The basis is the difference of the spot price of the asset hedged and the price of the futures used. Basis risk is the uncertainty of how large this difference will be at the <b>closing</b> of the hedge. Since the net price is $F_0 + b_t$, and $F_0$ is known, the whole risk of the hedged position is that of the basis.</p>
<p>It has three sources: the closing takes place <b>before</b> the delivery month, the underlying of the futures is <b>different</b> from the asset hedged, and the <b>location</b> or the quality can differ. It is larger for commodities because there the relationship is influenced by storage costs, transport and shortages too, while for financial products the interest rate and the yield essentially determine it, and arbitrage is easy.</p>
<ul class="qa-k"><li>formula and sign</li><li>the date of closing matters</li><li>three sources</li><li>ease of arbitrage</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E5</span>How can hedging increase the risk?</div><details><summary>Model answer</summary>
<p>By the company misjudging its exposure. A jewellery manufacturer hedges its gold purchases with long futures. If, however, the price of jewellery follows the gold price, its margin is stable by itself. The futures is then a separate position: if gold becomes cheaper, it loses on the futures, but also sells the jewellery more cheaply, so nothing offsets the loss. The same happens with overhedging: what is above the real exposure is involuntary speculation.</p>
<ul class="qa-k"><li>the sensitivity of the whole result matters</li><li>pass-through into the selling price</li><li>overhedging = speculation</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E6</span>What does the optimal hedge ratio express, and what does the hedge effectiveness?</div><details><summary>Model answer</summary>
<p>The optimal hedge ratio ($h^{*} = \rho\,\sigma_S/\sigma_F$) is the quantity of futures per unit of the exposure belonging to the hedge with the smallest variance. At the same time it is the regression slope of the spot price change on the futures price change. It gives the <b>size</b>. The effectiveness ($R^2 = \rho^2$) shows what proportion of the variance disappears, that is, the <b>quality</b> of the hedge. The hedge ratio can be 1 while the effectiveness is poor: for example with $\rho = 0.5$ and $\sigma_S = 2\sigma_F$ we have $h^{*} = 1$, but only 25% of the variance disappears.</p>
<ul class="qa-k"><li>minimum variance, regression slope</li><li>separating size and quality</li><li>counterexample</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E7</span>What is “tailing the hedge”, and why is it needed?</div><details><summary>Model answer</summary>
<p>Futures are settled daily, so the hedge is a chain of one-day hedges. For a one-day hedge the ratio has to be calculated from the standard deviations and the correlation of the daily returns, and the number of contracts from the ratio of the <b>values</b> of the exposure and of the contract. Since prices change daily and the amounts settled early earn interest, in principle the number of contracts should be adjusted continuously. In practice the initial ratio of values is used throughout. For a forward it is not needed, because there is no daily settlement.</p>
<ul class="qa-k"><li>daily settlement as the reason</li><li>value, not quantity</li><li>the difference of theory and practice</li><li>not needed for a forward</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E8</span>What is stack and roll, and what risks does it involve? What does the case of Metallgesellschaft teach?</div><details><summary>Model answer</summary>
<p>Stack and roll is hedging a long exposure with successive short-maturity futures contracts. It is used because long maturities are often not liquid. It has two main risks. One is the <b>rollover risk</b>: we do not know in advance how large the price difference of the old and the new contract will be. The other is the <b>liquidity risk</b>: the loss on the futures has to be paid immediately, while the profit of the transaction hedged arrives only years later.</p>
<p>Metallgesellschaft hedged its long-term, fixed-price sales with short-maturity long futures. When the oil price fell, the margin calls were so large that the strategy had to be given up, with a loss of more than 1 billion dollars. The lesson: a hedge can be good in the economic sense and still fail if there is no financing behind it.</p>
<ul class="qa-k"><li>why it is needed: the lack of liquidity at long maturities</li><li>rollover risk</li><li>timing mismatch in the cash flows</li><li>case and lesson</li></ul></details></div>
</div>
</section>

<section class="sec" id="fh-szam">
<h2><span class="num">8</span>Worked numerical problems</h2>
<p>Every solution follows the same four steps: what is asked, which formula is needed and why, substitution, and finally what the result means.</p>
<div class="qa-list">
<div class="qa"><div class="qa-q"><span class="qa-n">F1</span><div><b>Long hedge with a basis.</b> An American importer has to buy 500,000 euros in November. The importer hedges with December euro futures, one contract is 125,000 euros. The futures is 1.1000 dollars at opening and 1.1350 at closing. The spot exchange rate at closing is 1.1320. How many contracts are needed, in which direction, and what is the net exchange rate?</div></div><details><summary>Solution step by step</summary>
<ol class="steps"><li><b>What is asked?</b><p>The company is going to <i>buy</i>, and is afraid of the euro becoming more expensive, so it is a long hedge.</p>$$N = \frac{500{,}000}{125{,}000} = 4\ \text{long contracts}$$</li>
<li><b>Which formula?</b><p>The closing is before maturity, so there is a basis. The net price is $F_0 + b_t$.</p>$$b_t = 1.1320 - 1.1350 = -0.0030$$</li>
<li><b>Substitution and check</b>$$1.1000 + (-0.0030) = 1.0970$$<p>The longer way: from the $500{,}000 \cdot 1.1320 = 566{,}000$ dollars paid on the market we subtract the futures profit of $500{,}000 \cdot 0.0350 = 17{,}500$ dollars. $548{,}500$ dollars remain, which divided by 500,000 is again $1.0970$.</p></li>
<li><b>Interpretation</b><p>The negative basis is favourable for the <i>buyer</i>: the importer got euros even more cheaply than the 1.1000 to be locked in. Without hedging it would have paid 1.1320.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">F2</span><div><b>Short hedge with a basis.</b> A farmer sells 100,000 bushels of wheat in June, and hedges with July futures (one contract is 5000 bushels). The futures is 6.10 dollars at opening and 5.70 at closing. The local spot price at closing is 5.62. What is the total net revenue?</div></div><details><summary>Solution step by step</summary>
<ol class="steps"><li><b>What is asked?</b><p>A sale, fear of a fall in the price: $100{,}000 / 5000 = 20$ short contracts.</p></li>
<li><b>The two legs</b>$$\underbrace{100{,}000\cdot 5.62}_{\text{market: }562{,}000} + \underbrace{100{,}000\cdot(6.10 - 5.70)}_{\text{futures: }40{,}000} = 602{,}000\ \$$$</li>
<li><b>Check with the basis</b>$$b_t = 5.62 - 5.70 = -0.08, \qquad 6.10 - 0.08 = 6.02\ \$/\text{bushel}$$</li>
<li><b>Interpretation</b><p>The price fell, and the hedge made up for this almost completely. The negative basis is unfavourable for the <i>seller</i>: the farmer received 8 cents less per bushel than the initial futures price. Compare it with problem F1, where a basis of the same sign helped.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">F3</span><div><b>Cross hedge.</b> An airline buys 2.1 million gallons of jet fuel in one month. It hedges with heating oil futures, one contract is 42,000 gallons. The standard deviation of the monthly price changes is 0.040 dollars per gallon for the jet fuel and 0.044 for the futures, and the correlation is 0.88. How many contracts are needed, and how much risk remains?</div></div><details><summary>Solution step by step</summary>
<ol class="steps"><li><b>What is asked?</b><p>It is going to be a purchase, so long. The underlying is different, so the optimal ratio is needed. The data are standard deviations of <i>price changes</i>, so we use the formula with quantities.</p></li>
<li><b>Hedge ratio</b>$$h^{*} = 0.88\cdot\frac{0.040}{0.044} = 0.80$$</li>
<li><b>Number of contracts</b>$$N^{*} = \frac{0.80\cdot 2{,}100{,}000}{42{,}000} = 40\ \text{long contracts}$$</li>
<li><b>The remaining risk</b><p>Effectiveness: $0.88^2 = 0.774$, that is, 77.4% of the variance disappears. The standard deviation decreases less than this, because the square root has to be taken:</p>$$0.040\cdot\sqrt{1 - 0.774} = 0.0190\ \$/\text{gallon}$$<p>For the whole quantity the standard deviation decreases from 84,000 dollars to about 39,900 dollars.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">F4</span><div><b>Tailing the hedge.</b> The previous airline now calculates with daily data. The price of the jet fuel is 2.50 and that of the futures 2.40 dollars per gallon. The standard deviations of the daily returns are 1.8% and 1.9%, and their correlation 0.87. What is the adjusted number of contracts?</div></div><details><summary>Solution step by step</summary>
<ol class="steps"><li><b>Which formula?</b><p>The data are <i>daily percentage</i> standard deviations, so we have to calculate with values.</p></li>
<li><b>Values</b>$$V_A = 2.50\cdot 2{,}100{,}000 = 5{,}250{,}000, \qquad V_F = 2.40\cdot 42{,}000 = 100{,}800$$</li>
<li><b>Ratio and number of contracts</b>$$\hat h = 0.87\cdot\frac{0.018}{0.019} = 0.8242, \qquad N^{*} = 0.8242\cdot\frac{5{,}250{,}000}{100{,}800} = 42.93 \approx 43$$</li>
<li><b>Interpretation</b><p>The number of contracts differs from the 40 obtained in F3, because we estimated from different data (daily, not monthly), and the price levels matter too. The order of magnitude of the two methods is the same; in the exam the data given decide which is needed.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">F5</span><div><b>Changing beta.</b> The beta of a portfolio of 12 million dollars is 1.3. The index futures stands at 5000 points, and the multiplier is 50 dollars. How many contracts are needed a) for a full hedge, b) for reducing beta to 0.6, c) for increasing it to 1.6?</div></div><details><summary>Solution step by step</summary>
<ol class="steps"><li><b>The value of one contract</b>$$V_F = 50\cdot 5000 = 250{,}000, \qquad \frac{V_A}{V_F} = \frac{12{,}000{,}000}{250{,}000} = 48$$</li>
<li><b>a) Full hedge</b>$$1.3\cdot 48 = 62.4 \approx 62\ \text{short}$$</li>
<li><b>b) and c)</b>$$(1.3 - 0.6)\cdot 48 = 33.6 \approx 34\ \text{short}, \qquad (1.6 - 1.3)\cdot 48 = 14.4 \approx 14\ \text{long}$$</li>
<li><b>Interpretation</b><p>One contract moves the beta of the portfolio by $1/48 \approx 0.021$. We have to sell if we want to reduce the market exposure, and buy if we want to increase it.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">F6</span><div><b>Rolled hedge.</b> A producer sells 20,000 barrels of oil in 18 months. It hedges with three successive contracts (opening → closing): 74.00 → 70.50; 71.20 → 66.00; 66.90 → 68.40 dollars. The spot price at the sale is 67.90. What is the net price, and what does it consist of?</div></div><details><summary>Solution step by step</summary>
<ol class="steps"><li><b>Number of contracts and direction</b><p>A sale: 20 short contracts (1000 barrels each), the same number in every stage.</p></li>
<li><b>The result of the futures per barrel</b>$$(74.00 - 70.50) + (71.20 - 66.00) + (66.90 - 68.40) = 3.50 + 5.20 - 1.50 = 7.20$$</li>
<li><b>Net price</b>$$67.90 + 7.20 = 75.10\ \$/\text{barrel}, \qquad 20{,}000\cdot 75.10 = 1{,}502{,}000\ \$$$</li>
<li><b>What does it consist of?</b>$$\underbrace{74.00}_{\text{first futures}} + \underbrace{0.70 + 0.90}_{\text{two rollings}} - \underbrace{0.50}_{\text{closing basis}} = 75.10$$<p>At both rollings the new contract was more expensive than the old one (contango), and this favoured the short party. This, however, could not be known when the hedge was opened.</p></li></ol></details></div>
</div>
</section>

<section class="sec" id="fh-teszt">
<h2><span class="num">9</span>Test in FRM style</h2>
<p>The FRM exam is multiple choice, with four options. Click on the answer you think is correct, and the explanation appears immediately. <span class="small">(Own questions, not official exam questions.)</span></p>
<p class="mcq-score" id="fh-score" aria-live="polite"></p>
<div class="mcq-list">
<div class="mcq" data-ok="1"><p>A bakery is afraid of wheat becoming more expensive, so it enters into a long hedge. At closing the basis is larger than expected. What is the effect of this?</p><button>The net cost is lower than expected.</button><button>The net cost is higher than expected.</button><button>The basis does not affect the buyer.</button><button>The futures account certainly makes a loss.</button><div class="ans">The net cost is $F_0 + b_t$, so a larger basis is bad for the buyer. This by itself says nothing about the result of the futures.</div></div>
<div class="mcq" data-ok="2"><p>The standard deviation of the spot price change is 0.60, that of the futures 0.50, and the correlation 0.75. The optimal hedge ratio:</p><button>0.56</button><button>0.63</button><button>0.90</button><button>1.20</button><div class="ans">$h^{*} = 0.75\cdot 0.60/0.50 = 0.90$. 0.63 comes from the reversed ratio of standard deviations, 1.20 from leaving out the correlation, and 0.56 is the effectiveness ($0.75^2$).</div></div>
<div class="mcq" data-ok="0"><p>In the previous problem what proportion of the variance does the optimal hedge remove?</p><button>56%</button><button>75%</button><button>87%</button><button>90%</button><div class="ans">The effectiveness is $\rho^2 = 0.75^2 = 0.5625$.</div></div>
<div class="mcq" data-ok="3"><p>A company sells corn in the middle of October. March, May, July, September and December contracts are available. Which should it choose?</p><button>Szeptemberi</button><button>March</button><button>July</button><button>Decemberi</button><div class="ans">The earliest delivery month after the end of the hedge is December. The September contract will have expired by then.</div></div>
<div class="mcq" data-ok="1"><p>The beta of a portfolio of 8 million dollars is 0.9. The investor would like a beta of 1.4. The value of one index contract is 200,000 dollars. What should the investor do?</p><button>sell 20 contracts</button><button>buy 20 contracts</button><button>sell 36 contracts</button><button>buy 56 contracts</button><div class="ans">$(1.4 - 0.9)\cdot 8{,}000{,}000/200{,}000 = 0.5\cdot 40 = 20$. Beta has to be increased, so long.</div></div>
<div class="mcq" data-ok="2"><p>Which statement is true for a fully hedged ($\beta = 0$), well-diversified equity portfolio?</p><button>Its expected return is zero.</button><button>Its expected return is the market return.</button><button>Its expected return is roughly the risk-free return.</button><button>Its return is certainly negative because of the margin.</button><div class="ans">Without market risk there is no premium either, but the capital invested earns the risk-free return.</div></div>
<div class="mcq" data-ok="0"><p>A company hedges its long-term fixed-price <i>sales</i> with rolled <i>long</i> futures. When does it get into liquidity trouble?</p><button>If the price falls quickly and by a lot.</button><button>If the price rises quickly and by a lot.</button><button>If the price does not change.</button><button>This cannot happen with futures.</button><div class="ans">When the price falls, the long futures takes away cash immediately, while the profit of the fixed-price sale comes in only at the later deliveries. This happened to Metallgesellschaft.</div></div>
<div class="mcq" data-ok="3"><p>In which situation does hedging the raw material with long futures <b>not</b> reduce the risk?</p><button>The selling price is fixed for 5 years.</button><button>The selling price is independent of the raw material.</button><button>The company made an offer for a fixed-price job, and won it.</button><button>The selling price follows the price of the raw material completely.</button><div class="ans">With a full pass-through the margin is stable by itself, and the futures brings in a new risk. In the other cases the cost changes but the revenue does not, so there is something to hedge.</div></div>
</div>
</section>

<section class="sec" id="fh-ossz">
<h2><span class="num">10</span>Summary before the exam</h2>
<h3>Which formula when?</h3>
<table class="t"><tr><th>Given in the problem</th><th>Formula</th><th>Watch out for</th></tr>
<tr><td>opening and closing futures, closing spot</td><td>$F_0 + b_t$</td><td>the same formula for the seller and the buyer</td></tr>
<tr><td>standard deviations of price changes, correlation</td><td>$h^{*} = \rho\,\sigma_S/\sigma_F$, then $h^{*} Q_A/Q_F$</td><td>ratio of quantities</td></tr>
<tr><td>standard deviations of daily returns, prices</td><td>$\hat h = \hat\rho\,\hat\sigma_S/\hat\sigma_F$, then $\hat h\, V_A/V_F$</td><td>ratio of values</td></tr>
<tr><td>beta of the portfolio, index futures</td><td>$(\beta - \beta^{*})\,V_A/V_F$</td><td>positive: short, negative: long</td></tr>
<tr><td>hedge effectiveness</td><td>$\rho^2$</td><td>for the variance, not the standard deviation</td></tr></table>
<h3>Common mistakes</h3>
<div class="compare">
  <div><b>✗ “With the hedge I lock in today's spot price.”</b><p class="ok">✓ Today's futures price, plus the basis at closing.</p></div>
  <div><b>✗ “A positive basis is good.”</b><p class="ok">✓ Good for the seller, bad for the buyer.</p></div>
  <div><b>✗ “ρ = 0.9, so 90% of the risk disappears.”</b><p class="ok">✓ 81% of the variance disappears, and the standard deviation decreases only by 56%.</p></div>
  <div><b>✗ “The hedge ratio is at most 1.”</b><p class="ok">✓ It can be larger too, if the asset hedged moves more violently than the futures.</p></div>
</div>
<h3>Angol szakszavak</h3>
<table class="t"><tr><th>Angolul</th><th>Magyarul</th><th>In one sentence</th></tr>
<tr><td>short / long hedge</td><td>hedging a sale / a purchase</td><td>protecting a later sale or a later purchase</td></tr>
<tr><td>basis risk</td><td>risk of the closing difference</td><td>the uncertainty of the spot–futures difference at closing</td></tr>
<tr><td>cross hedging</td><td>hedging with a substitute</td><td>hedging with futures on a different underlying</td></tr>
<tr><td>hedge ratio</td><td>size of the hedge</td><td>quantity of futures per unit of the exposure</td></tr>
<tr><td>hedge effectiveness</td><td>quality of the hedge</td><td>the proportion of the variance removed</td></tr>
<tr><td>tailing the hedge</td><td>adjustment for daily settlement</td><td>number of contracts proportional to values</td></tr>
<tr><td>stack and roll</td><td>successive short contracts</td><td>long exposure with short-maturity contracts</td></tr></table>
<h3>What do you have to know? <span class="small">(the learning objectives of the chapter)</span></h3>
<table class="t"><tr><th>Objective</th><th>Where to find it</th></tr>
<tr><td>Distinguishing short and long hedges, calculating their result</td><td><a href="#fh-irany">part 1</a>, E1, F1, F2</td></tr>
<tr><td>Arguments for and against hedging, its effect on profitability</td><td><a href="#fh-miert">part 2</a>, E2, E3, E5</td></tr>
<tr><td>Calculating the basis, the sources of basis risk</td><td><a href="#fh-bazis">part 3</a>, E4, F1, F2</td></tr>
<tr><td>Cross hedging, hedge ratio, effectiveness</td><td><a href="#fh-arany">part 4</a>, E6, F3</td></tr>
<tr><td>Number of contracts and tailing the hedge</td><td><a href="#fh-arany">part 4</a>, E7, F4</td></tr>
<tr><td>Changing the beta of a portfolio</td><td><a href="#fh-index">part 5</a>, F5</td></tr>
<tr><td>Stack and roll and its risks</td><td><a href="#fh-roll">part 6</a>, E8, F6</td></tr></table>
</section>
`;

  // gombsor egy ábra vezérlői elé; a választott gomb kiemelve
  function modeButtons(f, items, onPick) {
    const box = document.createElement('div'); box.className = 'controls';
    items.forEach(([k, l], i) => { const b = document.createElement('button'); b.className = 'btn' + (i ? '' : ' on'); b.textContent = l;
      b.addEventListener('click', () => { box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); onPick(k); }); box.appendChild(b); });
    f.ctr.before(box);
  }

  // ---------- 1. Short / long hedge ----------
  function vizDir(root) {
    const f = frame(root, 'The hedged and the unhedged price as a function of the market price at closing', 'A simplification: at closing the futures price equals the spot price (the basis is zero). With the hedged proportion you can set for what part of the exposure you enter into futures.');
    let mode = 'short';
    modeButtons(f, [['short', 'Oil producer (short hedge)'], ['long', 'Oil buyer (long hedge)']], k => { mode = k; upd(); });
    const F0 = slider(f.ctr, { label: 'Futures price at opening F₀', min: 50, max: 95, step: 1, value: 72, format: v => n0(v) + ' $' }, upd);
    const S = slider(f.ctr, { label: 'Market price at closing', min: 40, max: 105, step: 1, value: 60, format: v => n0(v) + ' $' }, upd);
    const h = slider(f.ctr, { label: 'Hedged proportion', min: 0, max: 1.5, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      const sh = mode === 'short', net = s => s + h.value * (F0.value - s), fut = (sh ? 1 : -1) * h.value * (F0.value - S.value), xs = linspace(40, 105, 65);
      draw(f.plot, { height: 340, x: { domain: [40, 105], label: 'Market price at closing ($/barrel)', format: n0 }, y: { domain: [40, 105], label: sh ? 'Net price received ($)' : 'Net price paid ($)', format: n0 },
        legend: [{ label: 'Without hedging', color: MUTED }, { label: 'With hedging', color: C1 }],
        series: [{ type: 'line', data: xs.map(x => [x, x]), color: MUTED, dash: '6 4', name: 'Without hedging' }, { type: 'line', data: xs.map(x => [x, net(x)]), color: C1, width: 3, name: 'With hedging' },
          { type: 'points', data: [[S.value, net(S.value)]], color: C1, r: 7, name: 'Hedged price' }],
        labels: [{ x: S.value, y: net(S.value), text: `net: ${n2(net(S.value))} $`, bold: true }] });
      const diff = net(S.value) - S.value, good = sh ? diff : -diff;
      f.out.innerHTML = `<span>Futures result: <b>${sg(fut, n2)} $</b></span><span>Net price: <b>${n2(net(S.value))} $</b></span><span>${Math.abs(good) < 1e-9 ? 'The hedge now does not change the result.' : good > 0 ? 'The hedge now <b>helped</b>.' : 'In hindsight it would have been better not to hedge.'}</span>`;
      explain(f.calc, null, [
        [sh ? 'The producer sells the oil on the market at the price prevailing then:' : 'The buyer buys the oil on the market at the price prevailing then:', String.raw`S_t = ${F(S.value)}`],
        [sh ? `The short futures gains when the price falls. There are ${n2(h.value)} units of futures per barrel behind it:` : `The long futures gains when the price rises. There are ${n2(h.value)} units of futures per barrel behind it:`,
          sh ? String.raw`${F(h.value)}\cdot(F_0 - F_t) = ${F(h.value)}\cdot(${F(F0.value)} - ${F(S.value)}) = ${F(fut)}` : String.raw`${F(h.value)}\cdot(F_t - F_0) = ${F(h.value)}\cdot(${F(S.value)} - ${F(F0.value)}) = ${F(fut)}`],
        [sh ? 'The sum of the two is the price actually received:' : 'The profit of the futures reduces (its loss increases) the cost:', String.raw`${F(S.value)} ${sh ? '+' : '-'} ${FP(fut)} = ${F(net(S.value))}`],
        [Math.abs(h.value - 1) < 1e-9 ? 'With a full hedge the line is horizontal: whatever happens on the market, the result is the initial futures price.'
          : h.value < 1 ? 'With a partial hedge the line is flatter but not horizontal: a part of the risk remains, and in exchange some of a favourable price movement is kept too.'
          : 'With overhedging the slope of the line reverses: the company is now afraid of a price movement in the opposite direction. The superfluous part is speculation.', null],
      ]);
    }
    upd();
  }

  // ---------- 2. Áthárítás és valódi kitettség ----------
  function vizPass(root) {
    const f = frame(root, 'The margin of the jewellery manufacturer as a function of the gold price', 'The initial gold price is 2400 dollars and the initial margin 300 dollars per ounce.');
    const th = slider(f.ctr, { label: 'Pass-through θ', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Hedge ratio h (long futures)', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const G = slider(f.ctr, { label: 'Gold price later', min: 2000, max: 2800, step: 20, value: 2200, format: v => gh(v) + ' $' }, upd);
    function upd() {
      const un = g => 300 + (th.value - 1) * (g - 2400), he = g => 300 + (th.value - 1 + h.value) * (g - 2400), xs = linspace(2000, 2800, 40);
      const eU = Math.abs(th.value - 1), eH = Math.abs(th.value - 1 + h.value), d = G.value - 2400;
      draw(f.plot, { height: 330, x: { domain: [2000, 2800], label: 'Gold price later ($/ounce)', format: gh, ticks: 6 }, y: { domain: [-150, 750], label: 'Margin ($/ounce)', format: n0 },
        legend: [{ label: 'Without hedging', color: C2 }, { label: 'With hedging', color: C1 }],
        series: [{ type: 'hline', value: 0 }, { type: 'line', data: xs.map(x => [x, un(x)]), color: C2, width: 2.5, name: 'Without hedging' }, { type: 'line', data: xs.map(x => [x, he(x)]), color: C1, width: 3, dash: '8 5', name: 'With hedging' },
          { type: 'points', data: [[G.value, he(G.value)]], color: C1, r: 6, name: 'With hedging' }, { type: 'points', data: [[G.value, un(G.value)]], color: C2, r: 5, name: 'Without hedging' }] });
      f.out.innerHTML = `<span>Margin without hedging: <b>${n0(un(G.value))} $</b></span><span>with hedging: <b>${n0(he(G.value))} $</b></span><span>${Math.abs(eH - eU) < 1e-9 ? 'The risk did not change.' : eH > eU ? '⚠ The “hedge” <b>increased</b> the risk.' : 'The hedge reduced the risk.'}</span>`;
      explain(f.calc, null, [
        [`The gold price ${d === 0 ? 'does not change' : 'changes by ' + sg(d, gh) + ' dollars'}. The cost of the purchase moves by the same amount, and the price of the jewellery by ${p0(th.value)} of this:`, String.raw`\text{change of revenue: } ${F(th.value)}\cdot ${FP(d, 0)} = ${F(th.value * d, 0)}, \qquad \text{change of cost: } ${F(d, 0)}`],
        ['So without hedging the margin is:', String.raw`300 + ${FP(th.value * d, 0)} - ${FP(d, 0)} = ${F(un(G.value), 0)}`],
        ['The result of the long futures is added to this:', String.raw`${F(h.value)}\cdot ${FP(d, 0)} = ${F(h.value * d, 0)} \;\Rightarrow\; ${F(un(G.value), 0)} + ${FP(h.value * d, 0)} = ${F(he(G.value), 0)}`],
        [`The risk-free ratio is the part not passed on:`, String.raw`h = 1 - \theta = 1 - ${F(th.value)} = ${F(1 - th.value)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Báziskockázat ----------
  function vizBasis(root) {
    const f = frame(root, 'Convergence and basis risk on a simulated hedge', 'A producer holds a short hedge. The futures expires in 6 months. The green line is the price of the company\'s own product, which can differ from the underlying of the futures.');
    let seed = 11;
    const T = 126;
    const tc = slider(f.ctr, { label: 'Date of closing', min: 0.5, max: 6, step: 0.5, value: 4, format: v => n1(v) + ' months' }, upd);
    const k = slider(f.ctr, { label: 'Initial futures − spot', min: -6, max: 6, step: 0.5, value: 3, format: v => sg(v, n1) + ' $' }, upd);
    const q = slider(f.ctr, { label: 'Risk of the different product', min: 0, max: 4, step: 0.25, value: 1, format: v => n2(v) + ' $' }, upd);
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'New price path'; b.addEventListener('click', () => { seed += 17; upd(); }); f.ctr.appendChild(b);
    function sim(r, upto) { // S*: alaptermék, S: a cég terméke, Fu: futures; a carry-tag lejáratra nullára fogy
      const X = [80], S = [80], Fu = [80 + k.value]; let e = 0, u = 0;
      for (let i = 1; i <= upto; i++) { X.push(X[i - 1] * Math.exp(0.02 * normal(r) - 0.0002)); e = 0.95 * e + 0.31225 * normal(r); u = 0.97 * u + 0.24310 * normal(r);
        const left = (T - i) / T; Fu.push(X[i] + (k.value + 1.2 * e) * left); S.push(X[i] + q.value * u); }
      return { X, S, Fu };
    }
    function upd() {
      const w = rng(seed * 7919 + 13); for (let i = 0; i < 5; i++) w();
      const p = sim(w, T), c = Math.round(tc.value * 21), F0 = p.Fu[0], St = p.S[c], Ft = p.Fu[c], bt = St - Ft, net = F0 + bt;
      const r2 = rng(4242), A = [], B = [];
      for (let m = 0; m < 1500; m++) { const z = sim(r2, c); A.push(z.S[c]); B.push(z.Fu[0] + z.S[c] - z.Fu[c]); }
      const sd = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / a.length); };
      const sA = sd(A), sB = sd(B), all = p.S.concat(p.Fu), mk = a => a.map((v, i) => [i / 21, v]);
      draw(f.plot, { height: 360, x: { domain: [0, 6], label: 'Month', format: n0, ticks: 6 }, y: { domain: [Math.floor(Math.min(...all) - 2), Math.ceil(Math.max(...all) + 2)], label: 'Price ($)', format: n0 },
        legend: [{ label: 'Futures price', color: C1 }, { label: 'Price of the company\'s product', color: C3 }],
        series: [{ type: 'line', data: mk(p.Fu), color: C1, name: 'Futures' }, { type: 'line', data: mk(p.S), color: C3, name: 'The company\'s product' }, { type: 'vline', value: c / 21, color: C4 },
          { type: 'segment', from: [c / 21, Ft], to: [c / 21, St], color: C2, width: 5 }, { type: 'points', data: [[c / 21, Ft]], color: C1, r: 5.5, name: 'Closing, futures' }, { type: 'points', data: [[c / 21, St]], color: C3, r: 5.5, name: 'Closing, spot' }] });
      f.out.innerHTML = `<span>Basis at closing: <b>${sg(bt, n2)} $</b></span><span>Net price: <b>${n2(net)} $</b></span><span>Standard deviation on 1500 paths: without hedging <b>${n2(sA)} $</b>, with hedging <b>${n2(sB)} $</b></span>`;
      explain(f.calc, null, [
        ['The company sells the futures at the opening and buys it back at the closing. The two prices can be read off the path:', String.raw`F_0 = ${F(F0)}, \qquad F_t = ${F(Ft)}, \qquad S_t = ${F(St)}`],
        ['The basis at closing is the price of the own product minus the futures price (the pink section on the chart):', String.raw`b_t = ${F(St)} - ${F(Ft)} = ${F(bt)}`],
        ['The net selling price is the same calculated in two ways:', String.raw`S_t + (F_0 - F_t) = ${F(St)} + ${FP(F0 - Ft)} = ${F(net)} \qquad F_0 + b_t = ${F(F0)} + ${FP(bt)} = ${F(net)}`],
        [`Repeating the same on 1500 random price paths shows the benefit of hedging: the standard deviation decreases from ${n2(sA)} dollars to ${n2(sB)} dollars. ${tc.value >= 6 && q.value === 0 ? 'Closed at maturity, with an identical product the basis is exactly zero, so no risk remains.' : 'What remained is the basis risk. Try closing at 6 months with a zero product difference: it disappears completely.'}`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. Optimális fedezeti arány ----------
  function vizRatio(root) {
    const f = frame(root, 'Regression and variance parabola: the same optimum', 'Default setting: the airline of the worked problem F3 (in cents per gallon). On the left chart 60 simulated months, on the right the standard deviation of the hedged position.');
    const rho = slider(f.ctr, { label: 'Correlation ρ', min: 0, max: 1, step: 0.01, value: 0.88, format: n2 }, upd);
    const sS = slider(f.ctr, { label: 'Std. dev. of the jet fuel', min: 1, max: 8, step: 0.1, value: 4, format: v => n1(v) + ' cents' }, upd);
    const sF = slider(f.ctr, { label: 'Std. dev. of the futures', min: 1, max: 8, step: 0.1, value: 4.4, format: v => n1(v) + ' cents' }, upd);
    const h = slider(f.ctr, { label: 'Ratio chosen h', min: 0, max: 2, step: 0.05, value: 1, format: n2 }, upd);
    const Q = slider(f.ctr, { label: 'Exposure', min: 0.42, max: 8.4, step: 0.42, value: 2.1, format: v => n2(v) + ' M gallon' }, upd);
    f.plot.className = 'plot twin'; const a = document.createElement('div'), b = document.createElement('div'); a.style.minWidth = b.style.minWidth = '0'; f.plot.append(a, b);
    // mintára pontosan standardizált, egymásra merőleges zajok: a minta statisztikái egyeznek a csúszkákkal
    const r = rng(77), n = 60; let z = Array.from({ length: n }, () => normal(r)), e = Array.from({ length: n }, () => normal(r));
    const std = v => { const m = v.reduce((x, y) => x + y, 0) / n, w = v.map(x => x - m), s = Math.sqrt(w.reduce((x, y) => x + y * y, 0) / n); return w.map(x => x / s); };
    z = std(z); e = std(e); const pr = z.reduce((x, y, i) => x + y * e[i], 0) / n; e = std(e.map((v, i) => v - pr * z[i]));
    function upd() {
      const R = rho.value, hs = R * sS.value / sF.value, sd = x => Math.sqrt(Math.max(0, sS.value ** 2 - 2 * x * R * sS.value * sF.value + x * x * sF.value ** 2));
      const dF = z.map(v => v * sF.value), dS = z.map((v, i) => sS.value * (R * v + Math.sqrt(1 - R * R) * e[i])), L = Math.max(...dF.map(Math.abs)) * 1.05, LS = Math.max(...dS.map(Math.abs)) * 1.05;
      draw(a, { width: 400, height: 340, x: { domain: [-L, L], label: 'Futures price change (cents)', format: n0, ticks: 5 }, y: { domain: [-LS, LS], label: 'Jet fuel price change (cents)', format: n0 },
        legend: [{ label: 'Months', color: C1, point: true }, { label: 'Regression (slope = h*)', color: C2 }],
        series: [{ type: 'points', data: dF.map((v, i) => [v, dS[i]]), color: C1, r: 3.5, ring: false, opacity: .8, name: 'One month' }, { type: 'line', data: [[-L, -L * hs], [L, L * hs]], color: C2, width: 2.5, hover: false }] });
      const xm = Math.max(2, hs * 1.3), xs = linspace(0, xm, 80);
      draw(b, { width: 400, height: 340, x: { domain: [0, xm], label: 'Hedge ratio h', format: n1, ticks: 5 }, y: { domain: [0, Math.max(...xs.map(sd)) * 1.05], label: 'Remaining std. dev. (cents)', format: n1 },
        legend: [{ label: 'Hedged std. dev.', color: C1 }, { label: 'Optimum', color: C3, point: true }, { label: 'Chosen h', color: C4, point: true }],
        series: [{ type: 'line', data: xs.map(x => [x, sd(x)]), color: C1, width: 2.5, name: 'Hedged std. dev.' }, { type: 'hline', value: sS.value }, { type: 'points', data: [[h.value, sd(h.value)]], color: C4, r: 6, name: 'Chosen' }, { type: 'points', data: [[hs, sd(hs)]], color: C3, r: 6, name: 'Optimum' }] });
      const N = hs * Q.value * 1e6 / 42000, eff = 1 - sd(h.value) ** 2 / sS.value ** 2;
      f.out.innerHTML = `<span>Optimal ratio: <b>${n3(hs)}</b></span><span>Contracts: <b>${n0(N)}</b></span><span>Variance removed at the optimum: <b>${p1(R * R)}</b></span><span>at the ratio chosen: <b>${p1(eff)}</b></span>`;
      explain(f.calc, null, [
        ['The optimal ratio is the product of the correlation and the ratio of the standard deviations, that is, the slope of the line on the left:', String.raw`h^{*} = ${F(R)}\cdot\frac{${F(sS.value, 1)}}{${F(sF.value, 1)}} = ${F(hs, 3)}`],
        ['For the number of contracts we divide the quantity to be hedged by the size of one contract (42,000 gallons), and round:', String.raw`N^{*} = \frac{${F(hs, 3)}\cdot ${gt(Q.value * 1e6)}}{42{,}000} = ${F(N)} \approx ${F(N, 0)}`],
        ['This much standard deviation remains at the optimum (the lowest point of the curve on the right):', String.raw`${F(sS.value, 1)}\cdot\sqrt{1 - ${F(R)}^2} = ${F(sd(hs))}\ \text{cents}`],
        [`With the chosen h = ${n2(h.value)} the remaining standard deviation is:`, String.raw`\sqrt{${F(sS.value, 1)}^2 - 2\cdot ${F(h.value)}\cdot ${F(R)}\cdot ${F(sS.value, 1)}\cdot ${F(sF.value, 1)} + ${F(h.value)}^2\cdot ${F(sF.value, 1)}^2} = ${F(sd(h.value))}`],
        [eff < -1e-9 ? 'At the ratio chosen the standard deviation is larger than without hedging (it is above the dashed line): so many futures already do harm.' : 'The dashed line is the standard deviation without hedging. The curve is flat near the optimum, so a rounding of one or two contracts hardly matters.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Béta módosítása ----------
  function vizBeta(root) {
    const f = frame(root, 'The value of the portfolio in six months, with and without futures', 'A well-diversified portfolio of 12 million dollars, index futures at 5000 points, multiplier 50 dollars. The risk-free rate is 4%, the dividend yield 1.5% a year. The return of the portfolio is given by the CAPM.');
    const be = slider(f.ctr, { label: 'Present beta', min: 0.3, max: 2, step: 0.05, value: 1.3, format: n2 }, upd);
    const bt = slider(f.ctr, { label: 'Desired beta β*', min: 0, max: 2.5, step: 0.05, value: 0, format: n2 }, upd);
    const I = slider(f.ctr, { label: 'Index in six months', min: 3500, max: 6500, step: 50, value: 4400, format: gh }, upd);
    const VA = 12, VF = 0.25, F0 = 5000, S0 = F0 / (1 + (0.04 - 0.015) * 0.5);
    function upd() {
      const raw = (be.value - bt.value) * VA / VF, N = Math.round(raw), rm = i => i / S0 - 1 + 0.0075, rp = i => 0.02 + be.value * (rm(i) - 0.02);
      const un = i => VA * (1 + rp(i)), fut = i => N * 50 * (F0 - i) / 1e6, he = i => un(i) + fut(i), xs = linspace(3500, 6500, 60), i = I.value;
      const all = xs.flatMap(x => [un(x), he(x)]);
      draw(f.plot, { height: 340, x: { domain: [3500, 6500], label: 'Index in six months', format: gh, ticks: 6 }, y: { domain: [Math.floor(Math.min(...all)), Math.ceil(Math.max(...all))], label: 'Value (million $)', format: n0 },
        legend: [{ label: 'Shares only', color: MUTED }, { label: 'Shares + futures', color: C1 }],
        series: [{ type: 'line', data: xs.map(x => [x, un(x)]), color: MUTED, dash: '6 4', name: 'Shares only' }, { type: 'line', data: xs.map(x => [x, he(x)]), color: C1, width: 3, name: 'With futures' }, { type: 'points', data: [[i, he(i)]], color: C1, r: 7, name: 'Futuresszel' }],
        labels: [{ x: i, y: he(i), text: n2(he(i)) + ' M$', bold: true }] });
      f.out.innerHTML = `<span>Trade: <b>${N === 0 ? 'not needed' : Math.abs(N) + ' contracts ' + (N > 0 ? 'short' : 'long')}</b></span><span>Shares only: <b>${n2(un(i))} M$</b></span><span>With futures: <b>${n2(he(i))} M$</b></span>`;
      explain(f.calc, null, [
        ['The value of one contract and the number of contracts needed (positive: short, negative: long):', String.raw`V_F = 50\cdot 5000 = 250{,}000, \qquad (${F(be.value)} - ${F(bt.value)})\cdot\frac{12{,}000{,}000}{250{,}000} = ${F(raw, 1)} \approx ${F(N, 0)}`],
        ['The futures price is higher than today\'s index by the difference of the interest and the dividend, and from this today\'s index is:', String.raw`\frac{5000}{1 + (0.04 - 0.015)\cdot 0.5} = ${F(S0, 1)}`],
        ['The half-year return of the market is the sum of the index change and the half-year dividend:', String.raw`r_M = \frac{${i}}{${F(S0, 1)}} - 1 + 0.0075 = ${Pc(rm(i))}`],
        ['The return of the portfolio according to the CAPM, with a half-year risk-free return of 2%:', String.raw`0.02 + ${F(be.value)}\cdot(${F(rm(i), 4)} - 0.02) = ${Pc(rp(i))} \;\Rightarrow\; ${F(un(i))}\ \text{M\$}`],
        ['Finally we add the result of the futures (the short gains when the index falls):', String.raw`${F(N, 0)}\cdot 50\cdot(5000 - ${i}) = ${gt(N * 50 * (F0 - i))}\ \$ \;\Rightarrow\; ${F(he(i))}\ \text{M\$}`],
        [bt.value === 0 ? 'With a full hedge the value stays around 12.24 million dollars at every index level, which is 12 million plus the half-year risk-free return. The small deviation comes from rounding the number of contracts and from the fact that the futures starts from 5000 and the index from a lower level.'
          : 'The slope of the blue line corresponds to the beta desired: the smaller β* is, the flatter it is.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Gördített fedezet készpénzigénye ----------
  function vizMG(root) {
    const f = frame(root, 'A ten-year fixed-price delivery with rolled long futures: the accumulated cash', 'Simplified, invented numbers: 1 million barrels a month, for 120 months, at a fixed selling price of 21 dollars. Today\'s oil price is 20 dollars. The price changes in the first six months, and is constant afterwards. The futures always hedges the full remaining quantity.');
    const D = slider(f.ctr, { label: 'Price change in half a year', min: -8, max: 8, step: 0.5, value: -5, format: v => sg(v, n1) + ' $' }, upd);
    const c = slider(f.ctr, { label: 'Cost of rolling per month', min: -0.05, max: 0.05, step: 0.005, value: 0, format: v => sg(v, n3) + ' $/barrel' }, upd);
    const M = 120;
    function upd() {
      const P = t => 20 + D.value * Math.min(t, 6) / 6, fu = [[0, 0]], de = [[0, 0]], ne = [[0, 0]]; let a = 0, b = 0;
      for (let t = 1; t <= M; t++) { a += (M - t + 1) * (P(t) - P(t - 1)) - c.value * (M - t); b += 21 - P(t); fu.push([t, a]); de.push([t, b]); ne.push([t, a + b]); }
      const mn = ne.reduce((x, y) => y[1] < x[1] ? y : x), fin = ne[M][1], all = fu.concat(de, ne).map(x => x[1]), roll = c.value * M * (M - 1) / 2;
      draw(f.plot, { height: 360, x: { domain: [0, 120], label: 'Months elapsed', format: n0, ticks: 6 }, y: { domain: [Math.min(...all) * 1.08 - 5, Math.max(...all) * 1.08 + 5], label: 'Accumulated cash (million $)', format: gh },
        legend: [{ label: 'Futures', color: C2 }, { label: 'Profit of the deliveries', color: C3 }, { label: 'Combined', color: C1 }],
        series: [{ type: 'hline', value: 0 }, { type: 'line', data: fu, color: C2, name: 'Futures' }, { type: 'line', data: de, color: C3, name: 'Deliveries' }, { type: 'line', data: ne, color: C1, width: 3, name: 'Combined' }, { type: 'points', data: [mn], color: C4, r: 6, name: 'Largest shortfall' }] });
      f.out.innerHTML = `<span>Largest cash shortfall: <b>${gh(Math.max(0, -mn[1]))} M$</b>${mn[1] < 0 ? ` (month ${mn[0]})` : ''}</span><span>Final result after 10 years: <b>${gh(fin)} M$</b></span>`;
      const a6 = fu[6][1];
      explain(f.calc, null, [
        [`The price moves ${sg(D.value / 6, n2)} dollars a month in the first half year. The long futures is settled immediately on the remaining quantity, so in half a year (${c.value ? 'together with the cost of rolling' : 'without the cost of rolling'}):`, String.raw`(120 + 119 + \dots + 115)\cdot ${FP(D.value / 6)} ${c.value ? String.raw`- (119 + \dots + 114)\cdot ${FP(c.value, 3)}` : ''} = ${F(a6, 1)}\ \text{M\$}`],
        ['On the deliveries the profit per barrel is the difference of the fixed price and the market price, but only on 1 million barrels a month:', String.raw`21 - ${F(20 + D.value)} = ${F(1 - D.value)}\ \$/\text{barrel from month 6 on}`],
        ['Over ten years the loss and the gain from the price change cancel each other exactly. What remains is the initial margin of 1 dollar, minus the cost of the rollings:', String.raw`120\cdot(21 - 20) - ${FP(c.value, 3)}\cdot\frac{120\cdot 119}{2} = 120 - ${FP(roll, 1)} = ${F(fin, 1)}\ \text{M\$}`],
        [mn[1] < -1 ? `So the hedge “works”, but in the meantime the company would have to raise ${gh(-mn[1])} million dollars. A hedge that is correct economically can fail on this.` : 'On this path there is no notable cash shortfall: with a rising price the futures brings the money forward, and the deliveries take it away later.', null],
        ['The cost of rolling is positive for the long party if the new contract is more expensive than the expiring one (contango). Even a few cents per barrel and month is an enormous amount, because the full remaining quantity has to be rolled again and again.', null],
      ]);
    }
    upd();
  }

  // ---------- Feleletválasztós teszt ----------
  function wireMcq(c) {
    const qs = [...c.querySelectorAll('.mcq')], score = c.querySelector('#fh-score'); let done = 0, good = 0;
    const show = () => { score.textContent = `Answered: ${done} / ${qs.length}, of these correct: ${good}`; };
    qs.forEach(q => { const bs = [...q.querySelectorAll('button')], ok = +q.dataset.ok;
      bs.forEach((b, i) => b.addEventListener('click', () => {
        done++; if (i === ok) good++;
        bs.forEach((x, j) => { x.disabled = true; if (j === ok) { x.classList.add('right'); x.insertAdjacentText('afterbegin', '✓ '); } });
        if (i !== ok) { b.classList.add('wrong'); b.insertAdjacentText('afterbegin', '✗ '); }
        q.classList.add('done'); show();
      })); });
    show();
  }

  KT.topicsEn['frm/hedge'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        F0: ['Initial futures price (F₀)', 'The futures price at the start of the hedge. This is what the hedger locks in.'],
        Ft: ['Closing futures price', 'The futures price at the closing of the hedge.'],
        St: ['Closing spot price', 'The market price of the asset hedged at the closing of the hedge.'],
        Sx: ['Spot price of the underlying', 'The market price of the underlying of the futures (not necessarily of the company\'s product) at closing.'],
        bt: ['Basis at closing', 'The spot price of the asset hedged minus the futures price.'],
        hs: ['Optimal hedge ratio', 'The hedge ratio at which the variance of the hedged position is the smallest.'],
        hh: ['Hedge ratio from daily returns', 'The correlation of the daily percentage changes multiplied by the ratio of their standard deviations.'],
        Ns: ['Optimal number of contracts', 'This many futures contracts are needed for the hedge with the smallest variance. We round it to a whole number.'],
        QA: ['Quantity to be hedged', 'The size of the exposure, for example in barrels or gallons.'],
        QF: ['Contract size', 'The quantity of the underlying of one futures contract.'],
        VA: ['Value of the exposure', 'The quantity hedged multiplied by the spot price, or the value of the portfolio.'],
        VF: ['Value of one contract', 'The futures price multiplied by the contract size.'],
        sS: ['Standard deviation of the spot price change', 'The standard deviation of the spot price change over a period corresponding to the length of the hedge, measured in money.'],
        sF: ['Standard deviation of the futures price change', 'The standard deviation of the futures price change over the same period, measured in money.'],
        hsS: ['Standard deviation of the daily spot return', 'The standard deviation of the daily percentage change of the spot price.'],
        hsF: ['Standard deviation of the daily futures return', 'The standard deviation of the daily percentage change of the futures price.'],
        hr: ['Correlation of daily returns', 'The correlation of the daily returns of the spot and the futures.'],
        dS: ['Change of the spot price', 'The price change of the asset hedged during the hedge.'],
        dF: ['Change of the futures price', 'The change of the futures price during the hedge.'],
        bs: ['Desired beta', 'The market sensitivity that we want to reach with the futures.'],
        th: ['Pass-through (θ)', 'The proportion of the change of the raw material price that appears in the selling price too.'],
      },
      symbols: [
        [String.raw`\\hat\\sigma_S`, 'hsS'], [String.raw`\\hat\\sigma_F`, 'hsF'], [String.raw`\\hat\\rho`, 'hr'], [String.raw`\\hat h`, 'hh'],
        [String.raw`\\sigma_S(?![A-Za-z])`, 'sS'], [String.raw`\\sigma_F(?![A-Za-z])`, 'sF'], [String.raw`\\Delta S`, 'dS'], [String.raw`\\Delta F`, 'dF'],
        [String.raw`\\beta\^\{\*\}`, 'bs'], [String.raw`\\theta`, 'th'],
        [String.raw`(?<![A-Za-z\\_])F_0`, 'F0'], [String.raw`(?<![A-Za-z\\_])F_t`, 'HUF'], [String.raw`(?<![A-Za-z\\_])S_t\^\{\*\}`, 'Sx'], [String.raw`(?<![A-Za-z\\_])S_t(?!\^)`, 'St'], [String.raw`(?<![A-Za-z\\_])b_t`, 'bt'],
        [String.raw`(?<![A-Za-z\\_])h\^\{\*\}`, 'hs'], [String.raw`(?<![A-Za-z\\_])N\^\{\*\}`, 'Ns'],
        [String.raw`(?<![A-Za-z\\_])Q_A`, 'QA'], [String.raw`(?<![A-Za-z\\_])Q_F`, 'QF'], [String.raw`(?<![A-Za-z\\_])V_A`, 'VA'], [String.raw`(?<![A-Za-z\\_])V_F`, 'VF'],
      ],
      terms: [
        ['risk of the closing difference', 'Basis risk', 'The uncertainty of how large the difference of the spot and the futures will be at the closing of the hedge.'],
        ['exposure', 'Exposure', 'The quantity or value whose result depends on a market price.'],
        ['short hedge', 'Short hedge', 'Selling futures to lock in the price of a later sale.'],
        ['long hedge', 'Long hedge', 'Buying futures to lock in the price of a later purchase.'],
        ['size of the hedge', 'Hedge ratio', 'The size of the futures position per unit of the exposure.'],
        ['hedging with a substitute', 'Cross hedging', 'Hedging with futures whose underlying is different from the asset hedged.'],
        ['contango', 'Contango', 'The situation in which the futures with a later maturity is more expensive than the earlier one.'],
        ['backwardation', 'Backwardation', 'The situation in which the futures with a later maturity is cheaper than the earlier one.'],
        ['margin call', 'Margin call', 'A demand that the margin account, reduced because of the loss, has to be topped up with cash.'],
        ['arbitrage', 'Arbitrage', 'A profit from the difference of two prices without risk and own capital.'],
        ['liquid', 'Liquidity', 'For a market: it is easy to trade without a price concession. For a company: there is enough cash available immediately.'],
        ['treasury', 'Treasury', 'The finance department of the company, which manages the financing and the market risks.'],
        ['pass-through', 'Pass-through', 'The appearance of a change of cost in the selling price.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizDir(c.querySelector('#viz-dir')); vizPass(c.querySelector('#viz-pass')); vizBasis(c.querySelector('#viz-basis'));
      vizRatio(c.querySelector('#viz-ratio')); vizBeta(c.querySelector('#viz-beta')); vizMG(c.querySelector('#viz-mg'));
      wireMcq(c); wireJumps(c);
    },
  };
})();
