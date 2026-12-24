/* FRM Part II · Operational Risk and Resilience · Money Laundering and Financing of Terrorism
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizRis(root) {
    const f = frame(root, 'Risk score of a customer', 'Own example of a risk-based approach.');
    const D = [['Country', ['low risk', 'medium', 'high-risk list'], [0, 15, 40]], ['Customer', ['employee', 'cash-intensive business', 'foreign politically exposed person'], [0, 15, 60]], ['Product', ['savings account', 'international transfers', 'correspondent account'], [0, 10, 25]], ['Channel', ['branch', 'online with video', 'through an intermediary'], [0, 5, 15]], ['Ownership', ['clear', 'one holding company', 'trust in several countries'], [0, 10, 30]]];
    const S = D.map((d, i) => slider(f.ctr, { label: d[0], min: 0, max: 2, step: 1, value: [0, 1, 1, 1, 0][i], format: v => d[1][v] }, upd));
    function upd() {
      const p = S.map((s, i) => D[i][2][s.value]), t = p.reduce((a, x) => a + x, 0), pep = S[1].value === 2, k = pep || t >= 50 ? 2 : t >= 20 ? 1 : 0;
      f.plot.innerHTML = bars(p.map((x, i) => ({ label: D[i][0], off: 100 * p.slice(0, i).reduce((a, y) => a + y, 0) / 170, w: 100 * x / 170, color: [C1, C4, C2][S[i].value], text: String(x) })));
      f.out.innerHTML = `<span>Score <b>${t}</b>: <b>${['simplified or standard', 'standard, closer monitoring', 'enhanced'][k]} due diligence</b></span><span>${pep ? 'Foreign PEP: always enhanced, regardless of the score' : ''}</span>`;
      explain(f.calc, [['Sum of points:', T`${p.join(' + ')} = ${t}`], ['The resources go where risk is. But the policy must not exclude whole groups from having an account: financial inclusion is an aim as well.', null]]);
    }
    upd();
  }

  function vizCdd(root) {
    caseLab(root, 'What does the bank have to do?', 'Customer due diligence in difficult cases.', [
      ['Customer refuses to name the persons behind a foundation.', 2, 'Reject', 'If due diligence cannot be completed: no account; consider a report.'],
      ['Mayor of a foreign capital opens an account.', 1, 'Enhanced due diligence', 'Foreign PEP: source of wealth, approval by senior management, closer monitoring.'],
      ['Pensioner opens a basic account with a small limit.', 0, 'Simplified or standard measures', 'Proven low risk, if permitted by law.'],
      ['Company with a 40% shareholder who controls it through a second firm.', 3, 'Identify the beneficial owner', 'The natural person who ultimately owns or controls.'],
      ['Customer insists on an account under a fictitious name.', 2, 'Reject', 'Anonymous accounts are prohibited.'],
      ['Money for opening comes from an account at another bank.', 4, 'Own check nonetheless', 'The other bank may just have ended the relationship because of suspicion.'],
    ], ['Simplified or standard', 'Enhanced', 'Reject', 'Identify the beneficial owner', 'Own check nonetheless']);
  }

  function vizThr(root) {
    const f = frame(root, 'Where to set the alarm threshold?', 'One million transactions a month; score from a monitoring model.');
    const t = slider(f.ctr, { label: 'Alarm from score', min: 0, max: 100, step: 1, value: 70, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Suspicious transactions per million', min: 10, max: 2000, step: 10, value: 200, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Average score of suspicious ones', min: 45, max: 95, step: 1, value: 75, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Alerts one analyst can handle per month', min: 50, max: 600, step: 10, value: 250, format: n0 }, upd);
    function upd() {
      const N = 1e6, fp = (N - b.value) * (1 - normCdf((t.value - 30) / 13)), tp = b.value * (1 - normCdf((t.value - s.value) / 13)), A = fp + tp, X = linspace(0, 1, 100), roc = linspace(0, 100, 100).map(z => [1 - normCdf((z - 30) / 13), 1 - normCdf((z - s.value) / 13)]);
      draw(f.plot, { height: 190, x: { domain: [0, 0.2], label: 'Honest transactions stopped', format: p0 }, y: { domain: [0, 1.02], label: 'Suspicious ones caught', format: p0 }, series: [{ type: 'line', data: roc.filter(q => q[0] <= 0.2), color: C1, width: 3 }, { type: 'points', data: fp / (N - b.value) <= 0.2 ? [[fp / (N - b.value), tp / b.value]] : [], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Alerts <b>${n0(A)}</b>, of which correct <b>${p1(A > 0 ? tp / A : 0)}</b></span><span>Caught <b>${p0(tp / b.value)}</b>, missed ${n0(b.value - tp)}</span><span>Analysts needed: <b>${n0(Math.ceil(A / c.value))}</b></span>`;
      explain(f.calc, [['Share of correct alerts (precision):', T`\frac{${F(tp, 0)}}{${F(tp, 0)} + ${F(fp, 0)}} = ${P(A > 0 ? tp / A : 0, 1)}`], ['Because suspicious cases are so rare, even a good model yields mostly false alarms. A threshold that produces more alerts than people can examine is no strictness but a backlog.', null]]);
    }
    upd();
  }

  function vizSmu(root) {
    const f = frame(root, 'Smurfing: many small amounts', '30 days of cash deposits by one customer. Reporting threshold 10,000 per deposit.');
    const a = slider(f.ctr, { label: 'Amount to be deposited (thousand)', min: 5, max: 300, step: 5, value: 140, format: n0 }, upd);
    const z = slider(f.ctr, { label: 'Largest single deposit (thousand)', min: 1, max: 20, step: 0.5, value: 9, format: n1 }, upd);
    const w = slider(f.ctr, { label: 'Rule: sum of the last n days', min: 1, max: 14, step: 1, value: 7, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Limit of the sum rule (thousand)', min: 10, max: 60, step: 1, value: 15, format: n0 }, upd);
    function upd() {
      const R = rng(6), D = Array(30).fill(0); let r = a.value, g = 0; while (r > 0.01 && g < 400) { const x = Math.min(r, z.value * (0.8 + 0.2 * R())); D[Math.floor(R() * 30)] += x; r -= x; g++; } const roll = D.map((_, i) => D.slice(Math.max(0, i - w.value + 1), i + 1).reduce((q, x) => q + x, 0)), hit = roll.findIndex(x => x > l.value), m = Math.max(...roll, l.value) * 1.1;
      draw(f.plot, { height: 190, x: { domain: [1, 30], label: 'Day', format: n0 }, y: { domain: [0, m], label: 'Thousand', format: n0 }, legend: [{ label: 'Deposits of the day', color: C1 }, { label: 'Rolling sum', color: C2 }], series: [{ type: 'points', data: D.map((x, i) => [i + 1, x]), color: C1, r: 4 }, { type: 'line', data: roll.map((x, i) => [i + 1, x]), color: C2, width: 3 }, { type: 'hline', value: l.value, color: MUTED }] });
      f.out.innerHTML = `<span>Single-deposit rule: <b>${z.value * 1 > 10 ? 'some deposits may exceed 10,000' : 'never triggers'}</b> (${g} deposits)</span><span>Sum rule: <b>${hit >= 0 ? `alert on day ${hit + 1}` : 'no alert'}</b></span>`;
      explain(f.calc, [['Rules that look at each transaction separately are easy to circumvent. Patterns over time, across accounts and branches require one view of the customer.', null]]);
    }
    upd();
  }

  function vizGrp(root) {
    caseLab(root, 'Group-wide: what applies?', 'Bank with subsidiaries in several countries.', [
      ['Host country has weaker rules than the home country.', 0, 'The stricter standard', 'Within the group the higher of both applies.'],
      ['Host country prohibits passing on customer data that the group needs.', 1, 'Additional measures, inform the supervisor', 'In extreme cases close the business.'],
      ['Customer is assessed as high risk in country A and opens an account in B.', 2, 'Share the information in the group', 'Same customer, consistent treatment, while respecting local law.'],
      ['Subsidiary relies on identification by an insurance broker.', 3, 'Permitted, but responsibility remains', 'Agreement, immediate access to data, checks.'],
      ['Local compliance officer reports only to the local sales head.', 4, 'Not acceptable', 'Reporting line to the group’s chief AML officer required.'],
    ], ['The stricter standard', 'Additional measures', 'Share information', 'Responsibility remains', 'Not acceptable']);
  }

  KT.chapter({
    id: 'frm2or/aml', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 10',
    title: 'Money Laundering and Financing of Terrorism',
    lead: 'Dirty money has a problem: it is worth little as long as nobody may ask where it came from. To become clean it needs banks. A bank that does not look closely becomes an accomplice, even unintentionally, and pays with fines, loss of licence and its name. The rules are simple: know your customer, know what is normal for them, and notice when it stops being normal.',
    tex: T`\text{precision} = \frac{\htmlClass{c-beta}{TP}}{\htmlClass{c-beta}{TP} + \htmlClass{c-prem}{FP}}`,
    legend: [['c-beta', 'justified alerts'], ['c-prem', 'false alarms: usually far more']],
    story: [
      ['am-ris', '<path d="M20 52 A40 40 0 0 1 100 52" fill="none" stroke="currentColor" stroke-width="8"/><path d="M60 52 L82 24" stroke="var(--hero-accent)" stroke-width="7"/>', 'Risk assessment', 'More effort where risk is higher'],
      ['am-cdd', '<circle cx="46" cy="22" r="10" fill="none" stroke="currentColor" stroke-width="5"/><path d="M26 56 C26 38 66 38 66 56" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="86" cy="30" r="12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M94 40 L106 54" stroke="var(--hero-accent)" stroke-width="6"/>', 'Customer due diligence', 'Who is it, and who is behind?'],
      ['am-mon', '<path d="M10 42 L26 38 L42 44 L56 40 L68 10 L80 42 L108 38" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="68" cy="10" r="6" fill="var(--hero-accent)"/>', 'Monitoring', 'What is not normal?'],
      ['am-grp', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M36 32 H84 M60 8 C44 20 44 44 60 56 C76 44 76 20 60 8" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="32" r="6" fill="var(--hero-accent)"/>', 'Group-wide control', 'One standard everywhere'],
    ],
    secs: [
      ['am-theory', '0. Theory', 'How money is washed', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Money laundering (ML)</b><p>Disguising the criminal origin of assets.</p></div>
<div><b>Financing of terrorism (FT)</b><p>Providing money for terrorism; it may come from legal sources and be small.</p></div>
<div><b>AML/CFT</b><p>Fight against both.</p></div>
<div><b>FATF</b><p>International body that sets standards: 40 recommendations.</p></div>
<div><b>CDD, EDD</b><p>Customer due diligence; enhanced due diligence.</p></div>
<div><b>PEP</b><p>Politically exposed person: holder of a prominent public function, plus family and associates.</p></div>
<div><b>Beneficial owner</b><p>Natural person who ultimately owns or controls.</p></div>
<div><b>FIU, STR</b><p>Financial intelligence unit; suspicious transaction report.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Al Capone was convicted in 1931 not of murder but of tax evasion, because he could not explain his income. His successors learned: income must be explainable. That gangsters used laundries for it is probably only a legend, but the word stuck. Money laundering became an offence of its own in the United States in 1986. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: placement, layering, integration</h3>
<deal dealLay>
<p>First cash enters the system, then the trail is blurred by many transfers, finally the money returns as apparently legal income. The first stage is the easiest to detect.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Normal behaviour is known.</b> That is why the purpose of the account is asked at the beginning.</p>
<p><b>2. Suspicious cases look different.</b> Professionals imitate normality.</p>
<p><b>3. Alerts are examined.</b> A threshold without staff protects nobody.</p>
</div>`],
      ['am-ris', '1. Risk assessment', 'More effort where risk is higher', T`
<viz vizRis>
<h3>Governance</h3>
<table class="t"><thead><tr><th>Line</th><th>Task</th></tr></thead><tbody>
<tr><td>Board</td><td>approves policy, understands risks</td></tr>
<tr><td>First</td><td>front office: knows customers, applies rules, reports unusual matters; screening and training of employees</td></tr>
<tr><td>Second</td><td>chief AML/CFT officer: independent, resources, contact for authorities, files reports; business interests must not interfere</td></tr>
<tr><td>Third</td><td>audit: tests policy, staff, IT system and alarm criteria</td></tr>
</tbody></table>`],
      ['am-cdd', '2. Customer due diligence', 'Who is it, and who is behind?', T`
<viz vizCdd>
<ol><li><b>Acceptance policy:</b> which customers require what?</li><li><b>Identify and verify</b> from independent sources, including representatives and beneficial owners.</li><li><b>Understand</b> purpose, occupation, expected amounts, source of funds: this forms the profile.</li><li><b>Only then</b> open the account. If transactions are possible beforehand: strict limits.</li><li><b>Keep up to date:</b> more often for higher risk.</li></ol>
<p>Even after enhanced due diligence residual risk may be too high: then decline. But rejection must not go so far that disadvantaged people receive no account.</p>`],
      ['am-mon', '3. Monitoring', 'What is not normal?', T`
<viz vizThr>
<viz vizSmu>
<h3>Suspicion</h3>
<p>Report to the FIU without delay and without telling the customer (no “tipping off”). Then review the relationship. Sanctions lists are checked immediately whenever they change; assets of listed persons are frozen without delay.</p>
<h3>Records</h3>
<p>Keep identification documents and transactions for at least five years after the relationship ends, so that single transactions can be reconstructed.</p>`],
      ['am-grp', '4. Group-wide control', 'One standard everywhere', T`
<viz vizGrp>
<ul><li>Consistent policy, adapted to local law; the stricter rule wins.</li><li>Information sharing on customers and suspicious activity within the group, central database where legal.</li><li>Chief AML officer for the group; audit tests subsidiaries.</li><li>In mixed groups also insurers and brokers.</li></ul>
<h3>Third parties and correspondent banking</h3>
<p>Whoever relies on others for identification remains responsible and must obtain data immediately. In correspondent banking one does not know the customers of the other bank: examine its controls, ownership and supervision; no business with shell banks.</p>
<p>Cases and controls: <a href="#/frm2or/fraudcase">Financial crime and fraud</a>.</p>`],
      ['am-prac', 'In practice', 'From alert to report', T`
<ol class="steps">
<li><b>Alert</b><span class="who">system</span><p>Restaurant with monthly turnover of 40,000 deposits 210,000 in cash.</p></li>
<li><b>First check</b><span class="who">analyst, first level</span><p>Profile: 60 seats. Not explainable.</p></li>
<li><b>Look further</b><span class="who">analyst, second level</span><p>Transfers the next day to three new companies.</p></li>
<li><b>Enquire neutrally</b><span class="who">account manager</span><p>As part of the regular update, without mentioning suspicion.</p></li>
<li><b>Decide</b><span class="who">AML officer</span><p>Report to the FIU the same day.</p></li>
<li><b>Document</b><span class="who">analyst</span><p>Reasons, also when no report is made.</p></li>
<li><b>Relationship</b><span class="who">committee</span><p>Continue at the authority’s request, monitored closely.</p></li>
<li><b>Feed back</b><span class="who">model team</span><p>Correct alert: used to improve the rules.</p></li>
</ol>`],
    ],
    deals: { dealLay: { w: 740, h: 180, aria: 'Three stages of money laundering', nodes: { A: { x: 95, y: 80, label: 'Crime', sub: 'cash', kind: 'mkt', w: 120 }, B: { x: 280, y: 80, label: 'Placement', sub: 'small deposits', kind: 'bank', w: 130 }, C: { x: 465, y: 80, label: 'Layering', sub: 'many transfers', kind: 'bank', w: 130 }, D: { x: 650, y: 80, label: 'Integration', sub: 'loan, property', kind: 'me', w: 130 } }, edges: [{ from: 'A', to: 'B', label: '', color: 'c2' }, { from: 'B', to: 'C', label: '', color: 'c2' }, { from: 'C', to: 'D', label: '', color: 'c2' }], caption: 'With terrorism it is often the other way round: clean money for a criminal purpose, in small amounts.' } },
    viz: { vizRis, vizCdd, vizThr, vizSmu, vizGrp },
    qa: [
      ['What does Basel expect regarding assessment and governance of ML/FT risk?', 'Banks must understand inherent risks of customers, products, channels and countries, document their assessment and align measures with it. The board approves and oversees policies; a chief AML/CFT officer with independence and resources is responsible. Business units are the first line, the AML officer the second, internal audit the third. Monitoring systems must fit size and complexity.', ['inherent risk factors', 'board, AML officer', 'three lines']],
      ['Describe customer due diligence.', 'Under a risk-based acceptance policy the bank identifies the customer, representatives and beneficial owners, verifies them with reliable independent sources, and learns purpose, activity and source of funds, creating a risk profile. The relationship starts only after verification. Higher risk requires enhanced measures and management approval; information is updated throughout the relationship. If this is impossible, the bank declines and considers a report.', ['identify, verify', 'beneficial owner', 'profile', 'decline']],
      ['How does ongoing monitoring work?', 'Transactions are compared with the customer’s profile and with typical patterns; deviations trigger alerts that analysts examine. Suspicion is reported to the FIU without informing the customer. Databases are screened against sanctions and PEP lists whenever they change. Thresholds must balance missed cases against false alarms and staff capacity, and be reviewed regularly.', ['profile', 'alerts, report', 'threshold and capacity']],
      ['How is ML/FT risk managed in an international group?', 'Through consistent policies in all branches and subsidiaries, applying the stricter of home and host rules, sharing information on customers and risks within legal limits, a group AML officer and group audit. If local law prevents adequate standards, additional measures are taken, the supervisor is informed, and business is closed if necessary.', ['stricter standard', 'information sharing', 'close business']],
      ['What applies to reliance on third parties and correspondent banking?', 'Banks may rely on third parties for identification if these are regulated, share information immediately and apply equivalent standards; ultimate responsibility stays with the bank. In correspondent banking the respondent’s business, ownership, controls and supervision are assessed, with approval by senior management; relations with shell banks are prohibited.', ['responsibility stays', 'respondent bank', 'no shell banks']],
    ],
    probs: [
      ['Precision (3 points)', '1,000,000 transactions, 200 suspicious. A model catches 80% of them and wrongly flags 0.5% of the rest. Precision?', [
        ['Alerts', T`$$160 + 4{,}999 = 5{,}159$$`],
        ['Precision', T`$$3.1\%$$`]]],
      ['Staff (2 points)', 'One analyst handles 250 alerts a month. How many for 5,159? Backlog after a year with 15 analysts?', [
        ['Staff', T`$$20.6 \Rightarrow 21$$`],
        ['Backlog', T`$$12(5{,}159 - 3{,}750) = 16{,}908$$`]]],
      ['Structuring (2 points)', '140,000 in cash, single deposits just under 10,000 (average 9,000). How many? With a rule of 15,000 within seven days, how long would laundering take without an alert?', [
        ['Number', T`$$16$$`],
        ['Duration', T`$$140/15 = 9.3\ \text{weeks at least}$$`]]],
      ['Beneficial owner (3 points)', 'Person X holds 60% of A, which holds 50% of the customer; X also holds 10% directly. Indirect plus direct share? Beneficial owner with a 25% threshold?', [
        ['Share', T`$$0.6\cdot 0.5 + 0.1 = 40\%$$`],
        ['Result', 'Yes. Control of A would even count its full 50%.']]],
      ['Value of better data (3 points)', 'Wrong alerts cost 60 each. A better model halves 4,999 false alarms a month and costs 1.2 million a year. Worthwhile?', [
        ['Saved', T`$$2{,}500\cdot 60\cdot 12 = 1.8\ \text{million}$$`],
        ['Net', T`$$+0.6\ \text{million, provided the hit rate stays}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Digital bank Quell gains 80,000 customers a month. Accounts can be used at once; identity is verified “within 30 days”. The monitoring system produces 12,000 alerts a month for ten analysts who each handle 300. The brother of a foreign minister opens an account with a deposit of 3 million. A subsidiary abroad applies its host country’s laxer rules.</p>',
    mcq: [
      ['Case: opening accounts before verification without restrictions is:', ['inconsistent with the guidelines', 'required for inclusion', 'permitted for all', 'irrelevant for risk'], 0, 'Before verification at most limited use under strict conditions is conceivable.'],
      ['Case: the backlog grows by this many alerts a month:', ['9,000', '3,000', '12,000', '0'], 0, '12,000 − 10 · 300.'],
      ['Case: the minister’s brother requires:', ['enhanced due diligence', 'simplified due diligence', 'no check, since he holds no office', 'automatic rejection'], 0, 'Family members of PEPs are treated like PEPs: source of wealth, management approval.'],
      ['Case: the subsidiary must apply:', ['the stricter group standard', 'the host country’s rules only', 'no rules', 'whichever is cheaper'], 0, 'If local law prevents this, supervisors are to be informed.'],
      ['Placement means:', ['bringing criminal money into the financial system', 'buying real estate with clean money', 'blurring the trail', 'reporting suspicion'], 0, 'Layering and integration follow.'],
      ['A bank suspects money laundering. It must not:', ['inform the customer of the report', 'report to the FIU', 'document its reasons', 'continue monitoring'], 0, 'Tipping off is prohibited.'],
      ['Financing of terrorism differs from money laundering in that:', ['the funds may come from legal sources', 'it always involves large amounts', 'banks are not affected', 'it requires cash'], 0, 'Purpose rather than origin is criminal; small amounts make detection difficult.'],
      ['Why are most alerts false?', ['Suspicious transactions are extremely rare', 'Models are always bad', 'Analysts work too slowly', 'Thresholds are prescribed'], 0, 'With a tiny base rate even a small error rate produces many false alarms.'],
      ['The chief AML/CFT officer should:', ['be independent of business lines and well resourced', 'receive a sales bonus', 'report to the head of sales', 'also be head of internal audit'], 0, 'Conflicts of interest must be avoided; audit examines this function.'],
      ['A beneficial owner is always:', ['a natural person', 'a company', 'a bank', 'a trust'], 0, 'One looks through legal structures to the human being at the end.'],
      ['If a bank relies on a broker to identify customers:', ['ultimate responsibility remains with the bank', 'responsibility passes to the broker', 'no records are needed', 'the FIU is responsible'], 0, 'It must also be able to obtain the data immediately.'],
      ['A customer acceptance policy should:', ['be risk-based without excluding disadvantaged groups in general', 'reject everyone with cash income', 'be identical for all customers', 'remain secret from employees'], 0, 'Financial inclusion reduces the use of unregulated channels.'],
    ],
    sum: {
      formulas: [['precision', T`$TP/(TP+FP)$`, 'share of correct alerts'], ['staff', 'alerts / capacity', 'round up'], ['indirect share', 'product along the chain + direct', ''], ['stages', 'placement, layering, integration', '']],
      mistakes: [['More alerts = better.', 'Examined?'], ['Local rule is enough.', 'Stricter one.'], ['Only the PEP itself.', 'Family, associates.'], ['Third party liable.', 'Bank.']],
      terms: [['KYC', 'know your customer'], ['smurfing', 'splitting into small amounts'], ['shell bank', 'bank without physical presence or supervision'], ['tipping off', 'warning the suspect'], ['source of wealth', 'how the entire fortune was acquired']],
      goals: [['Assessment, governance', '<a href="#am-ris">Part 1</a>, T1'], ['Acceptance, identification', '<a href="#am-cdd">Part 2</a>, T2, P4'], ['Monitoring', '<a href="#am-mon">Part 3</a>, T3, P1, P2, P3, P5'], ['Group, cross-border', '<a href="#am-grp">Part 4</a>, T4, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/cybercase">Case Study: Cyberthreats and Information Security</a>. Next: <a href="#/frm2or/fraudcase">Case Study: Financial Crime and Fraud</a>.',
    },
    defs: { tp: ['True positives: justified alerts', ''], fp: ['False positives: false alarms', ''] },
    symbols: [['TP', 'tp'], ['FP', 'fp']],
    terms: [['correspondent account', 'Account that one bank keeps for another.'], ['sanctions lists', 'Persons and firms with whom business is prohibited.'], ['cash-intensive', 'Business with much cash, e.g. restaurants.']],
  });
})();
