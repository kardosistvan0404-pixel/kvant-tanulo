/* CFA Level II · Fixed Income · Credit Analysis Models
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, tree, rateTree, bondTree, caseLab, band, root: solve, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n4, normCdf, normPdf, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;
  const ytm = (p, c, n) => solve(y => Array.from({ length: n }, (_, i) => (c + (i === n - 1 ? 100 : 0)) / (1 + y) ** (i + 1)).reduce((a, b) => a + b, 0) - p, -0.5, 3);

  function cva(c, h, R, r, n = 4) {
    const rows = []; let s = 1, sum = 0;
    for (let t = 1; t <= n; t++) { let e = c; for (let k = t; k < n; k++) e += c / (1 + r) ** (k - t + 1); e += 100 / (1 + r) ** (n - t); const L = e * (1 - R), pd = s * h, d = (1 + r) ** -t; rows.push({ t, e, L, pd, s: s * (1 - h), el: L * pd, d, pv: L * pd * d }); sum += L * pd * d; s *= 1 - h; }
    let v = 0; for (let k = 1; k <= n; k++) v += (c + (k === n ? 100 : 0)) / (1 + r) ** k; return { rows, sum, v, s };
  }

  function vizCva(root) {
    const f = frame(root, 'What does the possibility of default cost?', 'Four-year corporate bond, year by year. Default can only take place at the end of the year.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Hazard rate (yearly conditional PD)', min: 0, max: 0.15, step: 0.0025, value: 0.02, format: p2 }, upd);
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate (flat curve)', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    function upd() {
      const q = cva(c.value * 100, h.value, R.value, r.value), V = q.v - q.sum, y = ytm(V, c.value * 100, 4), a = q.rows;
      f.plot.innerHTML = table(['Year', 'Exposure', 'Loss given default', 'PD', 'Survival', 'Expected loss', 'Discount factor', 'Present value'], [...a.map(x => [x.t, n2(x.e), n2(x.L), p2(x.pd), p2(x.s), n2(x.el), n4(x.d), n2(x.pv)]), ['', '', '', '', '', '', '<b>CVA</b>', `<b>${n2(q.sum)}</b>`]]);
      f.out.innerHTML = `<span>Value without default (VND): <b>${n2(q.v)}</b></span><span>Value of the bond: <b>${n2(V)}</b></span><span>Credit spread: <b>${n0((y - r.value) * 1e4)} bp</b></span>`;
      explain(f.calc, [
        ['Exposure in year 2: this year’s coupon, plus the value of the later payments at the risk-free rate.', T`${F(c.value * 100, 1)} + \frac{${F(c.value * 100, 1)}}{${F(1 + r.value, 4)}} + \frac{${F(100 + c.value * 100, 1)}}{${F(1 + r.value, 4)}^2} = ${F(a[1].e, 2)}`],
        ['Loss given default, and the probability of default exactly in year 2: first it has to survive year 1.', T`${F(a[1].e, 2)}\cdot(1 - ${P(R.value, 0)}) = ${F(a[1].L, 2)},\qquad (1 - ${P(h.value, 2)})\cdot ${P(h.value, 2)} = ${P(a[1].pd, 3)}`],
        ['Present value of the expected loss of year 2:', T`${F(a[1].L, 2)}\cdot ${F(a[1].pd, 5)}\cdot ${F(a[1].d, 4)} = ${F(a[1].pv, 2)}`],
        ['The sum of the four is the CVA, and the value of the bond:', T`${F(q.v, 2)} - ${F(q.sum, 2)} = ${F(V, 2)}`],
        ['Yield from this, and its difference from the risk-free one:', T`${P(y, 2)} - ${P(r.value, 2)} = ${F((y - r.value) * 1e4, 0)}\ \text{bp}\approx (1 - R)\cdot h = ${F((1 - R.value) * h.value * 1e4, 0)}\ \text{bp}`],
      ]);
    }
    upd();
  }

  function vizIrr(root) {
    const f = frame(root, 'What do we really earn?', 'Four-year bond, bought at the price that contains the default risk. Return depending on when default occurs.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Hazard rate', min: 0.0025, max: 0.15, step: 0.0025, value: 0.03, format: p2 }, upd);
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const C = c.value * 100, q = cva(C, h.value, R.value, 0.03), V = q.v - q.sum, I = q.rows.map(x => { const g = y => Array.from({ length: x.t }, (_, i) => (i === x.t - 1 ? x.e * R.value : C) / (1 + y) ** (i + 1)).reduce((a, b) => a + b, 0) - V; return R.value === 0 && (x.t === 1 || C === 0) ? -1 : solve(g, -0.9999, 1); }), y = ytm(V, C, 4), A = [...I.map((v, i) => [`Default in year ${i + 1}`, v, q.rows[i].pd]), ['No default', y, q.s]], an = n => C * (1 - 1.03 ** -n) / 0.03, ex = q.rows.reduce((a, x) => a + x.pd * (an(x.t - 1) + x.e * R.value * x.d), 0) + q.s * (an(4) + 100 * 1.03 ** -4);
      f.plot.innerHTML = bars(A.map(x => ({ label: x[0], off: x[1] < 0 ? 75 + x[1] * 75 : 75, w: x[1] < 0 ? -x[1] * 75 : Math.min(25, x[1] * 75), color: x[1] < 0 ? C2 : C3, text: p1(x[1]) }))) + table(['', ...A.map(x => x[0])], [['Probability', ...A.map(x => p1(x[2]))], ['Return', ...A.map(x => p1(x[1]))]]);
      f.out.innerHTML = `<span>Price: <b>${n2(V)}</b></span><span>Promised yield: <b>${p2(y)}</b></span><span>Average of all payments, discounted at 3%: <b>${n2(ex)}</b></span>`;
      explain(f.calc, [
        ['If it defaults in year 1, we get the recovery of the exposure:', T`\frac{${P(R.value, 0)}\cdot ${F(q.rows[0].e, 2)}}{${F(V, 2)}} - 1 = ${P(I[0], 1)}`],
        ['If it does not default, the yield promised at purchase:', T`y = ${P(y, 2)},\qquad \text{probability } (1 - ${P(h.value, 2)})^4 = ${P(q.s, 1)}`],
        ['The five outcomes weighted by probability are worth exactly the price at the risk-free rate of 3%. So the credit spread is not extra income: on average it only pays for the few big losses.', T`\sum \text{probability}\cdot PV = ${F(ex, 2)}`],
      ]);
    }
    upd();
  }

  function vizMig(root) {
    const f = frame(root, 'Migration: loss without default', 'A-rated bond, modified duration 6.5 at the end of the year, yield 5.0%. Spreads: AAA 0.6%, AA 0.9%, A 1.1%, BBB 1.5%, BB 3.4%, B 6.5%.');
    const u = slider(f.ctr, { label: 'Probability of an upgrade (AA)', min: 0, max: 0.2, step: 0.005, value: 0.03, format: p1 }, upd);
    const w = slider(f.ctr, { label: 'Probability of a downgrade to BBB', min: 0, max: 0.3, step: 0.005, value: 0.06, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Probability of BB or worse', min: 0, max: 0.1, step: 0.0025, value: 0.0075, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Modified duration', min: 1, max: 15, step: 0.5, value: 6.5, format: n1 }, upd);
    function upd() {
      const S = [['AA', 0.009, u.value], ['A', 0.011, 1 - u.value - w.value - b.value], ['BBB', 0.015, w.value], ['BB', 0.034, b.value * 0.8], ['B', 0.065, b.value * 0.2]].map(x => [...x, -d.value * (x[1] - 0.011)]), e = S.reduce((a, x) => a + x[2] * x[3], 0);
      f.plot.innerHTML = table(['Rating at year end', 'Probability', 'Change in spread', 'Change in price', 'Contribution'], S.map(x => [x[0], p2(x[2]), `${n0((x[1] - 0.011) * 1e4)} bp`, p2(x[3]), p2(x[2] * x[3])]), [1]);
      f.out.innerHTML = `<span>Expected effect of migration: <b>${p2(e)}</b></span><span>Expected return: <b>${p2(0.05 + e)}</b> instead of 5.00%</span>`;
      explain(f.calc, [
        ['Downgrade to BBB:', T`\Delta P/P = -D\cdot\Delta s = -${F(d.value, 1)}\cdot(1.5\% - 1.1\%) = ${P(S[2][3], 2)}`],
        ['Probability-weighted sum:', T`${S.map(x => T`${P(x[2], 2)}\cdot ${PP(x[3], 2)}`).slice(0, 3).join(' + ')} + \ldots = ${P(e, 2)}`],
        ['Usually it is negative for two reasons: a downgrade is more likely than an upgrade, and spreads widen more downwards than they narrow upwards.', null],
      ]);
    }
    upd();
  }

  function vizMer(root) {
    const f = frame(root, 'Structural model: share as an option', 'Assets of the company 100, one zero-coupon debt due in T years. If the assets are worth less than the debt, the owners hand over the keys.');
    const K = slider(f.ctr, { label: 'Face value of the debt', min: 20, max: 130, step: 1, value: 70, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the assets', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Maturity, years', min: 0.5, max: 10, step: 0.5, value: 3, format: n1 }, upd);
    function upd() {
      const r = 0.03, q = s.value * Math.sqrt(t.value), d1 = (Math.log(100 / K.value) + (r + s.value ** 2 / 2) * t.value) / q, d2 = d1 - q, Dc = K.value * Math.exp(-r * t.value), E = 100 * normCdf(d1) - Dc * normCdf(d2), D = 100 - E, put = Dc - D, y = Math.log(K.value / D) / t.value, m = Math.log(100) + (r - s.value ** 2 / 2) * t.value, pdf = x => normPdf((Math.log(x) - m) / q) / (x * q), X = linspace(2, 260, 160), L = X.filter(x => x <= K.value), M = Math.max(...X.map(pdf));
      draw(f.plot, { height: 220, x: { domain: [0, 260], label: 'Value of the assets at maturity', format: n0 }, y: { domain: [0, M * 1.08], label: 'Density', format: () => '' }, series: [{ type: 'area', data: [...L, K.value].map(x => [x, pdf(x)]), base: 0, color: C2, opacity: 0.4 }, { type: 'line', data: X.map(x => [x, pdf(x)]), color: C1, width: 3 }, { type: 'vline', value: K.value, color: C4, label: 'debt' }] });
      f.out.innerHTML = `<span>Risk-neutral PD: <b>${p1(normCdf(-d2))}</b></span><span>Equity: <b>${n1(E)}</b></span><span>Debt: <b>${n1(D)}</b></span><span>Credit spread: <b>${n0((y - r) * 1e4)} bp</b></span>`;
      explain(f.calc, [
        ['Distance to default (in standard deviations):', T`d_2 = \frac{\ln(100/${K.value}) + (3\% - \tfrac12\cdot ${F(s.value, 2)}^2)\cdot ${F(t.value, 1)}}{${F(s.value, 2)}\sqrt{${F(t.value, 1)}}} = ${F(d2, 2)}`],
        ['Probability of default:', T`N(${F(-d2, 2)}) = ${P(normCdf(-d2), 1)}`],
        ['Equity is a call option on the assets, with a strike equal to the debt:', T`E = 100\,N(${F(d1, 2)}) - ${F(Dc, 1)}\,N(${F(d2, 2)}) = ${F(E, 1)}`],
        ['Risky debt = risk-free debt − put option (this is the CVA):', T`${F(Dc, 1)} - ${F(put, 1)} = ${F(D, 1)}`],
        ['Therefore owners like risk: volatility raises the value of their option at the lenders’ expense.', null],
      ]);
    }
    upd();
  }

  function vizTs(root) {
    const f = frame(root, 'Term structure of credit spreads', 'Set how the probability of default changes over time.');
    const a = slider(f.ctr, { label: 'Hazard rate in year 1', min: 0.001, max: 0.12, step: 0.001, value: 0.008, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Hazard rate after year 6', min: 0.001, max: 0.12, step: 0.001, value: 0.025, format: p1 }, upd);
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const D = [], G = []; let s = 1, loss = 0; for (let t = 1; t <= 10; t++) { const h = a.value + (b.value - a.value) * Math.min(1, (t - 1) / 5); loss += s * h * (1 - R.value); s *= 1 - h; const v = 1 - loss; D.push([t, (v ** (-1 / t) - 1) * 1e4]); G.push([t, h * 1e4 * (1 - R.value)]); }
      draw(f.plot, { height: 220, x: { domain: [0.7, 10.3], ticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'Maturity, years', format: n0 }, y: { domain: [0, Math.max(...D.map(q => q[1]), ...G.map(q => q[1])) * 1.1], label: 'bp', format: n0 }, legend: [{ label: 'credit spread', color: C1 }, { label: 'expected loss of that year', color: MUTED }], series: [{ type: 'line', data: G, color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: D, color: C1, width: 3 }, { type: 'points', data: D, color: C1, r: 4 }] });
      f.out.innerHTML = `<span>1 year: <b>${n0(D[0][1])} bp</b></span><span>10 years: <b>${n0(D[9][1])} bp</b></span><span>${D[9][1] > D[0][1] + 5 ? 'Rising: usual for good borrowers' : D[9][1] < D[0][1] - 5 ? 'Falling: if it survives the next years, it will be better' : 'Flat'}</span>`;
      explain(f.calc, [
        ['Spread of year 1 (without interest, for simplicity):', T`\frac{1}{1 - ${P(a.value, 1)}\cdot ${F(1 - R.value, 2)}} - 1 = ${F(D[0][1], 0)}\ \text{bp}`],
        ['Probability of surviving ten years:', T`\prod(1 - h_t) = ${P(s, 1)}`],
        ['For a longer maturity the spread is roughly the average of yearly expected losses until then.', null],
      ]);
    }
    upd();
  }

  function vizAbs(root) {
    const f = frame(root, 'Who bears the loss in a securitisation?', 'Pool of 100 million of loans. Tranches: equity 5, mezzanine 15, senior 80. Losses climb up from the bottom.');
    const p = slider(f.ctr, { label: 'Defaults in the pool', min: 0, max: 0.8, step: 0.01, value: 0.15, format: p0 }, upd);
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Excess spread collected (absorbs first), million', min: 0, max: 6, step: 0.5, value: 2, format: n1 }, upd);
    function upd() {
      const L = 100 * p.value * (1 - R.value), l = Math.max(0, L - e.value), a = Math.min(5, l), m = Math.min(15, Math.max(0, l - 5)), s = Math.max(0, l - 20);
      f.plot.innerHTML = bars([['Senior (80)', 80, s, C1], ['Mezzanine (15)', 15, m, C4], ['Equity (5)', 5, a, C2]].map(x => ({ label: x[0], w: (1 - x[2] / x[1]) * 100, color: x[3], text: `−${p0(x[2] / x[1])}` })));
      f.out.innerHTML = `<span>Loss of the pool: <b>${n1(L)} million</b></span><span>After excess spread: <b>${n1(l)}</b></span>`;
      explain(f.calc, [
        ['Loss of the pool:', T`100\cdot ${P(p.value, 0)}\cdot(1 - ${P(R.value, 0)}) = ${F(L, 1)}`],
        ['After excess spread, from the bottom up:', T`${F(l, 1)} = ${F(a, 1)}\ (\text{equity}) + ${F(m, 1)}\ (\text{mezzanine}) + ${F(s, 1)}\ (\text{senior})`],
        ['The bars show what part of each tranche remains. This is credit enhancement by subordination.', null],
      ]);
    }
    upd();
  }

  const O = ['Structural', 'Reduced form', 'Both'];
  const vizSr = root => caseLab(root, 'Structural or reduced form?', 'Which family does the sentence describe?', [
    ['“Default occurs when assets are worth less than debt.”', 0, '', 'It explains why default occurs.'],
    ['“Default is a random surprise, whose intensity we estimate by regression from company data and the state of the economy.”', 1, '', 'It says when, statistically, and not why.'],
    ['“Equity is a call option on the assets.”', 0, '', 'Option theory.'],
    ['“We assume that the assets of the company are traded.”', 0, '', 'Its weakest point.'],
    ['“For a company with large off-balance-sheet debt it gives a wrong barrier.”', 0, '', ''],
    ['“Works even without knowing the balance sheet exactly, and hazard rates may change with the business cycle.”', 1, '', ''],
    ['“For calculating expected loss we need PD and loss given default.”', 2, '', 'Both supply these.'],
  ], O);

  KT.chapter({
    id: 'cfa2fi/credit', level: 'II',
    kicker: 'CFA Level II · Fixed Income',
    title: 'Credit Analysis Models',
    lead: 'A corporate bond yields one percentage point more than a government bond. Gift, or fair price? To decide we have to know three things: how likely it is that they will not pay, how much we lose then, and what the possibility of all this is worth today. This chapter turns the word “risk” into money.',
    tex: T`CVA = \sum_{t}\htmlClass{c-beta}{LGD_t}\cdot\htmlClass{c-prem}{PD_t}\cdot DF_t`,
    legend: [['c-beta', 'how much we lose'], ['c-prem', 'how probable that is']],
    story: [
      ['cr-cva', '<path d="M16 12 H104 V24 H16 Z M16 28 H84 V40 H16 Z M16 44 H60 V56 H16 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M84 28 H104 V40 H84 Z" fill="var(--hero-accent)"/>', 'Expected loss', 'PD, LGD, CVA'],
      ['cr-rate', '<path d="M20 14 H52 M20 26 H46 M20 38 H40 M20 50 H34" stroke="currentColor" stroke-width="6"/><path d="M78 12 V48 M66 38 L78 52 L90 38" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Scores and ratings', 'Migration'],
      ['cr-model', '<path d="M12 52 C30 52 36 12 52 12 S78 52 108 52" fill="none" stroke="currentColor" stroke-width="3"/><path d="M34 8 V56" stroke="var(--hero-accent)" stroke-width="4"/>', 'Two kinds of model', 'Structural, reduced form'],
      ['cr-spr', '<path d="M12 50 C36 34 70 26 108 22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 42 C36 22 70 12 108 8" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Spreads, securitisation', 'Term structure, tranches'],
    ],
    secs: [
      ['cr-theory', 'Theory', 'Theory: what is a promise worth?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Expected exposure</b><p>How much money is at risk at a given time.</p></div>
<div><b>Recovery rate</b><p>Part of the exposure that we get back after default.</p></div>
<div><b>Loss given default (LGD)</b><p>Exposure × (1 − recovery rate).</p></div>
<div><b>Probability of default (PD)</b><p>Chance of default in a given year.</p></div>
<div><b>Hazard rate</b><p>Conditional PD: if there has been no default so far.</p></div>
<div><b>CVA</b><p>Credit valuation adjustment: present value of all expected losses.</p></div>
<div><b>VND</b><p>Value given no default.</p></div>
<div><b>Credit spread</b><p>Yield of the bond minus risk-free yield.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>John Moody</b> published the first ratings, of railway bonds, in 1909. In 1968 <b>Edward Altman</b> predicted bankruptcies from five financial ratios (the Z-score). In 1974 <b>Robert Merton</b> noticed that a shareholder is in fact the owner of an option: this is where structural models come from. In the 1990s <b>Jarrow, Turnbull, Duffie and Singleton</b> gave up asking why a company goes bankrupt, and modelled only when. The market uses both to this day. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: value = promise − expected loss</h3>
<p>We value the bond as if it were certain, then subtract what we expect to lose. This is the CVA. The probabilities are <b>risk neutral</b>: implied by market prices, and higher than past frequencies, because they also contain the premium for risk and illiquidity.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Default only at the end of the year.</b> A simplification: more frequent dates are more precise.</p>
<p><b>2. Recovery is a fixed proportion.</b> In a recession there are more defaults and lower recovery at the same time.</p>
<p><b>3. Default is independent of interest rates.</b> In reality high rates may cause defaults.</p>
<p><b>4. PD and recovery cannot both be read from one price.</b> One of them has to be assumed: the higher the assumed recovery, the higher the implied PD.</p>
</div>`],
      ['cr-cva', 'Expected loss', 'Expected loss and CVA', T`
<viz cva>
<viz irr>`],
      ['cr-rate', 'Scores and ratings', 'Credit scores, ratings and migration', T`
<div class="compare">
<div><h4>Credit score</h4><p>Private individuals, small businesses. A number; better for a long history, no arrears, low use of credit lines, few new applications.</p></div>
<div><h4>Credit rating</h4><p>Companies, states, asset-backed securities. Letters and outlook. For the senior unsecured debt of the issuer; others are <b>notched</b> up or down by LGD.</p></div>
</div>
<p>Both are an <b>order</b>, not a measure: BB is not twice as risky as A. They are stable, change slowly, and typically do not follow the business cycle; the market often moves earlier.</p>
<viz mig>`],
      ['cr-model', 'Two kinds of model', 'Structural and reduced-form models', T`
<viz mer>
<table class="t"><tr><th></th><th>Structural</th><th>Reduced form</th></tr>
<tr><td><b>Default</b></td><td>assets &lt; debt: an internal cause</td><td>random event with an intensity</td></tr>
<tr><td><b>Data</b></td><td>balance sheet, volatility of assets</td><td>market prices, company and macro variables</td></tr>
<tr><td><b>Strength</b></td><td>explains why; uses option pricing</td><td>does not need traded assets; hazard rate may vary with the cycle</td></tr>
<tr><td><b>Weakness</b></td><td>simple balance sheet; off-balance-sheet debt; assets do not trade</td><td>does not explain; default is a surprise in it, though in reality there are signs</td></tr></table>
<viz sr>
<h3>Valuing a risky bond on a tree</h3>
<p>If interest rates are volatile, VND comes from backward induction on the benchmark tree. Exposure in each year is the probability-weighted average of the nodes, plus the coupon. The CVA is then calculated in the same way. For a <b>floating</b> bond the coupon of the node also changes.</p>`],
      ['cr-spr', 'Spreads, securitisation', 'Credit spreads and securitised debt', T`
<viz ts>
<table class="t"><tr><th>What shapes the curve of spreads?</th><th>Effect</th></tr>
<tr><td>Credit quality</td><td>best: flat or slightly rising; weak ones: steeper, or with near default falling</td></tr>
<tr><td>Financial conditions</td><td>strong economy: narrower; recession: wider</td></tr>
<tr><td>Supply and demand</td><td>illiquid maturities give a distorted picture</td></tr>
<tr><td>Company value models</td><td>higher volatility of shares: wider</td></tr></table>
<p>The benchmark is important: spreads have to be compared with the same maturity, at the same liquidity.</p>
<h3>Securitised debt</h3>
<viz abs>
<table class="t"><tr><th>To examine</th><th>Questions</th></tr>
<tr><td><b>Pool</b></td><td>homogeneous or not, granular (many small) or concentrated? Statistical analysis for the first, loan by loan for the second.</td></tr>
<tr><td><b>Servicer</b></td><td>who issues and collects the loans, with what experience?</td></tr>
<tr><td><b>Structure</b></td><td>internal credit enhancement: subordination, overcollateralisation, excess spread; external: guarantee</td></tr></table>
<p><b>Covered bond:</b> the pool stays on the bank’s balance sheet, the investor has a claim on both the bank and the pool.</p>`],
      ['cr-prac', 'In practice', 'How is it done in practice? A bond in the newspaper', T`
<ol class="steps">
<li><b>News</b><span class="who">credit analyst</span><p>A supermarket chain announces a profit warning. The five-year bond (4%) falls to 93.5.</p></li>
<li><b>Yield</b><p>5.5%, spread 270 bp. Yesterday 170.</p></li>
<li><b>Implied PD</b><p>With 40% recovery: 2.7/0.6 = 4.5% a year. In five years 21%.</p></li>
<li><b>Own estimate</b><p>Structural model with the new share price: 3%. Rating by ratios: one notch lower, average PD 1.5%.</p></li>
<li><b>Migration</b><p>Next year downgrade with 35% probability: −3% each time. This belongs in the return.</p></li>
<li><b>Expected return</b><p>5.5 − 0.6 · 3.0 − 0.35 · 3.0 = 2.7%. Government bond: 2.8%.</p></li>
<li><b>Decision</b><p>Not a bargain: the fall was right. Wait for the quarterly report.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { cva: vizCva, irr: vizIrr, mig: vizMig, mer: vizMer, sr: vizSr, ts: vizTs, abs: vizAbs },
    qa: [
      ['Define expected exposure, loss given default, probability of default and CVA.', 'Expected exposure: the amount at risk at a given date before recovery. Loss given default: exposure times one minus the recovery rate. Probability of default: chance of default in a given period; the hazard rate is conditional on survival until then. The CVA is the present value of the sum of LGD times PD for each period; value of a risky bond = VND − CVA.', ['exposure', 'LGD', 'hazard rate', 'VND − CVA']],
      ['How does credit migration affect expected return?', 'The change in price is approximately minus modified duration times change in spread. The expected return is the yield plus the probability-weighted changes. Migration usually lowers expected return, since downgrades are more probable than upgrades, and widening of spreads in a downgrade is larger than narrowing in an upgrade.', ['−D·Δs', 'probability weighted', 'asymmetry']],
      ['Compare structural and reduced-form models.', 'The structural model explains default from the balance sheet: it occurs if assets fall below debt; equity is a call on the assets, risky debt is risk-free debt minus a put. It assumes traded assets and a simple balance sheet. The reduced-form one treats default as an exogenous random event, whose intensity is estimated from company and macroeconomic variables; it does not explain, but is more flexible.', ['why vs when', 'option analogy', 'intensity']],
      ['What determines the term structure of credit spreads?', 'The expected path of default probability and recovery. For good borrowers usually rising, since more can go wrong over a longer time; for highly risky ones it may fall, since if they survive the near future, the risk decreases. Also the state of the economy, supply and demand, and the volatility of the share market have an effect.', ['rising vs inverted', 'macro', 'equity volatility']],
      ['How does credit analysis of securitised debt differ from that of corporate debt?', 'It is not the company that has to be examined but the pool of loans, the servicer and the structure of payments. For a granular, homogeneous pool statistical analysis suffices, otherwise loan by loan. Credit enhancement, such as subordination, overcollateralisation and excess spread, distributes losses among the tranches.', ['pool', 'servicer', 'waterfall']],
    ],
    probs: [
      ['CVA of a zero-coupon bond', 'Two years, face value 100, risk-free rate 4%, hazard rate 3%, recovery 35%. Value and spread?', [
        ['Exposure', T`$$96.15;\ 100$$`],
        ['LGD', T`$$62.50;\ 65.00$$`],
        ['PD', T`$$3\%;\ 0.97\cdot 3\% = 2.91\%$$`],
        ['CVA', T`$$\frac{1.875}{1.04} + \frac{1.892}{1.0816} = 1.80 + 1.75 = 3.55$$`],
        ['Value', T`$$92.46 - 3.55 = 88.91 \Rightarrow y = 6.05\%,\ \text{spread } 205\ \text{bp}$$`]]],
      ['Implied PD', 'One-year zero at 94.5, risk-free rate 3.5%, recovery 45%. Risk-neutral PD?', [
        ['Equation', T`$$94.5 = \frac{100 - 55p}{1.035}$$`],
        ['Result', T`$$p = \frac{100 - 97.81}{55} = 4.0\%$$`]]],
      ['Migration', 'BBB bond, duration 5.2, yield 5.4%. Upgrade 4% (spread −40 bp), downgrade 7% (+190 bp), default ignored. Expected return?', [
        ['Changes', T`$$+2.08\%;\ -9.88\%$$`],
        ['Weighted', T`$$0.04\cdot 2.08 - 0.07\cdot 9.88 = -0.61\%$$`],
        ['Expected return', T`$$5.4 - 0.61 = 4.79\%$$`]]],
      ['Structural model', 'Assets 200, debt (face value) 150, risk-free debt value 138, equity 71. Value of risky debt? CVA? What happens to it if volatility rises?', [
        ['Debt', T`$$200 - 71 = 129$$`],
        ['CVA (put)', T`$$138 - 129 = 9$$`],
        ['Volatility', 'Equity rises, debt falls by the same amount, the spread widens.']]],
      ['CVA from market data', 'Four-year bond, 4% coupon. Risk-free rate 2.5%, spread 150 bp. CVA?', [
        ['VND', T`$$\text{at } 2.5\%:\ 105.64$$`],
        ['Price', T`$$\text{at } 4.0\%:\ 100.00$$`],
        ['CVA', T`$$5.64$$`]]],
    ],
    vignette: '<p><b>Case.</b> Mateus Berg analyses a three-year bond of Calder Foods: face value 100, annual coupon 4%, flat risk-free curve at 3%. Hazard rate 2%, recovery rate 40%. The bond’s modified duration at the end of next year will be 1.9. The company is rated BBB; the transition probabilities for the next year are 5% to A (spread 60 bp narrower), 8% to BB (180 bp wider). His colleague prefers a structural model, although Calder has significant leases and guarantees off its balance sheet. Mateus also looks at an asset-backed security with a pool of 40,000 small car loans.</p>',
    mcq: [
      ['Value given no default (VND):', ['102.83', '100.00', '104.00'], 0, '4/1.03 + 4/1.0609 + 104/1.0927.'],
      ['Exposure at the end of year 1:', ['105.91', '104.97', '104.00'], 0, '102.83·1.03.'],
      ['Loss given default in year 1:', ['63.55', '42.37', '60.00'], 0, '105.91·0.6.'],
      ['Probability of default in year 3:', ['1.92%', '2.00%', '5.88%'], 0, '0.98²·2%.'],
      ['CVA of the bond is closest to:', ['3.5', '1.2', '6.0'], 0, '1.23 + 1.16 + 1.10.'],
      ['Value of the bond:', ['99.3', '102.8', '96.8'], 0, 'At 3% risk-free the bond would be worth 102.8. The expected loss of 2% a year times 60% costs roughly 3.5 in present value.'],
      ['Expected effect of migration on return:', ['−0.22%', '−0.33%', '+0.06%'], 0, '1.9·(0.05·0.6 − 0.08·1.8) = −0.217%.'],
      ['The colleague’s model is problematic because of:', ['the random nature of default', 'off-balance-sheet liabilities', 'the hazard rate'], 1, 'Structural models need the true amount of all liabilities. Leases and guarantees outside the balance sheet make the default barrier unclear.'],
      ['If the recovery rate rises with unchanged market price, implied PD:', ['rises', 'falls', 'is unchanged'], 0, 'The spread is approximately PD · (1 − recovery). If the loss per default falls and the spread remains, PD must be higher.'],
      ['For the asset-backed security the appropriate method:', ['loan by loan', 'statistical analysis of the pool', 'Merton model'], 1, 'With 40,000 small, similar loans the law of large numbers works. Analysing them individually would be costly and bring hardly any additional insight.'],
      ['Subordinated bonds of the same company are usually rated:', ['higher', 'lower, by notching', 'the same'], 1, 'Both default at the same time, but subordinated holders lose more. Rating agencies take this into account by notching down.'],
      ['Risk-neutral PD compared with the historical one is usually:', ['higher', 'lower', 'equal'], 0, 'The market price also contains compensation for risk and illiquidity. This is why the PD derived from it exceeds the observed frequency.'],
    ],
    sum: {
      formulas: [['LGD', T`$\text{exposure}\cdot(1 - R)$`, ''], ['PD in year t', T`$h(1-h)^{t-1}$`, 'constant hazard rate'], ['CVA', T`$\sum LGD_t\,PD_t\,DF_t$`, ''], ['value of a risky bond', T`$VND - CVA$`, ''], ['credit spread', T`$y_{\text{risky}} - y_{\text{risk-free}}$`, T`$\approx h(1-R)$`], ['migration', T`$\Delta P/P = -D\cdot\Delta s$`, ''], ['structural', T`$D = K e^{-rT} - \text{put}$; $E = \text{call}$`, 'strike: debt']],
      mistakes: [['PD of year 3 = hazard rate.', 'Multiplied by survival.'], ['Coupon left out of exposure.', 'It is included.'], ['Spread is extra return.', 'It covers expected loss.'], ['Reduced form explains default.', 'It only describes it.']],
      terms: [['hazard rate', 'conditional PD'], ['notching', 'rating adjusted by seniority'], ['default intensity', 'PD in a small period'], ['tranche', 'layer of risk'], ['overcollateralisation', 'more collateral than bonds'], ['covered bond', 'claim on bank and pool']],
      goals: [['Exposure, LGD, PD, CVA', '<a href="#cr-cva">Part 1</a>, T1, P1–P2'], ['Scores, ratings, migration', '<a href="#cr-rate">Part 2</a>, T2, P3'], ['Structural and reduced form; valuation', '<a href="#cr-model">Part 3</a>, T3, P4'], ['Spreads, term structure, securitised debt', '<a href="#cr-spr">Part 4</a>, T4–T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2fi/embedded">Bonds with Embedded Options</a>, next: <a href="#/cfa2fi/cds">Credit Default Swaps</a>.',
    },
    defs: { C: ['Credit valuation adjustment', 'Present value of expected losses.'], L: ['Loss given default', ''], P: ['Probability of default', 'In year t.'], F: ['Discount factor', ''], V: ['Value given no default', ''], h: ['Hazard rate', 'Conditional probability of default.'], R: ['Recovery rate', ''], D: ['Modified duration', ''], s: ['Credit spread', ''], N: ['Normal distribution function', ''] },
    symbols: [['CVA', 'C'], ['LGD_t', 'L'], ['LGD', 'L'], ['PD_t', 'P'], ['PD', 'P'], ['DF_t', 'F'], ['VND', 'V'], ['h_t', 'h'], ['h', 'h'], ['R', 'R'], [T`\Delta s`, 's'], ['N', 'N']],
    terms: [['Backward induction', 'Valuation from maturity back to today.'], ['modified duration', 'Percentage change of price for one point of yield.'], ['excess spread', 'Interest of the pool above that of the bonds.'], ['Risk-neutral', 'Implied by market prices.'], ['granular', 'Of many small items.'], ['Merton', 'First structural model of credit risk.'], ['subordination', 'Lower layers absorb losses first.']],
  });
})();
