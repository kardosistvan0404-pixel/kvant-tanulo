/* CAIA Level II · Accessing Alternatives · Private versus Listed Assets (chapter 30)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));
  const npv = (c, r) => c.reduce((s, x, i) => s + x / (1 + r) ** i, 0);
  const irrs = (c, lo = -0.9, hi = 2) => { const R = []; let a = lo, u = npv(c, lo); for (let i = 1; i <= 1200; i++) { const b = lo + (hi - lo) * i / 1200, v = npv(c, b); if (v === 0) R.push(b); else if (u * v < 0) { let x = a, y = b, fx = u; for (let k = 0; k < 50; k++) { const m = (x + y) / 2, q = npv(c, m); if (fx * q <= 0) y = m; else { x = m; fx = q; } } R.push((x + y) / 2); } a = b; u = v; } return R; };
  const irr1 = c => { const r = irrs(c); return r.length ? r[r.length - 1] : NaN; }, pt = x => (isNaN(x) ? 'none' : p1(x));

  function vizClient(root) {
    const f = frame(root, 'Who should hold illiquid assets?', 'Two assets with the same risk; the illiquid one costs more to sell, but pays more.');
    const a = slider(f.ctr, { label: 'Trading cost, liquid asset (buying and selling)', min: 0, max: 0.03, step: 0.001, value: 0.005, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Trading cost, illiquid asset', min: 0.01, max: 0.2, step: 0.005, value: 0.08, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Additional gross return of the illiquid asset', min: 0, max: 0.04, step: 0.0025, value: 0.0125, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Holding period (years)', min: 1, max: 15, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const X = linspace(1, 15, 70), la = x => 0.07 - a.value / x, lb = x => 0.07 + p.value - b.value / x, be = p.value > 0 ? (b.value - a.value) / p.value : Infinity;
      draw(f.plot, { height: 200, x: { domain: [1, 15], label: 'Holding period in years', format: n0 }, y: { domain: [Math.min(lb(1), la(1)) - 0.005, Math.max(lb(15), la(15)) + 0.005], label: 'Net return per year', format: p0 }, legend: [{ label: 'liquid', color: C1 }, { label: 'illiquid', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, la(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, lb(x)]), color: C2, width: 3 }, { type: 'vline', value: h.value, color: MUTED }] });
      f.out.innerHTML = `<span>Net: liquid <b>${p2(la(h.value))}</b>, illiquid <b>${p2(lb(h.value))}</b></span><span>Illiquid pays from: <b>${isFinite(be) && be > 0 ? n1(be) + ' years' : be <= 0 ? 'the start' : 'never'}</b></span>`;
      explain(f.calc, [
        ['Costs are spread over the holding period:', T`7\% + ${P(p.value, 2)} - \frac{${P(b.value, 1)}}{${h.value}} = ${P(lb(h.value), 2)}`],
        isFinite(be) ? ['Break-even:', T`\frac{${P(b.value, 1)} - ${P(a.value, 1)}}{${P(p.value, 2)}} = ${F(be, 1)}\ \text{years}`] : ['Without a premium nobody should hold it.', null],
        ['Patient investors hold the illiquid, impatient ones the liquid assets. If there are many patient investors, competition among them makes the premium small, at least for ordinary times. In addition to the cost level there is a risk: costs explode exactly in crises.', null],
      ]);
    }
    upd();
  }

  function vizReit(root) {
    const f = frame(root, 'Comparing like with like: removing leverage and fees', 'Yearly returns over a long period.');
    const r = slider(f.ctr, { label: 'Listed REITs: return for shareholders', min: 0.04, max: 0.15, step: 0.001, value: 0.108, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Debt of the REITs (share of assets)', min: 0, max: 0.6, step: 0.05, value: 0.4, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Cost of debt', min: 0.02, max: 0.08, step: 0.0025, value: 0.0525, format: p2 }, upd);
    const p = slider(f.ctr, { label: 'Private properties: index without debt and fund fees', min: 0.04, max: 0.12, step: 0.001, value: 0.084, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Fees and costs of a private fund', min: 0, max: 0.04, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      const u = (1 - l.value) * r.value + l.value * d.value, n = p.value - g.value, W = v => Math.max(0, v) / 0.16 * 100;
      f.plot.innerHTML = bars([['REITs as reported', r.value, C1], ['REITs without leverage', u, C1], ['Private index as reported', p.value, C2], ['Private after fund fees', n, C2]].map(([a, v, c]) => ({ label: a, off: 0, w: W(v), color: c, text: p1(v) })));
      f.out.innerHTML = `<span>Reported difference: <b>${h1(r.value - p.value)}</b></span><span>Comparable (no debt, after fees): <b>${h1(u - n)}</b></span>`;
      explain(f.calc, [
        ['Return on assets of the REITs:', T`${F(1 - l.value, 2)}\cdot ${P(r.value, 1)} + ${F(l.value, 2)}\cdot ${P(d.value, 2)} = ${P(u, 2)}`],
        ['Two corrections in opposite directions: the REITs carried debt, and the private index knows neither fund fees nor cash. In US data over 25 years REITs were about 2.5 points a year ahead, roughly the difference in fees. An illiquidity premium for private property cannot be found there; rather the opposite.', null],
      ]);
    }
    upd();
  }

  function vizTwo(root) {
    const f = frame(root, 'Two explanations for one picture', 'True property values, appraised index, listed index. Simulated quarterly data with a crisis.');
    const a = slider(f.ctr, { label: 'Appraisal: weight of the old value', min: 0, max: 0.9, step: 0.05, value: 0.7, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Contagion from the share market', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'True fall in property values', min: 0, max: 0.4, step: 0.02, value: 0.24, format: p0 }, upd);
    function upd() {
      const R = rng(17), N = 40; let t = 100, ap = 100, s = 0; const A = [], B = [], C = []; for (let q = 0; q <= N; q++) { if (q) { t *= 1 + 0.012 + 0.008 * normal(R) - (q > 16 && q <= 20 ? d.value / 4 + 0.012 : 0); s = 0.6 * s + (q > 16 && q <= 19 ? -0.17 : 0.02 * normal(R)); } ap = q ? a.value * ap * 1.0 + (1 - a.value) * t : 100; A.push([q / 4, t]); B.push([q / 4, ap]); C.push([q / 4, t * Math.exp(c.value * s)]); } const al = [...A, ...B, ...C].map(x => x[1]), dd = X => { let m = 0, w = 0; X.forEach(x => { m = Math.max(m, x[1]); w = Math.min(w, x[1] / m - 1); }); return w; };
      draw(f.plot, { height: 220, x: { domain: [0, 10], label: 'Year', format: n0 }, y: { domain: [Math.min(...al) - 4, Math.max(...al) + 4], label: 'Index', format: n0 }, legend: [{ label: 'true value', color: MUTED }, { label: 'appraised', color: C2 }, { label: 'listed', color: C1 }], series: [{ type: 'line', data: A, color: MUTED, width: 2, dash: true }, { type: 'line', data: B, color: C2, width: 3 }, { type: 'line', data: C, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Largest loss: true <b>${p0(-dd(A))}</b>, appraised <b>${p0(-dd(B))}</b>, listed <b>${p0(-dd(C))}</b></span>`;
      explain(f.calc, [
        ['Set contagion to zero: the listed index shows the truth, only the appraisals lag. Set the weight of the old value to zero: appraisals are right, and the exchange exaggerates. From the two observable curves alone one cannot tell which explanation holds.', null],
        ['Studies on lead and lag find that listed prices move first, transaction prices follow, and appraisals come last, with a total lag of about two years. That speaks for the first explanation, at least in part. For the investor the question is decisive: is private property really calmer, or is it only measured less often?', null],
      ]);
    }
    upd();
  }

  function vizMulti(root) {
    const f = frame(root, 'One cash flow, several internal rates', 'Net present value depending on the discount rate; year 0: −100.');
    const a = slider(f.ctr, { label: 'Year 1', min: -100, max: 300, step: 10, value: 260, format: s0 }, upd);
    const b = slider(f.ctr, { label: 'Year 2', min: -200, max: 200, step: 5, value: -165, format: s0 }, upd);
    const c = slider(f.ctr, { label: 'Year 3', min: -100, max: 200, step: 10, value: 0, format: s0 }, upd);
    function upd() {
      const C = [-100, a.value, b.value, c.value], R = irrs(C, -0.5, 1.5), X = linspace(-0.3, 1, 130), y = X.map(x => npv(C, x)), Y = y.map(v => Math.max(-60, Math.min(60, v))), ch = C.filter(x => x).reduce((q, x, i, z) => q + (i && x * z[i - 1] < 0 ? 1 : 0), 0);
      draw(f.plot, { height: 210, x: { domain: [-0.3, 1], label: 'Discount rate', format: p0 }, y: { domain: [Math.min(-10, ...Y) - 2, Math.max(10, ...Y) + 2], label: 'Net present value', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, ...(R.filter(r => r >= -0.3 && r <= 1).length ? [{ type: 'points', data: R.filter(r => r >= -0.3 && r <= 1).map(r => [r, 0]), color: C2, r: 7 }] : [])] });
      f.out.innerHTML = `<span>Changes of sign: <b>${ch}</b></span><span>Internal rates: <b>${R.length ? R.map(r => p1(r)).join(' and ') : 'none'}</b></span><span>NPV at 12%: <b>${s1(npv(C, 0.12))}</b></span>`;
      explain(f.calc, [
        ['Every rate which makes this zero is an IRR:', T`-100 + \frac{${a.value}}{1 + r} + \frac{${b.value}}{(1 + r)^2} + \frac{${c.value}}{(1 + r)^3} = 0`],
        ['There are at most as many solutions as changes of sign. Private funds usually have only one: first calls, then distributions. But pooled flows of several funds and the hypothetical flows of the PME method change sign more often. NPV has always exactly one answer. Try year 2 at −175: no solution at all.', null],
      ]);
    }
    upd();
  }

  function vizPool(root) {
    const f = frame(root, 'Average of two funds: four answers', 'Fund A: −100, −60, +20, +80, +140. Fund B starts later.');
    const s = slider(f.ctr, { label: 'Start of Fund B after (years)', min: 0, max: 5, step: 1, value: 2, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Size of B (multiple of A)', min: 0.2, max: 5, step: 0.2, value: 2, format: n1 }, upd);
    const q = slider(f.ctr, { label: 'Final proceeds of B (per 100 of first call)', min: 60, max: 300, step: 10, value: 170, format: n0 }, upd);
    function upd() {
      const A = [-100, -60, 20, 80, 140], B = [-100, -60, 20, 60, q.value].map(x => x * k.value), n = 5 + s.value, cal = Array.from({ length: n }, (_, i) => (A[i] || 0) + (B[i - s.value] || 0)), z = A.map((x, i) => x + B[i]), ia = irr1(A), ib = irr1(B);
      f.plot.innerHTML = table(['Method', 'Internal rate', 'Good for'], [['Fund A alone', pt(ia), ''], ['Fund B alone', pt(ib), ''], ['Simple average', pt((ia + ib) / 2), 'skill in selection'], ['Weighted by commitments', pt((ia + k.value * ib) / (1 + k.value)), 'decision on size'], ['Pooled, calendar time', pt(irr1(cal)), 'what the investor earned'], ['Pooled, time zero', pt(irr1(z)), 'funds independent of their start']], [4]);
      f.out.innerHTML = `<span>Calendar-time pool: <b>${pt(irr1(cal))}</b></span><span>Time-zero pool: <b>${pt(irr1(z))}</b></span>`;
      explain(f.calc, [
        ['Calendar time adds what happens in the same year:', T`${cal.map(x => F(x, 0)).join(';\\ ')}`],
        ['An internal rate cannot be averaged: it is no mean of returns, but the solution of an equation. Time-zero pooling treats all funds as if they had begun together; a public market comparison is then no longer possible, since the flows of one column belong to different years.', null],
      ]);
    }
    upd();
  }

  function vizScale(root) {
    const f = frame(root, 'Highest rate or most wealth?', 'Three investments, only one can be chosen.');
    const r = slider(f.ctr, { label: 'Discount rate', min: 0, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Duration of the third (years)', min: 2, max: 10, step: 1, value: 4, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Internal rate of the third', min: 0.05, max: 0.3, step: 0.01, value: 0.16, format: p0 }, upd);
    function upd() {
      const D = [['Quick', [-100, 128]], ['Small', [-10, 0, 21]], ['Large and patient', [-100, ...Array(t.value - 1).fill(0), 100 * (1 + g.value) ** t.value]]], I = D.map(d => irr1(d[1])), V = D.map(d => npv(d[1], r.value)), b = V.indexOf(Math.max(...V));
      f.plot.innerHTML = table(['Investment', 'Paid', 'Received', 'Internal rate', 'Multiple', 'NPV'], D.map((d, i) => [d[0], n0(-d[1][0]), `${n0(d[1][d[1].length - 1])} in year ${d[1].length - 1}`, p1(I[i]), n2(-d[1][d[1].length - 1] / d[1][0]), s1(V[i])]), [b]);
      f.out.innerHTML = `<span>Best by internal rate: <b>${D[I.indexOf(Math.max(...I))][0]}</b></span><span>Best by NPV: <b>${D[b][0]}</b></span>`;
      explain(f.calc, [
        ['Third investment:', T`\frac{${F(100 * (1 + g.value) ** t.value, 0)}}{(1 + ${F(r.value, 2)})^{${t.value}}} - 100 = ${F(V[2], 1)}`],
        ['The internal rate knows neither the amount nor the duration. High rates over a short time or on a small sum make nobody rich. This is why managers who sell quickly look better than they are.', null],
      ]);
    }
    upd();
  }

  function vizCase(root) {
    const f = frame(root, 'The case against private equity, as a calculation', 'Net return of the average fund compared with shares, per year.');
    const m = slider(f.ctr, { label: 'Share market', min: 0, max: 0.14, step: 0.005, value: 0.08, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Beta of the fund (leverage, small companies)', min: 0.8, max: 2, step: 0.05, value: 1.3, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Value added by the manager before fees', min: -0.04, max: 0.14, step: 0.005, value: 0.05, format: h1 }, upd);
    const c = slider(f.ctr, { label: 'All fees', min: 0, max: 0.08, step: 0.0025, value: 0.06, format: p2 }, upd);
    function upd() {
      const e = 0.03 + b.value * (m.value - 0.03), n = e + a.value - c.value, W = v => Math.max(0, v) / 0.32 * 100;
      f.plot.innerHTML = bars([['Listed shares', m.value, MUTED], ['Fair return for the same risk', e, C4], ['Fund before fees', e + a.value, C1], ['Fund after fees', n, C2]].map(([l, v, col]) => ({ label: l, off: 0, w: W(v), color: col, text: h1(v) })));
      f.out.innerHTML = `<span>Compared with shares: <b>${h1(n - m.value)}</b></span><span>Adjusted for risk: <b>${h1(n - e)}</b></span>`;
      explain(f.calc, [
        ['Fair return (riskless rate 3%):', T`3\% + ${F(b.value, 2)}\cdot(${P(m.value, 1)} - 3\%) = ${P(e, 1)}`],
        ['Net alpha:', T`${pr(a.value * 100, 1)}\% - ${P(c.value, 2)} = ${P(a.value - c.value, 2)}`],
        ['Managers add value, and keep it: an influential study found a risk-adjusted shortfall of about 6% a year, about as large as the fees. Whether the average fund beats shares at all depends on period, index and adjustment. What is undisputed is the large difference between good and bad funds.', null],
      ]);
    }
    upd();
  }

  const vizChoice = root => caseLab(root, 'Private or listed?', 'Decide by the two principles of the chapter.', [
    ['Fully let office buildings in good locations, manager average, fees 1.8%.', 1, '', 'Modest opportunities do not carry high fees.'],
    ['Early-stage biotechnology, manager with three excellent funds, access assured.', 0, '', 'Large opportunities and recognisable skill.'],
    ['Investor may need the money in two years.', 1, '', 'Holding period too short.'],
    ['Turnaround of a family firm requiring influence on management.', 0, '', 'Governance creates the value.'],
    ['Buyout fund, manager unknown, “everybody now invests there”.', 1, '', 'Without the ability to choose only the fees are certain.'],
  ], ['Private structure', 'Listed structure']);

  KT.chapter({
    id: 'caia2ac/listed', level: 'C2',
    kicker: 'CAIA Level II · Accessing Alternatives · Chapter 30',
    title: 'Private versus Listed Assets',
    lead: 'Is patience rewarded? Investors in private funds give up access to their money for ten years and hope for compensation. This chapter looks for the illiquidity premium in the data, explains why comparisons so often mislead, and hears the case for the prosecution.',
    tex: T`\text{PME ratio} = \frac{\htmlClass{c-beta}{FV(D)} + \htmlClass{c-beta}{NAV}}{\htmlClass{c-prem}{FV(C)}}`,
    legend: [['c-beta', 'received from the fund, grown with the index'], ['c-prem', 'paid in, grown with the index']],
    story: [
      ['ls-ill', '<path d="M12 50 H108" stroke="currentColor" stroke-width="4"/><rect x="20" y="30" width="18" height="20" fill="currentColor"/><rect x="50" y="24" width="18" height="26" fill="currentColor"/><rect x="80" y="12" width="18" height="38" fill="var(--hero-accent)"/>', 'Illiquidity premium', 'Is there one?'],
      ['ls-re', '<path d="M8 40 L28 26 L44 48 L60 16 L78 34 L112 10" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 40 C40 28 62 34 112 18" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Real estate comparison', 'Same buildings, two prices'],
      ['ls-irr', '<path d="M10 12 C30 70 60 70 74 34 S100 10 110 40" fill="none" stroke="currentColor" stroke-width="4"/><path d="M6 36 H114" stroke="currentColor" stroke-width="2"/><circle cx="21" cy="36" r="5" fill="var(--hero-accent)"/><circle cx="73" cy="36" r="5" fill="var(--hero-accent)"/>', 'IRR and PME', 'Traps in measuring'],
      ['ls-case', '<path d="M60 8 V56 M30 16 H90 M30 16 L18 38 H42 Z M90 16 L78 38 H102 Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="30" cy="34" r="5" fill="var(--hero-accent)"/>', 'Case against private equity', 'Hearing the prosecution'],
    ],
    secs: [
      ['ls-theory', 'Theory', 'Theory: what does illiquidity cost?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Illiquidity</b><p>An asset can only be sold slowly, or quickly at a loss.</p></div>
<div><b>Illiquidity premium</b><p>Additional expected return for bearing it.</p></div>
<div><b>Clientele</b><p>Group of investors with similar needs.</p></div>
<div><b>On the run</b><p>The most recently issued government bond of a maturity.</p></div>
<div><b>Interim IRR</b><p>Internal rate with the present net asset value as final payment.</p></div>
<div><b>TVPI, DPI, RVPI</b><p>Total, distributed and remaining value per unit paid in.</p></div>
<div><b>Public market equivalent (PME)</b><p>What the same payments would have become in the share index.</p></div>
<div><b>Pooling</b><p>Adding the cash flows of several funds.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1986 Yakov Amihud and Haim Mendelson showed with a simple argument that securities with large bid–ask spreads must yield more, but not proportionally more: they end up with investors who rarely trade, and for them the spread hardly matters. From this grew the most repeated sentence of private markets: “Our clients earn an illiquidity premium.” In 2017 Oxford professor Ludovic Phalippou published a book with a cover and a title, <i>Private Equity Laid Bare</i>, that made clear what he thought of the evidence. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a premium for patience is paid only if patience is scarce</h3>
<p>If the owners of illiquid assets are universities, sovereign funds and insurers who do not need the money for decades, they compete with each other, and the premium shrinks. What remains is compensation for a <b>risk</b>: illiquidity increases when everything else falls.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Comparisons consider leverage.</b> Otherwise risk is mistaken for skill.</p>
<p><b>2. Net asset values are realistic.</b> Interim figures consist mostly of estimates.</p>
<p><b>3. The index is suitable.</b> A small, indebted company is not the S&amp;P 500.</p>
<p><b>4. Data are complete.</b> Successful funds report more willingly.</p>
</div>`],
      ['ls-ill', 'Illiquidity premium', 'Is there an illiquidity premium?', T`
<viz client>
<table class="t"><tr><th>Market</th><th>Evidence</th></tr>
<tr><td>US Treasuries</td><td>on-the-run bonds are a little more expensive than almost identical older ones: a pure liquidity effect, but only a few basis points</td></tr>
<tr><td>US shares</td><td>sensitivity to market liquidity is related to higher returns; the premium for low liquidity has shrunk over four decades and is significant only for the smallest companies</td></tr>
<tr><td>45 share markets</td><td>on average positive and significant, and moving in common across countries</td></tr>
<tr><td>Private funds</td><td>hard to separate from leverage, size, skill and fees</td></tr></table>
<p><b>As a factor:</b> an asset whose trading costs rise or whose price falls exactly when the market collapses has an additional systematic risk; for this investors demand compensation. So it is not illiquidity as such, but its <i>coincidence</i> with bad times that is rewarded. More on this debate: <a href="#/caia2et/liqpremium">Liquidity Premium in Private Markets</a>.</p>`],
      ['ls-re', 'Real estate comparison', 'The test case: real estate', T`
<p>Property is ideally suited for comparison: long data series, similar cash flows, and the same type of building in both structures.</p>
<viz reit>
<viz two>
<p><b>Segmentation:</b> perhaps both prices are right, each for its clientele. Long-term investors look at rents and final values and see little risk in private funds, while they fear the fluctuations of REITs. Short-term investors see in private funds the discount in an emergency sale. Because arbitrage between the two is expensive, the valuations can diverge for some time.</p>
<p><b>Result for the US:</b> after adjusting for leverage and type of property private funds did not do better but rather worse than listed REITs. Not a trace of an illiquidity premium for the investor: if there is one, fees consume it.</p>`],
      ['ls-irr', 'IRR and PME', 'Measuring private equity: IRR, multiples, PME', T`
<div class="fcard"><span class="flabel">Interim internal rate</span>$$\sum_{t=0}^{T}\frac{D_t}{(1 + IIRR_T)^t} + \frac{NAV_T}{(1 + IIRR_T)^T} = \sum_{t=0}^{T}\frac{C_t}{(1 + IIRR_T)^t}$$</div>
<viz multi>
<viz scale>
<p><b>Third weakness: it can be influenced.</b> With a subscription line the manager buys with borrowed money and calls the capital later. The investor’s holding period becomes shorter, the internal rate higher, the profit smaller (problem 4). It only lowers the rate if the investment earns less than the credit costs. The mechanism interactively: <a href="#/caia1pe/funds">Private Equity Funds</a>.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Multiples</span>$$\begin{aligned}TVPI &= \frac{\sum D_t + NAV_T}{\sum C_t}\\ DPI &= \frac{\sum D_t}{\sum C_t},\quad RVPI = \frac{NAV_T}{\sum C_t}\end{aligned}$$</div>
<div class="fcard"><span class="flabel">PME ratio</span>$$\begin{aligned}FV(D) &= \sum D_t\,\frac{I_T}{I_t},\quad FV(C) = \sum C_t\,\frac{I_T}{I_t}\\ PME &= \frac{FV(D) + NAV_T}{FV(C)}\end{aligned}$$</div></div>
<p>A PME ratio above 1 means: the fund has beaten the index. It needs no internal rate, so there is always exactly one result. The older variant compares two internal rates (fund and hypothetical index account) and inherits their problems: the index account may go negative, and there may be no solution. Three variants with the same fund: <a href="#/caia2rm/benchapp">Applied Benchmarking</a>.</p>
<table class="t"><tr><th>Measure</th><th>Time value</th><th>Market</th><th>Easily influenced?</th></tr>
<tr><td>IRR</td><td>yes</td><td>no</td><td>yes: credit line, early exits</td></tr>
<tr><td>TVPI</td><td>no</td><td>no</td><td>through NAV</td></tr>
<tr><td>DPI</td><td>no</td><td>no</td><td>hardly: cash is cash</td></tr>
<tr><td>PME ratio</td><td>via index</td><td>yes</td><td>through choice of index</td></tr>
<tr><td>NPV</td><td>yes</td><td>via discount rate</td><td>through discount rate</td></tr></table>
<h4>Benchmarking against peers, and pooling</h4>
<p>A classic comparison places the interim rate of a fund among funds of the same year and type: above the upper quartile, median, lower quartile. Whoever is “top quartile” may drop down in another measure or with another database.</p>
<viz pool>`],
      ['ls-case', 'Case against private equity', 'The case against private equity, and the defence', T`
<viz case>
<table class="t"><tr><th>Prosecution</th><th>Defence</th></tr>
<tr><td>Reported internal rates exaggerate: early successes, credit lines, no reinvestment</td><td>Serious investors look at multiples and PME</td></tr>
<tr><td>Net asset values of old funds were too high; data contain more successful funds</td><td>Newer databases from investors’ records are better</td></tr>
<tr><td>Fees of about 6% a year absorb the added value</td><td>Good managers create more than they cost</td></tr>
<tr><td>Contracts full of conflicts of interest</td><td>Investors negotiate, principles improve</td></tr>
<tr><td>Comparison with large companies flatters; buyouts are leveraged and small</td><td>Even with adjusted indices older vintages did well</td></tr></table>
<p><b>Three findings of research:</b> (1) venture capital did better than buyouts for a long time, but with extreme differences by vintage; (2) outperformance and persistence were lower after 2000 than before; (3) adjusted for risk and after fees not much remains on average.</p>
<p><b>Two principles:</b></p>
<ol>
<li>Use private structures only for fields with <b>outstanding opportunities</b>, and only if <b>excellent managers</b> can be identified and accessed. The structure is right for the best.</li>
<li>For <b>ordinary managers</b> or modest opportunities use listed structures: protection, low costs, liquidity.</li></ol>
<viz choice>`],
      ['ls-prac', 'In practice', 'How is it done in practice? Report to the board', T`
<ol class="steps">
<li><b>Question</b><span class="who">board of a foundation</span><p>“Has our private equity programme been worthwhile?” 14 funds, 2008–2020.</p></li>
<li><b>Data</b><span class="who">analyst</span><p>All calls and distributions by day; net asset values of the last audited statement.</p></li>
<li><b>First number</b><p>Pooled internal rate 13.1%. The board is pleased.</p></li>
<li><b>Second number</b><p>TVPI 1.62, DPI 0.94: a third of the value exists only on paper.</p></li>
<li><b>Third number</b><p>PME ratio against large companies 1.02, against an index of small companies 1.09.</p></li>
<li><b>Adjustments</b><p>Without credit lines the internal rate falls to 11.8%. With a beta of 1.3 the ratio falls to 0.95.</p></li>
<li><b>By fund</b><p>Three of 14 funds yielded 80% of the gain, two of them with a manager who will not be raising from foundations of this size any more.</p></li>
<li><b>Decision</b><p>Programme reduced to managers with direct access; the rest goes into listed small companies.</p></li>
</ol>`],
    ],
    viz: { client: vizClient, reit: vizReit, two: vizTwo, multi: vizMulti, scale: vizScale, pool: vizPool, case: vizCase, choice: vizChoice },
    qa: [
      ['Explain why an illiquidity premium should exist, and why it may be small.', 'Investors demand compensation for trading costs and particularly for the risk that liquidity disappears in crises, when they need it. But patient investors with long horizons spread the costs over many years and require little. If they dominate a market, competition reduces the premium. Empirically it is a few basis points for government bonds and significant for shares mainly among the smallest companies.', ['cost and systematic risk', 'clientele', 'evidence']],
      ['Give two explanations for the divergence between private and listed real estate indices in 2008–2009.', 'First, listed prices reflect true values, magnified by leverage, whereas appraisals lag and smooth. Second, listed prices suffered from contagion by the share market, which had nothing to do with property, while appraisals reflected fundamental values. Studies show that listed prices lead and appraisals follow, supporting the first in part; the question is not finally settled.', ['smoothing', 'contagion', 'lead–lag']],
      ['Name four problems of the internal rate of return in evaluating private funds.', 'There may be several solutions or none if flows change sign repeatedly; scale is ignored; duration is ignored; and it can be raised by subscription lines or early exits. In addition the interim rate depends on estimated net asset values. Therefore multiples, PME and NPV should be used alongside.', ['multiple or none', 'scale and timing', 'manipulation']],
      ['Compare simple average, commitment-weighted average, pooled and time-zero pooled IRR.', 'Simple average: each fund counts equally; shows selection skill. Commitment weighted: shows whether size decisions were good. Pooled by calendar time: internal rate of the investor’s actual total cash flow. Time-zero: all funds are treated as if started on the same date, which removes effects of the starting year, but makes a public market comparison impossible.', ['four definitions', 'purpose', 'limits']],
      ['Summarise the case against private equity and state when private structures are nevertheless appropriate.', 'Against: returns are overstated by IRR, valuation and selection bias; fees of about 6% absorb the value created; contracts involve conflicts of interest; after adjustment for risk the average lags behind. Appropriate: in fields with outstanding opportunities, where active ownership creates value, and if excellent managers can be identified and accessed. For everything else listed structures are cheaper.', ['overstated returns', 'fees', 'two principles']],
    ],
    probs: [
      ['Holding period (3 points)', 'A liquid asset costs 1% to buy and sell, an illiquid one 8%. The latter yields 1.2 points more a year before costs. Yearly costs with 2 and 10 years? From which holding period does the illiquid one pay?', [
        ['2 years', T`$$0.5\%\ \text{and}\ 4.0\%$$`],
        ['10 years', T`$$0.1\%\ \text{and}\ 0.8\%$$`],
        ['Break-even', T`$$\frac{8\% - 1\%}{1.2\%} = 5.8\ \text{years}$$`]]],
      ['Removing leverage (3 points)', 'REITs returned 10.9% a year with 40% debt at 5%. A private index without debt returned 8.4%; fund fees 2%. Compare.', [
        ['REIT assets', T`$$0.6\cdot 10.9\% + 0.4\cdot 5\% = 8.54\%$$`],
        ['Private after fees', T`$$8.4\% - 2\% = 6.4\%$$`],
        ['Difference', T`$$+2.1\ \text{points for the listed structure}$$`]]],
      ['Multiples and PME (5 points)', 'Calls: 100 (year 0), 60 (year 1). Distributions: 20 (year 2), 80 (year 3). NAV in year 4: 140. Index: 100, 90, 108, 115, 125. TVPI, DPI, RVPI, PME ratio?', [
        ['Multiples', T`$$TVPI = \tfrac{240}{160} = 1.50;\ \ DPI = \tfrac{100}{160} = 0.625;\ \ RVPI = \tfrac{140}{160} = 0.875$$`],
        ['Paid in', T`$$FV(C) = 100\cdot\tfrac{125}{100} + 60\cdot\tfrac{125}{90} = 208.3$$`],
        ['Distributed', T`$$FV(D) = 20\cdot\tfrac{125}{108} + 80\cdot\tfrac{125}{115} = 110.1$$`],
        ['Ratio', T`$$\frac{110.1 + 140}{208.3} = 1.20:\ \text{better than the index}$$`]]],
      ['Subscription line (4 points)', 'An investment of 100 in year 0 brings 165 in year 5. IRR? Now the fund finances it for three years by credit at 5% simple interest and calls the capital including interest in year 3. IRR and profit?', [
        ['Without', T`$$1.65^{1/5} - 1 = 10.5\%;\ \text{profit } 65$$`],
        ['Call in year 3', T`$$100\cdot(1 + 3\cdot 5\%) = 115$$`],
        ['With', T`$$(165/115)^{1/2} - 1 = 19.8\%;\ \text{profit } 50$$`],
        ['Interpretation', 'The rate nearly doubles, although the investor earns less.']]],
      ['Scale (3 points)', 'A: −10 today, +14.5 in one year. B: −100 today, +180 in four years. IRR and NPV at 10%? Which one, if only one is possible?', [
        ['A', T`$$45\%;\quad 14.5/1.1 - 10 = 3.2$$`],
        ['B', T`$$1.8^{1/4} - 1 = 15.8\%;\quad 180/1.1^4 - 100 = 22.9$$`],
        ['Choice', 'B: more wealth, despite the lower rate.']]],
    ],
    vignette: '<p><b>Case.</b> Consultant Leopold Varga reviews two funds for the Halden Savings Institution. <b>Fund A</b> (million): −80, −40, +30, +60 in years 0 to 3 and a net asset value of 110 in year 4; interim IRR 18.3%. The share index stood at 100, 110, 105, 120, 132. <b>Fund B</b>: −3 in year 0, +4.2 in year 1.</p><p>The manager of A writes: “With our credit line we were able to raise the net IRR to 24%. We belong to the top quartile, and our investors harvest the illiquidity premium.” Halden also owns REITs (+11% a year with 40% debt at 5%) and a private property fund (+8% before fees of 2%, without debt).</p>',
    mcq: [
      ['TVPI of Fund A:', ['1.67', '0.75', '0.92', '1.83'], 0, '(90 + 110) / 120.'],
      ['DPI of Fund A:', ['0.75', '1.67', '0.92', '1.33'], 0, '90 / 120.'],
      ['FV(C) of Fund A at the index:', ['153.6', '120.0', '158.4', '132.0'], 0, '80 · 1.32 + 40 · 132/110.'],
      ['PME ratio of Fund A:', ['1.39', '1.67', '0.68', '1.12'], 0, '(37.7 + 66 + 110) / 153.6.'],
      ['Fund B has an IRR of 40%. Why does it not follow that it was the better investment?', ['amount and duration are tiny', 'its IRR has two solutions', 'it has no NAV', 'its PME is negative'], 0, 'NPV at 10%: 0.8 million.'],
      ['Raising the IRR by a credit line normally:', ['reduces the profit of the investor by the interest', 'raises the multiple', 'reduces risk', 'raises the PME ratio in any case'], 0, 'Interest is a cost that investors finally bear. Only the ratio calculated with time looks better.'],
      ['The credit line lowers the IRR if:', ['the investment earns less than the credit costs', 'interest rates fall', 'the fund is large', 'the call takes place early'], 0, 'Every loan helps only if the money earns more than it costs. This also applies to the IRR.'],
      ['REIT return without leverage:', ['8.6%', '11.0%', '6.6%', '7.0%'], 0, '0.6 · 11 + 0.4 · 5.'],
      ['Compared with the private fund after fees the REITs were:', ['2.6 points better', '3.0 points better', '0.6 points better', '1.4 points worse'], 0, '8.6 − 6.0.'],
      ['The clientele argument implies that the illiquidity premium:', ['shrinks when patient investors dominate', 'rises with the horizon of investors', 'is equal to the fees', 'exists only for REITs'], 0, 'Whoever has time does not need compensation for waiting. If such investors set the price, little of the premium remains.'],
      ['For which pooled measure is a public market comparison impossible?', ['time-zero pooling', 'calendar-time pooling', 'a single fund', 'none'], 0, 'Flows of different years in one column.'],
      ['According to the two principles of the chapter an average manager in a field with modest opportunities should be accessed through:', ['listed structures', 'a blind pool', 'co-investments', 'an annex fund'], 0, 'Without special skill and with small opportunities the high fees of private funds are not worth it. Listed access is cheap and liquid.'],
    ],
    sum: {
      formulas: [['net return', 'gross return − trading cost / holding period', ''], ['unlevered return', T`$(1 - d)\,r_E + d\,r_D$`, ''], ['TVPI = DPI + RVPI', T`$(\sum D_t + NAV_T)/\sum C_t$`, ''], ['PME ratio', T`$(FV(D) + NAV_T)/FV(C)$`, 'above 1: better than the index'], ['number of IRRs', 'at most the number of sign changes', '']],
      mistakes: [['Illiquid = higher return.', 'Hardly provable after fees.'], ['Smooth values = low risk.', 'Measured rarely.'], ['Averaging IRRs.', 'Pool the flows.'], ['Highest IRR = best fund.', 'Look at NPV, multiple, PME.']],
      terms: [['price discovery', 'where new information enters prices first'], ['contagion', 'transfer of fluctuations from another market'], ['off the run', 'older, less traded issue'], ['persistence', 'good managers remain good'], ['vintage year', 'starting year of a fund'], ['selection bias', 'only some funds report']],
      goals: [['Illiquidity premium', '<a href="#ls-ill">Part 1</a>, T1, P1'], ['Real estate comparison', '<a href="#ls-re">Part 2</a>, T2, P2'], ['IRR and PME', '<a href="#ls-irr">Part 3</a>, T3–T4, P3–P5'], ['Case against private equity', '<a href="#ls-case">Part 4</a>, T5']],
      note: 'Previous: <a href="#/caia2ac/private">Access through Private Structures</a>. Next: <a href="#/caia2ac/token">Tokenisation of Real Assets</a>. Related: <a href="#/caia2et/tarevisited">Takahashi and Alexander Revisited</a>.',
    },
    defs: { D: ['Distribution in year t', ''], C: ['Contribution (call) in year t', ''], N: ['Net asset value at time T', ''], II: ['Interim internal rate of return', 'until time T'], T: ['Present time', 'last year of the calculation'], It: ['Index at time t', ''], IT: ['Index at time T', ''], FD: ['Final value of the distributions', 'grown with the index'], FC: ['Final value of the contributions', 'grown with the index'], d: ['Debt share', ''], rE: ['Return on equity', ''], rD: ['Cost of debt', ''] },
    symbols: [['D_t', 'D'], ['C_t', 'C'], ['NAV_T', 'N'], ['NAV', 'N'], ['IIRR_T', 'II'], ['T', 'T'], ['I_t', 'It'], ['I_T', 'IT'], ['FV(D)', 'FD'], ['FV(C)', 'FC'], ['d', 'd'], ['r_E', 'rE'], ['r_D', 'rD']],
    terms: [['subscription line', 'Bank loan of the fund secured by the commitments of investors.'], ['bid–ask spread', 'Difference between buying and selling price.'], ['appraisal', 'Estimated value of a property.'], ['upper quartile', 'Value exceeded by a quarter of the funds.'], ['net present value', 'Sum of discounted flows.'], ['leverage', 'Use of borrowed money.']],
  });
})();
