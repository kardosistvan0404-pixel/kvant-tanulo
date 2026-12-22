/* CFA Level I · Economics · Reading 14: Fiscal Policy
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, PP, p0, p1, n0, n1, n2, big, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, bars, table, band, sp } = KT.tools;

  function vizMul(root) {
    const f = frame(root, 'One euro spent, spent again, and again', 'The state spends 100 million more. Each round is a smaller echo of the last one.');
    const c = slider(f.ctr, { label: 'Marginal propensity to consume', min: 0.4, max: 0.95, step: 0.01, value: 0.75, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const k = c.value * (1 - t.value), M = 1 / (1 - k), N = 12, r = Array.from({ length: N + 1 }, (_, i) => 100 * k ** i); let s = 0; const cum = r.map((v, i) => [i, s += v]);
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [-0.6, N + 0.6], label: 'Round', format: n0, ticks: linspace(0, 12, 12) }, y: { domain: [0, Math.max(200, 100 * M * 1.1)], label: 'Additional demand (million)', format: an }, legend: [{ label: 'New spending in the round', color: C1 }, { label: 'Total so far', color: C3 }, { label: 'Final total', color: C2 }], series: [{ type: 'hline', value: 100 * M, color: C2, width: 2 }, ...r.map((v, i) => ({ type: 'segment', from: [i, 0], to: [i, v], color: C1, width: 14 })), { type: 'line', data: cum, color: C3, width: 2.5, name: 'Total' }, { type: 'points', data: cum, color: C3, r: 4 }] });
      f.out.innerHTML = `<span>Multiplier: <b>${n2(M)}</b></span><span>Total additional demand: <b>${n0(100 * M)} million</b></span>`;
      explain(f.calc, [
        ['Someone receives 100. After tax this remains:', T`100\cdot(1 - ${F(t.value)}) = ${F(100 * (1 - t.value), 1)}`],
        ['Of this they spend the following, which is again somebody’s income:', T`${F(100 * (1 - t.value), 1)}\cdot ${F(c.value)} = ${F(100 * k, 1)}`],
        ['The first four rounds:', T`100 + ${F(100 * k, 1)} + ${F(100 * k * k, 1)} + ${F(100 * k ** 3, 1)} + \cdots`],
        ['The sum of the infinite series is the multiplier:', T`\frac{1}{1 - ${F(c.value)}\cdot(1 - ${F(t.value)})} = \frac{1}{${F(1 - k, 3)}} = ${F(M)}`],
      ]);
    }
    upd();
  }

  function vizBal(root) {
    const f = frame(root, 'Spending financed by taxes', 'The state spends more and collects more tax at the same time. Is the effect zero?');
    const g = slider(f.ctr, { label: 'Additional spending', min: 0, max: 200, step: 5, value: 100, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Additional tax', min: 0, max: 200, step: 5, value: 100, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Marginal propensity to consume', min: 0.5, max: 0.95, step: 0.05, value: 0.75, format: p0 }, upd);
    function upd() {
      const M = 1 / (1 - c.value * 0.8), a = g.value * M, b = x.value * c.value * M, net = a - b;
      f.plot.innerHTML = bars([{ label: 'Effect of the spending', w: Math.min(100, a / 8), color: C3, text: '+' + n0(a) }, { label: 'Effect of the tax', w: Math.min(100, b / 8), color: C2, text: '−' + n0(b) }, { label: 'Together', w: Math.min(100, Math.abs(net) / 8), color: net >= 0 ? C1 : C2, text: sp(n0)(net) }]);
      f.out.innerHTML = `<span>Change of the budget balance: <b>${sp(n0)(x.value - g.value)}</b></span><span>Change of demand: <b>${sp(n0)(net)}</b></span>`;
      explain(f.calc, [
        ['The multiplier with a tax rate of 20%:', T`\frac{1}{1 - ${F(c.value)}\cdot 0.8} = ${F(M)}`],
        ['The spending adds its whole amount to demand in the first round:', T`${g.value}\cdot ${F(M)} = ${F(a, 1)}`],
        ['The tax reduces demand by less, because people pay a part of it from their savings:', T`${x.value}\cdot ${F(c.value)}\cdot ${F(M)} = ${F(b, 1)}`],
        ['The net effect:', T`${F(a, 1)} - ${F(b, 1)} = ${F(net, 1)}`],
        ['The effect would be zero with a tax of:', T`\frac{${g.value}}{${F(c.value)}} = ${F(g.value / c.value, 1)}`],
      ]);
    }
    upd();
  }

  function vizDebt(root) {
    const f = frame(root, 'Will the debt ratio explode?', 'Debt as a percentage of GDP over 40 years. The primary balance is the budget without interest.');
    const r = slider(f.ctr, { label: 'Real interest rate', min: -0.02, max: 0.06, step: 0.0025, value: 0.03, format: v => KT.tools.p2(v) }, upd);
    const g = slider(f.ctr, { label: 'Real growth', min: -0.01, max: 0.05, step: 0.0025, value: 0.015, format: v => KT.tools.p2(v) }, upd);
    const b = slider(f.ctr, { label: 'Primary balance (% of GDP)', min: -0.04, max: 0.04, step: 0.005, value: 0, format: p1 }, upd);
    function upd() {
      const R = r.value, G = g.value, k = (1 + R) / (1 + G), d = [[0, 0.8]]; for (let t = 1; t <= 40; t++) d.push([t, d[t - 1][1] * k - b.value]);
      const e = d[40][1], hi = Math.max(1.2, ...d.map(q => q[1])) * 1.06, lo = Math.min(0, ...d.map(q => q[1])) * 1.05, nec = 0.8 * (k - 1);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 40], label: 'Years', format: an, ticks: 9 }, y: { domain: [lo, hi], label: 'Debt / GDP', format: p0 }, series: [{ type: 'hline', value: 0.8 }, { type: 'line', data: d, color: e > 0.8 ? C2 : C3, width: 3, name: 'Debt ratio' }] });
      f.out.innerHTML = `<span>Debt ratio in 40 years: <b>${p0(e)}</b></span><span>Primary balance that keeps it at 80%: <b>${p1(nec)}</b></span>`;
      explain(f.calc, [
        ['Each year interest increases the debt, and growth increases the GDP:', T`\frac{1 + ${FF(R)}}{1 + ${FF(G)}} = ${F(k, 4)}`],
        ['The ratio next year, starting from 80%:', T`80\%\cdot ${F(k, 4)} - ${PP(b.value, 1)} = ${P(d[1][1], 1)}`],
        [Math.abs(R - G) < 1e-9 ? 'The interest rate equals growth, so without a primary deficit the ratio stays the same.' : R > G ? 'The interest rate is higher than growth: without a primary surplus the ratio keeps rising.' : 'Growth is higher than the interest rate: the ratio falls even without a surplus.', null],
        ['The primary balance needed to keep the ratio constant:', T`80\%\cdot(${F(k, 4)} - 1) = ${P(nec, 1)}`],
      ]);
    }
    const FF = v => v < 0 ? `(${F(v, 4)})` : F(v, 4);
    upd();
  }

  function vizLag(root) {
    const f = frame(root, 'The right medicine, too late', 'The grey line is the economy without policy. The government reacts to it, but with a delay.');
    const l = slider(f.ctr, { label: 'Total delay', min: 0, max: 48, step: 3, value: 24, format: v => v + ' months' }, upd);
    const s = slider(f.ctr, { label: 'Strength of the reaction', min: 0, max: 1, step: 0.1, value: 0.6, format: p0 }, upd);
    function upd() {
      const y = m => 3 * Math.sin(2 * Math.PI * m / 84), pol = m => -s.value * y(m - l.value), z = m => y(m) + pol(m), ms = linspace(0, 120, 240), amp = Math.sqrt(1 + s.value ** 2 - 2 * s.value * Math.cos(2 * Math.PI * l.value / 84));
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [0, 120], label: 'Months', format: n0, ticks: [0, 12, 24, 36, 48, 60, 72, 84, 96, 108, 120] }, y: { domain: [-6.3, 6.3], label: 'Output gap (%)', format: an }, legend: [{ label: 'Without policy', color: MUTED }, { label: 'Effect of the policy', color: C4 }, { label: 'With policy', color: C1 }], series: [{ type: 'hline', value: 0 }, { type: 'line', data: ms.map(m => [m, y(m)]), color: MUTED, width: 2, dash: '6 4' }, { type: 'line', data: ms.map(m => [m, pol(m)]), color: C4, width: 2 }, { type: 'line', data: ms.map(m => [m, z(m)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Swing without policy: <b>±3.0%</b></span><span>With policy: <b>±${n1(3 * amp)}%</b></span><span><b>${amp < 0.98 ? 'The policy stabilizes' : amp > 1.02 ? 'The policy makes it worse' : 'No effect'}</b></span>`;
      explain(f.calc, [
        ['Three delays add up: recognition, action and impact. For example:', T`6 + 9 + 9 = 24\ \text{months}`],
        ['In this example a full cycle takes 84 months. The remaining swing with this delay and strength:', T`3\%\cdot ${F(amp)} = ${F(3 * amp, 1)}\%`],
        [amp > 1.02 ? 'The stimulus arrives when the economy has already recovered. It heats up the boom, and the savings fall into the next recession.' : 'The policy still arrives in time to soften the swings.', null],
      ]);
    }
    upd();
  }

  function vizStr(root) {
    const f = frame(root, 'Is the deficit the government’s fault or the recession’s?', 'The structural balance is what the budget would be at full employment. Automatic stabilizers add half a point per 1% of output gap.');
    const y = slider(f.ctr, { label: 'Output gap', min: -8, max: 6, step: 0.5, value: -4, format: v => sp(n1)(v) + '%' }, upd);
    const s = slider(f.ctr, { label: 'Structural balance (decisions)', min: -6, max: 3, step: 0.5, value: -1, format: v => sp(n1)(v) + '%' }, upd);
    function upd() {
      const cy = 0.5 * y.value, tot = s.value + cy;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 4], label: '', format: v => ['', 'Structural', 'Cyclical', 'Actual balance'][v], ticks: [1, 2, 3] }, y: { domain: [-10.5, 6.5], label: '% of GDP', format: an }, series: [{ type: 'hline', value: 0 }, { type: 'segment', from: [1, 0], to: [1, s.value], color: C5, width: 60 }, { type: 'segment', from: [2, s.value], to: [2, tot], color: C4, width: 60 }, { type: 'segment', from: [3, 0], to: [3, tot], color: tot < 0 ? C2 : C3, width: 60 }] });
      f.out.innerHTML = `<span>Actual balance: <b>${sp(n1)(tot)}% of GDP</b></span><span>Structural: <b>${sp(n1)(s.value)}%</b></span>`;
      explain(f.calc, [
        ['The effect of the cycle: less tax revenue and more unemployment benefit, or the opposite in a boom:', T`0.5\cdot(${F(y.value, 1)}\%) = ${F(cy, 1)}\%`],
        ['Actual balance = structural + cyclical part:', T`${F(s.value, 1)}\% + (${F(cy, 1)}\%) = ${F(tot, 1)}\%`],
        ['Whether policy is expansionary is shown by the <i>change</i> in the structural balance. The actual one moves with the economy even if the government does nothing.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1econ/fiscal',
    kicker: 'CFA Level I · Economics · Reading 14',
    title: 'Fiscal Policy',
    lead: 'The state is the largest customer and the largest collector in every economy. If it spends more or taxes less, it stimulates demand. If it does the opposite, it slows it down. How strong is this effect? Why does it often arrive too late? And when does the debt that remains become dangerous?',
    tex: T`\text{fiscal multiplier} = \frac{1}{1 - \htmlClass{c-beta}{\text{MPC}}\,(1 - \htmlClass{c-prem}{t})}`,
    legend: [['c-beta', 'share of extra income that is spent'], ['c-prem', 'tax rate']],
    story: [
      ['fp-role', '<rect x="22" y="24" width="76" height="30" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 24 L60 6 L106 24 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M38 28 V52 M60 28 V52 M82 28 V52" stroke="var(--hero-accent)" stroke-width="4"/>', 'Roles', 'What is it for?'],
      ['fp-debt', '<path d="M12 54 H108" stroke="currentColor" stroke-width="3"/><path d="M14 46 C50 44 80 36 106 8" stroke="var(--hero-accent)" stroke-width="3.5" fill="none"/><path d="M14 40 H106" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>', 'National debt', 'Does its size matter?'],
      ['fp-mult', '<circle cx="60" cy="31" r="6" fill="var(--hero-accent)"/><circle cx="60" cy="31" r="15" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="31" r="25" fill="none" stroke="currentColor" stroke-width="1.8"/>', 'Multiplier', 'Waves of spending'],
      ['fp-lag', '<circle cx="60" cy="31" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 14 V31 L74 40" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'Three delays', 'Why it comes late'],
    ],
    secs: [
      ['fp-theory', 'Theory', 'Theory: the state as a brake and an accelerator', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Fiscal policy</b><p>The government’s decisions on spending and taxes, made to influence the economy.</p></div>
<div><b>Monetary policy</b><p>The central bank’s decisions on the quantity of money and credit. The subject of the next chapter.</p></div>
<div><b>Aggregate demand</b><p>The total amount that households, firms, the state and foreigners want to spend on the country’s output.</p></div>
<div><b>Budget deficit and surplus</b><p>Deficit: spending exceeds revenue in the year. Surplus: the opposite.</p></div>
<div><b>National debt</b><p>The sum of past deficits that has not been repaid. Usually compared with GDP.</p></div>
<div><b>Marginal propensity to consume</b><i>MPC</i><p>How much of one extra euro of after-tax income people spend.</p></div>
<div><b>Expansionary and contractionary</b><p>Increasing or decreasing aggregate demand.</p></div>
<div><b>Full employment</b><p>The state in which the economy uses its labour and capital normally. Not zero unemployment.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Until the 1930s a good government was one with a balanced budget. In the Great Depression <b>John Maynard Keynes</b> turned this round: if households and firms do not spend, the state must, even from loans. His pupil <b>Richard Kahn</b> calculated the multiplier in 1931. The opposing side was led by <b>Milton Friedman</b>, who considered the effect of such measures temporary, and money more important. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a car with slow steering</h3>
<p>Fiscal policy works. The difficulty is that the driver sees the road only through a rear window that has been fogged up for months (statistics), the passengers vote on every turn of the wheel (parliament), and the wheels turn only later (impact). Therefore fine steering rarely succeeds, but in a great danger a strong movement may still be necessary.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. There are unused resources.</b> The multiplier assumes that firms can produce more. At full capacity more demand creates only higher prices.</p>
<p><b>2. Interest rates do not rise because of the borrowing.</b> If they do, private investment falls, and the state only takes its place (crowding out).</p>
<p><b>3. People spend a fixed part of their extra income.</b> If they expect higher taxes in the future, they may save all of it. This is the idea of Ricardian equivalence.</p>
<p><b>4. The extra spending stays in the country.</b> In a small open economy a large part goes to imports, so the real multiplier is smaller than the formula.</p>
</div>`],
      ['fp-role', 'Roles and tools', 'Roles, objectives and tools', T`
<table class="t"><tr><th></th><th>Fiscal policy</th><th>Monetary policy</th></tr>
<tr><td><b>Who decides?</b></td><td>government and parliament</td><td>central bank</td></tr><tr><td><b>Tools</b></td><td>spending and taxes</td><td>quantity of money and credit, interest rates</td></tr><tr><td><b>Common aims</b></td><td colspan="2">stable prices and economic growth</td></tr><tr><td><b>Additional aim</b></td><td>redistribution of income and wealth</td><td>–</td></tr></table>
<p><b>Three objectives:</b> influencing the level of economic activity, redistributing income and wealth, and allocating resources among sectors.</p>
<div class="compare">
<div><b>Keynesians</b><p>If the economy works below full employment, fiscal policy has a strong effect on demand and growth.</p></div>
<div><b>Monetarists</b><p>The effect is only temporary. Monetary policy should be used to control inflation over time, and not to smooth out cycles.</p></div>
</div>
<h3>Spending tools</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Transfer payments</span><p>State pensions, unemployment benefits. They redistribute, nothing is bought for them, so they are <b>not part of GDP</b>.</p></div>
<div class="fcard"><span class="flabel">Current spending</span><p>Regular purchases of goods and services: wages of teachers, medicine for hospitals.</p></div>
<div class="fcard"><span class="flabel">Capital spending</span><p>Roads, schools, hospitals. They also raise the future productivity of the economy.</p></div>
</div>
<p><b>Why does the state spend?</b> For services that benefit everybody (such as defence), infrastructure, employment, a minimum standard of living, and support for risky research.</p>
<h3>Revenue tools</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Direct taxes</span><p>On income or wealth: income tax, corporate tax, capital gains tax, inheritance tax, social security contributions. Suitable for redistribution.</p></div>
<div class="fcard"><span class="flabel">Indirect taxes</span><p>On goods and services: value added tax, excise duties. They can also be used to discourage consumption, for example of tobacco.</p></div>
</div>
<p><b>What is a good tax like?</b> <i>Simple</i>: easy to pay and to collect. <i>Efficient</i>: interferes little with market decisions and does not discourage work. <i>Fair</i>: people in the same situation pay the same (horizontal equity), and richer people pay more (vertical equity). <i>Sufficient</i>: covers the spending.</p>
<h3>Which tool is quick, and which is strong?</h3>
<table class="t"><tr><th>Tool</th><th>Speed</th><th>Effect on demand</th></tr>
<tr><td>indirect taxes</td><td><b>quick</b>, almost without cost</td><td>medium</td></tr><tr><td>direct taxes, transfers</td><td>slow</td><td>medium, stronger for people with low incomes</td></tr><tr><td>current spending</td><td>medium</td><td><b>strong</b>, the whole amount is spent</td></tr><tr><td>capital spending</td><td><b>slow</b>: planning, tenders, building</td><td>strong, and raises future capacity</td></tr></table>
<p>Even an announcement can have an effect. If the government announces a tax increase for next year, people may start to save today.</p>`],
      ['fp-mult', 'Multiplier', 'The fiscal multiplier', T`
<viz mul>
$$\text{multiplier} = \frac{1}{1 - \text{MPC}(1-t)}$$
<div class="tiles"><div class="tile"><b>Higher MPC</b><p>More of the money is spent on, so the multiplier is larger.</p></div><div class="tile"><b>Higher tax rate</b><p>More is lost in every round, so the multiplier is smaller.</p></div><div class="tile"><b>Low incomes</b><p>People with low incomes spend almost all of their extra money. Tax cuts are the most effective for them.</p></div></div>
<h3>The balanced budget multiplier</h3>
<p>What happens if the state collects the extra spending in taxes? Intuitively nothing. In fact demand grows.</p>
<viz bal>
<div class="box key"><p><b>Why is it positive?</b> Every euro of state spending is demand in the first round. A euro of tax reduces demand only by the MPC, because the rest is paid from savings. The effect of the tax is therefore smaller.</p></div>
<h3>Ricardian equivalence</h3>
<p>The state cuts taxes today and borrows instead. Careful citizens know that this debt will have to be repaid from higher taxes, so they save the whole tax cut. Demand does not change at all. If this were completely true, neither a deficit nor a tax cut would have any effect. In reality people underestimate their future taxes or need the money now, so it probably holds only partly. It is an open question.</p>`],
      ['fp-debt', 'National debt', 'Does the size of the national debt matter?', T`
<p>Taxes grow together with GDP, so the debt has to be compared with GDP. What decides the future is the relation of two rates:</p>
<div class="box key"><p><b>Real interest rate above real growth:</b> the debt ratio rises, unless there is a sufficient primary surplus. <b>Real interest rate below real growth:</b> it falls by itself.</p></div>
<viz debt>
<div class="compare">
<div><b>Arguments for concern</b><p><b>1.</b> Today’s deficit is tomorrow’s tax. High taxes discourage work and enterprise, so growth slows.</p><p><b>2.</b> If markets lose confidence, the debt cannot be renewed. Then default follows (debt in foreign currency) or printing money and inflation (debt in own currency).</p><p><b>3.</b> State borrowing raises interest rates and pushes out private investment: <b>crowding out</b>.</p></div>
<div><b>Arguments against concern</b><p><b>1.</b> If citizens hold the debt, the country owes it to itself.</p><p><b>2.</b> If it has financed productive investment, future growth will repay it.</p><p><b>3.</b> A large deficit may force a necessary tax reform.</p><p><b>4.</b> If Ricardian equivalence holds, private saving offsets it.</p><p><b>5.</b> With unused capacity it does not take resources away from anyone, and raises employment.</p></div>
</div>
<details class="derive"><summary>Where does the rule about interest and growth come from?</summary>
<p>Let $D$ be the debt, $Y$ the GDP, $r$ the real interest rate, $g$ the real growth rate. Without a primary balance, next year</p>
$$\frac{D(1+r)}{Y(1+g)} = \frac DY\cdot\frac{1+r}{1+g}$$
<p>The multiplying factor is greater than 1 exactly if $r \gt g$. With the primary balance $b$ (in proportion to GDP) we also subtract $b$. The ratio stays constant if</p>
$$b = \frac DY\Big(\frac{1+r}{1+g} - 1\Big) \approx \frac DY(r-g)$$</details>`],
      ['fp-lag', 'Implementation', 'Implementation and its difficulties', T`
<div class="compare">
<div><b>Discretionary policy</b><p>A deliberate decision: a new road programme, a temporary tax cut. It has to be recognized, debated and voted on.</p></div>
<div><b>Automatic stabilizers</b><p>Built-in tools that work without a decision. In a recession tax revenue falls and unemployment benefits rise, so the deficit grows and supports demand. In a boom the opposite.</p></div>
</div>
<h3>The three lags</h3>
<ol class="steps">
<li><b>Recognition lag</b><p>Statistics are late and uncertain. By the time we know that there is a recession, it has been going on for months.</p></li>
<li><b>Action lag</b><p>Debate, compromise, voting, regulations.</p></li>
<li><b>Impact lag</b><p>Firms and households react slowly, and the rounds of the multiplier take time.</p></li>
</ol>
<viz lag>
<h3>Other difficulties</h3>
<div class="tiles"><div class="tile"><b>Misreading the statistics</b><p>Full employment cannot be measured exactly. A stimulus at full capacity only creates inflation.</p></div><div class="tile"><b>Crowding out</b><p>Higher interest rates reduce private investment.</p></div><div class="tile"><b>Supply shortages</b><p>If labour or raw materials are missing, more demand does not help.</p></div><div class="tile"><b>Limits to the deficit</b><p>If the markets are afraid, interest rates rise and the situation gets worse.</p></div><div class="tile"><b>Several targets</b><p>High unemployment and high inflation cannot be cured at the same time.</p></div></div>
<h3>Expansionary or contractionary?</h3>
<table class="t"><tr><th>Step</th><th>Effect</th></tr><tr><td>spending rises, or taxes fall (deficit grows, surplus falls)</td><td><b>expansionary</b></td></tr><tr><td>spending falls, or taxes rise (deficit falls, surplus grows)</td><td><b>contractionary</b></td></tr></table>
<p>But the actual deficit is misleading, since it also grows in a recession when the government does nothing. Therefore economists use the <b>structural (cyclically adjusted) deficit</b>: the deficit that would exist with the present policy at full employment.</p>
<viz str>`],
      ['fp-prac', 'In practice', 'How does an analyst judge a budget?', T`
<p>A government announces a package of 2% of GDP: half of it is investment in railways, half an income tax cut. What does a bond analyst do?</p>
<ol class="steps">
<li><b>Is it really new?</b><span class="who">analyst</span><p>Announcements often contain plans already decided earlier. The change in the structural balance shows the truth.</p></li>
<li><b>When does it take effect?</b><span class="who">analyst</span><p>The tax cut within a few months, railways over years.</p></li>
<li><b>How large is the effect?</b><span class="who">economist</span><p>MPC 70%, tax rate 35%, and a part flows out through imports: a multiplier of about 1.5, not 2 or 3.</p></li>
<li><b>Are there free resources?</b><span class="who">economist</span><p>If unemployment is 3%, inflation is the more probable result.</p></li>
<li><b>What happens to the debt?</b><span class="who">analyst</span><p>Debt 95% of GDP, real interest rate 2%, growth 1%: about 1% of GDP is needed as a primary surplus only to stop the rise.</p></li>
<li><b>Conclusion</b><span class="who">portfolio manager</span><p>Long-term yields may rise, so the maturity of the government bonds is shortened.</p></li>
</ol>`],
    ],
    viz: { mul: vizMul, bal: vizBal, debt: vizDebt, lag: vizLag, str: vizStr },
    qa: [
      ['Compare fiscal and monetary policy.', 'Fiscal policy is carried out by the government through spending and taxes. Monetary policy is carried out by the central bank through the quantity of money and credit. Both aim at stable prices and positive growth, and both can be expansionary or contractionary. Fiscal policy can also redistribute income and wealth and direct resources to certain sectors. It needs political decisions, so it is usually slower to implement, but it can influence demand directly, whereas monetary policy works through banks and markets.', ['government against central bank', 'spending and taxes against money and credit', 'common aims', 'redistribution']],
      ['Explain the fiscal multiplier and what determines its size.', T`If the state spends more, the recipients have more income. After taxes they spend a part of it (the MPC), which becomes the income of others, and so on. The rounds get smaller and smaller, and their sum is the multiplier: $1/[1-\text{MPC}(1-t)]$. It is larger if people spend more of their extra income, and smaller if the tax rate is higher. The formula shows a potential effect. If the economy is at full capacity, if interest rates rise, or if people buy foreign goods or save because of expected taxes, the actual effect is smaller.`, ['rounds of spending', 'MPC and tax rate', 'potential effect', 'limits']],
      ['Why is the balanced budget multiplier positive?', 'If spending and taxes rise by the same amount, the spending increases demand by its full amount in the first round. The tax reduces disposable income by the same amount, but people pay it partly out of savings, so their consumption falls only by the MPC times the tax. After that the multiplier is the same for both. The positive effect is therefore larger, and demand grows although the balance of the budget has not changed. The net effect would be zero only if taxes rose by the spending divided by the MPC.', ['full amount against MPC share', 'same multiplier afterwards', 'net effect positive', 'zero if tax = spending / MPC']],
      ['What arguments are there for and against being concerned about the national debt?', 'For: future taxes will be higher and discourage work. Investors may lose confidence, which can lead to default or to printing money and inflation. State borrowing raises interest rates and crowds out private investment. Against: the debt may be held by the country’s own citizens. It may have financed productive investment that repays it. It may force tax reform. If Ricardian equivalence holds, private saving offsets it. With unused capacity it takes no resources from anyone. A key figure is the relation of real interest rate and real growth: if the former is higher, the debt ratio grows on its own.', ['taxes, confidence, crowding out', 'domestic holders, productive use', 'Ricardian equivalence', 'interest rate against growth']],
      ['What are the three lags of fiscal policy, and what danger do they cause?', 'The <b>recognition lag</b> is the time until decision makers realize the problem from late and uncertain data. The <b>action lag</b> is the time needed for debate, voting and introduction. The <b>impact lag</b> is the time until the economy reacts. Together they may take one or two years. By then the recession may be over, and the stimulus strengthens an expansion that is already going on, so the policy increases the swings instead of reducing them. Automatic stabilizers have no recognition and action lag, which is their great advantage.', ['recognition', 'action', 'impact', 'may be destabilizing']],
      ['Why is the actual budget deficit not a good measure of the direction of fiscal policy?', 'Because it changes with the economy even without any decision. In a recession tax revenue falls, benefits rise, and the deficit grows automatically. This does not mean that the government has chosen an expansionary policy. The structural or cyclically adjusted deficit shows what the balance would be at full employment with the present laws. If it increases, policy is really expansionary. Its weakness is that full employment output can only be estimated.', ['automatic stabilizers', 'structural deficit', 'change matters', 'uncertain potential output']],
      ['What is crowding out, and what is Ricardian equivalence? What do they have in common?', 'Both explain why a fiscal stimulus may have less effect than the multiplier suggests. In <b>crowding out</b> the state’s borrowing raises interest rates, so private firms invest less. According to <b>Ricardian equivalence</b> households foresee the higher taxes needed for repayment and save more now, so consumption does not grow. In both cases private spending falls while state spending rises. How strong they are is debated. Crowding out is weaker when there are many unused resources.', ['higher interest rates', 'expected taxes', 'private spending falls', 'size is debated']],
    ],
    probs: [
      ['Multiplier', 'The MPC is 90%, the tax rate 30%. The government increases spending by 40 million. By how much can aggregate demand rise? What if it cuts taxes by 40 million instead?', [
        ['Multiplier', T`$$\frac{1}{1 - 0.9\cdot 0.7} = \frac{1}{0.37} = 2.70$$`],
        ['Spending', T`$$40\cdot 2.70 = 108.1\ \text{million}$$`],
        ['Tax cut', T`$$40\cdot 0.9\cdot 2.70 = 97.3\ \text{million}$$`],
        ['Interpretation', 'A tax cut of the same size has less effect, since 10% of it is saved in the first round.']]],
      ['Balanced budget', 'MPC = 80%, tax rate 25%. Spending and taxes both rise by 60 million. What is the net effect? With what tax increase would the effect be zero?', [
        ['Multiplier', T`$$\frac{1}{1 - 0.8\cdot 0.75} = 2.5$$`],
        ['The two effects', T`$$60\cdot 2.5 = 150$$$$60\cdot 0.8\cdot 2.5 = 120$$`],
        ['Net effect', T`$$150 - 120 = +30\ \text{million}$$`],
        ['Zero effect', T`$$\frac{60}{0.8} = 75\ \text{million of tax}$$`]]],
      ['Debt ratio', 'Debt is 90% of GDP, the real interest rate 3%, real growth 1%. The primary balance is zero. What will the ratio be in one year and in ten? What primary balance would stop the rise?', [
        ['Yearly factor', T`$$\frac{1.03}{1.01} = 1.0198$$`],
        ['One year', T`$$90\%\cdot 1.0198 = 91.8\%$$`],
        ['Ten years', T`$$90\%\cdot 1.0198^{10} = 109.5\%$$`],
        ['Stabilizing primary balance', T`$$90\%\cdot 0.0198 = 1.8\%\ \text{of GDP}$$`]]],
      ['Structural deficit', 'In a recession the deficit rose from 2% to 6% of GDP. Output is 5% below potential, and each 1% of output gap changes the balance by 0.6 points. Before, the gap was zero. Was policy expansionary?', [
        ['Cyclical part', T`$$0.6\cdot 5 = 3.0\%$$`],
        ['Structural deficit now', T`$$6.0 - 3.0 = 3.0\%$$`],
        ['Change', T`$$3.0 - 2.0 = 1.0\%$$`],
        ['Interpretation', 'Yes, but only by 1% of GDP. Three of the four points of increase are the work of the automatic stabilizers.']]],
      ['Classify the measures', 'Expansionary or contractionary? (a) The value added tax is raised. (b) The building of a motorway is brought forward. (c) Unemployment benefits are cut. (d) Corporate tax is reduced.', [
        ['(a)', 'Contractionary: prices rise, people can buy less.'],
        ['(b)', 'Expansionary: state demand grows, though its impact is slow.'],
        ['(c)', 'Contractionary: it affects people who spend almost all of their income.'],
        ['(d)', 'Expansionary: firms have more to invest and to pay out.']]],
    ],
    mcq: [
      ['Fiscal policy is best described as the use of:', ['interest rates by the central bank', 'spending and taxation by the government', 'exchange rates by the market'], 1, 'Monetary policy is the task of the central bank.'],
      ['The MPC is 0.8 and the tax rate 25%. The fiscal multiplier is:', ['1.67', '2.50', '5.00'], 1, T`$1/[1 - 0.8\cdot 0.75] = 2.5$.`],
      ['The fiscal multiplier gets larger if:', ['the tax rate rises', 'the marginal propensity to consume rises', 'households save more'], 1, 'Then a larger part of the income is spent in each round.'],
      ['Spending and taxes are increased by the same amount. Aggregate demand most likely:', ['increases', 'does not change', 'decreases'], 0, 'The tax is partly paid from savings.'],
      ['Which of the following is an automatic stabilizer?', ['A motorway programme decided in a recession', 'The increase in unemployment benefits as unemployment rises', 'A one-off tax rebate voted by parliament'], 1, 'It needs no new decision.'],
      ['Which is an indirect tax?', ['Corporate tax', 'Inheritance tax', 'Value added tax'], 2, 'It is levied on goods and services.'],
      ['Transfer payments:', ['are included in GDP as government spending', 'are not included in GDP', 'are a kind of capital spending'], 1, 'No goods or services are produced in exchange for them.'],
      ['If the real interest rate on government debt is lower than real growth, then without a primary deficit the debt-to-GDP ratio:', ['rises', 'falls', 'stays the same'], 1, 'GDP grows faster than the debt.'],
      ['Government borrowing raises interest rates, and firms put off their investments. This is:', ['Ricardian equivalence', 'crowding out', 'the action lag'], 1, 'State demand takes the place of private demand.'],
      ['According to Ricardian equivalence a tax cut financed by debt:', ['raises consumption by its full amount', 'is entirely saved', 'raises interest rates'], 1, 'People prepare for the higher taxes of the future.'],
      ['Parliament debates a stimulus package for eight months. This is an example of the:', ['recognition lag', 'action lag', 'impact lag'], 1, 'The problem is known, but the decision has not been made.'],
      ['The best measure of the direction of fiscal policy is the change in the:', ['actual deficit', 'cyclically adjusted deficit', 'national debt'], 1, 'It leaves out the effect of the business cycle.'],
    ],
    sum: {
      formulas: [
        ['fiscal multiplier', T`$\dfrac{1}{1-\text{MPC}(1-t)}$`, 'potential effect, with unused capacity'],
        ['effect of a tax change', T`$-\Delta T\cdot\text{MPC}\cdot\text{multiplier}$`, 'the MPC appears here once more'],
        ['tax that offsets the spending', T`$\Delta G/\text{MPC}$`, 'more than the spending itself'],
        ['next year’s debt ratio', T`$\dfrac DY\cdot\dfrac{1+r}{1+g} - b$`, 'real rates, b = primary balance'],
        ['structural balance', 'actual balance − cyclical part', 'at full employment'],
      ],
      mistakes: [['Leaving out the tax rate from the multiplier.', T`The denominator contains $\text{MPC}(1-t)$.`], ['“Equal spending and taxes have no effect.”', 'The balanced budget multiplier is positive.'], ['“A growing deficit means expansionary policy.”', 'Only if the structural deficit grows.'], ['Mixing up deficit and debt.', 'The deficit belongs to one year, the debt is what has accumulated.']],
      terms: [['automatic stabilizer', 'reduces the swings without a decision'], ['discretionary policy', 'deliberate change in spending or taxes'], ['transfer payment', 'payment without anything in return'], ['crowding out', 'state borrowing reduces private investment'], ['Ricardian equivalence', 'people save for the taxes of the future'], ['recognition, action, impact lag', 'the three delays of policy'], ['structural deficit', 'deficit at full employment'], ['primary balance', 'budget balance without interest payments']],
      goals: [['Compare monetary and fiscal policy', '<a href="#fp-role">Part 1</a>, T1'], ['Describe the roles of fiscal policy and the debate on national debt', '<a href="#fp-debt">Parts 1 and 3</a>, T4, T7, P3'], ['Describe the tools, with advantages and disadvantages', '<a href="#fp-mult">Parts 1 and 2</a>, T2, T3, P1, P2'], ['Explain implementation, its difficulties, and whether policy is expansionary', '<a href="#fp-lag">Part 4</a>, T5, T6, P4, P5']],
      note: '<b>Which year is your exam?</b> The economics readings of Level I are the same in 2026 and 2027.',
    },
    defs: { MPC: ['Marginal propensity to consume (MPC)', 'The share of one extra euro of after-tax income that is spent.'], t: ['Tax rate', 'The share of income paid in tax.'], D: ['Government debt', 'The accumulated, unpaid deficits.'], Y: ['GDP', 'The yearly output of the country.'], DY: ['Debt ratio', 'Government debt divided by GDP.'], dG: ['Change in government spending', ''], dT: ['Change in taxes', ''] },
    symbols: [[T`\text{MPC}`, 'MPC'], [T`\frac DY`, 'DY'], [T`\dfrac DY`, 'DY'], [T`\Delta G`, 'dG'], [T`\Delta T`, 'dT']],
    terms: [['aggregate demand', 'Total planned spending on the country’s output.'], ['crowding out', 'State borrowing raises interest rates and pushes out private investment.'], ['Ricardian equivalence', 'People save today to be able to pay the future taxes, so a deficit has no effect on demand.'], ['primary surplus', 'Revenue exceeds spending without interest payments.'], ['primary balance', 'The balance of the budget without interest payments.'], ['excise duties', 'Taxes on particular goods, such as fuel, tobacco and alcohol.'], ['output gap', 'The difference between actual and potential GDP.'], ['full employment', 'Normal use of labour and capital. Not zero unemployment.'], ['default', 'The borrower does not pay on time.'], ['disposable income', 'Income after taxes.'], ['automatic stabilizers', 'Built-in tools that support demand in a recession and slow it in a boom, without any decision.']],
  });
})();
