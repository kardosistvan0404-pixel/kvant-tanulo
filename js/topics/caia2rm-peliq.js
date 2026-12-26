/* CAIA Level II · Risk and Risk Management · Private Equity Liquidity Management (topic of the earlier edition)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s0 = sp(n0), s1 = sp(n1);
  const CALL = [0.25, 0.28, 0.2, 0.12, 0.07, 0.04, 0.02, 0.01, 0.01, 0, 0, 0], DIST = [0, 0.02, 0.06, 0.13, 0.22, 0.28, 0.27, 0.22, 0.17, 0.12, 0.07, 0.04];

  function vizJ(root) {
    const f = frame(root, 'Two funds instead of one', 'Commitments of 100 in total. Cumulative cash flow with one fund, and with two halves started some years apart.');
    const g = slider(f.ctr, { label: 'Years between the two funds', min: 0, max: 6, step: 1, value: 3, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Success (multiple relative to the base case)', min: 0.4, max: 1.8, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const cf = t => t >= 0 && t < 12 ? DIST[t] * k.value - CALL[t] : 0, A = [[0, 0]], B = [[0, 0]]; let a = 0, b = 0; for (let t = 0; t < 18; t++) { a += 100 * cf(t); b += 50 * cf(t) + 50 * cf(t - g.value); A.push([t + 1, a]); B.push([t + 1, b]); }
      const v = A.concat(B).map(d => d[1]), lo = Math.min(...v), m1 = Math.min(...A.map(d => d[1])), m2 = Math.min(...B.map(d => d[1]));
      draw(f.plot, { height: 210, x: { domain: [0, 18], label: 'Year', format: n0 }, y: { domain: [lo * 1.1, Math.max(5, ...v) * 1.1], label: 'Cumulative cash flow', format: n0 }, legend: [{ label: 'one fund', color: MUTED }, { label: 'two funds', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: A, color: MUTED, width: 2.6, dash: true }, { type: 'line', data: B, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Largest amount tied up: one fund <b>${n0(-m1)}</b>, two funds <b>${n0(-m2)}</b> of 100 committed</span>`;
      explain(f.calc, [
        ['Even one fund never has the full commitment at work:', T`${F(-m1, 0)}\ \text{of } 100`],
        ['With time between them distributions from the first fund pay for calls of the second. This is the basis of overcommitment, and of a programme that finances itself.', null],
      ]);
    }
    upd();
  }

  function vizOver(root) {
    const f = frame(root, 'Overcommitment: gain and danger', 'Resources of 100. Steady yearly commitments; 500 simulated programmes with varying distributions.');
    const o = slider(f.ctr, { label: 'Overcommitment ratio', min: 0.8, max: 2, step: 0.05, value: 1.4, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Depth of a crisis (distributions fall by)', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Credit line', min: 0, max: 40, step: 5, value: 0, format: n0 }, upd);
    function upd() {
      const R = rng(3), sim = (x, N) => { let sh = 0, inv = 0, cnt = 0; for (let i = 0; i < N; i++) { const st = 3 + Math.floor(R() * 7), f1 = 0.8 + 0.4 * R(); let cash = 100, nav = 0, bad = false; for (let t = 0; t < 14; t++) { let call = 0, dis = 0; for (let v = Math.max(0, t - 11); v <= t; v++) { const cm = (v < 4 ? 0.25 : 0.12) * 100 * x; call += cm * CALL[t - v]; dis += cm * DIST[t - v] * f1; } if (t === st || t === st + 1) dis *= 1 - c.value; cash += dis - call; nav += call - dis * 0.62; if (cash < -b.value) bad = true; if (t >= 3 && t < 9) { inv += Math.min(1.5, (100 - cash) / 100); cnt++; } if (cash > 100) cash = 100; } if (bad) sh++; } return [sh / N, inv / cnt]; }, X = linspace(0.8, 2, 12), D = X.map(x => [x, sim(x, 200)]), me = sim(o.value, 600);
      draw(f.plot, { height: 200, x: { domain: [0.8, 2], label: 'Commitments / resources', format: p0 }, y: { domain: [0, 1.25], label: '', format: p0 }, legend: [{ label: 'share of resources at work (years 4–9)', color: C3 }, { label: 'probability of a shortage', color: C2 }], series: [{ type: 'line', data: D.map(([x, y]) => [x, Math.min(1.25, y[1])]), color: C3, width: 3 }, { type: 'line', data: D.map(([x, y]) => [x, y[0]]), color: C2, width: 3 }, { type: 'vline', value: o.value, color: MUTED, dash: true }] });
      f.out.innerHTML = `<span>At work on average: <b>${p0(me[1])}</b></span><span>Probability of a shortage at least once: <b>${p0(me[0])}</b></span>`;
      explain(f.calc, [
        ['Ratio:', T`\frac{\text{commitments}}{\text{resources}} = \frac{${F(100 * o.value, 0)}}{100} = ${P(o.value, 0)}`],
        ['If at most 70% of commitments are usually drawn at the same time:', T`1/0.70 = 143\%`],
        ['Below this the money lies idle, above it one relies on punctual distributions. A crisis tests this assumption for all funds at once; a credit line moves the limit but costs money and can be cancelled.', null],
      ]);
    }
    upd();
  }

  function vizTot(root) {
    const f = frame(root, 'The return on all the money', 'Private equity earns well, reserves earn little. What counts is the total.');
    const w = slider(f.ctr, { label: 'Share actually invested', min: 0.2, max: 1, step: 0.05, value: 0.55, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'IRR of the funds', min: 0, max: 0.25, step: 0.01, value: 0.15, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Return of the reserve', min: 0, max: 0.09, step: 0.005, value: 0.025, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Return on listed shares', min: 0, max: 0.12, step: 0.005, value: 0.08, format: p1 }, upd);
    function upd() {
      const t = w.value * r.value + (1 - w.value) * c.value;
      f.plot.innerHTML = bars([['Funds', r.value, C1], ['Reserve', c.value, MUTED], ['Total', t, C3], ['Listed shares', s.value, C4]].map(([l, v, q]) => ({ label: l, off: 0, w: v * 330, color: q, text: p1(v) })));
      f.out.innerHTML = `<span>Advantage over shares: <b>${h1(t - s.value)}</b></span><span>Break-even invested share: <b>${r.value > c.value ? (x => x > 1 ? 'over 100%' : x < 0 ? '0%' : p0(x))((s.value - c.value) / (r.value - c.value)) : '–'}</b></span>`;
      explain(f.calc, [
        ['Total:', T`${F(w.value, 2)}\cdot ${P(r.value, 0)} + ${F(1 - w.value, 2)}\cdot ${P(c.value, 1)} = ${P(t, 1)}`],
        ['A 15% fund does not make a 15% programme. Three levers: overcommitment, a better investment of the reserve (e.g. in shares, with risk), and secondary purchases, which are invested at once. (Approximation: IRR is treated as a yearly return.)', null],
      ]);
    }
    upd();
  }

  function vizGrid(root) {
    const f = frame(root, 'Estimating one exit', 'Three amounts and three dates with probabilities; what comes in within the next year?');
    const a = slider(f.ctr, { label: 'Probability of the low amount (20)', min: 0, max: 0.6, step: 0.05, value: 0.25, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Probability of the high amount (70)', min: 0, max: 0.4, step: 0.05, value: 0.25, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Exit in the first half-year', min: 0, max: 0.4, step: 0.05, value: 0.15, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'In the second half-year', min: 0, max: 0.3, step: 0.05, value: 0.3, format: p0 }, upd);
    const z = slider(f.ctr, { label: 'In the following year', min: 0, max: 0.3, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const A = [[20, a.value], [40, 1 - a.value - b.value], [70, b.value]], D = [x.value, y.value, z.value], rest = 1 - D.reduce((p, q) => p + q, 0), e = A.reduce((s, [v, p]) => s + v * p, 0);
      f.plot.innerHTML = table(['Amount', 'Half-year 1', 'Half-year 2', 'Following year', 'Later or never'], A.map(([v, p]) => [n0(v)].concat(D.map(d => p1(p * d)), [p1(p * rest)])).concat([['Expected amount', ...D.map(d => n1(e * d)), n1(e * rest)]]), [3]);
      f.out.innerHTML = `<span>Expected within 12 months: <b>${n1(e * (x.value + y.value))}</b></span><span>Probability of receiving nothing by then: <b>${p0(1 - x.value - y.value)}</b></span>`;
      explain(f.calc, [
        ['Expected amount of the exit:', T`${F(a.value, 2)}\cdot 20 + ${F(1 - a.value - b.value, 2)}\cdot 40 + ${F(b.value, 2)}\cdot 70 = ${F(e, 1)}`],
        ['Times the probability of the date:', T`${F(e, 1)}\cdot(${F(x.value, 2)} + ${F(y.value, 2)}) = ${F(e * (x.value + y.value), 1)}`],
        ['The probabilities of the amounts add up to 1, those of the dates need not: the exit may fail altogether. With ten companies there are already 9 to the power of 10, i.e. about 3.5 billion, combinations, so one simulates.', null],
      ]);
    }
    upd();
  }

  function vizDef(root) {
    const f = frame(root, 'Paying, selling or defaulting?', 'Stake with net asset value of 40 and undrawn commitments. Comparison from the investor’s point of view.');
    const u = slider(f.ctr, { label: 'Undrawn commitments', min: 0, max: 100, step: 5, value: 50, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Expected present value per 1 still paid in', min: 0.3, max: 1.6, step: 0.05, value: 0.9, format: n2 }, upd);
    const q = slider(f.ctr, { label: 'Penalty: part of the stake lost', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Discount on the secondary market', min: 0, max: 0.8, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const A = [40 + u.value * (v.value - 1), 40 * (1 - d.value), 40 * (1 - q.value)], N = ['Pay on', 'Sell the stake', 'Default'], z = 30, k = 0.6, b = A.indexOf(Math.max(...A));
      f.plot.innerHTML = bars(N.map((l, i) => ({ label: l, off: A[i] < 0 ? Math.max(0, z + A[i] * k) : z, w: Math.min(A[i] < 0 ? z : 70, Math.abs(A[i]) * k), color: [C1, C4, C2][i], text: s1(A[i]) })));
      f.out.innerHTML = `<span>Highest by calculation: <b>${N[b]}</b></span>${b === 2 ? '<span>But: reputation, lawsuits, no access to later funds are not included</span>' : ''}`;
      explain(f.calc, [
        ['Paying on:', T`40 + ${u.value}\cdot(${F(v.value, 2)} - 1) = ${F(A[0], 1)}`],
        ['Selling and default:', T`40\cdot(1 - ${F(d.value, 2)}) = ${F(A[1], 1)};\qquad 40\cdot(1 - ${F(q.value, 2)}) = ${F(A[2], 1)}`],
        ['Default is an option with the penalty as exercise price. For this reason partnership agreements threaten with loss of the entire stake: a young fund with a small net asset value and many undrawn commitments would otherwise be left too easily.', null],
      ]);
    }
    upd();
  }

  function vizLem(root) {
    const f = frame(root, 'The lemon problem on the secondary market', 'Funds are worth between 50 and 120. Sellers know the value, buyers only the average of what is offered.');
    const k = slider(f.ctr, { label: 'Sellers forced to sell (whatever the price)', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Part of the value the buyer can recognise', min: 0, max: 0.9, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      let p = 85; const H = [[0, p]]; for (let t = 1; t <= 15; t++) { const c = Math.max(50, Math.min(120, i.value < 1 ? 50 + (p - 50) / (1 - i.value * 0.7) : 120)), sh = (c - 50) / 70, vol = (1 - k.value) * sh, avg = (vol * (50 + c) / 2 + k.value * 85) / Math.max(1e-9, vol + k.value); p = 0.5 * p + 0.5 * (vol + k.value < 1e-6 ? 50 : avg); H.push([t, p]); }
      draw(f.plot, { height: 180, x: { domain: [0, 15], label: 'Round of negotiation', format: n0 }, y: { domain: [45, 90], label: 'Average price', format: n0 }, series: [{ type: 'hline', value: 85, color: MUTED, dash: true }, { type: 'line', data: H, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Price at the end: <b>${n0(H[15][1])}</b> for an average value of 85</span><span>Discount: <b>${p0(1 - H[15][1] / 85)}</b></span>`;
      explain(f.calc, [
        ['First round: who sells voluntarily at 85?', T`\text{only values below } 85:\ \text{average } \tfrac{50 + 85}{2} = 67.5`],
        ['The good ones withdraw, the average falls, still more withdraw. What helps: known forced sellers (whose motive is not quality) and good information: this is why specialised buyers know the managers personally.', null],
      ]);
    }
    upd();
  }

  const vizFor = root => caseLab(root, 'Estimate, forecast or scenario?', '', [
    ['The sale of a portfolio company has been announced, closing in May: we expect 14 million.', 0, '', 'Known event, short horizon.'],
    ['Funds of vintage 2021 will distribute 22% of commitments in their sixth year, as earlier ones did.', 1, '', 'Extrapolation of the past, medium term.'],
    ['What if the IPO market stays closed for three years?', 2, '', 'Plausible world, not a prediction.'],
    ['Cash flow curve by strategy and age, with Monte Carlo dispersion.', 1, '', 'Statistical.'],
    ['Three partners assess the date of ten possible exits.', 0, '', 'Expert judgement on individual cases.'],
    ['Distributions −70%, calls +20%, shares −40%.', 2, '', 'Stress scenario.'],
  ], ['Estimate (up to about a year)', 'Forecast (1–5 years)', 'Scenario']);

  KT.chapter({
    id: 'caia2rm/peliq', level: 'C2',
    kicker: 'CAIA Level II · Risk and Risk Management · Earlier edition',
    title: 'Private Equity Liquidity Management',
    lead: 'We want 10% in private equity. We commit 10%, and five years later we have six. We commit 15%, and in a crisis we have 13 and no cash. Managing commitments resembles flying a kite: we do not hold it directly, and it reacts late to every movement.',
    tex: T`\text{ratio} = \frac{\htmlClass{c-prem}{\text{commitments}}}{\htmlClass{c-beta}{\text{resources}}}`,
    legend: [['c-prem', 'what we promised'], ['c-beta', 'what we have']],
    story: [
      ['pq-com', '<path d="M8 22 Q22 58 44 50 T112 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M8 22 H112" stroke="currentColor" stroke-width="3"/>', 'Commitments', 'Flows of a fund'],
      ['pq-src', '<path d="M60 58 V30 M20 8 L60 30 L100 8 M60 6 V30" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="30" r="9" fill="var(--hero-accent)"/>', 'Sources of liquidity', 'In what order?'],
      ['pq-for', '<path d="M10 40 L40 30" stroke="currentColor" stroke-width="5"/><path d="M40 30 L110 6 M40 30 L110 28 M40 30 L110 54" stroke="var(--hero-accent)" stroke-width="4"/>', 'Forecasting', 'Estimate, forecast, scenario'],
      ['pq-over', '<rect x="20" y="24" width="60" height="32" fill="currentColor"/><rect x="20" y="8" width="84" height="12" fill="var(--hero-accent)"/>', 'Overcommitment', 'More than we have'],
    ],
    secs: [
      ['pq-theory', 'Theory', 'Theory: steering with delay', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Capital call (drawdown)</b><p>Demand for part of the commitment, payable within about 10 days.</p></div>
<div><b>Distribution</b><p>Payment of the fund to investors.</p></div>
<div><b>Funding risk</b><p>Being unable to pay a call; also called default risk.</p></div>
<div><b>Exit risk</b><p>Being unable to leave at the desired time or only cheaply.</p></div>
<div><b>Overcommitment</b><p>Committing more than the resources set aside.</p></div>
<div><b>Self-funding programme</b><p>Distributions cover new calls.</p></div>
<div><b>Secondary market</b><p>Sale of existing stakes to other investors.</p></div>
<div><b>Commitment steering</b><p>Planning new commitments so that the allocation reaches its target.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1970 George Akerlof published a paper on used cars, after three journals had rejected it: one editor found it trivial, another thought that if it were right, economics would have to change. If the seller knows that the car is a “lemon” and the buyer does not, the buyer offers only an average price; owners of good cars then withdraw, and in the end no trade may take place at all. In 2001 he received the Nobel Prize. The market for fund stakes has the same problem: why are you selling, if it is so good? <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: commitment is not investment</h3>
<p>Money is called over years, and before all of it has been called distributions begin. So a fund never has the entire commitment at work, on average only about 60–70%. Whoever compares commitments with the target will always hold too little; whoever compensates by committing more takes a funding risk. The art lies between the two.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Flows resemble those of the past.</b> In 2009 distributions fell to a fraction of usual levels.</p>
<p><b>2. The reserve keeps its value.</b> Only if it is not in shares.</p>
<p><b>3. Credit lines are available.</b> Banks cancel them when everybody wants them.</p>
<p><b>4. Funds are independent.</b> Their exits depend on the same market.</p>
</div>`],
      ['pq-com', 'Commitments', 'The cash flows of a programme', T`
<viz j>
<p><b>Two sources of illiquidity risk:</b> <i>funding risk</i> on the way in, <i>exit risk</i> on the way out. The illiquidity of funds is <b>structural</b>, laid down in the contract, not a passing condition of the market.</p>
<p>The manager decides on date and amount of calls; exits depend on buyers, stock exchanges, credit. Follow-on investments may lead to calls even after the investment period.</p>
<viz tot>`],
      ['pq-src', 'Sources', 'Sources of liquidity', T`
<ol>
<li><b>Credit line:</b> short to medium term, secured with assets; costs a commitment fee, and a mismatch with ten-year funds.</li>
<li><b>Maturing bonds:</b> maturities adjusted to expected calls; the longer, the higher the yield and the uncertainty.</li>
<li><b>Sale of other assets,</b> e.g. listed shares: possibly at poor prices.</li>
<li><b>Sale of fund stakes</b> on the secondary market: needs the manager’s consent, takes months, discount.</li>
<li><b>Distributions</b> of other funds: the cheapest and least certain source.</li></ol>
<viz lem>
<viz def>
<p>The last resort is <b>default</b>: loss of voting rights and of a large part of the stake, continued liability, damages; and the reputation is ruined. In 2008 managers often preferred to reduce or postpone calls rather than force large investors into default.</p>
<p><b>What to do with undrawn money?</b> If it lies in bills, it lowers the total return; if in shares, it falls exactly when it is needed. A reasonable compromise: money for the next 12 months in short bonds, the rest graded by maturity.</p>`],
      ['pq-for', 'Forecasting', 'Forecasting cash flows', T`
<table class="t"><tr><th></th><th>Estimate</th><th>Forecast</th><th>Scenario</th></tr>
<tr><td>Horizon</td><td>3–12 months</td><td>1–5 years</td><td>any</td></tr>
<tr><td>Basis</td><td>single companies, talks with managers, pipeline</td><td>statistics by strategy, age, vintage</td><td>consistent stories</td></tr>
<tr><td>Purpose</td><td>accuracy, daily treasury</td><td>steering commitments</td><td>preparation, stress</td></tr></table>
<viz for>
<viz grid>
<p><b>Four inputs</b> of professional models: market data; expert judgement; actual data of the funds held; model. Values of exits can be estimated better than their dates. With a preferred return and catch-up, distributions to investors are not proportional to exits.</p>
<p>The best-known forecasting model is the one of Takahashi and Alexander (Yale): simple, deterministic, with six inputs. It is developed fully in the chapter <a href="#/caia2rm/pacing">Commitment Pacing and Cash Flows</a>.</p>`],
      ['pq-over', 'Overcommitment', 'Overcommitment', T`
<div class="fcard"><span class="flabel">Overcommitment ratio</span>$$\text{ratio} = \frac{\text{total commitments}}{\text{resources available for commitments}}$$</div>
<viz over>
<p>Funds of funds usually work with 110–140%. Preconditions: diversification over several vintages; good forecasts; further sources of money; discipline in good times, when distributions are abundant and overcommitment appears free.</p>
<p><b>The trap of the self-funding programme:</b> in a boom distributions exceed calls, the allocation falls below target, so one commits more. A few years later calls come and distributions fail to appear.</p>
<p><b>Warning example:</b> several listed funds of funds with ratios of up to about 150% had to raise emergency capital, or sell stakes at large discounts, in 2008–2009.</p>`],
      ['pq-prac', 'In practice', 'How is it done in practice? Treasury of a foundation, autumn', T`
<ol class="steps">
<li><b>Position</b><span class="who">treasurer</span><p>Commitments 310, of which 170 undrawn; resources 120, line 30. Ratio 142%.</p></li>
<li><b>Twelve months</b><p>19 funds examined one by one: calls 64, distributions 71 expected.</p></li>
<li><b>Dispersion</b><p>Simulation: net between −38 and +42 (90%).</p></li>
<li><b>Scenario</b><p>No exits for a year, calls +15%: −74. Reserve is enough, for one year.</p></li>
<li><b>Two years of it</b><p>−121: the line would be needed in full, and 1 million would be missing.</p></li>
<li><b>Measures</b><p>New commitments 40 instead of 65 in the coming year; line extended for three years while no one needs it.</p></li>
<li><b>Sale</b><p>Two old stakes (18) are sold at 92% of net asset value in a good market.</p></li>
<li><b>Calendar</b><p>Every Monday: calls announced, expected exits, balance. One page.</p></li>
</ol>`],
    ],
    viz: { j: vizJ, over: vizOver, tot: vizTot, grid: vizGrid, def: vizDef, lem: vizLem, for: vizFor },
    qa: [
      ['Distinguish funding risk and exit risk.', 'Funding risk is the danger of being unable to pay calls: caused by overcommitment, missing distributions or falling reserves; the consequence is default with loss of the stake. Exit risk means that the investor cannot leave the fund at the time desired, or only at a discount on the secondary market. Both occur in crises, and reinforce one another.', ['calls', 'sale', 'crisis']],
      ['Name five sources for financing calls, with a drawback of each.', 'Credit line: cost, may be cancelled. Maturing bonds: low return. Sale of listed assets: price at that moment. Sale of fund stakes: discount, consent, delay. Distributions of other funds: uncertain, dry up precisely in a crisis.', ['line, bonds', 'sales', 'distributions']],
      ['Why does overcommitment make sense, and when does it become dangerous?', 'A fund never has all commitments invested, since calls are spread over years and distributions begin early; without overcommitment much money would earn little. It becomes dangerous if vintages are concentrated, if distributions of all funds fail to appear at once, or if there are no further sources of money.', ['idle money', 'common shock', 'backup sources']],
      ['Compare estimates, forecasts and scenarios in planning cash flows.', 'Estimates examine individual companies and events for the next months. Forecasts extrapolate statistical patterns by age and strategy over years. Scenarios describe consistent possible worlds without claiming to be the most likely; they serve for preparation. Good planning combines all three, by horizon.', ['short, individual', 'statistical', 'what if']],
      ['Explain the lemon problem in the secondary market for fund stakes.', 'The seller knows the fund better than the buyer. Buyers offer average prices; owners of good stakes do not sell, so average quality falls and the discount grows. Specialised buyers with information on managers, competition, and known reasons for sale (e.g. regulation) reduce it.', ['asymmetric information', 'good ones withdraw', 'remedies']],
    ],
    probs: [
      ['Overcommitment (2 points)', 'Resources 250; commitments exceed them by 75. Ratio? If at most 72% of commitments are drawn at the same time, what is the largest amount tied up?', [
        ['Ratio', T`$$325/250 = 130\%$$`],
        ['Tied up', T`$$0.72\cdot 325 = 234 \lt 250$$`]]],
      ['Total return (3 points)', 'On average 58% of the money is in funds with 16%, the rest at 3%. Total return? What invested share is needed for 12%?', [
        ['Total', T`$$0.58\cdot 16 + 0.42\cdot 3 = 10.5\%$$`],
        ['Share', T`$$\frac{12 - 3}{16 - 3} = 69\%$$`]]],
      ['Estimate grid (4 points)', 'Exit amounts 30, 50, 90 with probabilities 0.3, 0.5, 0.2. Dates: within 6 months 0.2, 6–12 months 0.25, second year 0.35. Expected amount within 12 months? Probability of receiving 90 in the first 6 months? What does the missing 0.2 mean?', [
        ['Amount', T`$$9 + 25 + 18 = 52$$`],
        ['12 months', T`$$52\cdot 0.45 = 23.4$$`],
        ['90 at once', T`$$0.2\cdot 0.2 = 4\%$$`],
        ['0.2', 'Later or no exit at all.']]],
      ['Default or sale? (3 points)', 'Net asset value 25, undrawn 60. Each 1 paid in is expected to be worth 0.75. Default costs 100% of the stake; secondary discount 45%. Best choice?', [
        ['Pay', T`$$25 + 60\cdot(-0.25) = 10$$`],
        ['Sell', T`$$25\cdot 0.55 = 13.75\ \text{(the buyer takes over the commitments)}$$`],
        ['Default', '0, plus damage to reputation.'],
        ['Choice', 'Sell.']]],
      ['Recommend (3 points)', 'A fund of funds has a ratio of 155%, 60% of its commitments are from two vintages, no credit line. The IPO market is weakening. Recommendations?', [
        ['Now', 'Secure a credit line while it is offered; stop new commitments.'],
        ['Soon', 'Sell mature stakes in part, before others do.'],
        ['Later', 'Spread vintages; limit of e.g. 125%, tied to the forecast.']]],
    ],
    vignette: '<p><b>Case.</b> The Selwyn Foundation has set aside 160 million for private equity and committed 232 million, 70% of it in the last two years. In the reserve there are 60 million, half in listed shares. Treasurer Imani Kestrel expects calls of 58 million and distributions of 35 million next year. “Our programme has financed itself for three years,” says the chair, and suggests further commitments of 50 million.</p><p>The best-known fund, in which they have a net asset value of 20 million and 30 million undrawn, disappoints: each 1 paid in is expected to be worth 0.8. The agreement provides for loss of 75% of the stake on default. A secondary buyer would pay 70% of net asset value.</p>',
    mcq: [
      ['Overcommitment ratio at present:', ['145%', '69%', '45%', '176%'], 0, '232 / 160.'],
      ['After the chair’s proposal:', ['176%', '145%', '161%', '131%'], 0, '282 / 160.'],
      ['Net need in the coming year by plan:', ['23 million', '58 million', '93 million', '35 million'], 0, '58 − 35.'],
      ['Without distributions and with shares −40%, cash left after calls of 58 million:', ['−10 million', '+2 million', '+48 million', '−58 million'], 0, '30 + 30 · 0.6 − 58.'],
      ['What makes the ratio particularly dangerous?', ['concentration of commitments in two years', 'the number of trustees', 'the high IRR', 'the credit line'], 0, 'Funds of the same age call simultaneously and do not yet return anything. With commitments spread over years one could pay for the other.'],
      ['The statement of the chair describes:', ['good times, in which overcommitment appears harmless', 'proof of low risk', 'an arbitrage', 'the lemon problem'], 0, 'Distributions depend on open exit markets. If they close, calls remain.'],
      ['Value of paying on in the disappointing fund:', ['14 million', '20 million', '26 million', '5 million'], 0, '20 + 30 · (−0.2).'],
      ['Value of selling and of defaulting:', ['14 and 5 million', '6 and 15 million', '14 and 15 million', '20 and 0 million'], 0, '20 · 0.7; 20 · 0.25.'],
      ['The probabilities of exit dates may add up to less than one, as:', ['the exit may not take place', 'amounts are uncertain', 'of rounding', 'the fund is closed'], 0, 'Some investments fail or cannot be sold. The missing probability stands for this case.'],
      ['Which can be estimated better?', ['the value of an exit than its date', 'the date than the value', 'both exactly', 'neither at all'], 0, 'Value is based on earnings and comparisons. The date depends on markets, buyers and moods.'],
      ['“What if exits are impossible for two years?” is a:', ['scenario', 'forecast', 'estimate', 'guarantee'], 0, 'It is a “what if” question without a probability. A forecast would say what is expected.'],
      ['Structural illiquidity means:', ['it is laid down in the terms of the investment', 'the market is closed for a day', 'the asset is worthless', 'trading costs are zero'], 0, 'The agreement ties money up for ten years. Cyclical illiquidity, on the other hand, passes with the crisis.'],
    ],
    sum: {
      formulas: [['overcommitment ratio', 'total commitments / resources', ''], ['feasible ratio', '1 / largest share drawn at once', 'rule of thumb'], ['total return', T`$w\,r_{PE}+(1-w)\,r_{res}$`, ''], ['expected exit', 'expected amount · probability of the date', '']],
      mistakes: [['Commitment = investment.', 'On average 60–70% is at work.'], ['The self-funding programme is safe.', 'Until distributions stop.'], ['Reserve in shares.', 'It falls when it is needed.'], ['A credit line in a crisis.', 'Arrange it beforehand.']],
      terms: [['drawdown', 'capital call'], ['catch-up', 'phase in which the manager receives most of the profit'], ['treasury', 'management of cash'], ['adverse selection', 'poor quality offers itself'], ['pipeline', 'investments under preparation'], ['commitment fee', 'charge for an unused credit line']],
      goals: [['Commitments', '<a href="#pq-com">Part 1</a>, T1, P2'], ['Sources of liquidity', '<a href="#pq-src">Part 2</a>, T2, T5, P4'], ['Forecasting', '<a href="#pq-for">Part 3</a>, T4, P3'], ['Overcommitment', '<a href="#pq-over">Part 4</a>, T3, P1, P5']],
      note: 'This topic had its own chapter in the 3rd edition. Previous: <a href="#/caia2rm/perisk">Measuring Private Equity Risk</a>. Next: <a href="#/caia2rm/rebalance">Rebalancing Strategies</a>.',
    },
    defs: { w: ['Share actually invested', ''], rP: ['Return of the funds', ''], rR: ['Return of the reserve', ''] },
    symbols: [['w', 'w'], ['r_{PE}', 'rP'], ['r_{res}', 'rR']],
    terms: [['vintages', 'Years in which funds start investing.'], ['catch-up', 'Phase in which the manager receives most of the profit until its share is reached.'], ['preferred return', 'Minimum return investors receive before the manager shares in profit.'], ['IPO', 'First sale of shares on an exchange.'], ['funds of funds', 'Funds that invest in other funds.'], ['Monte Carlo', 'Simulation with random draws.'], ['follow-on', 'Further payment into a company already held.']],
  });
})();
