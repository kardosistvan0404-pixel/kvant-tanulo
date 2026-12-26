/* CFA 2027 · Ethics · Standard III: Duties to Clients
   Follows the published 2027 learning outcomes. All cases and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, caseLab, table, bars, F, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, mean } = KT.tools;

  function vizAlloc(root) {
    const f = frame(root, 'Who gets how much of a partly filled order?', 'Three clients want 500, 300 and 200 shares of the same company. We enter one block of 1,000, but only a part is filled. How is it shared fairly?');
    const x = slider(f.ctr, { label: 'Filled', min: 0, max: 1000, step: 20, value: 640, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Smallest unit', min: 0, max: 2, step: 1, value: 2, format: k => [1, 10, 100][k] + ' shares' }, upd);
    function upd() {
      const D = [500, 300, 200], u = [1, 10, 100][l.value], e = D.map(d => d * x.value / 1000), a = e.map(v => Math.floor(v / u + 1e-9) * u); let r = x.value - a.reduce((s, v) => s + v, 0);
      const ord = e.map((v, i) => [v - a[i], i]).sort((p, q) => q[0] - p[0]); for (const [, i] of ord) if (r >= u) { a[i] += u; r -= u; }
      f.plot.innerHTML = bars(D.flatMap((d, i) => [{ label: `Client ${'ABC'[i]} wanted`, w: d / 5, color: MUTED, text: n0(d) }, { label: `Client ${'ABC'[i]} gets`, w: a[i] / 5, color: [C1, C3, C4][i], text: n0(a[i]) }]));
      f.out.innerHTML = `<span>Exact shares: <b>${e.map(v => n0(v)).join(' / ')}</b></span><span>Left over, by the written rule: <b>${n0(r)}</b></span>`;
      explain(f.calc, [
        ['Filled part of the order:', T`\frac{${x.value}}{1000} = ${P(x.value / 1000, 0)}`],
        ['Exact proportional shares:', T`${D.map((d, i) => T`${d}\cdot ${F(x.value / 1000, 2)} = ${F(e[i], 0)}`).join(T`,\quad `)}`],
        ['We round down to the smallest unit, then give the whole units left to those with the largest remainder. What is still left goes to the next client in rotation.', null],
        ['The point is not a perfect proportion, but that the rule was written down before the trade, and everybody paid the same average price.', null],
      ]);
    }
    upd();
  }

  function vizComp(root) {
    const f = frame(root, 'The account that disappeared', 'Four accounts were managed with the same strategy. The yearly returns of the first three were 9%, 7% and 6%. The client of the fourth left because of a bad result.');
    const r = slider(f.ctr, { label: 'Return of the closed account', min: -0.3, max: 0.1, step: 0.01, value: -0.04, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Its size, compared with the others', min: 0.5, max: 5, step: 0.5, value: 1, format: v => n1(v) + ' times' }, upd);
    function upd() {
      const A = [0.09, 0.07, 0.06], s = mean(A), t = (0.22 + r.value * w.value) / (3 + w.value), lo = Math.min(0, r.value, t), k = 100 / (0.1 - lo), B = (l, v, c) => ({ label: l, off: (Math.min(0, v) - lo) * k, w: Math.abs(v) * k, color: c, text: p1(v) });
      f.plot.innerHTML = bars([B('Account 1', A[0], C1), B('Account 2', A[1], C1), B('Account 3', A[2], C1), B('Closed account', r.value, r.value < 0 ? C2 : C1), B('In the brochure', s, C4), B('Honest composite', t, C3)]);
      f.out.innerHTML = `<span>In the brochure: <b>${p1(s)}</b></span><span>Honestly: <b>${p1(t)}</b></span><span>Embellishment: <b>${p1(s - t)}</b> a year</span>`;
      explain(f.calc, [
        ['Average of those that remained:', T`\frac{9 + 7 + 6}{3} = ${P(s, 2)}`],
        ['With all accounts, weighted by size:', T`\frac{9 + 7 + 6 + ${F(w.value, 1)}\cdot(${F(100 * r.value, 0)})}{${F(3 + w.value, 1)}} = ${P(t, 2)}`],
        ['Every number in the brochure is true, only the reader does not learn that somebody is missing: III(D).', null],
      ]);
    }
    upd();
  }

  function vizRisk(root) {
    const f = frame(root, 'Two sides of risk tolerance', 'Ability comes from circumstances, willingness from personality. The client has 500,000 invested, and needs a certain sum each year. A share portfolio may fall by 40%.');
    const n = slider(f.ctr, { label: 'Needed from it a year, thousand', min: 0, max: 50, step: 1, value: 20, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Years until the money is needed', min: 0, max: 30, step: 1, value: 8, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Largest fall they could sleep with', min: 0, max: 0.4, step: 0.01, value: 0.3, format: p0 }, upd);
    function upd() {
      const base = Math.min(1, y.value / 15 + 0.15), rate = n.value / 500, pen = Math.max(0, 1 - rate / 0.08), ab = Math.min(1, base) * pen, wi = Math.min(1, w.value / 0.4), s = Math.min(ab, wi), v = 500 * (1 - 0.4 * s);
      f.plot.innerHTML = bars([{ label: 'Shares by ability', w: ab * 100, color: C1, text: p0(ab) }, { label: 'Shares by willingness', w: wi * 100, color: C4, text: p0(wi) }, { label: 'Suggested', w: s * 100, color: C3, text: p0(s) }, { label: 'After a crash, thousand', w: v / 5, color: C2, text: n0(v) }]);
      f.out.innerHTML = `<span>The narrower limit: <b>${ab < wi ? 'ability' : 'willingness'}</b></span><span>Loss in a crash: <b>${p0(0.4 * s)}</b></span>`;
      explain(f.calc, [
        ['Ability: time gives room, a high withdrawal takes it away. A simple rule for illustration:', T`\min\!\left(1,\ \frac{${y.value}}{15} + 0.15\right)\cdot\left(1 - \frac{${P(rate, 1)}}{8\%}\right) \to ${P(ab, 0)}`],
        ['Willingness: if they bear a fall of this much:', T`\frac{${P(w.value, 0)}}{40\%} = ${P(wi, 0)}`],
        ['The smaller one is the starting point:', T`\min(${P(ab, 0)},\ ${P(wi, 0)}) = ${P(s, 0)}`],
        [ab < wi ? 'The client would bear more than their circumstances allow. They have to be told this, and the decision recorded.' : 'The client could bear more than they would like. We may explain what the caution costs, but may not force them.', null],
      ]);
    }
    upd();
  }

  function vizComm(root) {
    const f = frame(root, 'Whose money is the commission?', 'A manager trades for a pension fund of 200 million. The cheapest broker asks 0.05%, another one 0.15%, but gives “free” research. How much of it reaches the pensioners?');
    const t = slider(f.ctr, { label: 'Turnover of the fund in a year', min: 0.1, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Commission of the second broker', min: 0.0005, max: 0.004, step: 0.0001, value: 0.0015, format: v => KT.tools.p2(v) }, upd);
    const u = slider(f.ctr, { label: 'Part of its services useful to the client', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const V = 200e3 * t.value, a = V * 0.0005, b = V * c.value, ex = b - a, ok = ex * u.value, k = 100 / Math.max(b, 1);
      f.plot.innerHTML = bars([{ label: 'Cheapest broker', w: a * k, color: C3, text: n0(a) }, { label: 'Second broker', w: b * k, color: C4, text: n0(b) }, { label: 'Useful research', off: a * k, w: ok * k, color: C1, text: n0(ok) }, { label: 'Benefit of others', off: (a + ok) * k, w: (ex - ok) * k, color: C2, text: n0(ex - ok) }]);
      f.out.innerHTML = `<span>Extra cost: <b>${n0(ex)} thousand</b> a year</span><span>Wasted from the client’s view: <b>${n0(ex - ok)} thousand</b></span>`;
      explain(f.calc, [
        ['Yearly trading:', T`200\cdot ${F(t.value, 1)} = ${F(200 * t.value, 0)}\text{ million}`],
        ['Extra commission:', T`${F(200 * t.value, 0)}\cdot(${P(c.value, 2)} - 0.05\%) = ${F(ex / 1000, 3)}\text{ million}`],
        ['Of this, what does not serve the client:', T`${F(ex, 0)}\cdot(1 - ${F(u.value, 2)}) = ${F(ex - ok, 0)}\text{ thousand}`],
        ['Commission is the property of the client. Research helping their portfolio may be bought from it, a conference trip or office rent may not: III(A).', null],
      ]);
    }
    upd();
  }

  const O = ['Violation', 'No violation'];
  const vizCases = root => caseLab(root, 'Standard III: twelve new cases', 'Decide, then read the reason.', [
    ['The client names the broker to be used. The manager warns in writing that execution may be more expensive, then follows the instruction.', 1, 'III(A).', 'Client-directed brokerage: the client’s decision, but they have to know the consequence.'],
    ['A manager votes on every proposal of 300 companies by always supporting the board, “to save time”.', 0, 'III(A).', 'Votes have value. A policy is needed on which votes are examined; blind voting is not enough.'],
    ['The manager gives the best new issue to the accounts with the weakest returns, to pull them up.', 0, 'III(B).', 'Takes away the fair share of the others.'],
    ['An analyst changes a recommendation. The e-mail goes to everybody at 9:00, but at 8:30 they tell the three largest clients on the phone.', 0, 'III(B).', 'Selective information.'],
    ['Two clients of a manager get different portfolios, because their goals are different.', 1, 'III(B).', 'Fair does not mean identical.'],
    ['A 30-year-old wants to put everything into government bonds. The adviser explains the consequences, and they record the decision.', 1, 'III(C).', 'Willingness is limited; the client has been informed.'],
    ['A manager buys an option that is risky in itself, but reduces the risk of the whole portfolio.', 1, 'III(C).', 'Suitability is judged at the level of the whole portfolio.'],
    ['The client’s policy statement is six years old. Since then they have divorced and retired.', 0, 'III(C).', 'To be reviewed at least yearly and at material changes.'],
    ['“Prepared according to GIPS, except for two accounts.”', 0, 'III(D).', 'Partial compliance may not be claimed.'],
    ['The brochure shows the results of a simulation, with a clear heading “simulated, not real results”.', 1, 'III(D).', 'Labelled properly.'],
    ['An elderly client suddenly wants to send everything to an “investment friend”. The adviser calls the trusted contact person named in advance.', 1, 'III(E).', 'There was prior permission, and it serves the protection of the client.'],
    ['An adviser copies a client’s full file into a public chatbot to have a letter written.', 0, 'III(E).', 'The data got to a third party without permission. (Our own evaluation.)'],
  ], O);

  KT.chapter({
    id: 'cfa1eth27/s3',
    kicker: 'CFA 2027 · All levels · Ethics · Standard III',
    title: 'Standard III: Duties to Clients',
    lead: 'Whoever manages money decides with other people’s money, and their mistakes are not always visible. This is why the third Standard is the longest and the most frequently asked. It has five promises: I am loyal to you, I do not put you at a disadvantage, I only give you what suits you, I show honestly what I have achieved, and I do not talk about you.',
    story: [
      ['s3-loyal', '<circle cx="36" cy="22" r="10" fill="none" stroke="currentColor" stroke-width="3"/><path d="M18 54 C22 38 50 38 54 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M84 14 L104 22 V36 C104 48 94 54 84 58 C74 54 64 48 64 36 V22 Z" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'III(A) Loyalty, care', 'Who is the client?'],
      ['s3-fair', '<path d="M60 8 V54 M40 56 H80 M26 18 H94" stroke="currentColor" stroke-width="3"/><path d="M14 40 L26 18 L38 40 Z M82 40 L94 18 L106 40 Z" fill="var(--hero-accent)"/>', 'III(B) Fair dealing', 'Not equal, but fair'],
      ['s3-suit', '<path d="M20 12 H58 V52 H20 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M58 26 C70 20 74 34 58 38" fill="none" stroke="currentColor" stroke-width="3"/><path d="M78 12 H106 V52 H78 V40 C92 36 92 24 78 24 Z" fill="var(--hero-accent)"/>', 'III(C) Suitability', 'Does it fit?'],
      ['s3-perf', '<path d="M14 54 V38 H30 V54 M38 54 V28 H54 V54 M62 54 V18 H78 V54" fill="none" stroke="currentColor" stroke-width="3"/><rect x="88" y="34" width="24" height="20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M93 34 V28 C93 20 107 20 107 28 V34" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'III(D), III(E)', 'Performance and confidentiality'],
    ],
    secs: [
      ['s3-theory', 'Theory', 'Theory: whoever decides with someone else’s money', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Mandate</b><p>Investment rules of a fund or account.</p></div>
<div><b>Investment policy statement (IPS)</b><p>Written goals, constraints and responsibilities.</p></div>
<div><b>Best execution</b><p>Most favourable total result for the client: price, cost, speed.</p></div>
<div><b>Soft dollars</b><p>Research paid from the client’s commission.</p></div>
<div><b>Beneficiary</b><p>Who will receive the money of a trust or pension plan.</p></div>
<div><b>Ability</b><p>How much risk the circumstances allow.</p></div>
<div><b>Willingness</b><p>How much risk the person wants to bear.</p></div>
<div><b>Composite</b><p>Combined result of all accounts with the same strategy.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1830 a court in Boston had to decide whether a trustee was responsible for losses on shares. The judge wrote that a trustee must act as <b>men of prudence</b> manage their own affairs, and that “do what you will, the capital is at hazard”. The prudent man rule was born: the process is judged, and not the result. In the 20th century this was refined: today the risk of the whole portfolio is examined, and not that of a single security. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the process counts, not the luck</h3>
<p>If somebody gives their aunt’s savings to a roulette table and wins, it was still wrong. If a well-founded, suitable investment loses, it was still right. This one thought decides half of the exam questions on this Standard.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The client is the one whose money it is,</b> not the one who signs the contract or pays the bill.</p>
<p><b>2. The client tells the truth about themselves.</b> The adviser has to ask, but cannot be responsible for what was concealed.</p>
<p><b>3. The scope of the duty depends on the relationship.</b> Execution of orders without advice requires less than full management.</p>
<p><b>4. Confidentiality does not cover crime.</b></p>
</div>`],
      ['s3-loyal', 'III(A) Loyalty, care', 'III(A) Loyalty, prudence, and care', T`
<table class="t"><tr><th>Situation</th><th>Who is the client?</th></tr>
<tr><td>private person</td><td>the person</td></tr>
<tr><td>pension plan</td><td>the beneficiaries, not the management that hired us</td></tr>
<tr><td>fund</td><td>the mandate: all investors together</td></tr>
<tr><td>trust, foundation</td><td>the beneficiaries</td></tr></table>
<deal pension>
<p><b>Content:</b> following the client’s instructions and goals, looking at the whole portfolio, with reasonable diversification; best execution; informed voting; itemised statements at least quarterly (recommended).</p>
<viz comm>`],
      ['s3-fair', 'III(B) Fair dealing', 'III(B) Fair dealing', T`
<p><b>Why not “equal”?</b> Goals, sizes and service levels of clients differ. Fairness asks that nobody should be <b>at a disadvantage</b> because of being smaller.</p>
<div class="compare">
<div><h4>Recommendations</h4><p>Simultaneous, predetermined sending; few people in the know; short time between decision and publication; informing those who already hold it.</p></div>
<div><h4>Trades</h4><p>Accounts marked <b>before</b> the trade; proportional if partly filled; the same average price; oversubscribed issue proportionally, own accounts left out.</p></div>
</div>
<viz alloc>`],
      ['s3-suit', 'III(C) Suitability', 'III(C) Suitability', T`
<p><b>Why does it exist?</b> The same product is good for one person and dangerous for another.</p>
<p><b>The IPS contains:</b> goals (return, risk), time, liquidity, tax, law, unique circumstances, benchmark, review (at least yearly and at major changes).</p>
<viz risk>
<h3>The client asks for an unsuitable trade</h3>
<ol class="steps">
<li><b>How large is the effect on the whole portfolio?</b></li>
<li><b>Small</b><p>Information, acknowledgement, execution.</p></li>
<li><b>Large</b><p>Changing the IPS, or a separate account managed by the client.</p></li>
<li><b>If neither</b><p>The relationship has to be reconsidered.</p></li>
</ol>
<p>For a fund, not the individual investor but the <b>mandate</b> has to be followed.</p>`],
      ['s3-perf', 'III(D), III(E)', 'III(D) Performance presentation and III(E) Confidentiality', T`
<h3>III(D) Performance presentation</h3>
<p><b>Good practice:</b> weighted composite; closed accounts remain in it; gross or net indicated; period and benchmark given; simulated data labelled; previous employer named; short material refers to the detailed one.</p>
<viz comp>
<h3>III(E) Preservation of confidentiality</h3>
<p>The client only tells everything if they know it is safe. It applies to <b>current, former and prospective</b> clients.</p>
<table class="t"><tr><th>Exception</th><th>Example</th></tr>
<tr><td>illegal activity of the client</td><td>suspicion of money laundering, as the law requires</td></tr>
<tr><td>required by law</td><td>court order</td></tr>
<tr><td>permission of the client</td><td>trusted contact person, tax adviser</td></tr></table>
<p>Helping the investigation of CFA Institute, within the limits of the law, is not a violation.</p>
<h3>Pairs that are easy to confuse</h3>
<p>Fair allocation among clients: III(B); own account first: VI(B). Unsuitable product: III(C); unfounded analysis: V(A). False return: III(D); false qualification: I(C).</p>
<viz cases>`],
      ['s3-prac', 'In practice', 'How is it done in practice? A new client', T`
<ol class="steps">
<li><b>First meeting</b><span class="who">client</span><p>58 years old, has sold a workshop: 600,000 euros. “I want high returns, and I hate losing.”</p></li>
<li><b>Questions</b><span class="who">adviser</span><p>When will it be needed? What other income is there? What did you do in the last crash?</p></li>
<li><b>Two answers</b><p>By ability half in shares would be possible, by willingness a third at most.</p></li>
<li><b>IPS</b><p>Four pages: goal, 35% shares, 24,000 euros a year from the fifth year, benchmark, yearly review.</p></li>
<li><b>Half a year later</b><p>The client calls: “My brother-in-law’s company, 200,000, tomorrow.” A third of the wealth: large effect.</p></li>
<li><b>Conversation</b><p>They look at the IPS together. In the end 20,000 goes into it, from a separate account.</p></li>
<li><b>File</b><p>Date, reasons, signature. The brother-in-law’s company is still operating. The decision would have been right even if it were not.</p></li>
</ol>`],
    ],
    deals: {
      pension: { w: 740, h: 300, aria: 'Who is the client of a pension plan?', nodes: { C: { x: 105, y: 60, label: 'Company', sub: 'hires, may fire', kind: 'bank', w: 160 }, M: { x: 385, y: 150, label: 'Asset manager', sub: 'their money', kind: 'me', w: 150 }, B: { x: 625, y: 60, label: 'Pensioners', sub: 'beneficiaries', kind: 'mkt', w: 170 }, V: { x: 120, y: 235, label: 'Votes', sub: 'attached to the shares', kind: 'bank', w: 170 } }, edges: [{ from: 'C', to: 'M', label: 'contract', color: 'c4' }, { from: 'M', to: 'B', label: 'loyalty', color: 'c3' }, { from: 'V', to: 'M', label: 'vote', color: 'c1' }], caption: 'If the company asks for a vote that harms the pensioners, the manager may not cast it, even if the contract is at stake.' },
    },
    viz: { comm: vizComm, alloc: vizAlloc, risk: vizRisk, comp: vizComp, cases: vizCases },
    qa: [
      ['The client gained on an unsuitable trade. Is there a violation?', 'Yes. The Standards judge the process, and not the result. Suitability is the fit to the client’s goal and risk tolerance at the moment of the decision. A lucky outcome does not change the fact that the client bore a risk they had not undertaken. For the same reason a suitable, well-founded but losing investment is not a violation.', ['process, not result', 'at the moment of decision', 'loss alone is no violation']],
      ['Why does the Standard ask for “fair” and not “equal” treatment?', 'Clients have different goals, constraints and paid services, so identical treatment would be impossible, and often wrong. Fairness means that nobody gets into a worse position for being smaller or less important, and that everybody knows about the different levels of service. For recommendations and allocation there has to be a rule fixed in advance.', ['different goals', 'no disadvantage', 'disclosed service levels']],
      ['What if ability and willingness to take risk contradict each other?', 'Usually the smaller one is the starting point. If willingness is larger than ability, the adviser has to point out that the circumstances do not allow it. If ability is larger, education is needed on the consequences, such as inflation and a lower final value, but the client may not be forced. The conversation and the decision have to be recorded.', ['the smaller one', 'explain consequences', 'record']],
      ['What may the client’s commission be spent on?', 'Commission belongs to the client, therefore only on what helps the investment decisions for them: research, data, analysis. Office rent, travel, marketing do not belong here. The manager also has to aim at best execution, which is not necessarily the lowest commission but the best total result. The practice has to be disclosed.', ['client’s property', 'research yes, overhead no', 'best execution']],
      ['When may client information be passed on?', 'In three cases: if it concerns illegal activity of the client, if the law requires it, or if the client has permitted it. Even then legal advice is recommended, and only the necessary information may be given. The duty remains after the end of the relationship, and good intentions, such as a charitable purpose, are no exception.', ['three exceptions', 'former clients too', 'good cause is not enough']],
    ],
    probs: [
      ['Partly filled block', 'Demand: A 500, B 300, C 200. 640 are filled. Shares with units of 1 and of 100?', [
        ['Exact', T`$$320,\ 192,\ 128$$`],
        ['Rounded down to hundreds', T`$$300,\ 100,\ 100$$ 140 are left.`],
        ['One more unit to the largest remainder', 'B has the largest (92): 300, 200, 100. The last 40 go by rotation or rounding rule.'],
        ['What matters', 'The rule was documented before the trade.']]],
      ['The missing account', 'Yearly returns 9%, 7%, 6% and −4%, equal sizes. The last one was closed. What does the brochure show, and what is honest?', [
        ['Selected', T`$$\frac{9 + 7 + 6}{3} = 7.3\%$$`],
        ['Full', T`$$\frac{9 + 7 + 6 - 4}{4} = 4.5\%$$`],
        ['Difference', T`$$2.8\text{ points of survivorship bias}$$`]]],
      ['Commission', 'A fund of 200 million turns over once a year. Broker 1 asks 0.05%, broker 2 0.15% with research worth 80 thousand to the client.', [
        ['Extra cost', T`$$200\text{ million}\cdot 0.10\% = 200\text{ thousand}$$`],
        ['Useful', T`$$80\text{ thousand}$$`],
        ['Decision', '120 thousand are not in the client’s interest. Either a lower commission or more useful research is needed.']]],
      ['Unsolicited order', 'The client’s portfolio is 400,000. They want to buy a lottery-like share for a) 3,000; b) 120,000.', [
        ['a)', T`$$0.75\%$$ Small effect: information, acknowledgement, execution.`],
        ['b)', T`$$30\%$$ Large effect: change of the IPS, a separate account, or refusal.`]]],
      ['Dividend fund', 'A manager of a dividend fund buys a growth share without dividend. It doubles in value. An investor praises them.', [
        ['Mandate', 'The fund promises income: the purchase does not fit it.'],
        ['Standard', 'III(C) violated; if the change was not communicated, V(B) too.'],
        ['Role of the gain', 'None.']]],
    ],
    mcq: [
      ['To whom is the manager of a pension plan loyal?', ['the employer', 'the beneficiaries', 'the consultant'], 1, 'Loyalty is owed to those whose money it finally is: the members and pensioners. The employer or consultant who gives the mandate is not the client in this sense.'],
      ['A firm offers more detailed research for a subscription, and every client knows about it. This is:', ['a violation', 'allowed', 'only for institutions'], 1, 'Disclosed service levels.'],
      ['When may client data be given out?', ['curiosity of a colleague', 'court order', 'a good cause'], 1, 'Confidentiality ends where the law requires disclosure. Neither curiosity nor good intentions release a member from it.'],
      ['A block is partly filled. The allocation should be:', ['proportional, at the same average price', 'to the largest client first', 'to the weakest accounts'], 0, 'Pro rata allocation at the average price treats all accounts that took part in the order equally, whatever their size or past result.'],
      ['The IPS has to be reviewed:', ['every five years', 'at least yearly and at material changes', 'only at the client’s request'], 1, 'Needs and circumstances change. The guidance recommends at least an annual review and an additional one whenever something important happens to the client.'],
      ['An option risky in itself lowers the risk of the portfolio. It may be:', ['suitable', 'always unsuitable', 'only for institutions'], 0, 'The whole portfolio counts.'],
      ['Closed accounts in the composite:', ['have to be removed', 'remain for the period in which they were managed', 'appear only if they gained'], 1, 'Removing accounts that were closed, often because of poor results, would beautify the past. This is survivorship bias.'],
      ['Office furniture bought from client commission:', ['allowed', 'violates III(A)', 'violates III(E)'], 1, 'Commissions belong to the client and may only pay for things that help investment decisions for the client. Furniture serves the firm, so the duty of loyalty is violated.'],
      ['Client-directed brokerage: the manager has to', ['refuse it', 'tell the client that execution may be worse', 'nothing'], 1, 'The client may decide how its commission is used, but should know that the manager can then not guarantee best execution.'],
      ['A suitable, diversified investment fell by 25%. This is:', ['III(C)', 'III(A)', 'not a violation'], 2, 'The process was right.'],
      ['Confidentiality applies to:', ['current clients only', 'current, former and prospective clients', 'private clients only'], 1, 'The duty covers everybody who has confided information, also after the relationship ends and before it begins.'],
      ['Oversubscribed issue: own account of the manager', ['first', 'in proportion', 'left out'], 2, 'Clients come first.'],
    ],
    sum: {
      formTitle: 'Which rule when?',
      formHead: ['Question', 'What to do', 'Rule'],
      formulas: [['Whose money is it?', 'That person is the client', 'III(A)'], ['Several clients, one trade', 'Written rule, proportion, same price', 'III(B)'], ['New investment', 'Compare it with the IPS and the whole portfolio', 'III(C)'], ['Showing results', 'All accounts, clear labels', 'III(D)'], ['Someone asks about a client', 'Three exceptions, otherwise silence', 'III(E)']],
      mistakes: [['The client won, so there is no problem.', 'The process counts.'], ['Fair = equal.', 'Nobody at a disadvantage.'], ['The company hired me, so it is the client.', 'The beneficiaries are.'], ['Cheapest broker = best execution.', 'The total result counts.']],
      terms: [['loyalty, prudence, and care', 'the client’s interest first'], ['fair dealing', 'no client at a disadvantage'], ['suitability', 'fit to goals and risk tolerance'], ['performance presentation', 'fair, accurate, complete'], ['preservation of confidentiality', 'client information stays with us'], ['best execution', 'best total result for the client']],
      goals: [['Applying the Standard to cases', '<a href="#s3-perf">Case collection</a>, P3–P5'], ['Recommending procedures', '<a href="#s3-fair">Part 2</a>, <a href="#s3-suit">Part 3</a>, P1–P2'], ['Complying and violating conduct', 'Parts 1–4, T1–T5']],
      note: '<b>Which year is your exam?</b> A separate module from <b>2027</b>, at all levels. The 2026 counterpart: <a href="#/cfa1eth/guide1">Guidance for Standards I to III</a>. On performance presentation see also <a href="#/cfa1eth/gips">GIPS</a>. Next: <a href="#/cfa1eth27/s4">Standard IV</a>. All cases are our own; the judgements follow the public handbook.',
    },
    defs: {},
    symbols: [],
    terms: [['money laundering', 'Making money from crime look legal.'], ['trusted contact person', 'Someone the client has named in advance, who may be called if there is a problem.'], ['oversubscribed', 'More shares have been requested than are available.'], ['turnover', 'How many times the portfolio is traded in a year.'], ['survivorship bias', 'Those who disappeared are missing from the data.'], ['GIPS', 'Global Investment Performance Standards.']],
  });
})();
