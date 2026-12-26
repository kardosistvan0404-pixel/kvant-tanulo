/* FRM Part I · Foundations of Risk Management · Enterprise Risk Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizConc(root) {
    const f = frame(root, 'Below every threshold, and still too much', 'Exposure of five business lines to commercial property in one city (million). Each line reports above 100; the group’s limit is 350.');
    const N = ['Corporate loans', 'Mortgage bank', 'Trading book', 'Asset management', 'Insurance'], V = [90, 85, 60, 75, 70];
    const S = N.map((n, i) => slider(f.ctr, { label: n, min: 0, max: 150, step: 5, value: V[i], format: n0 }, upd));
    function upd() {
      const X = S.map(s => s.value), t = X.reduce((a, b) => a + b, 0), r = X.filter(x => x > 100), m = Math.max(t, 350);
      f.plot.innerHTML = bars(X.map((x, i) => ({ label: N[i], w: 100 * x / m, color: x > 100 ? C2 : C1, text: n0(x) })).concat([{ label: 'Reported to the top', w: 100 * r.reduce((a, b) => a + b, 0) / m, color: C4, text: n0(r.reduce((a, b) => a + b, 0)) }, { label: 'Group in total', w: 100 * t / m, color: t > 350 ? C2 : C5, text: n0(t) }]));
      f.out.innerHTML = `<span>Reports: <b>${r.length}</b></span><span>Use of the group limit: <b>${p0(t / 350)}</b></span><span>${t > 350 && !r.length ? '<b>Limit exceeded, no report</b>' : ''}</span>`;
      explain(f.calc, [
        ['Total:', T`${X.join(' + ')} = ${t}`],
        ['A silo sees its own share and considers it moderate, rightly so. Only somebody who adds up across lines, legal forms and risk types recognises the concentration. Here credit risk, market risk and insured risk depend on the same cause.', null],
      ]);
    }
    upd();
  }

  function vizCorr(root) {
    const f = frame(root, 'Diversification in calm times and in a crisis', 'Economic capital of five risk types, stand-alone (million).');
    const X = [60, 100, 35, 45, 30], N = ['Market', 'Credit', 'Operational', 'Business', 'Interest rate'];
    const a = slider(f.ctr, { label: 'Correlation in calm times', min: 0, max: 0.6, step: 0.05, value: 0.2, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Correlation in a crisis', min: 0, max: 1, step: 0.05, value: 0.7, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Capital available', min: 100, max: 280, step: 5, value: 180, format: n0 }, upd);
    function upd() {
      const s = 270, q = X.reduce((u, x) => u + x * x, 0), G = r => Math.sqrt((1 - r) * q + r * s * s), A = G(a.value), B = G(b.value);
      f.plot.innerHTML = bars(X.map((x, i) => ({ label: N[i], w: 100 * x / 280, color: MUTED, text: n0(x) })).concat([{ label: 'Simple sum', w: 100 * s / 280, color: C5, text: '270' }, { label: 'Calm times', w: 100 * A / 280, color: C1, text: n0(A) }, { label: 'Crisis', w: 100 * B / 280, color: C2, text: n0(B) }, { label: 'Capital available', w: 100 * k.value / 280, color: C4, text: n0(k.value) }]));
      f.out.innerHTML = `<span>Diversification benefit: <b>${p0(1 - A / s)}</b> → <b>${p0(1 - B / s)}</b></span><span>${B > k.value ? `Gap in a crisis: <b>${n0(B - k.value)}</b> million` : 'Capital is sufficient in a crisis too'}</span>`;
      explain(f.calc, [
        ['Calm times:', T`\sqrt{(1 - ${F(a.value, 2)})\cdot ${F(q, 0)} + ${F(a.value, 2)}\cdot 270^2} = ${F(A, 0)}`],
        ['Crisis:', T`\sqrt{(1 - ${F(b.value, 2)})\cdot ${F(q, 0)} + ${F(b.value, 2)}\cdot 270^2} = ${F(B, 0)}`],
        ['Every silo has kept its own limit, and nevertheless the group lacks capital, because the types of risk no longer average out. For this reason enterprise-wide scenarios accompany the correlation model.', null],
      ]);
    }
    upd();
  }

  function vizTcor(root) {
    const f = frame(root, 'Total cost of risk: how large a deductible?', 'A group has on average 8 loss events a year (exponentially distributed sizes). The insurer takes the part of each loss above the deductible.');
    const m = slider(f.ctr, { label: 'Average loss per event (million)', min: 0.2, max: 5, step: 0.1, value: 1.5, format: n1 }, upd);
    const l = slider(f.ctr, { label: 'Insurer’s surcharge on expected loss', min: 0.1, max: 1.5, step: 0.05, value: 0.5, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Cost of capital', min: 0.04, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Deductible per event (million)', min: 0, max: 15, step: 0.25, value: 1, format: n2 }, upd);
    function upd() {
      const M = m.value, ret = x => 8 * M * (1 - Math.exp(-x / M)), pr = x => (1 + l.value) * 8 * M * Math.exp(-x / M), v = x => 8 * (2 * M * M - 2 * M * Math.exp(-x / M) * (x + M)), cap = x => k.value * 2.6 * Math.sqrt(Math.max(0, v(x))), tot = x => ret(x) + pr(x) + cap(x), X = linspace(0, 15, 60), best = X.reduce((q, x) => (tot(x) < tot(q) ? x : q), 0);
      draw(f.plot, { height: 220, x: { domain: [0, 15], label: 'Deductible (million)', format: n0 }, y: { domain: [0, tot(0) * 1.1], label: 'Million a year', format: n0 }, legend: [{ label: 'premium', color: C4 }, { label: 'own losses', color: C5 }, { label: 'capital', color: C2 }, { label: 'total', color: C1 }], series: [[pr, C4, 2.4], [ret, C5, 2.4], [cap, C2, 2.4], [tot, C1, 3.4]].map(g => ({ type: 'line', data: X.map(x => [x, g[0](x)]), color: g[1], width: g[2] })).concat([{ type: 'vline', value: d.value, color: MUTED }]) });
      f.out.innerHTML = `<span>Total: <b>${n2(tot(d.value))}</b> million a year</span><span>Without a deductible: ${n2(tot(0))}</span><span>Cheapest at about <b>${n1(best)}</b></span>`;
      explain(f.calc, [
        ['Own expected losses:', T`8\cdot ${F(M, 1)}\cdot(1 - e^{-${F(d.value, 2)}/${F(M, 1)}}) = ${F(ret(d.value), 2)}`],
        ['Premium:', T`${F(1 + l.value, 2)}\cdot 8\cdot ${F(M, 1)}\cdot e^{-${F(d.value, 2)}/${F(M, 1)}} = ${F(pr(d.value), 2)}`],
        ['Cost of capital for fluctuations (2.6 standard deviations):', T`${P(k.value, 0)}\cdot 2.6\cdot ${F(Math.sqrt(v(d.value)), 2)} = ${F(cap(d.value), 2)}`],
        ['A large group diversifies small losses itself: insuring them means exchanging money with the insurer for a fee. Subsidiaries that each insure separately with small deductibles pay too much; the decision belongs at the level of the enterprise. (Very large single losses remain a reason to insure the upper part.)', null],
      ]);
    }
    upd();
  }

  function vizMap(root) {
    const f = frame(root, 'Risk map: not every product is equal', 'Six risks by frequency and impact. The line joins points with the same expected loss.');
    const el = slider(f.ctr, { label: 'Expected loss of the line (million a year)', min: 0.5, max: 10, step: 0.5, value: 2, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Loss that threatens the enterprise (million)', min: 50, max: 1000, step: 50, value: 300, format: n0 }, upd);
    const D = [['card fraud', 20, 0.1], ['processing errors', 12, 0.25], ['IT outage', 0.5, 12], ['mis-selling', 0.1, 150], ['cyber attack', 0.04, 400], ['liquidity run', 0.01, 900]];
    function upd() {
      const lx = x => Math.log10(x), Y = linspace(-1, 3.2, 40);
      draw(f.plot, { height: 240, x: { domain: [-2.3, 1.6], label: 'Events a year', format: v => (Number.isInteger(v) ? ['0.01', '0.1', '1', '10'][v + 2] || '' : '') }, y: { domain: [-1.3, 3.3], label: 'Loss per event (million)', format: v => (Number.isInteger(v) ? ['0.1', '1', '10', '100', '1,000'][v + 1] || '' : '') }, legend: [{ label: 'same expected loss', color: C4 }, { label: 'threatens the enterprise', color: C2 }], series: [{ type: 'line', data: Y.map(y => [lx(el.value) - y, y]).filter(p => p[0] >= -2.3 && p[0] <= 1.6), color: C4, dash: true, width: 2.4 }, { type: 'hline', value: lx(s.value), color: C2 }, { type: 'points', data: D.filter(d => d[2] < s.value).map(d => [lx(d[1]), lx(d[2])]), color: C1, r: 6 }, { type: 'points', data: D.filter(d => d[2] >= s.value).map(d => [lx(d[1]), lx(d[2])]), color: C2, r: 7 }], labels: D.map(d => ({ x: lx(d[1]), y: lx(d[2]), text: d[0] })) });
      const T1 = D.filter(d => d[2] >= s.value).map(d => d[0]);
      f.out.innerHTML = `<span>Threatening: <b>${T1.length ? T1.join(', ') : 'none'}</b></span>`;
      explain(f.calc, [
        ['Card fraud and cyber attack:', T`20\cdot 0.1 = 2,\qquad 0.04\cdot 400 = 16\ \text{million a year}`],
        ['A ranking by expected loss mixes a nuisance with a threat to existence. Enterprise risk management first asks: what can kill us? Then: what costs us much? Both axes are logarithmic.', null],
      ]);
    }
    upd();
  }

  function vizGrow(root) {
    const f = frame(root, 'How a small error becomes an enterprise risk', 'A faulty part is fitted into cars; or an unsuitable product is sold by a bank. Every month the number rises.');
    const n = slider(f.ctr, { label: 'Units sold per month (thousand)', min: 5, max: 200, step: 5, value: 60, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cost per unit to put right (thousand)', min: 0.1, max: 3, step: 0.1, value: 0.6, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Months until somebody at the top hears of it', min: 1, max: 48, step: 1, value: 18, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Additional loss of reputation per month of silence', min: 0, max: 0.1, step: 0.01, value: 0.03, format: p0 }, upd);
    function upd() {
      const L = x => n.value * c.value * x * (1 + r.value * x), X = linspace(0, 48, 48);
      draw(f.plot, { height: 200, x: { domain: [0, 48], label: 'Months', format: n0 }, y: { domain: [0, L(48) * 1.05], label: 'Million', format: n0 }, legend: [{ label: 'total damage', color: C2 }, { label: 'direct costs only', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, L(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, n.value * c.value * x]), color: MUTED, dash: true, width: 2.4 }, { type: 'vline', value: t.value, color: C4 }] });
      f.out.innerHTML = `<span>Damage at discovery: <b>${n0(L(t.value))}</b> million</span><span>If reported after one month: <b>${n0(L(1))}</b></span>`;
      explain(f.calc, [
        ['Damage:', T`${n.value}\cdot ${F(c.value, 1)}\cdot ${t.value}\cdot(1 + ${F(r.value, 2)}\cdot ${t.value}) = ${F(L(t.value), 0)}\ \text{million}`],
        ['The risk did not grow because the fault became worse, but because nobody passed it on. Escalation channels and a culture in which bad news is welcome are therefore part of risk management, not of politeness.', null],
      ]);
    }
    upd();
  }

  function vizCult(root) {
    const f = frame(root, 'Near misses: more reports, less risk?', 'Two departments with different openness report their near misses.');
    const n = slider(f.ctr, { label: 'Actual near misses a year', min: 20, max: 400, step: 10, value: 150, format: n0 }, upd);
    const o = slider(f.ctr, { label: 'Share reported', min: 0.02, max: 1, step: 0.02, value: 0.2, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Causes removed per 10 reports', min: 0, max: 1, step: 0.1, value: 0.5, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Probability that a near miss becomes a serious loss', min: 0.001, max: 0.03, step: 0.001, value: 0.01, format: p1 }, upd);
    function upd() {
      const Y = [1, 2, 3, 4, 5]; let a = n.value; const A = [], S = [], Rr = []; Y.forEach(() => { A.push(a); const r = a * o.value; Rr.push(r); S.push(a * p.value); a *= Math.exp(-0.02 * r * e.value); });
      f.plot.innerHTML = table(['Year', 'Actual near misses', 'Reported', 'Expected serious losses'], Y.map((y, i) => [`${y}`, n0(A[i]), n0(Rr[i]), n2(S[i])]), [4]);
      f.out.innerHTML = `<span>Serious losses in five years: <b>${n1(S.reduce((u, x) => u + x, 0))}</b></span><span>Without any reports: <b>${n1(5 * n.value * p.value)}</b></span>`;
      explain(f.calc, [
        ['Reports in the first year:', T`${n.value}\cdot ${P(o.value, 0)} = ${F(Rr[0], 0)}`],
        ['Near misses in the second year (each removed cause prevents 20% of them):', T`${n.value}\cdot e^{-0.02\cdot ${F(Rr[0], 0)}\cdot ${F(e.value, 1)}} = ${F(A[1], 0)}`],
        ['A department with few reports may be safe or silent. Whoever punishes reports or uses their number as a target ruins the indicator: this is the difference between an indicator and a lever.', null],
      ]);
    }
    upd();
  }

  function vizScen(root) {
    const f = frame(root, 'One story, all risk types', 'Scenario: recession with rising interest rates. Effects on a bank with risk-weighted assets of 60 billion and capital of 7.2 billion (amounts in billion).');
    const g = slider(f.ctr, { label: 'Fall in economic output', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Rise in interest rates (points)', min: 0, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Fall in property prices', min: 0, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Interaction between the effects', min: 0, max: 1, step: 0.1, value: 0.5, format: p0 }, upd);
    function upd() {
      const cr = 60 * g.value * 0.5 * (1 + w.value * h.value * 2), mk = 25 * r.value * 3.2, fu = 40 * r.value * 0.3 * (1 + w.value * g.value * 10), pr = 8 * h.value * 0.4, inc = 1.1 * (1 - 6 * g.value), tot = cr + mk + fu + pr - inc, c0 = 7.2 / 60, c1 = (7.2 - tot) / 60, m = Math.max(cr, mk, fu, pr, Math.abs(inc), 0.1);
      f.plot.innerHTML = bars([['Loan losses', cr, C2], ['Bond portfolio', mk, C2], ['Dearer funding', fu, C2], ['Property', pr, C2], ['Operating profit', inc, inc >= 0 ? C1 : C2]].map(a => ({ label: a[0], w: 100 * Math.abs(a[1]) / m, color: a[2], text: n2(a[1]) })));
      f.out.innerHTML = `<span>Capital ratio: <b>${p1(c0)}</b> → <b>${p1(c1)}</b></span><span>${c1 < 0.045 ? '<b>Below the minimum</b>' : c1 < 0.08 ? 'Buffers used' : 'Bearable'}</span>`;
      explain(f.calc, [
        ['Net loss:', T`${F(cr, 2)} + ${F(mk, 2)} + ${F(fu, 2)} + ${F(pr, 2)} - ${pr1(inc)} = ${F(tot, 2)}`],
        ['Ratio afterwards:', T`\frac{7.2 - ${pr1(tot)}}{60} = ${P(c1, 1)}`],
        ['The strength of a scenario is not its accuracy, but that all departments calculate the same story. The sensitivities used here are invented for illustration.', null],
      ]);
    }
    upd();
  }
  const pr1 = x => (x < 0 ? `(${F(x, 2)})` : F(x, 2));

  const vizTool = root => caseLab(root, 'Sensitivity, stress test or scenario?', 'Classify each analysis.', [
    ['How does VaR change if only volatility rises by one point?', 0, 'Part 4', 'One variable of the model.'],
    ['A cyber attack paralyses payments for four days; customers withdraw money; the press reports; the supervisor intervenes.', 2, 'Part 4', 'A narrative with consequences.'],
    ['Shares −40%, interest rates +300 basis points, spreads +400: what remains of capital?', 1, 'Part 4', 'Several variables to extremes.'],
    ['Which discount rate makes the project worthless?', 0, 'Part 4', ''],
    ['Repeat of the crash of October 1987 with today’s portfolio.', 1, 'Part 4', 'Historical stress test.'],
    ['Which chain of events would ruin us? Work backwards.', 2, 'Part 4', 'Reverse stress test in narrative form.'],
  ], ['Sensitivity analysis', 'Stress test', 'Scenario analysis']);

  const vizSilo = root => caseLab(root, 'Silo or enterprise?', 'Which statement comes from which world?', [
    ['“Credit risk is not our business, ask the credit department.”', 0, 'Part 1', ''],
    ['“Before we hedge the dollar, we look at whether the subsidiary in Texas has the opposite position.”', 1, 'Part 1', ''],
    ['“Every subsidiary buys its own fire insurance.”', 0, 'Part 2', ''],
    ['“The new product must bear the capital costs which it causes in a stress scenario.”', 1, 'Part 1', ''],
    ['“We measure market risk with VaR, credit risk in volumes and operational risk with traffic lights.”', 0, 'Part 1', 'Apples and oranges.'],
    ['“The risk officer sits at the table when strategy is discussed.”', 1, 'Part 1', ''],
  ], ['Silo', 'Enterprise-wide']);

  KT.chapter({
    id: 'frm1fd/erm', level: 'F1',
    kicker: 'FRM Part I · Foundations of Risk Management · Chapter 8',
    title: 'Enterprise Risk Management',
    lead: 'Every department keeps its limits, every report is green, and the bank collapses. How is that possible? Because risks do not respect organisation charts. Enterprise risk management looks at the whole: what adds up, what cancels out, what can kill us, and how do people here talk about errors?',
    tex: T`\htmlClass{c-beta}{\text{risk of the whole}} \ne \sum\htmlClass{c-prem}{\text{risks of the parts}}`,
    legend: [['c-beta', 'what threatens the enterprise'], ['c-prem', 'what each silo reports']],
    story: [
      ['er-why', '<rect x="10" y="10" width="22" height="44" rx="4" fill="currentColor" opacity=".5"/><rect x="38" y="10" width="22" height="44" rx="4" fill="currentColor" opacity=".5"/><rect x="66" y="10" width="22" height="44" rx="4" fill="currentColor" opacity=".5"/><path d="M6 32 H114" stroke="var(--hero-accent)" stroke-width="6"/>', 'From silos to the whole', 'What nobody sees alone'],
      ['er-dim', '<path d="M60 6 L104 26 L90 56 H30 L16 26 Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="34" r="10" fill="var(--hero-accent)"/>', 'Five dimensions', 'Goals, structure, metrics, strategies, culture'],
      ['er-cul', '<circle cx="36" cy="24" r="10" fill="currentColor"/><circle cx="84" cy="24" r="10" fill="currentColor"/><path d="M18 56 C18 38 54 38 54 56 M66 56 C66 38 102 38 102 56" fill="currentColor"/><path d="M50 14 H70" stroke="var(--hero-accent)" stroke-width="5"/>', 'Risk culture', 'What happens when nobody is watching?'],
      ['er-scn', '<path d="M12 32 H44 M44 32 L74 12 M44 32 L74 32 M44 32 L74 52" stroke="currentColor" stroke-width="4"/><circle cx="84" cy="12" r="6" fill="currentColor"/><circle cx="84" cy="32" r="6" fill="currentColor"/><circle cx="84" cy="52" r="7" fill="var(--hero-accent)"/>', 'Scenarios', 'One story for all'],
    ],
    secs: [
      ['er-theory', '0. Theory', 'Seeing the whole', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Enterprise risk management (ERM)</b><p>Managing all material risks of a firm together, linked with strategy and capital.</p></div>
<div><b>Silo</b><p>Department which manages its own risk without looking left or right.</p></div>
<div><b>Risk concentration</b><p>Many positions depend on the same cause.</p></div>
<div><b>Risk culture</b><p>Values and habits that determine how people deal with risks.</p></div>
<div><b>Tone at the top</b><p>What the leaders actually do, not only say.</p></div>
<div><b>Total cost of risk</b><p>Losses + premiums + controls + capital costs.</p></div>
<div><b>Scenario analysis</b><p>Thinking a coherent story through to its financial consequences.</p></div>
<div><b>Stress test</b><p>Calculating with extreme values.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1950s large American companies noticed that every factory bought its own insurance, and appointed an “insurance buyer” for the group. That was the first enterprise-wide risk management. In the 1990s banks created the post of chief risk officer; the first person with this title is said to have been James Lam at GE Capital in 1993. The crisis of 2007 to 2009 revealed how much was still missing: at several banks the trading book had built up precisely those mortgage risks that the credit department had just reduced. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the total is different from the sum</h3>
<ul>
<li><b>Smaller</b>, when risks cancel out: whoever hedges each separately pays too much.</li>
<li><b>Larger</b>, when they reinforce each other: whoever measures each separately holds too little capital.</li>
<li><b>Different</b>, when one kind turns into another: Northern Rock had few bad loans, but financed itself in the capital market. When this closed in August 2007, doubts about credit quality in America became a run on a bank in Newcastle.</li>
</ul>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Risks can be expressed in a common measure.</b> Economic capital permits comparison, but hides very different degrees of uncertainty.</p>
<p><b>2. Dependence is estimated reasonably.</b> Data on common extreme events hardly exist.</p>
<p><b>3. The top is willing to listen.</b> A CRO without influence is a change of nameplate.</p>
<p><b>4. Culture can be influenced.</b> But it arises mainly in teams, and it shows only under pressure.</p>
</div>`],
      ['er-why', '1. From silos to the whole', 'What nobody sees alone', T`
<table class="t"><thead><tr><th></th><th>Silo approach</th><th>ERM</th></tr></thead><tbody>
<tr><td>View</td><td>by risk type or business line</td><td>across all, with diversification and concentration</td></tr>
<tr><td>Metrics</td><td>different in each department</td><td>common ones: economic capital, stress loss</td></tr>
<tr><td>Hedging</td><td>each risk individually</td><td>net, and as part of the total cost</td></tr>
<tr><td>Link to strategy</td><td>after the decision</td><td>before the decision</td></tr>
<tr><td>Responsibility</td><td>department heads</td><td>CRO, global risk committee, board</td></tr>
</tbody></table>
<viz vizConc>
<viz vizCorr>
<h3>Four reasons for ERM</h3>
<ol>
<li><b>Top to bottom:</b> threats to existence come first, not what is easy to measure.</li>
<li><b>Bottom to top:</b> small errors in a branch may become enterprise risks.</li>
<li><b>Concentrations and interactions</b> between types of risk become visible.</li>
<li><b>Retention:</b> the firm decides as a whole how much risk it bears itself, and saves money.</li>
</ol>
<viz vizGrow>
<viz vizSilo>`],
      ['er-dim', '2. Five dimensions', 'Goals, structure, metrics, strategies, culture', T`
<table class="t"><thead><tr><th>Dimension</th><th>Contains</th><th>Test question</th></tr></thead><tbody>
<tr><td><b>Goals</b></td><td>risk appetite, limits, risk-sensitive targets</td><td>Would a project be rejected because of appetite?</td></tr>
<tr><td><b>Structure</b></td><td>board, risk committee, CRO, reporting lines</td><td>Who can stop a transaction?</td></tr>
<tr><td><b>Identification and metrics</b></td><td>stress tests, economic capital, risk maps, indicators</td><td>Do we know our ten largest risks?</td></tr>
<tr><td><b>Strategies</b></td><td>avoid, reduce, transfer, retain, at enterprise level</td><td>Do two units hedge against each other?</td></tr>
<tr><td><b>Culture</b></td><td>tone at the top, openness, responsibility, pay</td><td>What happened to the last person who warned?</td></tr>
</tbody></table>
<viz vizMap>
<viz vizTcor>
<p>Research does not show unambiguously that ERM raises the value of a firm; partly because it is difficult to observe from outside whether it is lived or only exists on paper. A CRO on the organisation chart is easy to count, influence is not.</p>`],
      ['er-cul', '3. Risk culture', 'What happens when nobody is watching?', T`
<table class="t"><thead><tr><th>Indicator (Financial Stability Board)</th><th>How can it be observed?</th></tr></thead><tbody>
<tr><td><b>Tone at the top</b></td><td>Do leaders keep to limits themselves? Do they ask about risks?</td></tr>
<tr><td><b>Accountability</b></td><td>Does each important risk have an owner? Are rules on escalation used?</td></tr>
<tr><td><b>Communication and challenge</b></td><td>May one disagree? Is dissent minuted?</td></tr>
<tr><td><b>Incentives</b></td><td>Are violations punished even if they brought a profit?</td></tr>
</tbody></table>
<viz vizCult>
<h3>Five difficulties</h3>
<ol>
<li><b>Indicator or lever?</b> As soon as a bonus depends on an indicator, it is embellished.</li>
<li><b>Education for all?</b> A common language is needed from the branch to the board.</li>
<li><b>Place and time:</b> there is no single culture; every team has its own.</li>
<li><b>Cycle:</b> in good times warnings are considered old-fashioned.</li>
<li><b>Flood of data:</b> surveys and e-mails can be evaluated, but what do they mean, and where does surveillance begin?</li>
</ol>`],
      ['er-scn', '4. Scenarios', 'One story for all', T`
<viz vizTool>
<viz vizScen>
<table class="t"><thead><tr><th>Strengths of scenarios</th><th>Weaknesses</th></tr></thead><tbody>
<tr><td>no probability needed, only plausibility</td><td>no probability: how important is the result?</td></tr>
<tr><td>story is understood by everyone</td><td>limited number; the decisive one may be missing</td></tr>
<tr><td>reveal chains and interactions</td><td>often follow the last crisis</td></tr>
<tr><td>lead to emergency plans and warning signals</td><td>imagination stops where it becomes uncomfortable</td></tr>
<tr><td>independent of historical data</td><td>quality hard to examine</td></tr>
</tbody></table>
<p>Before 2007 scenarios often existed only on paper: mild, separate for each risk type, without consequences. Today supervisors prescribe macroeconomic scenarios over several quarters (see <a href="#/frm1fd/governance">The Governance of Risk Management</a>). Good firms add their own, tailored to their weak points, and use the results for limits, prices and strategy.</p>
<h3>ERM in strategic decisions</h3>
<p>The largest risks are often taken in the board room: an acquisition, a business model based on short-term money, entry into a new market. If the risk function is asked only afterwards, all that is left to it is to insure the furniture of a house built on sand.</p>`],
      ['er-prac', 'In practice', 'The annual cycle of an ERM programme', T`
<ol class="steps">
<li><b>January: Risk interviews</b><span class="who">ERM team</span><p>Twenty managers: what keeps you awake? What did we narrowly escape last year?</p></li>
<li><b>February: Top ten</b><span class="who">risk committee</span><p>Shortlist by threat to existence, not by ease of measurement; an owner for each.</p></li>
<li><b>March: Deep dives</b><span class="who">owners</span><p>One page each: cause, chain, early signals, countermeasures.</p></li>
<li><b>April: Scenario workshop</b><span class="who">all departments</span><p>One common story; everyone calculates the effect on their area.</p></li>
<li><b>June: Aggregate</b><span class="who">risk, finance</span><p>Effect on capital, liquidity and profit, including interactions.</p></li>
<li><b>September: Strategy</b><span class="who">board</span><p>Results flow into budget, limits, insurance programme.</p></li>
<li><b>November: Culture</b><span class="who">human resources, audit</span><p>Anonymous survey, comparison with the number of near misses and breaches.</p></li>
<li><b>December: Look back</b><span class="who">CRO</span><p>Which risk occurred that was not on the list? This question is the best check of the programme.</p></li>
</ol>`],
    ],
    viz: { vizConc, vizCorr, vizGrow, vizSilo, vizMap, vizTcor, vizCult, vizTool, vizScen },
    qa: [
      ['Define enterprise risk management and contrast it with the silo approach.', 'ERM is the integrated management of all material risks of a firm, linked with strategy, capital and culture. In silos each department manages its own type with its own metrics. Consequences: concentrations and interactions are overlooked, opposite positions are hedged twice and risks are included in strategy too late. ERM uses common metrics, a CRO with access to the board and enterprise-wide scenarios.', ['integrated', 'metrics, structure', 'consequences of silos']],
      ['Give four benefits of ERM.', 'It directs attention to risks that threaten existence; reveals risks growing unnoticed in business lines; shows concentrations and correlations between types of risk; and optimises retention and transfer, since the whole firm diversifies better than any one part. In addition it takes capital costs under stress into account in pricing and strategy and gives confidence to supervisors and rating agencies.', ['threats', 'bottom up', 'interaction', 'optimised retention']],
      ['What is risk culture, and why is it difficult to measure?', 'It is the totality of values, habits and unspoken rules by which employees recognise, discuss and treat risks. Indicators such as survey results, reported near misses or disciplinary measures are ambiguous: few reports may mean safety or fear. If they are linked to pay, they are manipulated. Moreover culture differs from team to team and shows its true face only under pressure.', ['values and habits', 'ambiguous indicators', 'manipulation, differences']],
      ['Distinguish sensitivity analysis, stress test and scenario analysis.', 'Sensitivity analysis changes a single parameter and observes the result; it reveals which inputs matter. A stress test sets one or several variables to extreme values, often without a story. Scenario analysis develops a coherent narrative, determines from it which variables change and how, and follows effects through the whole firm, including reactions of customers and supervisors.', ['one variable', 'extreme values', 'narrative']],
      ['Why should the decision on insurance and deductibles be made at enterprise level?', 'A large group can bear small and medium losses itself because they average out across many units; an insurer would demand expected loss plus a surcharge. A single subsidiary sees only its own fluctuating results and insures too much. At enterprise level one compares premium, retained losses and cost of capital, and insures only the part that could truly hurt the group.', ['diversification', 'surcharge', 'total cost of risk']],
    ],
    probs: [
      ['Concentration (2 points)', 'Five lines have exposures to the same city: 90, 85, 60, 75 and 70 million. Reporting threshold 100 each, group limit 350. What is reported, what is true?', [
        ['Reported', 'Nothing.'],
        ['Actual', T`$$380\ \Rightarrow\ 109\%\ \text{of the limit}$$`]]],
      ['Diversification (3 points)', 'Stand-alone capital: 60, 100, 35, 45, 30. Total with a correlation of 0.2 and of 0.7?', [
        ['Preparation', T`$$\sum x = 270,\quad \sum x^2 = 17{,}750$$`],
        ['0.2', T`$$\sqrt{0.8\cdot 17{,}750 + 0.2\cdot 72{,}900} = 170$$`],
        ['0.7', T`$$\sqrt{0.3\cdot 17{,}750 + 0.7\cdot 72{,}900} = 237$$`]]],
      ['Deductible (3 points)', '8 losses a year, average 1.5 million (exponential). The insurer demands a surcharge of 50%. Expected cost (without capital) with full insurance and with a deductible of 3 million?', [
        ['Full insurance', T`$$1.5\cdot 12 = 18.0$$`],
        ['Own losses', T`$$12\cdot(1 - e^{-2}) = 10.38$$`],
        ['Premium and total', T`$$1.5\cdot 12\cdot e^{-2} = 2.44\ \Rightarrow\ 12.8\ \text{million}$$`]]],
      ['Risk map (2 points)', 'Card fraud: 20 cases of 0.1 million a year. Cyber attack: 400 million once in 25 years. Expected losses? Priorities?', [
        ['Values', T`$$2\ \text{and}\ 16\ \text{million a year}$$`],
        ['Priority', 'Fraud belongs in the price. The attack threatens existence: prevention, emergency plan, insurance.']]],
      ['Escalation (2 points)', 'A faulty product: 60,000 units a month, 600 each to put right. Damage if reported after 1 month and after 18 months (additional 3% for reputation per month)?', [
        ['1 month', T`$$36\cdot 1.03 = 37\ \text{million}$$`],
        ['18 months', T`$$36\cdot 18\cdot 1.54 = 998\ \text{million}$$`]]],
    ],
    mcq: [
      ['The main weakness of silo-based risk management:', ['concentrations across departments remain unseen', 'too many scenarios', 'excessive attention to culture', 'no risk type is measured'], 0, 'Three departments may each hold a harmless amount against the same customer. Only the sum is dangerous.'],
      ['Which is NOT one of the four FSB indicators of risk culture?', ['number of risk models used', 'tone at the top', 'accountability', 'effective communication and challenge'], 0, 'The fourth is incentives.'],
      ['Northern Rock failed primarily because of:', ['dependence on wholesale funding', 'losses on derivatives trading', 'fraud by an employee', 'high defaults on its own mortgages'], 0, 'Its mortgages were relatively good. When money market investors stayed away in 2007, the money for daily business was missing.'],
      ['An increase in reported near misses after training most likely indicates:', ['greater openness', 'a deterioration in safety', 'a rise in serious losses', 'errors in the statistics'], 0, 'Previously the events also occurred, only nobody mentioned them. Falling numbers may be a worse sign.'],
      ['Changing one parameter while all others remain constant is:', ['sensitivity analysis', 'scenario analysis', 'reverse stress testing', 'enterprise risk mapping'], 0, 'One learns which variable matters. A scenario changes several together.'],
      ['An advantage of scenario analysis over VaR:', ['it can include events for which there are no data', 'it gives exact probabilities', 'it is always objective', 'it needs no assumptions'], 0, 'What has not happened yet does not appear in historical data, but can be imagined. The probabilities remain a matter of judgement.'],
      ['Two capital amounts of 80 and 60 with correlation 0.5 give a total of about:', ['122', '140', '100', '70'], 0, '√(6,400 + 3,600 + 4,800).'],
      ['A captive insurer allows a group to:', ['bear small and medium losses itself in an organised way', 'avoid all risks', 'transfer strategic risks to the state', 'dispense with a CRO'], 0, 'Instead of paying a premium to a stranger, the group collects it itself. Large losses are often passed on to reinsurers.'],
      ['The best time to involve risk management in an acquisition is:', ['before the decision', 'after signing', 'at the first loss', 'only if the supervisor demands it'], 0, 'Afterwards only the consequences can be managed. Before signing, the price or the decision may still be changed.'],
      ['“Any breach of a limit is punished, even if it brought a profit.” This illustrates:', ['incentives that support risk culture', 'a silo mentality', 'a lack of challenge', 'excessive retention'], 0, 'If a profit excuses the breach, everyone learns that limits do not apply. Consistent treatment teaches the opposite.'],
      ['Why is the enterprise the right level for prioritising risks?', ['A risk that looks big to a unit may be trivial for the whole, and vice versa.', 'Units have no data.', 'Only the board may know risks.', 'Limits exist only at group level.'], 0, 'An exchange rate risk may be cancelled by another unit. Only at the top does one see the net amount.'],
      ['Total cost of risk contains:', ['retained losses, premiums, control and capital costs', 'only insurance premiums', 'only expected loss', 'fines and taxes only'], 0, 'Everything risk costs belongs in it, including what is spent on preventing it. Premiums alone ignore the retained part.'],
    ],
    sum: {
      formulas: [['aggregated capital', T`$\sqrt{(1-\rho)\sum x^2 + \rho\left(\sum x\right)^2}$`, 'equal correlations'], ['total cost of risk', 'losses + premiums + controls + capital costs', 'minimise'], ['retained part', T`$m(1 - e^{-d/m})$`, 'exponential losses, deductible d'], ['expected loss', 'frequency · severity', 'but look at severity first']],
      mistakes: [['All limits kept, so all is well.', 'The total may be too large.'], ['Few reports = safe.', 'Perhaps nobody dares to report.'], ['Rank by expected loss only.', 'Threats to existence first.'], ['Scenario = forecast.', 'It is a “what if”.']],
      terms: [['ERM', 'enterprise risk management'], ['silo', 'isolated risk department'], ['tone at the top', 'example set by the leaders'], ['key risk culture indicators', 'observable signs of culture'], ['near miss', 'error without damage, by luck'], ['reverse stress test', 'what would ruin us?']],
      goals: [['ERM, comparison with silos', 'Parts 0 and 1, T1'], ['Benefits and costs, motivation', '<a href="#er-why">Part 1</a>, T2, P1, P2'], ['Governance and dimensions of a programme', '<a href="#er-dim">Part 2</a>, T5, P3, P4'], ['Risk culture', '<a href="#er-cul">Part 3</a>, T3, P5'], ['Scenario analysis, stress tests, strategy', '<a href="#er-scn">Part 4</a>, T4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fd/data">Risk Data Aggregation and Reporting</a>. Next: <a href="#/frm1fd/disasters">Learning From Financial Disasters</a>.',
    },
    defs: { rho: ['Correlation', 'the same for all pairs'], x: ['Stand-alone capital of a risk type', ''], m: ['Average loss per event', ''], d: ['Deductible', 'part of each loss borne by the firm'] },
    symbols: [[T`\rho`, 'rho'], ['x', 'x'], ['m', 'm'], ['d', 'd']],
    terms: [['economic capital', 'Capital needed to survive unexpected loss at a chosen confidence level.'], ['deductible', 'Part of a loss that the insured party pays itself.'], ['mis-selling', 'Selling unsuitable products to customers.'], ['wholesale funding', 'Money from professional lenders instead of depositors.'], ['escalation', 'Passing a problem on to a higher level.']],
  });
})();
