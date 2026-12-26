/* CFA Level III · Ethical and Professional Standards · Application of the Code and Standards: Level III
   All cases and questions are original. */
(function () {
  const T = String.raw;
  const { slider, frame, explain, caseLab, table, bars, F, P, p0, p1, n0, n1, C1, C2, C3, C4, MUTED } = KT.tools;

  function vizAns(root) {
    const f = frame(root, 'Building an answer, sentence by sentence', 'Question: “Determine whether Ilse Vantongeren violates the Standards. Justify your response. (4 points)” The case: she manages a pension fund, and buys units of a property fund for it, whose board pays her a fee. She told her employer, but not the client.');
    const S = [
      ['Conflicts of interest are a very important topic in the investment profession.', 0, 'General sentence: costs time, brings no point.'],
      ['Yes, she violates the Standards.', 1, 'The decision, in the first sentence. This is what was asked.'],
      ['Standard VI(A), Disclosure of Conflicts.', 1, 'The name is enough; the number is safer together with it.'],
      ['She receives a fee from the board of a fund which she buys for the client, and this could influence her judgment.', 1, 'The fact of the case, tied to the rule. The most often missing part.'],
      ['The employer’s knowledge is not enough: the client must also be told, prominently, before the purchase.', 1, 'Why what she did does not solve it, and what she should have done.'],
      ['She may also violate suitability, fair dealing, misconduct, and the law on bribery.', 0, 'Firing in all directions: no fact supports them. A wrong claim may even weaken the answer.'],
    ];
    const s = slider(f.ctr, { label: 'Sentences written', min: 1, max: 6, step: 1, value: 1, format: v => `${v} / 6` }, upd);
    function upd() {
      const pt = S.slice(0, s.value).reduce((a, x) => a + x[1], 0);
      f.plot.innerHTML = table(['Sentence', 'Point', 'Remark'], S.slice(0, s.value).map(x => [x[0], x[1] ? `<b style="color:${C3}">+1</b>` : `<span style="color:${C2}">0</span>`, x[2]]), [s.value - 1]);
      f.out.innerHTML = `<span>Points: <b>${pt} of 4</b></span><span>Four good sentences are the whole answer.</span>`;
      explain(f.calc, [
        ['Skeleton: decision, Standard, fact, remedy.', null],
        ['The first and the last sentence here bring nothing. They cost about a minute together.', null],
        ['The division of points is our illustration; in the exam the weight is given at the question.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'How long should the answer be?', 'Level III: 264 minutes for 22 cases, half item sets, half written ones.');
    const r = slider(f.ctr, { label: 'Reading the case, minutes', min: 2, max: 6, step: 0.5, value: 3.5, format: n1 }, upd);
    const k = slider(f.ctr, { label: 'Words typed a minute', min: 15, max: 60, step: 5, value: 30, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Parts of the question', min: 2, max: 5, step: 1, value: 3, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Share of thinking in the remaining time', min: 0.2, max: 0.8, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const t = 12 - r.value, w = t * (1 - h.value) * k.value / q.value;
      f.plot.innerHTML = bars([{ label: 'Reading', w: r.value / 12 * 100, color: C1, text: `${n1(r.value)} min` }, { label: 'Thinking', off: r.value / 12 * 100, w: t * h.value / 12 * 100, color: C4, text: `${n1(t * h.value)} min` }, { label: 'Writing', off: (r.value + t * h.value) / 12 * 100, w: t * (1 - h.value) / 12 * 100, color: C3, text: `${n1(t * (1 - h.value))} min` }]);
      f.out.innerHTML = `<span>Room for one part: <b>${n0(w)} words</b></span><span>That is <b>${n0(w / 14)} short sentences</b></span>`;
      explain(f.calc, [
        ['Time for one case:', T`264/22 = 12\ \text{minutes}`],
        ['For writing:', T`(12 - ${F(r.value, 1)})\cdot(1 - ${F(h.value, 2)}) = ${F(t * (1 - h.value), 1)}\ \text{minutes}`],
        ['Words for one part:', T`\frac{${F(t * (1 - h.value), 1)}\cdot ${k.value}}{${q.value}} = ${F(w, 0)}`],
        ['Bullet points are fully accepted. Nobody gives points for style.', null],
      ]);
    }
    upd();
  }

  const V = ['Violation', 'No violation'];
  const vizPm = root => caseLab(root, 'Portfolio managers and institutions', 'Decide, then read the reason.', [
    ['A sovereign fund’s director chooses between two projects on the minister’s wish, and records in the minutes that there was political pressure.', 0, 'I(B), V(A).', 'Disclosure does not replace independent analysis.'],
    ['The fund’s mandate is development and return together; the prospectus for foreign investors mentions only return.', 0, 'V(B), I(C).', 'An essential feature of the strategy is missing.'],
    ['The same data package is given to every interested investor who asks.', 1, 'III(B).', 'Equal treatment.'],
    ['A manager chooses a sub-adviser with good local contacts, and does not check what the “facilitation fees” are.', 0, 'V(A), I(A).', 'Sub-advisers need the same diligence; the fees may be bribes.'],
    ['For the pension plan of a company he votes against the takeover bid that is 40% higher, because the management of the company would lose its job.', 0, 'III(A).', 'The client is the beneficiaries, not the management.'],
    ['An index fund manager buys shares of a tobacco company because it is in the index, though many investors dislike it.', 1, 'III(C).', 'The mandate is the index, and it is known to investors.'],
    ['The manager of a bond fund puts 6% in shares “temporarily”; the prospectus does not allow this.', 0, 'III(C).', 'Outside the mandate, even if it brings gains.'],
    ['Two strategies trade opposite ways in the same share: a value fund buys, a momentum fund sells.', 1, 'III(B).', 'Different mandates, own reasons.'],
    ['He changes the risk model and informs clients eleven months later, in the yearly report.', 0, 'V(B).', 'Significant changes must be communicated promptly.'],
    ['Manager of a hedge fund values an illiquid position himself, higher than two outside bids, just before the performance fee is calculated.', 0, 'III(A), III(D), VI(A).', 'Misleading value and own interest.'],
  ], V);

  const vizPw = root => caseLab(root, 'Private clients', '', [
    ['A referred couple: “both 61, retired, 7 million”. The adviser proposes a balanced portfolio on this basis.', 0, 'III(C).', 'Without goals, risk tolerance, constraints there is no suitability.'],
    ['The adviser signs a form for the client, who agreed on the phone.', 0, 'I(D), III(A).', 'Even with consent: a false signature.'],
    ['The husband asks for a transfer from his wife’s account; she is ill in hospital. The adviser does it, as he knows both.', 0, 'III(A), III(E).', 'Without authorisation nobody can dispose of it.'],
    ['At the client’s death the adviser discusses the accounts with the lawyer named as executor, after seeing the documents.', 1, 'III(E).', 'The authorised person has the right to information.'],
    ['Post to friends: “I have just won the Oyelaran family as clients!”', 0, 'III(E).', 'Even the fact of the relationship is confidential.'],
    ['For more expensive service quick calls are available; the service levels are on the website.', 1, 'III(B).', 'Disclosed and open to all.'],
    ['Research tells colleagues at the wealth desk about a change of rating 45 minutes before publication; they trade for their clients.', 0, 'III(B).', 'Some clients gain before others.'],
    ['An adviser who changed firm gets a bonus after each client who follows, and does not mention this.', 0, 'VI(A).', 'Clients need to know why they are encouraged to move.'],
    ['After leaving, he calls former clients whose names he remembers; there is no contractual ban.', 1, 'IV(A).', 'Memory and public sources may be used.'],
    ['Children of an 84-year-old client ask the adviser to “protect” their mother from her new partner. He speaks with her alone, and records it.', 1, 'III(A), III(E).', 'The client’s own interest and will comes first.'],
  ], V);

  const vizBank = root => caseLab(root, 'Research, issues, titles', '', [
    ['The analyst’s bonus is 0.1% of the amount of the issues in which they participate.', 0, 'I(B).', 'Pay may not be linked to single banking deals.'],
    ['The report does not mention that the analyst’s firm is owned by the parent of the company covered.', 0, 'VI(A).', 'It is not enough that it is in another document.'],
    ['Shares of a hot issue go to those who promise to buy more on the first day.', 0, 'II(B), III(B).', 'Tie-in agreement: artificial demand.'],
    ['New issue shares are distributed pro rata among all suitable clients who asked for them.', 1, 'III(B).', ''],
    ['“CFA, expected 2028” on a business card.', 0, 'VII(B).', 'There is no partial or future title.'],
    ['She stopped paying the membership fee, but keeps the letters after her name.', 0, 'VII(B).', 'It is not a degree: membership is needed.'],
    ['A teacher asks students after the exam which topics were the hardest, and builds the new course on it.', 0, 'VII(A).', 'Asking for exam information also counts.'],
    ['A supervisor finds a colleague’s false claim about the team’s titles, and corrects it to the client in writing the same day.', 1, 'I(A).', 'Dissociated and corrected.'],
  ], V);

  const vizAct = root => caseLab(root, 'What should be recommended?', '“Recommend one action” questions: choose the one that really solves it.', [
    ['A manager and the firm’s own account often trade the same day in small shares.', 1, 'VI(B).', '', ['Yearly training', 'Blackout period and prior approval of own trades', 'Longer report to clients']],
    ['Performance of closed accounts is missing from the brochure.', 0, 'III(D).', '', ['Include them until closing, or follow GIPS', 'Write it in small print', 'Remove the brochure’s date']],
    ['Bankers and research sit together, and share files.', 2, 'II(A).', '', ['Ask them to be careful', 'Weekly meeting', 'Information barrier, restricted list, separate systems']],
    ['The compliance officer reports to the head of trading.', 1, 'IV(C).', '', ['Better pay', 'Independent reporting line to the chief executive or the board', 'A new title']],
    ['Trades of partly filled orders are allocated at the end of the day.', 0, 'III(B).', '', ['Allocate before the trade; pro rata at average price', 'Random choice by the trader', 'Always give it to the smallest client']],
  ], ['', '', '']);

  KT.chapter({
    id: 'cfa3eth/apply', level: 'III',
    kicker: 'CFA Level III · Ethical and Professional Standards',
    title: 'Application of the Code and Standards: Level III',
    lead: 'The Standards are the same for the third time. What is new is that nobody offers options any more: the decision, the reason and the remedy have to be written down, in four good sentences. This chapter practises exactly this, with the cases of portfolio managers and private clients.',
    story: [
      ['ap-write', '<rect x="22" y="8" width="60" height="48" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M32 20 H70 M32 30 H70 M32 40 H54" stroke="currentColor" stroke-width="3"/><path d="M72 54 L98 22 L106 28 L80 58 L70 60 Z" fill="var(--hero-accent)"/>', 'Written answer', 'Decision, rule, fact, remedy'],
      ['ap-inst', '<path d="M20 54 V28 L60 10 L100 28 V54 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M38 54 V34 M60 54 V34 M82 54 V34" stroke="var(--hero-accent)" stroke-width="6"/>', 'Institutions', 'Funds, sub-advisers, voting'],
      ['ap-priv', '<circle cx="42" cy="20" r="9" fill="currentColor"/><circle cx="78" cy="20" r="9" fill="currentColor"/><path d="M26 54 C26 36 58 36 58 54 M62 54 C62 36 94 36 94 54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M52 40 H68" stroke="var(--hero-accent)" stroke-width="6"/>', 'Private clients', 'Suitability, authority, secrecy'],
      ['ap-full', '<rect x="16" y="10" width="26" height="42" fill="currentColor" opacity=".5"/><rect x="48" y="10" width="26" height="42" fill="currentColor" opacity=".7"/><rect x="80" y="10" width="26" height="42" fill="var(--hero-accent)"/>', 'Full cases', 'Three, with model answers'],
    ],
    secs: [
      ['ap-theory', 'Theory', 'Theory: what is new at Level III?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Constructed response</b><p>Written answer to a case, in several parts.</p></div>
<div><b>Command word</b><p>Determine, justify, recommend, discuss: they say what to write.</p></div>
<div><b>Beneficial owner</b><p>In whose interest assets are managed; not always who signs.</p></div>
<div><b>Mandate</b><p>What the client entrusted: goal, limits, benchmark.</p></div>
<div><b>Dissociation</b><p>Leaving an illegal or unethical activity, in a provable way.</p></div>
<div><b>Tie-in agreement</b><p>Issue shares in return for later purchases. Forbidden.</p></div>
<div><b>Information barrier</b><p>Separation of departments with inside information.</p></div>
<div><b>Prior approval</b><p>Permission before an own trade.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The case of the Malaysian development fund <b>1MDB</b> shows how large the damage can be when several people are silent at the same time. From 2009 billions were taken out of a state fund whose purpose was development. Banks, lawyers and auditors saw details that did not fit, and most of them were satisfied with a signature. In 2020 the bank arranging its bonds agreed to pay almost three billion dollars in penalties. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Every good written answer has four elements: <b>decision, Standard, fact from the case, remedy</b>. It is usually the third one that is missing: candidates explain the rule, but do not say which sentence of the case breaks it.</p>
<table class="t"><tr><th>Command word</th><th>What has to be written?</th></tr>
<tr><td>Determine whether…</td><td>yes or no; one word is enough</td></tr>
<tr><td>Justify</td><td>rule + fact</td></tr>
<tr><td>Identify</td><td>short list, exactly as many as asked</td></tr>
<tr><td>Recommend</td><td>one feasible action</td></tr>
<tr><td>Discuss</td><td>reason and consequence, usually more points</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The text contains everything.</b> What is not written cannot be used against the actor.</p>
<p><b>2. Only what was asked is graded.</b> If two reasons are asked, only the first two count.</p>
<p><b>3. The Standards bind members and candidates.</b> Firms are bound by the Asset Manager Code, if they adopted it.</p>
<p><b>4. The stricter rule applies.</b> Law, employer’s rules and Standards together.</p>
</div>`],
      ['ap-write', 'Written answer', 'How to write an ethics answer', T`
<viz ans>
<viz time>
<deal path>
<div class="compare">
<div class="card"><h4>Weak answer</h4><p>“This is unethical, since he should act in the interest of clients, and the Standards say that conflicts are dangerous.”</p></div>
<div class="card"><h4>Good answer</h4><p>“Violation. III(B) Fair Dealing: he called three large clients an hour before publication. All clients should have been informed at the same time.”</p></div>
</div>`],
      ['ap-inst', 'Institutions', 'Portfolio managers and institutions', T`
<viz pm>
<viz bank>
<div class="note">Whose interest counts? For a pension plan the members’, for a foundation its purpose, for a fund the investors within the prospectus. The person who hires the manager is not necessarily the client in this sense.</div>`],
      ['ap-priv', 'Private clients', 'Private clients, and how to prevent violations', T`
<viz pw>
<viz act>
<table class="t"><tr><th>Life situation</th><th>Rule of thumb</th></tr>
<tr><td>Family member calls for the client</td><td>written authorisation, or no information</td></tr>
<tr><td>Signs of failing mental ability</td><td>record it; involve the trusted person named earlier, and the lawyer or compliance</td></tr>
<tr><td>Unsuitable wish of the client</td><td>small effect: explain, record, do it; large effect: new policy statement or a separate account, or part ways</td></tr>
<tr><td>Suspicion of money laundering</td><td>report to compliance; the client must not be warned where law forbids it</td></tr></table>`],
      ['ap-full', 'Full cases', 'Three cases with model answers', T`
<h3>Case 1: the port fund</h3>
<p>Thaddeus Okonjo, CFA, leads the investments of a state port fund. The transport minister asks him to buy a grain terminal in the minister’s constituency quickly. Okonjo skips the usual analysis, and writes in the minutes that “the owner’s wish was taken into account”. He hires a local consultant for 2% of the price; the consultant’s invoice says “services”. Before the announcement he buys shares of the listed builder of the terminal.</p>
<table class="t"><tr><th>Act</th><th>Model answer</th></tr>
<tr><td>Skipped analysis</td><td>Violation, V(A): decision without a reasonable basis; I(B): he gave in to pressure. The note in the minutes does not help. He should have done the usual analysis, and sent it to the board.</td></tr>
<tr><td>Consultant</td><td>Violation, V(A) and possibly I(A): neither the competence nor the use of the fee was checked, although it may be a bribe. Itemised contract and checks; otherwise he must not pay.</td></tr>
<tr><td>Own shares</td><td>Violation, II(A) and VI(B): traded on material nonpublic information, before the fund.</td></tr></table>
<h3>Case 2: the retired dentist</h3>
<p>Philippa Nakamura-Reyes, a Level III candidate, takes over the account of a retired dentist aged 79. The policy statement was written eleven years ago: “growth”. The dentist withdraws 9% a year. Nakamura-Reyes keeps the 85% share weight, since “there is a valid document”. When the dentist repeatedly asks the same thing, she calls the dentist’s daughter and tells her about the accounts. On her card: “Philippa Nakamura-Reyes, CFA Level III candidate”.</p>
<table class="t"><tr><th>Act</th><th>Model answer</th></tr>
<tr><td>Old policy statement</td><td>Violation, III(C): the withdrawals show that the situation changed; it should be reviewed at least yearly and after changes.</td></tr>
<tr><td>Call to the daughter</td><td>Violation, III(E), unless there is written authorisation or law allows it. She should have involved compliance, and asked the client to name a trusted person.</td></tr>
<tr><td>Business card</td><td>The letters must not be used as a partial title. In a CV “candidate in the CFA Program, registered for Level III” would be correct.</td></tr></table>
<h3>Case 3: nothing is wrong</h3>
<p>Evander Sobczak, CFA, manages a small-company fund. He closes the fund to new money, because more could not be invested well; existing investors may still add. He holds units of the fund himself, as the prospectus says. A broker invites him to a conference; he pays the travel, the entrance is free for all fund managers.</p>
<p><b>Model answer:</b> No violation. Closing is in the interest of existing investors and applies equally to everybody (III(A), III(B)); his own holding is disclosed (VI(A)); free entrance to an event open to all is a modest benefit and does not impair his independence (I(B)).</p>`],
      ['ap-prac', 'In practice', 'How is it done in practice? What happens after a suspicion?', T`
<ol class="steps">
<li><b>Signal</b><span class="who">trader</span><p>The manager’s own account sold two days before the fund, for the third time.</p></li>
<li><b>Report</b><p>To compliance, with dates and documents; not to colleagues.</p></li>
<li><b>Limitation</b><span class="who">supervisor</span><p>The manager’s trading is suspended until the end of the inquiry.</p></li>
<li><b>Inquiry</b><p>Orders, messages, prior approvals for eighteen months.</p></li>
<li><b>Damage</b><p>38,000 euros: the firm reimburses the fund.</p></li>
<li><b>Decision</b><p>Dismissal, notice to the authority if required.</p></li>
<li><b>Correction of the system</b><p>Automatic blackout and data feed from brokers.</p></li>
<li><b>If the firm does nothing</b><p>Whoever knows must dissociate: refuse the work, ask to be moved, in the last resort leave.</p></li>
</ol>`],
    ],
    deals: {
      path: { w: 740, h: 170, aria: 'Four elements of a written ethics answer', nodes: { A: { x: 85, y: 70, label: 'Decision', sub: 'yes / no', kind: 'me', w: 120 }, B: { x: 275, y: 70, label: 'Standard', sub: 'name', kind: 'bank', w: 120 }, C: { x: 465, y: 70, label: 'Fact', sub: 'from the case', kind: 'mkt', w: 120 }, D: { x: 655, y: 70, label: 'Remedy', sub: 'if asked', kind: 'bank', w: 120 } }, edges: [{ from: 'A', to: 'B', label: 'why?', color: 'c1' }, { from: 'B', to: 'C', label: 'where?', color: 'c2' }, { from: 'C', to: 'D', label: 'instead?', color: 'c3' }], caption: 'One short sentence for each. The order also helps the grader to find the points.' },
    },
    viz: { ans: vizAns, time: vizTime, pm: vizPm, bank: vizBank, pw: vizPw, act: vizAct },
    qa: [
      ['Why is disclosure not always enough?', 'Disclosure helps the client weigh a conflict, but it does not make a bad decision good. If analysis is missing, inside information is used, or clients are treated unequally, the act itself is forbidden. Disclosure is suitable where the interest may only influence, such as own holdings or referral fees.', ['weighing a conflict', 'forbidden acts', 'examples']],
      ['Who is the client when the manager works for a pension plan?', 'The beneficiaries: the members and pensioners of the plan. The company or the trustees sign the contract, but the manager owes loyalty to the beneficiaries. So votes, choice of brokers and decisions on takeovers have to serve their interest, even if management would like something else.', ['beneficiaries', 'not the signatory', 'voting, brokers']],
      ['What must an adviser do if a client seems to be losing mental abilities?', 'Record the signs, be careful with unusual instructions, and use the arrangements made earlier: trusted contact, power of attorney. Without authorisation information may not be given even to children. Compliance or a lawyer has to be asked, and local law followed. The best solution is prevention: to name a trusted person while the client is well.', ['record', 'confidentiality', 'trusted contact in advance']],
      ['How should an adviser use sub-advisers?', 'With the same diligence as an own investment: competence, process, ethics, costs and payments have to be checked before selection, and regularly after it. Unclear “facilitation” fees must be clarified. The responsibility stays with the adviser; hiring somebody does not transfer it.', ['diligence before and after', 'payments', 'responsibility stays']],
      ['What does dissociation mean, and when is it necessary?', 'If a member knows of an illegal or unethical act, they must not take part. First they raise it with the supervisor or compliance; if this does not help, they remove their name, refuse the work, and in the last resort leave the employer. Silence counts as participation. Reporting to authorities is required if law prescribes it.', ['raise it internally', 'withdraw', 'silence is participation']],
    ],
    probs: [
      ['Determine and justify (4 points)', 'Oriol Bassey, CFA, manages the shares of a church foundation, whose policy excludes gambling. He buys a hotel chain that receives 35% of its revenue from casinos, and explains later that “the classification system calls it a hotel”. Violation?', [
        ['Decision', 'Yes.'],
        ['Standard', 'III(C) Suitability (and V(A)): the investment has to comply with the mandate.'],
        ['Fact', 'A third of the revenue comes from gambling, which careful research would have shown.'],
        ['Remedy', 'Sell it, make good the loss, and define the exclusion by share of revenue.']]],
      ['Identify three violations (6 points)', 'Saoirse Lindgren, CFA, joins Alder Bank for a bonus of 0.5% of the assets she brings. She writes to her old clients: “Alder’s funds have beaten the market in all of the last ten years.” (This is true for one of 14 funds.) She does not mention the bonus. She signs the transfer forms for two clients who are abroad, with their verbal consent.', [
        ['1', 'VI(A): the bonus was not disclosed to clients.'],
        ['2', 'III(D) and I(C): misleading performance; one fund out of 14.'],
        ['3', 'I(D) and III(A): she signed on behalf of clients.']]],
      ['Recommend (4 points)', 'At Quarry Partners the same person approves trades, calculates performance fees, and answers client complaints. Recommend two changes and say what they prevent.', [
        ['1', 'Separate compliance officer, who reports to the board: complaints and own trades are reviewed independently.'],
        ['2', 'Outside administrator for valuation and fees: prevents fees from being calculated on overstated value.']]],
      ['Correct the statements (3 points)', '(a) “I am a CFA.” (b) “CFA, Level II.” (c) “As a charterholder I guarantee integrity and above-average results.”', [
        ['(a)', '“I am a CFA charterholder.” The title is an adjective, not a noun.'],
        ['(b)', '“I passed Level II of the CFA Program”, if true.'],
        ['(c)', 'The commitment to the Code may be mentioned; a promise of results may not.']]],
      ['Discuss with reasons (5 points)', 'An adviser recommends to all clients above 70 the same annuity, for which the bank receives a 6% commission. In the contract, on page 14, it says: “the bank may receive remuneration”.', [
        ['Suitability', 'Age alone is not a circumstance that justifies a uniform solution: III(C).'],
        ['Conflict', 'Disclosure is neither prominent nor specific: VI(A), VI(C).'],
        ['Loyalty', 'The commission may have led the recommendation: III(A).'],
        ['Remedy', 'Individual analysis, comparison with alternatives, amount of commission on the first page.']]],
    ],
    vignette: '<p><b>Case.</b> Anselm Kirwan, CFA, is head of wealth management at Bankhaus Tessin. His new colleague, Noor Valcourt, passed Level II last year and is registered for Level III. For her card she proposes “Noor Valcourt, CFA (expected)”.</p><p>The research department tells Kirwan’s team about new ratings by phone; publication follows an hour later due to a slow system. Kirwan’s team waits for publication before trading. For a new client couple, about whom only their age and wealth are known, Kirwan asks Valcourt for a “standard growth portfolio”. In the material she compares funds using the average of their five-year returns, and leaves out two closed funds.</p><p>The bank pays Kirwan a quarterly bonus based on return. In the past half-year he has moved low-risk clients into volatile technology shares, “only for a few weeks at a time”. The bank distributes shares of an issue only to clients who promise in writing to buy more on the exchange. Kirwan’s client, an 81-year-old widow, is represented by her nephew, who has a notarised power of attorney; Kirwan discusses her accounts with him.</p>',
    mcq: [
      ['Valcourt’s card:', ['violates the Standards: there is no expected title', 'is correct if the year is also given', 'is correct if the bank agrees'], 0, 'VII(B).'],
      ['Kirwan’s team hears ratings earlier, but waits for publication:', ['no violation', 'violates fair dealing', 'violates the ban on inside information'], 0, 'They did not use the advantage.'],
      ['If they traded in the hour before publication, it would primarily be a violation of:', ['fair dealing', 'suitability', 'record retention'], 0, 'The team would use the rating before other clients receive it. All clients should have the same opportunity to react.'],
      ['The “standard growth portfolio” violates:', ['suitability', 'confidentiality', 'loyalty to employer'], 0, 'Goals and risk tolerance are not known.'],
      ['Leaving out two closed funds:', ['is misleading performance presentation', 'is allowed, since they no longer exist', 'only has to be noted internally'], 0, 'III(D).'],
      ['Technology shares for low-risk clients:', ['violate suitability, even if only for weeks', 'are allowed if they bring gains', 'are allowed if they are sold before reporting'], 0, 'Every single investment must suit the client’s risk profile at any time. Short duration, gain and timing of the report change nothing.'],
      ['The root of this problem is mostly:', ['the quarterly bonus linked to return', 'lack of technology research', 'slow reporting'], 0, 'The bonus rewards risk at the end of the quarter, not the interest of the client. Without changing it, the problem will return.'],
      ['The bank’s way of distributing the issue:', ['is a tie-in agreement, forbidden', 'is fair dealing with large clients', 'is allowed if written'], 0, 'II(B), III(B).'],
      ['Talking with the widow’s nephew:', ['no violation', 'violates confidentiality', 'violates loyalty'], 0, 'Valid power of attorney.'],
      ['Kirwan, as a supervisor, is responsible for Valcourt’s material:', ['yes, he has to check and correct it', 'no, since she is not yet a member', 'only if a client complains'], 0, 'IV(C).'],
      ['Which statement could Valcourt make?', ['“I am a candidate in the CFA Program.”', '“I am a partial charterholder.”', '“I am CFA Level II.”'], 0, 'It states a true fact, without a title. There is no such thing as a partial designation or a designation by level.'],
      ['If the bank does not stop the tie-in practice, Kirwan has to:', ['dissociate from it', 'mention it in the yearly report', 'offer it to smaller clients, too'], 0, 'Tie-in agreements manipulate the market. Whoever knows about them and cannot stop them may not take part in them.'],
    ],
    sum: {
      formTitle: 'Skeleton of an answer', formHead: ['Element', 'What to write', 'Typical mistake'],
      formulas: [['Decision', 'violation or no violation', 'left to the end'], ['Standard', 'name, and number if certain', 'five at once'], ['Fact', 'the sentence of the case that breaks it', 'missing'], ['Remedy', 'one feasible action', '“be more ethical”'], ['Order', 'as in the question', 'own structure'], ['Length', 'two to four short sentences', 'essay']],
      mistakes: [['Whatever is suspicious is a violation.', 'The text may resolve it.'], ['The one who signs is the client.', 'The beneficiary is.'], ['Consent on the phone replaces a signature.', 'Never.'], ['Children of a client may be informed.', 'Only with authorisation.']],
      terms: [['tie-in agreement', 'issue shares for a promise of later purchase'], ['blackout period', 'time when own trades are forbidden'], ['restricted list', 'companies on which no opinion may be given'], ['power of attorney', 'right to act for somebody'], ['trusted contact', 'person whom the adviser may call'], ['sub-adviser', 'manager hired by a manager']],
      goals: [['Evaluate practices, policies and conduct', '<a href="#ap-inst">Part 2</a>, <a href="#ap-priv">Part 3</a>, vignette'], ['Explain how they violate the Code and Standards or not', '<a href="#ap-write">Part 1</a>, <a href="#ap-full">Part 4</a>, P1–P5']],
      note: 'In 2027 the same rules are taught in one module per Standard; see the <a href="#/cfa1eth27/code">2027 ethics chapters</a>. Previous: <a href="#/cfa3der/fx">Currency Management</a>. Next: <a href="#/cfa3eth/amc">Asset Manager Code of Professional Conduct</a>.',
    },
    terms: [['prospectus', 'Document describing a fund and its limits.'], ['policy statement', 'Written goals, constraints and rules of the client.'], ['material nonpublic information', 'Would move the price, and is not public.'], ['executor', 'Carries out the will of a deceased person.'], ['GIPS', 'Global standards of performance presentation.'], ['money laundering', 'Hiding the origin of illegal money.'], ['annuity', 'Regular payment for life, sold by an insurer.']],
  });
})();
