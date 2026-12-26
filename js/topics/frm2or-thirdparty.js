/* FRM Part II · Operational Risk and Resilience · Case Study: Third-Party Risk Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizLif(root) {
    caseLab(root, 'Which stage of the life cycle?', 'Decision, evaluation, contract, monitoring, termination.', [
      ['We ask whether handing over the service fits our strategy at all.', 0, 'Decision', 'Business model before supplier.'],
      ['The supplier fills in a standard security questionnaire.', 1, 'Evaluation and due diligence', 'For example the SIG of Shared Assessments.'],
      ['Penalties for late delivery are agreed.', 2, 'Contract', 'Service level agreement.'],
      ['The supplier’s security rating falls suddenly.', 3, 'Monitoring', 'Trigger for an unscheduled reassessment.'],
      ['Hard drives are destroyed and access rights withdrawn.', 4, 'Termination', 'This is exactly where Morgan Stanley failed.'],
    ], ['Decision', 'Evaluation and due diligence', 'Contract', 'Monitoring', 'Termination']);
  }

  function vizTie(root) {
    const f = frame(root, 'Portfolio of suppliers', '2,000 suppliers, limited staff.');
    const h = slider(f.ctr, { label: 'High class (share)', min: 0.01, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Medium class (share)', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Days per year: high', min: 5, max: 60, step: 1, value: 25, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Days per year: medium', min: 1, max: 15, step: 1, value: 4, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Days per year: low', min: 0, max: 3, step: 0.1, value: 0.2, format: n1 }, upd);
    function upd() {
      const N = 2000, X = [N * h.value, N * m.value, N * (1 - h.value - m.value)], D = [X[0] * a.value, X[1] * b.value, X[2] * c.value], S = D.reduce((x, y) => x + y, 0), fte = S / 210, all = N * a.value / 210, mx = Math.max(...D, 1);
      f.plot.innerHTML = bars(['High', 'Medium', 'Low'].map((l, i) => ({ label: `${l}: ${n0(X[i])} suppliers`, off: 0, w: 100 * D[i] / mx, color: [C2, C4, C1][i], text: `${n0(D[i])} days` })));
      f.out.innerHTML = `<span>Staff needed: <b>${n1(fte)}</b></span><span>Everybody examined at the highest level: <b>${n0(all)}</b></span>`;
      explain(f.calc, [['Effort with 210 working days per person:', T`\frac{${F(X[0], 0)}\cdot ${a.value} + ${F(X[1], 0)}\cdot ${b.value} + ${F(X[2], 0)}\cdot ${F(c.value, 1)}}{210} = ${F(fte, 1)}`], ['Proportionality is no convenience: without classes either the budget explodes or everybody is examined superficially.', null]]);
    }
    upd();
  }

  function vizChn(root) {
    const f = frame(root, 'The chain behind the supplier', 'Third, fourth, fifth parties: independent failures.');
    const n = slider(f.ctr, { label: 'Critical suppliers', min: 1, max: 50, step: 1, value: 12, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Critical suppliers of each supplier', min: 0, max: 10, step: 1, value: 4, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of a breach at each firm a year', min: 0.001, max: 0.05, step: 0.001, value: 0.01, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Share of fourth parties that are the same firm', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const a = 1 - (1 - p.value) ** n.value, tot = n.value * (1 + k.value), b = 1 - (1 - p.value) ** tot, dist = n.value * k.value * (1 - s.value) + (s.value > 0 && k.value > 0 ? 1 : 0);
      f.plot.innerHTML = bars([{ label: 'One supplier affected', off: 0, w: 100 * p.value, color: MUTED, text: p1(p.value) }, { label: 'At least one of our suppliers', off: 0, w: 100 * a, color: C1, text: p0(a) }, { label: 'Including fourth parties', off: 0, w: 100 * b, color: C2, text: p0(b) }]);
      f.out.innerHTML = `<span>Firms in the chain: <b>${n0(tot)}</b>, of which different: about <b>${n0(n.value + dist)}</b></span><span>One common fourth party would hit <b>${n0(Math.min(n.value, n.value * k.value * s.value))}</b> suppliers at once</span>`;
      explain(f.calc, [['At least one breach in the chain:', T`1 - (1 - ${F(p.value, 3)})^{${tot}} = ${P(b, 0)}`], ['In the study by BlueVoyant (2020) about 80% of firms reported an incident caused by a third party within 12 months, but only 22.5% monitored their whole chain. The hidden danger is the common fourth party: everybody uses the same cloud.', null]]);
    }
    upd();
  }

  function vizCap(root) {
    caseLab(root, 'Capital One or Morgan Stanley?', 'Two fines by the OCC, two lessons.', [
      ['Firewall wrongly configured in the cloud, data of about 100 million people copied.', 0, 'Capital One (2019)', 'The attacker had formerly worked for the cloud provider.'],
      ['Retired hard drives with customer data were sold on by a disposal firm.', 1, 'Morgan Stanley (2016 and 2019)', 'Subcontractor unknown, no inventory of data on the devices.'],
      ['Risk assessment had not been completed before moving to the cloud.', 0, 'Capital One', '80 million dollars, August 2020.'],
      ['Lesson: responsibility does not end when a device is switched off.', 1, 'Morgan Stanley', '60 million dollars, October 2020.'],
      ['Lesson: the provider secures the cloud, the customer secures what is in it.', 0, 'Capital One', 'Shared responsibility model.'],
    ], ['Capital One', 'Morgan Stanley']);
  }

  function vizRat(root) {
    const f = frame(root, 'Rating a supplier with triggers', 'Regular review once a year. What if something happens in between?');
    const m = slider(f.ctr, { label: 'Month in which the supplier worsens', min: 1, max: 12, step: 1, value: 3, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Months between regular reviews', min: 1, max: 24, step: 1, value: 12, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Expected damage per month unnoticed (thousand)', min: 10, max: 500, step: 10, value: 120, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Trigger recognises it within a month with', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const nx = Math.ceil(m.value / r.value) * r.value, w = nx - m.value, tr = [...Array(Math.max(1, w)).keys()].reduce((a, i) => a + (1 - q.value) ** (i + 1), 0), t2 = w === 0 ? 0 : Math.min(w, tr), A = w * l.value, B = t2 * l.value, mx = Math.max(A, 1);
      f.plot.innerHTML = bars([{ label: 'Only regular reviews', off: 0, w: 100 * A / mx, color: C2, text: `${n0(w)} months: ${n0(A)}` }, { label: 'With triggers', off: 0, w: 100 * B / mx, color: C1, text: `${n1(t2)} months: ${n0(B)}` }]);
      f.out.innerHTML = `<span>Avoided on average: <b>${n0(A - B)} thousand</b></span>`;
      explain(f.calc, [['Expected months unnoticed with triggers:', T`\sum_{i=1}^{${Math.max(1, w)}} ${F(1 - q.value, 2)}^{\,i} = ${F(tr, 2)}`], ['Useful triggers: security incident, change of ownership, falling credit rating, negative news, new law, expansion of the service.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/thirdparty', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 13',
    title: 'Case Study: Third-Party Risk Management',
    lead: 'A casino was hacked through the thermometer in its aquarium. A bank paid 60 million dollars because old hard drives turned up on the internet. Both had good walls. The way in led through somebody else. This chapter follows the relationship with a supplier from the first thought to the last wiped disk, and shows with two cases where it tears.',
    tex: T`P(\text{breach in the chain}) = 1 - (1 - \htmlClass{c-prem}{p})^{\htmlClass{c-beta}{n}}`,
    legend: [['c-beta', 'suppliers and their suppliers'], ['c-prem', 'risk of each one']],
    story: [
      ['tp-frm', '<circle cx="60" cy="32" r="11" fill="var(--hero-accent)"/><g fill="none" stroke="currentColor" stroke-width="5"><circle cx="20" cy="14" r="8"/><circle cx="100" cy="14" r="8"/><circle cx="20" cy="50" r="8"/><circle cx="100" cy="50" r="8"/></g><path d="M28 18 L50 28 M92 18 L70 28 M28 46 L50 37 M92 46 L70 37" stroke="currentColor" stroke-width="4"/>', 'Framework', 'Third, fourth, fifth parties'],
      ['tp-lif', '<path d="M60 8 A24 24 0 1 1 36 32" fill="none" stroke="currentColor" stroke-width="7"/><path d="M26 30 L36 18 L46 32 Z" fill="var(--hero-accent)"/>', 'Life cycle', 'From decision to exit'],
      ['tp-cas', '<path d="M24 46 A14 14 0 0 1 28 20 A20 20 0 0 1 66 16 A15 15 0 0 1 92 46 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M58 28 V44 M50 38 L58 48 L66 38" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Cases', 'Cloud and hard drives'],
      ['tp-les', '<path d="M40 38 A20 20 0 1 1 80 38 C76 44 74 46 74 50 H46 C46 46 44 44 40 38 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M48 58 H72" stroke="currentColor" stroke-width="5"/>', 'Lessons', 'What to do differently'],
    ],
    secs: [
      ['tp-theory', '0. Theory', 'Strong as the weakest supplier', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Third party</b><p>Every external provider of goods or services.</p></div>
<div><b>Fourth party</b><p>Supplier of the supplier.</p></div>
<div><b>TPRM</b><p>Third-party risk management.</p></div>
<div><b>Shared responsibility</b><p>Cloud provider and customer secure different layers.</p></div>
<div><b>SSRF</b><p>Attack that makes a server send requests in the attacker’s interest.</p></div>
<div><b>Decommissioning</b><p>Retirement of equipment.</p></div>
<div><b>Grievance procedure</b><p>Agreed way of handling disputes.</p></div>
<div><b>Class action</b><p>Joint lawsuit of many injured parties.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 2013 thieves stole 40 million card numbers from the retailer Target. They had come in with the log-in data of the firm that maintained the refrigeration. Since then supply chains count as part of one’s own defences. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a relationship with a beginning and an end</h3>
<p>Most attention goes to the selection. But damage arises in operation and, surprisingly often, after the end.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. We know all suppliers.</b> Departments like to buy software by credit card.</p>
<p><b>2. Certificates tell the truth about today.</b> They describe a date in the past.</p>
<p><b>3. Breaches are independent.</b> Not with common fourth parties.</p>
</div>`],
      ['tp-frm', '1. Framework', 'Third, fourth, fifth parties', T`
<p>In the Basel taxonomy third-party failure is hidden at level 2 of type 7. Many institutions, like the consortium ORX, now treat it at the top level. It overlaps with information security, data protection and business continuity.</p>
<viz vizChn>
<viz vizTie>
<h3>Regulatory guidance</h3>
<p>USA: joint guidance of 2023; EU: guidelines of the EBA and DORA; UK: PRA supervisory statement on outsourcing and third-party risk; Basel: principles for the sound management of third-party risk (2025). Common core: inventory, proportionality, life cycle, concentration, exit.</p>`],
      ['tp-lif', '2. Life cycle', 'From decision to exit', T`
<deal dealLif>
<viz vizLif>
<table class="t"><thead><tr><th>Class</th><th>Example</th><th>Due diligence</th></tr></thead><tbody>
<tr><td>High</td><td>cloud, payment systems, access to customer data</td><td>questionnaire with evidence, visit, exit test</td></tr>
<tr><td>Medium</td><td>marketing agency, translation of contracts</td><td>questionnaire, certificates</td></tr>
<tr><td>Low</td><td>trainer for two days</td><td>register entry, references</td></tr>
</tbody></table>
<viz vizRat>
<p>Previous chapter: <a href="#/frm2or/outsourcing">contracts and due diligence in detail</a>.</p>`],
      ['tp-cas', '3. Cases', 'Cloud and hard drives', T`
<viz vizCap>
<table class="t"><thead><tr><th></th><th>Capital One</th><th>Morgan Stanley</th></tr></thead><tbody>
<tr><td>What?</td><td>about 100 million people in the US, plus Canada</td><td>servers of two data centres (2016), network devices (2019)</td></tr>
<tr><td>How?</td><td>misconfigured web application firewall, known type of attack</td><td>firm without experience in data destruction; its subcontractor sold devices uncleaned</td></tr>
<tr><td>Failures</td><td>no adequate risk assessment before migration; audit in 2015 overlooked gaps; board did not insist</td><td>no inventory of data, no supervision of the firm, no check of subcontractors</td></tr>
<tr><td>Fine</td><td>80 million</td><td>60 million, later further settlements</td></tr>
</tbody></table>`],
      ['tp-les', '4. Lessons', 'What to do differently', T`
<ol><li>Risk assessment before migration, not after.</li><li>Clarify in writing who configures, encrypts and monitors what.</li><li>Encrypt and keep the keys.</li><li>Inventory of data also on devices leaving the house; certificate of destruction for each serial number.</li><li>Approve subcontractors, or prohibit them.</li><li>Follow up audit findings; the board insists.</li><li>Good relationships help: honest suppliers report early if they are not punished for it.</li></ol>
<p>Similar pattern: <a href="#/frm2or/cybercase">Equifax</a>.</p>`],
      ['tp-prac', 'In practice', 'Retiring 4,900 servers properly', T`
<ol class="steps">
<li><b>List</b><span class="who">IT</span><p>Serial numbers, data class of each device.</p></li>
<li><b>Choose a firm</b><span class="who">purchasing</span><p>Certified for data destruction; subcontractors prohibited.</p></li>
<li><b>Encrypt or wipe beforehand</b><span class="who">IT</span><p>Nothing leaves the house readable.</p></li>
<li><b>Seal and transport</b><span class="who">provider</span><p>Handover signed for each pallet.</p></li>
<li><b>Destroy</b><span class="who">provider</span><p>Shredding with video.</p></li>
<li><b>Reconcile</b><span class="who">IT</span><p>4,900 out, 4,898 certificates.</p></li>
<li><b>Look for the difference</b><span class="who">risk management</span><p>Two devices still in the cellar.</p></li>
<li><b>Close</b><span class="who">second line</span><p>Report; access rights of the provider withdrawn.</p></li>
</ol>`],
    ],
    deals: { dealLif: { w: 740, h: 180, aria: 'Life cycle of a third-party relationship', nodes: { A: { x: 90, y: 80, label: 'Decide', sub: 'do we want to?', kind: 'me', w: 120 }, B: { x: 230, y: 80, label: 'Evaluate', sub: 'whom?', kind: 'bank', w: 110 }, C: { x: 370, y: 80, label: 'Contract', sub: 'on what terms?', kind: 'bank', w: 120 }, D: { x: 510, y: 80, label: 'Monitor', sub: 'still good?', kind: 'bank', w: 110 }, E: { x: 650, y: 80, label: 'Exit', sub: 'data back?', kind: 'mkt', w: 110 } }, edges: [{ from: 'A', to: 'B', label: '', color: 'c1' }, { from: 'B', to: 'C', label: '', color: 'c1' }, { from: 'C', to: 'D', label: '', color: 'c1' }, { from: 'D', to: 'E', label: '', color: 'c2' }], caption: 'The better the first three stages, the easier the fourth, and the less painful the fifth.' } },
    viz: { vizLif, vizTie, vizChn, vizCap, vizRat },
    qa: [
      ['How do third-party risks arise?', 'Suppliers have access to systems, data and customers of the firm or provide critical functions. Their failures, breaches, fraud or misconduct affect the firm as if they were its own. Dependence on subcontractors, foreign legal systems and concentrated providers adds risks that are hard to see. Accountability remains with the firm.', ['access, dependence', 'fourth parties', 'accountability']],
      ['Describe the characteristics of an effective third-party risk framework.', 'Complete inventory, classification by criticality, proportionate due diligence, clear contracts with service levels, audit rights and rules on subcontractors, continuous monitoring with triggers, tested exit plans and secure termination. Governance includes risk owners, central oversight and reports to the board; concentration is watched across the portfolio.', ['inventory, classes', 'life cycle', 'exit, concentration']],
      ['What are the lessons of the Capital One case?', 'Moving to the cloud does not transfer responsibility for configuration, access and encryption. A known weakness in a firewall gave access to data of about 100 million people. The OCC criticised missing risk assessment before migration, gaps not recognised by audit, and insufficient action by the board. Assess beforehand, test configuration continuously, encrypt sensitive data.', ['shared responsibility', 'assessment before migration', 'configuration']],
      ['What are the lessons of the Morgan Stanley case?', 'When data centres were closed the bank used a firm without suitable expertise, whose subcontractor sold devices still containing customer data. There was no inventory of data, no adequate due diligence and no monitoring. Termination and disposal need the same care as selection: inventory, wiping beforehand, certificates and control of subcontractors.', ['decommissioning', 'subcontractor', 'data inventory']],
      ['Why is the end of a relationship particularly risky?', 'Attention and budget have moved on, while data, access rights and equipment remain with the supplier. Knowledge may be missing in-house, and cooperation declines. Contracts should therefore provide for transition support, return or destruction of data, withdrawal of rights and evidence; plans should be tested beforehand.', ['declining attention', 'data and access', 'exit clause']],
    ],
    probs: [
      ['Chain (3 points)', '12 critical suppliers with 4 critical suppliers each; 1% probability of a breach each. At least one breach among direct suppliers? In the whole chain?', [
        ['Direct', T`$$1 - 0.99^{12} = 11.4\%$$`],
        ['Chain of 60', T`$$1 - 0.99^{60} = 45.3\%$$`]]],
      ['Staff (3 points)', '2,000 suppliers: 5% high (25 days), 20% medium (4 days), rest low (0.2 days). Staff at 210 days?', [
        ['Days', T`$$2{,}500 + 1{,}600 + 300 = 4{,}400$$`],
        ['People', T`$$21.0$$`]]],
      ['Cost per person (2 points)', 'A bank loses data of 100 million people; fine 80 million, class action 190 million. Per person?', [
        ['Result', T`$$2.70$$`]]],
      ['Saving against fine (2 points)', 'A cheap disposal firm saves 100,000. Expected loss with a 2% probability of a 60 million fine?', [
        ['Expected loss', T`$$1.2\ \text{million}$$`],
        ['Ratio', T`$$12\ \text{times the saving}$$`]]],
      ['Triggers (3 points)', 'A supplier worsens in month 3; annual review in month 12; damage 120,000 per month unnoticed. A trigger recognises it with 60% each month. Expected damage with and without?', [
        ['Without', T`$$9\cdot 120{,}000 = 1.08\ \text{million}$$`],
        ['With', T`$$\approx \frac{0.4}{0.6}\cdot 120{,}000 = 80{,}000$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Rowan moves customer data to a cloud provider. The project manager declares: “Security is now their business; they are certified.” The data are not encrypted. At the same time an old data centre is closed; a removal firm is to “dispose of” 1,200 servers. The removal firm engages a dealer for used computers. An internal audit report naming both points has been unanswered for ten months.</p>',
    mcq: [
      ['Case: the project manager’s statement ignores:', ['the shared responsibility model', 'the price', 'the Basel taxonomy', 'diversification'], 0, 'Configuration, access rights and encryption remain with the customer.'],
      ['Case: the dealer for used computers is:', ['a fourth party', 'a second party', 'an insider', 'a regulator'], 0, 'It works for the bank’s supplier, and the bank has no contract with it.'],
      ['Case: the closure repeats the mistakes of:', ['Morgan Stanley', 'Equifax', 'USAA', 'Barings'], 0, 'Unsuitable firm, unknown subcontractor, no inventory of data.'],
      ['Case: the unanswered audit report is a failure of:', ['governance and follow-up', 'the cloud provider', 'the removal firm', 'capital planning'], 0, 'The OCC held this against Capital One as well.'],
      ['Which stage comes first in the third-party life cycle?', ['Decision on whether to use a third party at all', 'Signing the contract', 'Monitoring', 'Questionnaire'], 0, 'It is a strategic question before suppliers are compared.'],
      ['Proportionality in due diligence means:', ['depth according to risk', 'same questionnaire for all', 'no check for small firms', 'only checking price'], 0, 'A small firm with access to customer data may belong to the highest class.'],
      ['The Capital One attack was possible because of:', ['a misconfigured firewall', 'a stolen laptop', 'a power failure', 'a strike'], 0, 'The provider’s infrastructure itself was not broken into.'],
      ['Which measure would have made the stolen cloud data useless?', ['Proper encryption with keys kept separately', 'A longer contract', 'An SLA for availability', 'Insurance'], 0, 'Access would not have revealed the content.'],
      ['A common fourth party of many suppliers creates:', ['hidden concentration risk', 'diversification', 'lower probability of failure', 'credit risk'], 0, 'Its failure hits several suppliers simultaneously.'],
      ['A trigger for unscheduled reassessment is:', ['a change in the supplier’s ownership', 'the end of the month', 'a new logo', 'a compliment from a customer'], 0, 'Strategy, stability and access by third parties may change.'],
      ['The best evidence that a device was disposed of properly is:', ['a certificate of destruction matching its serial number', 'the invoice', 'a verbal confirmation', 'the empty shelf'], 0, 'Numbers must be reconciled with the inventory.'],
      ['Third-party risk in Basel’s original taxonomy belongs to:', ['execution, delivery and process management', 'internal fraud', 'damage to physical assets', 'a separate eighth type'], 0, 'Many banks have since raised it to level 1 in their own taxonomies.'],
    ],
    sum: {
      formulas: [['breach in the chain', T`$1-(1-p)^{n(1+k)}$`, 'k fourth parties each'], ['staff', T`$\sum n_i d_i/210$`, 'by class'], ['unnoticed', T`$\sum(1-q)^i$`, 'months with triggers']],
      mistakes: [['Cloud provider secures everything.', 'Shared.'], ['Certificate = today.', 'Past date.'], ['Contract over, risk over.', 'Data, access.'], ['Only direct suppliers.', 'Fourth parties.']],
      terms: [['SIG', 'standardised information gathering questionnaire'], ['SLA', 'service level agreement'], ['OCC', 'supervisor of US national banks'], ['shadow IT', 'software bought without the IT department'], ['inventory', 'complete list']],
      goals: [['Origin of risk, framework', '<a href="#tp-frm">Parts 1</a> and <a href="#tp-lif">2</a>, T1, T2, P1, P2, P5'], ['Case studies', '<a href="#tp-cas">Parts 3</a> and <a href="#tp-les">4</a>, T3 to T5, P3, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/outsourcing">Guidance on Managing Outsourcing Risk</a>. Next: <a href="#/frm2or/investor">Case Study: Investor Protection and Compliance</a>.',
    },
    defs: { p: ['Probability of a breach at one firm a year', ''], n: ['Number of firms', ''], k: ['Critical suppliers per supplier', ''], q: ['Probability that a trigger recognises the problem in a month', ''] },
    symbols: [['p', 'p'], ['n', 'n'], ['k', 'k'], ['q', 'q']],
    terms: [['cloud', 'Rented computing power and storage.'], ['firewall', 'Filter between networks.'], ['certified', 'Confirmed by an independent body.']],
  });
})();
