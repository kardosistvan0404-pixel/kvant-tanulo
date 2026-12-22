/* CFA Level I · Economics · Reading 17: International Trade
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, linspace, table } = KT.tools;

  function vizCA(root) {
    const f = frame(root, 'Two countries, two goods', 'Each country has 1,200 working hours. In Alfa a machine takes 6 hours and a tonne of grain 3 hours. You set the productivity of Beta.');
    const m = slider(f.ctr, { label: 'Beta: hours for a machine', min: 6, max: 24, step: 1, value: 20, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Beta: hours for a tonne of grain', min: 3, max: 12, step: 1, value: 5, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'World price of a machine (tonnes)', min: 1, max: 8, step: 0.25, value: 3, format: n2 }, upd);
    function upd() {
      const H = 1200, ca = 2, cb = m.value / g.value, A = Math.abs(cb - ca) < 1e-9 ? null : cb > ca, lo = Math.min(ca, cb), hi = Math.max(ca, cb), ok = A !== null && p.value > lo && p.value < hi;
      // PPF: Beta; consumption line after trade
      const bm = H / m.value, bg = H / g.value, maxM = Math.max(bm, A ? bg / p.value : bm), maxG = Math.max(bg, A ? bg : bm * p.value);
      draw(f.plot, { height: 330, autoFit: false, x: { domain: [0, maxM * 1.12], label: 'Machines in Beta', format: an }, y: { domain: [0, maxG * 1.12], label: 'Grain in Beta (tonnes)', format: an }, legend: [{ label: 'What Beta can produce alone', color: C1 }, { label: 'What it can consume with trade', color: C3 }], series: [{ type: 'line', data: [[0, bg], [bm, 0]], color: C1, width: 3 }, ...(ok ? [{ type: 'line', data: A ? [[0, bg], [bg / p.value, 0]] : [[0, bm * p.value], [bm, 0]], color: C3, width: 3, dash: '7 4' }] : [])] });
      f.out.innerHTML = `<span>Comparative advantage in machines: <b>${A === null ? 'nobody' : A ? 'Alfa' : 'Beta'}</b></span><span>${ok ? '<b>Both gain from trade</b>' : '<b>No trade at this price</b>'}</span>`;
      explain(f.calc, [
        ['The opportunity cost of a machine in Alfa: how much grain would the same hours produce?', T`\frac{6}{3} = 2\ \text{tonnes}`],
        ['In Beta:', T`\frac{${m.value}}{${g.value}} = ${F(cb)}\ \text{tonnes}`],
        [A === null ? 'The two costs are equal, so there is no reason for trade.' : `The machine is cheaper in ${A ? 'Alfa' : 'Beta'}, so ${A ? 'Alfa makes machines and Beta grain' : 'Beta makes machines and Alfa grain'}. It does not matter who works faster in absolute terms.`, null],
        ['Trade is good for both if the world price is between the two costs:', T`${F(lo)} \lt ${F(p.value)} \lt ${F(hi)}\ ?\quad \text{${ok ? 'yes' : 'no'}}`],
        ...(ok ? [[A ? 'If Beta grows only grain and buys machines, for its whole output it can get at most:' : 'If Beta makes only machines and buys grain, for its whole output it can get at most:', A ? T`\frac{${F(bg, 0)}}{${F(p.value)}} = ${F(bg / p.value, 0)}\ \text{machines instead of } ${F(bm, 0)}` : T`${F(bm, 0)}\cdot ${F(p.value)} = ${F(bm * p.value, 0)}\ \text{tonnes instead of } ${F(bg, 0)}`]] : []),
      ]);
    }
    upd();
  }

  // small country: supply Q = 10P, demand Q = 1000 - 10P
  const QS = p => 10 * p, QD = p => 1000 - 10 * p;
  function vizTar(root) {
    const f = frame(root, 'Who pays the tariff?', 'A small country. Domestic price without trade 50, world price 20. Set the tariff, or an equivalent quota.');
    const t = slider(f.ctr, { label: 'Tariff per unit', min: 0, max: 30, step: 1, value: 10, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Part of the rent kept at home', min: 0, max: 1, step: 0.1, value: 1, format: p0 }, upd);
    function upd() {
      const w = 20, p = w + t.value, s1 = QS(w), d1 = QD(w), s2 = QS(p), d2 = QD(p), dt = t.value;
      const cs = dt * (d1 + d2) / 2, ps = dt * (s1 + s2) / 2, rev = dt * (d2 - s2), dwl = cs - ps - rev, loss = cs - ps - rev * r.value;
      const tri = (pts, c, o = 0.35) => ({ type: 'area', data: [...pts], base: pts[0][1], color: c, opacity: o });
      draw(f.plot, { height: 380, autoFit: false, x: { domain: [0, 1000], label: 'Quantity', format: an }, y: { domain: [0, 100], label: 'Price', format: an }, legend: [{ label: 'Demand', color: C1 }, { label: 'Supply', color: C4 }, { label: 'Producers gain', color: C5 }, { label: 'Revenue or quota rent', color: C3 }, { label: 'Deadweight loss', color: C2 }], series: [
        tri([[0, w], [0, p], [s2, p], [s1, w]], C5), tri([[s2, w], [s2, p], [d2, p], [d2, w]], C3), tri([[s1, w], [s2, p], [s2, w]], C2, 0.6), tri([[d2, w], [d2, p], [d1, w]], C2, 0.6),
        { type: 'line', data: [[0, 100], [1000, 0]], color: C1, width: 3 }, { type: 'line', data: [[0, 0], [1000, 100]], color: C4, width: 3 }, { type: 'hline', value: w }, { type: 'hline', value: p, color: C3 }] });
      f.out.innerHTML = `<span>Imports: <b>${n0(d1 - s1)} → ${n0(d2 - s2)}</b></span><span>Loss of the country: <b>${n0(loss)}</b></span>`;
      explain(f.calc, [
        ['Consumers lose the whole coloured area (a trapezium):', T`${dt}\cdot\frac{${F(d1, 0)} + ${F(d2, 0)}}{2} = ${F(cs, 0)}`],
        ['Producers gain the violet area:', T`${dt}\cdot\frac{${F(s1, 0)} + ${F(s2, 0)}}{2} = ${F(ps, 0)}`],
        ['Tariff revenue, or the rent of the quota licences (green):', T`${dt}\cdot(${F(d2, 0)} - ${F(s2, 0)}) = ${F(rev, 0)}`],
        ['The two pink triangles go to nobody:', T`${F(cs, 0)} - ${F(ps, 0)} - ${F(rev, 0)} = ${F(dwl, 0)}`],
        [r.value < 1 ? 'With free licences or a voluntary export restraint, the part of the rent that foreigners receive is also a loss for the country:' : 'With a tariff the whole rent stays at home, so the loss is the two triangles.', r.value < 1 ? T`${F(dwl, 0)} + ${F(1 - r.value, 1)}\cdot ${F(rev, 0)} = ${F(loss, 0)}` : null],
      ]);
    }
    upd();
  }

  function vizSub(root) {
    const f = frame(root, 'Export subsidy: a gift to whom?', 'The country exports: domestic price without trade 50, world price 60. The state pays for every exported unit.');
    const s = slider(f.ctr, { label: 'Subsidy per unit', min: 0, max: 25, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const w = 60, p = w + s.value, k = s.value, s1 = QS(w), d1 = QD(w), s2 = QS(p), d2 = QD(p), ps = k * (s1 + s2) / 2, cs = k * (d1 + d2) / 2, cost = k * (s2 - d2), net = ps - cs - cost;
      draw(f.plot, { height: 340, autoFit: false, x: { domain: [0, 1000], label: 'Quantity', format: an }, y: { domain: [0, 100], label: 'Price', format: an }, legend: [{ label: 'Demand', color: C1 }, { label: 'Supply', color: C4 }, { label: 'Exports', color: C3 }], series: [{ type: 'line', data: [[0, 100], [1000, 0]], color: C1, width: 3 }, { type: 'line', data: [[0, 0], [1000, 100]], color: C4, width: 3 }, { type: 'hline', value: w }, { type: 'hline', value: p, color: C3 }, { type: 'segment', from: [d2, p], to: [s2, p], color: C3, width: 6 }] });
      f.out.innerHTML = `<span>Exports: <b>${n0(s1 - d1)} → ${n0(s2 - d2)}</b></span><span>Result for the country: <b>${n0(net)}</b></span>`;
      explain(f.calc, [
        ['Firms sell at home only if they get the same as for export, so the domestic price rises to:', T`60 + ${k} = ${p}`],
        ['Producers gain:', T`${k}\cdot\frac{${F(s1, 0)} + ${F(s2, 0)}}{2} = ${F(ps, 0)}`],
        ['Domestic consumers lose:', T`${k}\cdot\frac{${F(d1, 0)} + ${F(d2, 0)}}{2} = ${F(cs, 0)}`],
        ['The state pays for all exports:', T`${k}\cdot ${F(s2 - d2, 0)} = ${F(cost, 0)}`],
        ['Together:', T`${F(ps, 0)} - ${F(cs, 0)} - ${F(cost, 0)} = ${F(net, 0)}`],
      ]);
    }
    upd();
  }

  function vizBloc(root) {
    const f = frame(root, 'Trade creation or trade diversion?', 'The product costs 100 from the cheapest outside country, and 130 at home. The partner joins a customs union, so its goods become free of tariff.');
    const t = slider(f.ctr, { label: 'Tariff before the union', min: 0, max: 0.6, step: 0.05, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Partner’s cost', min: 90, max: 150, step: 1, value: 110, format: n0 }, upd);
    function upd() {
      const o = 100 * (1 + t.value), part = c.value * (1 + t.value), pick = a => a.reduce((x, y) => y[1] < x[1] - 1e-9 ? y : x), b = pick([['home', 130], ['outsider', o], ['partner', part]]), a = pick([['home', 130], ['outsider', o], ['partner', c.value]]), real = { home: 130, outsider: 100, partner: c.value };
      const d = real[a[0]] - real[b[0]], n = { home: 'domestic firm', outsider: 'outside country', partner: 'partner' };
      f.plot.innerHTML = table(['Supplier', 'Real cost', 'Price before', 'Price after'], [['Domestic firm', '130', '130', '130'], ['Outside country', '100', n0(o), n0(o)], ['Partner', n0(c.value), n0(part), n0(c.value)]], [{ home: 0, outsider: 1, partner: 2 }[a[0]]]);
      f.out.innerHTML = `<span>Supplier: <b>${n[b[0]]} → ${n[a[0]]}</b></span><span><b>${a[0] === b[0] ? 'Nothing changes' : d < 0 ? 'Trade creation' : d > 0 ? 'Trade diversion' : 'Same cost'}</b></span>`;
      explain(f.calc, [
        ['Outsider’s price with tariff:', T`100\cdot(1 + ${F(t.value)}) = ${F(o, 0)}`],
        ['The partner before and after:', T`${c.value}\cdot(1 + ${F(t.value)}) = ${F(part, 0)}\ \rightarrow\ ${c.value}`],
        ['The buyer chooses the cheapest price. The world is better off if the <i>real cost</i> of the chosen supplier has fallen:', T`${F(real[a[0]], 0)} - ${F(real[b[0]], 0)} = ${F(d, 0)}`],
        [a[0] === b[0] ? 'The supplier is the same.' : d < 0 ? 'Production has moved to a cheaper place: this is the gain from the union.' : 'Production has moved to a more expensive place, only because the partner pays no tariff. This is the possible loss.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1econ/trade',
    kicker: 'CFA Level I · Economics · Reading 17',
    title: 'International Trade',
    lead: 'Why would a country buy something that it could make better itself? And if trade is so useful, why do governments keep putting obstacles in its way? In this chapter we calculate the gain from trade, and then, area by area, who wins and who loses when a tariff appears at the border.',
    tex: T`\text{consumers’ loss} = \htmlClass{c-beta}{\text{producers’ gain}} + \htmlClass{c-prem}{\text{tariff revenue}} + \text{deadweight loss}`,
    legend: [['c-beta', 'goes to domestic firms'], ['c-prem', 'goes to the state']],
    story: [
      ['tr-ben', '<path d="M20 20 H88 M78 10 L90 20 L78 30" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M100 46 H32 M42 36 L30 46 L42 56" fill="none" stroke="currentColor" stroke-width="4"/>', 'Gains from trade', 'Comparative advantage'],
      ['tr-restr', '<path d="M16 54 H104" stroke="currentColor" stroke-width="3"/><path d="M60 54 V10" stroke="currentColor" stroke-width="5"/><path d="M60 16 H104" stroke="var(--hero-accent)" stroke-width="7"/>', 'Restrictions', 'Tariff, quota, subsidy'],
      ['tr-cap', '<circle cx="36" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="84" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 8 V56" stroke="var(--hero-accent)" stroke-width="5"/>', 'Capital restrictions', 'Money behind a fence'],
      ['tr-bloc', '<rect x="14" y="42" width="18" height="14" fill="currentColor"/><rect x="36" y="32" width="18" height="24" fill="currentColor"/><rect x="58" y="22" width="18" height="34" fill="currentColor"/><rect x="80" y="10" width="18" height="46" fill="var(--hero-accent)"/>', 'Trading blocs', 'Five steps of integration'],
    ],
    secs: [
      ['tr-theory', 'Theory', 'Theory: why is exchange useful for both sides?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Export and import</b><p>Goods and services sold abroad, and bought from abroad.</p></div>
<div><b>Opportunity cost</b><p>What we have to give up in order to produce one more unit of something.</p></div>
<div><b>Absolute advantage</b><p>The country needs fewer resources for the product.</p></div>
<div><b>Comparative advantage</b><p>The country produces it at a lower opportunity cost. This is what decides on trade.</p></div>
<div><b>Consumer surplus</b><p>The difference between what buyers would have been willing to pay and what they pay.</p></div>
<div><b>Producer surplus</b><p>The difference between the price received and the lowest price at which the seller would have sold.</p></div>
<div><b>Deadweight loss</b><p>Welfare that disappears, because useful exchanges do not take place. Nobody receives it.</p></div>
<div><b>Small country</b><p>Its purchases do not influence the world price. A large country’s do.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>David Ricardo</b> showed in 1817, with the example of English cloth and Portuguese wine, that trade is worthwhile even if one country is better at everything. <b>Heckscher and Ohlin</b> looked for the source of the difference in the available labour and capital. <b>Paul Krugman</b> (Nobel Prize 2008) explained why similar countries trade similar goods with each other: economies of scale and variety. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a lawyer who types quickly</h3>
<p>A lawyer types faster than her secretary. Should she type her own letters? No: an hour of typing costs her an hour of legal work, worth 200 euros. The same hour of the secretary costs 25. The lawyer has an <i>absolute</i> advantage in both jobs, but a <i>comparative</i> one only in law. Countries are the same: everyone should do what they give up the least for.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Labour and capital move between industries.</b> In the long run they do, but a 55-year-old steelworker does not become a programmer in a month. This is where the social cost comes from.</p>
<p><b>2. Winners could compensate losers.</b> The total gain is large enough for it. Whether it really happens is a political question.</p>
<p><b>3. Prices reflect real costs.</b> If the state subsidizes a firm, a low price is not a comparative advantage.</p>
<p><b>4. The country is small.</b> In this case every restriction reduces its welfare. A large country may press down the world price with a tariff and gain, if others do not retaliate.</p>
</div>`],
      ['tr-ben', 'Benefits and costs', 'Benefits and costs of trade', T`
<viz ca>
<div class="box key"><p><b>Rule:</b> the country exports the product for which its opportunity cost is lower. Trade is good for both if the exchange price lies between the two opportunity costs.</p></div>
<div class="compare">
<div><b>Benefits</b><ul><li>specialization by comparative advantage, more total output</li><li>economies of scale: cheaper production in larger series</li><li>greater variety of products</li><li>more competition, weaker domestic monopolies, lower prices, better quality</li><li>more efficient use of resources</li></ul></div>
<div><b>Costs</b><ul><li>jobs and firms lost in industries competing with imports</li><li>lower wages in labour-intensive industries of high-wage countries</li><li>possibly greater inequality of incomes</li><li>higher prices of the exported product for domestic buyers</li></ul></div>
</div>
<p><b>Who wins, who loses?</b> Winners: consumers of the imported good, producers and workers of the exported good. Losers: producers and workers of the imported good, consumers of the exported good. According to most economists the total gain is greater than the loss, above all in the long run, when workers have learned new trades.</p>
<p>Why do Germany and France sell cars <i>to each other</i>? Because buyers want variety: this is monopolistic competition with differentiated products, and not a difference in resources.</p>`],
      ['tr-restr', 'Trade restrictions', 'Trade restrictions: tariffs, quotas, subsidies', T`
<h3>Why do governments restrict trade?</h3>
<table class="t"><tr><th>Argument</th><th>Do economists accept it?</th></tr>
<tr><td><b>Infant industry</b>: time for a young industry to grow up</td><td><b>partly</b>, if it is really temporary</td></tr>
<tr><td><b>National security</b>: we need our own production in a conflict</td><td><b>partly</b></td></tr>
<tr><td>Protection of domestic jobs</td><td>no: jobs are lost in other industries, and prices are higher</td></tr>
<tr><td>Protection of a domestic industry</td><td>no: usually the result of political influence</td></tr>
<tr><td>Other: retaliation, tariff revenue, against foreign subsidies, against <b>dumping</b> (selling below cost)</td><td>debated</td></tr></table>
<h3>The tools</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Tariff</span><p>Tax on imports. The state receives the revenue.</p></div>
<div class="fcard"><span class="flabel">Quota</span><p>Limit on the quantity of imports. Whoever has a licence gains the difference between the domestic and the world price: this is the <b>quota rent</b>.</p></div>
<div class="fcard"><span class="flabel">Voluntary export restraint (VER)</span><p>The <i>exporting</i> country limits itself, usually to avoid something worse. The rent goes to the foreigners.</p></div>
<div class="fcard"><span class="flabel">Export subsidy</span><p>The state pays its exporters.</p></div>
<div class="fcard"><span class="flabel">Minimum domestic content</span><p>A fixed part of the product must be made at home.</p></div>
</div>
<viz tar>
<table class="t"><tr><th></th><th>Tariff</th><th>Import quota</th><th>VER</th><th>Export subsidy</th></tr>
<tr><td>applied by</td><td>importing country</td><td>importing country</td><td>exporting country</td><td>exporting country</td></tr>
<tr><td>domestic price</td><td>rises</td><td>rises</td><td>rises (importer)</td><td>rises (exporter)</td></tr>
<tr><td>domestic consumers</td><td>lose</td><td>lose</td><td>lose</td><td>lose</td></tr>
<tr><td>domestic producers</td><td>gain</td><td>gain</td><td>gain</td><td>gain</td></tr>
<tr><td>government</td><td>collects revenue</td><td>depends on the sale of licences</td><td>nothing</td><td>pays</td></tr>
<tr><td>welfare of a small country</td><td><b>falls</b></td><td><b>falls</b>, more if the rent goes abroad</td><td><b>falls the most</b></td><td><b>falls</b></td></tr></table>
<p class="small">The columns of the tariff, the quota and the VER describe the importing country, the last column describes the exporting country.</p>
<details class="derive"><summary>Why are there exactly two triangles?</summary>
<p>The left triangle is <b>inefficient production</b>: domestic firms make units that cost more than the world price. The right triangle is <b>lost consumption</b>: some buyers would have paid more than the world price, but not as much as the new one, so they do not buy. With linear curves the total is</p>
$$\tfrac12\,t\,(\Delta Q_S + \Delta Q_D)$$
<p>Since both changes are proportional to $t$, the loss grows with the <b>square</b> of the tariff: a tariff twice as high does four times the damage.</p></details>
<viz sub>
<div class="box"><p><b>Large country:</b> if it is an important buyer, its tariff reduces demand on the world market, and the world price falls. A part of the tariff is then paid by foreigners, and national welfare <i>may</i> increase. A large exporter’s subsidy, on the other hand, pushes the world price down, and helps foreign buyers.</p></div>`],
      ['tr-cap', 'Capital restrictions', 'Restrictions on the movement of capital', T`
<div class="tiles"><div class="tile"><b>Ban on foreign investment</b><p>in the country or in certain industries.</p></div><div class="tile"><b>Ban or tax on income from abroad</b><p>for domestic citizens.</p></div><div class="tile"><b>Limits on repatriation</b><p>A foreign company cannot freely take its profit home.</p></div></div>
<div class="compare">
<div><b>Short run: may be useful</b><p>In good times it moderates the inflow of “hot money”, in a panic it slows down its flight. It has helped several developing countries.</p></div>
<div><b>Long run: harmful</b><p>Capital does not get to where it is worth most, and investors avoid a country they may not be able to leave. In general it reduces welfare.</p></div>
</div>
<p>The next chapter describes the aims of such restrictions in detail.</p>`],
      ['tr-bloc', 'Trading blocs', 'Trading blocs: five steps of integration', T`
<p>Each step contains everything in the previous ones, and adds one thing.</p>
<table class="t"><tr><th></th><th>Free trade between members</th><th>Common tariff towards others</th><th>Free movement of labour and capital</th><th>Common institutions and economic policy</th><th>Common currency</th></tr>
<tr><td><b>Free trade area</b></td><td>✓</td><td></td><td></td><td></td><td></td></tr>
<tr><td><b>Customs union</b></td><td>✓</td><td>✓</td><td></td><td></td><td></td></tr>
<tr><td><b>Common market</b></td><td>✓</td><td>✓</td><td>✓</td><td></td><td></td></tr>
<tr><td><b>Economic union</b></td><td>✓</td><td>✓</td><td>✓</td><td>✓</td><td></td></tr>
<tr><td><b>Monetary union</b></td><td>✓</td><td>✓</td><td>✓</td><td>✓</td><td>✓</td></tr></table>
<p>Examples: the North American agreement (NAFTA, since 2020 USMCA) is a free trade area, the European Union an economic union, the euro area a monetary union.</p>
<div class="box"><p><b>Memory aid:</b> <i>goods, tariff, people, policy, money</i>: one is added on each step.</p></div>
<h3>Is every bloc useful?</h3>
<viz bloc>
<div class="compare">
<div><b>Trade creation</b><p>A more expensive domestic producer is replaced by a cheaper partner. Welfare rises.</p></div>
<div><b>Trade diversion</b><p>A cheap outside supplier is replaced by a more expensive partner, only because the partner pays no tariff. Welfare may fall.</p></div>
</div>
<p><b>Why do countries form blocs?</b> Larger market, specialization, competition, closer political relations and more peace. <b>What does it cost?</b> Some industries and workers lose, and the members give up part of their independence, the more the higher the step. In a monetary union there is no national interest rate or exchange rate policy.</p>`],
      ['tr-prac', 'In practice', 'How does an analyst calculate the effect of a new tariff?', T`
<p>A country announces a 25% tariff on imported steel. What does the analyst of a car maker do?</p>
<ol class="steps">
<li><b>Who is affected directly?</b><span class="who">analyst</span><p>Steel is 12% of the cost of a car, 60% of it is imported.</p></li>
<li><b>How much more expensive will it be?</b><span class="who">analyst</span><p>Domestic steel makers also raise their prices, because the competition has become more expensive. So he does not calculate with 60% but with the whole amount: 12% · 25% = 3% higher cost.</p></li>
<li><b>Who pays it?</b><span class="who">analyst</span><p>If the car maker can pass on half of it, its costs rise by 1.5%. With a profit margin of 6% this is a quarter of its profit.</p></li>
<li><b>Second round</b><span class="who">strategist</span><p>Will the trading partner retaliate? If it puts a tariff on cars, exports fall too.</p></li>
<li><b>Who wins?</b><span class="who">portfolio manager</span><p>Domestic steel makers. But their gain depends on a political decision, so the higher profit deserves a lower valuation multiple.</p></li>
</ol>`],
    ],
    viz: { ca: vizCA, tar: vizTar, sub: vizSub, bloc: vizBloc },
    qa: [
      ['Explain comparative advantage with an example.', 'A country has a comparative advantage in a product if it produces it at a lower opportunity cost than the other. In country A a shirt takes 1 hour and a phone 2, in country B 3 and 12 hours. A is better in both (absolute advantage). But a phone costs 2 shirts in A and 4 shirts in B, so A should make phones, and B shirts, where its opportunity cost is a quarter of a phone against half a phone in A. If a phone is exchanged for 3 shirts, both are better off than alone.', ['opportunity cost', 'not absolute advantage', 'specialization', 'price between the two costs']],
      ['Who gains and who loses from free trade?', 'Consumers of imported goods gain through lower prices and more variety. Producers and workers of export industries gain through larger markets. Producers and workers of industries competing with imports lose, and buyers of the exported product at home may pay more. In total the gains exceed the losses, so the winners could compensate the losers. In reality they often do not, and retraining takes time. This is why there is political resistance to trade.', ['importing consumers', 'export industries', 'import-competing industries', 'compensation is possible, not automatic']],
      ['Compare a tariff, an equivalent quota and a voluntary export restraint.', 'All three reduce imports by the same quantity and raise the domestic price equally. Consumers lose, domestic producers gain, and there is a deadweight loss. The difference is who receives the amount between the two prices on the imported quantity. With a tariff it is the government. With a quota it is the holder of the licence, so the government gets it only if it sells the licences. With a voluntary export restraint foreign exporters receive it, so the importing country’s loss is the greatest.', ['same price and quantity', 'tariff revenue', 'quota rent', 'VER: rent goes abroad']],
      ['Why does a tariff in a small country reduce national welfare? Can it be different in a large country?', 'Consumers lose more than producers and the state gain together. The difference is two triangles: goods produced at home more expensively than they could be bought, and purchases that no longer take place. A small country cannot influence the world price, so it always loses. If a large country buys less, the world price may fall, so foreign sellers bear a part of the tariff. If this gain is greater than the two triangles, its welfare grows, provided that others do not retaliate.', ['two triangles', 'small: price given', 'large: terms of trade gain', 'retaliation']],
      ['List the forms of regional trade agreements in order of integration.', '<b>Free trade area</b>: no barriers between members, each has its own tariffs towards others. <b>Customs union</b>: also a common trade policy towards non-members. <b>Common market</b>: also free movement of labour and capital. <b>Economic union</b>: also common institutions and economic policy. <b>Monetary union</b>: also a common currency. The higher the step, the greater the benefit from integration, and the more independence is given up.', ['goods', 'common tariff', 'labour and capital', 'policy', 'currency']],
    ],
    probs: [
      ['Comparative advantage', 'In Gamma a bicycle takes 8 hours and a table 4 hours. In Delta 15 and 5 hours. Who should make what? At what price is it worth trading?', [
        ['Opportunity cost of a bicycle', T`$$\text{Gamma: } \frac84 = 2\ \text{tables}$$$$\text{Delta: } \frac{15}{5} = 3\ \text{tables}$$`],
        ['Specialization', 'Gamma makes bicycles, Delta tables. Gamma is faster at both, but this does not matter.'],
        ['Price range', T`$$2 \lt \text{price of a bicycle} \lt 3\ \text{tables}$$`],
        ['Check at 2.5', 'For one bicycle Gamma gets 2.5 tables instead of 2, and Delta gives 2.5 instead of 3. Both gain half a table.']]],
      ['The effect of a tariff', T`Demand: $Q_D = 800 - 20P$, supply: $Q_S = 20P$. The world price is 10, the tariff 4. Calculate the effects.`, [
        ['Before', T`$$Q_D = 600,\quad Q_S = 200,\quad \text{imports } 400$$`],
        ['After, at a price of 14', T`$$Q_D = 520,\quad Q_S = 280,\quad \text{imports } 240$$`],
        ['Consumers’ loss', T`$$4\cdot\frac{600 + 520}{2} = 2240$$`],
        ['Producers’ gain', T`$$4\cdot\frac{200 + 280}{2} = 960$$`],
        ['Tariff revenue', T`$$4\cdot 240 = 960$$`],
        ['Deadweight loss', T`$$2240 - 960 - 960 = 320$$`]]],
      ['Quota instead of tariff', 'In the previous problem the state introduces a quota of 240 units, and gives the licences to foreign exporters free of charge. How large is the loss of the country now?', [
        ['Price', 'The quantity of imports is the same as with the tariff, so the price is again 14.'],
        ['Quota rent', T`$$4\cdot 240 = 960\ \text{goes to foreigners}$$`],
        ['Loss of the country', T`$$320 + 960 = 1280$$`],
        ['Interpretation', 'Four times as much as with the tariff, although buyers see the same price. The state could avoid this by auctioning the licences.']]],
      ['Trade diversion', 'A product costs 50 from country X, and 58 from country Y. The tariff is 20%. The country forms a customs union with Y. What happens?', [
        ['Before', T`$$X: 60,\quad Y: 69.6\ \Rightarrow\ \text{buys from } X$$`],
        ['After', T`$$X: 60,\quad Y: 58\ \Rightarrow\ \text{buys from } Y$$`],
        ['Budget of the country', T`$$\text{real cost: } 50 \rightarrow 58,\quad \text{lost tariff: } 10$$`],
        ['Interpretation', 'The consumer pays 2 less, but the state collects 10 less. On these units the country is 8 worse off: this is trade diversion.']]],
    ],
    mcq: [
      ['A country has a comparative advantage in a product if:', ['it needs fewer hours for it than others', 'its opportunity cost is lower than that of others', 'its wages are lower'], 1, 'The first is absolute advantage.'],
      ['In country A a chair costs 3 lamps, in country B 5 lamps. With trade:', ['A exports chairs', 'B exports chairs', 'there is no reason to trade'], 0, 'A gives up fewer lamps for a chair.'],
      ['Who most likely loses when a country opens to imports of cheap textiles?', ['Buyers of clothes', 'Domestic textile workers', 'Domestic clothes shops'], 1, 'They compete with the imports.'],
      ['The argument with most support among economists for restricting trade is:', ['protection of jobs', 'national security', 'protection of a domestic industry from competition'], 1, 'Together with the protection of infant industries.'],
      ['With a tariff in a small country, the loss of consumer surplus is:', ['equal to the tariff revenue', 'greater than the gains of producers and the state together', 'less than the gain of producers'], 1, 'The difference is the deadweight loss.'],
      ['Which restriction is imposed by the exporting country?', ['Tariff', 'Import quota', 'Voluntary export restraint'], 2, 'The other two are imposed by the importing country.'],
      ['A quota is worse for the importing country than an equivalent tariff if:', ['licences are given to foreigners free of charge', 'licences are auctioned', 'the domestic price rises'], 0, 'Then the quota rent goes abroad.'],
      ['An export subsidy in a small country:', ['lowers the domestic price', 'raises the domestic price', 'has no effect on the domestic price'], 1, 'Producers sell at home only for the same amount: world price + subsidy.'],
      ['The members abolish barriers between them, and apply the same tariffs to others, but workers cannot move freely. This is:', ['a free trade area', 'a customs union', 'a common market'], 1, 'The free movement of labour and capital would make it a common market.'],
      ['What does an economic union have that a common market does not?', ['A common currency', 'Common institutions and coordinated economic policy', 'Free movement of labour'], 1, 'The common currency comes only in a monetary union.'],
      ['Because of a customs union a country buys from a more expensive member instead of a cheaper outsider. This is:', ['trade creation', 'trade diversion', 'dumping'], 1, 'It may reduce the welfare of the country.'],
      ['Restrictions on capital flows are generally thought to:', ['reduce economic welfare in the long run', 'have no costs', 'increase the efficiency of investment'], 0, 'In the short run, however, they may protect against sudden inflows and outflows.'],
    ],
    sum: {
      formTitle: 'What do we have to calculate?',
      formulas: [
        ['opportunity cost of A', T`$\dfrac{\text{hours for A}}{\text{hours for B}}$`, 'expressed in units of B'],
        ['loss of consumers', T`$t\cdot\dfrac{Q_{D1}+Q_{D2}}{2}$`, 'area of a trapezium'],
        ['gain of producers', T`$t\cdot\dfrac{Q_{S1}+Q_{S2}}{2}$`, 'supply, not demand'],
        ['tariff revenue or quota rent', T`$t\,(Q_{D2}-Q_{S2})$`, 'on the <i>new</i> imports'],
        ['deadweight loss', T`$\tfrac12 t(\Delta Q_S+\Delta Q_D)$`, 'two triangles'],
      ],
      mistakes: [['Deciding by absolute advantage.', 'Compare opportunity costs.'], ['Calculating the revenue on the old imports.', 'Only the quantity imported after the tariff pays it.'], ['“A quota and a tariff always cause the same loss.”', 'Only if the state collects the quota rent.'], ['Mixing up a customs union and a common market.', 'In a common market labour and capital are also free.'], ['“An export subsidy makes the product cheaper at home.”', 'It makes it more expensive at home.']],
      terms: [['comparative advantage', 'lower opportunity cost'], ['quota rent', 'gain of the licence holder from the price difference'], ['voluntary export restraint', 'the exporter limits itself'], ['deadweight loss', 'welfare that nobody receives'], ['dumping', 'exporting below cost'], ['infant industry', 'young industry that asks for temporary protection'], ['trade creation and diversion', 'move to a cheaper, or to a more expensive source'], ['repatriation', 'taking profits home']],
      goals: [['Describe the benefits and costs of international trade', '<a href="#tr-ben">Part 1</a>, T1, T2, P1'], ['Compare trade restrictions and their economic implications', '<a href="#tr-restr">Parts 2 and 3</a>, T3, T4, P2, P3'], ['Explain the motives and advantages of trading blocs, common markets and economic unions', '<a href="#tr-bloc">Part 4</a>, T5, P4']],
      note: '<b>Which year is your exam?</b> The economics readings of Level I are the same in 2026 and 2027.',
    },
    defs: { QD: ['Quantity demanded', 'How much buyers want at the given price.'], QS: ['Quantity supplied', 'How much domestic producers want to sell at the given price.'], t: ['Tariff', 'The tax on one imported unit.'], dQS: ['Change in domestic supply', 'How much more domestic producers make because of the higher price.'], dQD: ['Change in demand', 'How much less buyers buy because of the higher price.'] },
    symbols: [['Q_{D1}', 'QD'], ['Q_{D2}', 'QD'], ['Q_{S1}', 'QS'], ['Q_{S2}', 'QS'], ['Q_D', 'QD'], ['Q_S', 'QS'], [T`\Delta Q_S`, 'dQS'], [T`\Delta Q_D`, 'dQD']],
    terms: [['opportunity cost', 'What we give up to produce one more unit.'], ['comparative advantage', 'Production at a lower opportunity cost than others.'], ['economies of scale', 'The average cost falls as output grows.'], ['quota rent', 'The gain from the difference between the domestic and world price on imported units.'], ['deadweight loss', 'Lost welfare that goes to nobody.'], ['monopolistic competition', 'Many firms with similar but not identical products.'], ['hot money', 'Short-term capital that moves quickly between countries.'], ['world price', 'The price on the international market.'], ['consumer surplus', 'What buyers would have paid minus what they pay.'], ['valuation multiple', 'Price divided by a figure such as earnings.']],
  });
})();
