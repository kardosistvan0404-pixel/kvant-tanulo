/* FRM Part II · Liquidity and Treasury Risk · Covered Interest Parity Lost
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizCip(root) {
    const f = frame(root, 'Two ways to dollars', 'Borrow dollars directly, or borrow euros and swap them. One year; spot rate in dollars per euro.');
    const S = slider(f.ctr, { label: 'Spot rate', min: 0.9, max: 1.5, step: 0.01, value: 1.1, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Dollar rate', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Euro rate', min: -0.01, max: 0.08, step: 0.0025, value: 0.025, format: p2 }, upd);
    const x = slider(f.ctr, { label: 'Market forward rate', min: 0.8, max: 1.7, step: 0.0005, value: 1.1265, format: n4 }, upd);
    function upd() {
      const F0 = S.value * (1 + r.value) / (1 + e.value), i = x.value / S.value * (1 + e.value) - 1, b = r.value - i, bb = S.value / x.value * (1 + r.value) - (1 + e.value);
      f.plot.innerHTML = bars([{ label: 'Dollars directly', off: 0, w: Math.max(0, 100 * r.value / Math.max(r.value, i, 0.001)), color: C1, text: p2(r.value) }, { label: 'Dollars through euros', off: 0, w: Math.max(0, 100 * i / Math.max(r.value, i, 0.001)), color: C2, text: p2(i).replace('-', '−') }]);
      f.out.innerHTML = `<span>Fair forward rate <b>${n4(F0)}</b></span><span>Basis (euro side) <b>${s0(bb * 1e4)} bp</b></span><span>${Math.abs(b) < 0.0001 ? 'Parity holds' : i > r.value ? 'Synthetic dollars are <b>more expensive</b>' : 'Synthetic dollars are cheaper'}</span>`;
      explain(f.calc, [['Synthetic rate:', T`\frac{${F(x.value, 4)}}{${F(S.value, 2)}}\,(1 + ${FP(e.value, 4)}) - 1 = ${P(i, 2)}`], ['Basis:', T`\frac{${F(S.value, 2)}}{${F(x.value, 4)}}\,(1 + ${F(r.value, 4)}) - (1 + ${FP(e.value, 4)}) = ${F(bb * 1e4, 0)}\ \text{bp}`], ['Negative basis: whoever offers dollars in a swap receives less than the euro rate on the euros, or earns more on dollars than directly.', null]]);
    }
    upd();
  }

  function vizCmp(root) {
    const f = frame(root, 'FX swap and cross-currency swap', 'Bank gives euros, receives dollars. 100 million dollars.');
    let k = 0; ['FX swap (3 months)', 'Cross-currency swap (3 years)'].forEach((x, i) => button(f, x, () => { k = i; upd(); }));
    const b = slider(f.ctr, { label: 'Basis (bp)', min: -150, max: 50, step: 5, value: -40, format: s0 }, upd);
    function upd() {
      const R = k === 0 ? [['Today', '+100.0 USD', '−90.9 EUR'], ['After 3 months', '−100.0 USD', `+${n3(90.909 * (1 - (0.02 - b.value / 1e4) / 4))} EUR`]] : [['Today', '+100.0 USD', '−90.9 EUR'], ['Each quarter', '− dollar rate (SOFR)', `+ euro rate (€STR) ${s0(b.value)} bp`], ['After 3 years', '−100.0 USD', '+90.9 EUR (same rate)']];
      f.plot.innerHTML = table(['', 'Dollars', 'Euros'], R, []);
      f.out.innerHTML = `<span>${k ? 'Interest is exchanged during the term; the final exchange is at the <b>original</b> spot rate' : 'Interest is contained in the <b>forward rate</b>; no interim payments'}</span><span>Cost of the basis a year: ${s0(-b.value * 10)}k USD</span>`;
      explain(f.calc, [['', T`100\,\text{m}\cdot ${F(-b.value, 0)}\ \text{bp} = ${F(-b.value * 10, 0)}\ \text{thousand a year}`], [k ? 'Standard over one year. Used by issuers of bonds.' : 'Standard below one year. Used by banks and funds. Interest differential of 2 points and spot 1.10 assumed.', null]]);
    }
    upd();
  }

  function vizMkt(root) {
    const f = frame(root, 'Hedging demand meets limited arbitrage', 'Basis = price at which arbitrageurs provide the dollars demanded. Trillions of dollars; own model.');
    const D = slider(f.ctr, { label: 'Net hedging demand for dollars', min: -1, max: 3, step: 0.1, value: 1.2, format: s1 }, upd);
    const c = slider(f.ctr, { label: 'Balance sheet cost (bp per trillion)', min: 0, max: 80, step: 1, value: 30, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Quarter-end surcharge (bp)', min: 0, max: 100, step: 5, value: 0, format: n0 }, upd);
    function upd() {
      const g = d => -c.value * d - (d > 0 ? q.value : d < 0 ? -q.value : 0), b = g(D.value), M = Math.max(80, 3.2 * c.value + q.value);
      draw(f.plot, { height: 200, x: { domain: [-1, 3], label: 'Dollars provided through swaps (trillion)', format: n0 }, y: { domain: [-M, Math.max(40, c.value + q.value) * 1.1], label: 'Basis (bp)', format: n0 }, legend: [{ label: 'offer of the arbitrageurs', color: C1 }, { label: 'demand', color: C2 }], series: [{ type: 'line', data: linspace(-1, 3, 200).map(d => [d, g(d)]), color: C1, width: 3 }, { type: 'vline', value: D.value }, { type: 'points', data: [[D.value, b]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Basis: <b>${s0(b)} bp</b></span><span>${c.value === 0 && q.value === 0 ? 'Without cost: parity, whatever the demand' : D.value === 0 ? 'Without net demand: no basis' : 'Both are necessary: demand and limits'}</span>`;
      explain(f.calc, [['', T`-${c.value}\cdot ${FP(D.value, 1)} ${q.value && D.value ? (D.value > 0 ? '-' : '+') + q.value : ''} = ${F(b, 0)}\ \text{bp}`], ['Before 2008 the line was practically horizontal: banks supplied any amount for one or two basis points.', null]]);
    }
    upd();
  }

  function vizArb(root) {
    const f = frame(root, 'Is arbitrage worthwhile for a bank?', 'Borrow dollars, swap into yen or euros, invest at the central bank, hedged. Per 1 billion.');
    const b = slider(f.ctr, { label: 'Basis (absolute, bp)', min: 0, max: 150, step: 1, value: 40, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Leverage ratio required', min: 0, max: 0.08, step: 0.0025, value: 0.05, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Required return on capital', min: 0, max: 0.2, step: 0.005, value: 0.12, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Funding cost above the reference rate (bp)', min: 0, max: 50, step: 1, value: 8, format: n0 }, upd);
    function upd() {
      const c = l.value * k.value * 1e4, n = b.value - s.value - c, m = Math.max(b.value, s.value + c, 1);
      f.plot.innerHTML = bars([{ label: 'Income: basis', off: 0, w: 100 * b.value / m, color: C1, text: n0(b.value) }, { label: 'Funding cost', off: 0, w: 100 * s.value / m, color: C2, text: n0(s.value) }, { label: 'Cost of capital', off: 100 * s.value / m, w: 100 * c / m, color: C2, text: n0(c) }]);
      f.out.innerHTML = `<span>Net <b>${s0(n)} bp</b></span><span>Return on capital: <b>${l.value > 0 ? p1((b.value - s.value) / 1e4 / l.value).replace('-', '−') : '–'}</b></span><span>${n > 0 ? 'Worthwhile' : 'The mispricing remains'}</span>`;
      explain(f.calc, [['', T`${b.value} - ${s.value} - ${P(l.value, 2)}\cdot ${P(k.value, 1)} = ${b.value} - ${s.value} - ${F(c, 0)} = ${F(n, 0)}\ \text{bp}`], ['“Free of risk” does not mean free of balance sheet. The ratio does not ask about risk.', null]]);
    }
    upd();
  }

  function vizWho(root) {
    caseLab(root, 'Does it widen or narrow the (negative) dollar basis?', 'Negative basis = synthetic dollars expensive.', [
      ['Japanese life insurer buys US bonds and hedges the currency.', 0, 'Widens', 'It gives yen and takes dollars through the swap.'],
      ['European bank has more dollar assets than dollar deposits.', 0, 'Widens', 'It covers the gap by swap.'],
      ['US company issues bonds in euros and swaps the proceeds into dollars.', 0, 'Widens', 'Reverse yankee: also takes dollars from the swap.'],
      ['Development bank with top rating issues in dollars and swaps into euros.', 1, 'Narrows', 'It supplies dollars and obtains cheap euros.'],
      ['Foreign central bank lends its dollar reserves through FX swaps.', 1, 'Narrows', 'Reserve managers are among the most important suppliers.'],
      ['Quarter-end: banks reduce their balance sheets.', 0, 'Widens', 'Less arbitrage while demand remains equal.'],
    ], ['Widens', 'Narrows']);
  }

  KT.chapter({
    id: 'frm2lq/cip', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 17',
    title: 'Covered Interest Parity Lost',
    lead: 'There is one law in finance for which no one needs to be asked their opinion: the forward rate follows from two interest rates and the spot rate, otherwise money is lying in the street. Since 2008 it has been lying there. Not for minutes, but for years, amounting to billions. This chapter explains why nobody bends down.',
    tex: T`\frac{F}{S} = \frac{1+r}{1+r^* + \htmlClass{c-prem}{b}}`,
    legend: [['c-beta', 'interest rate parity'], ['c-prem', 'cross-currency basis: the deviation']],
    story: [
      ['ci-swp', '<path d="M20 20 H92 M80 10 L94 20 L80 30 M100 44 H28 M40 34 L26 44 L40 54" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="32" r="6" fill="var(--hero-accent)"/>', 'FX swaps', 'Money for money, with return'],
      ['ci-bas', '<path d="M12 18 H108" stroke="currentColor" stroke-width="5"/><path d="M12 20 C30 20 34 54 48 50 C62 46 66 30 80 38 L108 42" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'The basis', 'Zero until 2007'],
      ['ci-dem', '<path d="M14 44 L36 22 L58 36 L80 16 L106 30" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="36" cy="22" r="6" fill="var(--hero-accent)"/><circle cx="80" cy="16" r="6" fill="var(--hero-accent)"/>', 'Hedging demand', 'Who needs dollars?'],
      ['ci-lim', '<rect x="14" y="16" width="60" height="34" fill="none" stroke="currentColor" stroke-width="6"/><path d="M88 10 V58" stroke="var(--hero-accent)" stroke-width="9"/>', 'Limits to arbitrage', 'Why nobody bends down'],
    ],
    secs: [
      ['ci-theory', '0. Theory', 'A law with an exception', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Covered interest parity (CIP)</b><p>Interest difference equals the difference between forward and spot rate.</p></div>
<div><b>FX swap</b><p>Exchange today at spot, back at the forward rate.</p></div>
<div><b>Cross-currency basis swap</b><p>Exchange of principal for years, with floating interest payments in both currencies.</p></div>
<div><b>Basis</b><p>Supplement to the non-dollar rate that makes the swap fair.</p></div>
<div><b>Synthetic dollars</b><p>Dollars obtained by borrowing in another currency plus a swap.</p></div>
<div><b>Hedge ratio</b><p>Share of foreign assets protected against exchange rates.</p></div>
<div><b>Leverage ratio</b><p>Capital divided by total exposure, regardless of risk.</p></div>
<div><b>Reverse yankee</b><p>Bond of a US company in euros.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Keynes described the relation in 1923 and already noted that a profit of half a per cent is needed before money begins to move. Until 2007 this remark was considered historical. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two conditions</h3>
<p>A deviation needs both: a one-sided demand for hedging that pushes the price, and arbitrageurs for whom using the balance sheet has a price. If either is missing, parity holds.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Risk-free rates.</b> With Libor the basis also contained bank risk; hence today OIS or repo rates.</p>
<p><b>2. Collateralised swaps.</b> Counterparty risk is small; it does not explain the basis.</p>
<p><b>3. Balance sheet is scarce.</b> Assumed in the model as cost per volume.</p>
</div>`],
      ['ci-swp', '1. FX swaps', 'Money for money, with return', T`
<viz vizCmp>
<table class="t"><thead><tr><th></th><th>FX swap</th><th>Cross-currency swap</th></tr></thead><tbody>
<tr><td>Term</td><td>usually under one year</td><td>one to 30 years</td></tr>
<tr><td>Return exchange</td><td>at the forward rate</td><td>at the original spot rate</td></tr>
<tr><td>Interest</td><td>hidden in the forward rate</td><td>floating, periodic, plus basis</td></tr>
<tr><td>Users</td><td>banks, funds, importers</td><td>bond issuers, insurers</td></tr>
<tr><td>Economically</td><td colspan="2">secured loan in one currency against a deposit in another</td></tr>
</tbody></table>
<deal dealSwp>`],
      ['ci-bas', '2. The basis', 'Zero until 2007', T`
<viz vizCip>
<div class="fgrid">
<div class="fcard"><span class="flabel">CIP</span>$$F = S\,\frac{1+r}{1+r^*}$$</div>
<div class="fcard"><span class="flabel">Basis</span>$$b = \frac{S}{F}(1+r) - (1+r^*)$$</div>
</div>
<p>(S, F: dollars per unit of foreign currency; r: dollar rate; r*: foreign rate.)</p>
<table class="t"><thead><tr><th>Period</th><th>What was observed</th></tr></thead><tbody>
<tr><td>until mid-2007</td><td>a few basis points</td></tr>
<tr><td>2008–2009</td><td>deeply negative against the dollar (at times over 100, briefly 200), because of bank risk and dollar shortage</td></tr>
<tr><td>2011–2012</td><td>euro crisis: euro basis</td></tr>
<tr><td>from 2014</td><td>negative without a crisis: yen up to about −90, euro −30 to −50; Australian dollar positive</td></tr>
<tr><td>March 2020</td><td>jump, calmed by swap lines within weeks</td></tr>
<tr><td>since then</td><td>smaller, with peaks at quarter-ends and year-ends</td></tr>
</tbody></table>`],
      ['ci-dem', '3. Hedging demand', 'Who needs dollars?', T`
<viz vizWho>
<ol><li><b>Banks</b> with a funding gap in a foreign currency (see <a href="#/frm2lq/dollar">US dollar shortage</a>).</li><li><b>Institutional investors</b> such as Japanese life insurers with hedged US bonds.</li><li><b>Companies</b> borrowing where credit spreads are lowest and swapping back: arbitrage of credit spreads pushes the basis.</li></ol>
<p>Monetary policy strengthens this: ultra-low rates in Japan and the euro area drove investors into dollars and US companies into euro bonds. The direction explains the sign by country: Japan, euro area, Switzerland need dollars (negative basis); Australian banks borrow in dollars and need Australian dollars (positive).</p>
<h3>Demand is price-inelastic</h3>
<p>Investors follow hedging rules and asset targets, not the basis; therefore even large costs hardly reduce demand.</p>`],
      ['ci-lim', '4. Limits to arbitrage', 'Why nobody bends down', T`
<viz vizMkt>
<viz vizArb>
<table class="t"><thead><tr><th>Limit</th><th>Effect</th></tr></thead><tbody>
<tr><td>Leverage ratio</td><td>every balance-sheet expansion needs capital, even with zero risk</td></tr>
<tr><td>Counterparty and market risk capital, CVA</td><td>cost for each swap, more for long terms</td></tr>
<tr><td>Internal limits</td><td>for counterparties, for a central bank or a country</td></tr>
<tr><td>Funding</td><td>who can borrow unsecured dollars at the reference rate?</td></tr>
<tr><td>Reporting dates</td><td>European banks report leverage at quarter-end: basis leaps; US banks report averages, with a year-end effect for systemically important ones</td></tr>
</tbody></table>
<p>Who still does arbitrage? Banks with cheap access (US banks with excess reserves, top-rated banks placing dollars at the Bank of Japan), supranational issuers, central bank reserve managers, some hedge funds.</p>
<h3>What does it mean for risk managers?</h3>
<ul><li>hedging cost = interest differential plus basis: and it changes at each renewal;</li><li>positions in cross-currency swaps have basis risk;</li><li>the basis is a thermometer of dollar scarcity;</li><li>valuation with several curves is necessary.</li></ul>`],
      ['ci-prac', 'In practice', 'An insurer hedges', T`
<ol class="steps">
<li><b>Purchase</b><span class="who">portfolio</span><p>US corporate bonds of 500 million, yield 5.3%.</p></li>
<li><b>Hedge</b><span class="who">trader</span><p>Three-month FX swaps, hedge ratio 80%.</p></li>
<li><b>Cost</b><span class="who">trader</span><p>Interest differential 3.9% plus basis 0.35%.</p></li>
<li><b>Net yield</b><span class="who">portfolio</span><p>1.05% hedged, domestic bonds 1.3%.</p></li>
<li><b>Compare</b><span class="who">risk</span><p>Ten-year cross-currency swap: basis −45, but no renewal risk.</p></li>
<li><b>Quarter-end</b><span class="who">trader</span><p>Renew before mid-December, over year-end.</p></li>
<li><b>Limit</b><span class="who">risk</span><p>At most a third of hedges due within one month.</p></li>
<li><b>Decision</b><span class="who">ALCO</span><p>New purchases without currency risk stop; existing ones partly into ten-year swaps.</p></li>
</ol>`],
    ],
    deals: { dealSwp: { w: 740, h: 270, aria: 'Cross-currency swap with basis', nodes: { A: { x: 120, y: 60, label: 'Japanese insurer', sub: 'has yen, needs dollars', kind: 'me', w: 180 }, B: { x: 610, y: 60, label: 'Bank', sub: 'has dollars', kind: 'bank', w: 150 }, U: { x: 120, y: 210, label: 'US bonds', sub: 'in dollars', kind: 'mkt', w: 150 }, C: { x: 610, y: 210, label: 'Bank of Japan', sub: 'yen deposit', kind: 'mkt', w: 160 } }, edges: [{ from: 'A', to: 'B', label: 'yen against dollars, later back', color: 'c1', both: true }, { from: 'A', to: 'U', label: 'buys', color: 'muted' }, { from: 'B', to: 'C', label: 'parks', color: 'muted' }], caption: 'The bank’s yen come at the yen rate minus basis: with −50 bp it earns half a per cent without currency risk. That is the arbitrage. It needs 500 million of balance sheet for it.' } },
    viz: { vizCip, vizCmp, vizMkt, vizArb, vizWho },
    qa: [
      ['Differentiate FX swaps and cross-currency swaps.', 'In an FX swap two currencies are exchanged at the spot rate and returned at the forward rate; interest is contained in the forward points; terms are mostly below one year. In a cross-currency basis swap principal is exchanged at spot and returned at the same rate, while floating interest is paid periodically, with the basis added to the non-dollar side; terms are one to 30 years.', ['return rate', 'interest', 'term']],
      ['What does covered interest parity say, and what is the cross-currency basis?', 'The forward premium equals the interest differential, since otherwise borrowing in one currency, swapping and investing in another would give a risk-free profit. The basis is the spread to be added to the foreign rate for equality. A negative basis means that borrowing dollars synthetically through swaps costs more than borrowing directly.', ['no arbitrage', 'definition', 'negative sign']],
      ['Which factors create hedging demand?', 'Banks finance foreign currency funding gaps by swaps; institutional investors hedge foreign bonds; companies issue where credit spreads are low and swap proceeds back. Differences in monetary policy strengthen these flows. Demand is not very sensitive to price and mostly one-sided, so the sign of the basis varies by country.', ['banks', 'investors', 'issuers']],
      ['Why does arbitrage not eliminate the basis?', 'It uses balance sheet, hence capital under the leverage ratio, plus capital for counterparty and market risk. Risk limits, cost of dollar funding and reporting dates also bind. The required return is thus embedded in the basis, which rises with the volume of net hedging demand.', ['balance sheet cost', 'limits', 'volume']],
      ['How did the reasons for deviations differ between 2008 and after 2014?', 'In the crises they reflected credit risk of banks and shortage of dollar liquidity; in calm markets after 2014, they were due to structural hedging demand together with regulatory and self-imposed limits on balance sheets. Therefore the basis existed even though interbank spreads were small.', ['crisis: credit and liquidity', 'later: demand and limits']],
    ],
    probs: [
      ['Fair forward rate and basis (4 points)', 'Spot 1.10 dollars per euro, dollar rate 4.5%, euro rate 2.5%, one year. Fair forward? Basis with a market forward of 1.1265?', [
        ['Fair', T`$$1.1\cdot\frac{1.045}{1.025} = 1.1215$$`],
        ['Basis', T`$$\frac{1.1}{1.1265}\cdot 1.045 - 1.025 = -0.46\%$$`]]],
      ['Synthetic dollar rate (3 points)', 'Same data. Cost of dollars through euros? Extra cost?', [
        ['Rate', T`$$\frac{1.1265}{1.1}\cdot 1.025 - 1 = 4.97\%$$`],
        ['Extra', T`$$0.47\%$$`]]],
      ['Arbitrage (3 points)', 'Basis −40, funding cost 8 bp above reference, leverage ratio 5%, required return 12%. Net? Return on capital?', [
        ['Capital', T`$$5\%\cdot 12\% = 60\ \text{bp}$$`],
        ['Net', T`$$40 - 8 - 60 = -28\ \text{bp}$$`],
        ['Return', T`$$32/500 = 6.4\%$$`]]],
      ['Issuer (3 points)', 'US company: dollar bond at swap +100; euro bond at swap +50. Basis −30 (paid when swapping euros into dollars). Saving on 1 billion?', [
        ['Euro way', T`$$50 + 30 = 80\ \text{bp}$$`],
        ['Saving', T`$$20\ \text{bp} = 2\ \text{million a year}$$`]]],
      ['Hedged return (2 points)', 'US bond 5.3%, dollar rate 4.3%, yen rate 0.4%, basis −35 bp. Yield hedged into yen (approx.)?', [
        ['Result', T`$$5.3 - 3.9 - 0.35 = 1.05\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Spot 150 yen per dollar. One-year rates: dollar 4.4%, yen 0.4%. The market forward is 143.4. Insurer Sakura holds 20 billion dollars of US bonds and hedges them with three-month swaps. Bank Union could offer dollars and invest the yen at the Bank of Japan at 0.4%; its leverage ratio requirement is 5%, its return target 12%, and it can borrow dollars at 4.4%.</p>',
    mcq: [
      ['Case: the fair forward rate would be about:', ['144.3', '156.0', '143.4', '150.0'], 0, '150 × 1.004 / 1.044.'],
      ['Case: what does Union earn on dollars used in this way?', ['About 5.0%', '4.4%', '0.4%', '4.0%'], 0, '150 × 1.004 / 143.4 − 1 = 5.02%.'],
      ['Case: is it worthwhile for Union?', ['Just about: gain of some 62 bp versus capital cost of 60', 'No, it makes a loss', 'Yes, unlimited, because risk-free', 'Only with currency risk'], 0, 'So the mispricing persists at about this level: it is the price of balance sheet.'],
      ['Case: Sakura’s most important risk from three-month swaps is:', ['renewal at a worse basis or higher interest differential', 'default of the US Treasury', 'yen inflation', 'falling hedge ratio by law'], 0, 'Bonds last ten years, hedges three months.'],
      ['In a cross-currency basis swap the principal is returned at:', ['the original spot rate', 'the forward rate', 'the spot rate at maturity', 'the average rate'], 0, 'Interest payments during the term take care of the rate difference.'],
      ['A negative basis of the yen against the dollar means:', ['borrowing dollars by swap costs more than on the money market', 'yen interest rates are negative', 'the yen falls', 'arbitrage profits are zero'], 0, 'Holders of yen pay for dollars.'],
      ['Since 2014 deviations from CIP are mainly explained by:', ['hedging demand plus limits on arbitrage', 'credit risk of Japan alone', 'errors in data', 'exchange controls'], 0, 'Interbank risk spreads were small.'],
      ['A US company issuing in euros and swapping into dollars:', ['widens the negative euro basis', 'narrows it', 'has no effect', 'bears unhedged euro risk'], 0, 'It takes dollars and gives euros in the swap, like foreign investors.'],
      ['Why is the Australian dollar basis often positive?', ['Australian banks borrow abroad and need Australian dollars from swaps', 'Australia has no swaps', 'Rates are always lower', 'It is not freely tradable'], 0, 'The direction of hedging demand is opposite.'],
      ['Why does the basis jump at quarter-ends?', ['Some banks shrink their balance sheet for reporting dates', 'Taxes are due in Japan', 'Exchanges are closed', 'Central banks raise rates'], 0, 'Short swaps extending over the date are affected.'],
      ['The leverage ratio is a constraint even for risk-free arbitrage because it:', ['requires capital for total exposure irrespective of risk', 'prohibits derivatives', 'applies only to losses', 'requires collateral'], 0, 'With 5% and 12% return target it costs 60 basis points.'],
      ['Which group typically narrows the negative dollar basis?', ['Supranational issuers swapping dollars into euros', 'Japanese life insurers', 'European banks with a dollar gap', 'US reverse yankee issuers'], 0, 'They supply dollars to the swap market.'],
    ],
    sum: {
      formulas: [['CIP', T`$F=S\frac{1+r}{1+r^*}$`, 'S: dollars per unit'], ['basis', T`$b=\frac{S}{F}(1+r)-(1+r^*)$`, ''], ['synthetic rate', T`$\frac{F}{S}(1+r^*)-1$`, ''], ['capital cost', T`$\lambda\,k$`, 'leverage × return']],
      mistakes: [['Risk-free = free.', 'Balance sheet.'], ['Negative basis = cheap dollars.', 'Expensive.'], ['Only in crises.', 'Since 2014 always.'], ['Demand alone is enough.', 'Plus limits.']],
      terms: [['forward points', 'forward minus spot'], ['supranational', 'development banks and similar'], ['€STR, SOFR, TONA', 'overnight reference rates'], ['search for yield', 'buying riskier assets when rates are low'], ['quote convention', 'which currency is the unit']],
      goals: [['FX and cross-currency swaps', '<a href="#ci-swp">Part 1</a>, T1'], ['Factors of the basis', '<a href="#ci-dem">Part 3</a>, T3, P4, P5'], ['Causes of violations', '<a href="#ci-bas">Parts 2</a> and <a href="#ci-lim">4</a>, T2, T4, T5, P1–P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/dollar">The US Dollar Shortage in Global Banking</a>. Next: <a href="#/frm2lq/alm">Risk Management for Changing Interest Rates</a>.',
    },
    defs: { S: ['Spot rate, dollars per unit of foreign currency', ''], F: ['Forward rate', ''], r: ['Dollar interest rate', ''], s: ['Foreign interest rate', ''], b: ['Cross-currency basis', ''], l: ['Leverage ratio requirement', ''], k: ['Required return on capital', ''] },
    symbols: [['r^*', 's'], ['\\lambda', 'l'], ['S', 'S'], ['F', 'F'], ['r', 'r'], ['b', 'b'], ['k', 'k']],
    terms: [['CVA', 'Value adjustment for counterparty risk.'], ['OIS', 'Overnight index swap.'], ['credit spreads', 'Additional yield for default risk.']],
  });
})();
