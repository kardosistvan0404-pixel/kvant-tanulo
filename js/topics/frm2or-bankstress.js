/* FRM Part II · Operational Risk and Resilience · Stress Testing Banks
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTes(root) {
    caseLab(root, 'Which stress test?', 'SCAP, CCAR, EBA or before 2008?', [
      ['19 US banks, ten had to raise 75 billion; markets regained confidence.', 1, 'SCAP 2009', 'Bank-level results by asset class and a credible backstop from the Treasury.'],
      ['Each trading desk checks a shift of the yield curve by 100 basis points.', 0, 'Before 2008', 'Single shocks, single products, no capital ratio.'],
      ['Annual test in which capital plans including dividends are assessed.', 2, 'CCAR', 'Since 2011; several scenarios, also ones designed by the banks.'],
      ['90 banks in 21 countries; over 3,000 data points for each bank published.', 3, 'EBA 2011', 'Reaction to criticism of the thin disclosure in 2010.'],
      ['Seven of 91 banks fail; a few months later Irish banks that had passed need rescue.', 3, 'EU exercise 2010 (CEBS)', 'Credibility lost.'],
    ], ['Before 2008', 'SCAP', 'CCAR', 'EU (CEBS, EBA)']);
  }

  function vizPat(root) {
    const f = frame(root, 'Capital ratio over nine quarters', 'Own bank: risk-weighted assets 400 billion, CET1 ratio 12%.');
    const l = slider(f.ctr, { label: 'Losses over nine quarters (billion)', min: 0, max: 50, step: 1, value: 28, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Pre-provision revenue (billion)', min: 0, max: 40, step: 1, value: 14, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Dividends (billion)', min: 0, max: 15, step: 0.5, value: 4, format: n1 }, upd);
    const w = slider(f.ctr, { label: 'Change in risk-weighted assets', min: -0.2, max: 0.3, step: 0.01, value: 0.08, format: s0 }, upd);
    const h = slider(f.ctr, { label: 'Hurdle', min: 0.04, max: 0.1, step: 0.005, value: 0.045, format: p1 }, upd);
    const W = [0.03, 0.08, 0.14, 0.18, 0.18, 0.15, 0.11, 0.08, 0.05];
    function upd() {
      let c = 48; const X = [[0, 0.12]]; let cum = 0; W.forEach((q, i) => { cum += q; c += p.value / 9 - l.value * q - d.value / 9; X.push([i + 1, c / (400 * (1 + w.value * (i + 1) / 9))]); }); const m = Math.min(...X.map(x => x[1])), k = X.findIndex(x => x[1] === m), gap = Math.max(0, ...X.map((x, i) => (h.value - x[1]) * 400 * (1 + w.value * i / 9)));
      draw(f.plot, { height: 190, x: { domain: [0, 9], label: 'Quarter', format: n0 }, y: { domain: [Math.min(0, m), Math.max(0.14, ...X.map(x => x[1]))], label: 'CET1 ratio', format: p0 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: [[k, m]], color: C2, r: 6 }, { type: 'hline', value: h.value, color: C2 }] });
      f.out.innerHTML = `<span>Low point: <b>${p1(m)}</b> in quarter ${k}</span><span>${gap > 0 ? `<b>Fails: ${n1(gap)} billion missing</b>` : 'Passes'}</span>`;
      const E = 48 + p.value - l.value - d.value, R = 400 * (1 + w.value); explain(f.calc, [['At the end:', T`\frac{48 + ${p.value} - ${l.value} - ${F(d.value, 1)}}{400\cdot ${F(1 + w.value, 2)}} = \frac{${F(E, 1)}}{${F(R, 0)}} = ${P(E / R, 1)}`], ['The low point decides, not the end. Capital fluctuates through the numerator (losses, income, dividends) and the denominator (new business, higher risk weights).', null]]);
    }
    upd();
  }

  function vizCoh(root) {
    const f = frame(root, 'Coherent scenario?', 'Set the shocks. Do they fit together?');
    const D = [['GDP growth (%)', -8, 4, -4, 0.5, 2, 2], ['Unemployment (percentage points)', -1, 6, 4, 0.5, 0, 1.2], ['House prices (%)', -40, 10, -25, 1, 3, 8], ['Shares (%)', -60, 20, -45, 5, 6, 17], ['Government bond yield (points)', -3, 4, -1.5, 0.1, 0, 0.9], ['Exchange rate of A against B (%)', -30, 30, -10, 1, 0, 8], ['Exchange rate of B against A (%)', -30, 30, 11, 1, 0, 8]], S = D.map(d => slider(f.ctr, { label: d[0], min: d[1], max: d[2], step: d[4], value: d[3], format: v => s1(v) }, upd));
    function upd() {
      const v = S.map(s => s.value), I = []; if (v[0] < -2 && v[1] < 1) I.push('Deep recession without rising unemployment'); if (v[0] < -2 && v[3] > 0) I.push('Recession and rising shares: possible, but needs a story'); if (v[3] < -30 && v[4] > 1.5) I.push('Crash and rising yields: no safe haven. Where does the money flee to? Then define another risk-free asset'); const im = 100 * (1 / (1 + v[5] / 100) - 1); if (Math.abs(im - v[6]) > 2) I.push(`Exchange rates contradict each other: if A falls by ${n0(-v[5])}%, B rises by ${s1(im)}%`); if (v[2] < -15 && v[0] > 1) I.push('House price crash during a boom');
      const z = v.slice(0, 5).map((x, i) => (x - D[i][5]) / D[i][6]);
      f.plot.innerHTML = bars(z.map((x, i) => ({ label: D[i][0], off: x < 0 ? Math.max(0, 50 + 8 * x) : 50, w: Math.min(50, 8 * Math.abs(x)), color: Math.abs(x) > 3 ? C2 : C1, text: `${s1(x)} σ` })));
      f.out.innerHTML = I.length ? I.map(x => `<span><b>${x}</b></span>`).join('') : '<span><b>No contradiction found</b></span>';
      explain(f.calc, [['Each factor alone in standard deviations (own rough values) says little about the probability of all together. With more than 70 risk factors, as in the EBA test of 2011, coherence is the real difficulty. Historical episodes are coherent by construction but do not contain the next crisis.', null]]);
    }
    upd();
  }

  function vizGeo(root) {
    const f = frame(root, 'One scenario, different banks', 'National unemployment rises to the value set. Regional rates differ.');
    const u = slider(f.ctr, { label: 'National unemployment in the scenario', min: 0.05, max: 0.15, step: 0.005, value: 0.1, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Share of bank B in the region hit hardest', min: 0, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Dispersion between regions', min: 0, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    function upd() {
      const hi = u.value * (1 + g.value), lo = u.value * (1 - g.value), L = x => 0.004 * Math.exp(22 * x), A = 0.5 * L(hi) + 0.5 * L(lo), B = s.value * L(hi) + (1 - s.value) * L(lo), N = L(u.value), m = Math.max(A, B, N);
      f.plot.innerHTML = bars([{ label: 'Calculated with the national rate', off: 0, w: 100 * N / m, color: MUTED, text: p1(N) }, { label: 'Bank A: spread evenly', off: 0, w: 100 * A / m, color: C1, text: p1(A) }, { label: 'Bank B: concentrated', off: 0, w: 100 * B / m, color: C2, text: p1(B) }]);
      f.out.innerHTML = `<span>National average underestimates bank B by <b>${n1((B - N) * 100)} percentage points</b></span>`;
      explain(f.calc, [['Loss rates grow more than proportionately with unemployment (own function):', T`0.004\,e^{22u}:\quad u = ${P(hi, 1)} \Rightarrow ${P(L(hi), 1)},\quad u = ${P(lo, 1)} \Rightarrow ${P(L(lo), 1)}`], ['In 2011 the rate was 3.3% in North Dakota and 12.9% in Nevada. Macro factors must be translated into regional and product factors.', null]]);
    }
    upd();
  }

  function vizCov(root) {
    const f = frame(root, 'Do profits cover losses?', 'Income under stress is harder to estimate than losses.');
    const l = slider(f.ctr, { label: 'Projected losses', min: 10, max: 200, step: 5, value: 100, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Net interest income', min: 0, max: 100, step: 1, value: 50, format: n0 }, upd);
    const o = slider(f.ctr, { label: 'Fees and trading', min: -40, max: 100, step: 1, value: 40, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Costs', min: 0, max: 100, step: 1, value: 32, format: n0 }, upd);
    function upd() {
      const p = n.value + o.value - c.value, q = p / l.value, m = Math.max(l.value, p, 1);
      f.plot.innerHTML = bars([{ label: 'Losses', off: 0, w: 100 * l.value / m, color: C2, text: n0(l.value) }, { label: 'Pre-provision profit', off: 0, w: Math.max(0, 100 * p / m), color: C1, text: n0(p) }]);
      f.out.innerHTML = `<span>Coverage: <b>${p0(q)}</b></span><span>To be covered by capital: <b>${n0(Math.max(0, l.value - p))}</b></span>`;
      explain(f.calc, [['', T`\frac{${n.value} + ${FP(o.value, 0)} - ${c.value}}{${l.value}} = ${P(q, 0)}`], ['Median of the banks: 58% in SCAP 2009, 63% in CCAR 2012, 66% in the EBA test 2011. In some European banks projected profits exceeded losses: a sign of optimistic assumptions rather than of strength.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/bankstress', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 17',
    title: 'Stress Testing Banks',
    lead: 'In spring 2009 nobody believed the balance sheets of American banks any more. All that had failed had been “well capitalised” shortly before. So the supervisors did something new: they calculated in public how much each large bank would lose in a deep recession, and the state promised to fill the holes. Bank shares rose. Two years later Europe tried the same and failed. The difference teaches how stress testing works.',
    tex: T`k_{t} = \frac{C_{t-1} + \htmlClass{c-beta}{PPNR_t} - \htmlClass{c-prem}{L_t} - D_t}{RWA_t}`,
    legend: [['c-beta', 'income before provisions'], ['c-prem', 'losses in the scenario']],
    story: [
      ['bs-his', '<path d="M12 14 L36 18 L52 52 L66 46 L82 28 L108 18" fill="none" stroke="currentColor" stroke-width="6"/><path d="M52 8 V58" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="6 4"/>', 'Before and after 2008', 'From sensitivity to capital'],
      ['bs-sce', '<path d="M24 46 A14 14 0 0 1 28 20 A20 20 0 0 1 66 14 A15 15 0 0 1 92 42 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M58 38 L48 52 H62 L54 62" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Scenarios', 'How bad, how long, consistent?'],
      ['bs-los', '<path d="M60 10 V54 M26 18 H94" stroke="currentColor" stroke-width="5"/><path d="M12 40 H40 L26 18 Z" fill="var(--hero-accent)"/><path d="M80 34 H108 L94 18 Z" fill="none" stroke="currentColor" stroke-width="4"/>', 'Losses and revenues', 'Two sides, one unknown'],
      ['bs-dis', '<path d="M12 32 C32 8 88 8 108 32 C88 56 32 56 12 32 Z" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/>', 'Disclosure', 'How much should one reveal?'],
    ],
    secs: [
      ['bs-theory', '0. Theory', 'Three kinds of capital', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Three capitals</b><p>That which one has, that which one needs, and that which the supervisor believes one needs.</p></div>
<div><b>Microprudential</b><p>Soundness of the single bank.</p></div>
<div><b>Macroprudential</b><p>Soundness of the system.</p></div>
<div><b>Post-stress hurdle</b><p>Capital ratio that must still exist after the stress.</p></div>
<div><b>PPNR</b><p>Pre-provision net revenue: income less costs before loan losses.</p></div>
<div><b>Coherence</b><p>All risk factors of a scenario fit together.</p></div>
<div><b>Backstop</b><p>Assured source of capital if the market does not provide it.</p></div>
<div><b>Static balance sheet</b><p>Simplification: size and composition do not change.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Bridges used to be tested by sending loaded wagons over them, with the engineer standing underneath according to legend. In bank supervision the word became common in the 1990s for trading books. Whether the engineer would still stand underneath was tested only in 2009. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: size the hole and fill it</h3>
<p>A successful test in a crisis needs two things: a credible estimate of missing capital and a credible way of raising it. Without the first nobody believes the numbers, without the second they cause panic.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The scenario is severe enough.</b> Those designing it have an interest in it not being too severe.</p>
<p><b>2. Historical relations hold in a crisis.</b> Precisely then they often change.</p>
<p><b>3. Banks do not react.</b> In reality they sell, cut lending and thus worsen the situation for others.</p>
</div>`],
      ['bs-his', '1. Before and after 2008', 'From sensitivity to capital', T`
<viz vizTes>
<table class="t"><thead><tr><th></th><th>Before</th><th>After</th></tr></thead><tbody>
<tr><td>Shocks</td><td>mostly single</td><td>broad macro scenario with market shock</td></tr>
<tr><td>Scope</td><td>product, business unit</td><td>entire firm</td></tr>
<tr><td>Dynamics</td><td>instantaneous</td><td>path over several quarters</td></tr>
<tr><td>Subject</td><td>losses</td><td>losses, income, costs, balance sheet</td></tr>
<tr><td>Result</td><td>without consequences</td><td>capital ratio after stress against a hurdle</td></tr>
</tbody></table>
<table class="t"><thead><tr><th>Test</th><th>Banks</th><th>Horizon, hurdle</th><th>Result</th></tr></thead><tbody>
<tr><td>SCAP, May 2009</td><td>19</td><td>2 years; tier 1 common 4%</td><td>10 banks, 75 billion dollars</td></tr>
<tr><td>CEBS, July 2010</td><td>91</td><td>2 years; tier 1 6%</td><td>7 banks, 3.5 billion euros</td></tr>
<tr><td>Ireland, March 2011</td><td>4</td><td>3 years; 6%</td><td>24 billion</td></tr>
<tr><td>EBA, July 2011</td><td>90</td><td>2 years; core tier 1 5%</td><td>8 banks, 2.5 billion</td></tr>
<tr><td>CCAR, March 2012</td><td>19</td><td>9 quarters; tier 1 common 5%</td><td>4 not without objection</td></tr>
<tr><td>Spain (bottom-up), September 2012</td><td>14 groups</td><td>3 years; 6%</td><td>7 groups, 57 billion</td></tr>
</tbody></table>
<p>Today: in the US the test feeds into the stress capital buffer (at least 2.5%) since 2020; the EBA tests every two years, without pass or fail, as input to Pillar 2.</p>`],
      ['bs-sce', '2. Scenarios', 'How bad, how long, consistent?', T`
<p>Choices express risk appetite: severity, length, hurdle. Like a boat: how strong is the storm, how long does it last, and how watertight must it still be afterwards?</p>
<viz vizCoh>
<h3>From three to over seventy factors</h3>
<p>SCAP 2009 used growth, unemployment and house prices, plus market moves of the second half of 2008. The EBA in 2011: eight macro factors for each of 21 countries, over 70 for the trading book, and haircuts on government bonds, but only in the trading book.</p>
<viz vizGeo>
<h3>One size for all?</h3>
<p>A common scenario allows comparison but does not hit every bank where it is vulnerable; and if all prepare for the same scenario, the system becomes uniform. Remedy: additional scenarios by the banks themselves, as in CCAR.</p>`],
      ['bs-los', '3. Losses and revenues', 'Two sides, one unknown', T`
<viz vizPat>
<table class="t"><thead><tr><th>Component</th><th>Difficulty</th></tr></thead><tbody>
<tr><td>Loan losses</td><td>from macro to PD, LGD; depends on region, product, rating migration. LGD does not always follow the cycle: used car prices rose by 4% in the recession of 2007 to 2009 while new sales fell by 37%</td></tr>
<tr><td>Trading book</td><td>revaluation is simple once risk factors are given; counterparty risk (CVA) and collateral must be stressed as well</td></tr>
<tr><td>Interest income</td><td>loan rates, funding costs, hedges; relation with rates weak in studies</td></tr>
<tr><td>Other income</td><td>fees, trading: most difficult, hardly documented</td></tr>
<tr><td>Balance sheet</td><td>new loans, repayments, sales, dividends; risk weights rise through migration</td></tr>
</tbody></table>
<viz vizCov>`],
      ['bs-dis', '4. Disclosure', 'How much should one reveal?', T`
<deal dealDis>
<table class="t"><thead><tr><th>In a crisis</th><th>In normal times</th></tr></thead><tbody>
<tr><td>much: loss rates by asset class and bank; restores trust when a backstop exists</td><td>less obvious: markets may rely on supervisors instead of analysing themselves; banks optimise for the test; less private information in prices</td></tr>
</tbody></table>
<p>CCAR 2012 was more detailed than 2011; the EBA 2011 far more than CEBS 2010. Openness on models has disadvantages as well: whoever knows the formula builds a portfolio that it regards as harmless.</p>
<p>In general: <a href="#/frm1vrm/stress">Stress testing (Part I)</a>, <a href="#/frm2or/integrated">Integrated risk management</a>.</p>`],
      ['bs-prac', 'In practice', 'From scenario to capital ratio', T`
<ol class="steps">
<li><b>Receive the scenario</b><span class="who">planning</span><p>28 variables for nine quarters.</p></li>
<li><b>Translate</b><span class="who">economists</span><p>Regional unemployment, prices for offices, spreads.</p></li>
<li><b>Calculate loan losses</b><span class="who">credit models</span><p>42 segments, 21.4 billion.</p></li>
<li><b>Shock trading</b><span class="who">market risk</span><p>5.1 billion at once, default of the largest counterparty 1.5.</p></li>
<li><b>Estimate income</b><span class="who">finance</span><p>14 billion; model says 16, judgement deducts 2.</p></li>
<li><b>Project the balance sheet</b><span class="who">treasury</span><p>Risk-weighted assets +8%.</p></li>
<li><b>Challenge</b><span class="who">validation</span><p>Why do fees rise in a recession?</p></li>
<li><b>Decide</b><span class="who">board</span><p>Low point 7.0%: dividends stay, buy-backs halved.</p></li>
</ol>`],
    ],
    deals: { dealDis: { w: 740, h: 270, aria: 'Why SCAP worked', nodes: { T: { x: 100, y: 65, label: 'Test', sub: 'severe, disclosed', kind: 'me', w: 140 }, H: { x: 370, y: 65, label: 'Hole', sub: '75 billion', kind: 'mkt', w: 140 }, M: { x: 640, y: 65, label: 'Market', sub: 'buys shares', kind: 'mkt', w: 140 }, S: { x: 370, y: 210, label: 'Treasury', sub: 'fills the rest', kind: 'bank', w: 140 } }, edges: [{ from: 'T', to: 'H', label: '', color: 'c1' }, { from: 'M', to: 'H', label: '', color: 'c1' }, { from: 'S', to: 'H', label: 'backstop', color: 'c2', dash: true }], caption: 'The backstop was needed only by one of the banks, precisely because it existed. In Europe in 2010 and 2011 the dashed line was missing, and the states themselves were in doubt.' } },
    viz: { vizTes, vizPat, vizCoh, vizGeo, vizCov },
    qa: [
      ['How has stress testing of banks changed since 2008?', 'Before the crisis tests were mostly sensitivities or single shocks for products or units, instantaneous and focused on losses. Since SCAP they have been broad macro scenarios for the whole firm over several quarters, including losses, revenues, costs and balance sheet, with a capital ratio after stress as the criterion, and with supervisory consequences.', ['single vs broad', 'dynamic', 'capital hurdle']],
      ['Compare SCAP, CCAR and the EBA stress tests.', 'SCAP 2009 covered 19 US banks, had a simple scenario and detailed disclosure, and a government backstop made it credible. CCAR extends it annually to capital planning and bank-specific scenarios. The European exercises of 2010 and 2011 covered about 90 banks in 21 countries, had mild results, no backstop and at first little disclosure; the treatment of sovereign bonds in the banking book damaged credibility.', ['19 banks, 75 billion', 'capital plans', 'credibility, sovereign']],
      ['What is the problem of coherence in scenarios?', 'Risk factors must move consistently: not all currencies can fall at once, flight to quality needs a safe asset, inflation calls forth monetary policy. With dozens of factors in many countries, finding a joint plausible outcome is difficult, especially for trading books. Using historical episodes guarantees coherence but limits imagination.', ['joint consistency', 'high dimension', 'history as a way out']],
      ['Which difficulties arise in modelling losses and revenues?', 'Macro factors must be mapped to regional and product-specific risk factors; loss severity is not always tied to the cycle and depends on industry distress. Revenues are less researched: interest income is influenced by hedging and funding, non-interest income is volatile. Balance sheet dynamics, new business and changing risk weights add to this.', ['mapping', 'LGD', 'non-interest income', 'balance sheet']],
      ['Should results of stress tests be published?', 'In a crisis detailed disclosure restores confidence by replacing unknown with known losses, provided a credible source of capital exists. In normal times drawbacks may prevail: less private information gathering, optimisation by banks for the test, and false security. A compromise is to publish results while withholding details of models.', ['crisis: yes with backstop', 'normal times: side effects', 'compromise']],
    ],
    probs: [
      ['Capital ratio (3 points)', 'CET1 48, RWA 400. Over nine quarters: PPNR 14, losses 28, dividends 4, RWA +8%. Final ratio? Without dividends?', [
        ['With', T`$$30/432 = 6.9\%$$`],
        ['Without', T`$$34/432 = 7.9\%$$`]]],
      ['Capital need (2 points)', 'Post-stress CET1 11 billion, RWA 280 billion, hurdle 6%. Missing capital?', [
        ['Required', T`$$16.8$$`],
        ['Missing', T`$$5.8\ \text{billion}$$`]]],
      ['Coherence (2 points)', 'Currency A falls by 10% against B. How much does B rise against A?', [
        ['Result', T`$$\frac{1}{0.9} - 1 = 11.1\%$$`]]],
      ['Regions (3 points)', 'Loss rate 0.4%·e^(22u). National unemployment 10%; regions 13.5% and 6.5%. Loss of a bank with 70% in the weak region against the national estimate?', [
        ['Regions', T`$$7.80\%;\quad 1.67\%$$`],
        ['Bank', T`$$5.96\%$$`],
        ['National', T`$$3.61\%$$`]]],
      ['Stress capital buffer (2 points)', 'CET1 ratio falls from 12.0 to 8.6% at the low point; planned dividends for four quarters 0.6% of RWA. Buffer (minimum 2.5%)? Total requirement with 4.5% and a 1.5% surcharge for systemic importance?', [
        ['Buffer', T`$$3.4 + 0.6 = 4.0\%$$`],
        ['Total', T`$$10.0\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> The supervisor of Meridia tests 30 banks. Scenario: GDP −3%, all currencies including the domestic one fall against each other by 15%, government bonds of the region lose 20%, but only trading books are to consider this. 85% of these bonds lie in banking books. Two banks fail with a total of 1 billion. Only the names are published. The government itself is highly indebted and has given no commitment.</p>',
    mcq: [
      ['Case: the exchange rate assumption is:', ['incoherent, since not all currencies can fall against each other', 'conservative and correct', 'required by Basel', 'irrelevant'], 0, 'If one falls, the other rises.'],
      ['Case: which decision resembles the European tests of 2010 and 2011?', ['Haircuts on government bonds only in the trading book', 'Detailed disclosure', 'A government backstop', 'Testing 19 banks'], 0, 'Most bonds were in banking books, so investors did not trust the results.'],
      ['Case: publishing only names leads markets to:', ['distrust, since the calculation cannot be checked', 'calm', 'better pricing', 'indifference'], 0, 'EBA 2011 therefore published thousands of data points per bank.'],
      ['Case: which second component of a successful crisis test is missing?', ['A credible way to fill the capital gap', 'A longer list of banks', 'A higher GDP', 'A new taxonomy'], 0, 'The government itself is in doubt.'],
      ['SCAP in 2009 resulted in a capital need of:', ['75 billion dollars at ten banks', '3.5 billion euros at seven banks', '57 billion euros', '0'], 0, 'The other figures belong to CEBS 2010 and Spain 2012.'],
      ['CCAR differs from SCAP mainly because it:', ['examines capital plans annually, including dividends and banks’ own scenarios', 'tests only trading books', 'contains no hurdle', 'is voluntary'], 0, 'It has become part of regular supervision.'],
      ['Pre-provision net revenue is:', ['income less costs before loan losses', 'profit after tax', 'losses before income', 'dividends'], 0, 'It is the first line of defence against losses.'],
      ['Which component of stress tests is least developed?', ['Non-interest income', 'Revaluation of the trading book', 'Default rates of rated firms', 'Calculation of RWA'], 0, 'Fees and trading income hardly follow stable models.'],
      ['Risk-weighted assets may rise under stress even without new loans because:', ['ratings deteriorate and risk weights increase', 'interest rates fall', 'dividends are paid', 'banks close branches'], 0, 'That burdens the denominator while losses reduce the numerator.'],
      ['A disadvantage of one common scenario for all banks is that:', ['specific weaknesses of single banks may remain hidden', 'results cannot be compared', 'it is too expensive', 'it is always too severe'], 0, 'Comparability is its advantage.'],
      ['The severity of a macro scenario is difficult to compare because:', ['the probability of many joint moves can hardly be determined', 'it is secret', 'GDP is not measured', 'hurdles are identical'], 0, 'For single variables it can be estimated from history, for the joint event hardly.'],
      ['In normal times detailed disclosure can:', ['weaken incentives of investors to collect their own information', 'only have advantages', 'abolish risk', 'increase capital automatically'], 0, 'Besides, banks may tailor portfolios to the test.'],
    ],
    sum: {
      formulas: [['ratio after stress', T`$\tfrac{C+PPNR-L-D}{RWA(1+g)}$`, 'low point counts'], ['missing capital', T`$h\cdot RWA-C$`, 'h hurdle'], ['coverage', T`$PPNR/L$`, 'median about 60%'], ['stress capital buffer', 'decline + dividends, at least 2.5%', 'US']],
      mistakes: [['Only the end counts.', 'Low point.'], ['Well capitalised = safe.', '2008.'], ['Average = region.', 'Dispersion.'], ['Disclosure alone calms.', 'Backstop.']],
      terms: [['CEBS', 'predecessor of the EBA'], ['CET1', 'common equity tier 1'], ['haircut', 'assumed loss in value'], ['top-down', 'calculated by the supervisor'], ['bottom-up', 'calculated by banks']],
      goals: [['Evolution, comparison', '<a href="#bs-his">Part 1</a>, T1, T2'], ['Scenarios, coherence', '<a href="#bs-sce">Part 2</a>, T3, P3, P4'], ['Losses, revenues, balance sheet', '<a href="#bs-los">Part 3</a>, T4, P1, P2, P5'], ['Disclosure', '<a href="#bs-dis">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/modelcase">Case Study: Model Risk and Model Validation</a>. Next: <a href="#/frm2or/raroc">Risk Capital Attribution and RAROC</a>.',
    },
    defs: { k: ['Capital ratio in quarter t', ''], C: ['Capital', ''], P: ['Pre-provision net revenue', ''], L: ['Losses', ''], D: ['Dividends', ''], R: ['Risk-weighted assets', ''], h: ['Hurdle: minimum ratio after stress', ''], g: ['Growth of risk-weighted assets', ''] },
    symbols: [['PPNR_t', 'P'], ['PPNR', 'P'], ['RWA_t', 'R'], ['RWA', 'R'], ['L_t', 'L'], ['D_t', 'D'], ['k_{t}', 'k'], ['h', 'h'], ['L', 'L'], ['D', 'D'], ['C', 'C'], ['g', 'g']],
    terms: [['banking book', 'Positions held to maturity, mainly loans.'], ['buy-backs', 'Purchase of own shares.'], ['migration', 'Change of rating.']],
  });
})();
