/* CFA Level III pathway · Portfolio Management · Case Study in Portfolio Management: Institutional
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, normCdf, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h2 = sp(p2);

  function vizPut(root) {
    const f = frame(root, 'What is it worth to be able to sell at any time?', 'Illiquidity as a put option not received. Price if it could be traded freely: 100.');
    const s = slider(f.ctr, { label: 'Volatility', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Years locked in', min: 0.5, max: 10, step: 0.5, value: 3, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Expected return if tradable', min: 0.03, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd);
    const put = x => { const v = s.value * Math.sqrt(x), d = (r.value + s.value ** 2 / 2) * x / v; return 100 * Math.exp(-r.value * x) * normCdf(v - d) - 100 * normCdf(-d); };
    function upd() {
      const g = x => (1 + m.value) / (1 - put(x) / 100) ** (1 / x) - 1 - m.value, X = linspace(0.5, 10, 60), p = put(t.value);
      draw(f.plot, { height: 200, x: { domain: [0, 10], label: 'Years locked in', format: n0 }, y: { domain: [0, Math.max(1, ...X.map(put)) * 1.15], label: 'Discount from 100', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, put(x)]), color: C1, width: 3 }, { type: 'points', data: [[t.value, p]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Price of the illiquid asset: <b>${n1(100 - p)}</b></span><span>Illiquidity premium: <b>${p1(g(t.value))} a year</b></span>`;
      explain(f.calc, [
        ['Price = marketable price − put with a strike of 100:', T`100 - ${F(p, 1)} = ${F(100 - p, 1)}`],
        ['Expected return of the illiquid asset, with the same final value:', T`\frac{${F(1 + m.value, 3)}}{(${F(1 - p / 100, 3)})^{1/${F(t.value, 1)}}} - 1 = ${P(m.value + g(t.value), 1)}`],
        ['Premium:', T`${P(m.value + g(t.value), 1)} - ${P(m.value, 1)} = ${P(g(t.value), 1)}`],
        ['This is a theoretical value. In real data premiums are smaller, and are mixed with size, leverage and manager selection.', null],
      ]);
    }
    upd();
  }

  function vizProf(root) {
    const f = frame(root, 'Liquidity profile in peace and in crisis', 'Portfolio of 3,000 million: government bonds, shares, hedge funds, private assets.');
    const a = slider(f.ctr, { label: 'Private assets', min: 0.1, max: 0.6, step: 0.01, value: 0.38, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Fall of shares', min: 0, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Reported fall of private assets', min: 0, max: 0.4, step: 0.05, value: 0.1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Capital calls and spending, share of the original value', min: 0, max: 0.12, step: 0.01, value: 0.06, format: p0 }, upd);
    function upd() {
      const o = 1 - a.value, N = [0.2 * o, 0.6 * o, 0.2 * o, a.value], calls = c.value / 2, S = [N[0] - c.value, N[1] * (1 - e.value), N[2] * (1 - e.value * 0.4), N[3] * (1 - v.value) + calls]; if (S[0] < 0) { S[1] += S[0]; S[0] = 0; } const W = S.reduce((x, y) => x + y, 0), q = S.map(x => x / W), L = ['Highly liquid (bonds)', 'Liquid (shares)', 'Semi-liquid (hedge funds)', 'Illiquid (private)'];
      f.plot.innerHTML = table(['Class', 'Normal', 'Stress'], L.map((n, i) => [n, p0(N[i]), p0(q[i])]), [3]) + bars([...L.map((n, i) => ({ label: n.split(' (')[0], off: 0, w: q[i] * 100, color: [C3, C1, C4, C2][i], text: p0(q[i]) }))]);
      f.out.innerHTML = `<span>Illiquid: <b>${p0(N[3])} → ${p0(q[3])}</b></span><span>Limit of 45%: <b>${q[3] > 0.45 ? 'breached' : 'kept'}</b></span>`;
      explain(f.calc, [
        ['Value of the whole after the shock, per 100:', T`${F(100 * W, 1)}`],
        ['Private assets: valuation falls little and late, and half of the payments are capital calls.', T`${F(100 * N[3], 0)}\cdot ${F(1 - v.value, 2)} + ${F(100 * calls, 1)} = ${F(100 * S[3], 1)}`],
        ['Their share:', T`\frac{${F(100 * S[3], 1)}}{${F(100 * W, 1)}} = ${P(q[3], 1)}`],
        ['The most important lesson: the portfolio becomes least liquid exactly when liquidity is most needed.', null],
      ]);
    }
    upd();
  }

  function vizPace(root) {
    const f = frame(root, 'Commitment pacing: how much to promise each year?', 'Portfolio 3,000 million, target for private assets 20%. Payments: 30% of what is left each year; distributions grow with age.');
    const c = slider(f.ctr, { label: 'New commitments a year, million', min: 0, max: 300, step: 10, value: 200, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Growth of private assets', min: 0, max: 0.2, step: 0.01, value: 0.11, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Growth of the whole portfolio after spending', min: -0.05, max: 0.06, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const Y = 16, A = [], C = [], D = [], fund = k => { let un = 1, nav = 0; const o = []; for (let t = 1; t <= 12; t++) { const call = 0.3 * un; un -= call; nav = nav * (1 + g.value) + call; const d = nav * Math.min(1, (t / 12) ** 1.6); nav -= d; o.push([call, d, nav]); } return o; }, U = fund(); 
      for (let y = 1; y <= Y; y++) { let n = 0, ca = 0, di = 0; for (let v = 1; v <= y; v++) { const t = y - v; if (t < 12) { ca += U[t][0]; di += U[t][1]; n += U[t][2]; } } A.push([y, n * c.value / (3000 * (1 + w.value) ** y)]); C.push(ca * c.value); D.push(di * c.value); }
      draw(f.plot, { height: 210, x: { domain: [0, Y], label: 'Year of the programme', format: n0 }, y: { domain: [0, Math.max(0.25, ...A.map(z => z[1])) * 1.1], label: 'Private assets, share', format: p0 }, series: [{ type: 'hline', value: 0.2, color: MUTED }, { type: 'line', data: [[0, 0], ...A], color: C1, width: 3 }, { type: 'points', data: [A[9]], color: C3, r: 6 }] });
      const hit = A.find(z => z[1] >= 0.2);
      f.out.innerHTML = `<span>Year 10: <b>${p1(A[9][1])}</b></span><span>Target reached: <b>${hit ? 'year ' + hit[0] : 'not in 16 years'}</b></span><span>Self-financing from: <b>${(i => i < 0 ? 'never' : 'year ' + (i + 1))(D.findIndex((d, i) => d >= C[i] && C[i] > 0))}</b></span>`;
      explain(f.calc, [
        ['First year: 30% of the first commitment is called.', T`0.30\cdot ${c.value} = ${F(0.3 * c.value, 0)}`],
        ['Second year: 30% of the rest, and of the new commitment.', T`0.30\cdot 0.70\cdot ${c.value} + 0.30\cdot ${c.value} = ${F(0.51 * c.value, 1)}`],
        ['In year 10 calls and distributions are:', T`${F(C[9], 0)}\ \text{and}\ ${F(D[9], 0)}`],
        ['Exposure cannot be bought at once: it is built up over years with even commitments, which also diversify over vintages. If the whole portfolio shrinks, the share overshoots (denominator effect).', null],
      ]);
    }
    upd();
  }

  function vizSpend(root) {
    const f = frame(root, 'Spending rule after a crash', 'Endowment 3,000 million, last spending 138 million, inflation 2.5%.');
    const l = slider(f.ctr, { label: 'Weight of last year’s spending', min: 0, max: 0.95, step: 0.05, value: 0.7, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Long-term spending rate', min: 0.03, max: 0.07, step: 0.0025, value: 0.05, format: p2 }, upd);
    const x = slider(f.ctr, { label: 'Fall of the endowment in the first year', min: 0, max: 0.5, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      let V = 3000, S = 138; const a = [[0, S / V]], b = [[0, S]], c = [[0, r.value * V]], first = {};
      for (let y = 1; y <= 10; y++) { const V0 = V; V = y === 1 ? V * (1 - x.value) : V * 1.075; const n = l.value * S * 1.025 + (1 - l.value) * r.value * V; if (y === 1) Object.assign(first, { S, V, n }); S = n; V -= n; a.push([y, S / (V + n)]); b.push([y, S]); c.push([y, r.value * (V + n)]); }
      const mx = Math.max(...b.map(z => z[1]), ...c.map(z => z[1]));
      draw(f.plot, { height: 210, x: { domain: [0, 10], label: 'Year', format: n0 }, y: { domain: [Math.min(...c.map(z => z[1]), ...b.map(z => z[1])) * 0.9, mx * 1.08], label: 'Spending, million', format: n0 }, legend: [{ label: 'smoothed rule', color: C1 }, { label: 'fixed share of the value', color: MUTED }], series: [{ type: 'line', data: c, color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: b, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Spending after the crash: <b>${n1(b[1][1])} million</b></span><span>as a share: <b>${p1(a[1][1])}</b></span>`;
      explain(f.calc, [
        ['First year:', T`\begin{aligned}&${F(l.value, 2)}\cdot 138\cdot 1.025 + ${F(1 - l.value, 2)}\cdot ${P(r.value, 2)}\cdot ${F(first.V, 0)}\\ &= ${F(first.n, 1)}\end{aligned}`],
        ['Share of the remaining value:', T`\frac{${F(first.n, 1)}}{${F(first.V, 0)}} = ${P(first.n / first.V, 1)}`],
        ['Smoothing protects the university, but takes more from a shrunken endowment: liquidity is needed precisely in the crisis.', null],
      ]);
    }
    upd();
  }

  function vizAlloc(root) {
    const f = frame(root, 'Will purchasing power survive?', 'Probability that the real value after spending does not fall by the given horizon (lognormal approximation).');
    const m = slider(f.ctr, { label: 'Expected nominal return', min: 0.04, max: 0.12, step: 0.0025, value: 0.085, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.05, max: 0.2, step: 0.005, value: 0.13, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Spending + inflation', min: 0.04, max: 0.1, step: 0.0025, value: 0.075, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Horizon, years', min: 1, max: 40, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const g = m.value - s.value ** 2 / 2 - q.value, p = t => normCdf(g * Math.sqrt(t) / s.value), X = linspace(1, 40, 60);
      draw(f.plot, { height: 200, x: { domain: [0, 40], label: 'Years', format: n0 }, y: { domain: [0, 1], label: 'Probability', format: p0 }, series: [{ type: 'hline', value: 0.5, color: MUTED }, { type: 'line', data: X.map(t => [t, p(t)]), color: C1, width: 3 }, { type: 'points', data: [[h.value, p(h.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Real growth after spending: <b>${h2(g)}</b></span><span>Purchasing power kept: <b>${p0(p(h.value))}</b></span><span>Sharpe ratio at 2.5%: <b>${n2((m.value - 0.025) / s.value)}</b></span>`;
      explain(f.calc, [
        ['Median real growth a year:', T`${P(m.value, 2)} - \frac{${F(s.value, 3)}^2}{2} - ${P(q.value, 2)} = ${P(g, 2)}`],
        ['Probability:', T`N\left(\frac{${F(g, 4)}\cdot\sqrt{${h.value}}}{${F(s.value, 3)}}\right) = ${P(p(h.value), 0)}`],
        ['If expected growth is negative, time works against us: “safe” low-return portfolios are the riskiest for a perpetual institution.', null],
      ]);
    }
    upd();
  }

  function vizTaa(root) {
    const f = frame(root, 'Tactical overweight: ETF, future or swap?', 'Overweight of 60 million in shares. Reference rate 2%.');
    const h = slider(f.ctr, { label: 'Holding period, months', min: 1, max: 24, step: 1, value: 3, format: n0 }, upd);
    const L = slider(f.ctr, { label: 'Leverage', min: 1, max: 4, step: 0.5, value: 2, format: v => n1(v) + '×' }, upd);
    const r = slider(f.ctr, { label: 'Cost of a futures roll', min: 0, max: 20, step: 1, value: 6, format: v => n0(v) + ' bp' }, upd);
    function upd() {
      const y = h.value / 12, k = Math.min(2, L.value), b = l => 1 - 1 / l, rolls = Math.max(0, Math.ceil(h.value / 3) - 1), R = [['ETF', k, 8, 9 * y, b(k) * (200 + 60) * y], ['Futures', L.value, 3, rolls * r.value, b(L.value) * (200 + 15) * y], ['Total return swap', L.value, 6, 0, b(L.value) * (200 + 45) * y]], S = R.map(x => x[2] + x[3] + x[4]), mx = Math.max(...S), i = S.indexOf(Math.min(...S));
      f.plot.innerHTML = table(['Instrument', 'Own cash', 'Trading', 'Fee / roll', 'Financing', 'Total, bp'], R.map((x, j) => [x[0], n0(60 / x[1]) + ' million', n1(x[2]), n1(x[3]), n1(x[4]), n1(S[j])]), [i]) + bars(R.map((x, j) => ({ label: x[0], off: 0, w: S[j] / mx * 90, color: [C1, C3, C4][j], text: n1(S[j]) + ' bp' })));
      f.out.innerHTML = `<span>Cheapest: <b>${R[i][0]}</b></span><span>Own cash of the ETF: at least <b>30 million</b></span>`;
      explain(f.calc, [
        ['Borrowed part with futures:', T`1 - \frac{1}{${F(L.value, 1)}} = ${P(b(L.value), 0)}`],
        ['Financing for the period:', T`${F(b(L.value), 2)}\cdot(200 + 15)\cdot\frac{${h.value}}{12} = ${F(R[1][4], 1)}\ \text{bp}`],
        ['Futures together:', T`3 + ${rolls}\cdot ${r.value} + ${F(R[1][4], 1)} = ${F(S[1], 1)}\ \text{bp}`],
        ['The ETF needs more own cash (margin of 50%), therefore less borrowing: compare totals together with what the free cash earns. The swap is tailored, but harder to close early.', null],
      ]);
    }
    upd();
  }

  function vizReb(root) {
    const f = frame(root, 'Rebalancing: cash market or overlay?', 'Shares have to be reduced and bonds increased by 1.5% of the portfolio.');
    const h = slider(f.ctr, { label: 'How long shall the correction last? Months', min: 1, max: 24, step: 1, value: 3, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cash market: spread + impact', min: 0, max: 40, step: 1, value: 12, format: v => n0(v) + ' bp' }, upd);
    const d = slider(f.ctr, { label: 'Cash market: disruption of managers', min: 0, max: 60, step: 1, value: 20, format: v => n0(v) + ' bp' }, upd);
    const m = slider(f.ctr, { label: 'Futures: mispricing and roll, per quarter', min: 0, max: 30, step: 1, value: 12, format: v => n0(v) + ' bp' }, upd);
    function upd() {
      const A = c.value + d.value, B = t => 5 + m.value * Math.max(1, t / 3), X = linspace(1, 24, 50), be = m.value > 0 ? 3 * (A - 5) / m.value : Infinity;
      draw(f.plot, { height: 200, x: { domain: [0, 24], label: 'Months', format: n0 }, y: { domain: [0, Math.max(A, B(24)) * 1.1 + 1], label: 'Cost, bp', format: n0 }, legend: [{ label: 'cash market', color: C2 }, { label: 'futures', color: C1 }], series: [{ type: 'line', data: [[0, A], [24, A]], color: C2, width: 3 }, { type: 'line', data: X.map(t => [t, B(t)]), color: C1, width: 3 }, { type: 'vline', value: h.value, color: MUTED }] });
      f.out.innerHTML = `<span>Cash market: <b>${n0(A)} bp</b></span><span>Futures: <b>${n0(B(h.value))} bp</b></span><span>Choose: <b>${B(h.value) < A ? 'overlay' : 'cash market'}</b></span>`;
      explain(f.calc, [
        ['Cash market, once:', T`${c.value} + ${d.value} = ${A}\ \text{bp}`],
        ['Futures: trading 5 bp + quarterly cost.', T`5 + ${m.value}\cdot\max(1;\ ${F(h.value / 3, 1)}) = ${F(B(h.value), 1)}\ \text{bp}`],
        be >= 3 && be < 999 ? ['Break-even:', T`\frac{3\cdot(${A} - 5)}{${m.value}} = ${F(be, 1)}\ \text{months}`] : ['With these data there is no meaningful break-even horizon.', null],
        ['For a temporary correction the overlay is good; a lasting change belongs to the cash market.', null],
      ]);
    }
    upd();
  }

  const vizEth = root => caseLab(root, 'Manager selection: is there an ethical problem?', '', [
    ['A trustee of the university owns the fund manager that applies for a mandate, tells it in writing, and leaves the room for the vote.', 1, 'Standard VI(A)', 'Disclosed, and does not take part.'],
    ['The applicant’s presentation contains confidential data of the endowment; the chief investment officer notices it and says nothing.', 0, 'Standard III(E), I(C)', 'The source has to be investigated, the process stopped or repeated.'],
    ['The analyst recommending the fund is married to the owner’s child. “I thought everybody knew.”', 0, 'Standard VI(A)', 'Disclosure must be plain and in advance.'],
    ['The applicant’s returns are much higher than in independent databases; the discrepancy is not mentioned in the recommendation.', 0, 'Standard V(A), I(C)', 'Diligence, no misrepresentation.'],
    ['Three applicants are judged by the same questionnaire and on-site visit, and records are kept.', 1, 'Standard V(A), V(C)', 'This is how it should be done.'],
    ['The winner invited two members of the committee for a golf weekend during the selection.', 0, 'Standard I(B)', 'It endangers independence.'],
  ], ['Problem', 'No problem']);

  const vizTool = root => caseLab(root, 'Which tool answers the question?', '', [
    ['How much may be invested in assets which cannot be sold for more than a year?', 0, ''],
    ['How much has to be committed each year to reach 20% in six years?', 1, ''],
    ['What happens if shares fall by 40%, donations stop, and capital calls continue?', 2, ''],
    ['How do we restore the target weight of shares within a day, without disturbing managers?', 3, ''],
    ['In how many days could 15% of the portfolio become cash?', 0, '', 'Time-to-cash table with a minimum.'],
  ], ['Liquidity budget (time-to-cash table)', 'Commitment pacing model', 'Stress test', 'Derivatives overlay']);

  KT.chapter({
    id: 'cfa3pm/case', level: 'III',
    kicker: 'CFA Level III pathway · Portfolio Management',
    title: 'Case Study in Portfolio Management: Institutional',
    lead: 'One university endowment, one committee, many decisions: how much to lock into private assets, how to have money in a crisis, with what to trade quickly, whom to entrust. Here everything learnt so far meets in a single story, exactly as in the exam and in real life.',
    tex: T`S_t = \htmlClass{c-prem}{\lambda S_{t-1}(1+\pi)} + \htmlClass{c-beta}{(1-\lambda)\,k\,V_t}`,
    legend: [['c-prem', 'stability for the university'], ['c-beta', 'adjustment to the value']],
    story: [
      ['cs-inst', '<path d="M14 26 L60 8 L106 26 Z M22 30 V52 M44 30 V52 M76 30 V52 M98 30 V52 M12 56 H108" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="42" r="8" fill="var(--hero-accent)"/>', 'The institution', 'Goals, spending, premium'],
      ['cs-liq', '<path d="M60 6 C76 28 84 36 84 44 A24 16 0 0 1 36 44 C36 36 44 28 60 6 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M40 44 H80 A20 13 0 0 1 40 44 Z" fill="var(--hero-accent)"/>', 'Liquidity', 'Profile, pacing, stress'],
      ['cs-taa', '<path d="M12 44 H108" stroke="currentColor" stroke-width="3"/><path d="M12 44 L40 30 L62 38 L104 12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Tactics', 'ETF, future, swap, rebalancing'],
      ['cs-eth', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="4"/><path d="M48 32 L57 42 L74 22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Integrity', 'Selection of managers, ESG'],
    ],
    secs: [
      ['cs-theory', 'Theory', 'Theory: long horizon, short bills', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Endowment</b><p>Assets of a university or foundation, meant to last forever.</p></div>
<div><b>Spending rule</b><p>Formula for how much may be spent each year.</p></div>
<div><b>Illiquidity premium</b><p>Extra return for money that cannot be taken out.</p></div>
<div><b>Capital call</b><p>The private fund calls in part of the amount promised.</p></div>
<div><b>Liquidity budget</b><p>Minimum for liquid, maximum for illiquid assets.</p></div>
<div><b>Overlay</b><p>Derivatives above the portfolio which change its exposure.</p></div>
<div><b>Rebalancing corridor</b><p>Band around the target weight.</p></div>
<div><b>Tactical allocation</b><p>Temporary deviation from the strategic weights.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>David Swensen</b> took over the endowment of Yale in 1985. He filled it with private equity, real assets and hedge funds instead of bonds, and reached outstanding returns for decades. In 2008, however, many followers of the “Yale model” learnt the other side: they had to borrow or sell at a loss in order to pay salaries and capital calls. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Whoever does not need the money for long may sell patience: this is the illiquidity premium. But the horizon is long only if the short term can be survived. Liquidity management is therefore not an obstacle to high return, but its condition.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The premium exists and can be collected.</b> It depends very much on access to good managers.</p>
<p><b>2. Reported risk is true.</b> Private valuations are smoothed; volatility has to be corrected upwards.</p>
<p><b>3. Cash flows can be forecast.</b> In crises calls continue and distributions stop.</p>
<p><b>4. Decision makers serve the institution.</b> Conflicts of interest destroy more value than a wrong weight.</p>
</div>`],
      ['cs-inst', 'The institution', 'The institution: goals, spending and the illiquidity premium', T`
<p><b>Our case:</b> the endowment of Halden University is worth 3 billion and covers half of the operating budget. Goal: 5% spending with 2.5% inflation, so a nominal return of about 7.5–8%; volatility between 11 and 14%. External managers do the investing; the office of nine decides on allocation, selection and risk.</p>
<viz spend>
<viz put>
<viz alloc>
<table class="t"><tr><th>For more private assets</th><th>Against</th></tr>
<tr><td>illiquidity premium, long horizon</td><td>liquidity in crisis</td></tr>
<tr><td>low expected returns of shares and bonds</td><td>high fees, large differences between managers</td></tr>
<tr><td>higher chance of keeping real value</td><td>smoothed data, exceeding targets</td></tr></table>`],
      ['cs-liq', 'Liquidity', 'Managing liquidity', T`
<deal flows>
<table class="t"><tr><th>Time to cash</th><th>Class</th><th>Example</th><th>Budget</th></tr>
<tr><td>under 1 week</td><td>highly liquid</td><td>cash, government bonds, ETFs</td><td>at least 10%</td></tr>
<tr><td>under 3 months</td><td>liquid</td><td>funds of shares, corporate bonds</td><td>at least 35% with the above</td></tr>
<tr><td>under 1 year</td><td>semi-liquid</td><td>hedge funds with notice</td><td>at least 55% with the above</td></tr>
<tr><td>over 1 year</td><td>illiquid</td><td>private equity, real estate</td><td>at most 45%</td></tr></table>
<viz prof>
<viz pace>
<viz tool>
<p>Limits must hold in <b>stress</b>, too. Within one asset class liquidity may differ: look at the vehicle (ETF, commingled fund, lock-up, gates), not only at the assets.</p>`],
      ['cs-taa', 'Tactics', 'Tactical allocation and rebalancing with derivatives', T`
<p>Conditions of tactical allocation: a separate risk budget (tracking error), a leverage limit, a model with clear reasons (for example return to fair value), and a review of the results.</p>
<viz taa>
<table class="t"><tr><th></th><th>ETF</th><th>Future</th><th>Total return swap</th></tr>
<tr><td>Cash need</td><td>high (at least 50%)</td><td>low (margin)</td><td>low (collateral)</td></tr>
<tr><td>Early closing</td><td>easy</td><td>easy</td><td>negotiated</td></tr>
<tr><td>Tailoring</td><td>none</td><td>only standard indices</td><td>any index</td></tr>
<tr><td>Main cost</td><td>fee, financing</td><td>roll, basis</td><td>financing spread</td></tr>
<tr><td>Counterparty</td><td>no</td><td>clearing house</td><td>yes</td></tr></table>
<viz reb>
<p>Private assets cannot be brought back into the corridor by trading. The difference can be carried by a public substitute: if private equity is 2% below target and its beta is 1.3, shares are increased by about 2.6%.</p>`],
      ['cs-eth', 'Integrity', 'Selection of managers and responsible investing', T`
<viz eth>
<p><b>What should the chief investment officer do?</b> Stop the process; report to the board and to compliance; repeat the assessment without those involved; in the future require written declarations of interest, uniform criteria, and gifts registered.</p>
<p><b>ESG case:</b> students demand the sale of a clothing company whose supplier employs children. A consistent institution has a policy in advance: ESG risks are part of analysis; managers are assessed by how they integrate them; ownership rights are used by voting and dialogue; sale is the last step. A good answer to the students: facts, deadline for the company, report, and the university’s own supplier is reviewed as well.</p>`],
      ['cs-prac', 'In practice', 'How is it done in practice? The committee’s year', T`
<ol class="steps">
<li><b>January</b><span class="who">office</span><p>Capital market expectations; unsmoothed risk of private assets.</p></li>
<li><b>February</b><p>Simulation: present and proposed allocation, probability of keeping real value.</p></li>
<li><b>March</b><span class="who">board</span><p>Private assets from 32% to 38%; volatility rises from 12.4% to 13.1%, within the band.</p></li>
<li><b>April</b><p>Pacing: 400 million of new commitments a year instead of 340.</p></li>
<li><b>June</b><p>Stress test: illiquid part 46%, limit 45%: a credit line and more government bonds.</p></li>
<li><b>Quarterly</b><p>Corridors; corrections with futures, lasting ones in the cash market.</p></li>
<li><b>September</b><p>Two new managers; declarations of interest signed by all.</p></li>
<li><b>December</b><p>Report: return, liquidity profile, ESG, tactical results separately.</p></li>
</ol>`],
    ],
    deals: {
      flows: { w: 740, h: 270, aria: 'Cash flows of a university endowment', nodes: { D: { x: 100, y: 55, label: 'Donors', kind: 'mkt', w: 120 }, L: { x: 100, y: 200, label: 'Liquid assets', sub: 'dividend, coupon, sale', kind: 'mkt', w: 160 }, E: { x: 370, y: 125, label: 'Endowment', sub: 'cash position', kind: 'me', w: 150 }, U: { x: 640, y: 55, label: 'University', sub: 'budget', kind: 'bank', w: 130 }, P: { x: 640, y: 200, label: 'Private funds', kind: 'mkt', w: 140 } }, edges: [{ from: 'D', to: 'E', label: 'gifts', color: 'c3' }, { from: 'L', to: 'E', label: 'income', color: 'c3' }, { from: 'E', to: 'U', label: 'spending', color: 'c2' }, { from: 'E', to: 'P', label: 'capital calls', color: 'c2', lane: 1 }, { from: 'P', to: 'E', label: 'distributions', color: 'c3', lane: 1 }], caption: 'In a crisis the green arrows weaken at the same time, the red ones remain.' },
    },
    viz: { put: vizPut, prof: vizProf, pace: vizPace, spend: vizSpend, alloc: vizAlloc, taa: vizTaa, reb: vizReb, eth: vizEth, tool: vizTool },
    qa: [
      ['Why can an endowment collect the illiquidity premium, and what limits it?', 'Its horizon is practically infinite, and it pays out only 4–5% a year, so a large part can stay locked. The limit is its liquidity need: spending, capital calls, margin, rebalancing, above all in stress. In addition the premium is uncertain, and depends on access to good managers and on fees.', ['long horizon', 'needs in stress', 'manager selection']],
      ['How does the liquidity of a portfolio deteriorate in a crisis?', 'Listed assets fall at once, private valuations only later and less, so the share of illiquid assets grows. Capital calls exceed distributions. Hedge funds may restrict withdrawals. Meanwhile a smoothed spending rule takes a larger share of the smaller value. Limits must therefore be checked in stress.', ['denominator effect', 'calls > distributions', 'gates', 'spending']],
      ['Describe three tools of liquidity management.', 'A liquidity budget classifies assets by the time needed to turn them into cash, with minimum and maximum shares. A commitment pacing model forecasts calls, distributions and value, and gives the yearly commitment needed for the target. A stress test examines the simultaneous shock of assets and liabilities, based on history, statistics or scenarios.', ['time to cash', 'yearly commitments', 'extreme scenarios']],
      ['When is a derivatives overlay better than the cash market?', 'If the change is temporary, urgent, or concerns assets of external managers which we do not wish to disturb; little cash is enough. For a lasting change the repeated roll, mispricing and financing make it dearer, and not every asset class has a suitable future. There are also margin, basis and leverage risks.', ['temporary, quick', 'roll cost', 'basis and margin']],
      ['How should an institution handle conflicts of interest in choosing managers?', 'With written declarations in advance, exclusion of those affected from evaluation and voting, uniform criteria, documented due diligence, independent checking of returns, protection of confidential information and rules for gifts. A relation “everybody knows about” does not count as disclosure.', ['disclosure in writing', 'recusal', 'uniform process']],
    ],
    probs: [
      ['Calculate spending (4 points)', 'Rule: 60% · last year’s spending · (1 + inflation) + 40% · 4.5% · value. Last spending 90 million, inflation 3%, value 1,800 million after a fall of 20%. Spending, and its share? Compare with before (90/2,250).', [
        ['Smoothed part', T`$$0.6\cdot 90\cdot 1.03 = 55.6$$`],
        ['Value part', T`$$0.4\cdot 0.045\cdot 1800 = 32.4$$`],
        ['Together', T`$$88.0\ \text{million} = 4.9\%\ \text{(before: 4.0\%)}$$`]]],
      ['Illiquidity premium (4 points)', 'An asset would be worth 50 if freely tradable; the value of a put with strike 50 for the 4-year lock-up is 7. Expected value in 4 years: 70. Premium a year?', [
        ['Tradable', T`$$(70/50)^{1/4} - 1 = 8.78\%$$`],
        ['Illiquid', T`$$(70/43)^{1/4} - 1 = 12.96\%$$`],
        ['Premium', T`$$4.2\%$$`]]],
      ['Overlay with a substitute (4 points)', 'Portfolio 2,400 million. Private equity target 18%, now 15.5%; beta to listed shares 1.2. What futures position restores the risk? One contract is worth 250,000. What is sold against it?', [
        ['Missing', T`$$2.5\%\cdot 2400 = 60\ \text{million}$$`],
        ['Shares', T`$$1.2\cdot 60 = 72\ \text{million}$$`],
        ['Contracts', T`$$72{,}000{,}000/250{,}000 = 288\ \text{bought}$$`],
        ['Counterpart', 'Cash, or bond futures sold for the asset class which is above its target.']]],
      ['Discuss the proposal (6 points)', 'Proposal: illiquid part from 33% to 41%. In stress the present one becomes 40%, the new one 48%. Limit 45%. Expected return +0.6%, volatility +0.7% (13.3%; allowed 11–14%). Two arguments for, one problem, two solutions.', [
        ['For', 'Higher expected return and probability of keeping real value; the endowment has a long horizon and stable donors.'],
        ['Problem', 'In stress it breaches the liquidity limit.'],
        ['Solutions', 'Smaller increase (about 38%); more government bonds within the liquid part or a committed credit line; secondary sale; slower pacing.'],
        ['Check', 'The volatility must be calculated from unsmoothed data.']]],
      ['Identify and correct violations (4 points)', 'A portfolio manager recommends a venture capital fund managed by their mother-in-law, praises the team, and mentions neither the relationship nor the fact that the previous fund was a third of the size. What was violated, and what should be done?', [
        ['Conflict', 'Standard VI(A): it had to be disclosed in advance, clearly.'],
        ['Recommendation', 'Standard V(A), V(B): important risks (tripled size) were left out.'],
        ['Steps', 'Suspend the decision, repeat the assessment without this person, inform the board, introduce a declaration system.']]],
    ],
    vignette: '<p><b>Case.</b> Halden University’s endowment is worth 2,900 million at the time of calculation. Rule: 70% · last spending (138 million) · (1 + 2.5%) + 30% · 5% · value.</p><p>Chief investment officer Solveig Marchetti proposes more private assets. Illiquid share: now 34% (in stress 42%), proposed 41% (in stress 49%). Policy: at most 45%, in stress as well.</p><p>One private asset would be worth 100 if freely tradable; the put option representing the 3-year lock-up is worth 12; the expected value in 3 years is 125.</p><p>Shares are above their corridor. Moving 2% costs 28 bp in the cash market and 19 bp with futures if the correction is needed for three months; for a year 55 and 74 bp.</p><p>Among the applicants for a mandate is a firm owned by a trustee; its presentation contains internal data of the endowment.</p>',
    mcq: [
      ['Spending this year is about:', ['142.5 million', '145.0 million', '138.0 million'], 0, '99.0 + 43.5.'],
      ['If the value then falls to 2,175 million, next year’s spending as a share of it is about:', ['6.2%', '5.0%', '4.9%'], 0, '(0.7·142.5·1.025 + 32.6)/2175.'],
      ['The proposal, in its present form:', ['breaches the policy in stress', 'complies with the policy', 'already breaches it in normal times'], 0, '49% > 45%.'],
      ['The illiquid share grows in stress mainly because:', ['listed assets fall faster and capital calls continue', 'private assets rise', 'spending falls'], 0, 'Shares can be sold and lose value at once, private assets are adjusted later. At the same time commitments have to be paid out of the listed part.'],
      ['The illiquidity premium of the asset a year:', ['4.7%', '12.0%', '7.7%'], 0, '12.4% − 7.7%.'],
      ['For a correction lasting three months Marchetti should use:', ['futures', 'the cash market', 'nothing, wait for the year end'], 0, '19 < 28 bp.'],
      ['And for a year:', ['the cash market', 'futures', 'an ETF with leverage'], 0, '55 < 74 bp.'],
      ['Which tool shows how much to commit each year?', ['a commitment pacing model', 'a stress test', 'a time-to-cash table'], 0, 'It forecasts calls, distributions and NAV and shows which yearly commitments lead to the target weight. The other two tools check liquidity.'],
      ['The trustee should at least:', ['disclose the interest and abstain from the decision', 'resign from CFA membership', 'offer a lower fee'], 0, 'Whoever would profit from a decision may neither influence it nor conceal the interest.'],
      ['On seeing the internal data Marchetti should first:', ['stop the process and have the source investigated', 'ignore it as the firm is good', 'share the same data with the other applicants'], 0, 'The data give an unfair advantage and suggest a breach of confidentiality. Neither the quality of the firm nor passing the data on to all remedies this.'],
      ['If she wants a tactical position that can be closed at any time with little cash:', ['futures', 'a total return swap', 'a private fund'], 0, 'Futures need only margin and can be closed on the exchange at any time. A swap lasts until its agreed date.'],
      ['Reported volatility of private equity should be:', ['adjusted upwards for smoothing', 'used as reported', 'adjusted downwards for fees'], 0, 'Appraised values hide fluctuations. Without the adjustment an optimiser would give private equity too much weight.'],
    ],
    sum: {
      formulas: [['spending', T`$S_t = \lambda S_{t-1}(1+\pi) + (1-\lambda)kV_t$`, ''], ['price of the illiquid asset', T`$P_{ill} = P_{mkt} - put$`, 'strike: marketable price'], ['illiquidity premium', T`$E(R_{ill}) - E(R_{mkt})$`, ''], ['required return', T`$\approx k + \pi + \text{costs}$`, ''], ['substitute', T`$\beta\cdot\text{shortfall}$`, 'exposure to listed shares']],
      mistakes: [['Liquidity checked only in normal times.', 'Limits must hold in stress.'], ['Commitment = investment.', 'It is called over years.'], ['Futures are always cheaper.', 'Not for long horizons.'], ['“Everybody knew” is disclosure.', 'It has to be explicit.']],
      terms: [['denominator effect', 'share grows as the rest falls'], ['vintage', 'year in which a private fund starts'], ['gate', 'limit on withdrawals from a fund'], ['cash drag', 'lost return on uninvested money'], ['unsmoothing', 'correcting the risk of rarely valued assets'], ['PRI', 'Principles for Responsible Investment']],
      goals: [['Liquidity risk tools', '<a href="#cs-liq">Part 2</a>, T2–T3'], ['Illiquidity premium; allocation and needs', '<a href="#cs-inst">Part 1</a>, T1, P1–P2, P4'], ['Derivatives in tactical allocation and rebalancing', '<a href="#cs-taa">Part 3</a>, T4, P3'], ['Ethics in manager selection, ESG', '<a href="#cs-eth">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. With this the Portfolio Management pathway is complete. Previous: <a href="#/cfa3pm/trade">Trade Strategy and Execution</a>. The other pathways: <a href="#/cfa3mp/structures">Private Markets</a>, <a href="#/cfa3pw/industry">Private Wealth</a>.',
    },
    defs: { S: ['Spending', 't: this year, t−1: last year.'], l: ['Smoothing weight', 'Large: stable spending.'], i: ['Inflation', ''], k: ['Long-term spending rate', ''], V: ['Value of the endowment', ''], P: ['Price', 'ill: illiquid; mkt: freely tradable.'], u: ['Value of the put option', 'For the time locked in.'], E: ['Expected return', ''], b: ['Beta', 'Sensitivity of the private asset to listed shares.'] },
    symbols: [['S_t', 'S'], ['S_{t-1}', 'S'], [T`\lambda`, 'l'], [T`\pi`, 'i'], ['k', 'k'], ['V_t', 'V'], ['P_{ill}', 'P'], ['P_{mkt}', 'P'], ['put', 'u'], ['E(R_{ill})', 'E'], ['E(R_{mkt})', 'E'], [T`\beta`, 'b']],
    terms: [['tracking error', 'Volatility of the difference from the benchmark.'], ['Sharpe ratio', 'Return above the risk-free rate per unit of volatility.'], ['total return swap', 'Return of an index exchanged for a floating rate.'], ['capital calls', 'Payments demanded by private funds from what was committed.'], ['lock-up', 'Period without withdrawal.'], ['basis points', 'Hundredths of a percentage point.'], ['commingled fund', 'Common fund of several institutions.']],
  });
})();
