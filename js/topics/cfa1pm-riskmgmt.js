/* CFA Level I · Portfolio Management · Reading 88: Introduction to Risk Management
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, linspace, normPdf, normInv, normCdf } = KT.tools;

  function vizVar(root) {
    const f = frame(root, 'VaR and CVaR', 'Portfolio of 100 million, one month, normal distribution.');
    const m = slider(f.ctr, { label: 'Expected monthly return', min: -0.01, max: 0.02, step: 0.001, value: 0.005, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Monthly volatility', min: 0.01, max: 0.1, step: 0.0025, value: 0.04, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Probability', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const z = normInv(a.value), q = m.value + z * s.value, V = -100 * q, es = -100 * (m.value - s.value * normPdf(z) / a.value), D = x => normPdf((x - m.value) / s.value) / s.value, lo = m.value - 4 * s.value, hi = m.value + 4 * s.value, X = linspace(lo, hi, 241), tail = linspace(lo, q, 81);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [lo, hi], label: 'Return of the month', format: p0 }, y: { domain: [0, D(m.value) * 1.12], label: 'Density', format: n0 }, legend: [{ label: `worst ${p0(a.value)}`, color: C2 }, { label: 'VaR', color: C4 }, { label: 'CVaR', color: C5 }], series: [{ type: 'area', data: tail.map(x => [x, D(x)]), base: 0, color: C2 }, { type: 'line', data: X.map(x => [x, D(x)]), color: C1, width: 3 }, { type: 'vline', value: q, color: C4 }, { type: 'vline', value: -es / 100, color: C5 }] });
      f.out.innerHTML = `<span>VaR: <b>${n2(V)} million</b></span><span>CVaR: <b>${n2(es)} million</b></span>`;
      explain(f.calc, [
        ['Limit of the worst cases, in standard deviations:', T`z = ${F(z, 3)}`],
        ['Return belonging to it:', T`${P(m.value, 1)} + (${F(z, 3)})\cdot ${P(s.value, 2)} = ${P(q, 2)}`],
        ['VaR in money:', T`${F(V)}\ \text{million}`],
        ['CVaR: how much is the loss on average, when it is beyond this limit?', T`${F(es)}\ \text{million}`],
        [`Correct sentence: with ${p0(a.value)} probability the loss in a month is at least ${n2(V)} million. Wrong sentence: we can lose at most ${n2(V)} million.`, null],
      ]);
    }
    upd();
  }

  function vizTail(root) {
    const f = frame(root, 'Tail risk: two distributions with the same volatility', 'One is normal, the other calm on most days, wild on some.');
    const p = slider(f.ctr, { label: 'Share of wild days', min: 0.01, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Wild volatility / calm volatility', min: 1, max: 6, step: 0.5, value: 4, format: n1 }, upd);
    const L = slider(f.ctr, { label: 'Loss examined (in σ)', min: 2, max: 7, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      const c = 1 / Math.sqrt(1 - p.value + p.value * k.value ** 2), w = c * k.value, D = x => (1 - p.value) * normPdf(x / c) / c + p.value * normPdf(x / w) / w, A = normCdf(-L.value), B = (1 - p.value) * normCdf(-L.value / c) + p.value * normCdf(-L.value / w), X = linspace(-7, 7, 281), lg = x => Math.log10(Math.max(x, 1e-7)), yr = q => 1 / (q * 252);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [-7, 7], label: 'Daily return in standard deviations', format: n0 }, y: { domain: [-6, 0], label: 'Density (log scale)', format: v => ({ 0: '1', '-1': '0.1', '-2': '0.01', '-3': '10⁻³', '-4': '10⁻⁴', '-5': '10⁻⁵', '-6': '10⁻⁶' })[v] ?? '' }, legend: [{ label: 'normal', color: MUTED }, { label: 'fat-tailed', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, lg(normPdf(x))]).filter(q => q[1] >= -6), color: MUTED, width: 2.5, dash: '5 4' }, { type: 'line', data: X.map(x => [x, lg(D(x))]).filter(q => q[1] >= -6), color: C2, width: 3 }, { type: 'vline', value: -L.value, color: C4 }] });
      const t = y => y > 1e6 ? 'more than a million years' : y >= 1.5 ? `${n0(y)} years` : `${n1(y * 12)} months`;
      f.out.innerHTML = `<span>Normal: once in <b>${t(yr(A))}</b></span><span>Fat-tailed: once in <b>${t(yr(B))}</b></span>`;
      explain(f.calc, [
        ['Volatility is 1 in both cases, so standard deviation does not notice the difference.', T`${P(1 - p.value, 0)}\cdot ${F(c)}^2 + ${P(p.value, 0)}\cdot ${F(w)}^2 = 1`],
        ['Probability of the loss on one day, normal distribution:', T`N(-${F(L.value, 1)}) = ${A < 1e-4 ? T`${F(A / 10 ** Math.floor(Math.log10(A)), 1)}\cdot 10^{${Math.floor(Math.log10(A))}}` : F(A, 4)}`],
        ['Fat-tailed distribution:', T`${B < 1e-4 ? T`${F(B / 10 ** Math.floor(Math.log10(B)), 1)}\cdot 10^{${Math.floor(Math.log10(B))}}` : F(B, 4)}`],
        ['This is tail risk: whoever calculates with the normal distribution believes catastrophes are impossible.', null],
      ]);
    }
    upd();
  }

  function vizIns(root) {
    const f = frame(root, 'Bear it, or insure it?', 'A warehouse may burn down in a year. Compare the cost of the possibilities.');
    const p = slider(f.ctr, { label: 'Probability of fire', min: 0.001, max: 0.1, step: 0.001, value: 0.01, format: p1 }, upd);
    const L = slider(f.ctr, { label: 'Damage (million)', min: 0.5, max: 20, step: 0.5, value: 8, format: n1 }, upd);
    const l = slider(f.ctr, { label: 'Surcharge of the insurer', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const W = slider(f.ctr, { label: 'Own capital of the firm (million)', min: 5, max: 100, step: 5, value: 10, format: n0 }, upd);
    function upd() {
      const E = p.value * L.value, pr = E * (1 + l.value), bad = L.value / W.value, u = x => x > 0.01 ? Math.log(x) : -20, self = p.value * u(W.value - L.value) + (1 - p.value) * u(W.value), ce = Math.exp(self), wtp = W.value - ce, k = 85 / Math.max(pr, E, Math.min(wtp, 3 * pr), 1e-6);
      f.plot.innerHTML = bars([{ label: 'Expected damage', w: E * k, color: C1, text: n2(E) }, { label: 'Insurance premium', w: pr * k, color: C4, text: n2(pr) }, { label: 'Worth paying at most', w: Math.min(100, wtp * k), color: C3, text: bad >= 0.999 ? 'any' : n2(wtp) }]);
      f.out.innerHTML = `<span>Damage / own capital: <b>${p0(bad)}</b></span><span><b>${wtp > pr ? 'Transfer: insure it' : 'Retain: bear it yourself'}</b></span>`;
      explain(f.calc, [
        ['Expected damage in a year:', T`${P(p.value, 1)}\cdot ${F(L.value, 1)} = ${F(E, 3)}`],
        ['Premium with the surcharge of the insurer:', T`${F(E, 3)}\cdot(1 + ${P(l.value, 0)}) = ${F(pr, 3)}`],
        ['The premium is always more than the expected damage. It is worth it if the damage would shake the firm.', T`\frac{${F(L.value, 1)}}{${F(W.value, 0)}} = ${P(bad, 0)}`],
        [bad >= 0.999 ? 'The damage would bankrupt the firm, so practically any premium is acceptable.' : 'The highest acceptable premium was calculated with logarithmic utility (extra background).', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1pm/riskmgmt',
    kicker: 'CFA Level I · Portfolio Management · Reading 88',
    title: 'Introduction to Risk Management',
    lead: 'The brakes of a car are not there so that we can go slowly, but so that we can dare to go fast. It is the same with risk management: its purpose is not to eliminate risk, because without risk there is no return. Its purpose is that we take the risks we want, in the quantity we can bear, and know about them. This chapter goes from the board of directors to insurance and derivatives.',
    story: [
      ['pr-frame', '<circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/><path d="M60 8 A24 24 0 0 1 84 32 M84 32 A24 24 0 0 1 60 56 M60 56 A24 24 0 0 1 36 32 M36 32 A24 24 0 0 1 60 8" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="28 10"/>', 'Framework', 'Seven tasks in a circle'],
      ['pr-gov', '<path d="M60 8 L104 22 V32 C104 46 84 54 60 58 C36 54 16 46 16 32 V22 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M44 32 L56 42 L78 22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Governance', 'Tolerance and budget'],
      ['pr-src', '<circle cx="42" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="78" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Sources', 'Financial and non-financial'],
      ['pr-mod', '<path d="M14 32 H50 M50 32 L78 12 M50 32 H78 M50 32 L78 52" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="90" cy="12" r="7" fill="var(--hero-accent)"/><circle cx="90" cy="32" r="7" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="90" cy="52" r="7" fill="var(--hero-accent)"/>', 'Response', 'Avoid, accept, transfer, shift'],
    ],
    secs: [
      ['pr-theory', 'Theory', 'Theory: choosing risks', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Risk</b><p>Uncertainty about the outcome.</p></div>
<div><b>Risk exposure</b><p>How much are we affected by a given risk?</p></div>
<div><b>Risk governance</b><p>Decisions and supervision of the top management on risk.</p></div>
<div><b>Risk tolerance</b><p>How much and what kind of risk do we want and are able to bear?</p></div>
<div><b>Risk budget</b><p>How this is divided among activities.</p></div>
<div><b>VaR</b><p>Value at risk: a loss at least this large occurs with a given probability.</p></div>
<div><b>Tail risk</b><p>Extreme events are more likely than we think.</p></div>
<div><b>Hedge</b><p>A transaction that offsets an existing risk.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1690s ship owners, captains and wealthy merchants met in <b>Edward Lloyd’s</b> coffee house in London. If somebody wanted to insure a ship, they passed around a sheet with the details of the voyage. Whoever was willing to bear a part of the risk signed under the text, with the amount they undertook. This is where the word <i>underwriter</i> comes from. The risk of one ship was thus divided among dozens of people, and none of them was ruined if it sank. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the result cannot be controlled, the risk can</h3>
<p>No manager can order how much the market should rise this year. But they can decide how much of it to hold, what to insure, and what not to touch at all. So risk management is not the department of “no”, but the <b>choice of the best bundle of risks</b>.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Risks can be identified.</b> The most dangerous is what nobody has thought of. This is why scenario analysis is needed beside models.</p>
<p><b>2. Risks can be measured.</b> Market risk quite well, operational or political risk hardly. A rough estimate is still better than silence.</p>
<p><b>3. Risks are independent.</b> They are not. In a crisis one sets off the other.</p>
<p><b>4. The past is a guide.</b> For rare events there are hardly any data, so judgement is also needed.</p>
</div>`],
      ['pr-frame', 'Framework', 'The risk management process', T`
<div class="compare">
<div><b>What it does</b><p>1. Determines risk tolerance. 2. Identifies and measures risks. 3. Modifies and monitors them.</p></div>
<div><b>What it does NOT do</b><p>It does not want to eliminate every risk. What the firm is good at may even be <b>increased</b>.</p></div>
</div>
<ol class="steps">
<li><b>Risk governance</b><p>Processes, rules, responsibility.</p></li>
<li><b>Risk tolerance</b><p>What and how much do we undertake?</p></li>
<li><b>Identification and measurement</b><p>What threatens us, and how large is it?</p></li>
<li><b>Management and mitigation</b><p>Until we have reached the desired mix.</p></li>
<li><b>Monitoring</b><p>Has anything changed?</p></li>
<li><b>Communication</b><p>In every direction of the organization.</p></li>
<li><b>Strategic analysis</b><p>Which risks are worth their price?</p></li>
</ol>`],
      ['pr-gov', 'Governance', 'Governance, tolerance, budget', T`
<deal gov>
<p><b>Risk governance</b> comes from above: the board determines which risks are to be sought, limited or avoided, in harmony with the goals of the entire organization. A <b>risk management committee</b> brings together the departments.</p>
<h3>What does risk tolerance depend on?</h3>
<table class="t"><tr><th>Factor</th><th>Example</th></tr>
<tr><td>Expertise</td><td>an airline is good at safety, not at forecasting oil prices</td></tr>
<tr><td>Ability to react</td><td>can it switch suppliers within a week?</td></tr>
<tr><td>Financial strength</td><td>how large a loss does it survive?</td></tr>
<tr><td>Regulation</td><td>for a bank it is laid down by law</td></tr></table>
<h3>Risk budgeting</h3>
<p>Not money is divided but <b>risk</b>: the total permitted quantity goes where it brings the highest expected return.</p>
<table class="t"><tr><th>In what may it be expressed?</th><th></th></tr>
<tr><td>One number</td><td>beta, VaR, duration, volatility of the portfolio</td></tr>
<tr><td>By asset class</td><td>domestic shares, foreign bonds…</td></tr>
<tr><td>By risk factor</td><td>interest rate, share market, currency</td></tr></table>`],
      ['pr-src', 'Sources', 'Financial and non-financial risks', T`
<table class="t"><tr><th>Financial</th><th>What is it?</th></tr>
<tr><td><b>Credit risk</b></td><td>the other party does not perform</td></tr>
<tr><td><b>Liquidity risk</b></td><td>we can sell only below fair value</td></tr>
<tr><td><b>Market risk</b></td><td>change of share, commodity, currency prices and interest rates</td></tr></table>
<table class="t"><tr><th>Non-financial</th><th>What is it?</th></tr>
<tr><td><b>Operational</b></td><td>human error, faulty process, IT failure, <b>cyber attack</b></td></tr>
<tr><td><b>Solvency</b></td><td>the organization runs out of cash</td></tr>
<tr><td><b>Regulatory</b></td><td>the rules change</td></tr>
<tr><td><b>Governmental, political</b></td><td>political decision, for example a new tax</td></tr>
<tr><td><b>Legal</b></td><td>lawsuit</td></tr>
<tr><td><b>Model</b></td><td>the valuation model is wrong</td></tr>
<tr><td><b>Tail</b></td><td>extreme events are underestimated</td></tr>
<tr><td><b>Accounting</b></td><td>estimates or policies prove incorrect</td></tr></table>
<h3>Risks of individuals</h3>
<div class="compare">
<div><b>Mortality risk</b><p>To die too early. Remedy: life insurance.</p></div>
<div><b>Longevity risk</b><p>To live longer than the money lasts. Remedy: lifetime annuity.</p></div>
<div><b>Health risk</b><p>Expensive treatment. Remedy: health insurance.</p></div>
</div>
<h3>One brings the other</h3>
<deal chain>`],
      ['pr-meas', 'Measurement', 'Measuring risk', T`
<table class="t"><tr><th>Measure</th><th>For what?</th><th>Watch out</th></tr>
<tr><td>Standard deviation</td><td>one asset or a portfolio alone</td><td>misleading if the distribution is not normal</td></tr>
<tr><td>Beta</td><td>share within a well-diversified portfolio</td><td>only market risk</td></tr>
<tr><td>Duration</td><td>bonds: interest rate</td><td>for small changes</td></tr>
<tr><td>Delta, gamma, vega, rho</td><td>derivatives: price of the underlying, change of delta, volatility, interest rate</td><td></td></tr>
<tr><td>VaR</td><td>tail: lower limit of the bad cases</td><td>does not say how bad it may be</td></tr>
<tr><td>CVaR</td><td>average of the bad cases</td><td>needs more data</td></tr></table>
<viz var>
<viz tail>
<h3>When data are not enough</h3>
<div class="compare">
<div><b>Stress test</b><p>What if <b>one</b> variable changes extremely? For example interest rates rise by 3 points.</p></div>
<div><b>Scenario analysis</b><p>What if <b>several</b> things change together? For example oil price shock, weaker currency, higher interest rate.</p></div>
<div><b>Market prices</b><p>The price of insurance and derivatives tells how large others think the risk is.</p></div>
</div>
<p>For operational risk the data of many similar firms are examined. For political risk a subjective estimate remains.</p>`],
      ['pr-mod', 'Response', 'Modifying risk', T`
<table class="t"><tr><th>Response</th><th>How?</th><th>Example</th></tr>
<tr><td><b>Avoid, prevent</b></td><td>do not do it, or make sure it cannot happen</td><td>no office in a country at war; two-factor login</td></tr>
<tr><td><b>Accept</b></td><td>bear it: self-insurance, reserve, diversification</td><td>reserve for minor damage to vehicles</td></tr>
<tr><td><b>Transfer</b></td><td>another party takes it over for a fee</td><td>insurance; <b>surety bond</b> (if a contractor does not perform); <b>fidelity bond</b> (theft by an employee)</td></tr>
<tr><td><b>Shift</b></td><td>change the distribution of outcomes with derivatives</td><td>currency forward, put option on shares, covered call</td></tr></table>
<viz ins>
<div class="box key"><p><b>Which one to choose?</b> Always the comparison of costs and benefits decides. Several may be used together. The goal is not zero risk, but a profile that fits the tolerance.</p></div>
<div class="box warn"><p><b>“We are self-insured.”</b> This may be a well-considered decision, but may also mean that nobody has thought about it. The difference is whether there is a calculation and a reserve behind it.</p></div>`],
      ['pr-prac', 'In practice', 'How is it done in practice? A coffee roaster takes stock of its risks', T`
<p>“Heron Coffee” buys beans in dollars, sells in euros; revenue 40 million, own capital 9 million.</p>
<ol class="steps">
<li><b>Tolerance</b><span class="who">board</span><p>“A loss above 1.5 million in one year is not acceptable.”</p></li>
<li><b>Identification</b><span class="who">CFO</span><p>Coffee price, dollar rate, fire in the roasting plant, one supplier provides 45%, ransomware.</p></li>
<li><b>Measurement</b><p>A 20% rise in the coffee price costs 2.4 million, a 10% stronger dollar 1.1 million. Fire: 6 million, once in a hundred years.</p></li>
<li><b>Coffee price: shift</b><p>70% of the purchases of the next 9 months are fixed with futures. The remaining loss: 0.72 million.</p></li>
<li><b>Dollar: shift</b><p>Forward contracts for 60%. Remaining: 0.44 million.</p></li>
<li><b>Fire: transfer</b><p>Insurance for 78 thousand a year.</p></li>
<li><b>Supplier, ransomware: prevent</b><p>Second supplier; daily offline backup.</p></li>
<li><b>Quality of blends, brand: accept</b><p>This is what they are good at. They even spend more on it.</p></li>
<li><b>Interaction</b><p>If coffee and the dollar rise together: $0.72 + 0.44 = 1.16$ million, still within the limit. Quarterly review.</p></li>
</ol>`],
    ],
    deals: {
      gov: { w: 720, h: 165, aria: 'Risk governance', nodes: { B: { x: 105, y: 60, label: 'Board', sub: 'tolerance', kind: 'me', w: 130 }, C: { x: 360, y: 60, label: 'Risk committee', sub: 'budget, limits', kind: 'bank', w: 150 }, D: { x: 615, y: 60, label: 'Departments', sub: 'take risk', kind: 'mkt', w: 140 } }, edges: [{ from: 'B', to: 'C', label: 'goals', color: 'c1', lane: 1 }, { from: 'C', to: 'B', label: 'report', color: 'c4', lane: 1 }, { from: 'C', to: 'D', label: 'limits', color: 'c1', lane: 1 }, { from: 'D', to: 'C', label: 'exposures', color: 'c4', lane: 1 }], caption: 'From the top come goals and limits, from below information. If either is missing, the system is blind or powerless.' },
      chain: { w: 720, h: 165, aria: 'Interaction of risks', nodes: { A: { x: 80, y: 60, label: 'Market', sub: 'prices fall', kind: 'mkt', w: 110 }, B: { x: 265, y: 60, label: 'Credit', sub: 'option seller fails', kind: 'mkt', w: 120 }, C: { x: 455, y: 60, label: 'Liquidity', sub: 'forced sale', kind: 'mkt', w: 110 }, D: { x: 640, y: 60, label: 'Solvency', sub: 'out of cash', kind: 'me', w: 110 } }, edges: [{ from: 'A', to: 'B', color: 'c2' }, { from: 'B', to: 'C', color: 'c2' }, { from: 'C', to: 'D', color: 'c2' }], caption: 'We hedged the market risk with options. Prices fell, the seller owes us a lot, and goes bankrupt. We have to sell quickly to get cash. Each risk was bearable alone.' },
    },
    viz: { var: vizVar, tail: vizTail, ins: vizIns },
    qa: [
      ['What is risk management, and what is it not?', 'The process of determining the risk tolerance of the organization, identifying and measuring its risks, then modifying and monitoring them, so that actual risks correspond to the tolerance. It does not aim at minimizing or eliminating all risks, since return above the risk-free rate comes from bearing risk. The organization may increase the risks it manages well, and reduce those it does not.', ['tolerance', 'identify, measure', 'modify, monitor', 'not minimization']],
      ['What are the elements of a risk management framework?', 'Risk governance, determination of risk tolerance, identification and measurement of risks, their management and mitigation, monitoring, communication across the organization, and strategic risk analysis. Governance is the task of top management: it decides which risks are pursued, limited or avoided, and provides supervision, often through a risk management committee.', ['governance', 'tolerance', 'measurement, mitigation', 'monitoring, communication, strategy']],
      ['Classify risks into financial and non-financial ones, and show how they interact.', 'Financial risks are market, credit and liquidity risk. Non-financial ones are operational, solvency, regulatory, political, legal, model, tail and accounting risk. They interact: if a market falls, the counterparty of a hedge may owe us so much that credit risk appears; its default forces us to sell assets, which causes liquidity losses, and these may threaten solvency. Interactions are strongest in a crisis.', ['market, credit, liquidity', 'operational, solvency…', 'chain example', 'stronger in a crisis']],
      ['Interpret VaR and CVaR.', 'A one-month 5% VaR of 2 million means that a loss of at least 2 million is expected with 5% probability in a month. It is not the maximum loss. CVaR is the average loss in those cases when the loss exceeds the VaR. VaR depends strongly on the assumed distribution and inputs, so it should be used together with other measures, stress tests and scenario analysis.', ['minimum loss in the worst cases', 'not the maximum', 'average beyond VaR', 'model dependent']],
      ['Name the four ways of modifying risk with examples.', 'Avoidance or prevention: not entering a market, or strengthening data security. Acceptance: self-insurance with a reserve, or diversification. Transfer: insurance, surety bond, fidelity bond, where another party takes over the risk for a fee. Shifting: changing the distribution of outcomes with derivatives, such as buying puts or selling currency forwards. The choice depends on costs, benefits and risk tolerance.', ['avoid', 'accept', 'transfer', 'shift']],
      ['What is the difference between risk budgeting and risk tolerance?', 'Risk tolerance tells how much and what kind of risk the organization is willing and able to bear altogether. Risk budgeting divides this quantity among assets, departments or risk factors, so that it is spent where it brings the most return. The budget may be a single measure, such as beta or VaR, or may be broken down by asset class or factor.', ['total quantity', 'allocation', 'highest expected return', 'metrics']],
    ],
    probs: [
      ['Calculating VaR', 'Portfolio of 50 million, expected yearly return 6%, volatility 14%. How much is the 5% yearly VaR with a normal distribution (z = −1.645)? What does it mean?', [
        ['Critical return', T`$$6\% - 1.645\cdot 14\% = -17.03\%$$`],
        ['VaR', T`$$17.03\%\cdot 50 = 8.5\ \text{million}$$`],
        ['Meaning', 'With 5% probability the loss in a year is at least 8.5 million.']]],
      ['CVaR from data', 'The worst 5 of 100 monthly results (million): −9, −6, −5, −4, −3. How much are the 5% VaR and the CVaR?', [
        ['VaR', T`$3$ million: in five of a hundred months the loss was at least this large.`],
        ['CVaR', T`$$\frac{9 + 6 + 5 + 4 + 3}{5} = 5.4\ \text{million}$$`]]],
      ['Insurance or reserve?', 'A firm with 200 vans has 24 accidents a year, average damage 2,500 euros. Comprehensive insurance would cost 85,000 euros. What would you recommend?', [
        ['Expected damage', T`$$24\cdot 2{,}500 = 60{,}000$$`],
        ['Surcharge', T`$$85{,}000 - 60{,}000 = 25{,}000$$`],
        ['Recommendation', 'Bear it, with a reserve: there are many small, independent losses, the yearly total is predictable, and none of them threatens the firm. Liability insurance for a serious accident, on the other hand, is needed.']]],
      ['Risk budget', 'Permitted volatility: 10%. Shares 16%, bonds 6%, correlation 0. What weight of shares uses up the budget exactly, if the rest is in bonds?', [
        ['Condition', T`$$(16w)^2 + (6(1 - w))^2 = 100$$`],
        ['Rearranged', T`$$292w^2 - 72w - 64 = 0$$`],
        ['Solution', T`$$w = \frac{72 + \sqrt{72^2 + 4\cdot 292\cdot 64}}{584} = 60.7\%$$`],
        ['Check', T`$$\sqrt{(9.71)^2 + (2.36)^2} = 10.0\%$$`]]],
    ],
    mcq: [
      ['The aim of risk management is to:', ['eliminate all risk', 'align the risks taken with risk tolerance', 'maximize risk'], 1, 'Certain risks may even be increased.'],
      ['Risk governance is the task of:', ['top management', 'the traders', 'the external auditor'], 0, 'It determines tolerance and supervision.'],
      ['Which one is a financial risk?', ['Model risk', 'Liquidity risk', 'Legal risk'], 1, 'Beside market and credit risk.'],
      ['A cyber attack belongs to:', ['operational risk', 'market risk', 'accounting risk'], 0, 'A disruption of internal systems.'],
      ['Longevity risk is reduced by:', ['life insurance', 'a lifetime annuity', 'a put option'], 1, 'It pays as long as we live.'],
      ['The 5% daily VaR is 1 million. This means:', ['the loss is at most 1 million', 'the loss is at least 1 million on 5% of days', 'the average loss is 1 million'], 1, 'It is a lower limit of the bad days.'],
      ['CVaR compared with VaR of the same probability is:', ['larger', 'smaller', 'the same'], 0, 'The average of the losses beyond it.'],
      ['Vega measures sensitivity to:', ['volatility', 'the risk-free rate', 'the price of the underlying'], 0, 'Rho to the interest rate, delta to the price.'],
      ['Examining a simultaneous change of several variables:', ['stress test', 'scenario analysis', 'duration'], 1, 'A stress test changes one variable.'],
      ['Buying insurance is:', ['risk transfer', 'risk shifting', 'risk avoidance'], 0, 'Another party takes it over.'],
      ['Buying put options on the shares we hold is:', ['risk transfer', 'risk shifting', 'self-insurance'], 1, 'The distribution of outcomes changes through derivatives.'],
      ['Theft committed by an employee is covered by:', ['a surety bond', 'a fidelity bond', 'an annuity'], 1, 'A surety bond covers non-performance of a contract.'],
    ],
    sum: {
      formulas: [
        ['VaR, normal distribution', T`$-(\mu + z_\alpha\sigma)\cdot V$`, T`$z_{5\%} = -1.645$, $z_{1\%} = -2.326$`],
        ['CVaR', T`average loss beyond the VaR`, ''],
        ['expected damage', T`$p\cdot L$`, 'the premium is above this'],
      ],
      mistakes: [['Interpreting VaR as the maximum loss.', 'It is the minimum of the worst cases.'], ['Mixing up transfer and shift.', 'Transfer: insurance. Shift: derivatives.'], ['Taking solvency risk for a financial risk.', 'In this classification it is non-financial.'], ['Mixing up stress test and scenario analysis.', 'One variable, or several.'], ['Treating risks as independent.', 'In a crisis they strengthen each other.']],
      terms: [['risk governance', 'direction and supervision from above'], ['risk budgeting', 'allocating the permitted risk'], ['tail risk', 'underestimated extremes'], ['surety bond', 'guarantee for performance of a contract'], ['fidelity bond', 'cover for employee theft'], ['self-insurance', 'bearing the risk ourselves'], ['CVaR', 'conditional value at risk']],
      goals: [['Definition and framework', '<a href="#pr-frame">Part 1</a>, T1, T2'], ['Governance, tolerance, budgeting', '<a href="#pr-gov">Part 2</a>, T6, P4'], ['Financial and non-financial risks', '<a href="#pr-src">Part 3</a>, T3'], ['Measuring and modifying risk', '<a href="#pr-meas">Part 4</a>, <a href="#pr-mod">Part 5</a>, T4, T5, P1–P3']],
      note: '<b>Which year is your exam?</b> The Portfolio Management readings are the same in 2026 and 2027.',
    },
    defs: { mu: ['Expected return', ''], s: ['Volatility', ''], z: ['Critical value', 'Number of standard deviations belonging to the given probability.'], V: ['Value of the portfolio', ''], p: ['Probability of the event', ''], L: ['Size of the damage', ''], w: ['Weight of shares', ''] },
    symbols: [[/\\mu/, 'mu'], [/\\sigma/, 's'], [/z_\\alpha/, 'z'], [/(?<![A-Za-z\\])V(?![A-Za-z])/, 'V'], [/(?<![A-Za-z\\])L(?![A-Za-z])/, 'L']],
    terms: [['counterparty', 'The other party to a contract.'], ['ransomware', 'Malicious program that locks data and demands money.'], ['covered call', 'Holding a share and selling a call option on it.'], ['annuity', 'Regular payment for a period or for life.'], ['futures', 'Standard exchange-traded forward contracts.'], ['reinsurance', 'Insurance of insurers.']],
  });
})();
