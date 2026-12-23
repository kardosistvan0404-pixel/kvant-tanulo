/* CFA Level II · Ethical and Professional Standards · Application of the Code and Standards: Level II
   All cases and questions are original. */
(function () {
  const T = String.raw;
  const { slider, frame, explain, caseLab, table, bars, F, P, p0, p1, n0, n1, C1, C2, C3, C4, MUTED } = KT.tools;

  function vizRead(root) {
    const f = frame(root, 'Reading a vignette: from sentence to Standard', 'The text on the left is the vignette. Move the slider sentence by sentence.');
    const S = [
      ['Ronja Mbeki, CFA, writes research on solar companies at Hollar Securities.', 'Actor, role', 'Analyst, sell side. Independence, reasonable basis, communication.', 'neutral'],
      ['Her husband has worked for two years in the accounts department of Lumio, one of the companies covered.', 'Red flag', 'Conflict to be disclosed: VI(A). In itself no violation, if disclosed.', 'watch'],
      ['Hollar’s compliance officer knows this, and it is stated on the first page of each report.', 'Resolution', 'The red flag is resolved: disclosed prominently.', 'ok'],
      ['Before publication she sends Lumio the whole draft, with the recommendation, to check it.', 'Red flag', 'Facts may be checked, the recommendation may not be shown: I(B), and advance knowledge for the company.', 'bad'],
      ['Lumio asks her to correct the number of factories from five to six; she checks this and corrects it.', 'Harmless', 'Correction of a fact, verified. Not a violation.', 'ok'],
      ['The report is sent to all clients at 8 a.m.; she had called three large ones at 7 a.m.', 'Red flag', 'Fair dealing: III(B).', 'bad'],
      ['Her model assumes that the subsidy stays for ten years; the report does not mention it.', 'Red flag', 'Key assumption and risk is not disclosed: V(B).', 'bad'],
    ];
    const col = { neutral: MUTED, watch: C4, ok: C3, bad: C2 }, s = slider(f.ctr, { label: 'Sentence', min: 1, max: 7, step: 1, value: 1, format: v => `${v} / 7` }, upd);
    function upd() {
      f.plot.innerHTML = table(['Sentence of the vignette', 'Type', 'What we write in the margin'], S.slice(0, s.value).map(x => [x[0], `<b style="color:${col[x[3]]}">${x[1]}</b>`, x[2]]), [s.value - 1]);
      const c = k => S.slice(0, s.value).filter(x => x[3] === k).length;
      f.out.innerHTML = `<span>Violations so far: <b>${c('bad')}</b></span><span>Resolved or harmless: <b>${c('ok')}</b></span>`;
      explain(f.calc, [
        ['A red flag is not a violation yet. The next sentence often resolves it: a disclosure, a permission, a check.', null],
        ['Four questions belong to such a text. Usually each belongs to a different paragraph, in the order of the text.', null],
        ['At least one question is about something that is not a violation.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'Time for an item set', 'Level II: 88 questions in 22 vignettes, 4 questions each, 264 minutes.');
    const w = slider(f.ctr, { label: 'Ethics vignettes', min: 2, max: 4, step: 1, value: 3, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Reading a vignette, minutes', min: 2, max: 9, step: 0.5, value: 4, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Correct of the four', min: 0, max: 4, step: 0.5, value: 3, format: n1 }, upd);
    function upd() {
      const q = 12 - r.value;
      f.plot.innerHTML = bars([{ label: 'Reading', w: r.value / 12 * 100, color: C1, text: `${n1(r.value)} min` }, { label: 'Four questions', off: r.value / 12 * 100, w: q / 12 * 100, color: C4, text: `${n1(q)} min` }]);
      f.out.innerHTML = `<span>For one question: <b>${F(q / 4, 1)} minutes</b></span><span>Points from ethics: <b>${n1(w.value * c.value)}</b> of 88</span><span>Weight of ethics: <b>${p1(w.value * 4 / 88)}</b></span>`;
      explain(f.calc, [
        ['Time for one vignette with its questions:', T`264/22 = 12\ \text{minutes}`],
        ['After reading, for one question:', T`\frac{12 - ${F(r.value, 1)}}{4} = ${F(q / 4, 1)}`],
        ['There is no calculation in ethics, so three or four minutes saved here can be used for swaps or pension plans.', null],
      ]);
    }
    upd();
  }

  const V = ['Violation', 'No violation'];
  const vizR = root => caseLab(root, 'Research and recommendations', 'Ten situations. Decide, then read the reason.', [
    ['An analyst uses the industry model of another firm’s report, cites the source, and builds her own forecast on it.', 1, 'I(C), V(A).', 'Source cited, own work done.'],
    ['A quant team member recommends a model; he has not seen how the code handles missing data, but “the results are good”.', 0, 'V(A).', 'The main features and limits of a model have to be understood.'],
    ['An analyst disagrees with the group’s recommendation, but thinks the process is sound, and leaves her name on it.', 1, 'V(A).', 'No need to withdraw if there is a reasonable basis.'],
    ['An analyst is flown to a mine by the company by charter plane, since there is no scheduled service. The hotel is paid by the employer.', 1, 'I(B).', 'Modest, and there is no commercial alternative.'],
    ['The same company adds two days in a ski resort.', 0, 'I(B).', 'It has nothing to do with the visit, and can influence independence.'],
    ['A chief executive answers a question at a dinner of six analysts: “we will miss the forecast”. An analyst goes home, and changes the recommendation.', 0, 'II(A).', 'Selective disclosure: material and nonpublic. The company has to be urged to publish it.'],
    ['From counting lorries at the gate, public customs data and conversations with suppliers, an analyst infers a fall in sales, and publishes it.', 1, 'II(A), mosaic theory.', 'Public information and nonmaterial nonpublic information.'],
    ['A report states: “The merger will double profits by 2028.”', 0, 'V(B).', 'Opinion as fact.'],
    ['The head of investment banking asks that the rating of a client company be left unchanged until the issue is over. The analyst agrees.', 0, 'I(B).', 'He should refuse, or place the company on a restricted list, with facts only.'],
    ['An analyst leaves the firm, and at the new firm writes the report again from public sources, with notes made anew.', 1, 'V(C), IV(A).', 'Records belong to the old employer, memory and public sources can be used.'],
  ], V);
  const vizC = root => caseLab(root, 'Trading and clients', 'Ten situations.', [
    ['A manager allocates a hot new issue to all suitable accounts pro rata, and leaves out his mother’s account, which pays a normal fee.', 0, 'III(B), VI(B).', 'A fee-paying family account is a client like any other.'],
    ['An adviser recommends 2% of a risky token to every client, whatever their goals.', 0, 'III(C).', 'A uniform recommendation is not suitability.'],
    ['A client insists on buying an unsuitable share for 0.5% of the portfolio. The adviser explains the risks, records it and buys.', 1, 'III(C).', 'Little effect, client informed.'],
    ['Client commissions pay for a database used for research on the client’s portfolio, and this is disclosed.', 1, 'III(A).', 'Benefits the client; best execution is still required.'],
    ['Client commissions pay for the office’s new coffee machine and rent.', 0, 'III(A).', 'Not research, brings no benefit to the client.'],
    ['A manager votes in all matters with management, without reading the proposals, as there are too many.', 0, 'III(A).', 'Voting rights have value. But not voting may be all right after weighing costs.'],
    ['An adviser tells the police about suspicious transactions of a client, as the law requires.', 1, 'III(E).', 'Illegal activity and legal duty are exceptions from confidentiality.'],
    ['Performance presentation contains only accounts alive today; it says so nowhere.', 0, 'III(D).', 'Closed accounts belong there as well.'],
    ['Traders of two funds buy and sell a thin share with each other all day, to show volume.', 0, 'II(B).', 'Misleading volume: manipulation.'],
    ['An adviser buys for herself an hour before the clients’ order. The price does not change.', 0, 'VI(B).', 'Clients first, even if they were not harmed.'],
  ], V);
  const vizE = root => caseLab(root, 'Employers, supervisors, conflicts, the title', 'Eight situations.', [
    ['A manager preparing to leave rents an office at the weekend, and registers a company. Does not talk to clients.', 1, 'IV(A).', 'Preparation is allowed.'],
    ['On the last day he sends a client list to his private address.', 0, 'IV(A).', 'Property of the employer.'],
    ['A client offers a trip if returns exceed 8%. The adviser asks for written permission from the employer, and gets it.', 1, 'IV(B).', 'Written consent is what the rule requires.'],
    ['A supervisor learns of a violation, warns the employee, who promises not to do it again. Nothing else happens.', 0, 'IV(C).', 'Investigate, limit activity, increase supervision.'],
    ['An adviser gets a fee from a lawyer for each referral, and mentions it when the client asks.', 0, 'VI(C).', 'In advance, without being asked, with its nature and value.'],
    ['“I passed all three levels at the first attempt.” This is true.', 1, 'VII(B).', 'A fact may be stated.'],
    ['“As a charterholder I achieve higher returns.”', 0, 'VII(B).', 'The title does not promise performance.'],
    ['After the exam a candidate writes in a forum: “no question on swaptions, but lots on REITs”.', 0, 'VII(A).', 'Topics of the exam, tested or not tested, are confidential.'],
  ], V);

  const B = ['Only disclosure', 'Employer’s permission', 'Stop it altogether'];
  const vizFix = root => caseLab(root, 'What would have solved it?', 'The question is often not “which Standard”, but “what should have been done”. Which is the least that is enough?', [
    ['An adviser holds shares of a company that he recommends.', 0, 'VI(A).', 'To clients and employer, clearly, before the recommendation. (Some employers forbid it.)'],
    ['A manager would like to give paid lectures in the evenings on portfolio management, to a competitor’s staff.', 1, 'IV(A), IV(B).', 'It may compete with the employer: written consent.'],
    ['An adviser fills client orders from his own account, at a price set by him.', 2, 'VI(B), III(A), III(B).', 'The interest is directly opposed to that of the client.'],
    ['A firm receives a commission from funds that it recommends.', 0, 'VI(C).', 'Amount and nature, before the contract.'],
    ['An analyst trades on what she learned at a closed board meeting.', 2, 'II(A).', 'Neither disclosure nor permission helps.'],
    ['A client gives an additional bonus for good performance.', 1, 'IV(B).', 'Because other clients could be neglected. If the client gives a small gift, disclosure is enough: I(B).'],
    ['The rating depends on whether the company becomes a client of investment banking.', 2, 'I(B).', 'Independence cannot be replaced by a footnote.'],
  ], B);

  const vizX = root => caseLab(root, 'Several violations at once: find the best answer', 'More than one Standard may be involved. Which is broken most directly?', [
    ['A manager puts the results of 6 of his 20 accounts in a brochure, headed “our performance”.', 0, 'III(D).', 'Performance presentation is the specific rule; I(C) is the general one.', ['Performance presentation', 'Suitability', 'Loyalty to employer']],
    ['An adviser hears a client is ill, and tells it to the client’s business partner.', 1, 'III(E).', 'Information from the client relationship.', ['Fair dealing', 'Confidentiality', 'Nonpublic information']],
    ['The head of compliance has no time, therefore asks a trader to check the trades of the same trader.', 2, 'IV(C).', 'The system of supervision is unsuitable.', ['Misconduct', 'Loyalty', 'Responsibilities of supervisors']],
    ['A manager doubles the risk of the fund to win back losses. The clients read about it in the yearly report.', 1, 'V(B).', 'Change of the investment process has to be communicated promptly. Suitability is secondary for a fund, but adherence to the mandate matters.', ['Record retention', 'Communication with clients', 'Referral fees']],
    ['An analyst writes a positive note, sells his own shares the next morning, and tells nobody.', 0, 'VI(A), VI(B).', 'Undisclosed own interest, against his own recommendation.', ['Conflicts and priority of transactions', 'Record retention', 'Market manipulation']],
    ['A manager in a country without insider rules trades on inside information, as local law allows it.', 2, 'I(A), II(A).', 'The stricter of law and Standards applies.', ['No violation', 'Only the employer’s rule', 'Knowledge of the law and nonpublic information']],
  ], ['', '', '']);

  KT.chapter({
    id: 'cfa2eth/apply', level: 'II',
    kicker: 'CFA Level II · Ethical and Professional Standards',
    title: 'Application of the Code and Standards: Level II',
    lead: 'The rules are the same as at Level I. The exam is not: instead of a sentence there is a page of text, with three or four people, in which some suspicious details turn out to be harmless, and some harmless ones to be violations. This chapter teaches how to read such a page.',
    story: [
      ['al-read', '<rect x="20" y="8" width="52" height="48" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M28 20 H64 M28 30 H64 M28 40 H50" stroke="currentColor" stroke-width="3"/><circle cx="86" cy="34" r="12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M95 43 L108 56" stroke="var(--hero-accent)" stroke-width="4"/>', 'Reading a vignette', 'Red flag, resolution'],
      ['al-cases', '<path d="M60 10 V52 M30 20 H90" stroke="currentColor" stroke-width="3"/><path d="M18 38 L30 20 L42 38 Z" fill="var(--hero-accent)"/><path d="M78 38 L90 20 L102 38 Z" fill="currentColor" opacity=".7"/><path d="M44 54 H76" stroke="currentColor" stroke-width="4"/>', 'Casebook', 'Research, trading, clients'],
      ['al-multi', '<circle cx="48" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="74" cy="32" r="20" fill="var(--hero-accent)" opacity=".7"/>', 'Several at once', 'Which most directly?'],
      ['al-full', '<rect x="16" y="10" width="26" height="42" fill="currentColor" opacity=".5"/><rect x="48" y="10" width="26" height="42" fill="currentColor" opacity=".7"/><rect x="80" y="10" width="26" height="42" fill="var(--hero-accent)"/>', 'Full cases', 'Worked from start to end'],
    ],
    secs: [
      ['al-theory', 'Theory', 'Theory: what is new at Level II?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Code</b><p>General principles: integrity, clients first, competence, independence.</p></div>
<div><b>Standards</b><p>Seven groups, twenty-two standards: the enforceable rules.</p></div>
<div><b>Vignette</b><p>A page of text, with four questions.</p></div>
<div><b>Red flag</b><p>A detail that may be a violation, but it has to be decided from the rest.</p></div>
<div><b>Conflict of interest</b><p>Own interest, or that of another, against the client’s.</p></div>
<div><b>Disclosure</b><p>In advance, prominently, in plain words, without being asked.</p></div>
<div><b>Written consent</b><p>Where a competing interest harms the employer: before starting.</p></div>
<div><b>Recommended procedure</b><p>Advice to firms. Not following it is not automatically a violation.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1928 the case <b>Meinhard v. Salmon</b> was heard in New York. Two partners rented a hotel; when the lease ended, one of them took a much larger deal on the same land, and did not tell the other. Judge <b>Benjamin Cardozo</b> wrote that a trustee is held to something stricter than the morals of the market place. The idea of fiduciary duty, that whoever is trusted has to say more and take less than an ordinary trader, is the foundation of Standards III and VI. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>At Level I one asks: “which rule is this?” At Level II: “what exactly happened, was it resolved, and what should have been done?” The text decides, not what we suspect. What is not written has not happened.</p>
<table class="t"><tr><th></th><th>Level I</th><th>Level II</th></tr>
<tr><td>Text</td><td>one or two sentences</td><td>a page, several actors</td></tr>
<tr><td>Trap</td><td>similar rules</td><td>resolved red flag, important word in a half-sentence</td></tr>
<tr><td>Typical question</td><td>violated or not?</td><td>which act violates; which does not; what should have been done</td></tr>
<tr><td>Weight</td><td>15 to 20%</td><td>10 to 15%</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The actor is a member or candidate.</b> The Standards bind them, not the firm. It has to be checked who has the title.</p>
<p><b>2. The stricter rule applies.</b> Of the law and the Standards always the stricter.</p>
<p><b>3. Harm is not needed.</b> A violation is a violation even if the client earned on it.</p>
<p><b>4. Good intention is no defence.</b> Neither is ignorance, custom, or an order from above.</p>
</div>`],
      ['al-read', 'Reading a vignette', 'How to read a vignette', T`
<viz read>
<viz time>
<div class="compare">
<div class="card"><h4>Words that signal a violation</h4><p>“guaranteed”, “only to the largest clients”, “verbally”, “later”, “did not mention”, “from memory”, “all clients alike”, “as a favour”.</p></div>
<div class="card"><h4>Words that resolve it</h4><p>“with written consent”, “disclosed on the first page”, “simultaneously”, “pro rata”, “verified”, “with reference to the source”, “not material”.</p></div>
</div>`],
      ['al-cases', 'Casebook', 'Research, trading, clients, employers', T`
<viz rr>
<viz cc>
<viz ee>`],
      ['al-multi', 'Several at once', 'Several violations at once, and what would have solved them', T`
<viz xx>
<viz fix>
<deal ladder>
<div class="box key"><b>Specific before general.</b> If two rules fit, the more specific is usually the answer: performance presentation before misrepresentation, priority of transactions before loyalty.</div>`],
      ['al-full', 'Full cases', 'Three cases from start to end', T`
<h3>Case 1: the wine fund</h3>
<p>Leandro Fusi, CFA, advises private clients at Banca Terzo. He has collected wine for years. He begins to offer clients a new wine fund; first to five elderly clients with small accounts, “to see how it goes”. After it rises 12% he recommends 5% of the portfolio to everybody, by e-mail. At this time he mentions to clients that he is a member of the fund’s tasting committee, for 6,000 a year. The bank does not know of it. A large client cannot buy because the fund is full; Leandro sells them half of his own units.</p>
<table class="t"><tr><th>Act</th><th>Standard</th><th>What should have been done</th></tr>
<tr><td>Trying it on small clients</td><td>III(B) fair dealing, III(C) suitability</td><td>select by goals, inform all suitable clients at the same time</td></tr>
<tr><td>5% for everybody</td><td>III(C)</td><td>weight by client, on the basis of the policy statement</td></tr>
<tr><td>12% rise as the reason</td><td>V(A) reasonable basis</td><td>documented research: storage costs, liquidity, pricing</td></tr>
<tr><td>Committee fee, late disclosure</td><td>VI(A), IV(B)</td><td>written consent of the bank first; clients before the first recommendation</td></tr>
<tr><td>Selling own units</td><td>VI(B), III(A)</td><td>do not do it at all; the price could also be unfair</td></tr></table>
<h3>Case 2: the platform</h3>
<p>Imogen Achterberg, CFA, is responsible for checks at a lending platform, on which private investors finance small firms. She finds that a borrower sells energy drinks, and collects data of schoolchildren in a prize game. The founders ask her to approve 15% of the applications, whatever happens, and two friends’ firms “as a priority”. Investors who pay for the premium service see the applications a day earlier; the website does not mention it. Imogen has invested in a competitor of one applicant.</p>
<table class="t"><tr><th>Act</th><th>Standard</th><th>What should have been done</th></tr>
<tr><td>Data of children</td><td>I(A) knowledge of the law</td><td>legal opinion before approval; if unlawful, reject</td></tr>
<tr><td>Fixed proportion, friends</td><td>I(B), V(A)</td><td>refuse; same tests for everybody</td></tr>
<tr><td>A day earlier</td><td>III(B)</td><td>different levels of service are allowed, but disclosed, and may not disadvantage others. An earlier look at limited offers does.</td></tr>
<tr><td>Own investment</td><td>VI(A)</td><td>disclose to employer and investors, hand over this file</td></tr></table>
<h3>Case 3: where there is no violation</h3>
<p>Casimir Oduya, CFA, moves to a competitor. He does not have a non-compete agreement. Before leaving he tells his boss, returns all files, and takes nothing. At the new firm he looks up former clients in the telephone directory and calls them. In a presentation he shows his earlier results, with the permission of the old firm, noting where they were achieved, and that they were made by a team of three.</p>
<p><b>None of these is a violation.</b> Contacting clients after leaving is allowed if the data come from public sources, and there is no agreement against it. Earlier performance may be used with permission and an accurate description.</p>`],
      ['al-prac', 'In practice', 'How is it done in practice? When something seems wrong', T`
<ol class="steps">
<li><b>Record the facts</b><p>What did I see, when, in which document? Without judgement.</p></li>
<li><b>Look up the rules</b><span class="who">own, then compliance</span><p>Law, policy of the firm, Standards. The strictest counts.</p></li>
<li><b>Ask</b><p>Perhaps there is a disclosure I do not know of.</p></li>
<li><b>Report</b><span class="who">supervisor, compliance</span><p>In writing. The Standards do not in general require a report to the authorities, but the law may.</p></li>
<li><b>Dissociate</b><p>Take my name off, ask for other work. Staying silent means taking part.</p></li>
<li><b>If nothing changes</b><p>Resignation may be necessary. In exceptional cases the duty to the market and to clients comes before loyalty to the employer.</p></li>
</ol>`],
    ],
    deals: {
      ladder: { w: 740, h: 150, aria: 'From disclosure to refusal', nodes: { A: { x: 90, y: 65, label: 'Disclose', sub: 'client, employer', kind: 'me', w: 140 }, B: { x: 370, y: 65, label: 'Ask for consent', sub: 'in writing, before', kind: 'mkt', w: 150 }, C: { x: 650, y: 65, label: 'Do not do it', sub: 'consent is no help', kind: 'bank', w: 145 } }, edges: [{ from: 'A', to: 'B', label: 'competes', sub: 'with employer', color: 'c4' }, { from: 'B', to: 'C', label: 'against', sub: 'client, market', color: 'c2' }], caption: 'Three steps. The more directly an act harms the client or the market, the further to the right.' },
    },
    viz: { read: vizRead, time: vizTime, rr: vizR, cc: vizC, ee: vizE, xx: vizX, fix: vizFix },
    qa: [
      ['How do you analyse an ethics vignette?', 'I note the actors, their roles and whom they owe a duty. I mark every suspicious detail, and look for whether the text resolves it with disclosure, consent or verification. To what remains I assign the most specific Standard, and state what should have been done. I assume nothing that is not in the text.', ['actor, duty', 'resolved or not', 'specific Standard']],
      ['May different levels of service be offered to clients?', 'Yes, if this is disclosed to all clients, available to those willing to pay for it, and does not disadvantage others. Recommendations and changes in them must be disseminated fairly. Calling large clients an hour earlier with a new recommendation is therefore a violation.', ['disclosure', 'no disadvantage', 'fair dissemination']],
      ['When is disclosure not enough?', 'Where the act itself is directed against the client or the market: trading on inside information, manipulation, front running, or giving up independence for payment. If the interest competes with that of the employer, written consent is needed in advance. Disclosure handles conflicts, but does not justify prohibited acts.', ['prohibited acts', 'written consent', 'conflict managed']],
      ['What may an employee take when leaving?', 'Skills, experience and publicly available information. Client lists, models, records and files belong to the employer, whatever the form. Preparations are allowed if they do not conflict with work, but clients may not be solicited before leaving. After it they may be, in the absence of an agreement, from public information.', ['records remain', 'preparation allowed', 'no solicitation before']],
      ['What should a supervisor do after discovering a violation?', 'Investigate at once to find the extent, limit the activity of the employee meanwhile, and increase supervision. A warning or a promise is not enough. If the compliance system is inadequate, they should state this in writing and decline supervisory responsibility until it is corrected.', ['investigation', 'limiting activity', 'adequate system']],
    ],
    probs: [
      ['The lunch', 'Hedda Lindqvist, CFA, meets the finance director of a listed retailer, who says: “next week’s numbers will please you”. She raises her forecast in the afternoon. The report mentions “our own checks in shops”, which did take place. Evaluate.', [
        ['Is it material?', 'Yes: it hints at results before publication, from a reliable source.'],
        ['Is it nonpublic?', 'Yes, it was said to one person.'],
        ['Mosaic theory?', 'It would apply if she had relied only on the shop checks. But she raised the forecast after the hint.'],
        ['Conclusion', 'Violation of II(A). She should have urged publication, informed compliance, and refrained from trading and recommendation.']]],
      ['Allocation', 'A manager gets 40,000 of the 200,000 units ordered in a new issue. Accounts: A 100,000, B 60,000, C 40,000 (own family, normal client). Fair allocation?', [
        ['Proportion', T`$$\frac{40{,}000}{200{,}000} = 20\%$$`],
        ['Distribution', T`$$A: 20{,}000,\quad B: 12{,}000,\quad C: 8{,}000$$`],
        ['Reasoning', 'The family account is a normal client, so it gets the same proportion. A private account of the manager would come last, and could be excluded from new issues.']]],
      ['The brochure', '“Our growth composite returned 14% a year (gross of fees). It contains our 11 current accounts. Past performance guarantees that our process works.” Three mistakes?', [
        ['1.', 'Only current accounts: closed ones are missing, III(D).'],
        ['2.', '“Guarantees”: I(C).'],
        ['3.', 'Gross return is allowed if labelled, but net would be fairer; the real third mistake is that period and benchmark are missing, so the statement is not complete.']]],
      ['The new job', 'Taro Weiss, a Level III candidate, writes in a profile: “CFA III (candidate), top 10% at Level II”. In the interview he shows a model he wrote at the old employer. Evaluate.', [
        ['Title', 'The designation may not be used partially: there is no “CFA III”. “Level III candidate” is correct. VII(B).'],
        ['Top 10%', 'Must be true and provable; claiming superiority on this basis is a violation.'],
        ['Model', 'What was made at work belongs to the employer: IV(A). It may be rebuilt from knowledge.']]],
    ],
    vignette: '<p><b>Case.</b> Petronella Vance, CFA, manages accounts at Kestrel Capital and supervises two analysts. One of them, Jory Amsel, a Level II candidate, covers shipping. Jory’s sister is head of sales at Norfjord Lines; he disclosed this to Petronella and in every report. Norfjord invites analysts to a new terminal; Jory’s employer pays the flight, Norfjord a sandwich lunch. There a dock worker says ships have been waiting longer than usual. With public data on arrivals Jory calculates lower volumes, and lowers the recommendation.</p><p>Kestrel publishes it at 9 a.m. on its website and by e-mail to all clients. At 8.30 Petronella sold the Norfjord shares in her personal account. A pension fund client had asked for a “low risk” portfolio; Petronella holds 25% of it in one shipping company, because she “knows the sector”. A grateful client offers her two weeks in a holiday home if the account beats the benchmark by 2%. She tells her boss verbally, who nods.</p><p>The second analyst, Lux Ferrante, was found last month to have copied two pages from a competitor’s report. Petronella warned Lux, who promised it would not happen again.</p>',
    mcq: [
      ['Jory’s relationship with Norfjord:', ['violates VI(A)', 'is no violation, as it was disclosed', 'violates I(B)'], 1, 'The red flag was resolved.'],
      ['Accepting the lunch:', ['is no violation', 'violates I(B)', 'requires written consent'], 0, 'Modest, business related.'],
      ['The basis of Jory’s downgrade:', ['is inside information', 'is permitted under mosaic theory', 'lacks a reasonable basis'], 1, 'Nonmaterial nonpublic and public information.'],
      ['Petronella’s sale at 8.30:', ['is allowed, because she sold', 'violates priority of transactions', 'is allowed, because the amount was small'], 1, 'VI(B). Clients did not yet know the change.'],
      ['The way the recommendation was disseminated at 9:', ['is fair', 'violates III(B)', 'violates V(B)'], 0, 'To everybody at the same time.'],
      ['The 25% shipping share in the pension fund:', ['is suitable, as she knows the sector', 'violates III(C)', 'violates only V(C)'], 1, 'Concentration against a low-risk mandate.'],
      ['The holiday home:', ['is allowed with verbal consent', 'requires written consent of all parties involved', 'only has to be disclosed to the client'], 1, 'IV(B): additional compensation dependent on performance.'],
      ['Lux’s act violates first of all:', ['I(C) misrepresentation', 'III(E) confidentiality', 'II(B) market manipulation'], 0, 'Plagiarism.'],
      ['Petronella’s reaction to Lux:', ['is sufficient', 'violates IV(C)', 'is only a matter for the employer'], 1, 'She should have investigated and restricted.'],
      ['Jory may write on his card:', ['“CFA Level II”', '“CFA (candidate)”', 'nothing with CFA as a title; candidacy only as a fact in a text'], 2, 'Candidate status is not a designation and may not stand behind the name like a title. In a text one may state truthfully that one is a registered candidate.'],
      ['If local law were laxer than the Standards, Petronella must follow:', ['the law', 'the Standards', 'the custom of the firm'], 1, 'The stricter.'],
      ['For Petronella’s 8.30 sale the clients lost nothing. This:', ['does not matter for the violation', 'cancels the violation', 'makes disclosure sufficient'], 0, 'Standard VI(B) requires clients to have an adequate opportunity to act first. Whether they actually suffered harm plays no role.'],
    ],
    sum: {
      formTitle: 'The most frequent decisions',
      formHead: ['Situation', 'Decision', 'Standard'],
      formulas: [['Own shares recommended', 'disclose', 'VI(A)'], ['Bonus from a client', 'written consent', 'IV(B)'], ['Gift from a client', 'disclose to employer', 'I(B)'], ['Gift from a company covered', 'refuse unless token', 'I(B)'], ['Information from a director', 'urge publication, do not trade', 'II(A)'], ['Violation by a subordinate', 'investigate, restrict', 'IV(C)'], ['Leaving', 'take nothing, do not solicit before', 'IV(A)']],
      mistakes: [['A suspicious detail = violation.', 'See whether the text resolves it.'], ['Disclosure solves everything.', 'Prohibited acts it does not.'], ['No loss, no violation.', 'Harm is not needed.'], ['Not following a recommended procedure = violation.', 'Not automatically.']],
      terms: [['fiduciary duty', 'duty of someone trusted with another’s interests'], ['mosaic theory', 'conclusion from public and nonmaterial information'], ['front running', 'trading ahead of client orders'], ['restricted list', 'companies without recommendation'], ['firewall', 'separation of departments'], ['soft dollars', 'services paid from client commissions']],
      goals: [['Evaluate practices and conduct against the Code and Standards', '<a href="#al-cases">Part 2</a>, <a href="#al-full">Part 4</a>, P1–P4'], ['Explain why they violate or do not', '<a href="#al-read">Part 1</a>, <a href="#al-multi">Part 3</a>, T1–T5']],
      note: 'Every Standard one by one, with many cases: <a href="#/cfa1eth27">Ethics, 2027 modules</a> (from 2027 Level II has one module per Standard as well). Basics: <a href="#/cfa1eth/apply">Ethics Application, Level I</a>. Previous: <a href="#/cfa2pm/active">Active Portfolio Management</a>.',
    },
    defs: {},
    symbols: [],
    terms: [['pro rata', 'In proportion.'], ['mosaic theory', 'Conclusion from public and nonmaterial nonpublic information.'], ['restricted list', 'Companies about which only facts are published.'], ['non-compete agreement', 'Contract forbidding work for a competitor for a time.'], ['policy statement', 'Written goals and constraints of the client.'], ['trustee', 'Someone who manages the property of others for them.'], ['compliance officer', 'Person responsible for observing rules.'], ['composite', 'Group of accounts with a similar strategy.']],
  });
})();
