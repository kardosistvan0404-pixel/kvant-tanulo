/* CFA Level II · Portfolio Management · Analysis of Active Portfolio Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, rng, normal, normCdf, mols, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizVal(root) {
    const f = frame(root, 'Value added: allocation or selection?', 'Benchmark 60% shares, 40% bonds. Benchmark returns: shares 8%, bonds 3%.');
    const w = slider(f.ctr, { label: 'Shares in our portfolio', min: 0.3, max: 0.9, step: 0.05, value: 0.7, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Our return on shares', min: -0.05, max: 0.2, step: 0.005, value: 0.09, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Our return on bonds', min: -0.05, max: 0.12, step: 0.005, value: 0.025, format: p1 }, upd);
    function upd() {
      const d = w.value - 0.6, al = d * 0.08 - d * 0.03, se = w.value * (a.value - 0.08) + (1 - w.value) * (b.value - 0.03), t = al + se, M = Math.max(Math.abs(al), Math.abs(se), Math.abs(t), 0.001), z = (l, x, c) => ({ label: l, off: x < 0 ? 50 - Math.abs(x) / M * 50 : 50, w: Math.abs(x) / M * 50, color: c || (x < 0 ? C2 : C3), text: p2(x) });
      f.plot.innerHTML = bars([z('Asset allocation', al), z('Security selection', se), z('Value added', t, C1)]);
      f.out.innerHTML = `<span>Portfolio: <b>${p2(0.06 + t)}</b></span><span>Benchmark: <b>6.00%</b></span><span>Value added: <b>${p2(t)}</b></span>`;
      explain(f.calc, [
        ['Allocation: active weight × benchmark return.', T`${PP(d, 0)}\cdot 8\% ${d > 0 ? '-' : '+'} ${P(Math.abs(d), 0)}\cdot 3\% = ${P(al, 2)}`],
        ['Selection: our weight × (our return − return of the asset class).', T`${P(w.value, 0)}\cdot(${P(a.value, 1)} - 8\%) + ${P(1 - w.value, 0)}\cdot(${P(b.value, 1)} - 3\%) = ${P(se, 2)}`],
        ['Together:', T`${P(al, 2)} + (${P(se, 2)}) = ${P(t, 2)}`],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'How much of the active fund should we buy?', 'Benchmark: excess return 6%, volatility 15% (Sharpe ratio 0.40). We mix it with an active fund.');
    const i = slider(f.ctr, { label: 'Information ratio of the fund', min: 0.05, max: 1, step: 0.05, value: 0.3, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Active risk of the fund', min: 0.02, max: 0.25, step: 0.005, value: 0.08, format: p1 }, upd);
    const w = slider(f.ctr, { label: 'Weight of the active fund', min: 0, max: 2, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const g = s => (0.06 + i.value * s) / Math.sqrt(0.0225 + s * s), so = i.value / 0.4 * 0.15, top = Math.sqrt(0.16 + i.value ** 2), s = w.value * a.value, xm = Math.max(0.2, so * 1.5, s * 1.05);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, xm], label: 'Active risk of the mixture', format: p0 }, y: { domain: [Math.min(0.2, g(xm) * 0.95), top * 1.08], label: 'Sharpe ratio', format: n2 }, series: [{ type: 'hline', value: 0.4, color: MUTED }, { type: 'line', data: linspace(0, xm, 120).map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[so, top]], color: C3, r: 8 }, { type: 'points', data: [[s, g(s)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Our mixture: Sharpe <b>${n3(g(s))}</b></span><span>Best: Sharpe <b>${n3(top)}</b> at active risk <b>${p1(so)}</b></span><span>Best weight of the fund: <b>${p0(so / a.value)}</b></span>`;
      explain(f.calc, [
        ['Optimal active risk:', T`\sigma_A^{*} = \frac{IR}{SR_B}\,\sigma_B = \frac{${F(i.value, 2)}}{0.40}\cdot 15\% = ${P(so, 2)}`],
        ['The fund has more or less than this, so we mix it with the benchmark:', T`\frac{${P(so, 2)}}{${P(a.value, 1)}} = ${P(so / a.value, 0)}`],
        ['The best Sharpe ratio attainable:', T`\sqrt{0.40^2 + ${F(i.value, 2)}^2} = ${F(top, 3)}`],
        ['Only the information ratio of the fund decides, not how aggressive it is: active risk can be adjusted by mixing. A weight above 100% would need short selling of the benchmark.', null],
      ]);
    }
    upd();
  }

  function vizLaw(root) {
    const f = frame(root, 'The fundamental law: skill × width × freedom', 'Which one is worth increasing?');
    const c = slider(f.ctr, { label: 'IC, skill', min: 0, max: 0.2, step: 0.005, value: 0.05, format: n3 }, upd);
    const b = slider(f.ctr, { label: 'BR, independent decisions a year', min: 1, max: 1000, step: 1, value: 200, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'TC, freedom', min: 0, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Active risk', min: 0.01, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const I = c.value * Math.sqrt(b.value), R = I * t.value, X = linspace(1, 1000, 100), hi = Math.max(0.1, c.value * Math.sqrt(1000)) * 1.08;
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 1000], label: 'Breadth', format: n0 }, y: { domain: [0, hi], label: 'Information ratio', format: n2 }, legend: [{ label: 'without constraints', color: MUTED }, { label: 'with constraints', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, c.value * Math.sqrt(x)]), color: MUTED, width: 2, dash: true }, { type: 'line', data: X.map(x => [x, t.value * c.value * Math.sqrt(x)]), color: C1, width: 3 }, { type: 'points', data: [[b.value, R]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>IR without constraints: <b>${n2(I)}</b></span><span>IR: <b>${n2(R)}</b></span><span>Expected active return: <b>${p2(R * s.value)}</b></span>`;
      explain(f.calc, [
        ['Without constraints (Grinold):', T`IR^{*} = IC\cdot\sqrt{BR} = ${F(c.value, 3)}\cdot\sqrt{${b.value}} = ${F(I, 2)}`],
        ['With constraints (Clarke, de Silva, Thorley):', T`IR = TC\cdot IR^{*} = ${F(t.value, 2)}\cdot ${F(I, 2)} = ${F(R, 2)}`],
        ['Expected active return:', T`E(R_A) = IR\cdot\sigma_A = ${F(R, 2)}\cdot ${P(s.value, 1)} = ${P(R * s.value, 2)}`],
        ['Doubling skill doubles the result. Breadth has to be quadrupled for the same.', null],
      ]);
    }
    upd();
  }

  function vizBr(root) {
    const f = frame(root, 'How many decisions are really independent?', 'Buying ten bank shares is not ten decisions. If decisions correlate, breadth shrinks.');
    const n = slider(f.ctr, { label: 'Number of positions', min: 1, max: 300, step: 1, value: 100, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of the decisions', min: 0, max: 0.8, step: 0.01, value: 0.05, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'IC', min: 0.01, max: 0.2, step: 0.005, value: 0.05, format: n3 }, upd);
    function upd() {
      const g = k => k / (1 + (k - 1) * r.value), B = g(n.value), lim = r.value > 0 ? 1 / r.value : Infinity, X = linspace(1, 300, 299);
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [0, 300], label: 'Number of positions', format: n0 }, y: { domain: [0, Math.max(5, g(300) * 1.1)], label: 'Effective breadth', format: n0 }, series: [{ type: 'line', data: X.map(k => [k, g(k)]), color: C1, width: 3 }, ...(lim < g(300) * 1.1 ? [{ type: 'hline', value: lim, color: MUTED }] : []), { type: 'points', data: [[n.value, B]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Effective breadth: <b>${n1(B)}</b></span><span>IR: <b>${n2(c.value * Math.sqrt(B))}</b> instead of ${n2(c.value * Math.sqrt(n.value))}</span>`;
      explain(f.calc, [
        ['Effective breadth:', T`BR = \frac{N}{1 + (N - 1)\rho} = \frac{${n.value}}{1 + ${n.value - 1}\cdot ${F(r.value, 2)}} = ${F(B, 1)}`],
        [r.value > 0 ? `However many positions are added, it never exceeds 1/ρ = ${n1(lim)}.` : 'With zero correlation every position counts.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'Market timer or stock picker?', 'One timing decision per quarter, against many small ones.');
    const p = slider(f.ctr, { label: 'Timer is right', min: 0.5, max: 0.8, step: 0.01, value: 0.58, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Timing decisions a year', min: 1, max: 52, step: 1, value: 4, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'IC of the picker', min: 0.005, max: 0.1, step: 0.005, value: 0.03, format: n3 }, upd);
    const b = slider(f.ctr, { label: 'Picker’s decisions a year', min: 10, max: 1000, step: 10, value: 400, format: n0 }, upd);
    function upd() {
      const i = 2 * p.value - 1, A = i * Math.sqrt(n.value), B = c.value * Math.sqrt(b.value), M = Math.max(A, B, 0.01), need = c.value > 0 ? (A / c.value) ** 2 : 0;
      f.plot.innerHTML = bars([{ label: 'Timer: IR', w: A / M * 100, color: C4, text: n2(A) }, { label: 'Picker: IR', w: B / M * 100, color: C1, text: n2(B) }]);
      f.out.innerHTML = `<span>IC of the timer: <b>${n2(i)}</b></span><span>The picker is right on how many occasions? About <b>${p1((1 + c.value) / 2)}</b></span><span>Decisions the picker needs for the same IR: <b>${n0(need)}</b></span>`;
      explain(f.calc, [
        ['Information coefficient from the proportion of right decisions:', T`IC = 2\cdot ${F(p.value, 2)} - 1 = ${F(i, 2)}`],
        ['Timer:', T`${F(i, 2)}\cdot\sqrt{${n.value}} = ${F(A, 2)}`],
        ['Picker:', T`${F(c.value, 3)}\cdot\sqrt{${b.value}} = ${F(B, 2)}`],
        ['A tiny advantage repeated often is worth as much as great talent used rarely, and is easier to believe.', null],
      ]);
    }
    upd();
  }

  function vizReal(root) {
    const f = frame(root, 'Forecast and reality: IC and TC in pictures', '60 shares. Horizontal: forecast. Vertical: realised active return (both standardised).');
    const c = slider(f.ctr, { label: 'Skill (true correlation)', min: 0, max: 0.9, step: 0.05, value: 0.3, format: n2 }, upd);
    let seed = 6; button(f, 'Next year', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), D = Array.from({ length: 60 }, () => { const a = normal(R); return [a, c.value * a + Math.sqrt(1 - c.value ** 2) * normal(R)]; }), m = k => D.reduce((s, d) => s + d[k], 0) / 60, mx = m(0), my = m(1), sxy = D.reduce((s, d) => s + (d[0] - mx) * (d[1] - my), 0), sx = D.reduce((s, d) => s + (d[0] - mx) ** 2, 0), sy = D.reduce((s, d) => s + (d[1] - my) ** 2, 0), r = sxy / Math.sqrt(sx * sy), b = sxy / sx;
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [-3, 3], label: 'Forecast', format: n0 }, y: { domain: [-3.5, 3.5], label: 'Realised', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 0, color: MUTED }, { type: 'points', data: D.filter(d => Math.abs(d[0]) < 3 && Math.abs(d[1]) < 3.5), color: C1, r: 4 }, { type: 'line', data: [-3, 3].map(x => [x, my + b * (x - mx)]), color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Realised IC this year: <b>${n2(r)}</b></span><span>True IC: ${n2(c.value)}</span>`;
      explain(f.calc, [
        ['IC is the correlation of the points (risk-weighted).', T`IC_R = ${F(r, 2)}`],
        ['With an IC of 0.05, which is already good, the eye sees nothing in the cloud. Set it, and press the button several times: in one year out of three it even seems negative.', null],
        ['TC is a similar correlation, between the optimal and the actual active weights.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2pm/active', level: 'II',
    kicker: 'CFA Level II · Portfolio Management',
    title: 'Analysis of Active Portfolio Management',
    lead: 'What makes an active manager good? Not that they are right often: 52% is enough. But then they have to decide often, on different things, and be allowed to act on it. These three together, skill, breadth and freedom, form a formula with which every manager’s promise can be recalculated.',
    tex: T`IR = \htmlClass{c-beta}{TC}\cdot\htmlClass{c-prem}{IC}\cdot\sqrt{BR}`,
    legend: [['c-beta', 'freedom: how far the portfolio may follow the forecasts'], ['c-prem', 'skill: correlation of forecast and reality']],
    story: [
      ['ac-val', '<rect x="22" y="22" width="26" height="32" fill="currentColor" opacity=".6"/><rect x="66" y="12" width="26" height="10" fill="var(--hero-accent)"/><rect x="66" y="22" width="26" height="32" fill="currentColor" opacity=".6"/>', 'Value added', 'Allocation, selection'],
      ['ac-ir', '<path d="M14 52 C36 10 70 8 106 34" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="62" cy="17" r="7" fill="var(--hero-accent)"/><path d="M62 24 V54" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="4 4"/>', 'Sharpe and information ratio', 'Optimal active risk'],
      ['ac-law', '<circle cx="28" cy="32" r="13" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="13" fill="var(--hero-accent)"/><circle cx="92" cy="32" r="13" fill="none" stroke="currentColor" stroke-width="3"/>', 'Fundamental law', 'IC, BR, TC'],
      ['ac-use', '<path d="M12 50 L30 42 L46 46 L64 30 L82 34 L106 12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 54 H108" stroke="currentColor" stroke-width="3"/>', 'Application', 'Timing, sectors, limits'],
    ],
    secs: [
      ['ac-theory', 'Theory', 'Theory: what do we pay the manager for?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Benchmark</b><p>What would be obtained cheaply without a manager.</p></div>
<div><b>Active weight</b><p>Weight in the portfolio minus weight in the benchmark. The sum is zero.</p></div>
<div><b>Active return</b><p>Value added: portfolio − benchmark.</p></div>
<div><b>Active risk</b><p>Standard deviation of active return.</p></div>
<div><b>IR, information ratio</b><p>Active return / active risk.</p></div>
<div><b>IC, information coefficient</b><p>Correlation of forecasts and results.</p></div>
<div><b>BR, breadth</b><p>Number of independent decisions a year.</p></div>
<div><b>TC, transfer coefficient</b><p>Correlation of optimal and actual active weights.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1989 <b>Richard Grinold</b> asked what the information ratio depends on, and arrived at the “fundamental law”: on skill and on the square root of the number of chances. It is the logic of a casino: the house wins only one or two percent on each bet, but plays a million times. In 2002 <b>Clarke, de Silva and Thorley</b> added what every manager had known: rules of the client (no short selling, sector limits) let through only part of the knowledge. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>All managers together hold the market, so before costs active management is a zero-sum game. To win, one needs an advantage, and the advantage has to be translated into a portfolio. The formula tells how large it must be.</p>
<deal chain>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. IC is known.</b> Managers overestimate it, and it changes with time and market.</p>
<p><b>2. Decisions are independent.</b> Shares of one sector, or a decision renewed every month, are hardly that.</p>
<p><b>3. The benchmark is appropriate.</b> It represents the market, can be replicated cheaply, and its weights are known in advance.</p>
<p><b>4. Costs are zero.</b> Large breadth means large turnover, and this eats up a part of the result.</p>
</div>`],
      ['ac-val', 'Value added', 'Value added and its sources', T`
<viz val>
<div class="fgrid">
<div class="fcard"><span class="flabel">Value added</span>$$R_A = \sum_i \Delta w_i R_i$$</div>
<div class="fcard"><span class="flabel">Allocation + selection</span>$$\footnotesize \sum_j \Delta w_j R_{B,j} + \sum_j w_{P,j}(R_{P,j} - R_{B,j})$$</div>
</div>
<p><b>Attention:</b> active return (portfolio − benchmark) is not the same as alpha (where the benchmark is multiplied by beta). The two agree if beta is 1.</p>`],
      ['ac-ir', 'Sharpe and information ratio', 'Sharpe ratio, information ratio, optimal active risk', T`
<table class="t"><tr><th></th><th>Sharpe ratio</th><th>Information ratio</th></tr>
<tr><td>Question</td><td>excess return above the riskless rate per total risk</td><td>excess return above the benchmark per active risk</td></tr>
<tr><td>Adding cash or leverage</td><td>unchanged</td><td>changes</td></tr>
<tr><td>Larger active weights in the same proportions</td><td>changes</td><td>unchanged</td></tr>
<tr><td>Closet index fund</td><td>like the index</td><td>near zero, negative after fees</td></tr>
<tr><td>Market-neutral fund measured against cash</td><td colspan="2">the two are equal</td></tr></table>
<viz opt>
<div class="fgrid">
<div class="fcard"><span class="flabel">Optimal active risk</span>$$\sigma_A^{*} = \frac{IR}{SR_B}\,\sigma_B$$</div>
<div class="fcard"><span class="flabel">Attainable Sharpe ratio</span>$$SR_P^2 = SR_B^2 + IR^2$$</div>
</div>
<div class="box key"><b>Consequence.</b> Every investor should choose the manager with the highest information ratio, whatever their risk aversion. Risk aversion is adjusted afterwards, by mixing with the benchmark and cash.</div>`],
      ['ac-law', 'Fundamental law', 'The fundamental law of active management', T`
<viz law>
<div class="fgrid">
<div class="fcard"><span class="flabel">Grinold rule: expected active return of a share</span>$$\mu_i = IC\cdot\sigma_i\cdot S_i$$</div>
<div class="fcard"><span class="flabel">Optimal active weight</span>$$\Delta w_i^{*} = \frac{\mu_i}{\sigma_i^2}\cdot\frac{\sigma_A}{IC\sqrt{BR}}$$</div>
</div>
<p>The higher the forecast and the smaller the risk, the larger the weight. S is the score, a standardised opinion.</p>
<table class="t"><tr><th></th><th>Without constraints (TC = 1)</th><th>With constraints</th></tr>
<tr><td>Information ratio</td><td>IC · √BR</td><td>TC · IC · √BR</td></tr>
<tr><td>Expected active return</td><td>IC · √BR · σ_A</td><td>TC · IC · √BR · σ_A</td></tr>
<tr><td>Optimal active risk</td><td>IR*/SR_B · σ_B</td><td>TC · IR*/SR_B · σ_B</td></tr>
<tr><td>Best squared Sharpe ratio</td><td>SR_B² + IR*²</td><td>SR_B² + TC² · IR*²</td></tr></table>
<viz real>
<p><b>Afterwards:</b> expected result with realised skill is TC · IC_R · √BR · σ_A; the rest is noise. In the variation of the result, realised IC explains a proportion of TC², constraints and chance 1 − TC². With a TC of 0.5 the result tells little about skill: only a quarter.</p>`],
      ['ac-use', 'Application', 'Timing, sector rotation, practical limits', T`
