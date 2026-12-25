/* English version of js/topics/pkk-t04.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normInv } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const ft = v => (v < 0 ? '−' : '') + n0(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const FT = v => (v < 0 ? '-' : '') + F(Math.round(Math.abs(v)), 0).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');
  const bp = v => n0(v * 10000) + ' bp';

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / (mx || 1) * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? 'right:50%' : 'left:50%'};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }

  // Kötvény árazása. cm: 0 = folytonos kamatozás (féléves kupon, mint Hull 9.3), 1 = éves, 2 = féléves kamatozás és kupon.
  function bond(c, T, y, cm) {
    const fr = cm === 1 ? 1 : 2, n = Math.max(1, Math.round(T * fr)), flows = [];
    let P = 0, D = 0, Cx = 0;
    for (let k = 1; k <= n; k++) {
      const t = k / fr, cf = 100 * c / fr + (k === n ? 100 : 0);
      const df = cm === 0 ? Math.exp(-y * t) : Math.pow(1 + y / fr, -fr * t), pv = cf * df;
      flows.push({ t, cf, pv }); P += pv; D += t * pv; Cx += (cm === 0 ? t * t : t * (t + 1 / fr)) * pv;
    }
    D /= P; Cx = cm === 0 ? Cx / P : Cx / (P * Math.pow(1 + y / fr, 2));
    const Dm = cm === 0 ? D : D / (1 + y / fr);
    return { P, D, Dm, C: Cx, flows, fr };
  }
  const price = (c, T, y, cm) => bond(c, T, y, cm).P;

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const H93 = [[0.5, 5, 4.709], [1, 5, 4.435], [1.5, 5, 4.176], [2, 5, 3.933], [2.5, 5, 3.704], [3, 105, 73.256]];
  const DEALS = {
    factors: { w: 900, h: 300, aria: 'The risk factors that affect the bond price',
      nodes: { G: party(120, 55, 'Risk-free yield curve', 'level, slope, curvature', 'mkt', 220), S: party(120, 145, 'Credit spread', 'the issuer\'s default risk', 'bank', 220),
        L: party(120, 235, 'Liquidity premium', 'how easy it is to sell', '', 220), Y: party(460, 145, 'Discount rate', 'r(t) + s + l', 'ccp', 170),
        P: party(780, 145, 'Bond price', 'P = Σ c·(1 + r)^(−t)', 'me', 190), I: party(780, 255, 'Inflation, currency', 'inflation-linked and FX bonds', '', 210) },
      edges: [{ from: 'G', to: 'Y', label: 'Δr(t)', color: 'c1' }, { from: 'S', to: 'Y', label: 'Δs', color: 'c2' }, { from: 'L', to: 'Y', label: 'Δl', color: 'c4' },
        { from: 'I', to: 'P', label: 'cash flow', color: 'c5', dash: '6 4', side: -1 }, { from: 'Y', to: 'P', label: 'duration × Δyield', color: 'c3' }],
      caption: 'The yield curve, the spreads and liquidity act through the discount rate; inflation and the exchange rate act directly on the cash flows. If there is an embedded option (for example callability), the cash flow itself also depends on the level of interest rates.' },
    hull93: { type: 'cf', n: 3, w: 720, rowH: 130, left: 150, rows: [
      { name: 'Cash flow', sub: '10% coupon, semiannual', flows: H93.map(([t, c]) => ({ t, v: c, text: c === 105 ? '+105' : '+5' })) },
      { name: 'Present value', sub: 'y = 12%, continuous', flows: H93.map(([t, , pv]) => ({ t, v: pv, text: String(pv).replace('.', '.'), color: 'c1' })) }],
      ticks: ['today', '1 year', '2 years', '3 years'], caption: 'Hull\'s Table 9.3: the sum of the present values is B = 94.213; the average time weighted by present value is D = 2.653 years. The weight of the 105 dollars in year 3 is 0.778, which is why duration is so close to maturity.' },
    map: { type: 'cf', n: 7, w: 720, rowH: 130, left: 160, rows: [
      { name: 'Original cash flow', sub: 'in 6.5 years', flows: [{ t: 6.5, v: 6540, text: '10,000 $ (PV 6,540)', color: 'c4' }] },
      { name: 'Mapped', sub: 'to the standard points', flows: [{ t: 5, v: 484, text: 'PV 484 (α = 0.074)', color: 'c1' }, { t: 7, v: 6056, text: 'PV 6,056', color: 'c2' }] }],
      ticks: ['today', '1', '2', '3', '4', '5 years', '6', '7 years'], caption: 'Hull\'s example: we split the 6.5-year cash flow between the two neighbouring standard maturities (5 and 7 years) so that both the present value and the standard deviation are preserved. The resulting two zero-coupon positions are now on risk factors whose volatility and correlation we know.' },
    hedge: { w: 820, h: 250, aria: 'Reducing the VaR of a bond portfolio',
      nodes: { A: party(410, 70, 'Fund manager', 'government bond portfolio', 'me', 180), M: party(110, 190, 'Secondary market', 'primary dealers', 'mkt', 180), B: party(710, 190, 'Swap bank', 'swap counterparty', 'bank', 160) },
      edges: [{ from: 'A', to: 'M', label: 'part of the bonds', color: 'muted', lane: 1 }, { from: 'M', to: 'A', label: 'money', color: 'c3', lane: 1 },
        { from: 'A', to: 'B', label: 'fixed interest', color: 'c2', lane: 1 }, { from: 'B', to: 'A', label: 'BUBOR', color: 'c3', lane: 1 }],
      caption: 'Two ways of reducing interest rate risk: (a) we sell part of the portfolio, or (b) we enter into a payer interest rate swap (paying fixed). The fixed interest paid in the swap is a “short bond”, and the BUBOR received is a “long floating-rate bond” with a short duration, so the swap reduces the duration of the portfolio without having to sell the bonds.' },
    'hedge-cf': { type: 'cf', n: 5, w: 720, rowH: 105, left: 160, rows: [
      { name: 'Bond (long)', sub: '6% coupon', flows: [1, 2, 3, 4].map(t => ({ t, v: 6, text: '+6' })).concat([{ t: 5, v: 106, text: '+106' }]) },
      { name: 'Swap fixed leg', sub: 'paid by the fund', flows: [1, 2, 3, 4, 5].map(t => ({ t, v: -6, text: '−6' })) },
      { name: 'Swap floating leg', sub: 'received by the fund', flows: [1, 2, 3, 4, 5].map(t => ({ t, v: 5.5, text: 'BUBOR', color: 'c1' })) },
      { name: 'Combined', sub: 'floating rate', flows: [1, 2, 3, 4].map(t => ({ t, v: 5.5, text: 'BUBOR', color: 'c1' })).concat([{ t: 5, v: 105.5, text: '100 + BUBOR', color: 'c1' }]) }],
      ticks: ['today', 'year 1', 'year 2', 'year 3', 'year 4', 'year 5'], caption: 'For a face value of one hundred, if the notional of the swap equals that of the bond and the fixed swap rate equals the coupon. The fixed coupons drop out, and what remains is a floating-rate position whose duration lasts only until the next rate fixing (at most half a year to a year). With a smaller swap notional the duration falls only in part.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 4</p>
  <h1>Value at risk of bonds and movements of the yield curve</h1>
  <p class="hero-lead">The price of a bond is moved not by a single number but by a whole curve: the yields of different maturities, the issuer's spread, liquidity. This topic goes through these risk factors, then shows how the VaR of a bond can be calculated if the yield curve (1) shifts only in parallel (duration), (2) moves point by point (cash flow mapping, key rates), or (3) moves in a few typical shapes (principal components).</p>
  <div class="hero-formula">$$\text{VaR}_{\text{bond}} = \text{multiplier}\cdot\htmlClass{c-beta}{D^{*}}\cdot P\cdot\htmlClass{c-prem}{\sigma(\Delta y)} \qquad D^{*} = \frac{D}{1 + y}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>modified duration: the sensitivity of the price</span><span><i class="c-prem-bg"></i>the standard deviation of the yield change: market risk</span></div>
  </div>
  <ol class="story">
    <li><a href="#t4-faktorok"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="20" cy="14" r="7" fill="currentColor"/><circle cx="20" cy="34" r="7" fill="currentColor"/><circle cx="20" cy="54" r="7" fill="currentColor"/><path d="M28 14 L92 34 M28 34 L92 34 M28 54 L92 34" stroke="currentColor" stroke-width="2"/><circle cx="100" cy="34" r="10" fill="var(--hero-accent)"/></svg><b>1. Factors</b><span>What moves the price?</span></a></li>
    <li><a href="#t4-duration"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 10 C 40 40, 70 50, 112 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 18 L112 62" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>2. Duration VaR</b><span>Parallel shift</span></a></li>
    <li><a href="#t4-cfmap"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="60" y="10" width="10" height="46" fill="currentColor"/><rect x="24" y="44" width="10" height="12" fill="var(--hero-accent)"/><rect x="94" y="16" width="10" height="40" fill="var(--hero-accent)"/></svg><b>3. Mapping</b><span>To standard maturities</span></a></li>
    <li><a href="#t4-pca"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 20 H112" stroke="currentColor" stroke-width="2.5"/><path d="M8 50 L112 18" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M8 50 Q60 0 112 50" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="5 4"/></svg><b>4. Principal components</b><span>Level, slope, curvature</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t4-hatter">Theory</a><a href="#t4-faktorok">Risk factors</a><a href="#t4-duration">Duration and convexity</a><a href="#t4-dvar">Duration VaR</a> <a href="#t4-cfmap">Cash flow mapping</a><a href="#t4-gorbe">Non-parallel shifts</a><a href="#t4-pca">Principal components</a><a href="#t4-modszerek">Comparison</a> <a href="#t4-fedezes">Reducing VaR</a><a href="#t4-hibak">Mistakes</a><a href="#t4-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t4-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Bond and cash flow</b><i>fixed payments</i><p>A bond is a series of payments fixed in advance: interest payments (coupons) and the face value at maturity. Its price is the present value of these payments. The risk comes from changes in the yields used for discounting.</p></div>
  <div><b>Yield and yield to maturity</b><i>YTM</i><p>The yield to maturity (YTM, $y$) is the single interest rate at which the present value of the cash flows is exactly the market price. It is convenient, but it discounts every payment of the bond at the same rate, which is not accurate if the yield curve is not flat.</p></div>
  <div><b>Zero-coupon yield curve</b><i>zero curve, term structure</i><p>Every maturity $t$ has its own zero-coupon yield $r_t$: the return of an investment that pays only at time $t$. The arbitrage-free price of the bond is $P = \sum_t c_t (1 + r_t)^{-t}$. The points of the curve are the true risk factors, only there are very many of them.</p></div>
  <div><b>Basis point</b><i>bp</i><p>The usual unit of changes in interest rates: 1 bp = 0.01 percentage point = 0.0001. If the yield rises from 6.00% to 6.25%, that is an increase of 25 basis points. It is used because “percentage change” would be ambiguous (25% of 6%, or 0.25 percentage points?).</p></div>
  <div><b>Duration</b><i>Macaulay duration, D</i><p>The average of the times of the cash flows weighted by present value, in years. It can be interpreted in two ways: as the “average maturity” of the bond, and at the same time as its interest rate sensitivity. For a zero-coupon bond it is exactly the maturity.</p></div>
  <div><b>Modified duration</b><i>D*</i><p>$D^{*} = D/(1 + y)$ with annual compounding (in general $D/(1 + y/m)$, with continuous compounding $D^{*} = D$). It is the percentage change in the price for one unit (100 percentage points) of yield change: $\Delta P/P \approx -D^{*}\Delta y$.</p></div>
  <div><b>Convexity</b><i>C</i><p>The curvature of the price–yield curve: $C = \frac{1}{P}\frac{d^2P}{dy^2}$. Duration approximates the curve with a straight line, and convexity corrects this. For a conventional bond it is positive: when the yield rises the loss is smaller, and when it falls the gain is larger, than duration says.</p></div>
  <div><b>DV01, PV01, BPV</b><i>dollar value of a basis point</i><p>The change in the price in money terms for a yield increase of 1 basis point: $\text{DV01} = D^{*}\cdot P\cdot 0.0001$. Three names for the same concept. The DV01 of a portfolio of HUF 100 million with a modified duration of 3 is HUF 30,000.</p></div>
  <div><b>Mapping</b><i>risk mapping</i><p>Breaking a position down into risk factors whose standard deviations and correlations we know. For a bond the question is what to map it to: a single yield (YTM), or a few standard points of the yield curve.</p></div>
  <div><b>Standard maturity</b><i>vertex</i><p>Selected points of the yield curve (for example 1 month, 3 months, 6 months, 1, 2, 3, 5, 7, 10, 15, 20, 30 years) whose yields risk management follows daily. The yields of the other maturities are interpolated from these.</p></div>
  <div><b>Credit spread</b><i>yield above the risk-free rate</i><p>The excess of the yield of a risky issuer (company, bank, less reliable government) over the risk-free yield. If the issuer's default probability rises, the spread rises and the price of the bond falls, independently of risk-free rates.</p></div>
  <div><b>Principal components analysis</b><i>PCA</i><p>A statistical method that breaks the movement of many strongly correlated variables (for example the yield changes of 8 maturities) down into a few uncorrelated “basic movements”. For the yield curve the first three are level, slope and curvature.</p></div>
</div>

<h3>A little history</h3>
<p>Duration was introduced by <b>Frederick Macaulay</b> in 1938, when he was studying the history of US bond yields: he needed a measure of the “true” maturity of coupon bonds. That the same number is also the price sensitivity was recognised by <b>John Hicks</b> (1939) and by the British actuary <b>Frank Redington</b> (1952); Redington built the principle of immunisation on it (see the Bonds chapter). In 1971 <b>Fisher and Weil</b> generalised duration to the full zero-coupon curve.</p>
<p>In the late 1980s banks realised that duration is not enough: the yield curve does not move only in parallel. In their study of 1991 (Goldman Sachs), <b>Robert Litterman and José Scheinkman</b> showed with principal components analysis that changes in US government bond yields are described almost completely by three factors: level, slope and curvature. <b>Thomas Ho</b> introduced the concept of key rate duration in 1992. And <b>J.P. Morgan's RiskMetrics</b> (1994, technical document of 1996) made it standard to map every cash flow to standard maturities in such a way that both the present value and the risk (variance) are preserved. Hull presents this method too, and the lecture is built on it.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>The risk factor is the yield, not the price</strong><p>The price of a bond is a function of the yield curve. For VaR we start from the distribution of yield changes, and duration (and convexity) “translates” this into a price change.</p></div>
  <div class="tile t2"><strong>The model of curve movements is decisive</strong><p>If we assume only parallel shifts, the risk of a duration-neutral (hedged) portfolio appears to be zero. If the curve can also twist, the same portfolio may carry substantial risk.</p></div>
  <div class="tile t3"><strong>A few factors are enough if chosen well</strong><p>The points of the yield curve are strongly correlated, so 2–3 principal components describe 95–98% of the movements. For a hedged portfolio, however, it may be exactly the omitted factors that matter.</p></div>
</div>

<details class="derive"><summary>Derivation: Taylor series, duration, convexity and duration-based VaR</summary>
<p>The price of a bond is a function of the yield: $P(y) = \sum_t c_t (1 + y)^{-t}$. For a small yield change $\Delta y$, the Taylor series is (in the notation of the lecture $V = f(x_0 + \Delta x) - f(x_0)$):</p>
$$\Delta P = \frac{dP}{dy}\,\Delta y + \frac12\,\frac{d^2P}{dy^2}\,(\Delta y)^2 + \dots$$
<p><b>The first derivative.</b> Differentiating term by term:</p>
$$\frac{dP}{dy} = \sum_t (-t)\,c_t (1 + y)^{-t-1} = -\frac{1}{1 + y}\sum_t t\,c_t(1 + y)^{-t} = -\frac{D}{1 + y}\,P = -D^{*}P$$
<p>where $D = \sum_t t\,\frac{c_t(1 + y)^{-t}}{P}$ is exactly the average time weighted by present value (Macaulay duration). <b>The second derivative</b> similarly: $\frac{d^2P}{dy^2} = \sum_t t(t + 1)\,c_t(1 + y)^{-t-2} = C\cdot P$. Substituting:</p>
$$\frac{\Delta P}{P} \approx -D^{*}\,\Delta y + \frac12\,C\,(\Delta y)^2$$
<p><b>Duration-based VaR.</b> If we keep only the first term, the price change is a linear function of the yield change: $\Delta P = -D^{*}P\,\Delta y$. If $\Delta y \sim N(0, \sigma^2(\Delta y))$, then $\Delta P$ is also normal, $\sigma(\Delta P) = D^{*}P\,\sigma(\Delta y)$, so</p>
$$\text{VaR}_{\text{bond}} = z_\alpha\cdot D^{*}\cdot P\cdot\sigma(\Delta y) = D^{*}\cdot P\cdot \text{VaR}(\Delta y)$$
<p>This is the formula of the course formula sheet: $\sigma_{\text{bond}} = (-D^{*})\,\sigma(\Delta r)$, $\text{VaR}_{\text{bond}} = \text{multiplier}\cdot(-D^{*})\cdot\sigma(\Delta r)$ (in per cent; in forints we also multiply by $P$). The negative sign only shows that the price falls when the yield rises; VaR is given as a positive number.</p>
<p><b>With continuous compounding</b> (Hull) $P = \sum c_t e^{-yt}$, and $dP/dy = -\sum t\,c_t e^{-yt} = -D\,P$, so there $D^{*} = D$, and convexity is $C = \sum t^2 c_t e^{-yt}/P$. With compounding $m$ times a year $D^{*} = D/(1 + y/m)$.</p>
</details>

<h3>The assumptions of the methods, and why they are needed</h3>
<div class="assume">
<p><b>1. The cash flows of the bond are known in advance.</b> For a fixed-rate bond without options this is true, so the price changes only through the discount rate. For callable or puttable bonds, and for prepayable securities such as mortgage-backed ones, the cash flow itself depends on the level of interest rates, and duration is then misleading (convexity can even be negative).</p>
<p><b>2. Yield changes are (approximately) normally distributed with zero expected value.</b> This is needed for VaR to be a simple multiple of the standard deviation. Over one day the expected yield change is indeed negligible, but fat tails are present in interest rates too, so delta-normal VaR may underestimate risk.</p>
<p><b>3. According to the duration model the yield curve shifts in parallel.</b> Only then can the change in every maturity be described by a single number $\Delta y$. If short and long yields move differently (steepening, flattening), risk described by one number is inaccurate, and for a hedged portfolio it can be completely wrong.</p>
<p><b>4. The yield change is small.</b> The Taylor approximation is accurate only for a small $\Delta y$. Over a 10-day, 99% horizon and with a long maturity the yield change is already so large that convexity has to be taken into account too, or full revaluation has to be used.</p>
<p><b>5. In cash flow mapping, volatilities and correlations can be estimated at the standard maturities and interpolated between them.</b> This makes it possible to split a cash flow at any time between two neighbouring points. If the curve behaves “strangely” between two points, the mapping is inaccurate.</p>
<p><b>6. The principal components are stable over time.</b> The factor loadings are estimated from past data; if the behaviour of the curve changes (for example the short end “freezes” when interest rates are near zero), the old factors describe the new movements badly.</p>
</div>
</section>

<section class="sec" id="t4-faktorok">
<h2><span class="num">1</span>The risk factors that affect the bond price</h2>
<p>The price of a bond is the present value of its cash flows. Everything that changes the cash flows, or the yield used to discount them, is a risk factor. In the words of the lecture: the risk factors are the yields $r_t$, that is, the points of the yield curve, and the problem is that there are too many of them.</p>
<div class="deal" data-deal="factors"></div>
<div class="tiles">
  <div class="tile t1"><strong>Level of interest rates (parallel shift)</strong><p>The whole yield curve rises or falls together, for example after a central bank rate increase. This is the largest risk: 80–90% of the variance of yield changes.</p></div>
  <div class="tile t2"><strong>Slope (twist)</strong><p>Short and long yields move differently: the curve becomes steeper or flatter. It affects portfolios that contain both short and long securities.</p></div>
  <div class="tile t3"><strong>Curvature (hump)</strong><p>The middle maturities move relative to the two ends. This is the source of the difference between barbell and bullet portfolios.</p></div>
  <div class="tile t1"><strong>Credit spread</strong><p>For corporate and bank bonds, but also for government bonds (the yield of Hungarian government bonds contains a country risk premium over the German yield). We measure it with spread duration: $\Delta P/P \approx -D^{*}_s\,\Delta s$.</p></div>
  <div class="tile t2"><strong>Liquidity</strong><p>A less liquid security can be sold quickly only at a discount (wider bid–ask spread). In a crisis the liquidity premium rises suddenly, which does not appear in plain VaR.</p></div>
  <div class="tile t3"><strong>Exchange rate, inflation</strong><p>The forint value of a foreign-currency bond moves with the exchange rate (the currency is a separate risk factor). The payment of an inflation-linked bond changes with inflation, so its risk factor is the real yield.</p></div>
  <div class="tile t1"><strong>Embedded options</strong><p>The issuer of a callable bond calls the security when interest rates are low, so the price cannot rise much above the call price: convexity becomes negative. Duration then has to be calculated from an option pricing model (effective duration).</p></div>
  <div class="tile t2"><strong>The passage of time</strong><p>Not a random risk, but it moves the price: as maturity approaches, the price is pulled towards face value (pull to par), and as the bond “rolls down” the yield curve its yield changes too. VaR generally ignores this, because it is small over one day.</p></div>
</div>
<p>The task of the risk manager is to map these factors to a manageable number of measurable variables. For bonds there are two basic ways of mapping (following the figure of the lecture), and a third builds on the second:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. To a single interest rate: duration</span>$$\Delta P \approx -D^{*}P\,\Delta y$$<p>“$r$” is the yield to maturity (YTM) of the bond. One risk factor, but it assumes a parallel shift.</p></div>
  <div class="fcard"><span class="flabel">2. To a series of interest rates: the points of the yield curve</span>$$\Delta P \approx \sum_i \delta_i\,\Delta r_i$$<p>$r_1, r_2, \dots$ are the yields of the standard maturities; $\delta_i$ is the key rate sensitivity. Many factors, with correlations.</p></div>
  <div class="fcard"><span class="flabel">3. To a few factors: principal components</span>$$\Delta P \approx \sum_{k=1}^{K} e_k f_k$$<p>$f_k$ is the score of the $k$-th principal component, $e_k$ is the exposure of the portfolio to it. 2–3 uncorrelated factors.</p></div>
</div>
</section>

<section class="sec" id="t4-duration">
<h2><span class="num">2</span>Duration and convexity: how does the price react to the yield?</h2>
<p>Hull's example (Table 9.3): a 3-year bond with a 10% coupon paid semiannually (5 dollars each time), and a yield of 12% with continuous compounding. The price is the sum of the present values, and duration is the average time weighted by present value:</p>
<div class="deal" data-deal="hull93"></div>
<table class="t"><tr><th>Time (years)</th><th>Cash flow ($)</th><th>Present value ($)</th><th>Weight</th><th>Time × weight</th></tr>
<tr><td>0.5</td><td>5</td><td>4.709</td><td>0.050</td><td>0.025</td></tr><tr><td>1.0</td><td>5</td><td>4.435</td><td>0.047</td><td>0.047</td></tr>
<tr><td>1.5</td><td>5</td><td>4.176</td><td>0.044</td><td>0.066</td></tr><tr><td>2.0</td><td>5</td><td>3.933</td><td>0.042</td><td>0.083</td></tr>
<tr><td>2.5</td><td>5</td><td>3.704</td><td>0.039</td><td>0.098</td></tr><tr><td>3.0</td><td>105</td><td>73.256</td><td>0.778</td><td>2.333</td></tr>
<tr><td><b>Total</b></td><td>130</td><td><b>94.213</b></td><td>1.000</td><td><b>2.653</b></td></tr></table>
<p>With continuous compounding $\Delta B/B = -D\,\Delta y$: for a yield increase of 10 basis points the price falls by $94.213\cdot 2.653\cdot 0.001 = 0.250$ dollars (0.2496 with exact repricing). In the chart below you can try this example for any bond, and see when the linear approximation breaks down:</p>
<div class="viz" id="viz-dur"></div>
<div class="tiles">
  <div class="tile t1"><strong>What makes duration large?</strong><p>Longer maturity → larger. Smaller coupon → larger (the weight moves to the final repayment; for a zero-coupon bond $D$ = maturity). Lower yield → larger (distant cash flows are discounted less).</p></div>
  <div class="tile t2"><strong>What makes convexity large?</strong><p>It grows roughly with the square of duration, so it becomes important for long maturities. With the same duration, a portfolio with dispersed cash flows (barbell) is more convex than a concentrated one (bullet).</p></div>
  <div class="tile t3"><strong>Why is positive convexity “good”?</strong><p>In a long position duration errs in the owner's favour in both directions: when yields rise the owner loses less, when they fall the owner gains more. In a short position the opposite is true.</p></div>
</div>
</section>

<section class="sec" id="t4-dvar">
<h2><span class="num">3</span>Duration-based VaR: a single risk factor</h2>
<p>The formula of the lecture in the delta-normal case: $\text{VaR}_{\text{bond}} = D_{\text{mod}}\cdot P\cdot\text{VaR}(\%)_{\text{yield change}}$. The steps:</p>
<ol class="steps">
  <li><span class="who">Step 1</span><b>The standard deviation of the yield change.</b> We estimate it from the daily changes in the bond's yield to maturity (or in the nearest reference yield), in basis points, for example with EWMA (Topic 3). We measure the change in absolute terms, not in per cent: for interest rates the “return on a yield” would be hard to interpret.</li>
  <li><span class="who">Step 2</span><b>The VaR of the yield change.</b> $\text{VaR}(\Delta y) = z_\alpha\,\sigma(\Delta y)\sqrt{T}$: the yield increase that the market does not exceed with the given probability.</li>
  <li><span class="who">Step 3</span><b>Translation into price.</b> We multiply by modified duration and the price: $\text{VaR} = D^{*}\cdot P\cdot\text{VaR}(\Delta y)$. For a portfolio, modified duration is the average of the durations of the bonds weighted by market value.</li>
  <li><span class="who">Step 4</span><b>Check with full revaluation.</b> If the yield change is large (long horizon, long maturity), we calculate the exact price at the shocked yield: $\text{VaR} = P(y) - P(y + \text{VaR}(\Delta y))$. The difference between the two is the effect of convexity.</li>
</ol>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Numerical example</span><p>A government bond portfolio of HUF 100 million, $D^{*} = 3$, the daily standard deviation of the yield is 8 bp. DV01 = HUF $3\cdot 100{,}000{,}000\cdot 0.0001 = 30{,}000$ per bp. The 1-day 99% VaR: HUF $2.326\cdot 8\cdot 30{,}000 = 558{,}240$; the 10-day: HUF $558{,}240\cdot\sqrt{10} = 1{,}765{,}300$.</p></div>
  <div class="fcard"><span class="flabel">What is “bond price volatility”?</span><p>A question from the lecture. The daily percentage standard deviation of the price of a zero-coupon bond: $\sigma(\Delta P/P) \approx D^{*}\sigma(\Delta y)$. For a 5-year zero-coupon bond with a yield of 6%, $D^{*} = 5/1.06 = 4.72$; if the daily standard deviation of the yield is 10.6 bp, the standard deviation of the price is $4.72\cdot 0.106\% = 0.50\%$, exactly the 5-year value in Hull's example.</p></div>
</div>
<p>The chart below shows how VaR grows with maturity, and how large the error is if we neglect convexity. Notice: in a long position duration overestimates the loss (prudent), in a short position it underestimates it (dangerous).</p>
<div class="viz" id="viz-dvar"></div>
</section>

<section class="sec" id="t4-cfmap">
<h2><span class="num">4</span>Cash flow mapping: to the points of the yield curve</h2>
<p>If we do not want to assume that the curve moves in parallel, every cash flow would have to be treated as a separate risk factor. This is impossible: volatilities and correlations would be needed for every maturity every day. The solution (RiskMetrics, Hull): we choose about 10 <b>standard maturities</b> (1 month, 3 months, 6 months, 1, 2, 5, 7, 10, 30 years), their zero-coupon bond prices become the market variables, and we split every cash flow between the two neighbouring standard maturities.</p>
<p>Following the figure of the lecture: we first break a bond down into zero-coupon bonds (for example payments at 8, 20, 32 and 44 months), then break these down into standard positions (12, 24 months and so on) in such a way that <b>neither the present value nor the risk (variance) of the new cash flows changes</b>.</p>
<div class="deal" data-deal="map"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Interpolate the yield and the volatility</span>$$r_{6.5} = 6\% + \tfrac{1.5}{2}(7\% - 6\%) = 6.75\%, \quad \sigma_{6.5} = 0.56\%$$</div>
  <div class="fcard"><span class="flabel">2. The present value</span>$$PV = \frac{10{,}000}{1.0675^{6.5}} = 6{,}540$$</div>
  <div class="fcard"><span class="flabel">3. Matching the variance</span>$$\sigma_{6.5}^2 = \alpha^2\sigma_5^2 + (1 - \alpha)^2\sigma_7^2 + 2\rho\,\alpha(1 - \alpha)\,\sigma_5\sigma_7$$</div>
</div>
<p>Equation 3 is quadratic in $\alpha$. With Hull's numbers ($\sigma_5 = 0.50\%$, $\sigma_7 = 0.58\%$, $\rho = 0.6$) the two roots are 0.074 and 1.288; only the one in $[0, 1]$ is meaningful, because we do not want to split the present value into negative parts and parts above 100%. So $6{,}540\cdot 0.074 = 484$ dollars go to the 5-year point and $6{,}540\cdot 0.926 = 6{,}056$ dollars to the 7-year point. Try it with other times and correlations:</p>
<div class="viz" id="viz-cfmap"></div>
<h3>A simpler version: key rate sensitivities</h3>
<p>In Chapter 14 Hull also presents another way that is widespread in practice (the model-building, delta-based approach). Here the risk factors are not the zero-coupon prices but the <b>yields</b> of the standard maturities, and for every point we calculate the sensitivity (delta) of the portfolio: $\delta_i = \Delta P/\Delta r_i$, if we move only the yield of the $i$-th point by 1 bp and interpolate the maturities in between linearly. An exposure of $X$ to a 3.5-year cash flow is then an exposure of $0.75X$ to the 3-year and $0.25X$ to the 5-year yield. The sum of these deltas is exactly the DV01 for a parallel shift, and the standard deviation of the portfolio is</p>
$$\sigma_P = \sqrt{\sum_{i=1}^{n}\sum_{j=1}^{n}\rho_{ij}\,\delta_i\,\delta_j\,\sigma_i\,\sigma_j}$$
<p>where $\sigma_i$ is the standard deviation of the daily change in the $i$-th yield in basis points, and $\rho_{ij}$ is the correlation. This is exactly the portfolio formula of Topic 3, with the points of the yield curve in place of shares.</p>
</section>

<section class="sec" id="t4-gorbe">
<h2><span class="num">5</span>If the curve does not move in parallel</h2>
<p>The weak point of the duration model is best seen on two portfolios with the same duration. The <b>bullet portfolio</b> is a single 5-year zero-coupon bond; the <b>barbell portfolio</b> is a mixture of 2-year and 10-year zero-coupon bonds, with 62.5% of the present value in the 2-year and 37.5% in the 10-year security. Their durations are the same: $0.625\cdot 2 + 0.375\cdot 10 = 5$ years. So according to the duration model their risk is the same.</p>
<p>Here we describe the shape of the yield curve with the <b>Nelson–Siegel model</b> (1987); many central banks use it or its extension by Svensson, which the ECB also applies, to fit the curve. The three parameters of the model correspond exactly to the three typical movements:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Nelson–Siegel curve</span>$$y(t) = \beta_0 + \beta_1\,\frac{1 - e^{-t/\tau}}{t/\tau} + \beta_2\left(\frac{1 - e^{-t/\tau}}{t/\tau} - e^{-t/\tau}\right)$$</div>
  <div class="fcard"><span class="flabel">The meaning of the parameters</span><p>$\beta_0$: the long-term level (moves every maturity equally). $\beta_1$: the deviation of the short end; its effect dies out with maturity, so it controls the slope. $\beta_2$: a hump at the middle maturities (curvature). $\tau$: where the hump is (set by a time constant of 2 years here).</p></div>
</div>
<div class="viz" id="viz-shift"></div>
<p>The lesson: a single number (duration) describes the interest rate risk of a portfolio only for a parallel shift. The set of <b>key rate durations</b>, on the other hand, handles every change in the curve: all the sensitivity of the bullet portfolio is at the 5-year point, that of the barbell portfolio at the 2-year and 10-year points.</p>
</section>

<section class="sec" id="t4-pca">
<h2><span class="num">6</span>Principal components analysis: the typical movements of the curve</h2>
<p>The yield changes of the standard maturities are strongly correlated (in Hull's Table 14.2 the correlation of the 10-year and 15-year yields is 0.98). Instead of many strongly correlated variables it is enough to work with a few uncorrelated “basic movements”. Principal components analysis finds these:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The decomposition</span>$$\Delta r_j = \sum_{k=1}^{n} L_{jk}\,f_k$$<p>$\Delta r_j$ is the yield change of the $j$-th maturity, $L_{jk}$ is the factor loading, and $f_k$ is the factor score on the given day.</p></div>
  <div class="fcard"><span class="flabel">The properties</span>$$\operatorname{Cov}(f_k, f_l) = 0,\quad \sum_j L_{jk}^2 = 1$$<p>The factors are uncorrelated, and the loading vectors have unit length. The sum of the variances of the factors is the total variance of the yields.</p></div>
  <div class="fcard"><span class="flabel">The share explained</span>$$\frac{s_1^2}{\sum_k s_k^2} = \frac{11.54^2}{152.5} = 87.3\%$$<p>$s_k$ is the standard deviation of the $k$-th factor score (bp). The first two explain 95.6%, the first three 97.7%.</p></div>
</div>
<p>Hull carried out the analysis on the daily changes in US government bond yields between 2010 and 2020 (8 maturities: 1, 2, 3, 5, 7, 10, 20, 30 years). The first factor (PC1) has the same sign everywhere: a <b>level shift</b>. The second (PC2) moves short maturities (1–7 years) in one direction and long ones (10–30 years) in the other: a <b>twist, a change in slope</b>. The third (PC3) moves the two ends in one direction and the middle in the other: <b>curvature</b>. The signs are arbitrary: if we reverse all the loadings of a factor, we get the same model.</p>
<div class="viz" id="viz-pca"></div>
<h3>VaR with principal components</h3>
<p>If the key rate sensitivities of the portfolio are $\delta_j$ (million dollars per basis point, Hull's Table 14.5), then the exposure to the $k$-th factor is $e_k = \sum_j \delta_j L_{jk}$, and because the factors are uncorrelated, the standard deviation of the change in the value of the portfolio is simply</p>
$$\Delta P = \sum_{k} e_k f_k \quad\Rightarrow\quad \sigma_P = \sqrt{\sum_{k=1}^{K} e_k^2\,s_k^2}, \qquad \text{VaR} = z_\alpha\,\sigma_P$$
<p>This is a simplified version of the correlation matrix formula: the principal components “rotate” the coordinate system so that the matrix becomes diagonal. Hull calculates with two factors: $e_1 = -1.99$, $e_2 = -3.06$, $\sigma_P = 25.45$, the 1-day 99% VaR is 59.2 million dollars, and ES is 67.9 million dollars (59.3 and 68.0 with exact, unrounded loadings).</p>
<div class="viz" id="viz-pcavar"></div>
</section>

<section class="sec" id="t4-modszerek">
<h2><span class="num">7</span>Comparison of the methods</h2>
<table class="t"><tr><th>Model of curve movements</th><th>Risk factors</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td><b>Parallel shift</b> (duration)</td><td>1: the yield to maturity</td><td>Simple, the risk is one number (DV01), easy to set limits and to hedge.</td><td>Does not see slope and curvature risk; shows zero for a hedged portfolio.</td></tr>
<tr><td><b>Duration + convexity</b></td><td>1, to second order</td><td>Accurate for large yield changes too (for a parallel shift).</td><td>The price change is no longer normal → VaR is not a simple multiple of the standard deviation.</td></tr>
<tr><td><b>Cash flow mapping</b> (RiskMetrics)</td><td>~10 zero-coupon prices</td><td>Handles every curve movement; preserves present value and variance.</td><td>Many volatilities and correlations; the mapping is linear, not enough for options.</td></tr>
<tr><td><b>Key rate deltas</b> (Hull 14.2)</td><td>~10 yields</td><td>The deltas are a breakdown of DV01; an easily interpreted risk report.</td><td>It also needs a large correlation matrix; the estimate of the matrix is noisy.</td></tr>
<tr><td><b>Principal components</b></td><td>2–3 uncorrelated factors</td><td>Few parameters, diagonal covariance, economic interpretation (level, slope, curvature).</td><td>The risk of the omitted factors is lost; the loadings may change over time.</td></tr>
<tr><td><b>Historical simulation</b></td><td>past daily changes in the whole curve</td><td>No distributional assumption, uses the actual movements of the curve, full revaluation.</td><td>Slow, needs a lot of data; the past period determines the result.</td></tr>
<tr><td><b>Monte Carlo with an interest rate model</b></td><td>the short rate or the whole curve (Vasicek, CIR, HJM)</td><td>Also for products with options and for long horizons; arbitrage-free curves.</td><td>Model risk; calibration is needed. (See the course on interest rate models.)</td></tr>
</table>
<ol class="steps">
  <li><span class="who">Back office</span><b>Writing down the cash flows.</b> The future payments and their dates are written down for every bond and interest rate position (swap, FRA, deposit); for a floating leg the payment is known only until the next fixing.</li>
  <li><span class="who">Market data</span><b>Building the yield curve.</b> The zero-coupon curve is built at the standard maturities from the day's government bond prices (ÁKK reference yields), interbank rates (BUBOR) and swap rates.</li>
  <li><span class="who">Risk management</span><b>Mapping.</b> According to the model chosen: duration (the portfolio's $D^{*}$ and DV01), key rate deltas, or splitting the cash flows between standard points (RiskMetrics).</li>
  <li><span class="who">Risk management</span><b>Volatility and correlation.</b> The standard deviations and correlations, or the principal components, are estimated from the yield changes of the standard points with EWMA or GARCH.</li>
  <li><span class="who">Risk management</span><b>VaR and ES.</b> The VaR of the portfolio is calculated (for example 99%, 10 days, as in the internal model rules) and compared with the limit.</li>
  <li><span class="who">Control</span><b>Backtesting.</b> The actual daily results are compared with the previous day's VaR (Topic 2, traffic light). If there are many exceedances, the model, for example the model of curve movements, has to be reviewed.</li>
</ol>
</section>

<section class="sec" id="t4-fedezes">
<h2><span class="num">8</span>If VaR exceeds the limit: reducing the risk</h2>
<p>Question 4 of homework 1: the risk management system signals that the calculated VaR exceeds the limit by 20%. What transaction is needed, and in what amount? In the duration model VaR is proportional to DV01, so DV01 has to be reduced to the proportion of the limit:</p>
$$\frac{\text{VaR}_{\text{new}}}{\text{VaR}} = \frac{1}{1.2} \;\Rightarrow\; \text{DV01}_{\text{new}} = \frac{\text{DV01}}{1.2}, \qquad \Delta\text{DV01} = \text{DV01}\left(1 - \frac{1}{1.2}\right) = 16.7\%\cdot\text{DV01}$$
<div class="deal" data-deal="hedge"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">(a) Sale</span><p>For the portfolio of HUF 100 million with $D^{*} = 3$ above (DV01 = HUF 30,000), DV01 has to be cut by HUF 5,000 per bp. If we sell proportionally from every security, this is 16.7% of the portfolio, about HUF 16.7 million. If we sell only the security with the longest duration, less is enough.</p></div>
  <div class="fcard"><span class="flabel">(b) Interest rate swap (payer swap)</span><p>The DV01 of a 5-year swap paying fixed is about HUF 410 per bp for a notional of HUF 1 million (the fixed leg has $D^{*} \approx 4.3$, less the short duration of the floating leg). The notional needed, in HUF million: $5{,}000/410 \approx 12.2$. The bonds remain, and the interest rate risk falls.</p></div>
  <div class="fcard"><span class="flabel">(c) Forward sale, short position</span><p>Duration can also be reduced by selling bond futures or by selling a bond borrowed in a repo (short). The homework accepts this too, if the amount is calculated correctly from DV01.</p></div>
</div>
<div class="deal" data-deal="hedge-cf"></div>
<h3>How is the hedging swap concluded?</h3>
<ol class="steps">
  <li><span class="who">Precondition</span><b>Master agreement.</b> The fund manager and the bank sign an ISDA (or domestic, Banking Association) master agreement, with the corresponding collateral annex (CSA), which prescribes the daily exchange of collateral.</li>
  <li><span class="who">Front office</span><b>Request for a quote.</b> The dealer gives the maturity (5 years), the notional (HUF 12 million) and the direction (pays fixed). The bank's quote is the fixed swap rate, for example 6.00%.</li>
  <li><span class="who">Front office</span><b>Trade.</b> By telephone (on a recorded line) or on an electronic platform; from the moment of the trade both the bank and the fund are exposed to changes in interest rates, in opposite directions.</li>
  <li><span class="who">Back office</span><b>Confirmation.</b> Both parties confirm the details of the deal in writing; under EMIR it also has to be reported to a trade repository.</li>
  <li><span class="who">Risk management</span><b>Inclusion in VaR.</b> The fixed leg of the swap is mapped to the standard maturities (with negative present value), the floating leg to the date of the next fixing. From the next day the DV01 and VaR of the portfolio are below the limit.</li>
</ol>
</section>

<section class="sec" id="t4-hibak">
<h2><span class="num">9</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ Treating the yield change as a percentage (relative) change.</b><p class="ok">✓ For interest rates we calculate with absolute changes (basis points): $\Delta y = y_t - y_{t-1}$. So $\text{VaR} = D^{*}P\,z\,\sigma(\Delta y)$.</p></div>
  <div class="bad"><b>✗ Multiplying by Macaulay duration instead of modified duration.</b><p class="ok">✓ With discrete compounding $D^{*} = D/(1 + y/m)$; the two are equal only with continuous compounding.</p></div>
  <div class="bad"><b>✗ “If the duration of the portfolio is zero, it has no interest rate risk.”</b><p class="ok">✓ It is immune only to parallel shifts. It can lose on changes in slope or curvature (see Hull's example 14.5: DV01 = 1, yet VaR is 59 million dollars).</p></div>
  <div class="bad"><b>✗ In cash flow mapping, splitting the present value linearly by the distance of the maturities.</b><p class="ok">✓ The RiskMetrics method calculates α from the preservation of the variance (a quadratic equation); linear splitting is only the usual convention for key rate deltas.</p></div>
  <div class="bad"><b>✗ Regarding convexity as “favourable” for a short bond position.</b><p class="ok">✓ In a short position positive convexity increases the loss; duration VaR then underestimates it.</p></div>
  <div class="bad"><b>✗ Choosing the number of principal components mechanically on the basis of the variance explained.</b><p class="ok">✓ The choice depends on the portfolio: for a hedged (duration-neutral) portfolio the 3rd and further factors can also matter.</p></div>
</div>
</section>

<section class="sec" id="t4-quiz">
<h2><span class="num">10</span>Practice questions</h2>
<div class="quiz">
<details><summary>The yield of a 10-year zero-coupon bond is 5% (annual compounding). What are the modified duration and the convexity? How much does the price change for a yield increase of 100 bp with the approximations and exactly?</summary>
<div class="ans">$D = 10$, $D^{*} = 10/1.05 = 9.524$, $C = \frac{t(t + 1)}{(1 + y)^2} = \frac{110}{1.1025} = 99.77$. Duration: $-9.52\%$; with convexity: $-9.524\% + \tfrac12\cdot 99.77\cdot 0.01^2 = -9.524\% + 0.499\% = -9.03\%$; exactly: $(1.05/1.06)^{10} - 1 = -9.04\%$.</div></details>
<details><summary>A bond portfolio of HUF 50 million, D* = 4.5, the daily standard deviation of the yield is 6 bp. What are DV01 and the 10-day 99% VaR?</summary>
<div class="ans">$\text{DV01} = 4.5\cdot 50{,}000{,}000\cdot 0.0001 = 22{,}500$ HUF per bp. $\text{VaR} = 2.326\cdot 6\cdot\sqrt{10}\cdot 22{,}500 = 2.326\cdot 18.97\cdot 22{,}500 = 993{,}000$ HUF (about HUF 1 million, 2% of the portfolio).</div></details>
<details><summary>What has to be preserved in cash flow mapping, and why is the present value alone not enough?</summary>
<div class="ans">The present value and the risk (variance). If only the present value had to match, any split would do, but because of the volatilities and correlation of the two standard points the standard deviation depends on the split. The RiskMetrics method chooses the α at which the standard deviation of the mapped position equals that of the original cash flow (with interpolated volatility).</div></details>
<details><summary>In Hull's table of principal components the standard deviation of PC1 is 11.54 bp. How much does the 10-year yield change for a one standard deviation move in PC1? And the 2-year yield?</summary>
<div class="ans">10 years: $0.428\cdot 11.54 = 4.94$ bp. 2 years: $0.210\cdot 11.54 = 2.42$ bp. So the level shift is not completely parallel: the short end moves less.</div></details>
<details><summary>Why is the loss of the barbell portfolio smaller for a large parallel increase in yields than that of the bullet portfolio with the same duration?</summary>
<div class="ans">Because the convexity of the barbell portfolio is larger: its cash flows are more dispersed (convexity is $\sum t^2 w_t$, which for the same average time grows with the dispersion: $5^2 + \text{Var}(t)$). If, however, the curve steepens (long yields rise more), the barbell portfolio loses more because of the 10-year security.</div></details>
<details><summary>VaR exceeds the limit by 20%. The DV01 of the portfolio is HUF 40,000 per bp, that of a 3-year payer swap is HUF 270 per bp for HUF 1 million. How large a swap is needed?</summary>
<div class="ans">DV01 has to be reduced to HUF $40{,}000/1.2 = 33{,}333$ per bp, that is, by HUF $6{,}667$ per bp. The notional of the swap in HUF million: $6{,}667/270 \approx 24.7$. (Assumption: a parallel shift; if the maturity structures of the swap and the portfolio differ, curve risk remains.)</div></details>
</div>
</section>
`;

  // ---------- 2. Duration és konvexitás ----------
  function vizDur(root) {
    const f = frame(root, 'Price–yield curve: exact price, duration and convexity', 'The default setting is Hull\'s example 9.3. The dashed vertical line is the shocked yield.');
    let cm = 0;
    modeButtons(f, ['Continuous compounding (Hull)', 'Annual compounding', 'Semiannual compounding'], i => { cm = i; upd(); });
    const cpn = slider(f.ctr, { label: 'Coupon (annual)', min: 0, max: 0.15, step: 0.005, value: 0.10, format: p1 }, upd);
    const mat = slider(f.ctr, { label: 'Maturity (years)', min: 1, max: 30, step: 0.5, value: 3, format: n1 }, upd);
    const yld = slider(f.ctr, { label: 'Yield y', min: 0.005, max: 0.15, step: 0.0025, value: 0.12, format: p2 }, upd);
    const dy = slider(f.ctr, { label: 'Yield change Δy', min: -0.03, max: 0.03, step: 0.0005, value: 0.01, format: v => (v > 0 ? '+' : '') + n0(v * 10000) + ' bp' }, upd);
    function upd() {
      const c = cpn.value, T = cm === 1 ? Math.max(1, Math.round(mat.value)) : mat.value, y0 = yld.value, d = dy.value;
      const b = bond(c, T, y0, cm), P0 = b.P, lo = Math.max(0.0005, y0 - 0.04), hi = y0 + 0.04, ys = [];
      for (let k = 0; k <= 120; k++) ys.push(lo + (hi - lo) * k / 120);
      const exact = ys.map(y => [y, price(c, T, y, cm)]);
      const lin = ys.map(y => [y, P0 * (1 - b.Dm * (y - y0))]);
      const quad = ys.map(y => [y, P0 * (1 - b.Dm * (y - y0) + 0.5 * b.C * (y - y0) ** 2)]);
      const y1 = y0 + d, Pex = price(c, T, y1, cm), Pl = P0 * (1 - b.Dm * d), Pq = P0 * (1 - b.Dm * d + 0.5 * b.C * d * d);
      const pmin = Math.min(...exact.map(p => p[1])), pmax = Math.max(...exact.map(p => p[1]));
      draw(f.plot, {
        width: 760, height: 340,
        x: { domain: [lo, hi], label: 'Yield y', format: p1 },
        y: { domain: [Math.max(0, pmin - (pmax - pmin) * 0.1), pmax + (pmax - pmin) * 0.08], label: 'Price (for a face value of 100)', format: n0 },
        legend: [{ label: 'Exact price', color: C1 }, { label: 'Duration (tangent)', color: C2 }, { label: 'Duration + convexity', color: C4 }],
        series: [{ type: 'line', data: exact, color: C1, width: 3, name: 'Exact price' }, { type: 'line', data: lin, color: C2, width: 2, dash: '7 4', name: 'Duration' },
          { type: 'line', data: quad, color: C4, width: 2, dash: '2 3', name: 'Duration + convexity' }, { type: 'vline', value: y1, color: MUTED, dash: '4 4' },
          { type: 'points', data: [[y0, P0]], color: MUTED, r: 5, name: 'Today\'s price' }, { type: 'points', data: [[y1, Pex]], color: C1, r: 6, name: 'Exact' },
          { type: 'points', data: [[y1, Pl]], color: C2, r: 5, name: 'Duration' }, { type: 'points', data: [[y1, Pq]], color: C4, r: 4, name: 'Dur. + konv.' }],
        labels: [{ x: y0, y: P0, text: 'today', dx: 8, dy: -10, anchor: 'start' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>y = ${p2(p[0])}<br>P = ${n3(p[1])}`,
      });
      const ch = v => (v - P0) / P0;
      f.out.innerHTML = `<span>Price: <b>${n3(P0)}</b></span><span>D = <b>${n3(b.D)}</b> years, D* = <b>${n3(b.Dm)}</b></span><span>Convexity C = <b>${n2(b.C)}</b></span><span>DV01 = <b>${n3(b.Dm * P0 * 1e-4)}</b> / face value of 100</span> <span>Exact price change: <b>${p2(ch(Pex))}</b></span><span>with duration: <b>${p2(ch(Pl))}</b></span><span>+ convexity: <b>${p2(ch(Pq))}</b></span>`;
      const fl = b.flows, show = fl.length <= 4 ? fl : [fl[0], fl[1], null, fl[fl.length - 1]];
      const dfTex = t => cm === 0 ? String.raw`e^{-${F(y0, 4)}\cdot ${F(t, 1)}}` : String.raw`(1 + ${F(y0 / b.fr, 4)})^{-${F(t * b.fr, 0)}}`;
      explain(f.calc, null, [
        [`<b>The price</b> is the sum of the present values of the cash flows (${b.fr === 2 ? 'semiannual' : 'annual'} coupon payments, ${fl.length} payments, ${cm === 0 ? 'continuous' : cm === 1 ? 'annual' : 'semiannual'} compounding):`,
          String.raw`P = ${show.map(x => x ? `${F(x.cf, 2)}\\cdot ${dfTex(x.t)}` : '\\dots').join(' + ')} = ${F(P0, 3)}`],
        ['<b>Macaulay duration</b>: we weight every date by the ratio of its present value to the total price (\\(w_t = PV_t/P\\)):',
          String.raw`D = \sum_t t\,w_t = ${show.map(x => x ? `${F(x.t, 1)}\\cdot ${F(x.pv / P0, 3)}` : '\\dots').join(' + ')} = ${F(b.D, 3)} \text{ years}`],
        [cm === 0 ? '<b>3. Modified duration</b> with continuous compounding equals Macaulay duration:' : `<b>3. Modified duration</b>: we divide Macaulay duration by \\((1 + y/m)\\), where \\(m = ${b.fr}\\):`,
          cm === 0 ? String.raw`D^{*} = D = ${F(b.Dm, 3)}` : String.raw`D^{*} = \frac{${F(b.D, 3)}}{1 + ${F(y0, 4)}/${b.fr}} = ${F(b.Dm, 3)}`],
        ['<b>Convexity</b>: the average weighted by the square of time (in the discrete case by \\(t(t + 1/m)\\)), divided by the square of the growth factor:',
          cm === 0 ? String.raw`C = \sum_t t^2 w_t = ${F(b.C, 3)}` : String.raw`C = \frac{\sum_t t\,(t + 1/${b.fr})\,w_t}{(1 + ${F(y0, 4)}/${b.fr})^2} = ${F(b.C, 3)}`],
        [`<b>The price change for a yield change of ${(d >= 0 ? '+' : '') + n0(d * 10000)} bp.</b> Duration is the tangent of the curve (linear), convexity is a quadratic correction:`,
          String.raw`\frac{\Delta P}{P} \approx -${F(b.Dm, 3)}\cdot ${FP(d, 4)} + \tfrac12\cdot ${F(b.C, 2)}\cdot ${FP(d, 4)}^2 = ${Pc(-b.Dm * d, 3)} + ${Pc(0.5 * b.C * d * d, 3)} = ${Pc(ch(Pq), 3)}`],
        ['<b>Exact repricing</b> with the shocked yield, and the errors of the approximations:',
          String.raw`\frac{P(y + \Delta y) - P}{P} = \frac{${F(Pex, 3)} - ${F(P0, 3)}}{${F(P0, 3)}} = ${Pc(ch(Pex), 3)}; \quad \text{error: } ${Pc(ch(Pl) - ch(Pex), 3)} \text{ (duration)}, \; ${Pc(ch(Pq) - ch(Pex), 4)} \text{ (with convexity)}`],
        ['The duration error always has the same sign: the tangent runs below the curve, because the curve is convex. The error is roughly \\(\\tfrac12 C(\\Delta y)^2\\), so it grows with the square of the yield change: negligible for a small shock, but not for a large one (long maturity, 10-day 99% horizon).', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Duration-VaR a futamidő függvényében ----------
  function vizDVaR(root) {
    const f = frame(root, 'Bond VaR as a function of maturity: duration, duration + convexity, full revaluation', 'A bond with a market value of HUF 100 million, annual compounding and coupon payments. VaR is in per cent of the value of the position.');
    let conf = 0.99, T = 10, side = 1;
    const box = document.createElement('div'); box.className = 'controls';
    [['95%, 1 day', 0.95, 1], ['99%, 1 day', 0.99, 1], ['99%, 10 days', 0.99, 10]].forEach(([l, a, t], i) => { const b = document.createElement('button'); b.className = 'btn' + (i === 2 ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { conf = a; T = t; [...box.children].forEach(x => x.classList.toggle('on', x === b)); upd(); }); box.appendChild(b); });
    f.ctr.before(box);
    modeButtons(f, ['Long (owns it)', 'Short (sold it)'], i => { side = i === 0 ? 1 : -1; upd(); });
    const sig = slider(f.ctr, { label: 'Daily standard deviation of the yield σ(Δy)', min: 0.0002, max: 0.0025, step: 0.0001, value: 0.0008, format: v => n0(v * 10000) + ' bp' }, upd);
    const cpn = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const yld = slider(f.ctr, { label: 'Yield y', min: 0.01, max: 0.12, step: 0.0025, value: 0.06, format: p2 }, upd);
    const sel = slider(f.ctr, { label: 'Highlighted maturity (for the calculation)', min: 1, max: 30, step: 1, value: 10, format: v => n0(v) + ' year' }, upd);
    const V = 100e6;
    function upd() {
      const z = -normInv(1 - conf), s = sig.value, c = cpn.value, y = yld.value, dY = z * s * Math.sqrt(T);
      const row = M => { const b = bond(c, M, y, 1), Pw = price(c, M, y + side * dY, 1);
        return { b, dur: b.Dm * dY, dc: b.Dm * dY - side * 0.5 * b.C * dY * dY, full: -side * (Pw - b.P) / b.P }; };
      const Ms = Array.from({ length: 30 }, (_, i) => i + 1), R = Ms.map(row), K = row(sel.value);
      const ymax = Math.max(...R.map(r => Math.max(r.dur, r.dc, r.full)));
      draw(f.plot, {
        width: 760, height: 330,
        x: { domain: [1, 30], label: 'Maturity (years)', format: n0 },
        y: { domain: [0, ymax * 1.08], label: 'VaR in % of the position', format: p0 },
        legend: [{ label: 'Duration (delta-normal)', color: C2 }, { label: 'Duration + convexity', color: C4 }, { label: 'Full revaluation', color: C1 }],
        series: [{ type: 'line', data: Ms.map((M, i) => [M, R[i].dur]), color: C2, width: 2.5, dash: '7 4', name: 'Duration' },
          { type: 'line', data: Ms.map((M, i) => [M, R[i].dc]), color: C4, width: 2, dash: '2 3', name: 'Duration + convexity' },
          { type: 'line', data: Ms.map((M, i) => [M, R[i].full]), color: C1, width: 3, name: 'Full revaluation' }, { type: 'vline', value: sel.value, color: MUTED, dash: '3 3' },
          { type: 'points', data: [[sel.value, K.full]], color: C1, r: 5, name: 'Highlighted' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n0(p[0])} years<br>VaR = ${p2(p[1])}`,
      });
      const err = (K.dur - K.full) / K.full;
      f.out.innerHTML = `<span>Yield shock: <b>${side > 0 ? '+' : '−'}${n1(dY * 10000)} bp</b></span><span>${n0(sel.value)} years: D* = <b>${n2(K.b.Dm)}</b>, C = <b>${n1(K.b.C)}</b></span><span>VaR with duration: <b>HUF ${ft(K.dur * V)}</b></span><span>with full revaluation: <b>HUF ${ft(K.full * V)}</b></span><span>Duration ${err > 0 ? 'over' : 'under'}estimates it by <b>${p1(Math.abs(err))}</b></span>`;
      explain(f.calc, null, [
        ['<b>The VaR of the yield change</b>: the multiplier, the daily standard deviation and the square root of time. This is the most by which the yield ' + (side > 0 ? 'rises' : 'falls') + '  with the given probability (' + (side > 0 ? 'a long position loses when it rises' : 'a short position loses when it falls') + '):',
          String.raw`\text{VaR}(\Delta y) = ${F(z, 3)}\cdot ${F(s * 10000, 0)}\text{ bp}\cdot\sqrt{${T}} = ${F(dY * 10000, 1)}\text{ bp}`],
        [`<b>The modified duration and convexity of the ${n0(sel.value)}-year bond</b> (coupon ${p1(c)}, yield ${p2(y)}):`,
          String.raw`D = ${F(K.b.D, 3)}, \quad D^{*} = \frac{${F(K.b.D, 3)}}{1 + ${F(y, 4)}} = ${F(K.b.Dm, 3)}, \quad C = ${F(K.b.C, 2)}`],
        ['<b>Duration-based (delta-normal) VaR</b>, following the formula of the lecture:',
          String.raw`\text{VaR} = D^{*}\cdot P\cdot\text{VaR}(\Delta y) = ${F(K.b.Dm, 3)}\cdot 100{,}000{,}000\cdot ${F(dY, 5)} = ${FT(K.dur * V)} \text{ HUF}`],
        ['<b>Corrected with convexity.</b> For a long position convexity reduces the loss, for a short one it increases it:',
          String.raw`\text{VaR} \approx \Big(D^{*}\,\Delta y ${side > 0 ? '-' : '+'} \tfrac12 C\,\Delta y^2\Big) P = \big(${Pc(K.b.Dm * dY, 3)} ${side > 0 ? '-' : '+'} ${Pc(0.5 * K.b.C * dY * dY, 3)}\big)\cdot P = ${FT(K.dc * V)} \text{ HUF}`],
        ['<b>Full revaluation</b>: we reprice the bond with the shocked yield. This is the “exact” value if the yield change really is this large:',
          String.raw`\text{VaR} = \frac{|P(y ${side > 0 ? '+' : '-'} ${F(dY, 5)}) - P(y)|}{P(y)}\cdot V = ${Pc(K.full, 3)}\cdot 100{,}000{,}000 = ${FT(K.full * V)} \text{ HUF}`],
        ['Duration grows almost linearly with maturity (for a coupon bond it tends to a limit), and so does VaR. The effect of convexity is proportional to the square of the shock: over a 10-day, 99% horizon and with a maturity of 15–30 years it is already a difference of a few per cent.', null],
      ]);
    }
    upd();
  }

  // ---------- 4. Cash-flow leképezés ----------
  function vizCF(root) {
    const f = frame(root, 'Cash flow mapping (RiskMetrics): preserving the present value and the variance', 'The 5-year and 7-year yields and volatilities come from Hull\'s example; the data of the other standard points are illustrative.');
    const VX = [1, 2, 3, 5, 7, 10], RT = [0.040, 0.046, 0.051, 0.060, 0.070, 0.074], VOL = [0.0012, 0.0022, 0.0032, 0.0050, 0.0058, 0.0075];
    const tt = slider(f.ctr, { label: 'Time of the cash flow t (years)', min: 1, max: 10, step: 0.25, value: 6.5, format: n2 }, upd);
    const rho = slider(f.ctr, { label: 'Correlation of the prices of the two neighbouring points ρ', min: -0.5, max: 1, step: 0.01, value: 0.6, format: n2 }, upd);
    const amt = 10000;
    const g1 = document.createElement('div'), g2 = document.createElement('div');
    function upd() {
      const t = tt.value, r = rho.value;
      let i = VX.findIndex(v => v >= t); if (i <= 0) i = 1;
      const a = VX[i - 1], b = VX[i], h = (t - a) / (b - a);
      const rt = RT[i - 1] + h * (RT[i] - RT[i - 1]), st = VOL[i - 1] + h * (VOL[i] - VOL[i - 1]), s1 = VOL[i - 1], s2 = VOL[i];
      const PV = amt / Math.pow(1 + rt, t);
      const A = s1 * s1 + s2 * s2 - 2 * r * s1 * s2, B = -2 * s2 * s2 + 2 * r * s1 * s2, Cq = s2 * s2 - st * st, disc = B * B - 4 * A * Cq;
      const roots = disc >= 0 && A > 1e-14 ? [(-B - Math.sqrt(disc)) / (2 * A), (-B + Math.sqrt(disc)) / (2 * A)] : [];
      const ok = roots.filter(x => x >= -1e-9 && x <= 1 + 1e-9), al = ok.length ? Math.min(1, Math.max(0, ok[0])) : NaN;
      const sm = x => Math.sqrt(Math.max(0, x * x * s1 * s1 + (1 - x) ** 2 * s2 * s2 + 2 * r * x * (1 - x) * s1 * s2));
      f.plot.innerHTML = ''; f.plot.className = 'plot twin'; f.plot.append(g1, g2);
      const segs = [{ type: 'segment', from: [t, 0], to: [t, PV], color: C4, width: 10 }];
      if (isFinite(al)) segs.push({ type: 'segment', from: [a, 0], to: [a, al * PV], color: C1, width: 10 }, { type: 'segment', from: [b, 0], to: [b, (1 - al) * PV], color: C2, width: 10 });
      draw(g1, {
        width: 420, height: 300, autoFit: false,
        x: { domain: [0, 10.5], label: 'Maturity (years)', format: n0 }, y: { domain: [0, 10000], label: 'Present value ($)', format: n0 },
        legend: [{ label: 'Original PV', color: C4 }, { label: `${a}-year point`, color: C1 }, { label: `${b}-year point`, color: C2 }],
        series: segs.concat([{ type: 'points', data: VX.map(v => [v, 0]), color: MUTED, r: 3, ring: false, name: 'Standard maturity' }]),
        labels: [{ x: t, y: PV, text: n0(PV), dy: -10 }].concat(isFinite(al) ? [{ x: a, y: al * PV, text: n0(al * PV), dy: -10 }, { x: b, y: (1 - al) * PV, text: n0((1 - al) * PV), dy: -10 }] : []),
        tooltip: (p, s) => `${s.name}: ${n0(p[0])} years`,
      });
      const xs = Array.from({ length: 81 }, (_, k) => -0.2 + 1.6 * k / 80);
      draw(g2, {
        width: 420, height: 300,
        x: { domain: [-0.2, 1.4], label: 'α (share assigned to the lower point)', format: n1 }, y: { domain: [0, Math.max(s1, s2, st) * 100 * 1.25], label: 'Standard deviation of the mapped position (%)', format: n2 },
        legend: [{ label: 'σ(α)', color: C1 }, { label: `target: σ(${n2(t)}) = ${n3(st * 100)}%`, color: C4 }],
        series: [{ type: 'line', data: xs.map(x => [x, sm(x) * 100]), color: C1, width: 2.5, name: 'σ(α)' },
          { type: 'hline', value: st * 100, color: C4, dash: '6 4' }, { type: 'vline', value: 0, color: MUTED, dash: '2 4' }, { type: 'vline', value: 1, color: MUTED, dash: '2 4' },
          { type: 'points', data: roots.filter(x => x > -0.2 && x < 1.4).map(x => [x, st * 100]), color: C4, r: 5, name: 'Root' }],
        tooltip: (p, s) => `${s.name}<br>α = ${n3(p[0])}<br>σ = ${n3(p[1])}%`,
      });
      const z = 2.326;
      const linA = (b - t) / (b - a);
      f.out.innerHTML = isFinite(al) ? `<span>Interpolated yield: <b>${p2(rt)}</b>, volatility: <b>${n3(st * 100)}%</b></span><span>PV = <b>${n0(PV)} &#36;</b></span><span>α = <b>${n3(al)}</b>: <b>${n0(al * PV)} &#36;</b> to ${a} years, <b>${n0((1 - al) * PV)} &#36;</b> to ${b} years</span><span>1-day 99% VaR: <b>${n0(z * st * PV)} &#36;</b></span><span>Linear (key rate) split: ${n0(linA * 100)}% / ${n0(100 - linA * 100)}%</span>`
        : `<span>With this correlation there is no solution between 0 and 1: the two points together cannot reproduce the target volatility. Choose a larger ρ!</span>`;
      explain(f.calc, null, [
        [`<b>The neighbouring standard points</b> for the ${n2(t)}-year cash flow: ${a} and ${b} years. We interpolate the yield and the volatility of the price linearly (the weight is \\(h = (t - ${a})/(${b} - ${a}) = ${F(h, 3)}\\)):`,
          String.raw`r_{t} = ${Pc(RT[i - 1], 2)} + ${F(h, 3)}\cdot(${Pc(RT[i], 2)} - ${Pc(RT[i - 1], 2)}) = ${Pc(rt, 3)}, \qquad \sigma_{t} = ${F(s1 * 100, 2)}\% + ${F(h, 3)}\cdot(${F(s2 * 100, 2)}\% - ${F(s1 * 100, 2)}\%) = ${F(st * 100, 3)}\%`],
        ['<b>The present value</b> with the interpolated yield:', String.raw`PV = \frac{10{,}000}{(1 + ${F(rt, 4)})^{${F(t, 2)}}} = ${F(PV, 1)}`],
        ['<b>Matching the variance.</b> If we place a share of \\(\\alpha\\) at the lower point and \\(1 - \\alpha\\) at the upper one, the variance of the mapped position should equal that of the original:',
          String.raw`${F(st * 100, 3)}^2 = ${F(s1 * 100, 2)}^2\alpha^2 + ${F(s2 * 100, 2)}^2(1 - \alpha)^2 + 2\cdot ${FP(r, 2)}\cdot ${F(s1 * 100, 2)}\cdot ${F(s2 * 100, 2)}\,\alpha(1 - \alpha)`],
        ['<b>Rearranged, a quadratic equation</b> in \\(\\alpha\\) (\\(a\\alpha^2 + b\\alpha + c = 0\\), with the numbers in %²):',
          String.raw`${F(A * 1e4, 4)}\,\alpha^2 ${B < 0 ? '-' : '+'} ${F(Math.abs(B) * 1e4, 4)}\,\alpha ${Cq < 0 ? '-' : '+'} ${F(Math.abs(Cq) * 1e4, 4)} = 0 \;\Rightarrow\; \alpha = ${roots.length ? roots.map(x => F(x, 4)).join('\\text{ or }') : '\\text{no real root}'}`],
        [isFinite(al) ? '<b>5. We choose the root between 0 and 1</b> and split the present value in this proportion. The present values of the two zero-coupon positions add up to the original, and so does the variance of the pair:' : '<b>5. There is no root between 0 and 1.</b> In this case we place the whole present value at the nearer point.',
          isFinite(al) ? String.raw`${F(PV, 1)}\cdot ${F(al, 4)} = ${F(al * PV, 1)} \;\; (${a}\text{ years}), \qquad ${F(PV, 1)}\cdot ${F(1 - al, 4)} = ${F((1 - al) * PV, 1)} \;\; (${b}\text{ years})` : null],
        ['<b>VaR</b> is simple from here: the daily standard deviation of the mapped position in dollars is \\(PV\\cdot\\sigma_t\\), and the 99% 1-day VaR is 2.326 times this. For a whole bond we map every cash flow in this way, add them up at the standard points, and calculate with the matrix formula of Topic 3.',
          String.raw`\text{VaR}_{99\%} = 2.326\cdot ${F(PV, 1)}\cdot ${F(st * 100, 3)}\% = ${F(z * st * PV, 1)} \text{ \$}`],
        [`Comparison: the usual linear split of key rate deltas would divide the ${n2(t)}-year exposure in the ratio ${n3(linA)} : ${n3(1 - linA)}, which differs from α: RiskMetrics preserves the variance, the linear rule the yield sensitivity.`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. Nem párhuzamos eltolódás: golyó vs. súlyzó ----------
  function vizShift(root) {
    const f = frame(root, 'Bullet and barbell portfolio: same duration, different curve risk', 'Both portfolios have a present value of 100 and a duration of 5 years (continuous compounding, zero-coupon bonds). The curve moves according to the Nelson–Siegel model (τ = 2 years).');
    const tau = 2, B0 = 0.065, B1 = -0.025, B2 = 0.015;
    const L1 = t => t <= 1e-9 ? 1 : (1 - Math.exp(-t / tau)) / (t / tau), L2 = t => L1(t) - Math.exp(-t / tau);
    const curve = (b0, b1, b2) => t => b0 + b1 * L1(t) + b2 * L2(t);
    const box = document.createElement('div'); box.className = 'controls';
    const d0 = slider(f.ctr, { label: 'Δβ₀ level', min: -0.02, max: 0.02, step: 0.0005, value: 0.01, format: v => (v > 0 ? '+' : '') + bp(v) }, upd);
    const d1 = slider(f.ctr, { label: 'Δβ₁ short end (slope)', min: -0.02, max: 0.02, step: 0.0005, value: 0, format: v => (v > 0 ? '+' : '') + bp(v) }, upd);
    const d2 = slider(f.ctr, { label: 'Δβ₂ curvature (hump)', min: -0.03, max: 0.03, step: 0.0005, value: 0, format: v => (v > 0 ? '+' : '') + bp(v) }, upd);
    [['Parallel +100 bp', 0.01, 0, 0], ['Steepening', 0, -0.015, 0], ['Flattening', 0, 0.015, 0], ['Hump +150 bp', 0, 0, 0.015], ['Alaphelyzet', 0, 0, 0]].forEach(([l, a, b, c]) => {
      const bt = document.createElement('button'); bt.className = 'btn'; bt.textContent = l;
      bt.addEventListener('click', () => { d0.value = a; d1.value = b; d2.value = c; upd(); }); box.appendChild(bt); });
    f.ctr.before(box);
    const PF = { bullet: [[5, 100]], barbell: [[2, 62.5], [10, 37.5]] };
    const g1 = document.createElement('div'), g2 = document.createElement('div');
    function upd() {
      const base = curve(B0, B1, B2), sh = curve(B0 + d0.value, B1 + d1.value, B2 + d2.value), dy = t => sh(t) - base(t);
      const dP = pf => pf.reduce((s, [t, pv]) => s + pv * (Math.exp(-dy(t) * t) - 1), 0);
      const durEst = pf => -5 * 100 * dy(5); // a duration-modell: mindkét portfólió D = 5, a görbe 5 éves pontjának változását látja
      const Ts = Array.from({ length: 61 }, (_, k) => k * 0.5);
      f.plot.innerHTML = ''; f.plot.className = 'plot twin'; f.plot.append(g1, g2);
      draw(g1, {
        width: 420, height: 300,
        x: { domain: [0, 30], label: 'Maturity (years)', format: n0 }, y: { domain: [0.03, 0.1], label: 'Zero-coupon yield', format: p1 },
        legend: [{ label: 'Today\'s curve', color: MUTED }, { label: 'Shocked curve', color: C1 }],
        series: [{ type: 'line', data: Ts.map(t => [t, base(t)]), color: MUTED, width: 2, dash: '6 4', name: 'Today' }, { type: 'line', data: Ts.map(t => [t, sh(t)]), color: C1, width: 2.5, name: 'Shocked' },
          { type: 'points', data: [[5, sh(5)]], color: C4, r: 6, name: 'Bullet (5 years)' }, { type: 'points', data: [[2, sh(2)], [10, sh(10)]], color: C2, r: 6, name: 'Barbell (2 and 10 years)' }],
        labels: [{ x: 5, y: sh(5), text: 'bullet', dy: -12 }, { x: 10, y: sh(10), text: 'barbell', dy: 16 }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n1(p[0])} years: ${p2(p[1])}<br>change: ${n0(dy(p[0]) * 1e4)} bp`,
      });
      const bu = dP(PF.bullet), ba = dP(PF.barbell), de = durEst(), mx = Math.max(Math.abs(bu), Math.abs(ba), Math.abs(de), 0.5) * 1.05;
      g2.innerHTML = `<div class="dbars">${dbar('Bullet (5-year zero-coupon)', bu, mx, n3(bu))}${dbar('Barbell (2 + 10 years)', ba, mx, n3(ba))}${dbar('Duration model (for both)', de, mx, n3(de))}${dbar('Barbell − bullet', ba - bu, mx, n3(ba - bu), true)}</div>
        <p class="small">The change in value for a present value of 100. Key rate sensitivity (DV01 at the point, for 1 bp): bullet: 5 years → ${n3(100 * 5 * 1e-4)}; barbell: 2 years → ${n3(62.5 * 2 * 1e-4)}, 10 years → ${n3(37.5 * 10 * 1e-4)}.</p>`;
      f.out.innerHTML = `<span>Yield change: 2 years <b>${n0(dy(2) * 1e4)} bp</b>, 5 years <b>${n0(dy(5) * 1e4)} bp</b>, 10 years <b>${n0(dy(10) * 1e4)} bp</b></span><span>Bullet: <b>${n3(bu)}</b></span><span>Barbell: <b>${n3(ba)}</b></span>`;
      explain(f.calc, null, [
        ['<b>The yield change by maturity</b> with the Nelson–Siegel loadings: the level moves every maturity equally, \\(\\beta_1\\) mainly the short end, and \\(\\beta_2\\) the middle maturities:',
          String.raw`\Delta y(t) = \Delta\beta_0 + \Delta\beta_1 L_1(t) + \Delta\beta_2 L_2(t): \quad \Delta y(2) = ${F(dy(2) * 1e4, 1)}, \; \Delta y(5) = ${F(dy(5) * 1e4, 1)}, \; \Delta y(10) = ${F(dy(10) * 1e4, 1)} \text{ bp}`],
        ['<b>Exact repricing of the bullet portfolio</b> (continuous compounding, the zero-coupon price is \\(e^{-y t}\\)):',
          String.raw`\Delta P_{\text{bullet}} = 100\left(e^{-${FP(dy(5), 5)}\cdot 5} - 1\right) = ${F(bu, 3)}`],
        ['<b>The two positions of the barbell portfolio</b> move separately:',
          String.raw`\Delta P_{\text{barbell}} = 62.5\left(e^{-${FP(dy(2), 5)}\cdot 2} - 1\right) + 37.5\left(e^{-${FP(dy(10), 5)}\cdot 10} - 1\right) = ${F(ba, 3)}`],
        ['<b>The duration model</b> describes both portfolios with a single number (\\(D = 5\\), \\(P = 100\\)) and assumes a parallel shift. If we take the change in the 5-year yield as the basis:',
          String.raw`\Delta P \approx -D\cdot P\cdot\Delta y = -5\cdot 100\cdot ${FP(dy(5), 5)} = ${F(de, 3)}`],
        ['For a parallel shift the two portfolios move almost equally (the barbell does slightly better because of its larger convexity). For a steepening (the short yield falls, the long one hardly changes) or a hump, however, the difference is many times larger than the effect of convexity: duration does not measure this risk at all.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Főkomponensek ----------
  const PCM = [1, 2, 3, 5, 7, 10, 20, 30];
  const PCL = [[0.083, -0.242, 0.685, -0.682, -0.006, -0.025, -0.021, -0.004], [0.210, -0.465, 0.376, 0.574, -0.517, -0.031, 0.011, -0.008], [0.286, -0.467, 0.006, 0.185, 0.728, 0.347, 0.106, -0.074],
    [0.386, -0.315, -0.332, -0.145, 0.061, -0.604, -0.348, 0.361], [0.430, -0.099, -0.349, -0.265, -0.266, -0.008, 0.263, -0.688], [0.428, 0.119, -0.153, -0.172, -0.269, 0.515, 0.254, 0.589],
    [0.426, 0.394, 0.172, 0.099, 0.027, 0.244, -0.722, -0.205], [0.411, 0.478, 0.323, 0.204, 0.234, -0.434, 0.461, 0.036]];
  const PCS = [11.54, 3.55, 1.78, 1.25, 0.91, 0.69, 0.62, 0.57];

  function vizPCA(root) {
    const f = frame(root, 'The first three principal components of US government bond yields (Hull 14.3–14.4)', 'Left: the factor loadings as a function of maturity. Right: the change in the curve if the factors move by the given number of standard deviations.');
    const s1 = slider(f.ctr, { label: 'PC1 (level), in standard deviations', min: -3, max: 3, step: 0.1, value: 1, format: v => n1(v) + ' σ' }, upd);
    const s2 = slider(f.ctr, { label: 'PC2 (slope), in standard deviations', min: -3, max: 3, step: 0.1, value: 0, format: v => n1(v) + ' σ' }, upd);
    const s3 = slider(f.ctr, { label: 'PC3 (curvature), in standard deviations', min: -3, max: 3, step: 0.1, value: 0, format: v => n1(v) + ' σ' }, upd);
    const g1 = document.createElement('div'), g2 = document.createElement('div'), g3 = document.createElement('div');
    function upd() {
      const sc = [s1.value, s2.value, s3.value];
      const dr = PCM.map((m, j) => [m, sc.reduce((a, s, k) => a + s * PCS[k] * PCL[j][k], 0)]);
      f.plot.innerHTML = ''; f.plot.className = 'plot';
      const tw = document.createElement('div'); tw.className = 'twin'; tw.append(g1, g2); f.plot.append(tw, g3);
      const cols = [C1, C2, C4], nm = ['PC1: level', 'PC2: slope', 'PC3: curvature'];
      draw(g1, {
        width: 420, height: 300,
        x: { domain: [0, 30], label: 'Maturity (years)', format: n0 }, y: { domain: [-0.6, 0.8], label: 'Factor loading', format: n1 },
        legend: nm.map((l, k) => ({ label: l, color: cols[k] })),
        series: [0, 1, 2].map(k => ({ type: 'line', data: PCM.map((m, j) => [m, PCL[j][k]]), color: cols[k], width: 2.5, name: nm[k] }))
          .concat([0, 1, 2].map(k => ({ type: 'points', data: PCM.map((m, j) => [m, PCL[j][k]]), color: cols[k], r: 3.5, name: nm[k] })), [{ type: 'hline', value: 0, color: MUTED, dash: '2 4' }]),
        tooltip: (p, s) => `<b>${s.name}</b><br>${n0(p[0])} years: ${n3(p[1])}`,
      });
      const mx = Math.max(6, ...dr.map(p => Math.abs(p[1]))) * 1.15;
      draw(g2, {
        width: 420, height: 300,
        x: { domain: [0, 30], label: 'Maturity (years)', format: n0 }, y: { domain: [-mx, mx], label: 'Yield change (bp)', format: n0 },
        legend: [{ label: 'Change in the curve', color: C1 }],
        series: [{ type: 'area', data: dr, color: C1, opacity: 0.18, base: 0 }, { type: 'line', data: dr, color: C1, width: 2.5, name: 'Δr' }, { type: 'points', data: dr, color: C1, r: 4, name: 'Δr' }, { type: 'hline', value: 0, color: MUTED, dash: '2 4' }],
        tooltip: (p, s) => `${n0(p[0])} years: ${n2(p[1])} bp`,
      });
      const tot = PCS.reduce((a, s) => a + s * s, 0);
      let cum = 0;
      g3.innerHTML = `<div class="dbars">${PCS.map((s, k) => { cum += s * s; return dbar(`PC${k + 1}: ${n1(s * s / tot * 100)}%`, s * s / tot, 1, `Σ ${n1(cum / tot * 100)}%`, k < 3); }).join('')}</div>`;
      f.out.innerHTML = `<span>Total variance: <b>${n1(tot)} bp²</b></span><span>The first three factors: <b>${p1((PCS[0] ** 2 + PCS[1] ** 2 + PCS[2] ** 2) / tot)}</b></span><span>1 year: <b>${n2(dr[0][1])} bp</b>, 10 years: <b>${n2(dr[5][1])} bp</b>, 30 years: <b>${n2(dr[7][1])} bp</b></span>`;
      explain(f.calc, null, [
        ['<b>The change in the curve</b> is the sum of the factors: the change in every maturity is the sum of products of the factor scores and the loadings. The score here is \\(f_k = (\\text{number of standard deviations})\\cdot s_k\\):',
          String.raw`\Delta r_j = \sum_{k=1}^{3} L_{jk} f_k, \qquad f = (${sc.map((s, k) => F(s * PCS[k], 2)).join(';\ ')}) \text{ bp}`],
        ['<b>For example, the 10-year yield</b> (the loadings from the 10-year row: 0.428; 0.119; −0.153):',
          String.raw`\Delta r_{10} = 0.428\cdot ${FP(sc[0] * PCS[0], 2)} + 0.119\cdot ${FP(sc[1] * PCS[1], 2)} - 0.153\cdot ${FP(sc[2] * PCS[2], 2)} = ${F(dr[5][1], 2)} \text{ bp}`],
        ['<b>The importance of the factors</b> can be measured by the standard deviation of the scores. The sum of the variances is the sum of the variances of the 8 yields, so their ratio is the share explained:',
          String.raw`\sum_k s_k^2 = 11.54^2 + 3.55^2 + \dots + 0.57^2 = ${F(tot, 1)}, \qquad \frac{11.54^2}{${F(tot, 1)}} = ${Pc(PCS[0] ** 2 / tot, 1)}`],
        ['The sum of the squared loadings is 1 for every factor (unit vectors), and the factors are uncorrelated. A one standard deviation move in PC1 therefore changes the 1-year yield by only 0.96 bp and the 10-year one by 4.94 bp: even the “level shift” is not perfectly parallel.', null],
      ]);
    }
    upd();
  }

  function vizPCAVaR(root) {
    const f = frame(root, 'The VaR of the bond portfolio with different curve models (the portfolio of Hull 14.5)', 'The exposures are in million dollars, for a yield change of 1 basis point (key rate deltas). The factors are from Hull\'s Tables 14.3–14.4.');
    const lab = ['2 years', '3 years', '5 years', '7 years', '10 years'], idx = [1, 2, 3, 4, 5], def = [10, 4, -8, -7, 2];
    const sl = lab.map((l, i) => slider(f.ctr, { label: `δ ${l}`, min: -15, max: 15, step: 1, value: def[i], format: v => (v > 0 ? '+' : '') + n0(v) }, upd));
    function upd() {
      const del = Array(8).fill(0); idx.forEach((j, i) => { del[j] = sl[i].value; });
      const e = PCS.map((s, k) => del.reduce((a, d, j) => a + d * PCL[j][k], 0));
      const sdK = K => Math.sqrt(e.slice(0, K).reduce((a, x, k) => a + x * x * PCS[k] * PCS[k], 0));
      const z = 2.326, es = sd => sd * Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) / 0.01;
      const rsd = PCL.map(row => Math.sqrt(row.reduce((a, l, k) => a + l * l * PCS[k] * PCS[k], 0))), avg = rsd.reduce((a, b) => a + b, 0) / 8;
      const dv01 = del.reduce((a, b) => a + b, 0), vPar = z * Math.abs(dv01) * avg;
      const v = [1, 2, 3, 8].map(K => z * sdK(K)), mx = Math.max(vPar, ...v) * 1.05;
      f.plot.innerHTML = `<div class="dbars">${dbar('Parallel shift (duration, DV01 = ' + n0(dv01) + ')', vPar, mx, n1(vPar))}${dbar('1 principal component (level)', v[0], mx, n1(v[0]))}${dbar('2 principal components (Hull)', v[1], mx, n1(v[1]), true)}${dbar('3 principal components', v[2], mx, n1(v[2]))}${dbar('All 8 factors (full covariance)', v[3], mx, n1(v[3]), true)}</div>`;
      f.out.innerHTML = `<span>Exposure to PC1: <b>${n2(e[0])}</b>, to PC2: <b>${n2(e[1])}</b>, to PC3: <b>${n2(e[2])}</b></span><span>99% 1-day VaR (2 factors): <b>${n1(v[1])} M&#36;</b>, ES: <b>${n1(es(sdK(2)))} M&#36;</b></span><span>with the full model: <b>${n1(v[3])} M&#36;</b></span>`;
      explain(f.calc, null, [
        ['<b>Exposure to the first factor</b>: the key rate deltas weighted by the loadings of PC1 (2, 3, 5, 7, 10 years):',
          String.raw`e_1 = ${idx.map((j, i) => `${FP(del[j], 0)}\\cdot ${F(PCL[j][0], 3)}`).join(' + ')} = ${F(e[0], 3)}`],
        ['<b>Exposure to the second factor</b>, in the same way with the loadings of PC2:',
          String.raw`e_2 = ${idx.map((j, i) => `${FP(del[j], 0)}\\cdot ${FP(PCL[j][1], 3)}`).join(' + ')} = ${F(e[1], 3)}`],
        ['<b>The standard deviation of the portfolio with two factors.</b> The factors are uncorrelated, so the variances simply add up:',
          String.raw`\sigma_P = \sqrt{e_1^2 s_1^2 + e_2^2 s_2^2} = \sqrt{${FP(e[0], 3)}^2\cdot 11.54^2 + ${FP(e[1], 3)}^2\cdot 3.55^2} = ${F(sdK(2), 2)}`],
        ['<b>VaR and ES</b> (normal distribution, 99%, 1 day). The formula of ES: \\(\\sigma\\,\\varphi(z)/(1 - 0.99)\\):',
          String.raw`\text{VaR} = 2.326\cdot ${F(sdK(2), 2)} = ${F(v[1], 1)}, \qquad \text{ES} = ${F(sdK(2), 2)}\cdot\frac{e^{-2.326^2/2}}{\sqrt{2\pi}\cdot 0.01} = ${F(es(sdK(2)), 1)} \text{ M\$}`],
        ['<b>With more factors</b> VaR grows, because the exposure to the 3rd factor (curvature) is also large. With all 8 factors we get the same as if we calculated with the full covariance matrix of the 8 yields (the decomposition is only a rotation):',
          String.raw`e_3 = ${F(e[2], 3)}, \quad \text{VaR}_{3} = ${F(v[2], 1)}, \qquad \text{VaR}_{8} = 2.326\sqrt{\textstyle\sum_{k=1}^{8} e_k^2 s_k^2} = ${F(v[3], 1)}`],
        ['<b>The duration model</b> only adds up the deltas (DV01) and assumes a parallel shift, whose standard deviation here is the average of the standard deviations of the 8 yields (' + n2(avg) + ' bp):',
          String.raw`\text{VaR}_{\text{par.}} = 2.326\cdot|${F(dv01, 0)}|\cdot ${F(avg, 2)} = ${F(vPar, 1)}`],
        ['This portfolio is nearly “duration-neutral”: the long and short positions almost cancel each other out, and DV01 is only 1. The duration model therefore shows a small risk, although the portfolio is sensitive to slope and curvature. For such a hedged portfolio the number of principal components has to be chosen on the basis of the structure of the portfolio, not the variance explained.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t04'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        D: ['Macaulay-duration (D)', 'The average of the times of the cash flows weighted by present value, in years. For a zero-coupon bond it is the maturity.'],
        Dm: ['Modified duration (D*)', 'D/(1 + y/m); the percentage change in the price for a unit yield change: ΔP/P ≈ −D*·Δy.'],
        C: ['Convexity (C)', 'The curvature of the price–yield curve: (1/P)·d²P/dy². The second-order correction of the duration approximation.'],
        P: ['Bond price (P)', 'The present value of the cash flows; in forints, the market value of the position.'],
        y: ['Yield (y)', 'The yield to maturity (YTM) of the bond: the interest rate at which the present value of the cash flows is the price.'],
        dy: ['Yield change (Δy)', 'The absolute change in the yield, usually in basis points (1 bp = 0.01%).'],
        rt: ['Zero-coupon yield (r_t)', 'The yield used to discount a single payment due at time t; a point of the yield curve.'],
        al: ['α (mapping share)', 'The part of the present value of the cash flow assigned to the lower standard maturity in RiskMetrics mapping.'],
        del: ['Key rate delta (δ)', 'The change in value if only the yield of one standard maturity moves by 1 bp.'],
        L: ['Factor loading (L)', 'L_jk: the yield change of the j-th maturity for a unit move of the k-th principal component.'],
        fk: ['Factor score (f)', 'The size of the k-th principal component on a given day (bp); the factors are uncorrelated.'],
        ek: ['Factor exposure (e)', 'The change in the value of the portfolio for a 1 bp move of the k-th factor: e_k = Σ δ_j·L_jk.'],
        sk: ['Standard deviation of a factor (s)', 'The standard deviation of the k-th factor score in basis points (Hull: 11.54; 3.55; 1.78; …).'],
        nsb: ['Nelson–Siegel parameter (β)', 'β₀: long-term level, β₁: short end (slope), β₂: curvature.'],
        tau: ['τ (Nelson–Siegel)', 'Time constant: it sets where the hump of the curvature is (here 2 years).'],
        z: ['Multiplier (z)', '|N⁻¹(1 − α)|: 1.645 (95%) or 2.326 (99%).'],
      },
      symbols: [
        [String.raw`D\^\{\*\}`, 'Dm'], [String.raw`D_\{\\text\{mod\}\}`, 'Dm'], [String.raw`D\^\{\*\}_s`, 'Dm'], [String.raw`(?<![A-Za-z\\{])D(?![A-Za-z_^])`, 'D'],
        [String.raw`\\Delta y`, 'dy'], [String.raw`\\Delta r(?![A-Za-z])`, 'dy'],
        [String.raw`(?<![A-Za-z\\{])P(?![A-Za-z_(])`, 'P'], [String.raw`(?<![A-Za-z\\{])C(?![A-Za-z_FV])`, 'C'],
        [String.raw`(?<![A-Za-z\\{])y(?![A-Za-z(])`, 'y'], [String.raw`(?<![A-Za-z\\{])r_(?:\{[^}]*\}|[A-Za-z0-9])`, 'rt'],
        [String.raw`\\alpha(?![A-Za-z])`, 'al'], [String.raw`\\delta_(?:\{[^}]*\}|[A-Za-z0-9])`, 'del'], [String.raw`(?<![A-Za-z\\{])L_\{?jk\}?`, 'L'],
        [String.raw`(?<![A-Za-z\\{])f_(?:\{[^}]*\}|[A-Za-z0-9])`, 'fk'], [String.raw`(?<![A-Za-z\\{])e_(?:\{[^}]*\}|[A-Za-z0-9])`, 'ek'], [String.raw`(?<![A-Za-z\\{])s_(?:\{[^}]*\}|[A-Za-z0-9])`, 'sk'],
        [String.raw`\\beta_(?:[0-2])`, 'nsb'], [String.raw`\\tau(?![A-Za-z])`, 'tau'],
      ],
      terms: [
        ['modified duration', 'Modified duration', 'D* = D/(1 + y/m): the percentage change in the price for a unit yield change.'], ['duration', 'Duration', 'The average time of the cash flows weighted by present value; also the measure of interest rate sensitivity.'],
        ['convexity', 'Convexity', 'The curvature of the price–yield curve; the second-order correction of the duration approximation.'], ['DV01', 'DV01 (PV01, BPV)', 'The change in the price in money terms for a yield increase of 1 bp: D*·P·0.0001.'],
        ['basis point', 'Basis point (bp)', '0.01 percentage point = 0.0001.'], ['yield curve', 'Yield curve', 'Zero-coupon yields as a function of maturity.'],
        ['mapping', 'Mapping', 'Breaking a position down into risk factors with known standard deviations and correlations.'], ['standard maturit', 'Standard maturity (vertex)', 'Selected points of the yield curve, followed daily.'],
        ['principal component', 'Principal component (PCA)', 'An uncorrelated “basic movement” from which yield changes are built up linearly; the first three are level, slope and curvature.'],
        ['factor loading', 'Factor loading', 'The yield change of a maturity for a unit move of the factor.'], ['key rate', 'Key rate duration', 'The sensitivity to a change in the yield of a single standard maturity.'],
        ['credit spread', 'Credit spread', 'The excess of the yield of a risky issuer over the risk-free yield.'], ['Nelson–Siegel', 'Nelson–Siegel model', 'A three-parameter model of the yield curve (level, slope, curvature).'],
        ['bullet portfolio', 'Bullet portfolio', 'A bond portfolio concentrated on one maturity.'], ['barbell portfolio', 'Barbell portfolio', 'A mixture of short and long securities, without the middle maturities.'],
        ['RiskMetrics', 'RiskMetrics', 'J.P. Morgan\'s VaR methodology of 1994; it maps cash flows to standard maturities.'], ['payer swap', 'Payer swap', 'An interest rate swap paying fixed and receiving floating; it reduces the duration of the portfolio.'],
        ['full revaluation', 'Full revaluation', 'Exact repricing of the position with the shocked risk factors, without approximation.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizDur(c.querySelector('#viz-dur')); vizDVaR(c.querySelector('#viz-dvar')); vizCF(c.querySelector('#viz-cfmap'));
      vizShift(c.querySelector('#viz-shift')); vizPCA(c.querySelector('#viz-pca')); vizPCAVaR(c.querySelector('#viz-pcavar'));
      wireJumps(c);
    },
  };
})();
