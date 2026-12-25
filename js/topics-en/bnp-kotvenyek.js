/* English version of js/topics/bnp-kotvenyek.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n2 = num(2), n3 = num(3);

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    bond: { w: 720, h: 170, nodes: { I: party(120, 80, 'Investor', 'buys a bond', 'me'), E: party(600, 80, 'Issuer', 'government or company', 'bank') },
      edges: [{ from: 'I', to: 'E', label: 'today: the price of the bond', color: 'c2', lane: 1 }, { from: 'E', to: 'I', label: 'coupons, and the face value at the end', color: 'c3', lane: 1 },
        { from: 'E', to: 'I', label: 'security (the “proof” of the loan)', color: 'muted', dash: '4 4', lane: 3, gap: 8, side: -1, off: 0.1 }].slice(0, 2),
      notes: [{ x: 360, y: 160, text: 'the investor lends, the issuer borrows' }] },
    'bond-cf': { type: 'cf', n: 5, w: 720, rowH: 150, rows: [
      { name: 'Coupon bond', sub: '8%, face value 100', flows: [{ t: 0, v: -100, text: '−100' }, 1, 2, 3, 4].map(f => typeof f === 'number' ? { t: f, v: 8, text: '+8' } : f).concat([{ t: 5, v: 108, text: '+108' }]) },
      { name: 'Zero-coupon', sub: 'face value 100, 5%', flows: [{ t: 0, v: -78.35, text: '−78.35' }, { t: 5, v: 100, text: '+100' }] }],
      ticks: ['purchase', 'year 1', 'year 2', 'year 3', 'year 4', 'year 5'] },
    auction: { w: 860, h: 200, nodes: { A: party(90, 90, 'ÁKK', 'issuer', 'bank', 120), P: party(430, 90, 'Primary dealers', 'large banks', '', 200), B: party(770, 90, 'Investors', 'funds, households', 'me', 150) },
      edges: [{ from: 'P', to: 'A', label: 'bid, then money', color: 'c2', lane: 1 }, { from: 'A', to: 'P', label: 'bond (T+2)', color: 'c3', lane: 1 },
        { from: 'B', to: 'P', label: 'money', color: 'c2', lane: 1 }, { from: 'P', to: 'B', label: 'bond', color: 'c3', lane: 1 }],
      notes: [{ x: 260, y: 185, text: 'primary market (auction)' }, { x: 600, y: 185, text: 'secondary market' }] },
    'arb-cf': { type: 'cf', n: 4, w: 720, rowH: 120, left: 150, rows: [
      { name: 'Buy 1 B', flows: [{ t: 0, v: -103, text: '−103' }, 1, 2, 3].map(f => typeof f === 'number' ? { t: f, v: 6, text: '+6' } : f).concat([{ t: 4, v: 106, text: '+106' }]) },
      { name: 'Sell ½ A', flows: [{ t: 0, v: 50, text: '+50' }, 1, 2, 3].map(f => typeof f === 'number' ? { t: f, v: -2.5, text: '−2.5' } : f).concat([{ t: 4, v: -52.5, text: '−52.5' }]) },
      { name: 'Sell ½ C', flows: [{ t: 0, v: 53.5, text: '+53.5' }, 1, 2, 3].map(f => typeof f === 'number' ? { t: f, v: -3.5, text: '−3.5' } : f).concat([{ t: 4, v: -53.5, text: '−53.5' }]) },
      { name: 'Total', sub: 'arbitrage', flows: [{ t: 0, v: 0.5, text: '+0.5', color: 'c4' }] }],
      ticks: ['today', '0.5 years', '1 year', '1.5 years', '2 years'], caption: 'At every future date 6 − 2.5 − 3.5 = 0, and at maturity 106 − 52.5 − 53.5 = 0. Today, however, the income is 50 + 53.5 − 103 = +0.5.' },
    dirty: { w: 760, h: 250, nodes: { S: party(110, 70, 'Seller', 'eddig tartotta', '', 140), V: party(650, 70, 'Buyer', 'holds it from now on', 'me', 140), E: party(650, 205, 'Issuer', '', 'bank', 140) },
      edges: [{ from: 'S', to: 'V', label: 'bond', color: 'muted', lane: 1 }, { from: 'V', to: 'S', label: 'clean 120 + accrued interest 10 = 130', color: 'c2', lane: 1 },
        { from: 'E', to: 'V', label: 'on the coupon date: the full coupon', color: 'c3', dash: '6 4', side: -1 }],
      caption: 'The seller receives their share of the coupon (the accrued interest) from the buyer, and the buyer receives the full coupon from the issuer. So each of them gets interest exactly for the time they held the bond.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Introduction to Numerical Finance · Pricing cash flows</p>
  <h1>Bonds: price, yield and interest rate sensitivity</h1>
  <p class="hero-lead">The price of a bond is the present value of its payments. If yields rise, the price falls, and duration and convexity tell us by how much.</p>
  <div class="hero-formula">$$\frac{\Delta P}{P} \approx \htmlClass{c-beta}{-D^{*}\,\Delta y} + \htmlClass{c-prem}{\tfrac12\,C\,(\Delta y)^2}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>duration: the first-order effect</span><span><i class="c-prem-bg"></i>convexity: the correction for curvature</span></div>
  </div>
  <ol class="story">
    <li><a href="#kv-cf"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor"><rect x="14" y="44" width="10" height="12" rx="2"/><rect x="34" y="44" width="10" height="12" rx="2"/><rect x="54" y="44" width="10" height="12" rx="2"/><rect x="74" y="44" width="10" height="12" rx="2"/></g><rect x="94" y="8" width="10" height="48" rx="2" fill="var(--hero-accent)"/></svg><b>1. Cash flow</b><span>Coupons and principal</span></a></li>
    <li><a href="#kv-ar"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 10 C 40 40, 70 50, 112 54" fill="none" stroke="currentColor" stroke-width="3"/></svg><b>2. Price and yield</b><span>An inverse, curved relationship</span></a></li>
    <li><a href="#kv-dur"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 10 C 40 40, 70 50, 112 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 18 L112 62" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>3. Duration</b><span>The slope of the tangent</span></a></li>
    <li><a href="#kv-imm"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 20 C 40 52, 80 52, 112 20" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 44 H112" stroke="var(--hero-accent)" stroke-width="2" stroke-dasharray="5 4"/></svg><b>4. Immunisation</b><span>The two risks cancel out</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#kv-hatter">Theory</a><a href="#kv-cf">Cash flow</a><a href="#kv-ar">Pricing</a><a href="#kv-arb">Arbitrage</a><a href="#kv-ytm">Yield</a><a href="#kv-netto">Clean/dirty</a> <a href="#kv-dur">Duration</a><a href="#kv-konv">Convexity</a><a href="#kv-port">Portfolio</a><a href="#kv-imm">Immunisation</a><a href="#kv-hibak">Mistakes</a><a href="#kv-quiz">Practice</a>
</nav>
<p class="hint">Tip: hover over a variable in a formula or a term with a dotted underline to see its definition.</p>

<section class="sec" id="kv-hatter">
<h2><span class="num">0</span>Theoretical background: a bond as a package of zero-coupon bonds</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Bond</b><i>debt security</i><p>A security representing a loan: whoever buys it lends money to the issuer (a government or a company), which in return pays interest and principal at dates fixed in advance. Unlike a share, it gives a claim, not an ownership stake.</p></div>
  <div><b>Face value</b><i>par value, principal</i><p>The amount on which interest is calculated and which is repaid during (or at the end of) the term. In the examples it is 100, so the price can be read as a percentage of face value.</p></div>
  <div><b>Coupon and coupon rate</b><i>nominal interest rate</i><p>The coupon is the periodic interest payment of the bond. The coupon rate is the coupon as a percentage of face value, per year: a bond with a coupon rate of 6% and a face value of 100 pays 6 a year (3 twice a year if it pays semi-annually). This is a number fixed in the contract, not the market yield.</p></div>
  <div><b>Par, discount, premium</b><i>price relative to face value</i><p>A bond is “at par” if its price equals its face value. If it is cheaper it trades at a discount, if it is dearer at a premium. The price differs from the face value because the market yield differs from the coupon rate: if the market requires more than the coupon pays, the bond is bought only at a lower price.</p></div>
  <div><b>Yield to maturity (YTM)</b><i>redemption yield</i><p>The single annual rate at which discounting all the payments of the bond gives exactly today's price. Price and yield are two descriptions of the same fact: if we know one, we can compute the other.</p></div>
  <div><b>Basis point</b><i>bp</i><p>The usual unit for changes in yields: one basis point is 0.01 percentage points. If the yield rises from 5.00% to 5.25%, that is an increase of 25 basis points.</p></div>
  <div><b>Interest rate risk</b><i>price and reinvestment risk</i><p>The danger that market yields change, and that the price of the bond or the return on reinvested coupons changes as a result. Its two opposing forms are price risk and reinvestment risk. Duration measures it, convexity refines the measurement, immunisation manages it.</p></div>
  <div><b>Day count convention</b><i>actual/365, 30/360, …</i><p>An agreement on how elapsed time is computed from days (for example actual/365, 30/360). In the calculation of accrued interest it decides how many days of interest are due to the seller. The general role of conventions is explained <a href="#/bnp/hozamok">in the Returns chapter</a>.</p></div>
</div>
<h3>A little history</h3>
<p>States already financed themselves with debt securities in the Middle Ages: in the 12th–13th centuries Venice issued forced loans (<i>prestiti</i>) that paid interest and could be traded. The British <i>consol</i> of the 18th century was a perpetual bond without maturity. The measurement of interest rate sensitivity came much later. In 1938 <b>Frederick Macaulay</b>, studying American bond yields, introduced duration, because maturity turned out to be a misleading measure: two bonds with the same maturity can react very differently. In 1939 <b>John Hicks</b> independently arrived at the same measure, as the elasticity of the price with respect to the yield. In 1952 the British actuary <b>Frank Redington</b> described immunisation for insurers, and in 1971 <b>Lawrence Fisher and Roman Weil</b> showed when exactly it works.</p>

<h3>Why is the price the present value?</h3>
<p>A coupon bond is nothing but a package of zero-coupon bonds: each of its payments corresponds to a separate zero-coupon bond paying at that date. By the <b>law of one price</b>, two portfolios with exactly the same cash flow must cost the same. If the bond were dearer than its pieces, we could sell the bond and buy the pieces, make a profit today, and later the payments would cancel out. So the price of the bond is the present value of the payments, taken with the discount factors, and this is why the same yield curve is built into every bond price.</p>

<h3>The two faces of duration</h3>
<p>At first sight Macaulay duration is a point in time: when we get our money back on average, if we weight each payment by its present value. In fact it is also a measure of sensitivity: it shows by what percentage the price changes if the yield moves by one unit. The two meanings coincide because the present value of a distant payment is much more sensitive to the yield than that of a near one: in discounting over $t$ years the yield appears to the $t$-th power. So the “later” a bond's money arrives on average, the more sensitive the bond is.</p>
<details class="derive"><summary>Derivation: duration from the first derivative, convexity from the second</summary>
<p>Start from the price and differentiate it with respect to the yield term by term:</p>
$$P(y) = \sum_k CF_{t_k}(1+y)^{-t_k} \quad\Rightarrow\quad \frac{dP}{dy} = -\sum_k t_k\,CF_{t_k}(1+y)^{-t_k-1} = -\frac{1}{1+y}\sum_k t_k\,CF_{t_k}(1+y)^{-t_k}$$
<p>The last sum is exactly $D\cdot P$, since $D$ is the present-value-weighted average of the $t_k$. Therefore:</p>
$$\frac{1}{P}\,\frac{dP}{dy} = -\frac{D}{1+y} = -D^{*}$$
<p>Differentiating once more in the same way, the factor $t_k(t_k+1)$ appears; this gives convexity. The first two terms of the Taylor series give the approximation:</p>
$$\frac{\Delta P}{P} \approx \frac{1}{P}\frac{dP}{dy}\,\Delta y + \frac12\,\frac{1}{P}\frac{d^2P}{dy^2}\,(\Delta y)^2 = -D^{*}\Delta y + \tfrac12\,C\,(\Delta y)^2$$
<p>Because every term $t_k(t_k+1)\,CF_{t_k}(1+y)^{-t_k}$ is positive, the convexity of an ordinary bond is always positive.</p>
</details>
<details class="derive"><summary>Derivation: why is wealth immunised exactly when D = H?</summary>
<p>If the yield changes to $y$ immediately after the purchase, and from then on the coupons are also reinvested at $y$, then wealth at time $H$ is today's value compounded forward:</p>
$$W_H(y) = P(y)\,(1+y)^{H} \quad\Rightarrow\quad \frac{d\ln W_H}{dy} = \frac{1}{P}\frac{dP}{dy} + \frac{H}{1+y} = \frac{H - D}{1+y}$$
<p>The first term is the price effect (negative when yields rise), the second is the reinvestment effect (positive when yields rise). If $D = H$, the derivative is zero, so wealth does not change for a small move in the yield. Moreover, the second derivative is then positive, so wealth has a <b>minimum</b> at the current yield: a move in either direction increases it slightly, if anything.</p>
</details>

<h3>The assumptions of the chapter, and why they are needed</h3>
<div class="assume">
<p><b>1. The issuer pays with certainty, and the bond has no embedded option.</b> The present value formula gives the correct price only if the payments are known. With default risk the yield also contains a credit spread; for a callable or convertible bond the cash flow depends on interest rates, and there the simple duration formula is not valid (effective duration has to be computed).</p>
<p><b>2. Frictionless market.</b> In the arbitrage argument we assume that bonds can be bought and sold short in any quantity at no cost. In reality, because of the bid–ask spread and transaction costs, arbitrage is worthwhile only if the mispricing is larger than these.</p>
<p><b>3. A flat yield curve that moves only in parallel.</b> Duration is a derivative with respect to a single yield $y$, so it assumes that the yields of all maturities move by the same amount. If the slope or the shape of the curve changes, the bond price reacts differently, and a duration-based immunisation does not protect perfectly either.</p>
<p><b>4. Coupons can be reinvested at the yield to maturity.</b> The YTM is realised only if every coupon continues to earn the same yield. If yields change in the meantime, the realised return differs from it; this is the reinvestment risk that immunisation manages.</p>
<p><b>5. Small changes in yield.</b> The formula with duration (and with convexity added) is a Taylor approximation, so it is accurate only for small $\Delta y$. For large moves the higher-order terms matter too, and the bond has to be repriced with the exact formula.</p>
</div>
</section>

<section class="sec" id="kv-cf">
<h2><span class="num">1</span>The cash flow of a bond</h2>
<p>A bond is a debt security: the issuer pays interest (<b>coupon</b>) and principal (<b>redemption</b>) at dates fixed in advance. Its features are:</p>
<div class="cards4">
  <div class="mini"><b>Face value</b><p>The amount on which interest is calculated and which is repaid (in total). E.g. 100 or HUF 10,000.</p></div>
  <div class="mini"><b>Coupon rate</b><p>The coupon as a percentage of face value, per year. With semi-annual payment each coupon is half of this.</p></div>
  <div class="mini"><b>Term to maturity</b><p>The time left until maturity; payments arrive during this time.</p></div>
  <div class="mini"><b>Repayment method</b><p>In one sum at maturity (bullet), in equal instalments of principal (amortising) or as an annuity.</p></div>
</div>
<div class="viz" id="viz-cf"></div>
<h3>Who pays whom? The life of a bond in pictures</h3>
<p>When buying the bond the investor pays the price to the issuer today, and in return receives coupons during the term and the face value at the end. From the issuer's point of view the same thing is a loan: it receives money today and pays interest and principal later.</p>
<div class="deal" data-deal="bond"></div>
<p>On a timeline: the investor's cash flows for a 5-year bond paying 8% a year bought at face value (100), and for a 5-year zero-coupon bond. The zero-coupon bond pays no interest: its yield comes from the fact that it can be bought well below face value (here for 78.35 at a yield of 5%).</p>
<div class="deal" data-deal="bond-cf"></div>
<h3>How does the bond reach the investor? The government bond auction</h3>
<p>Hungarian government securities are issued by the Government Debt Management Agency (Államadósság Kezelő Központ, ÁKK), the large amounts at auctions. Only the primary dealers (a few large banks and investment firms) can take part in the auction directly; other investors buy through them or in the secondary market.</p>
<ol class="steps">
  <li><b>Issuance calendar and announcement</b><p>The ÁKK publishes in advance when it intends to sell how much of which maturity (the announced amount), and which bond series it is.</p></li>
  <li><b>Bidding</b><p>On the day of the auction the primary dealers submit bids on their own behalf and for their clients: how much they would buy and at what price (that is, at what yield). A bid can be competitive (stating a price) or non-competitive (accepting whatever the average price is).</p></li>
  <li><b>Allotment</b><p>The ÁKK accepts bids starting from the highest price (lowest yield) until the desired amount is used up. If the market asks for too high a yield, it accepts less, or may even declare the auction unsuccessful.</p></li>
  <li><b>Settlement (T+2)</b><p>Two business days later KELER (the central securities depository) settles the deal: the dealers' money goes to the ÁKK and the securities to the dealers' accounts, “delivery versus payment” (at the same moment, so that neither side takes a risk).</p></li>
  <li><b>Secondary market</b><p>After this the bond trades freely: in the interbank market, on the stock exchange, or at bank branches with retail customers. From then on its price is determined by market yields, and the issuer no longer receives money from it.</p></li>
</ol>
<div class="deal" data-deal="auction"></div>
</section>

<section class="sec" id="kv-ar">
<h2><span class="num">2</span>Pricing with the spot yield curve</h2>
<p>A bond is a package of zero-coupon bonds: each payment has to be discounted with the discount factor of its own maturity.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Pricing with discount factors</span>$$P = \sum_{k} CF_{t_k}\,P(t_k)$$</div>
  <div class="fcard"><span class="flabel">With effective spot rates</span>$$P = \sum_{k} \frac{CF_{t_k}}{(1 + r_{t_k})^{t_k}}$$</div>
</div>
<p>This is the <b>correct, arbitrage-free price</b>. If the market price of a bond differs from it, the same cash flow can be put together more cheaply or more dearly from zero-coupon bonds (or from other bonds).</p>
</section>

<section class="sec" id="kv-arb">
<h2><span class="num">3</span>Arbitrage between bonds</h2>
<div class="split">
  <div>
    <p>If the cash flow of a bond can be put together as a combination of other bonds, its price must also be the price of the combination. If it is not, we buy the cheap one and sell the dear one: <b>we receive money today and pay nothing later</b>.</p>
    <p><b>Example (practice problem):</b> A, B and C are 2-year bonds with semi-annual coupons and redemption at maturity; their coupon rates are 10%, 12%, 14% and their prices 100, 103, 107. Every half-year A pays 5, B pays 6 and C pays 7, so in terms of cash flow $B = \tfrac12 A + \tfrac12 C$. The price of the combination is $\tfrac12(100 + 107) = 103.5 &gt; 103$.</p>
    <p><b>Arbitrage:</b> we buy 1 B (−103) and sell half an A and half a C (+103.5). The profit today is +0.5, and the future cash flows cancel out.</p>
  </div>
  <div class="viz" id="viz-arb"></div>
</div>
<p>The cash flows of the arbitrage on a timeline: the future payments of the three positions cancel out exactly in every half-year, and only today's profit remains.</p>
<div class="deal" data-deal="arb-cf"></div>
</section>

<section class="sec" id="kv-ytm">
<h2><span class="num">4</span>Yield to maturity (YTM)</h2>
<p>A bond can also be described by a single number: the constant rate at which discounting all the payments gives exactly the market price. This is the internal rate of return of the bond:</p>
<div class="fcard wide"><span class="flabel">Yield to maturity</span>$$P = \sum_{k} \frac{CF_{t_k}}{(1 + y)^{t_k}}$$</div>
<div class="tiles">
  <div class="tile t1"><b>Price &lt; face value (discount)</b><p>The yield is <strong>higher</strong> than the coupon rate.</p></div>
  <div class="tile"><b>Price = face value (par)</b><p>The yield is <strong>equal</strong> to the coupon rate (with an annual coupon, on a coupon date).</p></div>
  <div class="tile t2"><b>Price &gt; face value (premium)</b><p>The yield is <strong>lower</strong> than the coupon rate.</p></div>
</div>
<p>The YTM is a kind of weighted average of the spot rates, where the weights depend on the present values of the payments. For a bullet bond the largest payment is at the end, so the YTM is close to the spot rate of the maturity. The YTM is realised if the coupons can be reinvested <b>at this same rate</b> and the bond is held to maturity.</p>
</section>

<section class="sec" id="kv-netto">
<h2><span class="num">5</span>Clean and dirty price, accrued interest</h2>
<div class="split">
  <div>
    <p>Between two coupon payments the bond price “accrues” part of the next coupon. The market therefore uses two prices:</p>
    <div class="fcard"><span class="flabel">Dirty = clean + accrued interest</span>$$P_{\text{dirty}} = P_{\text{clean}} + c\cdot N\cdot\frac{\text{days elapsed}}{\text{days in coupon period}}$$</div>
    <p>The <b>dirty</b> (gross) price is the amount actually payable; this is the present value. The <b>clean</b> (net) price is the one quoted, because it does not jump when the coupon is paid. If the clean price is 120 and the accrued interest is 10, the dirty price is 130, and 130 has to be paid.</p>
  </div>
  <div class="viz" id="viz-dirty"></div>
</div>
<p>Why does the buyer have to pay the accrued interest as well? Because on the next coupon date the issuer pays the <em>full</em> coupon to whoever holds the bond then, that is, to the buyer. The seller receives their share of the coupon in the purchase price:</p>
<div class="deal" data-deal="dirty"></div>
</section>

<section class="sec" id="kv-dur">
<h2><span class="num">6</span>Interest rate sensitivity: duration</h2>
<p><b>Macaulay duration</b> is the weighted average of the payment dates, where the weights are the shares of the present values:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Macaulay duration</span>$$D = \sum_k t_k\,\frac{CF_{t_k}(1+y)^{-t_k}}{P}$$</div>
  <div class="fcard"><span class="flabel">Modified duration</span>$$D^{*} = \frac{D}{1+y}, \qquad \frac{\Delta P}{P} \approx -D^{*}\,\Delta y$$</div>
</div>
<p>With log yields (continuous compounding) the two durations coincide: $\frac{dP}{P} = -D\,dy$. Duration is therefore two things at once: <b>“when we get our money back on average”</b> and <b>“by what percentage the price changes if the yield changes by 1 percentage point”</b>.</p>
<div class="cards4">
  <div class="mini"><b>Zero-coupon bond</b><p>$D = T$: duration equals maturity.</p></div>
  <div class="mini"><b>Coupon bond</b><p>$D &lt; T$, because the coupons arrive earlier.</p></div>
  <div class="mini"><b>Higher coupon</b><p>Lower duration (more money arrives early).</p></div>
  <div class="mini"><b>Higher yield</b><p>Lower duration (the weight of distant payments falls).</p></div>
</div>
<div class="viz" id="viz-dur"></div>
</section>

<section class="sec" id="kv-konv">
<h2><span class="num">7</span>Convexity: the curvature</h2>
<p>The price–yield curve is not a straight line but <b>convex</b>. Duration gives only the tangent, which errs for large changes in yield: it underestimates the price both when yields rise (it overstates the loss) and when they fall (it understates the gain). The second-order term corrects this:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Convexity</span>$$C = \frac{1}{P}\,\frac{d^2P}{dy^2} = \frac{1}{P(1+y)^2}\sum_k t_k(t_k+1)\,\frac{CF_{t_k}}{(1+y)^{t_k}}$$</div>
  <div class="fcard"><span class="flabel">Second-order approximation</span>$$\frac{\Delta P}{P} \approx -D^{*}\Delta y + \tfrac12\,C\,(\Delta y)^2$$</div>
</div>
<p>Convexity is favourable for the investor: for the same duration, the bond with higher convexity gains more when yields fall and loses less when they rise. Use the $\Delta y$ slider in the chart above to see how large the error is.</p>
</section>

<section class="sec" id="kv-port">
<h2><span class="num">8</span>Bond portfolios</h2>
<div class="fcard wide"><span class="flabel">Portfolio duration: a value-weighted average</span>$$D_P = \sum_i \frac{P_i\,n_i}{\sum_j P_j n_j}\,D_i$$</div>
<p>This makes it possible to build any intermediate duration from two bonds. If the duration of the portfolio is 4 years, it loses about 4% of its value when yields rise by 1 percentage point (computed with modified duration).</p>
<details class="derive"><summary>Example: a duration of 4 years from two bonds</summary>
<p>Bond A: $D_A = 2$, bond B: $D_B = 7$. With the unknown weight $w$: $w\cdot2 + (1-w)\cdot7 = 4$, so $w = 0.6$: 60% of the value of the portfolio is in A and 40% in B.</p>
</details>
</section>

<section class="sec" id="kv-imm">
<h2><span class="num">9</span>Immunisation</h2>
<div class="split">
  <div>
    <p>Someone who needs a given amount in $H$ years (e.g. to cover a liability) faces two opposing interest rate risks:</p>
    <ul>
      <li><b>Price risk:</b> if yields rise, the price of the bonds that have not matured by $H$ falls.</li>
      <li><b>Reinvestment risk:</b> if yields rise, the coupons are reinvested at a higher yield (and at a lower one if yields fall).</li>
    </ul>
    <p>If the <b>duration of the portfolio equals the investment horizon</b> ($D = H$), the two effects cancel out for small changes in yield: wealth at $H$ is independent of the yield change (to first order). Moreover, because of convexity, a move in either direction improves it slightly, if anything.</p>
    <p>Immunisation is a <b>passive</b> strategy (it is not based on forecasting interest rates), but it is <b>dynamic</b>: as time passes and yields change, duration and horizon drift apart, so the portfolio has to be rebalanced from time to time.</p>
  </div>
  <div class="viz" id="viz-imm"></div>
</div>
</section>

<section class="sec" id="kv-hibak">
<h2><span class="num">10</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “We pay the clean price.”</b><p class="ok">✓ We pay the dirty price (clean + accrued interest).</p></div>
  <div class="bad"><b>✗ “The duration of a coupon bond is its maturity.”</b><p class="ok">✓ Only for a zero-coupon bond. For a coupon bond it is always smaller.</p></div>
  <div class="bad"><b>✗ “I am certain to earn the YTM.”</b><p class="ok">✓ Only if I hold the bond to maturity and reinvest the coupons at the same yield.</p></div>
  <div class="bad"><b>✗ “The duration approximation is accurate for large yield changes too.”</b><p class="ok">✓ For a large $\Delta y$, convexity has to be taken into account as well.</p></div>
</div>
</section>

<section class="sec" id="kv-quiz">
<h2><span class="num">11</span>Practice questions (based on the BNP problem set)</h2>
<div class="quiz">
<details><summary>We buy a zero-coupon bond and hold it to maturity. What yield do we realise?</summary><div class="ans">Exactly the yield to maturity at the time of purchase.</div></details>
<details><summary>The clean price is 120, the accrued interest is 10. What are the dirty price and the amount payable?</summary><div class="ans">The dirty price is 130, and 130 has to be paid.</div></details>
<details><summary>A 5-year bond with annual coupons and redemption at maturity is priced exactly at face value; the effective yield curve is downward sloping. What is its duration?</summary><div class="ans">Less than 5 years: the duration of a coupon bond is always smaller than its maturity, whatever the shape of the curve.</div></details>
<details><summary>What kind of strategy is immunisation?</summary><div class="ans">Passive (not based on interest rate forecasts) and dynamic (it needs regular rebalancing).</div></details>
<details><summary>A 5-year bond with annual coupons is priced at face value, and the effective curve is flat at 6%. Which statement is true?</summary><div class="ans">Both the coupon rate and the yield to maturity are 6%.</div></details>
<details><summary>A, B, C: 2 years, semi-annual coupons, 10%, 12%, 14%, prices 100, 103, 107. Is there arbitrage?</summary><div class="ans">Yes. $B = \tfrac12A + \tfrac12C$, but $103 &lt; 103.5$. We buy 1 B and sell 0.5 A and 0.5 C: +0.5 today, and no net payment later.</div></details>
<details><summary>“A” is a 1-year zero-coupon bond priced at 98.7%. “B” is a 2-year bond with a 2% annual coupon priced at 98.2%. (a) What are the 1- and 2-year effective spot rates? (b) What is the YTM of B, approximately?</summary><div class="ans">(a) $r_1 = 1/0.987 - 1 = 1.317\%$. $98.2 = 2\cdot0.987 + 102\,P(2)$, so $P(2) = 0.9434$ and $r_2 = 0.9434^{-1/2} - 1 = 2.957\%$. (b) Between the two spot rates, very close to the 2-year rate (about 2.94%), because most of the cash flow arrives in year 2.</div></details>
<details><summary>A bond has a modified duration of 6 and a convexity of 50. By how much does its price change if the yield rises by 1 percentage point?</summary><div class="ans">$-6\cdot0.01 + \tfrac12\cdot50\cdot0.0001 = -6\% + 0.25\% = -5.75\%$.</div></details>
<details><summary>3 years, 10% annual coupon, 10% yield. What is the Macaulay duration?</summary><div class="ans">Price 100. Present values: $9.09$; $8.26$; $82.64$. $D = (1\cdot9.09 + 2\cdot8.26 + 3\cdot82.64)/100 = 2.74$ years. $D^* = 2.74/1.1 = 2.49$.</div></details>
<details><summary>Our liability is due in 5 years. We have bonds with durations of 3 and 8 years. In what proportion do we immunise?</summary><div class="ans">$3w + 8(1-w) = 5 \Rightarrow w = 0.6$: 60% of the value in the bond with a duration of 3 years, 40% in the one with 8 years.</div></details>
</div>
</section>
`;

  // kötvény pénzáramlása: évi kupon c, futamidő T, típus
  function flows(c, T, kind, N = 100) {
    const out = []; let rem = N;
    if (kind === 'bullet') for (let t = 1; t <= T; t++) out.push([t, c * N, t === T ? N : 0]);
    else if (kind === 'amort') for (let t = 1; t <= T; t++) { const pr = N / T; out.push([t, c * rem, pr]); rem -= pr; }
    else { const A = c > 0 ? N * c / (1 - Math.pow(1 + c, -T)) : N / T; for (let t = 1; t <= T; t++) { const it = c * rem, pr = A - it; out.push([t, it, pr]); rem -= pr; } }
    return out;
  }
  const price = (cf, y) => cf.reduce((s, [t, i, p]) => s + (i + p) / Math.pow(1 + y, t), 0);
  const dur = (cf, y) => cf.reduce((s, [t, i, p]) => s + t * (i + p) / Math.pow(1 + y, t), 0) / price(cf, y);
  const conv = (cf, y) => cf.reduce((s, [t, i, p]) => s + t * (t + 1) * (i + p) / Math.pow(1 + y, t), 0) / (price(cf, y) * (1 + y) * (1 + y));

  function vizCF(root) {
    const f = frame(root, 'Cash flow of a bond with a face value of 100', 'The darker part is interest, the lighter part is repayment of principal.');
    const c = slider(f.ctr, { label: 'Coupon rate', min: 0, max: 0.15, step: 0.005, value: 0.06, format: p1 }, upd);
    const T = slider(f.ctr, { label: 'Term to maturity', min: 1, max: 15, step: 1, value: 8, format: v => v + ' years' }, upd);
    let kind = 'bullet';
    [['bullet', 'In one sum at maturity'], ['amort', 'Equal principal instalments'], ['annuity', 'Annuity']].forEach(([k, l]) => {
      const b = document.createElement('button'); b.className = 'btn'; b.textContent = l; b.addEventListener('click', () => { kind = k; upd(); }); f.ctr.appendChild(b);
    });
    function upd() {
      const cf = flows(c.value, T.value, kind), mx = Math.max(...cf.map(q => q[1] + q[2]));
      f.plot.innerHTML = `<div class="cfbars">${cf.map(([t, i, p]) => `<div class="cfb" title="Year ${t}: interest ${n2(i)}, principal ${n2(p)}">
        <div class="cfs" style="height:${(i / mx * 100).toFixed(1)}%;background:var(--series-1)"></div>
        <div class="cfs" style="height:${(p / mx * 100).toFixed(1)}%;background:color-mix(in srgb, var(--series-1) 40%, transparent)"></div><span>${t}</span></div>`).join('')}</div>`;
      const tot = cf.reduce((s, q) => s + q[1], 0);
      f.out.innerHTML = `<span>Total interest: <b>${n2(tot)}</b></span><span>Largest payment: <b>${n2(mx)}</b></span>`;
      const cv = c.value, TT = T.value, first = cf[0], last = cf[cf.length - 1];
      const steps = kind === 'bullet' ? [
        ['With a bond repaid in one sum at maturity (bullet) the principal is 100 throughout, so the coupon is the same every year:', String.raw`\text{coupon} = c\cdot N = ${Pc(cv, 1)}\cdot 100 = ${F(cv * 100)}`],
        [`In the last year, year ${TT}, the full face value is repaid in addition to the coupon:`, String.raw`CF_{${TT}} = ${F(cv * 100)} + 100 = ${F(cv * 100 + 100)}`],
        ['Total interest is simply the number of years multiplied by the coupon:', String.raw`${TT}\cdot ${F(cv * 100)} = ${F(tot)}`],
      ] : kind === 'amort' ? [
        [`With equal principal instalments, 1/${TT} of the face value is repaid every year:`, String.raw`\text{principal} = \frac{N}{T} = \frac{100}{${TT}} = ${F(100 / TT)}`],
        ['Interest is always due on the outstanding principal, so in the first year on the full 100:', String.raw`\text{interest}_1 = ${Pc(cv, 1)}\cdot 100 = ${F(first[1])}, \qquad CF_1 = ${F(first[1])} + ${F(first[2])} = ${F(first[1] + first[2])}`],
        ['In the last year only one instalment is left, so the interest is small, and the payments fall from year to year:', String.raw`\text{interest}_{${TT}} = ${Pc(cv, 1)}\cdot ${F(100 / TT)} = ${F(last[1])}, \qquad CF_{${TT}} = ${F(last[1] + last[2])}`],
      ] : [
        ['With an annuity the total payment is the same every year. The annuity formula comes from the condition that the present value of T equal payments, discounted at the coupon rate, is exactly the face value:', cv > 0 ? String.raw`A = N\,\frac{c}{1 - (1+c)^{-T}} = 100\cdot\frac{${F(cv, 3)}}{1 - ${F(1 + cv, 3)}^{-${TT}}} = ${F(first[1] + first[2])}` : String.raw`A = \frac{N}{T} = ${F(100 / TT)}\quad(c = 0)`],
        ['Within this, interest is due on the outstanding principal and the rest repays principal. In the first year:', String.raw`\text{interest}_1 = ${Pc(cv, 1)}\cdot 100 = ${F(first[1])}, \qquad \text{principal}_1 = ${F(first[1] + first[2])} - ${F(first[1])} = ${F(first[2])}`],
        ['As the principal falls, the interest part falls too and the principal part grows (see the bars). In the last year:', String.raw`\text{interest}_{${TT}} = ${F(last[1])}, \qquad \text{principal}_{${TT}} = ${F(last[2])}`],
      ];
      explain(f.calc, null, steps);
    }
    upd();
  }

  function vizArb(root) {
    const f = frame(root, 'Arbitrage check: B and ½A + ½C', 'Semi-annual payments per face value of 100.');
    const pb = slider(f.ctr, { label: 'Price of B', min: 100, max: 106, step: 0.1, value: 103, format: num(1) }, upd);
    function upd() {
      const rows = [1, 2, 3, 4].map(k => [k / 2, 5 + (k === 4 ? 100 : 0), 6 + (k === 4 ? 100 : 0), 7 + (k === 4 ? 100 : 0)]);
      const mix = 0.5 * 100 + 0.5 * 107, diff = mix - pb.value;
      f.plot.innerHTML = `<table class="t"><tr><th>Time</th><th>A</th><th>C</th><th>½A + ½C</th><th>B</th></tr>
        ${rows.map(r => `<tr><td>${num(1)(r[0])} years</td><td>${r[1]}</td><td>${r[3]}</td><td>${(r[1] + r[3]) / 2}</td><td>${r[2]}</td></tr>`).join('')}
        <tr><th>Price</th><th>100</th><th>107</th><th>${num(1)(mix)}</th><th>${num(1)(pb.value)}</th></tr></table>`;
      f.out.innerHTML = Math.abs(diff) < 0.05 ? '<span>No arbitrage: the prices are consistent.</span>'
        : diff > 0 ? `<span><b>B is cheap.</b> Buy 1 B, sell ½ A and ½ C: <b>+${num(2)(diff)}</b> today.</span>`
          : `<span><b>B is dear.</b> Sell 1 B, buy ½ A and ½ C: <b>+${num(2)(-diff)}</b> today.</span>`;
      explain(f.calc, null, [
        ['The semi-annual coupon is half the coupon rate: A 10%/2 = 5, B 12%/2 = 6, C 14%/2 = 7. The combination of half an A and half a C gives exactly B\'s coupon in every half-year:', String.raw`\tfrac12\cdot 5 + \tfrac12\cdot 7 = 6`],
        ['At maturity the same holds with the principal included:', String.raw`\tfrac12\cdot 105 + \tfrac12\cdot 107 = 106`],
        ['Because the cash flows are identical, by the law of one price the prices must be identical too. The price of the combination:', String.raw`\tfrac12\cdot 100 + \tfrac12\cdot 107 = 103.5`],
        [Math.abs(diff) < 0.05 ? 'The price of B equals that of the combination, so there is no arbitrage.'
          : `The difference is ${num(2)(Math.abs(diff))}. ${diff > 0 ? 'B is cheaper, so we buy B and sell (short) the combination.' : 'B is dearer, so we sell B and buy the combination.'} This is the net income today, and the future payments cancel out at every date:`,
          Math.abs(diff) < 0.05 ? null : String.raw`${diff > 0 ? String.raw`-${F(pb.value, 1)} + 103.5` : String.raw`${F(pb.value, 1)} - 103.5`} = +${F(Math.abs(diff))}`],
      ]);
    }
    upd();
  }

  function vizDirty(root) {
    const f = frame(root, 'Clean and dirty price over one year', 'Annual coupon of 8%, yield 8% (par bond).');
    function upd() {
      // a kuponfizetés napján a bruttó ár leesik 108-ról 100-ra
      const gp = [], cp = [];
      for (let k = 0; k <= 200; k++) { const t = k / 100, frac = t - Math.floor(t); gp.push([t, 100 * Math.pow(1.08, frac)]); cp.push([t, 100 * Math.pow(1.08, frac) - 8 * frac]);
        if (k === 99 || k === 199) { gp.push([(k + 1) / 100 - 1e-6, 108]); cp.push([(k + 1) / 100 - 1e-6, 100]); } }
      draw(f.plot, {
        width: 520, height: 340,
        x: { domain: [0, 2], label: 'Time (years)', format: num(1), ticks: 4 },
        y: { domain: [96, 110], label: 'Price', format: num(0) },
        legend: [{ label: 'Dirty (payable)', color: C2 }, { label: 'Clean (quoted)', color: C1 }],
        series: [{ type: 'line', data: gp, color: C2, name: 'Dirty' }, { type: 'line', data: cp, color: C1, name: 'Clean' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${num(2)(p[0])}<br>${num(2)(p[1])}`,
      });
      f.out.innerHTML = '<span>The dirty price draws a saw-tooth: it drops on the coupon date. The clean price is almost constant.</span>';
      explain(f.calc, null, [
        ['Half a year after the coupon payment the dirty price is the present value of the payments. Because the bond is at par (coupon = yield), its price on the coupon date is exactly 100, and from there it grows at the yield for half a year:', String.raw`P_{\text{dirty}}(0.5) = 100\cdot 1.08^{0.5} = 103.92`],
        ['Accrued interest is the pro rata share of the next coupon. Half a year of the one-year coupon period has passed:', String.raw`\text{accrued interest} = 8\cdot\frac{0.5}{1} = 4.00`],
        ['We get the clean price by subtracting accrued interest from the dirty price:', String.raw`P_{\text{clean}} = 103.92 - 4.00 = 99.92`],
        ['On the coupon date the dirty price falls from 108 to 100, because the coupon of 8 has been paid and the buyer no longer receives it. The clean price does not jump at that point, which is why it is the one quoted in the market. The small “dip” in the clean price arises because the dirty price grows with compound interest, while accrued interest grows linearly.', null],
      ]);
    }
    upd();
  }

  function vizDur(root) {
    const f = frame(root, 'Price–yield curve, duration tangent and convexity approximation', 'Bond with annual coupons and redemption at maturity, face value 100.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    const T = slider(f.ctr, { label: 'Maturity', min: 1, max: 30, step: 1, value: 10, format: v => v + ' years' }, upd);
    const y0 = slider(f.ctr, { label: 'Current yield level', min: 0.01, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    const dy = slider(f.ctr, { label: 'Yield change Δy', min: -0.04, max: 0.04, step: 0.0025, value: 0.02, format: v => (v >= 0 ? '+' : '') + p2(v) }, upd);
    function upd() {
      const cf = flows(c.value, T.value, 'bullet'), P0 = price(cf, y0.value), D = dur(cf, y0.value), Dm = D / (1 + y0.value), Cv = conv(cf, y0.value);
      const ex = [], lin = [], quad = [];
      for (let k = 0; k <= 120; k++) { const y = 0.001 + k * 0.2 / 120, d = y - y0.value;
        ex.push([y, price(cf, y)]); lin.push([y, P0 * (1 - Dm * d)]); quad.push([y, P0 * (1 - Dm * d + 0.5 * Cv * d * d)]); }
      const y1 = y0.value + dy.value, Pe = price(cf, y1), Pl = P0 * (1 - Dm * dy.value), Pq = P0 * (1 - Dm * dy.value + 0.5 * Cv * dy.value ** 2);
      const ymax = Math.max(...ex.map(q => q[1]));
      draw(f.plot, {
        x: { domain: [0, 0.2], label: 'Yield (y)', format: p0, ticks: 5 },
        y: { domain: [0, ymax * 1.05], label: 'Price', format: num(0) },
        legend: [{ label: 'Exact price', color: C1 }, { label: 'Duration (tangent)', color: C2 }, { label: '+ convexity', color: C3 }],
        series: [{ type: 'line', data: ex, color: C1, name: 'Exact price' }, { type: 'line', data: lin, color: C2, dash: '6 4', name: 'Duration approximation' },
          { type: 'line', data: quad, color: C3, dash: '2 3', name: 'With convexity' }, { type: 'vline', value: y1 },
          { type: 'points', data: [[y0.value, P0]], color: MUTED, r: 6, name: 'Current' }, { type: 'points', data: [[y1, Pe]], color: C1, r: 6, name: 'New price' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>y = ${p2(p[0])}<br>P = ${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Price: <b>${n2(P0)}</b></span><span>D = <b>${n2(D)}</b> years, D* = <b>${n2(Dm)}</b></span><span>C = <b>${num(1)(Cv)}</b></span> <span>New price: exact <b>${n2(Pe)}</b> (${p2(Pe / P0 - 1)}), with duration <b>${n2(Pl)}</b>, with convexity <b>${n2(Pq)}</b></span>`;
      const yv = y0.value, dv = dy.value, TT = T.value, cpn = c.value * 100;
      const pv = cf.map(([t, i, p]) => (i + p) / Math.pow(1 + yv, t));
      const show = TT <= 4 ? cf.map((q, k) => k) : [0, 1, TT - 1];
      const sumTxt = (fn) => show.map((k, j) => (j === 2 && TT > 4 ? '\\dots + ' : '') + fn(k)).join(' + ').replace(/\+ \\dots \+/, '+ \\dots +');
      explain(f.calc, null, [
        [`The price is the sum of the present values of the payments (a coupon of ${num(1)(cpn)} each year, plus 100 in year ${TT}):`, String.raw`P = ${sumTxt(k => String.raw`\frac{${F(cf[k][1] + cf[k][2], 1)}}{${F(1 + yv, 3)}^{${k + 1}}}`)} = ${F(P0)}`],
        ['Duration is the average of the payment dates, weighted by the shares of the present values. We multiply each date by the present value of the payment, add them up and divide by the price:', String.raw`D = \frac{${sumTxt(k => `${k + 1}\\cdot ${F(pv[k])}`)}}{${F(P0)}} = ${F(D)}\ \text{years}`],
        ['Modified duration is the yield sensitivity: the price changes by this percentage for a 1 percentage point change in yield.', String.raw`D^{*} = \frac{D}{1+y} = \frac{${F(D)}}{${F(1 + yv, 3)}} = ${F(Dm)}`],
        [`First-order (duration) estimate for a yield change of ${(dv >= 0 ? '+' : '') + p2(dv)}:`, String.raw`\frac{\Delta P}{P} \approx -D^{*}\Delta y = -${F(Dm)}\cdot ${FP(dv, 4)} = ${Pc(-Dm * dv)}`],
        ['The convexity correction is always positive, because (Δy)² cannot be negative:', String.raw`\tfrac12\,C\,(\Delta y)^2 = \tfrac12\cdot ${F(Cv, 1)}\cdot ${FP(dv, 4)}^2 = ${Pc(0.5 * Cv * dv * dv, 3)}`],
        [`Comparison with exact repricing: the exact change is ${p2(Pe / P0 - 1)}, the duration estimate ${p2(Pl / P0 - 1)}, and with convexity added ${p2(Pq / P0 - 1)}. ${Math.abs(dv) < 1e-9 ? 'Without a yield change all three are 0.' : 'Convexity removes most of the error.'}`, null],
      ]);
    }
    upd();
  }

  function vizImm(root) {
    const f = frame(root, 'Immunisation with two bonds: wealth at the horizon if the yield moves after the purchase', 'Horizon 5 years, initial yield 6%. Two bonds with 6% coupons: 2 and 10 years. The coupons are reinvested at the new yield.');
    const H = 5, y0 = 0.06, cfA = flows(0.06, 2, 'bullet'), cfB = flows(0.06, 10, 'bullet');
    const DA = dur(cfA, y0), DB = dur(cfB, y0), wImm = (H - DA) / (DB - DA);
    const w = slider(f.ctr, { label: 'Share of the 10-year bond', min: 0, max: 1, step: 0.01, value: Math.round(wImm * 100) / 100, format: p0 }, upd);
    const bt = document.createElement('button'); bt.className = 'btn'; bt.textContent = 'Immunising weight';
    bt.addEventListener('click', () => { w.value = Math.round(wImm * 100) / 100; upd(); }); f.ctr.appendChild(bt);
    const PA0 = price(cfA, y0), PB0 = price(cfB, y0);
    const W = (y, wv) => 100 * ((1 - wv) * price(cfA, y) / PA0 + wv * price(cfB, y) / PB0) * Math.pow(1 + y, H);
    function upd() {
      const wv = w.value, D = (1 - wv) * DA + wv * DB, d = [];
      for (let k = 0; k <= 80; k++) { const y = 0.02 + k * 0.08 / 80; d.push([y, W(y, wv)]); }
      const target = Math.pow(1 + y0, H) * 100, vals = d.map(q => q[1]);
      draw(f.plot, {
        width: 520, height: 360,
        x: { domain: [0.02, 0.1], label: 'New yield', format: p0, ticks: 5 },
        y: { domain: [Math.min(target - 4, ...vals) - 1, Math.max(target + 4, ...vals) + 1], label: 'Wealth in 5 years (from 100)', format: num(0) },
        series: [{ type: 'hline', value: target, color: C2, dash: '5 4' }, { type: 'line', data: d, color: C1, name: 'Wealth at the horizon' },
          { type: 'points', data: [[y0, target]], color: C2, r: 6, name: 'Initial yield' }],
        labels: [{ x: 0.095, y: target, text: 'target: ' + n2(target) }],
        tooltip: (p, s) => `<b>${s.name}</b><br>new yield: ${p2(p[0])}<br>${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Portfolio duration: <b>${n2(D)}</b> years (horizon: 5 years)</span><span>${Math.abs(D - H) < 0.1 ? '<b>Immunised:</b> the curve touches the target at the initial yield and stays above it in both directions.' : D > H ? '<b>Too long:</b> when yields rise, the price loss dominates.' : '<b>Too short:</b> when yields fall, the lower reinvestment return dominates.'}</span>`;
      const W7 = W(0.07, wv), W5 = W(0.05, wv);
      explain(f.calc, null, [
        ['The target: if the yield stays at 6%, 100 forints become this much in 5 years:', String.raw`100\cdot 1.06^{5} = ${F(target)}`],
        ['The durations of the two bonds at a yield of 6% (because of the coupons both are shorter than the maturity):', String.raw`D_A = ${F(DA)}\ \text{years}, \qquad D_B = ${F(DB)}\ \text{years}`],
        ['The duration of the portfolio is the value-weighted average of the two durations. We get the immunising weight by setting it equal to the horizon:', String.raw`(1-w)\,${F(DA)} + w\,${F(DB)} = 5 \;\Rightarrow\; w = \frac{5 - ${F(DA)}}{${F(DB)} - ${F(DA)}} = ${F(wImm, 3)}`],
        [`With the chosen weight of ${p0(wv)} the duration of the portfolio is:`, String.raw`D_P = ${F(1 - wv)}\cdot ${F(DA)} + ${F(wv)}\cdot ${F(DB)} = ${F(D)}\ \text{years}`],
        ['What happens if the yield rises to 7% or falls to 5% immediately after the purchase? The value of the portfolio changes at once (price effect), and then it earns the new yield for 5 years (reinvestment effect):', String.raw`W_5(7\%) = ${F(W7)}, \qquad W_5(5\%) = ${F(W5)} \qquad (\text{target: } ${F(target)})`],
        [Math.abs(D - H) < 0.1 ? 'In both directions we stay around (in fact slightly above) the target: the two effects cancel out, and the small surplus that remains comes from convexity.'
          : D > H ? 'The portfolio is longer than the horizon, so when yields rise the price loss is larger than the reinvestment gain, and we end up below the target.'
          : 'The portfolio is shorter than the horizon, so when yields fall we end up below the target because of the lower reinvestment return.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['bnp/kotvenyek'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        P: ['Bond price (P)', 'The present value of the payments; the (dirty) price actually payable.'],
        D: ['Macaulay duration (D)', 'The present-value-weighted average of the payment dates, in years.'],
        Dm: ['Modified duration (D*)', 'D/(1+y): the percentage by which the price falls when the yield rises by 1 percentage point.'],
        DP: ['Portfolio duration', 'The value-weighted average of the durations of the bonds.'],
        C: ['Convexity (C)', 'The curvature of the price–yield curve; the coefficient of the second-order correction.'],
        y: ['Yield to maturity (y)', 'The constant rate at which the present value of the payments equals the price.'],
        dy: ['Yield change (Δy)', 'The move in the yield, e.g. +0.01 = +1 percentage point.'],
        CF: ['Cash flow (CF)', 'The payment at time t: coupon and/or principal.'],
        Pt: ['Discount factor P(t)', 'The price of a zero-coupon bond paying HUF 1 at time t.'],
        tk: ['Payment date (t_k)', 'The time of the k-th payment in years.'],
        N: ['Face value (N)', 'The amount on which interest is calculated.'], c: ['Coupon rate (c)', 'Annual coupon as a proportion of face value.'],
        Pb: ['Dirty price', 'Clean price + accrued interest; this is what we pay.'], Pn: ['Clean price', 'The quoted price, without accrued interest.'],
        H: ['Investment horizon (H)', 'The date at which we need the wealth.'], T: ['Maturity (T)', 'The time of the last payment.'],
      },
      symbols: [
        [String.raw`D\^\{\*\}`, 'Dm'], [String.raw`D_P`, 'DP'], [String.raw`D_[AB]`, 'D'], [String.raw`(?<![A-Za-z\\])D(?![A-Za-z_^])`, 'D'],
        [String.raw`\\Delta y`, 'dy'], [String.raw`P_\{\\text\{dirty\}\}`, 'Pb'], [String.raw`P_\{\\text\{clean\}\}`, 'Pn'],
        [String.raw`CF_\{t_k\}`, 'CF'], [String.raw`P\(t_k\)`, 'Pt'], [String.raw`t_k`, 'tk'],
        [String.raw`(?<![A-Za-z\\])P(?![A-Za-z_(])`, 'P'], [String.raw`(?<![A-Za-z\\{])C(?![A-Za-z_F])`, 'C'],
        [String.raw`(?<![A-Za-z\\{])y(?![A-Za-z])`, 'y'], [String.raw`(?<![A-Za-z\\])H(?![A-Za-z])`, 'H'],
      ],
      terms: [
        ['duration', 'Duration', 'The present-value-weighted average time of the payments; also the measure of interest rate sensitivity.'],
        ['convexity', 'Convexity', 'The curvature of the price–yield curve; positive convexity is favourable for the investor.'],
        ['dirty', 'Dirty price', 'The price actually payable: clean price + accrued interest.'],
        ['clean', 'Clean price', 'The quoted price, without accrued interest.'],
        ['accrued interest', 'Accrued interest', 'The interest due pro rata since the last coupon payment.'],
        ['immunis', 'Immunisation', 'We set the duration of the portfolio equal to the horizon, so that wealth is insensitive to small yield changes.'],
        ['reinvestment risk', 'Reinvestment risk', 'Coupons have to be reinvested at future (unknown) yields.'],
        ['price risk', 'Price risk', 'When yields rise, the price of the bond falls.'],
        ['zero-coupon', 'Zero-coupon bond', 'A bond with a single payment; its duration equals its maturity.'],
        ['arbitrage', 'Arbitrage', 'A riskless profit without own capital.'],
        ['yield to maturity', 'Yield to maturity (YTM)', 'The internal rate of return of the bond.'],
        ['coupon', 'Coupon', 'The periodic interest payment of the bond.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizCF(c.querySelector('#viz-cf')); vizArb(c.querySelector('#viz-arb')); vizDirty(c.querySelector('#viz-dirty'));
      vizDur(c.querySelector('#viz-dur')); vizImm(c.querySelector('#viz-imm'));
      wireJumps(c);
    },
  };
})();
