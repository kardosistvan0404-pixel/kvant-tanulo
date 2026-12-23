/* CFA Level I · Ethical and Professional Standards · Reading 91 (first half): Guidance for Standards I to III
   Follows the objectives of the 2026 reading. The guidance is summarized in our own words; all cases and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, caseLab, table, F, P, p0, p1, n0, n1, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizInfo(root) {
    const f = frame(root, 'May I trade on this?', 'Material or not? Public or not? Set what you know about the information.');
    const a = slider(f.ctr, { label: 'Expected effect on the price', min: 0, max: 20, step: 1, value: 9, format: v => v + '%' }, upd);
    const s = slider(f.ctr, { label: 'How reliable is the source?', min: 0, max: 3, step: 1, value: 3, format: v => ['rumour', 'outsider', 'well-informed', 'chief financial officer'][v] }, upd);
    const w = slider(f.ctr, { label: 'Who knows it?', min: 0, max: 3, step: 1, value: 1, format: v => ['only me', 'ten analysts on a call', 'the investors of one bank', 'everyone, press release'][v] }, upd);
    function upd() {
      const q = [0.1, 0.35, 0.7, 1][s.value], sc = a.value * q, mat = sc >= 2, grey = sc >= 1 && sc < 4, pub = w.value === 3, no = mat && !pub;
      const cell = (m, p, t, g) => { const on = m === mat && p === pub; return `<td style="${on ? `background:color-mix(in srgb, var(--${g ? 'bad' : 'good'}) 22%, var(--surface-1));font-weight:700` : ''}">${t}${on ? ' ← you are here' : ''}</td>`; };
      f.plot.innerHTML = `<table class="t"><tr><th></th><th>Public</th><th>Nonpublic</th></tr><tr><th>Material</th>${cell(true, true, 'allowed')}${cell(true, false, 'FORBIDDEN', 1)}</tr><tr><th>Not material</th>${cell(false, true, 'allowed')}${cell(false, false, 'allowed (mosaic)')}</tr></table>`;
      f.out.innerHTML = `<span>Decision: <b>${no ? 'do not trade, go to compliance' : 'you may use it'}</b></span>${grey && !pub ? '<span>Borderline: <b>ask compliance</b></span>' : ''}`;
      explain(f.calc, [
        ['Material: a reasonable investor would want to know it, or it would move the price. The more reliable and the clearer, the more material. Our simple score is effect times reliability:', T`${n0(a.value)}\% \cdot ${F(q)} = ${F(sc, 1)}\%`],
        [mat ? 'It would clearly count for an investor: material. (The limit of 2% is our own, the Standards give no number.)' : 'Too little or too uncertain: probably not material. (The limit of 2% is our own, the Standards give no number.)', null],
        [pub ? 'It has been published for the whole market, so it is public.' : 'A closed call or a selected circle does not count as publication, however many people heard it.', null],
      ]);
    }
    upd();
  }

  function vizUnsol(root) {
    const f = frame(root, 'Client asks for an unsuitable trade: how much does it change?', 'A cautious portfolio (volatility 6%) and one risky share (volatility 45%). The client wants to buy the share.');
    const w = slider(f.ctr, { label: 'Weight of the share', min: 0, max: 0.4, step: 0.01, value: 0.03, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -0.2, max: 1, step: 0.05, value: 0.4, format: KT.tools.n2 }, upd);
    const m = slider(f.ctr, { label: 'Limit in the IPS', min: 0.06, max: 0.12, step: 0.005, value: 0.075, format: p1 }, upd);
    function upd() {
      const a = 0.06, b = 0.45, V = x => Math.sqrt(((1 - x) * a) ** 2 + (x * b) ** 2 + 2 * x * (1 - x) * a * b * r.value), v = V(w.value), big = v > m.value;
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, 0.4], label: 'Weight of the risky share', format: p0 }, y: { domain: [0, 0.24], label: 'Volatility of the portfolio', format: p0 }, series: [{ type: 'hline', value: m.value, color: C4 }, { type: 'line', data: linspace(0, 0.4, 60).map(x => [x, V(x)]), color: C1, width: 3 }, { type: 'points', data: [[w.value, v]], color: big ? C2 : C3, r: 7 }], legend: [{ label: 'volatility', color: C1 }, { label: 'limit in the IPS', color: C4 }] });
      f.out.innerHTML = `<span>Volatility: 6.0% → <b>${p1(v)}</b></span><span>Effect: <b>${big ? 'material' : 'not material'}</b></span><span>${big ? 'Update the IPS, or a separate account' : 'Discuss, acknowledge, then follow firm policy'}</span>`;
      explain(f.calc, [
        ['Volatility of the portfolio with the new share:', T`\sqrt{(${F(1 - w.value)}\cdot 6\%)^2 + (${F(w.value)}\cdot 45\%)^2 + 2\cdot ${F(1 - w.value)}\cdot ${F(w.value)}\cdot 6\%\cdot 45\%\cdot ${r.value < 0 ? `(${F(r.value)})` : F(r.value)}} = ${P(v, 1)}`],
        [`Limit in the investment policy statement: ${p1(m.value)}. The new value is ${big ? 'above' : 'within'} it.`, null],
        ['In both cases the first step is the same: tell the client before the trade why it does not fit. Only the continuation differs.', null],
      ]);
    }
    upd();
  }

  const vizOne = root => caseLab(root, 'Standard I: violation or not?', 'Decide first, then read the reason.', [
    ['Dora notices that the brochure contains outdated returns. She tells her boss, who waves it away. Dora goes on handing out the brochure.', 0, 'I(A), I(C).', 'It was right to speak up, but she has to dissociate from it: she must not use the material.'],
    ['A company pays the ticket and one night in a modest hotel for analysts at a remote mine with no scheduled flights. The analyst mentions this in the report.', 1, 'I(B).', 'Modest, justified and disclosed. The best would still be if the employer paid.'],
    ['A satisfied client gives the portfolio manager an expensive watch. The manager reports it to the employer the same day.', 1, 'I(B).', 'Gifts of clients are less dangerous for objectivity. They have to be disclosed, in advance if possible.'],
    ['An analyst expects a fall, but writes “hold”, because the investment banking department is negotiating with the company.', 0, 'I(B).', 'Yielded to internal pressure. A solution would be the restricted list: only facts, no opinion.'],
    ['Issuer-paid research. The analyst gets a flat fee, writes this in the report, and expresses an unfavourable opinion.', 1, 'I(B).', 'Flat fee, disclosed, independent conclusion: this is how it is done properly.'],
    ['“Our fund has beaten inflation every year, so it certainly will next year too.”', 0, 'I(C).', 'It guarantees something that nobody can guarantee.'],
    ['An analyst uses inflation data of the national statistical office without naming the source.', 1, 'I(C).', 'For factual data from recognized sources it is not a requirement, although it is a nice gesture.'],
    ['A colleague who has left built the valuation model. The analyst updates it, and writes in the report: “our firm’s model”.', 1, 'I(C).', 'The model belongs to the firm. It would be a violation if the analyst claimed that they had built it alone.'],
    ['An analyst was fined for sitting on the road during a climate demonstration.', 1, 'I(D).', 'It does not reflect on professional honesty or competence.'],
    ['A trader regularly drinks at lunch, and enters wrong orders in the afternoon.', 0, 'I(D).', 'It has an effect on professional competence.'],
    ['A bond manager is transferred to digital assets. For three months works beside an experienced colleague and takes courses.', 1, 'I(E).', 'Lack of knowledge is not a violation if one acquires it in time.'],
    ['A fund loses 20% in a market fall of 22%. A client accuses the manager of incompetence.', 1, 'I(E).', 'A bad result alone does not prove a lack of competence.'],
  ]);

  const vizThree = root => caseLab(root, 'Standards II and III: violation or not?', 'Decide first, then read the reason.', [
    ['An analyst has counted the lorries at a factory gate for weeks. Combined with public figures they conclude that sales are falling, and recommend selling.', 1, 'II(A).', 'Mosaic: public and non-material pieces, own work. The conclusion may be as surprising as it likes.'],
    ['On a conference call for eleven analysts the chief executive announces lower profits. An analyst sells at once.', 0, 'II(A).', 'A closed call is not publication.'],
    ['A manager buys a small company’s shares in the last minutes of the quarter so that the fund should close higher.', 0, 'II(B).', 'The aim is to mislead those who look at the value of the fund.'],
    ['A fund buys a large block because it finds the share cheap. The price rises by 4%.', 1, 'II(B).', 'Moving the price is not forbidden. Intent to mislead is missing.'],
    ['The board of the company asks the manager of the pension fund to vote for them, although this would be bad for the members. The manager does so.', 0, 'III(A).', 'The clients are the members and beneficiaries, not the board.'],
    ['A manager buys office chairs from client commissions.', 0, 'III(A).', 'Client commission (soft dollars) may only be spent on what benefits the client, such as research.'],
    ['A firm offers a more detailed research package for an extra fee, and tells every client about it.', 1, 'III(B).', 'Different levels of service are allowed if they are disclosed and available to all.'],
    ['An oversubscribed IPO: the manager gives shares first to their own account, then to clients.', 0, 'III(B), I(B).', 'Oversubscribed issues belong to clients.'],
    ['A dividend fund buys a growth company that pays no dividend. The price doubles.', 0, 'III(C).', 'It does not fit the mandate. The profit does not matter.'],
    ['The brochure presents the best account as “our typical result”.', 0, 'III(D).', 'A weighted composite of similar accounts is needed, with closed accounts as well.'],
    ['An adviser answers a court order, and hands over the data of a client.', 1, 'III(E).', 'Disclosure required by law is one of the three exceptions.'],
    ['An adviser tells a charity which former client has just sold a business.', 0, 'III(E).', 'Confidentiality applies to former clients too, and a good cause is no exception.'],
  ]);

  KT.chapter({
    id: 'cfa1eth/guide1',
    kicker: 'CFA Level I · Ethics · Reading 91, first half',
    title: 'Guidance for Standards I to III',
    lead: 'How much is a “token” gift? When is information public? What do I do if the client asks for something that is not good for them? The text of the rules is short, life is long. The guidance connects the two. This half is about ourselves, the market and the clients.',
    story: [
      ['g1-one', '<circle cx="60" cy="20" r="11" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M36 58 C36 34 84 34 84 58" fill="none" stroke="currentColor" stroke-width="4"/><path d="M52 48 L58 54 L70 42" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Professionalism', 'Law, gift, truth, knowledge'],
      ['g1-two', '<path d="M8 50 L30 38 L48 44 L66 22 L84 30 L110 10" fill="none" stroke="currentColor" stroke-width="3"/><rect x="70" y="36" width="24" height="18" rx="3" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M75 36 V30 A7 7 0 0 1 89 30 V36" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Clean market', 'Inside information'],
      ['g1-three', '<path d="M18 40 L42 20 L60 30 L78 20 L102 40" fill="none" stroke="currentColor" stroke-width="4"/><path d="M42 20 L60 44 L78 20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Clients', 'Loyalty and fairness'],
      ['g1-suit', '<path d="M36 10 L50 6 L60 16 L70 6 L84 10 V58 H36 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 16 V58" stroke="var(--hero-accent)" stroke-width="3"/><circle cx="66" cy="30" r="2.5" fill="var(--hero-accent)"/><circle cx="66" cy="42" r="2.5" fill="var(--hero-accent)"/>', 'Suitability', 'Made to measure'],
    ],
    secs: [
      ['g1-theory', 'Theory', 'Theory: from rule to case', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Dissociate</b><p>Clearly stop taking part, not just grumble.</p></div>
<div><b>Material</b><p>Would move the price, or a reasonable investor would want to know it.</p></div>
<div><b>Nonpublic</b><p>Not yet available to the whole market.</p></div>
<div><b>Mosaic theory</b><p>A conclusion put together from public and small, non-material pieces.</p></div>
<div><b>Firewall</b><p>Barrier to information between departments.</p></div>
<div><b>IPS</b><p>Investment policy statement: goals and constraints in writing.</p></div>
<div><b>Soft dollars</b><p>Research paid from the commission of the client.</p></div>
<div><b>Composite</b><p>Combined result of accounts with the same strategy.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1830 a Massachusetts court had to decide whether a trustee was liable for the losses on shares he had bought. The judge ruled that he was not: capital is always at risk, whatever we do. The only thing that can be asked of a trustee is to act as <i>people of prudence, discretion and intelligence manage their own affairs</i>. This is the <b>prudent man rule</b>, the ancestor of today’s “reasonable care”. It judges the conduct, not the result, and the guidance still follows this. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: requirement, violation, recommendation</h3>
<p>For every rule it is worth learning three things separately. <b>What is required?</b> <b>What certainly violates it?</b> <b>What is only recommended</b>, to avoid trouble? The exam likes to mix the last with the first.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The word “reasonable” has to be interpreted.</b> The exam does not ask about borderline cases. If a gift is “lavish” or “luxury”, it is a violation. If it is a business lunch, it is not.</p>
<p><b>2. The reason does not excuse.</b> “He meant well”, “the client gained by it”, “others do it as well” do not change the judgement. Exception: where the rule itself speaks of intent, as in manipulation.</p>
<p><b>3. The duty begins with knowledge.</b> Nobody can dissociate from something they do not know about. But not wanting to know is not a defence either.</p>
<p><b>4. One case may violate several rules.</b> We look for the one that fits most directly.</p>
</div>`],
      ['g1-one', 'Standard I', 'Standard I: Professionalism', T`
<h3>I(A) Knowledge of the Law</h3>
<p><b>Required:</b> to know and follow the rules that apply to our work, always the strictest of them; not to take part in, or help, a violation; to dissociate from it.</p>
<ol class="steps">
<li><b>Clarify the facts</b><p>Is it really a violation, or only looks like one? If in doubt, ask compliance or a lawyer.</p></li>
<li><b>Tell your supervisor or compliance</b><p>Ask them to put an end to it.</p></li>
<li><b>If it does not stop: dissociate</b><p>Give back the task, take your name off, do not use the material. Keep a record of it.</p></li>
<li><b>In an extreme case resign</b><p>If there is no other way to stay out of it.</p></li>
</ol>
<div class="box warn"><p>The Standards <b>do not require</b> reporting to the authorities, but local law may. They encourage reporting violations by members to CFA Institute.</p></div>
<h3>I(B) Independence and Objectivity</h3>
<table class="t"><tr><th>Allowed</th><th>Not allowed</th></tr>
<tr><td>business lunch, token gift</td><td>lavish trip, luxury accommodation from an issuer</td></tr>
<tr><td>gift from a client for past work, <b>disclosed</b> to the employer</td><td>allotting an oversubscribed IPO to own account</td></tr>
<tr><td>issuer-paid research for a <b>flat fee, disclosed</b></td><td>fee that depends on the conclusion</td></tr>
<tr><td>own firm pays the site visit</td><td>better rating under the pressure of a banking client</td></tr></table>
<p><b>Recommended for firms:</b> restricted list, limit on gifts, prior approval of IPOs and private placements, compliance officer.</p>
<h3>I(C) Misrepresentation</h3>
<p>Not only a lie: <b>omission</b> and <b>one-sided selection</b> belong here too. Typical cases: guaranteed return; false qualification; convenient benchmark; choosing the valuation provider that gives the highest value; results without closed accounts; misleading material of an outside manager; <b>plagiarism</b>.</p>
<div class="compare"><div><b>Source needed</b><p>Text, chart, model, idea of another; also a study known only through somebody else’s summary (then name both, or read the original).</p></div><div><b>Source not needed</b><p>Factual data of recognized statistical and financial data providers. Own firm’s former research, provided I do not claim to have done it alone.</p></div></div>
<h3>I(D) Misconduct</h3>
<p>Fraud, theft, deceit always. Private life only if it reflects badly on <b>professional</b> honesty, integrity or competence. The rule must not be used for settling personal or political disputes.</p>
<h3>I(E) Competence</h3>
<p>Knowledge, skill and ability <b>for the actual role</b>. In a new role it has to be acquired. Continuing education is recommended, but there is no compulsory number of hours. A poor result does not in itself prove incompetence.</p>
<viz one>`],
      ['g1-two', 'Standard II', 'Standard II: Integrity of Capital Markets', T`
<h3>II(A) Material Nonpublic Information</h3>
<p><b>Required:</b> whoever has it must not act on it, and must not cause others to act on it. This also applies to derivatives (options, swaps) and to funds that hold the share.</p>
<viz info>
<div class="compare">
<div><b>Mosaic: allowed</b><p>Public information, plus nonpublic pieces that are <b>not material</b>, plus own thinking. Even if the final conclusion would be material.</p></div>
<div><b>Inside information: forbidden</b><p>If even one decisive piece is material and nonpublic, however much own work there is beside it.</p></div>
</div>
<h3>If it reaches me anyway</h3>
<ol class="steps">
<li><b>Do not trade, do not pass it on.</b><p>Not even to a colleague or relative.</p></li>
<li><b>Tell compliance.</b></li>
<li><b>Ask the company to publish it.</b><p>This is recommended, not always possible.</p></li>
</ol>
<p><b>Recommended for firms:</b> firewall with a central control of communication; <b>watch list</b> (silent monitoring), <b>restricted list</b> (no trading), <b>rumour list</b>; review of employee trades. Stopping all proprietary trading may itself be a signal. For market making it is therefore better to take the other side of unsolicited client orders passively.</p>
<h3>II(B) Market Manipulation</h3>
<p>Two kinds: <b>transactions</b> (trading with oneself, buying at the close to lift the price) and <b>information</b> (false rumour). The deciding question is the <b>intent to mislead</b>. A large order that moves the price is not manipulation in itself.</p>`],
      ['g1-three', 'Standard III', 'Standard III: loyalty, fairness, confidentiality', T`
<h3>III(A) Loyalty, Prudence, and Care</h3>
<p><b>Required:</b> client interest before that of the employer and our own.</p>
<table class="t"><tr><th>Question</th><th>Answer</th></tr>
<tr><td>Who is the client in a pension plan or trust?</td><td>the <b>beneficiaries</b>, not those who hired the manager</td></tr>
<tr><td>How do we judge an investment?</td><td>in the context of the <b>total portfolio</b></td></tr>
<tr><td>What about the commission paid by the client?</td><td>it belongs to the client: may be spent on what benefits them (research), with best execution</td></tr>
<tr><td>Is voting compulsory?</td><td>voting has to be informed and in the clients’ interest; not every proxy has to be voted if it costs more than it brings</td></tr>
<tr><td>Statements?</td><td>itemized, at least quarterly (recommended)</td></tr></table>
<h3>III(B) Fair Dealing</h3>
<p><b>Fair, not equal.</b> Not everyone receives the message in the same second, and there may be different levels of service. But nobody may be put at a disadvantage by it, and everyone has to be told about the levels.</p>
<p><b>Recommendation:</b> few people know in advance, short time until publication, sent to all at the same time. If a client gives an order contrary to a new recommendation they do not know about, <b>tell them first</b>. <b>Allocation:</b> written rule, pro rata, same average price, no own account in an oversubscribed issue.</p>
<h3>III(E) Preservation of Confidentiality</h3>
<p>Applies to <b>current, former and prospective</b> clients. Three exceptions: illegal activity, requirement of law, permission of the client. Cooperation with an inquiry of the CFA Institute Professional Conduct Program is not a violation either.</p>
<viz three>`],
      ['g1-suit', 'Suitability', 'Suitability and performance presentation', T`
<h3>III(C) Suitability</h3>
<div class="compare">
<div><b>Advisory relationship</b><p>Ask about experience, return and risk goals, constraints. Put it in writing (IPS). Update it regularly, at least yearly and at major changes. Judge every investment in the <b>total portfolio</b>.</p></div>
<div><b>Fund with a mandate</b><p>Only the stated strategy has to be followed. The manager of the fund need not know every investor. The adviser who recommends the fund does.</p></div>
</div>
<h3>The client asks for something that does not fit</h3>
<deal unsol>
<viz unsol>
<h3>III(D) Performance Presentation</h3>
<p><b>Required:</b> reasonable efforts for a fair, accurate and complete picture. Past returns must not be presented as a promise. If the material is short, say so, and offer the details.</p>
<table class="t"><tr><th>Recommended</th><th>Why?</th></tr>
<tr><td>weighted composite of similar accounts</td><td>a single account may be the lucky one</td></tr>
<tr><td>keeping closed accounts in it</td><td>those who leave are mostly the bad ones</td></tr>
<tr><td>gross or net of fees indicated, simulated results marked</td><td>otherwise they cannot be compared</td></tr>
<tr><td>considering the knowledge of the audience</td><td>a pensioner needs a different explanation from a pension fund</td></tr>
<tr><td>GIPS standards</td><td>comparable everywhere (Reading 92)</td></tr></table>`],
      ['g1-prac', 'In practice', 'How is it done in practice? One morning of an analyst', T`
<p>Kenji Mori covers retail companies at a broker that also has an investment banking department.</p>
<ol class="steps">
<li><b>7:30, e-mail from a supplier</b><p>“Between us: orders from Tarvo have halved.” Tarvo is a listed company. Nonpublic, probably material.</p></li>
<li><b>7:35, stops</b><span class="who">Kenji</span><p>Does not forward it, does not touch his recommendation. Calls compliance.</p></li>
<li><b>8:00, restricted list</b><span class="who">compliance</span><p>Tarvo goes on the <b>watch list</b>, so that a sudden ban should not itself be a signal. Kenji may not publish on it.</p></li>
<li><b>9:30, invitation</b><p>Another company would invite analysts to a wine region for three days. He declines, and asks for a two-hour factory visit, with the ticket paid by his employer.</p></li>
<li><b>11:00, model</b><p>Uses the model of a former colleague. Writes “model of our firm” in the report, checks every assumption, saves the version.</p></li>
<li><b>14:00, publication</b><p>He changes the recommendation of a third company. It goes out to every client at the same time. A client calls with a buy order in the old direction: he tells them first about the change.</p></li>
</ol>`],
    ],
    deals: {
      unsol: { w: 780, h: 290, aria: 'What to do with an unsolicited unsuitable trade request', nodes: { R: { x: 100, y: 60, label: 'Unsuitable request', sub: 'of the client', kind: 'mkt', w: 170 }, D: { x: 370, y: 60, label: 'Discuss it first', sub: 'why it does not fit', kind: 'me', w: 170 }, S: { x: 660, y: 60, label: 'Client acknowledges', sub: 'then firm policy', kind: 'bank', w: 180 }, U: { x: 370, y: 225, label: 'Update the IPS', sub: 'if the goals changed', kind: 'bank', w: 170 }, X: { x: 660, y: 225, label: 'Separate account', sub: 'or end of relationship', kind: 'bank', w: 190 } }, edges: [{ from: 'R', to: 'D', color: 'c1' }, { from: 'D', to: 'S', label: 'small effect', color: 'c3' }, { from: 'D', to: 'U', label: 'material effect', color: 'c2' }, { from: 'U', to: 'X', label: 'no change', color: 'c4' }], caption: 'The conversation is never left out. The rest depends on how much the trade changes the risk of the whole portfolio.' },
    },
    viz: { one: vizOne, info: vizInfo, three: vizThree, unsol: vizUnsol },
    qa: [
      ['What must a member do if they notice that their colleague is violating a rule?', 'First clarify the facts, if necessary with compliance or a lawyer. Then inform the supervisor or compliance so that the violation should be stopped. If it goes on, the member must dissociate: must not take part, must withdraw their name, and document this. In an extreme case this may mean resignation. The Standards do not require reporting to authorities, but local law may.', ['clarify', 'report internally', 'dissociate', 'no general reporting duty']],
      ['Explain the difference between the mosaic theory and the use of inside information.', 'In a mosaic the analyst puts together public information and nonpublic, but not material pieces, and draws a conclusion by their own work. They may trade on it even if the conclusion itself is important. If any decisive piece is both material and nonpublic, it must not be used. So not the value of the conclusion matters, but what it was made of. The analyst should document the sources.', ['public and non-material pieces', 'own analysis', 'one material piece spoils it', 'documentation']],
      ['What does “fair, but not equal” mean?', 'Clients have different goals and may pay for different levels of service, so equal treatment is neither possible nor necessary. Fair treatment means that nobody is put at a disadvantage: recommendations reach all interested clients at the same time as far as possible, orders are allocated by a written, pro rata rule, and the levels of service are disclosed and available to all who pay for them.', ['different goals', 'no disadvantage', 'simultaneous', 'disclosed levels']],
      ['A client insists on an unsuitable investment. What does the adviser do?', 'Before the trade they explain to the client why it does not fit the IPS. If the effect on the total portfolio is not material, then after the client’s acknowledgement they may follow the policy of the firm. If it is material, they examine whether the IPS should be modified. If the client does not agree, a separate, client-directed account may be opened, or in the end the relationship may have to be reconsidered.', ['discuss first', 'material or not', 'update IPS', 'separate account']],
      ['How should past performance be presented fairly?', 'Not a selected account, but a weighted composite of similar accounts should be shown, including closed ones. It should be indicated whether the result is before or after fees, and whether it contains simulated data. Past returns must not be presented as a promise. In a short presentation it has to be indicated that details are available. The knowledge of the audience should be considered. Compliance with GIPS is recommended, not required.', ['composite', 'closed accounts', 'gross or net', 'no promise']],
      ['When may client information be disclosed?', 'Information about current, former and prospective clients is confidential. There are three exceptions: the information concerns illegal activities, disclosure is required by law, or the client gives permission. Cooperation with an inquiry of the Professional Conduct Program of CFA Institute is not a violation. In case of doubt compliance or a lawyer should be asked first.', ['current, former, prospective', 'illegal activity', 'law', 'permission']],
    ],
    probs: [
      ['Mosaic or insider?', 'Farah Nasser follows a pharmaceutical company. (1) Reads published studies. (2) Sees at a conference that the chief researcher is talking with a competitor. (3) A nurse from the clinical trial tells her that the medicine was stopped because of side effects. What may she use?', [
        ['(1)', 'Public, may be used.'],
        ['(2)', 'Nonpublic or public, but ambiguous in itself, so not material. May be part of the mosaic.'],
        ['(3)', 'Nonpublic and clearly material. Must not be used.'],
        ['Decision', 'From this moment she may not trade, even if she would have sold on the basis of (1) and (2) anyway. She tells compliance. Earlier dated notes may prove her own work.']]],
      ['Material effect?', 'A portfolio of 500 thousand has a volatility of 6%. The client wants a share with 45% volatility for 10 thousand. The correlation is 0.4. What is the new volatility? And for 100 thousand?', [
        ['Weights', T`$$\tfrac{10}{500} = 2\%,\qquad \tfrac{100}{500} = 20\%$$`],
        ['At 2%', T`$$\sqrt{(0.98\cdot 6\%)^2 + (0.02\cdot 45\%)^2 + 2\cdot 0.98\cdot 0.02\cdot 6\%\cdot 45\%\cdot 0.4} = 6.3\%$$`],
        ['At 20%', T`$$\sqrt{(0.8\cdot 6\%)^2 + (0.2\cdot 45\%)^2 + 2\cdot 0.8\cdot 0.2\cdot 6\%\cdot 45\%\cdot 0.4} = 11.8\%$$`],
        ['Decision', 'In the first case a discussion and an acknowledgement may be enough. In the second the risk almost doubles: the IPS has to be updated, or a separate account opened.']]],
      ['What is missing?', 'A brochure says: “Our balanced strategy has earned 9.1% a year for five years.” It turns out that this is one account, before fees, and two accounts have been closed since. What should be corrected?', [
        ['Selection', 'Instead of one account the weighted composite of all similar accounts is needed.'],
        ['Closed accounts', 'They have to stay in until the date of closing.'],
        ['Fees', 'It has to be stated that it is gross, or the net result should be given.'],
        ['Rules', 'III(D), and since the picture is misleading, I(C) as well.']]],
      ['Who comes first?', 'A company’s pension plan is managed by Ines Duarte. The finance director of the company asks her to buy the shares of the company to support the price. What should she do?', [
        ['Who is the client?', 'The members and beneficiaries of the plan, not the company.'],
        ['Is it in their interest?', 'Their jobs already depend on the company, so concentration would increase their risk. Supporting the price is not their interest.'],
        ['What else is violated?', 'If the aim is to keep up the price artificially, it is also market manipulation, II(B).'],
        ['Decision', 'She refuses it, documents the request, and informs compliance.']]],
    ],
    mcq: [
      ['An analyst knows that their firm’s presentation is misleading. They told their boss, but nothing changed. What must they do?', ['Report it to the authority', 'Not use the presentation', 'Nothing more, they have spoken up'], 1, 'Dissociation is required. Reporting only if the law prescribes it.'],
      ['Which gift endangers independence most?', ['Bottle of wine from a client for last year’s results', 'Weekend in a luxury hotel from a company being analysed', 'Lunch in the canteen of a company'], 1, 'High value, from an issuer.'],
      ['Issuer-paid research is allowed if:', ['the fee is flat and it is disclosed', 'the recommendation is favourable', 'the client asks for it'], 0, 'The fee must not depend on the conclusion.'],
      ['Which one is plagiarism?', ['Data of the central bank without a source', 'Another firm’s chart without a source', 'The firm’s own earlier model updated'], 1, 'The chart is somebody else’s intellectual work.'],
      ['A member files for personal bankruptcy because of medical costs. This is:', ['misconduct', 'not in itself a violation', 'a violation of competence'], 1, 'It does not involve dishonesty.'],
      ['Information is public if:', ['several analysts have heard it', 'it has been made available to the marketplace', 'the company’s employees know it'], 1, 'Selective disclosure is not public.'],
      ['The mosaic theory allows the use of:', ['public and non-material nonpublic information', 'material nonpublic information if one works a lot', 'any information that is not from the company'], 0, 'Together with own analysis.'],
      ['What distinguishes manipulation from a legitimate large trade?', ['Its size', 'The change in price', 'The intent to mislead'], 2, 'Moving the price alone is not a violation.'],
      ['Soft dollars may be spent on:', ['the rent of the manager', 'research that benefits the client', 'a trip for the staff'], 1, 'The commission is the property of the client.'],
      ['Different levels of service are:', ['always a violation', 'allowed if disclosed and nobody is put at a disadvantage', 'only for institutional clients'], 1, 'Fair does not mean equal.'],
      ['The manager of an index fund has to:', ['know the goals of every investor', 'follow the mandate of the fund', 'achieve the highest return'], 1, 'Suitability for the individual is examined by the adviser.'],
      ['To whom does confidentiality NOT apply?', ['Former clients', 'Prospective clients', 'It applies to both'], 2, 'Current, former and prospective clients alike.'],
    ],
    sum: {
      formTitle: 'Required or only recommended?', formHead: ['Rule', 'Required', 'Only recommended'],
      formulas: [['I(A)', 'strictest rule, dissociation', 'reporting to authorities (unless law requires it)'], ['I(B)', 'refusing what influences judgement, disclosing client gifts', 'gift limit, own firm pays travel'], ['I(E)', 'knowledge for the role', 'continuing education'], ['II(A)', 'no trading, no passing on', 'firewall, lists'], ['III(B)', 'fair treatment, disclosed levels', 'pro rata written rule'], ['III(D)', 'fair, accurate, complete', 'composite, GIPS']],
      mistakes: [['“I have told my boss, so I am done.”', 'If nothing changes, you have to dissociate.'], ['Taking a closed conference call for public.', 'It is not, however many listen.'], ['Calling every price-moving trade manipulation.', 'Intent to mislead is needed.'], ['Taking the sponsor of a pension plan for the client.', 'The beneficiaries are the clients.'], ['Executing the client’s unsuitable order at once.', 'First comes the discussion.']],
      terms: [['dissociate', 'clearly stop taking part'], ['mosaic theory', 'conclusion from permitted small pieces'], ['restricted list', 'no trading or opinion on these'], ['watch list', 'silent monitoring'], ['soft dollars', 'research from client commission'], ['IPS', 'written goals and constraints of the client'], ['best execution', 'the best total result for the client’s trade'], ['composite', 'combined result of similar accounts']],
      goals: [['Applying the Standards to cases', 'cases in <a href="#g1-one">Part 1</a>, <a href="#g1-three">Part 3</a>, P1–P4'], ['Recommended procedures', '<a href="#g1-one">Parts 1–4</a>, summary table'], ['Conforming and violating conduct', '<a href="#g1-two">Part 2</a>, <a href="#g1-suit">Part 4</a>, T1–T6']],
      note: '<b>Which year is your exam?</b> In 2026 this is one long reading, in 2027 there is a separate module for each Standard, with the same rules. More detailed separate chapters for each Standard belong to those modules.',
    },
    defs: {},
    symbols: [],
    terms: [['restricted list', 'Securities on which the firm does not trade or give an opinion.'], ['watch list', 'Securities that compliance monitors silently.'], ['private placement', 'Securities sold to a few selected investors.'], ['private placements', 'Securities sold to a few selected investors.'], ['oversubscribed', 'More was ordered than is available.'], ['pro rata', 'In proportion to the orders.'], ['proprietary trading', 'Trading of the firm for its own account.'], ['best execution', 'The best total result for the client: price, cost, speed, certainty.'], ['volatility', 'Yearly standard deviation of returns.']],
  });
})();
