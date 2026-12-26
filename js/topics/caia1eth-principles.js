/* CAIA Level I · Ethical Principles · 2. The Eight CAIA Principles (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const PRN = ['Ethics and Professionalism at the Core', 'Partnership Over Superiority', 'Client-Centric Decision Making', 'Transparent and Authentic Communication', 'Evidence-Based Practices', 'Comprehensive Risk Management', 'Adaptability and Continuous Improvement', 'Collaborative Excellence'];

  function vizNav(root) {
    const f = frame(root, 'The price of a wrong net asset value', 'The published value per unit was wrong, and people bought and redeemed at this price. Who compensates whom?');
    const e = slider(f.ctr, { label: 'Error in the value', min: -0.03, max: 0.03, step: 0.001, value: 0.004, format: sp(p1) }, upd);
    const o = slider(f.ctr, { label: 'Redemptions (million)', min: 0, max: 100, step: 1, value: 25, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'New subscriptions (million)', min: 0, max: 100, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const a = o.value - o.value / (1 + e.value), b = i.value - i.value / (1 + e.value), c = b - a, M = Math.max(0.05, Math.abs(a), Math.abs(b), Math.abs(c)), bar = x => x < 0 ? { off: 50 + 48 * x / M, w: -48 * x / M } : { off: 50, w: 48 * x / M }, k = x => sp(n0)(1000 * x);
      f.plot.innerHTML = bars([['Those who left', a, C1], ['New investors', -b, C4], ['Those who stayed', c, C2]].map(([l, x, q]) => ({ label: l, ...bar(x), color: q, text: k(x) })));
      f.out.innerHTML = `<span>To be compensated (thousand): <b>${[['those who left', a], ['new investors', -b], ['those who stayed', c]].filter(q => q[1] < -1e-9).map(q => `${q[0]} ${n0(-1000 * q[1])}`).join(', ') || 'nobody'}</b></span>`;
      explain(f.calc, [
        ['Overpayment of those who left (thousand):', T`1000\left(${o.value} - \frac{${o.value}}{${F(1 + e.value, 3)}}\right) = ${F(1000 * a, 1)}`],
        ['Overpayment by new investors:', T`1000\left(${i.value} - \frac{${i.value}}{${F(1 + e.value, 3)}}\right) = ${F(1000 * b, 1)}`],
        ['Effect on those who stayed:', T`${F(1000 * b, 1)} - ${a < 0 ? `(${F(1000 * a, 1)})` : F(1000 * a, 1)} = ${F(1000 * c, 1)}`],
        ['Correcting it quietly or “netting” it would hide that new investors were harmed, too. Principle 4: errors must be disclosed.', null],
      ]);
    }
    upd();
  }

  function vizSlope(root) {
    const f = frame(root, 'The slippery slope', 'Every quarter a small “temporary” smoothing. How does it grow, and when is it noticed?');
    const s = slider(f.ctr, { label: 'Smoothing per quarter', min: 0.001, max: 0.02, step: 0.001, value: 0.005, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Each time larger by', min: 0, max: 0.6, step: 0.05, value: 0.25, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Chance of detection per quarter and 1% error', min: 0.005, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const E = [[0, 0]], D = [[0, 0]]; let x = 0, ok = 1; for (let t = 1; t <= 16; t++) { x += s.value * (1 + g.value) ** (t - 1); ok *= Math.exp(-d.value * 100 * x); E.push([t, Math.min(x, 1)]); D.push([t, 1 - ok]); }
      const h = D.find(q => q[1] >= 0.5);
      draw(f.plot, { height: 200, x: { domain: [0, 16], label: 'Quarters', format: n0 }, y: { domain: [0, 1.03], label: 'Share', format: p0 }, legend: [{ label: 'overstatement', color: C2 }, { label: 'probability that it has been discovered', color: C1 }], series: [{ type: 'line', data: E, color: C2, width: 3 }, { type: 'line', data: D, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Overstatement after 2 years: <b>${p1(E[8][1])}</b></span><span>More likely discovered than not from quarter: <b>${h ? h[0] : 'later than 16'}</b></span>`;
      explain(f.calc, [
        ['First step:', T`${P(s.value, 1)}`],
        ['After eight quarters (geometric series):', g.value > 0 ? T`${P(s.value, 1)}\cdot\frac{${F(1 + g.value, 2)}^8 - 1}{${F(g.value, 2)}} = ${P(E[8][1], 1)}` : T`8\cdot ${P(s.value, 1)} = ${P(E[8][1], 1)}`],
        ['Good people err in small steps: each one seems insignificant compared with the previous one. Reporting is cheapest after the first step.', null],
      ]);
    }
    upd();
  }

  function vizAlloc(root) {
    const f = frame(root, 'Fair allocation', 'Scarce shares, three clients. C is a relative of the manager.');
    const q = slider(f.ctr, { label: 'Shares received (thousand)', min: 100, max: 1000, step: 25, value: 500, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Order of A', min: 50, max: 1000, step: 50, value: 600, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Order of B', min: 50, max: 1000, step: 50, value: 300, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Order of C', min: 50, max: 500, step: 50, value: 100, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'First-day gain per share', min: 0, max: 20, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const S = a.value + b.value + c.value, k = Math.min(1, q.value / S), cc = Math.min(c.value, q.value), rest = q.value - cc, k2 = Math.min(1, rest / (a.value + b.value)), L = [['A', a.value, C1], ['B', b.value, C4], ['C', c.value, C2]], v2 = [a.value * k2, b.value * k2, cc];
      f.plot.innerHTML = table(['Client', 'Order', 'Pro rata', 'If C is favoured', 'Difference in gain (thousand)'], L.map(([l, o], i) => [l, n0(o), n1(o * k), n1(v2[i]), sp(n0)((v2[i] - o * k) * g.value)]), [2]);
      f.out.innerHTML = `<span>Everyone receives: <b>${p1(k)}</b> of the order</span><span>Taken from A and B: <b>${n0((cc - c.value * k) * g.value)} thousand</b></span>`;
      explain(f.calc, [
        ['Common ratio:', T`\min\left(1,\ \frac{${q.value}}{${S}}\right) = ${P(k, 1)}`],
        ['C receives fairly:', T`${c.value}\cdot ${P(k, 1)} = ${F(c.value * k, 1)}`],
        ['Extra in case of favouritism:', T`(${cc} - ${F(c.value * k, 1)})\cdot ${g.value} = ${F((cc - c.value * k) * g.value, 0)}`],
        ['Principles 3 and 1 are violated. The rule must be fixed in writing before the allocation is known.', null],
      ]);
    }
    upd();
  }

  function vizPr(root) {
    const TX = [['Integrity, moral courage, raising concerns, considering all parties concerned', 'Remaining silent about a mistake'], ['The client is a partner: knowing the client, aligned interests', 'Condescending “leave it to us”'], ['Decisions from the client’s goals; avoiding conflicts of interest', 'Own product, own commission'], ['Costs, risks and errors in plain language; accountability', 'Bad news hidden in a footnote'], ['Methods supported by data; appropriate compensation', 'Backtest chosen from a hundred'], ['Full due diligence, sound models, compliance with law, documentation', 'Purchase on the basis of a friend’s word'], ['Humility, curiosity, understanding the effects of technology', 'Ten-year-old model without review'], ['Peer review, diverse points of view', 'Nobody may contradict the star manager']];
    const f = frame(root, 'The eight principles one by one', 'The first four: doing the right thing. The other four: doing things right.');
    const k = slider(f.ctr, { label: 'Principle', min: 1, max: 8, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const i = k.value - 1;
      f.plot.innerHTML = table(['#', 'Official title', 'Group'], PRN.map((x, j) => [j + 1, x, j < 4 ? 'the right thing' : 'things right']), [i]);
      f.out.innerHTML = `<span><b>${k.value}. ${PRN[i]}</b></span><span>Content: ${TX[i][0]}.</span><span>Typical violation: ${TX[i][1].toLowerCase()}.</span>`;
      explain(f.calc, [
        [i < 4 ? 'Question of this group: what should be done, and for whom?' : 'Question of this group: how should it be done, with what quality?', null],
        ['In an answer always give the number and the title together, then the fact from the case that belongs to it.', null],
      ]);
    }
    upd();
  }

  const O = PRN.map((x, i) => `${i + 1}`);
  const vizCase = root => caseLab(root, 'Which principle is violated first?', 'Numbers of the principles 1–8.', [
    ['A manager notices a three-month-old valuation error, and wants to correct it gradually, without telling anyone.', 3, '4', 'Transparent communication: errors must be disclosed.'],
    ['The strategy is offered on the basis of a backtest; that 200 variants had been tried is not mentioned in the internal documents either.', 4, '5', 'Evidence-based practices.'],
    ['Nobody examined who had custody of the fund’s assets.', 5, '6', 'Comprehensive risk management: due diligence.'],
    ['An analyst sees a superior’s fraud, and stays silent so as not to have trouble.', 0, '1', 'Moral courage, raising concerns.'],
    ['The client asks why the portfolio differs from the agreed goals. The answer: “You would not understand it.”', 1, '2', 'Partnership over superiority.'],
    ['The firm places its own new fund in all client accounts to reach the minimum size.', 2, '3', 'Client-centric decision making.'],
    ['For years the team has used a program nobody understands any more, and refuses training.', 6, '7', 'Continuous improvement.'],
    ['The investment head overrules the risk manager and excludes them from the meetings.', 7, '8', 'Collaborative excellence: diverse views.'],
  ], O);

  const vizHist = root => caseLab(root, 'Which historical case is it?', '', [
    ['A broker took large positions in European government bonds; at the time of its bankruptcy about 1.6 billion dollars were missing from client accounts.', 0, '1, 3, 4, 6', 'MF Global, 2011.'],
    ['A family office built up concentrated positions at several banks through total return swaps; the banks were misled, and lost more than ten billion.', 1, '1, 4, 5, 6', 'Archegos, 2021.'],
    ['Two funds held subprime mortgage securities with high leverage; investors received reassuring messages while the situation deteriorated.', 2, '1, 3, 4', 'Bear Stearns funds, 2007. The managers were acquitted in the criminal trial: here the example is ethical, not criminal.'],
    ['One person decided alone on a public pension fund’s investments, and mandates were linked to payments.', 3, '1, 3, 6', 'New York State Common Retirement Fund: pay-to-play.'],
    ['The chief executive of a large public pension fund accepted bribes from an intermediary.', 4, '1, 3, 5', 'CalPERS.'],
  ], ['MF Global', 'Archegos', 'Bear Stearns funds', 'New York pension fund', 'CalPERS']);

  const vizSchool = root => caseLab(root, 'Which way of ethical thinking?', '', [
    ['“More people benefit than are harmed.”', 0, '', 'Consequences.'],
    ['“The rule must be kept even if it is expensive.”', 1, '', 'Duty.'],
    ['“What would an honest professional do here?”', 2, '', 'Virtue.'],
    ['“Confidentiality is owed even to a former client.”', 1, '', 'Duty.'],
    ['“The damage of disclosure is smaller than that of concealment.”', 0, '', 'Consequences.'],
  ], ['Consequentialist', 'Duty-based', 'Virtue ethics']);

  KT.chapter({
    id: 'caia1eth/principles', level: 'C1',
    kicker: 'CAIA Level I · Ethical Principles · New chapter',
    title: 'The Eight CAIA Principles',
    lead: 'CAIA does not give a rule book but eight principles: four on what the right thing is, four on how to do it well. We learn them by cases, calculate the damage of a hidden error, and practise the five-step answer that earns points at Level II as well.',
    tex: T`\underbrace{1 - 4}_{\htmlClass{c-beta}{\text{do the right thing}}}\qquad \underbrace{5 - 8}_{\htmlClass{c-prem}{\text{do things right}}}`,
    legend: [['c-beta', 'what, and for whom'], ['c-prem', 'how, with what quality']],
    story: [
      ['pr-list', '<rect x="14" y="8" width="42" height="48" rx="5" fill="currentColor"/><rect x="64" y="8" width="42" height="48" rx="5" fill="var(--hero-accent)"/>', 'Integrity and competence', 'Four and four'],
      ['pr-client', '<circle cx="60" cy="20" r="12" fill="var(--hero-accent)"/><path d="M34 58 Q34 38 60 38 Q86 38 86 58 Z" fill="currentColor"/>', 'Clients first', 'Fair allocation, honest valuation'],
      ['pr-disc', '<path d="M14 12 H106 V44 H66 L50 58 V44 H14 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M28 24 H92 M28 34 H72" stroke="var(--hero-accent)" stroke-width="5"/>', 'Disclosure', 'Say it, and keep what must be kept'],
      ['pr-judge', '<path d="M18 54 H102" stroke="currentColor" stroke-width="6"/><path d="M36 40 L66 14 L84 34 L54 58 Z" fill="var(--hero-accent)"/><path d="M76 24 L104 6" stroke="currentColor" stroke-width="7"/>', 'Judging a case', 'Five steps'],
    ],
    secs: [
      ['pr-theory', 'Theory', 'Theory: principles or rules?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Value</b><p>Personal conviction about what is important.</p></div>
<div><b>Ethics</b><p>Commonly held principles of right conduct.</p></div>
<div><b>Law</b><p>Enforceable minimum. What is lawful may be unethical.</p></div>
<div><b>Conflict of interest</b><p>Situation in which one’s own or another client’s interest may influence the decision.</p></div>
<div><b>Material non-public information</b><p>Would influence the price and is not public.</p></div>
<div><b>Mosaic</b><p>Own conclusion from public and immaterial pieces.</p></div>
<div><b>Whistleblowing</b><p>Reporting wrongdoing through a proper channel.</p></div>
<div><b>License to operate</b><p>Society’s acceptance, which asks for more than the law.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1973 two psychologists at Princeton asked seminary students to give a talk, half of them on the parable of the Good Samaritan. On the way a groaning man lay in a doorway. The topic of the talk made no difference to whether they stopped. What did matter was whether they had been told they were late: of those in a hurry only one in ten helped. The lesson for finance: <b>conduct is shaped not only by character but also by pressure and organisation</b>. This is why principles need procedures, control and time. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<table class="t"><tr><th></th><th>Rules</th><th>Principles</th></tr>
<tr><td>Advantage</td><td>clear, easy to enforce</td><td>applicable to new situations</td></tr>
<tr><td>Disadvantage</td><td>can be circumvented, become outdated</td><td>require judgement, open to dispute</td></tr></table>
<p>The CAIA principles draw on three ways of ethical thinking:</p>
<table class="t"><tr><th>School</th><th>Question</th><th>Weakness</th></tr>
<tr><td>Consequentialist</td><td>Which decision brings more good in total?</td><td>may sacrifice the few</td></tr>
<tr><td>Duty-based</td><td>Which rule must be kept even if it is expensive?</td><td>rigid</td></tr>
<tr><td>Virtue ethics</td><td>What would an honest professional do?</td><td>hard to enforce</td></tr></table>
<viz school>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Professionals act in good faith and are capable of judgement.</b> If not, a principle becomes a loophole: hence the disciplinary procedure.</p>
<p><b>2. Disclosure helps.</b> Only if the client understands it and can act.</p>
<p><b>3. Those who report are protected.</b> Without a safe channel, silence is the rational choice.</p>
<p><b>4. Compensation does not reward the opposite.</b> Principles lose against a bonus that rewards their violation.</p>
</div>`],
      ['pr-list', 'Principles', 'The eight principles', T`
<viz pr>
<p>The exam material also uses short names: 1 ethical and professional conduct · 2 partnership · 3 client first · 4 high standards of conduct · 5 high professional standards · 6 professional work · 7 continuous learning · 8 cooperation.</p>
<p><b>Four elements of assuring quality:</b> fiduciary duty; license to operate; a model of trust; handling conflicts of interest.</p>
<viz case>`],
      ['pr-client', 'Clients first', 'Clients first: valuation and allocation', T`
<viz nav>
<viz alloc>
<div class="fgrid"><div class="fcard"><span class="flabel">Overpayment at a wrong price</span>$$A - \frac{A}{1 + e}$$</div><div class="fcard"><span class="flabel">Pro rata allocation</span>$$q_i = o_i\cdot\min\left(1, \frac{Q}{\sum_j o_j}\right)$$</div></div>`],
      ['pr-disc', 'Disclosure', 'Disclosure and confidentiality', T`
<table class="t"><tr><th>Must be said</th><th>Must be kept</th></tr>
<tr><td>fees, costs, commissions</td><td>clients’ data and situation, former clients’ too</td></tr>
<tr><td>risks, assumptions, limits of the model</td><td>material non-public information: neither trade nor pass on</td></tr>
<tr><td>errors and their correction</td><td>employer’s trade secrets</td></tr>
<tr><td>conflicts of interest</td><td></td></tr></table>
<p><b>Exceptions to confidentiality:</b> legal obligation, consent of the client, illegal activity (according to the law, through the prescribed channel).</p>
<p><b>The mosaic:</b> from public data and an immaterial remark by a supplier an analyst concludes that a company will report a poor result. This may be used: the conclusion is the analyst’s own. If the remark in itself could move the price, or breached a duty of confidentiality, it may not.</p>
<viz slope>
<p><b>Why do good people err?</b> Gradualness, group pressure, pressure of targets, self-justification (“only temporary”), and because the victim is invisible. The remedy is organisational: written process, independent control, safe reporting channel.</p>`],
      ['pr-judge', 'Judging', 'Judging a case', T`
<ol>
<li><b>Name</b> the parties and the conflict.</li>
<li><b>Name the principle</b>, with number and title.</li>
<li><b>Tie it to the facts:</b> which sentence violates it?</li>
<li><b>State the right step</b>, with who does it and when.</li>
<li><b>Prevention:</b> what change in the organisation?</li>
</ol>
<div class="assume">
<p><b>Sample.</b> A fund manager discovers that for three months the net asset value has been overstated by 0.4%. The superior asks to correct it quietly and gradually.</p>
<p><b>Answer.</b> Principle 4 (Transparent and Authentic Communication) is violated because the error is concealed; Principle 3 (Client-Centric Decision Making) because those who left received more at the expense of those who stayed; Principle 1 (Ethics and Professionalism at the Core) requires raising the concern in spite of the superior. The right step: immediate correction, notification of compliance, independent review, informing investors and compensating those harmed. Prevention: separate valuation from portfolio management.</p>
</div>
<viz hist>
<p>Classification of the cases by principle follows candidates’ notes; other classifications can also be justified if tied to the facts.</p>
<h3>Sanctions</h3>
<table class="t"><tr><th></th><th>Member</th><th>Candidate</th></tr>
<tr><td>Milder</td><td>private censure, public reprimand</td><td>private censure</td></tr>
<tr><td>More severe</td><td>suspension up to 5 years, permanent revocation</td><td>voiding of results, exclusion from exams, refusal of membership</td></tr></table>
<p>The member agreement requires compliance with the principles, and reporting professional or legal matters of the past five years. At least 10 business days are given for a response and 30 calendar days for an appeal, decided by a panel of three. <span class="small">(According to the published procedure; check the current version.)</span></p>`],
      ['pr-prac', 'In practice', 'How is it done in practice? An uncomfortable Tuesday', T`
<ol class="steps">
<li><b>Discovery</b><span class="who">junior analyst</span><p>A loan of the fund has been valued at 98 for two quarters, although the borrower asked for a deferral of interest.</p></li>
<li><b>Checking the facts</b><p>Correspondence, contract, valuation file: saved, with dates. No accusation yet.</p></li>
<li><b>Question to the superior</b><p>“Let us write it down next month, when the fundraising closes.”</p></li>
<li><b>Assessment</b><p>Principles 1, 3, 4: new investors would pay too much. Loyalty to the employer does not extend to deception.</p></li>
<li><b>Reporting</b><span class="who">compliance</span><p>Written report through the internal channel; the analyst does not discuss it with others.</p></li>
<li><b>Action</b><p>Independent valuation: 81. Fundraising is suspended for two weeks, the value corrected.</p></li>
<li><b>Communication</b><p>Letter to investors: what happened, how much, who is compensated, what changes.</p></li>
<li><b>Aftermath</b><p>Valuation committee without portfolio managers. Two investors withdraw, but in the next due diligence the letter is cited as an argument in favour of the firm.</p></li>
</ol>`],
    ],
    viz: { school: vizSchool, pr: vizPr, case: vizCase, nav: vizNav, alloc: vizAlloc, slope: vizSlope, hist: vizHist },
    qa: [
      ['List the eight principles and divide them into two groups.', 'Doing the right thing: 1 Ethics and Professionalism at the Core, 2 Partnership Over Superiority, 3 Client-Centric Decision Making, 4 Transparent and Authentic Communication. Doing things right: 5 Evidence-Based Practices, 6 Comprehensive Risk Management, 7 Adaptability and Continuous Improvement, 8 Collaborative Excellence.', ['1–4 what', '5–8 how', 'titles']],
      ['An analyst concludes from public data and an immaterial remark that results will be poor. May this be used?', 'Yes, if the remark is not material on its own and does not breach confidentiality. This is a mosaic: the analyst’s own conclusion from pieces. According to Principles 5 and 6 it must rest on evidence, and the sources and reasoning must be documented. If the remark alone could move the price, it may not be used.', ['mosaic', 'materiality', 'documentation']],
      ['Your superior asks you to report an impairment a month later because fundraising is about to close. What do you do?', 'I refuse. The delay misleads existing and new investors. I record the facts, notify compliance, and if it is not resolved internally, I take the external step provided by law. Loyalty to the employer does not extend to deception. Principles 1, 3 and 4 are concerned.', ['refuse', 'compliance', 'principles 1, 3, 4']],
      ['What is the difference between a conflict of interest and misconduct?', 'A conflict of interest is a situation; misconduct is an act. The situation must be recognised, avoided, or disclosed and managed even if no one has abused it. If it is concealed, the concealment itself is a violation.', ['situation vs act', 'handle in advance', 'concealment']],
      ['Compare principle-based and rule-based systems.', 'Rules are clear and easy to enforce, but can be circumvented, and lag behind events. Principles also cover new situations and aim at the intention, but require judgement, and their enforcement is more uncertain. In practice they complement each other: principles with procedures and disciplinary rules.', ['clarity vs flexibility', 'judgement', 'complement']],
    ],
    probs: [
      ['Wrong net asset value', 'The published value was 0.6% too high. Meanwhile redemptions of 40 million and subscriptions of 15 million took place. Loss of those who stayed?', [
        ['Overpaid to those who left', T`$$40 - 40/1.006 = 0.2386$$`],
        ['Overpaid by new investors', T`$$15 - 15/1.006 = 0.0895$$`],
        ['Net loss of those who stayed', T`$$0.1491\ \text{million}$$`],
        ['Compensation', 'both the new investors and those who stayed']]],
      ['Undervaluation', 'The value was 1% too low; redemptions 20 million, no subscriptions. Who was harmed and by how much?', [
        ['Received', T`$$20$$`],
        ['Right amount', T`$$20/0.99 = 20.202$$`],
        ['Harmed', T`$$\text{those who left, by } 0.202\ \text{million}$$`]]],
      ['Allocation', '240,000 shares arrive; orders A 400,000, B 150,000, C 50,000. C (a relative) receives the full order. Damage to A if the first-day gain is 5 per share?', [
        ['Pro rata', T`$$240/600 = 40\%:\ A = 160{,}000$$`],
        ['With favouritism', T`$$190/550 = 34.5\%:\ A = 138{,}182$$`],
        ['Damage', T`$$21{,}818\cdot 5 = 109{,}090$$`]]],
      ['Slippery slope', 'Smoothing of 0.3% in the first quarter, 20% larger each time. Overstatement after ten quarters?', [
        ['Series', T`$$0.3\%\cdot\frac{1.2^{10} - 1}{0.2}$$`],
        ['Result', T`$$0.3\%\cdot 25.96 = 7.8\%$$`]]],
      ['Case analysis', 'A manager leaves out of the brochure that the backtest was the best of 60 trials, and tells the client “the model is too complicated to explain”. Which principles, and why?', [
        ['Principle 5', 'Evidence-Based Practices: the selection distorts the evidence.'],
        ['Principle 4', 'Transparent and Authentic Communication: a material limitation is withheld.'],
        ['Principle 2', 'Partnership Over Superiority: refusing the explanation.'],
        ['Right step', 'Disclose the number of trials, show adjusted and out-of-sample results, explain in plain language.']]],
    ],
    mcq: [
      ['Which principle is concerned mainly with disclosing errors and costs?', ['4. Transparent and Authentic Communication', '7. Adaptability and Continuous Improvement', '8. Collaborative Excellence', '5. Evidence-Based Practices'], 0, 'Transparent communication includes unpleasant facts such as errors and costs. Collaboration and continuous improvement have other objects.'],
      ['Which belongs to the group “doing things right”?', ['Comprehensive Risk Management', 'Client-Centric Decision Making', 'Partnership Over Superiority', 'Ethics and Professionalism at the Core'], 0, 'The question here is how the work is done: with careful control of risks. Client orientation and integrity belong to the attitude.'],
      ['Missing operational due diligence primarily violates principle:', ['6', '2', '7', '8'], 0, 'Principle 6 is about comprehensive risk management, and operational risk is part of it.'],
      ['A conflict of interest:', ['must be handled even if nobody has abused it', 'is always misconduct', 'is resolved by silence', 'concerns only employees'], 0, 'It exists as soon as interests differ, not only when someone acts wrongly. Avoiding or disclosing it is therefore the first duty.'],
      ['The mosaic approach allows the use of:', ['public and immaterial non-public information', 'any information heard from management', 'a stolen report', 'a leaked earnings figure'], 0, 'Many small permitted pieces may give a picture that is material as a whole. What is not allowed is a single piece that is itself material and nonpublic.'],
      ['The net asset value was overstated. Who was harmed among investors?', ['new investors and those who stayed', 'those who left', 'only the manager', 'nobody'], 0, 'New ones paid too much, and those leaving received too much at the expense of those who stayed. Leavers therefore gained.'],
      ['An advantage of principles over rules:', ['they apply to new situations', 'they need no judgement', 'they are easier to enforce', 'they are always more detailed'], 0, 'Rules only cover what their authors thought of. The price is that principles require judgement and are harder to enforce.'],
      ['“Which rule must be kept even if it is expensive?” is the question of:', ['duty-based ethics', 'consequentialism', 'virtue ethics', 'the law of large numbers'], 0, 'For duty-based ethics the act itself counts. Consequentialism would weigh costs against benefits, virtue ethics would ask about character.'],
      ['Fair allocation of a scarce issue is:', ['pro rata, by a rule fixed in advance', 'to the largest client first', 'to accounts with performance fees', 'decided after the first trading day'], 0, 'If the rule is known before the result, nobody can be favoured later. Allocation after the first trading day would invite this.'],
      ['An employee discovers fraud. The proper first step is usually:', ['documenting and reporting through the internal channel', 'telling a journalist', 'waiting a year', 'deleting the evidence'], 0, 'It secures evidence and gives the firm the chance to act. If nothing happens, the authority is the next step.'],
      ['The Archegos case is primarily about:', ['hidden concentration and leverage through swaps, misleading banks', 'a wrong hash function', 'a bribed regulator', 'a natural disaster'], 0, 'Through swaps with several banks, the positions stayed invisible to each of them. When prices fell, more than ten billion dollars were lost.'],
      ['The sanction that can be applied to a candidate:', ['voiding of the exam result', 'revocation of the charter', 'imprisonment by the Association', 'reduction of salary'], 0, 'A candidate does not hold the charter yet.'],
    ],
    sum: {
      formulas: [['1–4', 'ethics · partnership · client · transparency', 'do the right thing'], ['5–8', 'evidence · risk management · learning · cooperation', 'do things right'], ['overpayment', T`$A - A/(1+e)$`, ''], ['answer', 'parties → principle → fact → right step → prevention', '']],
      mistakes: [['Only the principle’s name is given.', 'Points are for the fact tied to it.'], ['Correcting an error in silence.', 'It must be disclosed, and those harmed compensated.'], ['Loyalty to the employer above all.', 'Not when it means deception.'], ['No profit from it, no conflict.', 'The situation itself counts.']],
      terms: [['censure', 'formal expression of disapproval'], ['revocation', 'final withdrawal of the charter'], ['pro rata', 'in proportion to orders'], ['misrepresentation', 'misleading statement or omission'], ['pay-to-play', 'payment for a mandate'], ['compliance', 'function supervising adherence to rules']],
      goals: [['Integrity and competence', '<a href="#pr-list">Part 1</a>, T1, T5'], ['Clients first', '<a href="#pr-client">Part 2</a>, P1–P3'], ['Disclosure and confidentiality', '<a href="#pr-disc">Part 3</a>, T2–T4, P4'], ['Judging a case', '<a href="#pr-judge">Part 4</a>, P5']],
      note: 'New chapter for the 2026/2027 curriculum. The titles of the principles are those published by the CAIA Association; explanations and cases are our own wording from public sources, and the official text may differ in emphasis. Previous: <a href="#/caia1eth/trust">Professionalism and Fiduciary Duty</a>. End of Level I; Level II begins with <a href="#/caia2reg/amc">Asset Managers and Governance</a>.',
    },
    defs: { A: ['Amount traded at the wrong price', ''], e: ['Error in the value', 'Relative; positive if overstated.'], qi: ['Shares allocated to client i', ''], oi: ['Order of client i', ''], oj: ['Order of client j', ''], Q: ['Shares received in total', ''] },
    symbols: [['A', 'A'], ['e', 'e'], ['q_i', 'qi'], ['o_i', 'oi'], ['o_j', 'oj'], ['Q', 'Q']],
    terms: [['net asset value', 'Assets less liabilities of the fund per unit.'], ['backtest', 'Trying out a strategy on past data.'], ['total return swaps', 'Contracts paying the whole return of an asset without owning it.'], ['compliance', 'Function supervising adherence to rules.'], ['Pro rata', 'In proportion to orders.'], ['out-of-sample', 'On data not used in developing the model.']],
  });
})();
