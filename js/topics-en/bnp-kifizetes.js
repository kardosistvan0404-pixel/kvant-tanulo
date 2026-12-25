/* English version of js/topics/bnp-kifizetes.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n2 = num(2), n3 = num(3);

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const mini = (A, B, edges, note) => ({ w: 360, h: 175, minScale: 0.66, nodes: { A: party(66, 72, A[0], A[1], A[2], 104), B: party(294, 72, B[0], B[1], B[2], 104) }, edges, notes: [{ x: 180, y: 162, text: note }] });
  const DEALS = {
    'fwd-0': mini(['Exporter', 'short forward', 'me'], ['Bank', 'long forward', 'bank'], [{ from: 'A', to: 'B', label: 'HUF 365/USD', color: 'muted', dash: '4 4', both: true, side: 1, off: 20 }], 'today: no money moves'),
    'fwd-T': mini(['Exporter', '', 'me'], ['Bank', '', 'bank'], [{ from: 'A', to: 'B', label: 'USD 1 million', color: 'c4', lane: 1 }, { from: 'B', to: 'A', label: 'HUF 365 million', color: 'c1', lane: 1 }], 'in 6 months: exchange at the fixed price'),
    fut: { w: 820, h: 330, aria: 'Parties of a futures trade',
      nodes: { L: party(90, 50, 'Buyer', 'long', 'me', 120), S: party(730, 50, 'Seller', 'short', '', 120), A: party(190, 160, 'Clearing member A', 'broker', 'bank', 130),
        X: party(410, 160, 'Exchange', 'order book', 'mkt', 130), B: party(630, 160, 'Clearing member B', 'broker', 'bank', 130), C: party(410, 285, 'Clearing house (CCP)', 'pl. KELER KSZF', 'ccp', 200) },
      edges: [{ from: 'L', to: 'A', label: 'order + margin', color: 'c4', side: -1 }, { from: 'S', to: 'B', label: 'order + margin', color: 'c4', side: 1 },
        { from: 'A', to: 'X', label: 'order', color: 'c3', side: -1 }, { from: 'B', to: 'X', label: 'order', color: 'c2', side: 1 },
        { from: 'X', to: 'C', label: 'trade', color: 'muted', side: 1, at: 0.4 },
        { from: 'A', to: 'C', label: 'margin', color: 'c4', dash: '6 4', side: 1, at: 0.62 }, { from: 'B', to: 'C', label: 'margin', color: 'c4', dash: '6 4', side: -1, at: 0.62 }],
      caption: 'The clearing house becomes the counterparty of both sides of the matched trade. The clearing members collect margin from their own clients and settle daily with the clearing house.' },
    'fut-cf': { type: 'cf', n: 4, w: 720, rowH: 135, rows: [
      { name: 'Long', sub: 'buyer', flows: [2, -3, 2, 3].map((v, i) => ({ t: i + 1, v, text: (v > 0 ? '+' : '−') + Math.abs(v) })) },
      { name: 'Short', sub: 'seller', flows: [-2, 3, -2, -3].map((v, i) => ({ t: i + 1, v, text: (v > 0 ? '+' : '−') + Math.abs(v) })) }],
      ticks: ['trade: 100', 'day 1: 102', 'day 2: 99', 'day 3: 101', 'expiry: 104'], caption: 'Per unit of the contract, with the change in the daily settlement price. In total the long receives +4 and the short −4: the same as on a forward, but day by day.' },
    'arb-0': { w: 420, h: 335, minScale: 0.7, nodes: { A: party(210, 165, 'Arbitrageur', '', 'me', 120), H: party(75, 45, 'HUF loan', '8%', 'bank', 110), D: party(345, 45, 'FX market', 'S = 190', 'mkt', 110), B: party(345, 285, 'USD deposit', '2%', 'bank', 110), W: party(80, 285, 'Forward-partner', '', '', 140) },
      edges: [{ from: 'H', to: 'A', label: 'HUF 188.13', color: 'c1', side: -1 }, { from: 'A', to: 'D', label: 'HUF 188.13', color: 'c1', lane: 1 }, { from: 'D', to: 'A', label: '0.9901 $', color: 'c4', lane: 1 },
        { from: 'A', to: 'B', label: '0.9901 $', color: 'c4', side: -1 }, { from: 'A', to: 'W', label: 'sells USD 1 at 200', color: 'muted', dash: '4 4', both: true, side: 1 }],
      notes: [{ x: 210, y: 330, text: 'today (net cash flow: 0)' }] },
    'arb-T': { w: 420, h: 335, minScale: 0.7, nodes: { A: party(210, 165, 'Arbitrageur', '', 'me', 120), H: party(75, 45, 'HUF loan', '', 'bank', 110), B: party(345, 285, 'USD deposit', '', 'bank', 110), W: party(80, 285, 'Forward-partner', '', '', 140) },
      edges: [{ from: 'B', to: 'A', label: '1 $', color: 'c4', side: 1 }, { from: 'A', to: 'W', label: '1 $', color: 'c4', lane: 1 }, { from: 'W', to: 'A', label: 'HUF 200', color: 'c1', lane: 1 },
        { from: 'A', to: 'H', label: 'HUF 195.51', color: 'c2', side: 1 }],
      notes: [{ x: 210, y: 330, text: 'in 6 months: HUF 4.49 remains, without risk' }] },
    'call-0': mini(['Buyer', 'long call', 'me'], ['Writer', 'short call'], [{ from: 'A', to: 'B', label: 'premium: c = 8', color: 'c2', side: 1 }], 'call, today: the buyer buys the right'),
    'call-T': mini(['Buyer', 'exercises', 'me'], ['Writer', 'delivers'], [{ from: 'A', to: 'B', label: 'K = HUF 100', color: 'c1', lane: 1 }, { from: 'B', to: 'A', label: '1 share (worth 120)', color: 'c3', lane: 1 }], 'at expiry, if S_T = 120 > K'),
    'put-0': mini(['Buyer', 'long put', 'me'], ['Writer', 'short put'], [{ from: 'A', to: 'B', label: 'premium: p = 6', color: 'c2', side: 1 }], 'put, today: the buyer buys the right'),
    'put-T': mini(['Buyer', 'exercises', 'me'], ['Writer', 'delivers'], [{ from: 'A', to: 'B', label: '1 share (worth 85)', color: 'c3', lane: 1 }, { from: 'B', to: 'A', label: 'K = HUF 100', color: 'c1', lane: 1 }], 'at expiry, if S_T = 85 < K'),
    'call-cf': { type: 'cf', n: 1, w: 720, rowH: 120, left: 200, rows: [
      { name: 'If S_T = 120', sub: 'exercise: +20', flows: [{ t: 0, v: -8, text: '−8 (premium)' }, { t: 1, v: 20, text: '+20' }] },
      { name: 'If S_T = 90', sub: 'not exercised', flows: [{ t: 0, v: -8, text: '−8 (premium)' }] }],
      ticks: ['today', 'expiry'], caption: 'Long call, K = 100, premium 8 (ignoring interest). In the first case the profit is 20 − 8 = 12, in the second −8: the buyer can lose at most the premium.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Introduction to Numerical Finance · Derivatives</p>
  <h1>Payoffs: what is a forward or an option worth at expiry?</h1>
  <p class="hero-lead">Every derivative is a rule that assigns a payoff to the price of the underlying at expiry. If we understand this rule, we can put together the expiry value of any complex position, and we can also derive the relationships between today's prices.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{c} - \htmlClass{c-prem}{p} = S - \frac{K}{(1+r)^T}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>premium of the call (right to buy)</span><span><i class="c-prem-bg"></i>premium of the put (right to sell)</span><span>right-hand side: the share minus the present value of the strike</span></div>
  </div>
  <ol class="story">
    <li><a href="#kf-fwd"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 L110 8" stroke="currentColor" stroke-width="3"/><path d="M10 8 L110 56" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>1. Forward</b><span>An obligation for both parties</span></a></li>
    <li><a href="#kf-opcio"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 H60 L110 8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 8 L60 50 H110" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>2. Options</b><span>A right, not an obligation</span></a></li>
    <li><a href="#kf-osszetett"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 H40 L60 14 L80 50 H110" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>3. Combined positions</b><span>Option algebra</span></a></li>
    <li><a href="#kf-paritas"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="12" y="20" width="40" height="26" rx="4" fill="currentColor"/><path d="M58 28 H64 M58 36 H64" stroke="var(--hero-accent)" stroke-width="3"/><rect x="70" y="20" width="40" height="26" rx="4" fill="var(--hero-accent)"/></svg><b>4. Parity</b><span>Static relationships</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#kf-hatter">Theory</a><a href="#kf-fwd">Forward</a><a href="#kf-opcio">Options</a><a href="#kf-osszetett">Combined positions</a><a href="#kf-paritas">Put–call parity</a> <a href="#kf-korlat">Price bounds</a><a href="#kf-ertek">Intrinsic and time value</a><a href="#kf-hibak">Mistakes</a><a href="#kf-quiz">Practice</a>
</nav>
<p class="hint">Tip: hover over a variable in a formula or a term with a dotted underline to see its definition.</p>

<section class="sec" id="kf-hatter">
<h2><span class="num">0</span>Theoretical background: the payoff as a contract</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Derivative</b><i>derived product</i><p>A contract whose value depends on the price of another product, the <b>underlying</b> (share, currency, bond, commodity, index). It produces nothing by itself: the parties share the outcome of future price movements between them.</p></div>
  <div><b>Long and short</b><i>buyer's and seller's side</i><p>Someone who has bought something (or stands on the buying side of a contract) has a long position; someone who has sold it (or written it) has a short position. The long gains if the price rises, the short gains if it falls. Every contract has a long and a short side, and their gains add up to zero.</p></div>
  <div><b>Forward and futures contract</b><i>obligation to trade later</i><p>An agreement today to sell or buy something on a future date at a price fixed in advance. Both parties are <i>obliged</i> to perform. A forward is an individual contract between the parties; a futures is the same on an exchange, in standardised form.</p></div>
  <div><b>Option</b><i>call and put</i><p>A contract that gives its buyer the <i>right</i>, but not the obligation, to buy (<b>call</b>) or sell (<b>put</b>) at a price fixed in advance on (or until) a future date. For this right the buyer pays a fee (the option premium) today to the writer, who takes on an obligation in exchange.</p></div>
  <div><b>Strike price</b><i>exercise price, K</i><p>The price fixed in advance at which the holder of the option can buy or sell. Its counterpart for a forward is the forward (delivery) price. Its symbol is $K$.</p></div>
  <div><b>European and American option</b><i>exercise style</i><p>A European option can be exercised only on the expiry date, an American option at any time until expiry. The names do not refer to geography. In this chapter, unless stated otherwise, we mean European options.</p></div>
  <div><b>Payoff and profit</b><i>gross vs. net</i><p>The payoff is what the position is worth at expiry. The profit deducts from this what we paid for it today (the option premium, with interest). The “value at expiry” in the practice problems is the payoff.</p></div>
  <div><b>In, out of and at the money</b><i>moneyness</i><p>An option is in the money if exercising it now would bring a positive amount ($S &gt; K$ for a call, $S &lt; K$ for a put), out of the money if it would bring nothing, and at the money if $S = K$.</p></div>
</div>

<h3>A little history</h3>
<p>Aristotle tells how <b>Thales</b> of Miletus, foreseeing a good olive harvest, reserved the olive presses of the region cheaply in winter and rented them out at a high price at harvest time: this was in essence a call option. At the Japanese <b>Dojima rice exchange</b> (Osaka, 1730) standardised rice futures were already being traded. The Chicago grain exchange (CBOT) opened in 1848, and by the end of the 19th century grain futures had become a familiar tool. The first standardised options exchange, the <b>CBOE</b>, opened in April 1973, and the Black–Scholes formula, which showed how to price an option, was published in the same year.</p>

<h3>The static argument: replication</h3>
<p>Every price formula in this chapter comes from the same idea: if two portfolios are worth the same at expiry in <b>every possible case</b>, they must cost the same today, otherwise there would be arbitrage. For this we do not need to know how the price moves, and we do not need any model: this is why we call these <b>static</b> (model-free) relationships. The actual price of options does need a model (CRR, BSM), but the bounds and the parity do not.</p>
<details class="derive"><summary>Derivation: the forward price (cash and carry)</summary>
<p>We are looking for the $T$-year forward price of a share that pays no dividend. There are two ways to own the share at $T$:</p>
<p>(a) today we enter into a long forward at price $F$, and at $T$ we pay $F$. For this we have to set aside $F/(1+r)^T$ today.<br>(b) today we buy the share for $S$ and hold it until $T$.</p>
<p>Both routes lead to the same place, so the amount needed today is also the same:</p>
$$\frac{F}{(1+r)^T} = S \quad\Rightarrow\quad F = S\,(1+r)^T$$
<p>If the share pays a dividend $D$ in the meantime, route (b) brings this too, so the forward is cheaper: $F = (S - PV(D))(1+r)^T$. For a currency the “dividend” is the foreign interest, so $F = S\,(1+r_{\text{HUF}})^T/(1+r_{\$})^T$; this is <b>covered interest rate parity</b>.</p>
</details>
<details class="derive"><summary>Derivation: put–call parity</summary>
<p>Compare two portfolios on the same share, with the same strike $K$ and expiry $T$:</p>
<p><b>I.</b> a long call and a zero-coupon bond that pays $K$ at $T$. <b>II.</b> a long put and a share.</p>
<p>At expiry, if $S_T &gt; K$: I is worth $(S_T - K) + K = S_T$, II is worth $0 + S_T = S_T$. If $S_T \le K$: I is worth $0 + K = K$, II is worth $(K - S_T) + S_T = K$. In both cases both are worth $\max(S_T, K)$, so their prices today are equal too:</p>
$$c + \frac{K}{(1+r)^T} = p + S \quad\Longleftrightarrow\quad c - p = S - \frac{K}{(1+r)^T}$$
</details>

<h3>The assumptions of the chapter, and why they are needed</h3>
<div class="assume">
<p><b>1. No arbitrage.</b> This is the only really important assumption: every formula comes from the fact that two portfolios with identical payoffs cannot cost different amounts. If they do, traders exploit it at once and the prices fall into line.</p>
<p><b>2. Frictionless market: no transaction costs or taxes, and short selling is possible.</b> On one side of an arbitrage strategy we always sell something we do not have. If this is expensive or prohibited, the relationships hold only within a band.</p>
<p><b>3. Unlimited deposits and loans are possible at the risk-free rate.</b> The present value of the strike, $K/(1+r)^T$, is such a deposit or loan. If borrowing is dearer than lending, the parity turns into two different bounds.</p>
<p><b>4. No counterparty risk.</b> We assume that the other side of the contract performs. For exchange-traded futures this is ensured by daily settlement and margin; for an individual forward this is a real risk.</p>
<p><b>5. The underlying pays no dividend (or the amount is known).</b> The dividend belongs to the owner of the share, not to the holder of the option or the forward. If there is a dividend, its present value has to be subtracted from the share price in the formulas.</p>
<p><b>6. European options.</b> Put–call parity holds as an equality only for European options, because the early exercise of an American option breaks the match between the two portfolios. For American options only inequalities remain.</p>
</div>
</section>

<section class="sec" id="kf-fwd">
<h2><span class="num">1</span>Forward and futures contracts</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Payoff of a long forward</span>$$S_T - K$$<p class="small">We are obliged to buy for $K$ something worth $S_T$.</p></div>
  <div class="fcard"><span class="flabel">Payoff of a short forward</span>$$K - S_T$$<p class="small">We are obliged to sell for $K$ something worth $S_T$.</p></div>
  <div class="fcard"><span class="flabel">Today's value of an existing forward (long)</span>$$f = S - \frac{K}{(1+r)^T}$$<p class="small">Delta: $+1$ (long), $-1$ (short). At the time of the trade $K = F$, so $f = 0$.</p></div>
</div>
<h3>Who pays whom? A currency forward in pictures</h3>
<p>An exporting company will receive 1 million dollars from a customer in 6 months, and is afraid that the forint will strengthen by then (so it would get fewer forints for its dollars). Today it enters into a forward sale with its bank at a rate of HUF 365/USD. No money moves at the time of the trade; they only agree on the terms. At maturity the company hands over the dollars and receives the fixed forint amount, whatever the spot exchange rate is then.</p>
<div class="deal-grid"><div class="deal" data-deal="fwd-0"></div><div class="deal" data-deal="fwd-T"></div></div>
<p>If the spot exchange rate at maturity is HUF 350/USD, the company has gained on the forward (at the market price it would have received only 350 million forints); if it is 380, it has “lost” (it could have received 380 million). But the company did not want to gain; it wanted to know for certain how many forints it would have: this is <b>hedging</b>. The bank closes its own risk in the interbank market.</p>

<h3>Futures: the same on an exchange, with a clearing house</h3>
<p>A futures is a standardised forward traded on an exchange (in Hungary on the derivatives market of the Budapest Stock Exchange, where KELER KSZF is the central counterparty). The two parties do not even know each other: each places an order through its own broker, the exchange matches them, and the clearing house steps in as the counterparty of both.</p>
<div class="deal" data-deal="fut"></div>
<ol class="steps">
  <li><b>Opening an account and initial margin</b><p>The investor opens an account with a broker that is a clearing member, and deposits initial margin before opening the position, typically a few percent of the contract value. This covers the possible loss of one day.</p></li>
  <li><b>Order and matching</b><p>Buy and sell orders go into the order book of the exchange, and the trading system matches them by price. After the trade the clearing house becomes the counterparty of both parties by “novation”: a seller to the buyer and a buyer to the seller.</p></li>
  <li><b>Daily settlement</b><p>At the end of each day the clearing house revalues the positions at the daily settlement price. If the price moved in someone's favour, the difference is credited to their account; if against them, it is debited (variation margin). The value of the futures is thus reset to zero every evening.</p></li>
  <li><b>Margin call</b><p>If because of losses the margin falls below a limit (the maintenance margin), the broker calls for more margin (margin call). If the investor does not pay, the position is closed out. This prevents anyone from accumulating a large unpaid loss.</p></li>
  <li><b>Closing</b><p>Most positions are closed before expiry with an offsetting trade (whoever bought sells the same series). At expiry the product is either physically delivered or (often for indices and currencies) settled in cash based on the final settlement price.</p></li>
</ol>
<p>The cash flows of daily settlement in a 4-day example (the futures price starts at 100, then moves to 102, 99, 101 and finally 104). The long gains $104 - 100 = 4$ in total, exactly as much as on a forward, only day by day instead of all at once at the end:</p>
<div class="deal" data-deal="fut-cf"></div>
<table class="t"><tr><th></th><th>Forward</th><th>Futures</th></tr>
<tr><td>Where is it traded?</td><td>Over the counter (OTC), between two parties</td><td>On an exchange</td></tr>
<tr><td>Terms</td><td>Individual (amount, date)</td><td>Standard expiries and contract sizes</td></tr>
<tr><td>Settlement</td><td>At maturity</td><td>Daily (daily settlement, margin)</td></tr>
<tr><td>Counterparty risk</td><td>Significant</td><td>Minimal (the clearing house stands between the parties)</td></tr>
</table>
<div class="viz" id="viz-fwd"></div>
<h3>The steps of the arbitrage in pictures</h3>
<p>In the default setting the market forward price (200) is higher than the 195.51 implied by covered interest rate parity: the forward dollar is dear. The arbitrageur therefore borrows forints today, buys dollars, places them in a dollar deposit, and sells dollars forward at 200. Per one dollar:</p>
<div class="deal-grid"><div class="deal" data-deal="arb-0"></div><div class="deal" data-deal="arb-T"></div></div>
<p>Today the net cash flow is zero (everything was financed from the loan); at maturity every deal is settled and HUF 4.49 per dollar remains, without risk. If the market forward were <em>below</em> the fair value, every arrow would be reversed: we would borrow dollars, exchange them for forints, and buy dollars forward.</p>
</section>

<section class="sec" id="kf-opcio">
<h2><span class="num">2</span>The payoff of options</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Long call</span>$$\max(S_T - K,\ 0)$$<p class="small">We exercise it if the market price is above the strike.</p></div>
  <div class="fcard"><span class="flabel">Long put</span>$$\max(K - S_T,\ 0)$$<p class="small">We exercise it if the market price is below the strike.</p></div>
  <div class="fcard"><span class="flabel">Short call / short put</span>$$-\max(S_T - K,0), \quad -\max(K - S_T,0)$$<p class="small">The writer's obligation; in exchange the writer receives the premium today.</p></div>
</div>
<p>The most important difference from a forward is the <b>asymmetry</b>: the buyer of a long option can never lose more than the premium, because if exercising is not worthwhile, they simply do not use their right. The writer, however, may take on an unlimited (short call) or large (short put) loss in exchange for the premium. The premium is thus the price of the asymmetry.</p>
<h3>Who pays whom? The two dates of an option</h3>
<p>With an option the buyer (long) pays the premium to the writer (short) today and receives a right in exchange. At expiry anything happens only if the buyer exercises; then the writer has to perform. For exchange-traded options a clearing house stands between the parties just as for futures, and only the writer has to deposit margin, since the buyer cannot lose more than the premium.</p>
<div class="deal-grid"><div class="deal" data-deal="call-0"></div><div class="deal" data-deal="call-T"></div></div>
<div class="deal-grid"><div class="deal" data-deal="put-0"></div><div class="deal" data-deal="put-T"></div></div>
<p>Many options (for example index options) are <b>cash-settled</b>: instead of exchanging the share for the strike, the writer pays only the difference, $S_T - K$ for a call and $K - S_T$ for a put. The value of the payoff is the same. The timeline shows the full cash flow of a long call: the premium flows out today, and the payoff flows in at expiry if it is positive.</p>
<div class="deal" data-deal="call-cf"></div>
<div class="viz" id="viz-pay"></div>
</section>

<section class="sec" id="kf-osszetett">
<h2><span class="num">3</span>Combined positions and option algebra</h2>
<p>The joint payoff of several options, shares and bonds is simply the sum of the payoffs. The problems write this in a short notation: for example $\text{LC}_{70} + \text{LP}_{90} + 2\,\text{SC}_{105}$ means one long call with a strike of 70, one long put with a strike of 90 and two short calls with a strike of 105. The sum is a <b>piecewise linear function</b>: it has kinks at the strikes, and its slope on each segment is the sum of the slopes of the options that are “in the money”.</p>
<div class="tiles">
  <div class="tile t1"><b>The rule of slopes</b><p>A long call gives a slope of $+1$ above $K$, a short call $-1$. A long put gives $-1$ below $K$, a short put $+1$. A share gives $+1$ everywhere, a bond $0$.</p></div>
  <div class="tile t2"><b>The value at the point S = 0</b><p>Here only the puts are in the money: the long puts are worth $K$, the short puts $-K$, the calls zero. Starting from here, the whole curve can be followed using the slopes.</p></div>
</div>
<div class="viz" id="viz-combo"></div>
<div class="cards4">
  <div class="mini"><b>Covered call</b><p>Share + short call. It keeps the return of the share on the downside but “cuts it off” at the strike on the upside, in exchange for income today (the premium).</p></div>
  <div class="mini"><b>Protective put</b><p>Share + long put. The lower bound of the position is $K$: this is insurance.</p></div>
  <div class="mini"><b>Spread</b><p>Two options of the same type with different $K$, one long, one short. A bull spread bets on a rise, a bear spread on a fall.</p></div>
  <div class="mini"><b>Straddle and butterfly</b><p>Straddle: long call + long put with the same $K$, a bet on a large move. Butterfly: $\text{LC}_{K_1} + 2\,\text{SC}_{K_2} + \text{LC}_{K_3}$, a bet on a small move.</p></div>
</div>
</section>

<section class="sec" id="kf-paritas">
<h2><span class="num">4</span>Put–call parity and arbitrage</h2>
<p>According to the parity, the prices of a call and a put are not independent: their difference is determined by the share price and the present value of the strike. If market prices deviate from this, we sell the “dear” side, buy the “cheap” one, and pocket a certain profit today, while the cash flows at expiry cancel out in every case.</p>
<div class="viz" id="viz-parity"></div>
</section>

<section class="sec" id="kf-korlat">
<h2><span class="num">5</span>Price bounds: what we know even without a model</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Bounds of the call (no dividends)</span>$$\max\Big(S - \frac{K}{(1+r)^T},\,0\Big) \le c \le S$$</div>
  <div class="fcard"><span class="flabel">Bounds of the put</span>$$\max\Big(\frac{K}{(1+r)^T} - S,\,0\Big) \le p \le \frac{K}{(1+r)^T}$$</div>
</div>
<div class="tiles">
  <div class="tile t1"><b>Monotonicity in the strike</b><p>With a higher strike the call is <strong>cheaper</strong> and the put <strong>dearer</strong>, because the put's payoff is at least as large in every case (and the call's at most as large). If a put with a strike of 90 costs 10 and one with a strike of 100 costs 8, there is arbitrage: we buy the 100 put and sell the 90 put, today $+2$, and at expiry the position is never negative.</p></div>
  <div class="tile t2"><b>Convexity in the strike</b><p>The payoff of a butterfly is never negative, so its price cannot be either: $c_{K_1} - 2c_{K_2} + c_{K_3} \ge 0$ if $K_2$ is in the middle. The price of the call is a convex function of the strike.</p></div>
</div>
<p><b>Can the value of a position be negative?</b> That of a long option never, because the right does not have to be exercised. That of a forward can: if the price has moved in an unfavourable direction since the trade, the forward is an obligation, not a right.</p>
</section>

<section class="sec" id="kf-ertek">
<h2><span class="num">6</span>Intrinsic value, interest value, convexity value</h2>
<p>The premium of a call can be split into three parts. The <b>intrinsic value</b> is what we would get by exercising now. The <b>interest value</b> comes from the fact that the strike has to be paid only at expiry and earns interest until then: it is the difference between the lower bound and the intrinsic value. The <b>convexity (volatility) value</b> is the rest: we pay for the fact that the payoff is asymmetric, and of the large swings only the favourable side reaches us.</p>
<div class="fcard wide"><span class="flabel">Splitting the call premium</span>$$c = \underbrace{\max(S - K,0)}_{\text{intrinsic value}} + \underbrace{\max\Big(S - \tfrac{K}{(1+r)^T},0\Big) - \max(S-K,0)}_{\text{interest value}} + \underbrace{c - \max\Big(S - \tfrac{K}{(1+r)^T},0\Big)}_{\text{convexity value}}$$</div>
<div class="viz" id="viz-decomp"></div>
</section>

<section class="sec" id="kf-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “A short call is a right to buy.”</b><p class="ok">✓ A short call is an <i>obligation to sell</i>: if the buyer exercises, we have to sell for $K$.</p></div>
  <div class="bad"><b>✗ “Futures have significant counterparty risk.”</b><p class="ok">✓ Because of daily settlement and the clearing house it is minimal; that of a forward is significant.</p></div>
  <div class="bad"><b>✗ “The forward price is the expected value of the price.”</b><p class="ok">✓ It comes from arbitrage: $S(1+r)^T$. It is not a forecast but the spot price increased by the cost of financing.</p></div>
  <div class="bad"><b>✗ “The payoff of an option is also its profit.”</b><p class="ok">✓ The premium (with interest) has to be deducted to get the profit.</p></div>
  <div class="bad"><b>✗ “Put–call parity is an equality for American options too.”</b><p class="ok">✓ Only for European ones; for American options only an inequality holds because of early exercise.</p></div>
</div>
</section>

<section class="sec" id="kf-quiz">
<h2><span class="num">8</span>Practice questions (based on the BNP problem sets)</h2>
<div class="quiz">
<details><summary>What does a short call position mean?</summary><div class="ans">A right to buy for the other party, that is, an <b>obligation to sell</b> for us: if the buyer exercises, we have to sell the underlying for $K$.</div></details>
<details><summary>A portfolio consists of a share and a <i>short</i> call on it (covered call). What is it worth at expiry if $S_T &gt; K$?</summary><div class="ans">$S_T - (S_T - K) = K$: the strike price. (If the portfolio contained a long call, it would be $2S_T - K$, which is not among the answers given.)</div></details>
<details><summary>Which one is not a feature of futures contracts: daily settlement, standard expiry, exchange trading, significant counterparty risk?</summary><div class="ans">Significant counterparty risk.</div></details>
<details><summary>The spot price of the dollar is HUF 220, the dollar rate is 0%, the forint rate 10%, and the 1-year forward price is HUF 232. How can we arbitrage?</summary><div class="ans">Fair: $220\cdot1.1 = 242$. The market price of 232 is cheap, so we buy dollars forward. The other side: today we borrow dollars, sell them immediately, and deposit the forints. At maturity, out of the 242 forints we buy the dollar for 232 and repay the loan: HUF $+10$. Answer (c).</div></details>
<details><summary>What is a short forward worth that expires in 2 years, was concluded 4 months ago at HUF 1700, and is written on a non-dividend-paying share priced at HUF 1500, if the curve is flat at 12%? What is its delta?</summary><div class="ans">HUF $f_{\text{short}} = K/(1+r)^T - S = 1700/1.12^2 - 1500 = 1355.23 - 1500 = -144.77$. Delta: $-1$.</div></details>
<details><summary>The spot price of the dollar is HUF 190, the dollar rate is 2%, the forint rate 8%. What is the fair 6-month forward price? What should we do if the market price is HUF 200?</summary><div class="ans">HUF $F = 190\cdot(1.08/1.02)^{0.5} = 195.51$. The price of 200 is dear: we sell dollars forward for 200, and today we buy dollars with a forint loan and place them in a dollar deposit. At maturity: HUF $+4.49$ per dollar (in today's value $4.49/1.08^{0.5}$).</div></details>
<details><summary>A share is priced at HUF 12,000 and pays a dividend of HUF 150 in 2 years; $r_1 = 3\%$, $r_2 = 4\%$. What is the two-year forward price if the contract expires just after, or just before, the dividend payment?</summary><div class="ans">After: the dividend belongs to the owner of the share, not to the holder of the forward, so $F = 12000\cdot1.04^2 - 150 = 12979.2 - 150 = 12829.2$. Before: the buyer of the forward still receives the share with the dividend attached, $F = 12000\cdot1.04^2 = 12979.2$.</div></details>
<details><summary>$S = 200$, $K = 190$, $T = 2$ years, $r = 8\%$, $c = 130$, $p = 80$. Which parity is violated, what is the arbitrage, and what is the present value of the profit? Is it fixed or variable?</summary><div class="ans">Put–call parity: $c - p = 50$, but $S - K/1.08^2 = 37.11$. The call is relatively dear: we sell a call, buy a put and a share, and borrow $162.89$. Today: $+130 - 80 - 200 + 162.89 = +12.89$. At expiry $0$ remains in every case, so the profit is <b>fixed</b>.</div></details>
<details><summary>$\text{LC}_{100} + 2\,\text{SC}_{120} + \text{LC}_{150}$: where is the maximum, and how large is it?</summary><div class="ans">Slopes: 0 below 100, $+1$ between 100–120, $-1$ between 120–150, 0 above 150. The maximum is at $S_T = 120$: $20$. (Above 150 the curve stays at $-10$.)</div></details>
<details><summary>$2\,\text{LC}_{70} + \text{LP}_{90} + 3\,\text{SC}_{105}$: where is the value at expiry zero?</summary><div class="ans">At $S=0$ it is $90$; up to 70 it falls to 20 with a slope of $-1$; between 70–90 the slope is $+1$ (40), between 90–105 $+2$ (70), above 105 $-1$. Zero: $70 - (S - 105) = 0$, that is, $S_T = 175$.</div></details>
<details><summary>The premium of a 1-year put with a strike of 90 is 10, that of a 1-year put with a strike of 100 is 8. What is the arbitrage?</summary><div class="ans">The put with the higher strike should be dearer. We buy a 100 put (−8) and sell a 90 put (+10): today $+2$. At expiry, for $S_T \ge 100$: 0; for $90 \le S_T &lt; 100$: $100 - S_T \ge 0$; for $S_T &lt; 90$: $10$. We never have to pay.</div></details>
<details><summary>$S = 500$, $K = 505$, $T = 2$, $r = 7\%$ (effective), and the premium of the call is 60. What are the intrinsic value, the interest value and the convexity value?</summary><div class="ans">Intrinsic value: $\max(500 - 505, 0) = 0$. Lower bound: $500 - 505/1.07^2 = 500 - 441.09 = 58.91$, which is the interest value. Convexity value: $60 - 58.91 = 1.09$.</div></details>
</div>
</section>
`;

  // ---------- 1. Határidős árfolyam és arbitrázs (deviza) ----------
  function vizFwd(root) {
    const f = frame(root, 'Currency forward: fair forward price and arbitrage', 'Default setting: practice problem 14 (USD/HUF 190, dollar rate 2%, forint rate 8%, 6 months, market forward price 200).');
    const S = slider(f.ctr, { label: 'Spot exchange rate S (HUF/USD)', min: 150, max: 250, step: 1, value: 190, format: n0 }, upd);
    const rh = slider(f.ctr, { label: 'Forint rate', min: 0, max: 0.15, step: 0.0025, value: 0.08, format: p2 }, upd);
    const ru = slider(f.ctr, { label: 'Dollar rate', min: 0, max: 0.1, step: 0.0025, value: 0.02, format: p2 }, upd);
    const T = slider(f.ctr, { label: 'Maturity T (years)', min: 0.25, max: 3, step: 0.25, value: 0.5, format: n2 }, upd);
    const Fm = slider(f.ctr, { label: 'Market forward price', min: 150, max: 260, step: 0.5, value: 200, format: num(1) }, upd);
    function upd() {
      const Ff = S.value * Math.pow((1 + rh.value) / (1 + ru.value), T.value), gap = Fm.value - Ff;
      const xs = [], ys = []; for (let k = 0; k <= 40; k++) { const t = k / 40 * 3; xs.push([t, S.value * Math.pow((1 + rh.value) / (1 + ru.value), t)]); }
      draw(f.plot, {
        width: 560, height: 300,
        x: { domain: [0, 3], label: 'Maturity (years)', format: n2, ticks: 6 },
        y: { domain: [Math.min(S.value, Fm.value, ...xs.map(q => q[1])) - 5, Math.max(Fm.value, ...xs.map(q => q[1])) + 5], label: 'HUF/USD', format: n0 },
        legend: [{ label: 'Fair forward price', color: C1 }, { label: 'Market', color: C2, point: true }],
        series: [{ type: 'line', data: xs, color: C1, name: 'Fair F(T)' }, { type: 'points', data: [[T.value, Fm.value]], color: C2, r: 7, name: 'Market F' }, { type: 'points', data: [[T.value, Ff]], color: C1, r: 6, name: 'Fair F' }],
        labels: [{ x: T.value, y: Fm.value, text: 'market ' + num(1)(Fm.value) }, { x: T.value, y: Ff, text: 'fair ' + n2(Ff) }],
        tooltip: (p, s) => `<b>${s.name}</b><br>T = ${n2(p[0])}<br>${n2(p[1])} HUF/USD`,
      });
      f.out.innerHTML = Math.abs(gap) < 0.05 ? '<span><b>No arbitrage.</b></span>' : `<span>The market forward is <b>${gap > 0 ? 'dear' : 'cheap'}</b>, difference: <b>${n2(Math.abs(gap))}</b> HUF/USD at maturity</span>`;
      const steps = [
        ['The fair price from covered interest rate parity: one dollar is S forints today; if we place the forints in a forint deposit and the dollars in a dollar deposit, after time T the two amounts must be worth the same at the forward price:', String.raw`F = S\cdot\frac{(1 + r_{\text{HUF}})^T}{(1 + r_{\$})^T} = ${F(S.value, 0)}\cdot\Big(\frac{${F(1 + rh.value, 4)}}{${F(1 + ru.value, 4)}}\Big)^{${F(T.value)}} = ${F(Ff)}`],
      ];
      if (gap > 0.05) steps.push(
        ['The market forward price is higher than the fair one, so we <b>sell</b> dollars forward. We obtain the necessary dollars today: we borrow forints, buy dollars and place them in a dollar deposit so that we have exactly 1 dollar at maturity:', String.raw`\text{dollar deposit today: } \frac{1}{${F(1 + ru.value, 4)}^{${F(T.value)}}} = ${F(1 / Math.pow(1 + ru.value, T.value), 4)}\ \$, \quad \text{forint loan: } ${F(S.value / Math.pow(1 + ru.value, T.value), 2)}\ \text{HUF}`],
        ['At maturity we deliver the 1 dollar under the forward and repay the loan with interest from the forints received:', String.raw`${F(Fm.value, 1)} - ${F(S.value / Math.pow(1 + ru.value, T.value), 2)}\cdot ${F(1 + rh.value, 4)}^{${F(T.value)}} = ${F(Fm.value, 1)} - ${F(Ff)} = +${F(gap)}\ \text{HUF}`]);
      else if (gap < -0.05) steps.push(
        ['The market forward price is lower than the fair one, so we <b>buy</b> dollars forward. Today we borrow dollars, sell them immediately for forints, and deposit the forints:', String.raw`\text{dollar loan today: } ${F(1 / Math.pow(1 + ru.value, T.value), 4)}\ \$, \quad \text{forint deposit: } ${F(S.value / Math.pow(1 + ru.value, T.value), 2)}\ \text{HUF}`],
        ['At maturity we buy the 1 dollar at the forward price from the forint deposit and repay the dollar loan:', String.raw`${F(Ff)} - ${F(Fm.value, 1)} = +${F(-gap)}\ \text{HUF}`]);
      else steps.push(['The market price equals the fair one, so neither strategy earns a riskless profit.', null]);
      steps.push(['The profit arises at maturity and is certain; its present value, discounted at the forint rate:', String.raw`\frac{${F(Math.abs(gap))}}{${F(1 + rh.value, 4)}^{${F(T.value)}}} = ${F(Math.abs(gap) / Math.pow(1 + rh.value, T.value))}\ \text{HUF}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 2. Egyetlen opció kifizetése és profitja ----------
  function vizPay(root) {
    const f = frame(root, 'Payoff and profit of an option at expiry', 'The profit is the payoff minus the premium (we ignore interest on the premium here).');
    let typ = 'C', pos = 1;
    const btns = document.createElement('div'); btns.className = 'controls';
    [['LC', 'C', 1, 'Long call'], ['SC', 'C', -1, 'Short call'], ['LP', 'P', 1, 'Long put'], ['SP', 'P', -1, 'Short put']].forEach(([id, t, p, l]) => {
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = l; b.addEventListener('click', () => { typ = t; pos = p; upd(); }); btns.appendChild(b);
    });
    f.ctr.before(btns);
    const K = slider(f.ctr, { label: 'Strike K', min: 50, max: 150, step: 1, value: 100, format: n0 }, upd);
    const prem = slider(f.ctr, { label: 'Option premium', min: 0, max: 30, step: 0.5, value: 8, format: num(1) }, upd);
    const ST = slider(f.ctr, { label: 'Price at expiry S_T', min: 0, max: 200, step: 1, value: 120, format: n0 }, upd);
    function upd() {
      const pay = s => pos * (typ === 'C' ? Math.max(s - K.value, 0) : Math.max(K.value - s, 0)), prof = s => pay(s) - pos * prem.value;
      const xs = [0, K.value, 200], P1 = xs.map(s => [s, pay(s)]), P2 = xs.map(s => [s, prof(s)]);
      const name = (pos > 0 ? 'Long ' : 'Short ') + (typ === 'C' ? 'call' : 'put');
      draw(f.plot, {
        width: 560, height: 340,
        x: { domain: [0, 200], label: 'Price at expiry S_T', format: n0 },
        y: { domain: [-110, 110], label: 'Value at expiry', format: n0 },
        legend: [{ label: 'Payoff', color: C1 }, { label: 'Profit (with premium)', color: C2 }],
        series: [{ type: 'hline', value: 0 }, { type: 'vline', value: K.value }, { type: 'line', data: P1, color: C1, name: 'Payoff' }, { type: 'line', data: P2, color: C2, dash: '6 4', name: 'Profit' },
          { type: 'points', data: [[ST.value, pay(ST.value)]], color: C1, r: 6, name: 'Payoff at S_T' }],
        labels: [{ x: K.value, y: 0, text: 'K' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>S_T = ${n0(p[0])}<br>${n2(p[1])}`,
      });
      const be = typ === 'C' ? K.value + prem.value : K.value - prem.value;
      f.out.innerHTML = `<span>${name}: payoff <b>${n2(pay(ST.value))}</b>, profit <b>${n2(prof(ST.value))}</b></span><span>Break-even: <b>${n2(be)}</b></span>`;
      const itm = typ === 'C' ? ST.value > K.value : ST.value < K.value;
      explain(f.calc, null, [
        [typ === 'C' ? `The buyer of a call uses the right if the market price is above the strike: then they buy for ${n0(K.value)} something worth ${n0(ST.value)}.` : `The buyer of a put uses the right if the market price is below the strike: then they sell for ${n0(K.value)} something worth only ${n0(ST.value)}.`,
          typ === 'C' ? String.raw`\max(S_T - K, 0) = \max(${ST.value} - ${K.value},\ 0) = ${F(Math.max(ST.value - K.value, 0))}` : String.raw`\max(K - S_T, 0) = \max(${K.value} - ${ST.value},\ 0) = ${F(Math.max(K.value - ST.value, 0))}`],
        [pos > 0 ? (itm ? 'It is exercised now, so the payoff is positive.' : 'It is not worth exercising now, so the payoff is zero, and the loss is only the premium.') : `The payoff of the writer (short) is the opposite of this: ${itm ? 'the buyer exercises, the writer pays.' : 'the buyer does not exercise, the writer keeps the premium.'}`,
          String.raw`\text{payoff} = ${F(pay(ST.value))}`],
        ['The profit subtracts the premium from the payoff (long) or adds it (short):', String.raw`\text{profit} = ${F(pay(ST.value))} ${pos > 0 ? '-' : '+'} ${F(prem.value, 1)} = ${F(prof(ST.value))}`],
        ['The break-even point is the price at expiry at which the profit is exactly zero:', typ === 'C' ? String.raw`S^* = K + \text{premium} = ${K.value} + ${F(prem.value, 1)} = ${F(be)}` : String.raw`S^* = K - \text{premium} = ${K.value} - ${F(prem.value, 1)} = ${F(be)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Összetett pozíciók ----------
  const PRESETS = [
    ['LC70 + LP90 + 2SC105', [[1, 'C', 70], [1, 'P', 90], [-2, 'C', 105]]],
    ['2LC70 + LP90 + 3SC105', [[2, 'C', 70], [1, 'P', 90], [-3, 'C', 105]]],
    ['LC100 + 2SC120 + LC150', [[1, 'C', 100], [-2, 'C', 120], [1, 'C', 150]]],
    ['Covered call', [[1, 'S', 0], [-1, 'C', 110]]],
    ['Protective put', [[1, 'S', 0], [1, 'P', 90]]],
    ['Bull spread', [[1, 'C', 90], [-1, 'C', 110]]],
    ['Bear spread', [[1, 'P', 110], [-1, 'P', 90]]],
    ['Long butterfly', [[1, 'C', 80], [-2, 'C', 100], [1, 'C', 120]]],
    ['Straddle', [[1, 'C', 100], [1, 'P', 100]]],
    ['Strangle', [[1, 'P', 85], [1, 'C', 115]]],
  ];
  const legPay = ([q, t, K], s) => q * (t === 'C' ? Math.max(s - K, 0) : t === 'P' ? Math.max(K - s, 0) : t === 'S' ? s : K);
  const legName = ([q, t, K]) => (Math.abs(q) > 1 ? Math.abs(q) : '') + (t === 'S' ? (q > 0 ? 'share' : 'short share') : (q > 0 ? 'L' : 'S') + t + '_{' + K + '}');

  function vizCombo(root) {
    const f = frame(root, 'Value of a combined position at expiry', 'Choose a position: the practice problems and the classic strategies. The chart shows the value at expiry without premiums.');
    let legs = PRESETS[0][1];
    const sel = document.createElement('div'); sel.className = 'controls';
    PRESETS.forEach(([l, L]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = l; b.addEventListener('click', () => { legs = L; upd(); }); sel.appendChild(b); });
    f.ctr.appendChild(sel);
    function upd() {
      const Ks = [...new Set(legs.filter(l => l[1] !== 'S').map(l => l[2]))].sort((a, b) => a - b), xmax = Math.max(160, Ks[Ks.length - 1] * 1.6);
      const v = s => legs.reduce((a, l) => a + legPay(l, s), 0), pts = [0, ...Ks, xmax].map(s => [s, v(s)]);
      const slopeAfter = x => legs.reduce((a, [q, t, K]) => a + q * (t === 'C' ? (x >= K ? 1 : 0) : t === 'P' ? (x < K ? -1 : 0) : t === 'S' ? 1 : 0), 0);
      const segs = [0, ...Ks].map((a, i) => [a, i < Ks.length ? Ks[i] : Infinity, slopeAfter(a + 1e-9)]);
      const zeros = []; segs.forEach(([a, b, m]) => { const va = v(a); if (m !== 0) { const z = a - va / m; if (z > a + 1e-9 && z < b && z >= 0) zeros.push('S_T = ' + F(z, 1)); } else if (Math.abs(va) < 1e-9) zeros.push(`${a} \\le S_T \\le ${b === Infinity ? '\\infty' : b}`); });
      const ys = pts.map(p => p[1]), lastSlope = segs[segs.length - 1][2];
      const mxv = Math.max(...ys), mnv = Math.min(...ys);
      draw(f.plot, {
        width: 560, height: 340,
        x: { domain: [0, xmax], label: 'Price at expiry S_T', format: n0 },
        y: { domain: [Math.min(-10, mnv - 10), Math.max(10, mxv + 10)], label: 'Value at expiry', format: n0 },
        series: [{ type: 'hline', value: 0 }, ...Ks.map(K => ({ type: 'vline', value: K, color: MUTED })), { type: 'line', data: pts, color: C1, name: 'Position' },
          { type: 'points', data: pts.slice(0, -1), color: C2, r: 5, name: 'Kink' }],
        labels: pts.slice(0, -1).map(p => ({ x: p[0], y: p[1], text: n0(p[1]) })),
        tooltip: (p, s) => `<b>${s.name}</b><br>S_T = ${n0(p[0])}<br>value: ${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Value at S_T = 0: <b>${n2(v(0))}</b></span><span>Maximum: <b>${lastSlope > 0 ? 'unlimited' : n2(mxv)}</b></span><span>Minimum: <b>${lastSlope < 0 ? 'falls without limit' : n2(mnv)}</b></span>`;
      explain(f.calc, null, [
        ['The “option algebra” of the position: the sum of the legs. The payoff of each leg can be computed separately, and that of the position is their sum:', String.raw`\text{${legs.map(l => legName(l).replace(/_\{(\d+)\}/, '$1')).join(' + ')}}`],
        ['The value at S_T = 0: here only the puts are worth something (a long put K, a short put −K), the calls are zero:', String.raw`V(0) = ${F(v(0))}`],
        ['The slope on each segment: the sum of the slopes of the legs in the money. The strikes are the kinks:', String.raw`${segs.map(([a, b, m]) => `[${a};\\,${b === Infinity ? '\\infty' : b}]:\\ ${m > 0 ? '+' : ''}${m}`).join(',\\quad ')}`],
        ['At the kinks the value is the value at the previous point plus the slope times the distance:', String.raw`${pts.slice(1, -1).map(p => `V(${p[0]}) = ${F(p[1], 0)}`).join(',\\quad ')}`],
        [lastSlope > 0 ? 'The slope of the last segment is positive, so the value of the position is unlimited on the upside.' : lastSlope < 0 ? `The slope of the last segment is negative (${lastSlope}), so at high prices the position loses without limit. The maximum is at a kink: ${n2(mxv)}.` : `The last segment is horizontal, so both the maximum and the minimum are finite: max ${n2(mxv)}, min ${n2(mnv)}.`, null],
        ...(zeros.length ? [['Where the value of the position is zero (computed from the starting value of the segment using the slope):', String.raw`${zeros.join(',\\quad ')}`]] : []),
      ]);
    }
    upd();
  }

  // ---------- 4. Put–call paritás ----------
  function vizParity(root) {
    const f = frame(root, 'Checking put–call parity', 'Default setting: practice problem 9 (S = 200, K = 190, 2 years, 8%, c = 130, p = 80).');
    const S = slider(f.ctr, { label: 'Share S', min: 100, max: 300, step: 1, value: 200, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Strike K', min: 100, max: 300, step: 1, value: 190, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate r (effective)', min: 0, max: 0.15, step: 0.0025, value: 0.08, format: p2 }, upd);
    const T = slider(f.ctr, { label: 'Expiry T (years)', min: 0.25, max: 5, step: 0.25, value: 2, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Call premium c', min: 0, max: 200, step: 0.5, value: 130, format: num(1) }, upd);
    const p = slider(f.ctr, { label: 'Put premium p', min: 0, max: 200, step: 0.5, value: 80, format: num(1) }, upd);
    const bars = document.createElement('div'); bars.className = 'hbars'; f.plot.appendChild(bars);
    function upd() {
      const pvK = K.value / Math.pow(1 + r.value, T.value), lhs = c.value - p.value, rhs = S.value - pvK, gap = lhs - rhs;
      const I = c.value + pvK, II = p.value + S.value, mx = Math.max(I, II);
      bars.innerHTML = [['I. call + bond', I], ['II. put + share', II]].map(([l, v]) => `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${(v / mx * 100).toFixed(1)}%"></i></span><span class="hb-v">${n2(v)}</span></div>`).join('');
      f.out.innerHTML = Math.abs(gap) < 0.05 ? '<span><b>The parity holds.</b></span>' : `<span>${gap > 0 ? 'The call is relatively <b>dear</b> (or the put is cheap)' : 'The put is relatively <b>dear</b> (or the call is cheap)'}. Arbitrage profit today: <b>${n2(Math.abs(gap))}</b></span>`;
      const steps = [
        ['The present value of the strike: this much has to be deposited today to have exactly K at expiry:', String.raw`PV(K) = \frac{${K.value}}{${F(1 + r.value, 4)}^{${F(T.value)}}} = ${F(pvK)}`],
        ['The two sides of the parity. On the left the difference between the market premiums, on the right what it should be:', String.raw`c - p = ${F(c.value, 1)} - ${F(p.value, 1)} = ${F(lhs)}, \qquad S - PV(K) = ${S.value} - ${F(pvK)} = ${F(rhs)}`],
      ];
      if (Math.abs(gap) >= 0.05) {
        const sell = gap > 0 ? 'I' : 'II';
        steps.push([`Portfolio ${sell} is dearer, so we sell it and buy the other one. ${gap > 0 ? 'We sell a call, borrow the amount PV(K), and buy a put and a share.' : 'We sell a put and short a share, buy a call, and deposit PV(K); the rest is the profit.'} Today's cash flow:`,
          gap > 0 ? String.raw`+${F(c.value, 1)} + ${F(pvK)} - ${F(p.value, 1)} - ${S.value} = +${F(gap)}` : String.raw`+${F(p.value, 1)} + ${S.value} - ${F(c.value, 1)} - ${F(pvK)} = +${F(-gap)}`]);
        steps.push(['At expiry the two portfolios are always worth the same, max(S_T, K), so the long and the short side cancel out: nothing has to be paid and nothing comes in. The profit therefore arises today and is <b>fixed</b> (it does not depend on what the price will be).', null]);
      } else steps.push(['The two sides are equal, there is no arbitrage.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 6. Belső, kamat- és görbületi érték ----------
  function bsCall(S, K, rEff, T, sig) {
    if (T <= 0 || sig <= 0) return Math.max(S - K / Math.pow(1 + rEff, T), 0);
    const r = Math.log(1 + rEff), d1 = (Math.log(S / K) + (r + sig * sig / 2) * T) / (sig * Math.sqrt(T)), d2 = d1 - sig * Math.sqrt(T);
    return S * normCdf(d1) - K * Math.exp(-r * T) * normCdf(d2);
  }
  function vizDecomp(root) {
    const f = frame(root, 'The call premium as a function of the share price, and its three components', 'The premium is given by the Black–Scholes formula (see the BSM chapter); here only the decomposition matters.');
    const K = slider(f.ctr, { label: 'Strike K', min: 60, max: 140, step: 1, value: 100, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate r (effective)', min: 0, max: 0.15, step: 0.005, value: 0.07, format: p1 }, upd);
    const T = slider(f.ctr, { label: 'Expiry T (years)', min: 0.1, max: 3, step: 0.1, value: 2, format: num(1) }, upd);
    const sig = slider(f.ctr, { label: 'Volatility σ', min: 0.01, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const S = slider(f.ctr, { label: 'Share price S', min: 20, max: 200, step: 1, value: 100, format: n0 }, upd);
    function upd() {
      const pvK = K.value / Math.pow(1 + r.value, T.value), cv = [], lb = [], iv = [];
      for (let k = 0; k <= 120; k++) { const s = 200 * k / 120; cv.push([s, bsCall(s, K.value, r.value, T.value, sig.value)]); lb.push([s, Math.max(s - pvK, 0)]); iv.push([s, Math.max(s - K.value, 0)]); }
      const c0 = bsCall(S.value, K.value, r.value, T.value, sig.value), b0 = Math.max(S.value - K.value, 0), l0 = Math.max(S.value - pvK, 0);
      draw(f.plot, {
        width: 560, height: 340,
        x: { domain: [0, 200], label: 'Share price S', format: n0 },
        y: { domain: [0, Math.max(...cv.map(q => q[1])) * 1.05], label: 'Value', format: n0 },
        legend: [{ label: 'Call premium', color: C1 }, { label: 'Lower bound S − PV(K)', color: C3 }, { label: 'Intrinsic value', color: C2 }],
        series: [{ type: 'line', data: iv, color: C2, name: 'Intrinsic value' }, { type: 'line', data: lb, color: C3, dash: '6 4', name: 'Lower bound' }, { type: 'line', data: cv, color: C1, name: 'Call premium' },
          { type: 'vline', value: S.value }, { type: 'points', data: [[S.value, c0]], color: C1, r: 6, name: 'Premium at S' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>S = ${n0(p[0])}<br>${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Premium: <b>${n2(c0)}</b></span><span>intrinsic: <b>${n2(b0)}</b></span><span>interest: <b>${n2(l0 - b0)}</b></span><span>convexity: <b>${n2(c0 - l0)}</b></span>`;
      explain(f.calc, null, [
        ['Intrinsic value: what we would get by exercising now.', String.raw`\max(S - K, 0) = \max(${S.value} - ${K.value},\ 0) = ${F(b0)}`],
        ['The strike has to be paid only at expiry, so its value today is smaller. This gives the lower bound:', String.raw`PV(K) = \frac{${K.value}}{${F(1 + r.value, 3)}^{${F(T.value, 1)}}} = ${F(pvK)}, \qquad \max(S - PV(K), 0) = ${F(l0)}`],
        ['The interest value is the difference between the lower bound and the intrinsic value: this is what it is worth to pay the strike later.', String.raw`${F(l0)} - ${F(b0)} = ${F(l0 - b0)}`],
        ['The convexity (volatility) value is the rest. This is the value of uncertainty: the premium is higher than the lower bound because of the large swings the buyer feels only the favourable ones.', String.raw`${F(c0)} - ${F(l0)} = ${F(c0 - l0)}`],
        ['Notice in the chart: the convexity value is largest around the strike (where it is most uncertain whether the option will be exercised), and it tends to zero if σ → 0. Deep in the money the premium approaches the lower bound.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['bnp/kifizetes'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        K: ['Strike (K)', 'The price fixed in advance at which the holder of the option can buy or sell.'],
        ST: ['Price at expiry (S_T)', 'The price of the underlying on the expiry date.'],
        S: ['Spot price (S)', 'Today\'s (spot) price of the underlying.'],
        c: ['Call premium (c)', 'The price of the European call option.'], p: ['Put premium (p)', 'The price of the European put option.'],
        Fw: ['Forward price (F)', 'The price agreed today for a future purchase or sale; at the time of the trade the value of the forward is zero.'],
        f: ['Value of a forward (f)', 'Today\'s value of an existing forward: S − K/(1+r)^T for the long.'],
        T: ['Maturity (T)', 'The time until expiry in years.'], r: ['Risk-free rate (r)', 'Effective annual interest rate.'],
        rFt: ['Forint rate', 'The risk-free effective rate of the forint.'], rUsd: ['Dollar rate', 'The risk-free effective rate of the dollar.'],
        PVK: ['PV(K)', 'The present value of the strike: K/(1+r)^T.'],
      },
      symbols: [
        [String.raw`S_T`, 'ST'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_])S(?![A-Za-z_^])`, 'S'],
        [String.raw`r_\{\\text\{HUF\}\}`, 'rFt'], [String.raw`r_\{\\\$\}`, 'rUsd'], [String.raw`PV\(K\)`, 'PVK'],
        [String.raw`(?<![A-Za-z\\{])c(?![A-Za-z_])`, 'c'], [String.raw`(?<![A-Za-z\\{])p(?![A-Za-z_])`, 'p'],
        [String.raw`(?<![A-Za-z\\{])F(?![A-Za-z_])`, 'Fw'], [String.raw`(?<![A-Za-z\\{])f(?![A-Za-z_])`, 'f'],
      ],
      terms: [
        ['underlying', 'Underlying', 'The product (share, currency, index) on whose price the value of the derivative depends.'],
        ['strike', 'Strike price', 'The buying/selling price fixed in advance.'],
        ['exercise price', 'Exercise price', 'Another name for the strike price.'],
        ['put–call parity', 'Put–call parity', 'c − p = S − PV(K) for European options, from the absence of arbitrage.'],
        ['covered interest rate parity', 'Covered interest rate parity', 'The forward exchange rate: F = S·(1+r_domestic)^T/(1+r_foreign)^T.'],
        ['daily settlement', 'Daily settlement', 'The profit/loss of a futures is credited/debited daily on the margin account.'],
        ['intrinsic value', 'Intrinsic value', 'What the option would be worth if exercised now: max(S − K, 0) for a call.'],
        ['interest value', 'Interest value', 'The difference between the lower bound and the intrinsic value: the value of paying the strike later.'],
        ['convexity value', 'Convexity value', 'The difference between the premium and the lower bound: the value of uncertainty (volatility).'],
        ['break-even', 'Break-even point', 'The price at expiry at which the profit is zero.'],
        ['replication', 'Replication', 'Producing the payoff of a product from other products; if it succeeds, the two prices are equal.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizFwd(c.querySelector('#viz-fwd')); vizPay(c.querySelector('#viz-pay')); vizCombo(c.querySelector('#viz-combo'));
      vizParity(c.querySelector('#viz-parity')); vizDecomp(c.querySelector('#viz-decomp'));
      wireJumps(c);
    },
  };
})();
