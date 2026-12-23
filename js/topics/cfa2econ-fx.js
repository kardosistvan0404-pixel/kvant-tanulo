/* CFA Level II · Economics · Currency Exchange Rates: Understanding Equilibrium Value
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, button, bars, table, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, MUTED, linspace, rng, normal, normPdf, normCdf, mean, sdev, hist, sp } = KT.tools;

  function vizTri(root) {
    const f = frame(root, 'Around the triangle', 'Interbank quotes: CHF/EUR 0.9400–0.9404 and EUR/GBP 1.1600–1.1606. Another dealer quotes CHF/GBP directly. Is there money to be made by going round?');
    const m = slider(f.ctr, { label: 'Dealer’s CHF/GBP mid rate', min: 1.08, max: 1.1, step: 0.0005, value: 1.0935, format: n4 }, upd);
    const s = slider(f.ctr, { label: 'Width of the dealer’s spread', min: 0, max: 0.004, step: 0.0002, value: 0.0006, format: n4 }, upd);
    function upd() {
      const cb = 0.94 * 1.16, ca = 0.9404 * 1.1606, b = m.value - s.value / 2, a = m.value + s.value / 2, sell = b > ca, buy = a < cb, g = sell ? (b / ca - 1) : buy ? (cb / a - 1) : 0, X = v => (v - 1.077) / 0.026 * 100;
      f.plot.innerHTML = bars([{ label: 'Through the euro', off: X(cb), w: X(ca) - X(cb), color: C1, text: '' }, { label: 'Dealer', off: Math.max(0, X(b)), w: Math.max(0.6, X(a) - X(b)), color: g > 0 ? C2 : C3, text: '' }]);
      f.out.innerHTML = `<span>Through the euro: <b>${n4(cb)}–${n4(ca)}</b></span><span>Dealer: <b>${n4(b)}–${n4(a)}</b></span><span>${g > 0 ? `Profit on 1 million francs: <b>${n0(g * 1e6)}</b>` : 'The two ranges overlap: <b>no arbitrage</b>'}</span>`;
      explain(f.calc, [
        ['Bid of the cross rate (we sell pounds for euros, and euros for francs, both at the bid):', T`0.9400\cdot 1.1600 = ${F(cb, 5)}`],
        ['Ask of the cross rate (we buy euros, then pounds, both at the ask):', T`0.9404\cdot 1.1606 = ${F(ca, 5)}`],
        sell ? ['The dealer pays more for a pound than it costs through the euro. Buy through the euro, sell to the dealer:', T`\frac{1\,000\,000}{${F(ca, 5)}}\cdot ${F(b, 4)} = ${F(1e6 * b / ca, 0)}`]
          : buy ? ['The dealer sells the pound for less than it can be sold for through the euro. Buy from the dealer, sell through the euro:', T`\frac{1\,000\,000}{${F(a, 4)}}\cdot ${F(cb, 5)} = ${F(1e6 * cb / a, 0)}`]
            : ['Arbitrage is only possible if the dealer’s bid is above the cross ask, or the dealer’s ask is below the cross bid. Neither is true now.', null],
        ['Such an opportunity lasts for seconds, and it is the arbitrage itself that makes it disappear.', null],
      ]);
    }
    upd();
  }

  function vizMtm(root) {
    const f = frame(root, 'What is my forward worth today?', 'Three months ago we agreed to buy 10 million euros in 6 months at 1.0800 USD/EUR. Three months are left. What would we get if we closed it now?');
    const n = slider(f.ctr, { label: 'Today’s 3-month forward bid', min: 1.0, max: 1.16, step: 0.001, value: 1.105, format: n4 }, upd);
    const r = slider(f.ctr, { label: 'Dollar interest rate (yearly)', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Days left', min: 0, max: 180, step: 5, value: 90, format: n0 }, upd);
    function upd() {
      const v = x => 1e4 * (x - 1.08) / (1 + r.value * d.value / 360), q = v(n.value);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [1, 1.16], label: 'Today’s forward rate, USD/EUR', format: v => v.toFixed(2) }, y: { domain: [-900, 900], label: 'Value, thousand dollars', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: [1, 1.16].map(x => [x, v(x)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, q]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Value for us: <b>${n1(q)} thousand dollars</b></span><span>${q > 0 ? 'The other party would owe us this much' : q < 0 ? 'We would owe this much' : ''}</span>`;
      explain(f.calc, [
        ['Offsetting contract: sell 10 million euros for the same day, at the bid. The euros cancel out, the difference in dollars remains:', T`(${F(n.value, 4)} - 1.0800)\cdot 10\,000\,000 = ${F(1e7 * (n.value - 1.08), 0)}`],
        ['We only receive this on the settlement day, so it is discounted with the dollar rate (price currency):', T`\frac{${F(1e7 * (n.value - 1.08), 0)}}{1 + ${F(r.value, 4)}\cdot\frac{${d.value}}{360}} = ${F(q * 1000, 0)}`],
      ]);
    }
    upd();
  }

  function vizPar(root) {
    const f = frame(root, 'Three clocks: do they show the same?', 'Expected yearly change of the exchange rate A/B (positive: B becomes dearer) according to three theories. If all parities held, they would agree.');
    const ra = slider(f.ctr, { label: 'Interest rate, A', min: 0, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd);
    const rb = slider(f.ctr, { label: 'Interest rate, B', min: 0, max: 0.15, step: 0.005, value: 0.03, format: p1 }, upd);
    const ia = slider(f.ctr, { label: 'Expected inflation, A', min: 0, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    const ib = slider(f.ctr, { label: 'Expected inflation, B', min: 0, max: 0.15, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const c = (1 + ra.value) / (1 + rb.value) - 1, u = ra.value - rb.value, q = ia.value - ib.value, R1 = ra.value - ia.value, R2 = rb.value - ib.value, z = v => ({ off: Math.min(50, 50 + v / 0.16 * 50), w: Math.abs(v) / 0.16 * 50 });
      f.plot.innerHTML = bars([{ label: 'Covered: forward premium', ...z(c), color: C1, text: sp(p1)(c) }, { label: 'Uncovered: rates', ...z(u), color: C2, text: sp(p1)(u) }, { label: 'Relative PPP: inflation', ...z(q), color: C4, text: sp(p1)(q) }]);
      f.out.innerHTML = `<span>Real rate in A: <b>${p1(R1)}</b>, in B: <b>${p1(R2)}</b></span><span>${Math.abs(R1 - R2) < 0.0001 ? '<b>Real rates are equal: the theories agree</b>' : 'Real rates differ: interest rates and inflation tell a different story'}</span>`;
      explain(f.calc, [
        ['Covered interest rate parity, guaranteed by arbitrage, with a one-year forward:', T`\frac{F}{S} - 1 = \frac{${F(1 + ra.value, 3)}}{${F(1 + rb.value, 3)}} - 1 = ${P(c, 2)}`],
        ['Uncovered parity, only an expectation:', T`E(\%\Delta S)\approx R_A - R_B = ${P(u, 1)}`],
        ['Relative purchasing power parity:', T`\%\Delta S\approx\pi_A - \pi_B = ${P(q, 1)}`],
        ['The last two agree if the difference of interest rates equals the difference of inflation rates, that is, real rates are equal (international Fisher effect).', T`${P(ra.value, 1)} - ${P(ia.value, 1)} = ${P(R1, 1)},\qquad ${P(rb.value, 1)} - ${P(ib.value, 1)} = ${P(R2, 1)}`],
      ]);
    }
    upd();
  }

  function vizCarry(root) {
    const f = frame(root, 'Picking up coins in front of a steamroller', 'Borrow at a low rate, invest in a high-yielding currency. In most months nothing happens and the interest is ours. The simulation shows 4,000 one-year outcomes.');
    const d = slider(f.ctr, { label: 'Interest rate difference', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Yearly chance of a crash', min: 0, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Leverage', min: 1, max: 5, step: 0.5, value: 1, format: v => n1(v) + '×' }, upd);
    const R = rng(77), Z = Array.from({ length: 4000 }, () => [normal(R), R(), normal(R)]);
    function upd() {
      const X = Z.map(z => l.value * (d.value + 0.05 * z[0] + (z[1] < p.value ? -0.22 + 0.05 * z[2] : 0))), m = mean(X), s = sdev(X), k = mean(X.map(x => ((x - m) / s) ** 3)), loss = X.filter(x => x < 0).length / 4000, lim = 0.4 * Math.sqrt(l.value) * 1.2, h = hist(X, -1.3 * lim, lim, 50), wip = X.filter(x => x < -0.5).length / 4000;
      draw(f.plot, { height: 240, autoFit: false, x: { domain: [-1.3 * lim, lim], label: 'One-year result on own capital', format: p0 }, y: { domain: [0, h.max * 1.1], label: 'Frequency', format: p0 }, series: [{ type: 'area', data: h.pts, base: 0, color: C1, opacity: 0.35 }, { type: 'line', data: h.pts, color: C1, width: 1.5 }, { type: 'vline', value: 0, color: MUTED }, { type: 'vline', value: m, color: C4 }] });
      f.out.innerHTML = `<span>Average: <b>${p1(m)}</b></span><span>Standard deviation: <b>${p1(s)}</b></span><span>Skewness: <b>${n2(k)}</b></span><span>Chance of a loss: <b>${p0(loss)}</b></span><span>Losing more than half: <b>${p1(wip)}</b></span>`;
      explain(f.calc, [
        ['Result if the exchange rate does not move:', T`${F(l.value, 1)}\cdot ${P(d.value, 1)} = ${P(l.value * d.value, 1)}`],
        ['Expected effect of a crash of 22% on average:', T`${F(l.value, 1)}\cdot ${F(p.value, 2)}\cdot(-22\%) = ${P(-l.value * p.value * 0.22, 1)}`],
        ['Expected result:', T`${P(l.value * d.value, 1)} - ${P(l.value * p.value * 0.22, 1)} = ${P(l.value * (d.value - 0.22 * p.value), 1)}`],
        ['If uncovered parity held, the expected result would be zero. Experience shows that it is often positive, but with negative skewness: many small gains, few very large losses.', null],
      ]);
    }
    upd();
  }

  function vizMF(root) {
    const f = frame(root, 'What does policy do to the currency?', 'Set the two policies and how freely capital moves across the border.');
    const N = ['restrictive', 'expansionary'], c = slider(f.ctr, { label: 'Mobility of capital', min: 0, max: 1, step: 1, value: 1, format: k => k ? 'high' : 'low' }, upd);
    const g = slider(f.ctr, { label: 'Fiscal policy', min: 0, max: 1, step: 1, value: 1, format: k => N[k] }, upd);
    const m = slider(f.ctr, { label: 'Monetary policy', min: 0, max: 1, step: 1, value: 0, format: k => N[k] }, upd);
    const R = { 1: { 11: 'uncertain', 10: 'appreciation', '01': 'depreciation', '00': 'uncertain' }, 0: { 11: 'depreciation', 10: 'uncertain', '01': 'uncertain', '00': 'appreciation' } };
    function upd() {
      const K = `${g.value}${m.value}`, r = R[c.value][K], rows = ['10', '11', '00', '01'].map(k => [N[+k[0]], N[+k[1]], R[1][k], R[0][k]]), i = ['10', '11', '00', '01'].indexOf(K);
      f.plot.innerHTML = table(['Fiscal', 'Monetary', 'High mobility', 'Low mobility'], rows, [i]);
      f.out.innerHTML = `<span>Domestic currency: <b>${r}</b></span>`;
      const rate = g.value - m.value, tr = -(g.value + m.value) + 1;
      explain(f.calc, [
        [`Interest rates: ${rate > 0 ? 'the state borrows, the central bank is tight: they rise' : rate < 0 ? 'the state saves, the central bank is loose: they fall' : 'the two policies pull them in opposite directions, the result is unclear'}.`, null],
        [`Demand and import: ${tr < 0 ? 'both policies stimulate, import grows, the trade balance deteriorates' : tr > 0 ? 'both policies cool the economy, import falls, the trade balance improves' : 'the two policies have opposite effects, the result is unclear'}.`, null],
        [c.value ? 'With high mobility capital flows matter: money goes where interest rates rise.' : 'With low mobility trade flows matter: a deteriorating balance weakens the currency.', null],
      ]);
    }
    upd();
  }

  function vizOver(root) {
    const f = frame(root, 'It jumps too far, then returns', 'The central bank unexpectedly increases the money supply. In the long run the price level and the exchange rate rise by the same proportion. But prices are slow, the currency market is fast.');
    const m = slider(f.ctr, { label: 'Increase in the money supply', min: 0, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Fall in the interest rate at the beginning', min: 0, max: 0.05, step: 0.005, value: 0.02, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Speed of price adjustment (yearly)', min: 0.2, max: 2, step: 0.1, value: 0.5, format: p0 }, upd);
    function upd() {
      const j = h.value / k.value, s = t => t < 0 ? 0 : m.value + j * Math.exp(-k.value * t), pr = t => t < 0 ? 0 : m.value * (1 - Math.exp(-k.value * t)), hi = Math.max(0.05, (m.value + j) * 1.1), G = linspace(0, 8, 100);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [-1, 8], label: 'Years', format: n0 }, y: { domain: [0, hi], label: 'Change from the starting value', format: KT.tools.ap }, legend: [{ label: 'price of the foreign currency', color: C2 }, { label: 'price level', color: C1 }, { label: 'long-run value (PPP)', color: C4 }], series: [{ type: 'line', data: [[-1, 0], [0, 0], ...G.map(t => [t, s(t)])], color: C2, width: 3 }, { type: 'line', data: [[-1, 0], [0, 0], ...G.map(t => [t, pr(t)])], color: C1, width: 3 }, { type: 'hline', value: m.value, color: C4 }] });
      f.out.innerHTML = `<span>First jump: <b>${p1(m.value + j)}</b></span><span>Long run: <b>${p0(m.value)}</b></span><span>Overshooting: <b>${p1(j)}</b></span>`;
      explain(f.calc, [
        ['Long-run effect by purchasing power parity: as much as the money supply.', T`${P(m.value, 0)}`],
        ['While domestic interest rates are lower, investors only hold the currency if they expect it to appreciate by the same amount each year (uncovered parity):', T`E(\%\Delta S) = -${P(h.value, 1)}\ \text{in the first year}`],
        ['There is only something to appreciate from if it first fell too far. The excess, if the interest rate difference disappears at the given speed:', T`\frac{${P(h.value, 1)}}{${F(k.value, 1)}} = ${P(j, 1)}`],
        ['Therefore exchange rates swing more than prices or the money supply: no irrationality is needed for this, only slow prices.', null],
      ]);
    }
    upd();
  }

  function vizRes(root) {
    const f = frame(root, 'How long can the central bank last?', 'It defends the exchange rate by selling its reserves. The market is the other party.');
    const r = slider(f.ctr, { label: 'Reserves, billion', min: 5, max: 600, step: 5, value: 60, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Daily turnover of the currency, billion', min: 1, max: 300, step: 1, value: 20, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Part of the turnover that has to be bought', min: 0.02, max: 0.5, step: 0.02, value: 0.2, format: p0 }, upd);
    function upd() {
      const d = r.value / (v.value * w.value), M = 250;
      f.plot.innerHTML = bars([{ label: 'Days until the reserves run out', w: Math.min(100, d / M * 100), color: d < 20 ? C2 : d < 90 ? C4 : C3, text: d > 250 ? '250+' : n0(d) }]);
      f.out.innerHTML = `<span>Reserves / daily turnover: <b>${n1(r.value / v.value)}</b></span><span>${d < 20 ? 'Hopeless: speculators know it too' : d < 90 ? 'A few weeks or months: it can win time' : 'It has a real chance of influencing the rate'}</span>`;
      explain(f.calc, [
        ['Daily purchase needed:', T`${F(v.value, 0)}\cdot ${F(w.value, 2)} = ${F(v.value * w.value, 1)}\text{ billion}`],
        ['Days:', T`\frac{${r.value}}{${F(v.value * w.value, 1)}} = ${F(d, 0)}`],
        ['For large currencies reserves are negligible beside the turnover. In some emerging markets the ratio is much higher, and intervention is more effective there. Weakening one’s own currency has no such limit: any amount of it can be printed.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2econ/fx', level: 'II',
    kicker: 'CFA Level II · Economics',
    title: 'Currency Exchange Rates: Understanding Equilibrium Value',
    lead: 'What is a currency really worth? There is no single answer: arbitrage gives an exact price for the forward rate, while inflation, interest rates, trade and policy only give a direction. This chapter arranges them by how much each can be trusted, and shows how people make and lose money on the gap between theory and reality.',
    tex: T`F_{A/B} = S_{A/B}\cdot\frac{1 + \htmlClass{c-beta}{R_A}\cdot\frac{d}{360}}{1 + \htmlClass{c-prem}{R_B}\cdot\frac{d}{360}}`,
    legend: [['c-beta', 'interest rate of the price currency'], ['c-prem', 'interest rate of the base currency']],
    story: [
      ['fx2-quote', '<path d="M60 8 L104 54 H16 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M80 22 L94 38 M94 28 V38 H84" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'Quotes and arbitrage', 'Round the triangle'],
      ['fx2-parity', '<path d="M60 8 V52 M44 54 H76 M22 18 H98" stroke="currentColor" stroke-width="3"/><path d="M12 34 A10 10 0 0 0 32 34 Z M88 34 A10 10 0 0 0 108 34 Z" fill="var(--hero-accent)"/>', 'Parities', 'Five equations'],
      ['fx2-carry', '<path d="M12 40 L30 36 L46 30 L62 24 L78 18" fill="none" stroke="currentColor" stroke-width="4"/><path d="M78 18 L92 56" stroke="var(--hero-accent)" stroke-width="5"/>', 'Carry trade', 'Up the stairs, down the lift'],
      ['fx2-models', '<path d="M12 50 H34 V10 C50 24 70 28 108 30" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M34 32 H108" stroke="currentColor" stroke-width="2" stroke-dasharray="5 5"/>', 'Models and policy', 'What moves it in the long run?'],
    ],
    secs: [
      ['fx2-theory', 'Theory', 'Theory: how much can be known about an exchange rate?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>A/B</b><p>Price of one unit of B in A. B is the base currency, A the price currency.</p></div>
<div><b>Bid and ask</b><p>The dealer buys the base currency at the bid, and sells it at the ask.</p></div>
<div><b>Cross rate</b><p>Rate of two currencies calculated through a third one.</p></div>
<div><b>Forward premium</b><p>The forward rate of the base currency is above the spot rate.</p></div>
<div><b>Parity</b><p>Equality towards which something pulls the market.</p></div>
<div><b>Real exchange rate</b><p>Exchange rate adjusted for price levels.</p></div>
<div><b>Carry trade</b><p>Borrowing in a low-yielding currency, investing in a high-yielding one.</p></div>
<div><b>Balance of payments</b><p>Current account + financial account = 0.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1918 the Swedish economist <b>Gustav Cassel</b> wanted to know at what rate the currencies of Europe should return to the market after the war, when prices had risen in different proportions everywhere. His answer was purchasing power parity. In 1923 <b>John Maynard Keynes</b> described how forward rates follow the difference in interest rates; he himself speculated in currencies, and in 1920 he nearly went bankrupt with it, although in the end his view turned out to be right. He was only a few weeks too early. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: arbitrage is a law, the others are forces</h3>
<table class="t"><tr><th>Statement</th><th>What enforces it?</th><th>When is it true?</th></tr>
<tr><td>Triangular arbitrage</td><td>riskless profit</td><td>in every second</td></tr>
<tr><td>Covered interest rate parity</td><td>riskless profit</td><td>almost always</td></tr>
<tr><td>Uncovered interest rate parity</td><td>expectations</td><td>rather in the long run</td></tr>
<tr><td>Purchasing power parity</td><td>trade in goods</td><td>over many years</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Covered parity: free flow of capital, negligible credit risk.</b> In the crisis of 2008 banks did not trust each other, and a gap opened.</p>
<p><b>2. Uncovered parity: investors are risk-neutral.</b> In reality they ask for a premium for the uncertain currency.</p>
<p><b>3. Purchasing power parity: goods can be transported freely, and baskets are the same.</b> A haircut cannot be exported.</p>
<p><b>4. Equal real rates: no difference in risk between countries.</b></p>
</div>`],
      ['fx2-quote', 'Quotes and arbitrage', 'Quotes, spreads, arbitrage, mark-to-market', T`
<p><b>What makes a spread wide?</b> Rarely traded currency pair, the hours when the main centres (London, New York) are closed, high volatility, large transaction, weak client relationship. For forwards: longer maturity (less liquidity, more credit risk, more interest rate risk).</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Cross rate, if the middle currency cancels</span>$$\small\frac{A}{C} = \frac{A}{B}\cdot\frac{B}{C}$$<p>bid · bid and ask · ask</p></div>
<div class="fcard"><span class="flabel">Inverted quote</span>$$\small\left(\frac{B}{A}\right)_{bid} = \frac{1}{(A/B)_{ask}}$$</div>
<div class="fcard"><span class="flabel">Value of a forward during its life</span>$$\footnotesize V = \frac{(F_{new} - F_{old})\cdot size}{1 + R\cdot\frac{d}{360}}$$</div>
</div>
<viz tri>
<h3>Mark-to-market value of a forward</h3>
<viz mtm>`],
      ['fx2-parity', 'Parities', 'Five parities, one system', T`
<table class="t"><tr><th>Name</th><th>Statement</th><th>Meaning</th></tr>
<tr><td><b>Covered interest rate parity</b></td><td>$\frac{F}{S} = \frac{1 + R_A\,d/360}{1 + R_B\,d/360}$</td><td>the higher-yielding currency trades at a forward discount</td></tr>
<tr><td><b>Uncovered interest rate parity</b></td><td>$E(\%\Delta S)\approx R_A - R_B$</td><td>the higher-yielding currency is expected to depreciate</td></tr>
<tr><td><b>International Fisher relation</b></td><td>$R_A - R_B\approx E(\pi_A) - E(\pi_B)$</td><td>real rates are equal</td></tr>
<tr><td><b>Relative PPP</b></td><td>$\%\Delta S\approx\pi_A - \pi_B$</td><td>the currency with the higher inflation depreciates; <b>ex ante</b>: with expected inflation</td></tr>
<tr><td><b>Forward rate parity</b></td><td>$F = E(S_T)$</td><td>the forward rate is an unbiased forecast, if uncovered parity holds</td></tr></table>
<viz par>
<deal sys>
<p><b>What can be used for forecasting?</b> None of them in the short run. In the long run relative PPP is the most useful; the real exchange rate tends to return to its average. Absolute PPP (the same basket costs the same everywhere) hardly ever holds, because of transport costs, tariffs and goods that cannot be traded.</p>`],
      ['fx2-carry', 'Carry trade', 'Carry trade: betting against uncovered parity', T`
<p>If uncovered parity held, the higher interest would be taken away by the depreciation, and there would be nothing to gain. In practice high-yielding currencies often do not weaken enough, and sometimes even strengthen: until one day everybody wants to get out at once.</p>
<div class="fcard">$$\text{profit} = R_{\text{investment}} - R_{\text{funding}} - \%\text{ depreciation of the investment currency}$$</div>
<viz carry>
<p><b>Risks:</b> crash risk (negative skewness, fat tails), leverage, crowding. Risk is reduced by trading several pairs, and by a volatility filter: if implied volatility rises above a limit, the position is closed.</p>`],
      ['fx2-models', 'Models and policy', 'What determines it in the long run?', T`
<h3>Balance of payments</h3>
<table class="t"><tr><th>Channel of the current account deficit</th><th>Why does it weaken the currency?</th></tr>
<tr><td><b>Flow mechanism</b></td><td>importers sell the domestic currency; its strength depends on the size of the deficit, and on the price sensitivity of exports and imports</td></tr>
<tr><td><b>Portfolio composition</b></td><td>investors of surplus countries already have too much of our currency, and reduce it</td></tr>
<tr><td><b>Debt sustainability</b></td><td>the debt to foreigners becomes unsustainable</td></tr></table>
<p><b>Capital flows</b> are usually stronger in the short run. An inflow appreciates the currency; if excessive, it causes an asset price bubble and a growing debt. The real exchange rate rises if the domestic real interest rate is higher, and if its risk premium is lower.</p>
<h3>Mundell–Fleming: policy in the short run</h3>
<viz mf>
<h3>Monetary models: prices adjust</h3>
<viz over>
<p><b>Pure monetary approach:</b> PPP holds at every moment, so 10% more money immediately means a 10% weaker currency. <b>Dornbusch overshooting:</b> prices are sticky in the short run, therefore the currency overshoots.</p>
<h3>Portfolio balance: the long shadow of deficits</h3>
<p>If a budget deficit lasts for long, investors only finance it at a higher yield or a weaker currency, and the state may finally be tempted to print money. So an <b>expansionary fiscal policy</b> strengthens the currency in the short run (high mobility), and weakens it in the long run.</p>
<h3>Intervention, capital controls, crises</h3>
<viz res>
<p><b>Why intervene?</b> Against excessive appreciation, for the independence of monetary policy, against bubbles. Capital controls work best if introduced together with other measures; their success depends on how persistent the inflow is.</p>
<div class="box warn"><p><b>Warning signs of a currency crisis:</b> falling reserves; deteriorating terms of trade; exchange rate far above its long-term average in real terms; rising inflation; fixed or partly fixed exchange rate; money supply growing compared with reserves; banking crisis; previously liberalised capital market with large inflows.</p></div>`],
      ['fx2-prac', 'In practice', 'How is it done in practice? View on a currency', T`
<ol class="steps">
<li><b>Question</b><span class="who">pension fund</span><p>“We hold 200 million in bonds of an emerging country, yielding 9%. At home we would get 3%. Should we hedge?”</p></li>
<li><b>Price of the hedge</b><span class="who">currency strategist</span><p>By covered parity the forward discount is 5.5%. Hedged, nothing is left of the extra yield.</p></li>
<li><b>Long run</b><p>Inflation there is 6%, here 2%: relative PPP suggests a depreciation of 4% a year. So 2% would remain.</p></li>
<li><b>Valuation</b><p>The real exchange rate is 15% above its ten-year average. A bad sign.</p></li>
<li><b>Warning signs</b><p>Reserves have fallen by a fifth in a year, the current account deficit is 5% of GDP.</p></li>
<li><b>Positioning</b><p>Everybody holds the same: crowded.</p></li>
<li><b>Proposal</b><p>Hedge two thirds, and buy a put option on the currency for the rest. “We will not earn 9%, but we will be able to sleep.”</p></li>
</ol>`],
    ],
    deals: {
      sys: { w: 740, h: 320, aria: 'Parity conditions', nodes: { E: { x: 370, y: 45, label: 'Expected change of S', sub: 'E(%ΔS)', kind: 'me', w: 210 }, F: { x: 130, y: 150, label: 'Forward premium', sub: '(F − S) / S', kind: 'bank', w: 170 }, R: { x: 370, y: 265, label: 'Interest rates', sub: 'difference', kind: 'bank', w: 170 }, I: { x: 610, y: 150, label: 'Expected inflation', sub: 'difference', kind: 'bank', w: 180 } }, edges: [{ from: 'F', to: 'E', label: 'forward parity', color: 'c2', both: true, dash: '5 4' }, { from: 'E', to: 'I', label: 'relative PPP', color: 'c4', both: true, dash: '5 4' }, { from: 'F', to: 'R', label: 'covered: arbitrage', color: 'c3', both: true }, { from: 'R', to: 'I', label: 'Fisher', color: 'c4', both: true, dash: '5 4' }], caption: 'Only the solid line is enforced by arbitrage. If all the others held too, then uncovered parity would follow: the difference in interest rates equals the expected change.' },
    },
    viz: { tri: vizTri, mtm: vizMtm, par: vizPar, carry: vizCarry, mf: vizMF, over: vizOver, res: vizRes },
    qa: [
      ['Which parity is enforced by arbitrage, and why only that one?', 'Covered interest rate parity, because all its elements are known today: the spot rate, the forward rate and the two interest rates. If it were violated, one could borrow in one currency, invest in the other, and fix the exchange back with a forward, for a riskless profit. In uncovered parity and purchasing power parity the future exchange rate is unknown, so the deviation can only be exploited by taking a risk.', ['every element known today', 'riskless profit', 'others contain expectations']],
      ['Why is the carry trade profitable, and what is its risk?', 'It exploits the failure of uncovered interest rate parity: the high-yielding currency often depreciates by less than the difference in interest rates. The return is mostly small and positive, but its distribution has negative skewness and fat tails, because in times of stress investors all leave at once, and the currency falls suddenly. Leverage magnifies this. Therefore risk management uses diversification and volatility filters.', ['uncovered parity fails', 'negative skewness', 'leverage, filters']],
      ['How does an expansionary fiscal policy affect the exchange rate?', 'By the Mundell–Fleming model it depends on the mobility of capital. If it is high, the higher interest rate attracts capital, and the currency appreciates. If it is low, the effect of trade is stronger: growing imports weaken the currency. In the long run, by the portfolio balance approach, lasting deficits lead to depreciation, because investors only finance them for a higher premium, and the danger of printing money grows.', ['high mobility: appreciation', 'low: depreciation', 'long run: depreciation']],
      ['What does exchange rate overshooting mean?', 'In the Dornbusch model prices are sticky in the short run. If the central bank increases the money supply, interest rates fall, capital flows out, and the currency depreciates by more than what the long-run purchasing power parity would justify. Then, as prices rise and interest rates return, it gradually appreciates to its new long-run value. In the pure monetary model prices adjust at once, so there is no overshooting.', ['sticky prices', 'falls too far, then returns', 'pure monetary: at once']],
      ['What signs may indicate an approaching currency crisis?', 'Falling foreign exchange reserves, deteriorating terms of trade, an exchange rate significantly above its long-term average in real terms, rising inflation, a fixed exchange rate, a money supply growing in proportion to reserves, and a banking crisis. None of them is certain in itself; several together indicate that the country can only keep the exchange rate temporarily, while speculation against it is cheap.', ['reserves', 'overvaluation, inflation', 'fixed rate', 'banking crisis']],
    ],
    probs: [
      ['Cross rate with spread', 'JPY/USD 148.20–148.26, USD/AUD 0.6610–0.6614. JPY/AUD bid and ask? A dealer quotes 98.20–98.26: is there arbitrage on 1 million AUD?', [
        ['Bid', T`$$148.20\cdot 0.6610 = 97.96$$`],
        ['Ask', T`$$148.26\cdot 0.6614 = 98.06$$`],
        ['Arbitrage', 'The dealer’s bid (98.20) is above the cross ask (98.06). Buy AUD through the dollar, sell it to the dealer.'],
        ['Profit', T`$$(98.20 - 98.059)\cdot 1\,000\,000 = 141\ \text{thousand yen}$$`]]],
      ['Closing a forward', 'We sold 5 million GBP for 180 days at 1.2600 USD/GBP. After 60 days the 120-day forward is 1.2440–1.2446, the 120-day dollar rate is 4.8%. Value?', [
        ['Which side?', 'To close it we have to buy pounds: ask, 1.2446.'],
        ['Difference', T`$$(1.2600 - 1.2446)\cdot 5\,000\,000 = 77\,000$$`],
        ['Present value', T`$$\frac{77\,000}{1 + 0.048\cdot 120/360} = 75\,787\ \text{dollars}$$ Gain for us.`]]],
      ['Forward rate and expectation', 'Spot CZK/EUR 25.00, Czech rate 6%, euro rate 3%, one year. Expected inflation 4% and 2%. Forward rate, forecast by relative PPP?', [
        ['Forward', T`$$25.00\cdot\frac{1.06}{1.03} = 25.73$$`],
        ['PPP forecast', T`$$25.00\cdot(1 + 0.04 - 0.02) = 25.50$$`],
        ['Meaning', 'Real rates: 2% and 1%. The Czech real rate is higher, so holding korunas is expected to be worth a little more, if PPP is right.']]],
      ['Carry trade', 'Borrow yen at 0.5%, invest in Mexican pesos at 8.5% for a year. MXN/JPY goes from 0.1200 to 0.1236. Return? With triple leverage?', [
        ['Peso in yen', T`$$\frac{0.1200}{0.1236} - 1 = -2.91\%$$`],
        ['Exact return', T`$$1.085\cdot 0.9709 - 1.005 = 4.84\%$$`],
        ['Approximation', T`$$8.5 - 0.5 - 2.9 = 5.1\%$$`],
        ['Leverage', 'About three times as much, 14.5%, but if the peso fell by about 38%, the whole capital would be lost.']]],
      ['Policy', 'A small, open country with free capital flows cuts taxes, while its central bank raises interest rates. Effect on its currency in the short and in the long run?', [
        ['Short run', 'Expansionary fiscal and restrictive monetary policy, high mobility: interest rates rise, capital flows in: <b>appreciation</b>.'],
        ['Long run', 'If the deficit lasts: portfolio balance effect, <b>depreciation</b>.']]],
    ],
    vignette: '<p><b>Case.</b> Olga Fischer manages the currency exposure of a fund based in Norway (NOK). Spot: NOK/EUR 11.400–11.406. Interest rates for 180 days (yearly): NOK 4.5%, EUR 3.0%. Expected inflation: Norway 3.0%, euro area 2.0%.</p><p>90 days ago she bought 20 million EUR forward for 180 days at 11.300. The 90-day forward today: 11.440–11.448. The 90-day NOK rate: 4.4%. She also considers a carry trade.</p>',
    mcq: [
      ['By covered parity the 180-day mid forward rate, from a spot of 11.403:', ['11.319', '11.487', '11.574'], 1, '11.403·1.0225/1.015 = 11.487.'],
      ['The euro trades on the forward market at a:', ['premium', 'discount', 'par'], 0, 'Lower interest rate currency.'],
      ['Closing her forward, the rate used:', ['11.440', '11.444', '11.448'], 0, 'She sells euros: bid.'],
      ['Mark-to-market value of her position, in million NOK:', ['2.77', '2.80', '2.93'], 0, '0.140·20 = 2.80; / 1.011 = 2.77.'],
      ['Relative PPP: expected yearly change of NOK/EUR:', ['+1.0%', '−1.0%', '+1.5%'], 0, '3% − 2%.'],
      ['Real rates are:', ['equal', 'higher in Norway', 'higher in the euro area'], 1, '1.5% against 1.0%.'],
      ['For the carry trade she would borrow in:', ['NOK', 'EUR', 'either of them'], 1, 'Low rate.'],
      ['The carry trade makes a profit if uncovered parity:', ['holds', 'does not hold', 'and covered parity both hold'], 1, 'It relies on the high-interest currency not falling as much as the interest rate difference implies. If uncovered parity held, the gain would on average disappear.'],
      ['Typical distribution of carry trade returns:', ['positive skewness', 'negative skewness', 'normal'], 1, 'Many small gains are interrupted by rare large losses, when investors flee into the funding currencies all at once.'],
      ['Norway tightens monetary policy and also cuts spending; capital mobility is low. The NOK:', ['appreciates', 'depreciates', 'is uncertain'], 0, 'Trade balance improves.'],
      ['By the Dornbusch model, after an unexpected increase in the money supply the currency:', ['slowly depreciates to its new value', 'depreciates too much, then appreciates', 'does not change in the short run'], 1, 'Prices of goods react slowly, so the exchange rate has to do all the adjusting at first and overshoots. It then partly recovers.'],
      ['Which one is NOT a sign of a currency crisis?', ['falling reserves', 'improving terms of trade', 'a banking crisis'], 1, 'Better terms of trade strengthen the current account. In a crisis they typically deteriorate, while reserves shrink and banks run into difficulties.'],
    ],
    sum: {
      formulas: [['cross rate', T`$\frac{A}{C} = \frac{A}{B}\cdot\frac{B}{C}$`, 'bid · bid, ask · ask'], ['forward rate', T`$S\cdot\frac{1 + R_A d/360}{1 + R_B d/360}$`, 'price currency on top'], ['value of a forward', T`$\frac{(F_{new} - F_{old})\,size}{1 + R\,d/360}$`, 'closing side: bid or ask'], ['uncovered parity', T`$E(\%\Delta S) = R_A - R_B$`, 'only an expectation'], ['relative PPP', T`$\%\Delta S = \pi_A - \pi_B$`, 'long run'], ['carry trade', T`$R_{inv} - R_{fund} - \%\text{ depreciation}$`, 'crash risk']],
      mistakes: [['The high-yielding currency trades at a forward premium.', 'At a discount.'], ['Value of the forward without discounting.', 'We only receive it at maturity.'], ['Expansionary fiscal policy always strengthens.', 'Depends on mobility and on time.'], ['Taking the mid rate.', 'Always the worse side for us.']],
      terms: [['triangular arbitrage', 'riskless profit from inconsistent cross rates'], ['ex ante PPP', 'relative PPP with expected inflation'], ['Mundell–Fleming model', 'effect of policy on the currency through interest rates and trade'], ['overshooting', 'short-run jump beyond the long-run value'], ['portfolio balance approach', 'lasting deficits weaken the currency'], ['sterilised intervention', 'the change in the money supply is offset with bond transactions']],
      goals: [['Spreads, triangular arbitrage', '<a href="#fx2-quote">Part 1</a>, P1'], ['Forward premium, mark-to-market', '<a href="#fx2-quote">Part 1</a>, P2'], ['Parities and their relationships', '<a href="#fx2-parity">Part 2</a>, T1, P3'], ['Carry trade', '<a href="#fx2-carry">Part 3</a>, T2, P4'], ['Balance of payments, models, policy', '<a href="#fx2-models">Part 4</a>, T3–T4, P5'], ['Intervention and crises', '<a href="#fx2-models">Part 4</a>, T5']],
      note: 'Basics at Level I: <a href="#/cfa1econ/fx">Currency market</a> and <a href="#/cfa1econ/rates">Exchange rate calculations</a>. The same in 2026 and in 2027.',
    },
    defs: { F: ['Forward rate', 'Price of the base currency agreed today for a later day.'], S: ['Spot rate', 'Price of the base currency now.'], RA: ['Interest rate of the price currency', ''], RB: ['Interest rate of the base currency', ''], pi: ['Inflation', ''], d: ['Days', ''], V: ['Value of the forward', ''], E: ['Expected change of the exchange rate', 'Positive: the base currency appreciates.'], ST: ['Future spot rate', ''] },
    symbols: [['F_{A/B}', 'F'], ['S_{A/B}', 'S'], ['F_{new}', 'F'], ['F_{old}', 'F'], ['R_A', 'RA'], ['R_B', 'RB'], [T`\pi_A`, 'pi'], [T`\pi_B`, 'pi'], ['S_T', 'ST'], [T`E(\%\Delta S)`, 'E']],
    terms: [['risk-neutral', 'Cares only about the expected value, and asks for no compensation for risk.'], ['terms of trade', 'Ratio of export prices to import prices.'], ['implied volatility', 'Volatility calculated back from option prices.'], ['emerging', 'Developing quickly, but with less stable institutions.'], ['current account', 'Balance of trade in goods and services, incomes and transfers.'], ['put option', 'The right to sell at a price fixed in advance.'], ['crowded', 'Too many investors hold the same position.']],
  });
})();
