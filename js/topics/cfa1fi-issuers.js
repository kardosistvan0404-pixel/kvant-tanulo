/* CFA Level I · Fixed Income · Readings 61–62: Credit Analysis for Government and Corporate Issuers
   Follows the objectives of the 2026 readings. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, table } = KT.tools;

  function vizSov(root) {
    const f = frame(root, 'Can the state bear its debt?', 'GDP 1,000. Follow what happens to the debt ratio in ten years.');
    const d = slider(f.ctr, { label: 'Debt/GDP today', min: 0.2, max: 2, step: 0.05, value: 0.9, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Average interest on debt', min: 0, max: 0.12, step: 0.0025, value: 0.04, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Nominal growth of GDP', min: -0.03, max: 0.1, step: 0.0025, value: 0.035, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Balance before interest / GDP', min: -0.06, max: 0.06, step: 0.005, value: -0.01, format: p1 }, upd);
    function upd() {
      let x = d.value; const L = [x]; for (let t = 0; t < 10; t++) { x = Math.max(0, x * (1 + r.value) / (1 + g.value) - b.value); L.push(x); }
      const need = d.value * ((1 + r.value) / (1 + g.value) - 1), rev = 0.38, k = 88 / Math.max(...L, 0.1);
      f.plot.innerHTML = bars([0, 2, 4, 6, 8, 10].map(t => ({ label: t ? `Year ${t}` : 'Today', w: L[t] * k, color: L[t] > L[0] ? C2 : C3, text: p0(L[t]) })));
      f.out.innerHTML = `<span>Interest / GDP: <b>${p1(d.value * r.value)}</b></span><span>Interest / revenue: <b>${p1(d.value * r.value / rev)}</b></span><span>${L[10] > L[0] + 0.005 ? 'The debt ratio rises' : L[10] < L[0] - 0.005 ? 'The debt ratio falls' : 'The debt ratio is stable'}</span>`;
      explain(f.calc, [
        ['Interest to GDP, and to revenue (revenue is 38% of GDP):', T`${F(d.value)}\cdot ${P(r.value, 2)} = ${P(d.value * r.value, 2)},\qquad \frac{${P(d.value * r.value, 2)}}{38\%} = ${P(d.value * r.value / rev, 1)}`],
        ['Next year’s debt ratio: debt grows with interest, GDP with growth, and the balance before interest is subtracted.', T`${F(d.value)}\cdot\frac{${F(1 + r.value, 4)}}{${F(1 + g.value, 4)}} - ${FP(b.value, 3)} = ${F(L[1], 3)}`],
        ['The balance before interest with which the ratio would not change:', T`${F(d.value)}\cdot\left(\frac{${F(1 + r.value, 4)}}{${F(1 + g.value, 4)}} - 1\right) = ${P(need, 2)}`],
        [g.value > r.value ? 'Growth is faster than interest: the state can grow out of its debt even with a small deficit.' : 'Interest is higher than growth: without a surplus the debt ratio grows by itself.', null],
      ]);
    }
    upd();
  }

  function vizRat(root) {
    const f = frame(root, 'Credit ratios of a company', 'Revenue 1,000. Change the profitability, the debt and the interest rate.');
    const m = slider(f.ctr, { label: 'EBIT margin', min: 0.02, max: 0.3, step: 0.01, value: 0.14, format: p0 }, upd);
    const D = slider(f.ctr, { label: 'Debt', min: 50, max: 1200, step: 25, value: 450, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Interest rate', min: 0.02, max: 0.12, step: 0.005, value: 0.055, format: p1 }, upd);
    const v = slider(f.ctr, { label: 'Dividend', min: 0, max: 120, step: 5, value: 30, format: n0 }, upd);
    function upd() {
      const E = 1000 * m.value, DA = 60, I = D.value * i.value, NI = (E - I) * 0.75, CFO = NI + DA - 5, RCF = CFO - v.value, ND = D.value - 40, r = [m.value, E / I, D.value / (E + DA), RCF / ND];
      const lim = [[0.15, 0.08], [8, 3], [2, 4], [0.35, 0.12]], good = (k, x) => k === 2 ? (x <= lim[2][0] ? 2 : x <= lim[2][1] ? 1 : 0) : (x >= lim[k][0] ? 2 : x >= lim[k][1] ? 1 : 0), G = r.map((x, k) => good(k, x)), txt = ['weak', 'medium', 'strong'], col = [C2, C4, C3], c = k => `<span style="color:${col[G[k]]};font-weight:600">${txt[G[k]]}</span>`;
      f.plot.innerHTML = table(['Ratio', 'Value', 'Assessment here'], [['EBIT margin (profitability)', p1(r[0]), c(0)], ['EBIT / interest (coverage)', n1(r[1]) + '×', c(1)], ['Debt / EBITDA (leverage)', n1(r[2]) + '×', c(2)], ['RCF / net debt (leverage)', p0(r[3]), c(3)]]);
      const s = G.reduce((a, b) => a + b, 0);
      f.out.innerHTML = `<span>Overall: <b>${s >= 7 ? 'like a good investment-grade issuer' : s >= 4 ? 'around the border' : 'clearly high yield'}</b></span>`;
      explain(f.calc, [
        ['Interest and coverage:', T`${D.value}\cdot ${P(i.value, 1)} = ${F(I, 1)},\qquad \frac{${F(E, 0)}}{${F(I, 1)}} = ${F(r[1], 1)}`],
        ['EBITDA (depreciation and amortization: 60) and leverage:', T`${F(E, 0)} + 60 = ${F(E + DA, 0)},\qquad \frac{${D.value}}{${F(E + DA, 0)}} = ${F(r[2], 1)}`],
        ['Operating cash flow: net income (tax 25%) + depreciation − increase in working capital (5):', T`${F(NI, 1)} + 60 - 5 = ${F(CFO, 1)}`],
        ['Retained cash flow and net debt (cash: 40):', T`\frac{${F(CFO, 1)} - ${v.value}}{${D.value} - 40} = ${P(r[3], 0)}`],
        ['The limits are only for this example. In reality we compare with the industry: a power station can carry more debt than a fashion company.', null],
      ]);
    }
    upd();
  }

  function vizWat(root) {
    const f = frame(root, 'Who gets how much in a bankruptcy?', 'Debts (million): first lien 200, second lien 150, senior unsecured 300, subordinated 150. The collateral belongs to the first two.');
    const c = slider(f.ctr, { label: 'Value of the collateral', min: 0, max: 500, step: 10, value: 280, format: n0 }, upd);
    const o = slider(f.ctr, { label: 'Value of the other assets', min: 0, max: 600, step: 10, value: 160, format: n0 }, upd);
    function upd() {
      const a = Math.min(200, c.value), b = Math.min(150, c.value - a), rest = o.value + c.value - a - b, da = 200 - a, db = 150 - b, claims = da + db + 300, q = Math.min(1, rest / claims), sub = Math.min(150, rest - q * claims), eq = Math.max(0, rest - q * claims - 150);
      const R = [['First lien', 200, a + q * da], ['Second lien', 150, b + q * db], ['Senior unsecured', 300, q * 300], ['Subordinated', 150, sub]];
      f.plot.innerHTML = bars(R.map(([l, d, x], j) => ({ label: `${l} (${d})`, w: 88 * x / d, color: [C3, C3, C1, C2][j], text: `${n0(x)} = ${p0(x / d)}` })));
      f.out.innerHTML = `<span>Left for shareholders: <b>${n0(eq)}</b></span><span>Recovery of senior unsecured: <b>${p0(q)}</b></span>`;
      explain(f.calc, [
        ['First lien is paid first from the collateral, then the second lien:', T`${F(a, 0)}\quad\text{and}\quad ${F(b, 0)}`],
        ['What they do not get from it becomes a senior unsecured claim, equal in rank with the others (pari passu):', T`${F(da, 0)} + ${F(db, 0)} + 300 = ${F(claims, 0)}`],
        ['Remaining assets shared by these claims:', T`\frac{${F(rest, 0)}}{${F(claims, 0)}} = ${P(rest / claims, 0)}${rest > claims ? T`\ \Rightarrow\ 100\%` : ''}`],
        [rest > claims ? 'They are paid in full, so something is left for subordinated debt too.' : 'Subordinated debt and shareholders get nothing, if priority is strictly observed.', rest > claims ? T`${F(rest, 0)} - ${F(claims, 0)} = ${F(rest - claims, 0)}` : null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fi/issuers',
    kicker: 'CFA Level I · Fixed Income · Readings 61–62',
    title: 'Credit Analysis of Governments and Corporations',
    lead: 'A state cannot be taken to court like a company, but it can raise taxes, and may even print money. A company cannot do either, but it can sell a factory. Therefore the two have to be examined with different eyes. This chapter gives a list of questions for both, then examines who gets how much if there is not enough money for everybody.',
    story: [
      ['is-sov', '<path d="M20 26 L60 8 L100 26 Z M28 30 V48 M46 30 V48 M74 30 V48 M92 30 V48 M18 54 H102" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="40" r="7" fill="var(--hero-accent)"/>', 'The state', 'Five plus three factors'],
      ['is-non', '<path d="M10 46 Q60 6 110 46" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M8 48 H112 M34 48 V32 M60 48 V26 M86 48 V32" stroke="currentColor" stroke-width="3"/>', 'Regions, agencies', 'Tax or toll?'],
      ['is-corp', '<path d="M16 56 V28 L38 38 V28 L60 38 V28 L82 38 V12 H104 V56 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M28 48 H92" stroke="var(--hero-accent)" stroke-width="5"/>', 'The company', 'Quality and ratios'],
      ['is-rank', '<path d="M20 12 H100 M28 26 H92 M36 40 H84 M46 54 H74" stroke="currentColor" stroke-width="7"/><path d="M20 12 H100" stroke="var(--hero-accent)" stroke-width="7"/>', 'The queue', 'Who is paid first?'],
    ],
    secs: [
      ['is-theory', 'Theory', 'Theory: ability and willingness', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Sovereign</b><p>A national government as a borrower.</p></div>
<div><b>Sovereign immunity</b><p>A state can hardly be forced by a court to pay.</p></div>
<div><b>General obligation (GO) bond</b><p>Backed by the taxing power of a region or town.</p></div>
<div><b>Revenue bond</b><p>Repaid only from the revenue of a project.</p></div>
<div><b>EBITDA</b><p>Earnings before interest, taxes, depreciation and amortization.</p></div>
<div><b>Net debt</b><p>Debt minus cash.</p></div>
<div><b>Lien</b><p>Legal claim on an asset. First lien: first in the queue.</p></div>
<div><b>Notching</b><p>The rating of a bond is moved up or down from that of the issuer.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>King <b>Philip II</b> of Spain stopped payments to his bankers four times between 1557 and 1596, while ships were bringing silver from America. He had an income, but at the wrong time, and nobody could sue him. The bankers nevertheless lent again and again, because the king needed them in the next war as well. Analysis of sovereign debt has asked two questions ever since: <i>can</i> they pay, and do they <i>want</i> to? <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two borrowers, two logics</h3>
<div class="compare">
<div><b>State</b><p>Source: taxes. Special tool: it can print its own currency. <br>There is no bankruptcy court, therefore <b>willingness</b> matters as much as ability.</p></div>
<div><b>Company</b><p>Source: operating cash flow. <br>The law can force it to pay, therefore <b>ability</b> is decisive, and in the case of failure the <b>order of claims</b>.</p></div>
</div>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The data are true.</b> Greece published wrong deficit figures for years. Transparency is therefore a factor in itself.</p>
<p><b>2. The past tells about the future.</b> Ratios look back. The analyst has to forecast: what will they be in a recession?</p>
<p><b>3. The order of claims is observed.</b> In theory it is absolute. In practice junior creditors, or even shareholders, may get something, so that the procedure ends sooner.</p>
<p><b>4. Ratios are comparable.</b> Only within an industry, and with the same definitions.</p>
</div>`],
      ['is-sov', 'Sovereign', 'Sovereign issuers', T`
<h3>Five qualitative factors</h3>
<table class="t"><tr><th>Factor</th><th>What do we examine?</th></tr>
<tr><td><b>Institutions and policy</b></td><td>rule of law, property rights, reliable data, culture of repayment, peace at home and with neighbours; <b>willingness</b> to pay</td></tr>
<tr><td><b>Fiscal flexibility</b></td><td>can it raise taxes or cut spending, if necessary?</td></tr>
<tr><td><b>Monetary effectiveness</b></td><td>is the central bank independent and credible? If not, it may print money to pay debts, which leads to inflation and a weak currency</td></tr>
<tr><td><b>Economic flexibility</b></td><td>growth, income per capita, on how many legs does the economy stand?</td></tr>
<tr><td><b>External status</b></td><td>is its currency a reserve currency? If so, it can borrow abroad in its own money, and bear a larger deficit. Geopolitical risks</td></tr></table>
<h3>Three quantitative factors</h3>
<table class="t"><tr><th>Factor</th><th>Good sign</th></tr>
<tr><td><b>Fiscal strength</b></td><td>low debt/GDP and debt/revenue; low interest/GDP and interest/revenue</td></tr>
<tr><td><b>Economic growth and stability</b></td><td>high real growth with little fluctuation; large economy; high GDP per capita</td></tr>
<tr><td><b>External stability</b></td><td>large foreign exchange reserves compared with GDP and external debt; little external debt, above all due within 12 months. If exports depend on one commodity, so does creditworthiness</td></tr></table>
<viz sov>`],
      ['is-non', 'Non-sovereign', 'Non-sovereign government issuers', T`
<table class="t"><tr><th>Issuer</th><th>What does it do?</th><th>Rating</th></tr>
<tr><td><b>Agency</b></td><td>public task based on law, for example building of motorways</td><td>close to that of the state, because of implicit support</td></tr>
<tr><td><b>Government sector bank</b></td><td>finances a given goal, for example green projects</td><td>close to that of the state</td></tr>
<tr><td><b>Supranational</b></td><td>founded by several states, for example the World Bank</td><td>depends on the support of its members</td></tr>
<tr><td><b>Regional government</b></td><td>province, county, town (in the USA: municipal bonds)</td><td>on the local economy</td></tr></table>
<deal muni>
<div class="compare">
<div><b>General obligation bond</b><p>Unsecured, but backed by every tax of the issuer. We examine the local economy, employment, tax base, budget. A region cannot print money, and usually has to balance its operating budget.</p></div>
<div><b>Revenue bond</b><p>Only the project pays: airport, bridge, hospital. Usually riskier. We examine it like a company, above all the <b>debt service coverage ratio</b>.</p></div>
</div>
$$DSCR = \frac{\text{revenue} - \text{operating costs}}{\text{interest} + \text{principal due}}$$`],
      ['is-corp', 'Corporate', 'Corporate issuers: quality and numbers', T`
<h3>Qualitative factors</h3>
<table class="t"><tr><th>Factor</th><th>Good for creditors</th><th>Warning sign</th></tr>
<tr><td><b>Business model</b></td><td>stable, predictable cash flow</td><td>it will have to be changed before the bond matures</td></tr>
<tr><td><b>Industry competition</b></td><td>few rivals, no price war</td><td>new technology, new entrants</td></tr>
<tr><td><b>Business risk</b></td><td>revenue and margin rarely surprise</td><td>large customer, one product, regulated price</td></tr>
<tr><td><b>Corporate governance</b></td><td>treats creditors fairly</td><td>earlier buybacks from debt, loose covenants</td></tr>
<tr><td><b>Accounting</b></td><td>cautious</td><td>revenue recognized early, large off-balance-sheet items, everything capitalized, auditor or CFO changed often</td></tr></table>
<h3>Quantitative factors</h3>
<p>We forecast the financial statements: <b>top-down</b> (economy, industry, market share, shocks), <b>bottom-up</b> (prices, volumes, costs, balance sheet), or as a <b>hybrid</b>. Creditworthiness is good if profit is strong and recurring, leverage is low, coverage is high, and liquidity is ample.</p>
<table class="t"><tr><th>Cash measure</th><th>How is it calculated?</th><th>Watch out</th></tr>
<tr><td><b>EBITDA</b></td><td>operating income + depreciation and amortization</td><td>does not subtract capital expenditure and working capital, although these also need money</td></tr>
<tr><td><b>CFO</b></td><td>net income + noncash charges − increase in working capital</td><td>from the cash flow statement</td></tr>
<tr><td><b>FFO</b></td><td>net income + depreciation, amortization, deferred taxes, other noncash items</td><td>like CFO, but without the change of working capital</td></tr>
<tr><td><b>FCF</b></td><td>CFO − capital expenditure + net interest</td><td>what could be paid to investors</td></tr>
<tr><td><b>RCF</b></td><td>operating cash flow (CFO or FFO) − dividends</td><td>retained cash flow</td></tr></table>
<viz rat>
<table class="t"><tr><th>Group</th><th>Ratio</th><th>Better, if</th></tr>
<tr><td>Profitability</td><td>EBIT / revenue</td><td>higher</td></tr>
<tr><td>Coverage</td><td>EBIT / interest expense</td><td>higher</td></tr>
<tr><td>Leverage</td><td>debt / EBITDA</td><td>lower</td></tr>
<tr><td>Leverage</td><td>RCF / net debt</td><td>higher</td></tr></table>`],
      ['is-rank', 'Order of claims', 'Seniority, priority of claims, notching', T`
<viz wat>
<ol class="steps">
<li><b>First lien / first mortgage</b><p>A certain asset or property is pledged.</p></li>
<li><b>Senior secured (second lien)</b></li>
<li><b>Junior secured</b></li>
<li><b>Senior unsecured</b><p>The “ordinary” bond. The issuer’s rating refers to this.</p></li>
<li><b>Senior subordinated</b></li>
<li><b>Subordinated</b></li>
<li><b>Junior subordinated</b><p>Shareholders are still behind it.</p></li>
</ol>
<p>Those in the same class rank <b>pari passu</b>. If the collateral is not enough, the unpaid part of a secured claim joins the senior unsecured ones. The further back in the queue, the lower the recovery and the higher the credit risk.</p>
<div class="box warn"><p><b>Theory and practice:</b> absolute priority is often broken by agreement. Procedures are expensive and slow, customers and employees leave, assets melt away. Therefore senior creditors may give something up to those behind them, just to finish sooner.</p></div>
<h3>Ratings: issuer and issue</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Issuer rating (corporate family rating, CFR)</span><p>For the company as a whole, usually for its senior unsecured debt.</p></div>
<div class="fcard"><span class="flabel">Issue rating (corporate credit rating, CCR)</span><p>For one bond. Seniority, collateral and covenants move it up or down: this is <b>notching</b>.</p></div>
<div class="fcard"><span class="flabel">When is it larger?</span><p>With weak issuers, because there recovery matters more. With AA companies there is often none.</p></div>
</div>
<h3>Structural subordination</h3>
<deal hold>
<p>The bond of the holding company is not subordinated by contract, still its owners have to wait: the money is earned in the subsidiary, and the covenants of the subsidiary may block payments upwards until its own creditors have been satisfied.</p>`],
      ['is-prac', 'In practice', 'How is it done in practice? Two bonds of one company', T`
<p>“Meridian Foods” issues two bonds: a second-lien 5-year one and a subordinated 8-year one. The credit committee of an insurer asks for an opinion.</p>
<ol class="steps">
<li><b>Business</b><span class="who">analyst</span><p>Frozen food, stable demand, but two supermarket chains bring 45% of revenue.</p></li>
<li><b>Numbers</b><p>Revenue 900, EBIT 108, depreciation 42, interest 27, debt 480, cash 60 (million). EBIT margin 12%, coverage 4.0, debt/EBITDA 3.2.</p></li>
<li><b>What if a supermarket leaves?</b><span class="who">stress</span><p>EBITDA falls to 105: debt/EBITDA 4.6, coverage 2.3. It still pays, but breaches a covenant.</p></li>
<li><b>Issuer rating</b><p>BB from the agencies.</p></li>
<li><b>Notching</b><p>Second lien: BB+, one notch higher. Subordinated: B+, two notches lower.</p></li>
<li><b>Recovery</b><span class="who">analyst</span><p>In a bankruptcy 85% for the former, 15% for the latter.</p></li>
<li><b>Decision</b><span class="who">committee</span><p>The rules do not allow anything below BB. The second lien is bought, the subordinated one is not, although it pays 2.4 points more.</p></li>
</ol>`],
    ],
    deals: {
      muni: { w: 720, h: 230, aria: 'General obligation and revenue bonds', nodes: { C: { x: 360, y: 110, label: 'Town', sub: 'issuer', kind: 'me', w: 120 }, G: { x: 105, y: 45, label: 'All taxes', sub: 'residents, companies', kind: 'mkt', w: 160 }, B: { x: 105, y: 175, label: 'Bridge', sub: 'tolls', kind: 'mkt', w: 140 }, X: { x: 615, y: 45, label: 'GO bond', sub: 'taxing power', kind: 'bank', w: 140 }, Y: { x: 615, y: 175, label: 'Revenue bond', sub: 'one project', kind: 'bank', w: 150 } }, edges: [{ from: 'G', to: 'C', label: 'taxes', color: 'c1' }, { from: 'B', to: 'C', label: 'tolls', color: 'c4' }, { from: 'C', to: 'X', label: 'from every tax', color: 'c1' }, { from: 'C', to: 'Y', label: 'only from tolls', color: 'c4' }], caption: 'The same town, two kinds of bonds. If the bridge brings in less than planned, only the owners of the revenue bond are hurt.' },
      hold: { w: 720, h: 270, aria: 'Structural subordination', nodes: { H: { x: 360, y: 45, label: 'Holding company', sub: 'only owns shares', kind: 'me', w: 170 }, S: { x: 360, y: 205, label: 'Subsidiary', sub: 'earns the money', kind: 'bank', w: 150 }, A: { x: 625, y: 45, label: 'Its creditors', sub: 'second in line', kind: 'mkt', w: 140 }, B: { x: 625, y: 205, label: 'Its creditors', sub: 'first in line', kind: 'mkt', w: 140 } }, edges: [{ from: 'S', to: 'H', label: 'dividend, if anything is left', color: 'c4', dash: true }, { from: 'H', to: 'A', label: 'interest', color: 'c4', dash: true }, { from: 'S', to: 'B', label: 'interest', color: 'c3' }], caption: 'The creditors of the subsidiary are paid directly from its cash flow. Those of the holding company get only what flows up afterwards.' },
    },
    viz: { sov: vizSov, rat: vizRat, wat: vizWat },
    qa: [
      ['What qualitative factors matter for a sovereign issuer, and why is willingness to pay among them?', 'The five factors are institutions and policy, fiscal flexibility, monetary effectiveness, economic flexibility and external status. Willingness matters because a state enjoys sovereign immunity: bondholders have hardly any legal means if it simply does not want to pay. So we examine the history of repayment, the rule of law and the transparency of data. With companies this is less important, because courts can enforce payment.', ['five factors', 'sovereign immunity', 'repayment culture', 'contrast with companies']],
      ['Why is a reserve currency an advantage for a sovereign borrower?', 'Because central banks all over the world hold it, so there is lasting demand for bonds in that currency. The state can borrow from foreigners in its own money, thus bears no exchange rate risk, and can finance larger deficits and debts at lower yields. A country without such a currency often has to borrow in dollars or euros, and earn the foreign currency for repayment. If its own currency weakens, its debt burden grows.', ['global demand', 'own-currency debt', 'larger deficits', 'currency risk of others']],
      ['Compare general obligation and revenue bonds.', 'A general obligation bond is unsecured, but is backed by the full taxing power of the regional government, so its quality depends on the local economy, budget and existing debts. A revenue bond is repaid only from the income of a certain project, for example the tolls of a bridge. This is usually riskier, because there is a single source. It is analysed like a company, with the debt service coverage ratio in the centre.', ['taxing power', 'single project', 'risk', 'DSCR']],
      ['Which financial ratios do you use for a corporate borrower, and what do they show?', 'For profitability EBIT margin: how much is left of revenue before interest. For coverage EBIT to interest expense: how many times interest is covered. For leverage debt to EBITDA, which shows roughly in how many years the debt could be repaid, and retained cash flow to net debt, which starts from actual cash after dividends. They have to be compared with their own past, with rivals, and with a forecast for a recession. The weakness of EBITDA is that it ignores capital expenditure and working capital.', ['margin', 'coverage', 'leverage', 'compare and forecast']],
      ['Explain the priority of claims, and why it is not always followed.', 'Secured creditors come first, up to the value of their collateral, then senior unsecured, then subordinated creditors, and finally shareholders. Within a class everybody gets the same percentage. In theory a lower class gets nothing until the higher one is fully satisfied. In practice bankruptcy is expensive and slow, and the value of the company melts away in the meantime. Therefore senior creditors often agree to give something to those behind them in return for a quick settlement.', ['secured first', 'pari passu', 'absolute priority', 'negotiated deviations']],
      ['What is notching, and when is it larger?', 'The rating of a particular bond is moved up or down from the rating of the issuer. The reasons are differences in expected recovery: seniority, collateral, covenants, or structural subordination in a holding company. Notching is larger for weak issuers, because default is a real possibility there, so recovery matters. For highly rated companies the probability of default is so low that bonds often have the same rating.', ['issue vs issuer', 'recovery', 'structural subordination', 'weaker issuers']],
    ],
    probs: [
      ['Comparison of two companies', 'Data (million). Alba: revenue 1,400, EBIT 210, depreciation 70, interest 35, debt 700, cash 100, CFO 190, dividend 40. Bruma: revenue 3,000, EBIT 330, depreciation 150, interest 30, debt 600, cash 200, CFO 350, dividend 150. Which one is more creditworthy?', [
        ['EBIT margin', T`$$\text{Alba } \frac{210}{1400} = 15\%,\qquad \text{Bruma } \frac{330}{3000} = 11\%$$`],
        ['Coverage', T`$$\frac{210}{35} = 6.0,\qquad \frac{330}{30} = 11.0$$`],
        ['Debt / EBITDA', T`$$\frac{700}{280} = 2.5,\qquad \frac{600}{480} = 1.25$$`],
        ['RCF / net debt', T`$$\frac{190 - 40}{700 - 100} = 25\%,\qquad \frac{350 - 150}{600 - 200} = 50\%$$`],
        ['Conclusion', 'Alba is more profitable, but Bruma is better by coverage and both leverage ratios. For a creditor Bruma is the safer one.']]],
      ['Cash measures', 'Net income 80, depreciation 45, deferred taxes 6, increase in working capital 18, capital expenditure 60, net interest expense 22, dividends 30. How much are FFO, CFO, FCF and RCF (from CFO)?', [
        ['FFO', T`$$80 + 45 + 6 = 131$$`],
        ['CFO', T`$$131 - 18 = 113$$`],
        ['FCF', T`$$113 - 60 + 22 = 75$$`],
        ['RCF', T`$$113 - 30 = 83$$`]]],
      ['Bankruptcy', 'First lien 120, senior unsecured 200, subordinated 80 (million). The collateral can be sold for 90, other assets for 115. How much does each get by strict priority?', [
        ['First lien from the collateral', T`$$90,\quad\text{30 is still owed}$$`],
        ['Senior claims on the remainder', T`$$30 + 200 = 230,\qquad \frac{115}{230} = 50\%$$`],
        ['Results', T`$$\text{First lien: } 90 + 15 = 105\ (87.5\%),\quad \text{unsecured: } 100\ (50\%)$$`],
        ['Subordinated', 'Nothing.']]],
      ['Revenue bond', 'The yearly revenue of an airport is 64, its operating costs 25, interest 12, principal due 14 (million). How much is the DSCR, and by how much may revenue fall until it reaches 1?', [
        ['DSCR', T`$$\frac{64 - 25}{12 + 14} = 1.5$$`],
        ['Minimum revenue', T`$$25 + 26 = 51$$`],
        ['Possible fall', T`$$\frac{64 - 51}{64} = 20.3\%$$`]]],
    ],
    mcq: [
      ['For which borrower is willingness to pay a separate factor of analysis?', ['A sovereign state', 'A listed company', 'An airport'], 0, 'Because of sovereign immunity.'],
      ['Which sovereign factor is improved by an independent central bank?', ['Fiscal strength', 'Monetary effectiveness', 'External stability'], 1, 'It will not print money for debts.'],
      ['A sign of external stability is:', ['large foreign exchange reserves to external debt', 'high debt to GDP', 'large external debt due within 12 months'], 0, 'It can pay foreign creditors.'],
      ['The rating of a state-supported agency is typically:', ['much lower than that of the state', 'close to that of the state', 'higher than that of the state'], 1, 'Because of implicit support.'],
      ['Compared with a GO bond of the same town, a revenue bond is usually:', ['less risky', 'riskier', 'equally risky'], 1, 'A single source of repayment.'],
      ['EBIT 90, depreciation 30, debt 360. Debt/EBITDA:', ['3.0', '4.0', '12.0'], 0, '360/120.'],
      ['Which cash measure excludes changes in working capital?', ['CFO', 'FFO', 'FCF'], 1, 'This is its difference from CFO.'],
      ['The best sign for creditors is:', ['falling interest coverage', 'rising RCF / net debt', 'rising debt / EBITDA'], 1, 'More cash compared with debt.'],
      ['Warning sign in accounting policy:', ['immediate expensing of costs', 'early recognition of revenue', 'the auditor has not changed for years'], 1, 'It is aggressive.'],
      ['The collateral covers only 70% of a secured claim. The remaining 30%:', ['is lost', 'ranks with senior unsecured claims', 'ranks with subordinated claims'], 1, 'Pari passu with them.'],
      ['Notching is the most significant for:', ['AAA issuers', 'A issuers', 'B issuers'], 2, 'Recovery matters more if default is likely.'],
      ['A holding company’s bond is effectively behind the debt of its subsidiary. This is:', ['structural subordination', 'cross-default', 'overcollateralization'], 0, 'Cash is earned lower down.'],
    ],
    sum: {
      formulas: [
        ['profitability', T`$\text{EBIT}/\text{revenue}$`, ''],
        ['coverage', T`$\text{EBIT}/\text{interest expense}$`, ''],
        ['leverage', T`$\text{debt}/\text{EBITDA}$`, 'lower is better'],
        ['leverage from cash flow', T`$\text{RCF}/\text{net debt}$`, 'higher is better'],
        ['FFO, CFO', T`$\text{FFO} = \text{CFO} + \Delta\text{working capital}$`, ''],
        ['RCF', T`$\text{CFO (or FFO)} - \text{dividends}$`, ''],
        ['debt service coverage', T`$DSCR = \dfrac{\text{revenue} - \text{operating costs}}{\text{interest} + \text{principal}}$`, 'revenue bonds'],
      ],
      mistakes: [['Using debt instead of net debt in RCF / net debt.', 'Subtract cash.'], ['Comparing ratios of different industries.', 'With rivals and with its own past.'], ['Thinking EBITDA is cash.', 'Capital expenditure and working capital are missing from it.'], ['Giving nothing to a secured creditor beyond the collateral.', 'The remainder is a senior unsecured claim.'], ['Treating every government bond as riskless.', 'Willingness, currency, project: it depends.']],
      terms: [['sovereign immunity', 'a state can hardly be sued'], ['GO / revenue bond', 'taxes / one project'], ['net debt', 'debt minus cash'], ['pari passu', 'equal rank'], ['CFR / CCR', 'issuer / issue rating'], ['notching', 'difference between the two'], ['structural subordination', 'behind the creditors of the subsidiary']],
      goals: [['Sovereign and non-sovereign issuers', '<a href="#is-sov">Part 1</a>, <a href="#is-non">Part 2</a>, T1, T2, T3, P4'], ['Qualitative and quantitative factors of corporate borrowers', '<a href="#is-corp">Part 3</a>, T4'], ['Financial ratios in credit analysis', '<a href="#is-corp">Part 3</a>, P1, P2'], ['Seniority, secured and unsecured debt, priority of claims, ratings', '<a href="#is-rank">Part 4</a>, T5, T6, P3']],
      note: '<b>Which year is your exam?</b> The Fixed Income readings are the same in 2026 and 2027.',
    },
    defs: { DSCR: ['Debt service coverage ratio', 'How many times the revenue covers interest and principal due.'], EBIT: ['Earnings before interest and taxes', ''], EBITDA: ['Earnings before interest, taxes, depreciation and amortization', ''], RCF: ['Retained cash flow', 'Operating cash flow minus dividends.'], FFO: ['Funds from operations', 'Without changes in working capital.'], CFO: ['Cash flow from operating activities', ''] },
    symbols: [['DSCR', 'DSCR'], [T`\text{EBITDA}`, 'EBITDA'], [T`\text{EBIT}`, 'EBIT'], [T`\text{RCF}`, 'RCF'], [T`\text{FFO}`, 'FFO'], [T`\text{CFO}`, 'CFO']],
    terms: [['property rights', 'The state protects what belongs to someone.'], ['foreign exchange reserves', 'Foreign currency held by the central bank.'], ['capitalized', 'Recorded as an asset instead of an expense.'], ['CFO changed', ''], ['off-balance-sheet', 'Obligations not shown in the balance sheet.'], ['tax base', 'The incomes and property that can be taxed.'], ['deferred taxes', 'Taxes recorded now, but paid later.'], ['holding company', 'A company that owns other companies.'], ['breaches', 'Does not comply with it.']].filter(t => t[1]),
  });
})();
