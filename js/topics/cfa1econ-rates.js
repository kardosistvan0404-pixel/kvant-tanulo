/* CFA Level I · Economics · Reading 19: Exchange Rate Calculations
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, p3 = v => KT.tools.pct(3)(v), n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, bars, sp, big, bigTex } = KT.tools;

  function vizCross(root) {
    const f = frame(root, 'A rate that nobody quotes', 'We need the rate of the Swiss franc in Czech crowns, but only the quotes against the euro are known.');
    const a = slider(f.ctr, { label: 'CZK/EUR', min: 20, max: 30, step: 0.1, value: 25, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'CHF/EUR', min: 0.85, max: 1.2, step: 0.01, value: 0.95, format: n2 }, upd);
    const q = slider(f.ctr, { label: 'A bank quotes CZK/CHF', min: 20, max: 32, step: 0.1, value: 27, format: n1 }, upd);
    function upd() {
      const c = a.value / b.value, up = q.value > c, end = up ? 1000000 / c * q.value / 1000000 : c / q.value, g = end - 1;
      f.plot.innerHTML = bars([{ label: 'Implied CZK/CHF', w: c * 2.7, color: C1, text: n3(c) }, { label: 'Quoted CZK/CHF', w: q.value * 2.7, color: C4, text: n3(q.value) }]);
      f.out.innerHTML = `<span>Cross rate: <b>${n3(c)}</b></span><span>${Math.abs(g) < 5e-4 ? '<b>No arbitrage</b>' : `Triangular arbitrage gain: <b>${p2(g)}</b>`}</span>`;
      explain(f.calc, [
        ['The euro has to cancel out. The franc is in the denominator, so we turn its quote over:', T`\frac{\text{CZK}}{\text{EUR}}\cdot\frac{\text{EUR}}{\text{CHF}} = ${F(a.value, 1)}\cdot\frac{1}{${F(b.value)}} = ${F(c, 3)}\ \frac{\text{CZK}}{\text{CHF}}`],
        [Math.abs(g) < 5e-4 ? 'The quoted rate is the same: there is nothing to gain.' : up ? 'The bank values the franc too highly. We buy francs through the euro, and sell them to the bank:' : 'The bank values the franc too low. We buy francs from the bank, and sell them through the euro:', Math.abs(g) < 5e-4 ? null : up ? T`1{,}000{,}000\ \text{CZK} \rightarrow ${bigTex(1e6 / a.value)}\ \text{EUR} \rightarrow ${bigTex(1e6 / c)}\ \text{CHF} \rightarrow ${bigTex(1e6 / c * q.value)}\ \text{CZK}` : T`1{,}000{,}000\ \text{CZK} \rightarrow ${bigTex(1e6 / q.value)}\ \text{CHF} \rightarrow ${bigTex(1e6 / q.value / b.value)}\ \text{EUR} \rightarrow ${bigTex(1e6 / q.value * c)}\ \text{CZK}`],
        ['In reality the difference between buying and selling prices consumes small gains, and larger ones disappear within seconds.', null],
      ]);
    }
    upd();
  }

  function vizCip(root) {
    const f = frame(root, 'Two roads to the same place', 'Domestic currency: dollar (price currency). Foreign: euro (base currency). Spot 1.1000 USD/EUR.');
    const d = slider(f.ctr, { label: 'Dollar interest rate', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Euro interest rate', min: 0, max: 0.1, step: 0.0025, value: 0.02, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Quoted one-year forward', min: 1, max: 1.22, step: 0.0025, value: 1.12, format: n4 }, upd);
    function upd() {
      const S = 1.1, th = S * (1 + d.value) / (1 + e.value), A = 1000 * (1 + d.value), B = 1000 / S * (1 + e.value) * m.value, g = B - A;
      f.plot.innerHTML = bars([{ label: 'Dollar deposit', w: (A - 850) / 4, color: C1, text: n1(A) }, { label: 'Through the euro', w: Math.max(0, Math.min(100, (B - 850) / 4)), color: g > 0 ? C3 : C2, text: n1(B) }]) + '<p class="small" style="margin:6px 0 0">What 1,000 dollars become in a year. The bars start at 850.</p>';
      const none = Math.abs(m.value - th) < 0.0012;
      f.out.innerHTML = `<span>No-arbitrage forward: <b>${n4(th)}</b></span><span>${none ? '<b>Practically no gain</b>' : `Riskless gain per 1,000: <b>${n1(g > 0 ? g : -g)}</b>`}</span>`;
      explain(f.calc, [
        ['First road: dollar deposit.', T`1000\cdot(1 + ${F(d.value, 4)}) = ${F(A)}`],
        ['Second road: buy euros, deposit them, and sell the result forward.', T`\frac{1000}{1.10}\cdot(1 + ${F(e.value, 4)})\cdot ${F(m.value, 4)} = ${F(B)}`],
        ['The two are equal if the forward rate is:', T`1.10\cdot\frac{1 + ${F(d.value, 4)}}{1 + ${F(e.value, 4)}} = ${F(th, 4)}`],
        [none ? 'The quoted rate is practically the same.' : g > 0 ? 'The forward euro is too expensive. Borrow dollars, buy euros and deposit them, and sell them forward.' : 'The forward euro is too cheap. Borrow euros, sell them for dollars and deposit those, and buy the euros back forward.', null],
      ]);
    }
    upd();
  }

  function vizTerm(root) {
    const f = frame(root, 'Forward rates for different maturities', 'Spot 1.1000 USD/EUR. The curve shows the forward rate up to one year.');
    const d = slider(f.ctr, { label: 'Dollar interest rate (yearly)', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Euro interest rate (yearly)', min: 0, max: 0.1, step: 0.0025, value: 0.02, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Days', min: 30, max: 360, step: 30, value: 90, format: n0 }, upd);
    function upd() {
      const S = 1.1, y = x => S * (1 + d.value * x / 360) / (1 + e.value * x / 360), v = y(t.value), pr = v / S - 1;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 360], label: 'Days', format: n0, ticks: [0, 60, 120, 180, 240, 300, 360] }, y: { domain: [0.99, 1.22], label: 'USD/EUR', format: n2 }, series: [{ type: 'hline', value: S }, { type: 'line', data: linspace(0, 360, 72).map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'points', data: [[t.value, v]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Forward: <b>${n4(v)}</b></span><span>Points: <b>${sp(n1)((v - S) * 10000)}</b></span><span>Euro at a <b>${Math.abs(pr) < 1e-9 ? 'neither' : pr > 0 ? 'premium' : 'discount'}</b>: <b>${p2(pr)}</b></span>`;
      explain(f.calc, [
        [`First we bring both yearly rates to ${t.value} days:`, T`${P(d.value)}\cdot\frac{${t.value}}{360} = ${P(d.value * t.value / 360, 3)},\qquad ${P(e.value)}\cdot\frac{${t.value}}{360} = ${P(e.value * t.value / 360, 3)}`],
        ['The forward rate:', T`1.10\cdot\frac{${F(1 + d.value * t.value / 360, 5)}}{${F(1 + e.value * t.value / 360, 5)}} = ${F(v, 4)}`],
        ['In points (the fourth decimal is one point):', T`(${F(v, 5)} - 1.10)\cdot 10{,}000 = ${F((v - S) * 10000, 1)}`],
        ['The premium or discount of the euro, and the same for a year:', T`\frac{${F(v, 5)}}{1.10} - 1 = ${P(pr, 3)},\qquad ${P(pr, 3)}\cdot\frac{360}{${t.value}} = ${P(pr * 360 / t.value)}`],
        ['Compare it with the difference in interest rates:', T`${P(d.value)} - ${P(e.value)} = ${P(d.value - e.value)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1econ/rates',
    kicker: 'CFA Level I · Economics · Reading 19',
    title: 'Exchange Rate Calculations',
    lead: 'If you know what a euro costs in crowns and in francs, you also know what a franc must cost in crowns. If you know the interest rates of two countries, you know the forward rate without any forecast. In both cases the same principle helps: two roads that lead to the same place must cost the same.',
    tex: T`F_{P/B} = S_{P/B}\cdot\frac{1 + \htmlClass{c-beta}{r_{P}}}{1 + \htmlClass{c-prem}{r_{B}}}`,
    legend: [['c-beta', 'interest rate of the price currency'], ['c-prem', 'interest rate of the base currency']],
    story: [
      ['xr-cross', '<path d="M60 10 L100 54 H20 Z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="10" r="6" fill="var(--hero-accent)"/><circle cx="100" cy="54" r="6" fill="currentColor"/><circle cx="20" cy="54" r="6" fill="currentColor"/>', 'Cross rate', 'Through a third currency'],
      ['xr-cip', '<path d="M16 32 C40 4 80 4 104 32" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M16 32 C40 60 80 60 104 32" fill="none" stroke="currentColor" stroke-width="4"/>', 'Interest parity', 'Two roads, one price'],
      ['xr-quote', '<text x="60" y="42" text-anchor="middle" font-size="30" font-weight="800" fill="var(--hero-accent)">+42.5</text>', 'Points and percent', 'How forwards are quoted'],
      ['xr-prem', '<path d="M12 46 H108" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 4"/><path d="M12 46 L108 14" stroke="var(--hero-accent)" stroke-width="4"/>', 'Premium, discount', 'What does it say, and what not?'],
    ],
    secs: [
      ['xr-theory', 'Theory', 'Theory: no free lunch between currencies', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>P/B quote</b><p>How many units of the price currency (P) one unit of the base currency (B) costs.</p></div>
<div><b>Cross rate</b><p>The rate of two currencies, calculated from their rates against a third.</p></div>
<div><b>Arbitrage</b><p>Riskless profit without own money, by buying cheaply and selling at a higher price at the same time.</p></div>
<div><b>Covered</b><p>The exchange rate risk is closed with a forward contract.</p></div>
<div><b>Forward points</b><p>The difference between forward and spot rate, in units of the last quoted decimal.</p></div>
<div><b>Forward premium</b><p>The base currency is more expensive forward than spot.</p></div>
<div><b>Forward discount</b><p>The base currency is cheaper forward than spot.</p></div>
<div><b>Money market yield</b><p>Simple interest on a 360-day year, usual under one year.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>John Maynard Keynes</b> described in 1923 the connection between interest rates and forward rates, when he traded currencies himself. Until 2008 it held almost perfectly. Since then small but lasting deviations have been measured, because arbitrage needs bank balance sheets, and these have become more expensive owing to regulation. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: units cancel like fractions</h3>
<p>Treat currency symbols as units in physics. If you multiply CZK/EUR by EUR/CHF, EUR disappears, and CZK/CHF remains. If the units do not cancel, one of the quotes has to be turned over. With this rule you never have to guess whether to multiply or to divide.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. No transaction costs.</b> In reality buying and selling rates differ, so there is a narrow band in which arbitrage is not worthwhile.</p>
<p><b>2. Money can move freely.</b> With capital restrictions the deviation may be large and lasting.</p>
<p><b>3. The deposits and the bank are safe.</b> In a crisis partners are also a risk, and parity breaks down exactly then.</p>
<p><b>4. The interest rates have the same maturity as the forward.</b> For a 90-day forward we need 90-day rates.</p>
</div>`],
      ['xr-cross', 'Cross rates', 'Cross rates', T`
$$\frac{A}{B} = \frac{A}{C}\cdot\frac{C}{B}$$
<deal tri>
<viz cross>
<ol class="steps">
<li><b>Write down what you are looking for</b><p>For example CZK/CHF: crowns on top, francs below.</p></li>
<li><b>Look for the quote with the numerator on top</b><p>CZK/EUR is good as it is.</p></li>
<li><b>Turn over the other one if necessary</b><p>CHF/EUR has the franc on top, but we need it below: 1 / (CHF/EUR) = EUR/CHF.</p></li>
<li><b>Multiply and check the units</b><p>EUR cancels. Also ask: is the size reasonable?</p></li>
</ol>
<div class="box"><p><b>Shortcut:</b> if both quotes are against one unit of the <i>same</i> third currency, simply divide them: $\frac{\text{CZK/EUR}}{\text{CHF/EUR}}$.</p></div>`],
      ['xr-cip', 'Interest rate parity', 'Forward rate from interest rates: covered interest rate parity', T`
<deal cip>
<viz cip>
<div class="box key"><p><b>Covered interest rate parity:</b></p>
$$F_{P/B} = S_{P/B}\cdot\frac{1 + r_P}{1 + r_B}$$
<p>The interest rate of the <b>price</b> currency goes on <b>top</b>, exactly as in the quote. The currency with the <b>higher interest rate is cheaper forward</b>.</p></div>
<h3>Why? Without calculation</h3>
<p>If the dollar pays 5% and the euro 2%, everyone would prefer dollars. To make euros equally good, the euro must be sold at a higher price in a year than it was bought for. So the forward euro is more expensive, by approximately 3%.</p>
<details class="derive"><summary>Derivation step by step</summary>
<p>One unit of domestic currency (P) is turned into two riskless investments. Domestic: $1 + r_P$. Foreign: we get $1/S$ units of B, it grows to $(1 + r_B)/S$, and by the forward contract this is worth $F(1 + r_B)/S$ of P. If the two were not equal, we could borrow at the lower and invest at the higher return without risk. Therefore</p>
$$1 + r_P = \frac{F}{S}(1 + r_B) \quad\Rightarrow\quad F = S\,\frac{1 + r_P}{1 + r_B}$$
<p>Subtracting 1 from $F/S$ gives the approximation</p>
$$\frac FS - 1 = \frac{r_P - r_B}{1 + r_B} \approx r_P - r_B$$</details>
<h3>Under one year</h3>
<p>Yearly money market rates have to be brought to the period first (days/360). It is a frequent mistake to put yearly rates into the formula of a 90-day forward.</p>
<viz term>`],
      ['xr-quote', 'Points and percent', 'How is a forward rate quoted?', T`
<table class="t"><tr><th>Quote</th><th>How do we get the forward rate?</th><th>Example, spot 1.2345</th></tr>
<tr><td><b>Points</b></td><td>spot + points / 10,000 (with four decimals)</td><td>+38.5 points: 1.2345 + 0.00385 = <b>1.23835</b></td></tr>
<tr><td><b>Percent</b></td><td>spot · (1 + percent)</td><td>−0.45%: 1.2345 · 0.9955 = <b>1.2289</b></td></tr></table>
<div class="box warn"><p><b>What is one point?</b> One unit of the last quoted decimal place of the spot rate. For 1.2345 it is 0.0001, but for yen (for example 151.25) usually 0.01. Always count the decimals.</p></div>
<h3 id="xr-prem">Forward premium and discount</h3>
$$\text{premium or discount of the base currency} = \frac{F_{P/B}}{S_{P/B}} - 1$$
<ul>
<li><b>Positive:</b> the base currency is at a <b>premium</b>, the price currency at a discount.</li>
<li><b>Negative:</b> the base currency is at a <b>discount</b>.</li>
<li>To annualize it: multiply by 360/days or 12/months.</li>
</ul>
<h3>Is the forward rate a forecast?</h3>
<div class="compare">
<div><b>What it says</b><p>The rate at which arbitrage is impossible today. It is calculated from the spot rate and the two interest rates, no opinion is needed.</p></div>
<div><b>What it does not say</b><p>Where the rate will be in a year. Empirically it is a poor forecast. If a central bank raises rates, its currency often <i>strengthens</i> right away, although the forward shows a lower value.</p></div>
</div>
<p>Two different questions: parity describes a relation <i>at one point in time</i>. The effect of a change in interest rates over time is another matter. Level II deals with this in detail (uncovered parity, carry trade).</p>`],
      ['xr-prac', 'In practice', 'How does a bank price a forward for a client?', T`
<p>A client wants to buy 2 million euros for dollars in 6 months. Spot 1.0850, six-month dollar rate 5.2%, euro rate 3.6% (both yearly).</p>
<ol class="steps">
<li><b>Rates for the period</b><span class="who">trader</span><p>5.2% · 180/360 = 2.6%, and 3.6% · 180/360 = 1.8%.</p></li>
<li><b>Theoretical rate</b><span class="who">trader</span><p>1.0850 · 1.026 / 1.018 = 1.09353, so +85.3 points.</p></li>
<li><b>Margin</b><span class="who">sales</span><p>Adds 7 points for the client: 1.0942. On 2 million euros this is about 1,340 dollars.</p></li>
<li><b>Hedging the deal</b><span class="who">trader</span><p>Buys euros spot now, and lends them for 6 months, financed by a dollar loan. So he produces the forward himself, and does not bet on the rate.</p></li>
<li><b>Limit for the client</b><span class="who">risk manager</span><p>If the rate moves against the client, the client owes the bank. This credit risk is also part of the price.</p></li>
</ol>`],
    ],
    deals: {
      tri: { w: 720, h: 270, aria: 'Triangle of three currencies', nodes: { E: { x: 360, y: 50, label: 'EUR', sub: 'common currency', kind: 'bank', w: 160 }, C: { x: 120, y: 215, label: 'CZK', sub: 'Czech crown', kind: 'me', w: 150 }, H: { x: 600, y: 215, label: 'CHF', sub: 'Swiss franc', kind: 'mkt', w: 150 } },
        edges: [{ from: 'C', to: 'E', label: '25 CZK for 1 EUR', color: 'c1', side: -1 }, { from: 'E', to: 'H', label: '1 EUR for 0.95 CHF', color: 'c1', side: -1 }, { from: 'C', to: 'H', label: '? CZK for 1 CHF', color: 'c4', dash: '6 4' }],
        caption: '25 crowns buy 1 euro, and that buys 0.95 francs. So 1 franc costs 25 / 0.95 = 26.32 crowns. If the direct road had a different price, someone would go round the triangle until the difference disappears.' },
      cip: { w: 720, h: 270, aria: 'Covered interest rate parity: two ways', nodes: { A: { x: 130, y: 55, label: '1,000 dollars', sub: 'today', kind: 'me', w: 160 }, B: { x: 590, y: 55, label: 'Dollars in a year', sub: 'must be equal', kind: 'me', w: 170 }, C: { x: 130, y: 215, label: '909.09 euros', sub: 'today', kind: 'bank', w: 160 }, D: { x: 590, y: 215, label: '927.27 euros', sub: 'in a year', kind: 'bank', w: 170 } },
        edges: [{ from: 'A', to: 'B', label: 'dollar deposit, 5%', color: 'c1' }, { from: 'A', to: 'C', label: 'spot 1.10', color: 'c3' }, { from: 'C', to: 'D', label: 'euro deposit, 2%', color: 'c3', side: -1 }, { from: 'D', to: 'B', label: 'forward rate F', color: 'c4', side: -1 }],
        caption: 'The upper road gives 1,050 dollars. The lower road is also riskless, because the forward rate is agreed today. Therefore 927.27 · F must also be 1,050, so F = 1.1324.' },
    },
    viz: { cross: vizCross, cip: vizCip, term: vizTerm },
    qa: [
      ['What is a cross rate, and why must it hold?', 'A cross rate is the exchange rate of two currencies calculated from their rates against a third, common currency. It is needed if there is no active market for the pair. It must hold, since otherwise triangular arbitrage would be possible: a trader would buy the undervalued currency on one road, sell it on the other, and make a riskless gain. This trading moves the rates until the difference is not larger than transaction costs. In the calculation the common currency has to cancel out, if necessary by turning one quote over.', ['common third currency', 'triangular arbitrage', 'units cancel', 'transaction costs']],
      ['Explain covered interest rate parity.', T`A domestic riskless investment and a foreign one covered with a forward are both riskless and need the same amount of money, so they must have the same return. From this $F = S(1+r_P)/(1+r_B)$. The difference between the forward and spot rate is about the difference in interest rates, and the currency with the higher interest rate is cheaper forward. “Covered” means that the exchange rate risk is closed with the forward. It is an arbitrage relationship, so it does not depend on what anyone expects of the future exchange rate.`, ['two riskless roads', 'formula', 'higher rate, forward discount', 'no forecast needed']],
      ['The forward rate is above the parity value. How do you make a riskless profit?', T`If $F_{P/B}$ is too high, the base currency is overpriced forward, so I sell it forward. Steps: I borrow the price currency, change it to the base currency at the spot rate, deposit it at $r_B$, and today I already sell the future amount at the forward rate. At maturity I repay the loan from the proceeds, and the rest is profit. The many such transactions push the spot price of the base currency up and its forward price down, until the difference disappears.`, ['sell the overpriced side', 'borrow P, invest in B', 'forward agreed today', 'prices adjust']],
      ['Is the forward rate a good forecast of the future spot rate?', 'Not necessarily. The forward rate is calculated from today’s spot rate and the two interest rates, so it does not contain any extra information about the future. Empirically differences in interest rates are poor predictors: they may give the right direction on average, but with very large errors. In addition, an increase in a country’s interest rate usually attracts capital and strengthens its currency at once, while the forward rate shows a weaker one. The forward rate is therefore best understood as a price that excludes arbitrage.', ['arbitrage price', 'poor predictor', 'capital inflow effect']],
      ['What does it mean that a currency trades at a forward premium?', T`The forward price of the currency is higher than its spot price: $F_{P/B}/S_{P/B} - 1 \gt 0$ for the base currency. By parity this happens if the interest rate of the base currency is lower than that of the price currency. The premium compensates its holder for the lower interest. The other currency is at a forward discount at the same time. For comparison, premiums are annualized.`, ['F above S', 'lower interest rate', 'compensation', 'the other at a discount']],
    ],
    probs: [
      ['Cross rate', 'PLN/USD = 4.05 and SEK/USD = 10.80. How many Swedish crowns does one zloty cost? And how many zlotys does a crown cost?', [
        ['SEK/PLN', T`$$\frac{\text{SEK/USD}}{\text{PLN/USD}} = \frac{10.80}{4.05} = 2.667$$`],
        ['PLN/SEK', T`$$\frac{1}{2.667} = 0.375$$`],
        ['Check', 'A dollar buys more crowns than zlotys, so one zloty is worth more than one crown. The size is reasonable.']]],
      ['One-year forward', 'Spot 1.3000 USD/GBP, dollar rate 4%, pound rate 6%. What is the one-year forward? Which currency is at a premium?', [
        ['Which is on top?', 'The dollar is the price currency, so its interest rate goes in the numerator.'],
        ['Forward', T`$$1.3000\cdot\frac{1.04}{1.06} = 1.2755$$`],
        ['Change', T`$$\frac{1.2755}{1.3000} - 1 = -1.89\%$$`],
        ['Interpretation', 'The pound has the higher interest rate, so it is at a forward discount, the dollar at a premium. The approximation: 4% − 6% = −2%.']]],
      ['90-day forward and arbitrage', 'Spot 25.00 CZK/EUR, yearly crown rate 4.8%, euro rate 2.4%. What is the 90-day forward? What would you do if a bank bought euros forward at 25.30?', [
        ['Rates for 90 days', T`$$4.8\%\cdot\tfrac{90}{360} = 1.2\%,\qquad 2.4\%\cdot\tfrac{90}{360} = 0.6\%$$`],
        ['Forward', T`$$25.00\cdot\frac{1.012}{1.006} = 25.149$$`],
        ['Arbitrage', 'The bank’s 25.30 is too high: sell euros to it forward. Borrow 1,000,000 crowns, buy 40,000 euros, deposit them.'],
        ['Result', T`$$40{,}000\cdot 1.006\cdot 25.30 = 1{,}018{,}072$$$$1{,}018{,}072 - 1{,}012{,}000 = 6{,}072\ \text{crowns}$$`]]],
      ['Quotes', 'The spot rate is 1.6420 CAD/EUR. (a) The 180-day forward is +112.5 points. (b) Another bank quotes +0.71%. Which one is higher? What is the annualized premium of the first?', [
        ['(a)', T`$$1.6420 + 0.01125 = 1.65325$$`],
        ['(b)', T`$$1.6420\cdot 1.0071 = 1.65366$$`],
        ['Comparison', 'The second is higher, by 4.1 points.'],
        ['Annualized premium', T`$$\Big(\frac{1.65325}{1.6420} - 1\Big)\cdot\frac{360}{180} = 1.37\%$$`]]],
      ['Spot rate from the forward', 'The one-year forward is 0.9200 EUR/USD, the euro interest rate 3%, the dollar rate 5%. What is the spot rate?', [
        ['Rearranging the formula', T`$$S = F\cdot\frac{1 + r_B}{1 + r_P}$$`],
        ['Substitution', T`$$0.9200\cdot\frac{1.05}{1.03} = 0.9379$$`],
        ['Check', 'The dollar has the higher rate, so it must be cheaper forward (0.92) than spot (0.938). Correct.']]],
    ],
    mcq: [
      ['MXN/USD = 17.00 and MXN/EUR = 18.70. The USD/EUR rate is:', ['0.909', '1.100', '317.9'], 1, T`$18.70/17.00 = 1.10$, the peso cancels out.`],
      ['The quotes are USD/AUD = 0.66 and JPY/USD = 150. The JPY/AUD rate is:', ['99.0', '227.3', '0.0044'], 0, T`$150\cdot 0.66 = 99$, the dollar cancels out.`],
      ['Spot 1.20 USD/EUR, dollar rate 3%, euro rate 5%. The one-year forward is closest to:', ['1.177', '1.200', '1.223'], 0, T`$1.20\cdot 1.03/1.05 = 1.1771$.`],
      ['According to covered interest rate parity the currency with the higher interest rate:', ['is at a forward premium', 'is at a forward discount', 'has equal spot and forward rates'], 1, 'The lower forward price offsets the higher interest.'],
      ['The spot rate is 1.4520, the forward points −26. The forward rate is:', ['1.4494', '1.4546', '1.1920'], 0, T`$1.4520 - 0.0026 = 1.4494$.`],
      ['The spot rate is 0.8000, the forward is quoted as +0.5%. The forward rate is:', ['0.8005', '0.8040', '0.8500'], 1, T`$0.8\cdot 1.005 = 0.804$.`],
      ['NOK/EUR is 11.50 spot and 11.62 in 90 days forward. The euro is at an annualized premium of about:', ['1.0%', '4.2%', '12.5%'], 1, T`$(11.62/11.50 - 1)\cdot 4 = 4.17\%$.`],
      ['For a 60-day forward the interest rates in the formula have to be:', ['yearly rates', 'rates for 60 days', 'the difference of the yearly rates'], 1, 'A yearly rate has to be multiplied by 60/360.'],
      ['The quoted forward P/B rate is higher than the parity value. The arbitrageur:', ['borrows B, invests in P, buys B forward', 'borrows P, invests in B, sells B forward', 'only sells B forward'], 1, 'The base currency is overpriced forward, so it is sold there. The third choice would not be riskless.'],
      ['Triangular arbitrage is possible if:', ['two countries have different interest rates', 'the quoted cross rate differs from the implied one', 'the forward rate is higher than spot'], 1, 'Then a round trip through three currencies brings a gain.'],
      ['The forward rate is best interpreted as:', ['the expected spot rate', 'the rate that excludes arbitrage today', 'the average of past spot rates'], 1, 'It is derived from today’s spot rate and interest rates.'],
      ['Spot PLN/EUR is 4.30, the forward is 4.38. Then probably:', ['zloty interest rates are higher than euro rates', 'euro interest rates are higher than zloty rates', 'the two rates are equal'], 0, 'The euro is at a premium, so it has the lower interest rate.'],
    ],
    sum: {
      formulas: [
        ['cross rate', T`$\dfrac AB = \dfrac AC\cdot\dfrac CB$`, 'the common currency has to cancel out'],
        ['forward rate', T`$F = S\,\dfrac{1+r_P}{1+r_B}$`, 'the price currency’s rate is on top'],
        ['under one year', T`$r\cdot\dfrac{\text{days}}{360}$`, 'both rates, before substitution'],
        ['forward points', T`$F = S + \dfrac{\text{points}}{10{,}000}$`, 'depends on the number of decimals'],
        ['premium or discount', T`$\dfrac FS - 1 \approx r_P - r_B$`, 'for the base currency'],
      ],
      mistakes: [['Putting the wrong interest rate in the numerator.', 'P/B: the rate of P is on top.'], ['Using yearly rates for 90 days.', 'First multiply by 90/360.'], ['Dividing points by 1,000.', 'With four decimals by 10,000.'], ['“Higher interest rate, so forward premium.”', 'On the contrary: discount.'], ['“The market expects the forward rate.”', 'It is an arbitrage price, not a forecast.']],
      terms: [['cross rate', 'rate through a third currency'], ['triangular arbitrage', 'riskless gain on a round trip of three currencies'], ['covered interest rate parity', 'forward rate from spot and interest rates'], ['forward points', 'forward minus spot in the last decimal'], ['forward premium', 'more expensive forward than spot'], ['forward discount', 'cheaper forward than spot']],
      goals: [['Calculate and interpret cross rates', '<a href="#xr-cross">Part 1</a>, T1, P1'], ['Explain the arbitrage relationship between spot, forward and interest rates', '<a href="#xr-cip">Part 2</a>, T2, T3, P2, P3, P5'], ['Calculate a forward rate from points or percentages, interpret premium and discount', '<a href="#xr-quote">Part 3</a>, T4, T5, P4']],
      note: '<b>Which year is your exam?</b> The economics readings of Level I are the same in 2026 and 2027.',
    },
    defs: { F: ['Forward rate', 'The rate agreed today for a later exchange, P per one unit of B.'], S: ['Spot rate', 'Today’s rate, P per one unit of B.'], rP: ['Interest rate of the price currency', 'For the maturity of the forward.'], rB: ['Interest rate of the base currency', 'For the maturity of the forward.'] },
    symbols: [['F_{P/B}', 'F'], ['S_{P/B}', 'S'], ['r_P', 'rP'], ['r_{P}', 'rP'], ['r_B', 'rB'], ['r_{B}', 'rB']],
    terms: [['price currency', 'The currency in which the price is expressed (on top).'], ['base currency', 'The currency whose one unit is priced (below).'], ['transaction costs', 'Fees and the difference between buying and selling prices.'], ['cross rate', 'The rate of two currencies calculated through a third one.'], ['triangular arbitrage', 'Riskless gain on a round trip through three currencies.'], ['forward points', 'Forward minus spot rate in units of the last quoted decimal.'], ['carry trade', 'Borrowing in a low-interest currency and investing in a high-interest one, without hedging.'], ['capital restrictions', 'Limits on moving money across borders.'], ['parity', 'Equality of the results of two equivalent investments.'], ['annualize', 'To express for one year.']],
  });
})();
