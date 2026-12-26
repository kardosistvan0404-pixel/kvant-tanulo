/* CFA Level I 2027 · Equities · Module 6: Discounted Cash Flow and Growth Models
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, P, PP, FP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizPv(root) {
    const f = frame(root, 'Is growth always good?', 'Next year’s earnings are 5 per share, the required return is 10%. The company retains a part of its earnings, and invests it at the given return on equity.');
    const b = slider(f.ctr, { label: 'Retained part', min: 0, max: 0.75, step: 0.05, value: 0.6, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Return on equity (ROE)', min: 0.02, max: 0.13, step: 0.005, value: 0.12, format: p1 }, upd);
    function upd() {
      const V = (x, q) => 5 * (1 - x) / (0.1 - x * q), v = V(b.value, e.value), g = b.value * e.value, G = linspace(0, 0.75, 80), top = Math.min(400, Math.max(100, ...G.map(x => V(x, e.value))) * 1.08);
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, 0.75], label: 'Retained part of earnings', format: p0 }, y: { domain: [0, top], label: 'Value of the share', format: n0 }, legend: [{ label: `ROE = ${p1(e.value)}`, color: C1 }, { label: 'ROE = 10% = required return', color: C4 }], series: [{ type: 'hline', value: 50, color: C4 }, { type: 'line', data: G.map(x => [x, V(x, e.value)]).filter(z => z[1] <= top), color: C1, width: 3 }, { type: 'points', data: [[b.value, Math.min(top, v)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Growth: <b>${p1(g)}</b></span><span>Value: <b>${n1(v)}</b></span><span>Value of growth opportunities: <b>${(v < 50 ? '−' : '') + n1(Math.abs(v - 50))}</b></span>`;
      explain(f.calc, [
        ['New earnings come from new capital, that is from what was retained:', T`g = b\cdot ROE = ${F(b.value, 2)}\cdot ${P(e.value, 1)} = ${P(g, 2)}`],
        ['Next dividend and value:', T`D_1 = 5\cdot ${F(1 - b.value, 2)} = ${F(5 * (1 - b.value), 2)},\qquad V = \frac{${F(5 * (1 - b.value), 2)}}{10\% - ${P(g, 2)}} = ${F(v, 1)}`],
        ['Value without growth, if everything were paid out:', T`\frac{5}{0.10} = 50,\qquad PVGO = ${F(v, 1)} - 50 = ${F(v - 50, 1)}`],
        [e.value > 0.1001 ? 'The company invests at a better rate than its owners could elsewhere, so growth creates value.' : e.value < 0.0999 ? 'The company grows, and destroys value meanwhile: the owners would do better with the dividend.' : 'ROE equals the required return: growth is neither good nor bad.', null],
      ]);
    }
    upd();
  }

  function vizFlow(root) {
    const f = frame(root, 'From profit to free cash flow', 'Net income 80, interest 20, tax 25%, depreciation 30, increase of working capital 10. The company decides on investment and borrowing.');
    const c = slider(f.ctr, { label: 'Capital expenditure', min: 0, max: 120, step: 5, value: 45, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Net borrowing', min: -60, max: 80, step: 5, value: 15, format: n0 }, upd);
    function upd() {
      const at = 15, fcff = 80 + at + 30 - c.value - 10, fcfe = fcff - at + w.value;
      const rows = [['Net income', 80], ['After-tax interest', at], ['Depreciation', 30], ['Capital expenditure', -c.value], ['Working capital', -10], ['FCFF', fcff, 1], ['After-tax interest', -at], ['Net borrowing', w.value], ['FCFE', fcfe, 1]], lo = -90, k = 100 / 230; let run = 0;
      f.plot.innerHTML = bars(rows.map(([l, v, s]) => { const a = s ? 0 : run, z = s ? v : run + v; run = z; const x = Math.min(a, z), y = Math.max(a, z); return { label: l, off: (x - lo) * k, w: (y - x) * k, color: s ? C1 : v >= 0 ? C3 : C2, text: (v < 0 ? '−' : s ? '' : '+') + n0(Math.abs(v)) }; }));
      f.out.innerHTML = `<span>FCFF, for everyone: <b>${n0(fcff)}</b></span><span>FCFE, for shareholders: <b>${n0(fcfe)}</b></span>`;
      explain(f.calc, [
        ['Interest after tax: the tax office pays a part of it:', T`20\cdot(1 - 0.25) = 15`],
        ['Cash flow available to all providers of capital:', T`FCFF = 80 + 15 + 30 - ${c.value} - 10 = ${F(fcff, 0)}`],
        ['The lenders take their interest, and give new loans:', T`FCFE = ${F(fcff, 0)} - 15 ${w.value < 0 ? '-' : '+'} ${Math.abs(w.value)} = ${F(fcfe, 0)}`],
        ['Notice: borrowing changes FCFE, but not FCFF. The value of the business does not depend on who finances it, at least not in this first approximation.', null],
      ]);
    }
    upd();
  }

  function vizRi(root) {
    const f = frame(root, 'How long does the advantage last?', 'Book value is 25 per share, ROE is 18%, the required return is 10%, and 40% of earnings are paid out. The excess return melts away under competition. How much of it remains each year?');
    const w = slider(f.ctr, { label: 'Part of the excess surviving a year', min: 0, max: 0.95, step: 0.05, value: 0.6, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'ROE this year', min: 0.04, max: 0.3, step: 0.01, value: 0.18, format: p0 }, upd);
    function upd() {
      const r = 0.1; let B = 25, x = q.value - r, s = 0; const R = []; for (let t = 1; t <= 60; t++) { const ri = x * B; s += ri / (1 + r) ** t; if (t <= 12) R.push([t, ri]); B *= 1 + 0.6 * (r + x); x *= w.value; }
      const V = 25 + s, M = Math.max(0.5, ...R.map(z => Math.abs(z[1])));
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0.4, 12.6], label: 'Year', format: n0, ticks: R.map(z => z[0]) }, y: { domain: [q.value < r ? -M * 1.1 : 0, q.value < r ? M * 0.15 : M * 1.1], label: 'Residual income per share', format: KT.tools.an }, series: [{ type: 'hline', value: 0, color: MUTED }, ...R.map(z => ({ type: 'segment', from: [z[0], 0], to: z, color: z[1] >= 0 ? C1 : C2, width: 18 }))] });
      f.out.innerHTML = `<span>Value: <b>${n2(V)}</b></span><span>P/B: <b>${n2(V / 25)}</b></span><span>Part explained by the present book value: <b>${p0(25 / V)}</b></span>`;
      explain(f.calc, [
        ['Residual income of the first year: earnings above the cost of equity:', T`25\cdot(${P(q.value, 0)} - 10\%) = ${F(25 * (q.value - r), 3)}`],
        ['Excess return in the following years:', T`${P(q.value - r, 1)}\cdot ${F(w.value, 2)} = ${P((q.value - r) * w.value, 2)},\ \dots`],
        ['Value: book value plus the present value of the residual incomes:', T`25 ${s < 0 ? '-' : '+'} ${F(Math.abs(s), 2)} = ${F(V, 2)}`],
        ['A value of 0 means that competition eliminates the advantage at once, while 0.95 means a strong moat. The P/B ratio is nothing else than the length of the advantage translated into numbers.', null],
      ]);
    }
    upd();
  }

  function vizHeat(root) {
    const f = frame(root, 'Two numbers that decide everything', 'The company pays dividends of 3 next year. Five years of faster growth, then a constant rate. Look at how the result changes if we move the required return and the long-term growth by one point.');
    const r = slider(f.ctr, { label: 'Required return', min: 0.075, max: 0.13, step: 0.005, value: 0.09, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Long-term growth', min: 0, max: 0.045, step: 0.005, value: 0.03, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Growth in the first five years', min: 0, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const V = (R, G) => { let s = 0, D = 3; for (let t = 1; t <= 5; t++) { s += D / (1 + R) ** t; D *= 1 + (t < 5 ? h.value : G); } const tv = D / (R - G) / (1 + R) ** 5; return [s + tv, tv]; };
    function upd() {
      const [v, tv] = V(r.value, g.value), Rs = [-0.01, 0, 0.01].map(x => r.value + x), Gs = [-0.01, 0, 0.01].map(x => g.value + x);
      f.plot.innerHTML = table(['Required return \\ growth', ...Gs.map(x => p1(x))], Rs.map(R => [p1(R), ...Gs.map(G => { const x = V(R, G)[0], d = x / v - 1; return `<span style="display:inline-block;min-width:4.2em;padding:2px 8px;border-radius:6px;background:color-mix(in srgb, ${d >= 0 ? C3 : C2} ${Math.round(Math.min(45, Math.abs(d) * 90))}%, transparent)">${n1(x)}</span>`; })])) + bars([{ label: 'First five years', w: 100 * (v - tv) / v, color: C1, text: p0(1 - tv / v) }, { label: 'Terminal value', w: 100 * tv / v, color: C4, text: p0(tv / v) }]);
      const a = V(Rs[2], Gs[0])[0], z = V(Rs[0], Gs[2])[0];
      f.out.innerHTML = `<span>Value: <b>${n1(v)}</b></span><span>Within the table: from <b>${n1(a)}</b> to <b>${n1(z)}</b></span>`;
      const D5 = 3 * (1 + h.value) ** 4;
      explain(f.calc, [
        ['Dividend of year 5 and year 6:', T`3\cdot ${F(1 + h.value, 2)}^4 = ${F(D5, 3)},\qquad ${F(D5, 3)}\cdot ${F(1 + g.value, 3)} = ${F(D5 * (1 + g.value), 3)}`],
        ['Terminal value at the end of year 5, and today:', T`\frac{${F(D5 * (1 + g.value), 3)}}{${F(r.value, 3)} - ${F(g.value, 3)}} = ${F(tv * (1 + r.value) ** 5, 1)},\qquad\frac{${F(tv * (1 + r.value) ** 5, 1)}}{${F(1 + r.value, 3)}^5} = ${F(tv, 1)}`],
        ['With the present value of the first five dividends:', T`${F(v - tv, 1)} + ${F(tv, 1)} = ${F(v, 1)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq27/dcf',
    kicker: 'CFA Level I 2027 · Equities · Module 6',
    title: 'Discounted Cash Flow and Growth Models',
    lead: 'A share has no maturity date, and its payments are not written on it. Yet it can be valued: we only have to answer how much money it will bring, from when, and how fast this will grow. In this module we go through the family of present value models from the simple dividend to residual income, and see why two small numbers decide almost everything.',
    tex: T`V_0 = \sum_{t=1}^{n}\frac{\htmlClass{c-beta}{D_t}}{(1 + r)^t} + \frac{\htmlClass{c-prem}{D_{n+1}/(r - g)}}{(1 + r)^n}`,
    legend: [['c-beta', 'the years we forecast'], ['c-prem', 'everything after that']],
    story: [
      ['dc-ddm', '<path d="M8 54 H112" stroke="currentColor" stroke-width="3"/><g stroke="currentColor" stroke-width="5"><path d="M20 54 V44"/><path d="M36 54 V40"/><path d="M52 54 V36"/></g><path d="M68 54 V30 L112 8 V54 Z" fill="var(--hero-accent)"/>', 'Dividends', 'One stage or several'],
      ['dc-grow', '<path d="M60 56 V26" stroke="currentColor" stroke-width="4"/><path d="M60 36 C40 36 34 24 34 12 C52 12 60 22 60 36" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 30 C80 30 88 18 88 6 C70 6 60 16 60 30" fill="var(--hero-accent)"/>', 'Growth', 'When does it create value?'],
      ['dc-fcf', '<path d="M10 14 H50 V30 H70 V14 H110 M10 46 H50 V38 H70 V46 H110" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 30 H98 M92 24 L99 30 L92 36" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'Free cash flow', 'For the firm, for the owner'],
      ['dc-ri', '<rect x="20" y="30" width="34" height="26" fill="none" stroke="currentColor" stroke-width="3"/><rect x="62" y="34" width="10" height="22" fill="var(--hero-accent)"/><rect x="76" y="42" width="10" height="14" fill="var(--hero-accent)"/><rect x="90" y="48" width="10" height="8" fill="var(--hero-accent)"/>', 'Residual income', 'Book value plus advantage'],
    ],
    secs: [
      ['dc-theory', 'Theory', 'Theory: a share is worth what it will pay', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Dividend discount model (DDM)</b><p>Value = present value of all future dividends.</p></div>
<div><b>Free cash flow to the firm (FCFF)</b><p>Money available to all providers of capital.</p></div>
<div><b>Free cash flow to equity (FCFE)</b><p>What could be paid out to the owners.</p></div>
<div><b>WACC</b><p>Weighted average cost of capital.</p></div>
<div><b>Terminal value</b><p>Value of all the money after the forecast period, at the end of the period.</p></div>
<div><b>Sustainable growth</b><p>Growth from retained earnings, without new shares.</p></div>
<div><b>PVGO</b><p>Present value of growth opportunities.</p></div>
<div><b>Residual income</b><p>Earnings above the cost of equity.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1930s a Harvard student, <b>John Burr Williams</b>, asked why the 1929 bubble had been possible, and wrote his doctoral thesis on this. His answer: people bought hope, and not payments. He illustrated his rule with a rhyme: a cow for her milk, a hen for her eggs, and a stock for her dividends. <b>Myron Gordon</b> turned it into a short formula in the 1950s. The method was used for a much older purpose too: English landlords had discounted the rent of their land in the same way since the 17th century. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: whoever sells in a year also lives on dividends</h3>
<p>$V_0 = \frac{D_1 + P_1}{1 + r}$. But what does $P_1$ depend on? On $D_2$ and $P_2$. If we go on substituting, the selling price disappears, and only dividends remain. The long-term payments matter also to those who buy for a short time, because this is what their buyer pays for.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. $r \gt g$, and $g$ cannot be permanently higher than the nominal growth of the economy.</b> Otherwise the company would become larger than the economy.</p>
<p><b>2. Growth needs investment.</b> High growth with zero net investment is a contradiction.</p>
<p><b>3. The base year is typical.</b> If it contains a one-off item, every later year is distorted.</p>
<p><b>4. For residual income: every change of value goes through earnings</b> (clean surplus accounting). Otherwise book value goes its own way.</p>
</div>`],
      ['dc-ddm', 'Dividends', 'Dividend models: one stage, several stages', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Constant growth</span>$$V_0 = \frac{D_1}{r - g}$$</div>
<div class="fcard"><span class="flabel">Several stages</span>$$\footnotesize V_0 = \sum_{t=1}^{n}\frac{D_t}{(1+r)^t} + \frac{D_{n+1}/(r - g_L)}{(1 + r)^n}$$</div>
<div class="fcard"><span class="flabel">H-model: growth slows evenly</span>$$\footnotesize V_0 = \frac{D_0(1 + g_L) + D_0H(g_S - g_L)}{r - g_L}$$</div>
<div class="fcard"><span class="flabel">Preference share</span>$$V_0 = \frac{D_p}{r_p}$$</div>
</div>
<p>$g_S$ is the short-term, $g_L$ the long-term growth, $H$ is <b>half</b> of the length of the slowdown. A preference share with a maturity is valued like a bond.</p>
<deal line>
<div class="box warn"><p>The most frequent calculation mistake: the terminal value contains $D_{n+1}$, but it refers to the <b>end of year n</b>, so it must be discounted by <b>n</b> years, and not by n + 1.</p></div>
<viz heat>`],
      ['dc-grow', 'Growth', 'When does growth create value?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Sustainable growth</span>$$g = b\cdot ROE$$</div>
<div class="fcard"><span class="flabel">Value in two parts</span>$$V_0 = \frac{E_1}{r} + PVGO$$</div>
</div>
<p>$b$ is the retained part of earnings. New earnings come from new capital, and the new capital is the retained profit.</p>
<viz pv>
<div class="box key"><p>Growth creates value only if <b>ROE &gt; r</b>. If they are equal, growth does not matter, and if ROE is lower, every retained euro is worth less than one euro.</p></div>`],
      ['dc-fcf', 'Free cash flow', 'Free cash flow models', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">For the whole firm</span>$$\footnotesize\begin{aligned}FCFF &= EBIT(1 - t) + Dep\\ &\quad - Capex - \Delta WC\end{aligned}$$</div>
<div class="fcard"><span class="flabel">For the owners</span>$$\footnotesize\begin{aligned}FCFE &= FCFF - Int(1 - t)\\ &\quad + NB\end{aligned}$$</div>
</div>
<p>$Dep$ is depreciation, $Capex$ investment, $\Delta WC$ the increase of working capital, $Int$ interest, $NB$ net borrowing, $t$ the tax rate.</p>
<viz flow>
<table class="t"><tr><th></th><th>FCFF</th><th>FCFE</th></tr>
<tr><td>Discount rate</td><td>WACC</td><td>cost of equity</td></tr>
<tr><td>Result</td><td>value of the firm; net debt has to be deducted</td><td>value of the equity directly</td></tr>
<tr><td>Best if</td><td>leverage changes, or FCFE is negative</td><td>leverage is stable</td></tr></table>
<p>Interest is not deducted from FCFF, because the WACC already contains the cost of debt. If we mixed them, we would count it twice.</p>`],
      ['dc-ri', 'Residual income', 'Residual income: when the cash is not visible yet', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Residual income</span>$$RI_t = E_t - r_e B_{t-1}$$</div>
<div class="fcard"><span class="flabel">Value</span>$$V_0 = B_0 + \sum\frac{RI_t}{(1 + r_e)^t}$$</div>
</div>
<p>A company that earns 8% on its equity while its owners expect 10% is profitable according to accountants, but destroys value according to its owners. The model starts from <b>today’s</b> book value, so it depends less on the distant future than the others.</p>
<viz ri>`],
      ['dc-prac', 'In practice', 'How is it done in practice? Valuing a water company', T`
<ol class="steps">
<li><b>Which model?</b><span class="who">analyst</span><p>Regulated prices, stable dividend, payout of 65% for ten years: dividend model.</p></li>
<li><b>Base</b><p>Last dividend 2.00. It contains no one-off item.</p></li>
<li><b>Growth</b><p>Large pipe replacement for three years with 10% growth, then 3%: inflation plus a little.</p></li>
<li><b>Required return</b><p>9%: risk-free 3.5%, plus the premium with a beta of 0.9, and a little for the small size.</p></li>
<li><b>Result</b><p>41.40; 85% of it is the terminal value.</p></li>
<li><b>Sobriety test</b><span class="who">head of research</span><p>“What does the present price of 36 assume?” With the same model: long-term growth of about 2%. “So we only have to decide whether 2% is too pessimistic for a water company.”</p></li>
<li><b>Into the report</b><p>A range of 36 to 48, with the table of sensitivity on the first page.</p></li>
</ol>`],
    ],
    deals: {
      line: { type: 'cf', n: 4, ticks: ['today', 'year 1', 'year 2', 'year 3', 'year 4'], rowH: 86, left: 170, right: 60, aria: 'Payments of the two-stage model', rows: [{ name: 'Dividends', sub: '10% growth, then 3%', flows: [{ t: 1, v: 22, text: '2.20', color: 'c1' }, { t: 2, v: 24.2, text: '2.42', color: 'c1' }, { t: 3, v: 26.6, text: '2.66', color: 'c1' }, { t: 4, v: 27.4, text: '2.74 …', color: 'c4' }] }, { name: 'Terminal value', sub: 'everything from year 4', flows: [{ t: 3, v: 80, text: '2.74/0.06 = 45.70', color: 'c4' }] }, { name: 'Value today', sub: '6.11 + 35.29', flows: [{ t: 0, v: 70, text: '41.40', color: 'c3' }] }], caption: 'The terminal value is calculated from the dividend of year 4, but it stands at the end of year 3.' },
    },
    viz: { heat: vizHeat, pv: vizPv, flow: vizFlow, ri: vizRi },
    qa: [
      ['How can we value a company that pays no dividend?', 'The right of the shareholder is to the cash-generating ability of the company, not only to dividends already declared. So we discount FCFE or FCFF, which measures how much could be paid out. If even this is negative, a multi-stage model is needed, in which the company matures later, or a multiple applied to a future year. The dividend model is true here as well, only the date of the first dividend is uncertain.', ['capacity to pay', 'FCFE, FCFF', 'multi-stage']],
      ['When does growth increase the value of a share?', 'When the return on reinvested capital exceeds the required return. Then every retained euro is worth more than one euro, PVGO is positive. If ROE equals the required return, the value is independent of the payout. If it is lower, growth destroys value, and a higher dividend would increase the share price.', ['ROE > r', 'PVGO', 'ROE < r: pay out']],
      ['Why does FCFF belong with WACC, and FCFE with the cost of equity?', 'The cash flow and the discount rate must refer to the same people. FCFF belongs to lenders and shareholders together, so it is discounted with their average cost, and gives the value of the firm. FCFE is what is left for shareholders, therefore their own required return is needed, and it gives the value of equity directly.', ['same claimants', 'firm value vs equity value', 'no double counting']],
      ['What is the advantage of the residual income model?', 'It starts from the present book value, so most of the value is known today, and depends less on the terminal value. It can also be used if the company pays no dividends and its free cash flow is negative because of large investments. Its weakness is accounting: if items bypass earnings, or book value is unreliable, it has to be corrected.', ['book value today', 'negative cash flow', 'clean surplus']],
      ['Why must long-term growth not be higher than the growth of the economy?', 'A company growing faster than the economy forever would become larger than the economy itself, which is impossible. In addition, the closer g is to r, the more explosively the value grows, so a careless half point may double the result. Long-term growth is usually chosen between inflation and nominal GDP growth.', ['logical impossibility', 'sensitivity', 'inflation to nominal GDP']],
    ],
    probs: [
      ['Two stages', 'Last dividend 2, 10% growth for three years, then 3%. Required return 9%. Value? What if growth were 4% from the start?', [
        ['Dividends', T`$$2.20,\quad 2.42,\quad 2.662$$ Present values: 2.018 + 2.037 + 2.056 = 6.11`],
        ['Terminal value', T`$$\frac{2.662\cdot 1.03}{0.06} = 45.70,\qquad\frac{45.70}{1.09^3} = 35.29$$`],
        ['Value', T`$$41.40$$`],
        ['Constant 4%', T`$$\frac{2\cdot 1.04}{0.09 - 0.04} = 41.60$$ Hardly different: the short sprint is worth as much as one more point forever.`]]],
      ['FCFF and FCFE', 'Net income 80, interest 20, tax 25%, depreciation 30, capex 45, ΔWC 10, net borrowing 15. FCFF, FCFE? What are the values, if next year’s cash flow is also 70, growth 4%, cost of equity 10%, WACC 8%?', [
        ['EBIT', T`$$\frac{80}{0.75} + 20 = 126.67$$`],
        ['FCFF', T`$$95 + 30 - 45 - 10 = 70$$`],
        ['FCFE', T`$$70 - 15 + 15 = 70$$ Equal by coincidence: new loans cover exactly the after-tax interest.`],
        ['Values', T`$$\text{equity: }\frac{70}{0.06} = 1166.7,\qquad\text{firm: }\frac{70}{0.04} = 1750$$ The difference, 583, is the debt.`]]],
      ['Residual income', 'Book value 25, ROE 12%, required return 10%, payout 40%; after three years the excess return disappears. Value?', [
        ['First year', T`$$25\cdot 2\% = 0.500,\qquad B_1 = 25 + 3\cdot 0.6 = 26.80$$`],
        ['Second and third', T`$$26.80\cdot 2\% = 0.536,\qquad 28.73\cdot 2\% = 0.575$$`],
        ['Value', T`$$25 + 0.455 + 0.443 + 0.432 = 26.33$$`]]],
      ['Value of growth', 'E₁ = 5, D₁ = 2, r = 10%, ROE = 12%. Value, PVGO? And if ROE is only 10%?', [
        ['Growth', T`$$0.6\cdot 12\% = 7.2\%$$`],
        ['Value', T`$$\frac{2}{0.10 - 0.072} = 71.4,\qquad PVGO = 71.4 - 50 = 21.4$$`],
        ['ROE = 10%', T`$$g = 6\%,\quad V = \frac{2}{0.04} = 50,\quad PVGO = 0$$`]]],
      ['H-model and preference share', 'a) D₀ = 2, growth slows from 10% to 4% in 6 years, r = 9%. b) Preference share: dividend 6, face value 100, 5 years, r = 7%.', [
        ['H-model', T`$$\frac{2\cdot 1.04 + 2\cdot 3\cdot 0.06}{0.05} = \frac{2.44}{0.05} = 48.8$$`],
        ['Preference share', T`$$6\cdot\frac{1 - 1.07^{-5}}{0.07} + \frac{100}{1.07^5} = 24.60 + 71.30 = 95.90$$`]]],
      ['What does the price assume?', 'Price 50, last dividend 2, required return 9%. What constant growth is priced in?', [
        ['Equation', T`$$50 = \frac{2(1 + g)}{0.09 - g}$$`],
        ['Solution', T`$$g = \frac{50\cdot 0.09 - 2}{50 + 2} = \frac{2.5}{52} = 4.81\%$$`]]],
    ],
    mcq: [
      ['Discount rate of FCFF:', ['risk-free rate', 'cost of equity', 'WACC'], 2, 'It belongs to every provider of capital.'],
      ['D₁ = 3, r = 10%, g = 4%:', ['30', '50', '75'], 1, '3/0.06.'],
      ['ROE = r. A higher retained part makes the value:', ['higher', 'unchanged', 'lower'], 1, 'PVGO = 0.'],
      ['ROE 15%, payout 40%. Sustainable growth:', ['6%', '9%', '15%'], 1, '0.6 · 15%.'],
      ['The terminal value contains D₆. It is discounted by:', ['5 years', '6 years', '7 years'], 0, 'It stands at the end of year 5.'],
      ['FCFF is discounted with the higher cost of equity instead of WACC. The value of the firm:', ['is overestimated', 'is underestimated', 'does not change'], 1, 'Too high a rate.'],
      ['FCFF 120, after-tax interest 20, net repayment of debt 30. FCFE:', ['70', '110', '130'], 0, '120 − 20 − 30.'],
      ['Residual income is zero if:', ['ROE = required return', 'net income is zero', 'the dividend is zero'], 0, 'Earnings exactly cover the cost of equity.'],
      ['Preference dividend 5, required return 8%, no maturity:', ['40.0', '62.5', '160'], 1, '5/0.08.'],
      ['In the H-model growth slows for 8 years. H:', ['4', '8', '16'], 0, 'Half of it.'],
      ['Which model needs the constant growth assumption r > g?', ['Constant growth DDM', 'Asset-based', 'Neither'], 0, 'Otherwise there is no finite value.'],
      ['The company takes out a new loan. Its effect on FCFF:', ['increases', 'none', 'decreases'], 1, 'Only FCFE changes.'],
    ],
    sum: {
      formulas: [['constant growth', T`$\dfrac{D_1}{r - g}$`, 'r > g, next dividend'], ['growth slowing evenly', T`$\dfrac{D_0(1 + g_L) + D_0H(g_S - g_L)}{r - g_L}$`, 'H: half of the period'], ['growth without new shares', T`$b\cdot ROE$`, 'constant ROE'], ['cash for all providers', T`$EBIT(1-t) + Dep - Capex - \Delta WC$`, 'WACC'], ['cash for owners', T`$FCFF - Int(1-t) + NB$`, 'cost of equity'], ['value from the book', T`$B_0 + \sum\dfrac{RI_t}{(1 + r_e)^t}$`, 'clean surplus']],
      mistakes: [['Discounting the terminal value by n + 1 years.', 'By n years.'], ['Using D₀ in place of D₁.', 'Multiply it by (1 + g).'], ['FCFF with the cost of equity.', 'WACC is needed.'], ['High growth without investment.', 'Growth has a price.']],
      terms: [['payout ratio', 'paid part of earnings'], ['terminal value', 'value after the forecast period'], ['free cash flow', 'money that can be distributed'], ['residual income', 'earnings above the cost of equity'], ['WACC', 'average cost of all capital'], ['clean surplus', 'every change of value goes through earnings']],
      goals: [['Present value models', '<a href="#dc-ddm">Part 1</a>, <a href="#dc-fcf">Part 3</a>, <a href="#dc-ri">Part 4</a>, T1, T3–T4, P2–P3'], ['Constant growth and multi-stage models', '<a href="#dc-ddm">Part 1</a>, <a href="#dc-grow">Part 2</a>, T2, P1, P4–P6'], ['Preference shares', '<a href="#dc-ddm">Part 1</a>, P5'], ['Limits', '<a href="#dc-theory">Theory</a>, T5']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>, with more models than before. Its 2026 counterpart: <a href="#/cfa1eq/valuation">Equity Valuation: Concepts and Basic Tools</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { V: ['Value today', ''], D: ['Dividend', 'At the given time.'], r: ['Required return', ''], g: ['Growth rate', ''], gL: ['Long-term growth', ''], gS: ['Short-term growth', ''], H: ['Half of the slowdown period', 'In years.'], b: ['Retained part of earnings', '1 minus the payout ratio.'], roe: ['Return on equity', ''], E: ['Earnings per share', ''], pvgo: ['Present value of growth opportunities', ''], ff: ['Free cash flow to the firm', ''], fe: ['Free cash flow to equity', ''], ebit: ['Operating profit', 'Before interest and tax.'], t: ['Tax rate', ''], dep: ['Depreciation', 'A cost without payment, therefore it is added back.'], cx: ['Capital expenditure', ''], wc: ['Increase of working capital', ''], int: ['Interest', ''], nb: ['Net borrowing', 'New loans minus repayments.'], ri: ['Residual income', ''], re: ['Cost of equity', ''], B: ['Book value of equity per share', ''], Dp: ['Preference dividend', ''], rp: ['Required return of the preference share', ''] },
    symbols: [[/(?<![A-Za-z\\])PVGO/, 'pvgo'], [/(?<![A-Za-z\\])FCFF/, 'ff'], [/(?<![A-Za-z\\])FCFE/, 'fe'], [/(?<![A-Za-z\\])EBIT/, 'ebit'], [/(?<![A-Za-z\\])Dep/, 'dep'], [/(?<![A-Za-z\\])Capex/, 'cx'], [/\\Delta WC/, 'wc'], [/(?<![A-Za-z\\])Int(?=\()/, 'int'], [/(?<![A-Za-z\\])NB/, 'nb'], [/(?<![A-Za-z\\])ROE/, 'roe'], [/RI_t/, 'ri'], ['g_L', 'gL'], ['g_S', 'gS'], ['r_e', 're'], ['r_p', 'rp'], ['D_p', 'Dp'], [/(?<![A-Za-z\\])D_(\{n\+1\}|[t01])/, 'D'], [/(?<![A-Za-z\\])E_[t1]/, 'E'], [/(?<![A-Za-z\\])B_(\{t-1\}|0)/, 'B'], ['V_0', 'V'], ['H', 'H']],
    terms: [['moat', 'A lasting advantage that protects high returns from competitors.'], ['working capital', 'Receivables and inventory minus payables: money tied up in operation.'], ['nominal GDP', 'Output of the economy at current prices, including inflation.'], ['payout', 'The part of earnings paid as dividend.'], ['one-off item', 'Income or cost that will not be repeated.'], ['net debt', 'Debt minus cash.']],
  });
})();
