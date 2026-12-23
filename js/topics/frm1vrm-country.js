/* FRM Part I · Valuation and Risk Models · Country Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizScore(root) {
    const f = frame(root, 'Building a composite country score', 'Four components from 0 (very bad) to 100 (very good). Weights are yours: this is exactly where the services differ.');
    const N = ['Politics', 'Economy', 'Debt and payments', 'Law and property'], w = N.map((x, i) => slider(f.ctr, { label: 'Weight: ' + x, min: 0, max: 10, step: 1, value: [3, 3, 2, 2][i], format: n0 }, upd));
    const C = [['Country A', 82, 70, 75, 90], ['Country B', 35, 78, 85, 40], ['Country C', 70, 45, 30, 65], ['Country D', 50, 60, 55, 50]];
    function upd() {
      const W = w.map(x => x.value), s = W.reduce((a, b) => a + b, 0);
      if (!s) { f.plot.innerHTML = ''; f.out.innerHTML = '<span><b>At least one weight must be above zero.</b></span>'; explain(f.calc, [['Sum of the weights: 0', null]]); return; }
      const R = C.map(c => [c[0], W.reduce((m, x, i) => m + x * c[i + 1], 0) / s]), o = [...R].sort((a, b) => b[1] - a[1]);
      f.plot.innerHTML = bars(R.map(x => ({ label: x[0], w: x[1], color: x[0] === o[0][0] ? C1 : x[0] === o[3][0] ? C2 : MUTED, text: n1(x[1]) })));
      f.out.innerHTML = `<span>Order: <b>${o.map(x => x[0].slice(-1)).join(' > ')}</b></span>`;
      explain(f.calc, [
        ['Score of country B:', T`\frac{${W.map((x, i) => F(x, 0) + T`\cdot ` + F(C[1][i + 1], 0)).join(' + ')}}{${F(s, 0)}} = ${F(R[1][1], 1)}`],
        ['The order may change with the weights alone. In addition, scores of different services are not comparable: with some a high number is good, with others bad; and “80” is not twice as good as “40”.', null],
      ]);
    }
    upd();
  }

  function vizDebt(root) {
    const f = frame(root, 'Debt dynamics', 'Government debt in percent of GDP over 20 years.');
    const b = slider(f.ctr, { label: 'Debt today (% of GDP)', min: 20, max: 200, step: 5, value: 90, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate on debt', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Nominal growth', min: -0.03, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Primary balance (% of GDP)', min: -6, max: 6, step: 0.5, value: 0, format: n1 }, upd);
    function upd() {
      const q = (1 + r.value) / (1 + g.value), Y = [b.value]; for (let i = 0; i < 20; i++) Y.push(Y[i] * q - p.value); const st = b.value * (q - 1);
      draw(f.plot, { height: 200, x: { domain: [0, 20], label: 'Years', format: n0 }, y: { domain: [Math.min(0, ...Y), Math.max(...Y) * 1.1], label: '% of GDP', format: n0 }, series: [{ type: 'hline', value: b.value, color: MUTED }, { type: 'line', data: Y.map((y, i) => [i, y]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>After 20 years: <b>${n0(Y[20])}%</b></span><span>Primary balance that keeps debt stable: <b>${s2(st)}%</b> of GDP</span>`;
      explain(f.calc, [
        ['One year:', T`b_1 = b_0\,\frac{1+r}{1+g} - p = ${F(b.value, 0)}\cdot ${F(q, 4)} - ${FP(p.value, 1)} = ${F(Y[1], 1)}`],
        ['Stable if', T`p = b\left(\frac{1+r}{1+g} - 1\right) = ${F(st, 2)}`],
        ['If interest is higher than growth, a country needs a surplus only to stand still. This is why rising spreads can bring about the very default that they fear.', null],
      ]);
    }
    upd();
  }

  function vizSpr(root) {
    const f = frame(root, 'Sovereign default spread and what it means', 'A country issues a bond in dollars.');
    const y = slider(f.ctr, { label: 'Yield of the country’s dollar bond', min: 0.03, max: 0.2, step: 0.0025, value: 0.075, format: p2 }, upd);
    const u = slider(f.ctr, { label: 'US Treasury yield', min: 0.01, max: 0.07, step: 0.0025, value: 0.04, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Yield of its bond in local currency', min: 0.03, max: 0.3, step: 0.005, value: 0.12, format: p1 }, upd);
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const s = Math.max(0, y.value - u.value), h = s / (1 - R.value), q = 1 - Math.exp(-5 * h);
      f.plot.innerHTML = bars([{ label: 'US Treasury', w: u.value * 330, color: MUTED, text: p2(u.value) }, { label: 'Country, in dollars', w: y.value * 330, color: C1, text: p2(y.value) }, { label: 'Country, local currency', w: l.value * 330, color: C2, text: p2(l.value) }]);
      f.out.innerHTML = `<span>Default spread: <b>${n0(s * 1e4)} basis points</b></span><span>Implied default probability a year: <b>${p2(1 - Math.exp(-h))}</b>, in five years: <b>${p1(q)}</b></span><span>Riskless rate in local currency: about <b>${p2(l.value - s)}</b></span>`;
      explain(f.calc, [
        ['Spread:', T`${P(y.value, 2)} - ${P(u.value, 2)} = ${P(y.value - u.value, 2)}`],
        ['Hazard rate:', T`\frac{${P(s, 2)}}{1 - ${F(R.value, 2)}} = ${P(h, 2)}`],
        ['Yields in local currency must not be compared directly with US yields: the difference also contains expected inflation and depreciation. Spreads react faster than ratings, but also contain fear and illiquidity.', null],
      ]);
    }
    upd();
  }

  function vizCds(root) {
    const f = frame(root, 'Rating against market', 'Sovereign CDS spreads in relation to the rating (artificial example of a country before and during a crisis).');
    const t = slider(f.ctr, { label: 'Month', min: 0, max: 36, step: 1, value: 14, format: n0 }, upd);
    const S = x => 60 + 25 * Math.sin(x / 2.5) + 900 / (1 + Math.exp(-(x - 20) / 2)), RT = x => x < 20 ? 'A' : x < 24 ? 'BBB' : x < 28 ? 'BB' : 'CCC', TY = { A: 80, BBB: 150, BB: 300, CCC: 1000 };
    function upd() {
      const X = linspace(0, 36, 100), v = S(t.value), r = RT(t.value);
      draw(f.plot, { height: 210, x: { domain: [0, 36], label: 'Month', format: n0 }, y: { domain: [0, 1100], label: 'Basis points', format: n0 }, legend: [{ label: 'CDS spread', color: C1 }, { label: 'typical spread for the rating', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, S(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, TY[RT(x)]]), color: C2, width: 2.4 }, { type: 'vline', value: t.value, color: MUTED }] });
      f.out.innerHTML = `<span>Rating: <b>${r}</b> (typical ${TY[r]} bp)</span><span>CDS: <b>${n0(v)} bp</b></span><span>The market is <b>${v > TY[r] * 1.3 ? 'more pessimistic' : v < TY[r] * 0.7 ? 'more optimistic' : 'in agreement'}</b></span>`;
      explain(f.calc, [
        ['The market reacts before the agencies, but also gives false alarms.', null],
        ['Yearly premium for insuring 10 million:', T`10{,}000{,}000\cdot ${F(v / 1e4, 4)} = ${F(v * 1000, 0)}`],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which source of country risk?', 'Assign the event.', [
    ['A new president nationalises the oil fields.', 0, 'Part 1', ''], ['Courts need nine years for a contract dispute.', 1, 'Part 1', ''], ['Copper makes up 60% of exports, and its price halves.', 2, 'Part 1', ''], ['Emerging market GDP falls much more than that of rich countries in a world recession.', 3, 'Part 1', ''], ['Officials demand bribes for every licence.', 0, 'Part 1', 'Corruption is counted as political risk and acts like a hidden tax.'], ['A patent is copied without consequences.', 1, 'Part 1', ''],
  ], ['Politics', 'Law', 'Economic structure', 'Growth and cycle']);

  KT.chapter({
    id: 'frm1vrm/country', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 5',
    title: 'Country Risk',
    lead: 'A company may be excellently managed and still fail because of its country: through war, expropriation, a currency crash or a government that no longer pays its debts. States cannot be liquidated and no court can force them. So why do they pay at all, and how can one recognise when they are about to stop?',
    tex: T`\Delta b \approx (\htmlClass{c-beta}{r} - \htmlClass{c-prem}{g})\,b - p`,
    legend: [['c-beta', 'interest on public debt'], ['c-prem', 'growth of the economy']],
    story: [
      ['cy-src', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M36 32 H84 M60 8 C44 22 44 42 60 56 C76 42 76 22 60 8" fill="none" stroke="currentColor" stroke-width="3.5"/><circle cx="74" cy="22" r="6" fill="var(--hero-accent)"/>', 'Sources', 'Politics, law, structure, growth'],
      ['cy-def', '<path d="M18 26 L60 8 L102 26 Z M26 30 V48 M48 30 V48 M72 30 V48 M94 30 V48 M16 54 H104" fill="none" stroke="currentColor" stroke-width="5"/><path d="M52 6 L66 30 L54 36 L68 58" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Sovereign default', 'When states stop paying'],
      ['cy-rate', '<path d="M14 54 V44 H34 V34 H54 V24 H74 V14 H106" fill="none" stroke="currentColor" stroke-width="5"/><path d="M76 34 V54 M66 44 L76 55 L86 44" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Ratings', 'Letters for countries'],
      ['cy-spr', '<path d="M10 48 C40 48 50 46 62 40 C78 30 82 12 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 54 H108" stroke="currentColor" stroke-width="4"/>', 'Credit spreads', 'The opinion of the market'],
    ],
    secs: [
      ['cy-theory', '0. Theory', 'Debtors without a judge', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Country risk</b><p>Danger of loss from events in a country, for companies and investors.</p></div>
<div><b>Sovereign risk</b><p>Danger that the state itself does not pay.</p></div>
<div><b>Foreign currency debt</b><p>The state cannot print the money for it.</p></div>
<div><b>Local currency debt</b><p>Can be paid with newly created money.</p></div>
<div><b>Primary balance</b><p>State budget without interest.</p></div>
<div><b>Expropriation</b><p>Seizure of private property by the state.</p></div>
<div><b>Restructuring</b><p>Exchange for longer or smaller claims.</p></div>
<div><b>Default spread</b><p>Additional yield over a riskless bond in the same currency.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1557 Philip II of Spain suspended payments, and three more times afterwards. Walter Wriston, head of Citibank, justified loans to Latin America in the 1970s by saying that “countries don’t go bankrupt”; in August 1982 Mexico declared that it could no longer pay. Argentina failed to pay on more than 80 billion dollars in 2001; one of the hedge funds involved had an Argentine navy ship detained in Ghana. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: ability and willingness</h3>
<p>With a company one asks if it <b>can</b> pay. With a state one also has to ask if it <b>wants</b> to. It weighs the pain of saving against the damage of a default: closed capital markets, lost reputation, failing domestic banks.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Official figures are correct.</b> Greece reported its deficit much too low for years.</p>
<p><b>2. Country risk cannot be diversified away.</b> If crises spread from country to country, investors demand a premium for it, even though they invest worldwide.</p>
<p><b>3. Scores contain the future.</b> Most of them describe the present; upheavals usually come as a surprise.</p>
</div>`],
      ['cy-src', '1. Sources', 'Politics, law, structure, growth', T`
<table class="t"><thead><tr><th>Source</th><th>Questions</th></tr></thead><tbody>
<tr><td>Growth and cycle</td><td>How large is long-term growth, how strongly does the economy fluctuate? Emerging markets lose more in world recessions</td></tr>
<tr><td>Politics</td><td><b>Democracy or autocracy:</b> continuous small risk against rare large jumps. Corruption as a hidden tax. Violence raises insurance costs. Expropriation above all with raw materials</td></tr>
<tr><td>Law</td><td>Are property and contracts protected, and how fast?</td></tr>
<tr><td>Economic structure</td><td>Dependence on one raw material or branch; small countries specialise more</td></tr>
</tbody></table>
<viz vizCase>
<viz vizScore>
<p>Services such as Political Risk Services (22 variables in three groups), Euromoney (survey), The Economist, and the World Bank (six governance indicators) publish such figures. Their weaknesses: made for companies and politics rather than investors, no common scale, only the order is reliable.</p>
<p><b>Which exposure counts?</b> Not where a company is registered, but where its revenue, factories and customers are.</p>`],
      ['cy-def', '2. Sovereign default', 'When states stop paying', T`
<h3>Why do states default in their own currency?</h3>
<table class="t"><thead><tr><th>Reason</th><th></th></tr></thead><tbody>
<tr><td>Gold standard</td><td>before 1971, gold limited the creation of money</td></tr>
<tr><td>Common currency</td><td>members of the euro area cannot print on their own</td></tr>
<tr><td>Choice between two evils</td><td>printing brings inflation and a currency crash; default may be cheaper, particularly if companies are indebted in foreign currency</td></tr>
</tbody></table>
<p>Defaults on foreign currency are more frequent; both kinds have occurred in waves: 1930s, 1980s in Latin America, late 1990s.</p>
<viz vizDebt>
<table class="t"><thead><tr><th>Consequences of a default</th><th></th></tr></thead><tbody>
<tr><td>Growth</td><td>declines, about 0.5 to 2 percentage points a year, mostly for a short period</td></tr>
<tr><td>Rating and borrowing costs</td><td>worse for years: ratings one to two notches lower on average, although capital markets usually reopen</td></tr>
<tr><td>Trade</td><td>less trade credit, retaliation</td></tr>
<tr><td>Banks</td><td>hold government bonds: danger of a banking crisis</td></tr>
<tr><td>Politics</td><td>governments and finance ministers lose their offices much more frequently</td></tr>
</tbody></table>`],
      ['cy-rate', '3. Ratings', 'Letters for countries', T`
<table class="t"><thead><tr><th>Factor</th><th>What agencies look at</th></tr></thead><tbody>
<tr><td>Debt</td><td>debt/GDP, currency and maturity, contingent liabilities (banks!)</td></tr>
<tr><td>Pensions and health</td><td>promises that grow with an ageing population</td></tr>
<tr><td>Revenue</td><td>level and stability of taxes; consumption taxes fluctuate less than profit taxes</td></tr>
<tr><td>Economy</td><td>income per head, diversification, growth</td></tr>
<tr><td>Politics</td><td>stability, independent central bank, willingness to pay</td></tr>
<tr><td>Implicit support</td><td>would others help, as in the euro area?</td></tr>
</tbody></table>
<p>Agencies give two ratings: foreign and local currency; the latter is usually equal or up to two notches higher.</p>
<table class="t"><thead><tr><th>Criticism of sovereign ratings</th><th></th></tr></thead><tbody>
<tr><td>Upward bias, late reaction</td><td>Greece was still rated A at the end of 2009</td></tr>
<tr><td>Herding</td><td>one agency moves, the others follow</td></tr>
<tr><td>Vicious circle</td><td>downgrade → higher interest → worse debt → downgrade</td></tr>
</tbody></table>
<p>On the general rating process: <a href="#/frm1vrm/ratings">External and internal ratings</a>.</p>`],
      ['cy-spr', '4. Credit spreads', 'The opinion of the market', T`
<viz vizSpr>
<viz vizCds>
<table class="t"><thead><tr><th></th><th>Rating</th><th>Spread / CDS</th></tr></thead><tbody>
<tr><td>Adjustment</td><td>slow, in steps</td><td>daily</td></tr>
<tr><td>Information</td><td>analysts, partly confidential</td><td>opinion of all investors</td></tr>
<tr><td>Weakness</td><td>late, political pressure</td><td>volatile, contains risk aversion and liquidity; for CDS also counterparty risk and narrow markets</td></tr>
<tr><td>Needs</td><td>nothing</td><td>a bond in a hard currency, or a liquid CDS</td></tr>
</tbody></table>
<p>Methods for sovereign analysis in more depth: <a href="#/frm2cr/countryrisk">Country risk (Part II)</a>.</p>`],
      ['cy-prac', 'In practice', 'Setting a country limit', T`
<ol class="steps">
<li><b>Determine real exposure</b><span class="who">credit risk</span><p>Loans to state, banks, companies, and guarantees; by country of risk, not of registration.</p></li>
<li><b>Collect indicators</b><span class="who">economist</span><p>Debt, reserves in months of imports, current account, inflation.</p></li>
<li><b>Compare opinions</b><span class="who">economist</span><p>Rating BB+, CDS 380 bp: the market expects a downgrade.</p></li>
<li><b>Judge politics</b><span class="who">economist</span><p>Election in eight months; both candidates want to renegotiate debt.</p></li>
<li><b>Run a scenario</b><span class="who">risk manager</span><p>Currency −40%, sovereign haircut 50%, three banks fail.</p></li>
<li><b>Set the limit</b><span class="who">country committee</span><p>300 million, of which at most 100 above one year.</p></li>
<li><b>Mitigate</b><span class="who">relationship manager</span><p>Export credit insurance, collateral abroad.</p></li>
<li><b>Define triggers</b><span class="who">risk manager</span><p>CDS above 600: no new business.</p></li>
</ol>`],
    ],
    viz: { vizCase, vizScore, vizDebt, vizSpr, vizCds },
    qa: [
      ['Which sources determine the country risk that a company faces?', 'Economic growth and its fluctuation over the cycle; political risk with the form of government, corruption, violence and expropriation; legal risk, i.e. protection of property and contracts and speed of courts; and the structure of the economy, above all dependence on a few goods. What matters is where a company produces and sells, not where it is registered.', ['growth and cycle', 'politics and law', 'structure']],
      ['Why do states default on debt in their own currency although they could print money?', 'They could be bound by a gold standard or a common currency such as the euro. And even when free, creation of money brings inflation, destroys savings, and leads to currency depreciation, which burdens companies with foreign debt. If a government considers this damage greater than that of a default, it chooses the default.', ['no control of money', 'inflation and depreciation', 'lesser evil']],
      ['What are the consequences of a sovereign default?', 'Growth falls for some time, access to capital markets is lost temporarily and becomes more expensive, trade suffers, domestic banks holding government bonds are threatened, and political instability follows. Studies show that effects on growth and access are often shorter than feared. Creditors usually receive new bonds with longer maturity, lower interest or smaller principal.', ['growth, borrowing costs', 'banks, politics', 'restructuring']],
      ['Which factors do rating agencies consider for sovereign ratings, and what is criticised?', 'Debt in relation to GDP, obligations for pensions and health, level and stability of tax revenue, strength and diversification of the economy, political stability, and possible support by others. The criticism is that ratings are too favourable, react late, that agencies follow one another, and that downgrades worsen the situation they describe.', ['debt, pensions, revenue', 'politics, support', 'late, herding']],
      ['Compare sovereign spreads and CDS with ratings as measures of default risk.', 'Spreads and CDS change every day and include new information earlier; studies show that they mostly move before rating changes. On the other hand they fluctuate, contain risk aversion and illiquidity and are only available for some countries; CDS markets are narrow and carry counterparty risk. Ratings are stable, available for many countries, but slow.', ['daily, earlier', 'noise, liquidity', 'ratings slow, broad']],
    ],
    probs: [
      ['Debt dynamics (3 points)', 'Debt 120% of GDP, interest 5%, nominal growth 2%. Primary balance for constant debt? Debt after a year with a primary deficit of 1%?', [
        ['Balance', T`$$120\left(\frac{1.05}{1.02}-1\right) = 3.53\%$$`],
        ['Next year', T`$$120\cdot 1.02941 + 1 = 124.5\%$$`]]],
      ['Default spread (3 points)', 'Dollar bond of a country yields 7.5%, US Treasury 4%, recovery 40%. Spread, yearly hazard rate, default probability in five years?', [
        ['Spread', T`$$350\ \text{bp}$$`],
        ['Hazard rate', T`$$3.5\%/0.6 = 5.83\%$$`],
        ['Five years', T`$$1 - e^{-0.2917} = 25.3\%$$`]]],
      ['Local riskless rate (2 points)', 'The same country: bond in local currency 12%. Riskless rate in local currency?', [
        ['Rate', T`$$12\% - 3.5\% = 8.5\%$$`]]],
      ['CDS (2 points)', 'CDS spread 420 bp on 25 million. Yearly premium? Payment on default with recovery 35%?', [
        ['Premium', T`$$1.05\ \text{million}$$`],
        ['Payment', T`$$25\cdot 0.65 = 16.25\ \text{million}$$`]]],
      ['Exposure (3 points)', 'Company X is listed in Zurich; 70% of revenue comes from country B (premium for country risk 3%), 30% from Switzerland (0%). Company Y is listed in B but exports everything to rich countries. Compare country risk.', [
        ['X', T`$$0.7\cdot 3\% = 2.1\%$$`],
        ['Y', 'By revenue about 0%, though production in B remains exposed.'],
        ['Conclusion', 'Place of listing says little.']]],
    ],
    mcq: [
      ['Which statement about democracies and autocracies is typical?', ['autocracies show rare but large, abrupt changes', 'democracies are always riskier', 'autocracies have no risk', 'the form of government is irrelevant'], 0, 'Rules hardly change for years, and then with a coup or a decision of the ruler completely. In democracies policy changes more often but in smaller steps.'],
      ['Default on foreign currency debt is more frequent because:', ['the state cannot create the money', 'interest is always higher', 'it is always larger', 'courts demand it'], 0, 'Dollars must be earned or borrowed. Debt in local currency can be paid with new money, at the price of inflation.'],
      ['Debt is 80% of GDP, interest 6%, growth 6%. Debt remains stable with a primary balance of:', ['0%', '+4.8%', '−4.8%', '+6%'], 0, 'Interest increases debt as much as growth increases GDP. Therefore a balanced budget before interest suffices.'],
      ['The sovereign default spread is measured correctly by comparing:', ['bonds in the same currency', 'local currency bonds with US Treasuries', 'share indices', 'inflation rates'], 0, 'With different currencies the difference also contains expected inflation and depreciation.'],
      ['Compared with ratings, CDS spreads:', ['react faster but fluctuate more', 'react more slowly', 'are always lower', 'contain no information'], 0, 'They change every day. The price for this is false alarms in nervous markets.'],
      ['Contingent liabilities of a state include:', ['the possible rescue of large banks', 'issued bonds', 'current tax revenue', 'gold reserves'], 0, 'They do not appear in the debt ratio but can raise it abruptly, as in Ireland in 2010.'],
      ['The country risk of an oil company that produces exclusively in country Z but is registered in London is determined mainly by:', ['country Z', 'the United Kingdom', 'the place of the shareholders', 'the currency of its accounts'], 0, 'Its fields can be nationalised or attacked there. The place of registration only determines law and tax.'],
      ['Country scores of different services are:', ['not directly comparable', 'identical by definition', 'default probabilities', 'published by the IMF only'], 0, 'Variables, weights and direction of the scale differ. Within a service only the order is reliable.'],
      ['Which taxes give a state the most stable revenue?', ['consumption taxes', 'corporate taxes', 'capital gains taxes', 'one-off levies'], 0, 'Consumption falls less in recessions than profits. Agencies therefore look at the composition of revenue.'],
      ['Countries in the euro area can default on euro debt because:', ['they cannot print euros themselves', 'the euro is a foreign currency everywhere', 'their debts are in dollars', 'they have no central bank data'], 0, 'Monetary policy is made jointly. The debt is thus similar to debt in a foreign currency.'],
      ['The vicious circle in a sovereign debt crisis means:', ['higher spreads increase interest and thereby debt', 'growth lowers debt', 'default improves the rating', 'low interest rates attract investors'], 0, 'If r rises above g, the debt ratio grows by itself, which confirms the fears of investors.'],
      ['Typical effect of a sovereign default on ratings and access to markets:', ['worse ratings and higher costs for some years', 'permanent exclusion', 'no effect', 'an immediate return to AAA'], 0, 'Most countries can borrow again after a few years, though at a premium.'],
    ],
    sum: {
      formulas: [['debt', T`$b_1=b_0\tfrac{1+r}{1+g}-p$`, 'share of GDP'], ['stable', T`$p\approx(r-g)\,b$`, ''], ['default spread', T`$y_{country}-y_{US}$`, 'same currency'], ['hazard rate', T`$\tfrac{\text{spread}}{1-RR}$`, 'risk-neutral']],
      mistakes: [['States cannot go bankrupt.', 'They have done so dozens of times.'], ['Place of listing = exposure.', 'Look at revenue and production.'], ['Local yield − US yield = default risk.', 'Contains inflation.'], ['Score 80 is twice as good as 40.', 'Only the order counts.']],
      terms: [['haircut', 'reduction of the claim'], ['contingent liability', 'obligation that may arise'], ['willingness to pay', 'political decision to service debt'], ['governance indicators', 'World Bank figures on institutions'], ['retaliation', 'countermeasure']],
      goals: [['Growth, politics, law, structure, composite measures', '<a href="#cy-src">Part 1</a>, T1, P5'], ['Defaults in foreign and local currency, consequences', '<a href="#cy-def">Part 2</a>, T2, T3, P1'], ['Factors, rating agencies', '<a href="#cy-rate">Part 3</a>, T4'], ['Spreads and CDS versus ratings', '<a href="#cy-spr">Part 4</a>, T5, P2 to P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/ratings">External and Internal Credit Ratings</a>. Next: <a href="#/frm1vrm/credit">Measuring Credit Risk</a>.',
    },
    defs: { b: ['Public debt as a share of GDP', ''], r: ['Average interest rate on public debt', ''], g: ['Nominal growth of GDP', ''], p: ['Primary balance as a share of GDP', ''], RR: ['Recovery rate', ''] },
    symbols: [['b', 'b'], ['r', 'r'], ['g', 'g'], ['p', 'p'], ['RR', 'RR']],
    terms: [['GDP', 'Gross domestic product: value of all goods produced in a year.'], ['hard currency', 'Currency accepted worldwide, such as the dollar or euro.'], ['current account', 'Balance of a country’s trade, services and income with the rest of the world.']],
  });
})();
