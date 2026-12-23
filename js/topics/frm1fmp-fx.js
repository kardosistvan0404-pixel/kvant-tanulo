/* FRM Part I · Financial Markets and Products · Foreign Exchange Markets
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizQuote(root) {
    const f = frame(root, 'Reading quotes', 'EUR/USD: dollars per euro. Spot as big numbers, forwards as points (0.0001).');
    const s = slider(f.ctr, { label: 'Spot bid', min: 1, max: 1.2, step: 0.0005, value: 1.0850, format: n4 }, upd);
    const w = slider(f.ctr, { label: 'Spot spread (points)', min: 0.5, max: 10, step: 0.5, value: 2, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Forward points bid (6 months)', min: -150, max: 150, step: 1, value: 78, format: s0 }, upd);
    const b = slider(f.ctr, { label: 'Additional spread of the points', min: 0, max: 10, step: 0.5, value: 2, format: n1 }, upd);
    function upd() {
      const sb = s.value, sa = sb + w.value / 1e4, fb = sb + a.value / 1e4, fa = sa + (a.value + b.value) / 1e4;
      f.plot.innerHTML = table(['', 'Bid', 'Ask', 'Spread', 'Spread in %'], [['Spot', n4(sb), n4(sa), n1(w.value), p2(sa / sb - 1).replace('%', '%')], ['Points', s0(a.value), s1(a.value + b.value), n1(b.value), ''], ['6-month forward', n4(fb), n4(fa), n1((fa - fb) * 1e4), p2(fa / fb - 1)]], [2]);
      f.out.innerHTML = `<span>Buying 1 million euros in 6 months costs <b>${n0(1e6 * fa)}</b> dollars</span><span>Selling brings <b>${n0(1e6 * fb)}</b></span>`;
      explain(f.calc, [
        ['Outright forward, ask:', T`${F(sa, 4)} + ${FP(a.value + b.value, 1)}\cdot 0.0001 = ${F(fa, 4)}`],
        ['An FX swap combines a spot and an opposite forward transaction; only the points matter in it, not the level of the spot price. It is short-term borrowing of one currency against another.', null],
        ['The customer always gets the worse side: buys at the ask, sells at the bid. Forward spreads are wider than spot spreads, because the market is less liquid and the bank bears longer risk.', null],
      ]);
    }
    upd();
  }

  function vizApp(root) {
    const f = frame(root, 'Appreciation is not symmetrical', 'Dollars per euro, today and later.');
    const a = slider(f.ctr, { label: 'Rate today', min: 0.8, max: 1.5, step: 0.01, value: 1.0, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Rate later', min: 0.8, max: 1.5, step: 0.01, value: 1.25, format: n2 }, upd);
    function upd() {
      const e = b.value / a.value - 1, d = a.value / b.value - 1, k = 100 / 1.8;
      f.plot.innerHTML = bars([['Euro against the dollar', e], ['Dollar against the euro', d]].map(([l, v]) => ({ label: l, off: 50 + Math.min(0, v) * k, w: Math.abs(v) * k, color: v < 0 ? C2 : C1, text: h1(v) })));
      f.out.innerHTML = `<span>1 dollar costs <b>${n4(1 / a.value)}</b> euros today, <b>${n4(1 / b.value)}</b> later</span>`;
      explain(f.calc, [
        ['Euro:', T`\frac{${F(b.value, 2)}}{${F(a.value, 2)}} - 1 = ${P(e, 1)}`],
        ['Dollar:', T`\frac{1/${F(b.value, 2)}}{1/${F(a.value, 2)}} - 1 = ${P(d, 1)}`],
        ['Always state which currency is meant. With log returns the two numbers would be equal apart from the sign.', null],
      ]);
    }
    upd();
  }

  function vizMulti(root) {
    const f = frame(root, 'Hedge each currency or the basket?', 'A company receives three currencies (value 10 million each, volatility 10%). Options with a term of one year.');
    const r = slider(f.ctr, { label: 'Correlation among the currencies', min: -0.4, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0.04, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const vb = v.value * Math.sqrt((1 + 2 * r.value) / 3), c = x => 2 * normCdf(x / 2) - 1, a = 30 * c(v.value), b = 30 * c(vb), X = linspace(-0.4, 1, 60);
      draw(f.plot, { height: 200, x: { domain: [-0.4, 1], label: 'Correlation', format: n1 }, y: { domain: [0, a * 1.15], label: 'Cost of the options (million)', format: n1 }, legend: [{ label: 'three individual options', color: C2 }, { label: 'one basket option', color: C1 }], series: [{ type: 'hline', value: a, color: C2 }, { type: 'line', data: X.map(x => [x, 30 * c(v.value * Math.sqrt((1 + 2 * x) / 3))]), color: C1, width: 3 }, { type: 'points', data: [[r.value, b]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Individually: <b>${n2(a)}</b> million</span><span>Basket: <b>${n2(b)}</b> million (${h0(b / a - 1)})</span>`;
      explain(f.calc, [
        ['Volatility of the basket:', T`${P(v.value, 0)}\sqrt{\frac{1 + 2\cdot ${FP(r.value, 2)}}{3}} = ${P(vb, 1)}`],
        ['At-the-money option (interest rates neglected):', T`V\,(2\Phi(\sigma/2) - 1) = 30\cdot ${F(c(vb), 4)} = ${F(b, 2)}`],
        ['Losses in one currency are often offset by gains in another. Whoever insures each separately pays for this protection twice.', null],
      ]);
    }
    upd();
  }

  function vizPpp(root) {
    const f = frame(root, 'Purchasing power parity', 'Euro against the forint: does inflation determine the exchange rate? Rate today 400 forints per euro.');
    const h = slider(f.ctr, { label: 'Inflation in Hungary', min: 0, max: 0.2, step: 0.005, value: 0.06, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Inflation in the euro area', min: 0, max: 0.1, step: 0.005, value: 0.02, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const g = t => 400 * ((1 + h.value) / (1 + e.value)) ** t, X = linspace(0, n.value, 50), A = Math.min(400, g(n.value)), B = Math.max(400, g(n.value));
      draw(f.plot, { height: 200, x: { domain: [0, n.value], label: 'Years', format: n0 }, y: { domain: [A * 0.9, B * 1.05], label: 'Forints per euro', format: n0 }, series: [{ type: 'line', data: X.map(t => [t, g(t)]), color: C1, width: 3 }, { type: 'hline', value: 400, color: MUTED }] });
      f.out.innerHTML = `<span>Rate by purchasing power: <b>${n1(g(n.value))}</b></span><span>Loss in value of the forint: <b>${h1(400 / g(n.value) - 1)}</b></span>`;
      explain(f.calc, [
        ['Relative purchasing power parity:', T`S_t = 400\left(\frac{1 + ${F(h.value, 3)}}{1 + ${F(e.value, 3)}}\right)^{${n.value}} = ${F(g(n.value), 1)}`],
        ['Approximation: difference in inflation a year', T`${P(h.value, 1)} - ${P(e.value, 1)} = ${P(h.value - e.value, 1)}`],
        ['It holds over decades, over months hardly at all: many goods are not traded, prices are sticky, and capital flows dominate.', null],
      ]);
    }
    upd();
  }

  function vizIrp(root) {
    const f = frame(root, 'Interest parity: two ways to the same goal', 'One year. Rate in dollars per euro.');
    const S = slider(f.ctr, { label: 'Spot (dollars per euro)', min: 0.9, max: 1.4, step: 0.01, value: 1.08, format: n2 }, upd);
    const u = slider(f.ctr, { label: 'Dollar interest rate', min: 0, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Euro interest rate', min: 0, max: 0.1, step: 0.0025, value: 0.025, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Forward rate quoted by a bank', min: 0.9, max: 1.4, step: 0.005, value: 1.12, format: n3 }, upd);
    function upd() {
      const Fw = S.value * (1 + u.value) / (1 + e.value), A = 1e6 * (1 + e.value) * q.value, B = 1e6 * S.value * (1 + u.value), d = A - B;
      f.plot.innerHTML = bars([{ label: '1 million euros: invest in euros, sell forward', w: A / 16000, color: C1, text: `${n0(A)} USD` }, { label: '1 million euros: exchange, invest in dollars', w: B / 16000, color: C4, text: `${n0(B)} USD` }]);
      f.out.innerHTML = `<span>Fair forward: <b>${n4(Fw)}</b></span><span>${Math.abs(d) < 200 ? 'No arbitrage' : d > 0 ? `Borrow dollars, buy euros, invest, sell forward: <b>${n0(d)}</b> dollars` : `Borrow euros, sell them, invest in dollars, buy euros forward: <b>${n0(-d)}</b> dollars`}</span>`;
      explain(f.calc, [
        ['Covered interest parity:', T`F = S\,\frac{1 + r_{USD}}{1 + r_{EUR}} = ${F(S.value, 2)}\cdot\frac{${F(1 + u.value, 4)}}{${F(1 + e.value, 4)}} = ${F(Fw, 4)}`],
        ['The currency with the higher interest rate trades at a forward discount. Uncovered parity goes further and claims that the expected spot rate equals this value; empirically it often fails (carry trade).', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which kind of currency risk?', 'Classify each case.', [
    ['Invoice for 2 million dollars, due in 90 days.', 0, 'Part 2', ''],
    ['The equity of the Brazilian subsidiary is converted into euros at year-end.', 1, 'Part 2', ''],
    ['A strong franc makes Swiss hotels too expensive for foreign guests.', 2, 'Part 2', ''],
    ['Competitors from a country with a weak currency can offer lower prices.', 2, 'Part 2', ''],
    ['A bond in yen appears in the consolidated balance sheet.', 1, 'Part 2', 'On repayment it becomes a transaction risk.'],
    ['Wages in zlotys have to be paid every month out of euro income.', 0, 'Part 2', ''],
  ], ['Transaction', 'Translation', 'Economic']);

  KT.chapter({
    id: 'frm1fmp/fx', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 9',
    title: 'Foreign Exchange Markets',
    lead: 'More than seven trillion dollars change hands every day in the foreign exchange market. Every price has two sides, every appreciation is somebody else’s depreciation, and the forward rate is not a forecast but merely an interest calculation. Whoever confuses these things pays the bank.',
    tex: T`F = S\cdot\frac{1 + \htmlClass{c-beta}{r_{quote}}}{1 + \htmlClass{c-prem}{r_{base}}}`,
    legend: [['c-beta', 'interest rate of the quoted (price) currency'], ['c-prem', 'interest rate of the base currency']],
    story: [
      ['fx-quo', '<circle cx="36" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="5"/><path d="M46 24 A12 12 0 1 0 46 40 M24 29 H40 M24 36 H40" stroke="currentColor" stroke-width="3" fill="none"/><path d="M66 24 H102 M92 16 L104 24 L92 32 M104 44 H68 M78 36 L66 44 L78 52" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'Quotes', 'Two sides, many digits'],
      ['fx-risk', '<path d="M20 50 H100" stroke="currentColor" stroke-width="5"/><rect x="28" y="28" width="14" height="22" fill="currentColor"/><rect x="53" y="18" width="14" height="32" fill="currentColor" opacity=".6"/><rect x="78" y="8" width="14" height="42" fill="var(--hero-accent)"/>', 'FX risk', 'Three kinds'],
      ['fx-ppp', '<path d="M24 26 H52 L48 50 H28 Z" fill="currentColor"/><path d="M68 26 H96 L92 50 H72 Z" fill="var(--hero-accent)"/><path d="M30 26 C30 10 46 10 46 26 M74 26 C74 10 90 10 90 26" stroke="currentColor" stroke-width="4" fill="none"/>', 'Purchasing power parity', 'The same basket'],
      ['fx-irp', '<path d="M14 16 H106 M14 16 V48 M106 16 V48 M14 48 H106" stroke="currentColor" stroke-width="4" fill="none"/><path d="M22 24 L98 40" stroke="var(--hero-accent)" stroke-width="5"/>', 'Interest parity', 'Two ways, one result'],
    ],
    secs: [
      ['fx-theory', '0. Theory', 'The price of money in other money', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Base currency</b><p>First in the pair; one unit of it is priced.</p></div>
<div><b>Quote currency</b><p>Second in the pair; in it the price is expressed.</p></div>
<div><b>Bid / ask</b><p>Price at which the dealer buys / sells the base currency.</p></div>
<div><b>Forward points</b><p>Difference between forward and spot rate in 0.0001.</p></div>
<div><b>Outright</b><p>A single forward transaction.</p></div>
<div><b>FX swap</b><p>Spot transaction plus opposite forward.</p></div>
<div><b>Real interest rate</b><p>Interest rate after deduction of inflation.</p></div>
<div><b>Carry trade</b><p>Borrowing in a low-interest and investing in a high-interest currency.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Scholars of Salamanca noticed as early as the 16th century that money was worth less in Spain, where silver arrived from America. Gustav Cassel gave purchasing power parity its name in 1918. Keynes formulated covered interest parity in 1923 for the pound and the dollar. From 1944 to 1971 exchange rates were fixed (Bretton Woods); the modern market begins with their release. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a forward rate is an interest rate difference</h3>
<p>Whoever wants euros in a year can buy them today and invest them, or invest dollars and exchange them later at an agreed rate. Both ways are riskless and must lead to the same result. Therefore the forward rate contains no opinion about the future, only the two interest rates.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Free movement of capital.</b> For currencies with controls, forward rates may deviate widely (non-deliverable forwards).</p>
<p><b>2. Banks can borrow without limits.</b> Since 2008 small deviations have persisted; see <a href="#/frm2lq/cip">Covered Interest Parity Lost</a>.</p>
<p><b>3. Goods can be traded.</b> For purchasing power parity; not true for haircuts and rents.</p>
</div>`],
      ['fx-quo', '1. Quotes', 'Two sides, many digits', T`
<p>EUR/USD 1.0850 means 1.0850 dollars per euro. Euro, pound, Australian and New Zealand dollar are normally base currencies against the US dollar; most others are quoted as units per dollar (USD/JPY, USD/CHF). Futures in the USA always state dollars per unit of foreign currency.</p>
<viz vizQuote>
<viz vizApp>`],
      ['fx-risk', '2. FX risk', 'Three kinds', T`
<table class="t"><thead><tr><th>Risk</th><th>Meaning</th><th>Hedge</th></tr></thead><tbody>
<tr><td>Transaction</td><td>known payments in foreign currency</td><td>forwards, options, borrowing in the same currency</td></tr>
<tr><td>Translation</td><td>assets and liabilities converted in the accounts</td><td>finance assets in the same currency</td></tr>
<tr><td>Economic</td><td>effect on competitiveness and future cash flows</td><td>production in the sales region; hardly with derivatives</td></tr>
</tbody></table>
<viz vizCase>
<viz vizMulti>`],
      ['fx-ppp', '3. Purchasing power parity', 'The same basket', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Relative parity</span>$$\frac{S_t}{S_0} = \left(\frac{1+\pi_{quote}}{1+\pi_{base}}\right)^t$$</div><div class="fcard"><span class="flabel">Fisher equation</span>$$1 + r_{nom} = (1+r_{real})(1+\pi)$$</div></div>
<viz vizPpp>
<p>Other factors that move exchange rates: balance of payments and trade flows, monetary policy, differences in growth, confidence and safe-haven demand.</p>`],
      ['fx-irp', '4. Interest parity', 'Two ways, one result', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Discrete</span>$$F = S\left(\frac{1+r_{quote}}{1+r_{base}}\right)^T$$</div><div class="fcard"><span class="flabel">Continuous</span>$$F = S\,e^{(r_{quote}-r_{base})T}$$</div></div>
<viz vizIrp>
<table class="t"><thead><tr><th></th><th>Covered</th><th>Uncovered</th></tr></thead><tbody>
<tr><td>Statement</td><td>about the forward rate</td><td>about the expected spot rate</td></tr>
<tr><td>Enforced by</td><td>arbitrage</td><td>only by expectations</td></tr>
<tr><td>In reality</td><td>holds almost exactly</td><td>often fails: high-interest currencies fall less than predicted</td></tr>
</tbody></table>
<p>In CFA depth, including triangular arbitrage: <a href="#/cfa1econ/rates">Exchange Rate Calculations</a> and <a href="#/cfa2econ/fx">Currency Exchange Rates</a>.</p>`],
      ['fx-prac', 'In practice', 'Hedging a dollar invoice', T`
<ol class="steps">
<li><b>Net first</b><span class="who">treasury</span><p>Dollar income and expenditure within the group offset each other.</p></li>
<li><b>Determine the base</b><span class="who">treasury</span><p>EUR/USD: we sell dollars, that is, we buy euros, at the ask.</p></li>
<li><b>Calculate the fair forward</b><span class="who">treasury</span><p>Spot and two interest rates; so that one recognises a bad quote.</p></li>
<li><b>Obtain quotes</b><span class="who">treasury</span><p>Without saying whether you want to buy or sell.</p></li>
<li><b>Trade</b><span class="who">treasury</span><p>Repeat amount, date and direction aloud.</p></li>
<li><b>Confirm</b><span class="who">back office</span><p>On the same day, by another person.</p></li>
<li><b>If payment is delayed</b><span class="who">treasury</span><p>Extend with an FX swap.</p></li>
<li><b>Settlement</b><span class="who">back office</span><p>Payment against payment through CLS, so that one does not pay without receiving.</p></li>
</ol>`],
    ],
    viz: { vizQuote, vizApp, vizCase, vizMulti, vizPpp, vizIrp },
    qa: [
      ['How are spot and forward exchange rates quoted? What is the difference between an outright and an FX swap?', 'Spot rates state the price of one unit of the base currency in the quote currency, with bid and ask. Forwards are usually quoted as points, which are divided by 10,000 and added to the spot rate. An outright is a single forward purchase or sale; an FX swap combines spot and opposite forward transactions, that is, borrowing one currency against lending the other. In the swap the exchange rate risk is practically zero.', ['base / quote', 'points', 'spot plus opposite forward']],
      ['Compare transaction, translation and economic risk.', 'Transaction risk concerns known payments in foreign currency and can be hedged with forwards or options. Translation risk arises when foreign assets and liabilities are converted for the accounts; it is reduced by financing in the same currency. Economic risk is the effect of exchange rates on future competitiveness, difficult to quantify, and is managed by the choice of location and products rather than by derivatives.', ['known payments', 'accounts', 'competitiveness']],
      ['Why may a basket option be better than several individual options?', 'If a company has exposures in several currencies which are not perfectly correlated, losses and gains partly offset. An option on the basket insures only the total and has a lower volatility and thus a lower price. Individual options pay out also when the total has not lost anything; one pays for superfluous protection.', ['imperfect correlation', 'lower volatility', 'cheaper']],
      ['Explain purchasing power parity and its practical value.', 'In its relative form it says that a currency depreciates by approximately the difference between domestic and foreign inflation, since otherwise goods would become cheaper in one country. In the long run and with high inflation the relationship can be recognised, in the short run capital flows, interest rates and sentiment dominate. It is useful for long-term plans, not for trading.', ['difference in inflation', 'long run', 'not tradable goods, capital flows']],
      ['Distinguish covered and uncovered interest parity.', 'Covered: the forward rate equals the spot rate times the ratio of the interest factors; otherwise one could make a riskless profit by borrowing, exchanging, investing and selling forward. Uncovered: the expected future spot rate corresponds to the same expression, that is, a higher interest rate is offset by depreciation. This is an economic assumption without arbitrage; carry trades live from its failure and suffer sudden losses.', ['forward, arbitrage', 'expected rate', 'carry trade']],
    ],
    probs: [
      ['Quote (3 points)', 'EUR/USD spot 1.0850/1.0852; 6-month points 78/80. How many dollars does the purchase of 5 million euros forward cost? What does a sale bring? Spreads?', [
        ['Purchase', T`$$1.0852 + 0.0080 = 1.0932:\ 5{,}466{,}000$$`],
        ['Sale', T`$$1.0928:\ 5{,}464{,}000$$`],
        ['Spreads', T`$$2\ \text{and}\ 4\ \text{points}$$`]]],
      ['Appreciation (2 points)', 'EUR/USD rises from 1.00 to 1.25. Percentage change of the euro and the dollar?', [
        ['Euro', T`$$+25\%$$`],
        ['Dollar', T`$$1/1.25 - 1 = -20\%$$`]]],
      ['Interest parity (4 points)', 'Spot 1.08; dollar 4.5%, euro 2.5%, annual. Forward for one and for two years? A bank quotes 1.12 for one year: arbitrage with 1 million euros?', [
        ['Forwards', T`$$1.08\cdot\frac{1.045}{1.025} = 1.1011;\quad 1.08\cdot 1.0195^2 = 1.1226$$`],
        ['Way', 'Borrow 1.08 million dollars, buy 1 million euros, invest, sell 1.025 million forward at 1.12.'],
        ['Profit', T`$$1{,}148{,}000 - 1{,}128{,}600 = 19{,}400\ \text{dollars}$$`]]],
      ['Purchasing power (2 points)', '400 forints per euro; inflation 6% and 2%. Rate in five years?', [
        ['Rate', T`$$400\left(\frac{1.06}{1.02}\right)^5 = 484.8$$`]]],
      ['Real interest (2 points)', 'Nominal rate 7%, inflation 4%. Exact real rate and approximation?', [
        ['Exact', T`$$1.07/1.04 - 1 = 2.88\%$$`],
        ['Approximation', T`$$3\%$$`]]],
    ],
    mcq: [
      ['USD/JPY 150 means:', ['150 yen per dollar', '150 dollars per yen', '1.50 yen per dollar', 'the yen is the base currency'], 0, 'The first currency is the one being priced: one dollar costs 150 yen.'],
      ['Spot 1.2500, forward points −45. The forward rate is:', ['1.2455', '1.2545', '1.2050', '1.2950'], 0, '45 points are 0.0045: 1.2500 − 0.0045.'],
      ['The euro rises by 10% against the dollar. The dollar falls against the euro by:', ['9.1%', '10.0%', '11.1%', '1.1%'], 0, '1/1.1 − 1.'],
      ['An FX swap consists of:', ['a spot and an opposite forward transaction', 'two forward transactions in the same direction', 'an exchange of interest rates only', 'an option and a forward'], 0, 'One borrows one currency and lends the other for the period, without exchange rate risk.'],
      ['Conversion of a foreign subsidiary’s balance sheet causes:', ['translation risk', 'transaction risk', 'economic risk', 'settlement risk'], 0, 'Nothing is paid, but figures in the accounts change. Transaction risk would concern an actual payment.'],
      ['Domestic interest rate 6%, foreign 2%. The foreign currency trades forward:', ['at a premium', 'at a discount', 'at the spot rate', 'not at all'], 0, 'The low-interest currency is dearer forward.'],
      ['Covered interest parity is maintained by:', ['arbitrage', 'central bank decrees', 'inflation', 'tourists'], 0, 'Two riskless ways must lead to the same result. Any difference would be exploited at once.'],
      ['According to relative purchasing power parity, the currency with higher inflation:', ['depreciates', 'appreciates', 'remains constant', 'has lower interest rates'], 0, 'Its purchasing power falls, and the exchange rate adjusts in the long run.'],
      ['The bid-ask spread of forwards, compared with spot, is usually:', ['wider', 'narrower', 'identical', 'negative'], 0, 'Less is traded, and the bank bears the risk longer.'],
      ['A basket option on several currencies costs less than individual options because:', ['the currencies are not perfectly correlated', 'it is never exercised', 'its notional is smaller', 'it is not traded'], 0, 'If one currency falls, another often rises. The basket fluctuates less, and so its protection is cheaper.'],
      ['Nominal rate 5%, inflation 3%. The approximate real rate is:', ['2%', '8%', '1.7%', '15%'], 0, '5% − 3% = 2%. Exactly it would be 1.05/1.03 − 1 = 1.94%.'],
      ['A carry trade earns money if:', ['uncovered interest parity does not hold', 'covered interest parity does not hold', 'all interest rates are equal', 'volatility rises'], 0, 'The high-interest currency then falls less than the interest rate difference. If the parity held, nothing would remain on average.'],
    ],
    sum: {
      formulas: [['outright', T`$S + \text{points}/10{,}000$`, 'bid with bid, ask with ask'], ['covered parity', T`$F = S\left(\frac{1+r_q}{1+r_b}\right)^T$`, 'quote over base'], ['purchasing power', T`$S_t = S_0\left(\frac{1+\pi_q}{1+\pi_b}\right)^t$`, ''], ['Fisher', T`$1+r = (1+r_{real})(1+\pi)$`, '']],
      mistakes: [['The forward rate is a forecast.', 'It is an interest calculation.'], ['+25% and −25% belong together.', '+25% corresponds to −20%.'], ['Insert the interest rates the wrong way round.', 'Quote currency in the numerator.'], ['Hedge every currency separately.', 'Net first, then consider a basket.']],
      terms: [['base / quote', 'first / second currency of the pair'], ['outright', 'single forward'], ['forward points', 'forward minus spot'], ['safe haven', 'currency sought in crises'], ['CLS', 'system for payment against payment']],
      goals: [['Quotes, spreads, outright against swap', '<a href="#fx-quo">Part 1</a>, T1, P1, P2'], ['Three risks, multi-currency hedge', '<a href="#fx-risk">Part 2</a>, T2, T3'], ['Purchasing power parity, real interest rates, factors', '<a href="#fx-ppp">Part 3</a>, T4, P4, P5'], ['Covered and uncovered interest parity', '<a href="#fx-irp">Part 4</a>, T5, P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/hedging">Using Futures for Hedging</a>. Next: <a href="#/frm1fmp/forwards">Pricing Financial Forwards and Futures</a>.',
    },
    defs: { S: ['Spot rate', 'units of quote currency per unit of base currency'], F: ['Forward rate', ''], rq: ['Interest rate of the quote currency', ''], rb: ['Interest rate of the base currency', ''], pq: ['Inflation of the quote currency', ''], pb: ['Inflation of the base currency', ''], T: ['Time in years', ''] },
    symbols: [['S', 'S'], ['F', 'F'], ['r_{quote}', 'rq'], ['r_{base}', 'rb'], [T`\pi_{quote}`, 'pq'], [T`\pi_{base}`, 'pb'], ['T', 'T']],
    terms: [['non-deliverable forwards', 'Forwards settled only in dollars, for currencies with restrictions.'], ['settlement risk', 'Danger of paying one side of a trade without receiving the other.'], ['points', 'Hundredths of a cent, 0.0001 (0.01 for the yen).']],
  });
})();
