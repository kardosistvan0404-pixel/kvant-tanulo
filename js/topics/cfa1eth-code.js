/* CFA Level I · Ethical and Professional Standards · Reading 90: Code of Ethics and Standards of Professional Conduct
   Follows the objectives of the 2026 reading. The rules are summarized in our own words; all examples and questions are original. */
(function () {
  const T = String.raw;
  const { slider, frame, explain, caseLab, bars, table, C1, C2, C3, C4 } = KT.tools;

  function vizStrict(root) {
    const f = frame(root, 'Which rule do I follow?', 'The question: may I trade in a share that I am writing a report about? Set how strict each rule is.');
    const L = ['no rule', 'disclose it', 'ask for approval', 'forbidden'], N = ['Law where I live', 'Law where I do business', 'Code and Standards'];
    const S = [1, 0, 2].map((v, i) => slider(f.ctr, { label: N[i], min: 0, max: 3, step: 1, value: v, format: k => L[k] }, upd));
    function upd() {
      const v = S.map(s => s.value), m = Math.max(...v), w = v.map((x, i) => x === m ? i : -1).filter(i => i >= 0);
      f.plot.innerHTML = bars(v.map((x, i) => ({ label: N[i], w: 4 + x * 28, color: x === m ? C2 : C1, text: L[x] })));
      f.out.innerHTML = `<span>What I have to do: <b>${m ? L[m] : 'nothing special'}</b></span><span>Because of: <b>${m ? w.map(i => N[i]).join(', ') : 'none of them'}</b></span>`;
      explain(f.calc, [
        ['Collect every rule that applies to me: where I live, where I work or where the client is, and the Code and Standards, which always apply.', null],
        [`Strictest of the three: ${L[m]}.`, null],
        [v[2] < m ? 'Here local law asks for more, so it is the law that decides. The Standards themselves tell me to follow it.' : v[2] > Math.max(v[0], v[1]) ? 'Here the law would allow more, but as a member or candidate I cannot use that freedom.' : 'Here the Standards and the law ask for the same.', null],
        ['Whoever follows the strictest rule cannot violate the others: this is why the principle is simple.', null],
      ]);
    }
    upd();
  }

  const O = ['I Professionalism', 'II Capital markets', 'III Clients', 'IV Employer', 'V Analysis', 'VI Conflicts', 'VII CFA program'];
  const vizWhich = root => caseLab(root, 'Which of the seven?', 'Read the one-sentence case, and choose the Standard that fits it most directly.', [
    ['An analyst copies two paragraphs from the study of another bank without naming the source.', 0, 'I(C) Misrepresentation.', 'Plagiarism is a kind of misrepresentation.'],
    ['A trader sells between their own two accounts so that the share should appear to be in demand.', 1, 'II(B) Market manipulation.', 'The aim is to mislead other participants.'],
    ['A portfolio manager buys risky options for a retired client without asking about their goals.', 2, 'III(C) Suitability.', 'First the client has to be known, only then can something be recommended.'],
    ['An employee copies the client list the week before leaving.', 3, 'IV(A) Loyalty.', 'The list belongs to the employer.'],
    ['An adviser recommends a new fund without having read its prospectus.', 4, 'V(A) Diligence and reasonable basis.', 'There was no work behind the recommendation.'],
    ['An analyst does not mention that they hold the share they recommend.', 5, 'VI(A) Avoid or disclose conflicts.', 'Own holding is the most common conflict.'],
    ['After the exam a candidate writes on a forum which topics came up.', 6, 'VII(A) Conduct as participants in CFA Institute programs.', 'Even the list of topics is confidential.'],
    ['A manager buys a share for themselves a few minutes before the big order of the client.', 5, 'VI(B) Priority of transactions.', 'It is front-running. It also harms the client, but this is the rule written directly for it.'],
    ['A compliance officer knows that staff do not follow the procedures, but does nothing.', 3, 'IV(C) Responsibilities of supervisors.', 'Reasonable efforts are expected to prevent and detect.'],
    ['An analyst buys because the chief executive told them the unpublished profit at lunch.', 1, 'II(A) Material nonpublic information.', 'Both material and nonpublic.'],
    ['An adviser does not keep the documents supporting their recommendations.', 4, 'V(C) Record retention.', 'Seven years are recommended if there is no other rule.'],
    ['A bank receives money for sending clients to a fund manager, and tells nobody.', 5, 'VI(C) Referral fees.', 'Every benefit received or paid for a recommendation has to be disclosed.'],
    ['An analyst takes on the valuation of complex derivatives, though they have no idea about them, and does not learn it either.', 0, 'I(E) Competence.', 'The newest rule of the Standards, in force since 2024.'],
    ['A business card says: “Level II CFA”.', 6, 'VII(B) Reference to the designation.', 'There is no partial designation.'],
  ], O);

  const vizPcp = root => caseLab(root, 'Professional Conduct Program: true or false?', 'Decide whether the statement is true.', [
    ['An inquiry may only start if a client makes a complaint in writing.', 1, '', 'It may also start from the annual statement of the member, from news reports, from the report of a proctor or from monitoring by CFA Institute.'],
    ['The member may reject the proposed sanction. Then a panel hears the case.', 0, '', 'The panel is made up of members of CFA Institute.'],
    ['If the staff finds something, it must always lead to a sanction.', 1, '', 'Possible results: no sanction, a cautionary letter, or disciplinary action.'],
    ['CFA Institute can send someone to prison.', 1, '', 'It is a professional body, not a court. Its tools concern membership, the designation and participation in the program.'],
    ['Candidates also fall under the program, not only charterholders.', 0, '', 'The rules apply to “members and candidates”.'],
    ['Proceedings are confidential.', 0, '', 'Fairness of the process and confidentiality are the two basic principles.'],
  ], ['True', 'False']);

  KT.chapter({
    id: 'cfa1eth/code',
    kicker: 'CFA Level I · Ethics · Reading 90',
    title: 'Code of Ethics and Standards of Professional Conduct',
    lead: 'The Code is one page: six commitments. The Standards are a bit longer: seven groups with 23 rules. This is the “constitution” of the CFA charter, and it makes up a large part of the exam at every level. Here we learn the map: what the rules say, which goes where, and what happens to those who break them.',
    story: [
      ['co-six', '<path d="M20 8 H84 L100 24 V58 H20 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M32 22 H70 M32 32 H86 M32 42 H86 M32 50 H60" stroke="var(--hero-accent)" stroke-width="4"/>', 'Code', 'Six commitments'],
      ['co-seven', '<g fill="none" stroke="currentColor" stroke-width="3"><rect x="6" y="20" width="12" height="28"/><rect x="22" y="20" width="12" height="28"/><rect x="54" y="20" width="12" height="28"/><rect x="70" y="20" width="12" height="28"/><rect x="86" y="20" width="12" height="28"/><rect x="102" y="20" width="12" height="28"/></g><rect x="38" y="14" width="12" height="34" fill="var(--hero-accent)"/><path d="M4 54 H116" stroke="currentColor" stroke-width="3"/>', 'Standards', 'Seven groups, 23 rules'],
      ['co-strict', '<path d="M60 8 V54 M30 18 H90 M40 56 H80" stroke="currentColor" stroke-width="3"/><path d="M16 40 L30 18 L44 40 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M76 48 L90 18 L104 48 Z" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Stricter rule', 'Law or Standards?'],
      ['co-pcp', '<circle cx="48" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="4"/><path d="M61 41 L82 58" stroke="currentColor" stroke-width="6"/><path d="M40 28 L46 34 L57 22" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Enforcement', 'Inquiry and sanction'],
    ],
    secs: [
      ['co-theory', 'Theory', 'Theory: why is a common written rule needed?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Code of Ethics</b><p>Six general commitments. It says what we stand for.</p></div>
<div><b>Standards of Professional Conduct</b><p>Seven groups, 23 rules. They say what must and must not be done.</p></div>
<div><b>Member</b><p>Admitted member of CFA Institute. Pays the fee and makes a statement every year.</p></div>
<div><b>Candidate</b><p>Someone registered in the CFA Program.</p></div>
<div><b>Charterholder</b><p>Someone who has earned the right to use the CFA designation.</p></div>
<div><b>Professional Conduct Program (PCP)</b><p>The process that enforces the rules.</p></div>
<div><b>Violation</b><p>Breaking a rule. The rule may be broken without causing any loss.</p></div>
<div><b>Recommended procedure</b><p>Good practice that helps to avoid a violation. Not doing it is not in itself a violation.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Benjamin Graham</b>, the father of securities analysis, asked as early as the 1940s: why does anybody have the right to call themselves an analyst, while a doctor has to pass an exam? He proposed a qualification, a body and a code. The first CFA exam was held in 1963, and the code dates from the same decade. The guidance was last revised thoroughly in 2023: the 12th edition, in force since January 2024, introduced the rule on competence, extended communication to services and costs, and in conflicts of interest put avoidance beside disclosure. <span class="small">(Extra background, except for the changes.)</span></p>
<h3>The key idea: principle and rule together</h3>
<p>If there were only rules, somebody would always find a gap. If there were only principles, everybody would interpret them in their own way. That is why there are two layers: the Code gives the direction, the Standards give the limits. Where there is no rule for a situation, the Code helps to decide.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The rules bind the person, not the firm.</b> The member and the candidate have to comply, even if their employer has never heard of the Standards. A firm can adopt the Code, but it does not have to.</p>
<p><b>2. The rules apply worldwide.</b> Local law cannot make something acceptable that the Standards forbid. If it could, a violation would depend on the airport.</p>
<p><b>3. The measure is “reasonable”.</b> Not perfection is expected, but what a careful professional would do in that situation. So an honest mistake with documented work is not a violation.</p>
<p><b>4. The process counts, not the result.</b> A lucky violation is still a violation, and a careful investment that has lost money is not one.</p>
</div>`],
      ['co-six', 'Code', 'The six components of the Code of Ethics', T`
<p>In our own words, with a keyword that makes it easier to remember:</p>
<table class="t"><tr><th></th><th>Keyword</th><th>What does it ask for?</th><th>Everyday example</th></tr>
<tr><td>1</td><td><b>Conduct</b></td><td>Integrity, competence, diligence and respect towards everyone: public, clients, employer, colleagues, other market participants.</td><td>I tell a small client the truth just as I tell a large one.</td></tr>
<tr><td>2</td><td><b>Priority</b></td><td>The integrity of the profession and the interest of clients come before my own.</td><td>I recommend the fund that pays me less, if it is better.</td></tr>
<tr><td>3</td><td><b>Judgement</b></td><td>Reasonable care and independent professional judgement in analysis, recommendation and action.</td><td>I check the figures I received.</td></tr>
<tr><td>4</td><td><b>Example</b></td><td>I practise ethically, and encourage others to do so, to the credit of the profession.</td><td>I warn a colleague who is about to make a mistake.</td></tr>
<tr><td>5</td><td><b>Markets</b></td><td>I promote the integrity and viability of capital markets for the benefit of society.</td><td>I do not spread rumours.</td></tr>
<tr><td>6</td><td><b>Learning</b></td><td>I maintain and improve my own competence and that of others.</td><td>I take a course on machine learning before I use it.</td></tr></table>
<div class="box key"><p>On the exam it is usually asked which of three sentences is <b>not</b> part of the Code. Typical wrong answers: “achieve the highest return for clients” or “report every violation to the authorities”. Neither is in it.</p></div>`],
      ['co-seven', 'Standards', 'The seven Standards and their 23 rules', T`
<p>The order is logical: from the individual, through the market, clients, employer, daily work and conflicts, to the CFA program itself.</p>
<table class="t"><tr><th>Standard</th><th>Rule</th><th>In one sentence</th></tr>
<tr><td rowspan="5"><b>I. Professionalism</b></td><td>A Knowledge of the Law</td><td>Know and follow the rules that apply, always the strictest one, and dissociate from violations.</td></tr>
<tr><td>B Independence and Objectivity</td><td>Do not accept or offer anything that may influence judgement.</td></tr>
<tr><td>C Misrepresentation</td><td>No false statement, omission, guarantee or plagiarism.</td></tr>
<tr><td>D Misconduct</td><td>No fraud, dishonesty or act that reflects badly on professional integrity.</td></tr>
<tr><td>E Competence</td><td>Have and maintain the knowledge that your role needs. (New since 2024.)</td></tr>
<tr><td rowspan="2"><b>II. Integrity of Capital Markets</b></td><td>A Material Nonpublic Information</td><td>Do not act on inside information, and do not cause others to.</td></tr>
<tr><td>B Market Manipulation</td><td>Do not distort price or volume in order to mislead.</td></tr>
<tr><td rowspan="5"><b>III. Duties to Clients</b></td><td>A Loyalty, Prudence, and Care</td><td>Client interest before that of the employer and your own.</td></tr>
<tr><td>B Fair Dealing</td><td>Every client is to be treated fairly (not identically).</td></tr>
<tr><td>C Suitability</td><td>Know the client or the mandate, and invest accordingly.</td></tr>
<tr><td>D Performance Presentation</td><td>Fair, accurate and complete results.</td></tr>
<tr><td>E Preservation of Confidentiality</td><td>Client secrets are kept, with three exceptions.</td></tr>
<tr><td rowspan="3"><b>IV. Duties to Employers</b></td><td>A Loyalty</td><td>Do not harm your employer, do not take its property with you.</td></tr>
<tr><td>B Additional Compensation Arrangements</td><td>Extra pay only with the written consent of everyone involved.</td></tr>
<tr><td>C Responsibilities of Supervisors</td><td>Make reasonable efforts to have the rules followed by your staff.</td></tr>
<tr><td rowspan="3"><b>V. Investment Analysis, Recommendations, and Actions</b></td><td>A Diligence and Reasonable Basis</td><td>Every recommendation has proper work behind it.</td></tr>
<tr><td>B Communication with Clients</td><td>Services and costs, process, risks, and fact separated from opinion.</td></tr>
<tr><td>C Record Retention</td><td>Keep the documents that support your decisions.</td></tr>
<tr><td rowspan="3"><b>VI. Conflicts of Interest</b></td><td>A Avoid or Disclose Conflicts</td><td>Avoid them, or disclose them fully, in plain language and prominently.</td></tr>
<tr><td>B Priority of Transactions</td><td>Client, employer, and only then myself.</td></tr>
<tr><td>C Referral Fees</td><td>Disclose what you get or give for a recommendation.</td></tr>
<tr><td rowspan="2"><b>VII. Responsibilities as a Member or Candidate</b></td><td>A Conduct in CFA Institute Programs</td><td>No cheating, no revealing of exam content.</td></tr>
<tr><td>B Reference to the Designation</td><td>Do not exaggerate what the CFA designation means.</td></tr></table>
<p>Count: 5 + 2 + 5 + 3 + 3 + 3 + 2 = 23.</p>
<div class="box key"><p>The letter need not be known by heart for the exam. What is important is to recognize <b>which duty</b> has been violated, and whether there has been a violation at all.</p></div>
<viz which>`],
      ['co-strict', 'Stricter rule', 'Law and the Standards: the strictest applies', T`
<table class="t"><tr><th>Local law</th><th>Standards</th><th>What do I follow?</th></tr>
<tr><td>no rule, or it is looser</td><td>stricter</td><td><b>the Standards</b></td></tr>
<tr><td>stricter</td><td>looser</td><td><b>the law</b></td></tr>
<tr><td>the law of two countries differs</td><td>looser than both</td><td><b>the stricter law</b></td></tr></table>
<viz strict>
<div class="box warn"><p>“Everyone does it here”, “my boss asked me to”, “the client agreed”: on the exam these are almost always decoys. They do not change the rule.</p></div>`],
      ['co-pcp', 'Enforcement', 'The Professional Conduct Program: what happens if somebody breaks the rules?', T`
<p>The <b>Board of Governors</b> has overall responsibility, the <b>Disciplinary Review Committee</b> enforces the rules, and the <b>Professional Conduct staff</b> carries out the inquiry. Two basic principles: a <b>fair process</b> and <b>confidentiality</b>.</p>
<deal pcp>
<h3>What may start an inquiry?</h3>
<ol class="steps">
<li><b>Self-disclosure</b><p>In the annual statement the member reports a lawsuit, criminal investigation or written complaint.</p></li>
<li><b>Written complaint</b><p>From a client, colleague or anybody else.</p></li>
<li><b>Public source</b><p>News article, broadcast, decision of an authority.</p></li>
<li><b>Report of a proctor</b><p>Possible violation at the exam.</p></li>
<li><b>Analysis by CFA Institute</b><p>Statistical examination of exam answers, monitoring of social media.</p></li>
</ol>
<h3>What does the inquiry look like?</h3>
<p>The staff asks for a written explanation, may interview the member, the complainant and third parties, and may collect documents. The result: <b>no sanction</b>, a <b>cautionary letter</b>, or a <b>disciplinary proposal</b>. The member may accept the proposal. If they reject it, a panel of members hears the case.</p>
<p>Sanctions may include public censure, suspension of membership or of the designation, its withdrawal, or exclusion of a candidate from the program.</p>
<viz pcp>`],
      ['co-prac', 'In practice', 'How is it done in practice? A firm adopts the Code', T`
<p>A fund manager with 25 employees decides to adopt the Code and Standards. The chief compliance officer, Priya Raman, has three months.</p>
<ol class="steps">
<li><b>Gap analysis</b><span class="who">compliance</span><p>Compares the 23 rules with existing policies. Missing: written trade allocation, list of referral fees, rule for social media.</p></li>
<li><b>Code and procedures separately</b><p>The code is two pages, understandable for everyone. The procedures are 40 pages, with responsible persons and deadlines. Mixing the two would weaken both.</p></li>
<li><b>Training with cases</b><p>Not reading aloud, but ten short cases per department. Traders get different ones from analysts.</p></li>
<li><b>Annual statement</b><p>Everyone declares their holdings, second jobs, and gifts received.</p></li>
<li><b>Reporting channel</b><p>Can also be used anonymously. She promises an answer within five working days.</p></li>
<li><b>Communication</b><p>The firm tells clients that it has adopted the Code, but does not say that CFA Institute “certified” or “approved” it, because this would be false.</p></li>
</ol>`],
    ],
    deals: {
      pcp: { w: 760, h: 270, aria: 'Path of a professional conduct inquiry', nodes: { S: { x: 90, y: 60, label: 'Signal', sub: '5 kinds of source', kind: 'mkt', w: 140 }, Q: { x: 330, y: 60, label: 'Inquiry', sub: 'explanation, documents', kind: 'bank', w: 180 }, N: { x: 620, y: 60, label: 'No sanction, or letter', sub: 'case closed', kind: 'me', w: 190 }, D: { x: 330, y: 210, label: 'Sanction proposed', sub: 'the member may respond', kind: 'bank', w: 190 }, H: { x: 620, y: 210, label: 'Hearing panel', sub: 'members decide', kind: 'bank', w: 170 } }, edges: [{ from: 'S', to: 'Q', color: 'c1' }, { from: 'Q', to: 'N', label: 'minor or none', color: 'c3' }, { from: 'Q', to: 'D', label: 'violation', color: 'c2' }, { from: 'D', to: 'H', label: 'rejects it', color: 'c4' }], caption: 'If the member accepts the proposed sanction, there is no hearing.' },
    },
    viz: { strict: vizStrict, which: vizWhich, pcp: vizPcp },
    qa: [
      ['What are the six components of the Code of Ethics?', 'Members and candidates have to act with integrity, competence, diligence and respect towards everyone; place the integrity of the profession and the interests of clients above their own; use reasonable care and independent professional judgement; practise ethically and encourage others to do so; promote the integrity and viability of capital markets for the benefit of society; and maintain and improve their own competence and that of others.', ['integrity', 'client first', 'independent judgement', 'encourage, markets, competence']],
      ['What is the difference between the Code and the Standards?', 'The Code consists of six general commitments: it expresses the values of the profession. The Standards consist of seven groups with 23 rules, which prescribe concrete behaviour. The Code gives direction even in situations for which there is no specific rule. Both bind every member and candidate, regardless of employer or country.', ['principles', 'concrete rules', 'both binding', 'gap filling']],
      ['A member works in a country where trading on inside information is not forbidden. What are they to do?', 'They must not trade. The Standards require following the strictest of the applicable rules, and Standard II(A) forbids acting on material nonpublic information, and causing others to act on it. The looser local law does not give an exemption. If local law were the stricter one, that would have to be followed.', ['strictest rule', 'II(A)', 'no exemption by local law', 'reverse case']],
      ['Describe the process of enforcement.', 'An inquiry may start from self-disclosure, a written complaint, a public source, a proctor’s report, or monitoring by CFA Institute. The staff asks for a written explanation, interviews people and collects documents. The result may be no sanction, a cautionary letter or proposed discipline. The member may accept the latter, or reject it, in which case a panel decides. The process is confidential and has to be fair.', ['five sources', 'inquiry', 'three outcomes', 'accept or reject']],
      ['What changed in the Standards from 2024?', 'A new rule, I(E) Competence, requires members to have and maintain the abilities needed for their role. V(B) Communication now also requires disclosure of the nature and the costs of services. VI(A) on conflicts explicitly mentions avoidance beside disclosure. The common direction: the client should have a more prepared adviser, better informed about costs, with fewer conflicts.', ['I(E) new', 'V(B) services and costs', 'VI(A) avoid or disclose']],
    ],
    probs: [
      ['Three countries, one report', 'Selma Okafor, CFA, lives in country A, where second jobs only have to be reported to the employer. She works for clients in country B, where they are forbidden during working hours. The Standards ask for written consent if it competes with the employer. She would like to give paid lectures that do not compete with the employer, on Saturdays. What does she have to do?', [
        ['Rules that apply', 'A: report. B: forbidden during working hours. Standards: consent only if there is a possible conflict with the employer’s interest.'],
        ['Is it in working hours?', 'No, it is on Saturday, so the ban of B does not apply.'],
        ['Does it compete?', 'No. Consent is not required by the Standards, but if there is any doubt, it is worth asking for it.'],
        ['What remains', 'The rule of A: she reports it to her employer. This is the strictest requirement that actually applies.']]],
      ['Classify them', 'Which Standard? (a) An analyst writes “guaranteed 9%” about a share fund. (b) Shares of a hot IPO go only to the favourite clients. (c) A fund manager moves into bonds, though the mandate only permits shares. (d) A client company pays for a weekend in Monaco.', [
        ['(a)', 'I(C) Misrepresentation: guarantee where there is none.'],
        ['(b)', 'III(B) Fair Dealing.'],
        ['(c)', 'III(C) Suitability: it has to follow the mandate.'],
        ['(d)', 'I(B) Independence and Objectivity.']]],
      ['Required or recommended?', 'Which of these is a requirement, and which is only a recommended procedure? (a) Giving the employer a copy of the Code. (b) Disclosing own holdings of a recommended share. (c) Seven years of record keeping, if nothing else is prescribed. (d) Following the stricter rule.', [
        ['(a)', 'Recommended.'],
        ['(b)', 'Required, VI(A).'],
        ['(c)', 'Keeping records is required, the seven years are a recommendation.'],
        ['(d)', 'Required, I(A).'],
        ['Lesson', 'On the exam “must” and “should” are not the same. Watch for the verb.']]],
    ],
    mcq: [
      ['How many components does the Code of Ethics have, and how many Standards are there?', ['Six and seven', 'Seven and six', 'Six and twenty-three'], 0, 'Seven Standards, with 23 rules in all.'],
      ['Which one is part of the Code?', ['Achieving the highest possible return for clients', 'Placing clients’ interests above one’s own', 'Reporting every violation to the authorities'], 1, 'Neither return nor compulsory reporting is in it.'],
      ['Local law permits something that the Standards forbid. The member:', ['follows local law', 'follows the Standards', 'may choose'], 1, 'The stricter rule applies.'],
      ['Local law is stricter than the Standards. The member:', ['follows the law', 'follows the Standards', 'asks CFA Institute for permission'], 0, 'I(A) itself prescribes this.'],
      ['To whom do the Standards apply?', ['Only to charterholders', 'To members and candidates', 'To every employee of the financial sector'], 1, 'To candidates as well.'],
      ['Which is NOT a usual trigger of an inquiry?', ['The report of an exam proctor', 'A bad year of a fund', 'A newspaper article about misconduct'], 1, 'A bad result alone does not indicate a violation.'],
      ['What happens if a member rejects the proposed sanction?', ['It comes into force immediately', 'The case is dropped', 'A panel of CFA Institute members hears the case'], 2, 'The member is entitled to a hearing.'],
      ['Which body has overall responsibility for the Professional Conduct Program?', ['The Board of Governors', 'The local CFA society', 'The national regulator'], 0, 'The Disciplinary Review Committee enforces the rules.'],
      ['Which rule is new since 2024?', ['Fair Dealing', 'Competence', 'Record Retention'], 1, 'I(E).'],
      ['Referral fees belong to:', ['Duties to Clients', 'Conflicts of Interest', 'Duties to Employers'], 1, 'VI(C).'],
      ['Responsibilities of Supervisors belong to:', ['Professionalism', 'Duties to Employers', 'Investment Analysis'], 1, 'IV(C).'],
      ['The two basic principles of the Professional Conduct Program:', ['speed and publicity', 'fairness and confidentiality', 'deterrence and compensation'], 1, 'It protects both the accused and the profession.'],
    ],
    sum: {
      formTitle: 'The seven Standards at a glance', formHead: ['Standard', 'Question to ask', 'Number of rules'],
      formulas: [['I Professionalism', 'Do I follow the rules, honestly and with enough knowledge?', '5'], ['II Capital markets', 'Do I cheat the other participants?', '2'], ['III Clients', 'Is this good and fair for the client?', '5'], ['IV Employers', 'Am I loyal to my employer, and do I supervise?', '3'], ['V Analysis', 'Is there work behind it, and have I said it clearly?', '3'], ['VI Conflicts', 'Does another interest pull me?', '3'], ['VII CFA program', 'Do I protect the value of the charter?', '2']],
      mistakes: [['Following local law automatically.', 'The strictest rule has to be followed.'], ['Taking a recommended procedure for a requirement.', 'Not doing it is not a violation in itself.'], ['Judging by the result.', 'The process counts.'], ['Believing that rules apply only to charterholders.', 'They apply to candidates too.']],
      terms: [['Code of Ethics', 'six commitments'], ['Standards', 'seven groups, 23 rules'], ['PCP', 'process of enforcement'], ['cautionary letter', 'warning without a sanction'], ['Professional Conduct Statement', 'annual statement of members'], ['dissociate', 'clearly stop taking part in something']],
      goals: [['Structure of the Professional Conduct Program and enforcement', '<a href="#co-pcp">Part 4</a>, T4'], ['Six components of the Code, seven Standards', '<a href="#co-six">Part 1</a>, <a href="#co-seven">Part 2</a>, T1–T2'], ['Ethical responsibilities by rule', '<a href="#co-seven">Part 2</a>, <a href="#co-strict">Part 3</a>, T3, T5, P1–P3']],
      note: '<b>Which year is your exam?</b> The Code and the Standards are the same in 2026 and 2027. The official wording may be downloaded free of charge from the website of CFA Institute. It is worth reading it in the original as well.',
    },
    defs: {},
    symbols: [],
    terms: [['proctor', 'Person who supervises the exam.'], ['public censure', 'Published reprimand.'], ['IPO', 'Initial public offering: the first public sale of a company’s shares.'], ['front-running', 'Trading for oneself ahead of a client’s order.'], ['mandate', 'The agreed rules of what a manager may invest in.'], ['Gap analysis', 'Comparing the present state with what is required.']],
  });
})();
