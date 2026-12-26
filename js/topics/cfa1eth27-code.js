/* CFA 2027 · Ethics · Module 0: Ethics and Trust, the Code, the 2023 revision, application
   Follows the published 2027 learning outcomes. All cases and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, caseLab, table, bars, F, P, p0, p1, n0, n1, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizLie(root) {
    const f = frame(root, 'How does a small lie grow?', 'A manager has promised 8% a year. In the first year the fund earns less, but they report 8%, hoping to make up for it. The fund starts with 100 million.');
    const r = slider(f.ctr, { label: 'Real return a year', min: -0.05, max: 0.08, step: 0.005, value: 0.05, format: p1 }, upd);
    const w = slider(f.ctr, { label: 'Withdrawn a year, at the reported value', min: 0, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      let a = 100, b = 100, dead = null; const A = [[0, 100]], B = [[0, 100]];
      for (let t = 1; t <= 20; t++) { b *= 1.08; a *= 1 + r.value; const o = b * w.value; b -= o; a -= o; if (a <= 0 && dead === null) dead = t; A.push([t, Math.max(0, a)]); B.push([t, b]); }
      const y1 = 100 * (0.08 - r.value), g5 = B[5][1] - A[5][1];
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 20], label: 'Years', format: n0, ticks: [0, 5, 10, 15, 20] }, y: { domain: [0, Math.max(...B.map(z => z[1]), 110) * 1.05], label: 'Value, million', format: n0 }, legend: [{ label: 'reported', color: C4 }, { label: 'real', color: C1 }], series: [KT.tools.band(A.map(z => z[0]), t => A[Math.round(t)][1], t => B[Math.round(t)][1], C2, 0.18), { type: 'line', data: B, color: C4, width: 3 }, { type: 'line', data: A, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Hole after one year: <b>${n1(y1)} million</b></span><span>After five years: <b>${n1(g5)} million</b></span><span>${dead ? `The money runs out in year <b>${dead}</b>` : 'It does not run out within 20 years'}</span>`;
      explain(f.calc, [
        ['Hole in the first year:', T`100\cdot(8\% - ${P(r.value, 1)}) = ${F(y1, 1)}`],
        ['After five years the reported and the real value:', T`${F(B[5][1], 1)} - ${F(A[5][1], 1)} = ${F(g5, 1)}`],
        ['Those who leave are paid at the reported value, so those who stay pay for the lie. Large frauds rarely begin with a plan, they begin with a bad quarter that somebody wanted to smooth.', null],
      ]);
    }
    upd();
  }

  function vizBy(root) {
    const f = frame(root, 'Everybody saw it, nobody reported it', 'Alone, a person would report a violation with a certain chance. If others see it as well, everybody thinks somebody else will. How does the chance change that at least one person speaks up?');
    const p = slider(f.ctr, { label: 'Chance if somebody is alone', min: 0.1, max: 0.95, step: 0.05, value: 0.6, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Strength of shifting responsibility', min: 0, max: 2, step: 0.1, value: 1.3, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'Number of witnesses', min: 1, max: 15, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const q = m => p.value / m ** k.value, y = m => 1 - (1 - q(m)) ** m, X = Array.from({ length: 15 }, (_, i) => i + 1);
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [1, 15], label: 'Number of witnesses', format: n0, ticks: [1, 3, 5, 7, 9, 11, 13, 15] }, y: { domain: [0, 1], label: 'Chance', format: p0 }, legend: [{ label: 'at least one person reports it', color: C1 }, { label: 'a given person reports it', color: C4 }], series: [{ type: 'line', data: X.map(m => [m, q(m)]), color: C4, width: 2.5 }, { type: 'line', data: X.map(m => [m, y(m)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, y(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>One given person: <b>${p0(q(n.value))}</b></span><span>At least one of ${n.value}: <b>${p0(y(n.value))}</b></span>`;
      explain(f.calc, [
        ['Chance for one person among several witnesses:', T`\frac{${F(p.value, 2)}}{${n.value}^{${F(k.value, 1)}}} = ${F(q(n.value), 3)}`],
        ['At least one:', T`1 - (1 - ${F(q(n.value), 3)})^{${n.value}} = ${P(y(n.value), 0)}`],
        [k.value > 1 ? 'More witnesses mean less chance of a report. The cure is a named responsible person and a protected reporting channel.' : 'Here more witnesses still help, because responsibility is hardly shifted.', null],
        ['An illustration with assumed numbers; the direction is known from experiments on the bystander effect.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'The case of Rhea, fact by fact', 'Rhea is an analyst at an asset manager. Her husband owns 3% of Lenia. Lenia is going public, and her employer organises the issue. Which Standard does each fact touch most directly?', [
    ['Her boss asks for a “friendly” report on Lenia. Rhea softens her conclusion.', 0, 'I(B).', 'She yielded to pressure. If she had refused, the request itself would only be the violation of the boss.', ['I(B) Independence and objectivity', 'V(C) Record retention', 'III(E) Confidentiality']],
    ['Her bonus depends on how much money comes in at the subscription.', 1, 'VI(A), and I(B).', 'Not only to be disclosed: this one should be avoided, since it can reasonably be avoided.', ['II(B) Market manipulation', 'VI(A) Avoid or disclose conflicts', 'III(C) Suitability']],
    ['The report does not mention her husband’s 3%.', 0, 'VI(A).', 'The holding of a spouse is a conflict as well. The best solution: another analyst writes the report.', ['VI(A) Avoid or disclose conflicts', 'I(D) Misconduct', 'IV(A) Loyalty']],
    ['The most important risk, that two customers bring 70% of revenue, is on the last page, in a footnote.', 2, 'V(B).', 'Important factors and significant risks have to be communicated so that the reader notices them.', ['I(A) Knowledge of the law', 'VII(B) Use of the designation', 'V(B) Communication with clients']],
    ['Large institutions receive the report on Monday, small clients on Wednesday.', 1, 'III(B).', 'The firm’s procedure is unfair. Rhea’s responsibility depends on whether she knew about it.', ['V(A) Diligence', 'III(B) Fair dealing', 'VI(C) Referral fees']],
    ['On Tuesday Rhea learns about the delay, says nothing, and her name remains on the report.', 0, 'I(A).', 'She knowingly takes part in a violation. She should report it, and if nothing changes, dissociate.', ['I(A) Knowledge of the law', 'II(A) Nonpublic information', 'III(D) Performance presentation']],
    ['What should Rhea have done first, when the task was given to her?', 1, 'VI(A).', 'Report the conflict and hand over the task. Everything else follows from this, or does not arise at all.', ['Write the report, and disclose at the end', 'Report the conflict to compliance, and hand over the task', 'Resign at once']],
  ]);

  const vizRevCase = root => caseLab(root, 'What has changed since 2024?', 'Would these acts have violated the Standards before, and do they now? Decide according to the present text.', [
    ['An adviser explains the strategy in detail, but does not mention that the annual fee is 1.8%, because the client did not ask.', 0, 'V(B).', 'Since 2024 the nature and cost of services has been listed expressly.'],
    ['An analyst holds shares of a company they follow. They could sell them without any difficulty, but only disclose the holding.', 0, 'VI(A).', 'Avoidance or full disclosure: disclosure remains a permitted way, but the Standard now puts avoidance first. Here the firm should at least examine it.', ['Disclosure may be enough, but avoidance should be considered first', 'Always a violation', 'Nothing to do']],
    ['An adviser has sold bonds for twenty years. Now they recommend tokenised property without being able to explain how it works.', 0, 'I(E).', 'This is the new Standard on competence.'],
    ['A well-prepared analyst’s carefully supported recommendation loses 40%.', 1, 'I(E), V(A).', 'A bad result is still not a violation.'],
    ['The firm changes its fee schedule, but only informs clients in the yearly letter eleven months later.', 0, 'V(B).', 'Changes in costs have to be communicated in time.'],
    ['An employee does not have the number of training hours the firm considers desirable, but is up to date in their own field.', 1, 'I(E).', 'The Standard prescribes no number of hours. The firm’s own rules may be stricter.'],
  ]);

  KT.chapter({
    id: 'cfa1eth27/code',
    kicker: 'CFA 2027 · All levels · Ethics · Opening module',
    title: 'Ethics, the Code and Its Revision',
    lead: 'The law says what you may be punished for. Ethics asks a different question: what would you do if everybody saw it? In this opening module we look at why finance needs its own code, why good people slip, what was changed in 2023, and finally we take apart a complicated case fact by fact.',
    story: [
      ['ec-why', '<path d="M60 8 V54 M36 54 H84" stroke="currentColor" stroke-width="4"/><path d="M24 20 H96" stroke="currentColor" stroke-width="3"/><path d="M12 40 L24 20 L36 40 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M84 40 L96 20 L108 40 Z" fill="var(--hero-accent)"/>', 'Why ethics?', 'What the law does not see'],
      ['ec-people', '<circle cx="36" cy="22" r="10" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="22" r="10" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="84" cy="22" r="10" fill="var(--hero-accent)"/><path d="M20 54 C24 38 48 38 52 54 M46 54 C50 38 72 38 76 54 M70 54 C74 38 96 38 100 54" fill="none" stroke="currentColor" stroke-width="3"/>', 'Why do good people slip?', 'Pressure, habit, silence'],
      ['ec-code', '<rect x="30" y="6" width="60" height="52" fill="none" stroke="currentColor" stroke-width="3"/><path d="M42 18 H78 M42 28 H78 M42 38 H78" stroke="currentColor" stroke-width="3"/><path d="M42 48 H66" stroke="var(--hero-accent)" stroke-width="5"/>', 'The Code and its revision', 'Six principles, seven Standards'],
      ['ec-app', '<path d="M12 32 H36 M36 32 L60 14 M36 32 L60 50 M60 14 H104 M60 50 H104" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="36" cy="32" r="7" fill="var(--hero-accent)"/>', 'Application', 'A case, fact by fact'],
    ],
    secs: [
      ['ec-theory', 'Theory', 'Theory: trust is an invisible asset', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Ethics</b><p>Principles of what is right when our decision affects others.</p></div>
<div><b>Stakeholder</b><p>Whom the decision affects: client, employer, colleague, market, society.</p></div>
<div><b>Profession</b><p>A community built on expertise, serving others and keeping its own standards.</p></div>
<div><b>Fiduciary duty</b><p>The interest of the client comes before our own.</p></div>
<div><b>Information asymmetry</b><p>The seller knows more than the buyer.</p></div>
<div><b>Situational influence</b><p>External circumstance that moves the decision: boss, group, bonus, deadline.</p></div>
<div><b>Code</b><p>Short, general principles.</p></div>
<div><b>Standards</b><p>Concrete rules of conduct: seven groups, 23 rules.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first version of the CFA Code and Standards was written in the 1960s, at the same time as the first exams (1963): the founders thought that an exam without a code would only train cleverer salespeople. The text has been revised about once every ten years since then. The 12th edition of the handbook came out after the revision of 2023, and is valid from <b>1 January 2024</b>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the client buys something invisible</h3>
<p>The quality of a car shows in a week, that of a pension fund in thirty years. Meanwhile the seller knows much more than the buyer. This gap is bridged only by trust. If it is lost, investors ask for a higher return or stay away, capital becomes more expensive, and fewer good investments are made. Ethics is therefore an economic value as well.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The Standards are built on the principle of the stricter rule.</b> Whoever only looks at local law may commit a violation in a loosely regulated country.</p>
<p><b>2. The measure is “reasonable”, not perfect.</b> A documented mistake made in good faith is not a violation.</p>
<p><b>3. Disclosure does not cure everything.</b> A truly biased recommendation remains biased.</p>
<p><b>4. The rule cannot foresee everything.</b> This is why the Code comes first: where there is no rule, the principle decides.</p>
</div>`],
      ['ec-why', 'Why ethics?', 'Why is the law not enough?', T`
<table class="t"><tr><th></th><th>Ethical</th><th>Unethical</th></tr>
<tr><td><b>Legal</b></td><td>most of our working days</td><td>a fee that is not forbidden, but is kept silent about</td></tr>
<tr><td><b>Illegal</b></td><td>peaceful civil disobedience</td><td>fraud, theft</td></tr></table>
<p>The law sets the minimum, follows new situations slowly, and differs from country to country. The two overlap, but are not identical.</p>
<viz lie>`],
      ['ec-people', 'Why do good people slip?', 'Why do good people make bad decisions?', T`
<ol class="steps">
<li><b>Overconfidence</b><p>“I am ethical anyway”, so we do not examine the decision.</p></li>
<li><b>Situational influences</b><p>Authority (“the boss asked for it”), group (“everybody does this”), reward, time pressure. We regularly underestimate them.</p></li>
<li><b>Looking only at the rule</b><p>We ask “is it forbidden?” instead of “is it right?”.</p></li>
<li><b>Short horizon</b><p>Today’s bonus hides future reputation.</p></li>
</ol>
<viz by>
<h3>A framework for decisions</h3>
<table class="t"><tr><th>Step</th><th>Question</th></tr>
<tr><td><b>Identify</b></td><td>facts, stakeholders, duties, principles, conflicts</td></tr>
<tr><td><b>Consider</b></td><td>situational influences, advice, alternatives</td></tr>
<tr><td><b>Decide and act</b></td><td>what do I do, who knows about it?</td></tr>
<tr><td><b>Reflect</b></td><td>did it turn out well, what have I learned?</td></tr></table>
<p>The order of the steps is not fixed: a new fact may take us back to the beginning.</p>`],
      ['ec-code', 'The Code and its revision', 'Six principles, seven Standards, one revision', T`
<ol class="steps">
<li><b>Integrity, competence, diligence, respect</b><p>towards everyone.</p></li>
<li><b>Integrity of the profession and interests of clients</b><p>above our own.</p></li>
<li><b>Reasonable care and independent professional judgement</b></li>
<li><b>Ethical practice, and encouraging others to do the same</b></li>
<li><b>Integrity and viability of capital markets</b><p>for the ultimate benefit of society.</p></li>
<li><b>Maintaining and improving competence</b></li>
</ol>
<h3>What has changed since 1 January 2024?</h3>
<table class="t"><tr><th>Standard</th><th>Change</th><th>Consequence</th></tr>
<tr><td><b>I(E) Competence</b></td><td>new</td><td>not only the decision, but also <b>preparedness</b> may be examined</td></tr>
<tr><td><b>V(B) Communication</b></td><td>nature and cost of services</td><td>keeping silent about fees is a violation in itself</td></tr>
<tr><td><b>VI(A) Conflicts</b></td><td><b>avoid or</b> disclose</td><td>avoidance has to be considered first</td></tr></table>
<viz rev>
<h3>How is it enforced?</h3>
<deal pcp>
<p>The member may ask for the decision of a panel. Refusing to cooperate can also lead to a sanction.</p>`],
      ['ec-app', 'Application', 'Application: a compound case', T`
<ol class="steps">
<li><b>Who is the actor, and in what role?</b></li>
<li><b>What did they do, or fail to do?</b></li>
<li><b>To whom do they owe a duty?</b></li>
<li><b>Which Standard fits most directly?</b></li>
<li><b>Violation or not? What would the procedure have been?</b></li>
</ol>
<viz casex>
<div class="box key"><p>In a long case nearly every fact belongs to a different Standard. Read sentence by sentence, and write a letter in the margin. The questions are usually asked in the same order.</p></div>`],
      ['ec-prac', 'In practice', 'How is it done in practice? A Friday afternoon', T`
<ol class="steps">
<li><b>16:10</b><span class="who">sales manager</span><p>“The quarterly letter goes out at five. Leave out the line on the lawsuit, it only frightens people.”</p></li>
<li><b>16:15</b><span class="who">young colleague</span><p>Notices three influences at once: boss, deadline, and “we have always done it like this”.</p></li>
<li><b>16:20</b><p>Asks: whom does this affect? Four hundred clients, who may decide differently if they know.</p></li>
<li><b>16:30</b><p>Calls compliance. Not to complain, but to ask: “How should we phrase this?”</p></li>
<li><b>16:50</b><span class="who">compliance</span><p>Gives two sentences: the fact of the lawsuit, and the possible amount.</p></li>
<li><b>17:00</b><p>The letter goes out, with the two sentences in it.</p></li>
<li><b>Monday</b><p>Eleven clients call. None of them leaves. “At least we heard it from you.”</p></li>
</ol>`],
    ],
    deals: {
      pcp: { w: 760, h: 270, aria: 'Path of a disciplinary inquiry', nodes: { S: { x: 105, y: 110, label: 'Signal', sub: 'complaint, press, exam', kind: 'mkt', w: 170 }, I: { x: 385, y: 110, label: 'Investigation', sub: 'documents, interview', kind: 'me', w: 170 }, N: { x: 660, y: 40, label: 'No sanction', sub: 'or cautionary letter', kind: 'bank', w: 170 }, D: { x: 660, y: 185, label: 'Sanction', sub: 'censure to revocation', kind: 'bank', w: 170 } }, edges: [{ from: 'S', to: 'I', label: 'inquiry', color: 'c1' }, { from: 'I', to: 'N', label: 'not proven', color: 'c3' }, { from: 'I', to: 'D', label: 'violation', color: 'c2' }], caption: 'Sanctions: public censure, suspension of membership, revocation of the charter, exclusion from the program.' },
    },
    viz: { lie: vizLie, by: vizBy, rev: vizRevCase, casex: vizCase },
    qa: [
      ['“It was legal, therefore it was ethical.” Evaluate.', 'The statement is false. The law describes forbidden conduct, often afterwards. The ethical measure looks at the effect on stakeholders and at duties. The principle of the stricter rule says expressly that an act complying with local law may violate the Code. Conversely, if the law is stricter, that has to be followed.', ['law = minimum', 'effect on stakeholders', 'stricter rule']],
      ['Why is ethics especially important in finance?', 'The product is intangible, its quality is revealed years later, and the seller knows more than the buyer. This information asymmetry can only be bridged by trust. If it is lost, investors ask for a higher return or stay away, and capital becomes more expensive for the whole economy.', ['intangible product', 'information asymmetry', 'cost of capital']],
      ['Why do ethical people make unethical decisions?', 'They overestimate their own character and underestimate the circumstances. Authority, group behaviour, reward and time pressure narrow the attention, so the question becomes whether something is forbidden, not whether it is right. Decision frameworks, advice from outside and slowing down work against this.', ['overconfidence', 'situational influences', 'framework, advice']],
      ['What is the difference between the Code and the Standards?', 'The Code contains six general principles, a direction. The Standards translate these into concrete rules: seven groups and 23 rules, with guidance and procedures. In a new situation that no rule mentions, the principle of the Code has to be applied. A violation may be established on the basis of either.', ['principles vs rules', 'six and 23', 'new situations']],
      ['What did the revision of 2023 change, and why?', 'Three things. A separate Standard on competence, because roles and products change fast. Costs and nature of services were included in client communication, because fees strongly influence results. And for conflicts, avoidance was added beside disclosure, because disclosure only makes a distortion visible, but does not eliminate it.', ['I(E) new', 'V(B) costs', 'VI(A) avoid']],
    ],
    probs: [
      ['Which rule applies?', 'In the country of the analyst, trading on inside information is not forbidden. The analyst is a CFA candidate. May they trade?', [
        ['Compare', 'Local law: allowed. Standard II(A): forbidden.'],
        ['Decision', 'The stricter one applies, so they may not trade.'],
        ['And if the law were stricter?', 'Then the law would have to be followed.']]],
      ['Training by a list', 'A firm’s ethics training is a 60-page list of forbidden acts. What is missing?', [
        ['New situations', 'The list cannot foresee them; principles are needed.'],
        ['Situational influences', 'It does not teach how pressure can be recognised.'],
        ['Practice', 'Cases, a person to ask, a protected way of reporting.']]],
      ['The smoothed quarter', 'A fund of 100 million earned 5%, but 8% was reported. Each year 5% is withdrawn at the reported value. How large is the hole in the first year before and after the withdrawal? Who pays for it?', [
        ['Before', T`$$108 - 105 = 3\text{ million}$$`],
        ['Withdrawal', T`$$5\%\cdot 108 = 5.4\ \Rightarrow\ 102.6 - 99.6 = 3$$ The hole stays 3, but in proportion it is larger.`],
        ['Who pays?', 'Those who remain: the leavers were paid from a value that does not exist.'],
        ['Standards', 'I(C), III(D), and after the first knowing signature I(A) and I(D).']]],
      ['The new role', 'A bond analyst is asked to cover artificial intelligence companies from next month. What makes this acceptable according to I(E)?', [
        ['What is the task?', 'Analysis of companies with a different business model and accounting.'],
        ['What is missing?', 'Industry knowledge, valuation of loss-making companies.'],
        ['How can it be filled?', 'Learning, an experienced colleague who reviews the reports, a gradual start. Before, not after the first recommendation.']]],
      ['Most serious or most direct?', 'An analyst copies three pages from another firm’s report without naming the source. Candidates usually argue between V(A) and I(C).', [
        ['V(A)', 'It would be about the lack of own work or checking.'],
        ['I(C)', 'Plagiarism is named here expressly: presenting other people’s work as our own.'],
        ['Answer', 'I(C) is the most direct. If the copied text was not checked either, V(A) is violated too.']]],
    ],
    mcq: [
      ['Which Standard was completely new in 2024?', ['V(B)', 'I(E)', 'VI(A)'], 1, 'Competence.'],
      ['How many components does the Code have?', ['Six', 'Seven', '23'], 0, 'Seven groups and 23 rules belong to the Standards.'],
      ['Local law is more lenient than the Standards. The member follows:', ['the law', 'the Standards', 'either'], 1, 'The stricter one.'],
      ['Information asymmetry in finance means that:', ['the seller knows more than the buyer', 'both know the same', 'prices are not public'], 0, 'The seller or adviser knows quality, costs and risks which the client can hardly judge. This gap is the reason why the profession needs trust and rules.'],
      ['Which is a situational influence?', ['Upbringing', 'A request of the boss', 'Religion'], 1, 'External circumstance.'],
      ['What did the revision add to VI(A)?', ['Avoidance', 'A seven-year deadline', 'A ban on gifts'], 0, '“Avoid or disclose”.'],
      ['Which can start an inquiry of the Professional Conduct Program?', ['Only a court judgment', 'A written complaint, a press report, exam reports', 'Only self-reporting'], 1, 'The Professional Conduct Program may act on several sources: complaints, media reports, reports from exam proctors, monitoring and the member’s own statement. A court judgment is not required.'],
      ['A well-documented recommendation made in good faith turns out wrong. This is:', ['a violation of V(A)', 'a violation of I(E)', 'not a violation'], 2, 'The process is judged, not the result.'],
      ['The framework of ethical decisions:', ['has a strict order', 'may return to an earlier step', 'is only for managers'], 1, 'New facts may appear.'],
      ['The client is not told that the adviser’s fee is 2%. Most directly:', ['V(B)', 'III(E)', 'VII(A)'], 0, 'Nature and costs of services.'],
      ['The most serious sanction for a charterholder:', ['cautionary letter', 'revocation of the charter', 'fine'], 1, 'CFA Institute does not impose fines.'],
      ['Which is part of the Code?', ['Promoting the integrity and viability of capital markets', 'A ban on short selling', 'Yearly training hours'], 0, 'Fifth component.'],
    ],
    sum: {
      formTitle: 'Which question when?',
      formHead: ['Question', 'Answer', 'Where'],
      formulas: [['No rule for the situation?', 'The principle of the Code decides', 'Code'], ['Two rules contradict each other?', 'The stricter one', 'I(A)'], ['Can the conflict be avoided?', 'If reasonably yes, avoid it', 'VI(A)'], ['Do I understand what I recommend?', 'If not, learn first or hand it over', 'I(E)'], ['Does the client know what it costs?', 'If not, tell them now', 'V(B)']],
      mistakes: [['Legal = ethical.', 'The law is the minimum.'], ['Bad result = violation.', 'The process counts.'], ['Disclosure solves everything.', 'Avoidance is better.'], ['“Others will report it.”', 'Everybody thinks this.']],
      terms: [['stakeholder', 'anyone affected by the decision'], ['situational influences', 'outside pressure on the decision'], ['overconfidence', 'overestimating our own character'], ['fiduciary duty', 'client’s interest before our own'], ['Professional Conduct Program', 'enforces the Code and Standards']],
      goals: [['Role of ethics', '<a href="#ec-why">Part 1</a>, T1–T2'], ['Decision framework', '<a href="#ec-people">Part 2</a>, T3, P2–P3'], ['Code, revision, enforcement', '<a href="#ec-code">Part 3</a>, T4–T5, P1, P4'], ['Application to cases', '<a href="#ec-app">Part 4</a>, P5']],
      note: '<b>Which year is your exam?</b> From <b>2027</b> every level has a separate module for each Standard. The 2026 counterparts: <a href="#/cfa1eth/trust">Ethics and Trust</a>, <a href="#/cfa1eth/code">Code and Standards</a>, <a href="#/cfa1eth/apply">Ethics Application</a>. All cases and questions here are our own; the judgements follow the public handbook.',
    },
    defs: {},
    symbols: [],
    terms: [['civil disobedience', 'Openly breaking a law for reasons of conscience, accepting the punishment.'], ['censure', 'Published disapproval of a member’s conduct.'], ['subscription', 'Applying for shares in a new issue.'], ['compliance', 'The department that checks observance of rules.'], ['dissociate', 'Clearly stop taking part: remove one’s name, refuse the task.'], ['tokenised', 'Ownership recorded as a digital token.']],
  });
})();
