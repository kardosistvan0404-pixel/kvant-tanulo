/* CFA Level II · Financial Statement Analysis · Employee Compensation: Post-Employment and Share-Based
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizDil(root) {
    const f = frame(root, 'How many new shares are there really?', 'The treasury stock method assumes that the company buys back its own shares from the money received. 100 million shares are outstanding, net income is 200 million.');
    const N = slider(f.ctr, { label: 'Options, million', min: 0, max: 20, step: 1, value: 8, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Exercise price', min: 0, max: 60, step: 1, value: 25, format: v => v ? n0(v) : '0 (RSU)' }, upd);
    const S = slider(f.ctr, { label: 'Average share price', min: 10, max: 80, step: 1, value: 40, format: n0 }, upd);
    const U = slider(f.ctr, { label: 'Average unrecognised expense per option', min: 0, max: 30, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const n = N.value, pr = n * (K.value + U.value), b = pr / S.value, d = Math.max(0, n - b), e0 = 2, e1 = 200 / (100 + d);
      f.plot.innerHTML = bars([{ label: 'Issued, million', w: n / 20 * 100, color: C1, text: n1(n) }, { label: 'Bought back', w: Math.min(100, b / 20 * 100), color: C3, text: n1(b) }, { label: 'Net new shares', w: d / 20 * 100, color: C2, text: n1(d) }]);
      f.out.innerHTML = `<span>Earnings per share, basic: <b>${n2(e0)}</b></span><span>Diluted: <b>${n2(e1)}</b></span><span>${n - b <= 0 && n ? '<b>Antidilutive:</b> not counted' : `Dilution ${p1(1 - e1 / e0)}`}</span>`;
      explain(f.calc, [
        ['Assumed proceeds: exercise price plus the expense not yet recognised (employees still have to “work it off”).', T`${n}\cdot(${K.value} + ${U.value}) = ${F(pr, 0)}`],
        ['Shares that could be bought from this:', T`\frac{${F(pr, 0)}}{${S.value}} = ${F(b, 2)}`],
        ['Net new shares, but at least zero:', T`${n} - ${F(b, 2)} = ${F(n - b, 2)}`],
        ['Diluted earnings per share:', T`\frac{200}{100 + ${F(d, 2)}} = ${F(e1, 3)}`],
      ]);
    }
    upd();
  }

  function vizSBC(root) {
    const f = frame(root, 'Paid in options: who pays, and when?', 'We grant 2 million options with a four-year vesting period. The expense is decided on the first day, the tax only at exercise.');
    const v = slider(f.ctr, { label: 'Fair value of an option at grant', min: 1, max: 20, step: 0.5, value: 6, format: n1 }, upd);
    const K = slider(f.ctr, { label: 'Exercise price = price at grant', min: 10, max: 60, step: 1, value: 30, format: n0 }, upd);
    const S = slider(f.ctr, { label: 'Share price at exercise', min: 10, max: 100, step: 1, value: 50, format: n0 }, upd);
    function upd() {
      const tot = 2 * v.value, y = tot / 4, ded = 2 * Math.max(0, S.value - K.value), w = 0.25 * (ded - tot), ex = S.value > K.value;
      f.plot.innerHTML = table(['', 'Years 1–4, each', 'At exercise'], [['Expense in the income statement', n1(y), '0'], ['Retained earnings (before tax)', n1(-y), '0'], ['Share-based reserve in equity', '+' + n1(y), n1(ex ? -tot : 0)], ['Share capital and premium', '0', n1(ex ? 2 * K.value + tot : 0)], ['Cash from employees (financing)', '0', n1(ex ? 2 * K.value : 0)]]);
      f.out.innerHTML = `<span>Total expense: <b>${n1(tot)}</b></span><span>Tax deduction at exercise: <b>${n1(ded)}</b></span><span>${w >= 0 ? 'Tax windfall' : 'Tax shortfall'} (25%): <b>${n1(Math.abs(w))}</b></span>`;
      explain(f.calc, [
        ['Expense: fair value on the grant date, evenly over the vesting period. Later price changes do not alter it.', T`\frac{2\cdot ${F(v.value, 1)}}{4} = ${F(y, 1)}\ \text{a year}`],
        ['Total equity does not change: retained earnings fall by as much as the reserve grows.', null],
        ['Tax authority: only the gain of the employee at exercise can be deducted.', T`2\cdot\max(${S.value} - ${K.value};\ 0) = ${F(ded, 0)}`],
        ['The difference multiplied by the tax rate:', T`25\%\cdot(${F(ded, 0)} - ${F(tot, 0)}) = ${F(w, 1)}`],
        ['Under IFRS this goes directly to equity, under US GAAP it changes the tax expense, so the effective tax rate jumps about with the share price.', null],
      ]);
    }
    upd();
  }

  function vizPBO(root) {
    const f = frame(root, 'What does a promise cost today?', 'One employee earns 50,000 and has worked for 10 years. After retirement they receive 1.5% of their final salary for each year of service until death.');
    const r = slider(f.ctr, { label: 'Discount rate', min: 0.01, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Salary growth', min: 0, max: 0.06, step: 0.0025, value: 0.03, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Years until retirement', min: 0, max: 35, step: 1, value: 20, format: n0 }, upd);
    const L = slider(f.ctr, { label: 'Years in retirement', min: 5, max: 35, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const calc = R => { const fs = 50 * (1 + g.value) ** n.value, pen = fs * 0.015 * 10, af = (1 - (1 + R) ** -L.value) / R; return { fs, pen, af, pv: pen * af * (1 + R) ** -n.value }; }, q = calc(r.value), X = linspace(0.01, 0.1, 60), Y = X.map(x => [x, calc(x).pv]), hi = Math.max(...Y.map(z => z[1])) * 1.05, sc = q.pen * ((1 - (1 + r.value) ** -L.value) / r.value) * (1 + r.value) ** -n.value / 10;
      draw(f.plot, { height: 240, autoFit: false, x: { domain: [0.01, 0.1], label: 'Discount rate', format: p0 }, y: { domain: [0, hi], label: 'Obligation today, thousand', format: n0 }, series: [{ type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [[r.value, q.pv]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Obligation (PBO): <b>${n1(q.pv)} thousand</b></span><span>One more year of work adds: <b>${n1(sc)} thousand</b></span><span>With a rate 1 point lower: <b>+${p0(calc(Math.max(0.002, r.value - 0.01)).pv / q.pv - 1)}</b></span>`;
      explain(f.calc, [
        ['Final salary:', T`50\cdot ${F(1 + g.value, 4)}^{${n.value}} = ${F(q.fs, 1)}`],
        ['Yearly pension already earned by 10 years of work:', T`${F(q.fs, 1)}\cdot 1.5\%\cdot 10 = ${F(q.pen, 2)}`],
        ['Value at the day of retirement (annuity):', T`${F(q.pen, 2)}\cdot\frac{1 - ${F(1 + r.value, 4)}^{-${L.value}}}{${F(r.value, 4)}} = ${F(q.pen * q.af, 1)}`],
        ['Value today:', T`\frac{${F(q.pen * q.af, 1)}}{${F(1 + r.value, 4)}^{${n.value}}} = ${F(q.pv, 1)}`],
        ['This is the projected benefit obligation. Higher rate, slower salary growth, shorter life: smaller obligation. Three knobs, all set by management.', null],
      ]);
    }
    upd();
  }

  function vizPen(root) {
    const f = frame(root, 'One pension fund, two costs', 'Opening obligation 1,000, opening assets 850, contribution 60, pensions paid 50. The same year under US GAAP and IFRS.');
    const sc = slider(f.ctr, { label: 'Current service cost', min: 0, max: 100, step: 5, value: 40, format: n0 }, upd);
    const pc = slider(f.ctr, { label: 'Past service cost (plan amendment)', min: 0, max: 100, step: 10, value: 0, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0.02, max: 0.08, step: 0.0025, value: 0.05, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Expected return (US GAAP)', min: 0.02, max: 0.1, step: 0.0025, value: 0.07, format: p2 }, upd);
    const a = slider(f.ctr, { label: 'Actual return', min: -0.2, max: 0.25, step: 0.01, value: 0.04, format: p0 }, upd);
    const u = slider(f.ctr, { label: 'Opening unrecognised loss (US GAAP)', min: 0, max: 300, step: 10, value: 140, format: n0 }, upd);
    function upd() {
      const B = 1000 + pc.value, ic = B * r.value, er = 850 * e.value, am = Math.max(0, u.value - 100) / 10, ap = pc.value / 10, us = sc.value + ic - er + am + ap, ni = (850 - B) * r.value, ifrs = sc.value + pc.value - ni, pbo = B + sc.value + ic - 50, as = 850 * (1 + a.value) + 60 - 50, f0 = -150, f1 = as - pbo, eco = 60 - (f1 - f0), r1 = v => (Math.abs(v) < 0.05 ? '0.0' : n1(v));
      f.plot.innerHTML = table(['In the income statement', 'US GAAP', 'IFRS'], [['Current service cost', r1(sc.value), r1(sc.value)], ['Past service cost', r1(ap) + ' (amortised)', r1(pc.value)], ['Interest cost', r1(ic), 'net: ' + r1(-ni)], ['Expected return on assets', r1(-er), 'in the net interest'], ['Amortisation of actuarial loss', r1(am), 'never'], ['<b>Reported pension cost</b>', `<b>${r1(us)}</b>`, `<b>${r1(ifrs)}</b>`], ['The rest goes to OCI', r1(eco - us), r1(eco - ifrs)]]);
      f.out.innerHTML = `<span>Funded status: opening <b>−150</b>, closing <b>${n0(f1)}</b></span><span>Economic cost of the year: <b>${n1(eco)}</b></span>`;
      explain(f.calc, [
        ['Closing obligation: opening + past service + current service + interest − pensions paid.', T`1000 + ${pc.value} + ${sc.value} + ${F(ic, 1)} - 50 = ${F(pbo, 1)}`],
        ['Closing assets:', T`850\cdot ${F(1 + a.value, 2)} + 60 - 50 = ${F(as, 1)}`],
        ['Balance sheet: the difference, under both systems.', T`${F(as, 1)} - ${F(pbo, 1)} = ${F(f1, 1)}`],
        ['US GAAP cost:', T`${sc.value} + ${F(ic, 1)} - ${F(er, 1)} + ${F(am, 1)} + ${F(ap, 1)} = ${F(us, 1)}`],
        ['Corridor: only the part of the opening loss above 10% of the larger of the obligation and assets is amortised, here over 10 years.', T`\frac{\max(0;\ ${u.value} - 100)}{10} = ${F(am, 1)}`],
        ['IFRS: assets are assumed to earn the discount rate, so interest is calculated on the net amount.', T`${sc.value} + ${pc.value} - (850 - ${B})\cdot ${P(r.value, 2)} = ${F(ifrs, 1)}`],
        ['Economic cost: contribution minus the improvement of the funded status. It is the same under both systems, only its division differs.', T`60 - (${F(f1, 1)} - (-150)) = ${F(eco, 1)}`],
      ]);
    }
    upd();
  }

  function vizVal(root) {
    const f = frame(root, 'What is left for the shareholders?', 'Enterprise value 2,000 million, financial debt 500, 100 million shares, tax rate 25%.');
    const d = slider(f.ctr, { label: 'Pension deficit, million', min: 0, max: 800, step: 20, value: 200, format: n0 }, upd);
    const o = slider(f.ctr, { label: 'Net new shares from existing grants, million', min: 0, max: 15, step: 0.5, value: 4, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Future grants a year, % of shares', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const naive = 15, e1 = 1500 - d.value * 0.75, a = e1 / 100, b = e1 / (100 + o.value), c = b * (1 + g.value) ** -10;
      f.plot.innerHTML = bars([{ label: 'First calculation', w: 100, color: MUTED, text: n2(naive) }, { label: 'Pension deficit deducted', w: Math.max(0, a) / naive * 100, color: C1, text: n2(a) }, { label: 'Existing grants', w: Math.max(0, b) / naive * 100, color: C4, text: n2(b) }, { label: '10 years of future grants', w: Math.max(0, c) / naive * 100, color: C2, text: n2(c) }]);
      f.out.innerHTML = `<span>Value per share: <b>${n2(c)}</b> instead of <b>15.00</b></span><span>Difference: <b>${p0(c / naive - 1)}</b></span>`;
      explain(f.calc, [
        ['A pension deficit is a debt, but its payment is deductible from the tax base:', T`2000 - 500 - ${d.value}\cdot(1 - 0.25) = ${F(e1, 0)}`],
        ['Per share with the existing grants:', T`\frac{${F(e1, 0)}}{100 + ${F(o.value, 1)}} = ${F(b, 2)}`],
        ['Future grants also dilute:', T`\frac{${F(b, 2)}}{${F(1 + g.value, 4)}^{10}} = ${F(c, 2)}`],
        ['Share-based pay is added back in operating cash flow, since it is not cash. Whoever only looks at free cash flow believes that employees work for free.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2fsa/benefits', level: 'II',
    kicker: 'CFA Level II · Financial Statement Analysis',
    title: 'Employee Compensation: Post-Employment and Share-Based',
    lead: 'A company can pay its people with something it does not feel today: with shares or with a promise. A pension promised to a 30-year-old is still being paid 60 years later. How much is this promise worth? By turning a single percentage up or down, billions appear or disappear. This chapter shows where the knobs are.',
    tex: T`\text{funded status} = \htmlClass{c-beta}{\text{fair value of plan assets}} - \htmlClass{c-prem}{\text{PBO}}`,
    legend: [['c-beta', 'money already set aside'], ['c-prem', 'present value of the promises']],
    story: [
      ['be-sbc', '<rect x="26" y="12" width="68" height="42" rx="5" fill="none" stroke="currentColor" stroke-width="3"/><path d="M38 44 L54 32 L66 38 L84 20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Share-based pay', 'Paid by the shareholders'],
      ['be-pbo', '<circle cx="34" cy="20" r="8" fill="currentColor"/><path d="M34 28 V44 M34 44 L26 56 M34 44 L42 56" stroke="currentColor" stroke-width="4"/><path d="M54 32 H98 M88 24 L98 32 L88 40" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'The promise', 'Value of a pension today'],
      ['be-cost', '<rect x="24" y="12" width="30" height="44" fill="none" stroke="currentColor" stroke-width="3"/><rect x="66" y="22" width="30" height="34" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Pension cost', 'IFRS and US GAAP'],
      ['be-model', '<path d="M60 8 V26 M30 26 H90 M30 26 V40 M60 26 V40 M90 26 V40" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="30" cy="48" r="8" fill="currentColor"/><circle cx="60" cy="48" r="8" fill="currentColor"/><circle cx="90" cy="48" r="8" fill="var(--hero-accent)"/>', 'Forecast and value', 'What remains for owners?'],
    ],
    secs: [
      ['be-theory', 'Theory', 'Theory: salary that is not paid today', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Vesting period</b><p>Until then the employee has to stay (or reach a target) in order to receive the benefit.</p></div>
<div><b>Grant date</b><p>The day of the promise: the value is fixed here.</p></div>
<div><b>Stock option</b><p>The right to buy a share at a fixed price later.</p></div>
<div><b>RSU</b><p>Restricted stock unit: at vesting it is exchanged for a share, free of charge.</p></div>
<div><b>Defined contribution plan</b><p>The company pays in a fixed sum. The rest is the risk of the employee.</p></div>
<div><b>Defined benefit plan</b><p>The company promises a pension. The risk is its own.</p></div>
<div><b>PBO</b><p>Projected benefit obligation: present value of pensions earned until now, with expected future salaries.</p></div>
<div><b>Plan assets</b><p>Money and securities set aside in a separate fund.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1963 the American car maker <b>Studebaker</b> closed its main factory, and more than 4,000 workers received only a fraction of the pension promised to them, or nothing. The case led to the law of 1974 that requires pension funds to be filled. As for options, in 1972 a rule was made by which an option at the current price costs nothing, since on the day of granting it has no intrinsic value. In 1994 an attempt was made to change this, and Silicon Valley protested so loudly that the standard setter backed down. Options have only been an expense since the middle of the 2000s. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the work was done today, so the cost belongs to today</h3>
<p>Whether we pay in cash, in shares or in a promise, the value has to be charged against the income of the period in which the employee worked for it. The difficulty is that we do not know the value; it has to be estimated. And whoever estimates it is interested in the outcome.</p>
<deal types>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Options can be valued by a model.</b> Volatility is a matter of judgement: with a lower one the expense is smaller.</p>
<p><b>2. The company continues to operate, and people stay.</b> That is why the PBO counts with future salaries.</p>
<p><b>3. The discount rate is the yield of high-grade corporate bonds.</b> One percentage point may mean 10–25% in the obligation.</p>
<p><b>4. Good and bad years balance each other.</b> This is the excuse for not showing actuarial gains and losses in the profit immediately.</p>
</div>`],
      ['be-sbc', 'Share-based pay', 'Share-based compensation', T`
<div class="compare">
<div><h4>For</h4><p>Motivates and retains key people, and does not need cash.</p></div>
<div><h4>Against</h4><p>Dilutes the owners. A single employee hardly affects the share price. Options encourage excessive risk (only upside). Shares, on the other hand, may make managers too cautious, since their whole wealth depends on them.</p></div>
</div>
<viz sbc>
<table class="t"><tr><th>Form</th><th>Value at grant</th></tr>
<tr><td><b>Option</b></td><td>market price of a similar option, or a model (Black–Scholes, binomial)</td></tr>
<tr><td><b>Shares</b></td><td>share price × number</td></tr>
<tr><td><b>RSU</b></td><td>share price minus the present value of dividends missed in the vesting period</td></tr>
<tr><td><b>With conditions</b></td><td>service condition: years; performance condition: for example a target for earnings per share or for the share price</td></tr></table>
<viz dil>
<p>If the company reports a loss, diluted and basic earnings per share are equal, since any new share would make the loss per share smaller. But the options are there in the notes, and will dilute when profit returns.</p>`],
      ['be-pbo', 'The promise', 'Pension: what is the promise worth?', T`
<div class="compare">
<div><h4>Defined contribution</h4><p>Expense = contribution. Nothing is in the balance sheet (unless it is unpaid). Investment risk: employee.</p></div>
<div><h4>Defined benefit</h4><p>Obligation and assets have to be estimated. The difference is in the balance sheet. Risk: company.</p></div>
<div><h4>Other: health care</h4><p>Works like a defined benefit plan, but usually there are no assets behind it.</p></div>
</div>
<viz pbo>
<table class="t"><tr><th>What makes the obligation grow?</th><th>What makes it shrink?</th></tr>
<tr><td>current service, interest, plan amendment, actuarial loss (lower rate, longer life, higher salary)</td><td>pensions paid, actuarial gain</td></tr></table>`],
      ['be-cost', 'Pension cost', 'Pension cost: what gets into the profit?', T`
<viz pen>
<table class="t"><tr><th>Component</th><th>US GAAP</th><th>IFRS</th></tr>
<tr><td>Current service cost</td><td>income statement</td><td>income statement</td></tr>
<tr><td>Past service cost</td><td>OCI, then amortised over remaining service</td><td>income statement immediately</td></tr>
<tr><td>Interest</td><td>opening PBO (with past service) × discount rate</td><td>opening funded status × discount rate: net interest</td></tr>
<tr><td>Return on assets</td><td>expected return is deducted</td><td>discount rate, within net interest</td></tr>
<tr><td>Actuarial gains and losses, difference of actual and expected return</td><td>OCI, amortised by the corridor method</td><td>OCI (“remeasurement”), never returns to profit</td></tr></table>
<div class="box warn"><b>Aggressive assumptions:</b> high discount rate, low salary growth, short life expectancy, and under US GAAP high expected return. The last one only improves the profit, the obligation and assets do not change.</div>
<p><b>Cash flow:</b> only the contribution of the company, in operating cash flow. If it is far above the economic cost, it is really repayment of a debt; if far below it, borrowing from the employees.</p>`],
      ['be-model', 'Forecast and value', 'Forecast and valuation', T`
<viz val>
<ul>
<li><b>Share-based pay:</b> within cost of goods sold, research and administration. If its ratio is stable, forecast it together as a percentage of revenue; if not, separate it first. Add it back in operating cash flow; the money received at exercise is financing cash flow.</li>
<li><b>Dilution:</b> for unvested grants use the diluted number of shares; the more cautious analyst adds the gross number. Future grants: a dilution factor or a growing number of shares.</li>
<li><b>Comparison:</b> price to free cash flow flatters companies that pay mostly in shares.</li>
<li><b>Pension:</b> as a percentage of revenue, since it moves with wages. If the plan was closed or changed, forecast separately. Deduct the deficit from enterprise value.</li>
</ul>`],
      ['be-prac', 'In practice', 'How is it done in practice? A cheap steelworks', T`
<ol class="steps">
<li><b>Screening</b><span class="who">portfolio manager</span><p>A steel company at four times earnings. Market value 900 million, debt 300 million.</p></li>
<li><b>Note 23</b><p>Pension obligation 4.1 billion, assets 3.3 billion. Deficit: 800 million, almost the size of the market value.</p></li>
<li><b>Discount rate</b><p>5.4%, while similar companies use 4.8%. According to the sensitivity table 0.5 point is 260 million.</p></li>
<li><b>Corrected</b><p>Deficit about 1.1 billion, after tax 830 million.</p></li>
<li><b>Expected return</b><p>7.8% on a fund that holds 60% bonds. With 6% the pre-tax profit would be 59 million lower: a quarter of it.</p></li>
<li><b>Result</b><p>Enterprise value 2.0 billion instead of 1.2, corrected profit lower. Not cheap at all.</p></li>
<li><b>Meeting</b><p>“This is a pension fund that owns a steelworks as a hobby.” They do not buy.</p></li>
</ol>`],
    ],
    deals: {
      types: { w: 740, h: 175, aria: 'Forms of compensation in time', nodes: { A: { x: 100, y: 60, label: 'Short term', sub: 'salary, bonus', kind: 'me', w: 145 }, B: { x: 285, y: 60, label: 'Long term', sub: 'over a year', kind: 'mkt', w: 145 }, C: { x: 470, y: 60, label: 'Share-based', sub: 'options, RSU', kind: 'mkt', w: 145 }, D: { x: 650, y: 60, label: 'After work', sub: 'pension, health', kind: 'bank', w: 145 } }, edges: [{ from: 'A', to: 'B', color: 'c1' }, { from: 'B', to: 'C', color: 'c1' }, { from: 'C', to: 'D', color: 'c1' }], notes: [{ x: 100, y: 120, text: 'within 12 months' }, { x: 470, y: 120, text: 'usually 3–5 years' }, { x: 650, y: 120, text: 'for decades' }], caption: 'The further to the right, the more estimation there is in the cost.' },
    },
    viz: { dil: vizDil, sbc: vizSBC, pbo: vizPBO, pen: vizPen, val: vizVal },
    qa: [
      ['How does share-based compensation affect the financial statements?', 'Its expense is the fair value on the grant date, spread evenly over the vesting period, within the usual expense lines. Retained earnings fall, the share-based reserve grows by the same amount, so total equity does not change, and there is no cash movement. At exercise the exercise price is received as financing cash flow, and together with the reserve it goes to share capital and premium. The number of shares grows, earnings per share are diluted.', ['fair value at grant, over vesting', 'equity unchanged', 'dilution']],
      ['What is a tax windfall?', 'For tax purposes the deduction is only possible at settlement, based on the value then: for options the intrinsic value, for shares the share price. If this is more than the cumulative accounting expense, the excess tax benefit is the windfall; if less, there is a shortfall. Under IFRS it goes to equity; under US GAAP it changes the tax expense, therefore the effective tax rate fluctuates with the share price.', ['settlement date value', 'IFRS: equity', 'US GAAP: tax expense']],
      ['Compare the pension cost in the income statement under IFRS and US GAAP.', 'Current service cost appears in both. IFRS recognises past service cost immediately, US GAAP in OCI, then amortises it. IFRS calculates net interest on the funded status with the discount rate, so it does not use an expected return; US GAAP deducts the expected return from interest cost. Under US GAAP actuarial gains and losses are amortised by the corridor method, under IFRS they never return from OCI to profit.', ['past service', 'net interest vs expected return', 'corridor']],
      ['With which assumptions can management improve the pension figures?', 'A higher discount rate reduces the obligation and usually the cost; slower salary growth and shorter life expectancy reduce both. Under US GAAP a higher expected return reduces the reported cost, but does not change either the obligation or the assets. The analyst compares the assumptions over time and with other companies, and recalculates based on the sensitivity table.', ['discount rate', 'salary, life expectancy', 'expected return only affects profit']],
      ['How should these items be treated in valuation?', 'The pension deficit is a debt-like item, which has to be deducted from enterprise value, possibly on an after-tax basis. Share-based pay is a real expense even without cash movement, so a valuation based on free cash flow has to take dilution by existing and future grants into account. Multiples based on cash flow mislead when companies with different pay structures are compared.', ['deficit = debt', 'dilution', 'multiples distorted']],
    ],
    probs: [
      ['Grant of options and shares', '1.5 million options (fair value 4) and 0.4 million RSUs (share price 32, no dividends) with a three-year vesting period. Yearly expense, and effect on equity and cash?', [
        ['Value', T`$$1.5\cdot 4 + 0.4\cdot 32 = 18.8\ \text{million}$$`],
        ['Yearly expense', T`$$\frac{18.8}{3} = 6.27$$`],
        ['Equity, cash', 'Retained earnings −6.27, reserve +6.27 (before tax): no change. Cash does not move.']]],
      ['Dilution from RSUs', '1 million RSUs, average unrecognised expense 12 million, average share price 40. How many dilutive shares?', [
        ['Assumed proceeds', T`$$0 + 12 = 12\ \text{million}$$`],
        ['Bought back', T`$$\frac{12}{40} = 0.3\ \text{million}$$`],
        ['Net', T`$$1 - 0.3 = 0.7\ \text{million}$$`]]],
      ['Tax windfall', '0.5 million options, exercise price 20, fair value at grant 5, share price at exercise 38, tax 25%. Windfall?', [
        ['Deduction', T`$$0.5\cdot 18 = 9\ \text{million}$$`],
        ['Accounting expense', T`$$0.5\cdot 5 = 2.5$$`],
        ['Windfall', T`$$25\%\cdot 6.5 = 1.625\ \text{million}$$`]]],
      ['Pension cost', 'Opening PBO 2,000, assets 1,600, service cost 90, discount rate 5%, expected return 7%, no past service cost, opening unrecognised loss 260, amortised over 12 years. Costs under both systems?', [
        ['US GAAP: corridor', T`$$260 - 10\%\cdot 2000 = 60,\qquad 60/12 = 5$$`],
        ['US GAAP: cost', T`$$90 + 100 - 112 + 5 = 83$$`],
        ['IFRS', T`$$90 + (2000 - 1600)\cdot 5\% = 110$$`]]],
      ['Funded status and economic cost', 'In the previous case actual return was 48, contribution 120, pensions paid 100, actuarial loss 70 because of a lower discount rate. Closing funded status, economic cost?', [
        ['PBO', T`$$2000 + 90 + 100 + 70 - 100 = 2160$$`],
        ['Assets', T`$$1600 + 48 + 120 - 100 = 1668$$`],
        ['Status', T`$$1668 - 2160 = -492$$`],
        ['Economic cost', T`$$120 - (-492 + 400) = 212$$ Of this only 83 or 110 was in the profit.`]]],
      ['Valuation', 'Enterprise value 3,000, debt 700, pension deficit 492, tax 25%, 80 million shares, 3 million net new shares. Value per share with and without the corrections?', [
        ['Without', T`$$\frac{2300}{80} = 28.8$$`],
        ['With', T`$$\frac{2300 - 369}{83} = 23.3$$`]]],
    ],
    vignette: '<p><b>Case.</b> Ivo Marek analyses Kestrel, which reports under US GAAP. Its pension plan (in millions): opening PBO 600, opening plan assets 480, service cost 25, discount rate 5%, expected return 7.5%, actual return 20, contributions 30, benefits paid 24, no change in actuarial assumptions, opening unrecognised actuarial loss 45. At the beginning of the year Kestrel also granted 3 million options with an exercise price of 18 (equal to the share price), a fair value of 5 and a vesting period of 5 years. The average share price of the year was 24, and the average unrecognised expense 13.5 million.</p>',
    mcq: [
      ['Pension cost in the income statement:', ['19 million', '31 million', '24 million'], 0, '25 + 30 − 36 = 19; no amortisation, because 45 < 60.'],
      ['With IFRS it would be:', ['19 million', '31 million', '35 million'], 1, '25 + 120·5%.'],
      ['Closing PBO:', ['631 million', '625 million', '655 million'], 0, '600 + 25 + 30 − 24.'],
      ['Closing funded status:', ['−120 million', '−125 million', '−151 million'], 1, 'Assets 480 + 20 + 30 − 24 = 506.'],
      ['If the expected return were raised to 8.5%:', ['the deficit would be smaller', 'reported cost would be smaller', 'plan assets would grow'], 1, 'Only the profit changes.'],
      ['Yearly expense of the options:', ['3 million', '15 million', '10.8 million'], 0, '3·5/5.'],
      ['Number of dilutive shares:', ['0.19 million', '0.75 million', '3 million'], 0, '3 − (54 + 13.5)/24 = 0.1875.'],
      ['Because of the grant total equity (before tax) in the year:', ['falls', 'does not change', 'grows'], 1, 'Reserve against retained earnings.'],
      ['If a lower volatility had been used for the options:', ['net income would be higher', 'net income would be lower', 'no effect'], 0, 'Smaller expense.'],
      ['An increase in the assumed salary growth:', ['raises the PBO', 'reduces the PBO', 'only affects assets'], 0, 'Later pensions depend on the final salary. Higher assumed salaries mean higher expected payments and so a larger obligation.'],
      ['Past service cost under IFRS is:', ['amortised', 'shown in OCI', 'recognised in profit immediately'], 2, 'IFRS shows past service cost at once in the income statement. Under US GAAP it goes first to OCI and is then amortised.'],
      ['In valuation the pension deficit should be:', ['ignored, it is not cash', 'deducted from enterprise value', 'added to equity'], 1, 'The deficit is owed to employees like a loan. It therefore reduces what belongs to shareholders.'],
    ],
    sum: {
      formulas: [['funded status', 'plan assets − PBO', 'in the balance sheet'], ['cost, US GAAP', T`service + $r\cdot$PBO − expected return + amortisations`, 'corridor: 10%'], ['cost, IFRS', T`service + past service − $r\cdot$(funded status)`, 'net interest'], ['economic cost', 'contributions − change in funded status', 'the same in both'], ['yearly option expense', 'number · fair value / vesting period', 'fixed at grant'], ['dilutive shares', T`$N - \dfrac{\text{proceeds + unrecognised expense}}{\text{average price}}$`, 'at least 0']],
      mistakes: [['The option expense changes with the share price.', 'It is fixed at the grant date.'], ['Expected return raises plan assets.', 'Only the actual one does.'], ['Under IFRS actuarial losses are amortised.', 'Never.'], ['Share-based pay is free.', 'Paid by dilution.']],
      terms: [['vesting', 'the benefit becomes the employee’s own'], ['PBO', 'present value of pensions earned'], ['corridor', '10% band without amortisation'], ['remeasurement', 'actuarial gain or loss under IFRS'], ['treasury stock method', 'assumed buyback from proceeds'], ['tax windfall', 'tax deduction above the expense']],
      goals: [['Types of compensation', '<a href="#be-theory">Theory</a>'], ['Share-based pay in the statements', '<a href="#be-sbc">Part 1</a>, T1–T2, P1–P3'], ['Post-employment benefits', '<a href="#be-pbo">Parts 2</a>–<a href="#be-cost">3</a>, T3–T4, P4–P5'], ['Forecast and valuation', '<a href="#be-model">Part 4</a>, T5, P6']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2fsa/intercorporate">Intercorporate Investments</a>, next: <a href="#/cfa2fsa/multinational">Multinational Operations</a>.',
    },
    defs: { N: ['Number of options granted', ''], r: ['Discount rate', ''] },
    symbols: [['N', 'N'], ['r', 'r']],
    terms: [['PBO', 'Projected benefit obligation', 'Present value of the pensions earned until now.'], ['OCI', 'Other comprehensive income: part of equity, bypasses the income statement.'], ['RSU', 'Restricted stock unit.'], ['intrinsic value', 'Gain at immediate exercise.'], ['actuarial', 'Related to estimates of life expectancy, salaries and interest rates.'], ['Antidilutive', 'Would increase earnings per share, so it is left out.'], ['enterprise value', 'Value of the whole business, for owners and lenders together.']],
  });
})();
