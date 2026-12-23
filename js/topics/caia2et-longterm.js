/* CAIA Level II · Emerging Topics · Assessing the Performance of Long-Term Investors (new for 2026/2027)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, normInv, normPdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizYears(root) {
    const f = frame(root, 'How long until skill becomes visible?', 'Expected t-statistic of the excess return after T years.');
    const a = slider(f.ctr, { label: 'True excess return a year', min: 0, max: 0.04, step: 0.0025, value: 0.0125, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Tracking error', min: 0.01, max: 0.12, step: 0.005, value: 0.04, format: p1 }, upd);
    const T0 = slider(f.ctr, { label: 'Years observed', min: 1, max: 60, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const ir = a.value / s.value, t = x => ir * Math.sqrt(x), X = linspace(0, 60, 60), need = ir > 0 ? (2 / ir) ** 2 : Infinity;
      draw(f.plot, { height: 190, x: { domain: [0, 60], label: 'Years', format: n0 }, y: { domain: [0, Math.max(2.4, t(60) * 1.05)], label: 't-statistic', format: n1 }, series: [{ type: 'line', data: X.map(x => [x, t(x)]), color: C1, width: 3 }, { type: 'hline', value: 2, color: C2 }, { type: 'points', data: [[T0.value, t(T0.value)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Information ratio: <b>${n2(ir)}</b></span><span>Years until t = 2: <b>${need < 1000 ? n0(need) : 'more than 1,000'}</b></span><span>Probability of a negative excess return after ${T0.value} years despite skill: <b>${p0(normCdf(-t(T0.value)))}</b></span>`;
      explain(f.calc, [
        ['Information ratio:', T`\frac{${P(a.value, 2)}}{${P(s.value, 1)}} = ${F(ir, 2)}`],
        ['After the years observed:', T`t = ${F(ir, 2)}\cdot\sqrt{${T0.value}} = ${F(t(T0.value), 2)}`],
        ...(ir > 0 ? [['Years needed:', T`\left(\frac{2}{${F(ir, 2)}}\right)^2 = ${F(need, 0)}`]] : []),
        ['A chief investment officer stays in office for less than ten years on average. Returns alone will therefore never prove in time whether that person was good.', null],
      ]);
    }
    upd();
  }

  function vizFire(root) {
    const f = frame(root, 'Dismissing the good, keeping the bad', '1,000 managers: one third skilled, the rest not. After each review period the worse half is dismissed.');
    const k = slider(f.ctr, { label: 'Years until the review', min: 1, max: 30, step: 1, value: 3, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Excess return of the skilled a year', min: 0.005, max: 0.04, step: 0.0025, value: 0.02, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Excess return of the others a year', min: -0.03, max: 0, step: 0.0025, value: -0.005, format: h2 }, upd);
    const s = slider(f.ctr, { label: 'Tracking error', min: 0.02, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const R = rng(303), M = Array.from({ length: 1000 }, (_, i) => { const g = i < 333; return { g, r: (g ? a.value : b.value) + s.value / Math.sqrt(k.value) * normal(R) }; }).sort((x, y) => y.r - x.r), kept = M.slice(0, 500), gk = kept.filter(m => m.g).length, gd = 333 - gk;
      f.plot.innerHTML = table(['', 'Skilled', 'Others', 'Share of skilled'], [['All', '333', '667', '33%'], ['Kept', n0(gk), n0(500 - gk), p0(gk / 500)], ['Dismissed', n0(gd), n0(500 - gd), p0(gd / 500)]], [2]);
      f.out.innerHTML = `<span>Skilled managers dismissed: <b>${p0(gd / 333)}</b></span><span>With a coin toss it would be 50%</span>`;
      explain(f.calc, [
        ['Fluctuation of the yearly average after the review period:', T`\frac{${P(s.value, 1)}}{\sqrt{${k.value}}} = ${P(s.value / Math.sqrt(k.value), 1)}`],
        ['Difference between skilled and others:', T`${P(a.value, 2)} - ${br(b.value, 2)} = ${P(a.value - b.value, 2)}`],
        ['As long as chance is larger than the difference, a review by returns comes close to drawing lots. Each change also costs money: fees, trades and time.', null],
      ]);
    }
    upd();
  }

  const vizLead = root => caseLab(root, 'Leading or lagging?', 'Does the measure change before or after the result?', [
    ['Return over the last three years compared with the benchmark', 1, '', ''],
    ['Average horizon of variable pay', 0, '', 'Determines how far ahead people think.'],
    ['Share of board time devoted to strategy and risk', 0, '', ''],
    ['Funded ratio at year end', 1, '', 'Result of past decisions and interest rates.'],
    ['Would employees recommend their employer?', 0, '', 'Culture changes before returns do.'],
    ['Realised multiple of a fund wound up last year', 1, '', ''],
    ['Share of investment beliefs that employees can state', 0, '', 'Alignment.'],
  ], ['Leading', 'Lagging']);

  const vizLayer = root => caseLab(root, 'Which layer of the production model?', 'Classify each element.', [
    ['Composition and authority of the board', 0, '', 'Governance is an enabling condition.'],
    ['Number and training of the analysts', 1, '', 'People are an input.'],
    ['Employees know the goals and pursue the same ones', 2, '', 'Alignment, an intermediate result.'],
    ['Net return after all costs over twenty years', 3, '', ''],
    ['Knowledge from a failed deal is available to the next team', 2, '', 'Knowledge management.'],
    ['Data warehouse and risk system', 0, '', 'Technology.'],
    ['Size of the capital and its horizon', 1, '', 'Capital is an input.'],
  ], ['Enabling condition', 'Input', 'Intermediate result', 'Final result']);

  function vizFund(root) {
    const f = frame(root, 'Two pension funds, two discount rates', 'Which one is really better off?');
    const a = slider(f.ctr, { label: 'Fund A: discount rate', min: 0.02, max: 0.09, step: 0.0025, value: 0.0475, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Fund B: discount rate', min: 0.02, max: 0.09, step: 0.0025, value: 0.0725, format: p2 }, upd);
    const x = slider(f.ctr, { label: 'Fund B: reported funded ratio', min: 0.6, max: 1.3, step: 0.01, value: 1.02, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Duration of the liabilities (years)', min: 5, max: 25, step: 1, value: 14, format: n0 }, upd);
    function upd() {
      const A = 0.92, adj = x.value * Math.exp(-d.value * (b.value - a.value)), m = Math.max(A, x.value, adj) * 1.05;
      f.plot.innerHTML = bars([{ label: 'A, reported', off: 0, w: 100 * A / m, color: C1, text: p0(A) }, { label: 'B, reported', off: 0, w: 100 * x.value / m, color: MUTED, text: p0(x.value) }, { label: 'B, with A’s discount rate', off: 0, w: 100 * adj / m, color: C2, text: p0(adj) }]);
      f.out.innerHTML = `<span>Funded ratio per point of discount rate: A <b>${n1(A / a.value)}</b>, B <b>${n1(x.value / b.value)}</b></span><span>${adj < A ? 'A is healthier' : 'B is healthier'} on the same basis</span>`;
      explain(f.calc, [
        ['Convert B to A’s rate (approximation):', T`${P(x.value, 0)}\cdot e^{-${d.value}\cdot(${pr(b.value - a.value, 4)})} = ${P(adj, 0)}`],
        ['Simple key figure from the study:', T`\frac{92}{${F(a.value * 100, 2)}} = ${F(A / a.value, 1)},\quad \frac{${F(x.value * 100, 0)}}{${F(b.value * 100, 2)}} = ${F(x.value / b.value, 1)}`],
        ['A high discount rate makes liabilities small on paper. The pensions to be paid are the same. Whoever only looks at the funded ratio rewards optimism.', null],
      ]);
    }
    upd();
  }

  function vizFee(root) {
    const f = frame(root, 'What does “1 and 10” cost?', 'Fund of funds on top of the fees of the underlying funds.');
    const g = slider(f.ctr, { label: 'Gross return of the underlying funds', min: 0, max: 0.25, step: 0.005, value: 0.13, format: p1 }, upd);
    const m1 = slider(f.ctr, { label: 'Funds: management fee', min: 0, max: 0.03, step: 0.0025, value: 0.02, format: p2 }, upd);
    const c1 = slider(f.ctr, { label: 'Funds: share of profit', min: 0, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    const m2 = slider(f.ctr, { label: 'Fund of funds: management fee', min: 0, max: 0.02, step: 0.0025, value: 0.01, format: p2 }, upd);
    const c2 = slider(f.ctr, { label: 'Fund of funds: share of profit', min: 0, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const a = g.value - m1.value, A = a - c1.value * Math.max(0, a), b = A - m2.value, B = b - c2.value * Math.max(0, b), tot = g.value - B, m = Math.max(g.value, 0.01);
      f.plot.innerHTML = bars([{ label: 'Gross', off: 0, w: 100 * Math.max(0, g.value) / m, color: MUTED, text: p1(g.value) }, { label: 'After the funds', off: 0, w: 100 * Math.max(0, A) / m, color: C4, text: p1(A) }, { label: 'For the investor', off: 0, w: 100 * Math.max(0, B) / m, color: C1, text: p1(B) }]);
      f.out.innerHTML = `<span>Total cost: <b>${n1(tot * 100)}</b> points</span><span>${g.value > 0 ? `= <b>${p0(tot / g.value)}</b> of the gross return` : ''}</span><span>Visible on the label: only ${n1(100 * (m2.value + c2.value * Math.max(0, b)))} points</span>`;
      explain(f.calc, [
        ['After the funds:', T`(${P(g.value, 1)} - ${P(m1.value, 2)})\cdot(1 - ${F(c1.value, 2)}) = ${P(A, 1)}`],
        ['After the fund of funds:', T`(${P(A, 1)} - ${P(m2.value, 2)})\cdot(1 - ${F(c2.value, 2)}) = ${P(B, 1)}`],
        ['Costs are the only component of the return known in advance. They should therefore be reported in full: internal, external, transaction costs and shares of profit.', null],
      ]);
    }
    upd();
  }

  function vizGame(root) {
    const f = frame(root, 'Improving the Sharpe ratio without skill', 'A fund with 6% excess return and 12% volatility additionally sells insurance against crashes.');
    const p = slider(f.ctr, { label: 'Premium received a year', min: 0, max: 0.05, step: 0.0025, value: 0.015, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Probability of a crash a year', min: 0.01, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Loss in the crash', min: 0.05, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years observed', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const calm = (0.06 + p.value) / 0.12, mu = 0.06 + p.value - q.value * l.value, sd = Math.sqrt(0.0144 + q.value * (1 - q.value) * l.value ** 2), pr0 = (1 - q.value) ** n.value;
      f.plot.innerHTML = bars([{ label: 'Without the trick', off: 0, w: 50, color: MUTED, text: '0.50' }, { label: 'Displayed while calm lasts', off: 0, w: Math.min(100, 100 * calm), color: C4, text: n2(calm) }, { label: 'True ratio', off: 0, w: Math.max(0, 100 * mu / sd), color: C2, text: n2(mu / sd) }]);
      f.out.innerHTML = `<span>Probability of no crash in ${n.value} years: <b>${p0(pr0)}</b></span><span>True excess return: <b>${p1(mu)}</b></span>`;
      explain(f.calc, [
        ['Displayed:', T`\frac{6\% + ${P(p.value, 2)}}{12\%} = ${F(calm, 2)}`],
        ['True:', T`\frac{6\% + ${P(p.value, 2)} - ${P(q.value, 0)}\cdot ${P(l.value, 0)}}{${P(sd, 1)}} = ${F(mu / sd, 2)}`],
        ['Goodhart’s law: when a measure becomes a target, it ceases to be a good measure. The manager does not even have to act in bad faith; selection by Sharpe ratio is enough to bring such strategies into the portfolio.', null],
      ]);
    }
    upd();
  }

  function vizSmooth(root) {
    const f = frame(root, 'Smoothed valuation, smoothed risk', 'Reported value reacts only partly to the current market.');
    const a = slider(f.ctr, { label: 'Share of new information per quarter', min: 0.1, max: 1, step: 0.05, value: 0.35, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'True yearly volatility', min: 0.05, max: 0.35, step: 0.01, value: 0.2, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Excess return a year', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    function upd() {
      const R = rng(66), x = Array.from({ length: 60 }, () => m.value / 4 + s.value / 2 * normal(R)), y = []; let z = m.value / 4; x.forEach(v => { z = a.value * v + (1 - a.value) * z; y.push(z); });
      const cum = Y => { let u = 100; return [[0, 100], ...Y.map((r, i) => [i + 1, (u *= 1 + r)])]; }, X = cum(x), Y = cum(y), k = Math.sqrt(a.value / (2 - a.value)), all = [...X, ...Y].map(q => q[1]);
      draw(f.plot, { height: 200, x: { domain: [0, 60], label: 'Quarter', format: n0 }, y: { domain: [Math.min(...all) * 0.95, Math.max(...all) * 1.05], label: 'Value', format: n0 }, legend: [{ label: 'true', color: MUTED }, { label: 'reported', color: C1 }], series: [{ type: 'line', data: X, color: MUTED, width: 2 }, { type: 'line', data: Y, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Reported volatility: <b>${p1(s.value * k)}</b> instead of ${p0(s.value)}</span><span>Sharpe ratio: reported <b>${n2(m.value / (s.value * k))}</b>, true <b>${n2(m.value / s.value)}</b></span>`;
      explain(f.calc, [
        ['Volatility after smoothing:', T`${P(s.value, 0)}\cdot\sqrt{\frac{${F(a.value, 2)}}{2 - ${F(a.value, 2)}}} = ${P(s.value * k, 1)}`],
        ['The same assets, the same final value in the long run, but a Sharpe ratio several times as high. Comparing funds with different shares of unlisted assets by this ratio rewards rare valuation.', null],
      ]);
    }
    upd();
  }

  function vizPay(root) {
    const f = frame(root, 'What horizon does pay have?', 'Composition of the pay of an investment team.');
    const a = slider(f.ctr, { label: 'Fixed salary', min: 0, max: 100, step: 5, value: 55, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Yearly bonus', min: 0, max: 100, step: 5, value: 30, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Bonus on the result of 4 years', min: 0, max: 100, step: 5, value: 10, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Share of profit, paid after 9 years', min: 0, max: 100, step: 5, value: 5, format: n0 }, upd);
    function upd() {
      const V = b.value + c.value + d.value, H = V ? (b.value + 4 * c.value + 9 * d.value) / V : 0, S = a.value + V || 1, m = Math.max(a.value, b.value, c.value, d.value, 1);
      f.plot.innerHTML = bars([['Fixed', a.value, MUTED], ['1 year', b.value, C2], ['4 years', c.value, C4], ['9 years', d.value, C1]].map(q => ({ label: q[0], off: 0, w: 100 * q[1] / m, color: q[2], text: n0(q[1]) })));
      f.out.innerHTML = `<span>Average horizon of variable pay: <b>${n1(H)}</b> years</span><span>Variable share: <b>${p0(V / S)}</b></span>`;
      explain(f.calc, [
        ...(V ? [['Average horizon:', T`\frac{1\cdot ${b.value} + 4\cdot ${c.value} + 9\cdot ${d.value}}{${V}} = ${F(H, 1)}\ \text{years}`]] : []),
        ['If the fund claims a horizon of 20 years and pays for one, employees believe the pay. This figure can be measured today, long before returns reveal the consequences.', null],
      ]);
    }
    upd();
  }

  function vizHor(root) {
    const f = frame(root, 'What is patience worth?', 'Illiquid strategy with an additional return but great fluctuations relative to the benchmark. When does the board lose its nerve?');
    const a = slider(f.ctr, { label: 'Additional return a year if one persists', min: 0.005, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Tracking error', min: 0.02, max: 0.15, step: 0.005, value: 0.07, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'The board gives up at a cumulative shortfall of', min: 0.03, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost of exiting', min: 0, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const R = rng(808); let q = 0, sum = 0; const N = 1200, when = []; for (let i = 0; i < N; i++) { let x = 0, out = 0; for (let t = 1; t <= 80; t++) { x += a.value / 4 + s.value / 2 * normal(R); if (x < -l.value) { x -= c.value; out = t; break; } } if (out) { q++; when.push(out / 4); } sum += x; }
      const S = linspace(0, 20, 20).map(y => [y, when.filter(w => w <= y).length / N]);
      draw(f.plot, { height: 190, x: { domain: [0, 20], label: 'Years', format: n0 }, y: { domain: [0, Math.max(0.1, S[20][1]) * 1.1], label: 'Share that has given up', format: p0 }, series: [{ type: 'line', data: S, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Given up within 20 years: <b>${p0(q / N)}</b></span><span>Average additional result in 20 years: <b>${h0(sum / N)}</b> instead of ${h0(a.value * 20)}</span>`;
      explain(f.calc, [
        ['With persistence:', T`20\cdot ${P(a.value, 2)} = ${P(20 * a.value, 0)}`],
        ['The strategy is the same in both cases; the difference is made by governance. Whoever agrees beforehand which shortfall is normal gives up less often. To measure long-term performance thus means above all: to buy time for good decisions.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2et/longterm', level: 'C2',
    kicker: 'CAIA Level II · Emerging Topics · New chapter',
    title: 'Assessing the Performance of Long-Term Investors',
    lead: 'A pension fund thinks in decades and is judged in quarters. That cannot work: the return of the last three years says almost nothing about whether the organisation is good. This chapter shows how long one would really have to wait, what can be measured meanwhile, and why a measure should be fixed before the decision.',
    tex: T`T = \left(\frac{\htmlClass{c-beta}{2}}{\htmlClass{c-prem}{IR}}\right)^2`,
    legend: [['c-beta', 'significance'], ['c-prem', 'information ratio']],
    story: [
      ['lt-hor', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 16 V32 L74 40" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Horizon', 'Why returns arrive too late'],
      ['lt-prod', '<rect x="8" y="22" width="24" height="20" fill="currentColor" opacity=".4"/><rect x="40" y="22" width="24" height="20" fill="currentColor" opacity=".7"/><rect x="72" y="22" width="24" height="20" fill="var(--hero-accent)"/><path d="M98 32 H112 M106 26 L112 32 L106 38" stroke="currentColor" stroke-width="4" fill="none"/>', 'Measures', 'Leading instead of lagging'],
      ['lt-comp', '<path d="M60 10 V54 M24 20 H96 M24 20 L14 42 H34 Z M96 20 L86 42 H106 Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="10" r="5" fill="var(--hero-accent)"/>', 'Realistic comparison', 'Traps of the usual ratios'],
      ['lt-rep', '<rect x="26" y="6" width="68" height="52" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M38 20 H82 M38 32 H82 M38 44 H62" stroke="var(--hero-accent)" stroke-width="4"/>', 'Reporting', 'Fix it before the decision'],
    ],
    secs: [
      ['lt-theory', '0. Theory', 'Can one measure what is only decided in twenty years?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Long-term investor</b><p>Institution with obligations over decades: pension fund, sovereign wealth fund, foundation.</p></div>
<div><b>Lagging indicator</b><p>Measures the consequences of past decisions, such as returns.</p></div>
<div><b>Leading indicator</b><p>Changes before the result, such as culture or decision quality.</p></div>
<div><b>Tracking error</b><p>Yearly fluctuation of the difference from the benchmark.</p></div>
<div><b>Information ratio (IR)</b><p>Excess return divided by tracking error.</p></div>
<div><b>Statistical power</b><p>Probability of detecting true skill.</p></div>
<div><b>Funded ratio</b><p>Assets divided by the present value of liabilities.</p></div>
<div><b>Goodhart’s law</b><p>A measure that becomes a target loses its value as a measure.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The economist Charles Goodhart formulated the law named after him in 1975, referring to British monetary policy: as soon as the central bank steered a certain money aggregate, its relation to inflation vanished. Around the same time management research discovered that firms steered solely by profit neglect what brings about tomorrow’s profit; this led to the Balanced Scorecard of Kaplan and Norton in 1992. The article treated here transfers both insights to large investors. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: measure the factory, not only the car</h3>
<p>If a car lasts twenty years, one cannot wait twenty years to judge the factory. One examines processes, tools, training, and complaints. Likewise with an investor: the final result comes too late and is distorted by chance. But the <b>conditions, inputs and intermediate results</b> can be observed today.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. A good process leads to good results.</b> Plausible over the long term, but not proven for every measure. The connection must be examined from time to time, otherwise one is polishing a questionnaire.</p>
<p><b>2. The true excess return remains constant.</b> The formula for the waiting time assumes this. In fact staff, markets and size change, so the time available is even shorter.</p>
<p><b>3. Board and beneficiaries accept soft measures.</b> If not, everything returns to the quarterly result at the first crisis.</p>
<p><b>4. Figures are not manipulated.</b> As soon as pay depends on a measure, this has to be doubted.</p>
</div>`],
      ['lt-hor', '1. Horizon', 'Returns arrive too late', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Test statistic after T years</span>$$t = \frac{\alpha}{\sigma}\sqrt T = IR\,\sqrt T$$</div><div class="fcard"><span class="flabel">Time until significance</span>$$T = \left(\frac{2}{IR}\right)^2$$</div></div>
<viz vizYears>
<h3>What if one decides earlier nevertheless?</h3>
<viz vizFire>
<h3>Three advantages worth protecting</h3>
<table class="t"><thead><tr><th>Advantage</th><th>Meaning</th><th>Destroyed by</th></tr></thead><tbody>
<tr><td><b>Long horizon</b></td><td>may buy when others must sell; can earn illiquidity premiums</td><td>quarterly judgement</td></tr>
<tr><td><b>Idiosyncrasy</b></td><td>location, networks, mandate, size: what others cannot copy</td><td>comparison with the average of similar funds</td></tr>
<tr><td><b>Ambidexterity</b></td><td>running the existing business efficiently and innovating at the same time</td><td>measures that count only efficiency</td></tr>
</tbody></table>
<viz vizHor>`],
      ['lt-prod', '2. Measures', 'A production model of the investor', T`
<deal prod>
<viz vizLayer>
<p>The <b>intermediate results</b> are the most valuable for measurement: near enough to the final result to matter, early enough to act.</p>
<h3>Eleven areas of measurement</h3>
<table class="t"><thead><tr><th>Layer</th><th>Area</th><th>Example of a measure</th></tr></thead><tbody>
<tr><td rowspan="3">Conditions</td><td>1. Governance</td><td>share of the permitted range that is actually used; opportunities examined</td></tr>
<tr><td>2. Culture</td><td>Would you recommend your employer? Do you know the investment beliefs?</td></tr>
<tr><td>3. Technology</td><td>own spending on technology relative to external fees</td></tr>
<tr><td rowspan="4">Inputs</td><td>4. Capital</td><td>use of advantages of size, such as fee discounts</td></tr>
<tr><td>5. People</td><td>quality of work judged by colleagues; absence</td></tr>
<tr><td>6. Process</td><td>board time devoted to risk and strategy</td></tr>
<tr><td>7. Information</td><td>data governance with named persons responsible</td></tr>
<tr><td rowspan="3">Intermediate results</td><td>8. Commitment</td><td>average horizon of variable pay</td></tr>
<tr><td>9. Alignment</td><td>consistency of goals from board to analyst</td></tr>
<tr><td>10. Knowledge</td><td>sharing and quality of what has been learned</td></tr>
<tr><td>Final result</td><td>11. Performance</td><td>portfolio health; total cost</td></tr>
</tbody></table>
<viz vizLead>
<viz vizPay>
<h3>Five rules for a good measure</h3>
<ol><li><b>Consistent</b> over time and between departments.</li><li><b>Appropriate</b> to the task of this particular investor.</li><li><b>Parsimonious and transparent</b>: few, understandable ones.</li><li><b>Mutually exclusive and jointly complete</b>.</li><li><b>Flexible</b> if the task changes, but not if the result displeases.</li></ol>`],
      ['lt-comp', '3. Realistic comparison', 'Traps of the usual ratios', T`
<h3>Funded ratio</h3>
<viz vizFund>
<h3>Sharpe and information ratios</h3>
<viz vizGame>
<viz vizSmooth>
<p>The authors therefore warn against using these ratios as targets. As a diagnosis among other information they remain useful; see <a href="#/caia2dd/active">Active Management</a>.</p>
<h3>Costs</h3>
<viz vizFee>
<h3>Which comparison fits?</h3>
<table class="t"><thead><tr><th>Comparison</th><th>Question answered</th><th>Weakness</th></tr></thead><tbody>
<tr><td>own liabilities</td><td>Are we fulfilling our task?</td><td>depends on the discount rate</td></tr>
<tr><td>simple reference portfolio of stocks and bonds</td><td>Does our complexity bring anything after costs?</td><td>decision only after many years</td></tr>
<tr><td>other funds</td><td>Are we average?</td><td>different tasks; invites imitation</td></tr>
<tr><td>inflation plus x</td><td>Are we preserving purchasing power?</td><td>the market decides in the short term</td></tr>
</tbody></table>
<p>More on this: <a href="#/caia2rm/benchmark">Benchmarking</a> and <a href="#/caia2mod/tpa">the total portfolio approach</a>.</p>`],
      ['lt-rep', '4. Reporting', 'Fix it before the decision', T`
<h3>The most important recommendation</h3>
<p>Before each major decision write down: <b>What do we regard as success? How do we measure it? When?</b> Afterwards a measure can always be found according to which everything went well, and another according to which everything failed. Whoever commits beforehand protects the decision from both: from self-justification and from panic.</p>
<table class="t"><thead><tr><th>Question</th><th>Example: building up private infrastructure</th></tr></thead><tbody>
<tr><td>Aim</td><td>income linked to inflation, 2 points above inflation-linked bonds</td></tr>
<tr><td>Measure of the result</td><td>net income after total cost, compared with the bond, after 10 years</td></tr>
<tr><td>Measures along the way</td><td>share of contracts linked to inflation; cost per unit invested; staff turnover; projects rejected</td></tr>
<tr><td>Expected fluctuation</td><td>in two of ten years worse than stocks by more than 15 points: no reason for changes</td></tr>
<tr><td>Termination</td><td>costs above 1.2%, or fewer than 60% of contracts linked to inflation after 4 years</td></tr>
</tbody></table>
<h3>A one-page report</h3>
<ol>
<li>Portfolio health: funded ratio with a prudent and with the official discount rate.</li>
<li>Total cost in currency and in percent of gross return.</li>
<li>Return over 1, 5, 10 and 20 years with a <b>range of chance</b>, not with colours.</li>
<li>Three to five leading indicators with a trend.</li>
<li>Decisions of the past year with their predefined criteria, and what was learned.</li>
</ol>`],
      ['lt-prac', 'In practice', 'A pension fund introduces new measures', T`
<ol class="steps">
<li><b>Mandate</b><span class="who">board</span><p>Agree that three-year returns no longer decide on people and strategies on their own.</p></li>
<li><b>Inventory</b><span class="who">project team, 6 weeks</span><p>Which figures are reported today? Who uses them for which decision? Delete whatever nobody uses.</p></li>
<li><b>Model</b><span class="who">workshops</span><p>Fill in conditions, inputs, intermediate and final results for your own organisation.</p></li>
<li><b>Selection</b><span class="who">board and management</span><p>At most a dozen measures; for each, name an owner, a source and possible manipulation.</p></li>
<li><b>Baseline</b><span class="who">external party</span><p>Anonymous survey, complete cost analysis. The first figures are unpleasant; publish them internally nevertheless.</p></li>
<li><b>Pay</b><span class="who">remuneration committee</span><p>Lengthen the horizon to four years and more; do not tie soft measures directly to the bonus.</p></li>
<li><b>Decision records</b><span class="who">all teams</span><p>Aim, measure, horizon and termination criterion before every major investment.</p></li>
<li><b>Review</b><span class="who">every three years</span><p>Did the leading indicators really lead? Replace those that say nothing.</p></li>
</ol>`],
    ],
    deals: {
      prod: { w: 740, h: 170, aria: 'Production model', nodes: { E: { x: 85, y: 70, label: 'Conditions', sub: 'governance, culture', kind: 'mkt', w: 130 }, I: { x: 275, y: 70, label: 'Inputs', sub: 'capital, people', kind: 'mkt', w: 120 }, M: { x: 465, y: 70, label: 'Intermediate', sub: 'alignment, knowledge', kind: 'me', w: 140 }, R: { x: 655, y: 70, label: 'Final result', sub: 'net return', kind: 'bank', w: 120 } }, edges: [{ from: 'E', to: 'I', color: 'c4' }, { from: 'I', to: 'M', color: 'c1' }, { from: 'M', to: 'R', color: 'c2', dash: true }], caption: 'On the left, measurement is possible today; on the right, only in twenty years. The dashed arrow is an assumption that must be checked.' },
    },
    viz: { vizYears, vizFire, vizHor, vizLayer, vizLead, vizPay, vizFund, vizGame, vizSmooth, vizFee },
    qa: [
      ['Propose three leading indicators for a pension fund and justify them.', 'First, the average horizon of variable pay, because it determines the period for which people actually decide. Second, the share of board time devoted to strategy and risk instead of administration and past returns. Third, total cost, divided into internal and external, because it is certain to reduce net return. All three change before the result and can be influenced by the fund itself.', ['pay horizon', 'board time', 'total cost']],
      ['Why should the measure of success be fixed before the decision?', 'Afterwards a figure can always be found that shows success, and another that shows failure. A target, measure and horizon defined in advance prevent self-justification. They also protect a good long-term decision against pressure in the short term, since the normal fluctuation was announced beforehand.', ['choice of figures', 'self-justification', 'protection from pressure']],
      ['Why are three-year returns unsuitable for judging a manager?', 'The t-statistic grows only with the root of time. With a good information ratio of 0.5, sixteen years are required for significance. After three years chance exceeds skill, so many good managers are dismissed and many bad ones are retained. In addition there are the costs of each change.', ['root of time', '16 years', 'wrong dismissals']],
      ['Why do the authors warn against the Sharpe ratio as a target?', 'It can be improved without creating value: by selling options, whose rare large losses do not appear in calm years, or by smoothed valuation of unlisted assets, which reduces measured volatility. As soon as pay depends on it, such behaviour is encouraged, in accordance with Goodhart’s law.', ['option selling', 'smoothing', 'Goodhart']],
      ['How do different discount rates distort the comparison of funded ratios?', 'A higher discount rate reduces the present value of the same pensions and raises the funded ratio without improving the situation. A comparison requires the same rate for both, or at least a figure that puts the funded ratio in relation to the rate used. Otherwise optimism is rewarded.', ['present value', 'same basis', 'optimism']],
    ],
    probs: [
      ['Waiting time (3 points)', 'True excess return 1.25%, tracking error 4%. Information ratio? Years until t = 2? Probability of a negative excess return after five years despite skill?', [
        ['IR', T`$$1.25/4 = 0.3125$$`],
        ['Years', T`$$(2/0.3125)^2 = 41$$`],
        ['Probability', T`$$\Phi(-0.3125\cdot\sqrt5) = \Phi(-0.70) = 24\%$$`]]],
      ['Fees (4 points)', 'Underlying funds: gross 13%, fee 2 and 20. The fund of funds charges 1 and 10. Net return? Total cost in points and in percent of the gross return?', [
        ['After the funds', T`$$(13 - 2)\cdot 0.8 = 8.8\%$$`],
        ['After the fund of funds', T`$$(8.8 - 1)\cdot 0.9 = 7.02\%$$`],
        ['Cost', T`$$5.98\ \text{points} = 46\%$$`]]],
      ['Funded ratio (4 points)', 'Fund A: 92% with a rate of 4.75%. Fund B: 102% with 7.25%. Duration of liabilities 14 years. Compare by the ratio to the rate and by conversion of B to A’s rate.', [
        ['Ratio to the rate', T`$$92/4.75 = 19.4;\quad 102/7.25 = 14.1$$`],
        ['Conversion', T`$$102\%\cdot e^{-14\cdot 0.025} = 102\%\cdot 0.705 = 71.9\%$$`],
        ['Result', 'A is considerably healthier.']]],
      ['Sharpe trick (4 points)', 'Fund: 6% excess return, 12% volatility. It sells crash insurance for 1.5% a year; with a probability of 5% a year it loses 40%. Displayed Sharpe ratio in calm years, true excess return? Probability of five years without a crash?', [
        ['Displayed', T`$$7.5/12 = 0.63\ \text{instead of } 0.50$$`],
        ['True', T`$$6 + 1.5 - 0.05\cdot 40 = 5.5\%$$`],
        ['Five years', T`$$0.95^5 = 77\%$$`],
        ['Interpretation', 'In three of four cases the board will be impressed.']]],
      ['Pay horizon (3 points)', 'Variable pay: 30 yearly, 10 on four years, 5 after nine years. Average horizon? How does it change if 20 of the yearly bonus are moved to the four-year part?', [
        ['Now', T`$$\frac{30 + 40 + 45}{45} = 2.6\ \text{years}$$`],
        ['New', T`$$\frac{10 + 120 + 45}{45} = 3.9\ \text{years}$$`]]],
    ],
    vignette: '<p><b>Case.</b> The board of the <b>Tamsin Valley Pension Fund</b> discusses the past three years. The external manager for global stocks is 1.1 points a year behind the benchmark (tracking error 5%, expected excess return on selection 1.5%). The hedge fund manager shows a Sharpe ratio of 1.4 and has not had a single losing month for four years.</p><p>The fund reports a funded ratio of 104% with a discount rate of 7%; the neighbouring fund, 94% with 5%. The liabilities of both have a duration of about 12 years. The variable pay of the team consists of a yearly bonus (80%) and a three-year bonus (20%).</p><p>Board member Aurelio Venn proposes: dismiss the stock manager, double the hedge fund, tie the bonus to the Sharpe ratio of the entire fund.</p>',
    mcq: [
      ['Information ratio expected of the stock manager:', ['0.30', '0.22', '1.36', '0.75'], 0, '1.5 / 5.'],
      ['Probability that a manager with this skill lags by 1.1 points a year or more over three years:', ['about 18%', 'about 1%', 'about 50%', 'about 40%'], 0, 'z = (−1.1 − 1.5) / (5/√3) = −0.90.'],
      ['The result is therefore:', ['compatible with skill, no proof against the manager', 'proof of incompetence', 'proof of skill', 'impossible with skill'], 0, 'With a tracking error of 5%, three-year averages fluctuate by about 5/√3 = 2.9 points. A shortfall of 2.6 against expectations is thus less than one standard deviation.'],
      ['Years until significance with this information ratio:', ['44', '7', '16', '3'], 0, '(2 / 0.3)².'],
      ['The hedge fund’s series without losses suggests that:', ['one should look for sold insurance or smoothed valuation', 'no risk exists', 'the share should be doubled', 'the manager must be the most skilled'], 0, 'Four years without any loss are hardly possible with real risk. Either rare large losses are still to come, or prices are being smoothed.'],
      ['Tamsin’s funded ratio converted to 5% is about:', ['82%', '104%', '94%', '128%'], 0, '104% · e^(−12 · 0.02).'],
      ['Compared with its neighbour, Tamsin is:', ['worse off on the same basis', 'better off', 'exactly equal', 'not comparable in principle'], 0, 'At 5% the liabilities of Tamsin would be higher by about 12 · 2 = 24%, so its ratio would be about 84% against 94%.'],
      ['Average horizon of variable pay:', ['1.4 years', '2.0 years', '3.0 years', '0.8 years'], 0, '0.8 · 1 + 0.2 · 3.'],
      ['Tying the bonus to the Sharpe ratio would probably:', ['encourage option selling and rarely valued assets', 'eliminate all risks', 'lengthen the horizon', 'reduce total cost'], 0, 'Both increase the measured ratio without increasing true quality. People do what they are paid for.'],
      ['The best example of a leading indicator for Tamsin:', ['average horizon of variable pay', 'return in the last quarter', 'funded ratio', 'Sharpe ratio of the past four years'], 0, 'It says how people will behave in future. The others describe what has already happened.'],
      ['What should the board fix before selecting the next manager?', ['aim, measure, horizon and criterion for termination', 'only the fee', 'a guaranteed return', 'the exact exit date'], 0, 'If the criterion is agreed in advance, a weak year does not lead to a rash dismissal, and a lucky one does not prevent a necessary one.'],
      ['For the comparison “Does our complexity bring anything?” the most suitable benchmark is:', ['a simple reference portfolio of stocks and bonds, after costs', 'the average of other pension funds', 'zero', 'the best hedge fund index'], 0, 'Anyone can buy it cheaply. Only what remains above it after costs justifies the effort.'],
    ],
    sum: {
      formulas: [['test statistic', T`$IR\,\sqrt T$`, ''], ['time until significance', T`$(2/IR)^2$`, 'IR 0.5: 16 years'], ['fee on fee', T`$[(g - m_1)(1 - c_1) - m_2](1 - c_2)$`, ''], ['conversion of the funded ratio', T`$FR\cdot e^{-D\,\Delta r}$`, 'approximation'], ['volatility after smoothing', T`$\sigma\sqrt{a/(2 - a)}$`, 'a: share of new information']],
      mistakes: [['Three bad years = bad manager.', 'Usually chance.'], ['Higher funded ratio = healthier.', 'Compare the discount rates.'], ['Soft measures are unscientific.', 'They are earlier.'], ['Tie every measure to pay.', 'Goodhart.']],
      terms: [['leading indicator', 'changes before the result'], ['ambidexterity', 'efficient operation and innovation at the same time'], ['alignment', 'same goals at all levels'], ['reference portfolio', 'cheap, simple alternative of equal risk'], ['total cost', 'internal, external and transaction costs including shares of profit'], ['statistical power', 'chance of detecting true skill']],
      goals: [['Horizon', '<a href="#lt-hor">Part 1</a>, T3, P1'], ['Measures', '<a href="#lt-prod">Part 2</a>, T1, P5'], ['Realistic comparison', '<a href="#lt-comp">Part 3</a>, T4–T5, P2–P4'], ['Reporting', '<a href="#lt-rep">Part 4</a>, T2']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2et/tarevisited">Takahashi and Alexander Revisited</a>. Next: <a href="#/caia2et/cashcalls">Cash for Calls</a>.',
    },
    defs: { T: ['Years', ''], t: ['Test statistic', ''], al: ['Excess return a year', ''], s: ['Tracking error or volatility', ''], IR: ['Information ratio', ''], g: ['Gross return', ''], m1: ['Management fee of the funds', ''], c1: ['Profit share of the funds', ''], m2: ['Management fee of the fund of funds', ''], c2: ['Profit share of the fund of funds', ''], FR: ['Funded ratio', ''], D: ['Duration of the liabilities', ''], dr: ['Difference between discount rates', ''], a: ['Share of new information', '']  },
    symbols: [['T', 'T'], ['t', 't'], [T`\alpha`, 'al'], [T`\sigma`, 's'], ['IR', 'IR'], ['g', 'g'], ['m_1', 'm1'], ['c_1', 'c1'], ['m_2', 'm2'], ['c_2', 'c2'], ['FR', 'FR'], ['D', 'D'], [T`\Delta r`, 'dr'], ['a', 'a']],
    terms: [['investment beliefs', 'Written convictions about markets on which decisions are based.'], ['benchmark', 'Yardstick against which results are compared.'], ['duration', 'Sensitivity of a present value to interest rates, in years.'], ['reference portfolio', 'Simple, cheap portfolio as an alternative of equal risk.'], ['illiquidity premiums', 'Additional return for assets that cannot be sold quickly.'], ['staff turnover', 'Share of employees who leave each year.']],
  });
})();
