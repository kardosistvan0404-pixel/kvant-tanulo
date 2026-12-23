/* CFA Level II · Equity Valuation · Market-Based Valuation: Price and Enterprise Value Multiples
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizJust(root) {
    const f = frame(root, 'Four multiples from four numbers', 'If we know return on equity, retention, margin and the required return, every justified multiple follows.');
    const e = slider(f.ctr, { label: 'ROE', min: 0.02, max: 0.3, step: 0.005, value: 0.14, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Retention rate', min: 0, max: 0.9, step: 0.05, value: 0.35, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Net profit margin', min: 0.01, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.06, max: 0.15, step: 0.0025, value: 0.1, format: p2 }, upd);
    function upd() {
      const g0 = e.value * b.value, g = Math.min(g0, r.value - 0.01), pe = (1 - b.value) / (r.value - g), pb = (e.value - g) / (r.value - g), ps = m.value * (1 - b.value) * (1 + g) / (r.value - g), dy = (r.value - g) / (1 + g), bar = (v, M) => Math.max(0, Math.min(100, v / M * 100));
      f.plot.innerHTML = bars([{ label: 'Leading P/E', w: bar(pe, 40), color: C1, text: n1(pe) }, { label: 'Trailing P/E', w: bar(pe * (1 + g), 40), color: C1, text: n1(pe * (1 + g)) }, { label: 'P/B', w: bar(pb, 8), color: C3, text: n2(pb) }, { label: 'P/S', w: bar(ps, 5), color: C4, text: n2(ps) }, { label: 'Dividend yield', w: bar(dy, 0.12), color: C2, text: p2(dy) }]);
      f.out.innerHTML = `<span>Growth: <b>${p1(g)}</b>${g0 > g + 1e-9 ? ' (limited: retention × ROE would be too much for ever)' : ''}</span><span>${pb > 1 ? 'ROE above required return: worth more than book value' : pb < 1 ? 'ROE below required return: worth less than book value' : ''}</span>`;
      explain(f.calc, [
        ['Growth:', T`g = ${P(b.value, 0)}\cdot ${P(e.value, 1)} = ${P(g0, 1)}`],
        ['P/E: growth raises it, required return lowers it.', T`\frac{1 - ${F(b.value, 2)}}{${F(r.value, 4)} - ${F(g, 4)}} = ${F(pe, 1)}`],
        ['P/B: driven by ROE compared with the required return.', T`\frac{${F(e.value, 3)} - ${F(g, 4)}}{${F(r.value, 4)} - ${F(g, 4)}} = ${F(pb, 2)}`],
        ['P/S: margin × trailing P/E.', T`${P(m.value, 0)}\cdot ${F(pe * (1 + g), 1)} = ${F(ps, 2)}`],
      ]);
    }
    upd();
  }

  function vizCyc(root) {
    const f = frame(root, 'The cyclical trap', 'Earnings per share of a steel company over a cycle. The price moves much less than earnings.');
    const y = slider(f.ctr, { label: 'Which year are we in?', min: 1, max: 8, step: 1, value: 6, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Book value per share now', min: 20, max: 80, step: 1, value: 45, format: n0 }, upd);
    const E = [2.4, 4.1, 5.8, 4.4, 1.9, 0.6, 1.8, 4.2], B = [30, 32, 35, 37.5, 38.5, 38.2, 39, 41], S = [40, 47, 54, 50, 42, 34, 39, 49];
    function upd() {
      const i = y.value - 1, avg = E.reduce((a, c) => a + c) / 8, roe = E.reduce((a, c, k) => a + c / B[k], 0) / 8, n = roe * b.value;
      draw(f.plot, { height: 220, x: { domain: [0.5, 8.5], ticks: [1, 2, 3, 4, 5, 6, 7, 8], label: 'Year', format: n0 }, y: { domain: [0, 90], label: 'P/E', format: n0 }, legend: [{ label: 'P/E with the year’s earnings', color: C2 }, { label: 'P/E with normalised earnings', color: C1 }], series: [{ type: 'line', data: E.map((e, k) => [k + 1, Math.min(90, S[k] / e)]), color: C2, width: 3 }, { type: 'line', data: S.map((s, k) => [k + 1, s / (roe * B[k])]), color: C1, width: 3 }, { type: 'points', data: [[y.value, Math.min(90, S[i] / E[i])]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Price ${S[i]}, earnings ${n2(E[i])}: P/E <b>${n1(S[i] / E[i])}</b></span><span>Normalised by average earnings: <b>${n1(S[i] / avg)}</b></span><span>By average ROE: <b>${n1(S[i] / n)}</b></span>`;
      explain(f.calc, [
        ['Average of historical earnings: simple, but ignores that the company has grown.', T`\frac{${E.map(x => F(x, 1)).join(' + ')}}{8} = ${F(avg, 2)}`],
        ['Average ROE × present book value: this is the preferred method.', T`${P(roe, 1)}\cdot ${b.value} = ${F(n, 2)}`],
        ['The Molodovsky effect: at the bottom of the cycle P/E is high, since earnings are low only for a time. Whoever sells then because it is “expensive” sells at the bottom.', null],
      ]);
    }
    upd();
  }

  function vizPeer(root) {
    const f = frame(root, 'Cheap, or cheap for a reason?', 'Seven similar companies: growth and P/E. The line shows what the market pays for growth. Place our company.');
    const g = slider(f.ctr, { label: 'Growth of our company', min: 0, max: 0.2, step: 0.005, value: 0.05, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'P/E of our company', min: 5, max: 35, step: 0.5, value: 13, format: n1 }, upd);
    const D = [[0.03, 11.5], [0.05, 15], [0.07, 15.8], [0.08, 19], [0.11, 20.4], [0.13, 25.2], [0.16, 26.5]];
    const mx = D.reduce((a, d) => a + d[0], 0) / 7, my = D.reduce((a, d) => a + d[1], 0) / 7, b1 = D.reduce((a, d) => a + (d[0] - mx) * (d[1] - my), 0) / D.reduce((a, d) => a + (d[0] - mx) ** 2, 0), b0 = my - b1 * mx, med = 19;
    function upd() {
      const h = b0 + b1 * g.value, peg = q.value / (g.value * 100);
      draw(f.plot, { height: 230, x: { domain: [0, 0.2], label: 'Expected growth', format: p0 }, y: { domain: [0, 38], label: 'P/E', format: n0 }, legend: [{ label: 'peers', color: C1 }, { label: 'fitted line', color: MUTED }, { label: 'our company', color: C2 }], series: [{ type: 'line', data: [[0, b0], [0.2, b0 + 0.2 * b1]], color: MUTED, width: 2 }, { type: 'points', data: D, color: C1, r: 6 }, { type: 'segment', from: [g.value, q.value], to: [g.value, h], color: C4, dash: '5 4' }, { type: 'points', data: [[g.value, q.value]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Against the median (19.0): <b>${p0(q.value / med - 1)}</b></span><span>Against the line: <b>${p0(q.value / h - 1)}</b></span><span>PEG: <b>${g.value > 0 ? n2(peg) : 'no meaning'}</b></span>`;
      explain(f.calc, [
        ['P/E predicted by the regression:', T`${F(b0, 1)} + ${F(b1, 0)}\cdot ${F(g.value, 3)} = ${F(h, 1)}`],
        ['Difference from the predicted value:', T`\frac{${F(q.value, 1)}}{${F(h, 1)}} - 1 = ${P(q.value / h - 1, 0)}`],
        ['PEG: P/E for one percentage point of growth. Lower is more attractive.', g.value > 0 ? T`\frac{${F(q.value, 1)}}{${F(g.value * 100, 1)}} = ${F(peg, 2)}` : null],
        ['A regression says what the market pays, not what is right. If the whole industry is overpriced, so is the line. It is also unstable in time and between samples.', null],
      ]);
    }
    upd();
  }

  function vizEv(root) {
    const f = frame(root, 'Same company, different debt', 'Two identical factories (EBITDA 100, depreciation 30, tax 25%, enterprise value 800). One has no debt, the other as much as you set, at 6%.');
    const d = slider(f.ctr, { label: 'Debt of the second one', min: 0, max: 700, step: 10, value: 450, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cash of the second one', min: 0, max: 200, step: 10, value: 50, format: n0 }, upd);
    function upd() {
      const n1a = 70 * 0.75, eq = 800 - d.value + c.value, ni = (70 - 0.06 * d.value) * 0.75, pe = ni > 0 ? eq / ni : NaN;
      f.plot.innerHTML = table(['', 'Without debt', 'With debt'], [['Market value of equity', '800', n0(eq)], ['+ Debt', '0', n0(d.value)], ['− Cash', '0', n0(-c.value)], ['<b>Enterprise value</b>', '<b>800</b>', '<b>800</b>'], ['Net income', n1(n1a), n1(ni)], ['P/E', n1(800 / n1a), n1(pe)], ['<b>EV/EBITDA</b>', '<b>8.0</b>', '<b>8.0</b>']]);
      f.out.innerHTML = `<span>P/E: <b>${n1(800 / n1a)}</b> and <b>${n1(pe)}</b></span><span>EV/EBITDA: <b>8.0</b> for both</span>`;
      explain(f.calc, [
        ['Enterprise value: equity + debt + preferred shares − cash and investments.', T`${F(eq, 0)} + ${d.value} - ${c.value} = 800`],
        ['P/E is distorted by debt:', T`\frac{${F(eq, 0)}}{(70 - 0.06\cdot ${d.value})\cdot 0.75} = ${F(pe, 1)}`],
        ['EBITDA is before interest, so the numerator has to contain lenders as well. This is why EV/EBITDA is suitable for comparing companies with different leverage. (Here enterprise value is assumed to be unaffected by debt.)', null],
      ]);
    }
    upd();
  }

  function vizHarm(root) {
    const f = frame(root, 'What is the P/E of a portfolio?', 'Three shares, with equal weights. Which average is right?');
    const a = slider(f.ctr, { label: 'P/E of share A', min: 5, max: 40, step: 1, value: 10, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'P/E of share B', min: 5, max: 40, step: 1, value: 15, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'P/E of share C (hardly any earnings)', min: 5, max: 300, step: 5, value: 120, format: n0 }, upd);
    function upd() {
      const V = [a.value, b.value, c.value], m = (V[0] + V[1] + V[2]) / 3, s = [...V].sort((x, y) => x - y)[1], h = 3 / (1 / V[0] + 1 / V[1] + 1 / V[2]), z = x => x / Math.max(...V, 60) * 100;
      f.plot.innerHTML = bars([...V.map((v, i) => ({ label: `Share ${'ABC'[i]}`, w: z(v), color: MUTED, text: n0(v) })), { label: 'Arithmetic mean', w: z(m), color: C2, text: n1(m) }, { label: 'Median', w: z(s), color: C4, text: n1(s) }, { label: 'Harmonic mean', w: z(h), color: C3, text: n1(h) }]);
      f.out.innerHTML = `<span>For 300 invested equally, earnings: <b>${n1(100 / V[0] + 100 / V[1] + 100 / V[2])}</b></span><span>True P/E: <b>${n1(h)}</b></span>`;
      explain(f.calc, [
        ['Put 100 in each share. How much earnings belong to us?', T`\frac{100}{${V[0]}} + \frac{100}{${V[1]}} + \frac{100}{${V[2]}} = ${F(300 / h, 1)}`],
        ['Money spent divided by earnings bought:', T`\frac{300}{${F(300 / h, 1)}} = ${F(h, 1)}`],
        ['This is the harmonic mean: with weights, for an index, the weighted harmonic mean.', T`\frac{1}{\sum w_i / X_i}`],
        ['It reduces the effect of very high values, but increases that of very low ones. In general: harmonic ≤ geometric ≤ arithmetic.', null],
      ]);
    }
    upd();
  }

  const O = ['P/E', 'P/B', 'P/S', 'EV/EBITDA', 'Dividend yield'];
  const vizWhich = root => caseLab(root, 'Which multiple?', 'What kind of company, which number is meaningful?', [
    ['Bank, with assets mostly at fair value.', 1, '', 'Liquid assets, book value is close to reality.'],
    ['Start-up with fast-growing sales, no profit, no significant assets.', 2, '', 'Sales are the only positive number.'],
    ['Comparing two telecommunications companies: one is full of debt, the other has none; depreciation is large in both.', 3, '', 'Independent of leverage and depreciation.'],
    ['Stable, profitable household goods company.', 0, '', 'Earnings power is the main driver of value.'],
    ['A company threatened by liquidation, making losses, with many assets.', 1, '', 'Book value may show what remains.'],
    ['Income-seeking investor chooses among utilities with a stable payout.', 4, '', 'But check that profit covers it.'],
    ['Cyclical company at the bottom, with a loss this year; sales have fallen by only 10%.', 2, '', 'Sales are less volatile than earnings.'],
  ], O);

  KT.chapter({
    id: 'cfa2eq/multiples', level: 'II',
    kicker: 'CFA Level II · Equity Valuation',
    title: 'Market-Based Valuation: Price and Enterprise Value Multiples',
    lead: 'When we buy a flat, nobody discounts rents. We ask: how much per square metre is it nearby? Multiples do the same with companies. They are quick, understandable, and appear in every analysis. And just as with flats: the price per square metre is worth nothing if one has a view of the park and the other of a motorway.',
    tex: T`\frac{P_0}{E_1} = \frac{\htmlClass{c-beta}{1 - b}}{\htmlClass{c-prem}{r - g}}`,
    legend: [['c-beta', 'what is paid out'], ['c-prem', 'risk minus growth']],
    story: [
      ['mu-basic', '<path d="M24 22 H96 M24 42 H96" stroke="currentColor" stroke-width="3"/><path d="M18 32 H102" stroke="var(--hero-accent)" stroke-width="4"/><path d="M40 8 V18 M80 46 V56" stroke="currentColor" stroke-width="5"/>', 'Price ratios', 'P/E, P/B, P/S, P/CF'],
      ['mu-just', '<path d="M12 52 L100 14" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="34" cy="38" r="5" fill="currentColor"/><circle cx="58" cy="36" r="5" fill="currentColor"/><circle cx="84" cy="18" r="5" fill="currentColor"/>', 'What is justified?', 'Fundamentals'],
      ['mu-comp', '<path d="M20 54 V32 M40 54 V24 M60 54 V40 M80 54 V20 M100 54 V30" stroke="currentColor" stroke-width="8"/><path d="M12 30 H108" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="5 4"/>', 'Comparables', 'PEG, regression, average'],
      ['mu-ev', '<rect x="20" y="12" width="36" height="42" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 34 H56" stroke="currentColor" stroke-width="3"/><circle cx="86" cy="33" r="18" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Enterprise value', 'EV/EBITDA, momentum'],
    ],
    secs: [
      ['mu-theory', 'Theory', 'Theory: price for one unit of something', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Multiple</b><p>Price divided by a fundamental figure.</p></div>
<div><b>Trailing P/E</b><p>With earnings of the last four quarters.</p></div>
<div><b>Leading P/E</b><p>With expected earnings of the next four quarters.</p></div>
<div><b>Justified multiple</b><p>What it should be according to fundamentals or peers.</p></div>
<div><b>Underlying earnings</b><p>Without one-off items.</p></div>
<div><b>Normalised earnings</b><p>In the middle of the cycle.</p></div>
<div><b>Enterprise value</b><p>Equity + debt + preferred shares − cash and investments.</p></div>
<div><b>Law of one price</b><p>Two identical things cost the same: the basis of comparison.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1934 <b>Graham and Dodd</b> already advised looking at average earnings of 7 to 10 years instead of those of one year. In 1953 <b>Nicholas Molodovsky</b> described why the P/E of cyclical companies is highest exactly when they are at their worst. In 1988 <b>Campbell and Shiller</b> returned to Graham’s idea: by the P/E calculated with ten years of average real earnings (CAPE), future returns over a long horizon can be forecast to some degree. In early 2000 it was at 44, a record at the time. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: every multiple hides a complete model</h3>
<p>Whoever says “it is worth 15 times earnings” has said something about growth, risk and payout too, only without saying it aloud. If we write it out, we get exactly the Gordon model. The method of <b>forecasted fundamentals</b> does this, while the <b>method of comparables</b> leaves it to the market.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The peers are truly similar</b> in growth, risk, payout and accounting.</p>
<p><b>2. Peers are priced correctly on average.</b> In 1999 every internet company was “fairly priced” compared with the others.</p>
<p><b>3. The denominator is meaningful:</b> positive, repeatable, comparable.</p>
<p><b>4. Numerator and denominator belong together.</b> Share price with earnings of shareholders; enterprise value with the earnings of all providers of capital.</p>
</div>`],
      ['mu-basic', 'Price ratios', 'Price ratios: which when?', T`
<table class="t"><tr><th>Multiple</th><th>For</th><th>Against</th></tr>
<tr><td><b>P/E</b></td><td>earnings are the main driver of value; popular; related to long-run returns</td><td>may be negative; volatile; can be managed by accounting</td></tr>
<tr><td><b>P/B</b></td><td>almost always positive, stable; good for financial and liquidated companies</td><td>ignores intangible and human capital; accounting differences; inflation, technology</td></tr>
<tr><td><b>P/S</b></td><td>always positive, hard to manipulate, stable; start-ups, cyclicals, mature companies</td><td>says nothing about costs; revenue recognition; mixes price of equity with sales of the whole firm</td></tr>
<tr><td><b>P/CF</b></td><td>harder to manipulate, more stable than earnings</td><td>earnings + depreciation is only an approximation; FCFE is better but volatile</td></tr>
<tr><td><b>Dividend yield</b></td><td>part of the return, less risky than price gains</td><td>only a part; high payout may mean lower growth</td></tr></table>
<viz which>
<h3>Which earnings?</h3>
<p>One-off items out (<b>underlying</b>), dilution in, accounting differences adjusted, cycle smoothed (<b>normalised</b>). If earnings are negative, use the reciprocal: <b>earnings yield (E/P)</b>, by which every company can be ranked. High E/P = cheap.</p>
<viz cyc>`],
      ['mu-just', 'What is justified?', 'Justified multiples from fundamentals', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">P/E (leading)</span>$$\footnotesize \frac{P_0}{E_1} = \frac{1 - b}{r - g}$$<p>Trailing: × (1 + g).</p></div>
<div class="fcard"><span class="flabel">P/B</span>$$\footnotesize \frac{P_0}{B_0} = \frac{ROE - g}{r - g}$$</div>
<div class="fcard"><span class="flabel">P/S</span>$$\footnotesize \frac{P_0}{S_0} = \frac{M(1 - b)(1 + g)}{r - g}$$<p>M is the net margin.</p></div>
<div class="fcard"><span class="flabel">P/CF</span>$$\footnotesize \frac{P_0}{CF_0} = \frac{1 + g}{r - g}$$<p>With FCFE.</p></div>
<div class="fcard"><span class="flabel">Dividend yield</span>$$\footnotesize \frac{D_0}{P_0} = \frac{r - g}{1 + g}$$</div>
</div>
<viz just>
<table class="t"><tr><th>Multiple</th><th>Main driver</th></tr>
<tr><td>P/E</td><td>growth (+), risk (−)</td></tr><tr><td>P/B</td><td>ROE − required return (+)</td></tr><tr><td>P/S</td><td>net margin (+)</td></tr><tr><td>EV/EBITDA</td><td>growth of FCFF, return on invested capital (+), WACC (−)</td></tr></table>`],
      ['mu-comp', 'Comparables', 'Method of comparables', T`
<viz peer>
<p><b>Benchmark:</b> a similar company, the median of the industry, an index, or the company’s own past. <b>PEG</b> problems: the relationship is not linear, it does not take risk into account, nor how long growth lasts.</p>
<p><b>Market level.</b> <b>Fed model:</b> the market is overvalued if its earnings yield is below that of the 10-year government bond. Criticism: it compares a real quantity with a nominal one, and ignores the risk premium. <b>Yardeni model:</b> earnings yield = corporate bond yield − weight × long-run growth, i.e. P/E = 1/(y − d·g).</p>
<viz harm>
<p><b>Terminal value</b> from a multiple: expected earnings in year n × justified or peer P/E. With a peer multiple beware: is the boom of today built into the price of ten years later?</p>`],
      ['mu-ev', 'Enterprise value', 'Enterprise value multiples and momentum', T`
<viz ev>
<div class="compare">
<div><h4>For EV/EBITDA</h4><p>Different leverage is comparable; good for capital-intensive companies with high depreciation; EBITDA is usually positive.</p></div>
<div><h4>Against</h4><p>Overstates cash flow if working capital is growing; ignores investment. FCFF is theoretically better.</p></div>
</div>
<p><b>Cash flow measures:</b> earnings + depreciation (rough), adjusted operating cash flow, FCFE (theoretically best, volatile), EBITDA (belongs to the firm, therefore with EV). Others: EV/EBIT, EV/FCFF, EV/sales, and MVIC instead of EV (without subtracting cash).</p>
<h3>Abroad</h3>
<p>Differences in accounting: least sensitive P/CFO, most sensitive P/B, P/E, EBITDA. Inflation and growth also differ from country to country.</p>
<h3>Momentum indicators</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Earnings surprise</span>$$\footnotesize E - \text{forecast}$$</div>
<div class="fcard"><span class="flabel">Standardised (SUE)</span>$$\footnotesize SUE = \frac{E - \text{forecast}}{\sigma_{\text{surprise}}}$$</div>
<div class="fcard"><span class="flabel">Relative strength</span><p>Performance of the share compared with its own past or with an index.</p></div>
</div>`],
      ['mu-prac', 'In practice', 'How is it done in practice? A table before an IPO', T`
<ol class="steps">
<li><b>Peers</b><span class="who">bank</span><p>Nine European makers of sports goods. Two fall out: one is being bought, the other makes 80% of sales from fashion.</p></li>
<li><b>Cleaning</b><p>One-off items out, leases uniformly under IFRS 16, everyone’s year to December.</p></li>
<li><b>Table</b><p>Median EV/EBITDA 10.4, P/E 18.2, EV/sales 1.3.</p></li>
<li><b>Fundamentals</b><p>Our company grows by 9%, the median by 6%. A line through the peers: EV/EBITDA of 12 would fit.</p></li>
<li><b>Check</b><p>Free cash flow model: 11.3 times.</p></li>
<li><b>Discount</b><p>15% for the IPO. Range: 9.5 to 10.5 times.</p></li>
<li><b>Investor’s question</b><span class="who">fund manager</span><p>“Why does the company with the lowest multiple not appear in your table?” It was the one that was dropped because of fashion.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { which: vizWhich, cyc: vizCyc, just: vizJust, peer: vizPeer, harm: vizHarm, ev: vizEv },
    qa: [
      ['Distinguish the method of comparables and the method of forecasted fundamentals.', 'The first compares the multiple with a benchmark, such as the median of peers, on the basis of the law of one price: it gives relative value. The second derives a justified multiple from fundamentals with a discounted cash flow model, e.g. P/E = (1 − b)/(r − g). A multiple below the justified one indicates undervaluation in both, if the fundamentals are similar.', ['law of one price', 'derived from DCF', 'relative vs intrinsic']],
      ['What are the advantages and disadvantages of P/B?', 'Book value is cumulative, mostly positive and stable, and close to market value for financial companies; it can also be used if a company is expected to be liquidated. Disadvantage: it does not contain human and internally generated intangible capital, it is distorted by accounting rules, inflation, technology, buybacks, and by differing asset intensity of the companies.', ['stable, positive', 'financials', 'intangibles missing']],
      ['How is earnings normalised for a cyclical company?', 'Either with the average EPS of the last full cycle, or with average ROE multiplied by the current book value per share. The second is preferred, because it takes into account the change in the size of the company. Without this the P/E is misleadingly high at the bottom of the cycle and low at the top: the Molodovsky effect.', ['average EPS', 'average ROE × BVPS preferred', 'Molodovsky']],
      ['Why use EV/EBITDA instead of P/E?', 'EV contains all providers of capital, and EBITDA is before interest, so companies with different leverage are comparable. It is not distorted by differing depreciation, and is usually positive when earnings are negative. Weakness: it ignores changes in working capital and investment, so FCFF is more closely connected with value.', ['leverage-neutral', 'depreciation', 'ignores investment']],
      ['Why is the harmonic mean suitable for the P/E of an index?', 'Because the P/E of a portfolio is total value divided by total earnings, and this equals the weighted harmonic mean of the individual P/Es with market value weights. The arithmetic mean overweights very high P/Es caused by low earnings. The harmonic mean mitigates them, but is more sensitive to very low values.', ['total value / total earnings', 'outliers', 'weighted harmonic']],
    ],
    probs: [
      ['Justified multiples', 'ROE 16%, payout 50%, required return 11%, net margin 6%. Leading P/E, P/B and P/S?', [
        ['Growth', T`$$0.5\cdot 16 = 8\%$$`],
        ['P/E', T`$$\frac{0.5}{0.11 - 0.08} = 16.7$$`],
        ['P/B', T`$$\frac{0.16 - 0.08}{0.03} = 2.67$$`],
        ['P/S', T`$$0.06\cdot 0.5\cdot\frac{1.08}{0.03} = 1.08$$`]]],
      ['Normalising', 'EPS over five years: 1.0; 2.5; 3.5; 0.5; 2.0; ROE 5%, 12%, 16%, 2%, 9%. Book value now 24, price 28. Two normalised P/Es?', [
        ['Average EPS', T`$$9.5/5 = 1.90 \Rightarrow 14.7$$`],
        ['Average ROE', T`$$8.8\%\cdot 24 = 2.11 \Rightarrow 13.3$$`],
        ['Preferred', 'The second, because it takes growth of equity into account.']]],
      ['EV/EBITDA', 'Price 30, 200 million shares; debt 2,500, preferred shares 300, cash 400, minority interest 100. EBITDA 1,000. Peers 7.8 times. Value per share by peers?', [
        ['Enterprise value', T`$$6000 + 2500 + 300 + 100 - 400 = 8500 \Rightarrow 8.5\ \text{times}$$`],
        ['Value by peers', T`$$\frac{7800 - 2500 - 300 - 100 + 400}{200} = 26.5$$`],
        ['Conclusion', 'Overvalued by about 12%, if the fundamentals are similar.']]],
      ['Terminal value from a multiple', 'EPS in year 5 will be 6.00. Peers P/E 17, the justified one by fundamentals 13. Required return 10%. Difference in value today?', [
        ['Peers', T`$$\frac{102}{1.6105} = 63.3$$`],
        ['Fundamentals', T`$$\frac{78}{1.6105} = 48.4$$`],
        ['Difference', T`$$14.9$$ Nearly a quarter: the choice of the multiple is not a detail.`]]],
      ['Standardised surprise and P/E of an index', 'EPS 1.38, forecast 1.30, standard deviation of earlier surprises 0.04. Index: 60% share with a P/E of 12, 40% with a P/E of 30.', [
        ['SUE', T`$$\frac{0.08}{0.04} = 2.0$$`],
        ['P/E of the index', T`$$\frac{1}{0.6/12 + 0.4/30} = \frac{1}{0.0633} = 15.8$$ (the arithmetic mean would be 19.2)`]]],
    ],
    vignette: '<p><b>Case.</b> Emeka Lund compares <b>Orbis Tools</b> with its peers. Orbis: price 54, expected EPS 3.60, last EPS 3.40, book value per share 22, sales per share 45, 100 million shares, debt 1,800 million, cash 300 million, EBITDA 850 million. ROE 16%, payout ratio 60%, required return 10%, expected growth 6.4%. Peers’ medians: leading P/E 17, P/B 2.2, EV/EBITDA 9.0, growth 9%, similar risk. Last year’s EPS contains a gain of 0.40 from the sale of a patent. Orbis is cyclical: average ROE of the last cycle was 12%.</p>',
    mcq: [
      ['Leading P/E of Orbis:', ['15.0', '15.9', '18.0'], 0, '54/3.60.'],
      ['Trailing P/E on underlying earnings:', ['15.9', '18.0', '14.2'], 1, '54/3.00.'],
      ['Normalised EPS by the method of average ROE:', ['2.64', '3.52', '3.40'], 0, '0.12·22.'],
      ['Justified leading P/E:', ['16.7', '11.1', '17.7'], 0, '0.6/0.036.'],
      ['Justified P/B:', ['2.67', '2.45', '4.44'], 0, '(16 − 6.4)/(10 − 6.4).'],
      ['EV/EBITDA:', ['8.1', '6.4', '8.5'], 0, '(5400 + 1800 − 300)/850.'],
      ['PEG of Orbis and of the peers (leading):', ['2.34 and 1.89', '1.89 and 2.34', '2.65 and 1.89'], 0, '15/6.4; 17/9.'],
      ['Its lower P/E compared with peers can be explained at least partly by:', ['lower growth', 'lower leverage', 'lower risk'], 0, 'Orbis is expected to grow by 6.4%, its peers by 9%. A justified P/E rises with growth, so a discount is reasonable.'],
      ['If Emeka wanted to compare companies with very different leverage, the best choice is:', ['P/E', 'EV/EBITDA', 'P/B'], 1, 'Enterprise value and EBITDA both concern all investors, before interest. P/E and P/B are directly affected by the amount of debt.'],
      ['A loss-making peer can be ranked with the others by:', ['P/E', 'E/P', 'PEG'], 1, 'A negative P/E has no meaning in a ranking. E/P simply becomes negative and puts the company at the end of the list.'],
      ['For the average P/E of a portfolio the right one is:', ['arithmetic mean', 'weighted harmonic mean', 'median'], 1, 'It corresponds to total value divided by total earnings. The arithmetic mean is pushed up by individual very high multiples.'],
      ['At the bottom of the cycle the P/E of cyclical companies tends to be:', ['low', 'high', 'unchanged'], 1, 'Molodovsky effect.'],
    ],
    sum: {
      formulas: [['P/E', T`leading: $\dfrac{1-b}{r-g}$, trailing: $\dfrac{(1-b)(1+g)}{r-g}$`, 'main driver: growth'], ['P/B', T`$\dfrac{ROE-g}{r-g}$`, 'ROE'], ['P/S', T`$\dfrac{M(1-b)(1+g)}{r-g}$`, 'margin'], ['PEG', T`$\dfrac{P/E}{g\ \text{in}\ \%}$`, 'lower is better'], ['EV', 'equity + preferred + minority + debt − cash', 'with EBITDA'], ['normalised EPS', 'average ROE × BVPS', 'or average EPS'], ['weighted harmonic mean', T`$\dfrac{1}{\sum w_i/X_i}$`, 'P/E of an index'], ['SUE', T`$\dfrac{E - \text{forecast}}{\sigma_{\text{surprise}}}$`, 'momentum'], ['Yardeni', T`$P/E = \dfrac{1}{y - d\,g}$`, 'market level']],
      mistakes: [['Low P/E = cheap.', 'Growth may be low, or risk high.'], ['Price of a share / EBITDA.', 'EV belongs to EBITDA.'], ['High P/E of a cyclical company at the bottom: sell.', 'Normalise.'], ['Averaging P/Es arithmetically.', 'Harmonic.']],
      terms: [['justified multiple', 'should be, by fundamentals'], ['underlying earnings', 'without one-off items'], ['Molodovsky effect', 'P/E moves against the cycle'], ['earnings yield', 'E/P'], ['MVIC', 'total capital, cash not subtracted'], ['relative strength', 'performance against the past or an index']],
      goals: [['Two methods, justified multiples', '<a href="#mu-theory">Theory</a>, <a href="#mu-just">Part 2</a>, T1, P1'], ['P/E, P/B, P/S, P/CF, dividend yield, normalising', '<a href="#mu-basic">Part 1</a>, T2–T3, P2'], ['Comparables, PEG, regression, terminal value, averages', '<a href="#mu-comp">Part 3</a>, T5, P4–P5'], ['EV/EBITDA, international, momentum', '<a href="#mu-ev">Part 4</a>, T4, P3, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2eq/fcf">Free Cash Flow Valuation</a>, next: <a href="#/cfa2eq/residual">Residual Income Valuation</a>.',
    },
    defs: { P: ['Share price', ''], E: ['Earnings per share', ''], b: ['Retention rate', '1 − b is the payout ratio.'], r: ['Required return', ''], g: ['Growth', ''], B: ['Book value per share', ''], S: ['Sales per share', ''], M: ['Net profit margin', ''], C: ['Cash flow per share', ''], D: ['Dividend', ''], R: ['Return on equity', ''], w: ['Weight in the portfolio', ''], X: ['Multiple of one share', ''], s: ['Standard deviation of earlier surprises', ''] },
    symbols: [['P_0', 'P'], ['E_1', 'E'], ['E_0', 'E'], ['b', 'b'], ['r', 'r'], ['g', 'g'], ['B_0', 'B'], ['S_0', 'S'], ['M', 'M'], ['CF_0', 'C'], ['D_0', 'D'], ['ROE', 'R'], ['w_i', 'w'], ['X_i', 'X'], [T`\sigma_{\text{surprise}}`, 's']],
    terms: [['EBITDA', 'Earnings before interest, taxes, depreciation and amortisation.'], ['FCFE', 'Free cash flow to equity.'], ['FCFF', 'Free cash flow to the firm.'], ['Law of one price', 'Identical things have the same price.'], ['median', 'Middle value of the ordered data.'], ['regression', 'Line fitted to points.'], ['IFRS 16', 'Leasing standard: leases are on the balance sheet.'], ['IPO', 'First sale of shares to the public.']],
  });
})();
