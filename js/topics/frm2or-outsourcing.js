/* FRM Part II · Operational Risk and Resilience · Guidance on Managing Outsourcing Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizRsk(root) {
    caseLab(root, 'Which risk of outsourcing?', 'The Federal Reserve names six.', [
      ['The provider sells products to customers without the prescribed information.', 0, 'Compliance risk', 'A breach by the provider is a breach by the bank.'],
      ['Three quarters of all critical services run at one provider in one city.', 1, 'Concentration risk', 'By provider, but also by region.'],
      ['Customers are treated rudely by the external call centre.', 2, 'Reputational risk', 'They think they are speaking to the bank.'],
      ['Political unrest in the country of the data centre.', 3, 'Country risk', 'Economic, social and political conditions abroad.'],
      ['Error in the provider’s program produces wrong interest statements.', 4, 'Operational risk', 'Inadequate processes, people, systems at the provider.'],
      ['A customer sues the bank because of the provider’s conduct.', 5, 'Legal risk', 'Legal costs and compensation.'],
    ], ['Compliance', 'Concentration', 'Reputational', 'Country', 'Operational', 'Legal']);
  }

  function vizMak(root) {
    const f = frame(root, 'In-house or outside?', 'Customer service, cost per year in million.');
    const v = slider(f.ctr, { label: 'Contacts a year (thousand)', min: 50, max: 3000, step: 50, value: 900, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Price per contact outside', min: 1, max: 10, step: 0.1, value: 4, format: n1 }, upd);
    const o = slider(f.ctr, { label: 'Oversight and coordination (million)', min: 0, max: 2, step: 0.05, value: 0.4, format: n2 }, upd);
    const p = slider(f.ctr, { label: 'Probability of a serious failure a year', min: 0, max: 0.2, step: 0.01, value: 0.04, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Damage in that case (million)', min: 0, max: 40, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const I = 2 + 2.6 * v.value / 1000 + 0.02 * 5, P1 = x.value * v.value / 1000, R = p.value * s.value, E = P1 + o.value + R, m = Math.max(I, E), be = x.value > 2.6 ? (2.1 - o.value - R) / (x.value - 2.6) * 1000 : null;
      f.plot.innerHTML = bars([{ label: 'In-house: fixed', off: 0, w: 200 / m, color: MUTED, text: '2.0' }, { label: 'In-house: variable, risk', off: 200 / m, w: 100 * (I - 2) / m, color: C1, text: n2(I - 2) }, { label: 'Outside: price', off: 0, w: 100 * P1 / m, color: C1, text: n2(P1) }, { label: 'Outside: oversight', off: 100 * P1 / m, w: 100 * o.value / m, color: C4, text: n2(o.value) }, { label: 'Outside: expected failure', off: 100 * (P1 + o.value) / m, w: 100 * R / m, color: C2, text: n2(R) }]);
      f.out.innerHTML = `<span>In-house <b>${n2(I)}</b>, outside <b>${n2(E)}</b></span><span>${be === null ? 'Outside is cheaper per contact at any volume' : be > 0 ? `Outside is cheaper below <b>${n0(be)} thousand</b> contacts` : 'In-house is cheaper at any volume'}</span>`;
      explain(f.calc, [
        ['In-house: fixed costs 2.0, 2.60 per contact, small failure risk of 0.1:', T`2.0 + 2.6\cdot ${F(v.value / 1000, 2)} + 0.1 = ${F(I, 2)}`],
        ['Outside:', T`${F(x.value, 1)}\cdot ${F(v.value / 1000, 2)} + ${F(o.value, 2)} + ${F(p.value, 2)}\cdot ${s.value} = ${F(E, 2)}`],
        ['Offers usually compare only the first bar. Oversight and failure belong in the calculation.', null],
      ]);
    }
    upd();
  }

  function vizDue(root) {
    const f = frame(root, 'How deep must due diligence be?', 'Depth depends on criticality and data.');
    const D = [['Effect on operations if it fails', ['none', 'noticeable', 'critical']], ['Access to customer data', ['none', 'limited', 'comprehensive']], ['Replaceability', ['within days', 'within months', 'more than a year']], ['Location and subcontractors', ['domestic, none', 'abroad or some', 'several countries, chain']]], S = D.map((d, i) => slider(f.ctr, { label: d[0], min: 0, max: 2, step: 1, value: [2, 1, 1, 0][i], format: v => d[1][v] }, upd));
    function upd() {
      const v = S.map(s => s.value), t = v[0] === 2 || v[1] === 2 || v.reduce((a, x) => a + x, 0) >= 5 ? 2 : v.reduce((a, x) => a + x, 0) >= 2 ? 1 : 0, y = b => b ? '<b>yes</b>' : 'no';
      f.plot.innerHTML = table(['Measure', 'Low', 'Medium', 'High'], [['References, register entry', 'yes', 'yes', 'yes'], ['Audited accounts', 'no', 'yes', 'yes'], ['Security questionnaire, certificates', 'no', 'yes', 'yes'], ['Visit on site, own audit', 'no', 'no', 'yes'], ['Tested exit plan', 'no', 'no', 'yes'], ['Approval', 'department', 'risk committee', 'board'], ['Review', 'every 3 years', 'annually', 'quarterly']]);
      f.out.innerHTML = `<span>Class: <b>${['low', 'medium', 'high'][t]}</b></span>`;
      explain(f.calc, [['A single extreme value (critical, or comprehensive customer data) is sufficient for the highest class: an average would dilute it.', null]]);
    }
    upd();
  }

  function vizKla(root) {
    caseLab(root, 'Which clause helps?', 'The contract is written in good times for bad ones.', [
      ['The bank would like to check the data centre itself.', 0, 'Right to audit', 'Including access for the supervisor.'],
      ['The provider answers only after five days.', 1, 'Performance standards (SLA)', 'Measurable values and consequences.'],
      ['The provider wants to pass the work on to an unknown firm.', 2, 'Subcontracting', 'Consent, same duties, provider remains liable.'],
      ['The provider is taken over by a competitor of the bank.', 3, 'Default and termination', 'Change of control as a reason for termination; assistance with transition.'],
      ['After the end of the contract the provider keeps customer data.', 4, 'Ownership and return of data', 'Return or certified deletion.'],
      ['Commission rises with the number of loans arranged regardless of quality.', 5, 'Remuneration', 'Avoid incentives to take imprudent risks.'],
    ], ['Right to audit', 'Performance standards', 'Subcontracting', 'Default and termination', 'Ownership of data', 'Remuneration']);
  }

  function vizSla(root) {
    const f = frame(root, 'Service level: what do nines mean?', 'Availability and contractual credit.');
    const a = slider(f.ctr, { label: 'Agreed availability (%)', min: 99, max: 99.99, step: 0.01, value: 99.9, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Actual downtime in the month (hours)', min: 0, max: 24, step: 0.5, value: 6, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Monthly fee (thousand)', min: 10, max: 500, step: 10, value: 120, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Damage per hour for the bank (thousand)', min: 0, max: 200, step: 5, value: 40, format: n0 }, upd);
    function upd() {
      const al = 720 * (1 - a.value / 100), act = 100 * (1 - h.value / 720), over = Math.max(0, h.value - al), cr = Math.min(0.3, over * 0.05) * p.value, L = h.value * l.value, m = Math.max(L, p.value, 1);
      f.plot.innerHTML = bars([{ label: 'Damage for the bank', off: 0, w: 100 * L / m, color: C2, text: n0(L) }, { label: 'Credit by contract', off: 0, w: 100 * cr / m, color: C1, text: n0(cr) }, { label: 'Monthly fee', off: 0, w: 100 * p.value / m, color: MUTED, text: n0(p.value) }]);
      f.out.innerHTML = `<span>Permitted ${n2(al)} hours, actual availability <b>${n2(act)}%</b></span><span>Credit covers <b>${L > 0 ? p0(cr / L) : '0%'}</b> of the damage</span>`;
      explain(f.calc, [['Permitted downtime in a month of 720 hours:', T`720\,(1 - ${F(a.value / 100, 4)}) = ${F(al, 2)}`], ['Credit in this example: 5% of the fee for each hour above, at most 30%.', T`${F(Math.min(0.3, over * 0.05), 3)}\cdot ${p.value} = ${F(cr, 0)}`], ['Credits are an incentive, no insurance. The remaining damage stays with the bank.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/outsourcing', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 12',
    title: 'Guidance on Managing Outsourcing Risk',
    lead: 'A bank can hand over almost everything: payroll, data centre, call centre, even internal audit. Only one thing it cannot give away: responsibility. This chapter deals with the guidance of the US Federal Reserve on service providers: which risks arise, whom to trust, what belongs in the contract, and why the work really begins once it is signed.',
    tex: T`\text{cost outside} = \htmlClass{c-beta}{\text{price}} + \text{oversight} + \htmlClass{c-prem}{p\cdot L}`,
    legend: [['c-beta', 'what the offer says'], ['c-prem', 'what the offer does not say']],
    story: [
      ['os-rsk', '<rect x="10" y="20" width="36" height="34" fill="none" stroke="currentColor" stroke-width="5"/><rect x="74" y="20" width="36" height="34" fill="none" stroke="currentColor" stroke-width="5"/><path d="M46 37 H74" stroke="var(--hero-accent)" stroke-width="7"/>', 'Risks', 'What comes in with the provider'],
      ['os-due', '<circle cx="52" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="6"/><path d="M64 42 L90 60" stroke="currentColor" stroke-width="8"/><path d="M44 28 L50 34 L62 22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Due diligence', 'Whom can we trust?'],
      ['os-con', '<path d="M32 6 H78 L92 20 V58 H32 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M42 24 H80 M42 34 H80" stroke="currentColor" stroke-width="4"/><path d="M44 50 C52 42 58 56 66 46 L78 50" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Contracts', 'Written for bad times'],
      ['os-ovs', '<path d="M10 32 C30 8 90 8 110 32 C90 56 30 56 10 32 Z" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/>', 'Oversight', 'The work begins after signing'],
    ],
    secs: [
      ['os-theory', '0. Theory', 'Hand over the work, keep the responsibility', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Service provider</b><p>Any entity that performs functions for the institution, also affiliates.</p></div>
<div><b>Outsourcing</b><p>Permanent transfer of a function the firm could perform itself.</p></div>
<div><b>Due diligence</b><p>Careful examination before the contract.</p></div>
<div><b>SLA</b><p>Service level agreement: measurable performance.</p></div>
<div><b>Subcontractor</b><p>Provider of the provider.</p></div>
<div><b>Contingency plan</b><p>What if the provider fails?</p></div>
<div><b>Exit plan</b><p>Return in-house or change of provider.</p></div>
<div><b>Critical activity</b><p>Failure would seriously affect operations, customers or finances.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1989 Kodak handed its entire data processing to IBM. That a flourishing firm gave away such an important function was a sensation and made outsourcing respectable. Banks followed; some took the work back ten years later because they no longer understood their own systems. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: accountability cannot be delegated</h3>
<p>Before customers and supervisors a mistake by the provider is a mistake by the bank. Board and senior management remain responsible for ensuring that outsourced work is done safely and legally.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The provider is cheaper because it is better.</b> It may also save on controls.</p>
<p><b>2. The bank can judge the service.</b> For this it must keep knowledge in-house.</p>
<p><b>3. The provider can be replaced.</b> Often only in theory.</p>
</div>`],
      ['os-rsk', '1. Risks', 'What comes in with the provider', T`
<viz vizRsk>
<viz vizMak>
<h3>Elements of a programme</h3>
<ol><li>Risk assessment before the decision.</li><li>Due diligence and selection.</li><li>Contract.</li><li>Review of incentive compensation.</li><li>Oversight and monitoring.</li><li>Business continuity and contingency plans.</li></ol>
<p>The effort depends on risk: greatest for critical activities, sensitive data, new products, and large financial effect.</p>
<p class="small">The guidance treated here (SR 13-19) was replaced in June 2023 by joint guidance of the US banking agencies on third-party relationships (SR 23-4). The principles are the same; the new text is organised by stages of the life cycle. See <a href="#/frm2or/thirdparty">next chapter</a>.</p>`],
      ['os-due', '2. Due diligence', 'Whom can we trust?', T`
<table class="t"><thead><tr><th>Area</th><th>Questions</th></tr></thead><tbody>
<tr><td>Background, reputation, strategy</td><td>experience, references, licences, lawsuits, staff checks</td></tr>
<tr><td>Financial condition</td><td>audited accounts, insurance; how much of its revenue would we be? subcontractors?</td></tr>
<tr><td>Operations and internal controls</td><td>security, data protection, audit reports, continuity, training, legal compliance</td></tr>
</tbody></table>
<viz vizDue>`],
      ['os-con', '3. Contracts', 'Written for bad times', T`
<viz vizKla>
<h3>Checklist</h3>
<p>Scope and duties; cost and compensation; right to audit; performance standards; confidentiality and security, notification of incidents; ownership and licence; indemnification; default and termination with transition; dispute resolution; limits on liability; insurance; customer complaints; continuity plans; foreign law; subcontracting.</p>
<viz vizSla>`],
      ['os-ovs', '4. Oversight', 'The work begins after signing', T`
<deal dealOvs>
<ul><li><b>Monitoring:</b> performance, finances, controls; more often if signs worsen. Triggers: loss, change of management, security incident, late payments to subcontractors.</li><li><b>Incentives:</b> does the remuneration tempt the provider into unsuitable business?</li><li><b>Continuity:</b> provider’s plan tested, own plan for its failure, alternatives, knowledge kept in-house.</li><li><b>Foreign providers:</b> access to data, applicable law, sanctions.</li><li><b>Suspicious activities</b> observed by the provider must reach the bank.</li></ul>
<p>Special rule for internal audit: an outsourced internal audit remains under direction of an employee of the bank; the external auditor may not perform it at the same time.</p>`],
      ['os-prac', 'In practice', 'Outsourcing a call centre', T`
<ol class="steps">
<li><b>Ask whether</b><span class="who">operations</span><p>Own cost 4.44, outside 4.40 million a year.</p></li>
<li><b>Assess risk</b><span class="who">risk management</span><p>Access to customer data: high class.</p></li>
<li><b>Examine three providers</b><span class="who">purchasing</span><p>One drops out: 70% of revenue with a single client.</p></li>
<li><b>Visit</b><span class="who">IT security</span><p>Mobile phones at the desk: must stop.</p></li>
<li><b>Negotiate</b><span class="who">legal</span><p>Audit right, 24-hour incident notice, exit support of six months.</p></li>
<li><b>Approve</b><span class="who">board</span><p>With the condition that 15 own agents remain.</p></li>
<li><b>Start small</b><span class="who">operations</span><p>20% of calls for three months.</p></li>
<li><b>Supervise</b><span class="who">provider manager</span><p>Monthly: waiting time, complaints, recorded calls.</p></li>
</ol>`],
    ],
    deals: { dealOvs: { w: 740, h: 270, aria: 'Responsibilities in outsourcing', nodes: { C: { x: 100, y: 65, label: 'Customers', sub: 'see only the bank', kind: 'mkt', w: 140 }, B: { x: 370, y: 65, label: 'Bank', sub: 'accountable', kind: 'me', w: 140 }, S: { x: 640, y: 65, label: 'Supervisor', sub: 'examines both', kind: 'bank', w: 140 }, P: { x: 370, y: 210, label: 'Provider', sub: 'performs', kind: 'bank', w: 140 }, U: { x: 640, y: 210, label: 'Subcontractor', sub: 'often unknown', kind: 'mkt', w: 140 } }, edges: [{ from: 'C', to: 'B', label: '', color: 'c1', both: true }, { from: 'S', to: 'B', label: '', color: 'c2' }, { from: 'B', to: 'P', label: 'contract, oversight', color: 'c1' }, { from: 'P', to: 'U', label: '', color: 'c4', dash: true }], caption: 'The dashed line is the weakest: the bank has no contract with the subcontractor. That is why its own must contain rules on it.' } },
    viz: { vizRsk, vizMak, vizDue, vizKla, vizSla },
    qa: [
      ['Which risks arise from outsourcing?', 'Compliance risk if the provider breaks laws; concentration risk through dependence on few providers or regions; reputational risk through its behaviour; country risk with foreign providers; operational risk through failures of processes, people and systems; and legal risk through claims. Responsibility of board and management remains in full.', ['six risks', 'accountability remains']],
      ['Describe an effective programme for managing service providers.', 'It includes risk assessment before the decision, due diligence and selection, well-defined contracts, review of incentive compensation, continuous oversight and monitoring, and continuity and contingency plans. Its scope depends on criticality, complexity and number of outsourced activities. The board approves policy; management implements it and reports.', ['six elements', 'proportional', 'board']],
      ['What is examined in due diligence?', 'Business background, reputation and strategy including references, licences and lawsuits; financial performance and condition including dependence on the contract, insurance and subcontractors; operations and internal controls including security, data protection, audit reports, continuity plans and training. Depth depends on risk, and the examination is repeated periodically.', ['reputation', 'finances', 'operations and controls']],
      ['Which provisions belong in a contract?', 'Scope, costs, right to audit, performance standards, confidentiality and security, ownership, indemnity, default and termination, dispute resolution, liability limits, insurance, complaints, contingency plans, foreign law and subcontracting. Particularly important are measurable standards, incident notification, access for supervisors and assistance on exit.', ['scope, SLA', 'audit, security', 'termination, subcontractors']],
      ['Why does incentive compensation of providers have to be reviewed?', 'Fees based on volume can lead a provider to push customers into unsuitable products or accept bad risks at the bank’s expense, for example with loan brokers. The institution should examine the structure, link payments to quality, and monitor complaints and results.', ['volume-based fees', 'unsuitable business', 'quality components']],
    ],
    probs: [
      ['In-house or outside (3 points)', 'In-house: 2.0 million fixed, 2.60 per contact, failure risk 0.1 million. Outside: 4.00 per contact, oversight 0.4 million, 4% probability of a 10 million loss. 900,000 contacts?', [
        ['In-house', T`$$2.0 + 2.34 + 0.1 = 4.44\ \text{million}$$`],
        ['Outside', T`$$3.6 + 0.4 + 0.4 = 4.40\ \text{million}$$`],
        ['Reading', 'Practically equal; without the last two items it would look like a saving of 0.84.']]],
      ['Break-even volume (2 points)', 'Same data. From which number of contacts is in-house cheaper?', [
        ['Equation', T`$$2.1 + 2.6v = 0.8 + 4v$$`],
        ['Result', T`$$v = 0.929\ \text{million}$$`]]],
      ['Service level (2 points)', 'Agreed availability 99.9% a month (720 hours), 6 hours down. Permitted? Actual?', [
        ['Permitted', T`$$0.72\ \text{hours}$$`],
        ['Actual', T`$$99.17\%$$`]]],
      ['Credit against damage (3 points)', 'Credit of 5% of the monthly fee (120,000) per hour above the limit, at most 30%. Damage 40,000 an hour, 6 hours. Coverage?', [
        ['Credit', T`$$5.28\cdot 5\% = 26.4\%\Rightarrow 31{,}680$$`],
        ['Coverage', T`$$31{,}680/240{,}000 = 13\%$$`]]],
      ['Dependence (2 points)', 'A provider with revenue of 8 million would receive 5 million a year from us. Share? Two risks?', [
        ['Share after the contract', T`$$5/13 = 38\%$$`],
        ['Risks', 'If we leave, it may fail (hard to end the contract); if it grows too fast, quality suffers.']]],
    ],
    vignette: '<p><b>Case.</b> Regional bank Corvin outsources mortgage processing to a firm abroad that is 25% cheaper than its own department. The firm receives a commission for each approved loan. The contract contains no audit right and no rules on subcontractors; the firm passes on a third of the work. The bank dismissed all own specialists. The provider’s latest accounts show a loss.</p>',
    mcq: [
      ['Case: commission for each approved loan creates:', ['an incentive to approve bad loans', 'better quality', 'no risk, since the bank pays', 'lower volume'], 0, 'The bank bears the credit risk, the provider earns on volume.'],
      ['Case: the bank can check the subcontractor:', ['hardly, because the contract contains neither audit right nor rules on subcontracting', 'always by law', 'through its own specialists', 'not necessary, since responsibility lies with the provider'], 0, 'Its accountability continues nonetheless.'],
      ['Case: dismissing all specialists is dangerous because the bank:', ['can neither judge the service nor take it back', 'saves too much', 'violates pillar 3', 'needs more branches'], 0, 'Exit becomes impossible in the short term.'],
      ['Case: the provider’s loss should lead to:', ['closer monitoring and activation of contingency planning', 'an extension of the contract', 'nothing, the price is fixed', 'higher commission'], 0, 'Financial weakness is an early sign of failure or poorer quality.'],
      ['Who is responsible for legal compliance of an outsourced activity?', ['The bank’s board and senior management', 'Only the provider', 'The supervisor', 'The insurer'], 0, 'Work can be delegated, accountability cannot.'],
      ['Concentration risk arises when:', ['many services lie with few providers or in one region', 'there are many providers', 'the contract is short', 'the provider is a subsidiary'], 0, 'One event then affects several functions simultaneously.'],
      ['Which is NOT a usual element of due diligence?', ['Forecast of the provider’s share price', 'References', 'Financial statements', 'Review of security controls'], 0, 'Stability and controls matter, not investment value.'],
      ['An outsourced internal audit function:', ['remains under the bank’s responsibility and direction', 'relieves the audit committee', 'may be performed by the external auditor of the accounts', 'needs no plan'], 0, 'Otherwise independence and accountability would be lost.'],
      ['A right to audit should also include:', ['access for supervisory authorities', 'the right to use the provider’s staff', 'a price guarantee', 'free services'], 0, 'Regulators demand access as if the bank did the work itself.'],
      ['The intensity of the programme should depend on:', ['criticality and risk of the outsourced activities', 'the number of pages of the contract', 'the provider’s wishes', 'the bank’s share price'], 0, 'Cleaning needs less than payment systems.'],
      ['SLA credits primarily serve as:', ['an incentive for performance', 'full compensation for damage', 'insurance', 'a tax advantage'], 0, 'They are usually limited to a share of the fee.'],
      ['Since 2023 the Fed’s 2013 guidance has been:', ['replaced by joint guidance of the US banking agencies', 'made a law', 'abolished without replacement', 'extended to insurers only'], 0, 'It applies one approach to all third-party relationships over their life cycle.'],
    ],
    sum: {
      formulas: [['cost outside', T`$p_x v+\text{oversight}+pL$`, ''], ['permitted downtime', T`$720(1-a)$`, 'hours a month'], ['break-even', 'difference in fixed cost / difference in cost per unit', '']],
      mistakes: [['Outsourced = responsibility gone.', 'It remains.'], ['Comparing prices only.', 'Oversight, failure.'], ['Due diligence once.', 'Repeat.'], ['Credit replaces damage.', 'Incentive only.']],
      terms: [['indemnification', 'provider bears certain claims'], ['SOC report', 'auditor’s report on controls of a provider'], ['escrow', 'source code deposited with a third party'], ['change of control', 'new owner'], ['vendor lock-in', 'cannot change provider']],
      goals: [['Risks and programme', '<a href="#os-rsk">Parts 1</a> and <a href="#os-ovs">4</a>, T1, T2, T5, P1, P2'], ['Due diligence', '<a href="#os-due">Part 2</a>, T3, P5'], ['Contract', '<a href="#os-con">Part 3</a>, T4, P3, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/fraudcase">Case Study: Financial Crime and Fraud</a>. Next: <a href="#/frm2or/thirdparty">Case Study: Third-Party Risk Management</a>.',
    },
    defs: { p: ['Probability of a serious failure a year', ''], L: ['Damage in case of failure', ''], v: ['Number of contacts', ''], a: ['Availability', ''] },
    symbols: [['p', 'p'], ['L', 'L'], ['v', 'v'], ['a', 'a']],
    terms: [['affiliates', 'Firms of the same group.'], ['Kodak', 'Then a leading manufacturer of photographic film.'], ['licences', 'Official permissions.']],
  });
})();
