/* CAIA Level II · Models · Total Portfolio Approach (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), bf = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizFund(root) {
    const f = frame(root, 'What does a new investment really add?', 'We finance it with liquid assets bearing the same risk. Shares 7%, bonds 4%, cash 3%.');
    const r = slider(f.ctr, { label: 'Expected return after fees', min: 0.03, max: 0.16, step: 0.005, value: 0.1, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Equity beta', min: 0, max: 2, step: 0.05, value: 1.3, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Bond beta', min: 0, max: 1, step: 0.05, value: 0, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Specific risk', min: 0.02, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const c = 1 - e.value - b.value, k = e.value * 0.07 + b.value * 0.04 + c * 0.03, a = r.value - k, z = 25, m = 450;
      f.plot.innerHTML = bars([['Expected return', r.value, C1], ['Cost of financing', k, MUTED], ['Added value', a, a >= 0 ? C3 : C2]].map(([l, v, q]) => ({ label: l, off: v < 0 ? Math.max(0, z + v * m) : z, w: Math.min(v < 0 ? z : 75, Math.abs(v) * m), color: q, text: h1(v) })));
      f.out.innerHTML = `<span>Added value: <b>${h1(a)}</b></span><span>Per unit of specific risk: <b>${n2(a / s.value)}</b></span>`;
      explain(f.calc, [
        ['Financing: shares + bonds + cash:', T`${F(e.value, 2)} + ${F(b.value, 2)} + ${bf(c, 2)} = 1`],
        ['Opportunity cost:', T`${F(e.value, 2)}\cdot 7\% + ${F(b.value, 2)}\cdot 4\% + ${bf(c, 2)}\cdot 3\% = ${P(k, 2)}`],
        ['Added value:', T`${P(r.value, 1)} - ${P(k, 2)} = ${P(a, 2)}`],
        ['If the beta comes from smoothed prices, say 0.6 instead of 1.3, the cost appears to be only 5.4%, and almost any private equity fund seems a good idea.', null],
      ]);
    }
    upd();
  }

  function vizComp(root) {
    const f = frame(root, 'Competition for capital', 'Three ideas; a budget for specific risk. Size follows from α/σ².');
    const a = slider(f.ctr, { label: 'Private equity: added value (specific risk 15%)', min: -0.01, max: 0.06, step: 0.001, value: 0.018, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Infrastructure: added value (specific risk 8%)', min: -0.01, max: 0.06, step: 0.001, value: 0.015, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Private credit: added value (specific risk 6%)', min: -0.01, max: 0.06, step: 0.001, value: 0.01, format: p1 }, upd);
    const B = slider(f.ctr, { label: 'Active risk budget', min: 0.005, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      const s = [0.15, 0.08, 0.06], al = [a.value, b.value, c.value].map(x => Math.max(0, x)), q = al.map((x, i) => x / s[i] ** 2), n = Math.sqrt(q.reduce((t, x, i) => t + (x * s[i]) ** 2, 0)), w = n > 0 ? q.map(x => x * B.value / n) : [0, 0, 0], g = w.reduce((t, x, i) => t + x * al[i], 0), eq = 1 / 3, ne = Math.sqrt(s.reduce((t, x) => t + x * x, 0)), we = B.value / ne, ge = we * (a.value + b.value + c.value);
      f.plot.innerHTML = bars([['Private equity', w[0], C4], ['Infrastructure', w[1], C1], ['Private credit', w[2], C3]].map(([l, v, k]) => ({ label: l, off: 0, w: Math.min(100, v * 160), color: k, text: p0(v) })));
      f.out.innerHTML = `<span>Added to the total fund: <b>${p2(g)}</b> a year</span><span>Equal amounts at the same risk: <b>${p2(ge)}</b></span>`;
      explain(f.calc, [
        ['Which idea is better? α/σ:', T`${F(a.value / 0.15, 2)};\quad ${F(b.value / 0.08, 2)};\quad ${F(c.value / 0.06, 2)}`],
        ['How much of it? In proportion to α/σ²:', T`${F(q[0], 2)};\quad ${F(q[1], 2)};\quad ${F(q[2], 2)}`],
        n > 0 ? ['Scaled to the budget:', T`\text{factor } \frac{${P(B.value, 2)}}{${F(n, 3)}} = ${F(B.value / n, 4)}`] : ['No idea adds value: the reference portfolio remains.', null],
        ['Under fixed buckets each team would spend its quota whatever the others find. Here a weak year in one area automatically hands capital to another. (Specific risks are assumed independent.)', null],
      ]);
    }
    upd();
  }

  function vizHidden(root) {
    const f = frame(root, 'Hidden equity risk', 'The board approved a reference portfolio of 65% shares. What is the total equity beta?');
    const e = slider(f.ctr, { label: 'Listed shares', min: 0, max: 0.8, step: 0.01, value: 0.4, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Private equity (beta 1.3)', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Infrastructure (beta 0.5)', min: 0, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'High-yield credit (beta 0.4)', min: 0, max: 0.3, step: 0.01, value: 0, format: p0 }, upd);
    function upd() {
      const q = [e.value, 1.3 * p.value, 0.5 * i.value, 0.4 * h.value], t = q.reduce((a, b) => a + b, 0), rest = 1 - e.value - p.value - i.value - h.value;
      let o = 0; f.plot.innerHTML = bars([['Listed shares', q[0], C1], ['Private equity', q[1], C4], ['Infrastructure', q[2], C3], ['High yield', q[3], C5]].map(([l, v, c]) => { const r = { label: l, off: o * 70, w: v * 70, color: c, text: n2(v) }; o += v; return r; }).concat([{ label: 'Approved: 0.65', off: 0, w: 45.5, color: MUTED, text: '0.65' }]));
      f.out.innerHTML = `<span>Total beta: <b>${n2(t)}</b> (${h2(t - 0.65).replace('%', ' pp')} against the approved level)</span><span>${rest < -1e-9 ? 'The weights exceed 100%: ' + p0(-rest) + ' is borrowed' : 'Bonds and cash: ' + p0(rest)}</span>`;
      explain(f.calc, [
        ['Total beta:', T`\small ${F(e.value, 2)} + 1.3\cdot ${F(p.value, 2)} + 0.5\cdot ${F(i.value, 2)} + 0.4\cdot ${F(h.value, 2)} = ${F(t, 2)}`],
        ['Expected loss in a 30% equity fall:', T`${F(t, 2)}\cdot 30\% = ${P(t * 0.3, 1)}\quad\text{instead of } 19.5\%`],
        ['The line “shares” in the report shows only a part. The total portfolio approach speaks the language of factors precisely to make this visible.', null],
      ]);
    }
    upd();
  }

  function vizFlat(root) {
    const f = frame(root, 'The flat optimum', 'Expected utility by equity weight (excess return 4%, volatility 16%).');
    const l = slider(f.ctr, { label: 'Risk aversion', min: 1.5, max: 6, step: 0.1, value: 2.5, format: n1 }, upd);
    const w = slider(f.ctr, { label: 'Our weight', min: 0, max: 1.2, step: 0.01, value: 0.5, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Yearly cost of moving to the optimum', min: 0, max: 0.003, step: 0.0001, value: 0.0005, format: p2 }, upd);
    function upd() {
      const u = x => x * 0.04 - l.value / 2 * (x * 0.16) ** 2, o = 0.04 / l.value / 0.0256, X = linspace(0, 1.2, 60), Y = X.map(x => [x, u(x)]), v = Y.map(d => d[1]), g = u(o) - u(w.value), hw = Math.sqrt(2 * c.value / l.value) / 0.16;
      draw(f.plot, { height: 190, x: { domain: [0, 1.2], label: 'Weight of shares', format: p0 }, y: { domain: [Math.min(0, ...v), Math.max(...v) * 1.15], label: 'Utility', format: p1 }, series: [{ type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [[Math.min(1.2, o), u(Math.min(1.2, o))]], color: MUTED, r: 6 }, { type: 'points', data: [[w.value, u(w.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Optimum: <b>${p0(o)}</b></span><span>Loss by not being there: <b>${p2(g)}</b> a year</span><span>${g > c.value ? 'Worth moving' : 'Not worth moving'}</span>`;
      explain(f.calc, [
        ['Optimum:', T`\frac{4\%}{${F(l.value, 1)}\cdot 0.16^2} = ${P(o, 0)}`],
        ['Loss:', T`\frac{${F(l.value, 1)}}{2}\cdot 0.0256\cdot(${F(o, 2)} - ${F(w.value, 2)})^2 = ${P(g, 3)}`],
        ['Within this distance moving is not worth the cost:', T`\pm ${P(hw, 0)}`],
        ['Around the peak many portfolios are almost equally good. So constant fine-tuning is a waste; governance, cost and discipline matter more.', null],
      ]);
    }
    upd();
  }

  const vizWho = root => caseLab(root, 'Strategic allocation or total portfolio approach?', 'Which way of working do you recognise?', [
    ['The board fixes 11 target weights for three years.', 0, '', 'Decision about weights at the top: strategic allocation.'],
    ['The board approves a reference portfolio of 70/30 and an active risk budget of 3%.', 1, '', 'Risk appetite at the top, portfolio by the team.'],
    ['The private equity team’s bonus depends on beating a private equity index.', 0, '', 'Reward by bucket.'],
    ['A toll road competes with a venture fund and government bonds for the same money.', 1, '', 'Competition for capital.'],
    ['An idea between two asset classes is rejected: “It does not belong to anybody.”', 0, '', 'The classical weakness of buckets.'],
    ['Everybody’s pay depends on the result of the whole fund.', 1, '', 'One-portfolio culture.'],
  ], ['Strategic allocation', 'Total portfolio']);

  function vizPerf(root) {
    const f = frame(root, 'Who is responsible for what?', 'Two levels of performance measurement over a period.');
    const g = slider(f.ctr, { label: 'Goal of the fund (liabilities)', min: 0.03, max: 0.09, step: 0.0025, value: 0.06, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Return of the reference portfolio', min: 0, max: 0.12, step: 0.0025, value: 0.065, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Return of the total fund', min: 0, max: 0.14, step: 0.0025, value: 0.075, format: p2 }, upd);
    const a = slider(f.ctr, { label: 'Active risk actually taken', min: 0.005, max: 0.06, step: 0.0025, value: 0.025, format: p2 }, upd);
    function upd() {
      const x = r.value - g.value, y = t.value - r.value, k = 900, z = 50;
      f.plot.innerHTML = bars([['Board: reference − goal', x, C4], ['Team: total − reference', y, C1], ['Together', x + y, C3]].map(([l, v, c]) => ({ label: l, off: v < 0 ? Math.max(0, z + v * k) : z, w: Math.min(50, Math.abs(v) * k), color: c, text: h2(v) })));
      f.out.innerHTML = `<span>Information ratio of the team: <b>${n2(y / a.value)}</b></span>`;
      explain(f.calc, [
        ['Decision of the board (risk appetite):', T`${P(r.value, 2)} - ${P(g.value, 2)} = ${P(x, 2)}`],
        ['Work of the team, after all costs:', T`${P(t.value, 2)} - ${P(r.value, 2)} = ${P(y, 2)}`],
        ['Years needed for statistical certainty (t = 2):', y > 0 ? T`\left(\frac{2}{${F(y / a.value, 2)}}\right)^2 = ${F((2 * a.value / y) ** 2, 0)}` : null],
        ['Judging after one year is meaningless, and a bonus for each asset class would bring the buckets back.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2mod/tpa', level: 'C2',
    kicker: 'CAIA Level II · Models and Allocation · New chapter',
    title: 'Total Portfolio Approach',
    lead: 'Private equity promises 10%, infrastructure 7%. Which is better? If they sit in two different buckets, nobody asks. The total portfolio approach makes every idea compete for the same money, measured by what it adds to the whole. The formula is simple; the hard part is who gives up power.',
    tex: T`\alpha = E[R] - \left(\htmlClass{c-beta}{\beta_E R_E + \beta_B R_B} + \htmlClass{c-prem}{(1 - \beta_E - \beta_B)R_f}\right)`,
    legend: [['c-beta', 'what the same risk would earn'], ['c-prem', 'cash part']],
    story: [
      ['tp-one', '<rect x="8" y="12" width="20" height="40" fill="none" stroke="currentColor" stroke-width="4"/><rect x="34" y="12" width="20" height="40" fill="none" stroke="currentColor" stroke-width="4"/><path d="M62 32 H76" stroke="currentColor" stroke-width="4"/><circle cx="96" cy="32" r="18" fill="var(--hero-accent)"/>', 'From buckets to one', 'What is the difference?'],
      ['tp-ref', '<rect x="16" y="40" width="88" height="14" fill="currentColor"/><rect x="28" y="24" width="64" height="12" fill="currentColor" opacity=".6"/><rect x="44" y="8" width="32" height="12" fill="var(--hero-accent)"/>', 'Reference portfolio', 'Three levels'],
      ['tp-comp', '<path d="M10 54 H36 V28 H62 V10 H88 V40 H112 V54" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="75" cy="24" r="7" fill="var(--hero-accent)"/>', 'Competition for capital', 'α/σ and α/σ²'],
      ['tp-gov', '<circle cx="60" cy="14" r="9" fill="var(--hero-accent)"/><circle cx="24" cy="50" r="9" fill="currentColor"/><circle cx="60" cy="50" r="9" fill="currentColor"/><circle cx="96" cy="50" r="9" fill="currentColor"/><path d="M60 23 V41 M54 21 L30 42 M66 21 L90 42" stroke="currentColor" stroke-width="3"/>', 'Governance', 'Trust and accountability'],
    ],
    secs: [
      ['tp-theory', 'Theory', 'Theory: why should the whole be more than its parts?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Strategic asset allocation</b><p>Long-term target weights for asset classes.</p></div>
<div><b>Total portfolio approach</b><p>Each decision is judged by its effect on the goal of the whole fund.</p></div>
<div><b>Reference portfolio</b><p>Cheap passive mix expressing the board’s appetite for risk.</p></div>
<div><b>Factor exposure (beta)</b><p>How much the asset moves with shares, or with interest rates.</p></div>
<div><b>Specific risk</b><p>Part not explained by factors.</p></div>
<div><b>Opportunity cost</b><p>Return of what we give up for the new investment.</p></div>
<div><b>Active risk budget</b><p>Permitted deviation from the reference.</p></div>
<div><b>Delegation</b><p>Handing over of the right to decide, with accountability.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In New Zealand a new sovereign fund was set up in 2001 with a tiny staff at the edge of the world. They could not afford a department for every asset class, so they had to ask each time: what would we sell for this? By 2010 this had become a system: a reference portfolio which anybody could buy for a few hundredths of a percent, and the obligation to beat it after costs. When the method was given a name, large funds in Canada, Australia and Singapore were working along similar lines, each for reasons of its own. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: finance it with what bears the same risk</h3>
<p>Strategic allocation splits the problem in two: the board sets weights, teams fill them. That would be lossless if the buckets were independent. They are not: private equity, listed shares and high-yield bonds bear the same growth risk. So let us finance a small amount of a new asset with a liquid mix of <b>the same factor exposure</b>. Factor risk is unchanged; what changes is expected return (by α) and specific risk (by σ<sub>ε</sub>).</p>
<viz who>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Factor betas can be estimated.</b> Smoothed private prices show too low a beta; uncorrected, every private asset looks too good.</p>
<p><b>2. The financing asset can be sold.</b> In a crisis liquid assets run out, and the theoretical swap cannot be done.</p>
<p><b>3. Specific risks are independent.</b> Two toll roads depending on one regulator are not.</p>
<p><b>4. The team is good and the board is patient.</b> The method does not repair a weak process; it only gives it more freedom.</p>
</div>`],
      ['tp-one', 'From buckets', 'From buckets to one portfolio', T`
<table class="t"><tr><th></th><th>Strategic asset allocation</th><th>Total portfolio approach</th></tr>
<tr><td>Starting point</td><td>fixed target weights</td><td>goal and risk appetite of the fund</td></tr>
<tr><td>Measure of success</td><td>benchmark of each asset class</td><td>goal of the entire fund</td></tr>
<tr><td>Decision</td><td>board approves weights</td><td>board: risk; team: portfolio</td></tr>
<tr><td>Language of risk</td><td>asset class</td><td>factors: growth, interest rate, inflation, liquidity</td></tr>
<tr><td>Frequency</td><td>every 3–5 years</td><td>continuous</td></tr>
<tr><td>Organisation</td><td>separate teams</td><td>one team, shared remuneration</td></tr></table>
<viz hidden>
<p><b>Criticism of buckets:</b> rigid; ideas between two categories get lost; teams see only their own slice; slow. <b>In their defence:</b> clear, easily supervised, and give stability in a crisis, when every idea looks bad.</p>`],
      ['tp-ref', 'Reference portfolio', 'Reference portfolio', T`
<p><b>Three levels:</b> <b>1.</b> <i>reference portfolio</i> (for example 65/35 in index funds): the board’s risk appetite, and a real alternative that costs almost nothing; <b>2.</b> <i>strategic portfolio</i>: long-term diversification into private and other assets at the same total risk; <b>3.</b> <i>active deviation</i> within a risk budget.</p>
<viz perf>
<p><b>Good reference portfolio:</b> simple, investable, cheap, consistent with the goal, rarely changed. It is not a forecast and not the best possible portfolio: it is what we would do if we had no special ability.</p>`],
      ['tp-comp', 'Competition', 'Competition for capital', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Added value</span>$$\footnotesize \alpha = E[R] - \left(\beta_E R_E + \beta_B R_B + (1 - \beta_E - \beta_B)R_f\right)$$</div><div class="fcard"><span class="flabel">Which is better; how much of it</span>$$\frac{\alpha_i}{\sigma_{\varepsilon,i}}\qquad\qquad w_i \propto \frac{\alpha_i}{\sigma_{\varepsilon,i}^2}$$</div></div>
<viz fund>
<table class="t"><tr><th>Candidate</th><th>Return</th><th>Financing</th><th>Cost</th><th>Added value</th><th>Specific risk</th><th>Ratio</th></tr>
<tr><td>Private equity</td><td>10%</td><td>1.3 shares − 0.3 cash</td><td>8.2%</td><td>1.8%</td><td>15%</td><td>0.12</td></tr>
<tr><td>Infrastructure</td><td>7%</td><td>0.5 shares + 0.5 bonds</td><td>5.5%</td><td>1.5%</td><td>8%</td><td>0.19</td></tr></table>
<p>Private equity promises more, yet infrastructure adds more per unit of risk. With buckets the comparison would never have been made.</p>
<viz comp>
<p><b>Difficulties:</b> complexity; model error; betas of private assets; difficult attribution of performance; and the flat optimum.</p>
<viz flat>`],
      ['tp-gov', 'Governance', 'Governance and introduction', T`
<p><b>Four dimensions:</b> <b>1. empowering governance:</b> the board gives a goal and an appetite for risk, and hands over execution; <b>2. factor view:</b> what is behind the label; <b>3. competition for capital:</b> every new idea displaces something; <b>4. one-portfolio culture:</b> everybody is measured by the total.</p>
<table class="t"><tr><th>Stage</th><th>What happens?</th></tr>
<tr><td>Preparation</td><td>common language, commitment of the leaders</td></tr>
<tr><td>Beginner</td><td>reference portfolio, first experiments from the top</td></tr>
<tr><td>Advanced</td><td>common list of ideas, real competition for capital</td></tr>
<tr><td>Full</td><td>one team, one remuneration, one risk system</td></tr></table>
<p><b>The approach is a scale</b>, not a switch: from strategic allocation with some extensions to a fund without asset classes.</p>
<p><b>Evidence:</b> in a survey of 26 large asset owners in 2024 nine used it, more than half planned to move in its direction, and users had achieved about 1.3 percentage points more a year over ten years. <b>With caution:</b> small sample, differing mandates, self-selection; the authors themselves call it an indication, not proof.</p>
<p><b>Pitfalls:</b> in a crisis people fall back on buckets; dependence on key people; change of board members; comparison with peers; the slowness of private assets.</p>`],
      ['tp-prac', 'In practice', 'How is it done in practice? Changeover of a pension fund', T`
<ol class="steps">
<li><b>Starting point</b><span class="who">pension fund</span><p>28 billion, 11 asset classes, 9 teams, 11 benchmarks. Total equity beta: 0.74, though the “shares” line says 46%.</p></li>
<li><b>Board’s decision</b><p>Reference portfolio: 70% world equities, 30% bonds; active risk 3%.</p></li>
<li><b>Common language</b><span class="who">risk team</span><p>Five factors for every holding; for private assets unsmoothed betas.</p></li>
<li><b>Form for ideas</b><p>One page for everybody: return, factors, specific risk, liquidity, what is sold for it.</p></li>
<li><b>Fortnightly meeting</b><p>First quarter: 14 ideas, 5 accepted. The property team itself proposed selling two office buildings.</p></li>
<li><b>Remuneration</b><p>70% depends on the total fund over four years, 30% on own work and cooperation.</p></li>
<li><b>Stress test of governance</b><p>In a fall of 18% the board keeps the risk level: this had been written down beforehand.</p></li>
<li><b>After three years</b><p>+0.6% a year above reference after costs; the report states: too short to be proof.</p></li>
</ol>`],
    ],
    viz: { who: vizWho, hidden: vizHidden, perf: vizPerf, fund: vizFund, comp: vizComp, flat: vizFlat },
    qa: [
      ['Compare strategic asset allocation and the total portfolio approach by governance and measure of success, and name two reasons why a fund may not change over.', 'In strategic allocation the board approves weights, and success means beating the benchmark of each asset class. In the total portfolio approach the board gives a goal and a level of risk, the team builds freely, and success is the goal of the entire fund. Obstacles: the board does not want to hand over decisions; remuneration, risk systems and organisation are built on asset classes.', ['weights or risk', 'benchmark or goal', 'power, organisation']],
      ['How would you measure the performance of a team using the total portfolio approach?', 'On two levels. The board’s decision is measured by the reference portfolio against the long-term goal. The team’s by the difference between total fund and reference portfolio, after costs, divided by active risk, over several years. Rewards by asset class would bring back the buckets.', ['reference against goal', 'total against reference', 'several years']],
      ['Why must a private equity investment be financed with more than its own amount of listed shares?', 'Because leverage within companies raises its equity beta above one, for example to 1.3. If only an equal amount of shares were sold, the total risk of the fund would rise unnoticed. So 1.3 units of shares are sold and 0.3 put in cash.', ['beta above one', 'risk unchanged', 'cash part']],
      ['Why are the ratios α/σ and α/σ² both needed?', 'The first shows the quality of the idea: added value per unit of specific risk. The second determines its size: the optimal amount falls with variance. A good idea with high specific risk deserves only a small position, and a modest but calm one may deserve a larger one.', ['quality', 'size', 'variance']],
      ['Assess the evidence that funds using the approach earned 1.3 percentage points more.', 'It is an indication, not proof: few funds, different mandates and risk levels, and self-selection, since funds with good governance and staff are more likely to introduce it. The cause may be good governance itself. A comparison adjusted for risk and before and after the change would be needed.', ['small sample', 'self-selection', 'causality']],
    ],
    probs: [
      ['New candidate (4 points)', 'Shares 7%, bonds 4%, cash 3%. A private credit fund: expected return 6.5%, equity beta 0.4, bond beta 0.2, specific risk 6%. Added value and ratio? Compare with infrastructure (0.19).', [
        ['Financing', '0.4 shares, 0.2 bonds, 0.4 cash.'],
        ['Cost', T`$$2.8\% + 0.8\% + 1.2\% = 4.8\%$$`],
        ['Added value', T`$$1.7\%;\quad 1.7/6 = 0.28$$`],
        ['Comparison', 'Better than infrastructure.']]],
      ['Hidden equity risk (4 points)', 'Weights: 40% shares, 20% private equity (beta 1.3), 10% infrastructure (0.5), 30% bonds. Approved: 65% shares. Calculate the total beta and recommend a correction.', [
        ['Beta', T`$$0.40 + 0.26 + 0.05 = 0.71$$`],
        ['Deviation', T`$$+0.06$$`],
        ['Correction', 'Exchange 6% of listed shares for cash or short bonds (or sell index futures).']]],
      ['Smoothed beta (3 points)', 'A private equity fund: expected return 9.5%. Reported beta 0.6, realistic 1.4. Shares 7%, cash 3%. Added value in both cases?', [
        ['Reported', T`$$9.5\% - (4.2\% + 1.2\%) = 4.1\%$$`],
        ['Realistic', T`$$9.5\% - (9.8\% - 1.2\%) = 0.9\%$$`],
        ['Lesson', 'Most of the advantage was a measurement error.']]],
      ['Sizing (4 points)', 'Idea A: α = 2%, specific risk 10%; B: 1%, 5%. In what proportion? Specific risk in total 2%: weights?', [
        ['Quality', T`$$0.2\ \text{and } 0.2:\ \text{equally good}$$`],
        ['Size', T`$$\frac{2\%}{0.01} : \frac{1\%}{0.0025} = 2 : 4$$`],
        ['Scaling', T`$$w_A = x,\ w_B = 2x:\ \sqrt{(0.1x)^2 + (0.1x)^2} = 2\%$$`],
        ['Weights', T`$$x = 14.1\%;\quad w_A = 14.1\%,\ w_B = 28.3\%$$`]]],
      ['Recommend (3 points)', 'A small fund with 5 employees and annually changing board members is considering full introduction. What do you recommend?', [
        ['Judgement', 'No full introduction: it needs stable governance and a strong team.'],
        ['Recommendation', 'Reference portfolio and factor report now; competition for capital for new money only.'],
        ['Reason', 'These bring most of the insight and can be operated with few people.']]],
    ],
    vignette: '<p><b>Case.</b> Tarn Sovereign Fund has introduced a reference portfolio of 60% shares and 40% bonds. Expected returns: shares 6.5%, bonds 3.5%, cash 2.5%. Two ideas compete for 500 million.</p><p>Timberland: 6%, equity beta 0.2, bond beta 0.3, specific risk 9%. Buyout fund: 9%, equity beta 1.4, bond beta 0, specific risk 16%. The head of the buyout team, Leopold Vance, argues: “Ours returns 3 percentage points more.” His bonus depends on a private equity index. The present fund holds 45% shares, 15% buyouts (beta 1.4) and 40% bonds.</p>',
    mcq: [
      ['Opportunity cost of timberland:', ['3.6%', '2.4%', '4.5%', '6.0%'], 0, '1.3 + 1.05 + 1.25.'],
      ['Added value of timberland:', ['2.4%', '3.6%', '0.9%', '3.5%'], 0, '6.0 − 3.6.'],
      ['Opportunity cost of the buyout fund:', ['8.1%', '9.1%', '6.5%', '7.5%'], 0, '1.4 · 6.5 − 0.4 · 2.5.'],
      ['Added value of the buyout fund:', ['0.9%', '2.5%', '−0.1%', '3.0%'], 0, '9.0 − 8.1.'],
      ['Which idea wins by added value per unit of specific risk?', ['timberland: 0.27 against 0.06', 'buyout: 0.27 against 0.06', 'they are equal', 'cannot be decided'], 0, 'Timberland: 6% against 2.5% + 0.2 · 4% + 0.3 · 1% = 3.6%, thus 2.4/9 = 0.27. Buyout: 9% against 8.1%, thus 0.9/16 = 0.06.'],
      ['Equity beta of the present fund:', ['0.66', '0.60', '0.45', '0.81'], 0, '0.45 + 0.15 · 1.4.'],
      ['To return to the approved risk, the fund could:', ['exchange 6% of shares for bonds or cash', 'buy 6% more buyouts', 'sell all bonds', 'raise the reference portfolio unannounced'], 0, 'Beta exposure is 45% + 15% · 1.4 = 66%, that is, 6% above the approved 60%.'],
      ['Vance’s bonus conflicts with:', ['one-portfolio culture', 'the factor view only', 'the law on pensions', 'the reference portfolio’s low cost'], 0, 'Whoever is paid by a separate index wants capital for their own team. In a total portfolio approach, only the contribution to the whole counts.'],
      ['The reference portfolio expresses:', ['the board’s appetite for risk', 'the best forecast of the team', 'the average of competitors', 'the largest possible return'], 0, 'It shows in a simple way how much risk is permitted. It is neither a forecast nor a target for imitation.'],
      ['“Flat optimum” means:', ['many portfolios are almost equally good', 'returns are zero', 'the efficient frontier is horizontal', 'no portfolio is optimal'], 0, 'Near the optimum hardly anything changes if weights move a little. It is therefore not worth fighting over decimal places.'],
      ['A typical weakness of strategic allocation in the critics’ view:', ['ideas between two asset classes get lost', 'too frequent change', 'no benchmarks', 'too much power of the team'], 0, 'Whoever fills only fixed classes has no place for something that fits neither. Nobody feels responsible for it.'],
      ['The better results of users in a survey:', ['are an indication, distorted by self-selection', 'prove causality', 'refute strategic allocation', 'are irrelevant because risk-free'], 0, 'Perhaps particularly capable funds choose this approach. Whether the approach or the capability has the effect is not shown by the survey.'],
    ],
    sum: {
      formulas: [['opportunity cost', T`$\beta_E R_E+\beta_B R_B+(1-\beta_E-\beta_B)R_f$`, ''], ['added value', T`$\alpha=E[R]-$ cost`, ''], ['quality', T`$\alpha/\sigma_\varepsilon$`, ''], ['size', T`$\propto\alpha/\sigma_\varepsilon^2$`, '']],
      mistakes: [['Comparing raw expected returns.', 'Deduct the cost of the same risk.'], ['Beta from smoothed prices.', 'Every private asset looks good.'], ['No strategic benchmark = no control.', 'The reference portfolio is the measure.'], ['It is a formula.', 'Mostly governance and culture.']],
      terms: [['mandate', 'formal assignment with rules'], ['information ratio', 'added value over active risk'], ['self-selection', 'the better ones choose to join'], ['peer group', 'similar funds used for comparison'], ['delegation', 'handing over decisions'], ['attribution', 'splitting performance by source']],
      goals: [['From buckets to one portfolio', '<a href="#tp-one">Part 1</a>, T1, P2'], ['Reference portfolio', '<a href="#tp-ref">Part 2</a>, T2'], ['Competition for capital', '<a href="#tp-comp">Part 3</a>, T3–T4, P1, P3–P4'], ['Governance', '<a href="#tp-gov">Part 4</a>, T5, P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources (among them publications of the Thinking Ahead Institute and CAIA) and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2mod/approaches">Other Asset Allocation Approaches</a>. Next: <a href="#/caia2mod/bl">Black–Litterman</a>.',
    },
    defs: { a: ['Added value', 'Expected return above that of a liquid mix with the same factor risk.'], ai: ['Added value of idea i', ''], R: ['Return of the investment', ''], bE: ['Equity beta', ''], bB: ['Bond beta', ''], RE: ['Expected return of shares', ''], RB: ['Expected return of bonds', ''], Rf: ['Return of cash', ''], se: ['Specific risk of idea i', ''], s0: ['Specific risk', ''], wi: ['Weight of idea i', ''], wA: ['Weight of A', ''], wB: ['Weight of B', ''] },
    symbols: [[T`\alpha`, 'a'], [T`\alpha_i`, 'ai'], ['R', 'R'], [T`\beta_E`, 'bE'], [T`\beta_B`, 'bB'], ['R_E', 'RE'], ['R_B', 'RB'], ['R_f', 'Rf'], [T`\sigma_{\varepsilon,i}`, 'se'], [T`\sigma_\varepsilon`, 's0'], ['w_i', 'wi'], ['w_A', 'wA'], ['w_B', 'wB']],
    terms: [['information ratio', 'Added value per unit of active risk.'], ['self-selection', 'Those joining differ from the others from the outset.'], ['remuneration', 'Pay, including bonuses.'], ['smoothed', 'Fluctuating less than the true value because of appraisals.'], ['index funds', 'Funds following an index at low cost.'], ['mandates', 'Formal assignments with rules.']],
  });
})();
