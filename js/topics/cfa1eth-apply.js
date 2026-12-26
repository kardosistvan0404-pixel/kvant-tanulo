/* CFA Level I · Ethical and Professional Standards · Reading 93: Ethics Application
   Follows the objectives of the 2026 reading. All cases and questions are original. */
(function () {
  const T = String.raw;
  const { slider, frame, explain, caseLab, table, bars, p0, n0, C1, C2, C3, C4, MUTED } = KT.tools;

  function vizRead(root) {
    const f = frame(root, 'Reading a case in five steps', 'The case: Theo Brandt, CFA, manages the pension fund of a bus company. A broker, who is a friend, offers cheap concert tickets every month if Theo trades with them. Commissions are 30% above the market. Theo accepts, and tells nobody.');
    const S = [
      ['Who is the actor, in what role?', 'Theo, portfolio manager of a pension fund, charterholder.', 'So the Standards bind him, and he has a duty of loyalty.'],
      ['What did he do, or fail to do?', 'Accepts a benefit. Trades at a high commission. Does not tell anybody.', 'Three facts, three possible violations.'],
      ['To whom does he owe a duty?', 'To the drivers and pensioners: they are the beneficiaries. Also to his employer.', 'Not to the management of the bus company, and not to his friend.'],
      ['Which rule fits most directly?', 'III(A): commission belongs to the clients, best execution is missing.', 'I(B) also applies: the tickets influence his choice. And VI(A): undisclosed conflict.'],
      ['Violation or not? What should he have done?', 'Violation. He should have refused the tickets, and chosen a broker on price and quality.', 'Disclosure alone would not have been enough: clients would still pay 30% more.'],
    ];
    const s = slider(f.ctr, { label: 'Step', min: 1, max: 5, step: 1, value: 1, format: v => `${v} / 5` }, upd);
    function upd() {
      f.plot.innerHTML = table(['Step', 'Question', 'In this case'], S.slice(0, s.value).map((x, i) => [i + 1, x[0], x[1]]), [s.value - 1]);
      f.out.innerHTML = `<span>${S[s.value - 1][2]}</span>`;
      explain(f.calc, [
        ['First only collect facts, do not judge yet. The most common mistake is to jump to a conclusion after the first suspicious word.', null],
        ['Then look for the duty: market, client, employer. This leads to the right group of Standards.', null],
        ['In the end ask: what should have been done? Exam questions often ask this, and not the name of the rule.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'How much is ethics worth on the exam?', 'Level I: 180 questions, 270 minutes in all. The weight of ethics is 15 to 20%.');
    const w = slider(f.ctr, { label: 'Weight of ethics', min: 0.15, max: 0.2, step: 0.01, value: 0.17, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Correct in ethics', min: 0.3, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Correct in the rest', min: 0.3, max: 1, step: 0.05, value: 0.65, format: p0 }, upd);
    function upd() {
      const n = Math.round(180 * w.value), c = n * a.value, d = (180 - n) * b.value, t = (c + d) / 180;
      f.plot.innerHTML = bars([{ label: 'Ethics, correct', w: c / 1.8, color: C3, text: n0(c) }, { label: 'Ethics, wrong', off: c / 1.8, w: (n - c) / 1.8, color: C2, text: n0(n - c) }, { label: 'Other topics, correct', w: d / 1.8, color: C1, text: n0(d) }, { label: 'Other topics, wrong', off: d / 1.8, w: (180 - n - d) / 1.8, color: C2, text: n0(180 - n - d) }]);
      f.out.innerHTML = `<span>Total: <b>${p0(t)}</b></span><span>Ten points better in ethics: <b>+${KT.tools.p1(w.value * 0.1)}</b></span>`;
      explain(f.calc, [
        ['Number of ethics questions:', String.raw`180\cdot ${KT.tools.F(w.value)} \approx ${n}`],
        ['Total result:', String.raw`\frac{${KT.tools.F(c, 1)} + ${KT.tools.F(d, 1)}}{180} = ${KT.tools.P(t, 0)}`],
        ['Time: a minute and a half per question. Half a minute for reading, half for deciding, half for checking the wrong options.', String.raw`\frac{270}{180} = 1.5\ \text{minutes}`],
      ]);
    }
    upd();
  }

  const O = ['Violation', 'No violation'];
  const vizA = root => caseLab(root, 'Casebook 1: ourselves, the market, the clients', 'Sixteen cases. Decide, then read the reason.', [
    ['A bank charges clients for translating documents, although the regulator refunds it. An adviser reports this. The bank corrects it only for the largest clients. The adviser goes on working with small clients in the old way.', 0, 'I(A).', 'They have to dissociate: they may not take part in overcharging.'],
    ['A long-standing client, a friend of the chairman, brings in large cash sums through several companies. The account manager finds it strange, but does not ask, because “he is a good client”.', 0, 'I(A).', 'A suspicion of money laundering has to be investigated. Good connections do not change this.'],
    ['An asset manager supports the campaign of a mayor, because the city will soon choose a manager for its pension fund.', 0, 'I(B).', 'A donation in the hope of a contract endangers independence. It may break the law as well.'],
    ['An adviser tells a client that the return of the new fund will “certainly cover” the 3% penalty of leaving the old one.', 0, 'I(C).', 'This is a hidden guarantee.'],
    ['The offer to a foundation names five analysts. By the time of the decision two have left. The firm does not mention it.', 0, 'I(C).', 'Omission may also mislead: the client is buying the team too.'],
    ['The head of a listed company posts as a joke that a buyer has been found at double the price. The price jumps.', 0, 'I(C), II(B).', 'A false statement that moves the market. “It was a joke” is not a defence.'],
    ['A manager makes up for a client’s small loss from the firm’s error account, though there was no error.', 0, 'I(D).', 'Deceit: it makes performance look better, and misuses the account.'],
    ['An analyst was arrested at a peaceful protest, and reports it in the yearly statement.', 1, 'I(D).', 'Not a professional violation, and it was properly disclosed.'],
    ['An excellent analyst becomes the head of a team of eight. They have never managed anyone, and reject the course offered.', 0, 'I(E).', 'Competence is needed for the new role too.'],
    ['On the train an analyst hears two lawyers talk about the takeover of a named listed company tomorrow. The analyst buys.', 0, 'II(A).', 'It does not matter how they learned it. Material and nonpublic.'],
    ['A company wants to be listed, for which 300 owners are needed. An adviser enters the names of 60 relatives, without their knowledge.', 0, 'II(B).', 'Misleads the market about liquidity.'],
    ['A small print clause in a contract: “the adviser is not obliged to act in the client’s interest”. The adviser is a CFA charterholder.', 0, 'III(A).', 'One cannot contract out of the Standards.'],
    ['A client makes their own decisions, the broker only executes them. The client loses money on a risky trade.', 1, 'III(A).', 'In an execution-only relationship the duty is narrower: honest and good execution, no advice.'],
    ['An adviser stays at the client’s site over the weekend, because the flight is 400 euros cheaper than the two extra nights. They charge these to the client, with documents.', 1, 'III(A).', 'It has reduced the total cost. Private sightseeing would not be chargeable.'],
    ['A firm sends a change of recommendation to all clients at the same time, then calls those who asked for an explanation.', 1, 'III(B).', 'Simultaneous information, then individual clarification: this is how it should be.'],
    ['The 10-year results of a new fund are in fact those of older separate accounts. This is not mentioned.', 0, 'III(D).', 'It gives the impression that the fund has existed for ten years.'],
  ], O);
  const vizB = root => caseLab(root, 'Casebook 2: employer, work, conflicts, program', 'Sixteen cases. Decide, then read the reason.', [
    ['An adviser copies client data to a home server to be able to work in the evening. The server is hacked.', 0, 'III(E).', 'Did not protect the data adequately. The head of compliance who made this possible may also be responsible.'],
    ['An adviser moves a client into high-tax bonds at the client’s request, without asking why.', 0, 'III(C).', 'First the circumstances have to be examined.'],
    ['In her notice period a broker tells clients that her present firm is “sinking”, and the new one is much better.', 0, 'IV(A).', 'Harms the employer while still employed.'],
    ['An adviser has complained several times that expensive own funds have to be sold. Nothing changes. They give evidence to the regulator.', 1, 'IV(A).', 'In the interest of clients, after trying the internal way, without personal gain.'],
    ['After leaving, an adviser sends thank-you cards to former clients, on the basis of a list taken along.', 0, 'IV(A).', 'The list belongs to the firm, however kind the aim.'],
    ['An analyst chooses which companies are covered. A company offers a personal bonus if it is chosen. The analyst asks for written approval from the employer before answering.', 1, 'IV(B).', 'This is the required step. (Whether the employer should approve it is another matter.)'],
    ['A manager supervises three offices, but there are no written procedures and no training.', 0, 'IV(C).', 'There was no reasonable effort. They should have declined the role.'],
    ['A new chief compliance officer may not see client letters, and may not take any measures. She accepts the title.', 0, 'IV(C).', 'She cannot fulfil the duty, so she should not have accepted it.'],
    ['An analyst builds an entire recommendation on a colleague’s report, who had not checked anything either.', 0, 'V(A).', 'Both of them. A colleague’s work can only be used if there is a reason to trust its quality.'],
    ['A rating agency changes its method. The analyst publishes the new ratings without mentioning this.', 0, 'V(B).', 'A change in the process is material to users.'],
    ['An adviser always knows what has changed in the lives of clients, but does not update the written profiles.', 0, 'V(C).', 'The records have to support the decisions. Memory is not a record.'],
    ['An adviser gets a yearly fee from an outside manager to whom client money is entrusted, and tells the clients about it in writing in advance.', 1, 'VI(A), VI(C).', 'Disclosed. Avoiding it would be even better.'],
    ['A trader enters a large block, and allocates it in the evening: the profitable part to their own account, the loss to the largest client.', 0, 'VI(B), III(B).', 'Allocation has to be decided before the trade.'],
    ['An adviser gives a fee discount to clients who recommend new ones, but tells the others nothing.', 0, 'VI(C).', 'This is a referral fee as well. New clients have to know about it.'],
    ['An exam-prep teacher asks students after the exam: “Was it difficult? Did you have enough time?”', 1, 'VII(A).', 'General impressions may be collected. Topics and questions may not.'],
    ['“All our senior colleagues are CFA charterholders.” One of them has not paid the membership fee for two years.', 0, 'VII(B).', 'The statement is false, and whoever wrote it is also responsible.'],
  ], O);

  KT.chapter({
    id: 'cfa1eth/apply',
    kicker: 'CFA Level I · Ethics · Reading 93',
    title: 'Ethics Application',
    lead: 'We know the rules, now comes life: a train, a bottle of wine, a phone call too much. There is no new theory in this reading, there are cases. We learn a method with which even an unknown case can be decided in a minute and a half, then practise it on more than thirty stories.',
    story: [
      ['ap-meth', '<path d="M12 14 H60 M12 26 H52 M12 38 H56 M12 50 H44" stroke="currentColor" stroke-width="4"/><circle cx="84" cy="30" r="16" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M95 42 L110 57" stroke="var(--hero-accent)" stroke-width="5"/>', 'Method', 'Five questions for a case'],
      ['ap-one', '<path d="M60 12 C48 6 26 6 14 12 V54 C26 48 48 48 60 54 C72 48 94 48 106 54 V12 C94 6 72 6 60 12 Z M60 12 V54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 24 L48 24 M24 34 H44" stroke="var(--hero-accent)" stroke-width="4"/>', 'Casebook 1', 'Standards I to III'],
      ['ap-two', '<path d="M60 12 C48 6 26 6 14 12 V54 C26 48 48 48 60 54 C72 48 94 48 106 54 V12 C94 6 72 6 60 12 Z M60 12 V54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M72 24 L96 24 M72 34 H92" stroke="var(--hero-accent)" stroke-width="4"/>', 'Casebook 2', 'Standards IV to VII'],
      ['ap-pair', '<circle cx="44" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="76" cy="32" r="24" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Pairs', 'What is easy to confuse'],
    ],
    secs: [
      ['ap-theory', 'Theory', 'Theory: how do we get from a rule to a decision?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Actor</b><p>Whose action we have to judge. There may be several in a case.</p></div>
<div><b>Relevant fact</b><p>Would change the judgement if it were otherwise.</p></div>
<div><b>Decoy</b><p>True, but irrelevant detail: “he is a kind man”, “the client gained”.</p></div>
<div><b>Violation</b><p>A required step is missing, or something forbidden happened.</p></div>
<div><b>Most direct rule</b><p>The one written precisely for this situation.</p></div>
<div><b>Vignette</b><p>Short story with several questions. From Level II this is the form.</p></div>
<div><b>Most appropriate action</b><p>What should be done now. Not always the strictest option.</p></div>
<div><b>Practice, policy, conduct</b><p>We may judge a habit, a written rule or an individual act.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The case method was introduced at Harvard Law School in <b>1870</b> by Christopher Langdell: students did not learn paragraphs, but had to find the principle from court decisions. The Jesuits had used <i>casuistry</i> centuries before for ethical questions: comparing a new case with clear old ones. It works in the same way here. Once you have seen thirty cases, you recognize the thirty-first. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: from fact to duty, and from duty to rule</h3>
<p>Beginners look for the rule at once: “gift, so I(B)”. It is safer to ask first who owes what to whom. The rule follows from this almost automatically.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. What is not written in the case did not happen.</b> If disclosure is not mentioned in a question where it is important, it is usually missing. But do not invent bad intentions.</p>
<p><b>2. The case is judged at the moment of the decision.</b> What turned out later does not count.</p>
<p><b>3. Every actor is judged separately.</b> The boss’s mistake does not relieve the subordinate, and vice versa.</p>
<p><b>4. Sometimes there is no violation.</b> Many questions describe correct behaviour. Suspicious circumstances are not enough.</p>
</div>`],
      ['ap-meth', 'Method', 'Method: five questions', T`
<viz read>
<ol class="steps">
<li><b>Actor and role</b><p>Member, candidate? Adviser, fund manager, supervisor, analyst? This decides which duties apply.</p></li>
<li><b>Act or omission</b><p>What did they do, and when? Before or after telling the client?</p></li>
<li><b>Duty</b><p>To the market, client, employer, profession, or the CFA program?</p></li>
<li><b>Most direct rule</b><p>If two rules fit, choose the one that was written for this.</p></li>
<li><b>Judgement and solution</b><p>Violation or not, and what would the right step have been?</p></li>
</ol>
<h3>Key words that decide</h3>
<table class="t"><tr><th>In the text</th><th>What to think of</th></tr>
<tr><td>“lavish”, “luxury”</td><td>I(B), almost certainly a violation</td></tr>
<tr><td>“guarantees”, “certainly”</td><td>I(C)</td></tr>
<tr><td>“overheard”, “in confidence”, “not yet announced”</td><td>II(A)</td></tr>
<tr><td>“oversubscribed”, “favourite clients”</td><td>III(B)</td></tr>
<tr><td>“without updating”, “did not ask”</td><td>III(C)</td></tr>
<tr><td>“if you earn more than… you will get”</td><td>IV(B)</td></tr>
<tr><td>“no procedures”, “new supervisor”</td><td>IV(C)</td></tr>
<tr><td>“for his own account first”</td><td>VI(B)</td></tr>
<tr><td>“modest”, “disclosed”, “with written consent”</td><td>often <b>no</b> violation</td></tr></table>
<viz time>`],
      ['ap-one', 'Casebook 1', 'Casebook 1: Standards I to III', T`
<p>Read the case, decide, and only then look at the answer. If you made a mistake, write down which question of the five you skipped.</p>
<viz caseA>`],
      ['ap-two', 'Casebook 2', 'Casebook 2: Standards IV to VII', T`
<viz caseB>`],
      ['ap-pair', 'Pairs', 'Rules that are easy to confuse', T`
<table class="t"><tr><th>The pair</th><th>How to tell them apart?</th></tr>
<tr><td><b>I(B)</b> gift ↔ <b>IV(B)</b> additional compensation</td><td>Endangers objectivity, or comes from past work → I(B). Competes with the employer, or depends on future results → IV(B), written consent.</td></tr>
<tr><td><b>I(B)</b> ↔ <b>VI(A)</b> conflict</td><td>Yielded to influence or accepted a benefit → I(B). An interest exists, but was not disclosed → VI(A).</td></tr>
<tr><td><b>I(C)</b> ↔ <b>V(B)</b></td><td>States something false → I(C). Tells too little about the process, costs or risks → V(B).</td></tr>
<tr><td><b>I(C)</b> ↔ <b>III(D)</b></td><td>False qualification → I(C). Embellished return → III(D).</td></tr>
<tr><td><b>I(E)</b> ↔ <b>V(A)</b></td><td>Not fit for the role → I(E). Is fit, but did not do the work → V(A).</td></tr>
<tr><td><b>III(B)</b> ↔ <b>VI(B)</b></td><td>Client against client → III(B). Client against myself → VI(B).</td></tr>
<tr><td><b>III(C)</b> ↔ <b>V(A)</b></td><td>Good product, wrong client → III(C). Product not examined → V(A).</td></tr>
<tr><td><b>III(E)</b> ↔ <b>IV(A)</b></td><td>Client’s secret → III(E). Employer’s secret → IV(A).</td></tr>
<tr><td><b>I(A)</b> ↔ <b>IV(C)</b></td><td>I take part in it → I(A). I did not prevent my subordinate → IV(C).</td></tr>
<tr><td><b>II(A)</b> ↔ <b>III(E)</b></td><td>May move the price → II(A). Private matter of the client → III(E).</td></tr></table>
<h3>Decoys that change nothing</h3>
<div class="compare">
<div><b>“The client gained by it.”</b><p>The process counts, not the result.</p></div>
<div><b>“It is customary here.”</b><p>The stricter rule applies.</p></div>
<div><b>“Meant well.”</b><p>Intent matters only for manipulation.</p></div>
<div><b>“It was a small amount.”</b><p>The size matters for a gift, but not for front-running or forgery.</p></div>
</div>`],
      ['ap-prac', 'In practice', 'How is it done in practice? One story, four violations', T`
<p>Read it, and mark every problematic sentence before going on.</p>
<div class="box"><p>Hana Novak, CFA, is an analyst at Orion Securities. Her husband owns 2% of Velo, an e-bike company. Orion is preparing the listing of Velo, and Hana has to write the study. Her boss, Martin Vogel, asks for a “friendly tone”, and promises her a bonus depending on the size of the issue. Hana writes a favourable study in two days, based mainly on the documents of the company. The risks are mentioned in one sentence on the last page. The study goes to the big institutions on Monday, and to small clients on Wednesday.</p></div>
<ol class="steps">
<li><b>Husband’s share</b><p>Undisclosed conflict of interest: <b>VI(A)</b>. The best solution would have been avoidance: another analyst should have written it.</p></li>
<li><b>Bonus and “friendly tone”</b><p>Endangers independence: <b>I(B)</b>. Applies to both Hana and Martin.</p></li>
<li><b>Two days, company documents</b><p>No independent work behind it: <b>V(A)</b>.</p></li>
<li><b>Risks on the last page</b><p>Important factor is not stressed: <b>V(B)</b>.</p></li>
<li><b>Monday and Wednesday</b><p>Unfair to small clients: <b>III(B)</b>. This is the firm’s practice. Hana is responsible for it if she knew and went on participating.</p></li>
<li><b>Martin as a supervisor</b><p>Not only failed to prevent the violation, but asked for it: <b>IV(C)</b>.</p></li>
<li><b>What should Hana have done?</b><p>On the first day: tell compliance about her husband’s share, hand over the study, reject the bonus, and note the request. If the firm does not change this practice: dissociate, <b>I(A)</b>.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { read: vizRead, time: vizTime, caseA: vizA, caseB: vizB },
    qa: [
      ['How do you decide whether an act violates the Standards?', 'I first identify the actor and their role, and what they did or failed to do. Then I look at to whom they owe a duty: market, client, employer, profession. I choose the rule that applies most directly, and compare the act with what the rule requires. Finally I say what would have been right. I do not consider the outcome, custom or good intentions, unless the rule itself speaks of intent.', ['actor and act', 'duty', 'most direct rule', 'right action']],
      ['An adviser overhears information about a takeover on a train. May they use it?', 'No. It is material, since a takeover moves the price, and nonpublic, since it has not been announced. It does not matter that they obtained it by chance, and not from an insider. They must not trade or pass it on, and it is advisable to inform compliance. If they had only learned things that are not material, these could be part of a mosaic.', ['material', 'nonpublic', 'source does not matter', 'inform compliance']],
      ['When does reporting an employer not violate loyalty?', 'If the aim is to protect clients or the integrity of the market, and not personal gain or revenge. Clients and the market come before the employer. It is advisable to try internal channels first, to document the facts, to take only what is necessary, and to ask for legal advice. Breaking confidentiality without these may be a violation.', ['clients and market first', 'no personal gain', 'internal channels', 'documentation']],
      ['Can a client contractually release an adviser from the Standards?', 'No. Members and candidates are personally bound by the Standards, and cannot opt out of them by a contract clause. The content of the relationship does matter: in an execution-only relationship there is no advisory duty, so suitability does not have to be examined in the same way. But honesty, fair execution and confidentiality apply there as well.', ['personal obligation', 'no opting out', 'scope of service', 'minimum duties']],
      ['Give an example in which two actors violate different rules in the same case.', 'An adviser copies client data to a private server, which is hacked. The adviser violates the duty of confidentiality. The head of compliance, who did not prevent mass downloads and did not train staff, may have failed in the responsibilities of supervisors. Every actor has to be judged separately, on the basis of their own role.', ['separate judgement', 'III(E)', 'IV(C)', 'role']],
    ],
    probs: [
      ['The helpful brother', 'Ravi Menon, CFA, analyses sports equipment companies. His brother has a shop, and says that a new running shoe “is selling like crazy”. Ravi tries it, likes it, and issues a “buy” recommendation the next day. Is there a violation?', [
        ['Inside information?', 'The sales of one shop are not material for a large company, and it does not come from the company. II(A) is not violated.'],
        ['Reasonable basis?', 'One shop and one pair of shoes are not enough. Margin, competitors, valuation are missing. <b>V(A) is violated.</b>'],
        ['What would have been right?', 'Take it as a starting idea, and then do the usual research.']]],
      ['Tax investigation', 'Clara Hughes manages the wealth of a businessman. He tells her that he is being investigated for tax evasion. Clara warns a banker friend not to take the man’s company public. Is it a violation?', [
        ['Is it confidential?', 'Yes, information about a client.'],
        ['Is there an exception?', 'It concerns illegal activity, but this exception serves authorities and what the law prescribes, not a friend. An investigation is not yet proof either.'],
        ['Decision', '<b>III(E) is violated.</b> She should have consulted compliance or a lawyer.']]],
      ['Board seat', 'Jonas Berg, CFA, is an outside director of a company. He learns that the company has paid bribes. The lawyer confirms that it was illegal. He proposes at the board meeting that it should be disclosed, and the board votes it down. What should he do?', [
        ['What has he already done?', 'Clarified the facts, asked for legal advice, tried to stop it from inside.'],
        ['What remains?', 'Dissociation: <b>resign from the board</b>, and clarify with a lawyer whether he has to report it.'],
        ['Why is a letter not enough?', 'He would remain a member of the body that conceals a violation. I(A) requires dissociation.']]],
      ['Two brothers, one portfolio', 'Mei Lin manages a rich client’s portfolio. The client’s brother also becomes a client. They have a similar life and age, so Mei builds the same portfolio for him. A violation?', [
        ['What is missing?', 'She did not ask about the goals, constraints and experience of the new client.'],
        ['Rule', '<b>III(C)</b>. The similarity is only a guess. One of them may have debts or a sick child.'],
        ['And if it turns out to suit him?', 'It is still a violation: the inquiry was missing.']]],
    ],
    mcq: [
      ['What should be done first with a case?', ['Look for the matching rule', 'Identify the actor, the act and the duty', 'Look at how it ended'], 1, 'The rule follows from the duty.'],
      ['“Our model has beaten the index by 2 to 4% for three years, so it will do so in future too.” This is:', ['permitted, because the past data are true', 'a violation: suggests a guaranteed return', 'permitted if it is in small print'], 1, 'Past results are not a promise.'],
      ['A hedge fund buys a large amount of a share it finds cheap, and writes put options on it. Clients know the general strategy. This is:', ['manipulation', 'no violation', 'a violation, because every trade has to be announced'], 1, 'No intent to mislead, and the strategy is known.'],
      ['An analyst learns about an unpublished product in a closed chat group. They may:', ['trade in other countries', 'not trade anywhere', 'trade, because the chat made it public'], 1, 'Material and nonpublic, regardless of country.'],
      ['The firm’s compliance procedures exist, but nobody follows them. The research director’s best step after repeated warnings:', ['write another memo', 'decline supervisory responsibility in writing until it is remedied', 'resign immediately'], 1, 'The required step of IV(C).'],
      ['An analyst recreates a model from memory at a new employer, with new documentation. This is:', ['no violation', 'a violation, because the idea belongs to the old employer', 'allowed only after a year'], 0, 'Knowledge may be taken along, files may not.'],
      ['A firm gets clients from a broker, and gives it trades in exchange. It tells clients about it in writing at the start. This is:', ['no violation, as it was disclosed', 'always a violation', 'a violation of confidentiality'], 0, 'VI(C) requires disclosure. The quality of execution still has to be watched.'],
      ['After the exam: “There was only one question on dividend discount models.” This is:', ['no violation, as it does not quote the question', 'a violation, it reveals the content of the exam', 'a violation only for members'], 1, 'Topics and emphasis are confidential.'],
      ['A supervisor learns of a violation, and warns the employee. Is it enough?', ['Yes, if the employee promises to stop', 'No, an investigation and restriction are needed', 'Yes, if it is written down'], 1, 'Prompt and thorough investigation.'],
      ['A client brings an unsuitable idea. First step:', ['execute it, it is the client’s money', 'discuss why it does not fit the IPS', 'end the relationship'], 1, 'III(C).'],
      ['A manager sells their own share while clients are buying, because they are buying a flat. They have approval. This is:', ['no violation', 'a violation, because it is contrary to the clients', 'a violation, because employees may not trade'], 0, 'If clients are not put at a disadvantage.'],
      ['Which reason may matter in the judgement?', ['The client gained by it', 'It is customary in the industry', 'In case of a price-moving trade: whether there was intent to mislead'], 2, 'For manipulation intent is part of the rule.'],
    ],
    sum: {
      formTitle: 'Most appropriate action', formHead: ['Situation', 'What to do?', 'Not enough'],
      formulas: [['violation by a colleague continues', 'dissociate', 'having spoken up once'], ['inside information received', 'do not trade, compliance', 'waiting a day'], ['unsuitable request', 'discuss, IPS, separate account', '“it is the client’s responsibility”'], ['conditional bonus', 'written consent in advance', 'disclosure afterwards'], ['inadequate compliance system', 'decline supervision in writing', 'internal memo only'], ['own interest', 'avoid, or disclose specifically', 'general phrases']],
      mistakes: [['Finding a violation everywhere.', 'Correct behaviour is often described.'], ['Judging by the outcome.', 'The moment of the decision counts.'], ['Choosing the strictest-sounding answer.', 'The most appropriate step is asked for, not always resignation.'], ['Overlooking a second actor.', 'Judge everyone separately.']],
      terms: [['decoy', 'true but irrelevant detail'], ['most direct rule', 'the one written for the situation'], ['vignette', 'case with several questions'], ['execution-only', 'the broker does not advise, only executes'], ['dissociate', 'clearly stop taking part']],
      goals: [['Evaluate practices, policies and conduct', '<a href="#ap-meth">Part 1</a>, <a href="#ap-one">Part 2</a>, <a href="#ap-two">Part 3</a>'], ['Explain why they do or do not violate the Code and Standards', '<a href="#ap-pair">Part 4</a>, <a href="#ap-prac">Part 5</a>, T1–T5, P1–P4']],
      note: '<b>Which year is your exam?</b> Ethics application is on the exam in both 2026 and 2027, at all three levels. The cases differ by level.',
    },
    defs: {},
    symbols: [],
    terms: [['money laundering', 'Making illegally obtained money look legal.'], ['put options', 'Right of the buyer to sell at a fixed price; the writer has to buy.'], ['execution-only', 'The broker does not advise, only executes the order.'], ['error account', 'The firm’s account for correcting trading mistakes.'], ['takeover', 'Buying the majority of a company.']],
  });
})();
