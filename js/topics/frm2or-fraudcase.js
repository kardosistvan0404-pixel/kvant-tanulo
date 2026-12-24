/* FRM Part II · Operational Risk and Resilience · Case Study: Financial Crime and Fraud
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizFra(root) {
    caseLab(root, 'Selection, prevention, detection or deterrence?', 'Four layers against internal fraud.', [
      ['References and criminal record are checked before hiring.', 0, 'Selection', 'Also culture: attract people who share the values.'],
      ['The person who approves suppliers cannot release payments.', 1, 'Prevention', 'Removes opportunity.'],
      ['Traders must take two consecutive weeks of holiday.', 2, 'Detection', 'Concealment often requires daily presence: a classic since Barings.'],
      ['A dismissal for fraud is announced internally, with prosecution.', 3, 'Deterrence', 'Raises the expected cost.'],
      ['Analytics finds a supplier with the same bank account as an employee.', 2, 'Detection', 'Comparing data that nobody compares otherwise.'],
      ['Limits by function, password for each person.', 1, 'Prevention', 'Clear rights are the cornerstone.'],
    ], ['Selection', 'Prevention', 'Detection', 'Deterrence']);
  }

  function vizTri(root) {
    const f = frame(root, 'Fraud triangle', 'Pressure, opportunity and rationalisation (Cressey).');
    const D = [['Pressure (debts, unrealistic targets)', 6], ['Opportunity (weak controls)', 7], ['Rationalisation (“I only borrow it”)', 5]], S = D.map(d => slider(f.ctr, { label: d[0], min: 0, max: 10, step: 1, value: d[1], format: n0 }, upd));
    const c = slider(f.ctr, { label: 'Cut opportunity to', min: 0, max: 10, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const v = S.map(s => s.value), p = v.reduce((a, x) => a * x / 10, 1), q = v[0] * v[2] * Math.min(v[1], c.value) / 1000;
      f.plot.innerHTML = bars([{ label: 'Risk today', off: 0, w: 100 * p, color: C2, text: n2(p) }, { label: 'With stronger controls', off: 0, w: 100 * q, color: C1, text: n2(q) }]);
      f.out.innerHTML = `<span>Index falls by <b>${p > 0 ? p0(1 - q / p) : '0%'}</b></span>`;
      explain(f.calc, [['Illustrative index: all three must come together, so multiply:', T`${v.map(x => F(x / 10, 1)).join(T`\cdot `)} = ${F(p, 2)}`], ['Opportunity is the corner a firm controls directly. Pressure it can influence by reasonable targets, rationalisation by culture.', null]]);
    }
    upd();
  }

  function vizQue(root) {
    const f = frame(root, 'How a backlog arises', 'Alerts per month against staff; a new, more sensitive system starts in month 6.');
    const a = slider(f.ctr, { label: 'Alerts before (per month)', min: 500, max: 20000, step: 500, value: 6000, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'New system: alerts multiplied by', min: 1, max: 5, step: 0.1, value: 2.2, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'Analysts', min: 5, max: 100, step: 1, value: 24, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Additional analysts from month 9', min: 0, max: 80, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      let b = 0, wt = 0; const X = [[0, 0]]; for (let m = 1; m <= 18; m++) { const cap = 260 * (n.value + (m >= 9 ? h.value : 0)), inn = a.value * (m >= 6 ? g.value : 1); b = Math.max(0, b + inn - cap); wt = b / Math.max(1, cap) * 30; X.push([m, b / 1000]); }
      const need = Math.ceil(a.value * g.value / 260);
      draw(f.plot, { height: 190, x: { domain: [0, 18], label: 'Month', format: n0 }, y: { domain: [0, Math.max(5, ...X.map(x => x[1])) * 1.1], label: 'Backlog (thousand alerts)', format: n0 }, series: [{ type: 'line', data: X, color: C2, width: 3 }, { type: 'vline', value: 6, color: MUTED }] });
      f.out.innerHTML = `<span>Backlog after 18 months: <b>${n0(X[18][1] * 1000)}</b></span><span>Waiting time then: <b>${n0(wt)} days</b></span><span>Needed permanently: <b>${need} analysts</b></span>`;
      explain(f.calc, [['Capacity required:', T`\frac{${F(a.value * g.value, 0)}}{260} = ${F(a.value * g.value / 260, 1)}`], ['A backlog does not disappear once staffing is right; it has to be worked off as well. USAA had about 90,000 unexamined alerts at the end of 2021.', null]]);
    }
    upd();
  }

  function vizUsa(root) {
    caseLab(root, 'USAA Federal Savings Bank: which weakness?', 'Findings of FinCEN and OCC, fine of 140 million dollars, March 2022.', [
      ['The compliance department was far too small.', 0, 'Resources', 'Growth of the bank was not followed by growth of the function.'],
      ['Contractors were hired without checking their qualifications.', 1, 'Third parties and training', 'A gap was filled by a new risk.'],
      ['The new monitoring system produced an unmanageable number of alerts.', 2, 'Model calibration', 'Test before introduction; plan capacity with it.'],
      ['Agreed measures from 2017 were not completed on time.', 3, 'Governance and follow-up', 'Repeatedly missed deadlines turned a finding into a “wilful” violation.'],
      ['Thousands of suspicious transactions were reported late or not at all.', 4, 'Consequence', 'The offence; money laundering itself did not have to be proven.'],
    ], ['Resources', 'Third parties and training', 'Model calibration', 'Governance and follow-up', 'Consequence']);
  }

  function vizDel(root) {
    const f = frame(root, 'The price of postponing', 'Repair now or wait for the supervisor?');
    const c = slider(f.ctr, { label: 'Proper programme (million a year)', min: 1, max: 50, step: 1, value: 15, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Years of delay', min: 0, max: 10, step: 1, value: 5, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of a sanction per year of delay', min: 0, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Fine (million)', min: 0, max: 500, step: 10, value: 140, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Look-back and forced repairs (million)', min: 0, max: 500, step: 10, value: 120, format: n0 }, upd);
    function upd() {
      const q = 1 - (1 - p.value) ** y.value, A = c.value * y.value, B = q * (s.value + l.value), m = Math.max(A, B, 1);
      f.plot.innerHTML = bars([{ label: 'Saved by waiting', off: 0, w: 100 * A / m, color: C1, text: n0(A) }, { label: 'Expected sanction', off: 0, w: 100 * B / m, color: C2, text: n0(B) }]);
      f.out.innerHTML = `<span>Probability of a sanction: <b>${p0(q)}</b></span><span>Waiting ${B > A ? 'costs' : 'seems to save'} <b>${n0(Math.abs(B - A))} million</b></span>`;
      explain(f.calc, [['Within the years of delay:', T`1 - (1 - ${F(p.value, 2)})^{${y.value}} = ${P(q, 0)}`], ['Even where the calculation favours waiting it is not permitted: compliance with the law is no option to be priced, and supervisors set fines so that non-compliance does not pay.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/fraudcase', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 11',
    title: 'Case Study: Financial Crime and Fraud',
    lead: 'In March 2022 a respected American bank for members of the military paid 140 million dollars although nobody had proved a single case of money laundering. It was punished for not being able to notice one. This chapter shows how one protects oneself from thieves inside and outside, and why weak controls themselves are an offence.',
    tex: T`\text{fraud risk} = \text{pressure}\times\htmlClass{c-beta}{\text{opportunity}}\times\htmlClass{c-prem}{\text{rationalisation}}`,
    legend: [['c-beta', 'controls'], ['c-prem', 'culture']],
    story: [
      ['fc-ctl', '<path d="M60 8 L104 56 H16 Z" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="40" r="8" fill="var(--hero-accent)"/>', 'Controls', 'Select, prevent, detect, deter'],
      ['fc-alr', '<path d="M60 8 C44 8 40 22 40 34 L32 46 H88 L80 34 C80 22 76 8 60 8 Z" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="54" r="5" fill="var(--hero-accent)"/>', 'Alerts', 'Sensitivity needs staff'],
      ['fc-usa', '<path d="M14 54 H106 M24 48 V24 M44 48 V24 M76 48 V24 M96 48 V24 M10 22 L60 6 L110 22 Z" stroke="currentColor" stroke-width="5" fill="none"/><path d="M60 26 V48" stroke="var(--hero-accent)" stroke-width="7"/>', 'USAA', 'Fined for weak controls'],
      ['fc-les', '<path d="M40 38 A20 20 0 1 1 80 38 C76 44 74 46 74 50 H46 C46 46 44 44 40 38 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M48 58 H72" stroke="currentColor" stroke-width="5"/>', 'Lessons', 'Findings do not expire'],
    ],
    secs: [
      ['fc-theory', '0. Theory', 'Why honest people steal', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Financial crime</b><p>Fraud, market abuse, handling proceeds of crime, financing terrorism.</p></div>
<div><b>Internal fraud</b><p>With at least one insider: unauthorised activity, or theft.</p></div>
<div><b>External fraud</b><p>By third parties: forged cards, cyber, false documents.</p></div>
<div><b>Fraud triangle</b><p>Pressure, opportunity, rationalisation.</p></div>
<div><b>Collusion</b><p>Cooperation of several persons: defeats segregation of duties.</p></div>
<div><b>False positive</b><p>Alarm without cause.</p></div>
<div><b>Look-back</b><p>Subsequent examination of old transactions ordered by the authority.</p></div>
<div><b>Consent order</b><p>Agreement with the authority on repairs and penalty.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The American criminologist Donald Cressey interviewed over a hundred convicted embezzlers in prison around 1950. Hardly any saw themselves as thieves: they had a problem they could not talk about, saw a way to use their position of trust, and had an explanation. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: opportunity is the lever</h3>
<p>A firm cannot see into people’s heads, but it decides what one person can do alone and how quickly it is noticed.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Perpetrators are rational.</b> Probability of detection deters more than severity of punishment.</p>
<p><b>2. Two people do not collude.</b> Otherwise the four-eyes principle fails; rotation helps.</p>
<p><b>3. “Zero tolerance” means consequences,</b> not that fraud never happens.</p>
</div>`],
      ['fc-ctl', '1. Controls', 'Select, prevent, detect, deter', T`
<viz vizFra>
<viz vizTri>
<table class="t"><thead><tr><th></th><th>Internal fraud</th><th>External fraud</th><th>Money laundering</th></tr></thead><tbody>
<tr><td>Selection</td><td>screening of staff</td><td>suppliers, customers</td><td>know your customer</td></tr>
<tr><td>Prevention</td><td>segregation, rights</td><td>two factors, limits</td><td>acceptance policy</td></tr>
<tr><td>Detection</td><td>analytics, holidays, tips</td><td>patterns in payments</td><td>monitoring, lists</td></tr>
<tr><td>Reaction</td><td>dismissal, prosecution</td><td>blocking, police</td><td>report to the FIU</td></tr>
</tbody></table>
<p>By experience tips from employees are the most frequent source of detection, well ahead of audits: hence whistle-blowing channels.</p>`],
      ['fc-alr', '2. Alerts', 'Sensitivity needs staff', T`
<viz vizQue>
<h3>Technology</h3>
<p>Automated comparison with lists of sanctions and PEPs, machine learning for unusual patterns, verification of identity by camera. Conditions: suitable parameters, feedback on false positives and false negatives, explainability, regular retuning when behaviour changes, as in the pandemic.</p>
<h3>Digital banks under observation</h3>
<p>A review by the British FCA (2022) praised quick identification technology but found: income and occupation not asked, inconsistent enhanced due diligence, poorly reasoned closing of alerts, and controls that did not grow with the number of customers.</p>`],
      ['fc-usa', '3. USAA', 'Fined for weak controls', T`
<deal dealUsa>
<table class="t"><thead><tr><th>Date</th><th>Event</th></tr></thead><tbody>
<tr><td>2016 to 2021</td><td>programme does not meet the requirements of the Bank Secrecy Act</td></tr>
<tr><td>2017</td><td>commitment to overhaul, deadlines missed</td></tr>
<tr><td>2021</td><td>new monitoring system: too sensitive; about 90,000 alerts and 6,900 cases not examined at the end of the year</td></tr>
<tr><td>March 2022</td><td>140 million dollars: FinCEN 80 and OCC 60</td></tr>
</tbody></table>
<viz vizUsa>`],
      ['fc-les', '4. Lessons', 'Findings do not expire', T`
<viz vizDel>
<ol><li>Controls must grow with the business.</li><li>Introduce new systems only with a pilot run, calibration and staff plan.</li><li>Contractors need the same training and supervision.</li><li>A finding needs an owner, a date and the board’s attention.</li><li>Weak controls suffice for a penalty; actual damage is not required.</li></ol>
<p>Rules for customer due diligence: <a href="#/frm2or/aml">Money laundering and terrorism financing</a>.</p>`],
      ['fc-prac', 'In practice', 'Introducing a new monitoring system', T`
<ol class="steps">
<li><b>Learn from cases</b><span class="who">AML team</span><p>600 confirmed cases of the past three years.</p></li>
<li><b>Calibrate</b><span class="who">model team</span><p>Threshold so that 95% of these cases would be found.</p></li>
<li><b>Test below the line</b><span class="who">model team</span><p>Sample of 500 transactions just under the threshold: 2 suspicious.</p></li>
<li><b>Run in parallel</b><span class="who">operations</span><p>Three months, old and new.</p></li>
<li><b>Plan capacity</b><span class="who">head of AML</span><p>13,200 alerts a month need 51 analysts.</p></li>
<li><b>Validate</b><span class="who">independent unit</span><p>Data complete? All products connected?</p></li>
<li><b>Go live in stages</b><span class="who">project team</span><p>One customer group a month.</p></li>
<li><b>Watch</b><span class="who">second line</span><p>Age of the oldest alert as indicator; amber from 20 days.</p></li>
</ol>`],
    ],
    deals: { dealUsa: { w: 740, h: 270, aria: 'Chain of weaknesses at USAA', nodes: { G: { x: 110, y: 65, label: 'Growth', sub: 'millions of customers', kind: 'bank', w: 150 }, S: { x: 110, y: 210, label: 'Too few staff', sub: 'untrained contractors', kind: 'me', w: 160 }, A: { x: 390, y: 135, label: 'Alerts pile up', sub: 'new, sensitive system', kind: 'me', w: 170 }, F: { x: 645, y: 135, label: 'Reports late', sub: 'fine of 140 million', kind: 'mkt', w: 150 } }, edges: [{ from: 'G', to: 'A', label: '', color: 'c1' }, { from: 'S', to: 'A', label: '', color: 'c2' }, { from: 'A', to: 'F', label: '', color: 'c2' }], caption: 'No single cause. The common one behind it: known for years, postponed for years.' } },
    viz: { vizFra, vizTri, vizQue, vizUsa, vizDel },
    qa: [
      ['Describe a control framework for internal fraud.', 'Selection: screening of employees and third parties, values. Prevention: segregation of duties, limits, access rights. Detection: supervision, reconciliation, data analytics, mandatory leave, whistle-blowing. Deterrence: visible sanctions and prosecution. It addresses the elements of the fraud triangle, above all opportunity; the tone from the top supports everything.', ['selection', 'prevention', 'detection', 'deterrence']],
      ['How do controls for money laundering resemble those for fraud?', 'Both begin with selection, namely knowing the customer; prevention by acceptance policy and limits; detection by monitoring against profiles and lists; and reaction by escalation and reports to the FIU. Both should be risk-based. In money laundering reporting is a legal duty and the bank must not warn the customer.', ['parallel structure', 'risk-based', 'legal duty to report']],
      ['Summarise the regulatory findings on USAA.', 'From 2016 to 2021 the bank did not maintain an adequate AML programme: insufficient internal controls and risk management, understaffing, contractors without verified qualification, inadequate training, weak detection and late reporting of suspicious activity, and missed deadlines for repairs. A new system in 2021 generated more alerts than could be handled. Two authorities imposed a total of 140 million dollars.', ['inadequate programme', 'staff, training', 'backlog', '140 million']],
      ['Which lessons can be drawn from the USAA case?', 'Take regulatory findings seriously and implement them with owners and deadlines; let controls grow with business; calibrate systems and plan staff before introduction; ensure qualification of contractors; report honestly about progress. Penalties arise from weak controls alone, without proof of actual crime.', ['follow-up', 'calibration and capacity', 'weak controls suffice']],
      ['What are the possibilities and limits of technology in detection?', 'Automation speeds up identification and list matching, finds unusual patterns in large volumes and works around the clock. Limits are false alarms due to rare events, missed new patterns, biased or incomplete data, lack of explainability and need for tuning. Results need human judgement and feedback loops.', ['speed, patterns', 'false alarms', 'feedback']],
    ],
    probs: [
      ['Backlog (3 points)', '6,000 alerts a month; a new system multiplies them by 2.2. 24 analysts handle 260 each. Backlog after six months? Permanent need?', [
        ['Monthly', T`$$13{,}200 - 6{,}240 = 6{,}960$$`],
        ['Six months', T`$$41{,}760$$`],
        ['Need', T`$$50.8 \Rightarrow 51$$`]]],
      ['Working it off (2 points)', 'A backlog of 90,000 is to disappear in nine months. How many additional analysts with 260 alerts each?', [
        ['Per month', T`$$10{,}000$$`],
        ['Analysts', T`$$38.5 \Rightarrow 39$$`]]],
      ['Expected value of fraud (3 points)', 'An employee could steal 50,000. Loss of income and penalty if caught: 400,000. Above which probability of detection is it not worthwhile for a rational offender (keeping the money only if undetected)?', [
        ['Break-even', T`$$(1 - p)\,50 = p\,400$$`],
        ['Result', T`$$p = 11.1\%$$`]]],
      ['Delay (3 points)', 'A programme costs 15 million a year. Sanction probability 15% a year, fine and look-back 260 million. Expected cost of five years of delay?', [
        ['Probability', T`$$1 - 0.85^5 = 55.6\%$$`],
        ['Compare', T`$$144.7 \gt 75\ \text{million}$$`]]],
      ['Below the line (2 points)', 'In a sample of 500 transactions just below the threshold 2 were suspicious. 40,000 lie in this range. Estimated missed cases?', [
        ['Estimate', T`$$0.4\%\cdot 40{,}000 = 160$$`],
        ['Consequence', 'Lower the threshold in this range and check capacity.']]],
    ],
    vignette: '<p><b>Case.</b> At savings bank Hanno an accountant has diverted 900,000 over six years by means of invoices from a fictitious supplier. He entered suppliers and released payments up to 20,000 alone, never took more than three days off, and had gambling debts. The scheme was discovered through an anonymous tip. At the same time the supervisor criticises an anti-money laundering programme already criticised two years ago; no money laundering has been proven.</p>',
    mcq: [
      ['Case: the most important missing preventive control was:', ['segregation of duties', 'insurance', 'a hotline', 'a higher salary'], 0, 'One person could create suppliers and pay them.'],
      ['Case: which rule would probably have exposed the scheme earlier?', ['Two consecutive weeks of mandatory leave', 'More invoices', 'Longer working hours', 'A higher limit'], 0, 'A deputy would have come across the fictitious supplier.'],
      ['Case: gambling debts represent in the fraud triangle:', ['pressure', 'opportunity', 'rationalisation', 'deterrence'], 0, 'Opportunity was given by weak controls.'],
      ['Case: since no money laundering has been proven, the supervisor:', ['can nonetheless impose a fine', 'can do nothing', 'must wait for a court', 'has to apologise'], 0, 'As with USAA, an inadequate programme suffices, especially after repeated findings.'],
      ['Detection of internal fraud most often begins with:', ['a tip', 'an external audit', 'the police', 'chance'], 0, 'Therefore protected channels for reporting are effective.'],
      ['The USAA fine was mainly based on:', ['persistent weaknesses in the AML programme', 'losses from trading', 'a cyberattack', 'proven terrorism financing'], 0, 'Including understaffing and missed deadlines.'],
      ['A monitoring system that is too sensitive leads to:', ['unmanageable alerts and late reports', 'no alerts', 'lower staff needs', 'fewer false positives'], 0, 'More alerts without capacity reduce effective protection.'],
      ['Collusion between two employees undermines above all:', ['the four-eyes principle', 'insurance', 'back-ups', 'the risk register'], 0, 'Rotation and analytics help against it.'],
      ['Which is a deterrent control?', ['Visible sanctions after a fraud', 'Password', 'Reconciliation', 'Background check'], 0, 'It raises the expected cost for potential offenders.'],
      ['The FCA’s review of digital banks found that:', ['controls did not keep up with rapid growth', 'identification by camera is prohibited', 'no customer checks existed at all', 'branches are safer'], 0, 'Technology was praised, risk assessment of customers criticised.'],
      ['“Zero tolerance for internal fraud” realistically means:', ['every detected case has consequences', 'fraud is impossible', 'controls are unnecessary', 'small amounts are ignored'], 0, 'Residual risk always remains.'],
      ['A look-back is:', ['a subsequent review of past customers and transactions', 'a stress test', 'a back-up', 'a pension scheme'], 0, 'It is often more expensive than the fine.'],
    ],
    sum: {
      formulas: [['backlog', 'previous + alerts − capacity', ''], ['staff', 'alerts / alerts per analyst', ''], ['deterrence', T`$p^{*}=\tfrac{G}{G+S}$`, 'gain G, sanction S'], ['sanction within n years', T`$1-(1-p)^n$`, '']],
      mistakes: [['No damage, no fine.', 'Weak controls suffice.'], ['More sensitive = better.', 'Capacity.'], ['Long-serving = trustworthy.', 'Controls for all.'], ['Finding noted = done.', 'Implement.']],
      terms: [['FinCEN', 'US financial intelligence unit'], ['OCC', 'supervisor of US national banks'], ['BSA', 'Bank Secrecy Act'], ['RegTech', 'technology for compliance'], ['SAR', 'suspicious activity report']],
      goals: [['Control framework', '<a href="#fc-ctl">Parts 1</a> and <a href="#fc-alr">2</a>, T1, T2, T5, P1, P2, P3, P5'], ['USAA', '<a href="#fc-usa">Parts 3</a> and <a href="#fc-les">4</a>, T3, T4, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/aml">Money Laundering and Financing of Terrorism</a>. Next: <a href="#/frm2or/outsourcing">Guidance on Managing Outsourcing Risk</a>.',
    },
    defs: { p: ['Probability of detection or sanction', ''], G: ['Gain of the offender', ''], S: ['Loss if caught', ''] },
    symbols: [['G', 'G'], ['S', 'S'], ['p', 'p']],
    terms: [['sanctions', 'Penalties or lists of prohibited business partners.'], ['whistle-blowing', 'Reporting misconduct, anonymously if necessary.'], ['PEPs', 'Politically exposed persons.']],
  });
})();
