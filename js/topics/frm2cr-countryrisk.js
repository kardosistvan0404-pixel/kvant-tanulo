/* FRM Part II · Credit Risk · Country Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizDyn(root) {
    const f = frame(root, 'Path of public debt', 'Debt in percent of GDP over twenty years.');
    const d = slider(f.ctr, { label: 'Debt today', min: 0.1, max: 2.5, step: 0.05, value: 0.8, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate on debt', min: 0, max: 0.15, step: 0.005, value: 0.07, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Nominal growth', min: -0.05, max: 0.12, step: 0.005, value: 0.04, format: h1 }, upd);
    const b = slider(f.ctr, { label: 'Primary balance (before interest)', min: -0.06, max: 0.08, step: 0.005, value: -0.02, format: h1 }, upd);
    const x = slider(f.ctr, { label: 'Share of debt in foreign currency', min: 0, max: 1, step: 0.05, value: 0, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Fall of the currency in year 3', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const P0 = [[0, d.value]]; let y = d.value; for (let t = 1; t <= 20; t++) { if (t === 3) y *= 1 + x.value * (1 / (1 - v.value) - 1); y = Math.max(0, y * (1 + r.value) / (1 + g.value) - b.value); P0.push([t, y]); } const st = (r.value - g.value) / (1 + g.value) * d.value, mx = Math.min(4, Math.max(...P0.map(p => p[1]), 1));
      draw(f.plot, { height: 200, x: { domain: [0, 20], label: 'Years', format: n0 }, y: { domain: [0, mx * 1.05], label: 'Debt / GDP', format: p0 }, series: [{ type: 'line', data: P0.filter(p => p[1] <= mx * 1.05), color: C2, width: 3 }, { type: 'hline', value: d.value, color: MUTED }] });
      f.out.innerHTML = `<span>After 5 years: <b>${p1(P0[5][1])}</b></span><span>Balance that keeps debt stable: <b>${h1(st)}</b> of GDP</span><span>Adjustment necessary: <b>${h1(st - b.value)}</b></span>`;
      explain(f.calc, [
        ['Dynamics:', T`d_{t+1} = d_t\,\frac{1+r}{1+g} - pb`],
        ['Stable with:', T`pb^* = \frac{r-g}{1+g}\,d = \frac{${F(r.value - g.value, 3)}}{${F(1 + g.value, 3)}}\cdot ${F(d.value, 2)} = ${P(st, 1)}`],
        ['Self-fulfilling: if the market becomes afraid, r rises and debt really grows. Foreign currency debt jumps in addition with devaluation.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Will or can? A state’s calculation', 'Costs in percent of GDP (illustration).');
    const s = slider(f.ctr, { label: 'Debt service per year', min: 0, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Loss of output after a default', min: 0, max: 0.1, step: 0.005, value: 0.015, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Share of debt held by domestic banks', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Exclusion from the market, trade costs', min: 0, max: 0.08, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const bk = b.value * 0.06, C = c.value + m.value + bk, w = Math.max(s.value, C, 0.01);
      f.plot.innerHTML = bars([{ label: 'Burden of paying', off: 0, w: 100 * s.value / w, color: C2, text: p1(s.value) }, { label: 'Lost output', off: 0, w: 100 * c.value / w, color: C1, text: p1(c.value) }, { label: 'Market, trade', off: 100 * c.value / w, w: 100 * m.value / w, color: C4, text: p1(m.value) }, { label: 'Banking crisis', off: 100 * (c.value + m.value) / w, w: 100 * bk / w, color: C2, text: p1(bk) }]);
      f.out.innerHTML = `<span>Paying costs <b>${p1(s.value)}</b>, defaulting <b>${p1(C)}</b></span><span>${s.value > C ? '<b>Default becomes tempting</b>' : 'Paying is cheaper'}</span>`;
      explain(f.calc, [['No court can enforce payment by a state. Default is thus partly a decision: that is why two countries with the same debt ratio may have entirely different risks.', T`${F(c.value * 100, 1)} + ${F(m.value * 100, 1)} + ${F(bk * 100, 1)} = ${F(C * 100, 1)}`]]);
    }
    upd();
  }

  function vizMea(root) {
    const f = frame(root, 'What does the market say?', 'Default probability from the spread.');
    const y = slider(f.ctr, { label: 'Yield of the country’s dollar bond', min: 0.02, max: 0.2, step: 0.001, value: 0.073, format: p1 }, upd);
    const u = slider(f.ctr, { label: 'Yield of US bonds', min: 0, max: 0.06, step: 0.001, value: 0.043, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'CDS of the country (bp)', min: 10, max: 2000, step: 5, value: 330, format: n0 }, upd);
    const cu = slider(f.ctr, { label: 'CDS of the US (bp)', min: 0, max: 100, step: 5, value: 45, format: n0 }, upd);
    const R = slider(f.ctr, { label: 'Recovery', min: 0, max: 0.8, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const s = Math.max(0, y.value - u.value), n = Math.max(0, c.value - cu.value) / 1e4, l = s / (1 - R.value), X = linspace(0, 10, 40), l2 = n / (1 - R.value);
      draw(f.plot, { height: 180, x: { domain: [0, 10], label: 'Years', format: n0 }, y: { domain: [0, Math.min(1, Math.max(1 - Math.exp(-10 * Math.max(l, l2)), 0.05) * 1.1)], label: 'Cumulative default probability', format: p0 }, legend: [{ label: 'from the bond', color: C1 }, { label: 'from the CDS (net)', color: C4 }], series: [{ type: 'line', data: X.map(t => [t, 1 - Math.exp(-l * t)]), color: C1, width: 3 }, { type: 'line', data: X.map(t => [t, 1 - Math.exp(-l2 * t)]), color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Bond spread: <b>${p2(s)}</b></span><span>CDS net: <b>${p2(n)}</b></span><span>Default within 5 years: <b>${p1(1 - Math.exp(-5 * l))}</b></span>`;
      explain(f.calc, [
        ['Annual intensity:', T`\frac{${F(s, 4)}}{1 - ${F(R.value, 2)}} = ${P(l, 2)}`],
        ['Five years:', T`1 - e^{-5\cdot ${F(l, 4)}} = ${P(1 - Math.exp(-5 * l), 1)}`],
        ['This is a risk-neutral probability: the actual one is lower. The comparison requires bonds in the same currency.', null],
      ]);
    }
    upd();
  }

  function vizCrp(root) {
    const f = frame(root, 'Country risk premium and cost of equity', 'Three ways of including it.');
    const s = slider(f.ctr, { label: 'Default spread of the country', min: 0, max: 0.12, step: 0.001, value: 0.028, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Volatility of shares there', min: 0.1, max: 0.5, step: 0.005, value: 0.2, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Volatility of bonds there', min: 0.05, max: 0.4, step: 0.005, value: 0.125, format: p1 }, upd);
    const be = slider(f.ctr, { label: 'Beta of the company', min: 0, max: 2.5, step: 0.05, value: 1.2, format: n2 }, upd);
    const l = slider(f.ctr, { label: 'λ: dependence on the country', min: 0, max: 2, step: 0.05, value: 0.4, format: n2 }, upd);
    function upd() {
      const C = s.value * e.value / b.value, rf = 0.04, M = 0.046, K = [['Everyone equally', rf + be.value * M + C], ['In proportion to beta', rf + be.value * (M + C)], ['Company-specific λ', rf + be.value * M + l.value * C]], m = Math.max(...K.map(k => k[1]));
      f.plot.innerHTML = bars(K.map((k, i) => ({ label: k[0], off: 0, w: 100 * k[1] / m, color: [C1, C4, C2][i], text: p1(k[1]) })));
      f.out.innerHTML = `<span>Country risk premium: <b>${p2(C)}</b></span><span>Difference between methods: <b>${n1(100 * (m - Math.min(...K.map(k => k[1]))))} points</b></span>`;
      explain(f.calc, [
        ['Premium: default spread scaled up to the risk of shares:', T`CRP = ${P(s.value, 1)}\cdot\frac{${P(e.value, 1)}}{${P(b.value, 1)}} = ${P(C, 2)}`],
        ['With λ (risk-free rate 4%, market premium 4.6%):', T`4\% + ${F(be.value, 2)}\cdot 4.6\% + ${F(l.value, 2)}\cdot ${P(C, 2)} = ${P(K[2][1], 1)}`],
        ['An exporter has a small λ. What counts is where the business is done, not where the company is registered.', null],
      ]);
    }
    upd();
  }

  function vizSrc(root) {
    caseLab(root, 'Which source of country risk?', 'Assign the example.', [
      ['A young, fast-growing economy suffers a much deeper recession than old industrial countries.', 0, 'Life cycle', 'Growth countries are more vulnerable in global crises.'],
      ['The new government cancels mining licences of foreign companies.', 1, 'Political risk', 'Expropriation; discontinuous risk with sudden breaks.'],
      ['A lawsuit about a patent takes 14 years.', 2, 'Legal system', 'Slow enforcement devalues property.'],
      ['80% of exports consist of copper.', 3, 'Economic structure', 'Dependence on one commodity.'],
      ['Permits are only available against payments to officials.', 1, 'Political risk (corruption)', 'It works like an additional, unpredictable tax.'],
      ['Elections every four years change tax rates each time.', 1, 'Political risk (continuous)', 'Democracies: frequent small changes; autocracies: rare but large ones.'],
    ], ['Life cycle', 'Political risk', 'Legal system', 'Economic structure']);
  }

  KT.chapter({
    id: 'frm2cr/countryrisk', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · New reading',
    title: 'Country Risk',
    lead: 'Why does an investor demand more for the same power station in Brazil than in Germany, and how much more? The answer starts with the ability of the state to pay its debts and ends with the cost of capital of a company that does business there. In between are politics, history and a surprisingly simple formula.',
    tex: T`CRP = \htmlClass{c-beta}{\text{default spread}}\cdot\htmlClass{c-prem}{\frac{\sigma_{\text{equity}}}{\sigma_{\text{bond}}}}`,
    legend: [['c-beta', 'from rating, bond or CDS'], ['c-prem', 'shares fluctuate more than bonds']],
    story: [
      ['cu-src', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M36 32 H84 M60 8 C44 20 44 44 60 56 M60 8 C76 20 76 44 60 56" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="74" cy="22" r="6" fill="var(--hero-accent)"/>', 'Sources', 'What makes a country risky?'],
      ['cu-his', '<path d="M14 54 V44 M30 54 V26 M46 54 V48 M62 54 V14 M78 54 V40 M94 54 V30 M108 54 V46" stroke="currentColor" stroke-width="8"/><path d="M62 14 V6" stroke="var(--hero-accent)" stroke-width="8"/>', 'Default history', 'It happens in waves'],
      ['cu-crp', '<path d="M12 50 H48 V36 H84 V16 H110" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M12 56 H110" stroke="currentColor" stroke-width="4"/>', 'Risk premiums', 'From spread to share'],
      ['cu-exp', '<rect x="14" y="22" width="30" height="32" fill="currentColor"/><path d="M46 38 H104 M94 28 L106 38 L94 48" stroke="var(--hero-accent)" stroke-width="6" fill="none"/>', 'Exposure', 'Where is the money earned?'],
    ],
    secs: [
      ['cu-theory', '0. Theory', 'States are different debtors', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Country risk</b><p>Additional risk due to the location of business.</p></div>
<div><b>Sovereign default</b><p>A state does not pay as agreed.</p></div>
<div><b>Primary balance</b><p>Public revenue minus spending without interest.</p></div>
<div><b>Default spread</b><p>Additional yield over a safe bond in the same currency.</p></div>
<div><b>ERP</b><p>Equity risk premium of a mature market.</p></div>
<div><b>CRP</b><p>Additional country risk premium.</p></div>
<div><b>λ</b><p>Company’s dependence on the country.</p></div>
<div><b>Expropriation</b><p>The state takes property.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first documented default of a state was in the fourth century BC: ten Greek cities did not repay loans to the temple of Delos. Between 1820 and 1919 there were 81 defaults, 58 of them in Latin America. The method of calculating the premium goes back to Aswath Damodaran of New York University. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: ability and willingness</h3>
<p>With a company a court enforces payment. With a state there is no such court. It compares the burden of paying with the price of default: exclusion from the market, trade disadvantages, bank crisis, political downfall.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The US or Germany is default-free.</b> Therefore their CDS are deducted.</p>
<p><b>2. Country risk cannot be diversified away.</b> If markets were independent, there would be no premium for it. But correlation has risen.</p>
<p><b>3. The ratio of volatilities is stable.</b> It is distorted by illiquid markets.</p>
</div>`],
      ['cu-src', '1. Sources', 'What makes a country risky?', T`
<viz vizSrc>
<h3>What determines sovereign default risk?</h3>
<ul><li>Debt relative to GDP, but also its currency, maturity and holders.</li><li>Promises for pensions and health.</li><li>Level and stability of tax revenue: reliance on one commodity makes it fluctuate.</li><li>Political willingness.</li><li>Support from others, as in the euro area.</li></ul>
<viz vizDyn>`],
      ['cu-his', '2. Default history', 'It happens in waves', T`
<table class="t"><thead><tr><th></th><th>Foreign currency debt</th><th>Debt in own currency</th></tr></thead><tbody>
<tr><td>Can the state print the money?</td><td>no</td><td>in principle yes</td></tr>
<tr><td>Why default nevertheless?</td><td>reserves used up</td><td>gold or currency peg; common currency; inflation would do more harm than default (Russia 1998: about 39 billion dollars in roubles)</td></tr>
</tbody></table>
<h3>Consequences</h3>
<p>GDP lower by 0.5 to 2%, rating one to two notches lower, borrowing 0.5 to 1 point dearer for years, bank crisis, change of government.</p>
<viz vizCap>`],
      ['cu-crp', '3. Risk premiums', 'From spread to share', T`
<table class="t"><thead><tr><th>Measure</th><th>Advantage</th><th>Disadvantage</th></tr></thead><tbody>
<tr><td>Rating</td><td>long history, ordered</td><td>slow; upward bias; agencies move together</td></tr>
<tr><td>Bond spread</td><td>updated continually</td><td>needs a bond in the same currency; noisy</td></tr>
<tr><td>CDS</td><td>no risk-free yield needed; fast</td><td>counterparty risk, liquidity, overreaction</td></tr>
</tbody></table>
<p>Market spreads warn earlier than ratings but give more false alarms.</p>
<viz vizMea>
<viz vizCrp>`],
      ['cu-exp', '4. Exposure', 'Where is the money earned?', T`
<table class="t"><thead><tr><th>Assumption</th><th>Cost of equity</th></tr></thead><tbody>
<tr><td>All companies equally exposed</td><td>r + β · ERP + CRP</td></tr>
<tr><td>Exposure proportional to beta</td><td>r + β · (ERP + CRP)</td></tr>
<tr><td>Company-specific</td><td>r + β · ERP + λ · CRP</td></tr>
</tbody></table>
<p>λ can be estimated from the share of revenue in the country relative to an average company there. A Swiss company with all its factories in an emerging market bears the risk; an Argentine exporter selling in dollars much less.</p>
<deal dealExp>
<p>Introduction to ratings and measures: <a href="#/frm1vrm/country">Country risk (Part I)</a>.</p>`],
      ['cu-prac', 'In practice', 'Cost of capital for a factory abroad', T`
<ol class="steps">
<li><b>Find the rating</b><span class="who">analyst</span><p>Ba2; average spread of this grade 2.7%.</p></li>
<li><b>Compare with the market</b><span class="who">analyst</span><p>Dollar bond 2.8%, CDS net 2.9%.</p></li>
<li><b>Scale</b><span class="who">analyst</span><p>Volatility 20 / 12.5 = 1.6: CRP 4.5%.</p></li>
<li><b>Determine exposure</b><span class="who">project manager</span><p>Factory exports 70%: λ = 0.4.</p></li>
<li><b>Calculate</b><span class="who">analyst</span><p>Cost of equity 11.3% in dollars.</p></li>
<li><b>Convert</b><span class="who">analyst</span><p>Inflation difference 6% for calculations in local currency.</p></li>
<li><b>Test scenarios</b><span class="who">project manager</span><p>Expropriation is a cash flow, not a discount rate matter.</p></li>
<li><b>Insure</b><span class="who">treasurer</span><p>Political risk insurance for 1.1% a year.</p></li>
</ol>`],
    ],
    deals: { dealExp: { w: 740, h: 270, aria: 'Two companies with different dependence on a country', nodes: { L: { x: 370, y: 135, label: 'Country with risk', sub: 'crisis, devaluation', kind: 'bank', w: 170 }, A: { x: 105, y: 65, label: 'Retail chain', sub: 'registered abroad', kind: 'mkt', w: 160 }, B: { x: 105, y: 210, label: 'Copper exporter', sub: 'registered here', kind: 'me', w: 160 }, W: { x: 645, y: 210, label: 'World market', sub: 'pays in dollars', kind: 'mkt', w: 150 } }, edges: [{ from: 'L', to: 'A', label: 'all sales: λ high', color: 'c2' }, { from: 'L', to: 'B', label: 'costs only', color: 'c4' }, { from: 'W', to: 'B', label: 'sales: λ low', color: 'c1' }], caption: 'The foreign retail chain bears more country risk than the domestic exporter, for whom a devaluation even lowers costs.' } },
    viz: { vizSrc, vizDyn, vizCap, vizMea, vizCrp },
    qa: [
      ['What are the sources of country risk?', 'The position in the economic life cycle: growing economies are more vulnerable. Political risk: continuous in democracies, sudden in autocracies, plus corruption, violence, nationalisation. The legal system: protection of property and speed of enforcement. And the economic structure: dependence on one commodity or customer.', ['life cycle', 'politics', 'law', 'structure']],
      ['Why does a state default on debt in its own currency although it can print money?', 'Because the inflation resulting from printing money may cause greater economic and political harm than default; because the currency was tied to gold or another currency; or because it belongs to a currency union and cannot print itself. Russia in 1998 is an example.', ['inflation costs more', 'peg', 'currency union']],
      ['Compare ratings, bond spreads and CDS as measures of sovereign risk.', 'Ratings are stable and have a long history, but react late, are biased upwards and move together. Bond spreads change daily but need a comparable safe bond in the same currency and are noisy. CDS need no benchmark and react fastest, but contain counterparty and liquidity premiums and tend to overreact. Market measures warn earlier with more false alarms.', ['slow and stable', 'same currency', 'fast, noisy']],
      ['Why is the debt-to-GDP ratio insufficient for assessing sovereign risk?', 'It says nothing about currency and maturity of the debt, about creditors, the stability of tax revenue, promises for pensions, growth and interest, or political willingness. Countries have defaulted with ratios below 60% and others live with over 200%. More relevant are debt dynamics: interest minus growth and primary balance.', ['currency, maturity', 'tax revenue', 'r − g']],
      ['How is a country risk premium for equity calculated and used?', 'The default spread is multiplied by the ratio of equity to bond volatility and added to the premium of a mature market. For the company it is either added in full, multiplied by beta, or by a specific λ that reflects how much of its business depends on the country. Location of operations, not of registration, is decisive.', ['spread · σE/σB', 'three approaches', 'location of business']],
    ],
    probs: [
      ['Default probability (3 points)', 'Spread 300 bp, recovery 30%. Annual intensity, probability within five years?', [
        ['Intensity', T`$$0.03/0.7 = 4.29\%$$`],
        ['Five years', T`$$1 - e^{-0.2143} = 19.3\%$$`]]],
      ['Country risk premium (4 points)', 'Default spread 2.8%, volatility of shares 20%, of bonds 12.5%; risk-free 4%, premium 4.6%, beta 1.2, λ 0.4. CRP and cost of equity with the three methods?', [
        ['CRP', T`$$2.8\%\cdot 1.6 = 4.48\%$$`],
        ['Equal', T`$$4 + 5.52 + 4.48 = 14.0\%$$`],
        ['Beta', T`$$4 + 1.2\cdot 9.08 = 14.9\%$$`],
        ['λ', T`$$4 + 5.52 + 1.79 = 11.3\%$$`]]],
      ['Debt path (3 points)', 'Debt 80% of GDP, r = 7%, g = 4%, primary deficit 2%. Debt next year? Primary balance for a stable ratio?', [
        ['Next year', T`$$0.8\cdot\frac{1.07}{1.04} + 0.02 = 84.3\%$$`],
        ['Stable', T`$$\frac{0.03}{1.04}\cdot 80 = 2.3\%\ \text{surplus}$$`],
        ['Adjustment', T`$$4.3\%\ \text{of GDP}$$`]]],
      ['Devaluation (2 points)', 'Debt 60% of GDP, half of it in dollars. The currency loses 40% of its value. New ratio?', [
        ['Ratio', T`$$30 + 30/0.6 = 80\%$$`]]],
      ['CDS net (2 points)', 'CDS of a country 257 bp, US CDS 46 bp; dollar bond 6.38%, US 4.36%. Both spreads?', [
        ['CDS', T`$$211\ \text{bp}$$`],
        ['Bond', T`$$202\ \text{bp}$$`]]],
    ],
    vignette: '<p><b>Case.</b> The Republic of Maranga owes 70% of GDP, of which 60% in dollars, half due within two years. Interest 9%, nominal growth 5%, primary balance zero. Copper makes up 75% of exports. Rating Ba1, unchanged for three years; CDS has risen from 250 to 620 bp in six months. Company Tolva, registered in Zurich, earns all its revenue in Maranga; Cobre SA, registered in Maranga, exports everything.</p>',
    mcq: [
      ['Case: with an unchanged policy the debt ratio next year is about:', ['72.7%', '70.0%', '79.0%', '66.8%'], 0, '70 · 1.09/1.05, without devaluation.'],
      ['Case: the difference between rating and CDS suggests:', ['that the market reacts earlier; the agency might follow', 'that CDS are always wrong', 'that the rating is a forecast of CDS', 'that default is impossible'], 0, 'It may also be a false alarm: use both together.'],
      ['Case: which company has the higher λ?', ['Tolva, since its revenue depends entirely on Maranga', 'Cobre, since it is registered there', 'Both equal', 'Neither has any risk'], 0, 'Cobre earns dollars on the world market.'],
      ['Case: a devaluation of 30% would raise the debt ratio immediately to:', ['88%', '70%', '91%', '100%'], 0, '28 + 42/0.7 = 88.'],
      ['Default of a state differs from corporate default particularly in that:', ['creditors have hardly any means of enforcement', 'it never happens', 'the state is liquidated', 'recovery is always zero'], 0, 'Willingness is therefore as important as ability.'],
      ['The country risk premium for shares is usually higher than the default spread because:', ['shares fluctuate more than bonds', 'shares are guaranteed', 'bonds have no risk', 'the CDS is deducted'], 0, 'It is scaled with the ratio of volatilities.'],
      ['Which consequence is NOT typical of a sovereign default?', ['Permanent abolition of the state’s debt without consequences', 'Lower GDP', 'More expensive borrowing for years', 'Banking crisis'], 0, 'There is always a price, though it is often surprisingly temporary.'],
      ['The debt ratio falls even with a small primary deficit if:', ['growth is sufficiently above the interest rate', 'interest exceeds growth', 'debt is in foreign currency', 'maturity is short'], 0, 'Then the denominator grows faster than the debt.'],
      ['A disadvantage of CDS spreads for measuring sovereign risk is:', ['counterparty risk, low liquidity and overreaction', 'they change only annually', 'they need a risk-free bond in the same currency', 'they exist for all countries'], 0, 'On the other hand they react fastest.'],
      ['With autocracies political risk is typically:', ['rare but large and abrupt', 'continuous and small', 'non-existent', 'fully insurable'], 0, 'In democracies policies change frequently but moderately.'],
      ['Expected expropriation of a factory should be considered:', ['in the expected cash flows', 'only in the beta', 'not at all', 'by using the domestic discount rate'], 0, 'It lowers the expected value; the discount rate covers the risk around it.'],
      ['Assuming that all companies in a country are equally exposed:', ['overstates the cost of capital of exporters', 'is always correct', 'understates the cost of local retailers with λ below 1', 'only affects bonds'], 0, 'They depend less on the domestic economy than the average.'],
    ],
    sum: {
      formulas: [['debt', T`$d\tfrac{1+r}{1+g}-pb$`, ''], ['stable balance', T`$\tfrac{r-g}{1+g}d$`, ''], ['CRP', T`$\text{spread}\cdot\sigma_E/\sigma_B$`, ''], ['cost of equity', T`$r_f+\beta ERP+\lambda CRP$`, '']],
      mistakes: [['Registration determines the risk.', 'Place of business.'], ['Debt/GDP is enough.', 'Currency, maturity, r − g.'], ['Spread between different currencies.', 'Same currency.'], ['Market PD = actual PD.', 'Risk-neutral.']],
      terms: [['notch', 'rating step'], ['reserves', 'foreign currency held by the central bank'], ['mature market', 'developed stock market such as the US'], ['peg', 'fixed exchange rate'], ['political risk insurance', 'covers expropriation, war']],
      goals: [['Sources, debt dynamics', '<a href="#cu-src">Part 1</a>, T1, T4, P3, P4'], ['History, consequences', '<a href="#cu-his">Part 2</a>, T2'], ['Measures, premium', '<a href="#cu-crp">Part 3</a>, T3, P1, P2, P5'], ['Exposure of companies', '<a href="#cu-exp">Part 4</a>, T5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2cr/scoringrating">Credit Scoring and Rating</a>. Next: <a href="#/frm2cr/defaultprob">Estimating Default Probabilities</a>.',
    },
    defs: { CRP: ['Country risk premium', ''], sE: ['Volatility of shares', ''], sB: ['Volatility of bonds', ''], d: ['Debt relative to GDP', ''], r: ['Interest rate on debt', ''], g: ['Nominal growth', ''], pb: ['Primary balance', 'Relative to GDP.'] },
    symbols: [['CRP', 'CRP'], ['d_t', 'd'], ['d', 'd'], ['r', 'r'], ['g', 'g'], ['pb', 'pb']],
    terms: [['devaluation', 'Fall in value of a currency.'], ['beta', 'Sensitivity to the market.'], ['Recovery', 'Share still paid after default.']],
  });
})();
