/* FRM Part II · Risk Management and Investment Management · Distress: Symptoms and Remedies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizSig(root) {
    caseLab(root, 'What is ill: the balance sheet or the business?', 'Diagnosis decides on the remedy.', [
      ['Operating margin 18% and stable, debt eight times EBITDA after a takeover.', 0, 'Good business, too much debt', 'Repair the balance sheet: swap debt into equity.'],
      ['Sales have fallen by 15% a year for five years; debt is low.', 1, 'Weak business', 'Sell, close or rebuild operations; a new balance sheet does not help.'],
      ['Auditor resigns, and 300 million of cash cannot be found.', 2, 'Loss of confidence, possible fraud', 'Secure money and evidence, new management.'],
      ['A court awards damages of twice the equity.', 3, 'Unexpected liability', 'Business is healthy; proceedings distribute the burden.'],
      ['A merger was to save 200 million a year; 30 million have been saved.', 0, 'Good business, too much debt', 'The debt was based on an unrealistic plan.'],
    ], ['Too much debt', 'Weak business', 'Fraud', 'Sudden liability']);
  }

  function vizZ(root) {
    const f = frame(root, 'Altman’s Z″', 'For non-manufacturers and private companies. Ratios relative to assets.');
    const a = slider(f.ctr, { label: 'Working capital / assets', min: -0.4, max: 0.6, step: 0.01, value: -0.05, format: h0 }, upd), b = slider(f.ctr, { label: 'Retained earnings / assets', min: -0.6, max: 0.6, step: 0.01, value: -0.12, format: h0 }, upd), c = slider(f.ctr, { label: 'EBIT / assets', min: -0.2, max: 0.3, step: 0.01, value: 0.03, format: h0 }, upd), d = slider(f.ctr, { label: 'Equity / liabilities (book)', min: -0.5, max: 3, step: 0.05, value: 0.25, format: s2 }, upd);
    function upd() {
      const T0 = [6.56 * a.value, 3.26 * b.value, 6.72 * c.value, 1.05 * d.value], z = T0.reduce((p, q) => p + q, 0);
      f.plot.innerHTML = table(['Ratio', 'Weight', 'Contribution'], [['Working capital', '6.56', s2(T0[0])], ['Retained earnings', '3.26', s2(T0[1])], ['EBIT', '6.72', s2(T0[2])], ['Equity', '1.05', s2(T0[3])], ['<b>Z″</b>', '', `<b>${s2(z)}</b>`]], [4]);
      f.out.innerHTML = `<span>${z < 1.1 ? '<b>Danger zone</b> (below 1.1)' : z > 2.6 ? 'Safe zone (above 2.6)' : 'Grey zone'}</span>`;
      explain(f.calc, [['', T`Z'' = 6.56\cdot ${FP(a.value, 2)} + 3.26\cdot ${FP(b.value, 2)} + 6.72\cdot ${FP(c.value, 2)} + 1.05\cdot ${FP(d.value, 2)} = ${F(z, 2)}`], ['Accounting looks back. A company does not die of ratios, but of lack of cash: next chart.', null]]);
    }
    upd();
  }

  function vizWk(root) {
    const f = frame(root, 'Thirteen weeks of cash', 'Opening balance 12 million; expected weekly net flows from the plan.');
    const X = [3, -4, -5, 2, -6, -3, 4, -5, 1, -2, 3, 2, 1], o = slider(f.ctr, { label: 'Opening balance', min: 0, max: 40, step: 1, value: 12, format: n0 }, upd), l = slider(f.ctr, { label: 'Undrawn credit line', min: 0, max: 20, step: 1, value: 0, format: n0 }, upd), s = slider(f.ctr, { label: 'Customers pay less (share of inflows)', min: 0, max: 0.5, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      let v = o.value; const D = [[0, v]].concat(X.map((x, i) => [i + 1, v += x > 0 ? x * (1 - s.value) : x])), m = D.reduce((p, q) => q[1] < p[1] ? q : p), k = D.find(q => q[1] + l.value < 0);
      draw(f.plot, { height: 190, x: { domain: [0, 13], label: 'Week', format: n0 }, y: { domain: [Math.min(-6, m[1] - 2), Math.max(16, ...D.map(d => d[1])) + 1], label: 'Balance (million)', format: n0 }, series: [{ type: 'line', data: D, color: C1, width: 3 }, { type: 'points', data: D, color: C1, r: 4 }, { type: 'hline', value: -l.value, color: C2 }] });
      f.out.innerHTML = `<span>${k ? `<b>Money runs out in week ${k[0]}</b>` : 'Money suffices'}</span><span>Lowest balance ${n1(m[1]).replace('-', '−')} in week ${m[0]}</span><span>End ${n1(D[13][1]).replace('-', '−')}</span>`;
      explain(f.calc, [['Lowest point decides, not the end:', T`${o.value} + \min_t \sum_{s\le t} x_s = ${F(m[1], 1)}`], ['Whoever only looks at the end of the quarter does not see the problem.', null]]);
    }
    upd();
  }

  function vizHold(root) {
    const f = frame(root, 'Exchange offer: join or hold out?', 'Bond with a nominal of 100. Value for both depending on the probability that the company fails nevertheless.');
    const x = slider(f.ctr, { label: 'Value of the offer if the company survives', min: 20, max: 95, step: 1, value: 60, format: n0 }, upd), c = slider(f.ctr, { label: 'Recovery of exchangers on failure', min: 0, max: 90, step: 1, value: 52, format: n0 }, upd), h = slider(f.ctr, { label: 'Recovery of holdouts on failure', min: 0, max: 90, step: 1, value: 18, format: n0 }, upd), p = slider(f.ctr, { label: 'Probability of failure', min: 0, max: 1, step: 0.01, value: 0.4, format: p0 }, upd);
    function upd() {
      const A = q => (1 - q) * x.value + q * Math.min(c.value, x.value), B = q => (1 - q) * 100 + q * h.value, g = Math.min(c.value, x.value) - h.value, q0 = g > 0 ? (100 - x.value) / (100 - x.value + g) : null;
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Probability of failure', format: p0 }, y: { domain: [0, 102], label: 'Expected value', format: n0 }, legend: [{ label: 'exchange', color: C1 }, { label: 'hold out', color: C2 }], series: [{ type: 'line', data: [[0, A(0)], [1, A(1)]], color: C1, width: 3 }, { type: 'line', data: [[0, B(0)], [1, B(1)]], color: C2, width: 3 }, { type: 'vline', value: p.value, color: MUTED }] });
      f.out.innerHTML = `<span>Exchange ${n1(A(p.value))}, hold out ${n1(B(p.value))}</span><span>${q0 === null ? 'Holding out is always better' : `Exchange pays from a probability of <b>${p0(q0)}</b>`}</span>`;
      explain(f.calc, [['', q0 === null ? null : T`p^* = \frac{100 - ${x.value}}{(100 - ${x.value}) + (${F(Math.min(c.value, x.value), 0)} - ${h.value})} = ${P(q0, 0)}`], ['Everybody waits for the concession of the others. Therefore exchangers receive collateral or vote for the removal of protective clauses as they leave (exit consent).', null]]);
    }
    upd();
  }

  function vizWf(root) {
    const f = frame(root, 'Who receives what? Who wants what?', 'Claims: super senior 120, secured 150, unsecured 100, subordinated 80.');
    const g = slider(f.ctr, { label: 'Value if the business continues', min: 0, max: 600, step: 10, value: 300, format: n0 }, upd), l = slider(f.ctr, { label: 'Value on liquidation', min: 0, max: 600, step: 10, value: 180, format: n0 }, upd);
    function upd() {
      const C = [['Super senior', 120], ['Secured', 150], ['Unsecured', 100], ['Subordinated', 80], ['Shareholders', 1e9]], W = v => { let r = v; return C.map(c => { const q = Math.min(c[1], r); r -= q; return q; }); }, A = W(g.value), B = W(l.value), k = A.findIndex((q, i) => q < C[i][1]);
      f.plot.innerHTML = table(['Class', 'Continuation', 'Liquidation', 'Prefers'], C.map((c, i) => [c[0] + (i === k && i < 4 ? ' <b>(fulcrum)</b>' : ''), n0(A[i]) + (i < 4 ? ` (${p0(A[i] / c[1])})` : ''), n0(B[i]) + (i < 4 ? ` (${p0(B[i] / c[1])})` : ''), A[i] === B[i] ? 'the quicker one' : A[i] > B[i] ? 'continuation' : 'liquidation']), k < 4 ? [k] : []);
      f.out.innerHTML = `<span>${g.value > l.value ? `Continuation creates <b>${n0(g.value - l.value)}</b> of additional value` : 'Liquidation is better for all together'}</span>`;
      explain(f.calc, [['Absolute priority: a lower class receives something only if the higher one is fully satisfied.', null], ['A class whose recovery is the same in either case wants the money fast; the lower ones always want time, since they own an option.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/distress', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · New reading',
    title: 'Distress: Symptoms and Remedies',
    lead: 'A company almost never collapses from one day to the next. First the report comes later than usual, then a finance director leaves “for personal reasons”, then somebody negotiates about a covenant, and one Friday the money for wages is missing. Two skills are in demand: to recognise the signs earlier than others, and then not to choose the remedy before the diagnosis.',
    tex: T`p^* = \frac{100-\htmlClass{c-beta}{X}}{(100-X)+(\htmlClass{c-prem}{R_c}-R_h)}`,
    legend: [['c-beta', 'value of the exchange offer'], ['c-prem', 'recoveries on failure: exchangers and holdouts']],
    story: [
      ['di-sig', '<path d="M10 34 H34 L44 14 L58 54 L70 26 L78 34 H110" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Warning signs', 'One is chance, five are not'],
      ['di-mod', '<rect x="20" y="10" width="80" height="46" fill="none" stroke="currentColor" stroke-width="5"/><path d="M30 44 H50 M30 34 H62 M30 24 H42" stroke="currentColor" stroke-width="5"/><circle cx="82" cy="36" r="9" fill="var(--hero-accent)"/>', 'Models', 'Score and cash plan'],
      ['di-res', '<path d="M20 54 L52 22 M46 14 L62 30" stroke="currentColor" stroke-width="8"/><path d="M70 50 H104 M87 33 V66" stroke="var(--hero-accent)" stroke-width="7"/>', 'Restructuring', 'Time, cash, less debt'],
      ['di-rec', '<path d="M20 12 H100 L88 26 H32 Z M36 30 H84 L74 42 H46 Z" fill="currentColor"/><path d="M50 46 H70 L60 60 Z" fill="var(--hero-accent)"/>', 'Recovery', 'Where the value runs out'],
    ],
    secs: [
      ['di-theory', '0. Theory', 'Illness with two causes', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Financial distress</b><p>The business earns money, but debt is too high.</p></div>
<div><b>Economic distress</b><p>The business itself destroys value.</p></div>
<div><b>Covenant</b><p>Promise to the lender; its breach is an early warning.</p></div>
<div><b>Forbearance</b><p>Lender temporarily waives its rights.</p></div>
<div><b>Exchange offer</b><p>Old bonds for new ones with lower value and better security.</p></div>
<div><b>Holdout</b><p>Creditor who refuses and hopes for full repayment.</p></div>
<div><b>Chapter 11</b><p>US court procedure for reorganisation.</p></div>
<div><b>Fulcrum</b><p>Class in which the value runs out.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Edward Altman published his Z-score in 1968 with data on 66 companies, using a mainframe computer for the discriminant analysis. It is still found in every credit terminal today. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: first diagnosis, then remedy</h3>
<p>Compare value as a going concern with liquidation value. If the first is higher, the balance sheet has to be cut; otherwise the business should be sold or closed. Creditors together want the greater value; individually often something else.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Value can be estimated.</b> The whole dispute is about this number: juniors estimate high, seniors low.</p>
<p><b>2. Ranking is respected.</b> In negotiation it is deviated from, to gain time.</p>
<p><b>3. There is still money.</b> Without liquidity one no longer negotiates, one files.</p>
</div>`],
      ['di-sig', '1. Warning signs', 'One is chance, five are not', T`
<table class="t"><thead><tr><th>Financial</th><th>Non-financial</th></tr></thead><tbody>
<tr><td>covenant breached or barely complied with</td><td>unnecessarily complicated group structure</td></tr>
<tr><td>late reports, changed definitions of EBITDA</td><td>finance director, auditor or fiscal year changes</td></tr>
<tr><td>aggressive revenue recognition, one-off gains</td><td>promises not kept</td></tr>
<tr><td>credit line drawn fully</td><td>suppliers demand payment in advance</td></tr>
<tr><td>interest paid in kind</td><td>changed willingness to take risks</td></tr>
</tbody></table>
<viz vizSig>
<p>Causes: good business with too much debt; weak business; sudden liability; loss of confidence by fraud; unrealistic plan.</p>`],
      ['di-mod', '2. Models', 'Score and cash plan', T`
<viz vizZ>
<viz vizWk>
<p>The thirteen-week cash plan is the most important instrument: one line per week and payment, updated weekly, with an analysis of deviations. Lenders demand it before talking.</p>
<p>Market signals usually are faster: bond prices below 80, CDS spreads above 1,000 basis points, implied volatility. Models: <a href="#/frm2cr/scoringrating">Scoring and rating</a>, <a href="#/frm2cr/defaultprob">Default probabilities</a>.</p>`],
      ['di-res', '3. Restructuring', 'Time, cash, less debt', T`
<table class="t"><thead><tr><th>Aim</th><th>Tool</th></tr></thead><tbody>
<tr><td>Time</td><td>reservation of rights, forbearance, waiver or change of covenants</td></tr>
<tr><td>Cash</td><td>sale of assets, sale and leaseback, secured loan, equity cure by the owner</td></tr>
<tr><td>Less debt</td><td>buyback below par, exchange offer, debt for equity</td></tr>
<tr><td>Better operations</td><td>new management, cost reduction, cash plan</td></tr>
<tr><td>Last resort</td><td>sale, court reorganisation, liquidation</td></tr>
</tbody></table>
<viz vizHold>
<h3>Why don’t they agree by themselves?</h3>
<ul><li><b>Holdout:</b> everybody hopes for the concession of the others.</li><li><b>Debt overhang:</b> owners do not finance even good projects, as the benefit goes to creditors.</li><li><b>Risk shifting:</b> owners with nothing left to lose gamble.</li><li><b>Ranking:</b> secured creditors want a quick sale, junior ones time.</li></ul>
<p>Out of court: cheap, quick, quiet, but does not bind holdouts. In court: moratorium, new financing with priority, minority can be outvoted; but expensive, and customers leave. In between: the pre-packaged bankruptcy, negotiated in advance and finished in weeks.</p>`],
      ['di-rec', '4. Recovery', 'Where the value runs out', T`
<viz vizWf>
<deal dealDi>
<h3>Chapter 11 in brief</h3>
<ol><li>Petition; automatic stay of all collection.</li><li>DIP financing: new money with priority.</li><li>Classes are formed; plan and disclosure statement.</li><li>Vote per class: two thirds of the amount and more than half of the voters.</li><li>Court confirms; dissenting classes can be bound (cram-down) if absolute priority is respected.</li></ol>
<p>Average recoveries: first-lien loans about 65 to 80%, senior unsecured bonds about 40 to 50%, subordinated 20 to 30%; lower in recessions and for loans with few covenants. Liability management exercises, in which some creditors overtake others through new priority debt, have become frequent since 2020: read the contract before you rely on ranking.</p>
<p>Default and recovery in models: <a href="#/frm2cr/subprime">Credit cases</a>, <a href="#/cfa2corp/restructuring">CFA: restructuring</a>.</p>`],
      ['di-prac', 'In practice', 'A lender’s first month', T`
<ol class="steps">
<li><b>Day 1</b><span class="who">analyst</span><p>Covenant statement late, leverage 6.9 against 7.0 permitted.</p></li>
<li><b>Day 3</b><span class="who">lawyer</span><p>Check collateral: registered everywhere?</p></li>
<li><b>Day 5</b><span class="who">lender</span><p>Letter reserving all rights; waive nothing.</p></li>
<li><b>Week 2</b><span class="who">consultant</span><p>13-week plan: money until week 6.</p></li>
<li><b>Week 2</b><span class="who">consultant</span><p>Diagnosis: two plants healthy, one makes losses.</p></li>
<li><b>Week 3</b><span class="who">all</span><p>Forbearance for 60 days against reporting and a fee.</p></li>
<li><b>Week 4</b><span class="who">owner</span><p>Fresh equity of 15 or loss of control.</p></li>
<li><b>Afterwards</b><span class="who">all</span><p>Sale of the third plant; debt from 7 to 4.5 × EBITDA.</p></li>
</ol>`],
    ],
    deals: { dealDi: { w: 740, h: 180, aria: 'Reorganisation in court', nodes: { C: { x: 95, y: 80, label: 'Company', sub: 'files petition', kind: 'me', w: 130 }, D: { x: 280, y: 80, label: 'DIP lender', sub: 'new money first', kind: 'bank', w: 130 }, V: { x: 465, y: 80, label: 'Classes', sub: 'vote on the plan', kind: 'mkt', w: 140 }, N: { x: 650, y: 80, label: 'New company', sub: 'fulcrum owns it', kind: 'me', w: 140 } }, edges: [{ from: 'D', to: 'C', label: '', color: 'c2' }, { from: 'D', to: 'V', label: '', color: 'muted' }, { from: 'V', to: 'N', label: '', color: 'c1' }], caption: 'Old shares normally become worthless. Whoever owned the fulcrum debt owns the company afterwards.' } },
    viz: { vizSig, vizZ, vizWk, vizHold, vizWf },
    qa: [
      ['Distinguish financial from economic distress and state the remedies.', 'In financial distress operations create value but debt is too high: reduce debt by exchange, buyback, debt for equity or court reorganisation. In economic distress operations destroy value: sell, restructure or liquidate. The criterion is the value as a going concern against liquidation value.', ['two causes', 'remedies', 'criterion']],
      ['Which steps come first when a borrower is in trouble?', 'Gain time and preserve cash: reserve rights, agree forbearance, prepare a thirteen-week cash plan and check collateral. Only then follow diagnosis and appropriate restructuring.', ['time', 'cash plan', 'diagnosis']],
      ['What is the holdout problem, and how is it solved?', 'Those who refuse an exchange profit from others’ concessions, so that each prefers to wait and the offer fails although it is good for all together. Remedies: better security for exchangers, exit consents, minimum acceptance, or a court procedure with majority vote.', ['incentive', 'remedies']],
      ['Why are covenants important, and what follows from their absence?', 'They give lenders a say before payment fails. Without them (cov-lite) discussion begins later, when more value has been lost, and recoveries tend to be lower.', ['early say', 'cov-lite']],
      ['Explain absolute priority and the fulcrum security.', 'A lower class receives something only when higher classes are completely satisfied, unless they agree otherwise. The class in which the value runs out is the fulcrum: it is partly paid, usually receives the new shares and thus control, and hence decides on the plan.', ['ranking', 'control']],
    ],
    probs: [
      ['Holdout (3 points)', 'Offer value 55; recovery of exchangers 48, holdouts 20. Threshold? With a failure probability of 50%?', [
        ['Threshold', T`$$\frac{45}{45 + 28} = 61.6\%$$`],
        ['At 50%', T`$$51.5\ \text{versus}\ 60: \text{hold out}$$`]]],
      ['Z″ (2 points)', '−5%, −12%, 3%, 0.25. Value and zone?', [
        ['Value', T`$$-0.33 - 0.39 + 0.20 + 0.26 = -0.26$$`],
        ['Zone', 'Danger zone (below 1.1).']]],
      ['Waterfall (3 points)', 'Value 300 and 180 on liquidation; claims 120, 150, 100, 80. Recovery of secured and unsecured in both cases? Fulcrum?', [
        ['Continuation', T`$$100\%;\ 30\%$$`],
        ['Liquidation', T`$$40\%;\ 0$$`],
        ['Fulcrum', 'The unsecured class.']]],
      ['Cash plan (3 points)', 'Opening 12; +3, −4, −5, +2, −6, −3, +4, −5, +1, −2, +3, +2, +1. When is money short, how much is missing?', [
        ['Balances', T`$$15, 11, 6, 8, 2, -1, 3, -2, -1, -3, 0, 2, 3$$`],
        ['Answer', 'Week 6; the greatest gap is 3 million in week 10.']]],
      ['Debt overhang (3 points)', 'Debt 100, assets 60. A project costs 10 and is worth 25. Do owners invest? What if creditors reduce the debt to 65?', [
        ['Without', T`$$60 + 25 = 85 \lt 100: \text{no}$$`],
        ['With', T`$$85 - 65 = 20 \gt 10: \text{yes}$$`],
        ['Creditors', T`$$65\ \text{instead of}\ 60$$`]]],
    ],
    vignette: '<p><b>Case.</b> Chain Magpie: EBITDA 80, stable margins; debt: first-lien 300, second-lien 150, bonds 200 (all falling due in 18 months); going-concern value 6 × EBITDA, liquidation value 260. Report three weeks late, credit line fully drawn, finance director gone. The owner proposes to exchange bonds for new second-lien debt worth 50; on failure exchangers would receive 35, holdouts 10. The market puts the probability of failure at 45%.</p>',
    mcq: [
      ['Case: the diagnosis is:', ['financial distress: business sound, debt too high', 'economic distress', 'fraud', 'no distress'], 0, 'Stable margins, but 650 of debt against a value of 480.'],
      ['Case: the fulcrum class at a value of 480 is:', ['the bonds', 'first lien', 'second lien', 'shares'], 0, '480 − 300 − 150 = 30 for bonds of 200.'],
      ['Case: threshold probability of failure for exchange:', ['67%', '45%', '50%', '33%'], 0, '50/(50 + 25).'],
      ['Case: with 45% the bondholder individually prefers:', ['to hold out', 'to exchange', 'is indifferent', 'to demand liquidation'], 0, 'Holding out yields 59.5, exchange 43.25.'],
      ['The first document demanded in distress is:', ['a thirteen-week cash plan', 'a five-year plan', 'the marketing plan', 'last year’s annual report'], 0, 'It shows how long there is time to negotiate.'],
      ['Debt overhang means that:', ['owners do not finance good projects because creditors benefit', 'debt is repaid early', 'creditors take too much risk', 'interest is too low'], 0, 'New money first fills the gap of old creditors.'],
      ['An advantage of a court procedure over a private agreement is:', ['a dissenting minority can be bound', 'lower costs', 'confidentiality', 'higher speed always'], 0, 'This solves the holdout problem.'],
      ['DIP financing receives priority in order to:', ['induce lenders to give fresh money during the procedure', 'punish old creditors', 'protect shareholders', 'save taxes'], 0, 'Without it operations would stop.'],
      ['A secured creditor covered fully in liquidation tends to:', ['favour a quick sale', 'favour a long procedure', 'demand shares', 'support shareholders'], 0, 'Waiting brings only risk.'],
      ['Z″ below 1.1 means:', ['high risk of failure according to the model', 'certain failure', 'investment grade', 'undervaluation'], 0, 'It is a statistical signal requiring examination.'],
      ['Exit consent:', ['exchangers vote for weakening the old bond’s protection', 'the owner agrees to leave', 'the court approves the plan', 'the lender waives interest'], 0, 'This makes holding out less attractive.'],
      ['Several warning signs together, such as late report, new auditor and drawn credit line, should lead to:', ['immediate closer examination and safeguarding of rights', 'waiting for default', 'increasing the loan', 'selling at any price'], 0, 'Early action preserves options and value.'],
    ],
    sum: {
      formulas: [['holdout threshold', T`$p^*=\frac{100-X}{(100-X)+(R_c-R_h)}$`, ''], ['Z″', T`$6.56X_1+3.26X_2+6.72X_3+1.05X_4$`, '< 1.1 danger'], ['recovery', T`$\frac{\min(C,\ V-S)}{C}$`, 'S: higher-ranking claims']],
      mistakes: [['Remedy first.', 'Diagnosis first.'], ['Quarter-end cash is fine.', 'Lowest week.'], ['Good for all = accepted.', 'Holdout.'], ['Shares recover.', 'Mostly worthless.']],
      terms: [['waiver', 'one-time dispensation'], ['cram-down', 'confirmation against a class'], ['DIP', 'debtor in possession'], ['first lien', 'first-ranking collateral'], ['equity cure', 'owner contributes to satisfy covenant']],
      goals: [['Symptoms, causes', '<a href="#di-sig">Part 1</a>, T1'], ['Prediction', '<a href="#di-mod">Part 2</a>, T2, P2, P4'], ['Tools, conflicts', '<a href="#di-res">Part 3</a>, T3, T4, P1, P5'], ['Ranking, procedure', '<a href="#di-rec">Part 4</a>, T5, P3']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2im/privatemarkets">Investing in Private Markets</a>. Next: <a href="#/frm2im/madoff">Madoff: A Riot of Red Flags</a>.',
    },
    defs: { p: ['Threshold probability of failure', ''], X: ['Value of the offer; X₁…X₄: ratios of the score', ''], c: ['Recovery of exchangers on failure', ''], h: ['Recovery of holdouts on failure', ''], Z: ['Altman’s score for non-manufacturers', ''], C: ['Claim of the class', ''], V: ['Value of the company', ''], S: ['Higher-ranking claims', ''] },
    symbols: [["Z''", 'Z'], ['p^*', 'p'], ['R_c', 'c'], ['R_h', 'h'], ['X_1', 'X'], ['X_2', 'X'], ['X_3', 'X'], ['X_4', 'X'], ['X', 'X'], ['C', 'C'], ['V', 'V'], ['S', 'S']],
    terms: [['EBITDA', 'Earnings before interest, taxes and depreciation.'], ['CDS spreads', 'Annual price of default insurance.'], ['moratorium', 'Legal suspension of payments.']],
  });
})();
