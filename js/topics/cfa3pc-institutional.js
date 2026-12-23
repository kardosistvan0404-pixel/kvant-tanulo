/* CFA Level III · Portfolio Construction · Portfolio Management for Institutional Investors
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;
  const sg = (x, d) => x < 0 ? `(${F(x, d)})` : F(x, d);

  const vizWho = root => caseLab(root, 'Which institution are we talking about?', 'Look at the liabilities, the horizon and the liquidity.', [
    ['Payments are promised by formula from years of service and final wage.', 0, '', 'The employer bears the investment risk.'],
    ['Its “liability” is that it has to support its owner forever, with 4 to 5% a year.', 3, '', 'And in real terms.'],
    ['Its liabilities are deposits and short-term notes; equity is 8% of assets.', 4, '', 'High leverage, strict capital rules.'],
    ['The employee chooses among options, and bears the result.', 1, '', ''],
    ['The money comes from the sale of oil; no defined liability.', 2, '', ''],
    ['It has to pay at least 5% of its assets a year (United States), and usually gets no new donations.', 3, '', 'A private foundation.'],
    ['Claims after storms: uncertain in amount and in time.', 4, '', 'Property insurer.'],
  ], ['Defined benefit plan', 'Defined contribution plan', 'Sovereign fund', 'Endowment or foundation', 'Bank or insurer']);

  const vizMod = root => caseLab(root, 'Which investment model?', '', [
    ['70% shares and 30% bonds, almost entirely passive, public, cheap and transparent.', 0, '', 'Limited value added from managers, large swings with the market.'],
    ['Half in private equity, real assets and hedge funds, with outside managers.', 1, '', 'Expensive, illiquid; needs access to the best.'],
    ['Reference portfolio of shares and bonds, and a large inside team that deviates from it, a lot of private assets.', 2, '', 'Total portfolio approach, low outside cost, needs governance and size.'],
    ['Duration-matched bonds, plus a small growth part.', 3, '', 'For those with clear liabilities: corporate pension plans, insurers, banks.'],
    ['An endowment of 40 million copies the most famous university.', 1, '', 'It chose this one, although it has neither the size nor the access.'],
  ], ['Norway model', 'Endowment model', 'Canada model', 'Liability-driven']);

  function vizDb(root) {
    const f = frame(root, 'How well is a pension plan funded?', 'Assets: 100. Payments: 6 a year at first, growing by 2%.');
    const r = slider(f.ctr, { label: 'Discount rate', min: 0.02, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Years of payments (length of life)', min: 15, max: 35, step: 1, value: 25, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Change of asset value', min: -0.4, max: 0.4, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const pv = (R, N) => { let s = 0; for (let t = 1; t <= N; t++) s += 6 * 1.02 ** (t - 1) / (1 + R) ** t; return s; }, L = pv(r.value, n.value), A = 100 * (1 + a.value), fr = A / L, X = linspace(0.02, 0.08, 48);
      draw(f.plot, { height: 220, x: { domain: [0.02, 0.08], label: 'Discount rate', format: p0 }, y: { domain: [0.3, Math.max(2, A / pv(0.08, n.value) * 1.05)], label: 'Funded ratio', format: p0 }, series: [{ type: 'hline', value: 1, color: MUTED }, { type: 'line', data: X.map(x => [x, A / pv(x, n.value)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, fr]], color: C3, r: 7 }] });
      const dur = -(pv(r.value + 1e-4, n.value) - L) / L / 1e-4;
      f.out.innerHTML = `<span>Liabilities: <b>${n1(L)}</b></span><span>Funded ratio: <b>${p0(fr)}</b></span><span>Surplus: <b>${n1(A - L)}</b></span>`;
      explain(f.calc, [
        ['Present value of a growing series of payments:', T`\frac{6}{${F(r.value, 4)} - 0.02}\left[1 - \left(\frac{1.02}{${F(1 + r.value, 4)}}\right)^{${n.value}}\right] = ${F(L, 1)}`],
        ['Funded ratio:', T`\frac{${F(A, 0)}}{${F(L, 1)}} = ${P(fr, 0)}`],
        [`Duration of the liabilities is ${n1(dur)}: if yields fall by one point, they grow by about ${n0(dur)}%.`, null],
        [`One more year of life for everybody adds ${n1(pv(r.value, n.value + 1) - L)}. This is longevity risk.`, null],
        ['Public plans in the United States discount with the expected return of assets. A riskier portfolio then “reduces” liabilities on paper, although the promise has not changed.', null],
      ]);
    }
    upd();
  }

  const vizSpo = root => caseLab(root, 'Can the pension plan take more risk?', 'Consider the state of the plan, the sponsor, the plan design and the workforce.', [
    ['The funded ratio is 125%.', 0, '', 'There is a cushion.'],
    ['The sponsor has a lot of debt, and its profit fluctuates.', 1, '', 'It could not add money when needed.'],
    ['The plan’s largest holding is the sponsor’s own industry.', 1, '', 'Assets fall exactly when the sponsor is weak.'],
    ['The average employee is 34, few are retired.', 0, '', 'Long horizon, low payments.'],
    ['Employees may take their pension as a lump sum.', 1, '', 'Greater liquidity need.'],
    ['The plan is closed, two thirds of the members are retired.', 1, '', 'Short horizon.'],
    ['Plan assets are 3% of the sponsor’s balance sheet.', 0, '', 'A loss would hardly hurt the sponsor.'],
  ], ['More risk', 'Less risk']);

  const vizSwf = root => caseLab(root, 'Which type of sovereign wealth fund?', '', [
    ['Covers the budget when the price of copper falls.', 0, '', 'Short horizon, very liquid, safe bonds, not related to copper.'],
    ['Finances railways and power stations at home.', 1, '', 'Liquidity depends on the projects.'],
    ['Turns the income from oil into wealth for later generations.', 2, '', 'Very long horizon, shares and alternatives.'],
    ['Invests part of the central bank’s excess foreign currency for higher return.', 3, '', 'Reduces the cost of carrying reserves.'],
    ['Collects money for the state pension payments due from 2045.', 4, '', 'Risk now, gradually safer as payments approach.'],
  ], ['Budget stabilization', 'Development', 'Savings', 'Reserve', 'Pension reserve']);

  function vizSpend(root) {
    const f = frame(root, 'Spending rules in a crash', 'Endowment 100, spending 5 at first. Return is as set, except for a fall in year 3. Inflation 2.5%.');
    const w = slider(f.ctr, { label: 'Weight of the constant growth rule (w)', min: 0, max: 1, step: 0.05, value: 0.7, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Fall in year 3', min: 0, max: 0.5, step: 0.05, value: 0.3, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Return in other years', min: 0.02, max: 0.12, step: 0.005, value: 0.075, format: p1 }, upd);
    function upd() {
      const run = W => { let A = 100, S = 5; const s = [[0, 5]], a = [[0, 100]]; for (let t = 1; t <= 20; t++) { const m = A; A = Math.max(0, (A - S) * (1 + (t === 3 ? -c.value : r.value))); S = Math.min(A, W * S * 1.025 + (1 - W) * 0.05 * A); s.push([t, S]); a.push([t, A]); } return { s, a }; };
      const H = run(w.value), G = run(1), M = run(0), all = [H, G, M].flatMap(x => x.s.map(y => y[1]));
      draw(f.plot, { height: 230, x: { domain: [0, 20], label: 'Year', format: n0 }, y: { domain: [Math.min(...all) * 0.9, Math.max(...all) * 1.05], label: 'Spending', format: n1 }, legend: [{ label: 'constant growth', color: C3 }, { label: 'share of market value', color: C2 }, { label: 'hybrid (w)', color: C1 }], series: [{ type: 'line', data: G.s, color: C3, width: 2 }, { type: 'line', data: M.s, color: C2, width: 2 }, { type: 'line', data: H.s, color: C1, width: 3.5 }] });
      f.out.innerHTML = `<span>Spending in the year of the crash: <b>${n2(G.s[3][1])}</b> / <b>${n2(M.s[3][1])}</b> / <b>${n2(H.s[3][1])}</b></span><span>Wealth after 20 years: <b>${n0(G.a[20][1])}</b> / <b>${n0(M.a[20][1])}</b> / <b>${n0(H.a[20][1])}</b></span>`;
      explain(f.calc, [
        ['In year 3 before the payment the endowment is:', T`${F(H.a[3][1], 1)}`],
        ['Hybrid rule:', T`${F(w.value, 2)}\cdot ${F(H.s[2][1], 2)}\cdot 1.025 + ${F(1 - w.value, 2)}\cdot 5\%\cdot ${F(H.a[3][1], 1)} = ${F(H.s[3][1], 2)}`],
        ['w = 1: stable budget, but after a large loss we eat up the capital. w = 0: capital is protected, but the budget falls with the market (pro-cyclical).', null],
        ['Needed return: spending + inflation + cost, for example 5 + 2.5 + 0.5 = 8%.', null],
      ]);
    }
    upd();
  }

  function vizDur(root) {
    const f = frame(root, 'Interest rate risk of a bank’s equity', 'Small difference in durations, multiplied by leverage.');
    const e = slider(f.ctr, { label: 'Equity / assets', min: 0.04, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Duration of assets', min: 0, max: 8, step: 0.1, value: 2.4, format: n1 }, upd);
    const l = slider(f.ctr, { label: 'Duration of liabilities', min: 0, max: 8, step: 0.1, value: 1.8, format: n1 }, upd);
    const k = slider(f.ctr, { label: 'If asset yields move by 1, liability yields move by', min: 0, max: 1.2, step: 0.05, value: 0.9, format: n2 }, upd);
    const y = slider(f.ctr, { label: 'Change of asset yields', min: -0.03, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const m = 1 / e.value, D = m * a.value - (m - 1) * l.value * k.value, dv = -D * y.value, star = m > 1 ? (m - 1) * l.value * k.value / m : 0, X = [0, 8], g = x => m * x - (m - 1) * l.value * k.value;
      draw(f.plot, { height: 210, x: { domain: X, label: 'Duration of assets', format: n0 }, y: { domain: [Math.min(g(0), 0) * 1.05 - 1, g(8) * 1.05], label: 'Equity duration', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[a.value, D]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Duration of equity: <b>${n2(D)}</b></span><span>Change of the value of equity: <b>${p1(dv)}</b></span><span>It would be zero at an asset duration of <b>${n2(star)}</b></span>`;
      explain(f.calc, [
        ['Leverage:', T`\frac{A}{E} = \frac{1}{${F(e.value, 2)}} = ${F(m, 2)}`],
        ['Duration of equity:', T`${F(m, 2)}\cdot ${F(a.value, 1)} - ${F(m - 1, 2)}\cdot ${F(l.value, 1)}\cdot ${F(k.value, 2)} = ${F(D, 2)}`],
        ['Change in value:', T`-${sg(D, 2)}\cdot ${sg(y.value * 100, 2)}\% = ${P(dv, 1)}`],
      ]);
    }
    upd();
  }

  function vizVol(root) {
    const f = frame(root, 'Volatility of equity: leverage and correlation', 'The more assets and liabilities move together, the calmer the equity.');
    const e = slider(f.ctr, { label: 'Equity / assets', min: 0.05, max: 0.4, step: 0.01, value: 0.16, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Volatility of assets', min: 0, max: 0.12, step: 0.005, value: 0.04, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Volatility of liabilities', min: 0, max: 0.12, step: 0.005, value: 0.03, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -0.5, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    function upd() {
      const m = 1 / e.value, v = q => (m * a.value) ** 2 + ((m - 1) * l.value) ** 2 - 2 * m * (m - 1) * q * a.value * l.value, s = q => Math.sqrt(Math.max(0, v(q))), X = linspace(-0.5, 1, 60);
      draw(f.plot, { height: 220, x: { domain: [-0.5, 1], label: 'Correlation', format: n1 }, y: { domain: [0, Math.max(0.05, s(-0.5) * 1.08)], label: 'Equity volatility', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, s(x)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, s(r.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Volatility of equity: <b>${p1(s(r.value))}</b></span>`;
      explain(f.calc, [
        ['Multipliers:', T`\frac{A}{E} = ${F(m, 2)},\qquad \frac{A}{E} - 1 = ${F(m - 1, 2)}`],
        ['The asset and the liability part:', T`${F(m, 2)}\cdot ${P(a.value, 1)} = ${P(m * a.value, 1)},\qquad ${F(m - 1, 2)}\cdot ${P(l.value, 1)} = ${P((m - 1) * l.value, 1)}`],
        ['Variance:', T`${F(m * a.value, 3)}^2 + ${F((m - 1) * l.value, 3)}^2 - 2\cdot ${sg(r.value, 2)}\cdot ${F(m * a.value, 3)}\cdot ${F((m - 1) * l.value, 3)} = ${F(v(r.value), 4)}`],
        ['Square root:', T`${P(s(r.value), 1)}`],
      ]);
    }
    upd();
  }

  const vizAct = root => caseLab(root, 'Does it reduce or raise the volatility of equity?', '', [
    ['The bank swaps fixed-rate loans for floating-rate ones, against short deposits.', 0, '', 'Durations come closer.'],
    ['The insurer buys shares for bond-like liabilities.', 1, '', 'Higher volatility, lower correlation, higher capital requirement.'],
    ['Penalty for those who cancel their policy early.', 0, '', 'Payments become more predictable.'],
    ['The insurer writes storm insurance in a single region.', 1, '', 'Large, concentrated claims.'],
    ['Investment result entirely borne by the policyholders (separate accounts).', 0, '', 'Correlation is almost 1.'],
    ['New shares are issued.', 0, '', 'Less leverage.'],
    ['Many small, independent claims instead of a few big ones.', 0, '', 'Law of large numbers.'],
  ], ['Reduces', 'Raises']);

  KT.chapter({
    id: 'cfa3pc/institutional', level: 'III',
    kicker: 'CFA Level III · Portfolio Construction',
    title: 'Portfolio Management for Institutional Investors',
    lead: 'A pension plan, a university, an oil fund and a bank buy the same bonds and shares, but for entirely different reasons. This chapter goes around them: to whom do they owe, when, and how much can they lose?',
    tex: T`\frac{\Delta E}{E} = \frac{\Delta A}{A}\,\htmlClass{c-beta}{\frac{A}{E}} - \frac{\Delta L}{L}\left(\htmlClass{c-prem}{\frac{A}{E} - 1}\right)`,
    legend: [['c-beta', 'leverage on assets'], ['c-prem', 'leverage on liabilities']],
    story: [
      ['in-common', '<path d="M18 26 L60 8 L102 26 Z" fill="currentColor"/><path d="M28 30 V50 M49 30 V50 M71 30 V50 M92 30 V50" stroke="currentColor" stroke-width="5"/><path d="M16 55 H104" stroke="var(--hero-accent)" stroke-width="5"/>', 'Common features', 'Size, governance, models'],
      ['in-pen', '<circle cx="38" cy="20" r="9" fill="currentColor"/><path d="M22 54 C22 34 54 34 54 54 Z" fill="currentColor"/><path d="M68 54 V40 H78 V54 M82 54 V28 H92 V54 M96 54 V14 H106 V54" fill="var(--hero-accent)" stroke="var(--hero-accent)"/>', 'Pension plans', 'Promise or account'],
      ['in-swf', '<path d="M30 56 V20 C30 8 58 8 58 20 V56" fill="none" stroke="currentColor" stroke-width="4"/><path d="M76 54 H104 M80 54 V30 H100 V54 M74 30 H106 L90 18 Z" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Funds and endowments', 'State, university, foundation'],
      ['in-bank', '<rect x="18" y="10" width="34" height="44" fill="currentColor"/><rect x="68" y="10" width="34" height="37" fill="currentColor" opacity=".6"/><rect x="68" y="47" width="34" height="7" fill="var(--hero-accent)"/>', 'Banks and insurers', 'Thin equity, high leverage'],
    ],
    secs: [
      ['in-theory', 'Theory', 'Theory: portfolios for those who owe', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Institutional investor</b><p>Organisation investing for others: pension plan, state fund, endowment, bank, insurer.</p></div>
<div><b>Defined benefit</b><p>The pension is promised; the employer (sponsor) bears the risk.</p></div>
<div><b>Defined contribution</b><p>The payment is fixed; the employee bears the risk.</p></div>
<div><b>Funded ratio</b><p>Assets divided by the present value of promises.</p></div>
<div><b>Sovereign wealth fund</b><p>Investment fund owned by a state.</p></div>
<div><b>Endowment, foundation</b><p>Wealth that supports an institution or a public cause.</p></div>
<div><b>Spending rule</b><p>Formula for how much may be paid out each year.</p></div>
<div><b>Principal–agent problem</b><p>The one who decides is not the one whose money it is.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1875 the American Express Company introduced one of the first corporate pension plans in the United States. The first sovereign wealth fund, that of Kuwait, was founded in 1953, before the country became independent. As for the best-known failure: in 2022 British pension plans using leveraged, liability-driven strategies had to sell government bonds at the same time when yields jumped, so that the central bank had to step in. Those who matched their liabilities were right on average, but had not planned the liquidity. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>An institution’s portfolio can be derived from its liabilities. The clearer the liability, the more the portfolio adapts to it (bank, insurer, closed pension plan). The longer and freer the promise, the more risk and illiquidity can be taken (savings fund, university).</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Liabilities are known.</b> Length of life, wages, claims are estimates; discount rates are set by regulation or accounting.</p>
<p><b>2. The horizon is long.</b> Until money is suddenly needed. Then the horizon shrinks to days.</p>
<p><b>3. The board is patient.</b> Members change, and bad years lead to political pressure.</p>
<p><b>4. Correlations hold.</b> The equity of banks relies on assets and liabilities moving together.</p>
</div>`],
      ['in-common', 'Common features', 'What do institutional investors have in common?', T`
<viz who>
<table class="t"><tr><th>Feature</th><th>What does it mean?</th></tr>
<tr><td>Size</td><td>large: own staff, private investments, lower cost; but too large for small managers’ funds. Small: outside managers, consultants</td></tr>
<tr><td>Horizon</td><td>long in general; banks and insurers shorter</td></tr>
<tr><td>Regulation</td><td>protection of clients, stability of institutions, fairness of markets</td></tr>
<tr><td>Governance</td><td>board sets policy, staff implements; audit and risk functions are independent</td></tr>
<tr><td>Principal–agent problem</td><td>managed by fees, policy statement, and control of conflicts of interest</td></tr></table>
<viz mod>
<h3>What should the policy statement contain?</h3>
<p>Mission and goal; return target; risk tolerance (volatility, shortfall, funded ratio); constraints (law, tax, accounting, liquidity); allocation with ranges; use of leverage, derivatives and illiquid assets; benchmark; responsibilities; reporting.</p>`],
      ['in-pen', 'Pension plans', 'Defined benefit and defined contribution plans', T`
<table class="t"><tr><th></th><th>Defined benefit</th><th>Defined contribution</th></tr>
<tr><td>Payment</td><td>by formula (years, wage)</td><td>whatever has accumulated</td></tr>
<tr><td>Investment risk</td><td>employer</td><td>employee</td></tr>
<tr><td>Longevity risk</td><td>shared in the pool; employer</td><td>individual</td></tr>
<tr><td>Decision</td><td>the plan</td><td>employee, from offered options (default: life-cycle fund)</td></tr>
<tr><td>Changing jobs</td><td>more difficult</td><td>account can be taken along</td></tr></table>
<viz db>
<p><b>Factors of the liability:</b> service, wages, vesting, turnover, retirement age, length of life, and the discount rate. <b>Liquidity:</b> depends on the ratio of retired to active members, lump sums, early retirement, and the funded ratio.</p>
<viz spo>
<p><b>Ways to manage risk:</b> liability-driven investing (for well-funded plans); risk-factor diversification; defensive assets, if the sponsor pays more. <b>Accounting:</b> an underfunded plan appears as a liability on the balance sheet of the sponsor. <b>Return target:</b> assets should grow at least as fast as liabilities, considering contributions.</p>`],
      ['in-swf', 'Funds and endowments', 'Sovereign wealth funds, endowments, foundations', T`
<viz swf>
<table class="t"><tr><th>Type</th><th>Horizon, liquidity</th><th>Typical assets</th></tr>
<tr><td>budget stabilization</td><td>short, high</td><td>government bonds, cash</td></tr>
<tr><td>development</td><td>medium to long</td><td>domestic projects</td></tr>
<tr><td>savings</td><td>very long, low</td><td>shares, private assets</td></tr>
<tr><td>reserve</td><td>very long, medium to low</td><td>shares and bonds, few illiquid</td></tr>
<tr><td>pension reserve</td><td>long, low until payments start</td><td>shares, alternatives</td></tr></table>
<p>The voluntary <b>Santiago Principles</b> (2008) ask for a clear mission, independence, transparency and accountability.</p>
<table class="t"><tr><th></th><th>University endowment</th><th>Private foundation</th></tr>
<tr><td>Purpose</td><td>supports one institution</td><td>grants for many causes</td></tr>
<tr><td>Payment</td><td>flexible, rule-based, 4 to 6%</td><td>required (United States: at least 5% + investment costs)</td></tr>
<tr><td>Donations</td><td>continuous</td><td>usually a single founder</td></tr>
<tr><td>Horizon</td><td>perpetual</td><td>perpetual or limited life</td></tr>
<tr><td>Debt</td><td>often issues bonds</td><td>rarely</td></tr>
<tr><td>Risk tolerance</td><td>high</td><td>somewhat lower</td></tr></table>
<viz spend>
<div class="fcard"><span class="flabel">Hybrid spending rule</span>$$S_t = w\,S_{t-1}(1+\pi) + (1-w)\,s\,\overline{AUM}_{t}$$</div>`],
      ['in-bank', 'Banks and insurers', 'Banks and insurers', T`
<deal bank>
<viz dur>
<viz vol>
<div class="fgrid">
<div class="fcard"><span class="flabel">Duration of equity</span>$$\footnotesize D_E = \frac{A}{E}D_A - \left(\frac{A}{E}-1\right)D_L\frac{\Delta i}{\Delta y}$$</div>
<div class="fcard"><span class="flabel">Variance of equity</span>$$\scriptsize\begin{aligned}\sigma_E^2 ={}& k^2\sigma_A^2 + (k-1)^2\sigma_L^2\\ & - 2k(k-1)\rho\,\sigma_A\sigma_L\\ k ={}& A/E\end{aligned}$$</div>
</div>
<viz act>
<table class="t"><tr><th></th><th>Life insurer</th><th>Property insurer</th><th>Bank</th></tr>
<tr><td>Liabilities</td><td>long, quite predictable</td><td>short, uncertain amount and date</td><td>deposits: on demand, but in practice stable; notes</td></tr>
<tr><td>Assets</td><td>long corporate and government bonds, private debt</td><td>shorter, liquid bonds</td><td>loans, liquid securities</td></tr>
<tr><td>Special risk</td><td>cancellation when yields rise; longevity</td><td>catastrophe</td><td>run on the bank, credit losses</td></tr></table>
<p><b>Regulation</b> requires more capital for riskier assets, which makes shares expensive to hold. The accounting, regulatory and economic value of the same assets can differ.</p>`],
      ['in-prac', 'In practice', 'How is it done in practice? Yearly review of a pension plan', T`
<ol class="steps">
<li><b>Liabilities</b><span class="who">actuary</span><p>Present value 620 million, duration 14, 38% of members retired.</p></li>
<li><b>Assets</b><p>590 million, duration of the whole portfolio 4. Funded ratio 95%.</p></li>
<li><b>What if?</b><span class="who">risk manager</span><p>Yields fall by one point: liabilities +87, assets +24. Funded ratio 87%.</p></li>
<li><b>Sponsor</b><p>Can add at most 15 million a year.</p></li>
<li><b>Decision</b><span class="who">board</span><p>Hedge ratio from 27% to 60% with long bonds and swaps; shares from 50% to 40%.</p></li>
<li><b>Glide path</b><p>Whenever the funded ratio rises by 5 points, another 5% goes from shares to bonds.</p></li>
<li><b>Liquidity</b><p>Collateral for two years of payments and a 2-point rise in yields.</p></li>
<li><b>Policy statement updated</b><p>New ranges, benchmark: the liabilities.</p></li>
</ol>`],
    ],
    deals: {
      bank: { w: 740, h: 250, aria: 'Balance sheet of a bank', nodes: { D: { x: 110, y: 50, label: 'Depositors', sub: 'short-term', kind: 'me', w: 140 }, B: { x: 370, y: 110, label: 'Bank', sub: 'assets 100, equity 10', kind: 'bank', w: 170 }, S: { x: 110, y: 175, label: 'Shareholders', sub: 'first loss', kind: 'me', w: 140 }, L: { x: 630, y: 50, label: 'Borrowers', sub: 'loans', kind: 'mkt', w: 130 }, G: { x: 630, y: 175, label: 'Securities', sub: 'liquid reserve', kind: 'mkt', w: 130 } }, edges: [{ from: 'D', to: 'B', label: '90', color: 'c1' }, { from: 'S', to: 'B', label: '10', color: 'c3' }, { from: 'B', to: 'L', label: '75', color: 'c4' }, { from: 'B', to: 'G', label: '25', color: 'c4' }], caption: 'If assets lose 3%, equity loses 30%. If depositors take out more than 25, loans have to be sold.' },
    },
    viz: { who: vizWho, mod: vizMod, db: vizDb, spo: vizSpo, swf: vizSwf, spend: vizSpend, dur: vizDur, vol: vizVol, act: vizAct },
    qa: [
      ['Compare the Norway, endowment and Canada models.', 'The Norway model invests in listed shares and bonds, almost passively, cheaply and transparently. The endowment model has a high weight of alternatives with outside managers; it is expensive, and needs access and size. The Canada model also has many alternatives, but managed by an inside team and measured against a reference portfolio, which requires strong governance.', ['passive, cheap', 'alternatives, outside', 'inside team, reference portfolio']],
      ['What influences the risk tolerance of a defined benefit plan?', 'The funded ratio, the financial strength of the sponsor and the size of the plan relative to it, the connection between the business of the sponsor and the investments, the plan design such as early retirement or lump sums, and the workforce: a young workforce with few retired members allows more risk.', ['funded ratio', 'sponsor', 'design, workforce']],
      ['Why does a budget stabilization fund invest differently from a savings fund?', 'Its money may be needed at any time when revenue falls, so it has a short horizon, high liquidity need and low tolerance for loss; it holds safe bonds and avoids assets linked to the main export of the country. A savings fund serves later generations, so shares and illiquid assets are suitable for it.', ['short, liquid, safe', 'not linked to the export', 'savings: long']],
      ['What are the advantages and disadvantages of the spending rules?', 'The constant growth rule gives a predictable budget, but does not react to losses and may consume the capital. The market value rule protects the endowment, but spending fluctuates with the market. The hybrid rule is a weighted average of the two, and is therefore a compromise.', ['stable, risky for capital', 'pro-cyclical', 'hybrid: weight w']],
      ['How can a bank reduce the volatility of its equity?', 'By less leverage, less volatile and better diversified assets, bringing the durations of assets and liabilities closer so that their correlation is higher, penalties for early withdrawal, and hedging with derivatives. The price is usually lower expected return.', ['leverage', 'duration, correlation', 'quality of assets']],
    ],
    probs: [
      ['Calculate the equity duration (4 points)', 'Equity is 8% of assets. The duration of assets is 2.5, of liabilities 2.0. If asset yields change by 100 basis points, those of liabilities change by 90. What is the effect of a 0.5% rise?', [
        ['Leverage', T`$$1/0.08 = 12.5$$`],
        ['Duration', T`$$12.5\cdot 2.5 - 11.5\cdot 2.0\cdot 0.9 = 10.55$$`],
        ['Effect', T`$$-10.55\cdot 0.5 = -5.3\%$$`]]],
      ['Calculate the volatility of equity (4 points)', 'Equity 25% of assets; volatility of assets 5%, of liabilities 4%, correlation 0.6.', [
        ['Leverage', T`$$k = 4$$`],
        ['Variance', T`$$0.2^2 + 0.12^2 - 2\cdot 0.6\cdot 0.2\cdot 0.12 = 0.0256$$`],
        ['Volatility', T`$$16\%$$`]]],
      ['Calculate the spending (4 points)', 'Last year’s spending 24 million, average endowment value 460 million, spending rate 5%, w = 0.6, inflation 3%.', [
        ['Hybrid rule', T`$$0.6\cdot 24\cdot 1.03 + 0.4\cdot 0.05\cdot 460$$`],
        ['Result', T`$$14.83 + 9.20 = 24.03\ \text{million}$$`]]],
      ['Evaluate a claim (4 points)', '“If we add private equity, our expected return rises from 6.5% to 7%, so we may discount our pension promises at 7%, and we are better funded.” Do you agree?', [
        ['Verdict', 'No, not economically.'],
        ['Reason', 'The value of the promise depends on its own risk, not on the assets behind it.'],
        ['Consequence', 'A higher rate lowers the reported liability and hides the added risk; contributions may become too low.']]],
      ['Recommend (5 points)', 'A pension plan is 102% funded, closed to new members; the sponsor is a heavily indebted airline. 65% of assets are shares. Give your recommendation and three reasons.', [
        ['Recommendation', 'Liability-driven investing: longer bonds, far fewer shares, a small growth part.'],
        ['Reasons', 'Well funded, so nothing has to be made up. The sponsor could not pay more. A closed plan has a shortening horizon and growing payments.'],
        ['Also', 'Avoid airline and tourism shares.']]],
    ],
    vignette: '<p><b>Case.</b> Consultant Ingrid Boateng visits four institutions in one week. The pension plan of Fjordline Cruises is 88% funded; the sponsor is indebted and its business is cyclical, more than half of members have retired. The state of Orovia founded a fund for times when the price of lithium falls. The endowment of Kestrel University (800 million) spent 36 million last year; it uses a hybrid rule with w = 0.75, a rate of 4.5% and inflation of 2%; the average value is 820 million.</p><p>Tideway Bank’s equity is 10% of its assets; the duration of assets is 3.0, of liabilities 2.5, and liability yields move by 0.8 for each unit change in asset yields. The volatility of its assets is 3%, of its liabilities 2%, the correlation 0.5.</p><p>A foundation with 60 million, two employees and no connections would like to copy the endowment model of the largest universities.</p>',
    mcq: [
      ['The risk tolerance of Fjordline’s pension plan is:', ['low', 'high', 'the same as that of a savings fund'], 0, 'Weak sponsor, underfunded, many retired.'],
      ['The Orovian fund is a:', ['budget stabilization fund', 'savings fund', 'development fund'], 0, 'It is to support the budget when income from raw materials fails. A savings fund would convert the resource into wealth for later generations.'],
      ['What should it not buy?', ['shares of battery and lithium companies', 'short government bonds', 'deposits in foreign currency'], 0, 'They would fall together with the revenue.'],
      ['Kestrel’s spending this year:', ['36.8 million', '36.9 million', '27.5 million'], 0, '0.75·36·1.02 + 0.25·0.045·820 = 27.54 + 9.23.'],
      ['Weight w = 1 would mean:', ['constant growth rule', 'market value rule', 'no spending'], 0, 'Then spending follows only last year’s amount increased by inflation. With w = 0 only the average market value would count.'],
      ['The duration of Tideway’s equity:', ['12.0', '7.5', '30.0'], 0, '10·3 − 9·2.5·0.8.'],
      ['Asset yields fall by 0.25%. The value of equity:', ['rises by 3.0%', 'falls by 3.0%', 'rises by 0.25%'], 0, 'Duration of equity = 10 · 3.0 − 9 · 2.5 · 0.8 = 12. With yields falling by 0.25%, equity rises by 12 · 0.25% = 3.0%.'],
      ['The volatility of Tideway’s equity is approximately:', ['26%', '12%', '48%'], 0, '√(0.09 + 0.0324 − 0.054) = 0.262.'],
      ['Which would reduce it?', ['a higher correlation between assets and liabilities', 'more leverage', 'more volatile assets'], 0, 'The question is the volatility of equity. If assets and liabilities move together, their changes cancel; leverage and risky assets increase it.'],
      ['For the foundation the endowment model is:', ['not suitable, due to size and access', 'ideal', 'prescribed by law'], 0, 'The model relies on access to first-class managers, a large staff and long lock-ups. Two employees cannot replace that.'],
      ['In a defined contribution plan investment risk is borne by:', ['the employee', 'the employer', 'the state'], 0, 'The employer only owes the contribution. What becomes of it depends on the employee’s account.'],
      ['A higher discount rate makes the reported funded ratio:', ['higher', 'lower', 'unchanged'], 0, 'Liabilities become smaller.'],
    ],
    sum: {
      formulas: [['funded ratio', T`$\frac{\text{assets}}{PV(\text{liabilities})}$`, ''], ['change of equity', T`$\frac{\Delta A}{A}\frac{A}{E} - \frac{\Delta L}{L}\left(\frac{A}{E}-1\right)$`, ''], ['equity duration', T`$\frac{A}{E}D_A - \left(\frac{A}{E}-1\right)D_L\frac{\Delta i}{\Delta y}$`, ''], ['equity variance', T`$k^2\sigma_A^2 + (k-1)^2\sigma_L^2 - 2k(k-1)\rho\sigma_A\sigma_L$`, 'k = A/E'], ['hybrid spending', T`$w S_{t-1}(1+\pi) + (1-w)s\overline{AUM}_t$`, ''], ['needed return', 'spending + inflation + costs', '']],
      mistakes: [['Every institution has a long horizon.', 'Banks, stabilization funds and closed plans do not.'], ['Equal durations, no risk.', 'Leverage and yield sensitivity count, too.'], ['The endowment model is best for everyone.', 'Needs size and access.'], ['Riskier assets reduce the liability.', 'Only on paper.']],
      terms: [['sponsor', 'employer behind the pension plan'], ['vesting', 'when the right to a pension becomes final'], ['reference portfolio', 'simple passive portfolio used as the yardstick'], ['pro-cyclical', 'moves together with the market'], ['run', 'many clients withdraw at once'], ['separate account', 'assets whose result belongs to the policyholder']],
      goals: [['Common features, investment policy, models', '<a href="#in-common">Part 1</a>, T1'], ['Pension plans: stakeholders, liabilities, risk', '<a href="#in-pen">Part 2</a>, T2, P4–P5'], ['State funds, endowments, foundations', '<a href="#in-swf">Part 3</a>, T3–T4, P3'], ['Banks and insurers', '<a href="#in-bank">Part 4</a>, T5, P1–P2']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pc/wealth">An Overview of Private Wealth Management</a>. Next: <a href="#/cfa3pc/trading">Trading Costs and Electronic Markets</a>. A full case: <a href="#/cfa3pc/swf">Case Study: Institutional</a>.',
    },
    defs: { A: ['Assets', ''], E: ['Equity', 'What remains for the owners.'], L: ['Liabilities', ''], DE: ['Duration of equity', ''], DA: ['Duration of assets', ''], DL: ['Duration of liabilities', ''], i: ['Change of liability yields', ''], y: ['Change of asset yields', ''], k: ['Leverage', 'Assets / equity.'], s: ['Volatility', 'E: equity, A: assets, L: liabilities.'], r: ['Correlation of assets and liabilities', ''], S: ['Spending', 't: year.'], w: ['Weight of the constant growth rule', ''], p: ['Inflation', ''], q: ['Spending rate', ''], U: ['Average market value of the endowment', ''], PV: ['Present value', '']},
    symbols: [['A', 'A'], ['E', 'E'], ['L', 'L'], [T`\Delta A`, 'A'], [T`\Delta E`, 'E'], [T`\Delta L`, 'L'], ['D_E', 'DE'], ['D_A', 'DA'], ['D_L', 'DL'], [T`\Delta i`, 'i'], [T`\Delta y`, 'y'], ['k', 'k'], [T`\sigma_E^2`, 's'], [T`\sigma_A^2`, 's'], [T`\sigma_L^2`, 's'], [T`\sigma_A`, 's'], [T`\sigma_L`, 's'], [T`\rho`, 'r'], ['S_t', 'S'], ['S_{t-1}', 'S'], ['w', 'w'], [T`\pi`, 'p'], ['s', 'q'], ['PV', 'PV']],
    terms: [['lump sum', 'The whole amount in one payment.'], ['life-cycle fund', 'Becomes more cautious as retirement approaches.'], ['actuary', 'Expert who calculates insurance and pension liabilities.'], ['glide path', 'Planned gradual reduction of risk.'], ['hedge ratio', 'Share of liability interest rate risk covered by the assets.'], ['collateral', 'Security given for a contract.']],
  });
})();
