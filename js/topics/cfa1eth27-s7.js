/* CFA 2027 · Ethics · Standard VII: Responsibilities as a CFA Institute Member or CFA Candidate
   Follows the published 2027 learning outcomes. All cases and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, caseLab, table, bars, F, P, p0, p1, n0, n1, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizBayes(root) {
    const f = frame(root, 'What is a designation worth if there is cheating?', 'Out of 100 candidates some are prepared. 80% of the prepared pass. How many of the unprepared get through depends on how many questions have leaked.');
    const g = slider(f.ctr, { label: 'Prepared among candidates', min: 0.1, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Unprepared who pass', min: 0, max: 0.8, step: 0.05, value: 0.1, format: p0 }, upd);
    function upd() {
      const y = x => g.value * 0.8 / (g.value * 0.8 + (1 - g.value) * x), G = linspace(0, 0.8, 60), v = y(c.value), a = g.value * 0.8, b = (1 - g.value) * c.value;
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [0, 0.8], label: 'Unprepared who pass (leaked questions)', format: p0 }, y: { domain: [0, 1], label: 'Prepared among those who passed', format: p0 }, legend: [{ label: 'reliability of the designation', color: C1 }, { label: 'without any exam', color: C4 }], series: [{ type: 'hline', value: g.value, color: C4 }, { type: 'line', data: G.map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'points', data: [[c.value, v]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Passed: <b>${n0(100 * (a + b))}</b> of 100</span><span>Really prepared among them: <b>${p0(v)}</b></span><span>An employer knows <b>${p0(v - g.value)}</b> points more than without the exam</span>`;
      explain(f.calc, [
        ['Prepared and passed:', T`${F(g.value, 2)}\cdot 0.8 = ${F(a, 2)}`],
        ['Unprepared and passed:', T`${F(1 - g.value, 2)}\cdot ${F(c.value, 2)} = ${F(b, 3)}`],
        ['Bayes’ rule:', T`\frac{${F(a, 2)}}{${F(a, 2)} + ${F(b, 3)}} = ${P(v, 0)}`],
        ['Whoever leaks a question does not only help a friend, but takes away from the value of everyone’s certificate, including their own.', null],
      ]);
    }
    upd();
  }

  function vizCard(root) {
    const f = frame(root, 'What may be written on the card?', 'Set the situation of Eva Nagy. Below you see which wording she may use now.');
    const s = slider(f.ctr, { label: 'Highest exam passed', min: 0, max: 4, step: 1, value: 1, format: k => ['none', 'Level I', 'Level II', 'Level III', 'charter awarded'][k] }, upd);
    const r = slider(f.ctr, { label: 'Registered for the next exam?', min: 0, max: 1, step: 1, value: 1, format: k => k ? 'yes' : 'no' }, upd);
    const d = slider(f.ctr, { label: 'Yearly fee and statement in order?', min: 0, max: 1, step: 1, value: 1, format: k => k ? 'yes' : 'no' }, upd);
    function upd() {
      const L = ['Level I', 'Level II', 'Level III'], k = s.value, next = L[k], ch = k === 4;
      const X = [
        ['Eva Nagy, CFA', ch && d.value, ch ? (d.value ? 'Active charterholder.' : 'The right is suspended until the fee and statement are in order.') : 'Only for charterholders.'],
        [`Eva Nagy, ${next || 'Level III'} CFA candidate`, k < 3 && r.value, k >= 3 ? 'There is no next exam to register for.' : r.value ? 'Registered for the next exam.' : 'Whoever is not registered is not a candidate.'],
        [`“I passed ${k > 0 ? L[Math.min(k, 3) - 1] : 'Level I'} of the CFA Program”`, k > 0, k > 0 ? 'A fact, may be stated at any time.' : 'Not true yet.'],
        [`Eva Nagy, CFA ${['I', 'I', 'II', 'III', 'III'][k]}`, 0, 'There is no partial designation.'],
        ['Eva Nagy, CFA (expected 2028)', 0, 'An expected designation may not be used.'],
        ['“As a charterholder I earn better returns”', 0, 'It must not be linked with performance.'],
      ];
      f.plot.innerHTML = table(['Wording', 'Now', 'Why?'], X.map(x => [x[0], x[1] ? '<b style="color:var(--c3)">allowed</b>' : '<b style="color:var(--c2)">not allowed</b>', x[2]]));
      const n = X.filter(x => x[1]).length;
      f.out.innerHTML = `<span>Allowed: <b>${n} of 6</b></span>`;
      explain(f.calc, [
        ['Three questions decide: has the charter been awarded? Is the membership in order? If not yet a charterholder: registered for the next exam?', null],
        ['A passed exam remains a fact, but not a title.', null],
        ['A claim about our abilities based on the designation is forbidden in every situation.', null],
      ]);
    }
    upd();
  }

  const A = ['Free', 'Violation'];
  const vizSay = root => caseLab(root, 'After the exam: what may be said?', 'Six hours of tension, then everybody wants to talk. Which sentence crosses the line?', [
    ['“It was tiring, but I finished in time.”', 0, 'VII(A).', 'General impression.'],
    ['“There were two questions on the kind of case with the pension fund and the broker.”', 1, 'VII(A).', 'Reveals the type of questions.'],
    ['“According to the public curriculum it is worth practising bonds a lot.”', 0, 'VII(A).', 'Relies on public topic weights.'],
    ['“You will need the formula of the convexity adjustment, believe me.”', 1, 'VII(A).', 'Reveals which formula came up.'],
    ['“In the end there was nothing on currencies.”', 1, 'VII(A).', 'What did not come up is confidential too.'],
    ['“I think the CFA Program should contain more programming.”', 0, 'VII(A).', 'Opinion on the program.'],
    ['“I counted: ethics was at least 20 questions.”', 1, 'VII(A).', 'Emphasis within the actual exam.'],
    ['“I practised with the official mock exam, let’s discuss question 14 of it.”', 0, 'VII(A).', 'Published material, within its terms of use.'],
    ['“The air conditioning in the exam centre was unbearable, I have complained.”', 0, 'VII(A).', 'Has nothing to do with the content.'],
  ], A);

  const O = ['Violation', 'No violation'];
  const vizCases = root => caseLab(root, 'Standard VII: ten new cases', 'Decide, then read the reason.', [
    ['During the break Lily asks Mark which answer he marked. Mark smiles and shrugs. What about Lily?', 0, 'VII(A).', 'She tried to obtain confidential information. Mark did not violate anything.'],
    ['A candidate goes on writing for 20 seconds after time is called.', 0, 'VII(A).', 'Violation of the exam rules, however short.'],
    ['A volunteer grader builds the course of an exam-prep company on what they saw, but does not quote any question.', 0, 'VII(A).', 'Uses confidential information acquired as a volunteer.'],
    ['A member writes an angry article about the rise of the membership fee.', 1, 'VII(A).', 'Criticism is free.'],
    ['A committee member of a local society sends advertisements of their own firm to the member list.', 0, 'VII(A).', 'Misuses the relationship with the organisation.'],
    ['A member declares 30 hours of training that they did not complete.', 0, 'VII(A).', 'False data given to CFA Institute.'],
    ['Advertisement: “Half of our team are CFA charterholders, so your money is safe.”', 0, 'VII(B), I(C).', 'Draws a conclusion on results, moreover a guarantee.'],
    ['“The CFA Program gives broad knowledge of investment analysis.”', 1, 'VII(B).', 'True and restrained.'],
    ['Someone who passed Level II three years ago, and has not registered since, writes on their profile: “CFA candidate”.', 0, 'VII(B).', 'Not a candidate now. They may write that they passed Level II.'],
    ['The member’s fee lapsed in July. The letters still appear automatically on a website of the firm in October; the member knows about it.', 0, 'VII(B).', 'The member is responsible for having it corrected.'],
  ], O);

  KT.chapter({
    id: 'cfa1eth27/s7',
    kicker: 'CFA 2027 · All levels · Ethics · Standard VII',
    title: 'Standard VII: Responsibilities as a Member or Candidate',
    lead: 'Three letters after a name are worth as much as everybody believes them. The seventh Standard protects these three letters: from cheating in the exam room, from talkativeness after the exam, and from boasting on business cards. It is the shortest, and it applies to you from the moment of registration.',
    story: [
      ['s7-signal', '<path d="M60 56 V30" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="24" r="6" fill="var(--hero-accent)"/><path d="M42 40 A24 24 0 0 1 42 10 M78 40 A24 24 0 0 0 78 10 M30 48 A38 38 0 0 1 30 2 M90 48 A38 38 0 0 0 90 2" fill="none" stroke="currentColor" stroke-width="3"/>', 'Why does it exist?', 'The title as a signal'],
      ['s7-exam', '<rect x="28" y="8" width="46" height="50" fill="none" stroke="currentColor" stroke-width="3"/><path d="M36 20 H66 M36 30 H66 M36 40 H54" stroke="currentColor" stroke-width="3"/><path d="M82 52 L104 22 L96 16 L74 46 L72 56 Z" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'VII(A) Conduct', 'Exam and program'],
      ['s7-title', '<rect x="16" y="14" width="88" height="38" fill="none" stroke="currentColor" stroke-width="3"/><path d="M26 28 H62" stroke="currentColor" stroke-width="4"/><path d="M26 40 H50" stroke="currentColor" stroke-width="3"/><path d="M72 28 H94" stroke="var(--hero-accent)" stroke-width="6"/>', 'VII(B) Reference', 'What may be on the card?'],
      ['s7-cases', '<path d="M12 14 H60 M12 26 H52 M12 38 H56 M12 50 H44" stroke="currentColor" stroke-width="4"/><path d="M74 32 L86 44 L108 18" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Cases', 'Where is the line?'],
    ],
    secs: [
      ['s7-theory', 'Theory', 'Theory: the title is common property', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Candidate</b><p>Registered in the CFA Program, and enrolled for the next exam or waiting for a result.</p></div>
<div><b>Member</b><p>Admitted member of CFA Institute, pays the fee and makes a yearly statement.</p></div>
<div><b>Charterholder</b><p>Has been awarded the CFA charter.</p></div>
<div><b>Professional Conduct Statement</b><p>Yearly declaration on ethical matters.</p></div>
<div><b>Confidential program information</b><p>Everything about the exam that CFA Institute has not published.</p></div>
<div><b>Trademark</b><p>Protected name: CFA and Chartered Financial Analyst.</p></div>
<div><b>Volunteer</b><p>Question writer, grader, committee member.</p></div>
<div><b>Signal</b><p>Visible mark from which others infer an invisible quality.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1973 the economist <b>Michael Spence</b> asked why employers pay more for a diploma even if one does not use anything of what was learnt there. His answer: because it was <b>difficult</b> to obtain, and more difficult for the less able. The diploma is a signal. He received a Nobel Prize for it in 2001. It follows at once why cheating is destructive: if everyone can get a signal, it no longer says anything. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: whoever cheats takes from everyone</h3>
<viz bayes>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Confidential lasts until CFA Institute publishes it.</b> Official practice questions may be discussed within their terms.</p>
<p><b>2. “At the first attempt” may be a fact in a CV,</b> without drawing a conclusion from it.</p>
<p><b>3. The Standard does not protect the organisation from opinions.</b> The program, the fee and the curriculum may be criticised.</p>
<p><b>4. What others write about us is also our responsibility,</b> if we know about it.</p>
</div>`],
      ['s7-exam', 'VII(A) Conduct', 'VII(A) Conduct as participants in CFA Institute programs', T`
<div class="compare">
<div><h4>Forbidden</h4><p>Cheating and helping others to cheat; breaking the rules of the exam room (also writing after time); revealing exam content: question, <b>topic, emphasis, formula</b>, and also what did <i>not</i> appear; misusing the relationship for business; false data in the yearly statement or on training.</p></div>
<div><h4>Free</h4><p>Opinion on the program, criticism of CFA Institute, sharing general learning experience, discussing the public curriculum.</p></div>
</div>
<viz say>
<p><b>Volunteers:</b> question writers and graders see confidential material. Using it at an exam-prep company is a violation even if the text of the question is not revealed.</p>`],
      ['s7-title', 'VII(B) Reference', 'VII(B) Reference to CFA Institute, the designation, and the Program', T`
<table class="t"><tr><th>Status</th><th>May be said</th><th>May not be said</th></tr>
<tr><td><b>Candidate</b></td><td>“CFA Level II candidate”, if registered</td><td>“CFA II”, “CFA (expected 2028)”</td></tr>
<tr><td><b>Passed a level</b></td><td>“I passed Level I in 2026”</td><td>“partial CFA designation”</td></tr>
<tr><td><b>Active charterholder</b></td><td>“Eva Nagy, CFA”</td><td>the title as evidence of better performance</td></tr></table>
<p>For active use the yearly <b>fee</b> and the yearly <b>statement</b> are needed. If either is missing, the right is <b>suspended</b> until it is settled, but does not cease for ever.</p>
<viz card>
<table class="t"><tr><th>Sentence</th><th>Judgement</th></tr>
<tr><td>“Completing the CFA Program is one of the hardest tests of the profession.”</td><td>opinion, acceptable if it appears as one</td></tr>
<tr><td>“Since I passed all three at the first attempt, my analysis is more accurate.”</td><td>violation</td></tr></table>`],
      ['s7-cases', 'Cases', 'Cases', T`
<viz cases>
<div class="box key"><p>Two questions decide nearly all of them. <b>Exam:</b> would a later candidate know more about the actual exam because of the sentence? <b>Title:</b> does the sentence promise more than what the title certifies?</p></div>`],
      ['s7-prac', 'In practice', 'How is it done in practice? A review by compliance', T`
<ol class="steps">
<li><b>January</b><span class="who">compliance</span><p>Asks for the list of those using the letters CFA: 23 people.</p></li>
<li><b>Check</b><p>In the public member directory of CFA Institute 21 are active. One has not paid, one passed Level III but is still waiting for the required work experience.</p></li>
<li><b>Two letters</b><p>“Please remove it from your card and signature until it is settled.”</p></li>
<li><b>Website</b><p>The sentence “guarantee of the best returns: our CFA team” is replaced with “seven members of our team hold the CFA charter”.</p></li>
<li><b>Interns</b><p>Short training before the August exam: what may be said afterwards in the kitchen.</p></li>
<li><b>February</b><p>The fee has been paid, the letters may return.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { bayes: vizBayes, say: vizSay, card: vizCard, cases: vizCases },
    qa: [
      ['May a candidate share which topics appeared, if they do not quote a question?', 'No. The Standard also covers topics and emphasis, because these would give later candidates an advantage, and harm those who prepared fairly. What did not appear is confidential as well. But they may talk freely about the public topic weights and the curriculum, since those are available to everyone.', ['topics, emphasis too', 'what did not appear', 'public material is free']],
      ['Why is there no “partial” CFA designation?', 'The charter certifies the whole: three exams, work experience, membership and commitment to the Code. A single exam proves only that somebody passed that exam. The expression “CFA Level II” after a name would suggest a title that does not exist. The passed exam may be stated as a fact in a sentence.', ['the whole is certified', 'no existing title', 'fact in a sentence']],
      ['What happens if a charterholder does not pay the membership fee?', 'The right to use the designation is suspended as long as the fee and the yearly statement are missing. During this time they may not write it after their name, and have to see to removing it where it appears. After settling it, the right is restored; the charter itself has not been lost.', ['suspended', 'remove it', 'restored']],
      ['May CFA Institute be criticised?', 'Yes. The Standard forbids conduct that compromises the reputation or integrity of the program, such as cheating or revealing the content, but not expressing an opinion. Fees, curriculum and organisation may be criticised publicly, provided that no confidential information or false statement is used.', ['opinion is free', 'cheating, leaks are not', 'no false statements']],
      ['How does cheating harm those who did not cheat?', 'The title is a signal, from which employers infer knowledge. If the unprepared also get through, the proportion of the really prepared among holders falls, therefore the title says less about everyone. With Bayes’ rule: from 84% it falls to 52%, if instead of 10% half of the unprepared pass. The honest ones pay for this.', ['signal', 'Bayes’ rule', 'cost borne by the honest']],
    ],
    probs: [
      ['Value of the signal', '40% of candidates are prepared, 80% of them pass; of the unprepared 10%. What part of those who passed is prepared? And if half of the unprepared pass because of leaked questions?', [
        ['Honest exam', T`$$\frac{0.32}{0.32 + 0.06} = 84\%$$`],
        ['With leaks', T`$$\frac{0.32}{0.32 + 0.30} = 52\%$$ Hardly better than a coin toss.`]]],
      ['Business card', 'Peter passed Level II in 2026, and has registered for Level III. Which may he use: a) “Peter Kiss, CFA Level III candidate”; b) “Peter Kiss, CFA II”; c) “Peter Kiss, CFA candidate (expected 2027)”?', [
        ['a)', 'Allowed: registered.'],
        ['b)', 'Not allowed: partial designation.'],
        ['c)', 'Not allowed because of the expected date of the designation.']]],
      ['The forum', 'On a forum somebody writes: “The four formulas that were needed: …” Others thank them. Who has violated what?', [
        ['The writer', 'VII(A): revealed content.'],
        ['Those who thank them', 'If they are candidates and use it: VII(A) too.'],
        ['The operator, if a member', 'Has to delete it; deliberately keeping it is participation.']]],
      ['Advertisement', '“All our advisers are CFA charterholders, so we beat the market.” The first half is true.', [
        ['VII(B)', 'Links the designation with superior performance.'],
        ['I(C)', 'Implicit guarantee.'],
        ['Corrected', '“All our advisers hold the CFA charter.”']]],
    ],
    mcq: [
      ['Which one is right?', ['“Paul Kiss, CFA candidate (expected: 2027)”', '“Level III candidate” (registered)', '“Paul Kiss, CFA III”'], 1, 'A registered candidate may state the level as a fact. An expected date of award or a title derived from passed exams suggests something that does not exist.'],
      ['A member has not paid the fee. The title:', ['is lost for ever', 'may not be used until it is settled', 'may be used further'], 1, 'Without the fee the membership is suspended, and with it the right to use the designation. It revives as soon as the obligations are settled.'],
      ['Publicly criticising the curriculum is:', ['a violation', 'not a violation', 'subject to permission'], 1, 'Members may disagree with CFA Institute, its policies or the programme. Only conduct that damages the integrity of the programme is prohibited.'],
      ['“There was no question on options.” After the exam this is:', ['a violation', 'free', 'free only orally'], 0, 'It also counts as confidential which topics did or did not appear in the exam, regardless of whether it is written or spoken.'],
      ['Who is a candidate?', ['who has bought the books', 'who is registered for the exam', 'who has passed Level I at any time'], 1, 'Candidate status exists only while one is registered for an upcoming exam. Buying books or having passed earlier exams does not create it.'],
      ['A grader uses what they saw at a prep company, without quoting. This is:', ['allowed', 'a violation', 'allowed after a year'], 1, 'Graders have signed a confidentiality agreement. Using the knowledge gives some candidates an unfair advantage even if nothing is quoted.'],
      ['“I passed all three exams at the first attempt.” True. This is:', ['allowed', 'a violation', 'allowed only for members'], 0, 'A fact without a conclusion.'],
      ['What is needed for active use of the designation?', ['only the charter', 'fee and yearly statement', 'an exam every five years'], 1, 'The charter holder must pay the annual dues and submit the yearly professional conduct statement. No repeated exam is required.'],
      ['Writing for half a minute after time is called:', ['does not matter', 'violates VII(A)', 'violates V(C)'], 1, 'Continuing to write after time is called gives an advantage over others and breaks the exam rules, which Standard VII(A) protects.'],
      ['Sharing the official published practice question is:', ['a violation of confidentiality', 'not confidential, terms of use apply', 'forbidden for members'], 1, 'Published practice questions are not secret exam content. However, copying them may be limited by copyright and terms of use.'],
      ['“Thanks to my CFA charter my forecasts are more accurate.”', ['fact', 'violation of VII(B)', 'violation of III(B)'], 1, 'The designation shows that a person has passed the programme, not that their forecasts are better. Promising superior results exaggerates its meaning.'],
      ['The more unprepared people pass, the title as a signal is:', ['more valuable', 'less valuable', 'unchanged'], 1, 'A signal is informative only if it is hard to obtain without the ability it stands for. This is why cheating harms all holders.'],
    ],
    sum: {
      formTitle: 'Which rule when?',
      formHead: ['Question', 'Answer', 'Rule'],
      formulas: [['Does it reveal anything of the exam?', 'Do not say it', 'VII(A)'], ['Is it an opinion on the program?', 'Free', 'VII(A)'], ['Not yet a charterholder?', 'State the passed exam as a fact', 'VII(B)'], ['Fee or statement missing?', 'Remove the letters for the time being', 'VII(B)'], ['Does it promise better results?', 'Rewrite it', 'VII(B)']],
      mistakes: [['I did not quote a question, only a topic.', 'Also confidential.'], ['CFA II after the name.', 'There is no partial title.'], ['Once passed = candidate for ever.', 'Only if registered.'], ['Criticism is forbidden.', 'It is free.']],
      terms: [['candidate', 'registered for the next exam'], ['charterholder', 'has been awarded the charter'], ['Professional Conduct Statement', 'yearly ethical declaration'], ['exam confidentiality', 'questions, topics, emphasis, omissions'], ['signal', 'visible mark of invisible quality']],
      goals: [['Applying the Standard to cases', '<a href="#s7-cases">Part 3</a>, P2–P4'], ['Recommending procedures', '<a href="#s7-prac">In practice</a>'], ['Complying and violating conduct', '<a href="#s7-exam">Part 1</a>, <a href="#s7-title">Part 2</a>, T1–T5']],
      note: '<b>Which year is your exam?</b> A separate module from <b>2027</b>, at all levels. The 2026 counterpart: <a href="#/cfa1eth/guide2">Guidance for Standards IV to VII</a>. The exact form of using the name is regulated by the separate trademark guide of CFA Institute. All cases are our own; the judgements follow the public handbook.',
    },
    defs: {},
    symbols: [],
    terms: [['mock exam', 'Practice exam imitating the real one.'], ['work experience', 'Relevant professional practice required for the charter.'], ['grader', 'Person marking written answers.'], ['member directory', 'Public list of members of CFA Institute.'], ['Bayes’ rule', 'How a probability changes after new information.']],
  });
})();
