/* CFA Level II · Equity Valuation · Residual Income Valuation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizRi(root) {
    const f = frame(root, 'Profit, yet not enough', 'Capital 1,000 million, of which part is debt at 5%, tax 25%. When do shareholders really earn?');
    const e = slider(f.ctr, { label: 'EBIT, million', min: 0, max: 250, step: 5, value: 120, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Debt, % of capital', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Cost of equity', min: 0.06, max: 0.18, step: 0.005, value: 0.12, format: p1 }, upd);
    function upd() {
      const D = 1000 * w.value, B = 1000 - D, ni = (e.value - 0.05 * D) * 0.75, ch = B * r.value, ri = ni - ch, wacc = w.value * 0.05 * 0.75 + (1 - w.value) * r.value, eva = e.value * 0.75 - wacc * 1000, z = x => Math.min(100, Math.abs(x) / 200 * 100);
      f.plot.innerHTML = bars([{ label: 'EBIT after tax', w: z(e.value * 0.75), color: MUTED, text: n1(e.value * 0.75) }, { label: 'Interest after tax', w: z(0.0375 * D), color: C2, text: n1(-0.0375 * D) }, { label: 'Net income', w: z(ni), color: ni < 0 ? C2 : C1, text: n1(ni) }, { label: 'Equity charge', w: z(ch), color: C4, text: n1(-ch) }, { label: 'Residual income', w: z(ri), color: ri < 0 ? C2 : C3, text: n1(ri) }]);
      f.out.innerHTML = `<span>ROE: <b>${p1(ni / B)}</b>, required <b>${p1(r.value)}</b></span><span>Residual income: <b>${n1(ri)}</b></span><span>EVA: <b>${n1(eva)}</b></span><span>${ni > 0 && ri < 0 ? '<b>Accounting profit, economic loss</b>' : ''}</span>`;
      explain(f.calc, [
        ['Net income:', T`(${e.value} - 5\%\cdot ${F(D, 0)})\cdot 0.75 = ${F(ni, 1)}`],
        ['Minus what shareholders expect for their money:', T`RI = ${F(ni, 1)} - ${P(r.value, 1)}\cdot ${F(B, 0)} = ${F(ri, 1)}`],
        ['The same with return on equity:', T`(${P(ni / B, 1)} - ${P(r.value, 1)})\cdot ${F(B, 0)} = ${F(ri, 1)}`],
        ['From the side of the whole company (EVA):', T`${F(e.value * 0.75, 1)} - ${P(wacc, 2)}\cdot 1000 = ${F(eva, 1)}`],
        ['With book weights in the WACC the two are equal. In practice EVA uses market weights and accounting adjustments, so they differ.', null],
      ]);
    }
    upd();
  }

  function vizSame(root) {
    const f = frame(root, 'Two roads to the same value', 'Book value per share 20, ROE for five years as set, then ROE equals the required return. Dividends or residual income?');
    const e = slider(f.ctr, { label: 'ROE in years 1–5', min: 0.02, max: 0.3, step: 0.01, value: 0.18, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Payout ratio', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.06, max: 0.16, step: 0.005, value: 0.1, format: p1 }, upd);
    function upd() {
      let B = 20, pvD = 0, pvR = 0; const R = [];
      for (let t = 1; t <= 5; t++) { const E = B * e.value, d = E * p.value, ri = E - r.value * B; pvD += d / (1 + r.value) ** t; pvR += ri / (1 + r.value) ** t; R.push([t, n2(B), n2(E), n2(d), n2(ri)]); B += E - d; }
      const tv = B / (1 + r.value) ** 5, V = pvD + tv, M = Math.max(V, 20, 1), z = x => x / M * 100;
      f.plot.innerHTML = table(['Year', 'Book value at start', 'Earnings', 'Dividend', 'Residual income'], R) + bars([{ label: 'Dividends, years 1–5', w: z(pvD), color: C1, text: n2(pvD) }, { label: 'Terminal value (= book value)', off: z(pvD), w: z(tv), color: C4, text: n2(tv) }, { label: 'Book value today', w: z(20), color: MUTED, text: '20.00' }, { label: 'Residual income, years 1–5', off: z(Math.min(20, 20 + pvR)), w: z(Math.abs(pvR)), color: pvR < 0 ? C2 : C3, text: n2(pvR) }]);
      f.out.innerHTML = `<span>By dividends: <b>${n2(V)}</b>, terminal value ${p0(tv / V)}</span><span>By residual income: <b>${n2(20 + pvR)}</b>, terminal value 0%</span>`;
      explain(f.calc, [
        ['Dividends:', T`${F(pvD, 2)} + \frac{${F(B, 2)}}{${F(1 + r.value, 3)}^5} = ${F(V, 2)}`],
        ['Residual income:', T`20 + ${F(pvR, 2)} = ${F(20 + pvR, 2)}`],
        ['The two are always equal if the assumptions are consistent. The difference is in when value is recognised: here at the beginning already.', null],
        ['Change the payout ratio too: if ROE is above the required return, retention is better.', null],
      ]);
    }
    upd();
  }

  function vizOne(root) {
    const f = frame(root, 'What does the market price say about ROE?', 'Book value per share 25. One-stage model.');
    const e = slider(f.ctr, { label: 'Long-run ROE', min: 0.04, max: 0.25, step: 0.005, value: 0.14, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Growth', min: 0, max: 0.06, step: 0.0025, value: 0.04, format: p2 }, upd);
    const p = slider(f.ctr, { label: 'Market price', min: 12, max: 90, step: 1, value: 36, format: n0 }, upd);
    function upd() {
      const r = 0.1, V = x => 25 + (e.value - r) * 25 / (r - x), v = V(g.value), den = p.value - 25, ig = den === 0 ? NaN : r - 25 * (e.value - r) / den, X = linspace(0, 0.085, 60);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 0.09], label: 'Growth', format: p0 }, y: { domain: [0, 100], label: 'Value', format: n0 }, legend: [{ label: 'value by the model', color: C1 }, { label: 'book value', color: MUTED }, { label: 'price', color: C4 }], series: [{ type: 'hline', value: 25, color: MUTED }, { type: 'hline', value: p.value, color: C4 }, { type: 'line', data: X.map(x => [x, V(x)]).filter(q => q[1] < 110 && q[1] > -5), color: C1, width: 3 }, { type: 'points', data: [[g.value, v]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Value: <b>${n2(v)}</b></span><span>P/B: <b>${n2(v / 25)}</b></span><span>Growth implied by the price: <b>${ig > -0.2 && ig < r && Number.isFinite(ig) ? p1(ig) : 'no solution'}</b></span>`;
      explain(f.calc, [
        ['Book value + present value of residual income:', T`25 + \frac{(${P(e.value, 1)} - 10\%)\cdot 25}{10\% - ${P(g.value, 2)}} = ${F(v, 2)}`],
        [e.value > r ? 'ROE is above the required return: value is above book value.' : e.value < r ? 'ROE is below the required return: worth less than its book value, and growth makes it worse.' : 'ROE equals the required return: value is exactly book value.', null],
        ['Growth implied by the price:', Number.isFinite(ig) ? T`g = 10\% - \frac{25\cdot(${P(e.value, 1)} - 10\%)}{${p.value} - 25} = ${P(ig, 1)}` : null],
      ]);
    }
    upd();
  }

  function vizOm(root) {
    const f = frame(root, 'How long does the advantage last?', 'Book value 30, required return 10%. Residual income as set for five years, after that it fades at the persistence factor ω.');
    const k = slider(f.ctr, { label: 'Residual income per share, years 1–5', min: -2, max: 6, step: 0.25, value: 3, format: n2 }, upd);
    const o = slider(f.ctr, { label: 'Persistence factor ω', min: 0, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    function upd() {
      const D = []; for (let t = 1; t <= 15; t++) D.push([t, k.value * (t <= 5 ? 1 : o.value ** (t - 5))]);
      const a = k.value * (1 - 1.1 ** -4) / 0.1, c = k.value / (1.1 - o.value), pc = c / 1.1 ** 4, V = 30 + a + pc;
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 15.5], label: 'Year', format: n0 }, y: { domain: [Math.min(0, k.value) - 0.3, Math.max(0, k.value) * 1.15 + 0.3], label: 'Residual income', format: n1 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'area', data: D, base: 0, color: C1, opacity: 0.2 }, { type: 'line', data: D, color: C1, width: 3 }, { type: 'points', data: D, color: C1, r: 4 }, { type: 'vline', value: 5, color: C4 }] });
      f.out.innerHTML = `<span>Value: <b>${n2(V)}</b></span><span>Of this book value ${p0(30 / V)}, continuing part ${p0(pc / V)}</span><span>${o.value === 0 ? 'The advantage disappears at once' : o.value === 1 ? 'It remains for ever' : 'Halves in ' + n1(Math.log(0.5) / Math.log(o.value)) + ' years'}</span>`;
      explain(f.calc, [
        ['Present value of years 1 to 4:', T`\sum_{t=1}^{4}\frac{${F(k.value, 2)}}{1.10^t} = ${F(a, 2)}`],
        ['Residual income of year 5 and everything afterwards, valued at the end of year 4:', T`\frac{RI_5}{1 + r - \omega} = \frac{${F(k.value, 2)}}{1.10 - ${F(o.value, 2)}} = ${F(c, 2)}`],
        ['To today, and together:', T`30 + ${FP(a, 2)} + \frac{${F(c, 2)}}{1.10^4} = ${F(V, 2)}`],
        ['The date is the usual mistake: the formula with RI of year T gives value for the end of year T − 1, so it is discounted T − 1 times.', null],
      ]);
    }
    upd();
  }

  const O = ['Higher', 'Lower'];
  const vizOmc = root => caseLab(root, 'Higher or lower persistence?', 'How long can the company keep earning more than the required return?', [
    ['Medicine with a patent and a strong brand, in an industry where high ROE has lasted for decades.', 0, '', ''],
    ['Fashionable restaurant chain, ROE 45% this year, new rivals open every month.', 1, '', 'Extreme ROE attracts competition.'],
    ['Profit is high because accruals are extremely large.', 1, '', 'High accruals reverse.'],
    ['Company with low dividend payout, reinvesting at good returns.', 0, '', 'Low payout signals good opportunities.'],
    ['ROE includes a significant one-off gain.', 1, '', 'Non-recurring items do not persist.'],
    ['Stock exchange operator: network effect, licence, few competitors.', 0, '', 'Strong market position.'],
  ], O);

  const O2 = ['Suitable', 'Not suitable'];
  const vizFit = root => caseLab(root, 'Is residual income suitable here?', 'Two questions: what does the company pay, and can the books be believed?', [
    ['Insurer: dividends hectic, free cash flow difficult to interpret, transparent accounts.', 0, '', ''],
    ['Company where large items regularly go directly to other comprehensive income, for example currency translation.', 1, '', 'The clean surplus relation is violated.'],
    ['Factory with negative free cash flow for ten years, then large cash inflows far in the future.', 0, '', 'The terminal value is uncertain; here book value carries part of the value.'],
    ['Company whose book value and future ROE nobody can estimate because of continuous restructuring.', 1, '', ''],
    ['Mature company paying predictable dividends.', 1, '', 'It would work, but the dividend model is simpler and more direct.'],
  ], O2);

  KT.chapter({
    id: 'cfa2eq/residual', level: 'II',
    kicker: 'CFA Level II · Equity Valuation',
    title: 'Residual Income Valuation',
    lead: 'The income statement subtracts the price of wood, of labour, and even of the bank’s money. The price of one thing it does not subtract: that of shareholders’ money. Residual income corrects this. Whoever earns 8% on a capital that could earn 10% elsewhere has a profit in the books, and has still lost.',
    tex: T`V_0 = \htmlClass{c-beta}{B_0} + \sum_{t=1}^{\infty}\frac{\htmlClass{c-prem}{(ROE_t - r)\,B_{t-1}}}{(1 + r)^t}`,
    legend: [['c-beta', 'book value: here already today'], ['c-prem', 'residual income: what is earned above the requirement']],
    story: [
      ['re-def', '<path d="M24 54 V14 H48 V54 M72 54 V26 H96 V54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 26 H48" stroke="currentColor" stroke-width="3"/><rect x="25" y="15" width="22" height="11" fill="var(--hero-accent)"/>', 'Economic profit', 'RI, EVA, MVA'],
      ['re-one', '<rect x="22" y="30" width="30" height="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M52 30 L76 20 V44 L52 54" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><path d="M82 32 H104" stroke="var(--hero-accent)" stroke-width="4"/>', 'Book value plus', 'One stage'],
      ['re-multi', '<path d="M14 18 H50 C70 18 76 48 108 50" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 56 H108" stroke="currentColor" stroke-width="3"/>', 'Persistence', 'How does the advantage fade?'],
      ['re-use', '<rect x="28" y="8" width="64" height="48" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M40 24 H80 M40 36 H80" stroke="currentColor" stroke-width="3"/><path d="M62 42 L72 52 L96 26" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'When to use it', 'Clean surplus, corrections'],
    ],
    secs: [
      ['re-theory', 'Theory', 'Theory: the price of shareholders’ money', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Residual income (RI)</b><p>Net income minus the equity charge.</p></div>
<div><b>Equity charge</b><p>Required return × book value at the start of the year.</p></div>
<div><b>Economic value added (EVA)</b><p>After-tax operating profit minus the cost of all capital.</p></div>
<div><b>Market value added (MVA)</b><p>Market value of the company minus its book capital.</p></div>
<div><b>Book value</b><p>Equity in the balance sheet.</p></div>
<div><b>Clean surplus</b><p>Book value changes only by earnings and dividends.</p></div>
<div><b>Persistence factor (ω)</b><p>What proportion of residual income survives to the next year.</p></div>
<div><b>Continuing residual income</b><p>Residual income after the forecast period.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1890 <b>Alfred Marshall</b> had already written that a merchant’s true profit is what remains after interest on his own capital. In the 1920s <b>General Motors</b> measured its divisions this way. <b>Edwards and Bell</b> (1961) and <b>Ohlson</b> (1995) worked out the valuation theory, and in the 1990s the consultants <b>Stern Stewart</b> registered the name EVA: Coca-Cola’s managers were already being paid by it. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: value above the money put in</h3>
<p>If a savings account pays exactly the market rate, 100 on it is worth 100. If it pays 2% more, then 100 plus the present value of the extra 2%. A company is the same: book value is what has been put in, and it is worth more only if it earns more on it than the requirement.</p>
$$B_t = B_{t-1} + E_t - D_t \quad\Rightarrow\quad V_0 = B_0 + \sum_{t=1}^{\infty}\frac{RI_t}{(1+r)^t}$$
<p>From the first equation, D can be expressed and put into the dividend model: this is how the second one comes out. So this is not a new theory, but the dividend model with a different grouping.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Clean surplus.</b> Items going directly to equity (currency translation, some securities) distort it.</p>
<p><b>2. The books are reliable.</b> Capitalised costs raise book value, and so the equity charge too: over time errors even themselves out partly.</p>
<p><b>3. The advantage fades.</b> Competition pushes ROE towards the required return.</p>
<p><b>4. The required return is constant</b>, and known.</p>
</div>`],
      ['re-def', 'Economic profit', 'Residual income, EVA and MVA', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Residual income</span>$$\footnotesize \begin{aligned} RI_t &= E_t - r\,B_{t-1}\\ &= (ROE_t - r)B_{t-1} \end{aligned}$$</div>
<div class="fcard"><span class="flabel">EVA</span>$$\footnotesize NOPAT - WACC\cdot TC$$<p>NOPAT = EBIT(1 − t); TC: total capital.</p></div>
<div class="fcard"><span class="flabel">MVA</span>$$\footnotesize \text{market value} - TC$$<p>Market value of equity and debt.</p></div>
</div>
<viz ri>
<p><b>Uses:</b> valuation, goodwill impairment test, measuring and paying managers. <b>Corrections for EVA:</b> research and development capitalised and amortised, LIFO reserve added back, deferred tax eliminated, operating leases as debt.</p>`],
      ['re-one', 'Book value plus', 'Value = book value + advantage', T`
<viz same>
<div class="fgrid">
<div class="fcard"><span class="flabel">One stage</span>$$\footnotesize V_0 = B_0 + \frac{(ROE - r)B_0}{r - g}$$</div>
<div class="fcard"><span class="flabel">Implied growth</span>$$\footnotesize g = r - \frac{B_0(ROE - r)}{P_0 - B_0}$$</div>
<div class="fcard"><span class="flabel">P/B</span><p>ROE &gt; r: above 1<br>ROE = r: exactly 1<br>ROE &lt; r: below 1</p></div>
</div>
<viz one>`],
      ['re-multi', 'Persistence', 'Several stages and the persistence factor', T`
<viz om>
<table class="t"><tr><th>Assumption after year T</th><th>ω</th><th>Value of continuing residual income at the end of year T − 1</th></tr>
<tr><td>remains for ever</td><td>1</td><td>$RI_T / r$</td></tr>
<tr><td>fades gradually</td><td>between 0 and 1</td><td>$RI_T / (1 + r - \omega)$</td></tr>
<tr><td>disappears at once</td><td>0</td><td>$RI_T / (1 + r)$</td></tr>
<tr><td>falls to an industry level</td><td>not needed</td><td>$(P_T - B_T + RI_T)/(1 + r)$, with an expected P/B</td></tr></table>
<viz omc>`],
      ['re-use', 'When to use it', 'When to use it, and what to correct', T`
<viz fit>
<div class="compare">
<div><h4>Strengths</h4><p>Terminal value has a small weight; data from the books; works without dividends and with negative free cash flow; measures economic profit.</p></div>
<div><h4>Weaknesses</h4><p>Depends on accounting data, which can be manipulated; many corrections; needs clean surplus; assumes that interest expense reflects the cost of debt.</p></div>
</div>
<table class="t"><tr><th>What to correct?</th><th>How?</th></tr>
<tr><td>Other comprehensive income</td><td>earnings adjusted by lasting items; ROE too</td></tr>
<tr><td>Off-balance-sheet items, inventories, pensions</td><td>to fair value</td></tr>
<tr><td>Intangibles acquired</td><td>amortisation added back; goodwill remains in book value</td></tr>
<tr><td>Research and development</td><td>productive: capitalise; otherwise ROE is overstated for a mature company</td></tr>
<tr><td>One-off items</td><td>excluded from the forecast</td></tr>
<tr><td>International differences</td><td>which items bypass the income statement?</td></tr></table>`],
      ['re-prac', 'In practice', 'How is it done in practice? Valuing a regional bank', T`
<ol class="steps">
<li><b>Why this?</b><span class="who">bank analyst</span><p>The free cash flow of a bank has no meaning, and the regulator restricts dividends.</p></li>
<li><b>Book value</b><p>38 per share. Minus the hidden loss on bonds held to maturity: 34.</p></li>
<li><b>ROE</b><p>13, 12.5 and 12% for three years; required return 10.5%.</p></li>
<li><b>Residual income</b><p>With half paid out: 0.85, 0.72, 0.58.</p></li>
<li><b>After that</b><p>ω = 0.6: strong local market, but the internet is coming.</p></li>
<li><b>Value</b><p>34 + 1.36 + 0.94 = 36.3. P/B on reported book value: 0.96.</p></li>
<li><b>Price: 29</b><p>So the market believes ROE falls below 10.5%, or the hidden loss is larger. The analyst looks at the bond portfolio again.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { ri: vizRi, same: vizSame, one: vizOne, om: vizOm, omc: vizOmc, fit: vizFit },
    qa: [
      ['Define residual income, EVA and MVA.', 'Residual income is net income minus the equity charge, that is, required return times opening book value: what remains after the opportunity cost of shareholders. EVA is NOPAT minus WACC times total capital, usually with accounting corrections. MVA is the market value of the company minus the book value of capital: the present value of expected EVA. A company can be profitable while its residual income is negative.', ['equity charge', 'NOPAT − $WACC', 'market minus book']],
      ['Explain the residual income model and its fundamental drivers.', 'Value equals current book value plus the present value of expected residual income. The drivers are the difference between ROE and the required return, and the growth of book value. If ROE equals the required return, value is book value; if higher, P/B is above one. Because a large part of value is recognised at once in book value, the model is less sensitive to terminal value.', ['B0 + PV(RI)', 'ROE − r, growth', 'early recognition']],
      ['What does the persistence factor express, and when is it high?', 'What proportion of residual income remains from one year to the next after the forecast. It is between zero and one. High if payout is low, and if the industry has lasting high ROE and strong barriers to entry. Low if ROE is extremely high, if one-off items or accruals are large.', ['0 to 1', 'barriers, low payout', 'extreme ROE, accruals']],
      ['When is the model suitable, and when is it not?', 'Suitable if the company pays no dividend or an unpredictable one, if free cash flow is expected to be negative for long, or if the terminal value is very uncertain. Not suitable if the clean surplus relation is significantly violated, or if book value and ROE cannot be forecast reliably.', ['no dividends, negative FCF', 'uncertain terminal value', 'clean surplus violation']],
      ['What accounting problems have to be handled?', 'Items bypassing the income statement in other comprehensive income, off-balance-sheet items and book values differing from fair value, intangible assets, especially goodwill and research, one-off items, aggressive accounting and international differences. The correction affects book value, earnings and ROE at the same time.', ['OCI', 'fair value corrections', 'intangibles, one-offs']],
    ],
    probs: [
      ['RI and EVA', 'EBIT 90, debt 300 at 6%, equity 500 (book), cost of equity 11%, tax 30%. RI? EVA with book weights?', [
        ['Net income', T`$$(90 - 18)\cdot 0.7 = 50.4$$`],
        ['RI', T`$$50.4 - 0.11\cdot 500 = -4.6$$`],
        ['WACC', T`$$\frac{300}{800}\cdot 4.2 + \frac{500}{800}\cdot 11 = 8.45\%$$`],
        ['EVA', T`$$63 - 0.0845\cdot 800 = -4.6$$`]]],
      ['One stage', 'Book value 15, ROE 13%, required return 9%, growth 5%, price 27. Value? Implied growth?', [
        ['Value', T`$$15 + \frac{0.04\cdot 15}{0.04} = 30$$`],
        ['Implied growth', T`$$0.09 - \frac{15\cdot 0.04}{27 - 15} = 4.0\%$$`],
        ['Conclusion', 'Undervalued, if 5% growth is realistic.']]],
      ['Year by year', 'Book value 10. Earnings 1.60; 1.80; 2.00. Dividends 0.60; 0.70; 0.80. Required return 11%. Afterwards RI is zero.', [
        ['Book values', T`$$10;\ 11.0;\ 12.1$$`],
        ['RI', T`$$0.50;\ 0.59;\ 0.669$$`],
        ['Value', T`$$10 + \frac{0.50}{1.11} + \frac{0.59}{1.2321} + \frac{0.669}{1.3676} = 11.42$$`]]],
      ['Persistence', 'Same company, but after year 3 ω = 0.7. Value?', [
        ['At the end of year 2', T`$$\frac{0.669}{1.11 - 0.7} = 1.632$$`],
        ['Value', T`$$10 + 0.450 + 0.479 + \frac{1.632}{1.2321} = 12.25$$`]]],
      ['Industry level at the end', 'Book value 40, ROE 16% for two years, everything retained, required return 12%. At the end of year 2 P/B is expected to be 1.2. Value?', [
        ['Book values', T`$$40;\ 46.4;\ 53.82$$`],
        ['RI', T`$$1.60;\ 1.856$$`],
        ['Premium above book value', T`$$0.2\cdot 53.82 = 10.76$$`],
        ['Value', T`$$40 + \frac{1.60}{1.12} + \frac{1.856 + 10.76}{1.2544} = 40 + 1.43 + 10.06 = 51.5$$`]]],
    ],
    vignette: '<p><b>Case.</b> Tomas Reyes values <b>Solent Re</b>, an insurer. Book value per share 50.00, required return 10%, price 58. He expects ROE of 14% this year and next year, with a payout ratio of 25%. He assumes for the third year residual income of 2.40, and after that a persistence factor of 0.5. A colleague uses a single-stage model with 13% ROE and 5% growth. Solent’s other comprehensive income regularly contains large currency losses. Last year EBIT was 700 million, tax 25%, WACC 8%, total capital 6,000 million.</p>',
    mcq: [
      ['Residual income per share in year 1:', ['2.00', '7.00', '5.00'], 0, '(14% − 10%)·50.'],
      ['Book value at the end of year 1:', ['55.25', '57.00', '51.75'], 0, '50 + 7·0.75.'],
      ['Residual income in year 2:', ['2.21', '2.00', '2.42'], 0, '4%·55.25.'],
      ['Value of continuing residual income at the end of year 2:', ['4.00', '24.00', '2.18'], 0, '2.40/(1.10 − 0.5).'],
      ['Value of the share:', ['57.0', '53.6', '61.2'], 0, '50 + 1.82 + (2.21 + 4.00)/1.21.'],
      ['At a price of 58 it is therefore:', ['slightly overvalued', 'undervalued', 'worth book value'], 0, 'Residual incomes of 2.00 and 2.21 and a continuing value of 2.40/(1.1 − 0.5) = 4.0 give a value of about 57, just under the price.'],
      ['Value by the colleague’s model:', ['80.0', '65.0', '62.5'], 0, '50 + 1.5/0.05.'],
      ['The currency losses mean that:', ['clean surplus is violated, and ROE is overstated', 'the model gives too low a value', 'they have no effect'], 0, 'Losses bypass the income statement and reduce book value directly. Net income is therefore too favourable, and with it ROE and residual income.'],
      ['EVA of last year (million):', ['45', '220', '−45'], 0, '525 − 480.'],
      ['If the persistence factor were 1, the value would be:', ['higher', 'lower', 'unchanged'], 0, 'Residual income would then remain at 2.40 for ever instead of halving each year. The continuing value rises from 4.0 to 24.'],
      ['Compared with a dividend model, in this one the terminal value:', ['has a smaller weight', 'has a larger weight', 'is missing by definition'], 0, 'Most of the value is already contained in today’s book value. In the dividend model the distant future dominates.'],
      ['If ROE equals the required return for ever, justified P/B is:', ['0', '1', 'growth dependent'], 1, 'Without residual income the shares are worth exactly their book value, whatever the growth.'],
    ],
    sum: {
      formulas: [['residual income', T`$E_t - r B_{t-1} = (ROE_t - r)B_{t-1}$`, ''], ['EVA', T`$NOPAT - WACC\cdot TC$`, 'MVA = market value − TC'], ['value', T`$B_0 + \sum\dfrac{RI_t}{(1+r)^t}$`, ''], ['one stage', T`$B_0 + \dfrac{(ROE - r)B_0}{r - g}$`, ''], ['implied growth', T`$r - \dfrac{B_0(ROE - r)}{P_0 - B_0}$`, ''], ['continuing RI', T`$\dfrac{RI_T}{1 + r - \omega}$`, 'at the end of year T − 1'], ['clean surplus', T`$B_t = B_{t-1} + E_t - D_t$`, '']],
      mistakes: [['Equity charge on closing book value.', 'Opening one.'], ['Continuing value discounted T times.', 'T − 1 times.'], ['Net income positive = value created.', 'Only if ROE > r.'], ['OCI ignored.', 'ROE has to be corrected.']],
      terms: [['equity charge', 'cost of shareholders’ money'], ['NOPAT', 'after-tax operating profit'], ['ω', 'persistence factor'], ['clean surplus', 'every change goes through earnings'], ['continuing RI', 'after the forecast'], ['OCI', 'other comprehensive income']],
      goals: [['RI, EVA, MVA and uses', '<a href="#re-def">Part 1</a>, T1, P1'], ['Model, drivers, P/B, implied growth', '<a href="#re-one">Part 2</a>, T2, P2–P3'], ['Multistage, persistence factor', '<a href="#re-multi">Part 3</a>, T3, P4–P5'], ['Comparison, strengths, accounting problems', '<a href="#re-use">Part 4</a>, T4–T5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2eq/multiples">Price and EV Multiples</a>, next: <a href="#/cfa2eq/private">Private Company Valuation</a>.',
    },
    defs: { V: ['Intrinsic value', ''], B: ['Book value per share', ''], E: ['Earnings', ''], D: ['Dividend', ''], R: ['Return on equity', ''], r: ['Required return on equity', ''], I: ['Residual income', ''], g: ['Growth', ''], o: ['Persistence factor', 'Between 0 and 1.'], N: ['Net operating profit after tax', ''], w: ['Weighted average cost of capital', ''], T: ['Total capital', 'Book value of debt and equity.'], P: ['Market price', ''] },
    symbols: [['V_0', 'V'], ['B_{t-1}', 'B'], ['B_0', 'B'], ['B_t', 'B'], ['B_T', 'B'], ['E_t', 'E'], ['D_t', 'D'], ['ROE_t', 'R'], ['ROE', 'R'], ['RI_t', 'I'], ['RI_T', 'I'], ['RI_5', 'I'], ['RI', 'I'], [T`\omega`, 'o'], ['NOPAT', 'N'], ['WACC', 'w'], ['TC', 'T'], ['P_0', 'P'], ['P_T', 'P'], ['g', 'g'], ['r', 'r']],
    terms: [['EBIT', 'Earnings before interest and taxes.'], ['accruals', 'Earnings that have not come in as cash.'], ['goodwill', 'Price paid above the fair value of net assets.'], ['LIFO reserve', 'Difference between FIFO and LIFO inventories.'], ['Other comprehensive income', 'Items that bypass the income statement.'], ['payout ratio', 'Dividend divided by earnings.'], ['terminal value', 'Value after the forecast period.']],
  });
})();
