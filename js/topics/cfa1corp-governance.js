/* CFA Level I · Corporate Issuers · Readings 21 and 22: Investors and Other Stakeholders, Corporate Governance
   Follows the objectives of the 2026 readings. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, n0, n1, C1, C2, C3, C4, C5, MUTED, an, linspace, bars } = KT.tools;

  function vizClaim(root) {
    const f = frame(root, 'Who gets what?', 'The company has promised to repay the lenders 60 million. The value of the whole company is on the horizontal axis.');
    const v = slider(f.ctr, { label: 'Value of the company', min: 0, max: 150, step: 1, value: 90, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Promised to lenders', min: 10, max: 120, step: 1, value: 60, format: n0 }, upd);
    function upd() {
      const D = d.value, V = v.value, b = Math.min(V, D), e = Math.max(0, V - D);
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [0, 150], label: 'Value of the company (million)', format: an }, y: { domain: [0, 150], label: 'Value of the claim', format: an }, legend: [{ label: 'Lenders', color: C1 }, { label: 'Shareholders', color: C3 }], series: [{ type: 'line', data: [[0, 0], [D, D], [150, D]], color: C1, width: 3 }, { type: 'line', data: [[0, 0], [D, 0], [150, 150 - D]], color: C3, width: 3 }, { type: 'vline', value: V, color: C4 }, { type: 'points', data: [[V, b]], color: C1, r: 7 }, { type: 'points', data: [[V, e]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Lenders: <b>${n0(b)}</b></span><span>Shareholders: <b>${n0(e)}</b></span>`;
      explain(f.calc, [
        ['Lenders receive the smaller of the value and the promise:', T`\min(${V},\ ${D}) = ${b}`],
        ['Shareholders receive the rest, but never less than zero:', T`\max(${V} - ${D},\ 0) = ${e}`],
        [V < D ? 'The company is worth less than its debt. The shares are worthless, and now the lenders bear every further loss.' : 'If the value grows by 10, the shareholders gain all of it. The lenders gain nothing.', null],
      ]);
    }
    upd();
  }

  function vizRoe(root) {
    const f = frame(root, 'What does debt do to the shareholder’s return?', 'Assets 1,000, interest on debt 8%, no taxes. In the calculation you see one point of the line.');
    const w = slider(f.ctr, { label: 'Part financed by debt', min: 0, max: 0.8, step: 0.05, value: 0.5, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Return on assets', min: -0.05, max: 0.25, step: 0.005, value: 0.15, format: p1 }, upd);
    function upd() {
      const D = 1000 * w.value, E = 1000 - D, roe = x => (1000 * x - 0.08 * D) / E, y = roe(r.value);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [-0.05, 0.25], label: 'Return on assets', format: p0 }, y: { domain: [-0.6, 0.95], label: 'Return on equity (ROE)', format: p0 }, legend: [{ label: 'With this debt', color: C1 }, { label: 'Without debt', color: MUTED }], series: [{ type: 'hline', value: 0 }, { type: 'vline', value: 0.08, color: C4 }, { type: 'line', data: [[-0.05, -0.05], [0.25, 0.25]], color: MUTED, width: 2, dash: '6 4' }, { type: 'line', data: [[-0.05, roe(-0.05)], [0.25, roe(0.25)]], color: C1, width: 3 }, { type: 'points', data: [[r.value, y]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>ROE: <b>${p1(y)}</b></span><span>Without debt: <b>${p1(r.value)}</b></span>`;
      explain(f.calc, [
        ['Operating profit:', T`1000\cdot ${P(r.value, 1)} = ${F(1000 * r.value, 0)}`],
        ['Interest on the debt:', T`${F(D, 0)}\cdot 8\% = ${F(0.08 * D, 0)}`],
        ['The rest in proportion to the shareholders’ money:', T`\frac{${F(1000 * r.value, 0)} - ${F(0.08 * D, 0)}}{${F(E, 0)}} = ${P(y, 1)}`],
        [r.value > 0.0801 ? 'Assets earn more than the interest rate, so debt raises the shareholder’s return.' : r.value < 0.0799 ? 'Assets earn less than the interest rate, so debt makes the result worse.' : 'The return on assets equals the interest rate, so debt makes no difference.', null],
      ]);
    }
    upd();
  }

  function vizAgent(root) {
    const f = frame(root, 'What would you choose in the manager’s place?', 'Safe project: 100 million for certain. Risky project: with 50% probability 180 million, otherwise the amount below. The company has debt of 60 million.');
    const l = slider(f.ctr, { label: 'Bad outcome of the risky project', min: 0, max: 100, step: 5, value: 10, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Manager’s options become valuable above', min: 80, max: 170, step: 5, value: 110, format: n0 }, upd);
    function upd() {
      const L = l.value, ev = 90 + L / 2, rows = [['Whole company', 100, ev, C1], ['Lenders (debt 60)', 60, 0.5 * 60 + 0.5 * Math.min(60, L), C4], ['Shareholders', 40, 0.5 * 120 + 0.5 * Math.max(0, L - 60), C3], ['Manager with options', Math.max(0, 100 - k.value), 0.5 * (180 - k.value) + 0.5 * Math.max(0, L - k.value), C5]];
      f.plot.innerHTML = KT.tools.table(['', 'Safe', 'Risky (expected)', 'Prefers'], rows.map(r => [r[0], n1(r[1]), n1(r[2]), Math.abs(r[1] - r[2]) < 1e-9 ? 'neither' : r[2] > r[1] ? '<b style="color:var(--series-2)">risky</b>' : '<b style="color:var(--series-3)">safe</b>']));
      f.out.innerHTML = `<span>For the company as a whole the <b>${ev > 100 ? 'risky' : ev < 100 ? 'safe' : 'two equal'}</b> project${ev === 100 ? 's are' : ' is'} better</span>`;
      explain(f.calc, [
        ['Expected value of the risky project:', T`0.5\cdot 180 + 0.5\cdot ${L} = ${F(ev, 1)}`],
        ['Shareholders get what remains above the debt:', T`0.5\cdot(180 - 60) + 0.5\cdot\max(${L} - 60, 0) = ${F(rows[2][2], 1)}`],
        ['Lenders get at most 60:', T`0.5\cdot 60 + 0.5\cdot\min(${L}, 60) = ${F(rows[1][2], 1)}`],
        [ev < 100 && rows[2][2] > 40 ? 'The shareholders and the manager prefer a project that destroys value, because the lenders bear the loss. This is what covenants protect against.' : 'In this case the interests point in the same direction, or the conflict is weaker.', null],
      ]);
    }
    upd();
  }

  function vizDual(root) {
    const f = frame(root, 'Control with a small stake', 'Class A shares have one vote each and are held by the public. Class B shares are held by the founder.');
    const b = slider(f.ctr, { label: 'Founder’s share of the capital', min: 0.02, max: 0.6, step: 0.01, value: 0.15, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Votes per class B share', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const vot = b.value * v.value / (b.value * v.value + 1 - b.value), lim = 1 / (1 + v.value);
      f.plot.innerHTML = bars([{ label: 'Share of capital', w: b.value * 100, color: C1, text: p0(b.value) }, { label: 'Share of votes', w: vot * 100, color: vot > 0.5 ? C2 : C3, text: p0(vot) }, { label: 'Majority', w: 50, color: MUTED, text: '50%' }]);
      f.out.innerHTML = `<span>${vot > 0.5 ? 'The founder <b>controls</b> the company' : 'The founder does <b>not have a majority</b>'}</span><span>Capital needed for control: <b>${p1(lim)}</b></span>`;
      explain(f.calc, [
        ['Votes of 100 shares. The founder:', T`${F(b.value * 100, 0)}\cdot ${v.value} = ${F(b.value * 100 * v.value, 0)}`],
        ['The public:', T`${F(100 - b.value * 100, 0)}\cdot 1 = ${F(100 - b.value * 100, 0)}`],
        ['The founder’s share of the votes:', T`\frac{${F(b.value * 100 * v.value, 0)}}{${F(b.value * 100 * v.value, 0)} + ${F(100 - b.value * 100, 0)}} = ${P(vot, 0)}`],
        ['A bad decision costs the founder only the first bar, but the second bar decides. This difference is the source of the conflict.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1corp/governance',
    kicker: 'CFA Level I · Corporate Issuers · Readings 21 and 22',
    title: 'Stakeholders and Corporate Governance',
    lead: 'The shareholder wants growth, the lender safety, the manager a bonus, the employee a secure job, and the city a clean river. All of them have something to do with the same company, but not one of them wants quite the same. Corporate governance is the set of rules that makes them pull the cart in roughly the same direction.',
    tex: T`\text{shareholders} = \max(\htmlClass{c-beta}{V} - \htmlClass{c-prem}{D},\ 0)`,
    legend: [['c-beta', 'value of the company'], ['c-prem', 'promised to lenders']],
    story: [
      ['go-claim', '<path d="M14 54 H60 L104 12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M14 54 L60 26 H106" fill="none" stroke="currentColor" stroke-width="3"/>', 'Lender or owner?', 'Promise or residual'],
      ['go-stake', '<circle cx="60" cy="32" r="8" fill="var(--hero-accent)"/><circle cx="24" cy="14" r="6" fill="currentColor"/><circle cx="96" cy="14" r="6" fill="currentColor"/><circle cx="24" cy="52" r="6" fill="currentColor"/><circle cx="96" cy="52" r="6" fill="currentColor"/><path d="M29 17 L53 28 M91 17 L67 28 M29 49 L53 36 M91 49 L67 36" stroke="currentColor" stroke-width="2"/>', 'Stakeholders', 'Who has an interest in it?'],
      ['go-agent', '<path d="M60 10 V54 M24 22 H96" stroke="currentColor" stroke-width="3"/><path d="M14 40 L24 22 L34 40 Z M86 46 L96 22 L106 46 Z" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Conflicts', 'Principal and agent'],
      ['go-mech', '<rect x="20" y="28" width="80" height="28" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M42 28 V18 A18 14 0 0 1 78 18 V28" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Mechanisms', 'What keeps them in line?'],
    ],
    secs: [
      ['go-theory', 'Theory', 'Theory: whose company is it?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Stakeholder</b><p>Anyone affected by the operation of the company: owners, lenders, employees, customers, suppliers, the state.</p></div>
<div><b>Principal and agent</b><p>The principal gives a task, the agent carries it out in the principal’s interest, at least in theory.</p></div>
<div><b>Agency costs</b><p>Everything that is lost because the agent has other interests: supervision costs, bad decisions, lost opportunities.</p></div>
<div><b>Information asymmetry</b><p>One side knows more than the other. The manager always knows more than the shareholder.</p></div>
<div><b>Corporate governance</b><p>The internal rules, controls and rights by which a company is directed and conflicts are handled.</p></div>
<div><b>Covenant</b><p>A condition in a debt contract: what the borrower must do or must not do.</p></div>
<div><b>Independent director</b><p>A board member with no material relationship with the company.</p></div>
<div><b>ESG</b><p>Environmental, social and governance factors that influence the value and risk of a company.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Adam Smith</b> already wrote in 1776 that managers of other people’s money will not watch over it as carefully as over their own. <b>Berle and Means</b> described the separation of ownership and control in 1932, and <b>Jensen and Meckling</b> worked out the theory of agency costs in 1976. Stakeholder theory is linked to <b>Edward Freeman</b> (1984). After the accounting scandals of 2001–2002 (Enron, WorldCom) rules were tightened all over the world. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the repairman’s dilemma</h3>
<p>Your car is at the mechanic’s, who says that the gearbox must be replaced. You do not know whether it is true, and he knows that you do not know. This is a principal-agent problem in miniature: different interests plus different information. The solutions are also familiar: ask for a second opinion (audit), look at reviews (reputation), ask for a written offer (contract), or find someone who earns more if you come back (incentive).</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Everybody follows their own interest.</b> Not out of malice. Rules have to be made so that they work even with less honest people.</p>
<p><b>2. Supervision costs money.</b> Perfect control would be more expensive than the damage it prevents, so some agency cost always remains.</p>
<p><b>3. Rights can be enforced.</b> A right to vote or a covenant is worth as much as the courts of the country.</p>
<p><b>4. The interests of the groups can be compared.</b> Stakeholder theory asks for balance, but does not say exactly how much a job is worth against a dividend.</p>
</div>`],
      ['go-claim', 'Lenders and shareholders', 'Lenders and shareholders: two kinds of claims', T`
<table class="t"><tr><th></th><th>Lenders</th><th>Shareholders</th></tr>
<tr><td><b>Claim</b></td><td>contractual: interest and principal</td><td>residual: what remains after everybody else</td></tr>
<tr><td><b>Priority</b></td><td>first</td><td>last</td></tr>
<tr><td><b>Greatest loss</b></td><td colspan="2">the amount invested</td></tr>
<tr><td><b>Greatest gain</b></td><td>the promised interest</td><td>theoretically unlimited</td></tr>
<tr><td><b>Say in the company</b></td><td>through covenants</td><td>vote</td></tr>
<tr><td><b>Expected return</b></td><td>lower</td><td>higher, since it is riskier</td></tr></table>
<viz claim>
<h3>Why do shareholders like debt?</h3>
<viz roe>
<div class="box key"><p><b>Leverage</b> raises the return on equity if the return on assets is higher than the interest rate. In a bad year it works in the opposite direction. The risk grows in both cases.</p></div>
<h3>Where do their interests collide?</h3>
<ul>
<li>Shareholders like <b>riskier investments</b>: they keep the gain, and part of the loss falls on the lenders.</li>
<li><b>New debt</b> avoids diluting the shareholders, but makes the claims of existing lenders riskier.</li>
<li><b>A high dividend</b> takes assets out of the company that would cover the debt.</li>
</ul>
<p>Lenders defend themselves with <b>covenants</b>, for example a maximum leverage or a minimum interest coverage. The longer the maturity of the debt, the greater the danger for the lender.</p>`],
      ['go-stake', 'Stakeholders', 'Groups of stakeholders and their interests', T`
<div class="compare">
<div><b>Shareholder theory</b><p>The aim is to maximize the market value of the shares. The main problem is the conflict between managers and owners.</p></div>
<div><b>Stakeholder theory</b><p>The interests of all groups have to be balanced. The conflicts among them are also part of governance.</p></div>
</div>
<table class="t"><tr><th>Group</th><th>What does it want?</th></tr>
<tr><td><b>Shareholders</b></td><td>growth, profit, higher share price</td></tr>
<tr><td><b>Private lenders</b> (banks)</td><td>safe repayment. They also see non-public information, and it is easier to renegotiate with them.</td></tr>
<tr><td><b>Bondholders</b></td><td>safe repayment. They rely on public information, with little influence.</td></tr>
<tr><td><b>Board of directors</b></td><td>protection of shareholders’ interests, strategy, appointing and supervising managers</td></tr>
<tr><td><b>Managers</b></td><td>pay, bonus, position, reputation</td></tr>
<tr><td><b>Employees</b></td><td>wages, security, career, working conditions</td></tr>
<tr><td><b>Suppliers</b></td><td>lasting orders, payment on time (they are short-term lenders)</td></tr>
<tr><td><b>Customers</b></td><td>quality, good price, service, more and more also responsibility</td></tr>
<tr><td><b>Governments</b></td><td>taxes, jobs, compliance with law</td></tr></table>
<h3>The structure of the board</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">One-tier board</span><p>Inside and independent directors sit together. Exchanges often require that independent directors form the majority.</p></div>
<div class="fcard"><span class="flabel">Two-tier board</span><p>A supervisory board oversees the management board. Typical in continental Europe.</p></div>
<div class="fcard"><span class="flabel">Staggered board</span><p>Only a part of the members is elected each year. Gives continuity, but makes it harder for shareholders to replace a bad board.</p></div>
</div>`],
      ['go-agent', 'Principal-agent conflicts', 'Principal-agent conflicts', T`
<h3>Shareholders and managers</h3>
<div class="tiles">
<div class="tile"><b>Too little effort</b><p>Poorly examined projects, neglected supervision, higher costs.</p></div>
<div class="tile"><b>Wrong risk</b><p>With share options too much, because the options lose nothing in a fall. With fixed pay and a comfortable position too little.</p></div>
<div class="tile"><b>Empire building</b><p>Pay depends on the size of the company, so it buys other firms even if they are not worth it.</p></div>
<div class="tile"><b>Entrenchment</b><p>The manager starts projects that nobody else can handle, or copies competitors, in order not to be dismissed.</p></div>
<div class="tile"><b>Self-dealing</b><p>Private use of company resources, contracts with relatives.</p></div>
</div>
<p>Shareholders can easily <b>diversify</b>, so they do not mind if one company takes risk. The manager’s salary, bonus and reputation all hang on the same company. Therefore the manager is usually more careful than the owners would like.</p>
<viz agent>
<h3>Among shareholders</h3>
<div class="compare">
<div><b>Controlling and minority shareholders</b><p>The controlling owner may favour its own interests, for example diversify the company to protect its own wealth, although small shareholders could do this themselves more cheaply.</p></div>
<div><b>Dual-class shares</b><p>One class has more votes, usually held by the founders. CFA Institute opposes this structure.</p></div>
</div>
<viz dual>
<h3>When is information asymmetry greater?</h3>
<p>If the company is large and works in many markets, sells complicated products, has few institutional owners, or a small free float.</p>`],
      ['go-mech', 'Mechanisms', 'Mechanisms: how do the groups protect themselves?', T`
<h3>Shareholders</h3>
<ul>
<li><b>Annual general meeting</b>: audited statements, questions, votes. Whoever does not go may vote by <b>proxy</b>.</li>
<li><b>Ordinary resolution</b> (simple majority): appointing the auditor, electing directors. <b>Extraordinary general meeting</b>: merger, takeover, change of bylaws, liquidation.</li>
<li><b>Activist shareholders</b>: buy a larger stake, then ask for changes. Tools: shareholder proposals, publicity, lawsuits, <b>proxy contest</b> (collecting other shareholders’ votes), <b>tender offer</b>.</li>
<li><b>Hostile takeover</b>: a purchase against the will of management. Its threat alone disciplines managers. Defences: <b>staggered board</b>, <b>poison pill</b> (existing shareholders may buy new shares cheaply, which dilutes the attacker).</li>
</ul>
<h3>Creditors</h3>
<p>The <b>bond indenture</b> lists rights and obligations. In it are <b>covenants</b>, possibly <b>collateral</b>, and a <b>trustee</b> who supervises them. If the issuer is in trouble, <b>creditor committees</b> are formed.</p>
<h3>The board and its committees</h3>
<deal board>
<table class="t"><tr><th>Committee</th><th>Task</th></tr>
<tr><td><b>Audit</b></td><td>financial reporting, internal control, recommending the external auditor and its fee</td></tr>
<tr><td><b>Nominating / governance</b></td><td>candidates for the board, code of ethics, conflicts of interest, compliance</td></tr>
<tr><td><b>Compensation (remuneration)</b></td><td>pay of managers and directors, evaluation. It should consist of independent members only.</td></tr>
<tr><td><b>Risk</b></td><td>risk policy and tolerance, typical of financial firms</td></tr>
<tr><td><b>Investment</b></td><td>investment policy, typical of insurers</td></tr></table>
<h3>Others</h3>
<ul>
<li><b>Employees</b>: labour law, contracts, trade unions, in some countries seats on the board, employee stock ownership plans (<b>ESOP</b>).</li>
<li><b>Customers and suppliers</b>: contracts, and increasingly social media.</li>
<li><b>Governments</b>: laws, supervisory authorities, and governance codes with the principle of <b>“comply or explain”</b>.</li>
</ul>
<div class="compare">
<div><b>Weak governance: risks</b><p>accounting fraud, wrong decisions, self-dealing, lawsuits, loss of reputation, default and bankruptcy.</p></div>
<div><b>Good governance: benefits</b><p>more efficient operation, better control, less legal risk, <b>lower cost of debt</b>, better results and higher value.</p></div>
</div>`],
      ['go-esg', 'ESG', 'Environmental, social and governance factors', T`
<p><b>Why do investors look at them?</b> Regulation is getting stricter. They may have a material effect on results through fines, lawsuits and lost customers. And many younger investors expect it. A harm whose cost is not borne by the company but by others is a <b>negative externality</b>. Regulation gradually puts this cost back on the company.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Environmental (E)</span><p>climate change, air and water pollution, waste, energy efficiency, water scarcity, deforestation.</p><p><b>Physical risk</b>: floods, heat. <b>Transition risk</b>: rules and customers change. <b>Stranded assets</b>: assets that lose their value because of the change, for example a coal mine.</p></div>
<div class="fcard"><span class="flabel">Social (S)</span><p>data protection, customer satisfaction, working conditions, diversity, relations with local communities. Benefits: productivity, loyalty, fewer lawsuits.</p></div>
<div class="fcard"><span class="flabel">Governance (G)</span><p>composition of the board, pay, audit, bribery, lobbying, political donations.</p></div>
</div>
<div class="box"><p><b>Who is exposed more?</b> Shareholders bear the first loss. Lenders are affected only if the loss is so large that it endangers repayment. Among lenders, holders of <b>long-term</b> debt run more risk, because many of these dangers develop slowly.</p></div>`],
      ['go-prac', 'In practice', 'How does an analyst check governance?', T`
<p>Before buying shares of a family-controlled food company, the analyst reads not only the balance sheet.</p>
<ol class="steps">
<li><b>Who owns it?</b><span class="who">analyst</span><p>The annual report: the family has 28% of the capital and 71% of the votes through class B shares.</p></li>
<li><b>Who sits on the board?</b><span class="who">analyst</span><p>Nine members, of whom four are independent. The chair of the audit committee is a former employee, so not truly independent.</p></li>
<li><b>What are the managers paid for?</b><span class="who">analyst</span><p>70% of the bonus depends on revenue, not on return on capital. This encourages expensive acquisitions.</p></li>
<li><b>Related-party transactions</b><span class="who">analyst</span><p>In the notes: the company rents its warehouse from the owner’s cousin, 40% above the market price.</p></li>
<li><b>Conversation</b><span class="who">portfolio manager</span><p>Asks management about the rent and the bonus. The answer is evasive, and this is information too.</p></li>
<li><b>Effect on valuation</b><span class="who">analyst</span><p>Adds 1 percentage point to the required return, and also limits the position to 1% of the portfolio.</p></li>
</ol>`],
    ],
    deals: {
      board: { w: 720, h: 270, aria: 'Committees of the board of directors', nodes: { S: { x: 110, y: 60, label: 'Shareholders', sub: 'principals', kind: 'me', w: 150 }, B: { x: 360, y: 60, label: 'Board', sub: 'overall responsibility', kind: 'bank', w: 170 }, M: { x: 615, y: 60, label: 'Managers', sub: 'agents', kind: 'mkt', w: 140 }, A: { x: 130, y: 220, label: 'Audit', sub: 'committee', w: 140 }, N: { x: 360, y: 220, label: 'Nominating', sub: 'committee', w: 140 }, C: { x: 590, y: 220, label: 'Compensation', sub: 'committee', w: 150 } },
        edges: [{ from: 'S', to: 'B', label: 'vote', color: 'c1', side: -1 }, { from: 'B', to: 'M', label: 'appoint', color: 'c1', side: -1 }, { from: 'A', to: 'B', label: 'reports', color: 'c3' }, { from: 'N', to: 'B', label: 'reports', color: 'c3' }, { from: 'C', to: 'B', label: 'reports', color: 'c3' }],
        caption: 'Committees prepare decisions with special expertise and mostly independent members, but the responsibility remains with the whole board.' },
    },
    viz: { claim: vizClaim, roe: vizRoe, agent: vizAgent, dual: vizDual },
    qa: [
      ['Compare the claims and motivation of lenders and shareholders.', 'Lenders have a contractual claim to interest and principal, with priority over the owners. Their best result is that they receive what was promised, so they are interested in safety and stable cash flows. Shareholders have a residual claim: they may lose everything, but their gain is unlimited, so they are interested in growth and accept more risk. The loss of both is limited to the amount invested. The conflict comes from the asymmetry: the gain from more risk belongs to shareholders, while part of the loss belongs to lenders. Covenants limit this.', ['contractual or residual', 'priority', 'limited or unlimited gain', 'covenants']],
      ['What is the principal-agent problem in a corporation? Give three examples.', 'Shareholders (principals) entrust the running of the company to directors and managers (agents), whose interests differ from theirs and who know more about the company. Examples: <b>empire building</b>, if pay depends on size; <b>excessive risk</b> owing to share options, which have no downside; <b>entrenchment</b>, if the manager starts projects only he can manage. The loss, together with the cost of supervision, is the agency cost. It can be reduced with better incentives, independent directors and transparency, but not eliminated.', ['different interests', 'information asymmetry', 'examples', 'agency costs']],
      ['Explain the difference between shareholder theory and stakeholder theory.', 'According to <b>shareholder theory</b> the task of the company is to increase the wealth of its owners, and governance deals mainly with conflicts between managers and shareholders. According to <b>stakeholder theory</b> the interests of employees, customers, suppliers, lenders and society also have to be considered, and conflicts among all these groups belong to governance. The two are closer in the long run than they seem: a company that treats its customers and employees badly will not be valuable for its owners either.', ['value for owners', 'balance of interests', 'long run']],
      ['What are the tasks of the three most important board committees?', 'The <b>audit committee</b> oversees financial reporting and internal control, and recommends the external auditor. The <b>nominating or governance committee</b> looks for board candidates, and watches over the code of ethics and compliance. The <b>compensation committee</b> proposes the pay of managers and directors. All three should consist mostly or entirely of independent members, since managers may not supervise or pay themselves. The final responsibility stays with the full board.', ['audit', 'nominating and governance', 'compensation', 'independence']],
      ['How do shareholders influence the company if they are dissatisfied?', 'First they can vote at the general meeting, in person or by proxy, and submit proposals. Activist shareholders negotiate with management, turn to the public, sue, or start a proxy contest to get their own candidates onto the board. In the last resort they make a tender offer for a controlling stake. The threat of a hostile takeover alone may move management. On the other side stand defences such as a staggered board and the poison pill. The simplest reaction is to sell the shares, but a price fall caused by this is also a message.', ['voting and proxy', 'activism, proxy contest', 'takeover', 'defences']],
      ['Why do investors analyse ESG factors, and who bears more of the risk?', 'Because they may materially affect cash flows: through fines, lawsuits, more expensive operation, lost customers, or assets that become worthless (stranded assets). Regulation increasingly puts the cost of negative externalities on the company. Shareholders bear more of the risk since they have the residual claim. Lenders are affected only if default is in danger, and holders of long-term bonds more than those of short-term ones. The difficulty is that the data are not uniform and are partly provided by the companies themselves.', ['effect on cash flow', 'externalities', 'stranded assets', 'equity more than debt', 'long more than short maturity']],
    ],
    probs: [
      ['Division of value', 'A company has promised 40 million to its lenders. What do the two groups receive if the company is worth 100, 45 or 25 million?', [
        ['100 million', T`$$\text{lenders } 40,\quad \text{shareholders } 60$$`],
        ['45 million', T`$$\text{lenders } 40,\quad \text{shareholders } 5$$`],
        ['25 million', T`$$\text{lenders } 25,\quad \text{shareholders } 0$$`],
        ['Interpretation', 'From 100 to 45 the shareholders bear the whole loss (−92%), the lenders none. From 45 to 25 the lenders already bear three quarters of it.']]],
      ['Leverage and return', 'Assets 2,000, revenue 1,500, operating costs 1,260. Compare the ROE if the financing is (a) only equity, (b) 60% debt at 9%. What happens if revenue falls by 10% with the same costs?', [
        ['Operating profit', T`$$1500 - 1260 = 240,\quad \frac{240}{2000} = 12\%$$`],
        ['ROE now', T`$$\text{(a) } 12\%\qquad \text{(b) } \frac{240 - 108}{800} = 16.5\%$$`],
        ['Revenue 1,350', T`$$\text{(a) } \frac{90}{2000} = 4.5\%\qquad \text{(b) } \frac{90 - 108}{800} = -2.25\%$$`],
        ['Interpretation', 'With debt the return is higher in a good year and negative in a bad one, although the business is the same.']]],
      ['Dual-class shares', 'A company has 90 million class A shares (1 vote) and 10 million class B (10 votes). The founder holds all class B and 5 million class A shares. What is the founder’s share of capital and votes?', [
        ['Capital', T`$$\frac{10 + 5}{100} = 15\%$$`],
        ['Votes', T`$$\frac{10\cdot 10 + 5}{10\cdot 10 + 90} = \frac{105}{190} = 55.3\%$$`],
        ['Interpretation', 'With 15% of the capital the founder decides alone on every ordinary resolution. If a decision destroys 100 million, it costs the founder only 15 million.']]],
      ['Who is in conflict with whom?', '(a) The CEO buys a competitor at double its market price, and his salary rises with the size of the firm. (b) The company pays an extraordinary dividend from a new loan. (c) The majority owner sells its own land to the company at a high price.', [
        ['(a)', 'Managers and shareholders: empire building.'],
        ['(b)', 'Shareholders and existing lenders: the claim of the lenders becomes riskier.'],
        ['(c)', 'Controlling and minority shareholders: self-dealing through a related-party transaction.']]],
    ],
    mcq: [
      ['Shareholders of a corporation have:', ['a contractual claim with priority', 'a residual claim to net assets', 'no claim until the debt matures'], 1, 'They receive what remains after everybody else.'],
      ['A healthy company starts to grow faster than expected. Who benefits most?', ['Bondholders', 'Shareholders', 'Both equally'], 1, 'Bondholders still receive only the promised amount.'],
      ['Compared with bondholders, banks that lend to a company:', ['have less information', 'often have access to non-public information', 'have voting rights'], 1, 'This reduces information asymmetry.'],
      ['Which step harms existing lenders most?', ['Issuing new shares', 'Taking on new debt and paying it out as a dividend', 'Retaining profit'], 1, 'Risk grows while the assets behind the debt do not.'],
      ['Managers who receive many share options and little fixed salary are most likely to:', ['take too little risk', 'take too much risk', 'be neutral to risk'], 1, 'An option gains from a rise, but has no loss below zero.'],
      ['A manager starts projects that only he understands, in order not to be dismissed. This is:', ['entrenchment', 'empire building', 'a proxy contest'], 0, 'Empire building would be growth for its own sake.'],
      ['The members of the compensation committee should be:', ['senior managers', 'independent directors', 'representatives of the lenders'], 1, 'Managers may not decide on their own pay.'],
      ['With a staggered board:', ['all members are elected every year', 'only a part of the members is elected every year', 'employees also have a vote'], 1, 'It makes replacing the board slower.'],
      ['Collecting other shareholders’ votes in order to carry through one’s own proposal is:', ['a tender offer', 'a proxy contest', 'a poison pill'], 1, 'A tender offer is directed at buying the shares.'],
      ['The document that contains the rights of bondholders and the obligations of the issuer is:', ['the indenture', 'the proxy statement', 'the articles of incorporation'], 0, 'It also contains the covenants.'],
      ['A power plant can no longer be used because of new emission rules. This is:', ['a stranded asset', 'a negative externality', 'physical risk'], 0, 'A consequence of transition risk.'],
      ['Which is a likely benefit of good corporate governance?', ['Higher cost of debt', 'Lower default risk', 'More related-party transactions'], 1, 'As a result the cost of debt falls.'],
    ],
    sum: {
      formTitle: 'What do we have to calculate?',
      formulas: [
        ['value of the lenders’ claim', T`$\min(V, D)$`, 'no gain above D'],
        ['value of the shareholders’ claim', T`$\max(V - D, 0)$`, 'never negative'],
        ['ROE with leverage', T`$\dfrac{\text{ROA}\cdot A - r_D\cdot D}{E}$`, 'without taxes, ROA before interest'],
        ['share of votes', T`$\dfrac{\text{own votes}}{\text{all votes}}$`, 'votes, not shares'],
      ],
      mistakes: [['“Lenders are also happy about faster growth.”', 'Only as far as it makes repayment safer.'], ['“Leverage always raises ROE.”', 'Only if the return on assets is higher than the interest rate.'], ['“A staggered board is good for minority shareholders.”', 'It makes it harder to replace a bad board.'], ['“Managers always take too much risk.”', 'With fixed pay they often take too little.'], ['Mixing up a proxy contest and a tender offer.', 'The first collects votes, the second shares.']],
      terms: [['agency cost', 'loss caused by different interests'], ['information asymmetry', 'one side knows more than the other'], ['covenant', 'condition in a debt contract'], ['proxy', 'authorization to vote'], ['activist shareholder', 'uses its stake to force changes'], ['poison pill', 'cheap new shares for existing owners as a defence'], ['dual-class structure', 'share classes with different voting power'], ['comply or explain', 'follow the code or say why not'], ['stranded asset', 'asset that has lost its value because of a change in rules or demand']],
      goals: [['Compare the claims and motivation of lenders and shareholders', '<a href="#go-claim">Part 1</a>, T1, P1, P2'], ['Describe stakeholder groups and compare their interests', '<a href="#go-stake">Part 2</a>, T3'], ['Describe the ESG factors considered by investors', '<a href="#go-esg">Part 5</a>, T6'], ['Describe the principal-agent relationship and conflicts', '<a href="#go-agent">Part 3</a>, T2, P3, P4'], ['Describe the mechanisms of governance, the risks of weak and benefits of good governance', '<a href="#go-mech">Part 4</a>, T4, T5']],
      note: '<b>Which year is your exam?</b> The Corporate Issuers readings are the same in 2026 and 2027. In the curriculum the two halves of this chapter are separate readings.',
    },
    defs: { V: ['Value of the company', 'Value of the debt and equity together.'], D: ['Debt', 'The amount promised to the lenders.'], E: ['Equity', 'The money of the shareholders.'], ROA: ['Return on assets', 'Operating profit divided by assets.'], rD: ['Interest rate on debt', ''] },
    symbols: [['r_D', 'rD'], [T`\text{ROA}`, 'ROA']],
    terms: [['residual claim', 'A claim to what remains after everybody else has been paid.'], ['interest coverage', 'Operating profit divided by interest expense.'], ['share options', 'The right to buy shares at a fixed price.'], ['institutional owners', 'Funds, insurers and other professional investors.'], ['free float', 'The part of the shares that is actively traded.'], ['tender offer', 'A public offer to buy shares at a stated price.'], ['poison pill', 'Existing shareholders may buy new shares cheaply, which dilutes an attacker.'], ['proxy contest', 'Collecting other shareholders’ votes against management.'], ['bond indenture', 'The contract between issuer and bondholders.'], ['trustee', 'An institution that watches over the interests of bondholders.'], ['covenants', 'Conditions in a debt contract.'], ['related-party transactions', 'Business between the company and its owners, managers or their relatives.'], ['diversify', 'To spread money among many investments.'], ['dilute', 'To reduce the share of existing owners by issuing new shares.'], ['externality', 'A cost or benefit that falls on someone who is not part of the transaction.']],
  });
})();
