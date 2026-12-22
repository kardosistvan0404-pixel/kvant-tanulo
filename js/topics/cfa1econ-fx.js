/* CFA Level I · Economics · Reading 18: Capital Flows and the FX Market
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, an, linspace, bars, sp } = KT.tools;

  function vizChg(root) {
    const f = frame(root, 'Why are the two percentages not equal?', 'The price of one euro in dollars today and a year later.');
    const a = slider(f.ctr, { label: 'USD/EUR at the start', min: 0.8, max: 1.6, step: 0.01, value: 1.25, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'USD/EUR at the end', min: 0.8, max: 1.6, step: 0.01, value: 1, format: n2 }, upd);
    function upd() {
      const e = b.value / a.value - 1, d = a.value / b.value - 1;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [-0.5, 1], label: 'Change of the euro', format: p0, ticks: [-0.5, -0.25, 0, 0.25, 0.5, 0.75, 1] }, y: { domain: [-0.6, 1.1], label: 'Change of the dollar', format: p0 }, legend: [{ label: 'True relation', color: C1 }, { label: '“The same with opposite sign”', color: MUTED }], series: [{ type: 'hline', value: 0 }, { type: 'line', data: linspace(-0.5, 1, 100).map(x => [x, 1 / (1 + x) - 1]), color: C1, width: 3 }, { type: 'line', data: [[-0.5, 0.5], [0.6, -0.6]], color: MUTED, width: 2, dash: '6 4' }, { type: 'points', data: [[e, d]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Euro: <b>${sp(p1)(e)}</b></span><span>Dollar: <b>${sp(p1)(d)}</b></span>`;
      explain(f.calc, [
        ['The euro is the base currency, so its change can be read directly:', T`\frac{${F(b.value)}}{${F(a.value)}} - 1 = ${P(e, 1)}`],
        ['For the dollar we first have to turn the quotes over:', T`\frac{1}{${F(a.value)}} = ${F(1 / a.value, 4)},\qquad \frac{1}{${F(b.value)}} = ${F(1 / b.value, 4)}`],
        ['The change of the dollar:', T`\frac{${F(1 / b.value, 4)}}{${F(1 / a.value, 4)}} - 1 = ${P(d, 1)}`],
        ['The short way:', T`\frac{1}{1 + ${FP(e, 3)}} - 1 = ${P(d, 1)}`],
        [Math.abs(e) < 1e-9 ? 'Nothing has changed.' : `The ${e > 0 ? 'euro has appreciated and the dollar has depreciated' : 'euro has depreciated and the dollar has appreciated'}. The percentages differ because each is measured against its own starting value.`, null],
      ]);
    }
    upd();
  }

  function vizReal(root) {
    const f = frame(root, 'Real exchange rate: what can I buy for my money?', 'Dollar price of a euro and price levels, both compared with a base year (nominal rate 1.10, both price levels 100).');
    const s = slider(f.ctr, { label: 'Nominal USD/EUR now', min: 0.8, max: 1.5, step: 0.01, value: 1.1, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Euro area price level', min: 90, max: 160, step: 1, value: 120, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'US price level', min: 90, max: 160, step: 1, value: 110, format: n0 }, upd);
    function upd() {
      const r = s.value * e.value / u.value, ch = r / 1.1 - 1;
      f.plot.innerHTML = bars([{ label: 'Base year', w: 1.1 * 42, color: MUTED, text: '1.100' }, { label: 'Nominal rate now', w: Math.min(100, s.value * 42), color: C1, text: n3(s.value) }, { label: 'Real rate now', w: Math.min(100, r * 42), color: ch > 0 ? C2 : C3, text: n3(r) }]);
      f.out.innerHTML = `<span>Change of the real rate: <b>${sp(p1)(ch)}</b></span><span>For an American, Europe has become <b>${Math.abs(ch) < 5e-4 ? 'neither cheaper nor more expensive' : ch > 0 ? 'more expensive' : 'cheaper'}</b></span>`;
      explain(f.calc, [
        ['European goods worth 100 euros in the base year now cost, in dollars:', T`${e.value}\cdot ${F(s.value)} = ${F(e.value * s.value, 1)}`],
        ['American prices have also changed, so we express this in base-year dollars:', T`\frac{${F(e.value * s.value, 1)}}{${F(u.value / 100)}} = ${F(e.value * s.value / u.value * 100, 1)}`],
        ['For one euro, this is the real exchange rate:', T`${F(s.value)}\cdot\frac{${e.value}}{${u.value}} = ${F(r, 3)}`],
        ['Compared with the base year:', T`\frac{${F(r, 3)}}{1.10} - 1 = ${P(ch, 1)}`],
      ]);
    }
    upd();
  }

  function vizBal(root) {
    const f = frame(root, 'Where does the trade deficit come from?', 'Everything as a percentage of GDP. Private saving, private investment and the government budget decide on the trade balance.');
    const s = slider(f.ctr, { label: 'Private saving', min: 5, max: 35, step: 1, value: 18, format: v => n0(v) + '%' }, upd);
    const i = slider(f.ctr, { label: 'Private investment', min: 5, max: 35, step: 1, value: 20, format: v => n0(v) + '%' }, upd);
    const g = slider(f.ctr, { label: 'Budget balance', min: -12, max: 6, step: 1, value: -4, format: v => sp(n0)(v) + '%' }, upd);
    function upd() {
      const p = s.value - i.value, x = p + g.value, v = [p, g.value, x, -x], c = [C1, C5, x >= 0 ? C3 : C2, C4];
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0.3, 4.7], label: '', format: q => ['', 'S − I', 'T − G', 'Trade', 'Capital'][q], ticks: [1, 2, 3, 4] }, y: { domain: [-44, 44], label: '% of GDP', format: an }, series: [{ type: 'hline', value: 0 }, ...v.map((q, k) => ({ type: 'segment', from: [k + 1, 0], to: [k + 1, q], color: c[k], width: 48 }))] });
      f.out.innerHTML = `<span>Trade balance: <b>${sp(n0)(x)}%</b></span><span>Net capital flow: <b>${x < 0 ? 'inflow ' + n0(-x) + '%' : x > 0 ? 'outflow ' + n0(x) + '%' : 'zero'}</b></span>`;
      explain(f.calc, [
        ['Private saving minus private investment:', T`${s.value} - ${i.value} = ${p}`],
        ['The budget balance is the saving of the government. Together:', T`${p} + (${g.value}) = ${x}`],
        [x < 0 ? 'The country spends more than it produces. The missing part comes from abroad as goods, and the money for it as loans and investments.' : x > 0 ? 'The country spends less than it produces. It exports the rest, and lends the money to foreigners.' : 'The country lives exactly on what it produces.', null],
        ['The two balances add up to zero:', T`${x} + (${-x}) = 0`],
      ]);
    }
    upd();
  }

  function vizHedge(root) {
    const f = frame(root, 'Hedging a receivable', 'A German exporter will receive 10 million dollars in six months. The forward rate is 0.90 euros per dollar.');
    const h = slider(f.ctr, { label: 'Part sold forward', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'EUR/USD in six months', min: 0.7, max: 1.1, step: 0.01, value: 0.82, format: n2 }, upd);
    function upd() {
      const v = x => 10 * (h.value * 0.9 + (1 - h.value) * x), r = v(s.value);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0.7, 1.1], label: 'EUR/USD in six months', format: n2 }, y: { domain: [6.5, 11.5], label: 'Revenue (million euros)', format: an }, legend: [{ label: 'With the chosen hedge', color: C1 }, { label: 'Without hedge', color: MUTED }, { label: 'Full hedge', color: C3 }], series: [{ type: 'line', data: [[0.7, 7], [1.1, 11]], color: MUTED, width: 2, dash: '6 4' }, { type: 'line', data: [[0.7, 9], [1.1, 9]], color: C3, width: 2, dash: '6 4' }, { type: 'line', data: [[0.7, v(0.7)], [1.1, v(1.1)]], color: C1, width: 3 }, { type: 'points', data: [[s.value, r]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Revenue: <b>${n2(r)} million euros</b></span><span>Without hedge: <b>${n2(10 * s.value)} million</b></span>`;
      explain(f.calc, [
        ['The part sold forward has a certain price:', T`10\cdot ${F(h.value)}\cdot 0.90 = ${F(9 * h.value)}`],
        ['The rest is changed at the rate of the day:', T`10\cdot ${F(1 - h.value)}\cdot ${F(s.value)} = ${F(10 * (1 - h.value) * s.value)}`],
        ['Together:', T`${F(9 * h.value)} + ${F(10 * (1 - h.value) * s.value)} = ${F(r)}\ \text{million euros}`],
        [h.value === 1 ? 'With a full hedge the line is flat: no danger, but no chance of gain either.' : 'The larger the hedge, the flatter the line.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1econ/fx',
    kicker: 'CFA Level I · Economics · Reading 18',
    title: 'Capital Flows and the FX Market',
    lead: 'Several trillion dollars change hands every day on the foreign exchange market, far more than on all stock exchanges together. Who trades here, and why? What does it mean that a currency has appreciated by 25%, while the other has depreciated by only 20%? And why can a country not fix its exchange rate, open its borders to capital and set its own interest rate at the same time?',
    tex: T`\text{real}_{P/B} = \htmlClass{c-beta}{\text{nominal}_{P/B}}\cdot\htmlClass{c-prem}{\frac{\text{CPI}_{B}}{\text{CPI}_{P}}}`,
    legend: [['c-beta', 'price of the base currency'], ['c-prem', 'relative price levels']],
    story: [
      ['fx-mkt', '<circle cx="40" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="80" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><path d="M34 32 H46 M80 26 V38" stroke="currentColor" stroke-width="3"/>', 'The market', 'Who trades, and why?'],
      ['fx-rate', '<path d="M20 50 L60 14 L100 50" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 14 V56" stroke="var(--hero-accent)" stroke-width="4"/>', 'Nominal and real', 'What is my money worth?'],
      ['fx-regime', '<path d="M14 18 H106 M14 46 H106" stroke="currentColor" stroke-width="2.5" stroke-dasharray="6 4"/><path d="M14 32 C30 14 44 50 60 32 S90 18 106 34" fill="none" stroke="var(--hero-accent)" stroke-width="3.5"/>', 'Regimes', 'From fixed to floating'],
      ['fx-cap', '<path d="M12 32 H52 M42 22 L54 32 L42 42" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M62 8 V56" stroke="currentColor" stroke-width="5"/><path d="M72 32 H108" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'Capital flows', 'Free or restricted?'],
    ],
    secs: [
      ['fx-theory', 'Theory', 'Theory: a price between two kinds of money', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Exchange rate</b><p>The price of one currency in units of another.</p></div>
<div><b>Base currency</b><p>The currency whose <i>one unit</i> is priced. It stands below the fraction line in USD/EUR.</p></div>
<div><b>Price currency</b><p>The currency in which the price is expressed. It stands above the line.</p></div>
<div><b>Spot rate</b><p>For immediate exchange. In most currencies settlement takes place two days later.</p></div>
<div><b>Forward rate</b><p>A rate agreed today for an exchange at a later date.</p></div>
<div><b>Hedging</b><p>A transaction that reduces an existing risk.</p></div>
<div><b>Speculation</b><p>A transaction that takes on additional risk in the hope of profit.</p></div>
<div><b>Capital flow</b><p>Purchase of assets across borders: securities, companies, real estate, loans.</p></div>
</div>
<div class="box warn"><p><b>How we read a quote:</b> 1.25 USD/EUR means <i>1.25 dollars <b>per</b> one euro</i>. This is the convention of the CFA curriculum. Traders often write it the other way round (EUR/USD 1.25 for the same rate), so always check which currency there is one unit of.</p></div>
<h3>Where does the idea come from?</h3>
<p>Between 1944 and 1971 the <b>Bretton Woods system</b> fixed the main currencies to the dollar, and the dollar to gold. When the United States ended the exchange into gold in 1971, the large currencies began to float, and hedging became an everyday task. The theory of the “impossible trinity” was developed in the 1960s by <b>Robert Mundell</b> and <b>Marcus Fleming</b>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a seesaw</h3>
<p>Two currencies sit on the two ends of a seesaw. One can rise only if the other one falls. So there is no such thing as “a strong currency” in itself, only a currency that is strong <i>against another one</i>. And the two movements are not equal in percentages, since the two arms are measured from a different starting point.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Price indices measure the same thing.</b> The real exchange rate compares two baskets of goods. If the baskets differ, the result is only approximate.</p>
<p><b>2. The base year was normal.</b> The real rate shows only the change since the base year. If the currency was too expensive then, the comparison is misleading.</p>
<p><b>3. Capital can move freely.</b> Then it determines the exchange rate in the short run, and trade only in the long run. With restrictions the picture is different.</p>
<p><b>4. The balance of payments always balances.</b> This is an accounting identity: it is always true, but it does not tell which side is the cause and which the effect.</p>
</div>`],
      ['fx-mkt', 'Functions, participants', 'The foreign exchange market: functions and participants', T`
<p>The market serves foreign trade, but the greater part of turnover comes from <b>capital flows</b>: whoever buys a foreign share, bond or factory needs foreign currency.</p>
<div class="compare">
<div><b>Sell side</b><p>Large multinational <b>banks</b>. They quote prices, and issue forward contracts.</p></div>
<div><b>Buy side</b><p>Everyone who buys from them: companies, funds, governments, individuals.</p></div>
</div>
<table class="t"><tr><th>Buy-side participant</th><th>Why does it trade?</th></tr>
<tr><td><b>Corporations</b></td><td>foreign trade, hedging of future payments</td></tr>
<tr><td><b>Real money accounts</b></td><td>mutual funds, pension funds, insurers that do <i>not</i> use derivatives</td></tr>
<tr><td><b>Leveraged accounts</b></td><td>hedge funds and trading firms that use derivatives</td></tr>
<tr><td><b>Governments, sovereign wealth funds</b></td><td>payments, investment, sometimes speculation</td></tr>
<tr><td><b>Central banks</b></td><td>influencing the exchange rate, managing reserves</td></tr>
<tr><td><b>Retail</b></td><td>tourism, investment abroad, small-scale speculation</td></tr></table>
<h3>Hedging a payment</h3>
<deal hedge>
<viz hedge>
<h3>Three kinds of currency risk of a company</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Transaction risk</span><p>A known payment in a foreign currency: a customer’s invoice, a supplier’s bill. This is the simplest to hedge with a forward.</p></div>
<div class="fcard"><span class="flabel">Translation risk</span><p>The assets and results of a foreign subsidiary have to be converted into the currency of the parent’s reports. It appears in the books, but is not immediately a cash flow.</p></div>
<div class="fcard"><span class="flabel">Economic risk</span><p>The exchange rate changes future competitiveness. It can affect even a firm that trades only at home, if its foreign rival becomes cheaper.</p></div>
</div>
<p class="small">These three categories come from risk management courses and help to understand hedging. This Level I reading itself mentions only hedging and speculation.</p>`],
      ['fx-rate', 'Nominal and real rate', 'Nominal and real exchange rate, percentage change', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Direct quote</span><p>The price of the foreign currency in domestic money. For an American: 1.17 USD/EUR.</p></div>
<div class="fcard"><span class="flabel">Indirect quote</span><p>The price of domestic money in foreign currency. The same for the American: 0.855 EUR/USD.</p></div>
</div>
<p>The two are reciprocals of each other. What is direct for the American is indirect for the European.</p>
<h3>Which one has become stronger, and by how much?</h3>
<p>If USD/EUR <b>rises</b>, the <b>base currency</b> (the euro) appreciates, and the price currency (the dollar) depreciates.</p>
<viz chg>
$$\%\Delta\,\text{price currency} = \frac{1}{1 + \%\Delta\,\text{base currency}} - 1$$
<h3>The real exchange rate</h3>
<p>The nominal rate says how many dollars a euro costs. The real rate says how much <i>goods</i> it buys, compared with the base year.</p>
$$\text{real}_{P/B} = \text{nominal}_{P/B}\cdot\frac{\text{CPI}_B}{\text{CPI}_P}$$
<viz real>
<table class="t"><tr><th>What happens?</th><th>Real USD/EUR</th><th>Purchasing power of the dollar in Europe</th></tr>
<tr><td>nominal USD/EUR rises</td><td>rises</td><td>falls</td></tr>
<tr><td>European prices rise faster</td><td>rises</td><td>falls</td></tr>
<tr><td>American prices rise faster</td><td>falls</td><td>rises</td></tr></table>
<div class="box"><p><b>Memory aid:</b> the price index of the <b>base</b> currency goes on <b>top</b>. If prices grow in the country where I want to shop, shopping there becomes more expensive for me, so the real rate must grow.</p></div>
<h3>Spot and forward</h3>
<p>A forward contract sets the rate now, and the exchange takes place later. Usual maturities are 30, 60, 90, 180 days and one year. The next chapter shows how the forward rate is calculated.</p>`],
      ['fx-regime', 'Exchange rate regimes', 'Exchange rate regimes: from fixed to floating', T`
<table class="t"><tr><th></th><th>Regime</th><th>What is it?</th><th>Own monetary policy?</th></tr>
<tr><td rowspan="2"><b>No own currency</b></td><td><b>Formal dollarization</b></td><td>uses another country’s money</td><td>none</td></tr>
<tr><td><b>Monetary union</b></td><td>several countries, common currency</td><td>only jointly</td></tr>
<tr><td rowspan="7"><b>Own currency</b></td><td><b>Currency board</b></td><td>legal commitment: domestic money is fully backed by foreign currency, exchanged at a fixed rate (Hong Kong)</td><td>practically none</td></tr>
<tr><td><b>Conventional fixed peg</b></td><td>within ±1% of a currency or basket</td><td>little</td></tr>
<tr><td><b>Target zone</b></td><td>wider band, for example ±2%</td><td>somewhat more</td></tr>
<tr><td><b>Crawling peg</b></td><td>the fixed rate is adjusted regularly</td><td>little</td></tr>
<tr><td><b>Crawling bands</b></td><td>the band is widened step by step, a transition to floating</td><td>growing</td></tr>
<tr><td><b>Managed float</b></td><td>no declared target, but the central bank intervenes</td><td>considerable</td></tr>
<tr><td><b>Independent float</b></td><td>set by the market. Intervention only to slow down sudden movements</td><td>full</td></tr></table>
<div class="compare">
<div><b>Passive crawling peg</b><p>The rate is adjusted <i>afterwards</i>, to follow higher inflation.</p></div>
<div><b>Active crawling peg</b><p>A series of future adjustments is announced <i>in advance</i>. It influences inflation expectations.</p></div>
</div>
<p><b>Currency board or dollarization?</b> Both import foreign inflation. But with a currency board the central bank holds interest-bearing foreign assets behind the domestic money, so it earns the interest (<i>seigniorage</i>). With dollarization this income goes to the country that issues the currency.</p>
<h3>How can a central bank keep the rate?</h3>
<p><b>Direct intervention:</b> it buys or sells currency on the market. <b>Indirect intervention:</b> interest rates, regulation of currency transactions, persuasion.</p>
<div class="box key"><p><b>The impossible trinity.</b> Of three things only two are possible at once: <b>fixed exchange rate</b>, <b>free movement of capital</b>, <b>independent monetary policy</b>. The euro area’s members gave up the third, China restricts the second, the United States gave up the first.</p></div>`],
      ['fx-trade', 'Trade and capital', 'Exchange rate, trade balance and capital flows', T`
<p>If a currency depreciates, exports become cheaper for foreigners, imports more expensive at home, so the trade balance tends to improve. But contracts and habits change slowly, so the effect on goods comes later than that on capital.</p>
$$X - M = (S - I) + (T - G)$$
<viz bal>
<ul>
<li><b>Trade deficit</b>: the country invests more than it saves. The difference is financed by foreigners, so there is a <b>capital inflow</b> (surplus on the capital account).</li>
<li><b>Trade surplus</b>: the country lends its extra saving abroad.</li>
<li>A <b>budget deficit</b> that is not matched by more private saving goes together with a trade deficit.</li>
</ul>
<div class="compare">
<div><b>Short and medium run</b><p><b>Capital flows</b> move the exchange rate, because investors decide in seconds.</p></div>
<div><b>Long run</b><p><b>Trade flows</b> matter more, as spending, saving and prices gradually adjust.</p></div>
</div>
<div class="box warn"><p><b>What reduces a trade deficit?</b> Not a slogan, but more saving or less spending. According to the identity a deficit can shrink only if saving grows relative to investment, or the budget balance improves.</p></div>`],
      ['fx-cap', 'Capital restrictions', 'Why do governments restrict capital flows?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">1. Calmer asset prices</span><p>In a small country a sudden flight of foreign capital may bring down the whole stock and bond market.</p></div>
<div class="fcard"><span class="flabel">2. Fixed exchange rate</span><p>If less capital moves, the target rate can be defended with fewer reserves, and monetary policy can serve domestic aims.</p></div>
<div class="fcard"><span class="flabel">3. Low interest rates</span><p>Savers cannot look for higher interest abroad, so rates can be kept low at home.</p></div>
<div class="fcard"><span class="flabel">4. Strategic industries</span><p>Foreigners may not buy into defence, telecommunications or energy.</p></div>
</div>
<p><b>The price:</b> less foreign investment, less efficient use of capital, corruption around permits, and distrust. If a country once locked in its investors, it will receive capital only at a higher return for a long time.</p>`],
      ['fx-prac', 'In practice', 'How does a company treasurer handle currency risk?', T`
<p>A Hungarian machine maker sells in euros and buys parts in dollars. It reports in forints.</p>
<ol class="steps">
<li><b>Mapping the exposure</b><span class="who">treasurer</span><p>Next quarter: +8 million euros of revenue, −3 million dollars of parts. The two do not offset each other.</p></li>
<li><b>Natural hedging</b><span class="who">purchasing</span><p>Can some parts be bought in euros? Then a part of the euro revenue covers it, without any contract.</p></li>
<li><b>How much to hedge?</b><span class="who">CFO</span><p>The policy: 75% of confirmed orders, 25% of planned ones. Hedging the whole plan would be speculation if orders do not arrive.</p></li>
<li><b>Asking for prices</b><span class="who">treasurer</span><p>Three banks quote a 90-day forward. The bank earns on the difference between its buying and selling rate.</p></li>
<li><b>Accounting for the result</b><span class="who">controller</span><p>If the forint weakens, the forward shows a loss, but the revenue is worth more. The two have to be judged together: a hedge is not a bet.</p></li>
</ol>`],
    ],
    deals: {
      hedge: { w: 720, h: 160, aria: 'A forward contract as a hedge', nodes: { K: { x: 105, y: 90, label: 'American buyer', sub: 'pays in 6 months', kind: 'mkt', w: 165 }, E: { x: 360, y: 90, label: 'German exporter', sub: 'wants euros', kind: 'me', w: 165 }, B: { x: 615, y: 90, label: 'Bank', sub: 'sell side', kind: 'bank', w: 140 } },
        edges: [{ from: 'K', to: 'E', label: '10m USD', color: 'c1' }, { from: 'E', to: 'B', label: '10m USD', color: 'c1', lane: -1, side: -1 }, { from: 'B', to: 'E', label: '9m EUR', color: 'c3', lane: -1, side: -1 }],
        caption: 'All payments take place in six months, but the rate of 0.90 EUR/USD is agreed today. From this moment the exporter does not care about the exchange rate.' },
    },
    viz: { hedge: vizHedge, chg: vizChg, real: vizReal, bal: vizBal },
    qa: [
      ['Who are the participants of the foreign exchange market?', 'The <b>sell side</b> consists of large multinational banks, which quote prices and issue forward contracts. The <b>buy side</b> includes corporations (trade and hedging), real money accounts such as pension and mutual funds without derivatives, leveraged accounts such as hedge funds, governments and sovereign funds, central banks, and retail customers. The largest part of turnover is not trade in goods but capital flows. Whether a transaction is hedging or speculation depends on whether it reduces or increases an existing risk, and not on who makes it.', ['sell side: banks', 'buy side: many groups', 'capital flows dominate', 'hedging or speculation']],
      ['What is the difference between the nominal and the real exchange rate?', T`The nominal rate is the price of one currency in another. The real rate also takes into account the change in the two price levels: $\text{nominal}\cdot\text{CPI}_B/\text{CPI}_P$. It shows how the purchasing power of the price currency has changed in the country of the base currency since the base year. If the nominal rate is unchanged but prices abroad have risen by 5% and at home not at all, the real rate rises by 5%: shopping abroad has become more expensive. Competitiveness depends on the real rate and not on the nominal one.`, ['price of the currency', 'price levels', 'purchasing power', 'competitiveness']],
      ['The euro has fallen by 20% against the dollar. By how much has the dollar risen?', T`Not by 20% but by 25%. If the euro cost 1.25 dollars before, it costs 1.00 now. The dollar was worth 0.80 euros and is now worth 1.00: $1/0.8 - 1 = 25\%$. The reason is that the two percentages have different starting values. In general the change of the price currency is $1/(1+x)-1$, where $x$ is the change of the base currency.`, ['different bases', 'reciprocal quotes', '1/(1+x) − 1']],
      ['Compare a currency board, a fixed peg and floating rates.', 'With a <b>currency board</b> domestic money is fully backed by foreign currency and exchanged at a fixed rate by law. It is very credible, but leaves almost no room for monetary policy. With a <b>fixed peg</b> the central bank keeps the rate within a narrow band (±1%) by intervention. This gives a little more freedom, but the reserves are not necessarily sufficient, so it can be attacked. With an <b>independent float</b> the market sets the rate, the central bank controls domestic interest rates freely, and the exchange rate absorbs shocks. In exchange companies face more currency risk.', ['full backing', 'narrow band', 'market rate', 'monetary freedom']],
      ['What is the connection between the trade balance and capital flows?', T`A country that imports more than it exports has to finance the difference: foreigners buy its assets or lend to it. A trade deficit therefore goes together with an equally large net capital inflow. According to the identity $X-M=(S-I)+(T-G)$ a deficit means that national saving is less than investment. It may be healthy if productive investment is financed by it, and dangerous if consumption is. In the short run capital flows move the exchange rate, in the long run trade.`, ['deficit = capital inflow', 'saving and investment', 'use of the money matters', 'short and long run']],
      ['Why do governments restrict capital flows, and what does it cost?', 'Four common aims: to reduce the volatility of domestic asset prices, to maintain a fixed exchange rate, to keep interest rates low with independent monetary policy, and to protect strategic industries. The second and third follow from the impossible trinity: with a fixed rate and free capital there is no own monetary policy. The costs are lower foreign investment, less efficient allocation of capital, evasion and loss of confidence. In a crisis they may be useful temporarily, but permanently they are harmful.', ['volatility', 'fixed rate', 'low interest', 'strategic industries', 'costs']],
    ],
    probs: [
      ['Percentage change', 'The JPY/USD rate changes from 125 to 150. By what percentage has each currency changed?', [
        ['The dollar (base currency)', T`$$\frac{150}{125} - 1 = +20.0\%$$`],
        ['The yen', T`$$\frac{1/150}{1/125} - 1 = \frac{125}{150} - 1 = -16.7\%$$`],
        ['Interpretation', 'The dollar has appreciated by 20%, the yen has depreciated by 16.7%. The two statements describe the same movement.']]],
      ['Real exchange rate', 'In the base year GBP/EUR was 0.80, both price levels 100. Now the rate is 0.88, the euro area price level is 115, the British one is 125. What is the real rate? For a British tourist, has Europe become more expensive?', [
        ['Which is the base currency?', 'The euro (one euro costs 0.88 pounds). Its price index goes in the numerator.'],
        ['Real rate', T`$$0.88\cdot\frac{115}{125} = 0.8096$$`],
        ['Change', T`$$\frac{0.8096}{0.80} - 1 = +1.2\%$$`],
        ['Interpretation', 'The nominal price of the euro has risen by 10%, but British prices (and wages) have risen faster than European ones. In real terms Europe has become only 1.2% more expensive.']]],
      ['Trade balance', 'Private saving is 17% of GDP, private investment 21%, the budget deficit 3%. What is the trade balance? What happens if the deficit is reduced to 1% and private saving does not change?', [
        ['Now', T`$$(17 - 21) + (-3) = -7\%$$`],
        ['After', T`$$(17 - 21) + (-1) = -5\%$$`],
        ['Capital flow', 'The inflow of foreign capital falls from 7% to 5% of GDP.'],
        ['Limitation', 'It is not certain that saving stays the same. If people save less because of the higher taxes, the improvement is smaller.']]],
      ['Hedging', 'A French company has to pay 5 million dollars in 90 days. Spot rate 0.92 EUR/USD, 90-day forward 0.925. What should it do, and what does it cost? What if the rate is 1.00, or 0.85 in 90 days?', [
        ['Transaction', 'It needs dollars, so it <b>buys</b> dollars forward.'],
        ['Certain cost', T`$$5\cdot 0.925 = 4.625\ \text{million euros}$$`],
        ['At 1.00', T`$$\text{without hedge } 5.00,\quad \text{saved } 0.375\ \text{million}$$`],
        ['At 0.85', T`$$\text{without hedge } 4.25,\quad \text{lost chance } 0.375\ \text{million}$$`],
        ['Interpretation', 'The purpose of the hedge is certainty, and not profit. After the event it always turns out whether it would have been better without it, but this is not a good way to judge it.']]],
      ['Which regime is it?', '(a) Domestic notes may be issued only against dollars held in reserve, and the rate is fixed by law. (b) The central bank widens the permitted band every month. (c) The country uses the euro without being a member of the euro area. (d) The rate is set by the market, but the central bank buys currency now and then if exports weaken.', [
        ['(a)', 'Currency board.'], ['(b)', 'Crawling bands: a transition towards floating.'], ['(c)', 'Formal dollarization (this is the name with the euro, too).'], ['(d)', 'Managed float.']]],
    ],
    mcq: [
      ['In the quote 1.32 CAD/USD the base currency is:', ['CAD', 'USD', 'neither'], 1, 'One US dollar costs 1.32 Canadian dollars.'],
      ['The rate changes from 1.20 USD/EUR to 1.50 USD/EUR. The dollar has:', ['depreciated by 20%', 'depreciated by 25%', 'appreciated by 25%'], 0, T`$1.20/1.50 - 1 = -20\%$. The euro has appreciated by 25%.`],
      ['Which participant belongs to the sell side?', ['A pension fund', 'A multinational bank', 'A hedge fund'], 1, 'The dealers are large banks.'],
      ['Real money accounts differ from leveraged accounts in that they:', ['do not use derivatives', 'trade only for tourists', 'are owned by governments'], 0, 'Mutual funds, pension funds and insurers belong here.'],
      ['The nominal rate is unchanged, while inflation in the country of the base currency is higher. The real exchange rate (price/base):', ['falls', 'rises', 'does not change'], 1, 'The price level of the base currency is in the numerator.'],
      ['A quote of 0.80 GBP/EUR is for a British investor:', ['a direct quote', 'an indirect quote', 'a cross rate'], 0, 'The price of a foreign currency in domestic money.'],
      ['Which regime gives the central bank the most independence?', ['Currency board', 'Conventional fixed peg', 'Independent float'], 2, 'It does not have to defend an exchange rate.'],
      ['An advantage of a currency board over formal dollarization is that the country:', ['may set its interest rates freely', 'earns interest on its foreign reserves', 'has no fixed exchange rate'], 1, 'With dollarization this income goes to the issuing country.'],
      ['A series of exchange rate adjustments is announced in advance. This is:', ['a passive crawling peg', 'an active crawling peg', 'a target zone'], 1, 'It also influences inflation expectations.'],
      ['A country with a trade deficit must have:', ['a net inflow of foreign capital', 'a budget surplus', 'saving greater than investment'], 0, 'The deficit has to be financed.'],
      ['Which step would most likely reduce the trade deficit of a country?', ['Lower private saving', 'A smaller budget deficit', 'More domestic investment'], 1, T`According to $X - M = (S-I)+(T-G)$ the right side grows.`],
      ['A country wants a fixed exchange rate and independent monetary policy. It has to:', ['restrict capital flows', 'join a monetary union', 'let its currency float'], 0, 'Only two of the three aims are possible at once.'],
    ],
    sum: {
      formulas: [
        ['change of the base currency', T`$\dfrac{S_1}{S_0} - 1$`, 'can be read directly from the quote'],
        ['change of the price currency', T`$\dfrac{S_0}{S_1} - 1$`, 'not the opposite of the previous one'],
        ['real exchange rate', T`$S_{P/B}\cdot\dfrac{\text{CPI}_B}{\text{CPI}_P}$`, 'the base currency’s index is on top'],
        ['trade balance', T`$X-M=(S-I)+(T-G)$`, 'deficit = capital inflow'],
      ],
      mistakes: [['“The euro fell by 20%, so the dollar rose by 20%.”', T`By 25%: $1/0.8 - 1$.`], ['Putting the wrong price index in the numerator.', 'The index of the base currency is on top.'], ['“A rising USD/EUR means a stronger dollar.”', 'A euro costs more dollars: the euro is stronger.'], ['Mixing up a currency board with dollarization.', 'With a currency board there is a domestic currency.'], ['“A forward was a mistake because the rate moved in our favour.”', 'The aim was certainty.']],
      terms: [['base and price currency', 'one unit of the base costs so many units of the price currency'], ['direct quote', 'foreign currency priced in domestic money'], ['real exchange rate', 'nominal rate corrected by price levels'], ['spot and forward rate', 'for immediate, and for later exchange'], ['currency board', 'fully backed currency at a fixed rate'], ['crawling peg', 'regularly adjusted fixed rate'], ['managed float', 'intervention without a declared target'], ['impossible trinity', 'fixed rate, free capital, own monetary policy: only two at once'], ['balance of payments', 'trade and capital flows balance each other']],
      goals: [['Describe the foreign exchange market, nominal and real rates, and calculate percentage change', '<a href="#fx-mkt">Parts 1 and 2</a>, T1, T2, T3, P1, P2, P4'], ['Describe exchange rate regimes and the effect of exchange rates on trade and capital flows', '<a href="#fx-regime">Parts 3 and 4</a>, T4, T5, P3, P5'], ['Describe the common objectives of capital restrictions', '<a href="#fx-cap">Part 5</a>, T6']],
      note: '<b>Which year is your exam?</b> The economics readings of Level I are the same in 2026 and 2027.',
    },
    defs: { S1: ['Exchange rate at the end', 'Price of one unit of the base currency.'], S0: ['Exchange rate at the start', 'Price of one unit of the base currency.'], CB: ['Price index of the base currency’s country', 'Compared with 100 in the base year.'], CP: ['Price index of the price currency’s country', 'Compared with 100 in the base year.'], X: ['Exports', ''], M: ['Imports', ''], S: ['Private saving', ''], I: ['Private investment', 'In machines, buildings, stocks of goods.'], Tx: ['Tax revenue', ''], G: ['Government spending', ''] },
    symbols: [['S_1', 'S1'], ['S_0', 'S0'], [T`\text{CPI}_B`, 'CB'], [T`\text{CPI}_P`, 'CP']],
    terms: [['base currency', 'The currency whose one unit is priced.'], ['price currency', 'The currency in which the price is expressed.'], ['purchasing power', 'How many goods the money buys.'], ['leveraged accounts', 'Hedge funds and trading firms that use derivatives.'], ['derivatives', 'Contracts whose value depends on another price, for example forwards and options.'], ['sovereign wealth funds', 'State-owned investment funds.'], ['seigniorage', 'Income from the right to issue money.'], ['capital account', 'The record of asset purchases between a country and the rest of the world.'], ['basket', 'Several currencies or goods with fixed weights.'], ['forward contract', 'An agreement today about an exchange at a later date and at a fixed rate.'], ['impossible trinity', 'A fixed exchange rate, free capital flows and independent monetary policy cannot all exist together.'], ['natural hedging', 'Income and expenses in the same currency offset each other without any contract.'], ['subsidiary', 'A company controlled by the parent company.']],
  });
})();
