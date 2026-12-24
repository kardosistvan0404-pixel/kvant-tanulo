/* FRM Part II · Current Issues · Public Debt, Monetary and Fiscal Policy
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizPath(root) {
    const f = frame(root, 'Debt dynamics', 'Debt ratio over 30 years. Interest may react to the level of debt.');
    const d = slider(f.ctr, { label: 'Debt today (share of GDP)', min: 0.2, max: 2, step: 0.05, value: 1.1, format: p0 }, upd), r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.09, step: 0.0025, value: 0.04, format: p2 }, upd), g = slider(f.ctr, { label: 'Growth (nominal)', min: -0.01, max: 0.08, step: 0.0025, value: 0.03, format: h2 }, upd), pb = slider(f.ctr, { label: 'Primary balance', min: -0.06, max: 0.06, step: 0.0025, value: -0.01, format: h2 }, upd), k = slider(f.ctr, { label: 'Interest rises per 10 points of additional debt', min: 0, max: 0.006, step: 0.0005, value: 0, format: p2 }, upd);
    function upd() {
      const run = kk => { let x = d.value; const o = [[0, x]]; for (let t = 1; t <= 30; t++) { const i = r.value + kk * Math.max(0, x - d.value) * 10; x = Math.max(0, x * (1 + i) / (1 + g.value) - pb.value); x = Math.min(x, 6); o.push([t, x]); } return o; }, A = run(k.value), B = run(0), s = (r.value - g.value) / (1 + g.value) * d.value;
      draw(f.plot, { height: 210, x: { domain: [0, 30], label: 'Year', format: n0 }, y: { domain: [0, Math.max(1.5, ...A.map(q => q[1]), d.value) * 1.05], label: 'Debt / GDP', format: p0 }, legend: k.value > 0 ? [{ label: 'with reaction of interest', color: C2 }, { label: 'constant interest', color: C1 }] : undefined, series: [{ type: 'line', data: B, color: C1, width: 3 }].concat(k.value > 0 ? [{ type: 'line', data: A, color: C2, width: 3 }] : []) });
      f.out.innerHTML = `<span>After 10 years <b>${p0(A[10][1])}</b></span><span>Primary balance that stabilises debt today: <b>${h2(s)}</b></span><span>Gap ${h2(pb.value - s)}</span>`;
      explain(f.calc, [['', T`pb^* = \frac{r-g}{1+g}\,d = \frac{${P(r.value - g.value, 2)}}{${F(1 + g.value, 3)}}\cdot ${F(d.value, 2)} = ${P(s, 2)}`], ['Try the last slider: from a certain level debt feeds itself. This is the nonlinearity which averages conceal.', null]]);
    }
    upd();
  }

  function vizMat(root) {
    const f = frame(root, 'How fast does a rate increase reach the budget?', 'Debt 110% of GDP. A part is repriced each year; central bank purchases exchange long bonds for overnight reserves.');
    const s = slider(f.ctr, { label: 'Increase in interest rates', min: -0.02, max: 0.05, step: 0.0025, value: 0.02, format: h2 }, upd), m = slider(f.ctr, { label: 'Average maturity of bonds (years)', min: 2, max: 16, step: 1, value: 8, format: n0 }, upd), q = slider(f.ctr, { label: 'Share held by the central bank', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const D = 1.1, sh = (t, x) => x + (1 - x) * Math.min(1, t / (2 * m.value) * 2 * (1 - t / (4 * m.value))), g = x => linspace(0, 12, 24).map(t => [t, D * s.value * (t <= 0 ? x : sh(Math.min(t, 2 * m.value), x))]), A = g(0), B = g(q.value), Y = Math.max(0.001, ...A.concat(B).map(z => Math.abs(z[1]))) * 1.1, f1 = D * s.value * sh(1, 0), f2 = D * s.value * sh(1, q.value);
      draw(f.plot, { height: 190, x: { domain: [0, 12], label: 'Years after the increase', format: n0 }, y: { domain: s.value < 0 ? [-Y, 0] : [0, Y], label: 'Additional interest / GDP', format: p1 }, legend: [{ label: 'without purchases', color: C1 }, { label: 'state and central bank together', color: C2 }], series: [{ type: 'line', data: A, color: C1, width: 3 }, { type: 'line', data: B, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>After one year: without <b>${h2(f1)}</b>, with purchases <b>${h2(f2)}</b> of GDP</span><span>In the long run ${h2(D * s.value)}</span>`;
      explain(f.calc, [['After one year:', T`110\%\cdot ${P(s.value, 2)}\cdot\bigl(${F(q.value, 2)} + ${F(1 - q.value, 2)}\cdot ${F(sh(1, 0), 3)}\bigr) = ${P(f2, 2)}`], ['Long bonds were exchanged for bank reserves with a daily interest rate. In the consolidated balance sheet of the state maturity has become shorter.', null]]);
    }
    upd();
  }

  function vizReg(root) {
    const f = frame(root, 'Region of stability', 'Combinations of fiscal and monetary policy. Schematic illustration of the idea.');
    const x = slider(f.ctr, { label: 'Fiscal policy (tight ← → loose)', min: -1, max: 1, step: 0.05, value: 0.35, format: s2 }, upd), y = slider(f.ctr, { label: 'Monetary policy (tight ← → loose)', min: -1, max: 1, step: 0.05, value: 0.3, format: s2 }, upd), d = slider(f.ctr, { label: 'Debt (public and private; high = small region)', min: 0.5, max: 2.5, step: 0.1, value: 1.2, format: p0 }, upd);
    function upd() {
      const R0 = 0.95 / Math.sqrt(d.value), rot = Math.PI / 4, E = linspace(0, 2 * Math.PI, 80).map(t => { const a = R0 * 0.62 * Math.cos(t), b = R0 * Math.sin(t); return [a * Math.cos(rot) - b * Math.sin(rot), a * Math.sin(rot) + b * Math.cos(rot)]; }), u = x.value * Math.cos(rot) + y.value * Math.sin(rot), v = -x.value * Math.sin(rot) + y.value * Math.cos(rot), z = Math.sqrt((u / (R0 * 0.62)) ** 2 + (v / R0) ** 2);
      draw(f.plot, { height: 260, x: { domain: [-1.2, 1.2], label: 'Fiscal policy', format: () => '' }, y: { domain: [-1.2, 1.2], label: 'Monetary policy', format: () => '' }, series: [{ type: 'line', data: E, color: C1, width: 3 }, { type: 'points', data: [[x.value, y.value]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>${z < 0.8 ? 'Inside, with a safety margin' : z < 1 ? '<b>Inside, but close to the edge</b>' : '<b>Outside</b>: ' + (u > 0 ? 'both too loose, inflation or credit boom' : 'both too tight, recession and debt burden')}</span>`;
      explain(f.calc, [['The edge cannot be seen beforehand, and it moves: high debt reduces the region. Hence the call of the BIS for safety margins on both sides.', null], ['Until the 1980s one noticed crossing the edge by inflation, later mostly by financial crises, in 2021 again by inflation.', null]]);
    }
    upd();
  }

  function vizDar(root) {
    const f = frame(root, 'Debt at risk', 'Distribution of world public debt in three years (IMF: median 97.5%, 95th percentile about 117% of GDP).');
    const m = slider(f.ctr, { label: 'Median', min: 0.8, max: 1.3, step: 0.005, value: 0.975, format: p1 }, upd), u = slider(f.ctr, { label: 'Upward spread', min: 0.03, max: 0.25, step: 0.005, value: 0.12, format: p1 }, upd), l = slider(f.ctr, { label: 'Downward spread', min: 0.03, max: 0.25, step: 0.005, value: 0.06, format: p1 }, upd);
    function upd() {
      const D = x => Math.exp(-0.5 * ((x - m.value) / (x > m.value ? u.value : l.value)) ** 2) * 2 / ((u.value + l.value) * 2.5066), w = u.value / (u.value + l.value), z = 1 - 0.05 / w / 2, q = m.value + u.value * tInv(Math.max(0.5, z), 1e5);
      draw(f.plot, { height: 190, x: { domain: [0.6, 1.8], label: 'Debt / GDP', format: p0 }, y: { domain: [0, D(m.value) * 1.1], label: 'Density', format: () => '' }, series: [{ type: 'area', data: linspace(0.6, 1.8, 160).map(x => [x, D(x)]), color: C1 }, { type: 'vline', value: q, color: C2 }] });
      f.out.innerHTML = `<span>95th percentile <b>${p0(q)}</b></span><span>Distance from the most likely value ${p0(q - m.value)}</span>`;
      explain(f.calc, [['With a symmetric normal distribution the implied standard deviation would be', T`\frac{117-97.5}{1.645} = 11.9\ \text{points of GDP}`], ['VaR for finance ministers. The upward tail is longer: recession, rescue of banks, war raise debt quickly; surprises downward are rare.', null]]);
    }
    upd();
  }

  function vizBas(root) {
    const f = frame(root, 'Basis trade in government bonds', 'Fund buys the bond, sells the future, finances by repo. Capital 100.');
    const b = slider(f.ctr, { label: 'Price difference (basis points of value, a year)', min: 5, max: 60, step: 1, value: 20, format: n0 }, upd), h = slider(f.ctr, { label: 'Haircut in the repo', min: 0.01, max: 0.1, step: 0.005, value: 0.02, format: p1 }, upd), h2x = slider(f.ctr, { label: 'Haircut in the crisis', min: 0.01, max: 0.15, step: 0.005, value: 0.04, format: p1 }, upd), w = slider(f.ctr, { label: 'Basis widens by (basis points of value)', min: 0, max: 200, step: 5, value: 50, format: n0 }, upd);
    function upd() {
      const L = 1 / h.value, A = 100 * L, e = 100 - A * w.value / 1e4, A2 = Math.max(0, e) / h2x.value, S = Math.max(0, A - A2);
      f.plot.innerHTML = table(['', 'Normal', 'Crisis'], [['Bonds', n0(A), `<b>${n0(Math.min(A, A2))}</b>`], ['Equity', '100', n0(Math.max(0, e))], ['Leverage', n0(L), n0(1 / h2x.value)], ['Must sell', '0', `<b>${n0(S)}</b>`]], [3]);
      f.out.innerHTML = `<span>Normal return on capital: <b>${p0(L * b.value / 1e4)}</b></span><span>${e <= 0 ? '<b>Capital lost</b>' : `Loss ${n0(100 - e)}`}</span><span>Sale of ${p0(S / A)} of the holding</span>`;
      explain(f.calc, [['', T`\frac{1}{${P(h.value, 1)}}\cdot ${b.value}\,{\small\text{bp}} = ${P(L * b.value / 1e4, 0)};\quad 100 - ${F(A, 0)}\cdot ${F(w.value / 100, 2)}\% = ${F(e, 0)}`], ['Gross exposures of hedge funds amount to more than 10% of freely traded US government bonds. If all close positions at once, the safest market becomes illiquid, as in March 2020.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2ci/debt', level: 'F2',
    kicker: 'FRM Part II · Current Issues · New reading',
    title: 'Public Debt, Monetary and Fiscal Policy',
    lead: 'For years the state paid almost no interest and one could believe debt had become free. Then rates rose by four or five percentage points, and it turned out that a state with debts of 110% of its output has an interest in its own central bank not doing its job. Two policies share one balance sheet: this chapter calculates what follows from that.',
    tex: T`pb^* = \frac{\htmlClass{c-prem}{r}-\htmlClass{c-beta}{g}}{1+g}\,d`,
    legend: [['c-prem', 'interest rate on public debt'], ['c-beta', 'growth; d: debt ratio, pb*: stabilising primary balance']],
    story: [
      ['de-dyn', '<path d="M12 50 C44 48 72 40 108 8" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M12 50 H108" stroke="currentColor" stroke-width="4" stroke-dasharray="6 5"/>', 'Debt dynamics', 'Interest against growth'],
      ['de-int', '<circle cx="42" cy="32" r="19" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="78" cy="32" r="19" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Interaction', 'Two policies, one balance'],
      ['de-lim', '<ellipse cx="60" cy="32" rx="44" ry="20" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="7 5"/><circle cx="90" cy="24" r="7" fill="var(--hero-accent)"/>', 'Limits', 'An invisible edge'],
      ['de-sta', '<path d="M60 8 V54 M36 54 H84" stroke="currentColor" stroke-width="6"/><path d="M22 18 H98" stroke="currentColor" stroke-width="5"/><path d="M12 38 L22 18 L32 38 Z" fill="currentColor"/><path d="M88 38 L98 18 L108 38 Z" fill="var(--hero-accent)"/>', 'Stability', 'The safest bond wobbles'],
    ],
    secs: [
      ['de-theory', '0. Theory', 'A balance sheet with two heads', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Debt ratio</b><p>Public debt divided by GDP.</p></div>
<div><b>Primary balance</b><p>Revenue minus expenditure without interest.</p></div>
<div><b>r − g</b><p>Interest minus growth: decides on the direction.</p></div>
<div><b>Region of stability</b><p>Combinations of both policies that keep prices and finance stable (BIS).</p></div>
<div><b>Fiscal dominance</b><p>Central bank does not dare to raise rates because of the state.</p></div>
<div><b>Monetary dominance</b><p>Central bank pursues price stability, the budget adapts.</p></div>
<div><b>Quantitative easing (QE)</b><p>Central bank buys bonds with new reserves.</p></div>
<div><b>Debt at risk</b><p>95th percentile of future debt.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Three texts: chapter II of the BIS annual report 2023, the IMF Fiscal Monitor of April 2025, and chapter I of the BIS annual report 2025. The first belonged to the 2026 list, the others are new for 2027; whoever knows one understands the others more quickly. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: neither policy is an engine of growth</h3>
<p>Monetary and fiscal policy can stabilise. If they are used permanently to create growth, they leave the region in which they are effective. Its edge is seen only after crossing.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. r is independent of debt.</b> The convenient assumption; it fails precisely when needed.</p>
<p><b>2. Growth continues.</b> Demography, fragmentation and debt itself reduce it.</p>
<p><b>3. Buyers of government bonds are patient.</b> Increasingly they are leveraged funds.</p>
</div>`],
      ['de-dyn', '1. Debt dynamics', 'Interest against growth', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Dynamics</span>$$d_{t+1}=\frac{1+r}{1+g}\,d_t-pb_{t+1}$$</div>
<div class="fcard"><span class="flabel">Stabilising balance</span>$$pb^*=\frac{r-g}{1+g}\,d$$</div>
</div>
<viz vizPath>
<p>Derivation: debt grows by interest, minus the primary balance; divide by GDP, which grows by g. A rate increase of two points requires about one additional point of balance with debt of 50%, but three with 150%.</p>
<p><b>Is r &lt; g a guarantee?</b> No. Historically it occurs often, but reverses quickly, most readily with high debt. BIS calculation: without adjustment debt of advanced countries would rise above 200% of GDP by 2050.</p>`],
      ['de-int', '2. Interaction', 'Two policies, one balance', T`
<viz vizMat>
<deal dealDe>
<p>Channels in both directions:</p>
<ul>
<li>Monetary → fiscal: interest costs, inflation, value of debt; profits or losses of the central bank;</li>
<li>fiscal → monetary: demand and inflation, risk premium, currency, and with high debt pressure to keep rates low.</li></ul>
<p><b>Debt trap:</b> low interest encourages debt, high debt makes rate increases more expensive, therefore rates remain low.</p>`],
      ['de-lim', '3. Limits', 'An invisible edge', T`
<viz vizReg>
<table class="t"><thead><tr><th>Period</th><th>How one noticed having crossed the edge</th></tr></thead><tbody>
<tr><td>1970s</td><td>inflation</td></tr>
<tr><td>1980s to 2008</td><td>credit booms, financial crises with low inflation</td></tr>
<tr><td>2020 to 2023</td><td>simultaneous loosening, supply shocks: inflation, then bank stress</td></tr>
</tbody></table>
<viz vizDar>
<p>IMF, April 2025: world public debt 95% of GDP, on the way to 100% by 2030. Debt at risk for 2027 is 117%. One standard deviation more geopolitical uncertainty raises debt in the medium term by about 4.5 points of GDP. Advice: gradual, credible, medium-term adjustment; permanent expenditure (defence, pensions) needs a named source.</p>`],
      ['de-sta', '4. Stability', 'The safest bond wobbles', T`
<viz vizBas>
<p><b>BIS 2025:</b> growth weakens, trade policy uncertainty at a record, fragmentation makes supply less elastic and inflation more sensitive. Vulnerabilities:</p>
<ul>
<li>high deficits and interest expenditure;</li>
<li>government bond markets supported by leveraged non-banks;</li>
<li>dollar debt in currency swaps which appears in no balance sheet: <a href="#/frm2lq/dollar">Dollar shortage</a>;</li>
</ul>
<p>Advice: price stability as anchor, sustainable budgets, structural reforms, congruent rules for banks and non-banks.</p>
<h3>Why is this a subject for bank risk managers?</h3>
<p>Government bonds are simultaneously collateral, liquidity reserve and interest rate position. If a state wobbles, all three do. State and banks are connected in a <b>doom loop</b>: euro area 2010 to 2012; British pension funds in 2022; Silicon Valley Bank in 2023 failed with the safest bonds in the world.</p>
<p>Related: <a href="#/frm2cr/countryrisk">Country risk</a>, <a href="#/cfa1econ/fiscal">Fiscal policy</a>, <a href="#/cfa1econ/monetary">Monetary policy</a>, <a href="#/frm2ci/nonbank">Non-banks</a>.</p>`],
      ['de-prac', 'In practice', 'A bank examines its government bonds', T`
<ol class="steps">
<li><b>Holding</b><span class="who">treasury</span><p>Bonds of the home country: 140% of capital.</p></li>
<li><b>Dynamics</b><span class="who">economist</span><p>d = 120%, r − g = 1%, balance −2%: gap 3.2 points.</p></li>
<li><b>Scenario</b><span class="who">risk</span><p>+200 bp, duration 6: −12% of value.</p></li>
<li><b>Accounting</b><span class="who">controller</span><p>Two thirds at amortised cost: loss invisible, but real.</p></li>
<li><b>Liquidity</b><span class="who">treasury</span><p>Haircut rises: usable value falls by 15%.</p></li>
<li><b>Feedback</b><span class="who">risk</span><p>State guarantees customers’ loans too: same risk.</p></li>
<li><b>Limit</b><span class="who">board</span><p>At most 100% of capital, duration 4.</p></li>
<li><b>Monitoring</b><span class="who">risk</span><p>Spread, auctions, share of non-resident holders.</p></li>
</ol>`],
    ],
    deals: { dealDe: { w: 740, h: 270, aria: 'Consolidated balance of state and central bank', nodes: { G: { x: 105, y: 60, label: 'State', sub: 'issues long bonds', kind: 'mkt', w: 160 }, C: { x: 370, y: 60, label: 'Central bank', sub: 'buys bonds', kind: 'bank', w: 140 }, B: { x: 635, y: 60, label: 'Banks', sub: 'hold reserves', kind: 'bank', w: 140 }, T: { x: 370, y: 210, label: 'Taxpayers', sub: 'receive or lack the profit', kind: 'me', w: 190 } }, edges: [{ from: 'G', to: 'C', label: 'fixed interest', color: 'c1' }, { from: 'C', to: 'B', label: 'daily interest', color: 'c2' }, { from: 'C', to: 'T', label: '', color: 'c3' }], caption: 'Taken together, the public sector owes long at fixed rates on the left, and overnight on the right. A rate increase arrives immediately on the right.' } },
    viz: { vizPath, vizMat, vizReg, vizDar, vizBas },
    qa: [
      ['Is debt safe if the interest rate is below growth?', 'No. With r < g the debt ratio may be stable even with a small deficit, but the relation can reverse quickly, and the risk premium rises with debt itself. Safety margins are necessary.', ['effect', 'reversal']],
      ['What is the region of stability?', 'The set of combinations of monetary and fiscal policies with which macroeconomic and financial stability can be maintained and policies are not in lasting tension. Its edges are fuzzy, move with debt and structure, and often become visible only by inflation or financial crisis after crossing.', ['definition', 'moving edge']],
      ['How do central bank bond purchases change public debt?', 'The central bank pays with reserves on which overnight interest is paid. In the consolidated public balance sheet long fixed-rate debt is replaced by short variable debt, so rate increases affect the budget more quickly.', ['reserves', 'shorter maturity']],
      ['Distinguish monetary from fiscal dominance.', 'Under monetary dominance the central bank fixes policy to achieve price stability, and the budget ensures sustainability. Under fiscal dominance debt restricts the central bank: it avoids increases, and inflation finally devalues debt.', ['who adapts', 'inflation']],
      ['Why does leverage in the government bond market matter?', 'Hedge funds buy bonds against futures with repo at very high leverage. In normal times this supports the market; if haircuts or margins rise they must close simultaneously, so that the market which provides collateral and reference rates becomes illiquid. The central bank may have to intervene.', ['basis trade', 'March 2020']],
    ],
    probs: [
      ['Stabilising balance (3 points)', 'r 4%, g 3%, d 110%. pb*? With r 5.5%?', [
        ['4%', T`$$\frac{0.01}{1.03}\cdot 110 = 1.07\%$$`],
        ['5.5%', T`$$2.67\%$$`]]],
      ['Path (3 points)', 'As before with a balance of −1%: ratio after one and two years?', [
        ['Year 1', T`$$110\cdot\frac{1.04}{1.03} + 1 = 112.07\%$$`],
        ['Year 2', T`$$114.16\%$$`],
        ['10 years', '131.6%; with 5.5% interest 151.0%.']]],
      ['Maturity (3 points)', 'Debt 110%, rates +2 points. Additional interest after a year if 20% or 40% of the debt is repriced?', [
        ['20%', T`$$0.44\%$$`],
        ['40%', T`$$0.88\%$$`]]],
      ['Debt at risk (2 points)', 'Median 97.5%, 95th percentile 117%. Implied normal standard deviation? 99th percentile?', [
        ['Deviation', T`$$11.9$$`],
        ['99%', T`$$97.5 + 2.326\cdot 11.9 = 125\%$$`]]],
      ['Basis trade (4 points)', 'Haircut 2%, basis 20 bp. Leverage, return? In the crisis: basis +50 bp, haircut 4%. Equity, sale?', [
        ['Normal', T`$$50;\ 10\%$$`],
        ['Equity', T`$$100 - 5{,}000\cdot 0.5\% = 75$$`],
        ['Sale', T`$$5{,}000 - 75/0.04 = 3{,}125\ (63\%)$$`]]],
    ],
    vignette: '<p><b>Case.</b> Country Alderland: debt 140% of GDP, r 3%, g 4%, primary balance −2%. The central bank holds 35% of government bonds. Inflation has risen to 6%. The finance minister writes: “With r below g we can afford deficits, and higher rates would only harm the budget.” Hedge funds hold 12% of the bonds with leverage of 40. The largest bank holds bonds of 180% of its capital.</p>',
    mcq: [
      ['Case: the stabilising primary balance is:', ['−1.35%: with −2% the ratio rises nevertheless', '+1.35%', '−2%', '0%'], 0, '(−1%/1.04) × 140 = −1.35% of GDP.'],
      ['Case: if r rises to 6% (g 4%), a balance necessary is:', ['+2.7%', '+1.0%', '−2.7%', '+6%'], 0, '(2%/1.04) × 140: a swing of four points.'],
      ['Case: the minister’s request to the central bank is an example of:', ['fiscal dominance', 'monetary dominance', 'QE', 'debt at risk'], 0, 'Price stability gives way to financing the budget.'],
      ['Case: the large holding of the central bank has the effect that:', ['rate increases affect the public sector faster', 'debt becomes free', 'maturity lengthens', 'inflation falls'], 0, 'Reserves bear interest at the policy rate.'],
      ['Case: hedge funds with leverage of 40 are a danger because:', ['higher haircuts force sales of government bonds', 'they pay no taxes', 'they hold too few bonds', 'they lower yields'], 0, 'The market then becomes illiquid, just when the state needs it.'],
      ['Case: the bank’s bond holding creates:', ['a doom loop between state and bank', 'diversification', 'lower interest rate risk', 'no risk since the risk weight is zero'], 0, 'If the state wobbles, capital, liquidity and collateral suffer.'],
      ['Debt at risk is comparable to:', ['value at risk, applied to future public debt', 'credit default swap', 'primary balance', 'GDP growth'], 0, 'It is the 95th percentile of the distribution.'],
      ['The BIS sees monetary and fiscal policy primarily as:', ['tools of stabilisation, not engines of lasting growth', 'substitutes for structural reform', 'independent of each other', 'effective without limits'], 0, 'Overuse leads out of the region of stability.'],
      ['Since the 1980s crossing the edge was shown more often by:', ['financial imbalances and crises', 'deflation', 'trade surpluses', 'gold prices'], 0, 'Inflation remained low while credit boomed.'],
      ['Two points of higher interest at debt of 150% require in the long run about:', ['3 points of GDP additional balance', '2 points', '1 point', '0.3 points'], 0, '0.02 × 150%.'],
      ['The IMF recommends for permanent defence expenditure:', ['a named permanent source of financing', 'only debt', 'printing money', 'postponement'], 0, 'Temporary needs may be financed by debt, permanent ones not.'],
      ['The distribution of future debt is skewed upwards because:', ['recessions, rescues and wars raise debt suddenly', 'growth is always high', 'interest is fixed', 'states like saving'], 0, 'Comparable shocks downwards are missing.'],
    ],
    sum: {
      formulas: [['dynamics', T`$d_{t+1}=\frac{1+r}{1+g}d_t-pb$`, ''], ['stabilising balance', T`$\frac{r-g}{1+g}d$`, ''], ['additional interest', T`$d\cdot\phi\cdot\Delta r$`, 'φ: repriced share'], ['basis trade', T`$\frac{b}{h}$`, 'basis over haircut']],
      mistakes: [['r < g: no problem.', 'Can turn.'], ['QE deletes debt.', 'Shortens it.'], ['Government bond = riskless.', 'Interest, liquidity, state.'], ['Edge is known.', 'Only afterwards.']],
      terms: [['reserves', 'balances of banks at the central bank'], ['consolidated', 'state and central bank together'], ['doom loop', 'state and banks weaken each other'], ['term premium', 'reward for long maturities'], ['fiscal space', 'room before the market reacts']],
      goals: [['Dynamics', '<a href="#de-dyn">Part 1</a>, T1, P1, P2'], ['Interaction', '<a href="#de-int">Part 2</a>, T3, T4, P3'], ['Region of stability, debt at risk', '<a href="#de-lim">Part 3</a>, T2, P4'], ['Vulnerabilities', '<a href="#de-sta">Part 4</a>, T5, P5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2ci/geopolitical">Geopolitical Risk</a>. Next: <a href="#/frm2ci/digital">Digital Assets and Tokenisation</a>.',
    },
    defs: { d: ['Debt relative to GDP', ''], r: ['Average interest rate on debt', ''], g: ['Growth of nominal GDP', ''], p: ['Primary balance relative to GDP (*: stabilising)', ''], f: ['Share of debt repriced within the year', ''], b: ['Annual return of the basis', ''], h: ['Haircut in the repo', ''] },
    symbols: [['pb^*', 'p'], ['pb_{t+1}', 'p'], ['pb', 'p'], ['d_{t+1}', 'd'], ['d_t', 'd'], ['\\Delta r', 'r'], ['\\phi', 'f'], ['d', 'd'], ['r', 'r'], ['g', 'g'], ['b', 'b'], ['h', 'h']],
    terms: [['GDP', 'Yearly output of an economy.'], ['repo', 'Loan against securities.'], ['amortised cost', 'Book value without regard to market prices.']],
  });
})();
