/* CFA Level III pathway · Portfolio Management · Active Equity Investing: Portfolio Construction
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h2 = sp(p2);

  function vizDec(root) {
    const f = frame(root, 'Active return in three parts', 'Factor exposure different from the index, alpha, and luck.');
    const b = slider(f.ctr, { label: 'Value factor: exposure of the portfolio', min: -0.5, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Return of the value factor', min: -0.12, max: 0.12, step: 0.005, value: 0.05, format: h1 }, upd);
    const s = slider(f.ctr, { label: 'Size factor: exposure of the portfolio', min: -0.5, max: 1, step: 0.05, value: 0.25, format: n2 }, upd);
    const z = slider(f.ctr, { label: 'Return of the size factor', min: -0.12, max: 0.12, step: 0.005, value: -0.02, format: h1 }, upd);
    const a = slider(f.ctr, { label: 'Total active return', min: -0.08, max: 0.08, step: 0.0025, value: 0.03, format: h2 }, upd);
    function upd() {
      const A = (b.value - 0.1) * v.value, B = (s.value - 0) * z.value, r = a.value - A - B, g = x => ({ off: x < 0 ? Math.max(0, 50 + x * 300) : 50, w: Math.min(50, Math.abs(x) * 300), text: h2(x) });
      f.plot.innerHTML = bars([{ label: 'Value', color: C1, ...g(A) }, { label: 'Size', color: C1, ...g(B) }, { label: 'Alpha + luck', color: C2, ...g(r) }, { label: 'Active return', color: C3, ...g(a.value) }]);
      f.out.innerHTML = `<span>From factors: <b>${h2(A + B)}</b></span><span>Not explained: <b>${h2(r)}</b></span>`;
      explain(f.calc, [
        ['Value; exposure of the index 0.10:', T`(${F(b.value, 2)} - 0.10)\cdot ${PP(v.value, 1)} = ${P(A, 2)}`],
        ['Size; exposure of the index 0:', T`${FP(s.value, 2)}\cdot ${PP(z.value, 1)} = ${P(B, 2)}`],
        ['Remainder:', T`${P(a.value, 2)} - ${PP(A + B, 2)} = ${P(r, 2)}`],
        ['The factor part could also be bought cheaply in an index fund. Of the remainder one year does not tell how much is skill.', null],
      ]);
    }
    upd();
  }

  function vizLaw(root) {
    const f = frame(root, 'Fundamental law: skill, breadth, implementation', 'Expected active return, before costs.');
    const i = slider(f.ctr, { label: 'Information coefficient', min: 0, max: 0.2, step: 0.005, value: 0.05, format: n3 }, upd);
    const b = slider(f.ctr, { label: 'Independent decisions a year', min: 1, max: 400, step: 1, value: 120, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Transfer coefficient', min: 0, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Active risk', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const g = (x, y = t.value) => i.value * Math.sqrt(x) * y * s.value, X = linspace(1, 400, 80);
      draw(f.plot, { height: 210, x: { domain: [0, 400], label: 'Independent decisions a year', format: n0 }, y: { domain: [0, Math.max(0.01, g(400, 1)) * 1.08], label: 'Active return', format: p1 }, legend: [{ label: 'long-only, limited', color: C1 }, { label: 'no limits', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, g(x, 1)]), color: MUTED, width: 2, dash: '5 4' }, { type: 'points', data: [[b.value, g(b.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Expected active return: <b>${p2(g(b.value))}</b></span><span>Lost through limits: <b>${p2(g(b.value, 1) - g(b.value))}</b></span>`;
      explain(f.calc, [
        ['Expected active return:', T`${F(i.value, 3)}\cdot\sqrt{${b.value}}\cdot ${F(t.value, 2)}\cdot ${P(s.value, 1)} = ${P(g(b.value), 2)}`],
        ['Twice the skill means twice the return; twice the breadth only 1.41 times.', null],
        ['“Independent” is the most important word: 100 purchases for low P/E are one decision, not a hundred.', null],
      ]);
    }
    upd();
  }

  function vizAs(root) {
    const f = frame(root, 'Active share is not active risk', 'We sell a part of a share in the index (weight 10%), and buy another one, which is not in it.');
    const w = slider(f.ctr, { label: 'Exchanged weight', min: 0, max: 0.1, step: 0.005, value: 0.08, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of the two shares', min: -0.2, max: 1, step: 0.05, value: 0.85, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of both', min: 0.15, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    function upd() {
      const te = c => w.value * v.value * Math.sqrt(2 * (1 - c)), X = linspace(-0.2, 1, 60);
      draw(f.plot, { height: 200, x: { domain: [-0.2, 1], label: 'Correlation', format: n1 }, y: { domain: [0, Math.max(0.005, w.value * v.value * Math.sqrt(2.4)) * 1.1], label: 'Active risk', format: p1 }, series: [{ type: 'line', data: X.map(c => [c, te(c)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, te(r.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Active share: <b>${p1(w.value)}</b>, whatever the correlation is</span><span>Active risk: <b>${p2(te(r.value))}</b></span>`;
      explain(f.calc, [
        ['Active share:', T`\frac{1}{2}(|-${P(w.value, 1)}| + |${P(w.value, 1)}|) = ${P(w.value, 1)}`],
        ['Active risk:', T`${F(w.value, 3)}\cdot ${F(v.value, 2)}\cdot\sqrt{2(1 - ${FP(r.value, 2)})} = ${P(te(r.value), 2)}`],
        ['The manager controls active share fully; active risk depends on correlations, which can only be estimated.', null],
      ]);
    }
    upd();
  }

  const vizWho = root => caseLab(root, 'Who is the manager?', 'Limits: active risk / largest deviation of a sector / largest deviation of a share', [
    ['0.2% / 0% / 0.05%', 0, ''],
    ['0.9% / 2% / 0.8%, with a fee of 0.8%', 1, '', 'Little deviation for an active fee.'],
    ['4% / 9% / 1%, 400 positions', 2, '', 'Many small positions, factor tilts.'],
    ['8% / 25% / 4%', 3, '', 'Large sector bets.'],
    ['9% / 5% / 9%, 25 positions', 4, ''],
  ], ['Index fund', 'Closet indexer', 'Diversified multi-factor', 'Sector rotator', 'Concentrated stock picker']);

  function vizCv(root) {
    const f = frame(root, 'Who causes the risk?', 'Three assets: shares A (volatility 22%), shares B (16%), bonds (5%). Correlations: A–B 0.5; A–bonds 0.1; B–bonds 0.2.');
    const a = slider(f.ctr, { label: 'Weight of A', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'B’s share of the rest', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const s = [0.22, 0.16, 0.05], R = [[1, 0.5, 0.1], [0.5, 1, 0.2], [0.1, 0.2, 1]];
    function upd() {
      const w = [a.value, (1 - a.value) * b.value, (1 - a.value) * (1 - b.value)], cv = w.map((x, i) => x * w.reduce((t, y, j) => t + y * R[i][j] * s[i] * s[j], 0)), V = cv.reduce((x, y) => x + y, 0);
      f.plot.innerHTML = table(['Asset', 'Weight', 'Contribution to variance', 'Share of risk'], ['A', 'B', 'Bonds'].map((n, i) => [n, p0(w[i]), F(cv[i], 5), p0(cv[i] / V)])) + bars(['A', 'B', 'Bonds'].map((n, i) => ({ label: n, off: 0, w: cv[i] / V * 100, color: [C2, C1, C3][i], text: p0(cv[i] / V) })));
      f.out.innerHTML = `<span>Volatility: <b>${p1(Math.sqrt(V))}</b></span>`;
      explain(f.calc, [
        ['Contribution of A = weight · covariance with the portfolio:', T`\begin{aligned}&${F(w[0], 2)}\cdot(${F(w[0], 2)}\cdot 0.0484 + ${F(w[1], 2)}\cdot 0.0176\\ &+ ${F(w[2], 2)}\cdot 0.0011) = ${F(cv[0], 5)}\end{aligned}`],
        ['Portfolio variance is the sum of the contributions:', T`${cv.map(x => F(x, 5)).join(' + ')} = ${F(V, 5)}`],
        ['Relative to the index the same is calculated with active weights and active returns.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'How much leverage is too much?', 'Compound growth of a leveraged portfolio; borrowing costs 3%.');
    const m = slider(f.ctr, { label: 'Expected return without leverage', min: 0.03, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.08, max: 0.4, step: 0.01, value: 0.18, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Leverage', min: 0, max: 5, step: 0.1, value: 1, format: v => n1(v) + '×' }, upd);
    function upd() {
      const g = x => 0.03 + x * (m.value - 0.03) - (x * s.value) ** 2 / 2, X = linspace(0, 5, 80), b = (m.value - 0.03) / s.value ** 2, lo = Math.max(-0.6, Math.min(0, g(5)));
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [0, 5], label: 'Leverage', format: n0 }, y: { domain: [lo, Math.max(0.05, g(Math.min(5, b))) * 1.15], label: 'Compound return', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, g(x)]).filter(q => q[1] >= lo), color: C1, width: 3 }, { type: 'points', data: [[l.value, Math.max(lo, g(l.value))]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Arithmetic: <b>${p1(0.03 + l.value * (m.value - 0.03))}</b></span><span>Compound: <b>${p1(g(l.value))}</b></span><span>Highest at <b>${n1(b)}×</b></span>`;
      explain(f.calc, [
        ['Arithmetic return with leverage:', T`3\% + ${F(l.value, 1)}\cdot(${P(m.value, 1)} - 3\%) = ${P(0.03 + l.value * (m.value - 0.03), 1)}`],
        ['Compound return:', T`R_g \approx R_a - \frac{\sigma^2}{2} = ${P(0.03 + l.value * (m.value - 0.03), 1)} - \frac{(${F(l.value, 1)}\cdot ${F(s.value, 2)})^2}{2} = ${P(g(l.value), 1)}`],
        ['Return grows in proportion to leverage, the deduction with its square. Beyond the top more risk brings less growth.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Capacity: how large may the fund grow?', 'The smallest company still allowed gives the bottleneck.');
    const c = slider(f.ctr, { label: 'Its market value, billion', min: 0.5, max: 20, step: 0.5, value: 3, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Daily turnover', min: 0.002, max: 0.03, step: 0.001, value: 0.01, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Largest share of daily volume held', min: 0.02, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Weight wanted in the portfolio', min: 0.001, max: 0.03, step: 0.001, value: 0.004, format: p1 }, upd);
    function upd() {
      const v = c.value * 1000 * t.value, p = v * a.value, M = p / w.value, X = linspace(0.5, 20, 60);
      draw(f.plot, { height: 200, x: { domain: [0, 20], label: 'Market value of the smallest company, billion', format: n0 }, y: { domain: [0, 20 * t.value * a.value / w.value * 1.05], label: 'Capacity, billion', format: n1 }, series: [{ type: 'line', data: X.map(x => [x, x * t.value * a.value / w.value]), color: C1, width: 3 }, { type: 'points', data: [[c.value, M / 1000]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Largest position: <b>${n1(p)} million</b></span><span>The strategy is hindered above <b>${n0(M)} million</b></span>`;
      explain(f.calc, [
        ['Daily volume:', T`${F(c.value * 1000, 0)}\cdot ${F(t.value, 3)} = ${F(v, 1)}\ \text{million}`],
        ['Largest position:', T`${F(a.value, 2)}\cdot ${F(v, 1)} = ${F(p, 2)}\ \text{million}`],
        ['Fund size at which this is just the wanted weight:', T`\frac{${F(p, 2)}}{${F(w.value, 3)}} = ${F(M, 0)}\ \text{million}`],
        ['Above it the manager may close the fund, choose larger companies, trade less or more slowly.', null],
      ]);
    }
    upd();
  }

  function vizLs(root) {
    const f = frame(root, 'Long, short, and what is left', 'Capital: 100. Market beta of the long side 1.0, of the short side 1.0. Interest 3%.');
    const l = slider(f.ctr, { label: 'Long positions', min: 0, max: 200, step: 5, value: 130, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Short positions', min: 0, max: 150, step: 5, value: 30, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Market return', min: -0.3, max: 0.3, step: 0.01, value: -0.1, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Alpha on both sides', min: -0.05, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const L = l.value, S = s.value, g = L + S, n = L - S, cash = 100 - L + S, R = L * (m.value + a.value) - S * (m.value - a.value) + cash * 0.03, kind = S === 0 && L === 100 ? 'Long-only' : n === 100 && S > 0 ? `Long extension (${L}/${S})` : n === 0 && L > 0 ? 'Market-neutral' : S > 0 ? 'Long/short' : 'Long, with cash or leverage';
      f.plot.innerHTML = bars([{ label: 'Gross exposure', off: 0, w: g / 3.5, color: C1, text: n0(g) + '%' }, { label: 'Net exposure', off: n < 0 ? 0 : 0, w: Math.abs(n) / 3.5, color: n < 0 ? C2 : C3, text: n0(n) + '%' }, { label: 'Cash', off: 0, w: Math.abs(cash) / 3.5, color: MUTED, text: n0(cash) }]);
      f.out.innerHTML = `<span><b>${kind}</b></span><span>Return on capital: <b>${h1(R / 100)}</b></span><span>Of which alpha: <b>${h1(g * a.value / 100)}</b></span>`;
      explain(f.calc, [
        ['Gross and net:', T`${L} + ${S} = ${g}\%,\qquad ${L} - ${S} = ${n}\%`],
        ['Result:', T`\begin{aligned}&${L}\cdot ${PP(m.value + a.value, 1)} - ${S}\cdot ${PP(m.value - a.value, 1)}\\ &+ ${cash < 0 ? '(' + cash + ')' : cash}\cdot 3\% = ${F(R, 1)}\end{aligned}`],
        ['The market is earned on net, alpha on gross exposure. That is the attraction of the short side.', null],
        ['Fee for borrowing shares and dividends to be paid are neglected.', null],
      ]);
    }
    upd();
  }

  const vizGood = root => caseLab(root, 'Which portfolio is better built?', 'Everything not mentioned is the same.', [
    ['Same factor exposures. A: active risk 4.1%, 90 positions. B: active risk 5.6%, 210 positions.', 0, '', 'The promised exposure with less risk, and fewer positions.'],
    ['Same absolute and active risk, costs and skill. A: active share 0.55. B: active share 0.80.', 1, '', 'Skill has a larger area to act on.'],
    ['Promise: “pure stock picking”. A: 85% of risk from single shares. B: 60% from the market and size factors.', 0, '', 'A gives what it promised.'],
    ['Promise: market-neutral. A: net exposure 0%, beta +0.35. B: net exposure +12%, beta 0.02.', 1, '', 'Beta must be zero, not the net amount.'],
    ['Multi-factor. A: turnover 60%, B: turnover 180%, with the same exposure.', 0, ''],
  ], ['A', 'B']);

  KT.chapter({
    id: 'cfa3pm/construct', level: 'III',
    kicker: 'CFA Level III pathway · Portfolio Management',
    title: 'Active Equity Investing: Portfolio Construction',
    lead: 'A good idea is worth nothing until it gets a weight. How large should it be? How far may we go from the index? Who causes the risk, and how much money can the strategy bear? Portfolio construction is the art of turning opinion into weights.',
    tex: T`E(R_A) = \htmlClass{c-prem}{IC\sqrt{BR}}\cdot \htmlClass{c-beta}{TC}\cdot\sigma_{R_A}`,
    legend: [['c-prem', 'skill and breadth'], ['c-beta', 'how much of it gets into the portfolio']],
    story: [
      ['co-block', '<rect x="14" y="36" width="28" height="20" fill="currentColor"/><rect x="46" y="36" width="28" height="20" fill="currentColor"/><rect x="78" y="36" width="28" height="20" fill="currentColor"/><rect x="30" y="12" width="60" height="20" fill="var(--hero-accent)"/>', 'Building blocks', 'Factors, alpha, sizes, breadth'],
      ['co-act', '<circle cx="46" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="74" cy="32" r="22" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Active share and risk', 'How different, how uncertain?'],
      ['co-bud', '<path d="M60 32 V8 A24 24 0 0 1 82 42 Z" fill="var(--hero-accent)"/><path d="M60 32 L82 42 A24 24 0 1 1 60 8 Z" fill="none" stroke="currentColor" stroke-width="4"/>', 'Risk budget', 'Contribution, limits, capacity'],
      ['co-ls', '<path d="M12 32 H108" stroke="currentColor" stroke-width="3"/><rect x="26" y="10" width="26" height="22" fill="var(--hero-accent)"/><rect x="68" y="32" width="26" height="18" fill="currentColor"/>', 'Long and short', '130/30, neutral, equitised'],
    ],
    secs: [
      ['co-theory', 'Theory', 'Theory: from opinion to weights', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Active weight</b><p>Weight in the portfolio minus weight in the index.</p></div>
<div><b>Active share</b><p>What part of the portfolio differs from the index.</p></div>
<div><b>Active risk</b><p>Standard deviation of active return.</p></div>
<div><b>Alpha</b><p>Return not explained by factors.</p></div>
<div><b>Idiosyncratic risk</b><p>Own risk of single shares.</p></div>
<div><b>Risk budget</b><p>Total risk divided among its sources.</p></div>
<div><b>Slippage</b><p>Execution price minus the mid-price at the order.</p></div>
<div><b>Gross and net exposure</b><p>Long + short, and long − short.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1989 <b>Richard Grinold</b> wrote down the fundamental law of active management. Its message was liberating: small skill can be enough if it is used often and independently, like the advantage of a casino. In 2009 <b>Martijn Cremers</b> and <b>Antti Petajisto</b> introduced active share, and showed that many expensive “active” funds hold almost the index. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Active return arises only from active weights: $R_A = \sum \Delta w_i R_i$. All construction is therefore about where, how large and how independent these deviations are, and what they cost.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Risk can be estimated.</b> Correlations change, above all in crises.</p>
<p><b>2. Decisions are independent.</b> They rarely are, so breadth is usually overestimated.</p>
<p><b>3. The market bears our trades.</b> Only up to a certain size.</p>
<p><b>4. The portfolio follows the promise.</b> The client bought a style, not only a return.</p>
</div>`],
      ['co-block', 'Building blocks', 'Three blocks and breadth', T`
<viz dec>
<table class="t"><tr><th>Block</th><th>Who uses it?</th></tr>
<tr><td>Overweighting of rewarded factors</td><td>systematic, multi-factor managers</td></tr>
<tr><td>Alpha: timing, selection</td><td>sector rotators, stock pickers</td></tr>
<tr><td>Position sizes</td><td>everybody: many small (factor) or few large (stock picker)</td></tr>
<tr><td>+ breadth of expertise</td><td>joins the three together</td></tr></table>
<viz law>
<p><b>Approaches</b> can be put on two axes: systematic or discretionary, bottom-up or top-down. Systematic managers often use an optimiser with a formal goal; discretionary ones rather rules of thumb (score → weight).</p>
<table class="t"><tr><th></th><th>Absolute</th><th>Relative</th></tr>
<tr><td>Goal</td><td>highest Sharpe ratio</td><td>highest information ratio</td></tr>
<tr><td>Limits</td><td>weights, volatility, drawdown</td><td>active weights, active risk, sector deviation</td></tr></table>`],
      ['co-act', 'Active share and risk', 'Active share, active risk and style', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Active share</span>$$\small \frac{1}{2}\sum_i |w_{P,i} - w_{B,i}|$$</div>
<div class="fcard"><span class="flabel">Active risk</span>$$\small \sqrt{\frac{\sum_t R_{A,t}^2}{T-1}}$$</div>
<div class="fcard"><span class="flabel">From what?</span>$$\scriptsize \sigma^2\big(\textstyle\sum \Delta\beta_k F_k\big) + \sigma_e^2$$</div>
</div>
<viz as>
<viz who>
<table class="t"><tr><th></th><th>Low active risk</th><th>High active risk</th></tr>
<tr><td>Low active share</td><td>index fund, closet indexer</td><td>concentrated factor or sector bet</td></tr>
<tr><td>High active share</td><td>diversified stock picker, multi-factor</td><td>concentrated stock picker, sector rotator</td></tr></table>`],
      ['co-bud', 'Risk budget', 'Risk budget, risk limits, costs and capacity', T`
<viz cv>
<p><b>Steps:</b> choose the right measure (absolute or relative) → see which sources cause it → set the appropriate level → divide it. For factors the same formula applies, with exposures instead of weights; what remains is unexplained variance.</p>
<viz lev>
<table class="t"><tr><th>Limit</th><th>Example</th><th>Its nature</th></tr>
<tr><td>Heuristic</td><td>largest position 5%, sector ±8%, leverage 1.5×</td><td>simple, no forecast; does not see correlation</td></tr>
<tr><td>Formal</td><td>volatility, active risk, VaR, conditional, incremental and marginal VaR</td><td>needs a distribution: estimation error</td></tr></table>
<viz cap>
<p><b>Slippage</b> is usually more important than the commission; it is larger for small companies, in volatile times, in some countries, and for trades carrying information. A track record made with small money cannot simply be scaled up.</p>`],
      ['co-ls', 'Long and short', 'Long-only, long extension, neutral; well-built portfolios', T`
<viz ls>
<deal neutral>
<table class="t"><tr><th>Approach</th><th>Net / gross</th><th>For</th><th>Against</th></tr>
<tr><td>Long-only</td><td>100 / 100</td><td>market premium, large capacity, simple, cheap</td><td>negative opinion only up to the index weight</td></tr>
<tr><td>Long extension</td><td>100 / 160 (130/30)</td><td>market premium + more room for opinions</td><td>leverage, borrowing cost</td></tr>
<tr><td>Market-neutral</td><td>0 beta</td><td>low correlation with the market</td><td>no market premium; is it really neutral?</td></tr>
<tr><td>Equitised neutral</td><td>neutral + index futures</td><td>alpha + market</td><td>margin, two sources of cost</td></tr></table>
<p><b>Risks of short positions:</b> unlimited loss, recall of the shares, squeeze, margin, cost of borrowing, dividends payable, regulation; long-term risk premiums work against them.</p>
<viz good>
<p>A <b>well-built</b> portfolio delivers what it promised, efficiently: clear philosophy, consistent exposures, no unnecessary risk, reasonable cost. Several managers have to be judged together: missing exposure of one may be supplied by another.</p>`],
      ['co-prac', 'In practice', 'How is it done in practice? One new idea gets a weight', T`
<ol class="steps">
<li><b>Idea</b><span class="who">analyst</span><p>Hydra Tools, expected surplus of 6% in a year, medium conviction.</p></li>
<li><b>Standard size</b><p>Medium conviction: +1.5 percentage points active weight.</p></li>
<li><b>Risk model</b><p>Active risk would grow from 4.2% to 4.4%; half of it from the industrial sector.</p></li>
<li><b>Limit</b><p>The sector would be +9%, the limit is +8%.</p></li>
<li><b>Source</b><span class="who">manager</span><p>Another industrial share with weaker conviction is sold.</p></li>
<li><b>Liquidity</b><p>The position is 2.5 days of trading at 20% of volume: acceptable.</p></li>
<li><b>Trade</b><p>Expected slippage 0.18%; still leaves 5.8%.</p></li>
<li><b>Record</b><p>Thesis, target price, when we would sell.</p></li>
</ol>`],
    ],
    deals: {
      neutral: { w: 740, h: 250, aria: 'Cash flows of a long/short fund through a prime broker', nodes: { F: { x: 110, y: 125, label: 'Fund', sub: 'capital 100', kind: 'me', w: 130 }, B: { x: 370, y: 125, label: 'Prime broker', sub: 'lends, holds collateral', kind: 'bank', w: 180 }, L: { x: 640, y: 50, label: 'Share lender', kind: 'mkt', w: 130 }, M: { x: 640, y: 200, label: 'Market', kind: 'mkt', w: 130 } }, edges: [{ from: 'F', to: 'B', label: 'collateral', color: 'c2' }, { from: 'L', to: 'B', label: 'shares', color: 'c1' }, { from: 'B', to: 'M', label: 'sale', color: 'c3' }], caption: 'The lender may ask for the shares back at any time, and the broker for more collateral: precisely when prices move against us.' },
    },
    viz: { dec: vizDec, law: vizLaw, as: vizAs, who: vizWho, cv: vizCv, lev: vizLev, cap: vizCap, ls: vizLs, good: vizGood },
    qa: [
      ['Explain the difference between active share and active risk with an example.', 'Active share measures how much weights differ, active risk how much returns do. If we replace one bank by another, very similar one, active share grows by the full exchanged weight, but active risk hardly, since the two move together. A manager fully controls the former; the latter is only an estimate, because of correlations.', ['weights versus returns', 'similar shares', 'control']],
      ['What are the building blocks of active portfolio construction?', 'Exposures to rewarded factors different from the index, alpha from timing and selection, and the sizes of positions, which decide how much own risk of shares we bear. Breadth of expertise joins them: many independent, well-combined decisions give more reliable active return.', ['rewarded factors', 'alpha', 'sizing, breadth']],
      ['How does the size of the fund affect the strategy?', 'Position size grows with assets, but the market’s volume does not. The larger share of daily volume we trade, the larger the slippage, above all in small companies and with high turnover. Beyond capacity the manager may close the fund, turn to larger companies, or trade less; each changes the strategy.', ['share of volume', 'slippage', 'close or change']],
      ['Why may short selling increase a manager’s information ratio?', 'A long-only manager can express a negative opinion only by leaving out the share, that is up to its index weight, often a few hundredths of a percent. Shorting removes this limit, so the transfer coefficient grows: more of the opinion gets into the portfolio. The proceeds also finance larger long positions. The price is cost, leverage and new risks.', ['limited underweight', 'transfer coefficient', 'cost and risk']],
      ['What is the disadvantage of high leverage in the long run?', 'Arithmetic return grows in proportion to leverage, but compound growth is reduced by half the variance, which grows with the square of leverage. Beyond a certain point more leverage reduces growth. In addition, falls lead to forced sales, which make the loss final.', ['volatility drag', 'square of leverage', 'forced sales']],
    ],
    probs: [
      ['Calculate active share (3 points)', 'Index: A 40, B 30, C 20, D 10%. Portfolio: A 25, B 40, C 0, D 15, E 20%. Active share? How much overlap?', [
        ['Differences', T`$$15 + 10 + 20 + 5 + 20 = 70$$`],
        ['Active share', T`$$70/2 = 35\%$$`],
        ['Overlap', T`$$100 - 35 = 65\%$$`]]],
      ['Fundamental law (4 points)', 'IC 0.04, 225 decisions, active risk 6%, TC 0.55. Expected active return? If shorting raises TC to 0.8, how much extra cost may it have?', [
        ['Now', T`$$0.04\cdot 15\cdot 0.55\cdot 6\% = 1.98\%$$`],
        ['With shorting', T`$$0.04\cdot 15\cdot 0.8\cdot 6\% = 2.88\%$$`],
        ['Extra cost', T`$$\lt 0.90\%$$`]]],
      ['Risk contribution (4 points)', 'Weights 60/40, volatilities 20% and 10%, correlation 0.3. What share of variance comes from the first asset?', [
        ['Covariance', T`$$0.3\cdot 0.2\cdot 0.1 = 0.006$$`],
        ['First', T`$$0.6(0.6\cdot 0.04 + 0.4\cdot 0.006) = 0.01584$$`],
        ['Second', T`$$0.4(0.4\cdot 0.01 + 0.6\cdot 0.006) = 0.00304$$`],
        ['Share', T`$$\frac{0.01584}{0.01888} = 84\%$$`]]],
      ['Capacity (4 points)', 'Smallest allowed company: 2 billion, 0.8% traded daily. Largest position: 5% of daily volume; wanted weight 0.25%. Fund size limit? What would you advise at 500 million?', [
        ['Volume', T`$$2000\cdot 0.008 = 16\ \text{million}$$`],
        ['Position', T`$$0.8\ \text{million}$$`],
        ['Limit', T`$$0.8/0.0025 = 320\ \text{million}$$`],
        ['Advice', 'Close to new money, or a higher size limit for companies, telling clients.']]],
      ['Recommend a structure (4 points)', 'A foundation holds an index fund. It wants alpha from a team good at finding overvalued companies, but no additional market risk. What do you recommend, and what has to be checked?', [
        ['Structure', 'Market-neutral portfolio beside the index fund.'],
        ['Why?', 'The team can use negative opinions fully; correlation with the market is low.'],
        ['Check', 'Is beta really zero, also in crises? Cost of borrowing, leverage, prime broker, capacity.']]],
    ],
    vignette: '<p><b>Case.</b> Isaura Wennberg examines three managers with the same index.</p><p><b>Alder:</b> active share 0.88, active risk 9%, 28 shares, sector deviation at most 3%. <b>Birch:</b> active share 0.72, active risk 3.8%, 420 shares, factor exposures: value +0.4, quality +0.3. <b>Cedar:</b> active share 0.22, active risk 1.1%, fee 0.95%; the index fund costs 0.05%.</p><p>Birch’s IC is 0.03, the number of independent decisions 400, TC 0.7. Alder’s portfolio invests in small companies; the smallest one is worth 1.5 billion, 0.6% of which is traded daily; the position may be 20% of daily volume; its weight is 3%.</p><p>Alder also plans a 130/30 version. In a simulated year the market return is 8%, alpha on both sides 2%, beta 1, borrowing cost 0.5% of the short side.</p>',
    mcq: [
      ['Alder is a:', ['concentrated stock picker', 'sector rotator', 'diversified multi-factor manager'], 0, 'Few shares, small sector deviation.'],
      ['Birch’s low active risk beside a high active share shows:', ['many small, diversified deviations', 'closet indexing', 'mistaken calculation'], 0, 'With 420 shares, many small differences cancel each other, although the portfolio is mostly different from the index.'],
      ['Birch’s expected active return:', ['1.60%', '2.28%', '0.42%'], 0, '0.03 · 20 · 0.7 · 3.8%.'],
      ['Cedar is a:', ['closet indexer', 'pure index fund', 'sector rotator'], 0, 'An active share of 0.22 and risk of 1.1% come close to the index, yet it costs 0.95% instead of 0.05%.'],
      ['Cost of Cedar’s active part:', ['4.1%', '0.95%', '1.2%'], 0, '(0.95 − 0.78·0.05)/0.22.'],
      ['Alder’s largest position in the smallest company:', ['1.8 million', '9 million', '0.3 million'], 0, '0.2 · 9.'],
      ['The size at which Alder’s strategy is hindered:', ['60 million', '300 million', '1.8 billion'], 0, '1.8/0.03.'],
      ['Gross and net exposure of the 130/30 version:', ['160% and 100%', '130% and 100%', '160% and 130%'], 0, 'Gross exposure adds both sides, 130 + 30 = 160. Net exposure subtracts them, 130 − 30 = 100.'],
      ['Return of the 130/30 version in the simulated year:', ['11.05%', '10.00%', '13.20%'], 0, '130·10% − 30·6% − 0.15.'],
      ['The most important advantage of the short side for Alder:', ['negative opinions can be used beyond index weight', 'lower costs', 'less need for research'], 0, 'Without short sales one can at most avoid a bad share altogether, which means almost nothing if its index weight is tiny.'],
      ['Contribution of a sector to active variance is calculated from:', ['active weight and covariance with active return', 'weight and own variance only', 'the sector’s market value'], 0, 'A sector contributes more risk if its active weight is large and it moves with the active return of the whole portfolio. Its own variance is not enough.'],
      ['If two of the managers have equal risk, cost and skill, choose:', ['the one with the higher active share', 'the one with more shares', 'the older one'], 0, 'With the same skill, risk and cost, more of the fee is spent on genuinely active positions.'],
    ],
    sum: {
      formulas: [['fundamental law', T`$IC\sqrt{BR}\;TC\;\sigma_{R_A}$`, ''], ['active share', T`$\frac{1}{2}\sum|\Delta w_i|$`, ''], ['risk contribution', T`$CV_i = w_i\sum_j w_jC_{ij}$`, 'sum: variance'], ['compound return', T`$R_g \approx R_a - \frac{\sigma^2}{2}$`, ''], ['capacity', T`$\frac{\text{largest position}}{\text{weight}}$`, ''], ['exposure', T`$L + S,\ \ L - S$`, 'gross, net']],
      mistakes: [['High active share = high risk.', 'Not if diversified.'], ['100 similar purchases = breadth of 100.', 'One decision.'], ['Zero net exposure = neutral.', 'Beta has to be zero.'], ['A good small fund will be good when large.', 'Capacity.']],
      terms: [['transfer coefficient', 'how far weights follow opinions'], ['long extension', 'e.g. 130/30: net exposure 100%'], ['incremental VaR', 'change of VaR from a new position'], ['marginal VaR', 'effect of a very small change'], ['short squeeze', 'rising price forces short sellers to buy'], ['prime broker', 'finances, lends shares, holds collateral']],
      goals: [['Philosophy, building blocks, approaches', '<a href="#co-block">Part 1</a>, T2, P2'], ['Active share and active risk', '<a href="#co-act">Part 2</a>, T1, P1'], ['Risk budgeting, limits, cost and capacity', '<a href="#co-bud">Part 3</a>, T3, T5, P3–P4'], ['Efficient structure; long-only, long/short', '<a href="#co-ls">Part 4</a>, T4, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pm/active">Active Equity Investing: Strategies</a>. Next: <a href="#/cfa3pm/ldi">Liability-Driven and Index-Based Strategies</a>.',
    },
    defs: { E: ['Expected active return', ''], I: ['Information coefficient', 'Skill.'], B: ['Breadth', 'Number of independent decisions.'], T: ['Transfer coefficient', 'Between 0 and 1.'], s: ['Risk (standard deviation)', ''], w: ['Weight', 'P: portfolio, B: index; Δ: active.'], R: ['Return', 'A: active, a: arithmetic, g: compound.'], C: ['Covariance', ''], V: ['Contribution to variance', ''], b: ['Active factor exposure', ''], F: ['Factor return', ''], L: ['Long positions', ''], S: ['Short positions', ''], n: ['Number of periods', ''] },
    symbols: [['E(R_A)', 'E'], ['IC', 'I'], ['BR', 'B'], [T`\sqrt{BR}`, 'B'], ['TC', 'T'], [T`\sigma_{R_A}`, 's'], [T`\sigma^2`, 's'], [T`\sigma_e^2`, 's'], ['w_{P,i}', 'w'], ['w_{B,i}', 'w'], ['w_i', 'w'], ['w_j', 'w'], ['R_A', 'R'], ['R_i', 'R'], ['R_a', 'R'], ['R_g', 'R'], ['C_{ij}', 'C'], ['CV_i', 'V'], ['F_k', 'F'], ['L', 'L'], ['S', 'S'], ['T', 'n']],
    terms: [['Sharpe ratio', 'Return above the risk-free rate over volatility.'], ['information ratio', 'Active return over active risk.'], ['drawdown', 'Fall from the previous peak.'], ['VaR', 'Loss not exceeded with a given probability.'], ['margin', 'Collateral for a position.'], ['Slippage', 'Execution price minus mid-price at the order.'], ['turnover', 'Traded part of the portfolio in a year.']],
  });
})();
