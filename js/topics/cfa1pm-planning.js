/* CFA Level I · Portfolio Management · Reading 86: Basics of Portfolio Planning and Construction
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, PP, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, linspace, normCdf, normInv } = KT.tools;

  function vizTol(root) {
    const f = frame(root, 'Ability and willingness', 'Answer for an imaginary client. The adviser weighs up both, and the lower one decides.');
    const h = slider(f.ctr, { label: 'Horizon (years)', min: 1, max: 40, step: 1, value: 20, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Wealth / debts and needs', min: 0.5, max: 5, step: 0.5, value: 3, format: n1 }, upd);
    const j = slider(f.ctr, { label: 'Security of income', min: 0, max: 2, step: 1, value: 2, format: x => ['uncertain', 'average', 'secure'][x] }, upd);
    const q = slider(f.ctr, { label: 'If the portfolio fell by 25%', min: 0, max: 3, step: 1, value: 1, format: x => ['I would sell all', 'I would sell a part', 'I would wait', 'I would buy'][x] }, upd);
    function upd() {
      const a = Math.min(100, (Math.min(h.value, 25) / 25) * 45 + (Math.min(w.value, 4) / 4) * 35 + j.value * 10), b = 10 + q.value * 28, m = Math.min(a, b), name = x => x < 35 ? 'low' : x < 65 ? 'medium' : 'high';
      f.plot.innerHTML = bars([{ label: 'Ability', w: a * 0.9, color: C1, text: name(a) }, { label: 'Willingness', w: b * 0.9, color: C4, text: name(b) }, { label: 'Risk tolerance', w: m * 0.9, color: C3, text: name(m) }]);
      f.out.innerHTML = `<span>What decides: <b>${a < b ? 'ability' : a > b ? 'willingness' : 'both the same'}</b></span>`;
      explain(f.calc, [
        ['Ability comes from facts: horizon, wealth, income, insurance. (The scoring is an illustration, not an official formula.)', T`${F(Math.min(h.value, 25) / 25 * 45, 0)} + ${F(Math.min(w.value, 4) / 4 * 35, 0)} + ${j.value * 10} = ${F(a, 0)}\ \text{points}`],
        ['Willingness comes from personality: we find it out by asking.', T`${b}\ \text{points}`],
        [name(a) === name(b) ? 'The two are in harmony, so there is no conflict.' : a < b ? 'The client would like to risk, but cannot afford it. Ability decides, whatever they say.' : 'The client could afford more, but does not feel like it. The adviser explains what this costs, but does not try to change the personality of the client.', null],
      ]);
    }
    upd();
  }

  function vizRisk(root) {
    const f = frame(root, 'From a sentence to a portfolio', '“The probability of losing more than x% in a year should be at most y%.” Shares: 8% and 18%, bonds: 3% and 5%, correlation 0.1.');
    const l = slider(f.ctr, { label: 'Loss limit', min: 0, max: 0.25, step: 0.01, value: 0.08, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Permitted probability', min: 0.01, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Weight of shares', min: 0, max: 1, step: 0.01, value: 0.6, format: p0 }, upd);
    function upd() {
      const M = x => 0.03 + 0.05 * x, S = x => Math.sqrt((0.18 * x) ** 2 + (0.05 * (1 - x)) ** 2 + 0.2 * x * (1 - x) * 0.18 * 0.05), pr = x => normCdf((-l.value - M(x)) / S(x)), X = linspace(0, 1, 201), ok = X.filter(x => pr(x) <= p.value), mx = ok.length ? Math.max(...ok) : null, v = pr(w.value);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 1], label: 'Weight of shares', format: p0 }, y: { domain: [0, Math.max(0.3, pr(1) * 1.1, pr(0) * 1.1)], label: 'Probability of a larger loss', format: p0 }, legend: [{ label: 'probability', color: C2 }, { label: 'limit', color: C4 }], series: [{ type: 'hline', value: p.value, color: C4 }, { type: 'line', data: X.map(x => [x, pr(x)]), color: C2, width: 3 }, ...(mx !== null ? [{ type: 'vline', value: mx, color: C3 }] : []), { type: 'points', data: [[w.value, v]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Probability now: <b>${p1(v)}</b> (${v <= p.value ? 'fits' : 'too much'})</span><span>Most shares allowed: <b>${mx === null ? 'cannot be met' : p0(mx)}</b></span>`;
      explain(f.calc, [
        ['Expected return and volatility of the portfolio:', T`E(R) = ${P(M(w.value), 1)},\qquad \sigma = ${P(S(w.value), 1)}`],
        ['How many standard deviations is the loss limit from the mean?', T`\frac{-${P(l.value, 0)} - ${P(M(w.value), 1)}}{${P(S(w.value), 1)}} = ${F((-l.value - M(w.value)) / S(w.value))}`],
        ['Its probability according to the normal distribution:', T`N(${F((-l.value - M(w.value)) / S(w.value))}) = ${P(v, 1)}`],
        [mx === null ? 'No mixture satisfies this condition. The client has to be told that the goal is unrealistic.' : `With at most ${p0(mx)} shares the sentence of the client is satisfied.`, mx === null ? null : T`E(R) = ${P(M(mx), 1)}`],
      ]);
    }
    upd();
  }

  function vizCore(root) {
    const f = frame(root, 'Two active managers cancel each other out', 'Weight of one share in the index: 5%. Half of the money is with manager A, half with B.');
    const a = slider(f.ctr, { label: 'Weight at A', min: 0, max: 0.12, step: 0.005, value: 0.08, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Weight at B', min: 0, max: 0.12, step: 0.005, value: 0.02, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Passive core instead', min: 0, max: 0.9, step: 0.1, value: 0, format: p0 }, upd);
    function upd() {
      const s = (1 - c.value) / 2, tot = c.value * 0.05 + s * (a.value + b.value), gross = s * (Math.abs(a.value - 0.05) + Math.abs(b.value - 0.05)), net = Math.abs(tot - 0.05), fee = c.value * 0.001 + (1 - c.value) * 0.012, k = 75 / 0.12;
      f.plot.innerHTML = bars([{ label: 'Index', w: 0.05 * 100 * k / 100, color: MUTED, text: '5.0%' }, { label: 'Manager A', w: a.value * k, color: C1, text: p1(a.value) }, { label: 'Manager B', w: b.value * k, color: C4, text: p1(b.value) }, { label: 'Together', w: tot * k, color: C3, text: p1(tot) }]);
      f.out.innerHTML = `<span>Active bets separately: <b>${p1(gross)}</b></span><span>What is left of them: <b>${p1(net)}</b></span><span>Average fee: <b>${KT.tools.p2(fee)}</b></span>`;
      explain(f.calc, [
        ['Weight in the entire portfolio:', T`${P(c.value, 0)}\cdot 5\% + ${P(s, 0)}\cdot ${P(a.value, 1)} + ${P(s, 0)}\cdot ${P(b.value, 1)} = ${P(tot, 1)}`],
        ['Active fee 1.2%, index fee 0.1%:', T`${P(c.value, 0)}\cdot 0.1\% + ${P(1 - c.value, 0)}\cdot 1.2\% = ${P(fee, 2)}`],
        [gross > 0.001 && net < gross * 0.4 ? 'We pay for active management, but as a whole we hold almost the index. The risk budget remains unused.' : 'The bets add up: we really have an active position.', null],
        ['Core-satellite: the larger part in a cheap index fund, a smaller part with a few truly active managers.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1pm/planning',
    kicker: 'CFA Level I · Portfolio Management · Reading 86',
    title: 'Basics of Portfolio Planning and Construction',
    lead: '“I would like a high return without risk.” Every adviser has heard this sentence. The work begins with turning wishes into a document in which goals, limits and rules are written down, so that nobody will argue in the middle of a crash about what they had agreed on. This chapter goes through this document, then shows how a portfolio is made of it.',
    story: [
      ['pp-ips', '<path d="M34 8 H74 L88 22 V56 H34 Z M74 8 V22 H88" fill="none" stroke="currentColor" stroke-width="3"/><path d="M44 30 H78 M44 39 H78 M44 48 H66" stroke="var(--hero-accent)" stroke-width="4"/>', 'IPS', 'The written plan'],
      ['pp-risk', '<path d="M60 12 V44 M28 20 H92 M28 20 L18 42 H38 Z M92 20 L82 42 H102 Z M46 54 H74" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="28" cy="36" r="4" fill="var(--hero-accent)"/>', 'Tolerance', 'Ability and willingness'],
      ['pp-con', '<path d="M20 54 V10 H100 V54" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="34" r="12" fill="var(--hero-accent)"/>', 'Constraints', 'Time, tax, liquidity, law'],
      ['pp-alloc', '<circle cx="60" cy="32" r="23" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 32 V9 A23 23 0 0 1 80 44 Z" fill="var(--hero-accent)"/><path d="M60 32 L40 44" stroke="currentColor" stroke-width="3"/>', 'Allocation', 'Strategic, tactical, core'],
    ],
    secs: [
      ['pp-theory', 'Theory', 'Theory: a contract with our future self', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>IPS</b><p>Investment policy statement: the written basis of the portfolio.</p></div>
<div><b>Risk objective</b><p>How much risk may be taken?</p></div>
<div><b>Return objective</b><p>How much is needed or desired?</p></div>
<div><b>Constraint</b><p>What limits the choice: time, tax, liquidity, law.</p></div>
<div><b>Strategic asset allocation (SAA)</b><p>Long-term target weights.</p></div>
<div><b>Tactical asset allocation (TAA)</b><p>Temporary deviation from it.</p></div>
<div><b>Risk budget</b><p>How the permitted risk is divided.</p></div>
<div><b>ESG</b><p>Environmental, social and governance aspects.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the Odyssey the ship has to pass the island of the Sirens, whose song makes every sailor lose their mind. <b>Odysseus</b> has himself tied to the mast in advance, and orders his men not to untie him, however much he begs. He knows that in the decisive moment he will not be himself. The IPS is the same kind of rope: we write down with a clear head what we will do when markets fall by 30%, and everyone shouts sell. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: first the client, then the securities</h3>
<p>A beginner starts with “which share should I buy?”. A professional asks this last. Whose money is it? What for? When is it needed? What cannot they bear? If these are clear, the allocation practically follows from them, and it determines most of the result.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Risk and return go together.</b> The two goals must be compatible. A return of 10% with a maximum loss of 2% is not a goal but a dream.</p>
<p><b>2. The client answers honestly.</b> In a rising market everyone is brave. True willingness turns out in a fall.</p>
<p><b>3. Asset classes behave differently.</b> Otherwise there is no point in dividing the money among them.</p>
<p><b>4. Active management can add something.</b> Only if there are mispricings, and the manager is able to find them. Otherwise passive is better.</p>
</div>`],
      ['pp-ips', 'IPS', 'The investment policy statement', T`
<p><b>Why in writing?</b> Because it forces the client to think over their goals, protects both parties in a dispute, provides a yardstick, and gives something to hold on to in turbulent times.</p>
<table class="t"><tr><th>Part</th><th>What does it contain?</th></tr>
<tr><td>Client</td><td>situation, wealth, family, goals</td></tr>
<tr><td>Purpose</td><td>what is the document for?</td></tr>
<tr><td>Duties and responsibilities</td><td>of the manager, the custodian and the client</td></tr>
<tr><td>Procedures</td><td>how is it updated, what if something unexpected happens?</td></tr>
<tr><td>Objectives</td><td>risk and return</td></tr>
<tr><td>Constraints</td><td>liquidity, horizon, tax, law, unique ones</td></tr>
<tr><td>Guidelines</td><td>permitted assets, leverage, derivatives</td></tr>
<tr><td>Evaluation</td><td>benchmark, frequency of reports</td></tr>
<tr><td>Appendices</td><td>strategic allocation, permitted deviations, rebalancing rule</td></tr></table>`],
      ['pp-obj', 'Objectives', 'Risk and return objectives', T`
<table class="t"><tr><th></th><th>Absolute</th><th>Relative</th></tr>
<tr><td><b>Risk</b></td><td>“the probability of a loss above 10% in a year should be at most 5%”</td><td>“at most 5% probability of lagging behind the world index by more than 4%”</td></tr>
<tr><td><b>Return</b></td><td>“6% a year”, or real: “inflation + 3%”</td><td>“index + 1%”, or for a bank: “above the deposit rate”</td></tr></table>
<viz risk>
<div class="box warn"><p><b>“Be in the best quarter of similar funds.”</b> This is a popular goal, but a bad benchmark: we do not know in advance what the others hold, so we cannot buy it. A good benchmark is <b>investable</b>.</p></div>`],
      ['pp-risk', 'Tolerance', 'Ability and willingness to take risk', T`
<div class="compare">
<div><b>Ability (capacity)</b><p>From facts. Greater if the horizon is long, wealth is large compared with liabilities, the job is secure, there is insurance.</p></div>
<div><b>Willingness</b><p>From personality and beliefs. Subjective, usually measured by a questionnaire and conversation.</p></div>
</div>
<viz tol>
<table class="t"><tr><th></th><th>Ability low</th><th>Ability high</th></tr>
<tr><td><b>Willingness low</b></td><td>low risk</td><td>low risk; the adviser explains, clears up misunderstandings, but does not persuade</td></tr>
<tr><td><b>Willingness high</b></td><td>low risk: <b>ability decides</b></td><td>higher risk</td></tr></table>
<div class="box key"><p>In a conflict always the <b>lower</b> one counts.</p></div>`],
      ['pp-con', 'Constraints', 'Investment constraints', T`
<table class="t"><tr><th>Constraint</th><th>Question</th><th>Consequence</th></tr>
<tr><td><b>Liquidity</b></td><td>how much money may be needed quickly?</td><td>cash, short-term securities; no hedge fund or private equity</td></tr>
<tr><td><b>Time horizon</b></td><td>when is the money needed?</td><td>long: more shares; short: government bills, deposits</td></tr>
<tr><td><b>Tax</b></td><td>what is taxed, when, and how much?</td><td>interest-bearing assets in a tax-deferred account; capital gains and tax-free bonds in the ordinary one</td></tr>
<tr><td><b>Legal and regulatory</b></td><td>what is forbidden?</td><td>limits for trusts and pension funds; insider rules for company officers</td></tr>
<tr><td><b>Unique</b></td><td>what else is important?</td><td>ethical or religious exclusions; no shares of the own industry</td></tr></table>
<p>A mnemonic: <b>RRTTLLU</b>, that is Risk, Return, Time, Tax, Liquidity, Legal, Unique.</p>
<div class="box key"><p><b>Own industry.</b> The salary of a car factory manager depends on the car industry. If their savings are there too, they may lose both at the same time. Their portfolio should contain fewer car shares than the index.</p></div>`],
      ['pp-alloc', 'Allocation', 'Asset allocation and portfolio construction', T`
<h3>What is a good asset class?</h3>
<p><b>Within</b> it correlations are high, <b>between</b> classes they are low. Together they cover the range permitted in the IPS. For example: domestic, foreign and emerging market shares; government, corporate and high-yield bonds; real estate; alternatives; cash.</p>
<h3>From the IPS to the portfolio</h3>
<ol class="steps">
<li><b>Estimates</b><p>Return, volatility and correlation of each asset class.</p></li>
<li><b>Efficient frontier</b><p>With a computer program.</p></li>
<li><b>Strategic asset allocation</b><p>The point of the frontier that matches the objectives of the IPS.</p></li>
<li><b>Tactical deviations</b><p>If a class seems temporarily cheap.</p></li>
<li><b>Security selection</b><p>Different weights from the index within a class.</p></li>
</ol>
<p>The last two are <b>active</b> decisions: they may add return, but always add risk. A <b>risk budget</b> lays down how much of the total permitted risk comes from the strategic allocation, from tactical moves and from selection.</p>
<deal budget>
<viz core>`],
      ['pp-esg', 'ESG', 'ESG considerations', T`
<table class="t"><tr><th>Approach</th><th>What does it do?</th></tr>
<tr><td><b>Negative screening</b></td><td>excludes: no tobacco, no weapons</td></tr>
<tr><td><b>Positive screening</b></td><td>chooses the best according to ESG</td></tr>
<tr><td><b>Thematic</b></td><td>one goal: clean water, renewable energy</td></tr>
<tr><td><b>Impact</b></td><td>return and measurable social effect together</td></tr>
<tr><td><b>Engagement, active ownership</b></td><td>as a shareholder votes and presses for change</td></tr>
<tr><td><b>ESG integration</b></td><td>considers these factors in every decision</td></tr></table>
<p><b>Benchmark:</b> if entire industries are excluded, the general index is no longer a fair yardstick; there are indexes with exclusions. <b>Voting:</b> it has to be agreed whether the client or the manager votes.</p>
<div class="compare">
<div><b>May reduce the return</b><p>Fewer choices, higher research costs.</p></div>
<div><b>May increase it</b><p>Better governance, fewer scandals and fines.</p></div>
</div>`],
      ['pp-prac', 'In practice', 'How is it done in practice? An IPS for a couple', T`
<p>Mara and Tom are 45, both teachers, have 180 thousand euros in savings, a mortgage of 60 thousand, and two children. In three years they need 30 thousand for university.</p>
<ol class="steps">
<li><b>Conversation</b><span class="who">adviser</span><p>In 2020 they sold their funds after a 20% fall, and bought them back later at a higher price. Willingness: below average.</p></li>
<li><b>Ability</b><p>Secure jobs, twenty years to retirement, moderate debt: above average.</p></li>
<li><b>Risk objective</b><p>The lower one counts: “the probability of a loss above 10% in a year should be at most 5%”.</p></li>
<li><b>Return objective</b><p>For the desired pension 3% above inflation is needed. According to the calculation this fits with the risk objective, just about.</p></li>
<li><b>Liquidity</b><p>The 30 thousand for university goes into three-year government bonds, separately. Another 10 thousand as a reserve.</p></li>
<li><b>Unique</b><p>No tobacco. A world index with exclusions will be the benchmark.</p></li>
<li><b>Allocation</b><p>Of the remaining 140 thousand 55% shares, 40% bonds, 5% REIT; rebalancing at a deviation of 5 percentage points.</p></li>
<li><b>Signature</b><span class="who">both parties</span><p>In the appendix, at their own request: “In case of a fall of more than 15% we will talk first, and not sell for 30 days.”</p></li>
</ol>`],
    ],
    deals: {
      budget: { w: 720, h: 165, aria: 'Risk budget', nodes: { S: { x: 110, y: 60, label: 'Strategic allocation', sub: 'systematic risk', kind: 'me', w: 170 }, T: { x: 360, y: 60, label: 'Tactical allocation', sub: 'timing', kind: 'bank', w: 160 }, E: { x: 610, y: 60, label: 'Security selection', sub: 'within the class', kind: 'mkt', w: 160 } }, edges: [{ from: 'S', to: 'T', label: '+', color: 'c4' }, { from: 'T', to: 'E', label: '+', color: 'c4' }], caption: 'Three sources of risk. Usually the first takes up most of the budget; the last two are worth it only if there is skill behind them.' },
    },
    viz: { tol: vizTol, risk: vizRisk, core: vizCore },
    qa: [
      ['Why is a written investment policy statement needed, and what does it contain?', 'It forces the client and the adviser to define realistic goals together, records duties, provides a benchmark for evaluation, and prevents hasty decisions in turbulent markets. It contains the situation of the client, the purpose, duties and responsibilities, procedures for update, risk and return objectives, constraints, investment guidelines, evaluation of performance, and in appendices the strategic allocation and the rules of rebalancing.', ['realistic goals', 'discipline', 'components', 'benchmark']],
      ['Give an example of absolute and relative risk and return objectives.', 'Absolute risk: the probability of a loss above 8% in a year should be at most 5%. Relative risk: at most 5% probability of lagging behind the index by more than 3%. Absolute return: 6% nominal, or 3% above inflation. Relative return: 1 percentage point above the index. The benchmark of a relative objective should be investable, therefore the average of peers is not ideal.', ['loss limit with probability', 'against a benchmark', 'nominal or real', 'investable benchmark']],
      ['What is the difference between the ability and the willingness to take risk? What if they contradict each other?', 'Ability depends on objective circumstances: horizon, wealth compared with liabilities, security of income, insurance. Willingness depends on the attitude and beliefs of the investor. In a contradiction the lower one prevails. If willingness is low but ability is high, the adviser may educate the client and correct misconceptions, but should not try to change their personality.', ['objective facts', 'attitude', 'the lower prevails', 'education, not persuasion']],
      ['List the five groups of constraints with their implications.', 'Liquidity: expected and unexpected cash needs require assets that can be sold quickly. Time horizon: a longer one allows more risk and less liquidity. Tax: after-tax return counts, so the type of the asset has to be matched to the type of the account. Legal and regulatory: certain investors may not hold certain assets, or only in limited proportion. Unique circumstances: ethical and religious preferences, concentrated employment income.', ['liquidity', 'time horizon', 'tax', 'legal', 'unique']],
      ['What is the difference between strategic and tactical asset allocation and security selection?', 'Strategic allocation gives long-term target weights of asset classes, derived from the IPS and capital market expectations. Tactical allocation deviates from these temporarily to exploit opportunities. Security selection deviates from index weights within an asset class. The last two are active decisions, adding risk, so their share is laid down in the risk budget, and they are worth it only with skill and mispricings.', ['long-term weights', 'temporary deviation', 'within the class', 'risk budget']],
      ['What is the core-satellite approach good for?', 'If several active managers work with the same benchmark, their deviations may cancel out, so the client pays active fees for an index-like portfolio, and there is a lot of unnecessary, taxable trading. In the core-satellite approach most of the money is invested passively and cheaply, and a smaller part is entrusted to active managers. Thus fees, trading and cancelling positions decrease.', ['cancelling bets', 'fees and tax', 'passive core', 'active satellites']],
    ],
    probs: [
      ['Return objective', 'An endowment spends 4.5% of its assets a year. Inflation 2.5%, costs 0.4%. What nominal return does it need to preserve real value? (Additive and exact version.)', [
        ['Approximately', T`$$4.5\% + 2.5\% + 0.4\% = 7.4\%$$`],
        ['More exactly', T`$$1.045\cdot 1.025\cdot 1.004 - 1 = 7.54\%$$`]]],
      ['Risk objective', 'A portfolio has an expected return of 6% and a volatility of 9%. Does it satisfy the sentence “at most 5% probability of losing more than 10%”?', [
        ['Distance in standard deviations', T`$$\frac{-10 - 6}{9} = -1.78$$`],
        ['Probability', T`$$N(-1.78) = 3.8\%$$`],
        ['Conclusion', 'Yes, assuming a normal distribution. In reality large losses are somewhat more common.']]],
      ['After-tax return', 'A corporate bond yields 5%, a tax-exempt one 3.6%. The investor pays 30% tax on interest. Which one is better in an ordinary account? And in a tax-exempt one?', [
        ['Ordinary account', T`$$5\%\cdot(1 - 0.3) = 3.5\%\ \lt\ 3.6\%$$ The tax-exempt bond is better.`],
        ['Tax-exempt account', T`$$5\%\ \gt\ 3.6\%$$ The corporate bond is better.`]]],
      ['Cancelling managers', '70% of the money is in an index fund (fee 0.1%), 15% each with two active managers (1%). One of them holds 9% of a share, the other 4%; its index weight is 6%. How much is its weight in the whole, and how much is the average fee?', [
        ['Weight', T`$$0.7\cdot 6\% + 0.15\cdot 9\% + 0.15\cdot 4\% = 6.15\%$$`],
        ['Fee', T`$$0.7\cdot 0.1\% + 0.3\cdot 1\% = 0.37\%$$`]]],
    ],
    mcq: [
      ['Which one is a mandatory element of an IPS?', ['A list of shares to buy', 'A benchmark for evaluation', 'A guaranteed return'], 1, 'Beside the circumstances and the strategy.'],
      ['“Inflation + 3% a year” is:', ['an absolute (real) return objective', 'a relative risk objective', 'a constraint'], 0, 'It is not tied to an investment benchmark.'],
      ['The main problem with peer group benchmarks:', ['they are too low', 'they are not investable in advance', 'they are illegal'], 1, 'We do not know what the others hold.'],
      ['Which one increases the ability to take risk?', ['A love of adventure', 'A longer horizon', 'A large mortgage'], 1, 'A love of adventure is willingness, not ability.'],
      ['Willingness is high, ability is low. The right level of risk:', ['high', 'low', 'average of the two'], 1, 'The lower one prevails.'],
      ['Ability is high, willingness is low. The adviser should:', ['choose high risk', 'educate the client, but respect their decision', 'refuse the client'], 1, 'Not change the personality.'],
      ['For an investor who may need the money unexpectedly, the least suitable is:', ['a private equity fund', 'a government bill', 'a money market fund'], 0, 'It cannot be redeemed.'],
      ['Bonds with fully taxed interest are best held in:', ['an ordinary account', 'a tax-deferred account', 'either'], 1, 'There the interest is not taxed for the time being.'],
      ['A good definition of asset classes implies:', ['low correlation within and high between classes', 'high correlation within and low between classes', 'the same correlation everywhere'], 1, 'Diversification comes from the differences between classes.'],
      ['A temporary overweight of shares because they seem cheap:', ['strategic allocation', 'tactical allocation', 'security selection'], 1, 'Short-term deviation.'],
      ['In a core-satellite portfolio the core is:', ['passive', 'active', 'cash'], 0, 'Cheap index investment.'],
      ['Investing for return and measurable social benefit at the same time:', ['negative screening', 'impact investing', 'engagement'], 1, 'The effect is part of the goal.'],
    ],
    sum: {
      formulas: [
        ['required nominal return', T`$(1 + s)(1 + \pi)(1 + c) - 1$`, 'spending, inflation, costs'],
        ['probability of loss', T`$N\!\left(\dfrac{-L - E(R)}{\sigma}\right)$`, 'normal distribution'],
        ['after-tax yield', T`$y(1 - t)$`, ''],
      ],
      mistakes: [['Following the client’s stated risk appetite only.', 'The lower one of ability and willingness counts.'], ['Setting risk and return goals separately.', 'They have to be compatible.'], ['Treating a peer average as a proper benchmark.', 'It cannot be bought in advance.'], ['Calling tactical moves strategic.', 'Strategic is the long-term target.']],
      terms: [['IPS', 'investment policy statement'], ['ability / willingness', 'facts / attitude'], ['RRTTLLU', 'risk, return, time, tax, liquidity, legal, unique'], ['SAA / TAA', 'long-term weights / temporary deviation'], ['risk budgeting', 'dividing the permitted risk'], ['core-satellite', 'passive core, active edge'], ['active ownership', 'influence as a shareholder']],
      goals: [['Reasons for and components of an IPS', '<a href="#pp-ips">Part 1</a>, T1'], ['Risk and return objectives', '<a href="#pp-obj">Part 2</a>, T2, P1, P2'], ['Willingness and ability', '<a href="#pp-risk">Part 3</a>, T3'], ['Constraints', '<a href="#pp-con">Part 4</a>, T4, P3'], ['Asset classes, allocation, construction', '<a href="#pp-alloc">Part 5</a>, T5, T6, P4'], ['ESG considerations', '<a href="#pp-esg">Part 6</a>']],
      note: '<b>Which year is your exam?</b> The Portfolio Management readings are the same in 2026 and 2027.',
    },
    defs: { s: ['Spending rate', ''], pi: ['Inflation', ''], c: ['Costs', ''], L: ['Loss limit', ''], sg: ['Volatility', ''], N: ['Standard normal distribution function', 'Probability that a standard normal variable is smaller than this.'], y: ['Yield before tax', ''], t: ['Tax rate', ''] },
    symbols: [[/\\pi(?![a-z])/, 'pi'], [/\\sigma(?![_a-z])/, 'sg'], [/(?<![A-Za-z\\])L(?![A-Za-z])/, 'L'], [/(?<![A-Za-z\\])N(?![A-Za-z])/, 'N']],
    terms: [['custodian', 'Institution that keeps the securities.'], ['investable', 'It can really be bought.'], ['tax-deferred', 'Tax has to be paid only later, at withdrawal.'], ['capital gains', 'Profit from a rise in price.'], ['insider rules', 'Ban on trading with non-public information.'], ['overweight', 'Holding more than the weight in the index.'], ['trusts', 'Assets managed for others under a legal arrangement.']],
  });
})();
