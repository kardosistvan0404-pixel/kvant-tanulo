/* CFA 2027 · Ethics · Standard IV: Duties to Employers
   Follows the published 2027 learning outcomes. All cases and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, caseLab, table, bars, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizInc(root) {
    const f = frame(root, 'Where does the commission pull?', 'An adviser may recommend the own fund of the firm or an outside one. The client invests for ten years; both funds earn 6% before costs.');
    const V = slider(f.ctr, { label: 'Investment, thousand euros', min: 50, max: 1000, step: 50, value: 500, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Commission for the own fund', min: 0, max: 0.03, step: 0.001, value: 0.012, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Commission for the outside fund', min: 0, max: 0.03, step: 0.001, value: 0.003, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Yearly cost of the own fund', min: 0.002, max: 0.025, step: 0.001, value: 0.018, format: p1 }, upd);
    function upd() {
      const g = V.value * (a.value - b.value), own = V.value * (1.06 - c.value) ** 10, out = V.value * (1.06 - 0.005) ** 10, k = 100 / Math.max(own, out);
      f.plot.innerHTML = bars([{ label: 'Client in the own fund', w: own * k, color: C2, text: n0(own) }, { label: 'Client in the outside fund', w: out * k, color: C3, text: n0(out) }]) + bars([{ label: 'Adviser, own fund', w: a.value / 0.03 * 100, color: C4, text: n1(V.value * a.value) }, { label: 'Adviser, outside fund', w: b.value / 0.03 * 100, color: C1, text: n1(V.value * b.value) }]);
      const con = (g > 0) !== (own > out) && g !== 0;
      f.out.innerHTML = `<span>The adviser gains <b>${n1(Math.abs(g))} thousand</b> with the ${g >= 0 ? 'own' : 'outside'} fund</span><span>The client loses <b>${n0(out - own)} thousand</b> in it over ten years</span><span>${con ? 'The two interests <b>oppose</b> each other' : 'The two interests point the same way'}</span>`;
      explain(f.calc, [
        ['Difference in commission:', T`${V.value}\cdot(${P(a.value, 1)} - ${P(b.value, 1)}) = ${F(g, 1)}\text{ thousand}`],
        ['Client in the own fund and in the outside one (cost of 0.5%):', T`${V.value}\cdot ${F(1.06 - c.value, 3)}^{10} = ${F(own, 0)},\qquad ${V.value}\cdot 1.055^{10} = ${F(out, 0)}`],
        ['The task of the supervisor is not to trust that advisers resist. Equal commission, disclosure (VI(A)) or sampling of recommendations is needed. If 90% recommend the own fund although it is worse, that has to be investigated.', null],
      ]);
    }
    upd();
  }

  function vizExtra(root) {
    const f = frame(root, 'What does a private bonus do to the others?', 'A manager has 40 hours a week for ten equal clients. One of them promises a personal bonus if the return is above a target. Attention increases the result, but with diminishing effect.');
    const b = slider(f.ctr, { label: 'Weight of the bonus in their pay', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Effect of attention on return', min: 0.001, max: 0.02, step: 0.001, value: 0.01, format: p1 }, upd);
    function upd() {
      const w = 1 + 9 * b.value, h = 40 * w / (w + 9), o = (40 - h) / 9, R = x => s.value * Math.log(x / 4), G = linspace(0, 1, 40), H = x => { const y = 1 + 9 * x; return 40 * y / (y + 9); };
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [0, 1], label: 'Weight of the bonus', format: p0 }, y: { domain: [0, 22], label: 'Hours a week for one client', format: n0 }, legend: [{ label: 'client promising the bonus', color: C4 }, { label: 'each of the others', color: C1 }], series: [{ type: 'line', data: G.map(x => [x, H(x)]), color: C4, width: 3 }, { type: 'line', data: G.map(x => [x, (40 - H(x)) / 9]), color: C1, width: 3 }, { type: 'points', data: [[b.value, h]], color: C4, r: 7 }, { type: 'points', data: [[b.value, o]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>For this client: <b>${n1(h)} hours</b></span><span>For each of the others: <b>${n1(o)} hours</b> (was 4)</span><span>Their return changes by: <b>${p2(R(o))}</b> a year</span>`;
      explain(f.calc, [
        ['The attention is divided in proportion to the weights:', T`40\cdot\frac{${F(w, 2)}}{${F(w, 2)} + 9} = ${F(h, 1)},\qquad\frac{40 - ${F(h, 1)}}{9} = ${F(o, 2)}`],
        ['Effect on the others, with a logarithmic rule:', T`${F(s.value, 3)}\cdot\ln\frac{${F(o, 2)}}{4} = ${P(R(o), 2)}`],
        ['The employer sees this from outside, the manager often does not notice it in themselves. This is why the written consent of all parties is needed, and in advance. The model is an illustration with assumed numbers.', null],
      ]);
    }
    upd();
  }

  const W = ['Allowed while employed', 'Only after leaving', 'Never'];
  const vizLeave = root => caseLab(root, 'The timeline of leaving', 'Bella is going to start her own firm. When may she do the following? She has no non-compete agreement, unless we say so.', [
    ['She registers her company on a day off.', 0, 'IV(A).', 'Preparation, in her own time.'],
    ['She tells her largest client over lunch: “From March you can find me here.”', 1, 'IV(A).', 'While she is employed this is solicitation.'],
    ['She takes the list of clients on a USB stick.', 2, 'IV(A).', 'The list is the property of the employer, before and after.'],
    ['She calls former clients whose numbers are on the internet.', 1, 'IV(A).', 'Public data, after leaving.'],
    ['She looks at an office to rent on Saturday.', 0, 'IV(A).', 'It takes nothing away from the employer.'],
    ['She takes home the valuation model, since she built it herself during working hours.', 2, 'IV(A).', 'Made for the firm, so it belongs to the firm. She may build a new one.'],
    ['She learns by heart the names and assets of forty clients on the last evening.', 2, 'IV(A).', 'A deliberately memorised list is the same as a copied one.'],
    ['She uses the experience she gained in negotiations.', 1, 'IV(A).', 'General knowledge goes with her, but until she leaves, it works for the employer.'],
    ['She writes a novel in the evenings.', 0, 'IV(A).', 'Does not compete, does not take away working time.'],
    ['She asks two colleagues to resign together with her, so that the department collapses.', 2, 'IV(A).', 'Aims at harming the employer.'],
  ], W);

  const O = ['Violation', 'No violation'];
  const vizCases = root => caseLab(root, 'Standard IV: ten new cases', 'Decide, then read the reason.', [
    ['Two analysts bid privately for a client for whom their own firm is also bidding.', 0, 'IV(A).', 'They take a business opportunity from the employer.'],
    ['An unpaid trainee copies client data for their thesis.', 0, 'IV(A), III(E).', 'Not the salary counts, but the resources entrusted to them.'],
    ['An analyst teaches at a university on two evenings, and has told the employer about it in writing. The employer had no objection.', 1, 'IV(A), IV(B).', 'Does not compete, disclosed.'],
    ['An adviser reports the firm to the authority, because a colleague was promoted instead of them. What they report is a small administrative error.', 0, 'IV(A).', 'Revenge, not the protection of clients or the market.'],
    ['A client promises: “If you earn more than 12%, our ski house is yours for a week.” The manager asks for the consent of the employer by e-mail, and gets it in the same way.', 1, 'IV(B).', 'E-mail counts as writing.'],
    ['An analyst is an unpaid board member of a listed company, and regularly receives its products free of charge. The employer does not know.', 0, 'IV(B).', 'A non-monetary benefit is also compensation.'],
    ['A client sends wine unexpectedly after a good year. The manager reports it.', 1, 'I(B).', 'It is for the past and unexpected: disclosure is enough, IV(B) does not apply.'],
    ['Kate’s subordinate trades before the recommendations. Kate has never looked at the statements.', 0, 'IV(C).', 'There was no reasonable effort to detect it.'],
    ['A supervisor delegates checking to a deputy, and asks for a report every quarter, which they read and question.', 1, 'IV(C).', 'The task may be delegated; responsibility was kept.'],
    ['A subordinate is suspected of false statements. The head accepts their word that it will not happen again.', 0, 'IV(C).', 'Prompt investigation and restriction are needed.'],
  ], O);

  KT.chapter({
    id: 'cfa1eth27/s4',
    kicker: 'CFA 2027 · All levels · Ethics · Standard IV',
    title: 'Standard IV: Duties to Employers',
    lead: 'We owe loyalty to whoever employs us: our knowledge, our time, and that we do them no harm. But this loyalty has a border, and the border is the client. In this module we look at what may be taken along when leaving, who has to know about extra money, and why a boss is responsible for what they did not see.',
    story: [
      ['s4-loyal', '<rect x="20" y="16" width="48" height="40" fill="none" stroke="currentColor" stroke-width="3"/><path d="M32 16 V8 H56 V16 M44 56 V42" stroke="currentColor" stroke-width="3" fill="none"/><path d="M76 36 H106 M98 28 L107 36 L98 44" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'IV(A) Loyalty', 'What may be taken along?'],
      ['s4-whistle', '<circle cx="50" cy="36" r="16" fill="none" stroke="currentColor" stroke-width="3"/><path d="M50 20 H92 V32 H66" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 14 L32 20 M16 30 H26 M22 46 L31 42" stroke="var(--hero-accent)" stroke-width="4"/>', 'Whistleblowing', 'When is it allowed?'],
      ['s4-extra', '<rect x="14" y="18" width="50" height="30" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="39" cy="33" r="7" fill="none" stroke="currentColor" stroke-width="3"/><path d="M76 33 H106 M91 18 V48" stroke="var(--hero-accent)" stroke-width="5"/>', 'IV(B) Extra compensation', 'Two masters'],
      ['s4-sup', '<circle cx="60" cy="14" r="8" fill="var(--hero-accent)"/><path d="M60 22 V34 M24 46 V34 H96 V46 M60 34 V46" stroke="currentColor" stroke-width="3" fill="none"/><g fill="none" stroke="currentColor" stroke-width="3"><circle cx="24" cy="52" r="6"/><circle cx="60" cy="52" r="6"/><circle cx="96" cy="52" r="6"/></g>', 'IV(C) Supervisors', 'Prevent and detect'],
    ],
    secs: [
      ['s4-theory', 'Theory', 'Theory: loyalty with a border', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Loyalty</b><p>We do not deprive the employer of our knowledge and abilities, and do not cause them harm.</p></div>
<div><b>Solicitation</b><p>Calling clients over to somewhere else.</p></div>
<div><b>Non-compete agreement</b><p>Contract restricting us after leaving; local law decides its validity.</p></div>
<div><b>Independent practice</b><p>Second job, own business beside the employment.</p></div>
<div><b>Whistleblowing</b><p>Reporting abuse outside the firm.</p></div>
<div><b>Additional compensation</b><p>Any benefit from others for work done for the employer.</p></div>
<div><b>Supervisor</b><p>Who directs or influences others, even without a formal title.</p></div>
<div><b>Compliance system</b><p>Rules, responsible persons, training, checks, consequences.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1415 an English court examined a contract that forbade a dyer to work in his town for half a year. The judge was so outraged that he threatened the plaintiff with prison: nobody may be deprived of their living. Three hundred years later a similar clause was accepted, because it was limited in time and place. The balance has been the same ever since: the firm may protect its secrets, but not own the person. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a ranking</h3>
<deal rank>
<p>Loyalty is mutual: the employer may not ask for a violation either, although the Standard only binds the member.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The Standard does not make an illegal non-compete agreement valid,</b> but breaking a valid one is a violation.</p>
<p><b>2. Not the salary, but the trust creates the duty.</b> A trainee or a contractor also has it.</p>
<p><b>3. A supervisor cannot see everything.</b> Reasonable effort is required, and not infallibility.</p>
<p><b>4. In a small firm fewer papers may also be reasonable,</b> if there is personal supervision.</p>
</div>`],
      ['s4-loyal', 'IV(A) Loyalty', 'IV(A) Loyalty: before and after leaving', T`
<table class="t"><tr><th>When?</th><th>Allowed</th><th>Forbidden</th></tr>
<tr><td><b>While employed</b></td><td>preparation, registering a company, renting an office in own time, looking for a job</td><td>recruiting clients, copying files, taking business opportunities</td></tr>
<tr><td><b>Afterwards</b></td><td>general knowledge, contact from public sources</td><td>the firm’s lists, models, documents; breaking a valid agreement</td></tr></table>
<viz leave>
<p><b>Independent practice:</b> beforehand, in writing: what service, for how long, for how much; and the employer’s <b>consent</b> if it competes with them. <b>Social media:</b> if the account serves business purposes, its contacts may fall under the firm’s policy. Separate business and private accounts are best.</p>`],
      ['s4-whistle', 'Whistleblowing', 'Reporting abuse', T`
<p>Allowed if the <b>aim</b> is to protect clients or the market, and the internal way brings no result. Revenge or a reward is no excuse.</p>
<ol class="steps">
<li><b>Collect facts</b><p>What did I see, when, who knows about it?</p></li>
<li><b>Report it internally</b><p>Superior, compliance, supervisory board.</p></li>
<li><b>Ask for legal advice</b><p>The law may protect the whistleblower, but may also prescribe how to do it.</p></li>
<li><b>Outside authority</b><p>Only the necessary documents.</p></li>
</ol>
<div class="compare">
<div><h4>Complies</h4><p>An employee tells the authority after three written warnings that the fund’s assets are overvalued.</p></div>
<div><h4>Violates</h4><p>An employee gives the client list to a journalist, because they were not promoted.</p></div>
</div>`],
      ['s4-extra', 'IV(B) Extra compensation', 'IV(B) Additional compensation arrangements', T`
<p><b>Why does it exist?</b> Whoever is paid from two places for the same work serves two interests.</p>
<p><b>Written consent</b> is needed from every party concerned: employer(s) and client. An e-mail is writing too. The most common case is a reward promised in advance, depending on the result.</p>
<viz extra>
<table class="t"><tr><th></th><th>Gift for past work</th><th>Reward promised for the future</th></tr>
<tr><td>Rule</td><td>I(B)</td><td>IV(B)</td></tr>
<tr><td>What to do</td><td>disclose to the employer</td><td>written consent of all parties, in advance</td></tr></table>`],
      ['s4-sup', 'IV(C) Supervisors', 'IV(C) Responsibilities of supervisors', T`
<p><b>Why does it exist?</b> Most mistakes are caused or prevented by the system.</p>
<ol class="steps">
<li><b>Understandable written rules</b></li>
<li><b>A responsible person with authority</b></li>
<li><b>Training</b></li>
<li><b>Checks and samples</b></li>
<li><b>Incentives that do not reward violations</b></li>
<li><b>Consequences</b></li>
</ol>
<p><b>Suspicion:</b> prompt investigation → the activity is restricted or watched closely until its end → measures → repair of the system. <b>Incomplete system:</b> report in writing; if it is not repaired, decline the supervisory role. <b>Delegation:</b> the task can be handed over, the responsibility cannot.</p>
<viz inc>
<h3>Pairs that are easy to confuse</h3>
<p>I(B): a gift endangers objectivity; IV(B): extra pay may conflict with the employer. I(A): I violate or help; IV(C): I did not prevent it at a subordinate. III(E): secret of the client; IV(A): secret of the employer.</p>
<viz cases>`],
      ['s4-prac', 'In practice', 'How is it done in practice? The first week of a new head', T`
<ol class="steps">
<li><b>Monday</b><span class="who">new head of department</span><p>Asks for the written procedures. Gets a folder from nine years ago.</p></li>
<li><b>Tuesday</b><p>Talks to seven people separately: “When did somebody last look at your own trades?” The answers: never.</p></li>
<li><b>Wednesday</b><p>Writes to the management: what is missing, what it takes, until when. Does not take over supervision until then.</p></li>
<li><b>Thursday</b><span class="who">management</span><p>Annoyed, but gives a budget and a compliance colleague for two days a week.</p></li>
<li><b>In two months</b><p>Ten-page policy, training, monthly sample of 5% of trades.</p></li>
<li><b>In half a year</b><p>The sample shows that one adviser always sells the most expensive fund. Investigation, the clients get their money back.</p></li>
<li><b>Lesson</b><p>The violation had been going on for four years. Everybody “sort of suspected” it.</p></li>
</ol>`],
    ],
    deals: {
      rank: { w: 740, h: 150, aria: 'Ranking of duties', nodes: { M: { x: 100, y: 60, label: 'Market', sub: 'its integrity', kind: 'mkt', w: 130 }, C: { x: 280, y: 60, label: 'Client', sub: 'their interest', kind: 'mkt', w: 130 }, E: { x: 460, y: 60, label: 'Employer', sub: 'loyalty', kind: 'bank', w: 130 }, I: { x: 640, y: 60, label: 'Ourselves', sub: 'last', kind: 'me', w: 130 } }, edges: [{ from: 'M', to: 'C', label: '', color: 'c1' }, { from: 'C', to: 'E', label: '', color: 'c1' }, { from: 'E', to: 'I', label: '', color: 'c1' }], caption: 'Loyalty to the employer means following lawful instructions, not supporting violations.' },
    },
    viz: { inc: vizInc, extra: vizExtra, leave: vizLeave, cases: vizCases },
    qa: [
      ['Can loyalty to the employer conflict with that to the client, and which wins?', 'Yes, for example if the firm expects its more expensive, weaker own fund to be recommended. The client’s interest and the integrity of the market come first. The member reports it internally, documents it, and if the practice remains, does not take part in it. Loyalty means carrying out lawful instructions, and not supporting violations.', ['client and market first', 'report internally, document', 'do not participate']],
      ['What may an employee do before leaving, and what may they not?', 'Preparation is allowed in their own time: registering a company, looking for an office, negotiating a job. Soliciting clients, copying documents, taking business opportunities, or neglecting work is not. After leaving, general knowledge and public contact data may be used, unless a valid agreement forbids it, but the firm’s documents may not.', ['preparation yes', 'solicitation, files no', 'afterwards: knowledge, public data']],
      ['Why is disclosure not enough for a bonus promised in advance by a client?', 'Such a reward influences future work, so the employer has to be able to judge whether the manager would neglect other clients. Disclosure would only inform them afterwards, consent gives them the possibility of a decision. It has to be in writing, in advance, and from every party concerned.', ['future influence', 'possibility to refuse', 'written, all parties']],
      ['When does a supervisor not violate the Standard, although their subordinate did?', 'If there was a reasonable system for prevention and detection: written rules, training, regular checks, and it was really operated. If somebody deliberately bypasses this, for example in the name of a relative, the supervisor is not automatically responsible. After discovering it they have to investigate at once and restrict the activity.', ['reasonable system in operation', 'deliberate evasion', 'prompt reaction']],
      ['What are the conditions of ethical whistleblowing?', 'The aim is to protect clients or the market, not revenge or gain. The internal ways have been tried, or are clearly pointless. The report rests on facts, and uses only the necessary documents. Legal advice is useful, because the protection and the procedure are laid down by law.', ['aim', 'internal way first', 'facts, necessary documents']],
    ],
    probs: [
      ['Commission', 'Client’s investment 500,000 euros. Commission for the own fund 1.2%, for the outside one 0.3%. Yearly costs 1.8% and 0.5%, gross return 6%, ten years.', [
        ['Adviser', T`$$500\,000\cdot 0.9\% = 4\,500\text{ euros in favour of the own fund}$$`],
        ['Client', T`$$500\cdot 1.042^{10} = 754,\qquad 500\cdot 1.055^{10} = 854\text{ thousand}$$`],
        ['Supervisor', 'The adviser’s gain of 4,500 stands against the client’s loss of 100,000. Equal commission, disclosure, samples.']]],
      ['Who has to agree?', 'Client C of firm F promises a personal bonus to manager M. M also works part-time for firm G on the same portfolio.', [
        ['Parties', 'Firm F, firm G and the client.'],
        ['Form', 'In writing, also by e-mail, in advance.'],
        ['Without this', 'IV(B) is violated, even if the result is good.']]],
      ['The model', 'Tom has built a bond model over three years at his firm. At the new firm he a) uses a copy; b) builds a new one from memory and public data; c) shows the old results as his own.', [
        ['a)', 'Violation: the property of the firm.'],
        ['b)', 'Allowed: knowledge goes with him, but documentation has to be created again (V(C)).'],
        ['c)', 'I(C) if misleading; the source and the firm have to be named.']]],
      ['Suspicion', 'A supervisor hears that a subordinate may have traded before a client’s order. Order of steps?', [
        ['At once', 'Investigation, securing documents.'],
        ['Until the end', 'Restricting trading or close monitoring.'],
        ['Afterwards', 'Measures, compensation of the client, repair of the system.']]],
      ['Social media', 'An adviser has 3,000 followers on an account where they write about the firm’s products. After leaving, they write: “I continue at …, come with me!”', [
        ['Question', 'Is the account for business or private purposes? What does the policy say?'],
        ['Judgement', 'If it is a business one, contacts may belong to the firm; using them for soliciting may be a violation.'],
        ['Prevention', 'Separate accounts, written agreement at the start.']]],
    ],
    mcq: [
      ['What is allowed before giving notice?', ['informing clients', 'registering an own company', 'saving the model at home'], 1, 'Preparations that do not harm the employer are allowed. Soliciting clients and taking away material are breaches of loyalty while still employed.'],
      ['A client unexpectedly sends wine after a good result. Main task:', ['disclosure to the employer', 'written consent of all parties', 'nothing'], 0, 'Gift for the past: I(B).'],
      ['A supervisor hands over checking to a deputy. Their responsibility:', ['ceases', 'remains', 'is halved'], 1, 'Tasks may be delegated, responsibility may not. The supervisor must still make sure that the deputy carries out the checks properly.'],
      ['The member’s own valuation model made at work belongs to:', ['the member', 'the employer', 'both'], 1, 'Work created with the time and resources of the employer belongs to the employer, whoever wrote it. The knowledge and experience remain with the member.'],
      ['There is no compliance system, and the firm does not make one. The new head:', ['accepts the post', 'declines the supervisory role in writing', 'reports it to the authority at once'], 1, 'Without a working system nobody can supervise effectively. The guidance recommends refusing the role in writing until adequate procedures exist.'],
      ['The loyalty of whom comes first?', ['employer before client', 'client before employer', 'they are equal'], 1, 'The order of duties is: integrity of the market and clients first, then the employer, then oneself. If the employer acts against clients, loyalty to clients prevails.'],
      ['Whistleblowing for a reward and out of revenge:', ['is allowed', 'violates IV(A)', 'violates VII(A)'], 1, 'The aim is not to protect clients.'],
      ['Consent for additional compensation may be given:', ['orally', 'by e-mail', 'afterwards'], 1, 'In writing, in advance.'],
      ['A trainee’s duty of loyalty:', ['does not exist, they are not paid', 'exists, if resources were entrusted to them', 'only from three months on'], 1, 'The duty depends on the trust and resources received, not on the salary or length of employment.'],
      ['A subordinate traded in the name of a relative; there was training and a monthly check. The supervisor:', ['violated IV(C)', 'probably did not violate it', 'violated I(D)'], 1, 'Reasonable system.'],
      ['A code of ethics and the compliance procedures should be:', ['in one long document', 'separate', 'only oral'], 1, 'The code short and understandable, the procedures detailed.'],
      ['Memorising the client list on the last day is:', ['allowed, it is knowledge', 'the same as copying', 'allowed with a small list'], 1, 'What matters is that confidential property of the employer is taken away, not whether it leaves on paper, on a memory stick or in the head.'],
    ],
    sum: {
      formTitle: 'Which rule when?',
      formHead: ['Question', 'What to do', 'Rule'],
      formulas: [['Preparing to leave', 'Own time, no clients, no files', 'IV(A)'], ['Second job', 'Written notice, consent if it competes', 'IV(A)'], ['The firm harms clients', 'Internal report, then authority', 'IV(A)'], ['Reward promised in advance', 'Written consent of all parties', 'IV(B)'], ['Subordinate under suspicion', 'Investigate at once, restrict', 'IV(C)']],
      mistakes: [['“I made it, so it is mine.”', 'It belongs to the employer.'], ['Disclosure for a promised bonus.', 'Consent is needed.'], ['Delegated = not my responsibility.', 'It remains.'], ['Loyalty above all.', 'Client and market come first.']],
      terms: [['loyalty', 'no harm to the employer'], ['additional compensation arrangements', 'pay from others for the same work'], ['responsibilities of supervisors', 'prevent and detect violations'], ['whistleblowing', 'reporting abuse in the public interest'], ['non-compete', 'restriction after leaving']],
      goals: [['Applying the Standard to cases', '<a href="#s4-loyal">Timeline</a>, <a href="#s4-sup">Case collection</a>, P2–P5'], ['Recommending procedures', '<a href="#s4-sup">Part 4</a>, P1, P4'], ['Complying and violating conduct', 'Parts 1–4, T1–T5']],
      note: '<b>Which year is your exam?</b> A separate module from <b>2027</b>, at all levels. The 2026 counterpart: <a href="#/cfa1eth/guide2">Guidance for Standards IV to VII</a>. Next: <a href="#/cfa1eth27/s5">Standard V</a>. All cases are our own; the judgements follow the public handbook.',
    },
    defs: {},
    symbols: [],
    terms: [['contractor', 'Works for the firm on a contract, not as an employee.'], ['sampling', 'Checking a randomly chosen part.'], ['supervisory board', 'Body that controls the management.'], ['compliance colleague', 'Checks observance of the rules.']],
  });
})();