<viz time>
<viz br>
<h3>Sector rotation</h3>
<p>With two sectors one decision per period is made: which will be better. If the two have volatilities σ₁, σ₂ and correlation ρ, the risk of the difference is √(σ₁² − 2ρσ₁σ₂ + σ₂²). With active weight Δw on one and −Δw on the other, active risk is Δw times this.</p>
<div class="fcard"><span class="flabel">Active weight for a chosen active risk</span>$$\Delta w = \frac{\sigma_A}{\sqrt{\sigma_1^2 - 2\rho\sigma_1\sigma_2 + \sigma_2^2}}$$</div>
<p><b>Example.</b> Volatilities 16% and 12%, correlation 0.5: risk of the difference is √(0.0256 − 0.0192 + 0.0144) = 14.4%. For an active risk of 3% the active weight is 3/14.4 = 20.8%: with a 60/40 benchmark, 80.8/19.2 if we favour the first sector, 39.2/60.8 if the second. With 55% right decisions, quarterly: IC = 0.10, IR = 0.10 · √4 = 0.20, expected active return 0.6% a year.</p>
<div class="box warn"><b>Two weak points of the law.</b> Estimate of IC in advance (biased, uncertain, varying). Independence of decisions (fewer than they seem).</div>`],
      ['ac-prac', 'In practice', 'How is it done in practice? Recalculating a promise', T`
