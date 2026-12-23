/* CFA Level I 2027 · Equities · Module 11: Equity Analyst Research Reports
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, P, PP, FP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;
  const sg = (x, f) => (x < 0 ? '−' : '+') + f(Math.abs(x));

  function vizFall(root) {
    const f = frame(root, 'Two analysts, one company, 22 points of difference', 'Both expect a cash flow of 4 per share next year. Analyst A uses a required return of 9% and growth of 3%. Set the opinion of analyst B.');
    const g = slider(f.ctr, { label: 'Growth according to B', min: 0.01, max: 0.055, step: 0.005, value: 0.04, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Required return according to B', min: 0.075, max: 0.11, step: 0.005, value: 0.085, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Cash flow according to B', min: 3, max: 5, step: 0.1, value: 4, format: n1 }, upd);
    function upd() {
      const a = 4 / 0.06, b1 = c.value / 0.06, b2 = c.value / (0.09 - g.value), b3 = c.value / (r.value - g.value), S = [['Cash flow', a, b1], ['Growth', b1, b2], ['Required return', b2, b3]], top = Math.max(a, b1, b2, b3), k = 100 / top;
      f.plot.innerHTML = bars([{ label: 'Target of A', w: a * k, color: C1, text: n1(a) }, ...S.map(([l, x, y]) => ({ label: l, off: Math.min(x, y) * k, w: Math.abs(y - x) * k, color: y >= x ? C3 : C2, text: sg(y - x, n1) })), { label: 'Target of B', w: b3 * k, color: C4, text: n1(b3) }]);
      const tot = b3 - a;
      f.out.innerHTML = `<span>Difference: <b>${sg(tot, n1)}</b></span><span>Largest cause: <b>${[...S].sort((x, y) => Math.abs(y[2] - y[1]) - Math.abs(x[2] - x[1]))[0][0].toLowerCase()}</b></span>`;
      explain(f.calc, [
        ['Target of A:', T`\frac{4}{0.09 - 0.03} = ${F(a, 1)}`],
        ['We replace the assumptions one after the other:', T`\frac{${F(c.value, 1)}}{0.06} = ${F(b1, 1)},\qquad\frac{${F(c.value, 1)}}{0.09 - ${F(g.value, 3)}} = ${F(b2, 1)},\qquad\frac{${F(c.value, 1)}}{${F(r.value, 3)} - ${F(g.value, 3)}} = ${F(b3, 1)}`],
        ['The size of the steps depends on their order, because the effects multiply each other. But it shows at once what the two analysts should argue about: not about target prices, but about one percentage point.', null],
      ]);
    }
    upd();
  }

  function vizRev(root) {
    const f = frame(root, 'What does the price assume?', 'Next year’s free cash flow is 1.8 per share. We turn the DCF round: we do not ask what it is worth, but what growth has to be believed at the present price.');
    const p = slider(f.ctr, { label: 'Price', min: 20, max: 100, step: 1, value: 45, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.06, max: 0.13, step: 0.005, value: 0.1, format: p1 }, upd);
    function upd() {
      const y = x => r.value - 1.8 / x, g = y(p.value), G = linspace(20, 100, 80);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [20, 100], label: 'Price', format: n0 }, y: { domain: [Math.min(-0.03, y(20) - 0.005), 0.12], label: 'Growth assumed forever', format: p0 }, legend: [{ label: 'growth in the price', color: C1 }, { label: 'long-term growth of the economy, approx. 4%', color: C4 }], series: [{ type: 'hline', value: 0.04, color: C4 }, { type: 'line', data: G.map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'points', data: [[p.value, g]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Growth assumed: <b>${p1(g)}</b></span><span>Value at 4%: <b>${r.value > 0.0401 ? n1(1.8 / (r.value - 0.04)) : '–'}</b></span><span>${g > 0.045 ? 'Ambitious' : g < 0.02 ? 'Pessimistic' : 'Realistic'}</span>`;
      explain(f.calc, [
        ['From the constant growth formula:', T`P_0 = \frac{FCFE_1}{r - g}\ \Rightarrow\ g = r - \frac{FCFE_1}{P_0}`],
        ['With numbers:', T`${P(r.value, 1)} - \frac{1.8}{${p.value}} = ${P(g, 1)}`],
        ['If the result is impossible, there are three explanations: the price is too high, the risk is lower than we think, or next year’s cash flow is not typical. The analyst has to choose.', null],
      ]);
    }
    upd();
  }

  function vizGrid(root) {
    const f = frame(root, 'What is worth arguing about?', 'Revenue 1,000, tax 25%, 50 shares. The table shows the value of a share for different growth rates and margins.');
    const m = slider(f.ctr, { label: 'P/E in one year', min: 8, max: 25, step: 1, value: 14, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Margin in the middle', min: 0.05, max: 0.2, step: 0.01, value: 0.12, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Growth in the middle', min: -0.05, max: 0.15, step: 0.01, value: 0.06, format: p0 }, upd);
    function upd() {
      const V = (x, y) => 1000 * (1 + x) * y * 0.75 / 50 * m.value, v = V(g.value, a.value), M = [-0.02, 0, 0.02].map(x => a.value + x), G = [-0.03, 0, 0.03].map(x => g.value + x);
      f.plot.innerHTML = table(['Growth \\ margin', ...M.map(x => p0(x))], G.map(x => [p0(x), ...M.map(y => { const z = V(x, y), d = z / v - 1; return `<span style="display:inline-block;min-width:4.2em;padding:2px 8px;border-radius:6px;background:color-mix(in srgb, ${d >= 0 ? C3 : C2} ${Math.round(Math.min(45, Math.abs(d) * 150))}%, transparent)">${n1(z)}</span>`; })]));
      const dm = V(g.value, a.value + 0.02) - v, dg = V(g.value + 0.03, a.value) - v;
      f.out.innerHTML = `<span>Two points more margin: <b>+${n1(dm)}</b></span><span>Three points more growth: <b>+${n1(dg)}</b></span><span>The first is worth <b>${n1(dm / dg)} times</b> as much</span>`;
      explain(f.calc, [
        ['Middle cell:', T`\frac{1000\cdot ${F(1 + g.value, 2)}\cdot ${F(a.value, 2)}\cdot 0.75}{50}\cdot ${m.value} = ${F(v, 1)}`],
        ['Effect of the margin:', T`\frac{${F(a.value + 0.02, 2)}}{${F(a.value, 2)}} - 1 = ${P(0.02 / a.value, 1)}`],
        ['Effect of growth:', T`\frac{${F(1.03 + g.value, 2)}}{${F(1 + g.value, 2)}} - 1 = ${P(0.03 / (1 + g.value), 1)}`],
        ['A good report shows this table on the first page, and writes ten pages about the driver that matters, not about the one that is easy.', null],
      ]);
    }
    upd();
  }

  function vizBuy(root) {
    const f = frame(root, 'What does a “buy” tell us?', 'Out of 100 shares 40 are really going to beat the market. Analysts have some skill, but they also like the word “buy”.');
    const h = slider(f.ctr, { label: '“Buy” for really good shares', min: 0.1, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    const b = slider(f.ctr, { label: '“Buy” for bad shares too', min: 0, max: 1, step: 0.05, value: 0.45, format: p0 }, upd);
    function upd() {
      const g = 40 * h.value, w = 60 * b.value, q = g / (g + w), ng = 40 - g, nw = 60 - w, q2 = ng + nw > 0 ? ng / (ng + nw) : null;
      f.plot.innerHTML = bars([{ label: 'Good, “buy”', w: g, color: C3, text: n0(g) }, { label: 'Bad, “buy”', w: w, color: C2, text: n0(w) }, { label: 'Good, not “buy”', w: ng, color: C3, text: n0(ng) }, { label: 'Bad, not “buy”', w: nw, color: C2, text: n0(nw) }]);
      f.out.innerHTML = `<span>Share of “buy” ratings: <b>${p0((g + w) / 100)}</b></span><span>Good among the “buys”: <b>${p0(q)}</b></span><span>Good among the others: <b>${q2 === null ? '–' : p0(q2)}</b></span>`;
      explain(f.calc, [
        ['“Buy” ratings:', T`40\cdot ${F(h.value, 2)} + 60\cdot ${F(b.value, 2)} = ${F(g + w, 0)}`],
        ['Of these really good:', T`\frac{${F(g, 0)}}{${F(g + w, 0)}} = ${P(q, 0)}\quad\text{instead of the 40% known without analysis}`.replace('40%', T`40\%`)],
        ['The more often somebody says “buy”, the less it means. A downgrade, on the other hand, is rare, therefore it contains more information.', null],
      ]);
    }
    upd();
  }

  function vizCons(root) {
    const f = frame(root, 'Is the average of many analysts more accurate?', 'Every analyst is typically wrong by 20%. If they were independent, averaging would help a lot. But they read each other and listen to the same management.');
    const n = slider(f.ctr, { label: 'Number of analysts', min: 1, max: 40, step: 1, value: 15, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Correlation of their errors', min: 0, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    function upd() {
      const y = (k, q) => 0.2 * Math.sqrt(q + (1 - q) / k), G = Array.from({ length: 40 }, (_, i) => i + 1), v = y(n.value, c.value), eq = 1 / (c.value + (1 - c.value) / n.value);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [1, 40], label: 'Number of analysts', format: n0, ticks: [1, 10, 20, 30, 40] }, y: { domain: [0, 0.22], label: 'Typical error of the consensus', format: p0 }, legend: [{ label: 'as set', color: C1 }, { label: 'if they were independent', color: C4 }], series: [{ type: 'line', data: G.map(k => [k, y(k, 0)]), color: C4, width: 2 }, { type: 'line', data: G.map(k => [k, y(k, c.value)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, v]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Error of the consensus: <b>${p1(v)}</b></span><span>${n.value} analysts are worth <b>${n1(eq)}</b> independent ones</span>`;
      explain(f.calc, [
        ['Error of an average with correlated errors:', T`20\%\cdot\sqrt{${F(c.value, 2)} + \frac{1 - ${F(c.value, 2)}}{${n.value}}} = ${P(v, 1)}`],
        ['Equivalent number of independent analysts:', T`\frac{1}{${F(c.value, 2)} + \frac{${F(1 - c.value, 2)}}{${n.value}}} = ${F(eq, 1)}`],
        ['If forty people copy from each other, that is one opinion written down forty times. A thesis is valuable when it differs, and knows why.', null],
      ]);
    }
    upd();
  }

  function vizScen(root) {
    const f = frame(root, 'Reward and risk on one line', 'The price is 45. There are three stories: 60 in the good one, 50 in the base case, 28 in the bad one. How likely are they?');
    const u = slider(f.ctr, { label: 'Chance of the good story', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Chance of the bad story', min: 0, max: 0.4, step: 0.05, value: 0.25, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Price', min: 25, max: 62, step: 1, value: 45, format: n0 }, upd);
    function upd() {
      const b = 1 - u.value - d.value, e = 60 * u.value + 50 * b + 28 * d.value, X = [[28, d.value, C2], [50, b, C1], [60, u.value, C3]];
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [20, 66], label: 'Value of the share in one year', format: n0 }, y: { domain: [0, 1], label: 'Chance', format: p0 }, legend: [{ label: 'price', color: C4 }, { label: 'expected value', color: MUTED }], series: [...X.map(x => ({ type: 'segment', from: [x[0], 0], to: [x[0], x[1]], color: x[2], width: 26 })), { type: 'vline', value: p.value, color: C4 }, { type: 'segment', from: [e, 0], to: [e, 1], color: MUTED, width: 2 }] });
      const up = (60 / p.value - 1), dn = 28 / p.value - 1;
      f.out.innerHTML = `<span>Expected value: <b>${n1(e)}</b></span><span>Expected return: <b>${p1(e / p.value - 1)}</b></span><span>Best / worst: <b>${p0(up)}</b> / <b>${p0(dn)}</b></span>`;
      explain(f.calc, [
        ['Expected value:', T`${F(u.value, 2)}\cdot 60 + ${F(b, 2)}\cdot 50 + ${F(d.value, 2)}\cdot 28 = ${F(e, 1)}`],
        ['Expected return:', T`\frac{${F(e, 1)}}{${p.value}} - 1 = ${P(e / p.value - 1, 1)}`],
        ['Worst case:', T`\frac{28}{${p.value}} - 1 = ${P(dn, 1)}`],
        ['The target price of 50 of the base case alone would suggest a gain. Together with the bad story the picture is much less attractive, and this belongs on the first page too.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq27/reports',
    kicker: 'CFA Level I 2027 · Equities · Module 11',
    title: 'Equity Analyst Research Reports',
    lead: 'The most beautiful model is worth nothing if nobody understands what it says. A research report is a bridge: it leads from the analyst’s desk to the investor’s decision. In this module we learn how to write it, how to read other people’s, and how to find out why two clever analysts come to different target prices.',
    tex: T`\text{expected return} = \frac{\htmlClass{c-beta}{\text{target}} - P_0 + \htmlClass{c-prem}{D}}{P_0}`,
    legend: [['c-beta', 'what we think it is worth in a year'], ['c-prem', 'dividend until then']],
    story: [
      ['re-thesis', '<path d="M60 8 A18 18 0 0 1 70 41 V48 H50 V41 A18 18 0 0 1 60 8 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M50 55 H70" stroke="var(--hero-accent)" stroke-width="4"/>', 'Thesis', 'What does the market get wrong?'],
      ['re-parts', '<rect x="34" y="6" width="52" height="52" fill="none" stroke="currentColor" stroke-width="3"/><path d="M42 18 H78" stroke="var(--hero-accent)" stroke-width="5"/><path d="M42 30 H78 M42 38 H78 M42 46 H64" stroke="currentColor" stroke-width="3"/>', 'Parts of the report', 'What is the reader looking for?'],
      ['re-side', '<circle cx="28" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="92" cy="32" r="16" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M48 32 H72 M66 26 L73 32 L66 38" stroke="currentColor" stroke-width="3" fill="none"/>', 'Sell side, buy side', 'Who writes for whom?'],
      ['re-diff', '<path d="M12 54 V34 H34 V54 M42 34 V22 H58 V34 M66 22 V12 H82 V22" fill="none" stroke="currentColor" stroke-width="3"/><rect x="90" y="12" width="18" height="42" fill="var(--hero-accent)"/>', 'Differences', 'Why are targets not the same?'],
    ],
    secs: [
      ['re-theory', 'Theory', 'Theory: return comes from the difference to expectations', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Investment thesis</b><p>A statement on why the market is wrong, and what will correct it.</p></div>
<div><b>Consensus</b><p>Average or median of analysts’ estimates.</p></div>
<div><b>Catalyst</b><p>An event that moves the price towards the value.</p></div>
<div><b>Target price</b><p>Estimated price at a given horizon, usually twelve months.</p></div>
<div><b>Recommendation</b><p>Buy, hold, sell; or relative to an index.</p></div>
<div><b>Initiation of coverage</b><p>The first, complete report on a company.</p></div>
<div><b>Disclosure</b><p>Publishing interests that may influence the analyst.</p></div>
<div><b>Reverse DCF</b><p>From the price back to the assumptions.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the bubble around 2000 famous analysts recommended internet companies publicly, while calling the same shares worthless in private e-mails. The bank behind them hoped for the companies’ share issues. In 2003 ten large banks paid more than 1.4 billion dollars in a joint settlement with the American authorities, and research had to be separated from investment banking. Every disclosure at the end of a report goes back to this story. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a “good company” is not yet a thesis</h3>
<p>If everybody knows that a company is good, it is already in the price. Return comes from a <b>deviation</b> from expectations. Therefore every good report first says what the market believes, and only then what we believe.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The target price reflects the analyst’s assumptions, and is not a prophecy.</b> Without a range it suggests false precision.</p>
<p><b>2. The consensus is not the average of independent opinions.</b> Analysts watch each other.</p>
<p><b>3. The horizon of the recommendation equals that of the reader.</b> For a different horizon the advice may be bad.</p>
<p><b>4. The analyst publishes every interest.</b> Hidden interests turn research into advertising.</p>
</div>
<viz cons>`],
      ['re-thesis', 'Thesis', 'Structure of a good thesis', T`
<ol class="steps">
<li><b>What does the market think?</b><p>Growth and margin contained in the price.</p></li>
<li><b>What do we think, and why is it different?</b><p>New information, or a different reading of the same information.</p></li>
<li><b>What will show it?</b><p>Catalyst and time.</p></li>
<li><b>How much is it worth?</b><p>Return, scenarios.</p></li>
<li><b>What would refute it?</b><p>A sign written down in advance.</p></li>
</ol>
<viz rev>`],
      ['re-parts', 'Parts of the report', 'Every part answers a question of the reader', T`
<table class="t"><tr><th>Part</th><th>Question of the reader</th></tr>
<tr><td><b>Recommendation, target price, horizon</b></td><td>What should I do?</td></tr>
<tr><td><b>Summary</b></td><td>Why?</td></tr>
<tr><td><b>Business, industry</b></td><td>Is it lasting?</td></tr>
<tr><td><b>Financial analysis, forecast</b></td><td>Where do I see it in the numbers?</td></tr>
<tr><td><b>Valuation</b></td><td>How much is it worth?</td></tr>
<tr><td><b>Risks, ESG, governance</b></td><td>What may ruin it?</td></tr>
<tr><td><b>Disclosures</b></td><td>Does the author have an interest?</td></tr></table>
<p><b>Types:</b> initiation is a complete report; after results a short one, built on the deviation from expectations; a thematic one follows a trend through several companies.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Expected total return</span>$$\frac{TP - P_0 + D}{P_0}$$</div></div>
<p>$TP$ is the target price. An <b>absolute</b> recommendation compares this with the required return, a <b>relative</b> one with the expected return of the sector or the index: a share expected to rise by 4% may be “underweight” if the index is expected to bring 10%.</p>
<viz scen>
<h3>A sample on half a page (imaginary company)</h3>
<div class="box key"><p><b>Danubia Tools. Buy, target 52, price 45, 12 months.</b> <i>The market</i> prices in 3% growth and an unchanged margin of 10%. <i>We</i> see 12%, because the share of service revenue grows from 20% to 30%. <i>Catalyst:</i> the first separate figures on services in the half-year report. <i>What would refute it:</i> less than 85% of service contracts renewed in two successive quarters. <i>Main risk:</i> demand of car makers. <i>Disclosure:</i> the analyst holds no position.</p></div>`],
      ['re-side', 'Sell side, buy side', 'Who writes, for whom, and from what money?', T`
<deal sides>
<table class="t"><tr><th></th><th>Sell side</th><th>Buy side</th></tr>
<tr><td>For whom?</td><td>clients</td><td>its own fund, confidential</td></tr>
<tr><td>Income</td><td>commission, relationships</td><td>management fee</td></tr>
<tr><td>Coverage</td><td>deep, few companies</td><td>wider, focused on decisions</td></tr>
<tr><td>Typical bias</td><td>optimism, access to the management</td><td>attachment to the position</td></tr></table>
<p><b>Protection:</b> separated investment banking, quiet periods, published holdings and distribution of ratings (in the USA FINRA Rule 2241). In the EU, research and execution may be paid for together again since June 2026.</p>
<viz buy>
<h3>Report of a short seller</h3>
<p>The author sells the share first, and publishes afterwards. It is useful, because negative information has few advocates. The task of the reader: check the facts, take the author’s position into account, and compare it with the company’s answer.</p>`],
      ['re-diff', 'Differences', 'Why is the target price of two analysts different?', T`
<p>We break it down in this order: <b>revenue → margin → need for capital → financing → required return and multiple → horizon.</b></p>
<viz fall>
<viz grid>
<div class="box warn"><p>Analysts often adjust the discount rate until the target price is “acceptable”. If the target moves with the price from report to report, it is not a forecast, but a mirror.</p></div>`],
      ['re-prac', 'In practice', 'How is it done in practice? The day of the results', T`
<ol class="steps">
<li><b>7:00</b><span class="who">company</span><p>Publishes its quarterly results. Revenue +6%, consensus +5%. Profit 2% below.</p></li>
<li><b>7:05</b><span class="who">sell-side analyst</span><p>First line to clients: “Revenue good, margin weak because of freight costs.”</p></li>
<li><b>8:30</b><p>Conference call. The question everybody is waiting for: is the freight cost one-off?</p></li>
<li><b>9:00</b><p>Opening: −4%.</p></li>
<li><b>11:00</b><p>Model updated: margin from 12% to 11.5%, target from 52 to 50. Rating remains.</p></li>
<li><b>12:00</b><span class="who">supervisor</span><p>Approves the report: checks facts, disclosures, and that estimates are not presented as facts.</p></li>
<li><b>15:00</b><span class="who">buy-side analyst</span><p>Has read eleven reports. “Everybody writes about freight. Nobody mentions that inventory grew by 30%.” Buys nothing.</p></li>
</ol>`],
    ],
    deals: {
      sides: { w: 740, h: 330, aria: 'Who pays for research?', nodes: { S: { x: 120, y: 60, label: 'Sell-side analyst', sub: 'at a broker', kind: 'bank', w: 170 }, B: { x: 610, y: 60, label: 'Buy-side analyst', sub: 'at a fund manager', kind: 'me', w: 170 }, C: { x: 120, y: 240, label: 'Company', sub: 'results, access', kind: 'mkt', w: 170 }, F: { x: 610, y: 240, label: 'Investors', sub: 'own the fund', kind: 'mkt', w: 170 } }, edges: [{ from: 'S', to: 'B', label: 'report', color: 'c1', lane: 1 }, { from: 'B', to: 'S', label: 'commission or research fee', color: 'c3', lane: 1 }, { from: 'C', to: 'S', label: 'information', color: 'c4' }, { from: 'F', to: 'B', label: 'fee', color: 'c3' }], caption: 'The sell-side analyst depends on the company for access and on clients for income: both push towards optimism.' },
    },
    viz: { cons: vizCons, rev: vizRev, scen: vizScen, buy: vizBuy, fall: vizFall, grid: vizGrid },
    qa: [
      ['Why are sell recommendations rare on the sell side?', 'More clients can buy than can sell, because most of them do not own the share. The management of the company may restrict access, and the bank hopes for business. In addition, analysts start covering companies they like. Regulation moderates this, but does not eliminate it. So a change of the recommendation and revisions of estimates say more than its level.', ['more buyers than holders', 'access, banking business', 'watch the changes']],
      ['What is the difference between an absolute and a relative recommendation?', 'An absolute one compares expected return with the required return of the share, a relative one with that of the sector or index. A share expected to rise may be underweight if the others rise more. The user has to match it with their own goal: someone measured against an index needs the relative one, someone who can hold cash needs the absolute one.', ['own required return', 'sector or index', 'goal of the user']],
      ['How do you compare two different target prices?', 'I rebuild both models with the same structure, and replace the assumptions one by one: revenue, margin, investment, discount rate, multiple, horizon. This gives how much of the difference is due to which one. Then I only examine the largest one with facts. The order influences the breakdown, therefore I state it.', ['replace one by one', 'find the largest cause', 'order matters']],
      ['What use is a reverse DCF?', 'It turns the question round: which growth or margin has to be believed for the present price? The result can be compared with history, the industry and the economy. So we do not argue about a target price but about a belief, and we avoid adjusting our own model to the price without noticing it.', ['implied assumptions', 'compare with reality', 'avoids anchoring']],
      ['How should the report of an activist short seller be read?', 'It has an interest in the fall of the price, but this does not make its facts false. The verifiable statements must be separated from opinions, and checked in original documents. The reply of the company is worth as much as the evidence in it. The fact and direction of the author’s position should be disclosed; the report may be a useful counterweight to optimistic analysts.', ['interest disclosed', 'facts vs opinions', 'company reply']],
    ],
    probs: [
      ['Expected return', 'Price 45, target 52, dividend 1.5. Required return 10%.', [
        ['Return', T`$$\frac{52 - 45 + 1.5}{45} = 18.9\%$$`],
        ['Excess', T`$$18.9\% - 10\% = 8.9\text{ points}$$`]]],
      ['What does the price assume?', 'Price 45, FCFE₁ = 1.8, required return 10%.', [
        ['Growth', T`$$10\% - \frac{1.8}{45} = 6\%$$`],
        ['Judgement', 'Forever, this is above the nominal growth of the economy: the price contains high growth or lower risk.']]],
      ['Breaking down two target prices', 'FCFE₁ = 4. A: r = 9%, g = 3%. B: r = 8.5%, g = 4%.', [
        ['A', T`$$\frac{4}{0.06} = 66.7$$`],
        ['With the growth of B', T`$$\frac{4}{0.05} = 80.0\quad(+13.3)$$`],
        ['With the required return of B too', T`$$\frac{4}{0.045} = 88.9\quad(+8.9)$$`],
        ['Lesson', '60% of the difference of 22 comes from one percentage point of growth.']]],
      ['Relative recommendation', 'The share is expected to bring 4%, the index 10%.', [
        ['Verdict', 'Underweight, although its price is rising.'],
        ['For an absolute investor', 'It depends on the required return: at 9% they would not buy it either.']]],
      ['Scenarios', 'Values 60 (30%), 50 (45%), 28 (25%). Price 45.', [
        ['Expected value', T`$$18 + 22.5 + 7 = 47.5\ \Rightarrow\ +5.6\%$$`],
        ['Worst case', T`$$\frac{28}{45} - 1 = -37.8\%$$ The ratio of reward and risk is weak.`]]],
      ['Margin or growth?', 'Revenue 1,000, tax 25%, 50 shares, P/E 14. Growth 6%, margin 12%. What is worth more: a margin of 14% or growth of 9%?', [
        ['Base', T`$$\frac{1060\cdot 0.12\cdot 0.75}{50}\cdot 14 = 26.7$$`],
        ['Margin of 14%', T`$$31.2\quad(+4.5)$$`],
        ['Growth of 9%', T`$$27.5\quad(+0.8)$$ The argument should be about the margin.`]]],
    ],
    mcq: [
      ['Expected return 6%, index 9%. Relative recommendation:', ['overweight', 'neutral', 'underweight'], 2, 'It lags behind the index.'],
      ['A confidential report for internal use:', ['sell side', 'buy side', 'short report'], 1, 'For its own fund.'],
      ['Price 50, FCFE₁ 2, r = 9%. Growth in the price:', ['4%', '5%', '11%'], 1, '9% − 4%.'],
      ['Price 30, target 33, dividend 0.6. Return:', ['10%', '11%', '12%'], 2, '3.6/30.'],
      ['Two analysts expect equal earnings, but their targets differ by 20%. The cause is in:', ['revenue', 'the multiple or the discount rate', 'the margin'], 1, 'Earnings are the same.'],
      ['Which is an investment thesis?', ['“The company is a market leader.”', '“The market expects a 10% margin, but service revenue will raise it to 12% within a year.”', '“The management is experienced.”'], 1, 'Difference to expectations, with time.'],
      ['Which contains more information as a rule?', ['a buy rating kept for years', 'a downgrade', 'the length of the report'], 1, 'Rare and costly for the analyst.'],
      ['Quiet periods and separated banking serve to:', ['reduce conflicts of interest', 'raise target prices', 'speed up trading'], 0, 'Investment bankers earn from the companies that the analysts judge. Separation and quiet periods prevent that income from influencing the opinion.'],
      ['Errors of analysts are strongly correlated. More analysts improve the consensus:', ['a lot', 'only a little', 'without limit'], 1, 'The common error remains.'],
      ['An estimate presented as a fact violates mostly the Standard on:', ['communication with clients', 'market manipulation', 'referral fees'], 0, 'Distinguish between fact and opinion.'],
      ['The report published after quarterly results concentrates on:', ['the history of the company', 'deviation from expectations', 'the whole industry'], 1, 'The background is already known from the initiation report, so after results the reader needs to know what differed from expectations and how the estimates change.'],
      ['A short seller’s report is:', ['forbidden', 'useful, but the author’s interest must be considered', 'always false'], 1, 'A short seller gains if the price falls, so the author has an interest. The facts in the report may still be correct and should be checked rather than ignored.'],
    ],
    sum: {
      formTitle: 'Which formula when?',
      formulas: [['expected total return', T`$\dfrac{TP - P_0 + D}{P_0}$`, 'within the horizon'], ['growth in the price', T`$g = r - \dfrac{FCFE_1}{P_0}$`, 'constant growth'], ['expected value of scenarios', T`$\sum p_i V_i$`, 'chances add up to 1']],
      mistakes: [['“Good company” as a thesis.', 'The difference to expectations is needed.'], ['Dividend left out of the return.', 'Add it.'], ['Target price without a range.', 'Scenarios and sensitivity.'], ['Consensus as independent opinions.', 'They copy each other.']],
      terms: [['investment thesis', 'why the market is wrong and what corrects it'], ['price target', 'estimated price at a horizon'], ['sell-side / buy-side', 'for clients / for its own fund'], ['consensus', 'average of analysts’ estimates'], ['initiation of coverage', 'first complete report'], ['reverse DCF', 'assumptions contained in the price']],
      goals: [['Elements of a report', '<a href="#re-thesis">Part 1</a>, <a href="#re-parts">Part 2</a>, T2, P1, P4–P5'], ['Sell side and buy side', '<a href="#re-side">Part 3</a>, T1, T5'], ['Differences between valuations', '<a href="#re-diff">Part 4</a>, T3–T4, P2–P3, P6']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>, without a direct counterpart in the 2026 curriculum. Related chapters: <a href="#/cfa1eth/guide2">Ethics: Guidance for Standards IV to VII</a>, <a href="#/cfa1eq27/forecasting">Financial Statement Forecasting</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { TP: ['Target price', ''], P0: ['Price today', ''], D: ['Dividend until the horizon', ''], g: ['Growth contained in the price', ''], r: ['Required return', ''], fe: ['Free cash flow to equity next year', ''], pi: ['Probability of scenario i', ''], Vi: ['Value in scenario i', ''] },
    symbols: [[/(?<![A-Za-z\\])TP/, 'TP'], ['P_0', 'P0'], ['D', 'D'], [/(?<![A-Za-z\\])FCFE_1/, 'fe'], ['p_i', 'pi'], ['V_i', 'Vi']],
    terms: [['conference call', 'Telephone conference in which the management answers analysts.'], ['downgrade', 'Changing a recommendation for the worse.'], ['underweight', 'Hold less than its weight in the index.'], ['quiet period', 'Time during which the analyst may not publish, for example around a share issue.'], ['margin', 'Profit divided by revenue.'], ['P/E', 'Price divided by earnings per share.']],
  });
})();
