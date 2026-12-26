/* CFA 2027 · Ethics · Standard VI: Conflicts of Interest
   Follows the published 2027 learning outcomes. All cases and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, caseLab, table, bars, F, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizFront(root) {
    const f = frame(root, 'Two thousand shares before the client', 'A client wants to buy 50,000 shares. This raises the price evenly from 20.00. The manager quickly buys a few for themselves beforehand, and sells them at the end.');
    const n = slider(f.ctr, { label: 'The manager buys beforehand', min: 0, max: 20000, step: 500, value: 2000, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'The client’s order raises the price by', min: 0.1, max: 2, step: 0.1, value: 0.4, format: n1 }, upd);
    function upd() {
      const s = k.value / 50000, up = s * n.value, own = 20 + up / 2, a = 20 + up + k.value / 2, end = 20 + up + k.value, gain = n.value * (end - own), cost = 50000 * up, X = [];
      X.push([0, 20], [1, 20], [1.6, 20 + up], [2, 20 + up], [5, end]);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 5.2], label: 'Time', format: () => '', ticks: [0, 1, 2, 3, 4, 5] }, y: { domain: [19.9, Math.max(20.5, end * 1.005)], label: 'Price', format: n2 }, legend: [{ label: 'with front-running', color: C2 }, { label: 'without it', color: C3 }], series: [{ type: 'line', data: [[0, 20], [2, 20], [5, 20 + k.value]], color: C3, width: 3 }, { type: 'line', data: X, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Client’s average price: <b>${KT.tools.n3(a)}</b> instead of ${KT.tools.n3(20 + k.value / 2)}</span><span>Client’s extra cost: <b>${n0(cost)}</b></span><span>Manager’s gain on paper: <b>${n0(gain)}</b></span>`;
      explain(f.calc, [
        ['Every share moves the price by the same amount:', T`\frac{${F(k.value, 1)}}{50\,000} = ${F(s, 6)}`],
        ['The manager’s purchase lifts the starting price for the client:', T`${n.value}\cdot ${F(s, 6)} = ${F(up, 4)}`],
        ['Extra cost of the client:', T`50\,000\cdot ${F(up, 4)} = ${F(cost, 0)}`],
        ['The manager buys at an average price of ' + KT.tools.n3(own) + ', and values it at the final price:', T`${n.value}\cdot(${F(end, 3)} - ${F(own, 3)}) = ${F(gain, 0)}`],
        ['The gain comes from the client’s pocket, and nobody would notice it from the statement. (When selling, the price would fall a little; we disregard this.)', null],
      ]);
    }
    upd();
  }

  function vizBonus(root) {
    const f = frame(root, 'A bonus without a malus', 'A fund of 100 million. Strategy A brings a certain +1% above the index. Strategy B brings a large gain or the same loss, with equal chance. The manager’s bonus depends on positive excess return only.');
    const x = slider(f.ctr, { label: 'Swing of strategy B', min: 0, max: 0.2, step: 0.01, value: 0.08, format: v => '±' + p0(v) }, upd);
    const b = slider(f.ctr, { label: 'Bonus, part of the excess return', min: 0, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Part of losses the manager bears', min: 0, max: 0.2, step: 0.01, value: 0, format: p0 }, upd);
    function upd() {
      const A = 1000 * b.value, B = 0.5 * 100000 * x.value * b.value - 0.5 * 100000 * x.value * m.value, M = Math.max(Math.abs(A), Math.abs(B), 1);
      f.plot.innerHTML = bars([{ label: 'Client, strategy A', w: 100, color: C3, text: '+1%' }, { label: 'Client, strategy B', w: 0.5, color: C2, text: '0%' }]) + bars([{ label: 'Manager, A, thousand', w: A / M * 100, color: C1, text: n0(A) }, { label: 'Manager, B, thousand', w: Math.max(0, B) / M * 100, color: C4, text: (B < 0 ? '−' : '') + n0(Math.abs(B)) }]);
      f.out.innerHTML = `<span>Better for the client: <b>A</b></span><span>Better for the manager: <b>${B > A ? 'B' : B < A ? 'A' : 'the same'}</b></span><span>${B > A ? 'The incentive pulls against the client' : 'The incentive is in order'}</span>`;
      explain(f.calc, [
        ['Manager’s bonus with A:', T`100\,000\cdot 1\%\cdot ${F(b.value, 2)} = ${F(A, 0)}\text{ thousand}`],
        ['Average with B:', T`\tfrac12\cdot 100\,000\cdot ${F(x.value, 2)}\cdot ${F(b.value, 2)} - \tfrac12\cdot 100\,000\cdot ${F(x.value, 2)}\cdot ${F(m.value, 2)} = ${F(B, 0)}\text{ thousand}`],
        ['The client’s expected excess return with B is zero, yet the manager is better off with it. Disclosure would be too little here: the structure has to be changed (measurement over several years, retention, sharing in the losses).', null],
      ]);
    }
    upd();
  }

  function vizRef(root) {
    const f = frame(root, 'What does a recommendation cost the client?', 'An accountant recommends an asset manager, and gets a part of the first year’s fee. The client has 600,000 euros. How much would it be worth to compare managers?');
    const h = slider(f.ctr, { label: 'Yearly fee of the manager', min: 0.002, max: 0.025, step: 0.001, value: 0.01, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Accountant’s part of the first fee', min: 0, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Fee of an equally good competitor', min: 0.002, max: 0.02, step: 0.001, value: 0.007, format: p1 }, upd);
    function upd() {
      const fee = 600 * h.value, ref = fee * r.value, d = 600 * (1.05 - c.value) ** 10 - 600 * (1.05 - h.value) ** 10, M = Math.max(fee, ref, Math.abs(d), 0.1);
      f.plot.innerHTML = bars([{ label: 'First year’s fee, thousand', w: fee / M * 100, color: C1, text: n1(fee) }, { label: 'Referral fee', w: ref / M * 100, color: C4, text: n1(ref) }, { label: d >= 0 ? 'Client’s loss in ten years' : 'Client’s gain in ten years', w: Math.abs(d) / M * 100, color: d >= 0 ? C2 : C3, text: n1(Math.abs(d)) }]);
      f.out.innerHTML = `<span>The accountant gets <b>${n0(1000 * ref)} euros</b></span><span>Compared with the competitor the client ends up with <b>${n1(Math.abs(d))} thousand</b> ${d >= 0 ? 'less' : 'more'} in ten years</span>`;
      explain(f.calc, [
        ['Fee and referral fee:', T`600\,000\cdot ${P(h.value, 1)} = ${F(1000 * fee, 0)},\qquad ${F(1000 * fee, 0)}\cdot ${F(r.value, 2)} = ${F(1000 * ref, 0)}`],
        ['Difference in ten years with a gross return of 5%:', T`600\cdot(${F(1.05 - c.value, 3)}^{10} - ${F(1.05 - h.value, 3)}^{10}) = ${F(d, 1)}\text{ thousand}`],
        ['A good disclosure: “your accountant receives from us 20% of the first year’s fee, expected to be 1,200 euros”. Before signing, with the amount, in one sentence.', null],
      ]);
    }
    upd();
  }

  const G = ['Avoid it', 'Disclosure is enough', 'Nothing to do'];
  const vizAvoid = root => caseLab(root, 'Avoid or disclose?', 'What is the best solution for each conflict?', [
    ['An analyst should follow the company in which they are a board member.', 0, 'VI(A).', 'Two fiduciary duties and inside access: somebody else should follow it.'],
    ['An adviser’s fee is a percentage of the assets, therefore is interested in the client not taking money out.', 1, 'VI(A).', 'Built into the whole industry, it cannot be reasonably avoided. A clear description is enough.'],
    ['An analyst is a member of the same gym as the finance director of the company followed. They have never spoken.', 2, 'VI(A).', 'There is no relationship that could reasonably influence judgement.'],
    ['The brother-in-law of a member of the investment committee owns one of the applicants for the mandate.', 0, 'VI(A).', 'They should say so, and leave the room for the decision.'],
    ['The firm’s bank organises the bond issue of the company discussed in the report. There is a working firewall.', 1, 'VI(A).', 'Specific, next to the recommendation.'],
    ['The analyst’s spouse owns 2,000 shares of the company followed, as an inheritance, and may not sell them for two years.', 0, 'VI(A).', 'If another analyst is available, hand it over. If not, disclosure with precise data.'],
    ['A manager invests their own money in the fund they manage, and says so.', 1, 'VI(A).', 'Mostly this even aligns interests, but it has to be known.'],
  ], G);

  const O = ['Violation', 'No violation'];
  const vizCases = root => caseLab(root, 'Standard VI: ten new cases', 'Decide, then read the reason.', [
    ['A committee member’s brother-in-law is a partner of an applicant. They keep silent about this, but vote against it.', 0, 'VI(A).', 'The conflict existed, whatever the vote was.'],
    ['An analyst inherits the shares followed. They report it; the firm has them sold after a blackout period.', 1, 'VI(A).', 'Reported and removed.'],
    ['The law does not allow a conflict to be named because of confidentiality. The adviser goes on with the task.', 0, 'VI(A).', 'If it cannot be disclosed, the task has to be given back.'],
    ['A manager sells on their own account what they buy for clients, because they need money for a flat. They had prior approval.', 1, 'VI(B).', 'A real personal reason, no disadvantage to clients, approved.'],
    ['An assistant buys options before tomorrow’s “buy” recommendation.', 0, 'VI(B), II(A).', 'Uses confidential information before clients.'],
    ['The manager’s mother is a fee-paying client. She receives the same part of the oversubscribed issue as the others.', 1, 'VI(B), III(B).', 'Equal treatment.'],
    ['The manager buys through an account that is in the name of their spouse, but they decide on it.', 0, 'VI(B).', 'Beneficial ownership counts, not the name. The rules for own accounts apply.'],
    ['A broker receives a commission for every investor taken to the pension fund, and says so after signing.', 0, 'VI(C).', 'Too late: the client could no longer consider it.'],
    ['An adviser regularly sends clients to a notary. In return the notary recommends the adviser. Nobody pays.', 0, 'VI(C).', 'If it is an agreement, mutual referral is also a benefit, and has to be disclosed. It was not.'],
    ['A bank employee gets a bonus for sending clients to the investment department. The clients are told in writing before the contract.', 1, 'VI(C).', 'Internal referral fees have to be disclosed too, and this happened.'],
  ], O);

  KT.chapter({
    id: 'cfa1eth27/s6',
    kicker: 'CFA 2027 · All levels · Ethics · Standard VI',
    title: 'Standard VI: Conflicts of Interest',
    lead: 'A conflict of interest is not a sin, but a situation: something pulls us in another direction as well. The sin begins where we do not notice it, do not talk about it, or go before the client. In this module we calculate how much a hidden interest costs, and learn when it is not enough to talk about it.',
    story: [
      ['s6-avoid', '<circle cx="60" cy="14" r="8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 22 V44 M60 30 H34 M60 30 H86" stroke="currentColor" stroke-width="3"/><path d="M28 22 L20 30 L28 38 M92 22 L100 30 L92 38" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M48 56 L60 44 L72 56" fill="none" stroke="currentColor" stroke-width="3"/>', 'VI(A) Avoid or disclose', 'What pulls me?'],
      ['s6-first', '<g fill="none" stroke="currentColor" stroke-width="3"><circle cx="24" cy="26" r="9"/><circle cx="58" cy="26" r="9"/></g><circle cx="92" cy="26" r="9" fill="var(--hero-accent)"/><path d="M24 40 V56 M58 40 V56 M92 40 V56" stroke="currentColor" stroke-width="3"/>', 'VI(B) Order', 'Client, employer, ourselves'],
      ['s6-ref', '<path d="M14 32 H52 M44 24 L53 32 L44 40" fill="none" stroke="currentColor" stroke-width="3"/><path d="M106 44 H68 M76 36 L67 44 L76 52" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="86" cy="20" r="10" fill="none" stroke="currentColor" stroke-width="3"/>', 'VI(C) Referral fees', 'Who gets paid for it?'],
      ['s6-pay', '<path d="M12 54 H108" stroke="currentColor" stroke-width="3"/><path d="M12 54 L52 54 L104 14" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Incentives', 'A bonus without a malus'],
    ],
    secs: [
      ['s6-theory', 'Theory', 'Theory: two interests in one person', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Conflict of interest</b><p>Another interest may reasonably influence our judgement. It exists even if we decide correctly in the end.</p></div>
<div><b>Beneficial owner</b><p>Who enjoys the benefit of a security, for example through the account of a family member living in the same household.</p></div>
<div><b>Front-running</b><p>Own trade before that of the client.</p></div>
<div><b>Blackout period</b><p>Time when employees may not trade.</p></div>
<div><b>Prior approval</b><p>Own trades only with permission.</p></div>
<div><b>Referral fee</b><p>Benefit for sending a client.</p></div>
<div><b>Asymmetric bonus</b><p>Shares in the gain, but not in the loss.</p></div>
<div><b>Mitigation</b><p>Reducing the effect of a conflict: second reader, retention, blind account.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>“No man can serve two masters,” says the Gospel, and Roman law already forbade a guardian to buy from the property of the ward. In 1726 an English court decided that a trustee may not take over a lease even if it was no longer offered to the child: not because the trustee was dishonest, but because nobody can see into them. The rule protects trust, not the individual case. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: disclosure passes on the problem, avoidance solves it</h3>
<p>Until 2024 the text only asked for disclosure. Today it is <b>avoid or</b> disclose. Research on behaviour gives an additional argument: whoever has disclosed a conflict sometimes feels absolved, and the client does not dare to protest. <span class="small">(Our own remark, not the official reason.)</span></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Appearance counts too.</b> If a reasonable outsider sees a conflict, it has to be disclosed.</p>
<p><b>2. If it cannot be disclosed</b> because of law or confidentiality, the task has to be given back.</p>
<p><b>3. Some conflicts are part of the system,</b> such as a fee proportional to assets: there a clear description is enough.</p>
<p><b>4. We do not see our own bias.</b> This is why rules are needed, and not good intentions.</p>
</div>`],
      ['s6-avoid', 'VI(A) Avoid or disclose', 'VI(A) Avoid or disclose conflicts', T`
<ol class="steps">
<li><b>Can it reasonably be avoided?</b><p>Selling, leaving the decision, handing over the task.</p></li>
<li><b>If not: disclosure</b><p>Prominent, in plain language, effective. To clients, prospective clients, the employer.</p></li>
<li><b>Mitigation</b><p>Second reader, trading limits, account managed blindly.</p></li>
<li><b>Update, if it changes</b></li>
</ol>
<table class="t"><tr><th>Bad</th><th>Good</th></tr>
<tr><td>“Our company may have interests in certain companies mentioned.”</td><td>“The analyst’s spouse holds 2,000 Lenia shares, and our firm manages Lenia’s bond issue.”</td></tr>
<tr><td>page 47, small print</td><td>next to the recommendation</td></tr></table>
<p><b>Typical sources:</b> own holdings, board membership, banking relationship, sales commission, short-term bonus, family ties.</p>
<viz avoid>`],
      ['s6-first', 'VI(B) Order', 'VI(B) Priority of transactions', T`
<p><b>Why does it exist?</b> The client’s order may move the price. Whoever buys before it gains at the client’s expense.</p>
<viz front>
<deal order>
<p>Own trades are allowed if the client is not put at a disadvantage, the manager does not gain an advantage from the clients’ trades, and the rules are kept. After a recommendation clients need <b>reasonable time</b> to act.</p>
<table class="t"><tr><th>Whose account?</th><th>How is it to be treated?</th></tr>
<tr><td>own, or beneficial ownership</td><td>as an own account: after clients</td></tr>
<tr><td>parent, fee-paying client</td><td>like any other client: neither before nor after them</td></tr></table>
<p><b>Procedures:</b> limits on IPO participation, prior approval of private placements, blackout period, copies of confirmations, yearly declaration of holdings.</p>`],
      ['s6-ref', 'VI(C) Referral fees', 'VI(C) Referral fees', T`
<p><b>Why does it exist?</b> This is how the client can judge how impartial the recommendation is, and by how much it makes the service more expensive.</p>
<table class="t"><tr><th>Question</th><th>Answer</th></tr>
<tr><td><b>What?</b></td><td>received and paid, cash and other, internal and external</td></tr>
<tr><td><b>When?</b></td><td><b>before</b> the agreement</td></tr>
<tr><td><b>How?</b></td><td>its nature and estimated value</td></tr>
<tr><td><b>To the employer?</b></td><td>at least quarterly, summarised (recommended)</td></tr></table>
<viz ref>`],
      ['s6-pay', 'Incentives', 'Incentives: the conflict built into the contract', T`
<p>The most dangerous conflict is not a gift, but the salary itself. If somebody shares in the gain but not in the loss, they have an option in their hands, and an option is worth more the larger the swings.</p>
<viz bonus>
<h3>Pairs that are easy to confuse</h3>
<p>Hidden commission for a recommendation: VI(C); hidden fee for the service: V(B). Own trade before the client: VI(B); favoured client before the others: III(B). Payment from outside the employer: IV(B), and towards clients VI(A).</p>
<viz cases>`],
      ['s6-prac', 'In practice', 'How is it done in practice? A private purchase', T`
<ol class="steps">
<li><b>8:40</b><span class="who">portfolio manager</span><p>Would like to buy shares of a bicycle maker for 5,000 euros for their child’s savings.</p></li>
<li><b>8:45</b><p>Enters it in the approval system: security, amount, reason.</p></li>
<li><b>8:46</b><span class="who">system</span><p>Rejects it: a client’s order is running in the same share.</p></li>
<li><b>In three days</b><p>The client’s order is finished. Two more days of waiting by the rules.</p></li>
<li><b>Friday</b><p>Approved, 24 hours to execute. The price is 3% higher than on Monday.</p></li>
<li><b>Confirmation</b><p>The bank sends a copy to compliance automatically.</p></li>
<li><b>Moral</b><p>150 euros is the price of nobody ever having to ask who was first.</p></li>
</ol>`],
    ],
    deals: {
      order: { w: 740, h: 150, aria: 'Order of transactions', nodes: { C: { x: 120, y: 60, label: 'Clients', sub: 'first', kind: 'mkt', w: 160 }, E: { x: 370, y: 60, label: 'Employer', sub: 'second', kind: 'bank', w: 160 }, I: { x: 620, y: 60, label: 'Ourselves', sub: 'last', kind: 'me', w: 160 } }, edges: [{ from: 'C', to: 'E', label: 'waiting', color: 'c4' }, { from: 'E', to: 'I', label: 'waiting', color: 'c4' }], caption: 'The length of the waiting time depends on the size of the order and the liquidity of the share.' },
    },
    viz: { avoid: vizAvoid, front: vizFront, ref: vizRef, bonus: vizBonus, cases: vizCases },
    qa: [
      ['Why is disclosure not always enough?', 'Because it passes on to the client the task of assessing the distortion, for which they often do not have the knowledge. It does not reduce the distortion itself, and may even give a feeling of absolution. So where the interest can reasonably be removed, avoidance is better. Where it cannot, disclosure is only worth something if it is specific, timely and understandable.', ['burden on the client', 'distortion remains', 'specific, timely, clear']],
      ['Is every own trade by a manager forbidden?', 'No. Own trades are allowed if clients are not disadvantaged, the manager gains no benefit from clients’ trades, and the rules, such as prior approval and blackout periods, are kept. Even a trade contrary to the client’s may be legitimate, for example because of buying a flat. The order is: client, employer, ourselves.', ['no disadvantage', 'approval, blackout', 'order']],
      ['How should the account of a family member be treated?', 'If the family member is a fee-paying client, then like any other client: neither preference nor discrimination is allowed. If the manager has a beneficial interest in the account, for example it is the savings of a spouse in the same household, then it counts as an own account, and comes after clients.', ['fee-paying: equal', 'beneficial interest: own', 'no discrimination']],
      ['What makes the disclosure of a referral fee proper?', 'It is made before the agreement, states who gets what from whom, and gives the estimated value, also if the benefit is not money. Thus the client can judge impartiality and total cost. The employer should be informed regularly as well. Disclosure after signing does not remedy the violation.', ['before the agreement', 'nature and value', 'non-cash as well']],
      ['How can the structure of a bonus cause a conflict?', 'If the manager shares in the gain, but not in the loss, they are interested in larger swings, even if these are not favourable to the client. The remedy is measuring over several years, retention of part of the bonus, sharing in losses, or a high-water mark. As long as this structure exists, it has to be disclosed.', ['option-like payoff', 'longer measurement, retention', 'disclosure']],
    ],
    probs: [
      ['Front-running', 'The client buys 50,000 shares, which raises the price from 20.00 to 20.40. The manager buys 2,000 beforehand. By how much does it raise the client’s average price and cost?', [
        ['Impact of one share', T`$$\frac{0.40}{50\,000} = 0.000008$$`],
        ['Starting price', T`$$2000\cdot 0.000008 = 0.016$$`],
        ['Extra cost', T`$$50\,000\cdot 0.016 = 800$$ The average price is 20.216 instead of 20.200.`]]],
      ['Asymmetric bonus', '100 million; bonus 10% of the excess return, no deduction for a loss. A: certain +1%; B: ±8% with equal chance.', [
        ['Client', T`$$A: +1\%,\qquad B: 0\%$$`],
        ['Manager', T`$$A: 100\text{ thousand},\qquad B: \tfrac12\cdot 800 = 400\text{ thousand}$$`],
        ['Remedy', 'With a 7.5% share of losses B would only bring 100 thousand on average: the two are equal. Above this A is better for the manager as well.']]],
      ['Referral fee', 'Assets of 600,000 euros, fee 1%, 20% of the first year’s fee goes to the accountant.', [
        ['Fee', T`$$6\,000\text{ euros}$$`],
        ['Referral fee', T`$$1\,200\text{ euros}$$`],
        ['Disclosure', '“Your accountant receives 20% of the first year’s fee, expected to be 1,200 euros.” Before signing.']]],
      ['Board membership', 'An analyst is invited to the board of the company they follow. What are the problems, and what is the best solution?', [
        ['Two duties', 'Towards the company’s shareholders and towards clients.'],
        ['Information', 'Would receive material nonpublic information: II(A).'],
        ['Solution', 'Do not accept, or somebody else follows the company. A footnote is the weakest solution.']]],
      ['One household', 'A manager’s adult daughter lives separately, and is a fee-paying client. The manager’s husband has an account that they manage together. An oversubscribed IPO arrives.', [
        ['Daughter', 'Gets a proportional share like other clients.'],
        ['Husband', 'Beneficial interest: own account, left out of the oversubscribed issue.'],
        ['Record', 'Both decisions are to be documented.']]],
    ],
    mcq: [
      ['When has a referral fee to be disclosed?', ['yearly', 'before the contract', 'on request'], 1, 'The client must be able to judge how independent the recommendation is before entering into the agreement. Later disclosure comes too late.'],
      ['A parent is a fee-paying client, hot IPO. They are treated:', ['last', 'like the others', 'first'], 1, 'A paying client may be neither favoured nor disadvantaged because of family relations. Passing over the parent would breach the duty to this client.'],
      ['An analyst is a board member of the company followed. Best solution:', ['somebody else follows it', 'a footnote', 'nothing to do'], 0, 'Avoidance.'],
      ['Right order of transactions:', ['employer, client, ourselves', 'client, employer, ourselves', 'client, ourselves, employer'], 1, 'Whoever trades first gets the better price. Therefore clients take precedence over the employer, and both over the member’s personal account.'],
      ['Which is good disclosure?', ['“We may have interests.”', '“The author holds 500 shares of X.”', 'An appendix available on request'], 1, 'Specific and prominent.'],
      ['The conflict cannot be disclosed because of confidentiality. Then:', ['go on in silence', 'give back the task', 'disclose it anyway'], 1, 'If a conflict can neither be avoided nor disclosed, objectivity cannot be shown. The only clean solution is to decline or withdraw from the assignment.'],
      ['Trading contrary to the client’s, with approval, for a personal reason is:', ['allowed', 'always forbidden', 'only for managers'], 0, 'Personal circumstances such as buying a house may justify a sale. What matters is that clients have already traded, nobody is harmed and approval was obtained.'],
      ['The account in the spouse’s name, on which the manager decides, is:', ['a client account', 'an own account', 'outside the rules'], 1, 'Beneficial ownership.'],
      ['A bonus without a share in losses encourages:', ['less risk', 'more risk', 'indexing'], 1, 'Option-like.'],
      ['Research received as a gift for sending clients:', ['is not a referral fee', 'is a referral fee, to be disclosed', 'is only of interest to the employer'], 1, 'Non-cash benefit.'],
      ['A committee member hid a family tie, but voted against the relative. This is:', ['a violation', 'not a violation', 'only a violation of I(D)'], 0, 'The conflict existed.'],
      ['What did the revision change in VI(A)?', ['avoidance was added', 'gifts were forbidden', 'own trades were forbidden'], 0, 'Formerly the emphasis was on disclosure. The revised Standard VI(A) requires members to avoid conflicts or, where that is not possible, to disclose them.'],
    ],
    sum: {
      formTitle: 'Which rule when?',
      formHead: ['Question', 'What to do', 'Rule'],
      formulas: [['Is there another interest?', 'Avoid it if reasonably possible', 'VI(A)'], ['It cannot be avoided', 'Prominent, specific, understandable', 'VI(A)'], ['Own trade', 'After the client, with approval', 'VI(B)'], ['Family account', 'Fee-paying: as others; beneficial: own', 'VI(B)'], ['Someone is paid for a recommendation', 'Before signing, with the amount', 'VI(C)']],
      mistakes: [['I decided well, so there was no conflict.', 'It existed.'], ['Parents last, to be on the safe side.', 'They would be disadvantaged.'], ['Disclosure after signing.', 'Too late.'], ['General text in small print.', 'Not effective disclosure.']],
      terms: [['conflicts of interest', 'another interest may influence us'], ['priority of transactions', 'client, employer, ourselves'], ['referral fee', 'benefit for sending a client'], ['front-running', 'own trade before the client’s'], ['beneficial owner', 'who enjoys the benefit']],
      goals: [['Applying the Standard to cases', '<a href="#s6-avoid">Part 1</a>, <a href="#s6-pay">Case collection</a>, P4–P5'], ['Recommending procedures', '<a href="#s6-first">Part 2</a>, <a href="#s6-prac">In practice</a>, T2, T5'], ['Complying and violating conduct', 'Parts 1–4, T1, T3–T4, P1–P3']],
      note: '<b>Which year is your exam?</b> A separate module from <b>2027</b>, at all levels. The 2026 counterpart: <a href="#/cfa1eth/guide2">Guidance for Standards IV to VII</a>. Next: <a href="#/cfa1eth27/s7">Standard VII</a>. All cases are our own; the judgements follow the public handbook.',
    },
    defs: {},
    symbols: [],
    terms: [['private placement', 'Issue offered to a few selected investors.'], ['high-water mark', 'A bonus is only paid above the highest value reached so far.'], ['firewall', 'Separation of departments so that information does not flow.'], ['oversubscribed', 'More shares were requested than are available.'], ['indexing', 'Simply following an index.']],
  });
})();
