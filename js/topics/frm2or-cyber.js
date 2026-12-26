/* FRM Part II · Operational Risk and Resilience · Cyber-Resilience: Range of Practices
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizFun(root) {
    caseLab(root, 'Which function of the NIST framework?', 'Govern (since 2024), identify, protect, detect, respond, recover.', [
      ['List of all devices and data with their importance', 0, 'Identify', 'You cannot protect what you do not know.'],
      ['Two-factor authentication and encryption', 1, 'Protect', 'Lowers the probability of success of an attack.'],
      ['Unusual volume of data at three in the morning triggers an alert', 2, 'Detect', 'On average attackers stay unnoticed for weeks or months.'],
      ['Infected servers are disconnected from the network', 3, 'Respond', 'Containment before cleaning.'],
      ['Systems are rebuilt from a back-up stored offline', 4, 'Recover', 'Offline, because ransomware also encrypts connected back-ups.'],
      ['Supervisor is notified within hours', 3, 'Respond', 'Communication is part of the reaction.'],
    ], ['Identify', 'Protect', 'Detect', 'Respond', 'Recover']);
  }

  function vizDwe(root) {
    const f = frame(root, 'Every day unnoticed costs', 'Attacker spreads from server to server.');
    const g = slider(f.ctr, { label: 'Spread per day', min: 0.05, max: 1, step: 0.05, value: 0.25, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Day of detection', min: 1, max: 60, step: 1, value: 20, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Days until containment', min: 0, max: 15, step: 1, value: 3, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Servers reachable (network segments)', min: 50, max: 2000, step: 50, value: 1000, format: n0 }, upd);
    function upd() {
      const g0 = t => n.value / (1 + (n.value - 1) * Math.exp(-g.value * t)), t0 = d.value + c.value, X = linspace(0, 75, 100), e = g0(Math.min(75, t0));
      draw(f.plot, { height: 180, x: { domain: [0, 75], label: 'Days since the intrusion', format: n0 }, y: { domain: [0, n.value * 1.05], label: 'Affected servers', format: n0 }, series: [{ type: 'line', data: X.map(t => [t, g0(Math.min(t, t0))]), color: C2, width: 3 }, { type: 'vline', value: d.value, color: C1 }, { type: 'vline', value: t0, color: MUTED }] });
      f.out.innerHTML = `<span>Affected at the end: <b>${n0(e)}</b> of ${n0(n.value)} (${p0(e / n.value)})</span><span>Detected five days earlier: <b>${n0(g0(Math.max(0, t0 - 5)))}</b></span>`;
      explain(f.calc, [['Logistic growth:', T`\frac{${n.value}}{1 + ${n.value - 1}\cdot e^{-${F(g.value, 2)}\cdot ${t0}}} = ${F(e, 0)}`], ['Two levers: detect earlier, and divide the network into segments so that one intrusion does not reach everything.', null]]);
    }
    upd();
  }

  function vizSha(root) {
    caseLab(root, 'Which channel of information sharing?', 'Basel distinguishes five.', [
      ['Bank A warns other banks about a new wave of phishing through an industry association.', 0, 'Among banks', 'Usually voluntary; needs trust and legal certainty.'],
      ['Bank reports a serious incident within hours.', 1, 'Bank to supervisor', 'Mandatory in most countries; the most common type.'],
      ['Supervisor of the home country informs that of the host country.', 2, 'Among supervisors', 'Often bilateral agreements.'],
      ['Supervisor publishes an anonymised warning.', 3, 'Supervisor to banks', 'Lessons without names.'],
      ['Bank sends traces of an attack to the national cyber agency.', 4, 'With security agencies', 'They also see other sectors.'],
    ], ['Among banks', 'Bank to supervisor', 'Among supervisors', 'Supervisor to banks', 'With security agencies']);
  }

  function vizMet(root) {
    caseLab(root, 'Backward- or forward-looking metric?', 'Measuring cyber resilience is still in its infancy.', [
      ['Number of successful attacks last quarter', 0, 'Backward-looking', 'Zero may also mean: none noticed.'],
      ['Share of critical systems patched within 14 days', 1, 'Forward-looking', 'Says how open the doors are.'],
      ['Share of employees clicking on a test phishing e-mail', 1, 'Forward-looking', 'Vulnerability before an attack.'],
      ['Financial loss through cyber incidents', 0, 'Backward-looking', 'Easy to measure, late.'],
      ['Time needed to restore the core system in an exercise', 1, 'Forward-looking', 'Resilience tested rather than claimed.'],
    ], ['Backward-looking', 'Forward-looking']);
  }

  function vizCon(root) {
    const f = frame(root, 'One provider for all', '100 banks; n cloud providers, each fails with probability q a year.');
    const n = slider(f.ctr, { label: 'Number of providers', min: 1, max: 20, step: 1, value: 3, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Failure probability of a provider', min: 0.005, max: 0.2, step: 0.005, value: 0.02, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Critical share of banks for the system', min: 5, max: 100, step: 5, value: 30, format: v => n0(v) + '%' }, upd);
    function upd() {
      const m = Math.max(1, Math.ceil(k.value / 100 * n.value - 1e-9)), B = []; let c = (1 - q.value) ** n.value; for (let i = 0; i <= n.value; i++) { B.push(c); c = c * (n.value - i) / (i + 1) * q.value / (1 - q.value); } const s = B.slice(m).reduce((a, x) => a + x, 0), any = 1 - B[0];
      f.plot.innerHTML = bars([{ label: 'A given bank is hit', off: 0, w: 100 * q.value, color: MUTED, text: p1(q.value) }, { label: 'Some banks are hit', off: 0, w: 100 * any, color: C1, text: p1(any) }, { label: `At least ${k.value}% are hit at once`, off: 0, w: 100 * s, color: C2, text: s < 1e-5 ? 'below 0.001%' : (100 * s).toFixed(3) + '%' }]);
      f.out.innerHTML = `<span>Systemic event: <b>${s < 1e-5 ? 'practically never' : `once in ${n0(1 / s)} years`}</b></span>`;
      explain(f.calc, [['For the single bank concentration makes no difference, for the system a great one: with few providers a failure hits everybody at the same time. Therefore supervisors look at critical providers directly (EU regulation DORA, in force since January 2025).', T`P(\text{at least}\ ${m}\ \text{of}\ ${n.value}\ \text{fail}) = ${s < 1e-5 ? T`\text{negligible}` : P(s, 3)}`]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/cyber', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 8',
    title: 'Cyber-Resilience: Range of Practices',
    lead: 'A bank robber can only rob one bank at a time. Somebody who breaks into a system can rob a thousand at once, from another continent, while asleep. Perfect protection does not exist. So regulators no longer only ask how thick the walls are, but how quickly one is standing again. This chapter compares what supervisors worldwide demand and what banks actually do.',
    tex: T`\text{exposure time} = \htmlClass{c-beta}{t_{detect}} + \htmlClass{c-prem}{t_{contain}} + t_{recover}`,
    legend: [['c-beta', 'often weeks or months'], ['c-prem', 'depends on preparation']],
    story: [
      ['cy-reg', '<rect x="30" y="8" width="60" height="50" fill="none" stroke="currentColor" stroke-width="5"/><path d="M42 22 H78 M42 34 H78 M42 46 H64" stroke="currentColor" stroke-width="4"/><path d="M84 40 l8 8 l14 -18" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Regulation', 'Standards worldwide'],
      ['cy-gov', '<circle cx="60" cy="16" r="9" fill="var(--hero-accent)"/><path d="M60 26 V38 M28 48 V38 H92 V48" stroke="currentColor" stroke-width="5" fill="none"/><circle cx="28" cy="52" r="7" fill="currentColor"/><circle cx="60" cy="52" r="7" fill="currentColor"/><circle cx="92" cy="52" r="7" fill="currentColor"/><path d="M60 38 V46" stroke="currentColor" stroke-width="5"/>', 'Governance', 'From board to CISO'],
      ['cy-inf', '<g fill="currentColor"><circle cx="24" cy="18" r="8"/><circle cx="96" cy="18" r="8"/><circle cx="24" cy="48" r="8"/><circle cx="96" cy="48" r="8"/></g><circle cx="60" cy="33" r="9" fill="var(--hero-accent)"/><path d="M32 21 L52 30 M88 21 L68 30 M32 45 L52 36 M88 45 L68 36" stroke="currentColor" stroke-width="4"/>', 'Information sharing', 'Warn one another'],
      ['cy-tst', '<circle cx="54" cy="28" r="20" fill="none" stroke="currentColor" stroke-width="6"/><path d="M68 42 L92 60" stroke="currentColor" stroke-width="8"/><path d="M44 28 L52 36 L66 20" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Testing', 'Attack yourself'],
    ],
    secs: [
      ['cy-theory', '0. Theory', 'Assume that they get in', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Cyber resilience</b><p>Ability to carry on one’s mission by anticipating, adapting to, withstanding and rapidly recovering from cyber incidents.</p></div>
<div><b>Confidentiality, integrity, availability</b><p>The three objectives of information security.</p></div>
<div><b>CISO</b><p>Chief information security officer.</p></div>
<div><b>Attack surface</b><p>All points where an attacker could enter.</p></div>
<div><b>Ransomware</b><p>Encrypts data and demands money.</p></div>
<div><b>Phishing</b><p>Deceptive messages to obtain passwords.</p></div>
<div><b>Penetration test</b><p>Authorised attempt to break in.</p></div>
<div><b>Red team</b><p>Realistic attack without warning the defenders.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In February 2016 attackers ordered transfers of almost one billion dollars from the account of Bangladesh’s central bank in New York. A misspelt word (“fandation”) made a correspondent bank suspicious; 81 million were gone. After that the G7, G20 and Basel put cyber on their agendas. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: from protection to resilience</h3>
<p>The defender must close all doors, the attacker needs only one. If a successful attack is a question of time, detection, containment and recovery count as much as walls.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Attackers adapt.</b> Unlike earthquakes they react to defences: old data say little.</p>
<p><b>2. The own perimeter is known.</b> Cloud, suppliers and home offices have dissolved it.</p>
<p><b>3. Incidents are detected.</b> “No incidents” may be the worst news of all.</p>
</div>`],
      ['cy-reg', '1. Regulation', 'Standards worldwide', T`
<h3>What Basel found (range of practices, 2018)</h3>
<ul><li>Most supervisors build on existing standards: NIST, ISO 27000, COBIT, guidance by CPMI and IOSCO.</li><li>Cyber is mostly treated within IT and operational risk; few demand a separate cyber strategy, all demand a strategy for information security.</li><li>Principles in developed markets, more detailed rules in many emerging ones.</li><li>Differing questionnaires burden international banks: harmonisation desired.</li></ul>
<viz vizFun>
<table class="t"><thead><tr><th>Example</th><th>Core</th></tr></thead><tbody>
<tr><td>Australia CPS 234</td><td>board responsible; capability in line with threats; prompt notification</td></tr>
<tr><td>Germany BAIT</td><td>specifies IT requirements in law; now largely replaced by DORA</td></tr>
<tr><td>New York 23 NYCRR 500</td><td>programme, CISO, annual certification, 72 hours for notification</td></tr>
<tr><td>EU DORA (2025)</td><td>one regulation for IT risk, incident reports, tests, critical providers</td></tr>
</tbody></table>`],
      ['cy-gov', '2. Governance', 'From board to CISO', T`
<table class="t"><thead><tr><th>Role</th><th>Task</th></tr></thead><tbody>
<tr><td>Board</td><td>approves strategy and tolerance, receives reports, needs knowledge</td></tr>
<tr><td>Senior management</td><td>implements, provides resources</td></tr>
<tr><td>CISO</td><td>leads the programme; independent of IT operations if possible</td></tr>
<tr><td>Three lines</td><td>operation, oversight, audit: most supervisors expect it, few prescribe details</td></tr>
<tr><td>All employees</td><td>awareness, training, background checks</td></tr>
</tbody></table>
<p>Findings: roles of the CISO differ widely; scarcity of specialists is a risk in itself; culture and training are expected everywhere.</p>
<viz vizDwe>`],
      ['cy-inf', '3. Information sharing', 'Warn one another', T`
<viz vizSha>
<deal dealSha>
<h3>Obstacles</h3>
<p>Data protection, fear for reputation, competition, differing definitions, thresholds and deadlines, and too much irrelevant data. Traffic light protocol: red (only for those present) to white or clear (public).</p>
<h3>Third parties</h3>
<p>Expectations extend beyond outsourcing to all connections: inventory, contracts with audit rights, incident notification, continuity, exit plan, control of subcontractors.</p>
<viz vizCon>`],
      ['cy-tst', '4. Testing', 'Attack yourself', T`
<table class="t"><thead><tr><th>Method</th><th>What?</th></tr></thead><tbody>
<tr><td>Vulnerability scan</td><td>automated search for known gaps, continuous</td></tr>
<tr><td>Penetration test</td><td>experts try to enter a defined system</td></tr>
<tr><td>Threat-led red teaming</td><td>simulates real groups of attackers on production systems: CBEST (UK), TIBER-EU</td></tr>
<tr><td>Table-top exercise</td><td>management plays through a crisis</td></tr>
<tr><td>Industry-wide exercise</td><td>failure of common infrastructure</td></tr>
</tbody></table>
<h3>Response and recovery</h3>
<p>Classification of incidents, plan with contacts, forensic evidence, communication, restoration in a clean environment, lessons learned. Tests must include the case in which back-ups are infected as well.</p>
<viz vizMet>
<p>No accepted set of metrics exists; supervisors use more indicators of compliance than of resilience.</p>`],
      ['cy-prac', 'In practice', 'The first 72 hours of a ransomware attack', T`
<ol class="steps">
<li><b>Hour 0</b><span class="who">night shift</span><p>Files cannot be opened, ransom note.</p></li>
<li><b>Hour 1</b><span class="who">CISO</span><p>Segments disconnected, crisis team convened by telephone.</p></li>
<li><b>Hour 4</b><span class="who">compliance</span><p>First report to the supervisor (DORA: four hours after classification as major, at most 24 after discovery).</p></li>
<li><b>Hour 8</b><span class="who">communication</span><p>Customers informed: what works, what does not.</p></li>
<li><b>Hour 20</b><span class="who">forensics</span><p>Entry through a supplier’s access.</p></li>
<li><b>Hour 30</b><span class="who">executive board</span><p>No ransom: no guarantee, possible breach of sanctions.</p></li>
<li><b>Hour 48</b><span class="who">IT</span><p>Payments run from an offline back-up.</p></li>
<li><b>Hour 72</b><span class="who">data protection officer</span><p>Report to the data protection authority; review of all supplier accesses.</p></li>
</ol>`],
    ],
    deals: { dealSha: { w: 740, h: 270, aria: 'Channels of information sharing', nodes: { A: { x: 100, y: 65, label: 'Bank A', sub: 'attacked today', kind: 'me', w: 130 }, B: { x: 100, y: 210, label: 'Bank B', sub: 'tomorrow?', kind: 'me', w: 130 }, S: { x: 400, y: 65, label: 'Supervisor', sub: 'home country', kind: 'bank', w: 140 }, H: { x: 650, y: 65, label: 'Supervisor', sub: 'host country', kind: 'bank', w: 140 }, N: { x: 400, y: 210, label: 'Cyber agency', sub: 'all sectors', kind: 'mkt', w: 140 } }, edges: [{ from: 'A', to: 'B', label: '', color: 'c1', both: true }, { from: 'A', to: 'S', label: 'mandatory', color: 'c2' }, { from: 'S', to: 'H', label: '', color: 'c4', both: true }, { from: 'S', to: 'N', label: '', color: 'c3', both: true }, { from: 'N', to: 'B', label: 'warning', color: 'c3' }], caption: 'Among banks sharing is mostly voluntary, reports to the supervisor are mostly mandatory.' } },
    viz: { vizFun, vizDwe, vizSha, vizMet, vizCon },
    qa: [
      ['Define cyber resilience and distinguish it from cyber security.', 'It is the ability of an organisation to continue its mission by anticipating and adapting to threats and by withstanding, containing and rapidly recovering from incidents. Cyber security protects confidentiality, integrity and availability, mainly preventively. Resilience assumes that protection sometimes fails and emphasises detection, response, recovery and learning.', ['continue mission', 'protection vs recovery', 'assume a breach']],
      ['How do regulators approach cyber risk?', 'Mostly through existing rules on IT and operational risk, based on NIST, ISO and other standards. Some have issued specific enforceable rules, such as Australia, New York and the EU with DORA. Requirements concern strategy, governance, protection, tests, incident reports and third parties. Differences between jurisdictions cause duplicate work, so harmonisation is an aim.', ['existing standards', 'specific rules', 'harmonisation']],
      ['Which types of information sharing exist and which obstacles?', 'Among banks, from bank to supervisor, among supervisors, from supervisor to banks, and with security agencies. Reporting to supervisors is usually mandatory, sharing among banks voluntary. Obstacles are data protection, reputation, competition law, missing trust, and different definitions and deadlines. Trusted platforms and anonymisation help.', ['five types', 'mandatory vs voluntary', 'obstacles']],
      ['Which practices exist for connected third parties?', 'Inventory of all connections, risk-based due diligence, contractual rights for security, audit and notification, monitoring, continuity and exit plans, control of subcontractors, and assessment of concentration. Certificates help but do not replace the bank’s own assessment. Regulators increasingly supervise critical providers directly because one failure would affect many banks.', ['inventory', 'contract, audit', 'concentration']],
      ['How is cyber resilience tested and measured?', 'Through vulnerability scans, penetration tests, threat-led red teaming, table-top and industry-wide exercises as well as recovery tests. Metrics include time to detect, contain and recover, patching speed and phishing test results. Backward-looking figures predominate; no accepted common set exists, and compliance is not the same as resilience.', ['tests of rising realism', 'time metrics', 'immature metrics']],
    ],
    probs: [
      ['Spread (3 points)', 'Logistic growth, 1,000 servers, 25% a day, one infected at the start. Affected after 23 and after 18 days?', [
        ['23', T`$$\frac{1{,}000}{1 + 999e^{-5.75}} = 239$$`],
        ['18', T`$$\frac{1{,}000}{1 + 999e^{-4.5}} = 83$$`]]],
      ['Phishing (2 points)', '3,000 employees receive an e-mail, 4% click, 30% of those enter their password. Probability that at least one password is stolen?', [
        ['Per person', T`$$1.2\%;\ \text{expected}\ 36$$`],
        ['At least one', T`$$1 - 0.988^{3000} \approx 100\%$$`]]],
      ['Two-factor authentication (2 points)', '36 stolen passwords; a second factor stops 98% of attempts. Expected number of successful intrusions?', [
        ['Result', T`$$36\cdot 0.02 = 0.72$$`]]],
      ['Concentration (3 points)', 'Three providers share all banks equally; each fails with 2% a year, independently. Probability that at least one fails? That a given bank is hit?', [
        ['At least one', T`$$1 - 0.98^3 = 5.9\%:\ \text{a third of the system}$$`],
        ['One bank', T`$$2\%$$`]]],
      ['Investment (2 points)', 'An alarm system for 1.1 million a year reduces the average loss per incident from 9 to 4 million at 0.3 incidents a year. Worthwhile?', [
        ['Benefit', T`$$0.3\cdot 5 = 1.5\ \text{million}$$`],
        ['Net', T`$$+0.4\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Isolda reports to its board: “No cyber incidents last year; 100% compliance with policies.” Its CISO reports to the head of IT operations. In a red-team exercise the testers reached the payment system within nine days and were not noticed. Back-ups are permanently connected to the network. The payment system runs at a provider that also serves 60% of the country’s banks.</p>',
    mcq: [
      ['Case: the report to the board is:', ['misleading: attacks may not have been detected', 'proof of resilience', 'forward-looking', 'complete'], 0, 'The exercise shows that intruders are not noticed.'],
      ['Case: which weakness did the exercise reveal above all?', ['Detection', 'Identification of assets', 'Insurance', 'Disclosure'], 0, 'Nine days without an alarm.'],
      ['Case: permanently connected back-ups are dangerous because:', ['ransomware can encrypt them too', 'they are slow', 'they are too expensive', 'they contain old data'], 0, 'An offline or immutable copy is needed.'],
      ['Case: the provider represents:', ['a concentration risk for the whole system', 'only a risk for Isolda', 'diversification', 'a market risk'], 0, 'One failure would affect 60% of banks simultaneously.'],
      ['The function “recover” in the NIST framework comprises:', ['restoring services and learning', 'an inventory of assets', 'access rights', 'monitoring'], 0, 'Response contains the incident; recovery restores normal operation.'],
      ['Threat-led penetration testing such as TIBER-EU:', ['imitates real attackers on live systems', 'is an automated scan', 'is a questionnaire', 'tests only employees'], 0, 'It is based on current intelligence about threats.'],
      ['The most widespread type of information sharing according to Basel is:', ['banks reporting to supervisors', 'banks informing competitors', 'supervisors informing the public', 'banks informing customers'], 0, 'It is mandatory in most jurisdictions.'],
      ['Most supervisors in 2018 regulated cyber risk:', ['within IT and operational risk frameworks', 'not at all', 'through capital requirements only', 'by one global law'], 0, 'Specific cyber rules were the exception.'],
      ['Which is a forward-looking metric?', ['Share of systems patched in time', 'Losses last year', 'Number of past incidents', 'Fines paid'], 0, 'It shows vulnerability before the event.'],
      ['Dividing a network into segments primarily:', ['limits the spread of an attack', 'prevents phishing', 'replaces back-ups', 'speeds up payments'], 0, 'An intruder in one segment does not automatically reach the others.'],
      ['Integrity of information means:', ['data are correct and unaltered', 'data are secret', 'data are available', 'data are encrypted'], 0, 'Confidentiality and availability are the other two objectives.'],
      ['Why does historical data say little about cyber risk?', ['Attackers adapt to defences and technology changes', 'Losses are always small', 'Incidents are normally distributed', 'There are too many data'], 0, 'An intelligent opponent is not a random generator.'],
    ],
    sum: {
      formulas: [['at least one success', T`$1-(1-p)^n$`, ''], ['exposure time', 'detect + contain + recover', ''], ['benefit', 'frequency · reduction of loss − cost', ''], ['spread', T`$\frac{N}{1+(N-1)e^{-gt}}$`, 'logistic model']],
      mistakes: [['No incidents = secure.', 'Detected?'], ['Compliant = resilient.', 'Test.'], ['Cyber is an IT matter.', 'Board.'], ['Provider has a certificate, done.', 'Own assessment.']],
      terms: [['DORA', 'EU Digital Operational Resilience Act'], ['TLP', 'traffic light protocol'], ['SOC', 'security operations centre'], ['zero trust', 'verify every access'], ['FMI', 'financial market infrastructure']],
      goals: [['Definition, regulation', '<a href="#cy-reg">Part 1</a>, T1, T2'], ['Governance', '<a href="#cy-gov">Part 2</a>, P1'], ['Information sharing, third parties', '<a href="#cy-inf">Part 3</a>, T3, T4, P4'], ['Testing, response, metrics', '<a href="#cy-tst">Part 4</a>, T5, P2, P3, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/integrated">Integrated Risk Management</a>. Next: <a href="#/frm2or/cybercase">Case Study: Cyberthreats and Information Security</a>.',
    },
    defs: { d: ['Time until the attack is detected', ''], c: ['Time until its spread is stopped', ''], r: ['Time until services are restored', ''], p: ['Success probability per attempt', ''] },
    symbols: [['t_{detect}', 'd'], ['t_{contain}', 'c'], ['t_{recover}', 'r'], ['p', 'p']],
    terms: [['correspondent bank', 'Bank that carries out payments for another one.'], ['subcontractors', 'Suppliers of the supplier.'], ['forensic', 'Securing traces and evidence.']],
  });
})();
