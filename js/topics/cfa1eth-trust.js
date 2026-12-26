/* CFA Level I · Ethical and Professional Standards · Reading 89: Ethics and Trust in the Investment Profession
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, caseLab, F, P, p0, p1, n0, n1, C1, C2, C3, MUTED, linspace } = KT.tools;

  function vizDistrust(root) {
    const f = frame(root, 'What does distrust cost the economy?', 'Business projects offer returns spread evenly between 0% and 16%. Investors finance those that reach the return they require. (Own simple model, not exam material.)');
    const q = slider(f.ctr, { label: 'Dishonest intermediaries', min: 0, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Yearly loss they cause', min: 0, max: 0.2, step: 0.01, value: 0.12, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Required return without fraud', min: 0.02, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    function upd() {
      const M = 0.16, pr = q.value * d.value, h = Math.min(r.value + pr, M), s0 = 1 - r.value / M, s1 = 1 - h / M;
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, 0.5], label: 'Share of dishonest intermediaries', format: p0 }, y: { domain: [0, 1], label: 'Projects that get money', format: p0 }, series: [{ type: 'hline', value: s0, color: MUTED }, { type: 'line', data: linspace(0, 0.5, 50).map(z => [z, Math.max(0, 1 - (r.value + z * d.value) / M)]), color: C1, width: 3 }, { type: 'points', data: [[q.value, s1]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Trust premium: <b>${p1(pr)}</b></span><span>Projects financed: <b>${p0(s1)}</b> instead of <b>${p0(s0)}</b></span>`;
      explain(f.calc, [
        ['Expected loss from fraud, which investors add to the return they require:', T`${P(q.value, 0)}\cdot ${P(d.value, 0)} = ${P(pr, 1)}`],
        ['Required return with distrust:', T`${P(r.value, 1)} + ${P(pr, 1)} = ${P(r.value + pr, 1)}`],
        ['Share of projects that reach it:', T`1 - \frac{${P(h, 1)}}{16\%} = ${P(s1, 0)}`],
        [`Projects that would have been good, but are not carried out: ${p0(s0 - s1)} of all. The honest pay for the dishonest.`, null],
      ]);
    }
    upd();
  }

  function vizShort(root) {
    const f = frame(root, 'Why does the wrong way look attractive?', 'Expected total income of two advisers. One is honest. The other earns more every year by hiding fees, until it comes to light and they must leave the profession.');
    const g = slider(f.ctr, { label: 'Extra income from hiding', min: 0.1, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Chance of being found out in a year', min: 0.02, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const I = 100, N = 30, H = [[0, 0]], D = [[0, 0]]; let a = 0, b = 0, cr = null;
      for (let t = 1; t <= N; t++) { a += I; b += I * (1 + g.value) * (1 - p.value) ** (t - 1); H.push([t, a]); D.push([t, b]); if (cr === null && a > b) cr = t; }
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, N], label: 'Years', format: n0 }, y: { domain: [0, Math.max(a, b) * 1.08], label: 'Total income (thousand)', format: n0 }, legend: [{ label: 'honest', color: C3 }, { label: 'hides fees', color: C2 }], series: [{ type: 'line', data: H, color: C3, width: 3 }, { type: 'line', data: D, color: C2, width: 3 }, ...(cr ? [{ type: 'vline', value: cr, color: MUTED }] : [])] });
      f.out.innerHTML = `<span>After 30 years: honest <b>${n0(a)}</b>, other <b>${n0(b)}</b></span><span>${cr ? `Honest one is ahead from year <b>${cr}</b>` : 'The honest one does not catch up in 30 years'}</span>`;
      explain(f.calc, [
        ['First year of the other adviser, still undetected:', T`100\cdot(1 + ${F(g.value)}) = ${F(I * (1 + g.value), 0)}`],
        ['Chance of still being in the profession in year 10:', T`(1 - ${F(p.value)})^{9} = ${P((1 - p.value) ** 9, 0)}`],
        ['So the expected income of year 10:', T`${F(I * (1 + g.value), 0)}\cdot ${F((1 - p.value) ** 9)} = ${F(I * (1 + g.value) * (1 - p.value) ** 9, 0)}`],
        ['At first the wrong way is ahead. This is why short-term thinking is dangerous. And the chart does not even show the greatest cost: what the clients have lost.', null],
      ]);
    }
    upd();
  }

  const O = ['Legal and ethical', 'Legal, but unethical', 'Illegal, yet some call it ethical', 'Illegal and unethical'];
  const vizLaw = root => caseLab(root, 'Law and ethics: four boxes', 'Where would you put the case? (In a country with ordinary investor protection.)', [
    ['An adviser recommends the shares of a company owned by their cousin. No local law requires them to say so, and they do not mention it to the client.', 1, '', 'Nothing forbids it, but the client would want to know. The interest of the client has been put second.'],
    ['An analyst discovers that their employer cheats clients. Local law forbids passing company data to outsiders. The analyst still hands the documents to the regulator.', 2, '', 'This is the classic case of whistleblowing. The act breaks a rule, but protects those who were harmed.'],
    ['A fund manager tells every client in one simple sentence how much they earn on the recommended product.', 0, '', 'This is how it should be: openly, in plain language, in time.'],
    ['A broker forges the signature of a client, because “the client would have signed it anyway”.', 3, '', 'Good intention does not change it: forgery and deception at once.'],
    ['Peaceful demonstrators occupy the entrance of a bank to protest against coal financing. A financial analyst is among them, and is fined.', 2, '', 'Civil disobedience: breaks the law on the grounds of conviction. The CFA standard on misconduct is not violated by it in itself either.'],
    ['A bank sells a complicated structured bond to pensioners. The 90-page prospectus mentions the risk on page 71, as the law requires. The seller says nothing about it.', 1, '', 'The letter of the law is fulfilled, but its purpose is not: the buyer does not know what they are buying.'],
  ], O);

  KT.chapter({
    id: 'cfa1eth/trust',
    kicker: 'CFA Level I · Ethics · Reading 89',
    title: 'Ethics and Trust in the Investment Profession',
    lead: 'If a chair is bad, you notice it when you sit down. If investment advice is bad, you may notice it twenty years later, on the day of your retirement. That is why this profession sells trust above all. We look at what ethics is, why good people make bad decisions, and what steps help to make a better one.',
    story: [
      ['tr-prof', '<circle cx="60" cy="18" r="10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M40 56 C40 36 80 36 80 56" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="24" cy="26" r="7" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="96" cy="26" r="7" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 56 C10 40 32 38 36 48 M110 56 C110 40 88 38 84 48" fill="none" stroke="currentColor" stroke-width="3"/>', 'Profession', 'How is trust built?'],
      ['tr-need', '<path d="M12 50 L40 50 M80 50 L108 50" stroke="currentColor" stroke-width="4"/><path d="M40 50 C48 20 72 20 80 50" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="20" cy="38" r="6" fill="currentColor"/><circle cx="100" cy="38" r="6" fill="currentColor"/>', 'Why here?', 'The price of distrust'],
      ['tr-chal', '<path d="M10 52 L60 52 L60 30 L110 30" stroke="currentColor" stroke-width="3" fill="none"/><path d="M22 44 L52 44 M44 36 L54 44 L44 52" stroke="var(--hero-accent)" stroke-width="4" fill="none"/><path d="M84 8 V20 M84 24 V25" stroke="var(--hero-accent)" stroke-width="5"/>', 'Traps', 'Why do good people err?'],
      ['tr-frame', '<rect x="8" y="22" width="22" height="20" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="36" y="22" width="22" height="20" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="64" y="22" width="22" height="20" rx="4" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><rect x="92" y="22" width="22" height="20" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M103 46 C100 60 20 60 19 46" fill="none" stroke="currentColor" stroke-width="2"/>', 'Framework', 'Four steps of a decision'],
    ],
    secs: [
      ['tr-theory', 'Theory', 'Theory: what is right if my decision affects others?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Ethics</b><p>Shared principles about what is good behaviour and what is not.</p></div>
<div><b>Stakeholder</b><p>Anyone affected by a decision, directly or indirectly.</p></div>
<div><b>Code of ethics</b><p>A written set of principles of a community.</p></div>
<div><b>Standards</b><p>Concrete minimum rules of behaviour added to the code.</p></div>
<div><b>Profession</b><p>Community with special knowledge that serves others and keeps its own code.</p></div>
<div><b>Fiduciary standard</b><p>The best interest of the client comes first.</p></div>
<div><b>Suitability standard</b><p>The product has to fit the client. This is weaker.</p></div>
<div><b>Situational influence</b><p>Outside effect that pushes our behaviour: boss, group, money, time.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1970 the economist <b>George Akerlof</b> wrote a short paper about used cars. The seller knows whether the car is good, the buyer does not. So the buyer offers only an average price. At that price owners of good cars do not sell, only the bad ones remain, the buyer offers even less, and in the end the market may disappear. The problem is not bad cars, but that the buyer <i>cannot tell</i> them apart. Akerlof later received the Nobel Prize for it. Investment advice is just such a market: the client sees the quality late, or never. Professions, codes and diplomas are signals that make the good ones recognizable. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: own interest in balance with the effect on others</h3>
<p>Ethics does not ask us to give up our own interest. It asks us to consider the <b>effect on everyone involved</b>, and not to gain at the expense of those who trust us. Typical stakeholders of an investment professional: clients, colleagues, employer, the profession, the regulator, society.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. People have shared expectations.</b> Without them we could not speak of ethics, only of taste. These expectations may differ by country and era, which is why a profession writes them down.</p>
<p><b>2. The client knows less than the adviser.</b> If both knew the same, a contract would be enough. It is because of the difference in knowledge that the duty goes beyond the contract.</p>
<p><b>3. Good intentions are not enough.</b> Most violations are not committed by criminals, but by ordinary people under pressure. This is why a framework and rules are needed.</p>
<p><b>4. The consequences are long-term.</b> Trust is built over years and lost in a day. Whoever only looks at this quarter does not see this.</p>
</div>`],
      ['tr-prof', 'Profession', 'What makes a job a profession, and how does it build trust?', T`
<p>A <b>code of ethics</b> communicates to outsiders what they can expect, and to members what is expected of them. Many codes are principles only, others are supplemented by <b>standards</b> that set a minimum level. A code thus has a double role: it guides behaviour inside, and gives a promise outside.</p>
<div class="compare">
<div><b>Characteristics of a profession</b><p>Special expert knowledge. Service to others and to society. Client interest first. Shared code. A body that monitors conduct and may punish. Continuing education.</p></div>
<div><b>How does it establish trust?</b><p>High entry requirements. Ethical standards. Monitoring of conduct. Continuing education. Attention to client needs. Mentoring and inspiring the next generation.</p></div>
</div>
<deal prof>
<h3>Is investment management a profession?</h3>
<p>It has many of the features, but it is younger than medicine or law, and in most countries one may work in it without belonging to a professional body. Requirements differ as well: some are held to a <b>suitability</b> standard, others to a <b>fiduciary</b> one.</p>
<table class="t"><tr><th></th><th>Suitability</th><th>Fiduciary</th></tr>
<tr><td>Question</td><td>Does the product fit the client?</td><td>Is this the best I can do for the client?</td></tr>
<tr><td>Two suitable funds, fees 0.4% and 1.6%, the latter pays me more</td><td>I may recommend either</td><td>I recommend the cheaper one, if they are otherwise the same</td></tr>
<tr><td>Strength</td><td>weaker</td><td>stronger</td></tr></table>`],
      ['tr-need', 'Why here?', 'Why are high ethical standards so important in investment management?', T`
<table class="t"><tr><th>Reason</th><th>What does it mean?</th></tr>
<tr><td><b>Entrusted wealth</b></td><td>We work with someone else’s savings, often with their entire future.</td></tr>
<tr><td><b>Intangible product</b></td><td>Advice cannot be tried or held in hand. Quality is difficult to judge even afterwards, because luck also plays a part.</td></tr>
<tr><td><b>Difference in knowledge</b></td><td>The client does not know the products, the fees and the hidden interests.</td></tr>
<tr><td><b>Role in the economy</b></td><td>The sector carries savings to companies. If it does this badly, everybody pays.</td></tr></table>
<h3>The chain of consequences</h3>
<ol class="steps">
<li><b>Investors get false or incomplete information.</b><p>They cannot rely on what they hear, so one more risk is added to the usual ones.</p></li>
<li><b>They ask for a higher return, or stay away.</b><p>The suspicion of unethical behaviour is enough for this.</p></li>
<li><b>Capital becomes more expensive and scarcer.</b><p>Fewer good projects are carried out.</p></li>
<li><b>What there is goes to the wrong place.</b><p>The money flows to those who promise more, not to those who use it better.</p></li>
<li><b>Growth slows, everyone is worse off.</b><p>Even those who never had anything to do with the stock exchange.</p></li>
</ol>
<viz distrust>
<div class="box key"><p>On the exam: unethical behaviour harms <b>clients</b> (lost wealth), <b>firms and colleagues</b> (lost business and reputation) and <b>society</b> (costlier and misallocated capital).</p></div>`],
      ['tr-chal', 'Traps', 'Why do decent people make bad decisions?', T`
<div class="compare">
<div><b>We overrate ourselves</b><p>Most people think they are more ethical than average. So they do not even stop to think: “I would never do such a thing.” This is a form of overconfidence.</p></div>
<div><b>We underrate the situation</b><p>We explain the misdeeds of others by their character, although the <b>situation</b> is often stronger: boss, colleagues, bonus, deadline.</p></div>
<div><b>We think in the short term</b><p>The bonus is paid this year, the loss of reputation comes sometime later.</p></div>
<div><b>We only look at the rules</b><p>“Is it allowed?” replaces the question “Is it right?”. A strictly rule-based compliance culture may even strengthen this.</p></div>
</div>
<h3>Typical situational influences</h3>
<table class="t"><tr><th>Influence</th><th>How does it sound?</th><th>What helps?</th></tr>
<tr><td>Authority</td><td>“The boss asked for it.”</td><td>ask for the instruction in writing, a channel to compliance</td></tr>
<tr><td>Group, loyalty</td><td>“Everyone does it here.” “We do not betray each other.”</td><td>opinion of an outsider</td></tr>
<tr><td>Money, prestige</td><td>“I only need this one deal for the bonus.”</td><td>incentives measured over several years</td></tr>
<tr><td>Time pressure</td><td>“We will correct it later.”</td><td>a rule on what must not be skipped</td></tr>
<tr><td>Small steps</td><td>“It is hardly more than last time.”</td><td>clear limit fixed in advance</td></tr></table>
<viz short>
<div class="box warn"><p><b>Compliance is necessary, but not enough.</b> The rules cover the cases that have already occurred. For new situations you need principles, and the habit of asking: whom does this affect, and what would they say if they knew?</p></div>`],
      ['tr-law', 'Law and ethics', 'Ethical and legal standards: not the same', T`
<p>The two sets overlap, but neither contains the other. Law is written, enforceable, and usually comes <b>after</b> a scandal. Ethics is broader, asks for judgement, and often sets a <b>higher</b> standard.</p>
<div class="compare">
<div><b>Legal, but unethical</b><p>Not disclosing a family interest where no law requires it. Hiding the essence in small print.</p></div>
<div><b>Illegal, but considered ethical by many</b><p>Whistleblowing against a confidentiality rule. Civil disobedience.</p></div>
</div>
<h3>Scandal first, then law</h3>
<table class="t"><tr><th>What happened?</th><th>What law followed? (USA)</th></tr>
<tr><td>Stock market crash of 1929</td><td>Securities Act (1933), Glass–Steagall Act (1933), Securities Exchange Act (1934)</td></tr>
<tr><td>Accounting frauds of Enron and WorldCom</td><td>Sarbanes–Oxley Act (2002)</td></tr>
<tr><td>Financial crisis of 2008</td><td>Dodd–Frank Act (2010)</td></tr></table>
<p>New laws in turn create new loopholes. So more law does not automatically mean more ethics.</p>
<viz law>`],
      ['tr-frame', 'Framework', 'A framework for ethical decision-making', T`
<p>A framework does not give the answer. It makes sure that we do not skip an important question. It works well if it is built into the daily decisions of the firm, there is a code behind it, and <b>senior management</b> visibly supports it.</p>
<deal frame>
<table class="t"><tr><th>Step</th><th>What to ask?</th></tr>
<tr><td><b>1. Identify</b></td><td>What are the facts, and what is missing? Who are the stakeholders, and what do I owe each of them? Which ethical principles are at stake? Is there a conflict of interest?</td></tr>
<tr><td><b>2. Consider</b></td><td>What influences me in this situation? What biases do I have? Whom can I ask (mentor, colleague, compliance, lawyer)? What alternatives are there, in the short and the long run?</td></tr>
<tr><td><b>3. Decide and act</b></td><td>What do I do, when, whom do I inform, do I escalate it?</td></tr>
<tr><td><b>4. Reflect</b></td><td>Did it turn out as I expected? Why, or why not? What did I learn?</td></tr></table>
<div class="box key"><p>The steps need not be followed strictly in order. A new fact may take us back to the beginning at any time. The last step, <b>reflecting</b>, is the most often skipped, although this is where we learn from.</p></div>`],
      ['tr-prac', 'In practice', 'How is it done in practice? The framework in a real situation', T`
<p>Noémi Falk manages money for private clients. On the 28th of the month her boss tells her: “We still need 2 million of the new real estate fund this month. Offer it to your clients, the bonus will be double.” The money invested in the fund cannot be withdrawn for five years.</p>
<ol class="steps">
<li><b>Identify the facts</b><span class="who">Noémi</span><p>Lock-up of 5 years, yearly fee 2.1%, property prices uncertain. She does not know why the deadline is so important. She asks: the fund needs a minimum size to start.</p></li>
<li><b>Stakeholders and duties</b><p>Clients: their interest comes first, suitability. Employer: loyalty, but not at the expense of clients. She herself: double bonus, this is a conflict of interest. The firm’s reputation, the market.</p></li>
<li><b>What influences me?</b><p>Authority (boss), money (bonus), time (two days). All three push in the same direction. This is a warning sign in itself.</p></li>
<li><b>Advice and alternatives</b><span class="who">compliance</span><p>(a) Offer it to everyone. (b) Do not offer it to anyone. (c) Look through who has a horizon of at least 5 years and enough liquid assets, and tell them about the fee, the lock-up and her own bonus.</p></li>
<li><b>Decide and act</b><p>She chooses (c). Of 40 clients it is suitable for 6, three of them ask for it, in total 0.35 million. She writes to her boss what she did and why.</p></li>
<li><b>Reflect</b><p>The boss was angry, but compliance later abolished bonuses tied to a single product. Lesson: next time she would ask compliance on the first day.</p></li>
</ol>`],
    ],
    deals: {
      prof: { w: 720, h: 230, aria: 'How a profession creates trust between client and professional', nodes: { B: { x: 360, y: 40, label: 'Professional body', sub: 'code, exam, control', kind: 'bank', w: 190 }, P: { x: 100, y: 180, label: 'Professional', sub: 'knowledge and duty', kind: 'me', w: 160 }, C: { x: 620, y: 180, label: 'Client', sub: 'cannot judge quality', kind: 'mkt', w: 170 } }, edges: [{ from: 'B', to: 'P', label: 'requires', sub: 'and monitors', color: 'c1' }, { from: 'B', to: 'C', label: 'promises', sub: 'a minimum', color: 'c3' }, { from: 'P', to: 'C', label: 'serves', sub: 'client first', color: 'c4' }], caption: 'The client does not have to judge the professional alone: the community behind them guarantees a minimum.' },
      frame: { w: 760, h: 170, aria: 'Four steps of the ethical decision-making framework with feedback', nodes: { I: { x: 80, y: 50, label: 'Identify', sub: 'facts, duties', kind: 'bank', w: 120 }, C: { x: 280, y: 50, label: 'Consider', sub: 'influences, options', kind: 'bank', w: 140 }, D: { x: 480, y: 50, label: 'Decide, act', sub: 'and inform', kind: 'me', w: 130 }, R: { x: 680, y: 50, label: 'Reflect', sub: 'what did I learn?', kind: 'mkt', w: 130 } }, edges: [{ from: 'I', to: 'C', color: 'c1' }, { from: 'C', to: 'D', color: 'c1' }, { from: 'D', to: 'R', color: 'c1' }], notes: [{ x: 380, y: 130, text: 'A new fact may take you back to the first step at any time.' }] },
    },
    viz: { distrust: vizDistrust, short: vizShort, law: vizLaw },
    qa: [
      ['Explain what ethics is, and who the stakeholders of an investment professional are.', 'Ethics is a set of shared beliefs about what is good or acceptable, and what is bad or unacceptable behaviour. Ethical conduct follows moral principles, and balances self-interest with the effect on others. Those affected are the stakeholders: clients, employer, colleagues, the investment profession, regulators and society as a whole. For example, a hidden fee is good for the adviser, but bad for the client and for the reputation of the profession.', ['shared beliefs', 'self-interest and others', 'stakeholders', 'example']],
      ['How do professions establish trust?', 'They set high requirements of knowledge and skill for entry, adopt a code and standards of conduct, monitor members and punish violations, require or encourage continuing education, concentrate on the needs of clients, and mentor new members. The client cannot judge the quality of the service themselves, so they rely on the guarantee of the community.', ['expertise', 'code and standards', 'monitoring', 'continuing education']],
      ['Why are high ethical standards especially important in investment management?', 'Clients entrust their wealth to professionals, the service is intangible, and its quality is difficult to judge. The client also knows less than the adviser. If trust is lost, investors ask for a higher return or stay away, so capital becomes more expensive, and part of it goes to the wrong place. Economic growth suffers, so society as a whole pays.', ['entrusted wealth', 'intangible', 'cost of capital', 'misallocation']],
      ['Compare the suitability and the fiduciary standard.', 'Suitability requires that the recommended product match the client’s needs, return goals and risk tolerance. The fiduciary standard is stronger: the professional has to use their knowledge in the best interest of the client. Of two suitable products, only the fiduciary standard forbids choosing the more expensive one because it pays a higher commission.', ['match with the client', 'best interest', 'stronger', 'commission example']],
      ['What are the main challenges to ethical behaviour?', 'People overrate their own ethics, and attribute behaviour to character, although situational influences are often stronger. Such influences are pressure from superiors and colleagues, loyalty, money, prestige and time. They direct attention to short-term results. Strict rule-following may also be harmful if people only ask what they can do, and not what they should do.', ['overconfidence', 'situational influences', 'short-term focus', 'can versus should']],
      ['“If it is legal, it is ethical.” Evaluate the statement.', 'The statement is false. Law and ethics overlap, but are not the same. A legal act may be unethical, such as not disclosing the interest of a relative where disclosure is not mandatory. An illegal act may be considered ethical, such as certain whistleblowing or civil disobedience. Laws are typically made after abuses, so they lag behind, while ethical principles often set a higher standard and need more judgement.', ['overlap, not identity', 'examples in both directions', 'law lags behind', 'higher standard']],
    ],
    probs: [
      ['Who is affected?', 'A brokerage firm sends its analyses to the ten largest clients a day earlier than to the others, without telling the others. List the stakeholders and the harm.', [
        ['Small clients', 'They trade at a worse price, since by then the price has reacted. They do not even know about it.'],
        ['Large clients', 'They gain in the short run, but may later ask themselves what else the firm keeps silent about.'],
        ['The firm and its employees', 'Loss of reputation and a fine if it becomes known, even for those who had nothing to do with it.'],
        ['Society', 'If small investors feel the game is rigged, they stay away from the market.']]],
      ['The price of the difference', 'A client has 100 thousand euros for 20 years. Fund A and fund B hold the same, and earn 6% before fees. The fee of A is 0.4%, that of B is 1.6%, and B pays a commission to the adviser. How much does the client lose if B is recommended? Which standard permits it?', [
        ['Final value with A', T`$$100\cdot 1.056^{20} = 297.4\ \text{thousand}$$`],
        ['Final value with B', T`$$100\cdot 1.044^{20} = 236.6\ \text{thousand}$$`],
        ['Loss', T`$$297.4 - 236.6 = 60.8\ \text{thousand euros}$$ This is more than half of the original amount.`],
        ['Judgement', 'Under a pure suitability standard both may be recommended. Under the fiduciary standard B may not be, because the only difference is the higher cost for the client.']]],
      ['Trust and required return', 'Investors ask for a 7% return. After a scandal they think 15% of the intermediaries are dishonest, and these cause a yearly loss of 10%. What return will they require? What happens to a project that yields 8%?', [
        ['Extra return', T`$$15\%\cdot 10\% = 1.5\%$$`],
        ['Required return', T`$$7\% + 1.5\% = 8.5\%$$`],
        ['The project', 'It offers 8%, so earlier it would have been financed, now it is not. A good project is lost because of the dishonesty of others.']]],
      ['Apply the framework', 'You have been working on an analysis for three weeks when a colleague asks you to leave out one unfavourable figure, “because the client company would be offended”. Go through the four steps.', [
        ['Identify', 'Fact: an important negative figure. Stakeholders: readers, employer, company, me. Duty: a true picture for the readers. Conflict: business relation with the company.'],
        ['Consider', 'Influence: collegial pressure, business interest. Whom to ask: head of research, compliance. Alternatives: leave it out; put it in; put it in and ask the company for its explanation.'],
        ['Decide and act', 'The figure stays in, together with the explanation of the company. I note the request.'],
        ['Reflect', 'Are analysts and business separated well enough? If not, this has to be proposed.']]],
    ],
    mcq: [
      ['Ethics is best described as:', ['a set of laws on behaviour', 'shared beliefs about good and bad behaviour', 'the pursuit of self-interest within the law'], 1, 'Ethics is broader than law, and takes the effect on others into account.'],
      ['A stakeholder is:', ['only a shareholder', 'only someone in a contractual relationship', 'anyone affected directly or indirectly by the decision'], 2, 'Clients, colleagues, the profession and society all belong here.'],
      ['Which one is typical of professions?', ['Compulsory state employment', 'A code and monitoring of members’ conduct', 'Guaranteed income'], 1, 'Along with special knowledge and service to the client.'],
      ['Which standard is stronger?', ['Fiduciary', 'Suitability', 'They are the same'], 0, 'The best interest of the client, not just a suitable product.'],
      ['Investment advice needs more trust than the sale of a laptop, because:', ['it is more expensive', 'the product is intangible and its quality is hard to judge', 'it is not regulated'], 1, 'The client sees the quality late or never.'],
      ['Unethical behaviour affects the cost of capital in such a way that:', ['it increases', 'it decreases', 'it does not change'], 0, 'Investors ask for compensation for the extra risk.'],
      ['Most people judge their own ethics:', ['too strictly', 'realistically', 'too favourably'], 2, 'Overconfidence is one of the challenges.'],
      ['What is usually the stronger determinant of ethical behaviour?', ['Personal traits', 'Situational influences', 'Level of education'], 1, 'Pressure, money, loyalty, time.'],
      ['The danger of a strongly rule-based compliance culture is that employees:', ['ask what they can do, not what they should do', 'do not know the rules', 'report too much'], 0, 'Principles and long-term effects are left out.'],
      ['Which statement is correct?', ['Every illegal act is unethical', 'Every legal act is ethical', 'Ethical principles often set a higher standard than law'], 2, 'The two overlap, but are not the same.'],
      ['Considering situational influences belongs to which step of the framework?', ['Identify', 'Consider', 'Reflect'], 1, 'Together with asking for advice and examining alternatives.'],
      ['What is most important for integrating ethics into the decisions of a firm?', ['Support of senior management', 'Longer contracts', 'Fewer employees'], 0, 'Without a good example from above, the code stays on paper.'],
    ],
    sum: {
      formTitle: 'What belongs where?', formHead: ['The question mentions', 'Answer', 'Watch out for'],
      formulas: [['“best interest of the client”', 'fiduciary standard', 'stronger than suitability'], ['boss, bonus, deadline, loyalty', 'situational influence', 'step “consider”'], ['stakeholders, duties, facts, conflicts', 'step “identify”', 'comes first'], ['whistleblowing, civil disobedience', 'may be illegal but ethical', 'law and ethics are not the same']],
      mistakes: [['Equating legal with ethical.', 'They overlap, but neither contains the other.'], ['Thinking only bad people do bad things.', 'The situation is often stronger than character.'], ['Taking clients as the only stakeholders.', 'Employer, colleagues, profession and society count too.'], ['Leaving out reflection.', 'It is the fourth step of the framework.']],
      terms: [['code of ethics', 'written principles of a community'], ['stakeholder', 'anyone affected by the decision'], ['fiduciary', 'someone who has to act in the best interest of another'], ['situational influences', 'outside effects on our behaviour'], ['whistleblowing', 'reporting wrongdoing inside a firm'], ['civil disobedience', 'openly breaking a rule out of conviction']],
      goals: [['Explain ethics', '<a href="#tr-theory">Part 0</a>, T1'], ['Role of a code of ethics, professions and trust', '<a href="#tr-prof">Part 1</a>, T2'], ['Need for high standards, professionalism', '<a href="#tr-need">Part 2</a>, T3–T4, P1–P3'], ['Challenges to ethical behaviour', '<a href="#tr-chal">Part 3</a>, T5'], ['Ethical versus legal standards', '<a href="#tr-law">Part 4</a>, T6'], ['Decision-making framework', '<a href="#tr-frame">Part 5</a>, P4']],
      note: '<b>Which year is your exam?</b> This reading is part of the exam in both 2026 and 2027. In 2027 the guidance for the Standards is divided into seven separate modules.',
    },
    defs: {},
    symbols: [],
    terms: [['misallocated capital', 'Capital that goes to a worse project than it could.'], ['lock-up', 'Period in which the money cannot be withdrawn.'], ['compliance', 'The department that checks whether rules are followed.'], ['whistleblowing', 'Reporting wrongdoing inside a firm to those who can stop it.'], ['Lock-up', 'Period in which the money cannot be withdrawn.']],
  });
})();
