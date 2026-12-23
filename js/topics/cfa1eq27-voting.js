/* CFA Level I 2027 · Equities · Module 2: Equity Jurisdictions, Classes, and the Voting Process
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, caseLab, bars, table, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizClass(root) {
    const f = frame(root, 'How far can the founder sell down?', 'There are 100 million shares: Class A with one vote, and Class B with more votes, all of the latter in the founder’s hands. The founder keeps selling, and sold B shares turn into A.');
    const b = slider(f.ctr, { label: 'B shares of the founder, million', min: 0, max: 60, step: 1, value: 15, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Votes of a B share', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const V = x => m.value * x / (m.value * x + 100 - x), v = V(b.value), lim = 100 / (m.value + 1);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 60], label: 'Share of the capital, %', format: n0 }, y: { domain: [0, 1], label: 'Share of the votes', format: p0 }, legend: [{ label: 'votes', color: C1 }, { label: 'one share, one vote', color: MUTED }], series: [{ type: 'hline', value: 0.5, color: C4 }, { type: 'line', data: [[0, 0], [60, 0.6]], color: MUTED, width: 1.5, dash: '5 4' }, { type: 'line', data: linspace(0, 60, 100).map(x => [x, V(x)]), color: C1, width: 3 }, { type: 'points', data: [[b.value, v]], color: C2, r: 7 }] });
      f.plot.insertAdjacentHTML('beforeend', bars([{ label: 'Capital', w: b.value, color: C3, text: p0(b.value / 100) }, { label: 'Votes', w: 100 * v, color: C1, text: p1(v) }]));
      f.out.innerHTML = `<span>Control: <b>${v > 0.5 ? 'the founder decides alone' : 'the others can outvote the founder'}</b></span><span>Wedge between votes and capital: <b>${n1(100 * v - b.value)}</b> points</span><span>Majority above <b>${p1(lim / 100)}</b> of the capital</span>`;
      explain(f.calc, [
        ['Votes of the founder and all votes, million:', T`${m.value}\cdot ${b.value} = ${m.value * b.value},\qquad ${m.value * b.value} + ${100 - b.value} = ${m.value * b.value + 100 - b.value}`],
        ['Share of the votes:', T`\frac{${m.value * b.value}}{${m.value * b.value + 100 - b.value}} = ${P(v, 1)}`],
        ['When is it exactly half? If the founder’s votes equal those of the others:', T`${m.value}\,b = 100 - b\ \Rightarrow\ b = \frac{100}{${m.value + 1}} = ${F(lim, 1)}\ \text{million}`],
      ]);
    }
    upd();
  }

  function vizPyr(root) {
    const f = frame(root, 'The pyramid: how little money is needed for control?', 'A family owns a majority of a holding, which owns a majority of another company, and so on. At the bottom is the bank worth 1,000 million.');
    const k = slider(f.ctr, { label: 'Number of levels', min: 1, max: 6, step: 1, value: 3, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Stake at each level', min: 0.3, max: 1, step: 0.01, value: 0.51, format: p0 }, upd);
    function upd() {
      const L = Array.from({ length: k.value }, (_, i) => i + 1), c = s.value ** k.value;
      f.plot.innerHTML = bars(L.map(i => ({ label: `Level ${i}`, w: 100 * s.value ** i, color: i === k.value ? C2 : C1, text: p1(s.value ** i) }))) + table(['Level', 'Family’s real share of the capital', 'Who controls it?'], L.map(i => [i === k.value ? `${i}. (the bank)` : `${i}. holding`, p1(s.value ** i), s.value > 0.5 ? 'the family' : 'the family, if the others are dispersed']));
      f.out.innerHTML = `<span>Real stake in the bank: <b>${p1(c)}</b>, that is <b>${n0(1000 * c)}</b> million</span><span>Of a loss of 100 the family bears <b>${n1(100 * c)}</b></span>`;
      explain(f.calc, [
        ['Stakes are multiplied from level to level:', T`${F(s.value, 2)}^{${k.value}} = ${P(c, 1)}`],
        ['Control, however, is not multiplied: whoever commands the holding also votes with all the shares of the holding.', null],
        ['Danger: it may be worth moving profit upwards, for example with an overpriced contract. Of an overpayment of 100 the family loses this much at the bottom, and may gain almost all of it at the top:', T`100\cdot ${P(c, 1)} = ${F(100 * c, 1)}`],
      ]);
    }
    upd();
  }

  function vizJet(root) {
    const f = frame(root, 'Who pays for the private jet?', 'The founder in control decides whether the company should buy a jet, which is only a pleasure to them. How much do they enjoy each euro spent, compared with money?');
    const w = slider(f.ctr, { label: 'Founder’s share of the capital', min: 0.05, max: 1, step: 0.05, value: 0.15, format: p0 }, upd);
    const j = slider(f.ctr, { label: 'Value of the pleasure for each 1 spent', min: 0.05, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Cost of the jet, million', min: 10, max: 100, step: 5, value: 50, format: n0 }, upd);
    function upd() {
      const own = w.value * c.value, ben = j.value * c.value, net = ben - own, oth = -(1 - w.value) * c.value;
      const k = 45 / 100;
      f.plot.innerHTML = bars([{ label: 'Founder: pleasure', off: 50, w: ben * k, color: C3, text: '+' + n1(ben) }, { label: 'Founder: own share of the cost', off: 50 - own * k, w: own * k, color: C2, text: '−' + n1(own) }, { label: 'Other owners', off: 50 + oth * k, w: -oth * k, color: C2, text: '−' + n1(-oth) }, { label: 'Society as a whole', off: 50 + (ben - c.value) * k, w: (c.value - ben) * k, color: C4, text: (ben === c.value ? '' : '−') + n1(c.value - ben) }]);
      f.out.innerHTML = `<span>The founder ${net > 1e-9 ? '<b>buys</b> the jet' : '<b>does not buy</b> it'}</span><span>Net gain of the founder: <b>${(net < 0 ? '−' : '+') + n1(Math.abs(net))}</b></span><span>Others lose: <b>${n1(-oth)}</b></span>`;
      explain(f.calc, [
        ['Pleasure of the founder:', T`${F(j.value, 2)}\cdot ${c.value} = ${F(ben, 1)}`],
        ['Their own part of the cost:', T`${P(w.value, 0)}\cdot ${c.value} = ${F(own, 1)}`],
        ['They will buy it if the first is larger, that is if the pleasure per euro is above their share of the capital:', T`${F(j.value, 2)} ${j.value > w.value + 1e-9 ? T`\gt` : j.value < w.value - 1e-9 ? T`\lt` : '='} ${F(w.value, 2)}`],
        ['The greater the distance between votes and capital, the cheaper bad decisions are for those who decide. This is the agency cost of the wedge.', null],
      ]);
    }
    upd();
  }

  function vizCases(root) {
    caseLab(root, 'Who may vote?', 'The record date of the general meeting is 10 May, the meeting is on 2 June. Decide in each case.', [
      ['You bought the share on 3 April, and sold it on 20 May.', 0, 'Yes, you may.', 'The register on the record date counts. You had the share on 10 May, so you may vote, although you no longer have any interest in the company.', ['I may vote', 'I may not vote']],
      ['You bought the share on 15 May, and still have it.', 1, 'No.', 'You were not yet the owner on the record date. The seller has the vote, unless you agreed otherwise.', ['I may vote', 'I may not vote']],
      ['You lent your share on 1 May to a short seller, and did not recall it.', 1, 'No.', 'With a loan of securities the ownership, and with it the vote, passes to the borrower. The lender receives compensation for the dividend, but not the vote. For an important vote the share must be recalled in time.', ['I may vote', 'I may not vote']],
      ['You own an unsponsored depository receipt.', 1, 'Usually not.', 'The company has no part in issuing it. The depositary bank holds the shares, and normally it has the voting right. With a sponsored receipt you could instruct the bank.', ['I may vote', 'I may not vote']],
      ['You own a share through a broker, and have sent your instruction in time.', 0, 'Yes, by proxy.', 'The custodian forwards the instruction through the chain. It is worth asking for confirmation, because in a long chain a vote may get lost.', ['I may vote', 'I may not vote']],
      ['You own units of an equity fund.', 1, 'No.', 'The fund is the owner of the shares, so its manager votes, in the interest of the unit holders, according to the published voting policy.', ['I may vote', 'I may not vote']],
      ['You are a fund manager, and your proxy adviser recommends a “yes”. You have not read the proposal.', 1, 'Not in this way.', 'A recommendation may be used, but responsibility is not transferred. Under Standard III(A) voting must serve the client, so the policy and the important cases must be reviewed.', ['It is enough to follow it', 'I must judge it myself']],
    ]);
  }

  KT.chapter({
    id: 'cfa1eq27/voting',
    kicker: 'CFA Level I 2027 · Equities · Module 2',
    title: 'Jurisdictions, Share Classes, and Voting',
    lead: 'A founder owns 15% of the shares, yet nobody can dismiss them. You, on the other hand, have bought the shares of a Japanese company, and it turns out that your bank votes in your place. A share is a bundle of money rights and voting rights, and the two are often separated. In this module we find out who really decides.',
    tex: T`\text{votes} = \frac{\htmlClass{c-beta}{m}\cdot b}{\htmlClass{c-beta}{m}\cdot b + (100 - b)}\ \ \text{while capital} = \htmlClass{c-prem}{b}\,\%`,
    legend: [['c-beta', 'votes per share'], ['c-prem', 'money invested']],
    story: [
      ['vt-dr', '<circle cx="28" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 32 H48 M28 12 C18 24 18 40 28 52 C38 40 38 24 28 12" fill="none" stroke="currentColor" stroke-width="2"/><path d="M54 32 H76 M70 26 L77 32 L70 38" stroke="currentColor" stroke-width="3" fill="none"/><rect x="84" y="16" width="28" height="32" fill="var(--hero-accent)"/>', 'Foreign shares', 'Four ways'],
      ['vt-class', '<rect x="16" y="40" width="22" height="14" fill="none" stroke="currentColor" stroke-width="3"/><text x="27" y="32" text-anchor="middle" font-size="16" fill="currentColor">1</text><rect x="62" y="26" width="40" height="28" fill="var(--hero-accent)"/><text x="82" y="19" text-anchor="middle" font-size="16" fill="currentColor" font-weight="700">10</text>', 'Classes', 'More votes for the same money'],
      ['vt-pyr', '<path d="M60 6 L84 24 H36 Z" fill="var(--hero-accent)"/><path d="M34 28 H86 L100 42 H20 Z M18 46 H102 L112 58 H8 Z" fill="none" stroke="currentColor" stroke-width="3"/>', 'Pyramid', 'Control in stages'],
      ['vt-vote', '<rect x="26" y="26" width="68" height="30" fill="none" stroke="currentColor" stroke-width="3"/><path d="M44 26 H76" stroke="currentColor" stroke-width="6"/><rect x="50" y="4" width="20" height="24" fill="var(--hero-accent)"/>', 'Voting', 'The road of a vote'],
    ],
    secs: [
      ['vt-theory', 'Theory', 'Theory: money and power', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Jurisdiction</b><p>Which country’s law governs the company and the exchange.</p></div>
<div><b>Economic right</b><p>Dividend and the remainder.</p></div>
<div><b>Control right</b><p>The vote.</p></div>
<div><b>Custodian</b><p>Holds securities on behalf of the investor.</p></div>
<div><b>Depository receipt</b><p>A certificate, traded abroad, representing shares deposited at a bank.</p></div>
<div><b>Proxy</b><p>Somebody else votes for us, following our instructions.</p></div>
<div><b>Record date</b><p>Whoever is the owner on this day may vote.</p></div>
<div><b>Wedge</b><p>The difference between the share of votes and the share of capital.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1920s the <b>Dodge Brothers</b> car company was sold by a New York bank to the public in such a way that the bank kept control with a tiny part of the capital, because almost all shares sold had no vote. A Harvard professor, <b>William Ripley</b>, toured the country against such constructions, and in 1926 the New York Stock Exchange began to refuse new non-voting ordinary shares. The question has not been settled since: technology companies today are again listed with shares of ten votes. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: whoever decides should also pay</h3>
<p>If the decision-maker bears the whole consequence of a decision, they will decide carefully. The more the voting right is separated from the invested money, the cheaper a bad decision is for them. Most rules of this module are about this distance.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. A depository receipt follows the local price only if conversion is free.</b> With capital controls a lasting premium may develop.</p>
<p><b>2. More than half of the votes means control</b> only if the articles do not require a qualified majority.</p>
<p><b>3. The rules of the home country apply.</b> A foreign listing does not automatically give the protection of the foreign law.</p>
<p><b>4. The adviser’s recommendation does not replace responsibility.</b> Voting is also a service to the client: Standard III(A).</p>
</div>`],
      ['vt-dr', 'Foreign shares', 'Four ways to a foreign share', T`
<table class="t"><tr><th>Way</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td>Direct purchase</td><td>full rights, original liquidity</td><td>local account, settlement, tax</td></tr>
<tr><td>Sponsored receipt</td><td>domestic currency, vote, information</td><td>fee</td></tr>
<tr><td>Unsponsored receipt</td><td>easy access</td><td>the depositary bank votes, little information</td></tr>
<tr><td>Fund, ETF</td><td>spread risk</td><td>no direct right</td></tr></table>
<deal dr>
<div class="fgrid"><div class="fcard"><span class="flabel">Price of the receipt</span>$$P_{DR}\approx k\cdot P_{local}\cdot X$$</div></div>
<p>$k$ is the number of shares per receipt, $X$ is the price of the foreign currency in our own. The two prices are tied together by convertibility: if the receipt is more expensive, someone buys shares, has receipts issued for them, and sells these. The receipt does <b>not</b> remove currency risk: only the form of quotation has changed.</p>`],
      ['vt-class', 'Classes', 'Share classes: more votes for the same money', T`
<viz class>
<table class="t"><tr><th>For</th><th>Against</th></tr>
<tr><td>protects a long-term plan</td><td>poor management cannot be replaced</td></tr>
<tr><td>resists short-term pressure</td><td>selfish decisions, related-party transactions</td></tr>
<tr><td>more founders dare to go public</td><td>shares with fewer votes may trade at a discount</td></tr></table>
<viz jet>
<h3>Protective rules</h3>
<ol class="steps">
<li><b>Sunset provision</b><p>After, say, ten years the extra votes expire.</p></li>
<li><b>Conversion at sale</b><p>The B share becomes an A share if the founder sells it.</p></li>
<li><b>Independent directors</b><p>They approve transactions with the founder.</p></li>
<li><b>Class vote</b><p>On certain questions the A shareholders decide separately.</p></li>
</ol>`],
      ['vt-pyr', 'Pyramid', 'Ownership patterns around the world', T`
<table class="t"><tr><th>Pattern</th><th>Where is it common?</th><th>Main conflict</th></tr>
<tr><td>Dispersed ownership</td><td>United States, United Kingdom</td><td>manager and owners</td></tr>
<tr><td>Family or state majority</td><td>Continental Europe, Asia, Latin America</td><td>large and small owners</td></tr>
<tr><td>Cross-shareholding</td><td>traditionally Japan, Germany</td><td>managers protect one another</td></tr>
<tr><td>Pyramid</td><td>several European and Asian groups</td><td>profit moved upwards</td></tr></table>
<viz pyr>
<div class="box key"><p>In a pyramid <b>capital is multiplied, control is not</b>. With a majority at three levels 13% of the money commands 100% of the decisions.</p></div>`],
      ['vt-vote', 'Voting', 'The road of a vote', T`
<deal chain>
<ol class="steps">
<li><b>Convening</b><p>The board calls the general meeting, and publishes the documents.</p></li>
<li><b>Record date</b><p>Those who are owners now may vote.</p></li>
<li><b>Analysis</b><p>Own team, voting policy, recommendation of a proxy adviser.</p></li>
<li><b>Instruction</b><p>Through the custodian, or attendance in person.</p></li>
<li><b>Counting</b><p>Result, publication, confirmation.</p></li>
</ol>
<p><b>Typical agenda:</b> election of directors, auditor, remuneration, capital increase, merger, shareholder proposals. An <b>advisory</b> vote is not binding, but a strong signal.</p>
<viz cases>
<div class="box warn"><p><b>Empty voting:</b> somebody has a vote without economic risk, because they have hedged or borrowed the share. Their interest may even be the opposite of that of the owners.</p></div>`],
      ['vt-prac', 'In practice', 'How is it done in practice? A fund votes on a merger', T`
<ol class="steps">
<li><b>12 March</b><span class="who">operations</span><p>Notice arrives: general meeting on 20 April, record date 28 March. The fund has 2.1% of the votes, but 0.6% has been lent.</p></li>
<li><b>13 March</b><span class="who">portfolio manager</span><p>The vote is important, so the lent shares are recalled. The lost lending fee is 4 thousand euros.</p></li>
<li><b>18 March</b><span class="who">analyst</span><p>The merger partner belongs to the main shareholder. The price is 20% above the valuation of an independent expert.</p></li>
<li><b>25 March</b><p>The proxy adviser recommends “yes”. The analyst disagrees, and writes down why.</p></li>
<li><b>8 April</b><span class="who">voting committee</span><p>Decision: against. The instruction is sent through the voting platform, and confirmation is requested.</p></li>
<li><b>After the meeting</b><p>59% of the independent shareholders voted against. The fund publishes its vote and its reason.</p></li>
</ol>`],
    ],
    deals: {
      dr: { w: 790, h: 240, aria: 'How a depository receipt comes into being', nodes: { C: { x: 110, y: 50, label: 'Japanese company', sub: 'pays a dividend in yen', kind: 'mkt', w: 160 }, K: { x: 110, y: 185, label: 'Local custodian', sub: 'holds the shares', kind: 'bank', w: 160 }, B: { x: 412, y: 185, label: 'Depositary bank', sub: 'issues receipts', kind: 'bank', w: 160 }, I: { x: 705, y: 185, label: 'Investor', sub: 'in New York', kind: 'me', w: 140 } }, edges: [{ from: 'C', to: 'K', label: 'shares', color: 'c1' }, { from: 'K', to: 'B', label: 'confirmation, yen', color: 'c1' }, { from: 'B', to: 'I', label: 'receipt, dollars', color: 'c3', lane: 1 }, { from: 'I', to: 'B', label: 'price, instruction', color: 'c4', lane: 1 }], caption: 'With a sponsored receipt the instruction to vote reaches the company; with an unsponsored one the bank votes.' },
      chain: { w: 760, h: 150, aria: 'The chain of voting instructions', nodes: { I: { x: 75, y: 70, label: 'Fund', sub: 'decides', kind: 'me', w: 110 }, K: { x: 285, y: 70, label: 'Custodian', sub: 'checks the holding', kind: 'bank', w: 140 }, D: { x: 505, y: 70, label: 'Central depository', sub: 'register', kind: 'bank', w: 150 }, C: { x: 695, y: 70, label: 'Company', sub: 'counts', kind: 'mkt', w: 110 } }, edges: [{ from: 'I', to: 'K', label: 'instruction', color: 'c1' }, { from: 'K', to: 'D', label: 'forwards', color: 'c1' }, { from: 'D', to: 'C', label: 'votes', color: 'c1' }], caption: 'A vote may be lost at any link, so in the European Union a confirmation can be requested.' },
    },
    viz: { class: vizClass, jet: vizJet, pyr: vizPyr, cases: vizCases },
    qa: [
      ['Why does the class with fewer votes often trade at a lower price?', 'Although the dividend is the same, the value of control is missing from it. Its owner cannot replace weak management, and may receive a lower premium in a takeover. The investor pays a lower price as compensation for the agency cost. The discount is not a law: with a respected founder, strong minority protection or better liquidity it may disappear.', ['same dividend, no control', 'agency cost', 'takeover premium', 'not always']],
      ['Compare a sponsored and an unsponsored depository receipt.', 'A sponsored one is created with the participation of the company: it provides information, and the holder has the voting right through the bank. An unsponsored one is issued by the bank without the company: the bank keeps the voting right, and information is more limited. Both are exposed to the exchange rate of the local currency.', ['company takes part', 'who votes?', 'information', 'currency risk in both']],
      ['Why is a large wedge between votes and capital dangerous?', 'The person in control bears only a small part of the cost of a bad decision, but may enjoy all of its private benefit. With 15% of the capital a private advantage that costs the company 100 costs them only 15. So transactions with related companies, excessive pay or empire building become more likely. Protection: sunset, independent directors, class votes.', ['small part of the cost', 'private benefits', 'related parties', 'protective rules']],
      ['What happens to the vote of a share that has been lent?', 'With the loan the ownership passes to the borrower, and so does the vote. The lender receives a fee and a payment in place of the dividend. If the vote matters, the share has to be recalled before the record date. A fund manager must weigh the lending fee against the value of the vote in the interest of the client.', ['vote goes to the borrower', 'recall before the record date', 'client’s interest']],
      ['What is empty voting, and why is it a problem?', 'Someone has a vote without economic risk: borrowed the share for the record date, or has hedged it with a derivative. Such a voter does not suffer from a fall in value, and may even gain from it, for example with a short position. The basic idea of voting, that owners decide about their own money, is thus violated.', ['vote without risk', 'borrowed, hedged', 'opposite interest']],
    ],
    probs: [
      ['Control with a dual-class share', '80 million A shares (1 vote), 20 million B shares (10 votes). The founder has 15 million B shares. Share of the capital and of the votes?', [
        ['Capital', T`$$\frac{15}{100} = 15\%$$`],
        ['Votes', T`$$\frac{150}{80 + 200} = \frac{150}{280} = 53.6\%$$`],
        ['Wedge', T`$$38.6\ \text{percentage points}$$`]]],
      ['Selling with conversion', 'The same founder sells 5 million B shares, which turn into A shares. Does the founder keep the majority?', [
        ['Votes', T`$$10\cdot 10 = 100$$`],
        ['All votes', T`$$85 + 10\cdot 15 = 235$$`],
        ['Share', T`$$\frac{100}{235} = 42.6\%$$ The majority is lost.`]]],
      ['Pyramid', 'A family has 60% of a holding, which has 55% of a listed company. The company buys a service from the family’s firm for 10 million more than its market price. How much does the family gain?', [
        ['Capital stake', T`$$0.60\cdot 0.55 = 33\%$$`],
        ['Loss at the bottom', T`$$0.33\cdot 10 = 3.3\ \text{million}$$`],
        ['Net gain', T`$$10 - 3.3 = 6.7\ \text{million}$$ This is paid by the minority shareholders.`]]],
      ['Arbitrage with a receipt', '1 receipt = 2 shares, share price 30 euros, 1 euro = 1.10 dollars. The receipt trades at 68 dollars. What can be done?', [
        ['Theoretical price', T`$$2\cdot 30\cdot 1.10 = 66$$`],
        ['Trade', 'Buy 2 shares, have a receipt issued, sell it.'],
        ['Profit', T`$$68 - 66 = 2\ \text{dollars}$$ before costs. If these are higher, the difference may remain.`]]],
      ['Two risks', 'The share rises from 30 to 33 euros, while the euro falls from 1.10 to 1.02 dollars. What is the return in dollars?', [
        ['New price of the receipt', T`$$2\cdot 33\cdot 1.02 = 67.32$$`],
        ['Return', T`$$\frac{67.32}{66} - 1 = 2.0\%$$`],
        ['Check', T`$$1.10\cdot\frac{1.02}{1.10} - 1 = 2.0\%$$ Out of the local 10% this much was left.`]]],
    ],
    mcq: [
      ['Who votes with an unsponsored receipt?', ['Depositary bank', 'Company', 'Investor'], 0, 'The company is not a party.'],
      ['The vote of a lent share belongs to the:', ['lender', 'borrower', 'custodian'], 1, 'Ownership has passed.'],
      ['1 receipt = 4 shares, price 10 euros, 1 euro = 1.2 dollars:', ['12 dollars', '33 dollars', '48 dollars'], 2, '4 · 10 · 1.2.'],
      ['Founder with 20% of the capital, all in shares of 10 votes, others 1 vote. Votes:', ['20%', '50%', '71%'], 2, '200/280.'],
      ['You sold the share after the record date. You:', ['may vote', 'may not vote', 'have half a vote'], 0, 'The record date counts.'],
      ['Real stake with 51% at two levels:', ['26%', '51%', '102%'], 0, '0.51².'],
      ['A sunset provision means that:', ['the company is closed', 'extra votes expire after a time', 'trading stops in the evening'], 1, 'Temporary protection of the founder.'],
      ['Typical conflict with dispersed ownership:', ['manager and owners', 'large and small owners', 'state and lenders'], 0, 'Nobody watches the manager closely enough.'],
      ['An investor holding a receipt in dollars on a euro share:', ['has no currency risk', 'has euro risk', 'has risk only if the company exports'], 1, 'The price contains the exchange rate.'],
      ['An advisory vote on remuneration is:', ['binding', 'not binding', 'secret'], 1, 'But it is a strong signal.'],
      ['Duty of the fund manager who uses a proxy adviser:', ['none', 'remains responsible for the vote', 'must always vote differently'], 1, 'In the interest of the client.'],
      ['Extra votes 10, founder’s B shares become A at sale. Out of 100 million shares the majority needs more than:', ['9.1 million B', '10 million B', '50 million B'], 0, '100/11.'],
    ],
    sum: {
      formulas: [['share of the votes', T`$\dfrac{m\,b}{m\,b + (N - b)}$`, 'b: shares with m votes, N: all'], ['limit of a majority', T`$b \gt \dfrac{N}{m + 1}$`, 'the others have one vote'], ['real stake in a pyramid', T`$s_1\cdot s_2\cdots s_k$`, 'multiply'], ['price of a receipt', T`$k\cdot P_{local}\cdot X$`, 'free conversion'], ['return in our currency', T`$(1 + r_{local})(1 + r_X) - 1$`, '']],
      mistakes: [['Receipt = no currency risk.', 'The exchange rate is in its price.'], ['Adding up stakes in a pyramid.', 'Multiply them.'], ['Thinking that the lender votes.', 'The borrower does.'], ['Leaving B shares sold in the count with ten votes.', 'They usually turn into A.']],
      terms: [['dual-class shares', 'classes with different votes'], ['record date', 'owners on this day may vote'], ['proxy adviser', 'recommends how to vote'], ['empty voting', 'vote without economic risk'], ['cross-shareholding', 'companies own one another'], ['sunset provision', 'expiry of the extra votes']],
      goals: [['Economic and voting rights by market and class', '<a href="#vt-dr">Part 1</a>, <a href="#vt-class">Part 2</a>, <a href="#vt-pyr">Part 3</a>, T1–T3, P1–P5'], ['Process and participants of voting', '<a href="#vt-vote">Part 4</a>, T4–T5']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. In 2026 related material is in <a href="#/cfa1eq/securities">Overview of Equity Securities</a> and among the Corporate Issuers readings on governance. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { m: ['Votes per share', 'In the class with more votes.'], b: ['Number of shares with extra votes', 'In the hands of the founder.'], N: ['Number of all shares', ''], k: ['Shares per receipt', ''], Pdr: ['Price of the receipt', ''], Pl: ['Price of the local share', 'In local currency.'], X: ['Exchange rate', 'Price of one unit of foreign currency in our own.'], s: ['Stake at one level', ''] },
    symbols: [['P_{DR}', 'Pdr'], ['P_{local}', 'Pl'], ['X', 'X'], ['m', 'm'], ['N', 'N'], ['k', 'k']],
    terms: [['related-party transaction', 'A deal between the company and somebody close to its owners or managers.'], ['qualified majority', 'More than half, for example two thirds or three quarters.'], ['agency cost', 'Loss caused by the different interests of the owner and the decision-maker.'], ['premium', 'Extra amount paid above the market price.'], ['short seller', 'Somebody who sells a borrowed share, and hopes to buy it back at a lower price.'], ['central depository', 'The institution that keeps the final register of securities.']],
  });
})();
