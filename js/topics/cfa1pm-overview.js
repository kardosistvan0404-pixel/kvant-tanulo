/* CFA Level I · Portfolio Management · Reading 85: Portfolio Management: An Overview
   Also covers net asset value and the creation of ETF shares in more depth. Follows the objectives of the 2026 reading.
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, linspace } = KT.tools;

  function vizPension(root) {
    const f = frame(root, 'Two pensions, two risk bearers', 'Salary at the start 30,000 a year, growing by 3%. DC: the firm pays in a part of the salary every year. DB: 1.5% of the final salary for each year. The pension is paid for 20 years.');
    const y = slider(f.ctr, { label: 'Years of work', min: 5, max: 45, step: 1, value: 35, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Contribution (DC)', min: 0.03, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Return on investments', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    function calc(R) { let A = 0, S = 30000; for (let t = 0; t < y.value; t++) { S = 30000 * 1.03 ** t; A = A * (1 + R) + c.value * S; } const an = R > 1e-9 ? (1 - (1 + R) ** -20) / R : 20; return { A, S, dc: A / an, db: 0.015 * y.value * S, need: 0.015 * y.value * S * an }; }
    function upd() {
      const X = linspace(0, 0.1, 81), v = calc(r.value), mx = Math.max(...X.map(x => calc(x).dc), v.db);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 0.1], label: 'Return on investments', format: p0 }, y: { domain: [0, mx * 1.08], label: 'Yearly pension', format: n0 }, legend: [{ label: 'defined contribution (DC)', color: C2 }, { label: 'defined benefit (DB)', color: C3 }], series: [{ type: 'line', data: X.map(x => [x, calc(x).dc]), color: C2, width: 3 }, { type: 'hline', value: v.db, color: C3 }, { type: 'points', data: [[r.value, v.dc]], color: C2, r: 7 }, { type: 'points', data: [[r.value, v.db]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>DC pension: <b>${n0(v.dc)}</b></span><span>DB pension: <b>${n0(v.db)}</b></span><span>Final salary: <b>${n0(v.S)}</b></span>`;
      explain(f.calc, [
        ['DB: the formula is promised, the return is not in it.', T`1.5\%\cdot ${y.value}\cdot ${F(v.S, 0)} = ${F(v.db, 0)}`],
        ['For this the firm must have this much at the time of retirement. If the return is lower, it has to pay in more:', T`${F(v.need, 0)}`],
        ['DC: the account at the time of retirement, and what can be paid from it for 20 years:', T`${F(v.A, 0)}\ \rightarrow\ ${F(v.dc, 0)}\ \text{per year}`],
        ['The green line is horizontal: the employee does not feel the return. The other one depends entirely on it.', null],
      ]);
    }
    upd();
  }

  function vizNav(root) {
    const f = frame(root, 'Open-end fund, closed-end fund, ETF', 'The same portfolio in three forms. Demand suddenly rises. What happens to the price?');
    const d = slider(f.ctr, { label: 'Excess demand', min: -0.2, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost of ETF creation', min: 0, max: 0.02, step: 0.001, value: 0.003, format: p1 }, upd);
    function upd() {
      const nav = 50, o = nav, cl = nav * (1 + d.value), e = nav * (1 + Math.max(-c.value, Math.min(c.value, d.value))), K = [['Open-end', o, 0], ['ETF', e, 1], ['Closed-end', cl, 2]], col = [C1, C3, C2];
      f.plot.innerHTML = bars(K.map(([l, v, i]) => ({ label: l, w: v * 1.25, color: col[i], text: n2(v) })));
      f.out.innerHTML = `<span>NAV: <b>50.00</b></span><span>Closed-end: <b>${d.value >= 0 ? 'premium' : 'discount'} ${p1(Math.abs(cl / nav - 1))}</b></span><span>ETF: <b>${p1(e / nav - 1)}</b></span>`;
      explain(f.calc, [
        ['Open-end fund: the fund itself issues and redeems at NAV. The price is always 50.', null],
        ['Closed-end fund: the number of shares is fixed, so demand moves the price.', T`50\cdot(1 + ${PP(d.value, 0)}) = ${F(cl)}`],
        [Math.abs(d.value) > c.value ? `ETF: the price would move away from NAV by more than the cost, so it is worth ${d.value > 0 ? 'creating' : 'redeeming'} shares. This pushes the price back.` : 'ETF: the difference is smaller than the cost, so nobody intervenes.', Math.abs(d.value) > c.value ? T`50\cdot(1 ${d.value > 0 ? '+' : '-'} ${P(c.value, 1)}) = ${F(e)}` : null],
      ]);
    }
    upd();
  }

  function vizFee(root) {
    const f = frame(root, 'What do fees take away?', 'An investment of 10,000. The same gross return, two different fees.');
    const r = slider(f.ctr, { label: 'Gross return', min: 0.02, max: 0.1, step: 0.005, value: 0.07, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Fee of the active fund', min: 0.005, max: 0.03, step: 0.001, value: 0.016, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Fee of the index fund', min: 0, max: 0.01, step: 0.0005, value: 0.0015, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 5, max: 40, step: 1, value: 30, format: n0 }, upd);
    function upd() {
      const V = (e, t) => 10000 * ((1 + r.value) * (1 - e)) ** t, X = linspace(0, n.value, 81), va = V(a.value, n.value), vb = V(b.value, n.value), v0 = V(0, n.value);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, n.value], label: 'Year', format: n0 }, y: { domain: [0, v0 * 1.05], label: 'Value', format: n0 }, legend: [{ label: 'index fund', color: C3 }, { label: 'active fund', color: C2 }], series: [{ type: 'line', data: X.map(t => [t, V(b.value, t)]), color: C3, width: 3 }, { type: 'line', data: X.map(t => [t, V(a.value, t)]), color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Index fund: <b>${n0(vb)}</b></span><span>Active fund: <b>${n0(va)}</b></span><span>Difference: <b>${n0(vb - va)}</b></span>`;
      explain(f.calc, [
        ['Index fund:', T`10{,}000\cdot\left[(1 + ${P(r.value, 1)})(1 - ${P(b.value, 2)})\right]^{${n.value}} = ${F(vb, 0)}`],
        ['Active fund:', T`10{,}000\cdot\left[(1 + ${P(r.value, 1)})(1 - ${P(a.value, 1)})\right]^{${n.value}} = ${F(va, 0)}`],
        ['By this much the active manager would have to beat the index every year just to break even:', T`\frac{1 - ${P(b.value, 2)}}{1 - ${P(a.value, 1)}} - 1 = ${P((1 - b.value) / (1 - a.value) - 1, 2)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1pm/overview',
    kicker: 'CFA Level I · Portfolio Management · Reading 85',
    title: 'Portfolio Management: An Overview',
    lead: 'A nurse saving for a pension, a university whose fund has been paying scholarships for 300 years, an insurer that may have to pay tomorrow: all of them invest, but they need entirely different portfolios. This chapter shows how a portfolio is made step by step, who the investors are, who bears the risk of a pension, and which wrapping (fund, ETF, own account) is good for what.',
    story: [
      ['po-proc', '<circle cx="24" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="12" fill="var(--hero-accent)"/><circle cx="96" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="3"/><path d="M37 32 H47 M73 32 H83" stroke="currentColor" stroke-width="3"/>', 'Process', 'Plan, execute, feedback'],
      ['po-inv', '<circle cx="28" cy="22" r="8" fill="var(--hero-accent)"/><path d="M16 50 C16 36 40 36 40 50" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M58 54 V30 L82 14 L106 30 V54 Z M74 54 V40 H90 V54" fill="none" stroke="currentColor" stroke-width="3"/>', 'Investors', 'Individuals, institutions'],
      ['po-pen', '<path d="M14 50 L106 16" stroke="var(--hero-accent)" stroke-width="5"/><path d="M14 32 H106" stroke="currentColor" stroke-width="3"/>', 'Pensions', 'Who bears the risk?'],
      ['po-fund', '<path d="M16 20 H52 V48 H16 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M68 20 H104 V48 H68 Z" fill="var(--hero-accent)"/><path d="M52 28 H68 M68 40 H52" stroke="currentColor" stroke-width="3"/>', 'Funds', 'NAV, ETF, closed-end'],
    ],
    secs: [
      ['po-theory', 'Theory', 'Theory: look at the whole', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Portfolio approach</b><p>We judge each investment by what it adds to the whole.</p></div>
<div><b>IPS</b><p>Investment policy statement: written goals, constraints and rules.</p></div>
<div><b>Benchmark</b><p>Yardstick, usually an index.</p></div>
<div><b>Rebalancing</b><p>Restoring the original weights.</p></div>
<div><b>Institutional investor</b><p>Pension fund, insurer, bank, foundation.</p></div>
<div><b>Defined contribution (DC)</b><p>Fixed is what is paid in, not what is paid out.</p></div>
<div><b>Defined benefit (DB)</b><p>The pension is promised.</p></div>
<div><b>NAV</b><p>Net asset value: value of the portfolio per share.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1774 an Amsterdam merchant, <b>Abraham van Ketwich</b>, started a fund for people of modest means after a financial crisis. It was called <i>Eendragt Maakt Magt</i>, “Unity makes strength”. The money of small investors was put into bonds of ten different regions, from Denmark to plantations in the Caribbean, so that a single default would not ruin them. It issued two thousand shares, and no more: it was thus a closed-end fund. It promised diversification with little money, which is what funds have sold ever since. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a good share is not necessarily a good addition</h3>
<p>If somebody puts everything into the share they consider best, they bear a risk for which nobody pays. The question is not “is this a good investment?”, but “<b>is it good for the whole?</b>”. A modest one that rises when the rest falls may be worth more than another winner.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The goal of the investor is known.</b> Without it no portfolio is good or bad. This is why everything starts with the IPS.</p>
<p><b>2. Diversification works.</b> In ordinary times. In a crisis (2008) correlations rise, and the benefit shrinks.</p>
<p><b>3. The manager acts in the interest of the client.</b> The fee structure must support this.</p>
<p><b>4. Circumstances change.</b> So planning is not a single event but a cycle.</p>
</div>`],
      ['po-port', 'Whole', 'The portfolio approach', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Diversification ratio</span>$$\frac{\sigma\text{ of the equally weighted portfolio}}{\text{average }\sigma\text{ of one security}}$$</div></div>
<p>If a share fluctuates by 30% on average, and the equally weighted portfolio by 19%, the ratio is 0.63. <b>The smaller, the better.</b> If it is 1, diversification brought nothing. It is a quick indicator; equal weights do not necessarily give the least risk.</p>`],
      ['po-proc', 'Process', 'Three steps of the process', T`
<ol class="steps">
<li><b>Planning</b><span class="who">client, adviser</span><p>Goals, risk tolerance, horizon, tax, liquidity, special needs. The result: the <b>IPS</b> with a benchmark. To be reviewed every few years, and whenever something important changes.</p></li>
<li><b>Execution</b><span class="who">manager</span><p>Asset allocation: how much in shares, bonds, real estate? Often <b>top-down</b>: from the economic outlook to asset classes. Then the choice of securities, often <b>bottom-up</b>: which one is cheap? Finally trading.</p></li>
<li><b>Feedback</b><span class="who">manager, client</span><p>Monitoring and <b>rebalancing</b>, then measuring performance against the benchmark.</p></li>
</ol>
<deal cycle>`],
      ['po-inv', 'Investors', 'Types of investors', T`
<table class="t"><tr><th>Investor</th><th>Risk tolerance</th><th>Horizon</th><th>Liquidity need</th><th>Income need</th></tr>
<tr><td>Individual</td><td colspan="4">depends on the person and the stage of life</td></tr>
<tr><td>DB pension fund</td><td>high</td><td>long</td><td>low</td><td>high if many are retired, low if members are young</td></tr>
<tr><td>Endowment, foundation</td><td>high</td><td>long</td><td>low</td><td>covers planned spending</td></tr>
<tr><td>Bank</td><td>low</td><td>short</td><td>high</td><td>pays interest on deposits</td></tr>
<tr><td>Life insurer</td><td>low</td><td>long</td><td>high</td><td>low</td></tr>
<tr><td>Property and casualty insurer</td><td>low</td><td>short</td><td>high</td><td>low</td></tr>
<tr><td>Sovereign wealth fund</td><td colspan="4">depends on its purpose</td></tr></table>
<div class="compare">
<div><b>Endowment</b><p>Constant support of a given institution, for example a university.</p></div>
<div><b>Foundation</b><p>Supports charitable causes or research, by means of grants.</p></div>
</div>
<p>Both would like to spend forever, so the <b>real value</b> of the assets must be preserved. The goal of a bank is to earn more on loans than it pays on deposits. An investment company (fund manager) handles the money of others in a style laid down in advance.</p>`],
      ['po-pen', 'Pensions', 'Defined contribution and defined benefit plans', T`
<viz pension>
<table class="t"><tr><th></th><th>DC</th><th>DB</th></tr>
<tr><td>What is fixed?</td><td>the contribution</td><td>the pension</td></tr>
<tr><td>Who bears investment risk?</td><td><b>employee</b></td><td><b>employer</b></td></tr>
<tr><td>Who decides on investments?</td><td>employee, from what is offered</td><td>fund of the employer</td></tr>
<tr><td>If returns are poor</td><td>smaller pension</td><td>the firm pays in more</td></tr>
<tr><td>Usual formula</td><td>x% of salary each year</td><td>years · percent · final salary</td></tr></table>
<p>Example of DB: 2% for each year, 30 years of service, final salary 45,000 euros. Pension: $2\%\cdot 30\cdot 45{,}000 = 27{,}000$ euros a year for life.</p>`],
      ['po-ind', 'Industry', 'The asset management industry', T`
<p>Asset managers are on the <b>buy side</b>: they invest the money of clients. Brokers and investment banks, who sell securities and research, are on the <b>sell side</b>.</p>
<table class="t"><tr><th>Division</th><th>Types</th></tr>
<tr><td>By range</td><td><b>full-service</b>: everything; <b>specialist</b>: one style or asset class; <b>multi-boutique</b>: holding of several specialists</td></tr>
<tr><td>By style</td><td><b>active</b>: wants to beat the index; <b>passive</b>: wants to follow it, or one factor (<b>smart beta</b>)</td></tr>
<tr><td>By assets</td><td><b>traditional</b>: shares, bonds; <b>alternative</b>: private equity, hedge funds, real estate; larger margins</td></tr></table>
<viz fee>
<h3>Three trends</h3>
<div class="compare">
<div><b>Passive management grows</b><p>Cheaper, and it is doubtful whether active managers can beat efficient markets after fees. Its share of revenue is smaller than its share of assets.</p></div>
<div><b>Data explosion</b><p>More and more data, faster processing, more spending on technology.</p></div>
<div><b>Robo-advisers</b><p>An algorithm asks questions and recommends a portfolio, cheaply. Attracts the young and those with less money, and new entrants to the industry.</p></div>
</div>`],
      ['po-fund', 'Funds', 'Funds and other pooled investments', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Net asset value per share</span>$$NAV = \frac{\text{assets} - \text{liabilities}}{\text{number of shares}}$$</div></div>
<viz nav>
<table class="t"><tr><th></th><th>Open-end fund</th><th>Closed-end fund</th><th>ETF</th></tr>
<tr><td>Purchase</td><td>from the fund</td><td>on an exchange</td><td>on an exchange</td></tr>
<tr><td>Price</td><td>NAV, calculated at the end of the day</td><td>market price, may differ much from NAV</td><td>market price, close to NAV, during the day</td></tr>
<tr><td>Number of shares</td><td>changes daily</td><td>fixed</td><td>changes by creation and redemption</td></tr>
<tr><td>Style</td><td>both</td><td>usually active</td><td>usually passive</td></tr>
<tr><td>Short sale, purchase on margin</td><td>no</td><td>yes</td><td>yes</td></tr>
<tr><td>Costs</td><td>management fee; with a <b>load</b> fund also at entry or exit</td><td>management fee, commission, spread</td><td>low management fee, commission, spread</td></tr>
<tr><td>Tax</td><td>redemption by others may cause a taxable gain</td><td></td><td>typically more favourable</td></tr></table>
<h3>How does an ETF stay close to its NAV?</h3>
<deal etf>
<p>Certain large dealers, the <b>authorized participants</b>, may exchange the basket of shares for ETF shares with the issuer, in large blocks (for example 50 thousand). If the ETF is dearer than the basket, they buy the basket, exchange it and sell the ETF. If it is cheaper, the reverse. This is arbitrage, and pushes the price back. As shares move <i>in kind</i>, the fund does not have to sell, so there is no taxable gain.</p>
<p><b>Why does an ETF still deviate from its index?</b> Fees, sampling instead of full replication, changes of the index, cash from dividends, time zones. The measure is the <b>tracking error</b>: volatility of the difference in returns.</p>
<h3>Types of funds</h3>
<table class="t"><tr><th>Type</th><th>Feature</th></tr>
<tr><td>Money market fund</td><td>very short debt; NAV is usually kept at 1, but it has already happened that it fell</td></tr>
<tr><td>Bond fund</td><td>by maturity, rating, issuer</td></tr>
<tr><td>Share fund</td><td>index fund, or active: higher fee, more trading, more tax</td></tr>
<tr><td>Separately managed account</td><td>one owner, no shares, tailored</td></tr>
<tr><td>Hedge fund, private equity, venture capital</td><td>less regulated, for wealthy investors, large minimum</td></tr></table>`],
      ['po-prac', 'In practice', 'How is it done in practice? One year of a foundation', T`
<p>The “Bright Valley” foundation (25 million) pays scholarships. It wants to spend 4% a year forever.</p>
<ol class="steps">
<li><b>Planning, January</b><span class="who">board, adviser</span><p>Needed: 4% + 2% inflation + 0.5% costs = 6.5% a year. Horizon: infinite. Liquidity: 1 million a year. The IPS: 60% shares, 30% bonds, 10% real estate; deviation of at most 5 percentage points.</p></li>
<li><b>Execution, February</b><span class="who">manager</span><p>World share index ETF, bond fund, two REITs. The cost is 0.25% on average.</p></li>
<li><b>Feedback, July</b><p>Shares have risen by 18%, bonds have fallen by 2%. The share weight is now 65.3%, outside the band.</p></li>
<li><b>Rebalancing</b><p>Shares for 1.4 million are sold, bonds are bought.</p></li>
<li><b>Scholarships, September</b><p>1 million is paid out, first of all from dividends and coupons.</p></li>
<li><b>Evaluation, December</b><p>Return 8.1%, benchmark 8.3%. The difference of 0.2% is about the cost: the manager did what they had promised.</p></li>
</ol>`],
    ],
    deals: {
      cycle: { w: 720, h: 165, aria: 'Cycle of portfolio management', nodes: { P: { x: 110, y: 60, label: 'Planning', sub: 'IPS, benchmark', kind: 'me', w: 150 }, E: { x: 360, y: 60, label: 'Execution', sub: 'allocation, selection', kind: 'bank', w: 160 }, F: { x: 610, y: 60, label: 'Feedback', sub: 'rebalance, evaluate', kind: 'mkt', w: 160 } }, edges: [{ from: 'P', to: 'E', label: 'goals', color: 'c1' }, { from: 'E', to: 'F', label: 'portfolio', color: 'c1' }], caption: 'And then from the beginning: if the circumstances of the client change, the plan has to change as well.' },
      etf: { w: 720, h: 165, aria: 'Creation of ETF shares', nodes: { M: { x: 100, y: 60, label: 'Market', sub: 'shares and ETF', kind: 'mkt', w: 130 }, A: { x: 360, y: 60, label: 'Authorized participant', sub: 'large dealer', kind: 'me', w: 170 }, I: { x: 625, y: 60, label: 'ETF issuer', sub: 'holds the basket', kind: 'bank', w: 140 } }, edges: [{ from: 'M', to: 'A', label: 'basket', color: 'c1', lane: 1 }, { from: 'A', to: 'M', label: 'ETF', color: 'c3', lane: 1 }, { from: 'A', to: 'I', label: 'basket', color: 'c1', lane: 1 }, { from: 'I', to: 'A', label: 'ETF', color: 'c3', lane: 1 }], caption: 'Creation, when the ETF is expensive. When it is cheap, every arrow turns round: redemption.' },
    },
    viz: { pension: vizPension, nav: vizNav, fee: vizFee },
    qa: [
      ['What is the portfolio approach?', 'We evaluate an investment not in isolation, but by its contribution to the risk and return of the entire portfolio. Since assets are not perfectly correlated, diversification reduces risk without necessarily reducing expected return. Holding a single security means bearing risk that is not rewarded. The benefit can be measured by the diversification ratio. It is weaker in a crisis, when correlations rise.', ['contribution to the whole', 'imperfect correlation', 'unrewarded risk', 'weaker in a crisis']],
      ['Describe the three steps of the portfolio management process.', 'In planning the needs and constraints of the client are analysed, and the investment policy statement is written with a benchmark. In execution asset classes are analysed, asset allocation is determined, securities are selected and trades are made. In feedback the portfolio is monitored and rebalanced, and its performance is measured against the benchmark. The IPS is reviewed regularly and when circumstances change.', ['planning: IPS', 'execution: allocation, selection', 'feedback: rebalancing', 'evaluation']],
      ['Compare DC and DB pension plans.', 'In a defined contribution plan the employer pays in a defined amount, makes no promise about the pension, and the employee makes the investment decisions and bears the investment risk. In a defined benefit plan the employer promises a pension determined by a formula, usually from years of service and final salary, so the employer bears the investment risk, and has to pay in more if returns are poor.', ['contribution fixed', 'employee bears risk', 'benefit fixed by formula', 'employer bears risk']],
      ['How do the needs of a bank, a life insurer and an endowment differ?', 'A bank has short horizon, low risk tolerance and high liquidity need because deposits may be withdrawn at any time, and it must earn more than the deposit interest. A life insurer has a long horizon but low risk tolerance and relatively high liquidity need because of claims. An endowment has a practically infinite horizon, high risk tolerance and low liquidity need apart from planned spending, and wants to preserve the real value of its assets.', ['bank: short, liquid', 'life insurer: long, low risk', 'endowment: long, high risk', 'real value']],
      ['Compare open-end funds, closed-end funds and ETFs.', 'Shares of open-end funds are issued and redeemed by the fund at the net asset value calculated once a day. Closed-end funds have a fixed number of shares traded on an exchange, whose price may differ considerably from NAV. ETFs also trade on an exchange, but thanks to creation and redemption by authorized participants their price stays near NAV. They are usually passive, can be sold short, traded within the day, and are often more favourable for tax.', ['NAV once a day', 'fixed number, premium or discount', 'creation and redemption', 'intraday trading']],
      ['Why is the share of passive management growing?', 'Because its fees are lower, and after fees most active managers do not beat their benchmark permanently, especially in developed, efficient markets. Lower turnover also means lower tax. Beside this, automatic advice offered by algorithms also builds mostly on index products.', ['lower fees', 'efficient markets', 'lower turnover', 'robo-advisers']],
    ],
    probs: [
      ['Diversification ratio', 'Volatilities of five shares: 24%, 30%, 28%, 35%, 33%. The equally weighted portfolio has 19.5%. How much is the diversification ratio?', [
        ['Average', T`$$\frac{24 + 30 + 28 + 35 + 33}{5} = 30\%$$`],
        ['Ratio', T`$$\frac{19.5}{30} = 0.65$$ Risk is 35% lower than with a randomly chosen share.`]]],
      ['Pension by formula', 'A DB plan pays 1.8% of the final salary for each year. Final salary 52,000 euros, 27 years. How much is the pension, and what percentage of the salary?', [
        ['Replacement rate', T`$$1.8\%\cdot 27 = 48.6\%$$`],
        ['Pension', T`$$48.6\%\cdot 52{,}000 = 25{,}272\ \text{euros a year}$$`]]],
      ['NAV and purchase', 'A fund has securities worth 84 million, cash of 3 million and debts of 0.6 million; number of shares 3.6 million. How much is the NAV? How many shares do you get for 10,000 euros if there is a 2% entry fee?', [
        ['NAV', T`$$\frac{84 + 3 - 0.6}{3.6} = 24.00$$`],
        ['Amount invested', T`$$10{,}000\cdot 0.98 = 9{,}800$$`],
        ['Shares', T`$$\frac{9{,}800}{24} = 408.33$$`]]],
      ['Arbitrage with an ETF', 'The basket of an ETF costs 80.00 per share, the ETF 80.50. Exchange costs 0.10 per share. What does an authorized participant do, and how much do they earn on a block of 50,000?', [
        ['Steps', 'Buys the basket, exchanges it for ETF shares, sells those.'],
        ['Profit', T`$$(80.50 - 80.00 - 0.10)\cdot 50{,}000 = 20{,}000$$`],
        ['Consequence', 'They continue until the difference falls to 0.10.']]],
      ['Rebalancing', 'Target: 60% shares, 40% bonds. At the start: 300 and 200. Shares rise by 25%, bonds by 1%. How much has to be moved?', [
        ['Values', T`$$375\ \text{and}\ 202,\qquad \text{total } 577$$`],
        ['Weight of shares', T`$$\frac{375}{577} = 65.0\%$$`],
        ['Target amount', T`$$60\%\cdot 577 = 346.2$$`],
        ['To be sold', T`$$375 - 346.2 = 28.8$$`]]],
    ],
    mcq: [
      ['The portfolio approach evaluates a security by:', ['its own volatility', 'its contribution to the whole portfolio', 'its past return'], 1, 'Not in isolation.'],
      ['A diversification ratio of 1 means:', ['maximal benefit', 'no benefit', 'zero risk'], 1, 'The portfolio is as risky as one security.'],
      ['The investment policy statement is written in:', ['planning', 'execution', 'feedback'], 0, 'Everything starts with this.'],
      ['Rebalancing belongs to:', ['planning', 'execution', 'feedback'], 2, 'Together with performance evaluation.'],
      ['Which investor has short horizon and high liquidity need?', ['University endowment', 'Bank', 'DB pension fund with young members'], 1, 'Depositors may come at any time.'],
      ['Investment risk of a DC plan is borne by:', ['the employer', 'the employee', 'the insurer'], 1, 'Only the contribution is fixed.'],
      ['Buy-side firms are:', ['asset managers', 'broker-dealers', 'investment banks'], 0, 'They buy securities for clients.'],
      ['Shares of an open-end fund are redeemed at:', ['the market price', 'the NAV', 'the issue price'], 1, 'By the fund itself.'],
      ['Which one may be traded at a large discount to NAV?', ['Closed-end fund', 'Open-end fund', 'Money market fund'], 0, 'The number of shares cannot adjust.'],
      ['The price of an ETF stays close to NAV thanks to:', ['a legal requirement', 'creation and redemption by authorized participants', 'daily dividends'], 1, 'Arbitrage.'],
      ['A no-load fund:', ['has no management fee', 'charges no entry or exit fee', 'cannot be redeemed'], 1, 'Management fee is charged there too.'],
      ['Top-down analysis begins with:', ['the balance sheet of a company', 'the state of the economy', 'the price chart'], 1, 'From the general to the particular.'],
    ],
    sum: {
      formulas: [
        ['diversification ratio', T`$\dfrac{\sigma_{\text{equal weights}}}{\bar\sigma}$`, 'the smaller, the better'],
        ['NAV', T`$\dfrac{\text{assets} - \text{liabilities}}{\text{shares}}$`, ''],
        ['DB pension', T`$\text{years}\cdot\text{percent}\cdot\text{final salary}$`, ''],
        ['premium of a closed-end fund', T`$\dfrac{\text{price}}{NAV} - 1$`, ''],
      ],
      mistakes: [['Mixing up DC and DB.', 'The name tells what is fixed.'], ['Thinking a large diversification ratio is good.', 'The small one is good.'], ['Thinking no-load means free.', 'There is still a management fee.'], ['Thinking life insurers have a short horizon.', 'Property and casualty insurers do.']],
      terms: [['IPS', 'investment policy statement'], ['top-down / bottom-up', 'from the economy / from the company'], ['rebalancing', 'restoring the weights'], ['endowment / foundation', 'supports one institution / gives grants'], ['buy side / sell side', 'managers / brokers'], ['smart beta', 'passive exposure to a factor'], ['authorized participant', 'dealer creating ETF shares'], ['tracking error', 'volatility of the deviation from the index']],
      goals: [['Portfolio approach', '<a href="#po-port">Part 1</a>, T1, P1'], ['Portfolio management process', '<a href="#po-proc">Part 2</a>, T2, P5'], ['Types of investors', '<a href="#po-inv">Part 3</a>, T4'], ['DC and DB plans', '<a href="#po-pen">Part 4</a>, T3, P2'], ['Asset management industry', '<a href="#po-ind">Part 5</a>, T6'], ['Mutual funds and other pooled products', '<a href="#po-fund">Part 6</a>, T5, P3, P4']],
      note: '<b>Which year is your exam?</b> The Portfolio Management readings are the same in 2026 and 2027. The mechanism of ETF creation comes in detail at Level II.',
    },
    defs: { NAV: ['Net asset value', 'Value of the portfolio per share after debts.'], s: ['Volatility', 'Standard deviation of returns.'] },
    symbols: [[/NAV/, 'NAV']],
    terms: [['on margin', 'Partly from borrowed money.'], ['in kind', 'With securities instead of money.'], ['spread', 'Difference between bid and ask price.'], ['Real value', 'Value adjusted for inflation.'], ['real value', 'Value adjusted for inflation.'], ['REITs', 'Listed companies owning properties.'], ['sampling', 'Holding only a representative part of the index.'], ['commission', 'Fee paid to the broker for a trade.']],
  });
})();
