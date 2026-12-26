/* CFA Level I 2027 · Equities · Module 7: Relative Value Approaches
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, P, PP, FP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean } = KT.tools;
  const med = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

  function vizReg(root) {
    const f = frame(root, 'Cheap, or only slow?', 'Sixteen companies of an industry. Faster growth deserves a higher P/E, so we do not compare our share with the average, but with the line.');
    const g = slider(f.ctr, { label: 'Expected growth of our company', min: 0, max: 0.2, step: 0.005, value: 0.04, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'P/E of our share', min: 5, max: 35, step: 0.5, value: 11, format: n1 }, upd);
    const R = rng(12), D = Array.from({ length: 16 }, (_, i) => { const x = 0.02 + 0.16 * i / 15 + 0.008 * normal(R); return [Math.max(0.005, x), 8 + 95 * x + 1.8 * normal(R)]; });
    const mx = mean(D.map(d => d[0])), my = mean(D.map(d => d[1])), b = D.reduce((s, d) => s + (d[0] - mx) * (d[1] - my), 0) / D.reduce((s, d) => s + (d[0] - mx) ** 2, 0), a = my - b * mx, M = med(D.map(d => d[1]));
    const see = Math.sqrt(D.reduce((s, d) => s + (d[1] - a - b * d[0]) ** 2, 0) / 14);
    function upd() {
      const fit = a + b * g.value, d = m.value - fit;
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 0.2], label: 'Expected growth of earnings', format: p0, ticks: [0, 0.05, 0.1, 0.15, 0.2] }, y: { domain: [4, 36], label: 'P/E', format: n0 }, legend: [{ label: 'peers', color: C1 }, { label: 'our share', color: C2 }, { label: 'median of the group', color: C4 }], series: [{ type: 'hline', value: M, color: C4 }, { type: 'line', data: [[0, a], [0.2, a + 0.2 * b]], color: C3, width: 2.5 }, { type: 'points', data: D, color: C1, r: 5 }, { type: 'segment', from: [g.value, fit], to: [g.value, m.value], color: C2, width: 2 }, { type: 'points', data: [[g.value, m.value]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Compared with the median: <b>${p0(m.value / M - 1)}</b></span><span>Compared with the line: <b>${p0(m.value / fit - 1)}</b></span><span>${Math.abs(d) < see ? 'Within the usual scatter' : d < 0 ? 'Cheap even for its growth' : 'Expensive even for its growth'}</span>`;
      explain(f.calc, [
        ['Median of the group:', T`${F(M, 1)},\qquad\frac{${F(m.value, 1)}}{${F(M, 1)}} - 1 = ${P(m.value / M - 1, 0)}`],
        ['P/E belonging to our growth according to the line:', T`${F(a, 2)} + ${F(b, 1)}\cdot ${F(g.value, 3)} = ${F(fit, 1)}`],
        ['Deviation from the line, compared with the usual scatter:', T`${F(m.value, 1)} - ${F(fit, 1)} = ${F(d, 1)},\qquad\text{usual: }\pm ${F(see, 1)}`],
        ['Only a deviation clearly larger than the scatter is worth examining. And even that may be explained by debt, or by poor quality of earnings.', null],
      ]);
    }
    upd();
  }

  function vizCapex(root) {
    const f = frame(root, 'Two companies with the same EBITDA', 'Tax 25%, WACC 8%, growth 3%, working capital needs 3% of EBITDA. How large EV/EBITDA is justified if one company has to replace more machines?');
    const c = slider(f.ctr, { label: 'Capital expenditure, % of EBITDA', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Depreciation, % of EBITDA', min: 0, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const V = x => (0.75 + 0.25 * d.value - x - 0.03) / 0.05, v = V(c.value), G = linspace(0.05, 0.6, 60);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0.05, 0.6], label: 'Capital expenditure / EBITDA', format: p0, ticks: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6] }, y: { domain: [0, 18], label: 'Justified EV/EBITDA', format: n0 }, series: [{ type: 'line', data: G.map(x => [x, V(x)]), color: C1, width: 3 }, { type: 'points', data: [[c.value, v]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Justified EV/EBITDA: <b>${n1(v)}</b></span><span>EV/EBIT at the same value: <b>${n1(v / (1 - d.value))}</b></span><span>Ten more points of investment: <b>−2.0</b></span>`;
      explain(f.calc, [
        ['Free cash flow from 100 of EBITDA:', T`(100 - ${F(100 * d.value, 0)})\cdot 0.75 + ${F(100 * d.value, 0)} - ${F(100 * c.value, 0)} - 3 = ${F(5 * v, 2)}`],
        ['Divided by WACC minus growth:', T`\frac{${F(0.05 * v, 4)}}{0.08 - 0.03} = ${F(v, 1)}`],
        ['Therefore the EV/EBITDA of a telecom company and a software company cannot be compared. EBITDA does not see that a mast has to be replaced, but the code does not.', null],
      ]);
    }
    upd();
  }

  function vizMed(root) {
    const f = frame(root, 'One strange company in the group', 'Four peers have a P/E of 11, 12, 13 and 14. The fifth has just had a bad year, so its earnings are tiny. EPS of our company: 3.');
    const x = slider(f.ctr, { label: 'P/E of the fifth company', min: 5, max: 100, step: 1, value: 38, format: n0 }, upd);
    function upd() {
      const a = [11, 12, 13, 14, x.value], M = med(a), A = mean(a), H = 5 / a.reduce((s, z) => s + 1 / z, 0);
      f.plot.innerHTML = bars([...a.map((z, i) => ({ label: 'Company ' + 'ABCDE'[i], w: z, color: i < 4 ? C1 : C2, text: n0(z) })), { label: 'Average', w: A, color: C4, text: n1(A) }, { label: 'Median', w: M, color: C3, text: n1(M) }, { label: 'Harmonic mean', w: H, color: C5, text: n1(H) }]);
      f.out.innerHTML = `<span>Value with the average: <b>${n1(3 * A)}</b></span><span>With the median: <b>${n1(3 * M)}</b></span><span>With the harmonic mean: <b>${n1(3 * H)}</b></span>`;
      explain(f.calc, [
        ['Average:', T`\frac{11 + 12 + 13 + 14 + ${x.value}}{5} = ${F(A, 1)}`],
        ['Median: the middle one in order:', T`${F(M, 1)}`],
        ['Harmonic mean: we average the earnings yields, then turn them round:', T`\frac{5}{\frac1{11} + \frac1{12} + \frac1{13} + \frac1{14} + \frac1{${x.value}}} = ${F(H, 1)}`],
        ['The average lets a single company raise the value of ours, even though its high P/E does not come from a high price but from missing earnings.', null],
      ]);
    }
    upd();
  }

  function vizCycle(root) {
    const f = frame(root, 'When is a steel mill cheap?', 'The earnings of a cyclical company swing around 5; the price reacts much less, because investors know the cycle. Where are we in the cycle?');
    const t = slider(f.ctr, { label: 'Point of time, years', min: 0, max: 14, step: 0.25, value: 1.75, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Swing of earnings', min: 0.1, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const E = z => 5 * (1 + s.value * Math.sin(2 * Math.PI * z / 7)), Q = z => 60 * (1 + 0.3 * s.value * Math.sin(2 * Math.PI * (z + 0.7) / 7)), e = E(t.value), q = Q(t.value), G = linspace(0, 14, 180), top = Math.max(...G.map(z => Q(z) / E(z))) * 1.08;
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 14], label: 'Time, years', format: n0, ticks: [0, 2, 4, 6, 8, 10, 12, 14] }, y: { domain: [0, top], label: 'Multiple', format: n0 }, legend: [{ label: 'P/E with present earnings', color: C1 }, { label: 'P/E with normalized earnings', color: C3 }], series: [{ type: 'line', data: G.map(z => [z, Q(z) / E(z)]), color: C1, width: 3 }, { type: 'line', data: G.map(z => [z, Q(z) / 5]), color: C3, width: 3 }, { type: 'points', data: [[t.value, q / e]], color: C2, r: 7 }, { type: 'points', data: [[t.value, q / 5]], color: C2, r: 5 }] });
      f.out.innerHTML = `<span>Earnings now: <b>${n2(e)}</b></span><span>Price: <b>${n1(q)}</b></span><span>Present P/E: <b>${n1(q / e)}</b></span><span>Normalized P/E: <b>${n1(q / 5)}</b></span>`;
      explain(f.calc, [
        ['P/E with this year’s earnings:', T`\frac{${F(q, 1)}}{${F(e, 2)}} = ${F(q / e, 1)}`],
        ['With average earnings over the cycle (5):', T`\frac{${F(q, 1)}}{5} = ${F(q / 5, 1)}`],
        [q / e < 11 ? 'It looks cheap, but earnings are high: this is the trap of the peak.' : q / e > 14 ? 'It looks expensive, but only because earnings are low.' : 'Earnings are close to average, so the two measures say almost the same.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq27/multiples',
    kicker: 'CFA Level I 2027 · Equities · Module 7',
    title: 'Relative Valuation with Multiples',
    lead: 'If the flat next door was sold for 5,000 euros per square metre, everybody knows approximately what ours is worth. Multiples do the same with companies. They are fast and convincing, but easy to misuse: the neighbouring flat may have a different view, and the whole street may be overpriced. In this module we learn what is hidden in a multiple.',
    tex: T`\frac{P_0}{E_1} = \frac{\htmlClass{c-beta}{1 - b}}{\htmlClass{c-prem}{r - g}}`,
    legend: [['c-beta', 'how much is paid out'], ['c-prem', 'risk minus growth']],
    story: [
      ['mu-just', '<rect x="20" y="8" width="80" height="18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 32 H106" stroke="var(--hero-accent)" stroke-width="4"/><rect x="34" y="38" width="52" height="18" fill="none" stroke="currentColor" stroke-width="3"/>', 'What is in it?', 'A hidden DCF'],
      ['mu-pair', '<circle cx="36" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="62" cy="32" r="18" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M92 22 L110 40 M110 22 L92 40" stroke="currentColor" stroke-width="3"/>', 'Pairing', 'Whose numerator, whose denominator?'],
      ['mu-peer', '<g fill="none" stroke="currentColor" stroke-width="3"><rect x="10" y="26" width="16" height="30"/><rect x="34" y="20" width="16" height="36"/><rect x="82" y="22" width="16" height="34"/></g><rect x="58" y="30" width="16" height="26" fill="var(--hero-accent)"/>', 'Peer group', 'Who is similar to us?'],
      ['mu-time', '<path d="M8 36 C22 6 38 6 52 36 S82 66 96 36 L112 14" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="30" cy="13" r="6" fill="var(--hero-accent)"/>', 'Time base', 'Last year, next year, average'],
    ],
    secs: [
      ['mu-theory', 'Theory', 'Theory: similar things should have similar prices', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Multiple</b><p>Price or enterprise value divided by a measure of performance.</p></div>
<div><b>Law of one price</b><p>Same cash flow, same risk: same price.</p></div>
<div><b>Peer group</b><p>Companies with similar growth, risk and cash generation.</p></div>
<div><b>Justified multiple</b><p>The multiple that follows from the company’s own fundamentals.</p></div>
<div><b>Trailing (LTM)</b><p>Based on the last twelve months.</p></div>
<div><b>Forward (NTM)</b><p>Based on the next twelve months.</p></div>
<div><b>Normalized earnings</b><p>Average earnings over the business cycle.</p></div>
<div><b>Sum of the parts</b><p>Valuing each business line with its own multiple.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Merchants have always sold businesses at “three years’ profit” or “ten years’ purchase”: the price of English land was quoted in years of rent as early as the 1600s. On the New York exchange the P/E became common in the 1920s, when shares were valued by earnings instead of dividends for the first time. EBITDA appeared in the 1980s with leveraged buyouts, because it showed how much interest a company could bear. Warren Buffett’s partner, Charlie Munger, had a less polite name for it. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a multiple is a DCF that does not reveal its assumptions</h3>
<p>Whoever says “it is worth 15 times its earnings” has assumed growth, risk and payout too, only has not said so. The question is therefore never “is 15 a lot?”, but “<b>what do we have to believe for 15?</b>”</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The peer group is priced correctly on average.</b> In a bubble every member is expensive, and relative analysis does not notice this.</p>
<p><b>2. The measures are accounted for in the same way.</b> Different depreciation, leasing or one-off items need to be adjusted.</p>
<p><b>3. The deviation disappears.</b> If the market sees permanently lower quality, it will not.</p>
<p><b>4. The company is a going concern.</b> A multiple says nothing about the value of a company being closed.</p>
</div>`],
      ['mu-just', 'What is in it?', 'The multiple as a hidden DCF', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Justified forward P/E</span>$$\frac{P_0}{E_1} = \frac{1 - b}{r - g}$$</div>
<div class="fcard"><span class="flabel">Justified P/B</span>$$\frac{P_0}{B_0} = \frac{ROE - g}{r - g}$$</div>
<div class="fcard"><span class="flabel">Justified P/S</span>$$\small\frac{P_0}{S_0} = m\cdot\frac{(1 - b)(1 + g)}{r - g}$$</div>
<div class="fcard"><span class="flabel">Justified EV/EBITDA</span>$$\footnotesize\frac{EV_0}{EBITDA_1} = \frac{(1 - t) + td - c - w}{WACC - g}$$</div>
</div>
<p>$m$ is the net margin; $d$, $c$ and $w$ are depreciation, investment and the growth of working capital as parts of EBITDA. If ROE = r, the justified P/B is exactly 1: the part above one is the price of returns above the cost of equity.</p>
<details class="derive"><summary>Where does the EV/EBITDA formula come from?</summary><p>FCFF = (EBITDA − depreciation)(1 − t) + depreciation − investment − ΔWC. Dividing by EBITDA: $(1 - d)(1 - t) + d - c - w = (1 - t) + td - c - w$. Then we divide by WACC − g.</p></details>
<viz capex>`],
      ['mu-pair', 'Pairing', 'The numerator and the denominator must belong to the same people', T`
<table class="t"><tr><th>Numerator</th><th>Right denominator</th><th>Wrong</th></tr>
<tr><td>Price of a share</td><td>EPS, book value per share, FCFE</td><td>EBITDA (it belongs to lenders too)</td></tr>
<tr><td>Enterprise value</td><td>EBITDA, EBIT, revenue, FCFF</td><td>net income (lenders have already been paid)</td></tr></table>
<h3>Which multiple when?</h3>
<table class="t"><tr><th>Multiple</th><th>Good, because…</th><th>Bad, because…</th></tr>
<tr><td><b>P/E</b></td><td>earnings are the main driver of value</td><td>negative or fluctuating earnings</td></tr>
<tr><td><b>P/B</b></td><td>banks, liquidation; rarely negative</td><td>intangible assets, different accounting</td></tr>
<tr><td><b>P/S</b></td><td>always positive, harder to distort</td><td>does not see costs</td></tr>
<tr><td><b>P/CF</b></td><td>harder to manipulate</td><td>many definitions</td></tr>
<tr><td><b>EV/EBITDA</b></td><td>different leverage and depreciation</td><td>does not see investment needs</td></tr>
<tr><td><b>Dividend yield</b></td><td>part of the return</td><td>a high yield may signal a coming cut</td></tr>
<tr><td><b>PEG</b></td><td>adjusts for growth</td><td>assumes a proportional relationship, ignores risk</td></tr></table>`],
      ['mu-peer', 'Peer group', 'Who is similar to us?', T`
<ol class="steps">
<li><b>Business</b><p>The same product, the same customers.</p></li>
<li><b>Size and country</b><p>Different risk, tax, accounting.</p></li>
<li><b>Growth and margin</b><p>The two most important explanations of differences.</p></li>
<li><b>Capital structure</b><p>If it differs, use an EV multiple.</p></li>
<li><b>Median, and not average</b><p>We only leave out an outlier with a reason, and write it down.</p></li>
</ol>
<viz med>
<viz reg>
<h3>Several business lines: sum of the parts</h3>
<deal sotp>`],
      ['mu-time', 'Time base', 'Earnings of which year?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Last twelve months</span>$$\footnotesize\begin{aligned}LTM &= \text{last year} + \text{this year so far}\\ &\quad - \text{same period last year}\end{aligned}$$</div>
<div class="fcard"><span class="flabel">Next twelve months</span>$$NTM = \frac{m_1}{12}FY_1 + \frac{12 - m_1}{12}FY_2$$</div>
</div>
<p>$m_1$ is the number of months left from the current year $FY_1$.</p>
<viz cycle>
<div class="box warn"><p><b>Molodovsky effect:</b> the P/E of cyclical companies is lowest at the peak of earnings and highest at the bottom. Whoever buys them because of a low P/E buys at the top.</p></div>`],
      ['mu-prac', 'In practice', 'How is it done in practice? A packaging company', T`
<ol class="steps">
<li><b>Order</b><span class="who">portfolio manager</span><p>“Its P/E is 10, that of the industry 14. Why are we not buying it?”</p></li>
<li><b>Peer group</b><span class="who">analyst</span><p>Out of twelve companies seven remain: three make glass, one is being taken over, one is loss-making.</p></li>
<li><b>Same base</b><p>NTM earnings for everyone, a factory sale taken out as a one-off item.</p></li>
<li><b>First explanation</b><p>Its net debt is 4 times EBITDA, that of the others 1.5. On EV/EBITDA it is 7.6 against 8.1: most of the difference disappears.</p></li>
<li><b>Second explanation</b><p>Growth of 2% against 5%. The justified P/E from its own data: 10.8.</p></li>
<li><b>Conclusion</b><p>“It is not cheap by 40%, but by 8%, and the debt is due in two years.”</p></li>
<li><b>Decision</b><p>It goes on the watch list: they look again after refinancing.</p></li>
</ol>`],
    ],
    deals: {
      sotp: { w: 740, h: 275, aria: 'Sum of the parts valuation', nodes: { A: { x: 110, y: 60, label: 'Industrial line', sub: 'EBITDA 105', kind: 'bank', w: 170 }, B: { x: 110, y: 200, label: 'Software line', sub: 'EBITDA 45', kind: 'mkt', w: 170 }, G: { x: 425, y: 130, label: 'The group', sub: 'EV 1,665', kind: 'me', w: 140 }, S: { x: 655, y: 130, label: 'Shareholders', sub: '1,315', kind: 'mkt', w: 130 } }, edges: [{ from: 'A', to: 'G', label: '9 × 105 = 945', color: 'c4' }, { from: 'B', to: 'G', label: '16 × 45 = 720', color: 'c1' }, { from: 'G', to: 'S', label: '−350', color: 'c3' }], notes: [], caption: 'Net debt of 350 is deducted. One share: 13.15. With the 9 of the industry alone it would only be 10.' },
    },
    viz: { capex: vizCapex, med: vizMed, reg: vizReg, cycle: vizCycle },
    qa: [
      ['The P/E of a share is 10, the median of the group 14. Should we buy it?', 'First the difference has to be explained. Slower growth, more debt, poorer quality of earnings or a cyclical peak can all justify it. The justified P/E has to be calculated from the company’s own data. We may speak of undervaluation only if the difference remains after taking fundamentals into account, and the group itself is not overpriced.', ['growth, risk, quality', 'justified P/E', 'is the group fair?']],
      ['Why is it wrong to divide the share price by EBITDA?', 'EBITDA is produced before interest, therefore it belongs to lenders and shareholders together, while the price only values the part of the shareholders. A highly indebted company would look cheap for this reason alone. Enterprise value belongs with EBITDA, and net income or FCFE with the price.', ['EBITDA before interest', 'indebted companies look cheap', 'EV with EBITDA']],
      ['When would you use P/S, and what must be watched?', 'For young, loss-making or cyclical companies, where earnings are negative or not typical. Revenue is always positive, and harder to distort. However, it does not see costs: the justified P/S is proportional to the net margin, so only companies with similar expected margins may be compared.', ['negative earnings', 'proportional to margin', 'revenue recognition']],
      ['What does the Molodovsky effect mean?', 'In cyclical industries, earnings swing much more than prices. At the peak of the cycle earnings are high, and P/E is low, at the bottom the opposite. A low P/E is therefore not a sign of cheapness, but often of a coming decline. The solution is normalized earnings: the average of a whole cycle, or average ROE times present book value.', ['earnings swing more than price', 'low P/E at the peak', 'normalized earnings']],
      ['What is the difference between the method of comparables and multiples based on fundamentals?', 'The first compares with the market multiple of similar companies: it is relative, and inherits the mispricing of the group. The second derives the multiple from the growth, risk and payout of the company with a DCF: it is absolute, but sensitive to assumptions. It is good to use them together: the first shows what the market pays, the second what would be justified.', ['relative vs absolute', 'inherits group mispricing', 'use together']],
    ],
    probs: [
      ['Justified multiples', 'a) Payout 60%, r = 9%, g = 4%: forward and trailing P/E? b) ROE 15%, g = 5%, r = 10%: P/B? c) Net margin 10%, payout 50%, g = 5%, r = 10%: P/S?', [
        ['P/E', T`$$\frac{0.6}{0.05} = 12.0,\qquad 12.0\cdot 1.04 = 12.48$$`],
        ['P/B', T`$$\frac{0.15 - 0.05}{0.10 - 0.05} = 2.0$$`],
        ['P/S', T`$$0.10\cdot\frac{0.5\cdot 1.05}{0.05} = 1.05$$`]]],
      ['EV/EBITDA from fundamentals', 'Tax 25%, depreciation 20%, investment 25%, working capital 3% of EBITDA, WACC 8%, g = 3%. And if investment is 35%?', [
        ['First', T`$$\frac{0.75 + 0.05 - 0.25 - 0.03}{0.05} = 10.4$$`],
        ['Second', T`$$\frac{0.42}{0.05} = 8.4$$ Ten points of investment: two units of multiple.`]]],
      ['From the multiple to a share', 'EBITDA 150, multiple 12, debt 400, cash 50, 100 shares.', [
        ['EV', T`$$12\cdot 150 = 1800$$`],
        ['Equity', T`$$1800 - 400 + 50 = 1450$$`],
        ['A share', T`$$14.50$$`]]],
      ['Time base', 'Last year’s EPS 4.8; first quarter this year 1.4, last year 1.1. Expected EPS this year 5, next year 6; four months are left of the year. Price 60.', [
        ['LTM', T`$$4.8 + 1.4 - 1.1 = 5.1,\qquad\frac{60}{5.1} = 11.8$$`],
        ['NTM', T`$$\frac{4}{12}\cdot 5 + \frac{8}{12}\cdot 6 = 5.667,\qquad\frac{60}{5.667} = 10.6$$`]]],
      ['Median or average', 'P/E of peers: 11, 12, 13, 14, 38. EPS 3.', [
        ['Median', T`$$13\cdot 3 = 39$$`],
        ['Average', T`$$17.6\cdot 3 = 52.8$$ A single company would raise the estimate by 35%.`]]],
      ['Growth and PEG', 'Company A: P/E 18, growth 12%. Company B: P/E 25, growth 20%.', [
        ['PEG', T`$$\frac{18}{12} = 1.50,\qquad\frac{25}{20} = 1.25$$`],
        ['Conclusion', 'B is cheaper on this measure. But PEG does not see that B may be riskier, nor how long the growth lasts.']]],
    ],
    mcq: [
      ['Suitable denominator for EV:', ['EPS', 'EBITDA', 'Book value per share'], 1, 'It belongs to every provider of capital.'],
      ['Payout 50%, r = 10%, g = 5%. Forward P/E:', ['5', '10', '20'], 1, '0.5/0.05.'],
      ['Better in a skewed peer group:', ['median', 'maximum', 'average'], 0, 'Insensitive to outliers.'],
      ['ROE = r. The justified P/B:', ['0', '1', 'depends on growth'], 1, '(r − g)/(r − g).'],
      ['ROE 8%, r = 10%, g = 3%. P/B:', ['0.71', '0.80', '1.40'], 0, '0.05/0.07.'],
      ['The P/E of a cyclical company at the peak of earnings:', ['low', 'high', 'unchanged'], 0, 'Molodovsky effect.'],
      ['FY₁ EPS 3, FY₂ EPS 3.6, six months left. NTM:', ['3.0', '3.3', '3.6'], 1, 'Half and half.'],
      ['Main weakness of EV/EBITDA:', ['it depends on leverage a lot', 'it ignores investment needs', 'it is always negative'], 1, 'Machines must be replaced.'],
      ['Companies with very different leverage are best compared by:', ['P/E', 'EV/EBITDA', 'dividend yield'], 1, 'EV is before financing.'],
      ['The whole industry is overpriced. The method of comparables:', ['shows this', 'does not show this', 'gives a negative value'], 1, 'It is only relative.'],
      ['Trailing P/E is 15, expected growth of earnings 25%. Forward P/E:', ['12', '15', '18.75'], 0, '15/1.25.'],
      ['The higher the required return, the justified P/E is:', ['higher', 'lower', 'unchanged'], 1, 'The denominator grows.'],
    ],
    sum: {
      formulas: [['justified P/E', T`$\dfrac{1 - b}{r - g}$`, 'forward; trailing: times (1 + g)'], ['justified P/B', T`$\dfrac{ROE - g}{r - g}$`, 'constant growth'], ['justified P/S', T`$m\cdot\dfrac{(1 - b)(1 + g)}{r - g}$`, 'constant margin'], ['justified EV/EBITDA', T`$\dfrac{(1 - t) + td - c - w}{WACC - g}$`, 'parts of EBITDA'], ['next twelve months', T`$\dfrac{m_1}{12}FY_1 + \dfrac{12 - m_1}{12}FY_2$`, 'm₁: months left']],
      mistakes: [['Price divided by EBITDA.', 'EV/EBITDA.'], ['Low P/E at the peak of the cycle = cheap.', 'Use normalized earnings.'], ['Average of a skewed group.', 'Median.'], ['Net debt forgotten after an EV multiple.', 'It must be deducted.']],
      terms: [['justified multiple', 'multiple that follows from fundamentals'], ['peer group', 'comparable companies'], ['sum of the parts', 'valuing each line separately'], ['normalized EPS', 'average earnings over the cycle'], ['outlier', 'value far away from the others'], ['PEG', 'P/E divided by growth in percent']],
      goals: [['Valuation with multiples', '<a href="#mu-just">Part 1</a>, <a href="#mu-pair">Part 2</a>, T2–T3, P1–P3'], ['Peer groups', '<a href="#mu-peer">Part 3</a>, T1, T5, P5–P6'], ['Time base, normalization', '<a href="#mu-time">Part 4</a>, T4, P4']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. Its 2026 counterpart: <a href="#/cfa1eq/valuation">Equity Valuation: Concepts and Basic Tools</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { P0: ['Price today', ''], E1: ['Expected earnings per share next year', ''], b: ['Retained part of earnings', ''], r: ['Required return', ''], g: ['Growth rate', ''], B0: ['Book value per share today', ''], roe: ['Return on equity', ''], S0: ['Revenue per share', 'Of the last year.'], m: ['Net margin', 'Net income divided by revenue.'], EV: ['Enterprise value', ''], eb: ['EBITDA', 'Expected for the next year.'], t: ['Tax rate', ''], d: ['Depreciation / EBITDA', ''], c: ['Investment / EBITDA', ''], w: ['Increase of working capital / EBITDA', ''], wacc: ['Weighted average cost of capital', ''], ltm: ['Last twelve months', ''], ntm: ['Next twelve months', ''], fy: ['Forecast of a financial year', ''], m1: ['Months left of the current year', ''] },
    symbols: [['P_0', 'P0'], ['E_1', 'E1'], ['B_0', 'B0'], ['S_0', 'S0'], [/(?<![A-Za-z\\])EV_0/, 'EV'], [/(?<![A-Za-z\\])EBITDA_1/, 'eb'], [/(?<![A-Za-z\\])WACC/, 'wacc'], [/(?<![A-Za-z\\])LTM/, 'ltm'], [/(?<![A-Za-z\\])NTM/, 'ntm'], [/(?<![A-Za-z\\])FY_[12]/, 'fy'], ['m_1', 'm1'], [/(?<![A-Za-z\\])ROE/, 'roe']],
    terms: [['leveraged buyout', 'Buying a company mostly with borrowed money.'], ['one-off item', 'Income or cost that will not be repeated.'], ['net margin', 'Net income divided by revenue.'], ['cyclical', 'Moving strongly together with the business cycle.'], ['refinancing', 'Replacing maturing debt with new debt.'], ['net debt', 'Debt minus cash.']],
  });
})();
