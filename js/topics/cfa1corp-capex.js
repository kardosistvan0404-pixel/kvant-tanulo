/* CFA Level I · Corporate Issuers · Reading 24: Capital Investments and Capital Allocation
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, linspace, bars, root: solve } = KT.tools;
  const npv = (r, cf) => cf.reduce((s, c, t) => s + c / (1 + r) ** t, 0);

  function vizNpv(root) {
    const f = frame(root, 'NPV profile of a bakery', 'New oven: 500 thousand today, then the cash flows below for five years. The curve shows NPV for every discount rate.');
    const c = slider(f.ctr, { label: 'Yearly cash flow (thousand)', min: 80, max: 250, step: 5, value: 140, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Resale value at the end', min: 0, max: 200, step: 10, value: 50, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0, max: 0.4, step: 0.005, value: 0.1, format: p1 }, upd);
    function upd() {
      const cf = [-500, c.value, c.value, c.value, c.value, c.value + s.value], N = npv(r.value, cf), irr = npv(-0.5, cf) > 0 && npv(1, cf) < 0 ? solve(x => npv(x, cf), -0.5, 1) : NaN, top = npv(0, cf);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 0.4], label: 'Discount rate', format: p0 }, y: { domain: [Math.min(-350, npv(0.4, cf) * 1.1), Math.max(300, top * 1.1)], label: 'NPV (thousand)', format: an }, series: [{ type: 'hline', value: 0 }, { type: 'line', data: linspace(0, 0.4, 80).map(x => [x, npv(x, cf)]), color: C1, width: 3 }, ...(irr >= 0 && irr <= 0.4 ? [{ type: 'points', data: [[irr, 0]], color: C3, r: 7, name: 'IRR' }] : []), { type: 'points', data: [[r.value, N]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>NPV: <b>${n1(N)} thousand</b></span><span>IRR: <b>${p1(irr)}</b></span><span><b>${N > 0 ? 'Accept' : 'Reject'}</b></span>`;
      const d = 1 + r.value;
      explain(f.calc, [
        ['The present value of the five yearly amounts and of the resale value:', T`\sum_{t=1}^{5}\frac{${c.value}}{${F(d, 3)}^t} + \frac{${s.value}}{${F(d, 3)}^5} = ${F(N + 500, 1)}`],
        ['Minus the price of the oven:', T`${F(N + 500, 1)} - 500 = ${F(N, 1)}`],
        ['The IRR is the rate at which this would be exactly zero (green point):', T`\text{NPV}(${P(irr, 2)}) = 0`],
        [N > 0 ? 'The IRR is higher than the required return, and NPV is positive. The two methods always agree on a single, conventional project.' : 'The IRR is lower than the required return, and NPV is negative. Both methods say no.', null],
      ]);
    }
    upd();
  }

  function vizMutual(root) {
    const f = frame(root, 'Only one of the two fits on the plot', 'Project A returns its money quickly, B needs a larger investment and pays later. They exclude each other.');
    const r = slider(f.ctr, { label: 'Required return', min: 0, max: 0.35, step: 0.005, value: 0.08, format: p1 }, upd);
    const A = [-100, 70, 50, 20], B = [-200, 40, 90, 150];
    function upd() {
      const a = npv(r.value, A), b = npv(r.value, B), ia = solve(x => npv(x, A), 0, 1), ib = solve(x => npv(x, B), 0, 1), cr = solve(x => npv(x, B.map((v, i) => v - A[i])), 0, 1);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 0.35], label: 'Discount rate', format: p0 }, y: { domain: [-70, 90], label: 'NPV', format: an }, legend: [{ label: 'Project A', color: C1 }, { label: 'Project B', color: C4 }], series: [{ type: 'hline', value: 0 }, { type: 'line', data: linspace(0, 0.35, 70).map(x => [x, npv(x, A)]), color: C1, width: 3 }, { type: 'line', data: linspace(0, 0.35, 70).map(x => [x, npv(x, B)]), color: C4, width: 3 }, { type: 'vline', value: r.value }, { type: 'points', data: [[r.value, a]], color: C1, r: 7 }, { type: 'points', data: [[r.value, b]], color: C4, r: 7 }, { type: 'points', data: [[cr, npv(cr, A)]], color: C5, r: 6, name: 'Crossover' }] });
      const best = Math.max(a, b) <= 0 ? 'neither' : a > b ? 'A' : 'B';
      f.out.innerHTML = `<span>NPV: <b>A ${n1(a)}, B ${n1(b)}</b></span><span>IRR: <b>A ${p1(ia)}, B ${p1(ib)}</b></span><span>Choose: <b>${best}</b></span>`;
      explain(f.calc, [
        ['The two NPVs at this rate:', T`A: ${F(a, 1)}\qquad B: ${F(b, 1)}`],
        ['By IRR project A is always better:', T`${P(ia, 1)} \gt ${P(ib, 1)}`],
        ['The curves cross where the difference of the cash flows (−100, −30, 40, 130) has zero NPV:', T`${P(cr, 1)}`],
        [r.value < cr ? 'Below this rate B creates more value, although its IRR is lower. We follow NPV: value in euros counts, and not the percentage.' : 'Above this rate the two methods give the same ranking.', null],
      ]);
    }
    upd();
  }

  function vizMulti(root) {
    const f = frame(root, 'Two IRRs, or none', 'A gravel pit: investment 100, large income, and at the end the land has to be restored.');
    const a = slider(f.ctr, { label: 'Income in year 1', min: 180, max: 300, step: 2, value: 230, format: n0 }, upd);
    const z = slider(f.ctr, { label: 'Restoration cost in year 2', min: 80, max: 180, step: 2, value: 132, format: n0 }, upd);
    function upd() {
      const cf = [-100, a.value, -z.value], D = a.value ** 2 - 400 * z.value, xs = D >= 0 ? [(a.value - Math.sqrt(D)) / 200 - 1, (a.value + Math.sqrt(D)) / 200 - 1] : [];
      const vals = linspace(-0.2, 1, 120).map(x => [x, npv(x, cf)]), lo = Math.min(...vals.map(v => v[1])), hi = Math.max(...vals.map(v => v[1])), pad = (hi - lo) * 0.1;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [-0.2, 1], label: 'Discount rate', format: p0, ticks: [-0.2, 0, 0.2, 0.4, 0.6, 0.8, 1] }, y: { domain: [Math.min(-2, lo) - pad, Math.max(2, hi) + pad], label: 'NPV', format: an }, series: [{ type: 'hline', value: 0 }, { type: 'line', data: vals, color: C1, width: 3 }, { type: 'points', data: xs.filter(x => x >= -0.2 && x <= 1).map(x => [x, 0]), color: C2, r: 7 }] });
      f.out.innerHTML = `<span>${D < 0 ? '<b>No IRR exists</b>' : D === 0 ? `One IRR: <b>${p1(xs[0])}</b>` : `Two IRRs: <b>${p1(xs[0])} and ${p1(xs[1])}</b>`}</span><span>NPV at 15%: <b>${n1(npv(0.15, cf))}</b></span>`;
      explain(f.calc, [
        [T`With \(x = 1 + r\) the condition NPV = 0 is a quadratic equation:`, T`-100x^2 + ${a.value}x - ${z.value} = 0`],
        ['Its discriminant:', T`${a.value}^2 - 4\cdot 100\cdot ${z.value} = ${F(D, 0)}`],
        [D < 0 ? 'It is negative, so there is no solution: the IRR rule cannot be applied.' : 'The solutions:', D < 0 ? null : T`x = \frac{${a.value} \pm \sqrt{${F(D, 0)}}}{200}\ \Rightarrow\ r = ${P(xs[0], 1)},\ ${P(xs[1], 1)}`],
        ['The sign of the cash flows changes twice (−, +, −), so there may be two solutions. NPV gives a clear answer in this case too.', null],
      ]);
    }
    upd();
  }

  function vizRoic(root) {
    const f = frame(root, 'Where does the return on capital come from?', 'The curve connects combinations of margin and turnover with a ROIC equal to the required return of 9%.');
    const m = slider(f.ctr, { label: 'Operating margin after tax', min: 0.01, max: 0.3, step: 0.005, value: 0.08, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Sales / invested capital', min: 0.2, max: 4, step: 0.1, value: 1.5, format: n1 }, upd);
    function upd() {
      const r = m.value * t.value;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 4], label: 'Capital turnover', format: an }, y: { domain: [0, 0.3], label: 'Margin after tax', format: p0 }, legend: [{ label: 'ROIC = 9%', color: MUTED }, { label: 'Our company', color: r > 0.09 ? C3 : C2 }], series: [{ type: 'line', data: linspace(0.3, 4, 100).map(x => [x, 0.09 / x]), color: MUTED, width: 2.5, dash: '6 4' }, { type: 'points', data: [[t.value, m.value]], color: r > 0.09 ? C3 : C2, r: 10 }], labels: [{ x: 0.9, y: 0.24, text: 'luxury brand', color: C5, anchor: 'middle' }, { x: 3.4, y: 0.045, text: 'supermarket', color: C5, anchor: 'middle' }] });
      f.out.innerHTML = `<span>ROIC: <b>${p1(r)}</b></span><span><b>${r > 0.0901 ? 'Creates value' : r < 0.0899 ? 'Destroys value' : 'Exactly covers the cost of capital'}</b></span>`;
      explain(f.calc, [
        ['Return on invested capital = margin times turnover:', T`${P(m.value, 1)}\cdot ${F(t.value, 1)} = ${P(r, 1)}`],
        ['On 1,000 of capital this is:', T`\text{sales } ${F(1000 * t.value, 0)},\quad \text{after-tax operating profit } ${F(1000 * r, 0)}`],
        ['The investors’ requirement is 90, so the value created in a year:', T`${F(1000 * r, 0)} - 90 = ${F(1000 * r - 90, 0)}`],
      ]);
    }
    upd();
  }

  function vizReal(root) {
    const f = frame(root, 'What is the right to stop worth?', 'A new product: investment 100. Right after the launch it turns out whether it is a success (120 at the end of both years) or a failure (a loss in both years). In a failure we may stop at once and sell the machines, and their price arrives in a year.');
    const p = slider(f.ctr, { label: 'Probability of success', min: 0.1, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Yearly loss if it fails', min: 0, max: 40, step: 2, value: 20, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Resale price after a year', min: 0, max: 80, step: 5, value: 45, format: n0 }, upd);
    function upd() {
      const r = 0.1, good = 120 / 1.1 + 120 / 1.21, bad = -b.value / 1.1 - b.value / 1.21, stop = s.value / 1.1, best = Math.max(bad, stop), base = -100 + p.value * good + (1 - p.value) * bad, opt = -100 + p.value * good + (1 - p.value) * best, v = opt - base, k = 0.35;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0.3, 3.7], label: '', format: q => ['', 'Without option', 'Value of option', 'With option'][q], ticks: [1, 2, 3] }, y: { domain: [-140, 140], label: 'NPV', format: an }, series: [{ type: 'hline', value: 0 }, { type: 'segment', from: [1, 0], to: [1, base], color: base >= 0 ? C3 : C2, width: 64 }, { type: 'segment', from: [2, base], to: [2, opt], color: C5, width: 64 }, { type: 'segment', from: [3, 0], to: [3, opt], color: opt >= 0 ? C3 : C2, width: 64 }] });
      f.out.innerHTML = `<span>NPV without option: <b>${n1(base)}</b></span><span>Option: <b>+${n1(v)}</b></span><span>With option: <b>${n1(opt)}</b></span>`;
      explain(f.calc, [
        ['Success, present value at 10%:', T`\frac{120}{1.1} + \frac{120}{1.1^2} = ${F(good, 1)}`],
        ['Failure, if we have to continue:', T`-\frac{${b.value}}{1.1} - \frac{${b.value}}{1.1^2} = ${F(bad, 1)}`],
        ['Failure, if we may stop at once and sell the machines:', T`\frac{${s.value}}{1.1} = ${F(stop, 1)}`],
        ['Without the option:', T`-100 + ${F(p.value)}\cdot ${F(good, 1)} + ${F(1 - p.value)}\cdot ${FP(bad, 1)} = ${F(base, 1)}`],
        ['The option only improves the bad branch:', T`${F(1 - p.value)}\cdot(${F(best, 1)} - ${FP(bad, 1)}) = ${F(v, 1)}`],
        ['An option is never worth less than zero: we only use it if it is good for us.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1corp/capex',
    kicker: 'CFA Level I · Corporate Issuers · Reading 24',
    title: 'Capital Investments and Capital Allocation',
    lead: 'A new factory cannot be sent back to the shop. Investments lay down the fate of a company for decades, while decisions are based on forecasts that nobody can know for sure. This chapter shows how to turn a pile of future cash flows into one number, what the percentage hides, and what mistakes clever people make regularly.',
    tex: T`\text{NPV} = \htmlClass{c-prem}{-\,\text{investment}} + \sum_{t=1}^{n}\htmlClass{c-beta}{\frac{CF_t}{(1+r)^t}}`,
    legend: [['c-beta', 'what we get back, in today’s value'], ['c-prem', 'what we pay today']],
    story: [
      ['ci-type', '<path d="M14 54 V30 L36 40 V30 L58 40 V12 H72 V54 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M84 54 V34 M96 54 V24" stroke="var(--hero-accent)" stroke-width="6"/>', 'Types and process', 'What do firms invest in?'],
      ['ci-npv', '<path d="M12 40 H108" stroke="currentColor" stroke-width="2.5"/><path d="M14 8 C40 34 70 48 106 54" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="54" cy="40" r="5" fill="currentColor"/>', 'NPV and IRR', 'Euros or percent?'],
      ['ci-pit', '<path d="M8 20 H40 L50 54 H70 L80 20 H112" fill="none" stroke="currentColor" stroke-width="3.5"/><circle cx="60" cy="42" r="7" fill="var(--hero-accent)"/>', 'Principles, pitfalls', 'Where do we go wrong?'],
      ['ci-real', '<path d="M12 32 H44 M44 32 L104 10 M44 32 L104 54" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="44" cy="32" r="7" fill="var(--hero-accent)"/>', 'Real options', 'The value of flexibility'],
    ],
    secs: [
      ['ci-theory', 'Theory', 'Theory: when does an investment create value?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Capital investment</b><p>Spending today that brings income for more than a year: machine, building, development, acquisition.</p></div>
<div><b>Capital allocation</b><p>The process in which a company decides which investments to finance.</p></div>
<div><b>Cash flow</b><p>Money that really comes in or goes out. Not the same as accounting profit.</p></div>
<div><b>Cost of capital</b><p>The return that investors expect for lending their money. Also called required return.</p></div>
<div><b>Present value</b><p>What a future amount is worth today, if we discount it with the required return.</p></div>
<div><b>Incremental</b><p>The difference between the world with and without the project.</p></div>
<div><b>Sunk cost</b><p>Money already spent that will not come back, whatever we decide.</p></div>
<div><b>Independent and mutually exclusive projects</b><p>Independent: any number of them can be realized. Exclusive: only one can be chosen.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Discounting was already used by engineers of the 19th century to compare railway lines. <b>Irving Fisher</b> put it on a theoretical basis (1907, 1930), and <b>Joel Dean</b> brought it into company practice in 1951. <b>Stewart Myers</b> introduced the term “real option” in 1977, when he noticed that the right to grow is also worth something. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: better than what the investors could get elsewhere</h3>
<p>It is not enough that a project makes a profit. If shareholders could earn 10% elsewhere at the same risk, a project with 7% makes them poorer, although it is “profitable”. NPV measures exactly this: how many euros more we get than what the same money would have brought elsewhere. A positive NPV increases the wealth of the owners by that amount, and it does so today.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Cash flows can be forecast.</b> This is the weakest link. The formula is exact, the numbers put into it are not. A post-audit helps to improve them.</p>
<p><b>2. The discount rate matches the risk of the project.</b> If a safe utility starts a risky biotechnology project, its own usual cost of capital would be too low.</p>
<p><b>3. Intermediate cash flows can be reinvested.</b> NPV assumes this at the required return, the IRR at the IRR itself, which is usually too optimistic.</p>
<p><b>4. The company decides once, today.</b> In reality it can stop, wait or expand later. Real options correct this.</p>
</div>`],
      ['ci-type', 'Types and process', 'Types of capital investments and the process', T`
<table class="t"><tr><th>Type</th><th>Aim</th><th>How deep an analysis?</th></tr>
<tr><td><b>Going concern</b></td><td>keep the business running, reduce costs, replace machines</td><td>simple. Depreciation often serves as an estimate of the amount needed.</td></tr>
<tr><td><b>Regulatory / compliance</b></td><td>required by an authority or insurer (safety, environment)</td><td>little revenue, so the cheapest suitable solution is sought</td></tr>
<tr><td><b>Expansion</b></td><td>new product or market in the present business</td><td>detailed: demand has to be forecast</td></tr>
<tr><td><b>Other</b></td><td>new business line, new technology, acquisition</td><td>the most detailed, the greatest uncertainty, danger of overpaying</td></tr></table>
<p><b>Match funding:</b> the maturity of financing should match the lifetime of the asset. If a 20-year plant is financed with a one-year loan, it has to be renewed nineteen times.</p>
<h3>The four steps</h3>
<ol class="steps">
<li><b>Idea generation</b><p>The most important step. Ideas can come from management, employees or from outside.</p></li>
<li><b>Analysis of proposals</b><p>Forecast of cash flows and calculation of profitability.</p></li>
<li><b>Firm-wide capital budget</b><p>Ranking by timing, available resources and strategy. A good project alone may not fit in the whole.</p></li>
<li><b>Monitoring and post-audit</b><p>Plan and fact are compared, systematic errors are looked for, and forecasts improve.</p></li>
</ol>`],
      ['ci-npv', 'NPV and IRR', 'Net present value and internal rate of return', T`
<deal cf>
$$\text{NPV} = \sum_{t=0}^{n}\frac{CF_t}{(1+r)^t} \qquad\qquad 0 = \sum_{t=0}^{n}\frac{CF_t}{(1+\text{IRR})^t}$$
<div class="compare">
<div><b>NPV rule</b><p>Accept if NPV &gt; 0. It shows in <b>euros</b> how much the value of the company increases.</p></div>
<div><b>IRR rule</b><p>Accept if IRR &gt; required return (<b>hurdle rate</b>). It shows as a <b>percentage</b> what the money earns.</p></div>
</div>
<viz npv>
<h3>When do the two disagree?</h3>
<p>With a single project whose cash flow changes sign only once (<b>conventional</b> pattern) they always agree. The trouble comes in two cases.</p>
<h3>1. Mutually exclusive projects</h3>
<viz mut>
<p>The percentage prefers small and quick projects. A 50% return on 10 euros is 5 euros, a 20% return on 1,000 is 200. <b>In case of conflict NPV decides.</b></p>
<h3>2. Unconventional cash flow</h3>
<p>If the sign changes more than once (for example restoration costs at the end), there may be several IRRs, or none.</p>
<viz mul>
<table class="t"><tr><th></th><th>NPV</th><th>IRR</th></tr>
<tr><td><b>Advantage</b></td><td>direct measure of value created</td><td>easy to understand, shows the safety margin: how far may the return fall?</td></tr>
<tr><td><b>Disadvantage</b></td><td>does not show the size of the investment</td><td>wrong ranking possible, several solutions possible</td></tr>
<tr><td><b>Assumed reinvestment</b></td><td>at the required return (realistic)</td><td>at the IRR (often too optimistic)</td></tr></table>`],
      ['ci-roic', 'ROIC', 'Return on invested capital: a look from outside', T`
<p>An outside investor cannot see individual projects, only the statements of the company. ROIC shows how well the whole company uses its capital.</p>
$$\text{ROIC} = \frac{\text{after-tax operating profit}}{\text{average invested capital}} = \underbrace{\frac{\text{after-tax operating profit}}{\text{sales}}}_{\text{margin}}\cdot\underbrace{\frac{\text{sales}}{\text{average invested capital}}}_{\text{turnover}}$$
<ul>
<li><b>After-tax operating profit</b> (NOPAT) = net income + after-tax interest expense, because we want the return of all capital providers.</li>
<li><b>Invested capital</b> = long-term debt + equity, average of the opening and closing value.</li>
<li>If ROIC is above the required return (the blended cost of debt and equity), the company creates value.</li>
</ul>
<viz roic>
<div class="box warn"><p><b>Three weaknesses:</b> (1) accounting differences spoil the comparison between firms, (2) it looks backwards and fluctuates from year to year, (3) as an average it hides bad projects behind good ones.</p></div>`],
      ['ci-pit', 'Principles, pitfalls', 'Principles and common mistakes', T`
<h3>Which cash flows belong in the calculation?</h3>
<table class="t"><tr><th>Item</th><th>Include?</th><th>Why?</th></tr>
<tr><td>After-tax cash flow</td><td><b>yes</b></td><td>profit contains items without cash movement, and does not show timing</td></tr>
<tr><td>Tax saving through depreciation</td><td><b>yes</b></td><td>depreciation is not a cash flow, but the tax saved by it is</td></tr>
<tr><td>Sunk cost (for example market research already paid for)</td><td><b>no</b></td><td>the decision does not change it</td></tr>
<tr><td>Opportunity cost (own land that could be sold)</td><td><b>yes</b></td><td>we give up its price</td></tr>
<tr><td>Cannibalization (the new product takes sales from the old one)</td><td><b>yes, with a minus sign</b></td><td>negative side effect</td></tr>
<tr><td>Positive externality (it helps other products)</td><td><b>yes</b></td><td>positive side effect</td></tr></table>
<div class="box"><p><b>The control question:</b> would this amount be different if we did not start the project? If not, leave it out.</p></div>
<h3>Mistakes</h3>
<div class="compare">
<div><b>Cognitive errors (calculation)</b><ul><li><b>Bad forecast</b>: wrongly allocated overheads, reaction of competitors forgotten</li><li><b>Internal funds treated as free</b>: in fact they cost as much as equity, since they could have been paid out</li><li><b>Inflation mixed up</b>: nominal cash flow with nominal rate, real with real</li></ul></div>
<div><b>Behavioural biases (judgement)</b><ul><li><b>Pet projects</b> of senior management: rosy numbers, little criticism</li><li><b>Inertia</b>: this year’s budget is last year’s plus something</li><li><b>Decision by EPS or ROE</b>: good long-term projects are rejected, because in the first years they reduce the indicator</li><li><b>No alternatives</b>: the first good idea is accepted</li></ul></div>
</div>
<p>A sign for an analyst: the investment budget is stable or grows, while returns fall. In a good company money that has no positive NPV use is given back to shareholders.</p>`],
      ['ci-real', 'Real options', 'Real options: the value of flexibility', T`
<p>A real option is a <b>right, but not an obligation</b>, to do something later in connection with the project. Therefore it never has a negative value.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Timing option</span><p>We may <b>wait</b> until we know more. For example a building plot that we do not build on yet.</p></div>
<div class="fcard"><span class="flabel">Abandonment option</span><p>We may <b>stop</b> if continuing is worth less than closing down.</p></div>
<div class="fcard"><span class="flabel">Expansion (growth) option</span><p>We may <b>expand</b> if it succeeds. One shop first, then forty.</p></div>
<div class="fcard"><span class="flabel">Flexibility option</span><p><b>Price-setting</b>: raising the price if demand is high. <b>Production flexibility</b>: overtime, other raw materials, other products.</p></div>
<div class="fcard"><span class="flabel">Fundamental option</span><p>The whole project <b>is an option</b> on a price. A gold mine opens if the price is high, and closes if it is low.</p></div>
</div>
<viz real>
<p><b>How to take it into account?</b> Add the value of the option to NPV (minus its cost), using a decision tree or an option pricing model. Or simply: if NPV is already positive without it, the option need not be calculated, because it can only improve the result.</p>
$$\text{project value} = \text{NPV without option} + \text{value of the option} - \text{cost of the option}$$`],
      ['ci-prac', 'In practice', 'How does an investment committee decide?', T`
<p>A logistics firm wants to build a robotized warehouse for 24 million euros.</p>
<ol class="steps">
<li><b>Proposal</b><span class="who">operations manager</span><p>Saves 5.1 million a year in wages for 8 years. NPV at 9%: +4.2 million, IRR 13.6%.</p></li>
<li><b>Checking the numbers</b><span class="who">controller</span><p>Finds three things. 0.8 million of planning cost is already paid (sunk, out). The old warehouse could be sold for 3 million (opportunity cost, in). The tax effect of depreciation is missing (in).</p></li>
<li><b>Sensitivity</b><span class="who">analyst</span><p>If only 80% of the saving is achieved, NPV becomes negative. This is therefore the key question, not the exact discount rate.</p></li>
<li><b>Alternative</b><span class="who">committee</span><p>Is there a smaller version? Half of the warehouse for 13 million, with the right to expand after two years. Lower NPV, but an option.</p></li>
<li><b>Decision</b><span class="who">committee</span><p>The smaller version is accepted, with conditions for the second phase written down in advance.</p></li>
<li><b>Post-audit</b><span class="who">controller</span><p>After 12 months: 88% of the planned saving, because maintenance was underestimated. The next proposal will contain this.</p></li>
</ol>`],
    ],
    deals: {
      cf: { type: 'cf', n: 5, rowH: 150, right: 90, ticks: ['today', '1', '2', '3', '4', '5'], aria: 'Cash flows of the oven investment', rows: [{ name: 'Project', sub: 'thousand euros', flows: [{ t: 0, v: -500, text: '−500 oven' }, ...[1, 2, 3, 4].map(t => ({ t, v: 140, text: '+140' })), { t: 5, v: 190, text: '+140 + 50' }] }],
        caption: 'A conventional cash flow: one change of sign. Discounted at 10% the five green arrows are worth 561.8, so NPV is 61.8 thousand.' },
    },
    viz: { npv: vizNpv, mut: vizMutual, mul: vizMulti, roic: vizRoic, real: vizReal },
    qa: [
      ['Compare the NPV and IRR methods.', 'NPV is the present value of all cash flows at the required return, in euros. IRR is the discount rate at which NPV is zero, in percent. For independent projects with conventional cash flows they give the same decision. They may differ if projects exclude each other, since IRR does not take size and timing into account properly, and with unconventional cash flows there may be several IRRs or none. NPV assumes reinvestment at the required return, IRR at the IRR. If they conflict, NPV is right because it measures the increase in the owners’ wealth directly.', ['euros and percent', 'same for independent projects', 'exclusive projects, sign changes', 'NPV decides']],
      ['Which cash flows are relevant for an investment decision?', 'Only <b>incremental, after-tax cash flows</b>, that is, those that change because of the project. Belonging here are the tax savings from depreciation, opportunity costs, and side effects on other products, both cannibalization and positive ones. Sunk costs do not belong here, because they do not depend on the decision. Accounting profit is not suitable either, since it contains items without cash movement and does not show timing. Financing costs are not deducted, since they are already contained in the discount rate.', ['incremental', 'after tax', 'side effects', 'no sunk costs', 'financing in the rate']],
      ['Why can a project with a lower IRR be better than one with a higher IRR?', 'Because the IRR is a proportion and not an amount. A small project with a high percentage may create less value than a large one with a lower percentage. The timing of cash flows also matters: projects that pay later are more sensitive to the discount rate, so at a low required return they may be better. The two NPV curves cross at the crossover rate. Below it the project with the later or larger cash flows wins by NPV, although its IRR is lower. If only one can be chosen, the one with the higher NPV should be.', ['proportion, not amount', 'timing', 'crossover rate', 'choose by NPV']],
      ['What does ROIC show, and what are its limits?', 'It shows how much after-tax operating profit the company earns on the capital provided by lenders and owners. It is the product of margin and capital turnover. If it is higher than the required return, the company creates value. Its advantage is that it can be calculated from public statements. Its limits: accounting methods differ, it looks backwards and fluctuates, and it is an average, so it does not show whether the <i>next</i> investment is good. An old, almost fully depreciated plant may give an excellent ROIC, while a new one would lose money.', ['NOPAT / invested capital', 'margin times turnover', 'outsiders can use it', 'accounting, backward-looking, average']],
      ['What kinds of real options are there, and how do they affect project value?', 'Timing (waiting), abandonment (stopping), expansion (growth), flexibility (price and production), and fundamental options (the project itself depends on a price). They are rights without obligation, so their value cannot be negative, and simple NPV underestimates flexible projects. They are more valuable if uncertainty is greater and if it is resolved in time. Their value can be added to NPV with a decision tree or an option pricing model. If NPV without the option is positive, its calculation is unnecessary for the decision.', ['five types', 'right, not obligation', 'greater uncertainty, greater value', 'added to NPV']],
      ['Name three common mistakes in capital allocation and say how you would protect against them.', '<b>Pet projects:</b> numbers of a proposal supported by senior management are too rosy. Protection: independent review and the same hurdle for all. <b>Inertia:</b> the budget is based on last year’s. Protection: zero-based planning, that is, every project has to be justified again. <b>Decision by EPS:</b> a project with positive NPV is rejected because it reduces profit in the first year. Protection: long-term incentives and NPV as the main criterion. A post-audit helps with all of them.', ['independent review', 'zero-based planning', 'NPV as criterion', 'post-audit']],
    ],
    probs: [
      ['NPV and IRR', 'An investment costs 800 and brings 300, 350 and 400 in three years. The required return is 12%. Calculate NPV and decide. The IRR is between 14% and 15%. Is this consistent?', [
        ['Present values', T`$$\frac{300}{1.12} = 267.86$$$$\frac{350}{1.12^2} = 279.02$$$$\frac{400}{1.12^3} = 284.71$$`],
        ['NPV', T`$$831.59 - 800 = +31.6$$`],
        ['Check at 14% and 15%', T`$$\text{NPV}(14\%) = +2.5,\quad \text{NPV}(15\%) = -11.5$$`],
        ['Decision', 'Accept. The IRR (about 14.2%) is above 12%, so the two methods agree.']]],
      ['Exclusive projects', 'X: −100, then 130 in a year. Y: −400, then 480 in a year. The required return is 10%. Which one would you choose?', [
        ['IRR', T`$$X: 30\%,\qquad Y: 20\%$$`],
        ['NPV', T`$$X: \frac{130}{1.1} - 100 = 18.2$$$$Y: \frac{480}{1.1} - 400 = 36.4$$`],
        ['Decision', 'Y, since it creates twice as much value.'],
        ['Proof', T`$$\text{extra investment } 300,\ \text{extra income } 350:\quad 16.7\% \gt 10\%$$`]]],
      ['Relevant cash flows', 'A drinks maker plans a sugar-free version. Data: development so far 2 million (paid). New line 10 million. Yearly after-tax cash flow 3.5 million, for 5 years. Sales of the old drink fall by 0.6 million a year (after tax). The free hall could be let for 0.2 million a year (after tax). Required return 8%. What is the NPV?', [
        ['Sunk cost', 'The 2 million already spent is left out.'],
        ['Yearly incremental cash flow', T`$$3.5 - 0.6 - 0.2 = 2.7\ \text{million}$$`],
        ['Annuity factor', T`$$\frac{1 - 1.08^{-5}}{0.08} = 3.9927$$`],
        ['NPV', T`$$2.7\cdot 3.9927 - 10 = +0.78\ \text{million}$$`],
        ['Interpretation', 'Without the side effects 3.97 million would have come out. Four fifths of the seeming value was only taken from the company’s own other business.']]],
      ['ROIC', 'Net income 90, interest expense 40, tax rate 25%, sales 1,500. Long-term debt and equity together were 900 at the beginning and 1,100 at the end of the year. The required return is 10%. Does the company create value?', [
        ['After-tax operating profit', T`$$90 + 40\cdot(1 - 0.25) = 120$$`],
        ['Average invested capital', T`$$\frac{900 + 1100}{2} = 1000$$`],
        ['ROIC', T`$$\frac{120}{1000} = 12\%$$`],
        ['Decomposition', T`$$\frac{120}{1500}\cdot\frac{1500}{1000} = 8\%\cdot 1.5 = 12\%$$`],
        ['Interpretation', 'Yes: 2 points above the requirement, that is 20 of value created in the year.']]],
      ['Abandonment option', 'Investment 200. A year later: with 50% probability the project is worth 330, with 50% only 90. In the latter case it can also be sold for 140. The discount rate is 10%. What is the option worth?', [
        ['Without option', T`$$\frac{0.5\cdot 330 + 0.5\cdot 90}{1.1} - 200 = 190.9 - 200 = -9.1$$`],
        ['With option', T`$$\frac{0.5\cdot 330 + 0.5\cdot 140}{1.1} - 200 = 213.6 - 200 = +13.6$$`],
        ['Value of the option', T`$$13.6 - (-9.1) = 22.7$$`],
        ['Interpretation', 'The option turns the decision round. It is worth paying up to 22.7 for a contract that guarantees the resale price.']]],
    ],
    mcq: [
      ['Replacing a worn-out machine with one of the same kind is:', ['a going concern project', 'a compliance project', 'an expansion project'], 0, 'It keeps up the present operation.'],
      ['A project has an NPV of zero. This means that:', ['it has no profit', 'it earns exactly the required return', 'its IRR is zero'], 1, 'Investors receive exactly what they expect.'],
      ['Investment 1,000, income 1,150 in a year, required return 10%. The NPV is closest to:', ['45', '50', '150'], 0, T`$1150/1.1 - 1000 = 45.5$.`],
      ['The IRR of a conventional project is 14%, the required return 11%. The NPV is:', ['negative', 'zero', 'positive'], 2, 'If the IRR is above the required return, NPV is positive.'],
      ['With mutually exclusive projects, if NPV and IRR give different rankings, we choose by:', ['NPV', 'IRR', 'the shorter payback'], 0, 'It measures the increase in value.'],
      ['Several IRRs may occur if:', ['the project is very large', 'the sign of the cash flows changes more than once', 'the required return is high'], 1, 'Unconventional cash flow.'],
      ['Which item has to be left out of the analysis?', ['Market research already paid for', 'Tax saving from depreciation', 'Lost sales of the company’s other product'], 0, 'It is a sunk cost.'],
      ['Net income is 60, interest expense 20, tax rate 30%, average invested capital 800. ROIC is closest to:', ['7.5%', '9.3%', '10.0%'], 1, T`$(60 + 20\cdot 0.7)/800 = 74/800 = 9.25\%$.`],
      ['A company discounts real cash flows with a nominal rate. The NPV will be:', ['too low', 'too high', 'correct'], 0, 'The denominator contains inflation, the numerator does not.'],
      ['A manager rejects a project with positive NPV because it reduces earnings per share this year. This is an example of:', ['a cognitive error in inflation', 'a behavioural bias', 'match funding'], 1, 'A decision based on EPS.'],
      ['The right to close a factory early if demand is weak is:', ['a timing option', 'an abandonment option', 'a fundamental option'], 1, 'It would be used if stopping is worth more than continuing.'],
      ['NPV without real options is +5 million. The project also has an expansion option. The best decision is to:', ['calculate the exact value of the option first', 'accept the project, since the option can only add value', 'reject it because of uncertainty'], 1, 'The value of an option is never negative.'],
    ],
    sum: {
      formulas: [
        ['value created in euros', T`$\text{NPV} = \sum\dfrac{CF_t}{(1+r)^t}$`, 'the investment with a minus sign'],
        ['the project’s own return', T`$\text{NPV}(\text{IRR}) = 0$`, 'sign changes, exclusive projects'],
        ['return on capital from the statements', T`$\text{ROIC} = \dfrac{\text{NOPAT}}{\text{average invested capital}}$`, 'net income + after-tax interest'],
        ['decomposition of ROIC', T`$\text{margin}\cdot\text{turnover}$`, 'margin after tax'],
        ['flexible project', T`$\text{NPV} + \text{option value} - \text{option cost}$`, 'the option is never negative'],
      ],
      mistakes: [['Including sunk costs.', 'Only what the decision changes.'], ['Subtracting interest from the cash flow.', 'It is already in the discount rate.'], ['Choosing the higher IRR among exclusive projects.', 'Choose the higher NPV.'], ['Mixing real and nominal.', 'Nominal with nominal, real with real.'], ['“Internal funds cost nothing.”', 'They cost as much as equity.']],
      terms: [['capital allocation', 'choosing which investments to finance'], ['hurdle rate', 'the lowest IRR that is accepted'], ['conventional cash flow', 'one change of sign'], ['crossover rate', 'where the NPVs of two projects are equal'], ['cannibalization', 'the new product takes sales from the old one'], ['post-audit', 'later comparison of plan and fact'], ['ROIC', 'after-tax operating profit on invested capital'], ['real option', 'right without obligation to change the project later']],
      goals: [['Describe types of capital investments', '<a href="#ci-type">Part 1</a>'], ['Describe the process, calculate NPV, IRR and ROIC, and contrast their use', '<a href="#ci-npv">Parts 2 and 3</a>, T1, T3, T4, P1, P2, P4'], ['Describe the principles and the common pitfalls', '<a href="#ci-pit">Part 4</a>, T2, T6, P3'], ['Describe types of real options', '<a href="#ci-real">Part 5</a>, T5, P5']],
      note: '<b>Which year is your exam?</b> The Corporate Issuers readings are the same in 2026 and 2027.',
    },
    defs: { NPV: ['Net present value (NPV)', 'Present value of all cash flows, including the investment.'], IRR: ['Internal rate of return (IRR)', 'The discount rate at which NPV is zero.'], CF: ['Cash flow in period t', 'Incremental and after tax.'], r: ['Required return', 'The cost of capital matching the risk of the project.'], ROIC: ['Return on invested capital (ROIC)', ''], NOPAT: ['After-tax operating profit (NOPAT)', 'Net income plus after-tax interest expense.'] },
    symbols: [[T`\text{NPV}`, 'NPV'], [T`\text{IRR}`, 'IRR'], ['CF_t', 'CF'], [T`\text{ROIC}`, 'ROIC'], [T`\text{NOPAT}`, 'NOPAT']],
    terms: [['required return', 'The return investors expect at the given risk.'], ['hurdle rate', 'The lowest acceptable return of a project.'], ['post-audit', 'Comparing the plan with the facts after the investment.'], ['opportunity cost', 'The value of the best alternative we give up.'], ['cannibalization', 'The new product reduces sales of the company’s own existing product.'], ['depreciation', 'Spreading the cost of an asset over its lifetime in the books. No cash moves.'], ['overheads', 'General costs that do not belong to one product.'], ['decision tree', 'A diagram of possible outcomes and decisions with probabilities.'], ['cost of capital', 'The return expected by lenders and owners together.'], ['invested capital', 'Long-term debt and equity.'], ['sensitivity', 'How much the result changes if one input changes.'], ['mutually exclusive', 'Only one of them can be chosen.']],
  });
})();
