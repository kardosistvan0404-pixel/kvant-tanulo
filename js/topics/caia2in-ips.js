/* CAIA Level II · Institutional Investors · Asset Owners and Investment Policies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, normCdf, normInv, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));

  const vizWho = root => caseLab(root, 'Whose money is it?', '', [
    ['It must support a hospital for ever, and gets no tax money.', 0, '', 'Perpetual, spending every year: endowment.'],
    ['Its obligations are promised pensions, their duration is 14 years.', 1, '', 'Defined benefit fund: liabilities decide.'],
    ['It collects a part of oil revenue, and foreign shares may be bought only.', 2, '', 'Saving of natural wealth: sovereign fund.'],
    ['Three generations, a chalet, a vineyard and an operating company.', 3, '', 'Family office: goals, taxes, assets for enjoyment.'],
    ['Members choose from 14 funds and bear the risk themselves.', 1, '', 'Defined contribution scheme: also a pension, with different risk bearers.'],
    ['By law it has to distribute at least 5% of its assets each year.', 0, '', 'American grant-making foundation.'],
  ], ['Endowment, foundation', 'Pension fund', 'Sovereign wealth fund', 'Family office']);

  function vizBlock(root) {
    const f = frame(root, 'Building blocks of the expected return', 'Real riskless rate + expected inflation + risk premium.');
    const r = slider(f.ctr, { label: 'Real short-term rate', min: -0.02, max: 0.03, step: 0.0025, value: 0.005, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Expected inflation', min: 0, max: 0.08, step: 0.0025, value: 0.0225, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Equity premium', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Spending target of the owner', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    function upd() {
      const A = [['Cash', 0], ['Government bonds', 0.012], ['Corporate bonds', 0.022], ['Global equities', e.value], ['Private equity', e.value * 1.3 + 0.015]], b = r.value + i.value, tg = s.value + i.value;
      f.plot.innerHTML = bars(A.map(([n, x], k) => ({ label: n, off: 0, w: Math.min(100, Math.max(0, (b + x) * 480)), color: [MUTED, C3, C5, C1, C4][k], text: p1(b + x) })).concat([{ label: 'Needed by the owner', off: 0, w: Math.min(100, tg * 480), color: C2, text: p1(tg) }]));
      const w = e.value > 0.012 ? (tg - b - 0.012) / (e.value - 0.012) : NaN;
      f.out.innerHTML = `<span>Weight of equities needed (with government bonds): <b>${isFinite(w) ? (w > 1 ? 'more than 100%' : p0(Math.max(0, w))) : '–'}</b></span>`;
      explain(f.calc, [
        ['Equities:', T`${br(r.value, 2)} + ${P(i.value, 2)} + ${P(e.value, 2)} = ${P(b + e.value, 2)}`],
        ['Needed to preserve purchasing power:', T`${P(s.value, 2)} + ${P(i.value, 2)} = ${P(tg, 2)}`],
        ['Higher inflation raises both the expected return and the need: what counts is the real return. The premium cannot be negotiated; the spending can.', null],
      ]);
    }
    upd();
  }

  function vizNeed(root) {
    const f = frame(root, 'How large must an allocation be to matter?', 'Fund of 2 billion. New asset class; own team or none.');
    const w = slider(f.ctr, { label: 'Allocation', min: 0.005, max: 0.4, step: 0.005, value: 0.03, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Expected advantage over what it replaces', min: 0, max: 0.06, step: 0.0025, value: 0.02, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Yearly cost of a team (million)', min: 0, max: 10, step: 0.5, value: 2.5, format: n1 }, upd);
    const k = slider(f.ctr, { label: 'Best managers’ capacity for us (million)', min: 20, max: 800, step: 20, value: 200, format: n0 }, upd);
    function upd() {
      const net = x => { const M = 2000 * x, good = Math.min(M, k.value), rest = M - good; return good * a.value + rest * (a.value - 0.03) - c.value; }, X = linspace(0.005, 0.4, 80), Y = X.map(x => [x, net(x) / 2000]), v = net(w.value), be = a.value > 0 ? c.value / a.value / 2000 : Infinity;
      draw(f.plot, { height: 190, x: { domain: [0, 0.4], label: 'Allocation', format: p0 }, y: { domain: [Math.min(-0.001, ...Y.map(d => d[1])) * 1.1, Math.max(0.001, ...Y.map(d => d[1])) * 1.2], label: 'Effect on the total return', format: p1 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [[w.value, v / 2000]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Net gain: <b>${n1(v)} million</b> = ${h2(v / 2000)}</span><span>Break-even allocation: <b>${isFinite(be) && be * 2000 <= k.value ? p1(be) : '–'}</b></span>`;
      const M = 2000 * w.value, g = Math.min(M, k.value);
      explain(f.calc, [
        ['Amount with good managers and beyond:', T`${F(g, 0)} + ${F(M - g, 0)}\ \text{million}`],
        ['Gain less the cost of the team (beyond capacity the advantage is 3 points smaller):', T`${F(g, 0)}\cdot ${P(a.value, 2)} ${M > g ? T`+ ${F(M - g, 0)}\cdot ${br(a.value - 0.03, 2)}` : ''} - ${F(c.value, 1)} = ${F(v, 1)}`],
        ['Too little: it does not pay for a team and does not move the needle. Too much: the money no longer fits with the best managers. Hence floors and caps.', null],
      ]);
    }
    upd();
  }

  function vizHor(root) {
    const f = frame(root, 'Does time make risk smaller?', 'Lognormal model; the target is measured over the entire horizon.');
    const m = slider(f.ctr, { label: 'Expected yearly return (log)', min: 0, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.02, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly return needed', min: 0, max: 0.09, step: 0.005, value: 0.04, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Horizon (years)', min: 1, max: 40, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const sf = t => normCdf((g.value - m.value) * Math.sqrt(t) / s.value), w5 = t => Math.exp((m.value - g.value) * t + normInv(0.05) * s.value * Math.sqrt(t)) - 1, X = linspace(1, 40, 80), Z = X.map(t => [t, w5(t)]);
      draw(f.plot, { height: 210, x: { domain: [1, 40], label: 'Years', format: n0 }, y: { domain: [Math.min(-0.2, ...Z.map(d => d[1])) * 1.05, 1], label: '', format: p0 }, legend: [{ label: 'probability of missing the target', color: C1 }, { label: 'shortfall in the worst 5%', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(t => [t, sf(t)]), color: C1, width: 3 }, { type: 'line', data: Z.filter(d => d[1] <= 1), color: C2, width: 3 }, { type: 'points', data: [[h.value, sf(h.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Probability of missing: <b>${p0(sf(h.value))}</b></span><span>Wealth relative to the target in the worst 5%: <b>${h0(w5(h.value))}</b></span>`;
      explain(f.calc, [
        ['Standardised distance:', T`\frac{(${P(g.value, 1)} - ${P(m.value, 1)})\sqrt{${h.value}}}{${P(s.value, 0)}} = ${F((g.value - m.value) * Math.sqrt(h.value) / s.value, 2)}`],
        ['Probability:', T`N(${F((g.value - m.value) * Math.sqrt(h.value) / s.value, 2)}) = ${P(sf(h.value), 1)}`],
        ['The probability of missing falls with time, but if we do miss it, the gap is larger for many years. A long horizon helps, but it is no guarantee, and only if the owner does not need to sell in the meantime.', null],
      ]);
    }
    upd();
  }

  const vizCon = root => caseLab(root, 'Objective or constraint?', 'And if a constraint: whose?', [
    ['“4.5% spending above inflation with at most 11% volatility.”', 0, '', 'Return together with risk: objective.'],
    ['“25 million must be available for a new building in spring.”', 1, '', 'Internal: liquidity.'],
    ['“No tobacco.”', 1, '', 'Internal: values.'],
    ['“By law at most 30% in illiquid assets.”', 2, '', 'External: regulation.'],
    ['“As a tax-exempt fund we do not need municipal bonds.”', 2, '', 'External: tax status.'],
    ['“The heirs take over in 15 years.”', 1, '', 'Internal: time horizon.'],
  ], ['Objective', 'Internal constraint', 'External constraint']);

  function vizReb(root) {
    const f = frame(root, 'Out of the permitted range?', 'Target 50 / 25 / 25 with ranges. What happens after a bad year?');
    const e = slider(f.ctr, { label: 'Return of equities', min: -0.5, max: 0.4, step: 0.01, value: -0.3, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Return of bonds', min: -0.2, max: 0.2, step: 0.01, value: 0.04, format: h0 }, upd);
    const p = slider(f.ctr, { label: 'Reported return of private assets', min: -0.4, max: 0.4, step: 0.01, value: -0.05, format: h0 }, upd);
    const s = slider(f.ctr, { label: 'Spending (from bonds)', min: 0, max: 0.08, step: 0.005, value: 0.045, format: p1 }, upd);
    function upd() {
      const v = [50 * (1 + e.value), 25 * (1 + b.value) - 100 * s.value, 25 * (1 + p.value)], t = v.reduce((x, y) => x + y, 0), w = v.map(x => x / t), T0 = [0.5, 0.25, 0.25], R = [[0.4, 0.6], [0.18, 0.35], [0.15, 0.3]], N = ['Equities', 'Bonds', 'Private assets'];
      f.plot.innerHTML = table(['Class', 'Target', 'Range', 'Now', 'State', 'Trade to target'], N.map((n, i) => { const d = T0[i] * t - v[i]; return [n, p0(T0[i]), p0(R[i][0]) + '–' + p0(R[i][1]), p1(w[i]), w[i] < R[i][0] ? 'below' : w[i] > R[i][1] ? 'above' : 'in range', i === 2 ? 'not possible' : s1(d)]; }), w.map((x, i) => x < R[i][0] || x > R[i][1] ? i : -1).filter(i => i >= 0));
      f.out.innerHTML = `<span>Value of the fund: <b>100 → ${n1(t)}</b></span>`;
      explain(f.calc, [
        ['Weight of private assets:', T`\frac{${F(v[2], 2)}}{${F(t, 2)}} = ${P(w[2], 1)}`],
        ['Although private assets lost value too, their share grew, because listed ones fell faster and spending came out of liquid ones: the denominator effect.', null],
        ['A good policy says beforehand who may do what: within the range staff, outside it the committee, and what happens if the class cannot be sold.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2in/ips', level: 'C2',
    kicker: 'CAIA Level II · Institutional Investors',
    title: 'Asset Owners and Investment Policies',
    lead: 'The same portfolio is prudent for one owner and reckless for another. So the first question is not what to buy but whose money it is: how long, for what, with what obligations. The answers are written into a document that helps precisely when everybody would like to do something else.',
    tex: T`E[R] = \htmlClass{c-beta}{\text{real rate} + \text{inflation}} + \htmlClass{c-prem}{\text{risk premium}}`,
    legend: [['c-beta', 'the same for all assets'], ['c-prem', 'reward for the asset’s risk']],
    story: [
      ['ip-own', '<path d="M12 24 L36 10 L60 24 V54 H12 Z" fill="currentColor"/><circle cx="90" cy="20" r="10" fill="var(--hero-accent)"/><path d="M72 56 Q72 36 90 36 Q108 36 108 56 Z" fill="var(--hero-accent)"/>', 'Asset owners', 'Four families'],
      ['ip-saa', '<circle cx="60" cy="32" r="25" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 32 V7 A25 25 0 0 1 82 44 Z" fill="var(--hero-accent)"/>', 'Strategic allocation', 'Premiums, floors, caps'],
      ['ip-con', '<path d="M14 54 V12 H106 V54" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="38" r="12" fill="var(--hero-accent)"/>', 'Constraints', 'Internal and external'],
      ['ip-doc', '<rect x="34" y="6" width="52" height="52" fill="none" stroke="currentColor" stroke-width="4"/><path d="M44 20 H76 M44 32 H76" stroke="currentColor" stroke-width="4"/><path d="M44 46 Q54 38 60 46 T78 44" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Policy statement', 'The written rule'],
    ],
    secs: [
      ['ip-theory', 'Theory', 'Theory: why does the owner come first?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Asset owner</b><p>The one in whose interest money is invested.</p></div>
<div><b>Beneficiary</b><p>Person receiving the money: student, pensioner, citizen.</p></div>
<div><b>Plan sponsor</b><p>Employer who sets up and finances a pension scheme.</p></div>
<div><b>Objective</b><p>What distinguishes the better solution from the worse.</p></div>
<div><b>Constraint</b><p>Condition every solution must meet.</p></div>
<div><b>Investment policy statement (IPS)</b><p>Document with goals, roles, limits.</p></div>
<div><b>Fiduciary</b><p>Person bound to act in the interest of others.</p></div>
<div><b>Outsourced CIO</b><p>External firm taking investment decisions for the owner.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1830 a court in Boston had to decide whether a trustee was liable for losses on shares. Judge Samuel Putnam did not say which investments were allowed, but how one should behave: as “men of prudence, discretion and intelligence manage their own affairs”. The “prudent man” rule judges the process, not the result. The investment policy statement is its descendant: if the reasoning was written down beforehand, a bad year is a bad year, and not negligence. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: return target and risk target belong together</h3>
<p>“25% a year” is not an objective but a wish. An objective contains risk: <i>the highest return at a volatility of at most 11%</i>, or <i>inflation + 4.5% with a loss of over 20% in no more than one year in twenty</i>. What makes the owner special enters as a constraint, and it is worth calculating what each constraint costs.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Long-term relationships persist.</b> Strategic allocation uses the past where economic reasoning also supports it.</p>
<p><b>2. The horizon is really long.</b> Only as long as the board, the donors or the government do not lose patience.</p>
<p><b>3. The owner knows their own tolerance for risk.</b> Most find out in a crisis; it is better to test it earlier on examples in money.</p>
<p><b>4. Those involved act in the owner’s interest.</b> Roles, limits and reports exist because this cannot be taken for granted.</p>
</div>`],
      ['ip-own', 'Asset owners', 'Four families of asset owners', T`
<table class="t"><tr><th></th><th>Endowment, foundation</th><th>Pension fund</th><th>Sovereign wealth fund</th><th>Family office</th></tr>
<tr><td>Goal</td><td>support an institution or cause</td><td>pay pensions</td><td>saving for later generations, stabilisation</td><td>needs and wishes of a family</td></tr>
<tr><td>Horizon</td><td>often perpetual; some foundations close by a deadline</td><td>duration of liabilities, open or closed scheme</td><td>very long, or short for stabilisation</td><td>several generations</td></tr>
<tr><td>Outflow</td><td>4–5% spending</td><td>pensions, less contributions</td><td>varies, sometimes none</td><td>personal expenditure, taxes</td></tr>
<tr><td>Special feature</td><td>donations, tax exemption</td><td>measured against liabilities, regulated</td><td>politics; mostly foreign assets</td><td>taxes, lifestyle assets, inheritance</td></tr></table>
<viz who>
<p><b>Four kinds of pension arrangement:</b> national funds (basic income of citizens); private <b>defined benefit</b> (the employer promises the pension and bears the risk); private <b>defined contribution</b> (the employer pays in, the employee bears the investment risk); <b>individually managed accounts</b> (the employee decides everything). The following four chapters deal with each owner in detail.</p>`],
      ['ip-saa', 'Strategic allocation', 'Strategic asset allocation', T`
<div class="fcard"><span class="flabel">Expected return of an asset class</span>$$E[R] = \text{real riskless rate} + \text{expected inflation} + \text{risk premium}$$</div>
<viz block>
<p>The real rate tends to be somewhat below the growth of the economy (population + productivity). Inflation is far less stable. The premium must be justified: <i>who pays it, and why?</i></p>
<h3>Why is it difficult with alternatives?</h3>
<ol><li>Short history.</li><li>Much of the return is alpha, which competition and new capital use up.</li><li>The industry keeps changing: new classes will appear whose place we cannot yet know.</li></ol>
<h3>Floors and caps</h3>
<p>If optimisation is not reliable, institutions set limits: typically 5–10% for one class, over 30% for the experienced.</p>
<viz need>`],
      ['ip-con', 'Constraints', 'Objectives and constraints', T`
<viz con>
<table class="t"><tr><th>Internal</th><th>External</th></tr>
<tr><td><b>Liquidity:</b> expected payments, minimum cash, maximum in illiquid assets</td><td><b>Tax status:</b> a tax-exempt owner does not need tax-exempt bonds; a taxable one watches the timing of gains</td></tr>
<tr><td><b>Time horizon:</b> a short one permits less risk</td><td><b>Regulation:</b> ERISA in the US, pension supervision elsewhere: concentration, permitted classes</td></tr>
<tr><td><b>Sectors, countries:</b> values, avoiding the owner’s own risk (oil country: no oil)</td><td></td></tr></table>
<viz hor>
<p><b>Advice:</b> show the owner the portfolio also without the constraint. “This rule costs 0.3% a year” is a better basis for a decision than “this is how it has always been”.</p>`],
      ['ip-doc', 'Policy statement', 'The investment policy statement', T`
<table class="t"><tr><th>Chapter</th><th>Content</th></tr>
<tr><td>1. Introduction, scope, purpose</td><td>who the owner is, mission; which assets it covers; fiduciary standard; review</td></tr>
<tr><td>2. Governance</td><td>board (approves), investment committee (oversees), staff (executes), adviser or outsourced CIO, custodian</td></tr>
<tr><td>3. Objectives</td><td>realistic, consistent with the mission; for each pool of assets separately</td></tr>
<tr><td>4. Time horizon</td><td>evaluation over a full cycle, e.g. rolling 5–10 years</td></tr>
<tr><td>5. Risk tolerance</td><td>volatility, permanent loss, liquidity, falling short of the goal</td></tr>
<tr><td>6. Spending policy</td><td>e.g. 4.5% of the average value of three years</td></tr>
<tr><td>7. Asset allocation, rebalancing</td><td>targets, ranges, benchmarks; who may do what</td></tr>
<tr><td>8. Managers</td><td>criteria for selection and retention; rigid numerical triggers are better avoided, as they force sales at the bottom</td></tr>
<tr><td>9. Strategic guidelines, reporting</td><td>role of each class (growth, income, diversification, inflation protection), frequency of reports</td></tr></table>
<viz reb>
<p><b>Six benefits:</b> clear long-term goals and procedures; a common understanding of risk; measurement against goals; quick introduction of new members; attention remains on strategic matters; a guide for the fiduciaries throughout the market cycle.</p>
<p>Length: from 2 to over 50 pages. For private clients: <a href="#/cfa3pc/wealth">Private Wealth Management (CFA)</a>; for institutions: <a href="#/cfa3pc/institutional">Institutional Investors (CFA)</a>.</p>`],
      ['ip-prac', 'In practice', 'How is it done in practice? First policy statement of a museum', T`
<ol class="steps">
<li><b>The gift</b><span class="who">museum</span><p>A bequest of 80 million; so far there has been only a bank account.</p></li>
<li><b>Interviews</b><span class="who">adviser</span><p>Seven trustees, the same ten questions. “What loss would make you want to sell?”: answers between 8% and 35%.</p></li>
<li><b>Numbers in money</b><p>“In 2008 this portfolio would have lost 24 million. The roof still has to be repaired.” After this they agree on 20%.</p></li>
<li><b>Objective</b><p>Inflation + 4% after fees, rolling seven years; volatility of at most 11%.</p></li>
<li><b>Constraints</b><p>6 million liquid for the roof; at most 20% illiquid; no works of art as investment.</p></li>
<li><b>Allocation with ranges</b><p>50 (42–58) equities, 25 (18–32) bonds and cash, 25 (12–28) alternatives, of which 15 illiquid at most in the first five years.</p></li>
<li><b>Roles</b><p>Board: approval; committee of four: managers; outsourced CIO: execution within the ranges, monthly report.</p></li>
<li><b>First test</b><p>Shares fall by 22% after 14 months. Two trustees would sell. The chair reads page 6 aloud; they rebalance.</p></li>
</ol>`],
    ],
    viz: { who: vizWho, block: vizBlock, need: vizNeed, con: vizCon, hor: vizHor, reb: vizReb },
    qa: [
      ['Explain the difference between an objective and a constraint with an example of each.', 'An objective ranks solutions: the highest expected return at a given risk. A constraint must be met by all solutions: for instance at least 10% in assets that can be sold within a month. An objective has to be stated with risk; a return target in itself is not an objective.', ['ranking', 'condition', 'risk included']],
      ['Why do institutions place floors and caps on allocations to alternatives instead of relying on optimisation?', 'Inputs are uncertain: short histories, uncertain alpha, unknown correlations. Below a certain size an allocation does not support a team and has no noticeable effect; above it there are not enough good managers and liquidity is endangered. Limits express these considerations simply.', ['uncertain inputs', 'floor: team, effect', 'cap: capacity, liquidity']],
      ['Name four benefits of an investment policy statement.', 'It fixes long-term goals and procedures; expresses the tolerance for risk; provides a measure for results; helps new members; keeps attention on strategic questions; and guides fiduciaries through market cycles, especially by preventing panic decisions.', ['goals, procedures', 'risk', 'measurement', 'discipline']],
      ['Compare the time horizon of a perpetual endowment and of a closed defined benefit plan.', 'The endowment intends to exist for ever, so it can bear fluctuation and illiquidity, limited by yearly spending. The closed plan’s horizon is given by the duration of its liabilities and shortens each year; as funding improves it moves from growth to matching.', ['perpetual', 'duration of liabilities', 'shortening']],
      ['Why are strict quantitative triggers for dismissing managers discouraged?', 'They force action after poor results, often at the bottom of a cycle, and lead to buying recent winners. General criteria, such as changes of team, style, ownership or size, and results over several periods, allow judgement; the reasons should be recorded.', ['sale at the bottom', 'chasing performance', 'judgement with criteria']],
    ],
    probs: [
      ['Return needed (3 points)', 'A foundation spends 4.5%, expects 2.5% inflation, and pays 0.6% in fees. Real riskless rate 0.5%, bond premium 1%, equity premium 5%. What equity weight is needed?', [
        ['Need', T`$$4.5 + 2.5 + 0.6 = 7.6\%$$`],
        ['Expected returns', T`$$\text{bonds } 4\%;\ \text{equities } 8\%$$`],
        ['Weight', T`$$\frac{7.6 - 4}{8 - 4} = 90\%$$`],
        ['Conclusion', 'So high a weight is hardly compatible with moderate risk: spending or fees should be reviewed.']]],
      ['Critical size (3 points)', 'Assets 1.2 billion. A private debt team costs 1.8 million a year; expected advantage 1.5%. Minimum allocation? What does an allocation of 2% achieve?', [
        ['Minimum', T`$$1.8/0.015 = 120\ \text{million} = 10\%$$`],
        ['2%', T`$$24\cdot 1.5\% - 1.8 = -1.44\ \text{million}$$`],
        ['Alternative', 'For a small allocation a fund of funds or an external adviser.']]],
      ['Range (4 points)', 'Value 200: equities 110, bonds 50, private assets 40. Ranges: 45–60%, 20–30%, 10–20%. Equities fall by 40%, bonds rise by 5%, private assets are reported unchanged; 9 is spent from bonds. New weights? Which is out of its range?', [
        ['Values', T`$$66;\ 43.5;\ 40;\quad \text{total } 149.5$$`],
        ['Weights', T`$$44.1\%;\ 29.1\%;\ 26.8\%$$`],
        ['Out', 'Equities just below, private assets well above.'],
        ['Action', 'Buy equities from bonds; for private assets report to the committee, suspend new commitments.']]],
      ['Horizon (3 points)', 'Expected log return 5.5%, volatility 11%, target 4%. Probability of falling short in 1 and in 16 years? (N(−0.136) = 0.446; N(−0.545) = 0.293)', [
        ['1 year', T`$$\frac{4 - 5.5}{11} = -0.136\ \to\ 45\%$$`],
        ['16 years', T`$$-0.136\cdot 4 = -0.545\ \to\ 29\%$$`],
        ['Meaning', 'Even after 16 years nearly one chance in three.']]],
      ['Recommend (3 points)', 'A family office’s statement reads: “Goal: as high a return as possible with no loss. Horizon: long. Private equity: as opportunities arise.” Recommend three corrections.', [
        ['Objective', 'Return together with an accepted risk, in figures and after inflation.'],
        ['Liquidity and horizon', 'Expenditure, taxes and dates by pools of assets.'],
        ['Allocation', 'Target and range for private equity, with commitments, and who decides.']]],
    ],
    vignette: '<p><b>Case.</b> The Brannock Library Foundation (150 million) plans to operate for ever. Spending: 5% of assets; inflation 2%; fees 0.5%. Assumptions: real riskless rate 0.5%, premium of equities 5%, of bonds 1%. Chair Odette Falk wants to write into the policy: “Our objective is a return of 10%.”</p><p>Treasurer Milo Havertz suggests: “Any manager who lags behind the benchmark by 3% in a year must be dismissed automatically.” At present 24 million is in private assets (range 10–20%); after a market fall the total is 115 million, while private assets are still reported at 24 million. A new wing costing 12 million will be built next year.</p>',
    mcq: [
      ['Return needed to preserve purchasing power:', ['7.5%', '5.0%', '7.0%', '10.0%'], 0, '5 + 2 + 0.5.'],
      ['Expected return of equities:', ['7.5%', '5.0%', '5.5%', '7.0%'], 0, '0.5 + 2 + 5.'],
      ['The equity weight needed to reach the target is thus:', ['100%', '60%', '75%', '50%'], 0, 'The need equals the expected return of equities.'],
      ['The best conclusion:', ['spending of 5% is not consistent with a balanced portfolio', 'fees do not matter', 'inflation should be ignored', 'only bonds should be held'], 0, 'Required are 5% + 0.5% real, but a 60/40 portfolio is expected to bring only 0.5% + 0.6 · 5% + 0.4 · 1% = 3.9% real.'],
      ['The main fault of Falk’s sentence:', ['it does not mention risk', 'the number is too low', 'it is too long', 'it gives a horizon'], 0, 'Without a limit for risk, any gamble would be permitted that promises 10%. Return and risk belong together.'],
      ['Weight of private assets after the fall:', ['20.9%: above the range', '16.0%: in the range', '24.0%: above the range', '12.0%: in the range'], 0, '24 / 115.'],
      ['The phenomenon is called:', ['denominator effect', 'survivorship bias', 'moral hazard', 'spending rule'], 0, 'Private assets did not grow, the total shrank: 24/115 = 21%. The range is exceeded without anything having been bought.'],
      ['The new wing is a:', ['liquidity constraint (internal)', 'tax constraint', 'regulatory constraint', 'risk objective'], 0, 'The money is needed on a known date. This arises from the foundation’s own plans, not from law.'],
      ['Havertz’s rule is problematic, because it:', ['forces dismissal at bad times and chases past results', 'is too lenient', 'violates tax law', 'needs no benchmark'], 0, 'Three points in a year often happen by chance. Managers would be dismissed at the low point and replaced by the winners of the past.'],
      ['Who approves the policy statement, as a rule?', ['the board', 'the custodian', 'the fund manager', 'the internal analyst'], 0, 'The board bears responsibility. Staff and managers prepare or implement, but should not set the limits for themselves.'],
      ['Which owner’s allocation is determined mainly by promised payments?', ['a defined benefit pension fund', 'a perpetual endowment', 'a savings type sovereign fund', 'a family office'], 0, 'It owes pensions of known size and dates. The others have more freedom in their spending.'],
      ['An American grant-making foundation differs from a university endowment as:', ['it is subject to a minimum distribution by law', 'it has no beneficiaries', 'it may not hold shares', 'it is always perpetual'], 0, 'In the USA private foundations must distribute about 5% a year. A university may decide for itself.'],
    ],
    sum: {
      formulas: [['expected return', 'real rate + inflation + premium', ''], ['return needed', 'spending + inflation + fees', 'to keep purchasing power'], ['critical size', 'cost of the team / advantage', ''], ['probability of missing', T`$N\left(\frac{(g-\mu)\sqrt T}{\sigma}\right)$`, '']],
      mistakes: [['Return target = objective.', 'Only together with risk.'], ['Long horizon = no risk.', 'The size of a shortfall may even grow.'], ['The same policy for every pool of money.', 'Each pool has its own purpose.'], ['Rebalancing when we feel like it.', 'Ranges and roles beforehand.']],
      terms: [['ERISA', 'American law on private pensions'], ['UPMIFA', 'American rules for charitable institutions’ assets'], ['custodian', 'holder and registrar of assets'], ['closed / frozen plan', 'no new members / no new claims'], ['purchasing power', 'value after inflation'], ['corpus', 'principal of an endowment']],
      goals: [['Asset owners', '<a href="#ip-own">Part 1</a>, T4'], ['Strategic allocation', '<a href="#ip-saa">Part 2</a>, T2, P1–P2'], ['Constraints', '<a href="#ip-con">Part 3</a>, T1, P4'], ['Policy statement', '<a href="#ip-doc">Part 4</a>, T3, T5, P3, P5']],
      note: 'Previous: <a href="#/caia2mod/bl">Black–Litterman</a>. Next: <a href="#/caia2in/endowment">Foundations and the Endowment Model</a>.',
    },
    defs: { R: ['Return', ''], g: ['Return needed', ''], m: ['Expected return', ''], T: ['Horizon', ''], s: ['Volatility', ''], N: ['Cumulative normal distribution', ''] },
    symbols: [['R', 'R'], ['g', 'g'], [T`\mu`, 'm'], ['T', 'T'], [T`\sigma`, 's'], ['N', 'N']],
    terms: [['custodian', 'Institution that holds and registers the assets.'], ['fiduciaries', 'People bound to act in the interest of others.'], ['denominator effect', 'The share of slowly revalued assets rises because the rest of the portfolio falls.'], ['commitments', 'Promises to pay into funds later.'], ['rolling', 'Calculated again and again over a moving window.'], ['bequest', 'Gift under a will.']],
  });
})();
