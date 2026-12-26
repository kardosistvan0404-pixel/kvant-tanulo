/* CFA Level I · Corporate Issuers · Reading 25: Capital Structure
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, linspace, bars, table } = KT.tools;

  function vizWacc(root) {
    const f = frame(root, 'What does the money of the company cost?', 'The cost of the two sources is mixed in the proportion in which they are used.');
    const w = slider(f.ctr, { label: 'Share of debt (market value)', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Interest rate on debt', min: 0.02, max: 0.12, step: 0.0025, value: 0.06, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Cost of equity', min: 0.06, max: 0.2, step: 0.005, value: 0.12, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const a = d.value * (1 - t.value), x = w.value * a, y = (1 - w.value) * e.value, W = x + y, k = 480;
      f.plot.innerHTML = bars([{ label: 'Debt after tax', w: a * k, color: C1, text: p2(a) }, { label: 'Equity', w: e.value * k, color: C4, text: p2(e.value) }, { label: 'Debt part of WACC', w: x * k, color: C1, text: p2(x) }, { label: 'Equity part of WACC', off: x * k, w: y * k, color: C4, text: p2(y) }, { label: 'WACC', w: W * k, color: C3, text: p2(W) }]);
      f.out.innerHTML = `<span>WACC: <b>${p2(W)}</b></span>`;
      explain(f.calc, [
        ['Interest reduces the tax, so debt really costs:', T`${P(d.value)}\cdot(1 - ${F(t.value)}) = ${P(a)}`],
        ['Weighted with the shares:', T`${F(w.value)}\cdot ${P(a)} + ${F(1 - w.value)}\cdot ${P(e.value)} = ${P(W)}`],
        ['Move only the share of debt: the WACC falls. In reality, however, the cost of equity and the interest rate also rise with more debt. The next charts deal with this.', null],
      ]);
    }
    upd();
  }

  // unlevered cost of capital 10%, cost of debt 6% (constant, as MM assume)
  function vizMM(root) {
    const f = frame(root, 'Modigliani and Miller: the cost of capital', 'Without debt the company’s cost of capital is 10%, debt costs 6%. Set the tax rate to zero for the first world of the theory.');
    const l = slider(f.ctr, { label: 'Debt-to-equity ratio (D/E)', min: 0, max: 4, step: 0.1, value: 1, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.4, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const re = x => 0.1 + (0.1 - 0.06) * (1 - t.value) * x, W = x => (re(x) + 0.06 * (1 - t.value) * x) / (1 + x), xs = linspace(0, 4, 80), D = l.value;
      draw(f.plot, { height: 330, autoFit: false, x: { domain: [0, 4], label: 'D/E', format: an }, y: { domain: [0, 0.28], label: 'Yearly cost', format: p0 }, legend: [{ label: 'Cost of equity', color: C4 }, { label: 'WACC', color: C3 }, { label: 'Debt after tax', color: C1 }], series: [{ type: 'line', data: xs.map(x => [x, re(x)]), color: C4, width: 3 }, { type: 'line', data: xs.map(x => [x, W(x)]), color: C3, width: 3 }, { type: 'line', data: [[0, 0.06 * (1 - t.value)], [4, 0.06 * (1 - t.value)]], color: C1, width: 3 }, { type: 'points', data: [[D, re(D)]], color: C4, r: 7 }, { type: 'points', data: [[D, W(D)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Cost of equity: <b>${p1(re(D))}</b></span><span>WACC: <b>${p2(W(D))}</b></span>`;
      const we = 1 / (1 + D);
      explain(f.calc, [
        ['The cost of equity rises in a straight line with leverage:', T`10\% + (10\% - 6\%)\cdot(1 - ${F(t.value)})\cdot ${F(D, 1)} = ${P(re(D), 1)}`],
        ['Shares of equity and debt:', T`\frac{1}{1 + ${F(D, 1)}} = ${P(we, 1)},\qquad ${P(1 - we, 1)}`],
        ['WACC:', T`${P(we, 1)}\cdot ${P(re(D), 1)} + ${P(1 - we, 1)}\cdot 6\%\cdot(1 - ${F(t.value)}) = ${P(W(D))}`],
        [t.value === 0 ? 'Without taxes the green line is horizontal: cheap debt makes equity exactly as much more expensive as we have saved.' : 'With taxes the green line falls: the state gives up part of the tax, and this is a real gain.', null],
      ]);
    }
    upd();
  }

  function vizTrade(root) {
    const f = frame(root, 'Static tradeoff: where is the top?', 'The company is worth 100 without debt. The tax shield raises the value, expected costs of financial distress reduce it.');
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Riskiness of the business', min: 1, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      // expected distress cost grows with the cube of debt
      const k = c.value * 1.2e-5, dis = D => k * D ** 3, V = D => 100 + t.value * D - dis(D), D = Math.min(90, Math.sqrt(t.value / (3 * k))), xs = linspace(0, 90, 90);
      draw(f.plot, { height: 330, autoFit: false, x: { domain: [0, 90], label: 'Debt', format: an }, y: { domain: [70, 140], label: 'Value of the company', format: an }, legend: [{ label: 'Real value', color: C3 }, { label: 'Only with tax shield (MM)', color: C1 }, { label: 'Without debt', color: MUTED }], series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: xs.map(x => [x, 100 + t.value * x]), color: C1, width: 2.5, dash: '6 4' }, { type: 'line', data: xs.map(x => [x, V(x)]).filter(q => q[1] >= 70), color: C3, width: 3 }, { type: 'vline', value: D, color: C4 }, { type: 'points', data: [[D, V(D)]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Optimal debt: <b>${n0(D)}</b></span><span>Greatest value: <b>${n1(V(D))}</b></span>`;
      explain(f.calc, [
        ['Value of the tax shield at the optimum:', T`${F(t.value)}\cdot ${F(D, 1)} = ${F(t.value * D, 1)}`],
        ['Expected cost of financial distress (in this example it grows with the cube of the debt):', T`${F(k * 1e6, 1)}\cdot 10^{-6}\cdot ${F(D, 1)}^3 = ${F(dis(D), 1)}`],
        ['Value of the company:', T`100 + ${F(t.value * D, 1)} - ${F(dis(D), 1)} = ${F(V(D), 1)}`],
        ['At the top one more euro of debt brings exactly as much tax saving as additional distress cost. A higher tax rate pushes it to the right, a riskier business to the left.', null],
      ]);
    }
    upd();
  }

  function vizLife(root) {
    const f = frame(root, 'How much debt can the company carry?', 'Lenders want operating profit to cover interest at least three times even in a bad year.');
    const o = slider(f.ctr, { label: 'Operating profit (million)', min: 0, max: 100, step: 5, value: 60, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Fall in a bad year', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0.03, max: 0.15, step: 0.005, value: 0.06, format: p1 }, upd);
    function upd() {
      const bad = o.value * (1 - v.value), D = bad / 3 / r.value, D0 = o.value / 3 / r.value;
      f.plot.innerHTML = bars([{ label: 'By this year’s profit', w: Math.min(100, D0 / 11), color: MUTED, text: n0(D0) }, { label: 'By a bad year’s profit', w: Math.min(100, D / 11), color: C3, text: n0(D) }]);
      f.out.innerHTML = `<span>Debt capacity: <b>${n0(D)} million</b></span><span>Typical of a <b>${o.value < 15 ? 'start-up' : v.value > 0.5 ? 'cyclical company' : o.value < 40 ? 'growing company' : 'mature company'}</b></span>`;
      explain(f.calc, [
        ['Operating profit in a bad year:', T`${o.value}\cdot(1 - ${F(v.value)}) = ${F(bad, 1)}`],
        ['A third of it may go to interest:', T`\frac{${F(bad, 1)}}{3} = ${F(bad / 3, 1)}`],
        ['At this interest rate this carries a debt of:', T`\frac{${F(bad / 3, 1)}}{${P(r.value, 1)}} = ${F(D, 0)}\ \text{million}`],
        ['Not the size of the profit alone matters, but its stability. Two firms with the same profit can have very different debt capacities.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1corp/structure',
    kicker: 'CFA Level I · Corporate Issuers · Reading 25',
    title: 'Capital Structure',
    lead: 'A house can be bought with your own money or with a loan, but does the house itself become worth more? Two economists proved in 1958 that in a perfect world it does not matter how a company is financed. Since then research has been about what makes our world imperfect: taxes, bankruptcy and the fact that managers know more than investors.',
    tex: T`\text{WACC} = \htmlClass{c-beta}{w_d\, r_d (1-t)} + \htmlClass{c-prem}{w_e\, r_e}`,
    legend: [['c-beta', 'cost of debt after tax'], ['c-prem', 'cost of equity']],
    story: [
      ['cs-wacc', '<path d="M60 10 V54 M22 20 H98" stroke="currentColor" stroke-width="3"/><circle cx="26" cy="40" r="12" fill="currentColor"/><circle cx="94" cy="40" r="12" fill="var(--hero-accent)"/>', 'WACC', 'The mixed cost'],
      ['cs-fact', '<path d="M14 54 V40 H34 V54 M44 54 V28 H64 V54 M74 54 V14 H94 V54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 54 H106" stroke="var(--hero-accent)" stroke-width="4"/>', 'Factors', 'Who can carry debt?'],
      ['cs-mm', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 32 V8 M60 32 L82 42" stroke="var(--hero-accent)" stroke-width="4"/>', 'Modigliani–Miller', 'Slicing the pie'],
      ['cs-opt', '<path d="M12 50 C40 6 72 6 108 54" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M58 18 V56" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'The optimum', 'Tax shield or distress'],
    ],
    secs: [
      ['cs-theory', 'Theory', 'Theory: does it matter whose money it is?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Capital structure</b><p>The proportions of debt and equity in the financing of the company.</p></div>
<div><b>Cost of equity</b><p>The return shareholders expect. It is not an invoice, but if they do not get it, they sell the shares.</p></div>
<div><b>Cost of debt</b><p>The interest rate at which the company could borrow today.</p></div>
<div><b>WACC</b><p>Weighted-average cost of capital: the average return expected by all investors together.</p></div>
<div><b>Leverage</b><p>Use of debt. It enlarges both gains and losses of shareholders.</p></div>
<div><b>Tax shield</b><p>Interest is a cost, so it reduces the tax payable. Dividends do not.</p></div>
<div><b>Financial distress</b><p>The company has difficulty in paying its debts. Bankruptcy may follow, but not necessarily.</p></div>
<div><b>Agency cost</b><p>Loss caused by the different interests of managers and investors.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Franco Modigliani and Merton Miller</b> published their first proposition in 1958, and corrected it for taxes in 1963. Both later received the Nobel Prize. Miller once explained it to a journalist with a pizza: whether you cut it into four or eight slices, there is no more pizza. The pecking order theory was described by <b>Stewart Myers</b> in 1984. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: value comes from the business</h3>
<p>A company is worth as much as the cash its machines, people and ideas will produce. Financing only decides who receives which part of it. If this is all, the way of cutting cannot matter. Therefore if financing does matter in reality, something must change the <i>size</i> of the pie: the state takes a smaller slice (tax shield), or part of the pie is lost while slicing (lawyers, frightened customers, bad decisions).</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Perfect markets: no taxes, transaction or bankruptcy costs.</b> If interest reduces tax, debt creates value. If bankruptcy is expensive, too much debt destroys it.</p>
<p><b>2. Everybody has the same information and expectations.</b> In reality managers know more, and so investors read a message from every issue of shares.</p>
<p><b>3. Investors can borrow at the same rate as companies, at the risk-free rate.</b> Then they can produce leverage at home, and would not pay extra for it.</p>
<p><b>4. Financing does not influence investment or the behaviour of managers.</b> In fact an indebted firm sometimes gives up good projects, while a cash-rich one starts bad ones.</p>
</div>
<p>The strength of the theory lies in this list. It shows exactly <i>where</i> to look for the reason if financing does matter.</p>`],
      ['cs-wacc', 'WACC', 'The weighted-average cost of capital', T`
$$\text{WACC} = w_d\, r_d(1-t) + w_e\, r_e$$
<viz wacc>
<ul>
<li><b>Why is debt cheaper?</b> Lenders are paid first, so they run less risk. In addition interest reduces tax.</li>
<li><b>Which weights?</b> <b>Target</b> weights, or <b>market value</b> weights. Not the original issue price, because investors expect a return on today’s value.</li>
<li><b>What is it used for?</b> As a discount rate for projects with the <i>average</i> risk of the company, and as a hurdle for ROIC.</li>
</ul>
<div class="box warn"><p><b>Typical mistake:</b> the correction for tax applies only to debt. The cost of equity is not multiplied by $(1-t)$, since dividends are paid from after-tax profit.</p></div>`],
      ['cs-fact', 'Influencing factors', 'What does the capital structure depend on?', T`
<p>In the end there is one question: how reliably can the company pay the interest?</p>
<viz life>
<table class="t"><tr><th>Carries more debt</th><th>Carries less debt</th></tr>
<tr><td>stable, growing revenue and cash flow</td><td>fluctuating revenue</td></tr>
<tr><td>non-cyclical industry (utilities, food)</td><td>cyclical industry (cars, building)</td></tr>
<tr><td>low fixed costs (low operating leverage)</td><td>high fixed costs</td></tr>
<tr><td>subscription revenue</td><td>pay-per-use revenue</td></tr>
<tr><td>tangible assets that are easy to sell (real estate, aircraft)</td><td>intangible or special assets (software, brand)</td></tr>
<tr><td>owns its assets</td><td>uses others’ assets (franchise model)</td></tr>
<tr><td>low existing debt</td><td>high existing debt</td></tr></table>
<h3>By stage of life</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Start-up</span><p>Negative cash flow, high risk, no collateral. Almost only <b>equity</b>. At most convertible debt or leasing.</p></div>
<div class="fcard"><span class="flabel">Growth</span><p>Growing revenue, falling risk. <b>Some</b> debt, usually secured with receivables or machines.</p></div>
<div class="fcard"><span class="flabel">Mature</span><p>Large and stable cash flow. <b>Much</b> debt is available, even without collateral, cheaply.</p></div>
</div>
<h3>External (top-down) factors</h3>
<p>Cost of debt = <b>benchmark rate</b> (government bond yield: inflation, growth, monetary policy) + <b>credit spread</b>. In a recession spreads widen, above all in cyclical industries. An industry may also move differently: when oil is expensive, the spreads of oil companies narrow.</p>`],
      ['cs-mm', 'Modigliani–Miller', 'The Modigliani–Miller propositions', T`
<deal pie>
<viz mm>
<table class="t"><tr><th></th><th>Without taxes</th><th>With taxes</th></tr>
<tr><td><b>Proposition I</b> (value)</td><td>$V_L = V_U$: financing does not matter</td><td>$V_L = V_U + t\,D$: each euro of debt adds $t$</td></tr>
<tr><td><b>Proposition II</b> (cost of equity)</td><td>$r_e = r_0 + (r_0 - r_d)\dfrac DE$</td><td>$r_e = r_0 + (r_0 - r_d)(1-t)\dfrac DE$</td></tr>
<tr><td><b>WACC</b></td><td>constant</td><td>falls with more debt</td></tr>
<tr><td><b>Conclusion</b></td><td>every structure is equally good</td><td>100% debt would be the best</td></tr></table>
<details class="derive"><summary>Why does proposition I hold? Two investors</summary>
<p>Firm U has no debt, firm L has debt $D$. Both have the same operating profit $X$. If you buy 1% of the shares of U, you receive $0.01X$. If you buy 1% of the shares <i>and</i> 1% of the debt of L, you receive</p>
$$0.01(X - r_dD) + 0.01\,r_dD = 0.01X$$
<p>The two packages bring the same, so they must have the same price: $0.01V_U = 0.01(E + D) = 0.01V_L$. If L were more expensive, everybody would buy U and borrow at home.</p></details>
<details class="derive"><summary>And where does proposition II come from?</summary>
<p>If the WACC is always $r_0$, then $\frac{E}{D+E}r_e + \frac{D}{D+E}r_d = r_0$. Multiply by $\frac{D+E}{E}$ and rearrange:</p>
$$r_e = r_0\Big(1 + \frac DE\Big) - r_d\frac DE = r_0 + (r_0 - r_d)\frac DE$$</details>
<div class="box key"><p><b>What does it mean?</b> Debt is cheap, but it makes shares riskier, so shareholders ask for more. Without taxes the two effects cancel each other <i>exactly</i>.</p></div>`],
      ['cs-opt', 'Optimum, other theories', 'Optimal capital structure and competing theories', T`
<h3>Static tradeoff theory</h3>
$$V_L = V_U + t\,D - PV(\text{costs of financial distress})$$
<viz tra>
<p>The <b>optimal capital structure</b> is the point where the WACC is lowest and the value of the company highest.</p>
<div class="compare">
<div><b>Direct costs of distress</b><p>lawyers, administrators, court fees.</p></div>
<div><b>Indirect costs</b><p>lost customers, cautious suppliers, leaving employees, missed investments, disputes between lenders and owners. Usually greater than the direct ones.</p></div>
</div>
<p>Expected cost = size of the costs · probability. The probability grows with operating and financial leverage, weak management and weak governance.</p>
<h3>Agency costs and free cash flow</h3>
<p><b>Agency costs of equity</b> have three parts: <b>monitoring</b> (board, reports, audit), <b>bonding</b> (guarantees by management, for example insurance, non-compete agreements) and <b>residual loss</b>. According to the <b>free cash flow hypothesis</b> debt is useful because it is disciplining: whoever has to pay interest cannot waste money on prestige projects.</p>
<h3>Pecking order theory</h3>
<p>Managers know more than investors, so every decision is a <b>signal</b>. Borrowing says: “we are sure that we can repay”. Issuing shares may say: “our share is expensive now”. So companies choose the source that sends the least negative signal:</p>
<ol class="steps">
<li><b>Internal funds</b><p>Retained earnings. Nobody has to be asked.</p></li>
<li><b>Debt</b><p>If internal funds are not enough.</p></li>
<li><b>New shares</b><p>The last resort.</p></li>
</ol>
<p>In this theory there is no optimal proportion. The capital structure is only the by-product of many separate decisions.</p>
<table class="t"><tr><th>Theory</th><th>Best capital structure</th><th>Main reason</th></tr>
<tr><td>MM without taxes</td><td>does not matter</td><td>perfect markets</td></tr><tr><td>MM with taxes</td><td>100% debt</td><td>tax shield</td></tr><tr><td>static tradeoff</td><td>somewhere between</td><td>tax shield against distress</td></tr><tr><td>pecking order</td><td>no target</td><td>information asymmetry, signals</td></tr></table>
<h3>Target capital structure in practice</h3>
<p>The proportion the company wants to keep on average over time. The actual one <b>fluctuates</b> around it, since share prices change, management uses good opportunities, and capital is raised in large portions.</p>
<div class="compare">
<div><b>How does an outside analyst estimate it?</b><p>If management publishes a target, that. If not: current market value weights, their trend, or the industry average.</p></div>
<div><b>Why do managers look at book values?</b><p>Market values fluctuate, they are interested in how much capital can be used in projects, and rating agencies also calculate with book values.</p></div>
</div>`],
      ['cs-prac', 'In practice', 'How does a CFO choose between debt and shares?', T`
<p>A packaging maker needs 200 million euros for a new plant. Its share price is at a five-year low.</p>
<ol class="steps">
<li><b>What do we have ourselves?</b><span class="who">CFO</span><p>80 million of cash, of which 30 must stay as a reserve. So 50 million of own funds.</p></li>
<li><b>How much debt can we carry?</b><span class="who">treasurer</span><p>Debt is now 2.1 times yearly operating cash profit. The rating agency would downgrade above 3.0. This allows another 110 million.</p></li>
<li><b>What remains?</b><span class="who">CFO</span><p>40 million. New shares at this price would be expensive: old shareholders would be diluted, and the market would take it as a bad sign.</p></li>
<li><b>Third way</b><span class="who">bank</span><p>Convertible bond: lower interest now, shares only if the price rises by 30%.</p></li>
<li><b>Calculation</b><span class="who">analyst</span><p>With the new mix the WACC rises from 8.1% to 8.3%, and the NPV of the plant remains positive.</p></li>
<li><b>Communication</b><span class="who">CFO</span><p>Announces the plan together with the target: back below 2.5 within three years. With this the market does not have to guess.</p></li>
</ol>`],
    ],
    deals: {
      pie: { w: 720, h: 275, aria: 'Operating profit divided among lenders, shareholders and the state', nodes: { C: { x: 360, y: 50, label: 'Operating profit', sub: 'from the business: 100', kind: 'me', w: 190 }, L: { x: 120, y: 215, label: 'Lenders', sub: 'interest 40', kind: 'bank', w: 150 }, G: { x: 360, y: 215, label: 'The state', sub: 'tax 25% · 60 = 15', kind: 'mkt', w: 165 }, S: { x: 600, y: 215, label: 'Shareholders', sub: '100 − 40 − 15 = 45', w: 175 } },
        edges: [{ from: 'C', to: 'L', label: 'first', color: 'c1' }, { from: 'C', to: 'G', label: 'on the rest', color: 'c2' }, { from: 'C', to: 'S', label: 'what is left', color: 'c3', side: -1 }],
        caption: 'Investors receive 40 + 45 = 85 together. Without debt tax would be 25, and only 75 would remain for them. The difference of 10 is the tax shield: 25% · 40. Without taxes investors would receive 100 in both cases.' },
    },
    viz: { wacc: vizWacc, life: vizLife, mm: vizMM, tra: vizTrade },
    qa: [
      ['What is the WACC, and which weights should be used?', T`The WACC is the average return expected by all capital providers, weighted with their shares: $w_dr_d(1-t) + w_er_e$. The cost of debt has to be taken after tax, since interest is deductible. The weights should be target weights or market values, because they show today’s opportunity cost, while book values reflect the past. It can be used to discount projects whose risk is like the average of the company. For a riskier project a higher rate is needed.`, ['weighted average', 'after-tax debt', 'target or market weights', 'average risk only']],
      ['State the MM propositions without taxes, with their assumptions.', T`Assumptions: perfect markets without taxes, transaction and bankruptcy costs, identical expectations, borrowing and lending at the risk-free rate, no agency costs, and investment independent of financing. <b>Proposition I:</b> the value of the company does not depend on its capital structure, only on its operating profit. <b>Proposition II:</b> the cost of equity rises linearly with $D/E$: $r_e = r_0 + (r_0-r_d)D/E$. The advantage of cheaper debt is exactly offset by more expensive equity, so the WACC is constant.`, ['assumptions', 'value independent', 'cost of equity linear', 'WACC constant']],
      ['How do the propositions change if there are taxes? Why do we not see companies with 100% debt?', T`Interest reduces tax, so the value rises by the tax shield: $V_L = V_U + tD$. The WACC falls, and in theory 100% debt would be optimal. In reality with more debt the probability of financial distress grows, together with its direct costs (lawyers, court) and indirect ones (lost customers, missed investments). In addition lenders ask for higher interest, and agency conflicts intensify. Static tradeoff theory balances these: the optimum is where the additional tax shield equals the additional expected distress cost.`, ['tax shield', '100% debt in theory', 'distress costs', 'tradeoff']],
      ['Compare static tradeoff theory and pecking order theory.', 'According to <b>static tradeoff</b> each company has an optimal proportion of debt, where the benefit of the tax shield and the cost of distress are in balance. Firms move towards this target. According to <b>pecking order</b> theory there is no target: because of information asymmetry managers prefer internal funds, then debt, and issue shares only at the end. The first explains why utilities borrow more than technology firms. The second explains why very profitable firms often have hardly any debt, although the tax shield would be useful to them.', ['target or no target', 'taxes and distress', 'asymmetric information', 'both explain something']],
      ['What does the debt capacity of a company depend on?', 'On how surely it can pay the interest. Stable and predictable revenue, a non-cyclical industry, low fixed costs, subscription income, liquid tangible assets that can be pledged and low existing debt increase it. It also depends on the stage of life: a start-up uses almost only equity, a growing company some secured debt, a mature one much more. External conditions also matter: the level of interest rates, credit spreads, and the business cycle.', ['stable cash flow', 'collateral', 'life cycle', 'external conditions']],
      ['Why can issuing shares be a bad signal, and issuing debt a good one?', 'Managers know more about the prospects of the company than investors. If they sell new shares, investors suspect that management considers the price too high, so the price often falls at the announcement. Debt means fixed payments. A management takes this on only if it is confident about future cash flows. In addition debt limits wasting free cash, so it reduces agency costs. The signal is not always right: a fast-growing company may need shares simply because it cannot carry more debt.', ['information asymmetry', 'overvaluation suspected', 'commitment', 'exceptions']],
    ],
    probs: [
      ['WACC', 'The market value of a company’s shares is 600 million, that of its debt 200 million. The yield on the debt is 5.5%, the cost of equity 11%, the tax rate 20%. Calculate the WACC.', [
        ['Weights', T`$$w_d = \frac{200}{800} = 25\%,\qquad w_e = 75\%$$`],
        ['Debt after tax', T`$$5.5\%\cdot 0.8 = 4.4\%$$`],
        ['WACC', T`$$0.25\cdot 4.4\% + 0.75\cdot 11\% = 9.35\%$$`],
        ['Interpretation', 'A project of average risk has to earn more than 9.35% to create value.']]],
      ['MM without taxes', 'The unlevered cost of capital is 9%, the cost of debt 5%. What are the cost of equity and the WACC if D/E is 0.5 and 1.5?', [
        ['D/E = 0.5', T`$$r_e = 9\% + 4\%\cdot 0.5 = 11\%$$$$\text{WACC} = \tfrac23\cdot 11\% + \tfrac13\cdot 5\% = 9\%$$`],
        ['D/E = 1.5', T`$$r_e = 9\% + 4\%\cdot 1.5 = 15\%$$$$\text{WACC} = 0.4\cdot 15\% + 0.6\cdot 5\% = 9\%$$`],
        ['Interpretation', 'The cost of equity rises by 4 points, and the WACC does not move.']]],
      ['MM with taxes', 'A company without debt is worth 500 million. The tax rate is 21%. It borrows 150 million permanently and buys back shares with it. What are the value of the company, of the shares, and the gain of shareholders?', [
        ['Tax shield', T`$$0.21\cdot 150 = 31.5\ \text{million}$$`],
        ['Value of the company', T`$$500 + 31.5 = 531.5\ \text{million}$$`],
        ['Value of the shares', T`$$531.5 - 150 = 381.5\ \text{million}$$`],
        ['Shareholders', T`$$381.5 + 150 - 500 = +31.5\ \text{million}$$`],
        ['Limitation', 'The formula leaves out the costs of distress. In reality the gain is smaller.']]],
      ['Finding the optimum', 'Costs of capital at different debt shares: 0%: $r_e$ = 10%. 20%: $r_d$ = 5%, $r_e$ = 10.9%. 40%: 6%, 12.6%. 60%: 9%, 17%. Tax rate 25%. Which structure is best?', [
        ['0%', T`$$10.00\%$$`],
        ['20%', T`$$0.2\cdot 3.75\% + 0.8\cdot 10.9\% = 9.47\%$$`],
        ['40%', T`$$0.4\cdot 4.5\% + 0.6\cdot 12.6\% = 9.36\%$$`],
        ['60%', T`$$0.6\cdot 6.75\% + 0.4\cdot 17\% = 10.85\%$$`],
        ['Interpretation', 'Of the four, 40% has the lowest WACC. Between 20% and 40% the curve is flat, so the exact point hardly matters. Above that, however, it rises steeply.']]],
      ['Who carries more debt?', 'Put these in order from the most to the least debt: (a) a biotechnology start-up, (b) a water utility, (c) a car maker, and give reasons.', [
        ['1. Water utility', 'Stable demand, regulated prices, pipes that can be pledged.'],
        ['2. Car maker', 'Large tangible assets, but cyclical demand and high fixed costs.'],
        ['3. Biotechnology start-up', 'No revenue, its value lies in knowledge and patents. Practically only equity.']]],
    ],
    mcq: [
      ['A company is financed 30% by debt at 7% and 70% by equity at 13%. The tax rate is 30%. The WACC is closest to:', ['8.0%', '10.6%', '11.2%'], 1, T`$0.3\cdot 7\%\cdot 0.7 + 0.7\cdot 13\% = 1.47\% + 9.1\% = 10.57\%$.`],
      ['For an outside analyst the best weights in the WACC are:', ['book values', 'target or market value weights', 'equal weights'], 1, 'They reflect the present opportunity cost.'],
      ['According to MM proposition I without taxes, the value of a company:', ['is greatest with 100% debt', 'does not depend on capital structure', 'is greatest without debt'], 1, 'Only operating profit matters.'],
      ['According to MM proposition II without taxes, as leverage rises:', ['the cost of equity rises and the WACC stays the same', 'the cost of equity and the WACC both fall', 'the cost of debt rises and the WACC rises'], 0, 'The two effects cancel each other.'],
      ['With taxes but without distress costs, the best capital structure according to MM is:', ['100% equity', '50% debt', '100% debt'], 2, 'The tax shield grows with every euro of debt.'],
      ['A company borrows 80 million at a tax rate of 25%. The value of the tax shield according to MM is:', ['20 million', '25 million', '60 million'], 0, T`$tD = 0.25\cdot 80 = 20$.`],
      ['Static tradeoff theory weighs the tax shield against:', ['the cost of issuing shares', 'the expected costs of financial distress', 'the agency costs of equity'], 1, 'At the optimum the two marginal effects are equal.'],
      ['According to pecking order theory the first choice is:', ['new shares', 'debt', 'internal funds'], 2, 'They send no negative signal.'],
      ['Which company can carry the most debt?', ['A software start-up with quickly growing losses', 'A mature electricity supplier with stable income', 'A shipbuilder with fluctuating orders'], 1, 'Stable cash flow and tangible assets.'],
      ['Which is an indirect cost of financial distress?', ['Lawyers’ fees', 'Customers who go over to a competitor', 'Court fees'], 1, 'The other two are direct costs.'],
      ['According to the free cash flow hypothesis more debt:', ['reduces the waste of money by managers', 'increases the agency cost of equity', 'has no effect on managers'], 0, 'They have less free money.'],
      ['The actual capital structure often differs from the target because:', ['share prices fluctuate', 'the target changes daily', 'debt has no market value'], 0, 'The market value of equity changes the proportions even without any transaction.'],
    ],
    sum: {
      formulas: [
        ['average cost of capital', T`$w_dr_d(1-t) + w_er_e$`, 'tax only on debt'],
        ['MM II without taxes', T`$r_0 + (r_0-r_d)\dfrac DE$`, T`$D/E$, not $D/(D+E)$`],
        ['MM II with taxes', T`$r_0 + (r_0-r_d)(1-t)\dfrac DE$`, 'the slope is smaller'],
        ['value with a tax shield', T`$V_U + t\,D$`, 'the amount of debt, not the interest'],
        ['static tradeoff', T`$V_U + tD - PV(\text{distress})$`, 'has a maximum'],
      ],
      mistakes: [['Using D/E as the weight.', 'With D/E = 1.5 the share of debt is 1.5/2.5 = 60%.'], ['Multiplying the cost of equity by (1 − t).', 'Dividends do not reduce tax.'], ['“Debt is cheaper, so more debt always lowers the WACC.”', 'Without taxes it does not, with distress costs only up to a point.'], ['“According to MM the cost of equity is constant.”', 'The WACC is constant, the cost of equity rises.'], ['Discounting a risky project with the company’s WACC.', 'The rate must match the risk of the project.']],
      terms: [['capital structure', 'proportion of debt and equity'], ['WACC', 'average return expected by all investors'], ['tax shield', 'tax saved through interest'], ['static tradeoff', 'balance of tax shield and distress'], ['pecking order', 'internal funds, debt, shares'], ['free cash flow hypothesis', 'debt disciplines managers'], ['target capital structure', 'the proportion aimed at in the long run'], ['credit spread', 'extra yield above the government bond'], ['monitoring, bonding, residual loss', 'the three parts of the agency cost of equity']],
      goals: [['Calculate and interpret the WACC', '<a href="#cs-wacc">Part 1</a>, T1, P1'], ['Explain factors affecting capital structure and the WACC', '<a href="#cs-fact">Part 2</a>, T5, P5'], ['Explain the Modigliani–Miller propositions', '<a href="#cs-mm">Part 3</a>, T2, T3, P2, P3'], ['Describe optimal and target capital structures', '<a href="#cs-opt">Part 4</a>, T4, T6, P4']],
      note: '<b>Which year is your exam?</b> The Corporate Issuers readings are the same in 2026 and 2027.',
    },
    defs: { WACC: ['Weighted-average cost of capital (WACC)', ''], wd: ['Share of debt', 'Debt divided by debt plus equity.'], we: ['Share of equity', 'Equity divided by debt plus equity.'], rd: ['Cost of debt', 'Yield before tax.'], re: ['Cost of equity', 'Return expected by shareholders.'], r0: ['Unlevered cost of capital', 'What the cost of capital would be without debt.'], t: ['Tax rate', 'Corporate tax.'], VL: ['Value of the levered company', 'With debt.'], VU: ['Value of the unlevered company', 'Without debt.'], DE: ['Debt-to-equity ratio', 'At market value.'] },
    symbols: [[T`\text{WACC}`, 'WACC'], ['w_d', 'wd'], ['w_e', 'we'], ['r_d', 'rd'], ['r_e', 're'], ['r_0', 'r0'], ['V_L', 'VL'], ['V_U', 'VU'], [T`\dfrac DE`, 'DE'], [T`\frac DE`, 'DE']],
    terms: [['operating leverage', 'High fixed costs make profit sensitive to sales.'], ['credit spread', 'Extra yield above government bonds for the risk of default.'], ['convertible debt', 'A bond that can be exchanged for shares.'], ['convertible bond', 'A bond that can be exchanged for shares.'], ['collateral', 'An asset pledged for a loan.'], ['tax shield', 'The tax saved because interest is a deductible cost.'], ['financial distress', 'Difficulty in paying debts.'], ['information asymmetry', 'Managers know more than investors.'], ['retained earnings', 'Profit kept in the company.'], ['opportunity cost', 'What the money could earn in the best alternative.'], ['operating profit', 'Profit before interest and taxes.'], ['rating agency', 'A company that grades the creditworthiness of borrowers.'], ['diluted', 'Their share of ownership becomes smaller.'], ['hurdle', 'The lowest acceptable return.']],
  });
})();
