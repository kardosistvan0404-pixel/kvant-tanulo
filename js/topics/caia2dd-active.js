/* CAIA Level II · Due Diligence, Manager Selection · Active Management and New Investments (chapter 31)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));
  const corr = (a, b) => { const x = mean(a), y = mean(b); let u = 0, v = 0, w = 0; a.forEach((q, i) => { u += (q - x) * (b[i] - y); v += (q - x) ** 2; w += (b[i] - y) ** 2; }); return v * w > 1e-18 ? u / Math.sqrt(v * w) : 0; };

  function vizLaw(root) {
    const f = frame(root, 'How much skill is needed?', 'Information coefficient required for a target information ratio, depending on the number of independent decisions.');
    const t = slider(f.ctr, { label: 'Target information ratio', min: 0.1, max: 1.5, step: 0.05, value: 0.6, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Transfer coefficient', min: 0.1, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Independent decisions of the asset allocator', min: 2, max: 60, step: 1, value: 12, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Independent decisions of the stock picker', min: 20, max: 1000, step: 10, value: 300, format: n0 }, upd);
    function upd() {
      const q = (x, k) => t.value / (k * Math.sqrt(x)), X = linspace(Math.log(2), Math.log(1000), 80).map(Math.exp), g = x => Math.log10(x);
      draw(f.plot, { height: 200, x: { domain: [g(2), 3], label: 'Independent decisions per year (logarithmic)', format: v => n0(10 ** v) }, y: { domain: [0, 1], label: 'Required IC', format: n1 }, legend: [{ label: 'without constraints', color: C1 }, { label: 'with constraints', color: C2 }], series: [{ type: 'line', data: X.map(x => [g(x), Math.min(1, q(x, 1))]), color: C1, width: 2.4 }, { type: 'line', data: X.map(x => [g(x), Math.min(1, q(x, c.value))]), color: C2, width: 3 }, { type: 'points', data: [[g(b.value), Math.min(1, q(b.value, c.value))], [g(s.value), Math.min(1, q(s.value, c.value))]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Allocator needs: <b>${n2(q(b.value, c.value))}</b>${q(b.value, c.value) > 1 ? ' (impossible)' : ''}</span><span>Stock picker: <b>${n3(q(s.value, c.value))}</b></span><span>Ratio: <b>${n1(Math.sqrt(s.value / b.value))}×</b></span>`;
      explain(f.calc, [
        ['Solved for skill:', T`IC = \frac{IR}{TC\cdot\sqrt{BR}} = \frac{${F(t.value, 2)}}{${F(c.value, 2)}\cdot\sqrt{${b.value}}} = ${F(q(b.value, c.value), 2)}`],
        ['An information coefficient of 0.05 to 0.10 is already good for shares. For asset classes higher values are attainable, since much of the noise of single securities cancels out. Nevertheless tactical allocation must see much better, as it may decide only rarely.', null],
      ]);
    }
    upd();
  }

  function vizTc(root) {
    const f = frame(root, 'How much of the plan arrives in the portfolio?', 'Eight asset classes with 12.5% each; the forecast demands shifts, the rules restrict them.');
    const m = slider(f.ctr, { label: 'Largest change that costs permit (liquid classes)', min: 0.01, max: 0.2, step: 0.01, value: 0.06, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Number of illiquid classes (cannot be changed)', min: 0, max: 6, step: 1, value: 3, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Strength of the forecast', min: 0.02, max: 0.2, step: 0.01, value: 0.09, format: p0 }, upd);
    function upd() {
      const N = ['Private equity', 'Real estate', 'Infrastructure', 'Hedge funds', 'Shares', 'Bonds', 'Commodities', 'Cash'], z = [1.4, -1.1, 0.5, -0.3, -0.9, 0.8, 1.0, -1.4], w = z.map(x => x * s.value), a = w.map((x, i) => i < k.value ? 0 : Math.max(-0.125, Math.min(m.value, Math.max(-m.value, x)))), su = a.reduce((x, y) => x + y, 0), a2 = a.map((x, i) => i < k.value ? 0 : x - su / (8 - k.value)), tc = Math.max(0, corr(w, a2));
      f.plot.innerHTML = table(['Class', 'Desired', 'Realised'], N.map((l, i) => [l + (i < k.value ? ' (illiquid)' : ''), h1(w[i]), h1(a2[i])]), []);
      f.out.innerHTML = `<span>Transfer coefficient: <b>${n2(tc)}</b></span><span>Of an information ratio of 0.50 there remains <b>${n2(0.5 * tc)}</b></span>`;
      explain(f.calc, [
        ['The transfer coefficient is the correlation between desired and realised active weights:', T`TC = \rho(\Delta w^{*}, \Delta w) = ${F(tc, 2)}`],
        ['Two kinds of limits: hard ones (funds cannot be sold short, stakes are locked up), soft ones (costs make a change unprofitable). Alternative portfolios have many of both, and a good forecast becomes worthless if it cannot be implemented.', null],
      ]);
    }
    upd();
  }

  function vizHwm(root) {
    const f = frame(root, 'The forgone loss carryforward', 'Old fund below its high-water mark, new fund starts at its own. Same performance fee.');
    const d = slider(f.ctr, { label: 'Old fund is below the mark by', min: 0, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Performance fee', min: 0, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Future gross return of the old fund (total)', min: 0, max: 0.8, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const H = 1 / (1 - d.value) - 1, no = x => x - c.value * Math.max(0, x - H), nn = x => x * (1 - c.value), need = no(r.value) / (1 - c.value), X = linspace(0, 0.8, 80);
      draw(f.plot, { height: 200, x: { domain: [0, 0.8], label: 'Gross return', format: p0 }, y: { domain: [0, 0.8], label: 'Net return', format: p0 }, legend: [{ label: 'old fund', color: C1 }, { label: 'new fund', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, no(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, nn(x)]), color: C2, width: 3 }, { type: 'vline', value: Math.min(0.8, H), color: MUTED }, { type: 'points', data: [[r.value, no(r.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Fee-free until: <b>${h1(H)}</b></span><span>Old fund net: <b>${h1(no(r.value))}</b></span><span>New fund must earn <b>${h1(need)}</b> gross: <b>${s1(100 * (need - r.value))}</b> points more</span>`;
      explain(f.calc, [
        ['Recovery needed for the high-water mark:', T`\frac{1}{1 - ${F(d.value, 2)}} - 1 = ${P(H, 1)}`],
        ['Equal net result:', T`r_{\text{new}} = \frac{${P(no(r.value), 1)}}{1 - ${F(c.value, 2)}} = ${P(need, 1)}`],
        ['The loss of the old fund is an asset of the investor: a right to performance without performance fee. It expires on leaving. But a manager working without the prospect of a fee may lose interest, take larger risks, or close the fund: then the right is worthless anyway.', null],
      ]);
    }
    upd();
  }

  function vizSwitch(root) {
    const f = frame(root, 'When does a change of manager pay back?', 'Position of 10 million; new manager is expected to be better by a certain amount each year.');
    const a = slider(f.ctr, { label: 'Expected improvement per year', min: 0, max: 0.06, step: 0.0025, value: 0.02, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Months with idle money', min: 0, max: 12, step: 1, value: 2, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Costs of due diligence and administration (thousand)', min: 0, max: 200, step: 10, value: 60, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Value of the lost carryforward', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Probability that the improvement is real', min: 0.2, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    function upd() {
      const c1 = 0.05 * m.value / 12, c2 = e.value / 10000, C = c1 + c2 + l.value, g = a.value * q.value, X = linspace(0, 8, 40), Y = X.map(x => g * Math.max(0, x - m.value / 12) - C);
      draw(f.plot, { height: 190, x: { domain: [0, 8], label: 'Years after the change', format: n0 }, y: { domain: [Math.min(-0.01, ...Y) * 1.1, Math.max(0.02, ...Y) * 1.1], label: 'Expected advantage', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>One-off cost: <b>${p2(C)}</b></span><span>Paid back after: <b>${g > 0 ? n1(C / g + m.value / 12) + ' years' : 'never'}</b></span>`;
      explain(f.calc, [
        ['Idle money (5 points less return), administration, carryforward:', T`5\%\cdot\tfrac{${m.value}}{12} + ${P(c2, 2)} + ${P(l.value, 1)} = ${P(C, 2)}`],
        ['Expected improvement:', T`${P(q.value, 0)}\cdot ${P(a.value, 2)} = ${P(g, 2)}\ \text{a year}`],
        ['Studies of pension funds find that dismissed managers on average did no worse afterwards than the newly hired ones. Mostly a change is a reaction to the past.', null],
      ]);
    }
    upd();
  }

  function vizCond(root) {
    const f = frame(root, 'Conditional and unconditional expectation', 'Emerging market shares explained by the term spread of the previous year (30 simulated years).');
    const x = slider(f.ctr, { label: 'Term spread today', min: -2, max: 4, step: 0.1, value: 0.6, format: s1 }, upd);
    const b = slider(f.ctr, { label: 'True effect per point of spread', min: 0, max: 5, step: 0.25, value: 2, format: n2 }, upd);
    const g = slider(f.ctr, { label: 'Risk aversion', min: 1, max: 8, step: 0.5, value: 3, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Sample', min: 1, max: 30, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const R = rng(310 + s.value), D = Array.from({ length: 30 }, () => { const q = 1.3 + 1.2 * normal(R); return [q, 4 + b.value * q + 14 * normal(R)]; }), mx = mean(D.map(d => d[0])), my = mean(D.map(d => d[1])), sxx = D.reduce((u, d) => u + (d[0] - mx) ** 2, 0), B = D.reduce((u, d) => u + (d[0] - mx) * (d[1] - my), 0) / sxx, A = my - B * mx, res = Math.sqrt(D.reduce((u, d) => u + (d[1] - A - B * d[0]) ** 2, 0) / 28), t = B / (res / Math.sqrt(sxx)), c = A + B * x.value, v = (res / 100) ** 2, w = e => Math.max(0, Math.min(1, (e / 100 - 0.02) / (g.value * v))), ys = D.map(d => d[1]);
      draw(f.plot, { height: 210, x: { domain: [-2.5, 5], label: 'Term spread in the previous year', format: n0 }, y: { domain: [Math.min(...ys, c) - 4, Math.max(...ys, c) + 4], label: 'Return (%)', format: n0 }, legend: [{ label: 'unconditional mean', color: MUTED }, { label: 'regression', color: C1 }], series: [{ type: 'points', data: D.filter(d => d[0] >= -2.5 && d[0] <= 5), color: C4, r: 4 }, { type: 'hline', value: my, color: MUTED, dash: true }, { type: 'line', data: [[-2.5, A - 2.5 * B], [5, A + 5 * B]], color: C1, width: 3 }, { type: 'points', data: [[x.value, c]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Unconditional: <b>${n1(my)}%</b>, weight <b>${p0(w(my))}</b></span><span>Conditional: <b>${n1(c)}%</b>, weight <b>${p0(w(c))}</b></span><span>t-statistic of the slope: <b>${n1(t)}</b></span>`;
      explain(f.calc, [
        ['Forecast:', T`E[R\,|\,X] = ${F(A, 1)} + ${pr(B, 2)}\cdot ${pr(x.value, 1)} = ${F(c, 1)}\%`],
        ['Weight (riskless 2%, between 0 and 100%):', T`w = \frac{E[R] - r_f}{\gamma\sigma^2} = \frac{${F(c - 2, 1)}\%}{${F(g.value, 1)}\cdot ${F(res / 100, 2)}^2}`],
        ['Strategic allocation is based on the long-term mean, tactical allocation on the mean given present conditions. Try several samples: the slope varies wildly, although the true effect does not. Small t-statistics are the rule, and the weight reacts as though the forecast were certain.', null],
      ]);
    }
    upd();
  }

  function vizTrend(root) {
    const f = frame(root, 'A simple technical rule', 'Hold the asset if its price is above the moving average, otherwise cash (2%). 20 years, monthly; a long bear market in the middle.');
    const m = slider(f.ctr, { label: 'Length of the moving average (months)', min: 2, max: 24, step: 1, value: 10, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cost of a change', min: 0, max: 0.02, step: 0.001, value: 0.002, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Depth of the bear market', min: 0, max: 0.6, step: 0.05, value: 0.4, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Path number', min: 1, max: 30, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const R = rng(500 + s.value), pre = Array.from({ length: 24 }, (_, i) => 100 * 1.006 ** (i - 24)), px = [...pre, 100], n = 240; for (let i = 0; i < n; i++) px.push(px[px.length - 1] * Math.exp(0.007 + 0.036 * normal(R) + (i >= 100 && i < 124 ? Math.log(1 - b.value) / 24 - 0.006 : 0))); let v = 100, h = true, ch = 0; const V = [[0, 100]], B = [[0, 100]]; let rb = [], rv = []; for (let i = 0; i < n; i++) { const k = 24 + i, av = mean(px.slice(k - m.value + 1, k + 1)), nh = px[k] >= av; let r = 0; if (nh !== h) { r -= c.value; ch++; h = nh; } r += h ? px[k + 1] / px[k] - 1 : 0.02 / 12; v *= 1 + r; rv.push(r); rb.push(px[k + 1] / px[k] - 1); V.push([(i + 1) / 12, v]); B.push([(i + 1) / 12, px[k + 1]]); } const dd = X => { let M = 0, w = 0; X.forEach(x => { M = Math.max(M, x[1]); w = Math.min(w, x[1] / M - 1); }); return w; }, an = X => (X[n][1] / 100) ** (1 / 20) - 1, al = V.concat(B).map(x => x[1]);
      draw(f.plot, { height: 210, x: { domain: [0, 20], label: 'Year', format: n0 }, y: { domain: [Math.max(0, Math.min(...al) - 10), Math.max(...al) + 10], label: 'Value', format: n0 }, legend: [{ label: 'buy and hold', color: C1 }, { label: 'rule', color: C2 }], series: [{ type: 'line', data: B, color: C1, width: 2.4 }, { type: 'line', data: V, color: C2, width: 2.6 }] });
      f.plot.insertAdjacentHTML('beforeend', table(['', 'Return', 'Volatility', 'Largest loss'], [['Buy and hold', p1(an(B)), p1(sdev(rb) * Math.sqrt(12)), p0(-dd(B))], ['Rule', p1(an(V)), p1(sdev(rv) * Math.sqrt(12)), p0(-dd(V))]], [1]));
      f.out.innerHTML = `<span>Changes of position: <b>${ch}</b></span><span>Cost altogether: <b>${p1(ch * c.value)}</b></span>`;
      explain(f.calc, [
        ['Rule at the end of each month:', T`P_t \ge \frac{1}{${m.value}}\sum_{i=0}^{${m.value - 1}} P_{t-i}\ \Rightarrow\ \text{hold}`],
        ['It is mainly a risk reducer: long slumps are avoided, in sideways markets it loses by false signals. Without a bear market it nearly always lags behind. In a well-known study with five asset classes since 1973 return was similar with clearly lower volatility and losses, before costs.', null],
      ]);
    }
    upd();
  }

  const vizModel = root => caseLab(root, 'Is the forecasting model sound?', 'Which principle is violated or fulfilled?', [
    ['Out of 400 variables tried the number of births in Norway explains share returns best.', 1, '', 'Whoever searches long enough finds something.'],
    ['18 explanatory variables for 25 yearly observations, R² 0.94.', 2, '', 'The model learns chance by heart.'],
    ['The slope of the yield curve predicts recessions, as tight monetary policy lifts short rates.', 0, '', 'Rational, comprehensible reason.'],
    ['The model was estimated until 2010 and works from 2011 to 2024 nearly as well.', 3, '', 'Checked with unseen data.'],
    ['The rule buys only on odd-numbered calendar weeks.', 1, '', 'No reason, found by searching.'],
    ['Low valuation leads to higher returns in the long term, as investors demand compensation.', 0, '', ''],
  ], ['Economically meaningful', 'Data mining', 'Overfitting', 'Confirmed out of sample']);

  KT.chapter({
    id: 'caia2dd/active', level: 'C2',
    kicker: 'CAIA Level II · Due Diligence, Manager Selection · Chapter 31',
    title: 'Active Management and New Investments',
    lead: 'Everyone wants to be in the right asset class at the right time. This chapter calculates what that requires: how good forecasts must be, how much of them reaches the portfolio, and what it costs to leave an old investment for a new one.',
    tex: T`IR = \htmlClass{c-beta}{IC}\cdot\sqrt{\htmlClass{c-beta}{BR}}\cdot\htmlClass{c-prem}{TC}`,
    legend: [['c-beta', 'skill and number of decisions'], ['c-prem', 'freedom to implement them']],
    story: [
      ['ac-taa', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 32 V8 A24 24 0 0 1 82 42 Z" fill="var(--hero-accent)"/><path d="M96 14 C108 24 108 40 98 50 M98 50 L97 41 M98 50 L106 47" stroke="currentColor" stroke-width="3" fill="none"/>', 'Tactical allocation', 'Deviating for a while'],
      ['ac-law', '<path d="M10 54 C30 26 60 14 112 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 8 V56 H112" fill="none" stroke="currentColor" stroke-width="3"/>', 'Fundamental law', 'Skill × breadth × freedom'],
      ['ac-cost', '<rect x="12" y="18" width="34" height="36" fill="currentColor"/><path d="M52 36 H74 M66 28 L75 36 L66 44" stroke="currentColor" stroke-width="3" fill="none"/><rect x="80" y="18" width="30" height="36" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Costs of change', 'What is left behind'],
      ['ac-step', '<path d="M12 54 V44 H36 V34 H60 V24 H84 V12 H108" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="108" cy="12" r="6" fill="var(--hero-accent)"/>', 'Efficient steps', 'From signal to weight'],
    ],
    secs: [
      ['ac-theory', 'Theory', 'Theory: when should one deviate from the plan?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Strategic allocation (SAA)</b><p>Long-term target weights.</p></div>
<div><b>Tactical allocation (TAA)</b><p>Temporary deviation in favour of more attractive classes.</p></div>
<div><b>Alpha</b><p>Expected risk-adjusted additional return.</p></div>
<div><b>Information ratio (IR)</b><p>Alpha divided by its volatility.</p></div>
<div><b>Information coefficient (IC)</b><p>Correlation between forecast and outcome: skill.</p></div>
<div><b>Breadth (BR)</b><p>Number of independent decisions per year.</p></div>
<div><b>Transfer coefficient (TC)</b><p>Correlation between desired and realised positions, 0 to 1.</p></div>
<div><b>High-water mark</b><p>Highest value so far; performance fees only above it.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1989 Richard Grinold, research director at the consulting firm Barra, published a short article titled “The Fundamental Law of Active Management”. The word “law” was cheeky: it is an approximation with strong assumptions. Its message is known to every casino: a tiny advantage repeated a thousand times is worth more than a large one used once. Thirteen years later Clarke, de Silva and Thorley added the transfer coefficient, because real managers are not allowed to do everything they want. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: tactical allocation is a game with few throws</h3>
<p>A stock picker decides hundreds of times a year. Whoever shifts between eight asset classes twice a year has at most 16 throws, and since asset classes move together, fewer. For the same success they need far greater foresight. And alternative investments add: throws are expensive, and some are forbidden.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Decisions are independent.</b> Correlated bets count only as a fraction.</p>
<p><b>2. Skill is the same for each decision.</b> In practice it falls when one adds unfamiliar markets.</p>
<p><b>3. Returns are partly predictable.</b> Because of time-varying premia or inefficiency; which of the two is disputed.</p>
<p><b>4. Costs are smaller than the advantage.</b> The basic law does not mention them.</p>
</div>`],
      ['ac-taa', 'Tactical allocation', 'Tactical allocation: conditional instead of average', T`
<table class="t"><tr><th></th><th>Strategic</th><th>Tactical</th></tr>
<tr><td>Horizon</td><td>5 to 10 years and more</td><td>months to about three years</td></tr>
<tr><td>Basis</td><td>unconditional means, volatilities, correlations</td><td>the same, given present conditions</td></tr>
<tr><td>Change</td><td>rare</td><td>regular</td></tr>
<tr><td>Source of gain</td><td>risk premia</td><td>temporary mispricing or varying premia</td></tr>
<tr><td>Costs</td><td>low</td><td>trading, management, taxes</td></tr></table>
<viz cond>
<p>In this view tactical allocation is nothing more than strategic allocation with <b>conditional</b> inputs. The arithmetic is simple; the difficulty lies in the quality of the inputs.</p>`],
      ['ac-law', 'Fundamental law', 'The fundamental law of active management', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Basic form</span>$$IR = IC\cdot\sqrt{BR}$$</div>
<div class="fcard"><span class="flabel">With constraints</span>$$IR = IC\cdot\sqrt{BR}\cdot TC$$</div></div>
<viz law>
<viz tc>
<h4>Skill and breadth depend on each other</h4>
<p>Adding markets increases breadth, but a specialist in oil does not automatically understand real estate: the information coefficient falls. More frequent decisions on the same subject are not independent, either. And <b>independent</b> really means: forecast <i>errors</i> are uncorrelated. How strongly correlation reduces breadth is shown interactively in <a href="#/cfa2pm/active">Active Portfolio Management</a>, with the derivation.</p>
<p>In favour of asset classes: the return of a single share contains much noise; averaged over a class it disappears. Hence higher coefficients are measured for classes, above all with valuation and trend signals over longer periods.</p>`],
      ['ac-cost', 'Costs of change', 'The costs of replacing an investment', T`
<viz hwm>
<table class="t"><tr><th>Cost of leaving</th><th>Explanation</th></tr>
<tr><td>Forgone loss carryforward</td><td>next gains would be free of performance fees</td></tr>
<tr><td>Idle money</td><td>90% of the redemption after weeks, the rest after the audit; minimum dates for new investments</td></tr>
<tr><td>Administration</td><td>due diligence, lawyers, new accounts; heavy for small investors without a list of examined managers</td></tr></table>
<table class="t"><tr><th>Reasons to leave nevertheless</th></tr>
<tr><td>A manager without a prospect of fees has little incentive and may lose good staff, or takes excessive risks to get above the mark quickly</td></tr>
<tr><td>Other investors leave: the own share becomes too large, fixed costs and forced sales hit those who remain, or the fund closes</td></tr></table>
<viz switch>
<p>With partnerships in private equity the exit leads through the secondary market: discount, consent of the manager, assumption of undrawn commitments by the buyer. In 2008 some buyers offered nearly nothing, because they would have had to take over the commitments. The mechanism and pricing: <a href="#/caia2ac/private">Access through Private Structures</a>.</p>`],
      ['ac-step', 'Efficient steps', 'From signal to weight: elements of a good process', T`
<ol>
<li><b>Forecast excess returns:</b> fundamental models (valuation, growth, term spread, credit spread) and technical ones (trend, momentum).</li>
<li><b>Allow for regimes:</b> models work differently in boom and recession.</li>
<li><b>Combine models</b> whose errors are uncorrelated: this increases breadth.</li>
<li><b>Test outside the sample</b> and including costs.</li>
<li><b>Implement</b> where it is cheap: futures and liquid funds instead of partnerships.</li></ol>
<viz model>
<viz trend>
<p>Rules of this kind contradict the simplest efficient market hypothesis, but not necessarily an efficient market with varying premia: if investors demand more after a crash, returns are predictable without anybody being irrational.</p>
<p><b>In alternatives</b> one often reaches the goal by detours: new commitments instead of sales, overlay with futures for the public part, choice of the pace of commitments. On keeping weights within limits: <a href="#/caia2rm/rebalance">Rebalancing</a>.</p>`],
      ['ac-prac', 'In practice', 'How is it done in practice? A tactical committee and its record', T`
<ol class="steps">
<li><b>Mandate</b><span class="who">pension fund, 6 billion</span><p>Deviations of ±5 points per class, tracking error at most 1%.</p></li>
<li><b>Models</b><span class="who">research</span><p>Valuation, trend and economic cycle, a third each; correlation of errors 0.2.</p></li>
<li><b>Meeting</b><p>Monthly. The signal reads: commodities +4, European shares −3, private debt −2.</p></li>
<li><b>Feasibility</b><p>Private debt cannot be sold. It is replaced by listed credit via index derivatives; transfer coefficient about 0.65.</p></li>
<li><b>Costs</b><p>0.03% by futures. By switching funds it would have been 0.6%.</p></li>
<li><b>Record</b><p>Each decision is written down with a reason and an expected period.</p></li>
<li><b>After five years</b><p>52 decisions, 28 right. Information ratio 0.22: with 1% tracking error, 13 million a year.</p></li>
<li><b>Assessment</b><p>Statistically not distinguishable from luck. The committee continues with half the limits, since the costs are low.</p></li>
</ol>`],
    ],
    viz: { law: vizLaw, tc: vizTc, hwm: vizHwm, switch: vizSwitch, cond: vizCond, trend: vizTrend, model: vizModel },
    qa: [
      ['State the fundamental law with all its elements and explain what it means for tactical asset allocation.', 'IR = IC · √BR · TC. IC measures the correlation of forecasts with outcomes, BR the number of independent decisions, TC the freedom of implementation. Tactical allocation has few independent decisions, so it needs a much higher IC than security selection. With alternatives TC is far below one, because positions are illiquid and cannot be sold short.', ['formula', 'few decisions', 'low TC']],
      ['Explain forgone loss carryforward with an example.', 'If a fund is 20% below its high-water mark, the investor pays no performance fee for the next 25% gain. On switching, the new fund charges from the first cent: with a 20% fee it must earn 31.25% to provide the same 25% net. The difference of 6.25 points is the cost of leaving.', ['high-water mark', 'numbers', 'cost of switching']],
      ['Why may it nevertheless be right to leave a fund below its high-water mark?', 'The manager may lack the incentive to work hard, or may take excessive risks, and may lose employees. Other investors may leave, which increases the investor’s own share, spreads fixed costs over fewer assets and endangers the fund. If the fund closes, the carryforward expires in any case.', ['incentives', 'other investors', 'closure']],
      ['Distinguish conditional from unconditional expected returns, and link them to TAA and SAA.', 'The unconditional expectation is the long-term mean, independent of present circumstances, and serves strategic allocation. The conditional one uses current variables such as term spread or dividend yield, e.g. through a regression with lagged variables, and changes over time. Tactical allocation can be seen as strategic allocation with conditional inputs.', ['long-term mean', 'regression on lagged variables', 'TAA = SAA with conditional inputs']],
      ['Name three characteristics of a sound forecasting model and explain the corresponding errors.', 'Economically meaningful signals: there is a rational reason for the relationship. No data mining: the result was not found by searching among very many variables. No overfitting: few variables relative to observations. The test for all is performance on data outside the estimation period, including costs.', ['reason', 'data mining', 'overfitting, out of sample']],
    ],
    probs: [
      ['Fundamental law (4 points)', 'Target IR 0.90. Manager A decides on 400 independent securities, B on 9 asset classes. Required IC without constraints? And with TC = 0.6?', [
        ['A', T`$$0.90/\sqrt{400} = 0.045$$`],
        ['B', T`$$0.90/\sqrt{9} = 0.30$$`],
        ['With TC', T`$$0.045/0.6 = 0.075;\quad 0.30/0.6 = 0.50$$`],
        ['Ratio', T`$$\sqrt{400/9} = 6.7$$`]]],
      ['Loss carryforward (4 points)', 'A fund is 20% below its high-water mark, fee 20%. What must a new fund earn if the old one returns (a) 25%, (b) 30%?', [
        ['Free of fees until', T`$$1/0.8 - 1 = 25\%$$`],
        ['(a)', T`$$r\cdot 0.8 = 25\%\ \Rightarrow\ r = 31.25\%$$`],
        ['(b) old net', T`$$30\% - 0.2\cdot 5\% = 29\%$$`],
        ['(b) new', T`$$29\%/0.8 = 36.25\%:\ \text{again } 6.25\ \text{points}$$`]]],
      ['Costs of a change (4 points)', 'Position 10 million. Two months of idle money (5 points less than invested), 60,000 of costs, carryforward worth 3%. Expected improvement 2% a year. Payback period (after reinvestment)?', [
        ['Idle money', T`$$5\%\cdot 2/12 = 0.83\%$$`],
        ['Costs', T`$$0.06/10 = 0.60\%$$`],
        ['Total', T`$$0.83 + 0.60 + 3.00 = 4.43\%$$`],
        ['Payback', T`$$4.43/2 = 2.2\ \text{years}$$`]]],
      ['Conditional forecast (4 points)', 'Regression: return = 2.5% + 1.8 · term spread (previous year). Average spread 1.6, today 0.6. Riskless rate 2%, volatility 18%, risk aversion 3. Strategic and tactical weight?', [
        ['Unconditional', T`$$2.5 + 1.8\cdot 1.6 = 5.38\%$$`],
        ['Conditional', T`$$2.5 + 1.8\cdot 0.6 = 3.58\%$$`],
        ['Strategic', T`$$\frac{0.0338}{3\cdot 0.0324} = 34.8\%$$`],
        ['Tactical', T`$$\frac{0.0158}{0.0972} = 16.3\%$$`]]],
      ['Correlated decisions (3 points)', '50 forecasts with IC 0.06, errors correlated by 0.1: effective breadth BR/(1 + (BR − 1)ρ). IR as calculated naively, and in fact?', [
        ['Naive', T`$$0.06\cdot\sqrt{50} = 0.42$$`],
        ['Effective breadth', T`$$50/(1 + 49\cdot 0.1) = 8.5$$`],
        ['In fact', T`$$0.06\cdot\sqrt{8.5} = 0.17$$`]]],
    ],
    vignette: '<p><b>Case.</b> The Tamarack Fund wants to add tactical allocation. Strategist Oren Castellan presents: ten asset classes, one decision each a year, IC 0.25, transfer coefficient 0.5. His colleague Meera Dahl picks from 250 independent shares with IC 0.04 and TC 0.7.</p><p>Castellan’s model explains 20 yearly returns by 14 variables, selected from 300, with an R² of 0.93. For commodities it says: return = 1% + 2.5 · signal; signal today 2, average 1. In addition Tamarack is considering the replacement of a hedge fund standing 10% below its high-water mark (fee 20%) by a new one with the same fee; money would be idle for three months at a disadvantage of 4 points a year.</p>',
    mcq: [
      ['Information ratio of Castellan:', ['0.40', '0.79', '1.25', '0.25'], 0, '0.25 · √10 · 0.5.'],
      ['Information ratio of Dahl:', ['0.44', '0.63', '0.28', '0.70'], 0, '0.04 · √250 · 0.7.'],
      ['What IC would Castellan need for Dahl’s result?', ['0.28', '0.04', '0.50', '0.14'], 0, '0.443 / (√10 · 0.5).'],
      ['If his ten classes are positively correlated, his true information ratio is:', ['lower', 'higher', 'unchanged', 'equal to one'], 0, 'Lower effective breadth.'],
      ['The most important objection to his model:', ['data mining and overfitting', 'too few variables', 'too low R²', 'missing trend signals'], 0, '14 variables out of 300 for 20 observations.'],
      ['The best next test would be:', ['performance outside the estimation period', 'an even higher R²', 'more variables', 'a shorter sample'], 0, 'With 14 variables selected from 300 for 20 observations, even random numbers would give a high R². Only new data show whether anything remains.'],
      ['Conditional forecast for commodities:', ['6.0%', '3.5%', '5.0%', '1.0%'], 0, '1 + 2.5 · 2.'],
      ['The unconditional forecast of 3.5% is typically used for:', ['strategic allocation', 'tactical allocation', 'rebalancing dates', 'performance fees'], 0, 'It uses the average signal, that is, the long-term expectation. Tactical decisions use the current signal: 1% + 2.5 · 2 = 6%.'],
      ['Up to which gross return does the old hedge fund charge no performance fee?', ['11.1%', '10.0%', '20.0%', '9.1%'], 0, '1/0.9 − 1.'],
      ['The new fund must earn, for the same net result of 11.1%:', ['13.9%', '11.1%', '13.3%', '12.2%'], 0, '11.1 / 0.8.'],
      ['Cost of the idle money:', ['1.0%', '4.0%', '3.0%', '0.33%'], 0, '4% · 3/12.'],
      ['Which statement speaks for leaving the old fund?', ['its manager has little incentive below the mark', 'the next gains are free of fees', 'due diligence of the new fund costs money', 'the new fund starts at its mark'], 0, 'Without a prospect of a performance fee, effort falls or risk rises, and good employees leave. The other points speak for staying.'],
    ],
    sum: {
      formulas: [['fundamental law', T`$IR = IC\cdot\sqrt{BR}\cdot TC$`, ''], ['fee-free recovery', T`$1/(1-d) - 1$`, 'd: distance below the mark'], ['required new return', T`$r_{\text{net,old}}/(1 - c)$`, ''], ['effective breadth', T`$BR/(1 + (BR-1)\rho)$`, ''], ['tactical weight', T`$(E[R|X] - r_f)/(\gamma\sigma^2)$`, '']],
      mistakes: [['More markets = better.', 'Only if independent and understood.'], ['Loser out at once.', 'Consider the carryforward.'], ['High R² = good forecast.', 'Test out of sample.'], ['IC of 0.1 is poor.', 'For shares it is good.']],
      terms: [['drawdown', 'loss since the highest value'], ['overlay', 'derivatives on top of the portfolio'], ['lagged variable', 'value of the previous period'], ['moving average', 'mean of the last prices'], ['tracking error', 'volatility of the deviation from the benchmark'], ['regime', 'phase with stable market characteristics']],
      goals: [['Tactical allocation', '<a href="#ac-taa">Part 1</a>, T4, P4'], ['Fundamental law', '<a href="#ac-law">Part 2</a>, T1, P1, P5'], ['Costs of change', '<a href="#ac-cost">Part 3</a>, T2–T3, P2–P3'], ['Efficient steps', '<a href="#ac-step">Part 4</a>, T5']],
      note: 'The book’s section on the secondary market is covered in <a href="#/caia2ac/private">Access through Private Structures</a>. Previous: <a href="#/caia2ac/token">Tokenisation of Real Assets</a>. Next: <a href="#/caia2dd/manager">Selection of a Fund Manager</a>.',
    },
    defs: { IR: ['Information ratio', ''], IC: ['Information coefficient', 'correlation of forecast and outcome'], BR: ['Breadth', 'independent decisions per year'], TC: ['Transfer coefficient', '0 to 1'], w: ['Portfolio weight', ''], rf: ['Riskless rate', ''], g: ['Risk aversion', ''], s: ['Volatility', ''], rho: ['Correlation', ''], P: ['Price in month t', ''], r: ['Return', ''], d: ['Distance below the high-water mark', ''], c: ['Performance fee', ''], rn: ['Return of the new fund', ''] },
    symbols: [['IR', 'IR'], ['IC', 'IC'], ['BR', 'BR'], ['TC', 'TC'], ['w', 'w'], ['r_f', 'rf'], [T`\gamma`, 'g'], [T`\sigma`, 's'], [T`\rho`, 'rho'], ['P_t', 'P'], ['r', 'r'], ['d', 'd'], ['c', 'c'], [T`r_{\text{new}}`, 'rn']],
    terms: [['term spread', 'Difference between long and short interest rates.'], ['efficient market', 'Market in which prices contain all available information.'], ['R²', 'Share of variation explained by the model.'], ['t-statistic', 'Estimate divided by its standard error.'], ['short sale', 'Sale of borrowed securities.'], ['risk premi', 'Risk premium', 'Expected return above the riskless rate.']],
  });
})();
