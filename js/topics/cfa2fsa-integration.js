/* CFA Level II · Financial Statement Analysis · Integration of Financial Statement Analysis Techniques
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, MUTED } = KT.tools;

  function vizDu(root) {
    const f = frame(root, 'Whose return is it?', 'Revenue 1,000, equity 400. The company also holds a stake in an associate, whose profit is in net income as one line. What is left if we take it out?');
    const e = slider(f.ctr, { label: 'Operating profit (EBIT)', min: 20, max: 200, step: 5, value: 90, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Interest', min: 0, max: 60, step: 2, value: 16, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Income from the associate', min: 0, max: 60, step: 2, value: 24, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Associate in the balance sheet', min: 0, max: 300, step: 10, value: 150, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Total assets', min: 600, max: 1500, step: 20, value: 900, format: n0 }, upd);
    function upd() {
      const lev = a.value / 400, calc = (x, as) => { const ebt = e.value - i.value, ni = ebt * 0.75 + x; return { tax: ni / ebt, int: ebt / e.value, mar: e.value / 1000, turn: 1000 / as, lev, roe: ni / ebt * (ebt / e.value) * (e.value / 1000) * (1000 / as) * lev }; }, R = calc(q.value, a.value), S = calc(0, a.value - v.value);
      f.plot.innerHTML = table(['Factor', 'As reported', 'Without the associate'], [['Tax burden: net income / pre-tax profit', n3(R.tax), n3(S.tax)], ['Interest burden: pre-tax profit / EBIT', n3(R.int), n3(S.int)], ['EBIT margin', p1(R.mar), p1(S.mar)], ['Asset turnover', n3(R.turn), n3(S.turn)], ['Leverage: assets / equity', n2(R.lev), n2(S.lev)], ['<b>Return on equity</b>', `<b>${p1(R.roe)}</b>`, `<b>${p1(S.roe)}</b>`]]);
      f.out.innerHTML = `<span>Change: <b>${n1(100 * (S.roe - R.roe))}</b> percentage points</span><span>Return on the stake itself: <b>${v.value ? p1(q.value / v.value) : 'none'}</b></span>`;
      explain(f.calc, [
        ['Reported net income (tax 25% on own profit; income of the associate is already after tax):', T`(${e.value} - ${i.value})\cdot 0.75 + ${q.value} = ${F((e.value - i.value) * 0.75 + q.value, 1)}`],
        ['Reported return on equity:', T`\frac{${F((e.value - i.value) * 0.75 + q.value, 1)}}{400} = ${P(R.roe, 1)}`],
        ['Without the associate: its income is taken out of the profit, its book value out of assets.', T`${F(S.tax, 3)}\cdot ${F(S.int, 3)}\cdot ${P(S.mar, 1)}\cdot\frac{1000}{${a.value} - ${v.value}}\cdot ${F(lev, 2)} = ${P(S.roe, 1)}`],
        ['Leverage is not altered: we do not know from what the stake was financed, so we assume the same mixture as for the whole company.', null],
      ]);
    }
    upd();
  }

  function vizSeg(root) {
    const f = frame(root, 'Does the money go where it brings something?', 'Four divisions of a group. The share in investments divided by the share in assets shows whom management wants to grow.');
    const s = slider(f.ctr, { label: 'Investment into toys, million', min: 0, max: 100, step: 5, value: 40, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'EBIT margin of toys', min: -0.05, max: 0.2, step: 0.01, value: 0.03, format: p0 }, upd);
    function upd() {
      const D = [['Medical', 500, 0.18, 350, 25, 20], ['Kitchen', 900, 0.1, 500, 35, 40], ['Garden', 600, 0.08, 400, 25, 35], ['Toys', 300, m.value, 200, s.value, 15]], A = 1450, X = D.reduce((z, d) => z + d[4], 0);
      f.plot.innerHTML = table(['Division', 'EBIT margin', 'Share of assets', 'Share of investments', 'Ratio', '(EBIT + depreciation) / assets'], D.map(d => { const r = d[4] / X / (d[3] / A); return [d[0], p0(d[2]), p0(d[3] / A), p0(d[4] / X), n2(r), p0((d[1] * d[2] + d[5]) / d[3])]; }));
      const t = D[3], r = t[4] / X / (t[3] / A);
      f.out.innerHTML = `<span>Toys: ratio <b>${n2(r)}</b>, margin <b>${p0(m.value)}</b></span><span>${r > 1 && m.value < 0.08 ? '<b>Money flows into the weakest division</b>' : r > 1 ? 'Growing division with a good margin' : 'Shrinking share'}</span>`;
      explain(f.calc, [
        ['Share of toys in investments and in assets:', T`\frac{${s.value}}{${X}} = ${P(s.value / X, 0)},\qquad \frac{200}{1450} = ${P(200 / 1450, 0)}`],
        ['Ratio above 1: the division grows within the group.', T`\frac{${P(s.value / X, 1)}}{${P(200 / 1450, 1)}} = ${F(r, 2)}`],
        ['Approximate cash return (cash flow of divisions is usually not disclosed):', T`\frac{300\cdot ${PP(m.value, 0)} + 15}{200} = ${P((300 * m.value + 15) / 200, 1)}`],
        ['If high investment meets a low return for years, management is probably defending an earlier decision.', null],
      ]);
    }
    upd();
  }

  function vizAccr(root) {
    const f = frame(root, 'Two roads to accruals', 'Net operating assets at the beginning of the year 1,000, net income 120. How much of the profit is cash?');
    const n = slider(f.ctr, { label: 'Net operating assets at the end', min: 800, max: 1500, step: 10, value: 1160, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Operating cash flow', min: -100, max: 300, step: 10, value: 90, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Investing cash flow', min: -300, max: 100, step: 10, value: -130, format: n0 }, upd);
    function upd() {
      const av = (1000 + n.value) / 2, b = n.value - 1000, k = 120 - c.value - i.value, z = v => ({ off: v < 0 ? Math.max(0, 40 + v / av * 120) : 40, w: Math.min(v < 0 ? 40 : 60, Math.abs(v) / av * 120) });
      f.plot.innerHTML = bars([{ label: 'From the balance sheet', ...z(b), color: C1, text: p1(b / av) }, { label: 'From the cash flow statement', ...z(k), color: C2, text: p1(k / av) }]);
      f.out.innerHTML = `<span>Accruals: <b>${n0(b)}</b> and <b>${n0(k)}</b></span><span>${Math.max(b, k) / av > 0.1 ? 'High: profit is only partly cash' : 'Low: good quality'}</span>`;
      explain(f.calc, [
        ['Net operating assets: assets without cash and securities, minus liabilities without debt. Their growth is the accrual.', T`${n.value} - 1000 = ${b}`],
        ['Average net operating assets:', T`\frac{1000 + ${n.value}}{2} = ${F(av, 0)}`],
        ['Balance sheet ratio:', T`\frac{${b}}{${F(av, 0)}} = ${P(b / av, 1)}`],
        ['Cash flow ratio: what is left of the profit after both cash flows.', T`\frac{120 - ${FP(c.value, 0)} - ${FP(i.value, 0)}}{${F(av, 0)}} = ${P(k / av, 1)}`],
        ['In principle the two are equal. They differ because of acquisitions, exchange rates and classification. The lower, the better the quality of earnings.', null],
      ]);
    }
    upd();
  }

  function vizOff(root) {
    const f = frame(root, 'The debt that was in the notes', 'Reported assets 1,200, debt 300, equity 500. The company also has to pay for raw materials for 10 years, whether it needs them or not (take-or-pay).');
    const a = slider(f.ctr, { label: 'Yearly compulsory payment', min: 0, max: 80, step: 5, value: 40, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Years left', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0.02, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    function upd() {
      const pv = a.value * (1 - (1 + r.value) ** -n.value) / r.value;
      f.plot.innerHTML = table(['', 'Reported', 'Corrected'], [['Assets', '1,200', n0(1200 + pv)], ['Debt', '300', n0(300 + pv)], ['Debt / equity', '0.60', n2((300 + pv) / 500)], ['Assets / equity', '2.40', n2((1200 + pv) / 500)], ['EBIT / interest (EBIT 110, interest 18)', n1(110 / 18), n1((110 + pv * r.value) / (18 + pv * r.value))]]);
      f.out.innerHTML = `<span>Hidden debt: <b>${n0(pv)}</b></span><span>Debt/equity: <b>${n2((300 + pv) / 500)}</b> instead of 0.60</span>`;
      explain(f.calc, [
        ['Present value of compulsory payments:', T`${a.value}\cdot\frac{1 - ${F(1 + r.value, 3)}^{-${n.value}}}{${F(r.value, 3)}} = ${F(pv, 0)}`],
        ['This goes to both assets (right to raw materials) and debt. Equity does not change.', T`\frac{300 + ${F(pv, 0)}}{500} = ${F((300 + pv) / 500, 2)}`],
        ['Interest hidden in the payments has to be added to both the numerator and denominator of coverage:', T`${F(pv, 0)}\cdot ${P(r.value, 1)} = ${F(pv * r.value, 1)}`],
      ]);
    }
    upd();
  }

  function vizPE(root) {
    const f = frame(root, 'How much do we pay for the company itself?', 'Market value of the group 3,000 million, net income 200. It holds part of a listed associate.');
    const w = slider(f.ctr, { label: 'Stake', min: 0, max: 0.5, step: 0.05, value: 0.3, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Market value of the associate', min: 0, max: 6000, step: 200, value: 4000, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Net income of the associate', min: 0, max: 300, step: 10, value: 150, format: n0 }, upd);
    function upd() {
      const m = 3000 - w.value * v.value, n = 200 - w.value * e.value, pe = m / n, z = x => Math.max(0, Math.min(100, x / 30 * 100));
      f.plot.innerHTML = bars([{ label: 'P/E of the group', w: z(15), color: C1, text: '15.0' }, { label: 'P/E of the associate', w: e.value ? z(v.value / e.value) : 0, color: C4, text: e.value ? n1(v.value / e.value) : '–' }, { label: 'P/E of the company itself', w: z(pe), color: C2, text: n1(pe) }]);
      f.out.innerHTML = `<span>Value without the stake: <b>${n0(m)}</b></span><span>Own net income: <b>${n0(n)}</b></span><span>${pe < 15 ? 'Cheaper than it seems' : pe > 15 ? 'More expensive than it seems' : ''}</span>`;
      explain(f.calc, [
        ['Market value of the stake (if it is in another currency, exchanged at today’s rate):', T`${P(w.value, 0)}\cdot ${v.value} = ${F(w.value * v.value, 0)}`],
        ['What remains for the company itself:', T`3000 - ${F(w.value * v.value, 0)} = ${F(m, 0)}`],
        ['Own net income without the equity-method income:', T`200 - ${P(w.value, 0)}\cdot ${e.value} = ${F(n, 0)}`],
        ['Implied P/E:', T`\frac{${F(m, 0)}}{${F(n, 0)}} = ${F(pe, 1)}`],
      ]);
    }
    upd();
  }

  function vizCfo(root) {
    const f = frame(root, 'Does cash confirm the operating profit?', 'Operating cash flow is after interest and tax, operating profit is before them. They have to be brought to a common denominator.');
    const o = slider(f.ctr, { label: 'Operating profit (EBIT)', min: 50, max: 300, step: 10, value: 180, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Operating cash flow', min: 0, max: 300, step: 10, value: 120, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Interest paid in cash', min: 5, max: 80, step: 5, value: 25, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Tax paid in cash', min: 0, max: 80, step: 5, value: 35, format: n0 }, upd);
    function upd() {
      const g = c.value + i.value + t.value;
      f.plot.innerHTML = bars([{ label: 'Operating profit', w: o.value / 460 * 100, color: C1, text: n0(o.value) }, { label: 'Operating cash flow', w: c.value / 460 * 100, color: C3, text: n0(c.value) }, { label: '+ interest', off: c.value / 460 * 100, w: i.value / 460 * 100, color: C4, text: n0(i.value) }, { label: '+ tax', off: (c.value + i.value) / 460 * 100, w: t.value / 460 * 100, color: C2, text: n0(t.value) }]);
      f.out.innerHTML = `<span>Cash before interest and tax / operating profit: <b>${n2(g / o.value)}</b></span><span>Cash interest coverage: <b>${n1(g / i.value)}×</b></span><span>${g / o.value >= 1 ? 'Profit is confirmed by cash' : 'Less cash than profit'}</span>`;
      explain(f.calc, [
        ['Cash generated before interest and tax:', T`${c.value} + ${i.value} + ${t.value} = ${g}`],
        ['Compared with operating profit:', T`\frac{${g}}{${o.value}} = ${F(g / o.value, 2)}`],
        ['Cash interest coverage:', T`\frac{${g}}{${i.value}} = ${F(g / i.value, 1)}`],
        ['Since depreciation is not cash, a value well above 1 is normal for a company with many machines. Its trend is what matters.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2fsa/integration', level: 'II',
    kicker: 'CFA Level II · Financial Statement Analysis',
    title: 'Integration of Financial Statement Analysis Techniques',
    lead: 'So far we have looked at single tricks and single corrections. Now we receive a complete company and one question: should we buy it? This chapter goes through the investigation from the first question to the decision, and shows how a return on equity of 21% may turn into 13% on the way.',
    tex: T`ROE = \htmlClass{c-beta}{\frac{NI}{EBT}\cdot\frac{EBT}{EBIT}\cdot\frac{EBIT}{\text{sales}}}\cdot\frac{\text{sales}}{\text{assets}}\cdot\htmlClass{c-prem}{\frac{\text{assets}}{\text{equity}}}`,
    legend: [['c-beta', 'what is left of a unit of sales'], ['c-prem', 'effect of debt']],
    story: [
      ['in-src', '<circle cx="60" cy="16" r="10" fill="var(--hero-accent)"/><circle cx="26" cy="48" r="10" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="48" r="10" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="94" cy="48" r="10" fill="none" stroke="currentColor" stroke-width="3"/><path d="M52 24 L34 40 M60 26 V38 M68 24 L86 40" stroke="currentColor" stroke-width="3"/>', 'Sources of return', 'Where does the profit come from?'],
      ['in-bs', '<rect x="20" y="10" width="36" height="46" fill="none" stroke="currentColor" stroke-width="3"/><rect x="64" y="10" width="36" height="24" fill="none" stroke="currentColor" stroke-width="3"/><rect x="64" y="38" width="36" height="18" fill="var(--hero-accent)"/>', 'Balance sheet', 'Structure and hidden debt'],
      ['in-seg', '<path d="M60 32 V8 A24 24 0 0 1 81 44 Z" fill="var(--hero-accent)"/><path d="M60 32 L81 44 A24 24 0 1 1 60 8 Z" fill="none" stroke="currentColor" stroke-width="3"/>', 'Segments', 'Where does the money go?'],
      ['in-cf', '<path d="M18 40 H50 L62 20 H102" fill="none" stroke="currentColor" stroke-width="4"/><path d="M18 52 H102" stroke="var(--hero-accent)" stroke-width="4"/>', 'Cash and value', 'Accruals, standalone price'],
    ],
    secs: [
      ['in-theory', 'Theory', 'Theory: a question comes first, then the numbers', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Extended DuPont</b><p>Return on equity divided into five factors.</p></div>
<div><b>Tax burden</b><p>Net income / pre-tax profit. The higher, the less tax takes away.</p></div>
<div><b>Interest burden</b><p>Pre-tax profit / EBIT. 1 means no interest.</p></div>
<div><b>Common-size statement</b><p>Every item as a percentage of assets or revenue.</p></div>
<div><b>Segment</b><p>Part of a company (usually above 10%) with separate risks and returns.</p></div>
<div><b>Net operating assets (NOA)</b><p>Operating assets minus operating liabilities.</p></div>
<div><b>Accruals ratio</b><p>Accruals divided by average net operating assets.</p></div>
<div><b>Standalone value</b><p>Value of the company without its stakes.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1914 a young salesman of explosives at the DuPont company, <b>Donaldson Brown</b>, wrote a report showing that the return on capital is the product of margin and turnover. Management was so impressed that he was soon put in charge of the company’s finances, and later those of General Motors. The original two factors grew into five, but the question is the same: if the return has changed, which part of the machine moved? <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: six steps, and going back to the first one</h3>
<ol class="steps">
<li><b>Objective</b><p>What decision is needed? Equity investment, loan, acquisition? This determines what we look at.</p></li>
<li><b>Collect data</b><p>Statements, notes, conversations with management, industry.</p></li>
<li><b>Process data</b><p>Corrections, common-size statements, ratios.</p></li>
<li><b>Analyse</b><p>What do the figures say about the question?</p></li>
<li><b>Conclude and communicate</b><p>Recommendation with reasons.</p></li>
<li><b>Follow up</b><p>Was I right? What has changed?</p></li>
</ol>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. After correction companies can be compared.</b> Each correction is itself an estimate.</p>
<p><b>2. The stake was financed from the same mixture as the company.</b> Therefore we leave leverage alone when removing it. If we know better, we should use that.</p>
<p><b>3. EBIT plus depreciation approximates cash flow of a segment.</b> Investments and working capital are missing from it.</p>
<p><b>4. The past continues.</b> A change of accounting standards may break the series, therefore announced changes should be calculated in advance.</p>
</div>`],
      ['in-src', 'Sources of return', 'Sources of return: what is its own?', T`
<viz du>
<p><b>Why take out the associate?</b> Because management does not direct it, and because its profit distorts our ratios: it is in net income, but its revenue and debt are nowhere. In the reported version the tax burden may even be above 1.</p>
<p><b>Other items to remove:</b> restructuring costs, litigation, goodwill impairment, gains on sale. Only if they really will not return.</p>`],
      ['in-bs', 'Balance sheet', 'Balance sheet: composition and hidden debt', T`
<table class="t"><tr><th>What do we see?</th><th>What may it mean?</th></tr>
<tr><td>growing goodwill in proportion</td><td>growth was bought; there may be an impairment later</td></tr>
<tr><td>falling long-term debt, but growing short-term debt</td><td>risk did not fall, it was only shifted</td></tr>
<tr><td>falling current ratio, but shorter cash conversion cycle</td><td>not necessarily bad: it works with less inventory</td></tr>
<tr><td>part of the liabilities does not need cash</td><td>deferred tax, employee liabilities: a softer burden than a bond</td></tr></table>
<viz off>
<h3>Typical corrections</h3>
<table class="t"><tr><th>Correction</th><th>Assets</th><th>Liabilities</th><th>Consequence</th></tr>
<tr><td>take-or-pay contract</td><td>+</td><td>+</td><td>higher leverage</td></tr>
<tr><td>receivables sold with recourse</td><td>+</td><td>+ (short-term debt)</td><td>higher leverage, lower operating cash flow in the year of the sale</td></tr>
<tr><td>LIFO to FIFO</td><td>+ LIFO reserve</td><td>+ deferred tax</td><td>higher equity and current ratio</td></tr>
<tr><td>capitalised research expensed</td><td>−</td><td>− deferred tax</td><td>lower equity, lower operating cash flow</td></tr>
<tr><td>new lease or revenue standard</td><td colspan="2">prepare the pro forma balance sheet beforehand</td><td>are loan covenants still met?</td></tr></table>`],
      ['in-seg', 'Segments', 'Segments and allocation of capital', T`
<viz seg>
<p>A consolidated report may hide a sick division behind a healthy one. Under the standards revenue, profit, assets, investments and depreciation of the segments have to be disclosed. From these three questions can be answered: who earns the profit, who receives the money, and do the two coincide?</p>`],
      ['in-cf', 'Cash and value', 'Cash flow, accruals, and implied value', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Net operating assets</span>$$\scriptsize\begin{aligned}NOA &= (\text{assets} - \text{cash})\\ &\ - (\text{liab.} - \text{debt})\end{aligned}$$</div>
<div class="fcard"><span class="flabel">Balance sheet ratio</span>$$\footnotesize\frac{NOA_1 - NOA_0}{\text{average }NOA}$$</div>
<div class="fcard"><span class="flabel">Cash flow ratio</span>$$\footnotesize\frac{NI - CFO - CFI}{\text{average }NOA}$$</div>
</div>
<viz accr>
<viz cfo>
<viz pe>`],
      ['in-prac', 'In practice', 'How is it done in practice? The 21% return', T`
<ol class="steps">
<li><b>Question</b><span class="who">pension fund</span><p>“Is it worth buying 3% of this parts manufacturer for ten years?”</p></li>
<li><b>First impression</b><p>Return on equity rose from 19 to 21% in three years.</p></li>
<li><b>DuPont</b><p>A third of the rise comes from an associate in Brazil. Without it: 14%, and it is stagnating.</p></li>
<li><b>Segments</b><p>The special products division has a margin of 4%, and receives a quarter of investments.</p></li>
<li><b>Accruals</b><p>From 6 to 18% in three years, on both roads.</p></li>
<li><b>Cash</b><p>Still, cash before interest and tax is 1.3 times the operating profit, and interest coverage 11.</p></li>
<li><b>Price</b><p>P/E 17. After deducting the stake: 12. The market does not appreciate the core business.</p></li>
<li><b>Recommendation</b><p>Buy half of the amount. Condition for the other half: they close or sell special products. Follow-up: accruals every half-year.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { du: vizDu, off: vizOff, seg: vizSeg, accr: vizAccr, cfo: vizCfo, pe: vizPE },
    qa: [
      ['What are the steps of the financial analysis framework?', 'Defining the objective and context, collecting data, processing data (corrections, ratios), analysing and interpreting them, forming and communicating conclusions, and following up. The objective comes first because it decides which data and techniques are needed: a lender and a shareholder ask different questions of the same company.', ['six steps', 'objective first', 'follow-up']],
      ['Why and how do we remove equity-method investments from the DuPont analysis?', 'Because the income of the associate does not come from the activity of the company, and it distorts ratios: it is in net income, but not in revenue and EBIT. We subtract the equity income from net income, and the book value of the investment from total assets. We usually leave leverage unchanged, assuming that the investment was financed by the same capital structure.', ['not own performance', 'net income and assets', 'leverage unchanged']],
      ['What can be learnt from segment data?', 'The contribution of each segment to revenue and profit, its margin, and the allocation of capital. If the share of a segment in investments is larger than its share in assets, it is growing within the group. If such a segment has a low and falling margin, capital is being misallocated. As segment cash flows are not disclosed, EBIT plus depreciation is a useful approximation.', ['contribution', 'investments / assets ratio', 'EBIT + depreciation']],
      ['Compare the two ways of calculating accruals.', 'The balance sheet approach takes the change in net operating assets, the cash flow approach net income minus operating and investing cash flows. Both are divided by average net operating assets. In principle they are the same; in practice acquisitions, exchange rate differences and classification cause deviations. A higher or strongly fluctuating ratio means lower quality of earnings.', ['change in NOA', 'NI − CFO − CFI', 'lower is better']],
      ['What does implied P/E show?', 'The price that the market pays for the company’s own activity. We subtract the proportionate market value of the associate from the market value of the company, and the equity income from net income. If the associate has a higher multiple than the whole, the core business is cheaper than the reported P/E suggests.', ['standalone market value', 'own earnings', 'comparison with peers']],
    ],
    probs: [
      ['DuPont with and without the associate', 'Sales 2,000, EBIT 240, interest 40, tax 50, equity income 45, assets 1,800 (of which the associate 300), equity 900. Return on equity in both versions?', [
        ['Net income', T`$$240 - 40 - 50 + 45 = 195$$`],
        ['Reported', T`$$195/900 = 21.7\%$$`],
        ['Without: factors', T`$$\frac{150}{200}\cdot\frac{200}{240}\cdot\frac{240}{2000}\cdot\frac{2000}{1500}\cdot 2.0$$`],
        ['Result', T`$$0.75\cdot 0.833\cdot 0.12\cdot 1.333\cdot 2 = 20.0\%$$ Little changes, since the stake earned 15%, about as much as the rest.`]]],
      ['Accruals on both roads', 'Assets 900 → 1,040, cash 60 → 50, liabilities 500 → 560, debt 260 → 300. Net income 70, operating cash flow 55, investing −95. Ratios?', [
        ['NOA', T`$$(900 - 60) - (500 - 260) = 600,\qquad (1040 - 50) - (560 - 300) = 730$$`],
        ['Balance sheet', T`$$\frac{130}{665} = 19.5\%$$`],
        ['Cash flow', T`$$\frac{70 - 55 + 95}{665} = 16.5\%$$ High on both roads.`]]],
      ['Take-or-pay', 'A pipeline has to be paid 25 million a year for 8 years. Interest rate 7%. Debt 200, equity 320, assets 700. Debt/equity before and after?', [
        ['Present value', T`$$25\cdot\frac{1 - 1.07^{-8}}{0.07} = 149.3$$`],
        ['Before, after', T`$$0.63\ \to\ \frac{349.3}{320} = 1.09$$`]]],
      ['Implied P/E', 'Market value 1,500, net income 100. Holds 25% of a Japanese company, whose market value is 280 billion yen and net income 14 billion yen. 140 yen = 1 euro. Implied P/E?', [
        ['Stake', T`$$0.25\cdot\frac{280\,000}{140} = 500$$`],
        ['Share of income', T`$$0.25\cdot\frac{14\,000}{140} = 25$$`],
        ['P/E', T`$$\frac{1500 - 500}{100 - 25} = 13.3$$ Instead of 15.`]]],
      ['Segments', 'Division X: assets 300 of 1,200, investments 45 of 120, EBIT 12, revenue 400, depreciation 18. What do we say?', [
        ['Ratio', T`$$\frac{45/120}{300/1200} = \frac{37.5\%}{25\%} = 1.5$$`],
        ['Margin', T`$$12/400 = 3\%$$`],
        ['Cash return', T`$$\frac{12 + 18}{300} = 10\%$$ Growing, while its margin is very low. Is there a plan behind it?`]]],
    ],
    vignette: '<p><b>Case.</b> Tomas Reyes analyses Vantor for a long-term purchase. Data in millions: sales 5,000; EBIT 600; interest 80; tax 120; income from its 25% stake in Delmar 50; net income 450; total assets 4,000, of which Delmar 400; equity 2,000. Operating cash flow 420, investing cash flow −360; tax paid 110, interest paid 85. Net operating assets: 2,900 and 3,300. Vantor’s market value is 7,200, Delmar’s is 4,400, Delmar’s net income is 200.</p>',
    mcq: [
      ['Vantor’s reported return on equity:', ['20.0%', '22.5%', '25.0%'], 1, '450/2000.'],
      ['Reported tax burden ratio:', ['0.769', '0.865', '0.923'], 1, '450/520.'],
      ['Return on equity without Delmar, unchanged leverage:', ['20.0%', '22.2%', '18.0%'], 1, '400/3600·2.'],
      ['Accruals ratio from the balance sheet:', ['12.1%', '12.9%', '13.8%'], 1, '400/3100.'],
      ['Accruals ratio from the cash flow statement:', ['12.6%', '1.0%', '17.4%'], 0, '(450 − 420 + 360)/3100.'],
      ['Cash before interest and tax compared with EBIT:', ['0.70', '1.03', '1.33'], 1, '(420 + 85 + 110)/600.'],
      ['Implied P/E of Vantor without Delmar:', ['15.3', '16.0', '18.0'], 0, '(7200 − 1100)/(450 − 50).'],
      ['The first step of the analysis is:', ['collecting data', 'defining the objective', 'calculating ratios'], 1, 'Only the question to be answered shows which data and ratios are needed.'],
      ['A segment has a ratio of investment share to asset share of 1.6 and the lowest margin. This suggests:', ['good allocation of capital', 'poor allocation of capital', 'nothing'], 1, 'The segment receives much more investment than its share of the assets, although it earns the least.'],
      ['Recognising a take-or-pay contract in the balance sheet:', ['raises leverage', 'reduces assets', 'raises equity'], 0, 'Asset and liability rise by the same amount while equity remains the same, so debt ratios increase.'],
      ['If a company sells receivables with recourse, the analyst:', ['adds them back to receivables and short-term debt', 'deducts them from equity', 'does nothing'], 0, 'With recourse the company still bears the credit risk. Economically it has taken out a loan secured by receivables.'],
      ['Goodwill rises from 15% to 29% of assets. The main risk is:', ['a later impairment', 'higher depreciation', 'higher interest'], 0, 'Goodwill is not amortised, it is tested. If the expected benefits of acquisitions fail to appear, a write-down hits profit in one go.'],
    ],
    sum: {
      formulas: [['extended DuPont', T`$\frac{NI}{EBT}\cdot\frac{EBT}{EBIT}\cdot\frac{EBIT}{S}\cdot\frac{S}{A}\cdot\frac{A}{E}$`, 'five factors'], ['NOA', '(assets − cash) − (liabilities − debt)', ''], ['accruals ratio', T`$\dfrac{\Delta NOA}{\overline{NOA}}$ or $\dfrac{NI - CFO - CFI}{\overline{NOA}}$`, 'lower is better'], ['cash before interest and tax', 'CFO + interest paid + tax paid', 'against EBIT'], ['cash interest coverage', T`$\dfrac{CFO + \text{interest} + \text{tax}}{\text{interest}}$`, ''], ['implied P/E', T`$\dfrac{\text{market value} - w\cdot V}{NI - \text{equity income}}$`, 'own activity']],
      mistakes: [['Equity has to be reduced too when removing the associate.', 'Without information, leverage stays.'], ['Operating cash flow against EBIT directly.', 'Add back interest and tax.'], ['Financing cash flow is part of accruals.', 'Only operating and investing.'], ['Falling long-term debt = falling risk.', 'Look at short-term debt too.']],
      terms: [['common-size', 'as a percentage'], ['tax burden', 'net income / pre-tax profit'], ['interest burden', 'pre-tax profit / EBIT'], ['NOA', 'net operating assets'], ['take-or-pay', 'payment even without use'], ['standalone', 'without stakes']],
      goals: [['Framework', '<a href="#in-theory">Theory</a>, T1'], ['Choices, biases, corrections', '<a href="#in-src">Parts 1</a>–<a href="#in-seg">3</a>, T2–T3, P1, P3, P5'], ['Changes in standards', '<a href="#in-bs">Part 2</a>'], ['Accruals, cash, implied value', '<a href="#in-cf">Part 4</a>, T4–T5, P2, P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2fsa/quality">Quality of Financial Reports</a>, next: <a href="#/cfa2fsa/modeling">Financial Statement Modeling</a>.',
    },
    defs: { R: ['Return on equity', ''], NI: ['Net income', ''], EBT: ['Pre-tax profit', ''], EBIT: ['Operating profit', 'Earnings before interest and taxes.'], NOA: ['Net operating assets', 'Without cash and debt.'], CFO: ['Operating cash flow', ''], CFI: ['Investing cash flow', 'Usually negative.'] },
    symbols: [['ROE', 'R'], ['NI', 'NI'], ['EBT', 'EBT'], ['EBIT', 'EBIT'], ['NOA', 'NOA'], ['CFO', 'CFO'], ['CFI', 'CFI']],
    terms: [['EBIT', 'Earnings before interest and taxes.'], ['cash conversion cycle', 'Days from paying for materials to receiving money from customers.'], ['with recourse', 'If the debtor does not pay, the seller has to.'], ['LIFO reserve', 'Difference between FIFO and LIFO inventory.'], ['covenants', 'Conditions in a loan contract.'], ['P/E', 'Price divided by earnings.'], ['multiple', 'Price divided by a financial figure.']],
  });
})();
