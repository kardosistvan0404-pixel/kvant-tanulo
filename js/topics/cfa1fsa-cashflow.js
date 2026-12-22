/* CFA Level I · Financial Statement Analysis · Readings 30 and 31: Analyzing Statements of Cash Flows
   Follows the objectives of the 2026 readings. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, table } = KT.tools;
  const s0 = x => (x > 0.5 ? '+' : x < -0.5 ? '−' : '') + n0(Math.abs(x));
  // waterfall: first and last bars stand on zero
  const fall = (items, z, k) => { let y = 0; return bars(items.map(q => { if (q.tot) { y = q.v; return { label: q.label, off: Math.min(z, z + y * k), w: Math.abs(y * k), color: q.color, text: s0(y) }; } const a = y; y += q.v; return { label: q.label, off: z + Math.min(a, y) * k, w: Math.abs(q.v) * k, color: q.v >= 0 ? C3 : C2, text: s0(q.v) }; })); };

  function vizInd(root) {
    const f = frame(root, 'From net income to operating cash flow', 'The example company: net income 144, gain on the sale of a machine 10. Set the rest.');
    const d = slider(f.ctr, { label: 'Depreciation', min: 0, max: 100, step: 5, value: 50, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Change in receivables', min: -80, max: 120, step: 5, value: 40, format: s0 }, upd);
    const i = slider(f.ctr, { label: 'Change in inventories', min: -80, max: 120, step: 5, value: 25, format: s0 }, upd);
    const l = slider(f.ctr, { label: 'Change in payables', min: -80, max: 120, step: 1, value: 23, format: s0 }, upd);
    function upd() {
      const cfo = 144 + d.value - 10 - r.value - i.value + l.value;
      f.plot.innerHTML = fall([{ label: 'Net income', v: 144, tot: 1, color: C1 }, { label: 'Depreciation', v: d.value }, { label: 'Gain on sale', v: -10 }, { label: 'Receivables', v: -r.value }, { label: 'Inventories', v: -i.value }, { label: 'Payables', v: l.value }, { label: 'CFO', v: cfo, tot: 1, color: C4 }], 28, 0.135);
      f.out.innerHTML = `<span>CFO: <b>${n0(cfo)}</b></span><span>Cash-to-income: <b>${n2(cfo / 144)}</b></span>`;
      explain(f.calc, [
        ['Depreciation reduced profit but no money left, so we add it back. The gain belongs to investing, so we take it out:', T`144 + ${d.value} - 10 = ${F(134 + d.value, 0)}`],
        ['Working capital: an increase in assets uses money, an increase in liabilities gives money.', T`-${FP(r.value, 0)} - ${FP(i.value, 0)} + ${FP(l.value, 0)} = ${F(-r.value - i.value + l.value, 0)}`],
        ['Operating cash flow:', T`${F(134 + d.value, 0)} + ${FP(-r.value - i.value + l.value, 0)} = ${F(cfo, 0)}`],
        [cfo < 144 ? 'Cash is less than profit. If this is so year after year, we should be suspicious.' : 'Profit is supported by cash.', null],
      ]);
    }
    upd();
  }

  function vizDir(root) {
    const f = frame(root, 'How much did customers really pay?', 'The account of receivables: what was there + new sales − what they paid = what remains.');
    const s = slider(f.ctr, { label: 'Revenue', min: 500, max: 1500, step: 10, value: 1000, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Receivables at the start', min: 0, max: 400, step: 10, value: 120, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Receivables at the end', min: 0, max: 400, step: 10, value: 160, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Change in advances from customers', min: -60, max: 100, step: 5, value: 0, format: s0 }, upd);
    function upd() {
      const c = s.value - (b.value - a.value) + u.value, k = 0.05;
      f.plot.innerHTML = bars([{ label: 'Revenue', w: s.value * k, color: C1, text: n0(s.value) }, { label: 'Cash collected', w: c * k, color: C3, text: n0(c) }, { label: 'Receivables, start', w: a.value * k, color: MUTED, text: n0(a.value) }, { label: 'Receivables, end', w: b.value * k, color: C4, text: n0(b.value) }]);
      f.out.innerHTML = `<span>Cash collected from customers: <b>${n0(c)}</b></span>`;
      explain(f.calc, [
        ['Change in receivables:', T`${b.value} - ${a.value} = ${b.value - a.value}`],
        [b.value > a.value ? 'They have grown: we have sold more than we collected.' : 'They have not grown: old debts have been paid too.', T`${s.value} - ${FP(b.value - a.value, 0)} = ${F(s.value - b.value + a.value, 0)}`],
        ['Advances are money already received, although it is not revenue yet:', T`${F(s.value - b.value + a.value, 0)} + ${FP(u.value, 0)} = ${F(c, 0)}`],
      ]);
    }
    upd();
  }

  function vizPpe(root) {
    const f = frame(root, 'What did we get for the machines sold?', 'The balance sheet shows only opening and closing values. The missing piece can be calculated.');
    const o = slider(f.ctr, { label: 'Net book value at the start', min: 200, max: 600, step: 10, value: 400, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Purchases in the year', min: 50, max: 250, step: 5, value: 120, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Depreciation', min: 0, max: 100, step: 5, value: 50, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Net book value at the end', min: 100, max: 700, step: 10, value: 440, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Gain or loss on the sale', min: -30, max: 40, step: 5, value: 10, format: s0 }, upd);
    function upd() {
      const x = o.value + b.value - d.value - e.value, p = x + g.value, ok = x >= 0 && p >= 0, k = 0.12;
      f.plot.innerHTML = fall([{ label: 'At the start', v: o.value, tot: 1, color: MUTED }, { label: 'Purchases', v: b.value }, { label: 'Depreciation', v: -d.value }, { label: 'Sold (book value)', v: -x }, { label: 'At the end', v: e.value, tot: 1, color: C1 }], 0, k);
      f.out.innerHTML = ok ? `<span>Proceeds: <b>${n0(p)}</b></span><span>CFI: <b>${s0(p - b.value)}</b></span>` : '<span><b>These numbers cannot belong together.</b> The closing value would be more than possible.</span>';
      explain(f.calc, ok ? [
        ['Book value of what was sold:', T`${o.value} + ${b.value} - ${d.value} - ${e.value} = ${x}`],
        ['The gain is the part of the price above book value:', T`\text{proceeds} = ${x} + ${FP(g.value, 0)} = ${p}`],
        ['Investing cash flow:', T`${p} - ${b.value} = ${p - b.value}`],
        ['The gain itself is not cash. It only shows by how much the price differed from book value.', null],
      ] : [['Book value of what was sold would be:', T`${o.value} + ${b.value} - ${d.value} - ${e.value} = ${x}`], ['Neither this nor the selling price can be negative. Lower the closing value.', null]]);
    }
    upd();
  }

  function vizGaap(root) {
    const f = frame(root, 'The same money, another line', 'Before interest and dividends the company has an operating cash flow of 172. Interest paid 30, dividends paid 45, interest received 8.');
    const i = slider(f.ctr, { label: 'Interest paid', min: 0, max: 1, step: 1, value: 0, format: q => ['operating', 'financing'][q] }, upd);
    const v = slider(f.ctr, { label: 'Dividends paid', min: 0, max: 1, step: 1, value: 1, format: q => ['operating', 'financing'][q] }, upd);
    const r = slider(f.ctr, { label: 'Interest received', min: 0, max: 1, step: 1, value: 0, format: q => ['operating', 'investing'][q] }, upd);
    function upd() {
      const a = i.value ? 0 : 30, b = v.value ? 0 : 45, c = r.value ? 0 : 8, cfo = 172 - a - b + c, cfi = -80 + (8 - c), cff = 40 - (30 - a) - (45 - b), us = !i.value && v.value && !r.value;
      f.plot.innerHTML = fall([{ label: 'CFO', v: cfo, tot: 1, color: C3 }, { label: 'CFI', v: cfi, tot: 1, color: C1 }, { label: 'CFF', v: cff, tot: 1, color: C4 }, { label: 'Change in cash', v: cfo + cfi + cff, tot: 1, color: MUTED }], 35, 0.33);
      f.out.innerHTML = `<span>CFO: <b>${n0(cfo)}</b></span><span>Total: <b>${s0(cfo + cfi + cff)}</b></span><span>US GAAP: <b>${us ? 'allowed (this is the only possibility)' : 'not allowed'}</b></span>`;
      explain(f.calc, [
        ['Operating:', T`172 - ${a} - ${b} + ${c} = ${cfo}`],
        ['Investing (without interest received −80):', T`-80 + ${8 - c} = ${cfi}`],
        ['Financing (before interest and dividends +40):', T`40 - ${30 - a} - ${45 - b} = ${cff}`],
        ['The total is always 65. Under IFRS all eight combinations are allowed. Two companies can therefore show very different CFO from the same events.', null],
      ]);
    }
    upd();
  }

  function vizFree(root) {
    const f = frame(root, 'Whose money is it?', 'Tax rate 25%. Interest is within operating cash flow, as under US GAAP.');
    const c = slider(f.ctr, { label: 'CFO', min: 0, max: 300, step: 2, value: 142, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Fixed capital investment', min: 0, max: 250, step: 5, value: 80, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Interest paid', min: 0, max: 80, step: 2, value: 30, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Net borrowing', min: -100, max: 120, step: 5, value: 60, format: s0 }, upd);
    function upd() {
      const at = i.value * 0.75, ff = c.value + at - v.value, fe = c.value - v.value + b.value;
      f.plot.innerHTML = fall([{ label: 'CFO', v: c.value, tot: 1, color: C1 }, { label: 'Interest after tax', v: at }, { label: 'Investment', v: -v.value }, { label: 'FCFF', v: ff, tot: 1, color: C5 }, { label: 'Interest after tax', v: -at }, { label: 'Net borrowing', v: b.value }, { label: 'FCFE', v: fe, tot: 1, color: C4 }], 40, 0.14);
      f.out.innerHTML = `<span>FCFF: <b>${n1(ff)}</b></span><span>FCFE: <b>${n1(fe)}</b></span>`;
      explain(f.calc, [
        ['Interest after tax. This also belongs to investors, to the lenders, so we add it back:', T`${i.value}\cdot(1 - 0.25) = ${F(at, 1)}`],
        ['Free cash flow to the firm:', T`${c.value} + ${F(at, 1)} - ${v.value} = ${F(ff, 1)}`],
        ['Free cash flow to equity:', T`${F(ff, 1)} - ${F(at, 1)} + ${FP(b.value, 0)} = ${F(fe, 1)}`],
        [ff < 0 && fe > 0 ? 'Attention: owners receive money only because the company is borrowing. This cannot continue for ever.' : 'FCFF belongs to all investors, FCFE only to the owners of common shares.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fsa/cashflow',
    kicker: 'CFA Level I · Financial Statement Analysis · Readings 30 and 31',
    title: 'Analyzing Statements of Cash Flows',
    lead: 'A profitable company can go bankrupt, and a loss-making one can survive for years. The reason is always the same: bills are paid not with profit but with money. The statement of cash flows shows where money came from and where it went. This chapter teaches how to build it from the other two statements, and how to read out of it whether profit is genuine.',
    tex: T`\Delta\,\text{cash} = \htmlClass{c-beta}{\text{CFO}} + \text{CFI} + \htmlClass{c-prem}{\text{CFF}}`,
    legend: [['c-beta', 'money from the business itself'], ['c-prem', 'money from and to investors']],
    story: [
      ['cf-link', '<rect x="8" y="22" width="28" height="22" fill="none" stroke="currentColor" stroke-width="3"/><rect x="84" y="22" width="28" height="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M36 33 H80 M72 25 L82 33 L72 41" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Connection', 'Three statements, one story'],
      ['cf-two', '<path d="M14 14 H50 M14 26 H50 M14 38 H50 M70 14 H106 M70 26 H106" stroke="currentColor" stroke-width="4"/><path d="M14 52 H50 M70 52 H106" stroke="var(--hero-accent)" stroke-width="5"/>', 'Two methods', 'Two ways, one CFO'],
      ['cf-inv', '<path d="M20 54 V26 L40 36 V26 L60 36 V12 H72 V54 Z" fill="currentColor"/><path d="M84 34 H108 M100 26 L108 34 L100 42" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'CFI and CFF', 'Machines, loans, dividends'],
      ['cf-free', '<circle cx="42" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="76" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><path d="M42 24 V40 M76 24 V40" stroke="currentColor" stroke-width="3"/>', 'Free cash flow', 'FCFF and FCFE'],
    ],
    secs: [
      ['cf-theory', 'Theory', 'Theory: why is a third statement needed?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>CFO</b><p>Cash flow from operating activities: from customers, to suppliers, employees and the tax office.</p></div>
<div><b>CFI</b><p>Cash flow from investing activities: buying and selling long-term assets.</p></div>
<div><b>CFF</b><p>Cash flow from financing activities: borrowing, repayment, shares, dividends.</p></div>
<div><b>Non-cash charge</b><p>A cost for which no money leaves now, for example depreciation.</p></div>
<div><b>Working capital investment</b><p>Money tied up in receivables and inventories, less what suppliers finance.</p></div>
<div><b>Accruals</b><p>The difference between profit and cash.</p></div>
<div><b>Free cash flow</b><p>What remains after the investments needed, and may be freely distributed.</p></div>
<div><b>Quality of earnings</b><p>High if profit is supported by cash.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>For a long time companies published only a balance sheet and an income statement. In the 1970s several American retailers went bankrupt while still reporting profits: the best-known example is W. T. Grant, whose operating cash flow had been negative for years, but the published statements did not show it clearly. The statement of cash flows has been compulsory in the USA since 1988. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the balance sheet must balance</h3>
<p>Every change in the balance sheet is matched by something. If inventories grow by 25, somebody has paid for it: either cash has fallen, or a debt has grown, or profit has covered it. Therefore from <b>two balance sheets and one income statement</b> the whole cash flow statement can be reconstructed, with two simple rules:</p>
<div class="compare">
<div><b>Asset</b><p>Increase: money <b>goes out</b>. Decrease: money <b>comes in</b>.</p></div>
<div><b>Liability, equity</b><p>Increase: money <b>comes in</b>. Decrease: money <b>goes out</b>.</p></div>
</div>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Every change in balance sheet accounts comes from the usual cause.</b> Acquisitions and exchange rates also change them. Then the calculation does not agree with the published figure, and the notes are needed.</p>
<p><b>2. Bonds were issued at par.</b> So there is no discount to amortize, and interest expense equals the coupon. The Level I exam uses this simplification.</p>
<p><b>3. Shares are bought back at the issue price.</b> This too is only a simplification of the exam.</p>
<p><b>4. Classification is correct.</b> The three groups have rules, but there are borderline cases. Whoever moves a cost from operating to investing improves CFO without a cent more in the till.</p>
</div>`],
      ['cf-link', 'Connection of the statements', 'How are the three statements connected?', T`
<deal link>
<p>Operating activities usually relate to <b>current</b> assets and liabilities, investing ones to <b>non-current assets</b>, financing ones to <b>long-term debt and equity</b>.</p>
<viz dir>
<p>The same logic holds for every account:</p>
<table class="t"><tr><th>Account</th><th>Opening +</th><th>−</th><th>What can be calculated?</th></tr>
<tr><td>Receivables</td><td>revenue</td><td>collections</td><td>cash from customers</td></tr>
<tr><td>Inventories</td><td>purchases</td><td>cost of goods sold</td><td>purchases</td></tr>
<tr><td>Trade payables</td><td>purchases</td><td>payments</td><td>cash to suppliers</td></tr>
<tr><td>Fixed assets (net)</td><td>purchases</td><td>depreciation, book value sold</td><td>book value of what was sold</td></tr>
<tr><td>Retained earnings</td><td>net income</td><td>dividends declared</td><td>dividends</td></tr></table>`],
      ['cf-two', 'Direct and indirect', 'Operating cash flow by two methods', T`
<p>The example company of the chapter, with the two methods side by side:</p>
<table class="t"><tr><th>Direct method</th><th></th><th>Indirect method</th><th></th></tr>
<tr><td>From customers: 1,000 − 40</td><td>+960</td><td>Net income</td><td>144</td></tr>
<tr><td>To suppliers: −560 − 25 + 15</td><td>−570</td><td>+ Depreciation</td><td>+50</td></tr>
<tr><td>Operating expenses: −178 + 5</td><td>−173</td><td>− Gain on the sale of a machine</td><td>−10</td></tr>
<tr><td>Interest</td><td>−30</td><td>− Increase in receivables and inventories</td><td>−65</td></tr>
<tr><td>Tax: −48 + 3</td><td>−45</td><td>+ Increase in payables</td><td>+23</td></tr>
<tr><td><b>CFO</b></td><td><b>142</b></td><td><b>CFO</b></td><td><b>142</b></td></tr></table>
<p>Income statement: revenue 1,000, cost of goods sold 560, operating expenses 178, depreciation 50, gain 10, interest 30, tax 48, net income 144. Changes: receivables +40, inventories +25, trade payables +15, wages payable +5, tax payable +3.</p>
<viz ind>
<div class="compare">
<div><b>Direct method</b><p>Goes down the income statement line by line and turns each into cash. Leaves out non-cash items. Gives <b>more information</b>, because the actual flows can be seen.</p></div>
<div><b>Indirect method</b><p>Starts from net income and corrects it. Shows <b>why</b> profit and cash differ. Most companies use this one.</p></div>
</div>
<p>IFRS and US GAAP both encourage the direct method. Under US GAAP whoever uses this must also disclose the indirect one in the notes.</p>
<h3>From indirect to direct in three steps</h3>
<ol class="steps">
<li><b>Aggregate</b><p>all revenues and gains, and all expenses and losses.</p></li>
<li><b>Remove non-cash items and gains,</b><p>and break the rest down into items (suppliers, wages, interest, tax).</p></li>
<li><b>Correct with the change in working capital:</b><p>receivables to revenue, inventories and trade payables to cost of goods sold, and so on.</p></li>
</ol>
<div class="box warn"><p><b>Typical mistake:</b> “Depreciation increases cash.” No. It is only added back because it was subtracted earlier in net income. In the direct method it does not even appear.</p></div>`],
      ['cf-inv', 'Investing, financing, IFRS', 'CFI, CFF and the differences between standards', T`
<viz ppe>
$$\text{proceeds} = \text{book value sold} + \text{gain} = (\text{opening} + \text{purchases} - \text{depreciation} - \text{closing}) + \text{gain}$$
<h3>Financing: the example company</h3>
<ul><li>Bond debt rose by 60: <b>+60</b>.</li><li>Paid-in capital fell by 20 (buyback): <b>−20</b>.</li><li>Dividends declared 50, but dividends payable rose by 5, so only 45 were paid: <b>−45</b>.</li></ul>
<p>$\text{CFF} = 60 - 20 - 45 = -5$. With $\text{CFI} = 40 - 120 = -80$ the change in cash is $142 - 80 - 5 = +57$. This has to agree with the difference between the two cash balances: the best check.</p>
<h3>Where does it belong?</h3>
<viz gaap>
<table class="t"><tr><th>Item</th><th>US GAAP</th><th>IFRS</th></tr>
<tr><td>Interest received</td><td>operating</td><td>operating or investing</td></tr>
<tr><td>Dividends received</td><td>operating</td><td>operating or investing</td></tr>
<tr><td>Interest paid</td><td>operating</td><td>operating or financing</td></tr>
<tr><td>Dividends paid</td><td>financing</td><td>operating or financing</td></tr>
<tr><td>Taxes paid</td><td>always operating</td><td>operating, but the part belonging to an investment or financing goes there</td></tr></table>
<p><b>Non-cash transactions</b> (for example buying a building in exchange for shares) are not in the statement, only in the notes.</p>`],
      ['cf-free', 'Free cash flow', 'Free cash flow: FCFF and FCFE', T`
<viz free>
<div class="fgrid">
<div class="fcard"><span class="flabel">FCFF from net income</span>$$\begin{aligned}&NI + NCC + I(1-t)\\&- FCInv - WCInv\end{aligned}$$</div>
<div class="fcard"><span class="flabel">FCFF from CFO</span>$$CFO + I(1-t) - FCInv$$</div>
<div class="fcard"><span class="flabel">FCFE</span>$$CFO - FCInv + NB$$</div>
</div>
<details class="derive"><summary>Why are the two FCFF formulas the same?</summary>
<p>Because operating cash flow by the indirect method is exactly</p>
$$CFO = NI + NCC - WCInv$$
<p>Put this into the second formula and you obtain the first. For the example company:</p>
$$144 + 40 + 22.5 - 80 - 42 = 84.5 = 142 + 22.5 - 80$$</details>
<ul><li><b>FCInv</b> = purchases of fixed assets − proceeds from sales of them. Not the same as CFI, because that may also contain securities.</li>
<li>Under IFRS, if interest is among financing flows, it <b>must not</b> be added back. If dividends paid were in CFO, they <b>must</b> be added back.</li></ul>`],
      ['cf-anal', 'Analysis and ratios', 'How do we read a cash flow statement?', T`
<table class="t"><tr><th>Stage of life</th><th>CFO</th><th>CFI</th><th>CFF</th><th>What does it mean?</th></tr>
<tr><td>Start-up</td><td>−</td><td>−</td><td>+</td><td>investors finance everything</td></tr>
<tr><td>Growth</td><td>+</td><td>− −</td><td>+</td><td>operation already brings money, but investment needs more</td></tr>
<tr><td>Mature</td><td>+ +</td><td>−</td><td>−</td><td>investment, repayment and dividends are covered from its own money</td></tr>
<tr><td>In trouble</td><td>−</td><td>+</td><td>+ or −</td><td>sells its machines in order to survive</td></tr></table>
<h3>Three questions</h3>
<ol class="steps">
<li><b>Where does CFO come from?</b><p>From profit, or from running down inventories and paying suppliers late? The latter cannot be repeated.</p></li>
<li><b>Is it enough for investment?</b><p>In the long run CFO must exceed capital expenditure.</p></li>
<li><b>What happens to the rest?</b><p>Repayment, dividends, buybacks? Or are dividends paid from borrowing?</p></li>
</ol>
<p><b>Common-size:</b> every line in percent of revenue (good for forecasting), or inflows in percent of all inflows and outflows in percent of all outflows.</p>
<h3>Performance ratios</h3>
<table class="t"><tr><th>Ratio</th><th>Formula</th></tr>
<tr><td>Cash flow to revenue</td><td>CFO / revenue</td></tr><tr><td>Cash return on assets</td><td>CFO / average total assets</td></tr><tr><td>Cash return on equity</td><td>CFO / average equity</td></tr><tr><td>Cash to income</td><td>CFO / operating income</td></tr><tr><td>Cash flow per share</td><td>(CFO − preferred dividends) / weighted average number of shares</td></tr></table>
<h3>Coverage ratios</h3>
<table class="t"><tr><th>Ratio</th><th>Formula</th></tr>
<tr><td>Debt coverage</td><td>CFO / total debt</td></tr><tr><td>Interest coverage</td><td>(CFO + interest paid + taxes paid) / interest paid</td></tr><tr><td>Reinvestment</td><td>CFO / cash paid for long-term assets</td></tr><tr><td>Debt payment</td><td>CFO / long-term debt repaid</td></tr><tr><td>Dividend payment</td><td>CFO / dividends paid</td></tr><tr><td>Investing and financing</td><td>CFO / all investing and financing outflows</td></tr></table>`],
      ['cf-prac', 'In practice', 'How does an analyst find the weak point?', T`
<p>A fast-growing chain of kitchen studios reports 22 million of net income. The share price has doubled.</p>
<ol class="steps">
<li><b>Profit against cash for five years</b><span class="who">analyst</span><p>Total net income 74 million, total CFO 9 million. Where is the difference of 65?</p></li>
<li><b>Lines of the indirect statement</b><span class="who">spreadsheet</span><p>Receivables: −48 million over five years. The company sells more and more on 24-month instalments.</p></li>
<li><b>Direct calculation</b><span class="who">by hand</span><p>Of 100 euros of revenue only 83 were collected last year. Five years ago it was 97.</p></li>
<li><b>Free cash flow</b><span class="who">after new shops</span><p>−31 million last year. Financing: bank loan.</p></li>
<li><b>Dividend</b><span class="who">financing section</span><p>12 million was still paid, in practice from the loan.</p></li>
<li><b>Conclusion</b><span class="who">report</span><p>“The growth is bought by the company with its own credit. If banks stop, so does growth.” Recommendation: sell.</p></li>
</ol>`],
    ],
    deals: {
      link: { w: 720, h: 300, aria: 'How the income statement, two balance sheets and the cash flow statement are connected', nodes: { B0: { x: 105, y: 150, label: 'Opening balance', sub: 'cash 80', kind: 'bank', w: 155 }, IS: { x: 360, y: 50, label: 'Income statement', sub: 'net income 144', kind: 'mkt', w: 175 }, CF: { x: 360, y: 245, label: 'Cash flow statement', sub: '142 − 80 − 5 = +57', kind: 'me', w: 195 }, B1: { x: 615, y: 150, label: 'Closing balance', sub: 'cash 137', kind: 'bank', w: 155 } },
        edges: [{ from: 'B0', to: 'CF', label: '80', color: 'c1' }, { from: 'CF', to: 'B1', label: '+57', color: 'c1' }, { from: 'IS', to: 'CF', label: 'starting point: 144', color: 'c4' }, { from: 'IS', to: 'B1', label: 'retained: 144 − 50', color: 'c3' }],
        caption: 'Profit less the dividend declared increases equity, the total of the cash flow statement increases cash. If both agree with the closing balance sheet, we have not made a mistake.' },
    },
    viz: { dir: vizDir, ind: vizInd, ppe: vizPpe, gaap: vizGaap, free: vizFree },
    qa: [
      ['How is the cash flow statement connected to the other two statements?', 'It explains the change in cash between two balance sheets. The indirect method starts from the net income of the income statement. Differences between accrual and cash appear in changes of balance sheet accounts: if revenue exceeds collections, receivables grow. Operating flows relate mainly to current items, investing ones to non-current assets, financing ones to long-term debt and equity. So the whole statement can be reconstructed from the other two, and its total must equal the change in cash.', ['change in cash', 'net income as start', 'balance sheet changes', 'check']],
      ['Compare the direct and indirect methods.', 'Both give the same CFO, and CFI and CFF are identical. The direct method lists actual receipts and payments: customers, suppliers, wages, interest, tax. It is more informative and better for forecasting. The indirect method starts from net income, adds back non-cash charges, removes gains and losses, and corrects with the change in working capital. It shows why profit and cash differ, and is the most common in practice. Under US GAAP a company using the direct method also has to disclose the indirect one.', ['same result', 'actual flows', 'starts from net income', 'disclosure']],
      ['Which classification differences between IFRS and US GAAP should be watched?', 'Under US GAAP interest paid and received and dividends received are operating, and dividends paid financing. IFRS allows a choice: receipts can be operating or investing, payments operating or financing. Taxes are always operating under US GAAP; under IFRS the part connected with an investing or financing transaction may go there. An analyst has to bring CFO to a common basis, otherwise a company that puts interest among financing flows appears better.', ['US GAAP fixed', 'IFRS choice', 'taxes', 'adjust CFO']],
      ['What does it mean if net income is regularly higher than CFO?', 'It means that profit is not backed by cash. Possible reasons: revenue recognized too early, customers paying slowly, inventories piling up, or costs capitalized instead of expensed. For a growing company part of it is natural, since growth needs working capital. But if the gap widens while growth does not justify it, then the quality of earnings is low, and later write-offs may follow. The analyst looks at which line causes the difference, and compares it with competitors.', ['low quality', 'receivables and inventory', 'growth can explain', 'find the line']],
      ['What is the difference between FCFF and FCFE?', T`FCFF is available to all investors, lenders and shareholders, after operating costs, taxes and investment: $CFO + I(1-t) - FCInv$. Interest has to be added back after tax, since it goes to lenders. FCFE belongs to common shareholders: $CFO - FCInv + NB$, that is, after interest and including new borrowing. FCFE can be high because the company is borrowing, so it is worth looking at both. In valuation FCFF is discounted with the WACC and FCFE with the cost of equity.`, ['all investors', 'after-tax interest', 'shareholders only', 'net borrowing']],
      ['How do the signs of cash flows change over the life of a company?', 'A start-up has negative operating and investing flows, financed by investors. In growth CFO becomes positive, but investments still exceed it, so financing remains positive. In maturity CFO covers investment, and the surplus goes to lenders and owners: CFF is negative. In a declining or troubled company CFO is negative and CFI positive, because it sells assets. The sign in itself is neither good nor bad: negative CFI is usually a sign of growth.', ['start-up', 'growth', 'maturity', 'sign needs context']],
    ],
    probs: [
      ['CFO by two methods', 'Revenue 500, cost of goods sold 290, wages 80, depreciation 30, loss on the sale of a machine 5, interest 15, tax 20, net income 60. Changes: receivables −10, inventories +18, trade payables −6, wages payable +4, tax payable 0.', [
        ['Direct: customers', T`$$500 + 10 = 510$$`],
        ['Suppliers', T`$$-290 - 18 - 6 = -314$$`],
        ['Wages, interest, tax', T`$$-80 + 4 = -76,\qquad -15,\qquad -20$$`],
        ['Total', T`$$510 - 314 - 76 - 15 - 20 = 85$$`],
        ['Indirect', T`$$60 + 30 + 5 + 10 - 18 - 6 + 4 = 85$$`]]],
      ['Sale of a machine', 'Net fixed assets: opening 820, closing 870. Depreciation 95, purchases 190. The income statement contains a loss of 12 on the sale. What are the proceeds and CFI?', [
        ['Book value sold', T`$$820 + 190 - 95 - 870 = 45$$`],
        ['Proceeds', T`$$45 - 12 = 33$$`],
        ['CFI', T`$$33 - 190 = -157$$`]]],
      ['Dividends and CFF', 'Retained earnings rose from 340 to 385, net income was 90. Dividends payable fell from 20 to 14. The company took out a loan of 100 and repaid 65. It issued no shares. What is CFF (US GAAP)?', [
        ['Dividends declared', T`$$340 + 90 - 385 = 45$$`],
        ['Dividends paid', T`$$45 + (20 - 14) = 51$$`],
        ['CFF', T`$$100 - 65 - 51 = -16$$`]]],
      ['Free cash flow', 'Net income 210, depreciation 75, increase in working capital 40, purchases of machines 130, sales of them 20, interest paid 48, tax rate 25%, new loan 50, repayment 80. FCFF and FCFE?', [
        ['CFO (the sale brought neither gain nor loss)', T`$$210 + 75 - 40 = 245$$`],
        ['FCInv', T`$$130 - 20 = 110$$`],
        ['FCFF', T`$$245 + 48\cdot 0.75 - 110 = 171$$`],
        ['FCFE', T`$$245 - 110 + (50 - 80) = 105$$`],
        ['Check', T`$$171 - 36 - 30 = 105$$`]]],
      ['IFRS against US GAAP', 'E (IFRS) shows CFO of 320, and has put interest paid of 45 among financing flows. U (US GAAP) shows CFO of 295 after interest paid of 30. Which one generates more operating cash on a common basis?', [
        ['E under US GAAP', T`$$320 - 45 = 275$$`],
        ['Comparison', T`$$275 \lt 295$$`],
        ['Interpretation', 'The ranking reverses. E looked better only because of classification.']]],
    ],
    mcq: [
      ['Revenue 800, receivables rose from 90 to 130. Cash from customers:', ['760', '800', '840'], 0, T`$800 - 40 = 760$.`],
      ['Under the indirect method depreciation is added back because:', ['it is a source of cash', 'it reduced net income without a payment', 'it belongs to investing'], 1, 'It is not cash, it only corrects net income.'],
      ['Cost of goods sold 400, inventories fell by 20, trade payables rose by 10. Cash paid to suppliers:', ['370', '390', '430'], 0, T`$400 - 20 - 10 = 370$.`],
      ['A machine with a book value of 50 is sold with a gain of 8. In CFI there is:', ['8', '50', '58'], 2, 'The whole proceeds.'],
      ['Under US GAAP dividends received are:', ['operating', 'investing', 'financing'], 0, 'Dividends paid, on the other hand, are financing.'],
      ['Under IFRS interest paid may be classified as:', ['only operating', 'operating or financing', 'operating or investing'], 1, 'Interest received may be operating or investing.'],
      ['Which has to be disclosed only in the notes?', ['Buying a machine for cash', 'Buying a building in exchange for shares', 'Repaying a loan'], 1, 'There was no movement of cash.'],
      ['CFO 180, interest paid 20, tax rate 30%, FCInv 90. FCFF:', ['96', '104', '110'], 1, T`$180 + 20\cdot 0.7 - 90 = 104$.`],
      ['CFO 180, FCInv 90, net borrowing −25. FCFE:', ['65', '90', '115'], 0, T`$180 - 90 - 25 = 65$.`],
      ['CFO negative, CFI negative, CFF strongly positive. This is typical of:', ['a mature company', 'a start-up', 'a company paying out its profits'], 1, 'Outside investors finance both operation and investment.'],
      ['Which increase in CFO is not sustainable?', ['From higher margins', 'From delaying payment to suppliers', 'From more customers'], 1, 'Payables cannot grow for ever.'],
      ['Which ratio shows whether the company can finance its investments from operation?', ['Debt coverage', 'Reinvestment ratio', 'Cash to income'], 1, 'CFO divided by the cash paid for long-term assets.'],
    ],
    sum: {
      formulas: [
        ['cash from customers', T`$\text{revenue} - \Delta\text{receivables} + \Delta\text{advances}$`, 'increase in receivables is subtracted'],
        ['cash to suppliers', T`$\text{COGS} + \Delta\text{inventories} - \Delta\text{payables}$`, 'as a positive payment'],
        ['CFO, indirect', T`$NI + NCC - WCInv$`, 'subtract gains, add losses'],
        ['proceeds from a sale', T`$\text{book value} + \text{gain}$`, 'the whole in CFI'],
        ['FCFF', T`$CFO + I(1-t) - FCInv$`, 'interest after tax'],
        ['FCFE', T`$CFO - FCInv + NB$`, 'no interest correction'],
        ['interest coverage', T`$\dfrac{CFO + \text{interest} + \text{taxes}}{\text{interest}}$`, 'amounts paid'],
      ],
      mistakes: [['Adding the gain on a sale to CFO.', 'It has to be subtracted, since the whole price is in CFI.'], ['Mixing up the sign of an increase in inventories.', 'It is an asset, its increase uses money.'], ['Treating dividends declared as paid.', 'Correct with the change in dividends payable.'], ['Adding back interest before tax in FCFF.', 'After tax, because the tax saving would disappear.'], ['Comparing an IFRS and a US GAAP CFO as they are.', 'Check first where interest and dividends are.']],
      terms: [['non-cash charge', 'cost without payment'], ['working capital investment', 'money tied up in receivables and inventories'], ['direct method', 'lists actual receipts and payments'], ['indirect method', 'starts from net income'], ['free cash flow to the firm', 'belongs to all investors'], ['free cash flow to equity', 'belongs to common shareholders'], ['net borrowing', 'new loans minus repayments'], ['fixed capital investment', 'purchases minus sales of fixed assets']],
      goals: [['Links among the statements', '<a href="#cf-link">Part 1</a>, T1'], ['Preparing direct and indirect statements', '<a href="#cf-two">Part 2</a>, <a href="#cf-inv">Part 3</a>, T2, P1, P2, P3'], ['Conversion from indirect to direct', '<a href="#cf-two">Part 2</a>'], ['IFRS and US GAAP', '<a href="#cf-inv">Part 3</a>, T3, P5'], ['Reported and common-size statements', '<a href="#cf-anal">Part 5</a>, T4, T6'], ['FCFF, FCFE and cash flow ratios', '<a href="#cf-free">Part 4</a>, <a href="#cf-anal">Part 5</a>, T5, P4']],
      note: '<b>Which year is your exam?</b> The Financial Statement Analysis readings are the same in 2026 and 2027.',
    },
    defs: { CFO: ['Operating cash flow', ''], NI: ['Net income', ''], NCC: ['Non-cash charges', 'Net: costs without payment, minus gains without operating cash.'], I: ['Interest paid', ''], FC: ['Fixed capital investment', 'Purchases of fixed assets minus proceeds from their sale.'], WC: ['Working capital investment', 'Increase in operating current assets minus increase in operating liabilities.'], NB: ['Net borrowing', 'New debt minus repayments.'], CFI: ['Investing cash flow', ''], CFF: ['Financing cash flow', ''] },
    symbols: [['CFO', 'CFO'], [T`\text{CFO}`, 'CFO'], [T`\text{CFI}`, 'CFI'], [T`\text{CFF}`, 'CFF'], ['NCC', 'NCC'], ['FCInv', 'FC'], ['WCInv', 'WC'], ['NB', 'NB'], ['NI', 'NI']],
    terms: [['accruals', 'The difference between when something happens and when it is paid.'], ['retained earnings', 'Accumulated profits not paid out.'], ['dividends payable', 'Dividends decided but not yet paid.'], ['capital expenditure', 'Spending on long-term assets.'], ['buyback', 'The company purchases its own shares.'], ['trade payables', 'What we owe to suppliers.'], ['paid-in capital', 'What shareholders have paid the company for the shares.'], ['net book value', 'Purchase price minus accumulated depreciation.'], ['common-size', 'Each line in percent of a common base.']],
  });
})();
