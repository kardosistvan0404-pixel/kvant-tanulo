/* FRM Part II · Operational Risk and Resilience · Case Study: Cyberthreats and Information Security
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizQua(root) {
    caseLab(root, 'Theft or loss? Inside or outside?', 'Four quadrants of information risk. Not everything is a hacker.', [
      ['Criminals send a link to a forged log-in page and collect passwords.', 0, 'Theft from outside', 'Phishing, hacking, malware, burglary.'],
      ['A departing employee copies the customer list.', 1, 'Theft from inside', 'Controls: access rights, block USB, exit procedure.'],
      ['An e-mail with salaries goes to the wrong Peter.', 2, 'Loss from inside', 'Unintentional; frequent. Warning before sending outside the firm.'],
      ['The data centre of a supplier burns down.', 3, 'Loss from outside', 'Third-party failure, natural disaster.'],
      ['Audit report left on the train.', 2, 'Loss from inside', 'Paper is also information.'],
      ['A contractor in the building photographs screens.', 1, 'Theft from inside', 'Contractors on site count as insiders.'],
    ], ['Theft from outside', 'Theft from inside', 'Loss from inside', 'Loss from outside']);
  }

  function vizFw(root) {
    caseLab(root, 'NIST, CIS or ISO 27001?', 'Three standards with different purposes.', [
      ['We want a certificate that customers recognise worldwide.', 2, 'ISO/IEC 27001', 'Management system with external certification; an evaluation grid rather than instructions.'],
      ['We want a prioritised list of technical measures to start with tomorrow.', 1, 'CIS Controls', '18 controls in version 8, graded by size of firm.'],
      ['We want to structure our whole programme and talk about it with the board.', 0, 'NIST CSF', 'Functions from identify to recover; voluntary and flexible.'],
      ['First control: inventory of all devices.', 1, 'CIS Controls', 'Control 2: inventory of software. Exactly what Equifax lacked.'],
      ['Continuous improvement: plan, do, check, act.', 2, 'ISO/IEC 27001', 'Heart of the management system.'],
    ], ['NIST CSF', 'CIS Controls', 'ISO/IEC 27001']);
  }

  function vizPat(root) {
    const f = frame(root, 'Race between patch and attack', 'A gap becomes public on day 0. How many systems are open when the attack arrives?');
    const n = slider(f.ctr, { label: 'Vulnerable systems', min: 1, max: 500, step: 1, value: 60, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Median time to patch (days)', min: 1, max: 90, step: 1, value: 14, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Systems missing in the inventory', min: 0, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Attack arrives on day', min: 0, max: 60, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const g = t => u.value + (1 - u.value) * 0.5 ** (t / h.value), X = linspace(0, 90, 90), o = n.value * g(a.value);
      draw(f.plot, { height: 190, x: { domain: [0, 90], label: 'Days since publication', format: n0 }, y: { domain: [0, 1.02], label: 'Systems still open', format: p0 }, series: [{ type: 'line', data: X.map(t => [t, g(t)]), color: C1, width: 3 }, { type: 'hline', value: u.value, color: MUTED }, { type: 'vline', value: a.value, color: C2 }] });
      f.out.innerHTML = `<span>Open on the day of attack: <b>${n1(o)}</b> of ${n.value}</span><span>Never patched because unknown: <b>${n1(n.value * u.value)}</b></span>`;
      explain(f.calc, [['Known systems halve every median time, unknown ones remain:', T`${n.value}\,[${F(u.value, 2)} + ${F(1 - u.value, 2)}\cdot 0.5^{${a.value}/${h.value}}] = ${F(o, 1)}`], ['One open door is enough. In the long run the inventory decides, not speed.', null]]);
    }
    upd();
  }

  function vizTim(root) {
    const f = frame(root, 'Equifax 2017: which control would have changed the course?', 'Switch controls on and see how far the attack comes.');
    const C = [['Patch installed within 48 hours', 0], ['Network divided into segments', 0], ['Certificate for traffic inspection renewed', 0], ['Data encrypted', 0], ['Customers informed within a week', 0]];
    C.forEach((c, i) => button(f, c[0], () => { c[1] = 1 - c[1]; upd(); }));
    function upd() {
      const [p, s, z, e, k] = C.map(c => c[1]), days = p ? 0 : z ? 3 : 78, rec = p ? 0 : e ? 0 : s ? 2 : z ? 8 : 147;
      f.plot.innerHTML = table(['Stage', 'What happened'], [['Entry through the complaints portal', p ? '<b>prevented</b>' : 'mid-May, although the patch had existed since March'], ['Spread to other databases', p ? 'none' : s ? '<b>limited to one segment</b>' : 'dozens of databases reachable'], ['Unnoticed', p ? 'none' : `${days} days${z ? '' : ': expired certificate, encrypted traffic not inspected'}`], ['Usable records', p ? 'none' : e ? '<b>copied but unreadable</b>' : `about ${rec} million`], ['Public announcement', p ? 'not necessary' : k ? '<b>after one week</b>' : 'almost six weeks after discovery']]);
      f.out.innerHTML = `<span>Controls on: <b>${C.filter(c => c[1]).map(c => c[0].toLowerCase()).join(', ') || 'none'}</b></span><span>People affected: <b>${rec} million</b></span>`;
      explain(f.calc, [['Any single one would have been enough to turn a disaster into an incident. Numbers for the alternatives are assumptions for illustration, the actual course is documented.', null]]);
    }
    upd();
  }

  function vizCos(root) {
    const f = frame(root, 'What does a data breach cost?', 'Rough estimate.');
    const n = slider(f.ctr, { label: 'People affected (million)', min: 0.1, max: 200, step: 0.1, value: 147, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Share claiming compensation', min: 0, max: 0.2, step: 0.005, value: 0.03, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Compensation each', min: 0, max: 500, step: 5, value: 70, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Fines and settlements with authorities (million)', min: 0, max: 1000, step: 25, value: 275, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Investigation, new systems, lawyers (million)', min: 0, max: 2000, step: 50, value: 1000, format: n0 }, upd);
    function upd() {
      const v = n.value * a.value * b.value, S = Math.max(1e-9, v + c.value + d.value); let o = 0;
      f.plot.innerHTML = bars([['Compensation', v, C1], ['Authorities', c.value, C2], ['Repairs', d.value, C4]].map(x => { const r = { label: x[0], off: 100 * o / S, w: 100 * x[1] / S, color: x[2], text: n0(x[1]) }; o += x[1]; return r; }));
      f.out.innerHTML = `<span>Total <b>${n0(S)} million</b></span><span>Per person <b>${n1(S / n.value)}</b></span>`;
      explain(f.calc, [['Compensation:', T`${F(n.value, 1)}\cdot ${F(a.value, 3)}\cdot ${b.value} = ${F(v, 0)}\ \text{million}`], ['Own assumptions of the right order of magnitude. The biggest item is usually neither fine nor compensation but putting one’s own house in order, and that would have been cheaper beforehand.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/cybercase', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 9',
    title: 'Case Study: Cyberthreats and Information Security',
    lead: 'The patch had existed for months. The warning had gone to 400 employees. The internal audit had listed 8,500 open gaps two years earlier. Nonetheless attackers walked through the database of a credit bureau for eleven weeks and left with the data of 147 million people. Equifax is no story about brilliant hackers but about ordinary carelessness, and thus about every firm.',
    tex: T`\text{open systems}(t) = \htmlClass{c-prem}{u} + (1 - u)\,\htmlClass{c-beta}{2^{-t/h}}`,
    legend: [['c-beta', 'known and being patched'], ['c-prem', 'not in the inventory: open for ever']],
    story: [
      ['cc-thr', '<path d="M60 6 V30 M36 30 H84 L96 56 H24 Z" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="44" r="7" fill="var(--hero-accent)"/>', 'Threat types', 'Stolen or lost, inside or outside'],
      ['cc-fra', '<rect x="14" y="10" width="26" height="44" fill="none" stroke="currentColor" stroke-width="5"/><rect x="48" y="10" width="26" height="44" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><rect x="82" y="10" width="26" height="44" fill="none" stroke="currentColor" stroke-width="5"/>', 'Frameworks', 'NIST, CIS, ISO'],
      ['cc-eqx', '<path d="M12 32 H108" stroke="currentColor" stroke-width="4"/><g fill="currentColor"><circle cx="24" cy="32" r="6"/><circle cx="44" cy="32" r="6"/><circle cx="104" cy="32" r="6"/></g><circle cx="84" cy="32" r="8" fill="var(--hero-accent)"/>', 'Equifax', 'March to September 2017'],
      ['cc-les', '<path d="M40 38 A20 20 0 1 1 80 38 C76 44 74 46 74 50 H46 C46 46 44 44 40 38 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M48 58 H72" stroke="currentColor" stroke-width="5"/>', 'Lessons', 'Boring and effective'],
    ],
    secs: [
      ['cc-theory', '0. Theory', 'Information and how it gets lost', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Information security</b><p>Protection of all information, digital, on paper or spoken.</p></div>
<div><b>Vulnerability</b><p>Gap that can be exploited; rated by CVSS from 0 to 10.</p></div>
<div><b>Patch</b><p>Update that closes a gap.</p></div>
<div><b>Zero day</b><p>Gap for which no patch exists yet.</p></div>
<div><b>Behavioural controls</b><p>Training, rules, sanctions.</p></div>
<div><b>Technical controls</b><p>Architecture, access, encryption, monitoring.</p></div>
<div><b>DLP</b><p>Data loss prevention: monitors outflow of data.</p></div>
<div><b>Certificate</b><p>Digital identity card; if it expires, encrypted traffic cannot be inspected.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1988 a student released a small program meant to count computers on the internet. A mistake made it copy itself endlessly; about a tenth of all connected machines stood still. The “Morris worm” led to the first computer emergency response team. It also used gaps that had been known for years. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: known gaps do the damage</h3>
<p>Most successful attacks use weaknesses for which a remedy already exists. So the decisive question is not “how clever are they?” but “how long do we take?”</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. We know what we have.</b> Without an inventory nobody notices what has been forgotten.</p>
<p><b>2. Warnings arrive.</b> Distribution lists become outdated.</p>
<p><b>3. A policy is followed.</b> It needs a deadline, an owner and control.</p>
</div>`],
      ['cc-thr', '1. Threat types', 'Stolen or lost, inside or outside', T`
<viz vizQua>
<table class="t"><thead><tr><th>Case</th><th>Lesson</th></tr></thead><tbody>
<tr><td>Bangladesh Bank 2016: 81 million stolen by forged payment orders</td><td>printer and firewall failures ignored; weekend chosen on purpose</td></tr>
<tr><td>British insurer 2017: employee sold data of half a million customers</td><td>access broader than necessary</td></tr>
<tr><td>Offshore law firm 2017 (“Paradise Papers”)</td><td>one service provider, thousands of clients exposed</td></tr>
<tr><td>Crypto platforms 2021: private keys stolen by phishing or insiders</td><td>one key without a second person</td></tr>
</tbody></table>
<p>A study by McAfee (2017) attributed 43% of data leaks to insiders, half of them unintentional.</p>`],
      ['cc-fra', '2. Frameworks', 'NIST, CIS, ISO', T`
<viz vizFw>
<table class="t"><thead><tr><th>Behavioural controls</th><th>Technical controls</th></tr></thead><tbody>
<tr><td>awareness, tests with phishing e-mails</td><td>firewalls, segmentation, encryption</td></tr>
<tr><td>clean desk, password rules</td><td>access rights, two factors</td></tr>
<tr><td>joiners, movers, leavers</td><td>patching, scans, penetration tests</td></tr>
<tr><td>sanctions</td><td>logging, DLP, back-ups</td></tr>
</tbody></table>
<h3>Indicators</h3>
<p>Overdue patches and test findings, click rate on test e-mails, repeat offenders, accounts with excessive rights, vacancies in IT security, lost devices.</p>
<p>What supervisors demand: <a href="#/frm2or/cyber">Cyber resilience</a>.</p>`],
      ['cc-eqx', '3. Equifax', 'March to September 2017', T`
<deal dealTim>
<table class="t"><thead><tr><th>Date</th><th>Event</th></tr></thead><tbody>
<tr><td>2015</td><td>audit finds 8,500 open vulnerabilities</td></tr>
<tr><td>7 March 2017</td><td>gap in Apache Struts published with patch; severity 10 out of 10</td></tr>
<tr><td>9 March</td><td>internal instruction: patch within 48 hours; the affected portal is not found</td></tr>
<tr><td>10 March</td><td>first probing by attackers</td></tr>
<tr><td>13 May to 30 July</td><td>data are extracted for 11 weeks</td></tr>
<tr><td>29 July</td><td>certificate renewed: suspicious traffic visible at once</td></tr>
<tr><td>7 September</td><td>public announcement; CEO leaves soon after</td></tr>
<tr><td>July 2019</td><td>settlement of up to 700 million dollars</td></tr>
</tbody></table>
<viz vizTim>
<viz vizCos>`],
      ['cc-les', '4. Lessons', 'Boring and effective', T`
<viz vizPat>
<table class="t"><thead><tr><th>Weakness</th><th>Remedy</th></tr></thead><tbody>
<tr><td>No complete inventory</td><td>automatic discovery of all systems</td></tr>
<tr><td>Policy without enforcement</td><td>deadline, owner, escalation, scan afterwards</td></tr>
<tr><td>Warning did not reach the person responsible</td><td>roles instead of names on distribution lists</td></tr>
<tr><td>Certificate expired unnoticed</td><td>calendar, automatic renewal</td></tr>
<tr><td>Everything connected with everything</td><td>segments, minimum rights</td></tr>
<tr><td>Late and confusing communication</td><td>prepared plan; regret, responsibility, remedy</td></tr>
</tbody></table>
<p>No weakness alone was sufficient. The Swiss cheese again: six holes in a row.</p>`],
      ['cc-prac', 'In practice', 'A critical gap is published on a Friday', T`
<ol class="steps">
<li><b>Receive</b><span class="who">IT security</span><p>Warning, severity 9.8.</p></li>
<li><b>Search</b><span class="who">IT security</span><p>Inventory shows 14 systems; the scan finds two more.</p></li>
<li><b>Rank</b><span class="who">IT security</span><p>Four accessible from the internet: first.</p></li>
<li><b>Protect provisionally</b><span class="who">network team</span><p>Firewall rule after three hours.</p></li>
<li><b>Test and patch</b><span class="who">operations</span><p>Four on Saturday, the rest by Tuesday.</p></li>
<li><b>Look for traces</b><span class="who">forensics</span><p>Log files of the past 30 days.</p></li>
<li><b>Confirm</b><span class="who">second line</span><p>New scan: zero open.</p></li>
<li><b>Learn</b><span class="who">CISO</span><p>Why were two missing from the inventory?</p></li>
</ol>`],
    ],
    deals: { dealTim: { w: 740, h: 180, aria: 'Course of the attack', nodes: { A: { x: 95, y: 80, label: 'Portal', sub: 'unpatched', kind: 'mkt', w: 130 }, B: { x: 280, y: 80, label: 'Network', sub: 'no segments', kind: 'bank', w: 130 }, C: { x: 465, y: 80, label: 'Databases', sub: 'not encrypted', kind: 'me', w: 130 }, D: { x: 650, y: 80, label: 'Outflow', sub: 'not inspected', kind: 'mkt', w: 130 } }, edges: [{ from: 'A', to: 'B', label: '', color: 'c2' }, { from: 'B', to: 'C', label: '', color: 'c2' }, { from: 'C', to: 'D', label: '', color: 'c2' }], caption: 'Four doors, four missing locks. Each would have stopped or shortened the attack.' } },
    viz: { vizQua, vizFw, vizPat, vizTim, vizCos },
    qa: [
      ['Classify information security risks with examples.', 'By origin and intention there are four groups: theft from outside such as hacking and phishing; theft by insiders or contractors; unintentional loss inside, such as misaddressed e-mails or lost documents; and loss through outside events such as failure of a supplier. Controls differ: technical defence against outsiders, access rights and culture against insiders, and usability against errors.', ['theft vs loss', 'internal vs external', 'different controls']],
      ['Compare NIST, CIS and ISO 27001.', 'NIST CSF is a voluntary structure by functions from identify to recover, suitable for organising and communicating a programme. CIS Controls are a prioritised list of 18 concrete groups of measures. ISO 27001 defines requirements for an information security management system and allows certification, but gives few concrete instructions. They complement each other.', ['structure', 'measures', 'certifiable system']],
      ['What were the causes of the Equifax breach?', 'A known critical vulnerability was not patched because the inventory was incomplete, the warning did not reach the person responsible, and the patch policy was not enforced. Lack of segmentation allowed spread; an expired certificate prevented inspection of traffic for months; data were not encrypted. Audit findings from 2015 had remained unresolved.', ['patch, inventory', 'segmentation', 'expired certificate', 'ignored audit']],
      ['Which lessons follow for governance?', 'Findings need owners, deadlines and escalation to the board; policies need evidence of compliance; IT security must have sufficient authority and resources; communication lines must be tested; crisis communication prepared. The event was not a technical but an organisational failure.', ['follow-up of findings', 'evidence', 'organisational failure']],
      ['What is good crisis communication after a data breach?', 'Inform quickly and honestly after a first assessment, state what is known and unknown, express regret, take responsibility, offer practical help to those affected, and report on repairs. Equifax waited nearly six weeks and set up a poorly functioning website, which increased reputational damage.', ['quick, honest', 'regret, responsibility, remedy', 'negative example']],
    ],
    probs: [
      ['Patch curve (3 points)', '60 systems, 5% missing in the inventory, median time to patch 14 days. Open after 3 and after 60 days?', [
        ['3 days', T`$$60(0.05 + 0.95\cdot 2^{-3/14}) = 52.1$$`],
        ['60 days', T`$$60(0.05 + 0.95\cdot 2^{-60/14}) = 5.9$$`]]],
      ['Cost per person (2 points)', 'Settlement of 700 million for 147 million people. Per person? Including repairs of one billion?', [
        ['Settlement', T`$$4.76$$`],
        ['Together', T`$$11.56$$`]]],
      ['Market value (2 points)', 'Market value fell by 5 billion from 15.5 billion within a week. In percent? Compared with the settlement?', [
        ['Share', T`$$32\%$$`],
        ['Ratio', T`$$7.1\ \text{times}$$`]]],
      ['Phishing indicator (2 points)', '12% of 2,500 employees click in the first test, 4% after training, 30 of them for the second time. Clicks and share of repeat offenders?', [
        ['Clicks', T`$$300 \to 100$$`],
        ['Repeaters', T`$$30\%:\ \text{restrict rights, talk individually}$$`]]],
      ['Prevention (3 points)', 'Automatic inventory and patching cost 3 million a year and lower the probability of a major breach (cost 400 million) from 2.5 to 1%. Worthwhile?', [
        ['Benefit', T`$$0.015\cdot 400 = 6\ \text{million}$$`],
        ['Net', T`$$+3\ \text{million a year}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Insurer Belmont discovers that attackers extracted customer data for 40 days. The gap used had been published 90 days earlier with a patch. The server was missing in the inventory. The warning had been sent to an employee who left a year ago. Management considers waiting eight weeks before informing customers “to have all the facts”. The insurer holds an ISO 27001 certificate.</p>',
    mcq: [
      ['Case: the gap was:', ['a known vulnerability', 'a zero day', 'an internal fraud', 'a natural disaster'], 0, 'A patch had existed for 90 days.'],
      ['Case: which CIS control was violated first?', ['Inventory of enterprise assets', 'Penetration testing', 'Data recovery', 'E-mail protection'], 0, 'What is not listed is not patched. It is number one for good reason.'],
      ['Case: the warning should be addressed to:', ['a role or team mailbox with a deputy', 'one named person', 'the press', 'all customers'], 0, 'People leave, functions remain.'],
      ['Case: waiting eight weeks is:', ['harmful and in many countries illegal', 'best practice', 'required by ISO', 'without consequences'], 0, 'The EU’s GDPR requires notification of the authority within 72 hours.'],
      ['Case: the ISO certificate shows that:', ['a management system existed, not that every control worked', 'breaches are impossible', 'the insurer is not liable', 'no audit is necessary'], 0, 'It assesses the system at a point in time.'],
      ['Equifax did not notice the outflow of data because:', ['an expired certificate disabled inspection of encrypted traffic', 'no data flowed', 'the attackers worked only one day', 'the firewall was too strict'], 0, 'After its renewal suspicious traffic was seen at once.'],
      ['Which is a behavioural control?', ['Training against phishing', 'Encryption', 'Firewall', 'Network segmentation'], 0, 'It aims at human behaviour; the others are technical.'],
      ['An employee accidentally sends salary data to the wrong recipient. This is:', ['internal loss', 'external theft', 'internal theft', 'external loss'], 0, 'No intention, own employee.'],
      ['Which effect does encryption of stored data have on a successful theft?', ['The data are useless without a key', 'Theft becomes impossible', 'Detection is faster', 'Patches become unnecessary'], 0, 'It reduces impact, not probability.'],
      ['The principle of least privilege means:', ['everybody receives only the rights necessary for their task', 'managers have all rights', 'rights are never withdrawn', 'only IT has access'], 0, 'It limits damage by insiders and by stolen accounts.'],
      ['The Equifax case is best described as:', ['a failure of several ordinary controls', 'an unavoidable attack by a superior opponent', 'market risk', 'fraud by management'], 0, 'Each control was standard at the time.'],
      ['The largest part of the direct cost of major breaches usually arises from:', ['investigation, repair and legal costs', 'postage', 'ransom', 'training'], 0, 'Prevention would have required part of these investments anyway.'],
    ],
    sum: {
      formulas: [['open systems', T`$u+(1-u)2^{-t/h}$`, 'u unknown share, h median time'], ['cost', 'people · claim rate · amount + fines + repairs', ''], ['prevention', T`$\Delta p\cdot L-\text{cost}$`, '']],
      mistakes: [['Only hackers matter.', 'Insiders, mistakes.'], ['Policy exists = done.', 'Evidence.'], ['Certificate = security.', 'System only.'], ['Wait for all facts.', 'Inform early.']],
      terms: [['CVSS', 'common vulnerability scoring system'], ['ISMS', 'information security management system'], ['PDCA', 'plan, do, check, act'], ['GDPR', 'EU data protection regulation'], ['least privilege', 'minimum rights']],
      goals: [['Threats', '<a href="#cc-thr">Part 1</a>, T1'], ['Frameworks, best practice', '<a href="#cc-fra">Part 2</a>, T2, P4'], ['Equifax', '<a href="#cc-eqx">Part 3</a>, T3, P2, P3'], ['Lessons', '<a href="#cc-les">Part 4</a>, T4, T5, P1, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/cyber">Cyber-Resilience: Range of Practices</a>. Next: <a href="#/frm2or/aml">Money Laundering and Financing of Terrorism</a>.',
    },
    defs: { u: ['Share of systems missing in the inventory', ''], h: ['Median time until a patch is installed', ''], t: ['Days since publication', ''] },
    symbols: [['u', 'u'], ['h', 'h'], ['t', 't']],
    terms: [['Apache Struts', 'Widely used free software for web applications.'], ['credit bureau', 'Firm that collects data on borrowers.'], ['settlement', 'Agreement ending a legal dispute.']],
  });
})();
