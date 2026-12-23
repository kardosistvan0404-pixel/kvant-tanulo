/* FRM Part II · Credit Risk · Structured Credit Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, qn = p => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (N(m) < p) a = m; else b = m; } return (a + b) / 2; };
  const M400 = Array.from({ length: 600 }, (_, i) => qn((i + 0.5) / 600));
  const el = (pd, r, lgd, a, b) => { const k = qn(pd), s = Math.sqrt(r), c = Math.sqrt(1 - r); return M400.reduce((t, m) => t + Math.min(Math.max(lgd * N((k - s * m) / c) - a, 0), b - a), 0) / 600 / (b - a); };
  function vizTr(root) {
    const f = frame(root, 'Who bears the losses?', 'Pool of 100 million: senior 80, mezzanine 14, equity 6. Nothing but principal at first.');
    const d = slider(f.ctr, { label: 'Share of loans in default', min: 0, max: 0.6, step: 0.01, value: 0.15, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const L = 100 * d.value * (1 - r.value), T0 = [['Senior', 80, 20], ['Mezzanine', 14, 6], ['Equity', 6, 0]].map(([n, s, a]) => [n, s, Math.min(Math.max(L - a, 0), s)]);
      f.plot.innerHTML = bars(T0.map((x, i) => ({ label: `${x[0]} (${x[1]})`, off: 0, w: 100 * (1 - x[2] / x[1]), color: [C1, C4, C2][i], text: `${n1(x[1] - x[2])} repaid, loss ${p0(x[2] / x[1])}` })));
      f.out.innerHTML = `<span>Loss of the pool: <b>${n1(L)} million</b></span><span>Mezzanine starts losing at a default rate of <b>${p0(Math.min(1, 0.06 / Math.max(0.01, 1 - r.value)))}</b>, senior at <b>${p0(Math.min(1, 0.2 / Math.max(0.01, 1 - r.value)))}</b></span>`;
      explain(f.calc, [
        ['Loss of the pool:', T`100\cdot ${F(d.value, 2)}\cdot ${F(1 - r.value, 2)} = ${F(L, 1)}`],
        ['Mezzanine from 6 to 20:', T`\min(\max(${F(L, 1)} - 6,\,0),\,14) = ${F(T0[1][2], 1)}`],
        ['Attachment point: where the tranche begins to lose; detachment point: where it is wiped out.', null],
      ]);
    }
    upd();
  }

  function vizWf(root) {
    const f = frame(root, 'Waterfall over five years', 'Pool 100 loans of 1 million, interest 8.5%. Senior 80 at 5%, mezzanine 14 at 9%, equity 6. Reserve (overcollateralisation) account.');
    const d = slider(f.ctr, { label: 'Defaults per year (% of remaining loans)', min: 0, max: 0.2, step: 0.005, value: 0.04, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const K = slider(f.ctr, { label: 'Maximum paid to equity per year', min: 0, max: 5, step: 0.1, value: 2, format: n1 }, upd);
    function upd() {
      const due = 80 * 0.05 + 14 * 0.09; let n = 100, oc = 0; const rows = [], eq = []; let short = 0, last;
      for (let y = 1; y <= 4; y++) { const D = n * d.value; n -= D; const I = n * 0.085, R = D * r.value; let e = 0; oc *= 1.03; if (I >= due) { e = Math.min(I - due, K.value); oc += I - due - e + R; } else { oc += R; const need = due - I, use = Math.min(need, oc); oc -= use; short += need - use; } eq.push(e); rows.push([String(y), n1(n), n2(I), n2(due), n2(e), n2(R), n2(oc)]); }
      const D = n * d.value; n -= D; last = n * 1.085 + D * r.value + oc * 1.03; const s = Math.min(last, 80 * 1.05), m = Math.min(last - s, 14 * 1.09), q = last - s - m; eq.push(q);
      f.plot.innerHTML = table(['Year', 'Loans left', 'Interest', 'Coupons due', 'To equity', 'Recovered', 'Reserve'], rows) + table(['Year 5', 'Available', 'Senior (84.0)', 'Mezzanine (15.26)', 'Equity'], [['', n1(last), n1(s), n1(m), n1(q)]]);
      const g = i => eq.reduce((a, c, t) => a + c / (1 + i) ** (t + 1), -6); let lo = -0.99, hi = 5; for (let i = 0; i < 70; i++) { const c = (lo + hi) / 2; if (g(c) > 0) lo = c; else hi = c; } const irr = eq.every(x => x < 1e-9) ? -1 : (lo + hi) / 2;
      f.out.innerHTML = `<span>Return of equity: <b>${(irr < 0 ? '−' : '') + p1(Math.abs(irr))} a year</b></span><span>${s < 83.99 ? '<b>Senior suffers a loss</b>' : m < 15.25 ? 'Mezzanine suffers a loss' : 'Both bonds are paid in full'}</span>${short > 0.005 ? `<span>Coupons missed: ${n2(short)}</span>` : ''}`;
      const n0y = 100 * (1 - d.value);
      explain(f.calc, [
        ['Year 1: interest of surviving loans minus coupons = excess spread:', T`${F(n0y, 1)}\cdot 0.085 - ${F(due, 2)} = ${FP(n0y * 0.085 - due, 2)}`],
        ['Of this at most the maximum goes to equity; the rest and recoveries go to the reserve account, which earns 3%.', null],
        ['If interest is not enough, the reserve is used for coupons. In year 5 principal, last interest and the reserve are paid out from top to bottom.', null],
      ]);
    }
    upd();
  }

  function vizRho(root) {
    const f = frame(root, 'Correlation: friend of equity, enemy of senior', 'Expected loss of each tranche over the whole term (fine-grained pool, one factor, LGD 60%).');
    const p = slider(f.ctr, { label: 'Default probability over the term', min: 0.02, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: 0.02, max: 0.9, step: 0.02, value: 0.2, format: n2 }, upd);
    function upd() {
      const TR = [['Equity 0 to 6%', 0, 0.06, C2], ['Mezzanine 6 to 20%', 0.06, 0.2, C4], ['Senior 20 to 100%', 0.2, 1, C1]], X = linspace(0.02, 0.9, 30), E = TR.map(t => el(p.value, r.value, 0.6, t[1], t[2]));
      draw(f.plot, { height: 210, x: { domain: [0, 0.9], label: 'Correlation', format: n1 }, y: { domain: [0, 1], label: 'Expected loss of the tranche', format: p0 }, legend: TR.map(t => ({ label: t[0], color: t[3] })), series: [...TR.map(t => ({ type: 'line', data: X.map(x => [x, el(p.value, x, 0.6, t[1], t[2])]), color: t[3], width: 3 })), { type: 'vline', value: r.value, color: MUTED }] });
      f.out.innerHTML = `<span>Equity <b>${p1(E[0])}</b></span><span>Mezzanine <b>${p1(E[1])}</b></span><span>Senior <b>${p2(E[2])}</b></span>`;
      explain(f.calc, [
        ['Weighted, the tranches always give the same total:', T`0.06\cdot ${F(E[0], 3)} + 0.14\cdot ${F(E[1], 3)} + 0.8\cdot ${F(E[2], 4)} = ${F(0.06 * E[0] + 0.14 * E[1] + 0.8 * E[2], 4)}\approx ${F(p.value * 0.6, 3)}`],
        ['High correlation: either hardly anyone defaults (equity rejoices) or very many (even senior bleeds). It only redistributes risk between tranches.', null],
        [p.value > 0.2 ? 'With high default probability mezzanine behaves like equity: correlation helps it.' : 'With low default probability mezzanine behaves like senior: correlation harms it.', null],
      ]);
    }
    upd();
  }

  function vizD01(root) {
    const f = frame(root, 'Sensitivity to default probability', 'Change in expected loss when the default probability rises by 1 percentage point.');
    const p = slider(f.ctr, { label: 'Default probability over the term', min: 0.02, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: 0.02, max: 0.9, step: 0.02, value: 0.2, format: n2 }, upd);
    function upd() {
      const TR = [['Equity', 0, 0.06, C2], ['Mezzanine', 0.06, 0.2, C4], ['Senior', 0.2, 1, C1]], g = (x, t) => (el(Math.min(0.98, x + 0.01), r.value, 0.6, t[1], t[2]) - el(x - 0.01, r.value, 0.6, t[1], t[2])) / 2 * 1e4, X = linspace(0.02, 0.5, 30), E = TR.map(t => g(p.value, t)), Y = TR.map(t => X.map(x => [x, g(x, t)]));
      draw(f.plot, { height: 200, x: { domain: [0, 0.5], label: 'Default probability', format: p0 }, y: { domain: [0, Math.max(...Y.flat().map(q => q[1])) * 1.08], label: 'bp of the tranche per point', format: n0 }, legend: TR.map(t => ({ label: t[0], color: t[3] })), series: [...TR.map((t, i) => ({ type: 'line', data: Y[i], color: t[3], width: 3 })), { type: 'vline', value: p.value, color: MUTED }] });
      const t = E.map((e, i) => e * [0.06, 0.14, 0.8][i]);
      f.out.innerHTML = `<span>Per 100 of the tranche: equity <b>${n0(E[0])}</b>, mezzanine <b>${n0(E[1])}</b>, senior <b>${n0(E[2])}</b> bp</span>`;
      explain(f.calc, [
        ['Default ’01 = value with PD a little higher minus value with PD a little lower, halved.', null],
        ['Share in the total sensitivity of the pool:', T`\text{equity } ${P(t[0] / (t[0] + t[1] + t[2]), 0)},\ \text{mezzanine } ${P(t[1] / (t[0] + t[1] + t[2]), 0)},\ \text{senior } ${P(t[2] / (t[0] + t[1] + t[2]), 0)}`],
        ['When things are going well the junior tranches carry the sensitivity; in a crisis it moves up to senior. That is why AAA papers suddenly became risky in 2008.', null],
      ]);
    }
    upd();
  }

  function vizImp(root) {
    const f = frame(root, 'Implied correlation', 'What correlation explains the market price of the equity tranche (0 to 6%)?');
    const p = slider(f.ctr, { label: 'Default probability (from CDS)', min: 0.04, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Expected loss contained in the equity price', min: 0.2, max: 0.95, step: 0.01, value: 0.68, format: p0 }, upd);
    function upd() {
      const g = x => el(p.value, x, 0.6, 0, 0.06), X = linspace(0.02, 0.95, 40), a = g(0.01), b = g(0.97), ok = e.value < a && e.value > b; let lo = 0.01, hi = 0.97; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (g(m) > e.value) lo = m; else hi = m; } const r = (lo + hi) / 2;
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Correlation in the model', format: n1 }, y: { domain: [0, 1], label: 'Expected loss of equity', format: p0 }, legend: [{ label: 'model', color: C1 }, { label: 'market', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'hline', value: e.value, color: C2 }, ...(ok ? [{ type: 'points', data: [[r, e.value]], color: C2, r: 7 }] : [])] });
      f.out.innerHTML = ok ? `<span>Implied correlation: <b>${n2(r)}</b></span>` : '<span><b>No solution</b>: no correlation explains this price</span>';
      explain(f.calc, [['As with implied volatility: insert the market price and solve for the unknown quantity. PD and recovery have to be fixed first.', null], ['If every tranche gives a different correlation (correlation skew), the model is wrong, as with the volatility smile.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/structured', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 8',
    title: 'Structured Credit Risk',
    lead: 'A hundred mediocre loans go in at the top, and at the bottom a paper with the highest rating comes out. Magic? No, only the order in which losses are distributed. This chapter follows the money through a securitisation year by year and shows which quantity decides who wins and who loses: correlation.',
    tex: T`\text{loss}_{a,b} = \min\big(\max(\htmlClass{c-beta}{L} - \htmlClass{c-prem}{a},\,0),\ b - a\big)`,
    legend: [['c-beta', 'loss of the pool'], ['c-prem', 'attachment point']],
    story: [
      ['sd-tr', '<rect x="30" y="6" width="60" height="28" fill="currentColor"/><rect x="30" y="36" width="60" height="12" fill="currentColor" opacity=".55"/><rect x="30" y="50" width="60" height="8" fill="var(--hero-accent)"/>', 'Tranches', 'Order of losses'],
      ['sd-wf', '<path d="M12 10 H40 V26 H66 V42 H94" stroke="currentColor" stroke-width="6" fill="none"/><path d="M40 14 V26 M66 30 V42 M94 46 V58" stroke="var(--hero-accent)" stroke-width="8"/>', 'Waterfall', 'Who is paid first'],
      ['sd-sim', '<path d="M10 54 C16 8 26 8 40 36 C52 50 80 53 110 53" fill="none" stroke="currentColor" stroke-width="5"/><path d="M50 8 V56 M82 8 V56" stroke="var(--hero-accent)" stroke-width="4"/>', 'Simulation', 'Default rate and correlation'],
      ['sd-imp', '<path d="M12 22 C36 48 62 50 110 14" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="44" r="7" fill="var(--hero-accent)"/>', 'Implied correlation', 'Read from prices'],
    ],
    secs: [
      ['sd-theory', '0. Theory', 'Redistributing, not removing, risk', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Structured product</b><p>Security whose payments depend on a pool and on rules.</p></div>
<div><b>Tranche</b><p>Slice with its own rank.</p></div>
<div><b>Senior, mezzanine, equity</b><p>First, middle, last claim to the money.</p></div>
<div><b>Subordination</b><p>Lower tranches lose first and thus protect the upper ones.</p></div>
<div><b>Excess spread</b><p>Interest on the loans minus coupons and fees.</p></div>
<div><b>Overcollateralisation</b><p>More loans than bonds issued.</p></div>
<div><b>Special purpose entity</b><p>Company that only holds the pool.</p></div>
<div><b>Trigger</b><p>Condition that diverts cash flows when things go badly.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Covered bonds existed in Prussia in 1769. The first mortgage-backed security with tranches (CMO) was issued by Freddie Mac in 1983; it only divided up time, not default. Collateralised debt obligations followed in 1987. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the total remains the same</h3>
<p>Tranching neither creates nor destroys anything: expected losses of all tranches add up to that of the pool. What changes is who bears them, and thus which investors can buy.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Correlation is known.</b> It determines whether a senior tranche is safe, and yet is the least known quantity.</p>
<p><b>2. Loans are independent of the structure.</b> In fact the possibility to sell loans led to worse ones being granted.</p>
<p><b>3. The rules are carried out as written.</b> Servicers and managers have interests of their own.</p>
</div>`],
      ['sd-tr', '1. Tranches', 'Order of losses', T`
<viz vizTr>
<table class="t"><thead><tr><th>Classification</th><th>Variants</th></tr></thead><tbody>
<tr><td>Balance sheet effect</td><td>covered bond (stays on the balance sheet), pass-through (no tranches), collateralised mortgage obligation, asset-backed security, CDO</td></tr>
<tr><td>Pool</td><td>loans, mortgages, cards, bonds, other tranches (CDO²)</td></tr>
<tr><td>Type of pool</td><td>static, revolving (replenished), managed</td></tr>
<tr><td>Transfer</td><td>true sale or synthetic with CDS</td></tr>
</tbody></table>`],
      ['sd-wf', '2. Waterfall', 'Who is paid first', T`
<deal dealSpv>
<viz vizWf>
<table class="t"><thead><tr><th>Participant</th><th>Conflict of interest</th></tr></thead><tbody>
<tr><td>Originator (lender)</td><td>knows the loans better than buyers; moral hazard if it retains nothing</td></tr>
<tr><td>Arranger, underwriter</td><td>wants to sell quickly; must check the originator</td></tr>
<tr><td>Rating agency</td><td>is paid by the arranger</td></tr>
<tr><td>Servicer</td><td>decides about foreclosure or extension; fees may matter more than recovery</td></tr>
<tr><td>Manager</td><td>often holds equity: likes risk at the expense of senior</td></tr>
<tr><td>Trustee, custodian</td><td>only monitors compliance with rules</td></tr>
</tbody></table>`],
      ['sd-sim', '3. Simulation', 'Default rate and correlation', T`
<ol><li>Estimate hazard rates, recovery and correlation.</li><li>Simulate correlated default times with a copula.</li><li>For each path send the cash flows through the waterfall.</li><li>Record the return or value of each tranche; average and quantiles.</li></ol>
<viz vizRho>
<viz vizD01>
<table class="t"><thead><tr><th></th><th>Default probability up</th><th>Correlation up</th></tr></thead><tbody>
<tr><td>Equity</td><td>value falls</td><td>value rises</td></tr>
<tr><td>Mezzanine</td><td>value falls</td><td>depends on the level of PD</td></tr>
<tr><td>Senior</td><td>value falls</td><td>value falls</td></tr>
</tbody></table>
<h3>Other risks</h3>
<p>Systematic risk: even with a diversified pool a senior tranche is exposed to one thing, a general crisis. Tranche thinness: a thin mezzanine tranche is either intact or gone. And granularity: a few large loans make the result bumpy.</p>`],
      ['sd-imp', '4. Implied correlation', 'Read from prices', T`
<viz vizImp>
<h3>Why do people do it?</h3>
<ul><li><b>Issuers:</b> cheaper funding, less capital tied up, fees.</li><li><b>Investors:</b> access to loans they cannot grant themselves, tailor-made risk, higher spread for the same rating.</li></ul>
<p>Continue: <a href="#/frm2cr/securitisation">Securitisation</a>, <a href="#/frm2cr/creditderiv">Credit derivatives</a>, basics in <a href="#/cfa1fi/abs">Asset-backed securities (CFA)</a> and <a href="#/caia1sp/cdo">CDOs (CAIA)</a>.</p>`],
      ['sd-prac', 'In practice', 'Creating and monitoring a loan securitisation', T`
<ol class="steps">
<li><b>Select the pool</b><span class="who">originator</span><p>2,400 loans to medium-sized companies, 500 million.</p></li>
<li><b>Sell to the entity</b><span class="who">lawyers</span><p>True sale opinion.</p></li>
<li><b>Design tranches</b><span class="who">arranger</span><p>82% AAA, 12% BBB, 6% equity.</p></li>
<li><b>Simulate</b><span class="who">arranger, agency</span><p>100,000 paths; stress correlation.</p></li>
<li><b>Retain a share</b><span class="who">originator</span><p>At least 5% as required by law.</p></li>
<li><b>Sell</b><span class="who">underwriter</span><p>Insurers, banks, funds.</p></li>
<li><b>Collect and distribute</b><span class="who">servicer, trustee</span><p>Quarterly, following the waterfall.</p></li>
<li><b>Test triggers</b><span class="who">trustee</span><p>Coverage below 108%: payments to equity stop.</p></li>
</ol>`],
    ],
    deals: { dealSpv: { w: 740, h: 290, aria: 'Structure of a securitisation', nodes: { B: { x: 90, y: 70, label: 'Borrowers', sub: 'pool of loans', kind: 'mkt', w: 130 }, V: { x: 370, y: 70, label: 'Special purpose entity', sub: 'holds the pool', kind: 'me', w: 180 }, S: { x: 645, y: 70, label: 'Senior', sub: 'paid first', kind: 'bank', w: 130 }, M: { x: 645, y: 150, label: 'Mezzanine', sub: 'paid second', kind: 'bank', w: 130 }, E: { x: 645, y: 235, label: 'Equity', sub: 'the rest', kind: 'mkt', w: 130 }, O: { x: 200, y: 235, label: 'Originator', sub: 'sells the loans', kind: 'bank', w: 140 } }, edges: [{ from: 'B', to: 'V', label: 'interest, principal', color: 'c1' }, { from: 'V', to: 'S', label: '1.', color: 'c4' }, { from: 'V', to: 'M', label: '2.', color: 'c4' }, { from: 'V', to: 'E', label: '3.', color: 'c2' }, { from: 'V', to: 'O', label: 'purchase price', color: 'c3' }], caption: 'The entity is separate from the originator: if the latter fails, its creditors cannot access the pool. Payments run from top to bottom, losses from bottom to top.' } },
    viz: { vizTr, vizWf, vizRho, vizD01, vizImp },
    qa: [
      ['Explain tranching and subordination.', 'Claims to the cash flows of a pool are divided into classes with different ranks. Losses first hit the equity tranche, then mezzanine and finally senior. The lower tranches thus protect the upper ones, which may receive a better rating than the average loan. The total expected loss remains that of the pool; only its distribution changes.', ['order of losses', 'credit enhancement', 'sum unchanged']],
      ['Describe a waterfall with overcollateralisation account.', 'In each period interest from surviving loans first pays senior and mezzanine coupons. The rest, the excess spread, is paid to equity up to a maximum, and any amount beyond this goes to a reserve account together with recoveries. If interest is insufficient, the reserve is used to pay coupons. At maturity principal and reserve are paid out by rank.', ['coupons first', 'excess spread', 'reserve account']],
      ['How do default probability and correlation affect tranches?', 'A higher default probability reduces the value of all tranches. Higher correlation raises the value of equity, since the probability of very few defaults grows, and lowers the value of senior, since the probability of very many also grows. For mezzanine the effect depends on the default level: with low defaults like senior, with high defaults like equity.', ['PD bad for all', 'equity likes correlation', 'mezzanine depends']],
      ['Which conflicts of interest exist in securitisation?', 'The originator knows more about the loans than the buyers and may care less about quality if it sells everything. Arrangers have an interest in volume. Rating agencies are paid by the arranger. Servicers’ fees may influence decisions about foreclosure. Managers holding equity may choose riskier loans at the expense of senior investors. Retention rules are meant to counteract this.', ['information advantage', 'agency paid by arranger', 'retention']],
      ['What is implied correlation?', 'It is the correlation at which a model, usually with a Gaussian copula, reproduces the market price of a tranche, given default probabilities from CDS and a recovery rate. It is analogous to implied volatility. If different tranches of the same pool imply different correlations, the model does not describe the market correctly. It is quoted to compare tranches.', ['price inserted', 'like implied volatility', 'skew shows model error']],
    ],
    probs: [
      ['Loss distribution (3 points)', 'Pool 100: senior 80, mezzanine 14, equity 6. 15% of loans default, recovery 40%. Losses of the tranches?', [
        ['Pool', T`$$100\cdot 0.15\cdot 0.6 = 9$$`],
        ['Equity', T`$$6\ (100\%)$$`],
        ['Mezzanine, senior', T`$$3\ (21\%),\quad 0$$`]]],
      ['Critical default rates (2 points)', 'The same structure. At which default rates do mezzanine and senior start to lose?', [
        ['Mezzanine', T`$$6\%/0.6 = 10\%$$`],
        ['Senior', T`$$20\%/0.6 = 33.3\%$$`]]],
      ['Waterfall, year 1 (4 points)', '100 loans of 1 million at 8.5%; 4 default in the year without paying interest, recovery 40%. Senior 80 at 5%, mezzanine 14 at 9%. Equity receives at most 2 million. Payment to equity? Reserve?', [
        ['Interest', T`$$96\cdot 0.085 = 8.16$$`],
        ['Coupons', T`$$4.00 + 1.26 = 5.26$$`],
        ['Excess', T`$$2.90:\ \text{equity } 2.00,\ \text{rest } 0.90$$`],
        ['Reserve', T`$$0.90 + 4\cdot 0.4 = 2.50$$`]]],
      ['Year 2 (3 points)', 'The reserve earns 3%. Of 96 loans again 4% default (3.84). Payment to equity, reserve?', [
        ['Interest', T`$$92.16\cdot 0.085 = 7.83$$`],
        ['Excess', T`$$7.83 - 5.26 = 2.57:\ \text{equity } 2.00$$`],
        ['Reserve', T`$$2.50\cdot 1.03 + 0.57 + 1.54 = 4.69$$`]]],
      ['Total risk (2 points)', 'Expected losses: equity 68%, mezzanine 13%, senior 0.12% (widths 6, 14, 80). Expected loss of the pool? What happens if correlation rises?', [
        ['Pool', T`$$4.08 + 1.82 + 0.10 = 6.0\%$$`],
        ['Correlation', 'The total stays at 6%; equity loses less, senior more.']]],
    ],
    vignette: '<p><b>Case.</b> Fund manager Pires holds equity (0 to 6%) of a loan pool and has sold the mezzanine tranche (6 to 20%) short as a hedge. Default probability of the pool over the term is 10%, correlation 0.2. The manager of the pool also holds equity and may exchange loans. Pires’ analyst notes that market prices of equity correspond to a correlation of 0.2, those of senior to 0.45.</p>',
    mcq: [
      ['Case: if correlation rises with constant default probability, Pires:', ['gains on both positions', 'loses on both', 'gains only on equity, loses on the short position', 'is unaffected'], 0, 'Equity becomes more valuable; mezzanine, with low default probability, less valuable, which benefits a short seller.'],
      ['Case: the manager with equity has an incentive to:', ['choose riskier loans that are similar to each other', 'choose safer loans', 'diversify as much as possible', 'reduce interest income'], 0, 'Equity gains from higher spread and correlation, while senior bears the tail risk.'],
      ['Case: the different implied correlations show that:', ['the simple model does not describe the market correctly', 'arbitrage is certain', 'the pool contains no loans', 'the default probability is zero'], 0, 'With a correct model all tranches of the same pool would give the same correlation.'],
      ['Case: with recovery of 40% the mezzanine tranche starts to lose at a default rate of:', ['10%', '6%', '15%', '33%'], 0, '6% / 60%.'],
      ['Tranching changes:', ['the distribution of the expected loss, not its total', 'the total expected loss', 'the default probability of the loans', 'the recovery rate'], 0, 'Whatever senior does not bear must be borne by the others.'],
      ['Excess spread is:', ['interest on the pool minus coupons and costs', 'the CDS spread', 'the difference between senior and equity', 'the recovery'], 0, 'It is the first buffer against losses, even before equity.'],
      ['Which tranche profits from higher correlation?', ['Equity', 'Senior', 'All', 'None'], 0, 'The probability of very few defaults rises, and equity cannot lose more than its stake.'],
      ['A higher default probability:', ['reduces the value of all tranches', 'raises the value of equity', 'only affects equity', 'raises the value of senior'], 0, 'In contrast to correlation, the effect has the same sign for all.'],
      ['Which structure leaves the loans on the issuer’s balance sheet?', ['Covered bond', 'Pass-through', 'Cash CDO', 'Asset-backed security with true sale'], 0, 'Investors additionally have a claim against the issuer.'],
      ['The mezzanine tranche’s sensitivity to defaults is highest:', ['when the pool loss is expected near its range', 'with zero default probability', 'when it has already been wiped out', 'never'], 0, 'Below its range it is safe; above it there is nothing left to lose.'],
      ['Implied correlation is comparable to:', ['implied volatility for options', 'the coupon', 'the recovery rate', 'duration'], 0, 'The unknown model parameter is derived from the price.'],
      ['Rules demanding that the originator retain 5% are intended to:', ['reduce moral hazard', 'raise returns', 'increase correlation', 'avoid taxes'], 0, 'Whoever shares in losses takes more care in granting loans.'],
    ],
    sum: {
      formulas: [['tranche loss', T`$\min(\max(L-a,0),b-a)$`, ''], ['critical default rate', T`$a/(1-R)$`, ''], ['excess spread', 'interest − coupons − fees', ''], ['total', 'Σ width · expected loss = PD · LGD', '']],
      mistakes: [['Correlation harms all tranches.', 'It helps equity.'], ['Subordination removes risk.', 'It redistributes it.'], ['Recoveries paid to equity.', 'They go to the reserve or up the ranking.'], ['AAA tranche = AAA company.', 'Concentrated systematic risk.']],
      terms: [['attachment, detachment', 'start and end of a tranche’s losses'], ['CDO²', 'CDO of CDO tranches'], ['foreclosure', 'forced sale of collateral'], ['synthetic', 'via CDS instead of a sale'], ['revolving pool', 'repaid loans are replaced']],
      goals: [['Types, tranches', '<a href="#sd-tr">Part 1</a>, T1, P1, P2'], ['Waterfall, conflicts', '<a href="#sd-wf">Part 2</a>, T2, T4, P3, P4'], ['Simulation, sensitivities, risks', '<a href="#sd-sim">Part 3</a>, T3, P5'], ['Implied correlation, motives', '<a href="#sd-imp">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/portfolio">Portfolio Credit Risk</a>. Next: <a href="#/frm2cr/counterparty">Counterparty Risk and Beyond</a>.',
    },
    defs: { L: ['Loss of the pool', 'In percent of its volume.'], a: ['Attachment point', ''], b: ['Detachment point', ''], R: ['Recovery rate', ''], r: ['Correlation', ''] },
    symbols: [['L', 'L'], ['a', 'a'], ['b', 'b'], ['R', 'R'], [T`\rho`, 'r']],
    terms: [['moral hazard', 'Taking less care because others bear the consequences.'], ['hazard rates', 'Default probabilities per unit of time.'], ['true sale', 'Legally effective sale, safe if the seller fails.']],
  });
})();