<ol class="steps">
<li><b>Offer</b><span class="who">manager</span><p>“An active return of 3% with 4% active risk, from 50 shares, changed quarterly.”</p></li>
<li><b>Information ratio</b><span class="who">consultant</span><p>3/4 = 0.75: this belongs to the best few percent.</p></li>
<li><b>Breadth</b><p>50 · 4 = 200 on paper. But positions last a year on average, and concentrate on four sectors: rather 40.</p></li>
<li><b>Freedom</b><p>No short selling: TC about 0.5.</p></li>
<li><b>Skill needed</b><p>0.75/(0.5 · √40) = 0.24. This would mean 62% right decisions. Not credible.</p></li>
<li><b>Realistic</b><p>IC 0.06: IR = 0.5 · 0.06 · 6.3 = 0.19, active return 0.76%. Fee 0.65%.</p></li>
<li><b>Question back</b><p>“Could you manage it with short positions up to 30%?” TC would be 0.75, IR 0.28.</p></li>
</ol>`],
    ],
    deals: {
      chain: { w: 740, h: 130, aria: 'From forecast to value added', nodes: { A: { x: 95, y: 60, label: 'Forecast', sub: 'opinion on shares', kind: 'me', w: 145 }, B: { x: 290, y: 60, label: 'Optimal weights', sub: 'without constraints', kind: 'mkt', w: 160 }, C: { x: 485, y: 60, label: 'Actual weights', sub: 'with constraints', kind: 'mkt', w: 150 }, D: { x: 665, y: 60, label: 'Result', sub: 'active return', kind: 'bank', w: 125 } }, edges: [{ from: 'A', to: 'B', label: '', color: 'c1' }, { from: 'B', to: 'C', label: 'TC', color: 'c4' }, { from: 'C', to: 'D', color: 'c3' }], caption: 'IC compares the first with the last: were we right? TC compares the two in the middle: could we do what we wanted?' },
    },
    viz: { val: vizVal, opt: vizOpt, law: vizLaw, br: vizBr, time: vizTime, real: vizReal },
    qa: [
      ['How do the Sharpe ratio and the information ratio differ?', 'The Sharpe ratio divides return above the riskless rate by total risk, and is not affected by cash or leverage. The information ratio divides return above the benchmark by active risk; it does not change if all active weights are increased proportionately, but does change with the addition of cash. The first evaluates a whole portfolio, the second the active decisions.', ['riskless rate vs. benchmark', 'cash', 'aggressiveness']],
      ['Explain the elements of the fundamental law.', 'The information ratio is the product of the transfer coefficient, the information coefficient and the square root of breadth. IC is the risk-weighted correlation of forecast and realised active returns, that is skill. Breadth is the number of independent decisions a year. TC is the correlation of optimal and actual active weights, showing how much constraints hold back.', ['IC: skill', 'BR: independent', 'TC: constraints']],
      ['Why does every investor choose the manager with the highest information ratio?', 'Because the square of the best attainable Sharpe ratio is the sum of the squares of the benchmark’s Sharpe ratio and the information ratio. The active risk of the manager does not matter, as it can be adjusted by mixing with the benchmark. Risk aversion influences only how much of the resulting portfolio and how much riskless asset are held.', ['SR² = SR_B² + IR²', 'mixing', 'risk aversion separately']],
      ['Compare the chances of a market timer and a stock picker.', 'A timer makes few decisions a year, so needs a high information coefficient, that is a high proportion of right decisions. A stock picker makes hundreds of partly independent decisions, so a minimal advantage is enough for the same information ratio. In the case of the picker, however, correlation of decisions reduces effective breadth.', ['IC = 2p − 1', 'square root of breadth', 'independence']],
      ['What are the practical limits of the fundamental law?', 'IC is estimated in advance, usually with overconfidence, and varies with time and market segment. Breadth is smaller than the number of positions, since decisions correlate among shares and in time. The law ignores transaction costs, and constraints weaken the relationship between skill and result.', ['ex ante IC uncertain', 'lack of independence', 'costs']],
    ],
    probs: [
      ['Value added', 'Benchmark 50/50 of two asset classes with returns 9% and 2%. Portfolio 65/35, own returns 8% and 4%. Allocation and selection?', [
        ['Allocation', T`$$0.15\cdot 9 - 0.15\cdot 2 = 1.05\%$$`],
        ['Selection', T`$$0.65\cdot(8 - 9) + 0.35\cdot(4 - 2) = 0.05\%$$`],
        ['Check', T`$$0.65\cdot 8 + 0.35\cdot 4 - 5.5 = 6.6 - 5.5 = 1.10\%$$`]]],
      ['Optimal mixture', 'Active fund: IR 0.25, active risk 10%. Benchmark: Sharpe ratio 0.50, volatility 16%. Optimal active risk, weight of the fund, Sharpe ratio?', [
        ['Active risk', T`$$\frac{0.25}{0.50}\cdot 16\% = 8\%$$`],
        ['Weight', T`$$8/10 = 80\%$$ fund, $20\%$ benchmark.`],
        ['Sharpe ratio', T`$$\sqrt{0.25 + 0.0625} = 0.559$$`]]],
      ['Fundamental law', 'IC 0.04, 225 independent decisions, TC 0.7, active risk 5%. IR, active return? Without constraints?', [
        ['Without constraints', T`$$0.04\cdot 15 = 0.60,\qquad 0.60\cdot 5\% = 3.0\%$$`],
        ['With constraints', T`$$0.7\cdot 0.60 = 0.42,\qquad 2.1\%$$`]]],
      ['Timer', 'Right in 60% of monthly decisions. IR? How many quarterly decisions would need what proportion for the same?', [
        ['Monthly', T`$$IC = 0.20,\qquad IR = 0.20\cdot\sqrt{12} = 0.69$$`],
        ['Quarterly', T`$$IC = 0.69/2 = 0.346\ \Rightarrow\ p = 67\%$$`]]],
      ['Grinold rule', 'IC 0.1, score +1.5 for a share with an active volatility of 20%. Expected active return? BR = 36, active risk 6%: optimal active weight?', [
        ['Return', T`$$0.1\cdot 20\%\cdot 1.5 = 3.0\%$$`],
        ['Weight', T`$$\frac{0.03}{0.04}\cdot\frac{0.06}{0.1\cdot 6} = 0.75\cdot 0.10 = 7.5\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Ottilie Bangura compares active managers for an insurer. Benchmark: Sharpe ratio 0.40, volatility 14%. Manager A: active return 1.5%, active risk 5%. Manager B: active return 2.4%, active risk 10%. Manager C presents a model: IC 0.05, 400 independent decisions a year, but short selling is forbidden, transfer coefficient 0.5. Manager D times the market, quarterly, and is right 55% of the time. Manager E holds 120 positions, whose correlation of decisions is 0.10.</p>',
    mcq: [
      ['Information ratio of A and B:', ['0.30 and 0.24', '0.24 and 0.30', '0.15 and 0.24'], 0, 'Active return divided by active risk: 1.5/5 = 0.30 and 2.4/10 = 0.24.'],
      ['An investor who tolerates a lot of risk should choose of the two:', ['A', 'B', 'neither'], 0, 'The higher IR.'],
      ['Optimal active risk with manager A:', ['10.5%', '5.0%', '18.7%'], 0, '0.30/0.40·14%.'],
      ['The best Sharpe ratio with manager A:', ['0.50', '0.70', '0.40'], 0, '√(0.16 + 0.09).'],
      ['Information ratio of C with constraints:', ['0.50', '1.00', '0.25'], 0, '0.5·0.05·20.'],
      ['Information ratio of D:', ['0.20', '0.10', '1.10'], 0, 'IC = 0.10, times 2.'],
      ['Effective breadth of E:', ['about 9', 'about 12', '120'], 0, '120/(1 + 11.9).'],
      ['If a manager doubles all active weights (without constraints), the information ratio:', ['doubles', 'does not change', 'halves'], 1, 'Active return and active risk both double, so their ratio remains.'],
      ['If cash is added to an active portfolio, its Sharpe ratio:', ['does not change', 'falls', 'rises'], 0, 'Cash lowers excess return and volatility in the same proportion. The information ratio, on the other hand, does change.'],
      ['An information ratio near zero, a Sharpe ratio like that of the index and an active fee are typical of:', ['a closet index fund', 'a market-neutral fund', 'a market timer'], 0, 'The fund hardly deviates from the index, but charges for active management.'],
      ['TC is less than 1 because of:', ['constraints on the portfolio', 'lack of skill', 'few decisions'], 0, 'The transfer coefficient measures how well decisions can be turned into weights. A ban on short selling prevents part of this.'],
      ['For an unchanged IR, halving IC requires a breadth:', ['four times as large', 'twice as large', '√2 times as large'], 0, 'IR = IC · √BR. If IC is halved, √BR must double, that is, BR must become four times as large.'],
    ],
    sum: {
      formulas: [['value added', T`$\sum\Delta w_iR_i$`, 'allocation + selection'], ['information ratio', T`$(R_P - R_B)/\sigma_A$`, ''], ['optimal active risk', T`$\dfrac{IR}{SR_B}\sigma_B$`, 'with constraints × TC'], ['best Sharpe ratio', T`$\sqrt{SR_B^2 + IR^2}$`, ''], ['fundamental law', T`$E(R_A) = TC\cdot IC\cdot\sqrt{BR}\cdot\sigma_A$`, ''], ['timer', T`$IC = 2p - 1$`, 'p: proportion right'], ['effective breadth', T`$\dfrac{N}{1 + (N-1)\rho}$`, '']],
      mistakes: [['Breadth without square root.', '√BR.'], ['100 bank shares = 100 decisions.', 'Correlated.'], ['Choosing the highest active return.', 'The highest IR.'], ['p used as IC.', '2p − 1.']],
      terms: [['closet index fund', 'active by name only'], ['ex ante, ex post', 'expected, realised'], ['score', 'standardised forecast'], ['active weight', 'difference from the benchmark'], ['Grinold rule', 'μ = IC · σ · S'], ['turnover', 'share of the portfolio exchanged']],
      goals: [['Value added', '<a href="#ac-val">Part 1</a>, P1'], ['Information ratio, Sharpe ratio, choice of manager', '<a href="#ac-ir">Part 2</a>, T1, T3, P2'], ['Fundamental law', '<a href="#ac-law">Part 3</a>, T2, P3, P5'], ['Timing, sector rotation, limits', '<a href="#ac-use">Part 4</a>, T4–T5, P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2pm/macro">Economics and Investment Markets</a>. Next: <a href="#/cfa2eth/apply">Application of the Code and Standards</a>.',
    },
    defs: { I: ['Information ratio', 'With a star: without constraints.'], C: ['Information coefficient', 'Correlation of forecast and realised active return. R: realised.'], B: ['Breadth', 'Number of independent decisions a year.'], T: ['Transfer coefficient', 'Between 0 and 1.'], A: ['Active risk', 'With a star: optimal.'], S: ['Sharpe ratio', 'B: benchmark, P: portfolio.'], b: ['Volatility of the benchmark', ''], w: ['Active weight', 'With a star: optimal.'], R: ['Return', 'A: active, P: portfolio, B: benchmark.'], m: ['Expected active return of the share', ''], s: ['Active volatility of the share', ''], z: ['Score', 'Standardised forecast.'], r: ['Correlation', ''] },
    symbols: [['IR^{*}', 'I'], ['IR', 'I'], ['IC_R', 'C'], ['IC', 'C'], ['BR', 'B'], ['TC', 'T'], [T`\sigma_A^{*}`, 'A'], [T`\sigma_A`, 'A'], ['SR_B', 'S'], ['SR_P', 'S'], [T`\sigma_B`, 'b'], ['E(R_A)', 'R'], ['R_A', 'R'], ['R_P', 'R'], ['R_B', 'R'], [T`\mu_i`, 'm'], [T`\sigma_i`, 's'], ['S_i', 'z'], [T`\rho`, 'r']],
    terms: [['turnover', 'Share of the portfolio exchanged in a year.'], ['short selling', 'Selling a borrowed security.'], ['zero-sum game', 'One’s gain is another’s loss.'], ['risk aversion', 'How much reward is required for risk.'], ['consultant', 'Adviser who selects managers for institutions.'], ['alpha', 'Return above that justified by beta.']],
  });
})();
