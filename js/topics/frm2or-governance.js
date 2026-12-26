/* FRM Part II · Operational Risk and Resilience · Risk Governance
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizLin(root) {
    caseLab(root, 'First, second or third line?', 'The activity counts, not the name of the department.', [
      ['Head of payments introduces the four-eyes principle for amounts above 10,000.', 0, 'First line', 'The business owns the risk and its controls.'],
      ['Corporate operational risk function questions whether a self-assessment is too optimistic.', 1, 'Second line', '“Effective challenge” and evidence of it.'],
      ['Employees encrypt data and monitor the network.', 0, 'First line', 'IT security as operation: first line, though the department may sound like control.'],
      ['Someone checks whether the business units comply with the IT security policy.', 1, 'Second line', 'The same department may do both: roles must be documented and separated.'],
      ['Independent examination of whether the framework works at all.', 2, 'Third line', 'Internal audit, reporting to the board.'],
      ['Risk champion in the sales department records losses.', 0, 'First line (“line 1b”)', 'Specialist within the business; ownership remains with its head.'],
      ['Audit designs a new control itself.', 3, 'Role conflict', 'It would later have to examine its own work.'],
    ], ['First line', 'Second line', 'Third line', 'Role conflict']);
  }

  function vizApp(root) {
    const f = frame(root, 'From appetite to traffic lights', 'Appetite statement: “We do not accept lasting interruptions of payments and only small losses from fraud.”');
    const D = [['Availability of the payment system (%)', 97, 100, 0.05, 99.7, [99.8, 99.5], -1], ['Fraud losses (bp of card turnover)', 0, 15, 0.5, 5, [4, 7], 1], ['Overdue audit findings', 0, 40, 1, 6, [8, 15], 1], ['Key positions without a deputy', 0, 20, 1, 9, [3, 6], 1], ['Staff turnover (%)', 0, 40, 1, 14, [15, 22], 1]];
    const S = D.map(d => slider(f.ctr, { label: d[0], min: d[1], max: d[2], step: d[3], value: d[4], format: d[3] < 0.1 ? n2 : d[3] < 1 ? n1 : n0 }, upd));
    function upd() {
      const st = S.map((s, i) => { const [a, b] = D[i][5], z = D[i][6]; return z * s.value <= z * a ? 0 : z * s.value <= z * b ? 1 : 2; });
      f.plot.innerHTML = table(['Indicator', 'Value', 'Appetite', 'Tolerance', 'Status'], S.map((s, i) => [D[i][0], (D[i][3] < 0.1 ? n2 : n1)(s.value), String(D[i][5][0]), String(D[i][5][1]), ['green', '<b>amber: explain</b>', '<b>red: act, inform the board</b>'][st[i]]]));
      f.out.innerHTML = `<span>Red: <b>${st.filter(x => x === 2).length}</b>, amber: <b>${st.filter(x => x === 1).length}</b></span>`;
      explain(f.calc, [['Appetite: where we want to be. Tolerance: how far deviations are temporarily accepted. An appetite statement without figures is worthless; figures without a consequence as well. “Zero tolerance” is honest only for things one is prepared to stop entirely.', null]]);
    }
    upd();
  }

  function vizCul(root) {
    const f = frame(root, 'What culture does to the statistics', 'Actual events against reported ones.');
    const n = slider(f.ctr, { label: 'Actual events in a year', min: 100, max: 5000, step: 100, value: 2000, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Share of employees who dare to report', min: 0.05, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Near misses for each serious event', min: 5, max: 100, step: 5, value: 30, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Causes repaired per reported near miss', min: 0, max: 0.05, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const rep = n.value * r.value, sev = n.value / (l.value + 1), av = Math.min(0.8, rep * c.value / 100), m = n.value;
      f.plot.innerHTML = bars([{ label: 'Actual', off: 0, w: 100, color: MUTED, text: n0(n.value) }, { label: 'Reported', off: 0, w: 100 * rep / m, color: C1, text: n0(rep) }, { label: 'Serious events', off: 0, w: 100 * sev / m, color: C2, text: n0(sev) }]);
      f.out.innerHTML = `<span>Board sees <b>${p0(r.value)}</b> of reality</span><span>Serious events avoided through learning: <b>${n0(sev * av)}</b></span>`;
      explain(f.calc, [['A rising number of reports is often a good sign: not more errors but more courage. Punish carelessness and concealment, not honest mistakes (“just culture”).', T`${F(n.value, 0)}\cdot ${F(r.value, 2)} = ${F(rep, 0)}`], ['Simple model with own assumptions, for illustration.', null]]);
    }
    upd();
  }

  function vizEsc(root) {
    const f = frame(root, 'How far up does an event go?', 'Example of an escalation rule.');
    const a = slider(f.ctr, { label: 'Loss (thousand)', min: 0, max: 20000, step: 50, value: 400, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Customers affected', min: 0, max: 200000, step: 1000, value: 12000, format: n0 }, upd);
    let r = false; button(f, 'Breach of law: yes / no', () => { r = !r; upd(); });
    function upd() {
      const L = Math.max(a.value < 50 ? 0 : a.value < 1000 ? 1 : a.value < 5000 ? 2 : 3, c.value < 1000 ? 0 : c.value < 25000 ? 1 : c.value < 100000 ? 2 : 3, r ? 2 : 0), T0 = [['Head of department', '5 days'], ['Operational risk committee of the unit', '48 hours'], ['Group operational risk committee', '24 hours'], ['Board risk committee', 'immediately']];
      f.plot.innerHTML = table(['Level', 'Deadline', 'Informed?'], T0.map((t, i) => [t[0], t[1], i <= L ? '<b>yes</b>' : 'no']), [L]);
      f.out.innerHTML = `<span>Highest level: <b>${T0[L][0]}</b>, ${T0[L][1]}</span>`;
      explain(f.calc, [['The strictest criterion decides, not the average. If money alone counted, a data leak without a direct loss would never be reported upwards.', null]]);
    }
    upd();
  }

  function vizPri(root) {
    caseLab(root, 'Which regulatory instrument?', 'Basel deals with operational risk in several places.', [
      ['Minimum capital calculated from a bank’s income and loss history.', 0, 'Pillar 1', 'The standardised approach since Basel III.'],
      ['Supervisor demands a surcharge because of deficient governance at a rapidly growing online bank.', 1, 'Pillar 2', 'Add-on for what the formula does not see.'],
      ['Bank describes its framework in the annual report.', 2, 'Pillar 3', 'Market discipline through disclosure.'],
      ['Bank examines on its own whether its capital covers all risks (ICAAP).', 1, 'Pillar 2', 'Internal assessment, reviewed by the supervisor.'],
      ['Business unit shows with minutes that a product was stopped because of its risk.', 3, 'Use test', 'Evidence that risk management influences decisions. Absence of evidence is evidence of absence.'],
    ], ['Pillar 1', 'Pillar 2', 'Pillar 3', 'Use test']);
  }

  KT.chapter({
    id: 'frm2or/governance', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 2',
    title: 'Risk Governance',
    lead: 'Credit risk can be decided on by a department, operational risk arises everywhere: at the counter, in the server room, in the cleaning firm’s contract. So the question is not who manages it, but who does what when everybody does it. The answer is lines, committees, a statement of what is tolerated, and something that cannot be written in any policy: culture.',
    tex: T`\text{risk} \le \htmlClass{c-beta}{\text{appetite}} \lt \htmlClass{c-prem}{\text{tolerance}} \lt \text{capacity}`,
    legend: [['c-beta', 'where we want to be'], ['c-prem', 'up to here for a limited time']],
    story: [
      ['og-reg', '<path d="M14 54 H106 M22 48 V24 M44 48 V24 M76 48 V24 M98 48 V24 M10 22 L60 6 L110 22 Z" stroke="currentColor" stroke-width="6" fill="none"/><path d="M60 24 V48" stroke="var(--hero-accent)" stroke-width="7"/>', 'Regulatory expectations', 'Three pillars, twelve principles'],
      ['og-lin', '<rect x="12" y="12" width="14" height="42" fill="currentColor"/><rect x="50" y="12" width="14" height="42" fill="var(--hero-accent)"/><rect x="88" y="12" width="14" height="42" fill="currentColor"/>', 'Three lines', 'Who watches whom?'],
      ['og-com', '<rect x="44" y="6" width="32" height="14" fill="var(--hero-accent)"/><path d="M60 20 V30 M24 40 V30 H96 V40" stroke="currentColor" stroke-width="4" fill="none"/><rect x="8" y="40" width="32" height="14" fill="currentColor"/><rect x="44" y="40" width="32" height="14" fill="currentColor"/><rect x="80" y="40" width="32" height="14" fill="currentColor"/><path d="M60 30 V40" stroke="currentColor" stroke-width="4"/>', 'Committees', 'From department to board'],
      ['og-app', '<path d="M22 50 A38 38 0 0 1 98 50" fill="none" stroke="currentColor" stroke-width="8"/><path d="M60 50 L86 22" stroke="var(--hero-accent)" stroke-width="7"/>', 'Appetite and culture', 'What we tolerate'],
    ],
    secs: [
      ['og-theory', '0. Theory', 'Everybody and nobody', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Risk appetite</b><p>Nature and amount of risk accepted in pursuit of objectives.</p></div>
<div><b>Risk tolerance</b><p>Permitted deviation from it.</p></div>
<div><b>Risk capacity</b><p>What the firm could survive at most.</p></div>
<div><b>CORF</b><p>Corporate operational risk function: second line.</p></div>
<div><b>Risk owner</b><p>Manager whose business generates the risk.</p></div>
<div><b>Risk champion</b><p>Contact person for risk in a business unit.</p></div>
<div><b>Risk culture</b><p>Shared values and behaviour concerning risk.</p></div>
<div><b>Tone from the top</b><p>What managers do, not what they say.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>For operational risk the Basel Committee published principles for sound management as early as 2003, before the capital formula. This is unique: no amount of capital helps against bad management. Revised in 2011 and 2021; there are now twelve. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: own, challenge, examine</h3>
<p>Risk is managed where it arises. The second line does not take it away from the business but provides methods and asks unpleasant questions. The third examines both.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Roles are clearly separated.</b> In small firms one person often does both: then document and have it checked independently.</p>
<p><b>2. The board understands what it approves.</b> Training is explicitly demanded.</p>
<p><b>3. Reports reach the top unfiltered.</b></p>
</div>`],
      ['og-reg', '1. Regulatory expectations', 'Three pillars, twelve principles', T`
<viz vizPri>
<table class="t"><thead><tr><th>Principle (2021, abridged)</th><th></th></tr></thead><tbody>
<tr><td>1 to 2</td><td>culture led by the board; framework integrated in all processes</td></tr>
<tr><td>3 to 5</td><td>board supervises; approves appetite and tolerance; senior management implements</td></tr>
<tr><td>6 to 8</td><td>identify and assess; manage change; monitor and report</td></tr>
<tr><td>9 to 11</td><td>controls and mitigation; information and communication technology; business continuity</td></tr>
<tr><td>12</td><td>disclosure</td></tr>
</tbody></table>
<h3>Typical questions of supervisors</h3>
<p>Are near misses recorded? Are self-assessments challenged and comparable? Who approved the indicators? Are scenarios extreme yet realistic? Which decision was changed by a risk report?</p>`],
      ['og-lin', '2. Three lines', 'Who watches whom?', T`
<viz vizLin>
<table class="t"><thead><tr><th>Line</th><th>Tasks</th></tr></thead><tbody>
<tr><td>1: Business</td><td>identify and assess own risks, set up controls, report, name lacking resources</td></tr>
<tr><td>2: CORF</td><td>policies, methods, training, independent opinion, challenge, reporting, risk appetite</td></tr>
<tr><td>3: Audit</td><td>examine design and effectiveness; no involvement in development or operation</td></tr>
</tbody></table>
<deal dealLin>
<p>Hybrid functions such as finance, human resources, legal and IT have tasks in both lines. Decisive is the task, not the department.</p>`],
      ['og-com', '3. Committees', 'From department to board', T`
<viz vizEsc>
<table class="t"><thead><tr><th>Committee</th><th>Task</th></tr></thead><tbody>
<tr><td>Board risk committee</td><td>oversees all operational risk, advises the board; members with recent, relevant experience</td></tr>
<tr><td>Executive or group operational risk committee</td><td>consolidated view, decisions, resources</td></tr>
<tr><td>Committees of business units or regions</td><td>own scope, escalate</td></tr>
</tbody></table>
<p>Small institutions manage with one. Decisions and their reasons belong in the minutes.</p>
<h3>Board and resilience</h3>
<p>The board approves the resilience approach, considers tolerance for disruption, provides money, requires reports, and must demonstrably have been trained.</p>`],
      ['og-app', '4. Appetite and culture', 'What we tolerate', T`
<viz vizApp>
<h3>A good appetite statement</h3>
<ul><li>differs by risk: none for internal fraud, moderate for processing errors, higher for innovation;</li><li>is translated into limits, indicators and required controls;</li><li>names an owner and what happens on a breach;</li><li>also applies to qualitative matters: “no product that our advisers cannot explain”.</li></ul>
<viz vizCul>
<h3>Culture</h3>
<p>Ways to influence: behaviour of managers, remuneration (risk as part of targets), training, protection for whistle-blowers, consequences for violations. Measure: reporting rate, survey, time to escalation, repeat findings, leavers.</p>
<p>In general: <a href="#/frm1fd/governance">Governance (Part I)</a>, for credit <a href="#/frm2cr/governance">Credit governance</a>.</p>`],
      ['og-prac', 'In practice', 'Drafting a risk appetite statement', T`
<ol class="steps">
<li><b>Start from strategy</b><span class="who">board</span><p>Double digital customers in three years.</p></li>
<li><b>Name the main risks</b><span class="who">executive board</span><p>IT outage, fraud, data leak.</p></li>
<li><b>Decide on appetite</b><span class="who">board</span><p>Outage: low. Pilot projects: moderate.</p></li>
<li><b>Set indicators</b><span class="who">CORF with risk owners</span><p>Availability at least 99.8%.</p></li>
<li><b>Check feasibility</b><span class="who">IT</span><p>99.8% costs 2.1 million, 99.95% 7 million.</p></li>
<li><b>Approve</b><span class="who">board</span><p>99.8, reviewed annually.</p></li>
<li><b>Communicate</b><span class="who">managers</span><p>One page, own example for each team.</p></li>
<li><b>Act on a breach</b><span class="who">risk owner</span><p>99.4% in May: release freeze for four weeks.</p></li>
</ol>`],
    ],
    deals: { dealLin: { w: 740, h: 270, aria: 'Reporting lines of the three lines of defence', nodes: { B: { x: 370, y: 65, label: 'Board', sub: 'risk and audit committees', kind: 'mkt', w: 190 }, L: { x: 105, y: 205, label: '1: Business', sub: 'owns the risk', kind: 'bank', w: 150 }, R: { x: 370, y: 205, label: '2: Risk function', sub: 'challenges', kind: 'me', w: 150 }, A: { x: 635, y: 205, label: '3: Audit', sub: 'examines both', kind: 'bank', w: 150 } }, edges: [{ from: 'L', to: 'B', label: 'result', color: 'c1' }, { from: 'R', to: 'B', label: 'risks', color: 'c3' }, { from: 'A', to: 'B', label: 'findings', color: 'c4' }, { from: 'R', to: 'L', label: '', color: 'c3', dash: true }], caption: 'Risk function and audit each have their own way to the board. If it led through the head of business, bad news would be filtered.' } },
    viz: { vizPri, vizLin, vizEsc, vizApp, vizCul },
    qa: [
      ['Explain the three lines of defence for operational risk.', 'First line: business and all units generating risk; they identify, assess, control and report. Second line: independent corporate operational risk function; it develops the framework, trains, gives an independent opinion and challenges. Third line: internal audit, independent assurance on the first two. For operational risk separation is more difficult since risk is decentralised and many functions are hybrid.', ['ownership', 'challenge', 'assurance']],
      ['What does Basel demand of the board regarding operational risk?', 'It is ultimately responsible: it establishes a risk culture, approves the framework and reviews it periodically, approves appetite and tolerance, makes sure that senior management implements them, and receives regular reports. In resilience it approves the approach, considers tolerance for disruptions, provides resources, and must have sufficient knowledge and training.', ['culture', 'framework', 'appetite', 'resilience']],
      ['How do risk appetite, tolerance and capacity differ?', 'Capacity is the maximum loss the firm could survive. Appetite is the risk it consciously wants to take to reach its objectives, below capacity. Tolerance is the permitted temporary deviation around appetite, expressed in limits and indicators. A breach of tolerance has to trigger defined action and escalation.', ['maximum', 'desired', 'deviation']],
      ['What is meant by the use test?', 'A bank must be able to show that risk management actually influences decisions and is not just an exercise on paper. Evidence includes minutes, changed product decisions, root-cause analyses, challenged self-assessments and remuneration. For regulators, absence of evidence is evidence of absence, so documentation is part of the work.', ['influence on decisions', 'evidence', 'documentation']],
      ['How can risk culture be influenced and measured?', 'Influenced by example from managers, clear expectations, risk goals in remuneration, training, protection of those who report, and consistent consequences. Measured by the number and timeliness of reports, share of self-reported incidents, surveys, repeated audit findings, ignored limits and staff turnover. No single figure is enough; changes over time and differences between units matter.', ['leadership, incentives', 'reporting behaviour', 'several indicators']],
    ],
    probs: [
      ['Appetite and capacity (3 points)', 'Capital above the minimum 400 million (capacity). The board wants to risk at most 25% of it operationally in a severe year, with tolerance 20% above this. Limits? A scenario costs 115 million: status?', [
        ['Appetite', T`$$100\ \text{million}$$`],
        ['Tolerance', T`$$120\ \text{million}$$`],
        ['Status', 'Above appetite, within tolerance: explain and plan measures.']]],
      ['Reporting rate (3 points)', 'Unit A: 400 employees, 60 reports. Unit B: 900 employees, 45 reports; audit finds 12 unreported events in A and 90 in B. Reports per 100 employees and share reported?', [
        ['Per 100', T`$$15;\quad 5$$`],
        ['Share', T`$$\frac{60}{72} = 83\%;\quad \frac{45}{135} = 33\%$$`],
        ['Reading', 'B looks better and is worse.']]],
      ['Escalation (2 points)', 'Rule: 1 to 5 million: group committee, over 5 million: board committee, breach of law: at least group committee. Data leak without a loss but with a breach of law; error costing 0.3 million. Who is informed?', [
        ['Data leak', 'Group operational risk committee.'],
        ['Error', 'Only the committee of the unit.']]],
      ['Availability (2 points)', 'Target availability 99.8%. Permitted downtime a year? Actual 99.5%?', [
        ['Target', T`$$0.002\cdot 8{,}760 = 17.5\ \text{hours}$$`],
        ['Actual', T`$$43.8\ \text{hours}$$`]]],
      ['Cost of appetite (2 points)', 'Availability 99.8% costs 2.1 million, 99.95% 7.0 million a year. An hour of downtime costs 0.3 million. Worthwhile?', [
        ['Hours saved', T`$$17.5 - 4.4 = 13.1$$`],
        ['Compare', T`$$3.9 \lt 4.9\ \text{million}:\ \text{no, on average}$$`]]],
    ],
    vignette: '<p><b>Case.</b> At online bank Vento the head of IT also runs the operational risk function. Its appetite statement says: “We have zero tolerance for all operational risk.” Last year 14 events were reported by 1,200 employees; internal audit found 85 others. The board has not discussed operational risk for a year. Business grew by 60%. The supervisor is considering a capital surcharge.</p>',
    mcq: [
      ['Case: the double role of the head of IT violates:', ['the independence of the second line', 'the third pillar', 'the business indicator', 'no rule'], 0, 'They would challenge their own risks.'],
      ['Case: the appetite statement is:', ['not credible: operational risk cannot be zero, and limits are missing', 'exemplary', 'too detailed', 'prescribed by Basel'], 0, 'It must be differentiated by risk and measurable.'],
      ['Case: the small number of reports suggests:', ['a weak reporting culture', 'excellent processes', 'too few employees', 'strict audits'], 0, 'Only 14 of 99 known events were reported.'],
      ['Case: a surcharge would be imposed under:', ['pillar 2', 'pillar 1', 'pillar 3', 'accounting law'], 0, 'Reasons are governance gaps and rapid growth, neither of which is in the formula.'],
      ['Who owns the operational risk of the payments department?', ['Its head', 'The risk function', 'Internal audit', 'The supervisor'], 0, 'Risk is managed where it is generated.'],
      ['A risk champion is:', ['a contact person in the first line', 'a member of audit', 'the CRO', 'an external consultant'], 0, 'They support, while responsibility stays with the head of the unit.'],
      ['Which order is right?', ['Appetite < tolerance < capacity', 'Capacity < tolerance < appetite', 'Tolerance < appetite < capacity', 'All are equal'], 0, 'Tolerance allows a temporary deviation above appetite; capacity is survival.'],
      ['The number of reported near misses rises sharply after a campaign. This is most likely:', ['a sign of better culture', 'proof of worse processes', 'a reason to stop the campaign', 'irrelevant'], 0, 'What was hidden before now becomes visible.'],
      ['Internal audit should NOT:', ['design the controls it will later examine', 'examine the second line', 'report to the board', 'have access to all documents'], 0, 'Self-review would destroy independence.'],
      ['The Basel principles for operational risk:', ['were revised in 2021 and comprise twelve principles', 'apply only to insurers', 'replace capital', 'have not changed since 2003'], 0, 'Technology was given a principle of its own.'],
      ['Membership of the board risk committee requires according to regulators:', ['recent and relevant experience', 'share ownership', 'a law degree', 'employment in the first line'], 0, 'Members must be able to question reports.'],
      ['“Absence of evidence is evidence of absence” means:', ['what is not documented counts as not done', 'losses not seen do not exist', 'evidence is not needed', 'audits are unnecessary'], 0, 'This applies to the use test in supervisory visits.'],
    ],
    sum: {
      formulas: [['order', 'appetite < tolerance < capacity', ''], ['reporting rate', 'reported / (reported + discovered)', ''], ['downtime', T`$(1-a)\cdot 8{,}760$ h`, 'a = availability'], ['escalation', 'strictest criterion decides', '']],
      mistakes: [['Risk function owns the risk.', 'Business does.'], ['Few reports = few errors.', 'Culture.'], ['Zero tolerance for everything.', 'Differentiate.'], ['Line = department.', 'Line = task.']],
      terms: [['ICAAP', 'internal capital adequacy assessment process'], ['effective challenge', 'critical questioning with consequences'], ['just culture', 'honest errors are not punished'], ['horizon scanning', 'watching for new rules and risks'], ['SREP', 'supervisory review in Europe']],
      goals: [['Regulatory expectations', '<a href="#og-reg">Part 1</a>, T2, T4'], ['Three lines', '<a href="#og-lin">Part 2</a>, T1'], ['Committees and board', '<a href="#og-com">Part 3</a>, P3'], ['Appetite, culture', '<a href="#og-app">Part 4</a>, T3, T5, P1, P2, P4, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/intro">Introduction to Operational Risk and Resilience</a>. Next: <a href="#/frm2or/identification">Risk Identification</a>.',
    },
    defs: {},
    symbols: [],
    terms: [['four-eyes principle', 'Two people must agree.'], ['Hybrid functions', 'Departments with tasks in the first and second line.'], ['whistle-blowers', 'Employees who report wrongdoing.']],
  });
})();
