/* CFA Level I · Ethical and Professional Standards · Reading 91 (second half): Guidance for Standards IV to VII
   Follows the objectives of the 2026 reading. The guidance is summarized in our own words; all cases and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, caseLab, bars, F, P, PP, p0, p1, n0, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizCheck(root) {
    const f = frame(root, 'How many trades does a supervisor have to check?', 'An employee breaks the rules in a part of their trades. The supervisor looks at randomly chosen trades every month. (Own illustration, not exam material.)');
    const v = slider(f.ctr, { label: 'Share of bad trades', min: 0.01, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Trades checked a month', min: 0, max: 60, step: 1, value: 10, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Recognizes it, if looked at', min: 0.2, max: 1, step: 0.05, value: 0.8, format: p0 }, upd);
    function upd() {
      const q = v.value * h.value, D = k => 1 - (1 - q) ** k, d = D(n.value), y = 1 - (1 - d) ** 6;
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, 60], label: 'Trades checked a month', format: n0 }, y: { domain: [0, 1], label: 'Chance of finding it', format: p0 }, legend: [{ label: 'within one month', color: C1 }, { label: 'within six months', color: C3 }], series: [{ type: 'line', data: linspace(0, 60, 60).map(k => [k, D(k)]), color: C1, width: 3 }, { type: 'line', data: linspace(0, 60, 60).map(k => [k, 1 - (1 - D(k)) ** 6]), color: C3, width: 3 }, { type: 'points', data: [[n.value, d]], color: C1, r: 6 }, { type: 'points', data: [[n.value, y]], color: C3, r: 6 }] });
      f.out.innerHTML = `<span>Found in a month: <b>${p0(d)}</b></span><span>Found within half a year: <b>${p0(y)}</b></span>`;
      explain(f.calc, [
        ['Chance that one checked trade is bad and is recognized:', T`${F(v.value)}\cdot ${F(h.value)} = ${F(q, 3)}`],
        [`None is found among ${n.value} trades:`, T`(1 - ${F(q, 3)})^{${n.value}} = ${P(1 - d, 0)}`],
        ['At least one is found in a month, and in six months:', T`1 - ${F(1 - d)} = ${P(d, 0)},\qquad 1 - (1 - ${F(d)})^{6} = ${P(y, 0)}`],
        [n.value === 0 ? 'Nobody looks at anything: this is not a reasonable effort, whatever the policy says.' : 'Not every trade has to be checked. A regular sample finds repeated violations sooner or later: this is a reasonable effort.', null],
      ]);
    }
    upd();
  }

  function vizScen(root) {
    const f = frame(root, 'Leaving out the bad case', 'A structured product. The analyst has three scenarios, but the brochure shows only two.');
    const p = slider(f.ctr, { label: 'Probability of the bad case', min: 0, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Return in the bad case', min: -0.6, max: 0, step: 0.02, value: -0.3, format: p0 }, upd);
    function upd() {
      const g = 0.09, m = 0.05, rest = 1 - p.value, pg = rest * 0.4, pm = rest * 0.6, sh = 0.4 * g + 0.6 * m, tr = pg * g + pm * m + p.value * b.value, k = 100;
      const row = (l, x, c) => ({ label: l, off: x >= 0 ? 80 : 80 + x * k, w: Math.abs(x) * k, color: c, text: p1(x) });
      f.plot.innerHTML = bars([row('Good case', g, C3), row('Medium case', m, C1), row('Bad case (left out)', b.value, C2), row('Expected, as shown', sh, C4), row('Expected, in truth', tr, tr < 0 ? C2 : C4)]);
      f.out.innerHTML = `<span>The brochure suggests: <b>${p1(sh)}</b></span><span>In truth: <b>${p1(tr)}</b></span>`;
      explain(f.calc, [
        ['What the brochure suggests, from the two good cases (weights 40 and 60%):', T`0.4\cdot 9\% + 0.6\cdot 5\% = ${P(sh, 1)}`],
        ['With all three cases:', T`${F(pg)}\cdot 9\% + ${F(pm)}\cdot 5\% + ${F(p.value)}\cdot ${PP(b.value, 0)} = ${P(tr, 1)}`],
        ['V(A): the analysis has to test unfavourable cases too. V(B): the client has to be told about the risk. A third rule may also be involved: misleading by omission, I(C).', null],
      ]);
    }
    upd();
  }

  const vizFour = root => caseLab(root, 'Standards IV and V: violation or not?', 'Decide first, then read the reason.', [
    ['While still employed, Bruno registers his future company and rents an office, on his days off.', 1, 'IV(A).', 'Preparation is allowed, if it does not harm the employer and does not take up working time.'],
    ['In his notice period Bruno invites two clients to lunch, and tells them they may come with him.', 0, 'IV(A).', 'Soliciting clients before leaving is forbidden.'],
    ['After leaving, Bruno calls former clients whose numbers he found on the internet. He has no non-compete agreement.', 1, 'IV(A).', 'Names in his head and public data are not the property of the employer.'],
    ['An analyst rebuilds from memory, at a new employer, a model they had made at the previous one, and collects the supporting data again from public sources.', 1, 'IV(A), V(C).', 'Knowledge may be taken along. Files may not.'],
    ['A client offers a week at the seaside if the return is above 10% this year. The adviser tells the employer orally, over coffee.', 0, 'IV(B).', 'Extra compensation depending on future results: written consent is needed from everyone involved.'],
    ['An employee copies documents and hands them to the regulator, because the firm goes on cheating clients in spite of repeated warnings.', 1, 'IV(A).', 'Protecting clients and markets comes before loyalty to the employer, if there is no personal gain.'],
    ['A new head of department finds that there are no compliance procedures. She accepts the post, and “will sort it out next year”.', 0, 'IV(C).', 'She should decline supervisory responsibility in writing until there are proper procedures.'],
    ['An employee hid their trades in a relative’s name. The supervisor had trained staff and regularly checked statements.', 1, 'IV(C).', 'Reasonable efforts are required, not infallibility.'],
    ['An analyst recommends a share on the basis of a study bought from outside, without examining its assumptions.', 0, 'V(A).', 'Outside research may be used, but its quality has to be checked.'],
    ['An analyst does not agree with the well-founded opinion of the team, and leaves their name on the report.', 1, 'V(A).', 'They need not remove it, if the opinion has a reasonable and adequate basis.'],
    ['“Profit will grow by 15% next year.” There is only an estimate behind it.', 0, 'V(B).', 'Opinion presented as a fact. Correctly: “we expect…”.'],
    ['The small-company fund has been buying medium-sized companies for a year. Clients are not told.', 0, 'V(B).', 'Material change in the process: has to be disclosed promptly.'],
  ]);

  const vizSix = root => caseLab(root, 'Standards VI and VII: violation or not?', 'Decide first, then read the reason.', [
    ['An analyst inherits shares of the company they follow. They tell their employer, and mention it in the next report.', 1, 'VI(A).', 'Full disclosure to employer and readers.'],
    ['“Our firm may from time to time have interests in the companies mentioned.” In small print on the last page.', 0, 'VI(A).', 'Disclosure has to be prominent, specific and in plain language.'],
    ['An analyst sells their own shares, while the firm’s recommendation is “buy”. They have approval, and no client is affected.', 1, 'VI(B).', 'Trading contrary to the recommendation is not forbidden if clients are not disadvantaged and rules are kept.'],
    ['A manager buys for themselves in the morning, and sends out the “buy” recommendation in the afternoon.', 0, 'VI(B).', 'Clients must have an adequate opportunity first.'],
    ['The manager’s parents are ordinary fee-paying clients. To be on the safe side the manager always executes their orders last.', 0, 'VI(B), III(B).', 'Fee-paying family accounts have to be treated like any other client account.'],
    ['An accountant gets 10% of the fee for every client they send. The adviser tells the client before signing.', 1, 'VI(C).', 'Disclosed in time, so the client can judge the recommendation.'],
    ['After the exam: “It was terribly hard, I hardly finished in time.”', 1, 'VII(A).', 'General impression, does not reveal content.'],
    ['After the exam: “It was not worth learning swaps.”', 0, 'VII(A).', 'Reveals that a topic did not come up.'],
    ['A blog post says that CFA Institute fees are far too high.', 1, 'VII(A).', 'Criticism is free.'],
    ['“As a CFA charterholder I achieve a higher return than others.”', 0, 'VII(B).', 'The designation must not be linked with results.'],
    ['“I passed all three exams at the first attempt, in three years.” It is true.', 1, 'VII(B).', 'A fact may be stated, if no superior ability is concluded from it.'],
    ['The member has not paid the yearly fee, but the letters CFA are still on their card.', 0, 'VII(B).', 'The right to use it is suspended until it is settled.'],
  ]);

  KT.chapter({
    id: 'cfa1eth/guide2',
    kicker: 'CFA Level I · Ethics · Reading 91, second half',
    title: 'Guidance for Standards IV to VII',
    lead: 'What may I take with me when I change jobs? How much research is enough for a recommendation? When is it enough to disclose a conflict, and when is it not? The second half is about employers, daily work, conflicts of interest, and those three letters after the name.',
    story: [
      ['g2-four', '<rect x="22" y="24" width="76" height="34" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M46 24 V14 H74 V24" fill="none" stroke="currentColor" stroke-width="4"/><path d="M22 40 H98" stroke="var(--hero-accent)" stroke-width="4"/>', 'Employer', 'Loyalty and supervision'],
      ['g2-five', '<path d="M14 54 V12 M14 54 H70" stroke="currentColor" stroke-width="3"/><path d="M18 46 L32 32 L44 38 L64 16" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="86" cy="30" r="14" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M96 41 L110 56" stroke="var(--hero-accent)" stroke-width="5"/>', 'Analysis', 'Is there work behind it?'],
      ['g2-six', '<path d="M60 32 L20 14 M60 32 L20 50" stroke="currentColor" stroke-width="4"/><path d="M60 32 H108" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="60" cy="32" r="8" fill="var(--hero-accent)"/>', 'Conflicts', 'Avoid or disclose'],
      ['g2-seven', '<rect x="16" y="12" width="88" height="42" rx="5" fill="none" stroke="currentColor" stroke-width="3"/><path d="M28 26 H60" stroke="currentColor" stroke-width="4"/><path d="M68 26 H90" stroke="var(--hero-accent)" stroke-width="6"/><path d="M28 40 H76" stroke="currentColor" stroke-width="3"/>', 'The three letters', 'On the business card'],
    ],
    secs: [
      ['g2-theory', 'Theory', 'Theory: whose interest comes first?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Conflict of interest</b><p>Another interest could reasonably influence my judgement, even if I decide well in the end.</p></div>
<div><b>Beneficial owner</b><p>Who enjoys the benefit of the security or controls it, regardless of whose name it is in.</p></div>
<div><b>Front-running</b><p>Trading for myself before the client’s order.</p></div>
<div><b>Blackout period</b><p>Time during which employees may not trade.</p></div>
<div><b>Non-compete agreement</b><p>Contract that restricts competing after leaving.</p></div>
<div><b>Reasonable basis</b><p>Appropriate, verified work behind a decision.</p></div>
<div><b>Third-party research</b><p>Research made by another firm.</p></div>
<div><b>Referral fee</b><p>Benefit for sending a client.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In <b>1776</b> Adam Smith wrote about the directors of large companies: since they manage other people’s money, one cannot expect them to watch over it as anxiously as they would over their own. The modern economic version is the <b>principal–agent problem</b>: whoever acts on behalf of another has their own interest too, and the principal does not see everything. In the 1970s <b>Michael Jensen</b> and <b>William Meckling</b> worked it out in detail. There are three solutions: <i>remove</i> the other interest, <i>make it visible</i>, or <i>monitor</i>. Standards IV to VI use all three. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the order of duties</h3>
<deal order>
<p>Most of the cases in this chapter can be decided if we know the order. Integrity of the market and the client come first, then the employer, and only then we.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Loyalty has a limit.</b> The employer may expect my knowledge and my time, but not a violation. Loyalty does not oblige me to keep silent about deceiving clients.</p>
<p><b>2. A conflict is not yet a sin.</b> It is a situation, not an act. The violation begins where I do not handle it.</p>
<p><b>3. Disclosure is not a cure-all.</b> The client often cannot judge how much a conflict distorts the advice. So avoidance is the better solution, if it is reasonably possible.</p>
<p><b>4. The value of the charter is common property.</b> Whoever cheats or boasts takes something from everyone who has it.</p>
</div>`],
      ['g2-four', 'Standard IV', 'Standard IV: Duties to Employers', T`
<h3>IV(A) Loyalty</h3>
<table class="t"><tr><th>When?</th><th>Allowed</th><th>Forbidden</th></tr>
<tr><td><b>While employed</b></td><td>looking for a job, preparing in free time, registering a company</td><td>soliciting clients, copying files, taking business opportunities, self-dealing</td></tr>
<tr><td><b>After leaving</b></td><td>general knowledge and experience, names remembered, public contact data</td><td>client lists, models, documents; breaking a valid non-compete agreement</td></tr></table>
<ul>
<li><b>Files belong to the firm</b> even if they are on my own phone, and even if I made them.</li>
<li><b>Second job:</b> if it competes with the employer, written notice (what, for how long, for how much) and consent in advance.</li>
<li><b>Contractors</b> follow the terms of their contract.</li>
<li><b>Whistleblowing</b> is allowed if it protects clients or the market, and is not done for personal gain.</li>
<li><b>Social media:</b> the firm’s policy applies, especially when leaving. A separate professional account is recommended.</li>
</ul>
<h3>IV(B) Additional Compensation Arrangements</h3>
<div class="compare">
<div><b>Bonus for future results</b><p>“If you earn more than 10%, you will get…” → <b>written consent</b> of all parties, in advance.</p></div>
<div><b>Gift for past work</b><p>“Thank you for last year” → <b>disclosure</b> to the employer. This is I(B).</p></div>
</div>
<p>E-mail counts as writing. Non-monetary benefits count as well.</p>
<h3>IV(C) Responsibilities of Supervisors</h3>
<p><b>Required:</b> reasonable efforts to <b>prevent and detect</b> violations. The task may be delegated, the responsibility may not.</p>
<ol class="steps">
<li><b>Is there a proper system?</b><p>Clearly written, understandable, with a responsible person, training, checks and consequences. If there is not, and the firm does not make one: <b>decline the supervisory role in writing</b>.</p></li>
<li><b>Is it working?</b><p>Reminders, regular checks. A policy in a drawer is not enough.</p></li>
<li><b>Suspicion</b><p>Prompt, thorough investigation. Until it ends, restrict or closely monitor the activity of the person. A promise that “it will not happen again” is not enough.</p></li>
</ol>
<p><b>Recommended:</b> keep the code of ethics separate from compliance procedures, and do not have incentives that reward violations.</p>
<viz check>`],
      ['g2-five', 'Standard V', 'Standard V: Analysis, Recommendations, and Actions', T`
<h3>V(A) Diligence and Reasonable Basis</h3>
<p>How much research is enough? It depends on the role, the product and the available support. For a complicated product, more. Things to consider: state of the economy and the industry, financial results, fees, limits of the model, whether the comparison is right.</p>
<p><b>Outside research</b> may be used if we check: are the assumptions sensible? is it rigorous? is it recent? is it independent? <b>Group report:</b> if the common opinion has a reasonable basis, my name may stay on it even if I do not agree. <b>Model:</b> test it for bad cases too.</p>
<viz scen>
<h3>V(B) Communication with Clients and Prospective Clients</h3>
<table class="t"><tr><th>What has to be told?</th><th>In detail</th></tr>
<tr><td>Nature and <b>costs</b> of services</td><td>At the start, and whenever it changes. Not always an exact amount, but reasonably detailed. Costs of third parties too.</td></tr>
<tr><td>The investment <b>process</b></td><td>How we choose. Material changes promptly.</td></tr>
<tr><td>Significant <b>limits and risks</b></td><td><b>Liquidity</b> (how easily can one get out?), <b>capacity</b> (how much money can the strategy bear?), leverage, model.</td></tr>
<tr><td><b>Important factors</b></td><td>What the decision really depends on.</td></tr>
<tr><td><b>Fact and opinion</b> separately</td><td>A forecast is never a fact, even if a model calculated it.</td></tr></table>
<p>Applies to every form of communication: report, e-mail, talk, social media.</p>
<h3>V(C) Record Retention</h3>
<p><b>Required:</b> keep records that support the recommendations and client communication. They are the <b>property of the firm</b>. After changing jobs the support has to be recreated from public or company sources, not from memory. <b>Recommended:</b> if there is no other rule, at least <b>seven years</b>.</p>
<viz four>`],
      ['g2-six', 'Standard VI', 'Standard VI: Conflicts of Interest', T`
<h3>VI(A) Avoid or Disclose Conflicts</h3>
<ol class="steps">
<li><b>Can it reasonably be avoided?</b><p>Sell it, hand over the task, step out of the decision.</p></li>
<li><b>If not: full and fair disclosure</b><p>To clients, prospective clients and the employer. <b>Prominent, in plain language, effective.</b></p></li>
<li><b>Update it if it changes.</b></li>
</ol>
<p>Typical sources: own shares in the company recommended, membership on a board, market making, banking relationship, special bonus, commission.</p>
<h3>VI(B) Priority of Transactions</h3>
<deal prio>
<ul>
<li>Clients have to be given an <b>adequate opportunity</b> to act on a recommendation before we trade ourselves.</li>
<li>Own trades are not forbidden, not even contrary to the recommendation. They must not put clients at a disadvantage.</li>
<li>Family members who are fee-paying clients are to be treated <b>like any other client</b>: neither before, nor after them.</li>
</ul>
<p><b>Recommended for firms:</b> limits on IPOs and private placements, blackout periods, prior approval, duplicate confirmations, disclosure of holdings.</p>
<h3>VI(C) Referral Fees</h3>
<p>Everything received or paid for a recommendation has to be disclosed: money, research, other services. <b>Before</b> the client signs, so that they can judge the full cost and partiality. The employer should be updated at least quarterly (recommended).</p>`],
      ['g2-seven', 'Standard VII', 'Standard VII: Member and candidate responsibilities', T`
<h3>VII(A) Conduct as Participants in CFA Institute Programs</h3>
<div class="compare">
<div><b>Free</b><p>Opinion on the program, criticism, general impressions, discussion of the public curriculum.</p></div>
<div><b>Forbidden</b><p>Cheating on any exam. Breaking exam room rules. Revealing questions, <b>topics, formulas</b>, and what did <b>not</b> come up. False annual statement. For volunteers: any information about questions and grading.</p></div>
</div>
<h3>VII(B) Reference to CFA Institute, the CFA Designation, and the CFA Program</h3>
<table class="t"><tr><th>Correct</th><th>Wrong</th><th>Why?</th></tr>
<tr><td>Anna Weiss, CFA</td><td>Anna Weiss, CFA, with an unpaid fee</td><td>it needs yearly payment and a yearly statement</td></tr>
<tr><td>Level III candidate in the CFA Program (registered)</td><td>CFA Level II; CFA (expected 2028)</td><td>there is no partial or expected designation</td></tr>
<tr><td>“I passed all three exams in three years.”</td><td>“…so I am a better analyst.”</td><td>fact yes, exaggeration no</td></tr>
<tr><td>“The program demands wide knowledge.”</td><td>“CFA charterholders earn higher returns.”</td><td>must not promise results</td></tr></table>
<viz six>`],
      ['g2-prac', 'In practice', 'How is it done in practice? Changing jobs correctly', T`
<p>Lucia Marin manages money for wealthy families. She has received a better offer, and would like to leave without breaking any rule.</p>
<ol class="steps">
<li><b>Before giving notice</b><span class="who">Lucia</span><p>Has her contract examined by a lawyer. There is a six-month non-solicitation clause for current clients. She signs with the new employer, but tells clients nothing.</p></li>
<li><b>Notice</b><p>One month. Until then she works as before, and does not postpone any trade to take it with her.</p></li>
<li><b>Data</b><p>Deletes work e-mails and documents from her own phone with the help of IT, and has this confirmed in writing. She does not send anything to her private address.</p></li>
<li><b>Handover</b><p>Prepares a summary of every client for her successor. The firm writes to the clients.</p></li>
<li><b>Social media</b><p>She changes her profile only after her last day. She does not write “contact me in my new place” to client contacts for six months.</p></li>
<li><b>At the new firm</b><p>For her favourite share recommendation she collects all the data again from annual reports. The first new report is based on this, and not on memory.</p></li>
<li><b>After six months</b><p>She may contact former clients with publicly available data.</p></li>
</ol>`],
    ],
    deals: {
      order: { w: 760, h: 155, aria: 'Order of duties', nodes: { M: { x: 90, y: 55, label: 'Market', sub: 'its integrity', kind: 'bank', w: 130 }, C: { x: 290, y: 55, label: 'Client', sub: 'its interest', kind: 'bank', w: 130 }, E: { x: 490, y: 55, label: 'Employer', sub: 'loyalty', kind: 'bank', w: 130 }, I: { x: 680, y: 55, label: 'Myself', sub: 'last', kind: 'me', w: 110 } }, edges: [{ from: 'M', to: 'C', color: 'c1' }, { from: 'C', to: 'E', color: 'c1' }, { from: 'E', to: 'I', color: 'c1' }], caption: 'If two duties conflict, the one further to the left wins.' },
      prio: { w: 760, h: 155, aria: 'Order of transactions', nodes: { R: { x: 100, y: 55, label: 'Recommendation', sub: 'sent to everyone', kind: 'mkt', w: 150 }, C: { x: 315, y: 55, label: 'Clients', sub: 'time to act', kind: 'bank', w: 130 }, E: { x: 510, y: 55, label: 'Firm', sub: 'own account', kind: 'bank', w: 120 }, I: { x: 690, y: 55, label: 'Employee', sub: 'with approval', kind: 'me', w: 120 } }, edges: [{ from: 'R', to: 'C', color: 'c3' }, { from: 'C', to: 'E', color: 'c1' }, { from: 'E', to: 'I', color: 'c1' }] },
    },
    viz: { check: vizCheck, scen: vizScen, four: vizFour, six: vizSix },
    qa: [
      ['What may, and what may not, an employee do before and after leaving?', 'Before leaving they may prepare: may look for a job, register a company, in their own time. They must not solicit clients, copy documents, or neglect their work. After leaving they may use general knowledge and experience, and may contact former clients from public sources, unless a valid agreement forbids it. Client lists, models and documents belong to the former employer, even if the employee created them.', ['preparation allowed', 'no soliciting', 'general knowledge', 'documents belong to the firm']],
      ['When is written consent needed for extra compensation, and when is disclosure enough?', 'If the benefit depends on future performance, or competes with the interest of the employer, IV(B) requires written consent in advance from all parties involved. If a client gives a gift afterwards, unexpectedly, for past work, I(B) requires disclosure to the employer. The reason for the difference: a promise for the future may make one favour one client at the expense of others.', ['future performance', 'written, in advance', 'past work', 'favouring risk']],
      ['What counts as a reasonable effort by a supervisor?', 'There has to be a clearly written, communicated compliance system that meets the requirements, with training, regular checks and consequences. The supervisor has to try both to prevent and to detect violations. In case of suspicion they have to investigate promptly, and limit the activity of the employee until the end. If the system is inadequate and is not improved, supervisory responsibility has to be declined in writing. A well-hidden violation does not automatically mean a violation by the supervisor.', ['prevent and detect', 'investigate, restrict', 'decline in writing', 'delegation does not relieve']],
      ['What must be disclosed to clients under V(B)?', 'The nature and the costs of services; the basic format and principles of the investment process, and its material changes promptly; significant limitations and risks, such as liquidity and capacity; the factors that are important for the decision. Facts and opinions have to be clearly separated. This applies to every form of communication.', ['services and costs', 'process and changes', 'risks and limits', 'fact versus opinion']],
      ['Why is it not always enough to disclose a conflict of interest?', 'Disclosure leaves the client with the task of judging how much the conflict distorts the advice, though they often lack the knowledge for it. It does not reduce the distortion itself. The present rule therefore puts avoidance first where it is reasonably possible. Where it is not, disclosure has to be full, prominent, and in plain language, so that it is really useful.', ['burden on the client', 'distortion remains', 'avoid if possible', 'prominent, plain, effective']],
      ['What may a candidate say about the exam, and how may they refer to the program?', 'They may tell their general impressions and criticize the program, and may discuss the public curriculum. They must not reveal questions, topics, formulas or what was missing. They may say that they are a registered candidate for a certain level, or that they passed a level. They must not use a partial or expected designation, and must not claim that they are better because of it.', ['impressions allowed', 'topics confidential', 'no partial designation', 'no superiority']],
    ],
    probs: [
      ['Where does it go wrong?', 'Oscar Lind, an analyst, is on the board of a listed company, for which he gets share options. He covers a competitor in his work, and his employer does not know about the board seat. List the violated rules.', [
        ['VI(A)', 'Board membership and options are a conflict of interest: he should have told the employer and the readers.'],
        ['IV(B)', 'Compensation from outside, which may conflict with the employer’s interest: written consent is needed.'],
        ['II(A)', 'As a board member he regularly gets material nonpublic information about the industry. This is a danger, even if there is no violation yet.'],
        ['Solution', 'He should give up one of the two: avoidance is better here than disclosure.']]],
      ['How much should be checked?', 'About 4% of an employee’s trades break the rules, and the supervisor recognizes 75% of them when looking at them. They check 20 trades a month. What is the chance that it comes to light within a month? And in three months?', [
        ['One trade', T`$$0.04\cdot 0.75 = 0.03$$`],
        ['One month', T`$$1 - 0.97^{20} = 45.6\%$$`],
        ['Three months', T`$$1 - 0.97^{60} = 83.9\%$$`],
        ['Meaning', 'Regular sampling finds repeated violations with a high probability, without having to look at everything.']]],
      ['Fact or opinion?', 'Correct these: (a) “The price will reach 50 by the end of the year.” (b) “The reserves of the mine are 3 million tonnes.” (Estimate of the company.) (c) “Dividends rose by 8% last year.” (From the annual report.)', [
        ['(a)', '“In our opinion the price may reach 50 by the end of the year, if…”, with the conditions given.'],
        ['(b)', '“According to the estimate of the company 3 million tonnes.”'],
        ['(c)', 'This is a fact, it may stay.']]],
      ['Fees over time', 'An adviser forgets to tell clients that from next year the fee rises from 0.8% to 1.1%. The average account is 250 thousand euros, and there are 120 clients. What is the extra cost in a year? Which rule is violated?', [
        ['One client', T`$$250{,}000\cdot(1.1\% - 0.8\%) = 750\ \text{euros}$$`],
        ['Together', T`$$120\cdot 750 = 90{,}000\ \text{euros}$$`],
        ['Rule', 'V(B): costs have to be disclosed not only at the start, but also when they change.']]],
    ],
    mcq: [
      ['Which is allowed before leaving the employer?', ['Registering a new company in free time', 'Calling clients about the move', 'Saving the client list to a private drive'], 0, 'Preparation is allowed, soliciting and copying are not.'],
      ['A model made during working hours belongs to:', ['the analyst', 'the employer', 'both'], 1, 'The knowledge may be taken along, the file may not.'],
      ['A client promises a bonus for next year’s performance. The adviser needs:', ['nothing if it is small', 'written consent in advance from all parties involved', 'oral notice to the boss'], 1, 'IV(B).'],
      ['A manager finds the compliance system inadequate, and the firm does not improve it. They should:', ['carry on and document it', 'decline supervisory responsibility in writing', 'report it to CFA Institute'], 1, 'Until proper procedures are adopted.'],
      ['An employee is suspected of a violation. What should the supervisor do first?', ['Accept the promise of the employee', 'Start an investigation and limit their activity', 'Wait for the annual audit'], 1, 'Prompt and thorough.'],
      ['Third-party research may be used:', ['never', 'without further checks if the provider is well known', 'if its assumptions, rigour, timeliness and independence have been examined'], 2, 'V(A).'],
      ['“Capacity” of a strategy means:', ['how much money it can take without lower returns', 'how fast it can be sold', 'how many employees manage it'], 0, 'The other limitation mentioned is liquidity.'],
      ['If there is no law or policy, how long does the Standard recommend keeping records?', ['Three years', 'Five years', 'Seven years'], 2, 'This is a recommendation, not a requirement.'],
      ['An analyst owns a share they recommend. Best sentence:', ['“We may have interests in certain companies.”', '“The author of this report holds 1,500 shares of the company.”', 'Not needed if the holding is small'], 1, 'Specific, plain and prominent.'],
      ['How should the fee-paying account of the manager’s parents be treated?', ['After all other clients', 'Before them', 'The same as them'], 2, 'It is a client account like the others.'],
      ['Referral fees must be disclosed:', ['before the client signs', 'in the annual report', 'only if they are paid in money'], 0, 'So that the client can decide in the knowledge of it.'],
      ['Which reference is correct?', ['“Paul Kim, CFA Level II”', '“Paul Kim passed Level I of the CFA Program in 2026.”', '“Paul Kim, CFA (expected 2028)”'], 1, 'A fact, no partial designation.'],
    ],
    sum: {
      formTitle: 'Required or only recommended?', formHead: ['Rule', 'Required', 'Only recommended'],
      formulas: [['IV(A)', 'no harm to the employer, no taking of files', 'separate social media accounts'], ['IV(B)', 'written consent of all parties', 'verification by the offering party'], ['IV(C)', 'reasonable efforts to prevent and detect', 'separate code and procedures'], ['V(A)', 'reasonable and adequate basis', 'policy on outside research'], ['V(B)', 'services, costs, process, risks, fact and opinion', 'keeping notes on omitted factors'], ['V(C)', 'keeping records', 'seven years'], ['VI(A)', 'avoid, or disclose fully', ''], ['VI(B)', 'client first', 'blackout, approval, IPO limits'], ['VI(C)', 'disclosure of all benefits', 'quarterly update to the employer']],
      mistakes: [['“I made the model, so it is mine.”', 'It belongs to the employer.'], ['Oral consent for an additional bonus.', 'It has to be written, and from every party.'], ['Believing that delegation ends responsibility.', 'It does not.'], ['Treating the family account as last.', 'If it pays a fee, it is equal.'], ['Taking the seven years for a requirement.', 'It is recommended, if there is no other rule.']],
      terms: [['front-running', 'own trade before the client’s'], ['beneficial owner', 'who enjoys the benefit'], ['blackout period', 'ban on trading for a time'], ['referral fee', 'benefit for sending a client'], ['non-compete agreement', 'restriction after leaving'], ['liquidity and capacity', 'two limits that have to be disclosed'], ['Professional Conduct Statement', 'yearly statement, condition of membership']],
      goals: [['Applying the Standards to cases', 'cases in <a href="#g2-five">Part 2</a>, <a href="#g2-seven">Part 4</a>, P1–P4'], ['Recommended procedures', '<a href="#g2-four">Parts 1–4</a>, summary table'], ['Conforming and violating conduct', '<a href="#g2-six">Part 3</a>, T1–T6']],
      note: '<b>Which year is your exam?</b> In 2026 this is part of one long reading, in 2027 there is a separate module for each Standard, with the same rules.',
    },
    defs: {},
    symbols: [],
    terms: [['Self-dealing', 'Using a position for own benefit.'], ['self-dealing', 'Using a position for own benefit.'], ['non-solicitation clause', 'Ban on inviting the clients of the former employer.'], ['market making', 'Continuously quoting buying and selling prices.'], ['private placements', 'Securities sold to a few selected investors.'], ['share options', 'Right to buy shares at a fixed price.'], ['leverage', 'Investing with borrowed money as well.'], ['duplicate confirmations', 'Copies of the employee’s trade documents sent to the employer.']],
  });
})();
