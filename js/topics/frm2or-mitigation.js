/* FRM Part II · Operational Risk and Resilience · Risk Mitigation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizCtl(root) {
    caseLab(root, 'Preventive, detective, corrective or directive?', 'Ask: does it act before, during or after the event, or does it instruct?', [
      ['Whoever enters a payment cannot release it.', 0, 'Preventive', 'Segregation of duties removes the opportunity.'],
      ['Daily reconciliation of accounts finds a wrong entry.', 1, 'Detective', 'The error has happened; the earlier it is found, the cheaper it is.'],
      ['Data are restored from last night’s back-up.', 2, 'Corrective', 'Probability is unchanged, damage is lower.'],
      ['Annual training on handling customer data.', 3, 'Directive', 'Policies, training and role descriptions tell people what to do.'],
      ['A second data centre takes over automatically.', 2, 'Corrective', 'Redundancy limits the consequences.'],
      ['The system refuses orders above the limit.', 0, 'Preventive', 'Automated and hard to circumvent.'],
      ['Algorithm reports unusual card payments to the customer.', 1, 'Detective', 'If the payment is held until the customer confirms, it becomes preventive.'],
    ], ['Preventive', 'Detective', 'Corrective', 'Directive']);
  }

  function vizAut(root) {
    const f = frame(root, 'Automating a control: which risk replaces which?', 'Own example: checking payments.');
    const n = slider(f.ctr, { label: 'Payments a year (thousand)', min: 10, max: 2000, step: 10, value: 500, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Human misses (per 10,000 payments)', min: 1, max: 50, step: 1, value: 12, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Machine misses (per 10,000 payments)', min: 0, max: 10, step: 0.5, value: 1, format: n1 }, upd);
    const q = slider(f.ctr, { label: 'Probability of a programming error a year', min: 0, max: 0.2, step: 0.01, value: 0.03, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Loss if it occurs (million)', min: 0, max: 50, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const L = 0.9, c = 0.08, A = n.value * h.value / 10 * L / 1000 + n.value * c * 10 / 1000, B1 = n.value * m.value / 10 * L / 1000, B2 = q.value * s.value, B3 = 0.12, x = Math.max(A, B1 + B2 + B3);
      f.plot.innerHTML = bars([{ label: 'Human: errors and wages', off: 0, w: 100 * A / x, color: C2, text: n2(A) }, { label: 'Machine: small errors', off: 0, w: 100 * B1 / x, color: C1, text: n2(B1) }, { label: 'Machine: programming error', off: 100 * B1 / x, w: 100 * B2 / x, color: C4, text: n2(B2) }, { label: 'Machine: operation', off: 100 * (B1 + B2) / x, w: 100 * B3 / x, color: MUTED, text: n2(B3) }]);
      f.out.innerHTML = `<span>Human: <b>${n2(A)} million</b> a year</span><span>Machine: <b>${n2(B1 + B2 + B3)} million</b> on average, worst year <b>${n1(s.value + B1 + B3)}</b></span>`;
      explain(f.calc, [
        ['Errors of the human control (900 per missed error) and wages (0.80 per check):', T`${n.value * 1000}\cdot ${F(h.value / 10000, 4)}\cdot 900 + ${n.value * 1000}\cdot 0.80 = ${F(A, 2)}\ \text{million}`],
        ['Many small errors disappear, a rare large one appears: frequency falls, the tail grows. Automation therefore needs change control, tests and an emergency stop.', null],
      ]);
    }
    upd();
  }

  function vizTes(root) {
    const f = frame(root, 'How sure is one after a sample?', 'Re-performance of a control on n transactions.');
    const p = slider(f.ctr, { label: 'True failure rate of the control', min: 0, max: 0.2, step: 0.005, value: 0.04, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Sample size', min: 5, max: 200, step: 5, value: 25, format: n0 }, upd);
    function upd() {
      const X = linspace(0, 200, 100), a = 1 - (1 - p.value) ** n.value, u = 1 - 0.05 ** (1 / n.value);
      draw(f.plot, { height: 180, x: { domain: [0, 200], label: 'Sample size', format: n0 }, y: { domain: [0, 1.05], label: 'P(at least one failure is found)', format: p0 }, series: [{ type: 'line', data: X.map(k => [k, 1 - (1 - p.value) ** k]), color: C1, width: 3 }, { type: 'points', data: [[n.value, a]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Found with probability <b>${p0(a)}</b></span><span>If nothing is found, the failure rate may still be up to <b>${p1(u)}</b> (95%)</span>`;
      explain(f.calc, [['Probability that the sample contains at least one failure:', T`1 - (1 - ${F(p.value, 3)})^{${n.value}} = ${P(a, 1)}`], ['Upper limit without a finding:', T`1 - 0.05^{1/${n.value}} = ${P(u, 1)}`]]);
    }
    upd();
  }

  function vizHum(root) {
    caseLab(root, 'Slip, mistake or violation?', 'The remedy depends on the type of error.', [
      ['An operator knows the procedure but presses the wrong key.', 0, 'Slip or lapse', 'Improve the environment: layout, fewer interruptions, plausibility check.'],
      ['A new employee applies last year’s rule in good faith.', 1, 'Mistake', 'Knowledge or rule is wrong: training, clearer instructions.'],
      ['A trader enters fictitious hedges.', 2, 'Violation', 'Intentional: supervision, sanctions, culture.'],
      ['The team shares a password because the log-in takes four minutes.', 2, 'Violation', 'Routine violation: often a sign of a badly designed process. Repair the process as well.'],
      ['After an interruption a step in the checklist is omitted.', 0, 'Slip or lapse', 'Memory lapse: tick off steps.'],
      ['An adviser misjudges a product as low risk.', 1, 'Mistake', 'Knowledge-based error.'],
    ], ['Slip or lapse', 'Mistake', 'Violation']);
  }

  function vizIns(root) {
    const f = frame(root, 'Insurance: price of a quieter result', 'Fire, liability, cyber: losses are lognormal, one event with probability q a year.');
    const q = slider(f.ctr, { label: 'Probability of an event a year', min: 0.01, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Median loss (million)', min: 0.5, max: 20, step: 0.5, value: 4, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'Deductible (million)', min: 0, max: 20, step: 0.5, value: 2, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Limit of cover (million)', min: 5, max: 100, step: 5, value: 40, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Loading on the expected claim', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const R = rng(3), Z = [], N = 20000, g = [], h = []; for (let i = 0; i < N; i++) Z.push(m.value * Math.exp(1.2 * normal(R))); const pay = Z.map(x => Math.min(c.value, Math.max(0, x - d.value))), ep = q.value * mean(pay), prem = ep * (1 + l.value); Z.forEach((x, i) => { const on = i / N < q.value; g.push(on ? x : 0); h.push((on ? x - pay[i] : 0) + prem); });
      const Q = v => [...v].sort((a, b) => a - b)[Math.floor(0.995 * N)], a = Q(g), b = Q(h), M = Math.max(a, b);
      f.plot.innerHTML = bars([{ label: 'Without: average', off: 0, w: 100 * mean(g) / M, color: MUTED, text: n2(mean(g)) }, { label: 'With: average', off: 0, w: 100 * mean(h) / M, color: MUTED, text: n2(mean(h)) }, { label: 'Without: 1 in 200 years', off: 0, w: 100 * a / M, color: C2, text: n1(a) }, { label: 'With: 1 in 200 years', off: 0, w: 100 * b / M, color: C1, text: n1(b) }]);
      f.out.innerHTML = `<span>Premium <b>${n2(prem)} million</b></span><span>Average cost rises by <b>${n2(mean(h) - mean(g))}</b>, the bad year falls by <b>${n1(a - b)}</b></span>`;
      explain(f.calc, [['Premium:', T`${F(ep, 2)}\cdot (1 + ${F(l.value, 2)}) = ${F(prem, 2)}`], ['On average insurance costs money. It is worthwhile where a loss would hurt more than proportionately: rare and large. Frequent small losses are cheaper to bear oneself.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/mitigation', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 5',
    title: 'Risk Mitigation',
    lead: 'In 2012 a trading firm destroyed its capital in 45 minutes because old program code had been left on one of eight servers. No criminal, no crisis, no bad luck: a forgotten step. This chapter is about what one does against it: four kinds of response, four kinds of control, tests that deserve the name, and the insight that human error is usually a symptom and not a cause.',
    tex: T`\text{residual risk} = \text{inherent risk} - \htmlClass{c-beta}{\text{controls}} - \htmlClass{c-prem}{\text{transfer}}`,
    legend: [['c-beta', 'prevent, detect, correct, direct'], ['c-prem', 'insurance, outsourcing']],
    story: [
      ['mi-ctl', '<path d="M60 6 L98 18 V34 C98 48 80 56 60 60 C40 56 22 48 22 34 V18 Z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M44 32 L56 44 L78 22" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Controls', 'Four kinds, and testing them'],
      ['mi-new', '<path d="M14 52 H50 V30 H80 V12 H106" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="50" cy="30" r="6" fill="var(--hero-accent)"/><circle cx="80" cy="12" r="6" fill="var(--hero-accent)"/>', 'New initiatives', 'Products, projects, mergers'],
      ['mi-tra', '<rect x="10" y="22" width="34" height="22" fill="currentColor"/><path d="M50 33 H76 M68 24 L78 33 L68 42" stroke="var(--hero-accent)" stroke-width="6" fill="none"/><path d="M84 40 A14 14 0 0 1 112 40 Z M98 40 V56" stroke="currentColor" stroke-width="5" fill="none"/>', 'Risk transfer', 'And what stays at home'],
      ['mi-hum', '<circle cx="60" cy="18" r="10" fill="none" stroke="currentColor" stroke-width="5"/><path d="M40 56 C40 38 80 38 80 56" fill="none" stroke="currentColor" stroke-width="5"/><path d="M92 12 L106 26 M106 12 L92 26" stroke="var(--hero-accent)" stroke-width="6"/>', 'Human error', 'A symptom, not a cause'],
    ],
    secs: [
      ['mi-theory', '0. Theory', 'Tolerate, treat, transfer, terminate', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Four Ts</b><p>Tolerate, treat, transfer, terminate: possible responses to a risk.</p></div>
<div><b>Key control</b><p>Sufficient by itself to prevent a risk or its impact.</p></div>
<div><b>Secondary control</b><p>Complements a key control.</p></div>
<div><b>Segregation of duties</b><p>Nobody can start and finish a critical transaction alone.</p></div>
<div><b>Design effectiveness</b><p>Could the control work at all?</p></div>
<div><b>Operating effectiveness</b><p>Is it actually carried out?</p></div>
<div><b>RTO and RPO</b><p>Permitted downtime; permitted loss of data measured in time.</p></div>
<div><b>BCM</b><p>Business continuity management.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1935 a prototype of the B-17 bomber crashed because the experienced pilots had forgotten to release a lock. Boeing did not demand more training but invented the checklist for pilots. The aircraft then flew 1.8 million miles without an accident. Seventy years later the same idea reduced deaths in operating theatres. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: change conditions, not people</h3>
<p>A good process makes the right thing easy and the wrong thing difficult. A control added afterwards is always more expensive than a process in which the error cannot arise.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. More controls mean less risk.</b> Wrong if they are badly designed: they give false security.</p>
<p><b>2. Transferred risk is gone.</b> Accountability to customers and regulators always stays.</p>
<p><b>3. Controls create no new risk.</b> Automation replaces human error by technology and model risk.</p>
</div>`],
      ['mi-ctl', '1. Controls', 'Four kinds, and testing them', T`
<table class="t"><thead><tr><th>Response</th><th>When?</th></tr></thead><tbody>
<tr><td>Tolerate</td><td>risk low, or already well controlled</td></tr>
<tr><td>Treat</td><td>the normal case: controls</td></tr>
<tr><td>Transfer</td><td>rare and large, insurable</td></tr>
<tr><td>Terminate</td><td>outside appetite; revenue disappears too</td></tr>
</tbody></table>
<viz vizCtl>
<viz vizAut>
<h3>Badly designed controls</h3>
<ul><li><b>Optimistic:</b> signature under 400 pages just before closing time.</li><li><b>Collective:</b> two people check the same, each relies on the other. Better: from different departments, with clear responsibility.</li><li><b>More of the same:</b> after a failure a third check of the same kind.</li></ul>
<h3>Four kinds of test, rising in strength</h3>
<table class="t"><thead><tr><th>Test</th><th>Suitable for</th></tr></thead><tbody>
<tr><td>Self-certification</td><td>secondary controls, low risk</td></tr>
<tr><td>Examination of documents</td><td>automated controls, moderate assurance</td></tr>
<tr><td>Observation</td><td>manual key controls</td></tr>
<tr><td>Re-performance</td><td>key controls for high risks; strongest</td></tr>
</tbody></table>
<viz vizTes>`],
      ['mi-new', '2. New initiatives', 'Products, projects, mergers', T`
<h3>Approving new products</h3>
<p>Every new product, market, system or process passes a committee: business case, assessment by risk, compliance, legal, IT, operations, then pilot, review after six months.</p>
<table class="t"><thead><tr><th>Phase of a project</th><th>Task of risk management</th></tr></thead><tbody>
<tr><td>Initiation</td><td>assess risks before the decision</td></tr>
<tr><td>Planning</td><td>workshops, risk register, measures</td></tr>
<tr><td>Execution</td><td>indicators, regular review, go or no-go</td></tr>
<tr><td>Closing</td><td>lessons learned</td></tr>
</tbody></table>
<h3>Mergers and acquisitions</h3>
<p>The buyer inherits all risks including lawsuits about the past. Particularly dangerous is integration: two systems, two cultures, key people leaving, customers who receive two letters.</p>
<h3>Reducing impact: from crisis to normality</h3>
<deal dealCri>
<p><b>RPO</b> determines how often data are saved, <b>RTO</b> how quickly one must be running again. In a crisis three things count: speed, competence, transparency. Two teams work in parallel, one on technology, one on communication, under one member of the executive board.</p>`],
      ['mi-tra', '3. Risk transfer', 'And what stays at home', T`
<viz vizIns>
<h3>Usual policies</h3>
<p>Crime and fidelity, professional indemnity (errors and omissions), directors and officers, property, business interruption, employment practice, cyber.</p>
<h3>Limits of insurance</h3>
<ul><li>payment comes late: liquidity gap;</li><li>exclusions and disputes; fines are usually not insurable;</li><li>insurer may fail;</li><li>moral hazard: less care.</li></ul>
<p>In the standardised approach recoveries reduce net losses in the loss component. Outsourcing moves the activity but not accountability: <a href="#/frm2or/outsourcing">Outsourcing</a>.</p>
<h3>Reputation</h3>
<p>It cannot be transferred. It is protected before a crisis by good conduct and relations with stakeholders and in a crisis by openness: admit, apologise, repair, explain what has been changed. Concealment regularly costs more than the event.</p>`],
      ['mi-hum', '4. Human error', 'A symptom, not a cause', T`
<viz vizHum>
<h3>Improving processes</h3>
<table class="t"><thead><tr><th>Method</th><th>Core</th></tr></thead><tbody>
<tr><td>Prevention through design</td><td>build in safety when designing the process</td></tr>
<tr><td>Checklists, standards</td><td>memory is unreliable</td></tr>
<tr><td>Lean</td><td>remove steps without value: every step is a source of error</td></tr>
<tr><td>Six Sigma</td><td>define, measure, analyse, improve, control; at most 3.4 defects per million opportunities</td></tr>
</tbody></table>
<p>Good conditions: clear instructions, few interruptions, realistic workload, understandable screens, breaks.</p>`],
      ['mi-prac', 'In practice', 'After a wrong payment of 2 million', T`
<ol class="steps">
<li><b>Limit</b><span class="who">payments</span><p>Recall requested after 25 minutes; 1.7 million returned.</p></li>
<li><b>Inform</b><span class="who">head of payments</span><p>Risk function the same day.</p></li>
<li><b>Reconstruct</b><span class="who">second line</span><p>Template with an old account number; both checkers confirmed.</p></li>
<li><b>Look for causes</b><span class="who">team</span><p>300 releases in the last hour before cut-off.</p></li>
<li><b>Do not</b><span class="who">risk committee</span><p>Add a third signature.</p></li>
<li><b>Redesign</b><span class="who">IT and payments</span><p>Automatic comparison of name and account number; deadlines spread.</p></li>
<li><b>Test</b><span class="who">second line</span><p>Re-performance on 100 payments: no miss.</p></li>
<li><b>Check insurance</b><span class="who">finance</span><p>300,000 loss below the deductible of 500,000.</p></li>
</ol>`],
    ],
    deals: { dealCri: { w: 740, h: 180, aria: 'Four phases of a major event', nodes: { A: { x: 95, y: 80, label: 'Crisis', sub: 'minutes', kind: 'mkt', w: 130 }, B: { x: 280, y: 80, label: 'Emergency', sub: 'hours', kind: 'bank', w: 130 }, C: { x: 465, y: 80, label: 'Recovery', sub: 'RTO, RPO', kind: 'me', w: 130 }, D: { x: 650, y: 80, label: 'Restoration', sub: 'weeks', kind: 'bank', w: 130 } }, edges: [{ from: 'A', to: 'B', label: '', color: 'c2' }, { from: 'B', to: 'C', label: '', color: 'c1' }, { from: 'C', to: 'D', label: '', color: 'c1' }], caption: 'Recovery means that the most important services work again, restoration that everything is as before.' } },
    viz: { vizCtl, vizAut, vizTes, vizHum, vizIns },
    qa: [
      ['Which responses to operational risk are there?', 'Tolerate: accept low or well-controlled risk. Treat: reduce likelihood or impact by controls and better processes. Transfer: shift financial consequences through insurance or an activity through outsourcing; accountability remains. Terminate: stop the activity if risk exceeds appetite and other responses do not suffice; the revenue disappears too.', ['tolerate', 'treat', 'transfer', 'terminate']],
      ['Compare the four types of control with examples.', 'Preventive controls act before the event and reduce likelihood: segregation of duties, access rights. Detective ones recognise events quickly: reconciliation, alerts. Corrective ones reduce the impact: back-ups, redundancy, continuity plans. Directive ones prescribe behaviour: policies, training, role descriptions. The same control can change type depending on its timing.', ['before, during, after', 'examples', 'directive']],
      ['Which risks arise when controls are automated?', 'Human error is replaced by technology and model risk: programming errors, outages, bias in training data, wrong thresholds with false alarms or missed cases. An error affects all transactions at once. Remedies are tests before introduction, change control, monitoring of the control itself, manual fallback and an emergency stop with clear authority.', ['technology risk', 'scale', 'tests, emergency stop']],
      ['How are controls tested?', 'First design: can the control prevent or detect the risk? Then operation: is it carried out? Methods with rising strength are self-certification, examination of documents, observation and re-performance. The higher the inherent risk, the stronger, more frequent and larger the test. The tester must be independent of the control owner.', ['design, operation', 'four methods', 'independence']],
      ['When is insurance suitable for operational risk, and what are its limits?', 'It suits rare, large and insurable losses with known distributions; small frequent ones are cheaper to bear. On average it costs more than expected losses, but smooths results. Limits are late payment, exclusions, limits of cover, counterparty risk, moral hazard and non-insurable consequences such as fines and reputational damage.', ['rare and large', 'premium above expected loss', 'delays, exclusions']],
    ],
    probs: [
      ['Automated control (3 points)', '500,000 payments, a human misses 12 in 10,000 (900 each) and costs 0.80 per check. A machine misses 1 in 10,000, operation 120,000, 3% probability of a programming error costing 10 million. Annual costs?', [
        ['Human', T`$$540{,}000 + 400{,}000 = 940{,}000$$`],
        ['Machine', T`$$45{,}000 + 120{,}000 + 300{,}000 = 465{,}000$$`],
        ['Reading', 'Cheaper on average, but with a rare loss of 10 million.']]],
      ['Sample (3 points)', 'A control fails in 4% of cases. Probability that a sample of 25 contains at least one failure? Sample needed for 95%?', [
        ['25', T`$$1 - 0.96^{25} = 64.0\%$$`],
        ['95%', T`$$n = \frac{\ln 0.05}{\ln 0.96} = 73.4 \Rightarrow 74$$`]]],
      ['Insurance (3 points)', 'Probability of a fire 2%, loss 15 million. Premium 420,000, deductible 1 million. Expected cost with and without?', [
        ['Without', T`$$300{,}000$$`],
        ['With', T`$$420{,}000 + 0.02\cdot 1{,}000{,}000 = 440{,}000$$`],
        ['Price of certainty', T`$$140{,}000\ \text{a year}$$`]]],
      ['RPO and RTO (2 points)', 'Back-ups every 6 hours; 2,400 transactions an hour. System fails 5 hours after the last back-up and is restored after 9 hours; RPO 4, RTO 8 hours. Lost transactions? Objectives met?', [
        ['Lost data', T`$$5\cdot 2{,}400 = 12{,}000$$`],
        ['Objectives', 'Neither: 5 > 4 and 9 > 8.']]],
      ['Six Sigma (2 points)', '1.5 million account openings with 8 steps each; 4,200 errors. Defects per million opportunities?', [
        ['Opportunities', T`$$12\ \text{million}$$`],
        ['Result', T`$$350\ \text{per million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Broker Halvor introduces new trading software. For lack of time the test on one of the servers is omitted. On the first morning thousands of unintended orders are sent; 97 warning e-mails are not read, and nobody is sure who may stop the system. After 40 minutes the loss is 85 million. The broker has professional indemnity cover of 50 million with a deductible of 5 million. Management wants to add a third signature to every software release.</p>',
    mcq: [
      ['Case: the warning e-mails were:', ['a detective control without effective follow-up', 'a preventive control', 'a directive control', 'a transfer of risk'], 0, 'Detecting is useless if nobody reacts.'],
      ['Case: which control was missing during the event?', ['A corrective emergency stop with clear authority', 'Insurance', 'A policy', 'Outsourcing'], 0, 'It would not have prevented the error but reduced its 40 minutes to a few.'],
      ['Case: if cover applies in full, the net loss is:', ['35 million', '5 million', '40 million', '30 million'], 0, 'The insurer pays at most 50 million (85 − 5 = 80 exceeds the limit), leaving 35.'],
      ['Case: the third signature is an example of:', ['“more of the same”', 'prevention through design', 'segregation of duties', 'termination'], 0, 'Another control of a kind that has just failed; automated comparison of all servers would be better.'],
      ['Which is a corrective control?', ['Back-up of data', 'Password', 'Training', 'Reconciliation'], 0, 'It reduces the damage once data have been lost.'],
      ['The strongest type of control testing is:', ['re-performance', 'self-certification', 'observation', 'examination of documents'], 0, 'The tester repeats the control on a sample and compares results.'],
      ['Two colleagues of the same team check the same payments. The risk is that:', ['each relies on the other', 'the control is too expensive only', 'the number of errors doubles', 'segregation becomes too strict'], 0, 'Responsibility is diluted.'],
      ['RPO refers to:', ['the maximum acceptable loss of data', 'the maximum downtime', 'the price of insurance', 'the probability of failure'], 0, 'It determines the interval between back-ups. RTO is downtime.'],
      ['When a firm outsources its call centre:', ['it remains accountable to customers', 'it transfers all risk', 'no due diligence is needed', 'operational risk ends'], 0, 'The activity can be transferred, accountability cannot.'],
      ['An employee follows an obsolete instruction in good faith. This is:', ['a mistake', 'a slip', 'a violation', 'a fraud'], 0, 'The action was as intended but the rule was wrong: update rules and training.'],
      ['For which losses is insurance usually NOT worthwhile?', ['Frequent small ones', 'Rare large ones', 'Fire', 'Class actions'], 0, 'The premium would contain expected losses plus the insurer’s costs.'],
      ['Risk assessment of a new product should take place:', ['before the decision to launch', 'after the first loss', 'only for foreign products', 'after ten years'], 0, 'At that point design can still be changed cheaply.'],
    ],
    sum: {
      formulas: [['find at least one', T`$1-(1-p)^n$`, 'sample'], ['no finding: upper limit', T`$1-0.05^{1/n}$`, 'about 3/n'], ['insured net loss', 'loss − min(limit, loss − deductible)', ''], ['DPMO', 'defects / opportunities · million', '']],
      mistakes: [['More controls = less risk.', 'Design counts.'], ['Outsourced = no longer ours.', 'Accountable.'], ['RTO and RPO mixed up.', 'Time, data.'], ['Dismiss the culprit.', 'Repair the process.']],
      terms: [['four eyes', 'check by a second person'], ['circuit breaker', 'emergency stop'], ['BIA', 'business impact analysis'], ['E&O', 'errors and omissions insurance'], ['poka-yoke', 'design that makes errors impossible']],
      goals: [['Responses, controls, tests, automation', '<a href="#mi-ctl">Part 1</a>, T1 to T4, P1, P2'], ['New products, mergers, impact', '<a href="#mi-new">Part 2</a>, P4'], ['Transfer, reputation', '<a href="#mi-tra">Part 3</a>, T5, P3'], ['Human error, quality', '<a href="#mi-hum">Part 4</a>, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/measurement">Risk Measurement and Assessment</a>. Next: <a href="#/frm2or/reporting">Risk Reporting</a>.',
    },
    defs: { p: ['Failure rate of the control', ''], n: ['Sample size', ''] },
    symbols: [['p', 'p'], ['n', 'n']],
    terms: [['deductible', 'Part of the loss borne by the insured.'], ['moral hazard', 'Less care because somebody else pays.'], ['redundancy', 'Duplicate systems in reserve.']],
  });
})();
