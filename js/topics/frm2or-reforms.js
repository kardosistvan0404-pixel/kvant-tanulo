/* FRM Part II · Operational Risk and Resilience · Basel III: Finalising Post-Crisis Reforms
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizMort(root) {
    const f = frame(root, 'Mortgage risk weight by loan-to-value ratio', 'Residential property; Basel II used 35% for all.');
    const v = slider(f.ctr, { label: 'Value of the property (thousand)', min: 100, max: 1000, step: 10, value: 400, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Loan (thousand)', min: 50, max: 1000, step: 10, value: 300, format: n0 }, upd);
    let inc = false; button(f, 'Owner-occupied / rented out', () => { inc = !inc; upd(); });
    function upd() {
      const L = l.value / v.value, B = [0.5, 0.6, 0.8, 0.9, 1, Infinity], W = inc ? [30, 35, 45, 60, 75, 105] : [20, 25, 30, 40, 50, 70], k = B.findIndex(b => L <= b), w = W[k], X = []; let p0_ = 0.3; B.forEach((b, i) => { const e = Math.min(b, 1.2); X.push([p0_, W[i]], [e, W[i]]); p0_ = e; });
      draw(f.plot, { height: 190, x: { domain: [0.3, 1.2], label: 'Loan-to-value ratio', format: p0 }, y: { domain: [0, 115], label: 'Risk weight (%)', format: n0 }, legend: [{ label: 'Basel III final', color: C1 }, { label: 'Basel II: 35%', color: MUTED }], series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'hline', value: 35, color: MUTED }, { type: 'points', data: [[Math.min(1.2, Math.max(0.3, L)), w]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>LTV <b>${p0(L)}</b>: weight <b>${w}%</b> (${inc ? 'repaid from rent' : 'repaid from income'})</span><span>Capital at 8%: <b>${n1(l.value * w / 100 * 0.08)} thousand</b></span>`;
      explain(f.calc, [['', T`${l.value}\cdot ${w}\%\cdot 8\% = ${F(l.value * w * 0.0008, 1)}`], ['The value is that at the granting of the loan; rising prices do not lower the weight automatically.', null]]);
    }
    upd();
  }

  function vizLoan(root) {
    caseLab(root, 'Risk weights in the new standardised approach', 'Jurisdiction in which ratings may be used.', [
      ['Company rated BBB', 1, '75%', 'Previously 100%.'],
      ['Credit card customer who pays in full every month', 0, '45%', 'Transactor: uses credit only for payments.'],
      ['Subordinated debt of another bank', 2, '150%', 'Previously 100%.'],
      ['Small company, not rated, 5 million of loans', 1, '85%', 'Special weight for small and medium-sized enterprises.'],
      ['Unlisted shares held for speculation', 3, '400%', 'Other shares 250%.'],
    ], ['45%', '75 to 85%', '150%', '400%']);
  }

  function vizFlo(root) {
    const qn = q => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (normCdf(c) < q) a = c; else b = c; } return a; };
    const f = frame(root, 'Input floors', 'Unsecured loan to a medium-sized company, EAD 100, maturity 2.5 years, advanced IRB.');
    const p = slider(f.ctr, { label: 'Bank’s estimate of PD', min: 0.0001, max: 0.02, step: 0.0001, value: 0.0003, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Bank’s estimate of LGD', min: 0.05, max: 0.7, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const K = (x, g) => { const r = 0.12 * (1 + Math.exp(-50 * x)), D = normCdf((qn(x) + Math.sqrt(r) * qn(0.999)) / Math.sqrt(1 - r)), b = (0.11852 - 0.05478 * Math.log(x)) ** 2; return 1250 * g * (D - x) / (1 - 1.5 * b); }, P1 = Math.max(0.0005, p.value), G = Math.max(0.25, l.value), a = K(p.value, l.value) * 1.06, b = K(P1, G), c = K(P1, 0.4), m = Math.max(a, b, c, 85);
      f.plot.innerHTML = bars([{ label: 'Own estimates × 1.06 (before)', off: 0, w: 100 * a / m, color: MUTED, text: n1(a) }, { label: 'With floors (after)', off: 0, w: 100 * b / m, color: C2, text: n1(b) }, { label: 'Foundation IRB, LGD 40%', off: 0, w: 100 * c / m, color: C1, text: n1(c) }, { label: 'Standardised, small company', off: 0, w: 8500 / m, color: C4, text: '85.0' }]);
      f.out.innerHTML = `<span>Floors raise RWA to <b>${n1(b / a)} times</b></span>`;
      explain(f.calc, [['Floors: PD at least 0.05%, LGD at least 25% without collateral:', T`\max(${P(p.value, 2)},\,0.05\%) = ${P(P1, 2)};\quad \max(${P(l.value, 0)},\,25\%) = ${P(G, 0)}`], ['The general scaling factor of 1.06 was dropped at the same time.', null]]);
    }
    upd();
  }

  function vizOut(root) {
    const f = frame(root, 'Output floor', 'Risk-weighted assets by internal models may not fall below 72.5% of those by standardised approaches.');
    const m = slider(f.ctr, { label: 'RWA with internal models (billion)', min: 50, max: 500, step: 5, value: 270, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'RWA with standardised approaches', min: 50, max: 700, step: 5, value: 450, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'CET1 capital', min: 5, max: 70, step: 0.5, value: 36, format: n1 }, upd);
    const S = [[2023, 0.5], [2024, 0.55], [2025, 0.6], [2026, 0.65], [2027, 0.7], [2028, 0.725]];
    function upd() {
      const X = S.map(q => [q[0], Math.max(m.value, q[1] * s.value)]), R = X[5][1];
      draw(f.plot, { height: 180, x: { domain: [2023, 2028], label: 'Year according to the Basel timetable', format: v => String(Math.round(v)) }, y: { domain: [0, Math.max(...X.map(x => x[1]), m.value) * 1.15], label: 'RWA', format: n0 }, legend: [{ label: 'relevant RWA', color: C2 }, { label: 'internal models', color: MUTED }], series: [{ type: 'line', data: X, color: C2, width: 3 }, { type: 'points', data: X, color: C2, r: 4 }, { type: 'hline', value: m.value, color: MUTED }] });
      f.out.innerHTML = `<span>From 2028: RWA <b>${n1(R)}</b>${R > m.value ? ' (floor binds)' : ''}</span><span>CET1 ratio: ${p1(c.value / m.value)} becomes <b>${p1(c.value / R)}</b></span>`;
      explain(f.calc, [['', T`\max(${m.value},\ 0.725\cdot ${s.value}) = ${F(R, 1)}`], ['The floor applies to the total of credit, counterparty, CVA, market and operational risk, not to single loans.', null]]);
    }
    upd();
  }

  function vizG(root) {
    const f = frame(root, 'Two scales at the same time', 'G-SIB: buffers in the risk-weighted ratio and in the leverage ratio. The stricter restriction applies.');
    const g = slider(f.ctr, { label: 'G-SIB surcharge', min: 0.01, max: 0.035, step: 0.005, value: 0.01, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'CET1 ratio', min: 0.045, max: 0.11, step: 0.00125, value: 0.075, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Leverage ratio (tier 1)', min: 0.03, max: 0.055, step: 0.0005, value: 0.0335, format: p2 }, upd);
    function upd() {
      const q = x => x >= 1 ? 0 : x > 0.75 ? 0.4 : x > 0.5 ? 0.6 : x > 0.25 ? 0.8 : 1, a = 0.025 + g.value, b = g.value / 2, x = q((c.value - 0.045) / a), y = q((l.value - 0.03) / b), k = Math.max(x, y);
      f.plot.innerHTML = table(['Retention of profit', 'CET1 ratio', 'Leverage ratio'], [1, 0.8, 0.6, 0.4, 0].map((r, i) => [p0(r), i < 4 ? `${p2(0.045 + a * i / 4)} to ${p2(0.045 + a * (i + 1) / 4)}` : `above ${p2(0.045 + a)}`, i < 4 ? `${p2(0.03 + b * i / 4)} to ${p2(0.03 + b * (i + 1) / 4)}` : `above ${p2(0.03 + b)}`]), [[1, 0.8, 0.6, 0.4, 0].indexOf(k)]);
      f.out.innerHTML = `<span>By CET1: ${p0(x)}, by leverage: ${p0(y)}</span><span>Relevant: <b>${p0(k)} of profit must be retained</b></span>`;
      explain(f.calc, [['Requirements in total:', T`4.5\% + 2.5\% + ${P(g.value, 1)} = ${P(0.045 + a, 1)};\qquad 3\% + \tfrac12\cdot ${P(g.value, 1)} = ${P(0.03 + b, 2)}`]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/reforms', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 23',
    title: 'Basel III: Finalising Post-Crisis Reforms',
    lead: 'The supervisors sent the same portfolio of loans to several banks and asked for its risk weight. The answers differed so much that some banks would have needed twice as much capital as others for identical loans. If models produce that, whom can one still believe? In December 2017 the Basel Committee completed Basel III with one message: models yes, but on a leash.',
    tex: T`RWA = \max\!\left(\htmlClass{c-beta}{RWA_{\text{models}}},\ 72.5\%\cdot\htmlClass{c-prem}{RWA_{\text{standard}}}\right)`,
    legend: [['c-beta', 'what the bank calculates'], ['c-prem', 'what the rulebook says']],
    story: [
      ['rf-sta', '<path d="M14 56 H36 V44 H58 V32 H80 V18 H106" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="92" cy="10" r="6" fill="var(--hero-accent)"/>', 'Standardised credit risk', 'Finer drawers'],
      ['rf-irb', '<path d="M12 14 C40 14 50 52 108 52" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 42 H108" stroke="var(--hero-accent)" stroke-width="6"/>', 'IRB limits', 'Where models are not allowed'],
      ['rf-cva', '<circle cx="28" cy="32" r="14" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="92" cy="32" r="14" fill="none" stroke="currentColor" stroke-width="6"/><path d="M42 32 L52 20 L60 44 L68 20 L78 32" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'CVA', 'No more internal model'],
      ['rf-out', '<rect x="12" y="44" width="96" height="12" fill="currentColor"/><path d="M60 6 V36 M48 26 L60 38 L72 26" stroke="var(--hero-accent)" stroke-width="7" fill="none"/>', 'Output floor', '72.5 percent'],
    ],
    secs: [
      ['rf-theory', '0. Theory', 'Trust in the denominator', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>RWA variability</b><p>Different banks calculate different risk weights for the same risk.</p></div>
<div><b>Standardised approach (SA)</b><p>Weights by the supervisor’s table.</p></div>
<div><b>LTV</b><p>Loan-to-value: loan divided by property value.</p></div>
<div><b>CCF</b><p>Credit conversion factor for undrawn commitments.</p></div>
<div><b>Input floor</b><p>Lower limit for PD, LGD, EAD estimated by the bank.</p></div>
<div><b>Output floor</b><p>Lower limit for total RWA.</p></div>
<div><b>Transactor</b><p>Card customer who always pays in full.</p></div>
<div><b>CVA</b><p>Credit valuation adjustment of derivatives.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Negotiations nearly failed over a single number. European countries, whose banks hold many low-risk mortgages, wanted a floor of 70% or none, the US 75%. The compromise of 72.5% lies exactly in the middle. Bankers call the package “Basel IV”, the Committee insists it is still III. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: restore credibility</h3>
<p>The first phase after 2010 repaired the numerator (capital), the second the denominator (risk-weighted assets). Goals: less unfounded variability, more risk sensitivity in standard approaches, comparability, no substantial increase of capital on average.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Standard approaches are a good yardstick.</b> They are cruder; the floor may punish really safe portfolios.</p>
<p><b>2. Portfolios with few defaults cannot be modelled.</b> Therefore banks and large companies lose the advanced approach.</p>
<p><b>3. All countries join in.</b> See the table at the end: they do so with differences.</p>
</div>`],
      ['rf-sta', '1. Standardised credit risk', 'Finer drawers', T`
<viz vizMort>
<viz vizLoan>
<table class="t"><thead><tr><th>Exposure</th><th>New risk weight</th></tr></thead><tbody>
<tr><td>Banks with rating</td><td>AAA to AA− 20, A 30, BBB 50, BB to B 100, below 150%</td></tr>
<tr><td>Banks without rating</td><td>grade A 40 (30 with high capital), B 75, C 150%, after own examination</td></tr>
<tr><td>Companies with rating</td><td>AAA to AA− 20, A 50, BBB 75, BB 100, below 150%; without 100%; small and medium-sized 85%</td></tr>
<tr><td>Where ratings are not permitted</td><td>investment grade 65%, others 100%</td></tr>
<tr><td>Retail</td><td>75%; transactors 45%</td></tr>
<tr><td>Commercial property repaid from rent</td><td>70, 90 or 110% (LTV up to 60, up to 80, above)</td></tr>
<tr><td>Land and construction</td><td>150% (100% for certain residential projects)</td></tr>
<tr><td>Subordinated; shares; speculative unlisted shares</td><td>150; 250; 400%</td></tr>
</tbody></table>
<p>Commitments: 40%; unconditionally cancellable, such as card limits, 10% instead of 0; note issuance facilities 50%. Ratings may no longer be adopted mechanically: due diligence can only raise the weight.</p>`],
      ['rf-irb', '2. IRB limits', 'Where models are not allowed', T`
<table class="t"><thead><tr><th>Exposure</th><th>Before</th><th>Now</th></tr></thead><tbody>
<tr><td>Companies with revenues above 500 million euros</td><td>A-IRB, F-IRB, SA</td><td>F-IRB, SA</td></tr>
<tr><td>Banks and other financial institutions</td><td>A-IRB, F-IRB, SA</td><td>F-IRB, SA</td></tr>
<tr><td>Shares</td><td>several IRB approaches</td><td>SA only</td></tr>
<tr><td>Smaller companies, specialised lending, retail</td><td colspan="2">unchanged, with input floors</td></tr>
</tbody></table>
<viz vizFlo>
<table class="t"><thead><tr><th>Floor</th><th>PD</th><th>LGD unsecured</th><th>LGD fully secured</th></tr></thead><tbody>
<tr><td>Companies</td><td>0.05%</td><td>25%</td><td>0% financial, 10% receivables and property, 15% other</td></tr>
<tr><td>Mortgages</td><td>0.05%</td><td></td><td>5%</td></tr>
<tr><td>Cards: transactors, revolvers</td><td>0.05%, 0.1%</td><td>50%</td><td></td></tr>
<tr><td>Other retail</td><td>0.05%</td><td>30%</td><td>0 to 15%</td></tr>
</tbody></table>
<p>EAD at least the drawn amount plus half of the standardised off-balance-sheet amount. In F-IRB, LGD for non-financial companies falls from 45 to 40%, higher haircuts apply; the scaling factor 1.06 is dropped.</p>`],
      ['rf-cva', '3. CVA', 'No more internal model', T`
<ul><li><b>Risk sensitivity:</b> now also changes in exposure, not only in the spread, and their hedges;</li><li><b>Robustness:</b> internal model abolished. Remaining: standardised (SA-CVA, sensitivities, with approval) and basic approach (BA-CVA, reduced without or full with hedges);</li><li><b>Consistency</b> with the market risk rules. Banks with less than 100 billion euros of uncleared derivatives may simply double counterparty capital.</li></ul>
<p>Basics: <a href="#/frm2cr/cva">CVA</a>.</p>
<h3>Operational risk</h3>
<p>All four earlier approaches are replaced by one: <a href="#/frm2or/sma">next chapter</a>.</p>
<h3>Leverage ratio</h3>
<viz vizG>`],
      ['rf-out', '4. Output floor', '72.5 percent', T`
<viz vizOut>
<deal dealFlo>
<table class="t"><thead><tr><th></th><th>Implementation (as of December 2026)</th></tr></thead><tbody>
<tr><td>Basel timetable</td><td>agreed for 2022, postponed by a year because of the pandemic: 50% in 2023 to 72.5% in 2028; national limit on the increase in RWA of 25% possible until then</td></tr>
<tr><td>EU</td><td>since January 2025, floor rising until 2030; market risk postponed to 2027</td></tr>
<tr><td>UK</td><td>from January 2027, floor fully in 2030</td></tr>
<tr><td>US</td><td>final rule of December 2026, in force from 2028: largest banks use only an expanded standardised approach for credit and operational risk, hence no output floor</td></tr>
</tbody></table>
<p class="small">Sources: <a href="https://www.stblaw.com/the-basel-iii-endgame-arrives-banking-agencies-finalize-basel-iii-capital-overhaul/">Simpson Thacher on the US rule</a>, <a href="https://www.aoshearman.com/en/insights/financial-services-horizon-report-2026/prudential-regulation-in-2026">A&amp;O Shearman on the EU and UK</a>. The exam asks about the Basel text.</p>`],
      ['rf-prac', 'In practice', 'Impact study before introduction', T`
<ol class="steps">
<li><b>Data</b><span class="who">IT</span><p>LTV at origination for 1.1 million mortgages; 6% missing.</p></li>
<li><b>Calculate SA for all</b><span class="who">finance</span><p>Also for model portfolios: 450 billion.</p></li>
<li><b>IRB with floors</b><span class="who">risk</span><p>270 instead of 252.</p></li>
<li><b>Floor</b><span class="who">finance</span><p>72.5% × 450 = 326: binds.</p></li>
<li><b>Allocate</b><span class="who">controlling</span><p>56 extra to units with low density: mortgages, large companies.</p></li>
<li><b>Reprice</b><span class="who">business</span><p>Corporate credit lines +4 basis points.</p></li>
<li><b>Restructure</b><span class="who">treasury</span><p>Risk transfer of 10 billion mortgages.</p></li>
<li><b>Plan</b><span class="who">board</span><p>CET1 ratio falls from 13.3 to 11.0% by 2028.</p></li>
</ol>`],
    ],
    deals: { dealFlo: { w: 740, h: 270, aria: 'Calculation of the output floor', nodes: { M: { x: 110, y: 65, label: 'Approved models', sub: 'plus SA for the rest: 270', kind: 'me', w: 190 }, S: { x: 110, y: 210, label: 'Only SA', sub: '450 × 72.5% = 326', kind: 'bank', w: 190 }, X: { x: 410, y: 135, label: 'Higher one', sub: '326', kind: 'mkt', w: 130 }, K: { x: 640, y: 135, label: 'Ratio', sub: 'CET1 / 326', kind: 'me', w: 130 } }, edges: [{ from: 'M', to: 'X', label: '', color: 'c1' }, { from: 'S', to: 'X', label: '', color: 'c2' }, { from: 'X', to: 'K', label: '', color: 'c1' }], caption: 'Every model bank must therefore calculate everything twice, and publish both figures.' } },
    viz: { vizMort, vizLoan, vizFlo, vizOut, vizG },
    qa: [
      ['What motivated the reforms of December 2017 and what are their goals?', 'The first phase had improved quality and quantity of capital, liquidity and leverage. However, risk-weighted assets varied widely between banks for reasons other than risk, which undermined credibility. The goals were to restore it by more robust and risk-sensitive standardised approaches, constraints on internal models, a finalised leverage ratio with a G-SIB buffer and an output floor.', ['RWA variability', 'standard approaches', 'model limits', 'floor']],
      ['Summarise the changes in the standardised approach to credit risk.', 'Mortgage weights depend on LTV and on the source of repayment instead of 35%; companies get more granular weights, including 85% for smaller ones; banks are assessed by rating or by a standardised grading; retail distinguishes transactors; subordinated debt and shares receive higher weights; commitments cancellable at any time count 10%. Mechanical reliance on ratings is reduced through due diligence.', ['LTV', 'granularity', 'due diligence', 'CCF']],
      ['How were IRB approaches constrained?', 'Advanced IRB was removed for large and mid-sized companies and for financial institutions, all IRB for shares, because their risks cannot be modelled robustly. Floors for PD, LGD and EAD limit estimates. In foundation IRB, parameters were recalibrated and the factor 1.06 was dropped.', ['A-IRB removed', 'equity', 'input floors']],
      ['Which changes concern CVA and the leverage ratio?', 'CVA rules now include the exposure component and its hedges, abolish internal models, and are consistent with market risk rules; there are a standardised and a basic approach. In the leverage ratio the exposure definition was refined and G-SIBs receive a buffer equal to half their risk-weighted surcharge, to be met with tier 1 capital, with restrictions on distributions if violated.', ['no internal model', 'exposure', '50% G-SIB buffer']],
      ['Explain the output floor.', 'A bank’s risk-weighted assets are the higher of those under approved approaches including models, and 72.5% of those calculated with standardised approaches only, for all risk categories together. It limits the capital benefit of models to 27.5%, supports comparability and level competition, and is phased in from 50%. It may bind for banks with portfolios of low-risk mortgages.', ['maximum', '72.5%', 'aggregate', 'phase-in']],
    ],
    probs: [
      ['Mortgage (2 points)', 'Loan 300,000 on a house worth 400,000, owner-occupied (weight 30%). Capital at 8%? Compared with Basel II (35%)?', [
        ['New', T`$$300{,}000\cdot 0.3\cdot 0.08 = 7{,}200$$`],
        ['Old', T`$$8{,}400$$`]]],
      ['Commitment (2 points)', 'BBB company: drawn 20 million, undrawn 30 million (conversion factor 40%). RWA?', [
        ['Exposure', T`$$20 + 12 = 32$$`],
        ['RWA', T`$$32\cdot 0.75 = 24$$`]]],
      ['Output floor (3 points)', 'Models 270, standardised 450, CET1 36 (billions). CET1 ratio before and after?', [
        ['Before', T`$$13.3\%$$`],
        ['RWA', T`$$\max(270,\ 326.25) = 326.25$$`],
        ['After', T`$$11.0\%$$`]]],
      ['When does the floor bind? (2 points)', 'IRB bank with mortgages: IRB weight 14%, SA weight 30%. Other business: models 60%, SA 80%. Share of mortgages from which the floor binds?', [
        ['Equation', T`$$0.14w + 0.6(1-w) = 0.725\,(0.3w + 0.8(1-w))$$`],
        ['Simplify', T`$$0.6 - 0.46w = 0.58 - 0.3625w$$`],
        ['Result', T`$$w = 0.02/0.0975 = 20.5\%$$`]]],
      ['Leverage buffer (3 points)', 'G-SIB surcharge 2%, CET1 ratio 8.0%, leverage ratio 3.9%. Requirements and retention?', [
        ['CET1', T`$$9\%;\ \tfrac{3.5}{4.5} = 78\%:\ 40\%$$`],
        ['Leverage', T`$$4\%;\ \tfrac{0.9}{1.0} = 90\%:\ 40\%$$`],
        ['Relevant', T`$$40\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Mortgage bank Delfta has 200 billion of residential mortgages, average LTV 70%, all owner-occupied. Its model gives a risk weight of 12%; default rates have been low for 30 years. It also lends 10 billion to companies with revenues above 500 million euros under advanced IRB, and holds shares of 1 billion.</p>',
    mcq: [
      ['Case: RWA for the mortgages under the new standardised approach:', ['60 billion', '24 billion', '70 billion', '50 billion'], 0, 'LTV between 60 and 80%: 30%. The 70 billion follow from Basel II.'],
      ['Case: 72.5% of this is 43.5 billion against 24 billion by the model. The floor:', ['will probably bind for the bank', 'is irrelevant to mortgages', 'applies loan by loan', 'lowers RWA'], 0, 'It is calculated for the bank as a whole, but mortgages dominate here.'],
      ['Case: large companies may in future be treated with:', ['foundation IRB or the standardised approach', 'advanced IRB', 'no capital', 'only an own VaR'], 0, 'LGD and EAD are set by the supervisor.'],
      ['Case: the shares of 1 billion (listed, long-term) give RWA of:', ['2.5 billion', '1 billion', '4 billion', '0.75 billion'], 0, '250%; IRB is no longer possible.'],
      ['The main motive for the reforms of 2017 was:', ['excessive variability of risk-weighted assets between banks', 'too much liquidity', 'fraud', 'too low interest rates'], 0, 'It undermined confidence in capital ratios.'],
      ['Which commitment had a conversion factor of 0 and now has 10%?', ['Unconditionally cancellable ones', 'Guarantees', 'Loans already drawn', 'Note issuance facilities'], 0, 'In practice, banks often do not cancel them.'],
      ['The minimum PD for a loan to a company is:', ['0.05%', '0.5%', '1%', '0.03% as before'], 0, 'Basel II had 0.03%.'],
      ['Which approach to CVA was abolished?', ['Internally modelled approach', 'Standardised approach', 'Basic approach', 'None'], 0, 'CVA is considered too complex for reliable internal models.'],
      ['A G-SIB with a surcharge of 1.5% has a leverage ratio requirement of:', ['3.75%', '3%', '4.5%', '3.15%'], 0, 'Half the surcharge is added to 3%.'],
      ['The output floor limits the reduction in RWA through models to:', ['27.5%', '72.5%', '50%', '8%'], 0, 'RWA must be at least 72.5% of the standardised amount.'],
      ['Which borrower has the lowest risk weight as a retail customer?', ['Transactor', 'Revolver', 'Unsecured personal loan', 'Overdraft user'], 0, '45% instead of 75%.'],
      ['Why does the US rule of 2026 need no output floor?', ['Internal models for credit and operational risk are not used there any more', 'US banks have no risks', 'The floor was raised to 100% for all', 'Basel excluded the US'], 0, 'Without a model there is nothing to limit.'],
    ],
    sum: {
      formulas: [['output floor', T`$\max(RWA_m,\,0.725\,RWA_s)$`, 'total'], ['exposure', 'drawn + CCF × undrawn', 'CCF 10, 40, 50, 100%'], ['G-SIB leverage', T`$3\%+\tfrac12\,\text{surcharge}$`, 'tier 1'], ['input floors', 'PD 0.05%, LGD 25% unsecured', 'companies']],
      mistakes: [['Floor per loan.', 'Total.'], ['All IRB abolished.', 'Partly.'], ['Mortgage always 35%.', 'By LTV.'], ['LTV with today’s value.', 'At origination.']],
      terms: [['SCRA', 'standardised credit risk assessment for banks'], ['due diligence', 'own examination'], ['A-IRB, F-IRB', 'advanced, foundation'], ['revolver', 'customer who uses card credit'], ['BA-CVA', 'basic approach']],
      goals: [['Motives, standardised approach', '<a href="#rf-sta">Part 1</a>, T1, T2, P1, P2'], ['IRB', '<a href="#rf-irb">Part 2</a>, T3'], ['CVA, leverage', '<a href="#rf-cva">Part 3</a>, T4, P5'], ['Output floor', '<a href="#rf-out">Part 4</a>, T5, P3, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/basel3">Solvency, Liquidity and Other Regulation After the Crisis</a>. Next: <a href="#/frm2or/sma">Basel III: The Operational Risk Standard</a>.',
    },
    defs: { R: ['Risk-weighted assets', ''], M: ['Risk-weighted assets using approved internal models', ''], S: ['Risk-weighted assets using standardised approaches only', ''], w: ['Share of mortgages', ''] },
    symbols: [[T`RWA_{\text{models}}`, 'M'], [T`RWA_{\text{standard}}`, 'S'], ['RWA_m', 'M'], ['RWA_s', 'S'], ['RWA', 'R'], ['w', 'w']],
    terms: [['origination', 'Granting of a loan.'], ['note issuance facilities', 'Commitments to buy a borrower’s notes if nobody else does.'], ['investment grade', 'Rating BBB− or better.']],
  });
})();
