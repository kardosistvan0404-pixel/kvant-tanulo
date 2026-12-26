/* CFA Level III pathway · Private Markets · Private Real Estate Investments
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), g1 = sp(n1), g2 = sp(n2), x2 = v => n2(v) + '×', mln = v => n1(v) + ' million';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });
  const irr = cf => { let lo = -0.95, hi = 3; const f = r => cf.reduce((a, x, t) => a + x / (1 + r) ** t, 0); for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; f(m) > 0 ? lo = m : hi = m; } return (lo + hi) / 2; };

  const vizWhich = root => caseLab(root, 'Which style, or which real option?', '', [
    ['Fully let office building in a capital, ten-year leases, good tenants.', 0, '', '', ['Core', 'Value-add', 'Opportunistic']],
    ['Old shopping centre with 25% vacancy; the buyer renovates it and looks for new tenants.', 1, '', '', ['Core', 'Value-add', 'Opportunistic']],
    ['Empty plot, without a building permit; a hotel is planned.', 2, '', '', ['Core', 'Value-add', 'Opportunistic']],
    ['A company sells its warehouse and leases it back for 20 years.', 0, '', 'Sale and leaseback: predictable rent.', ['Core', 'Value-add', 'Opportunistic']],
    ['The developer waits with the start until interest rates fall.', 0, '', '', ['Delay option', 'Sequencing option', 'Switching option']],
    ['Four blocks of flats are built one after another, the next one starts if the former is sold.', 1, '', '', ['Delay option', 'Sequencing option', 'Switching option']],
    ['Demand for offices falls, so flats are built from the half-ready structure.', 2, '', '', ['Delay option', 'Sequencing option', 'Switching option']],
  ], ['', '', '']);

  function vizPlot(root) {
    const f = frame(root, 'Physical feasibility: does it fit on the plot?', 'Plot of 12,000 m². Two buildings and a car park with 90 places (25 m² each) are planned.');
    const b = slider(f.ctr, { label: 'Footprint of one building', min: 2000, max: 6000, step: 100, value: 3900, format: v => n0(v) + ' m²' }, upd);
    const s = slider(f.ctr, { label: 'Setback', min: 0, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Circulation, emergency access', min: 0, max: 0.15, step: 0.01, value: 0.06, format: p0 }, upd);
    function upd() {
      const W = [['Buildings', 2 * b.value, C1], ['Car park', 2250, C4], ['Setback', 12000 * s.value, C5], ['Circulation', 12000 * c.value, MUTED]], S = W.reduce((a, x) => a + x[1], 0), k = 100 / 16000; let o = 0;
      f.plot.innerHTML = bars([...W.map(([l, v, col]) => { const r = { label: l, off: Math.min(100, o * k), w: Math.min(v, Math.max(0, 16000 - o)) * k, color: col, text: n0(v) }; o += v; return r; }), { label: 'Plot', off: 0, w: 75, color: S > 12000 ? C2 : C3, text: '12,000' }]);
      f.out.innerHTML = `<span>Needed: <b>${n0(S)} m²</b></span><span>${S > 12000 ? 'Missing' : 'Remains'}: <b>${n0(Math.abs(12000 - S))} m²</b></span><span><b>${S > 12000 ? 'not feasible in this form' : 'feasible'}</b></span>`;
      explain(f.calc, [
        ['Buildings and car park:', T`2\cdot ${F(b.value, 0)} + 90\cdot 25 = ${F(2 * b.value + 2250, 0)}`],
        ['Setback and circulation:', T`12{,}000\cdot(${F(s.value, 2)} + ${F(c.value, 2)}) = ${F(12000 * (s.value + c.value), 0)}`],
        ['Together against the plot:', T`${F(S, 0)}\ \text{against}\ 12{,}000`],
        ['What can be done: smaller footprint with more floors, underground parking, or an exemption from the rules.', null],
      ]);
    }
    upd();
  }

  function vizDev(root) {
    const f = frame(root, 'From empty plot to let building: money, debt, ratios', 'Plot: 6 million, half with a land loan (10%, accrued). Construction in two equal years. Building let from year 4. Then a mortgage repays both loans.');
    const k = slider(f.ctr, { label: 'Construction cost', min: 16, max: 40, step: 1, value: 26, format: mln }, upd);
    const s = slider(f.ctr, { label: 'Of which construction loan (9%)', min: 0, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'NOI from year 4', min: 1, max: 5, step: 0.1, value: 3.1, format: mln }, upd);
    const m = slider(f.ctr, { label: 'Mortgage rate (interest only)', min: 0.03, max: 0.1, step: 0.0025, value: 0.065, format: p2 }, upd);
    function upd() {
      const c = k.value / 2, L = c * s.value, A = [3, 3.3, 3.63, 3.993], B = [0, L, L * 1.09 + L, (L * 1.09 + L) * 1.09], inv = [6, 6 + c, 6 + 2 * c, 6 + 2 * c], eq = [3, 3 + c - L, 3 + 2 * (c - L), 3 + 2 * (c - L)], D = A[3] + B[3], I = D * m.value, V = n.value / 0.075;
      f.plot.innerHTML = table(['End of year', 'Land loan', 'Construction loan', 'Equity paid in', 'Debt / invested'], [0, 1, 2, 3].map(t => [String(t), n2(A[t]), n2(B[t]), n2(eq[t]), p0((A[t] + B[t]) / inv[t])]), [3]);
      f.out.innerHTML = `<span>Mortgage: <b>${n2(D)} million</b></span><span>Debt service coverage in year 4: <b>${x2(n.value / I)}</b></span><span>Equity dividend rate: <b>${p1((n.value - I) / eq[3])}</b></span><span>Value at a 7.5% cap rate: <b>${n1(V)} million</b>, LTV ${p0(D / V)}</span>`;
      explain(f.calc, [
        ['Land loan after three years:', T`3\cdot 1.10^3 = ${F(A[3], 2)}`],
        ['Construction loan after two and three years:', T`${F(L, 2)}\cdot 1.09 + ${F(L, 2)} = ${F(B[2], 2)};\quad ${F(B[2], 2)}\cdot 1.09 = ${F(B[3], 2)}`],
        ['Interest on the mortgage:', T`${F(D, 2)}\cdot ${P(m.value, 2)} = ${F(I, 2)}`],
        ['Coverage and equity dividend rate:', T`\frac{${F(n.value, 1)}}{${F(I, 2)}} = ${F(n.value / I, 2)},\qquad \frac{${F(n.value, 1)} - ${F(I, 2)}}{${F(eq[3], 2)}} = ${P((n.value - I) / eq[3], 1)}`],
        ['Interest accrued during construction is a real cost, though nobody pays it in cash then. A year’s delay makes the debt grow, while the rent is missing.', null],
      ]);
    }
    upd();
  }

  function vizVac(root) {
    const f = frame(root, 'Value depends on three numbers', 'Logistics hall of 20,000 m²; property tax and operation 310,000, maintenance 90,000 a year.');
    const r = slider(f.ctr, { label: 'Rent per m² a year', min: 50, max: 140, step: 2, value: 90, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Vacancy', min: 0, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cap rate', min: 0.04, max: 0.1, step: 0.0025, value: 0.06, format: p2 }, upd);
    function upd() {
      const g = (a, b) => 0.02 * a * (1 - b) - 0.4, N = g(r.value, v.value), V = N / c.value, S = [['Weak', r.value * 0.9, Math.min(0.9, v.value + 0.08), 0.25], ['Base', r.value, v.value, 0.5], ['Strong', r.value * 1.07, Math.max(0, v.value - 0.05), 0.25]], E = S.reduce((a, x) => a + x[3] * g(x[1], x[2]) / c.value, 0);
      f.plot.innerHTML = table(['Scenario', 'Probability', 'Rent', 'Vacancy', 'NOI, million', 'Value, million'], S.map(x => [x[0], p0(x[3]), n1(x[1]), p0(x[2]), n2(g(x[1], x[2])), n1(g(x[1], x[2]) / c.value)]), [1]);
      f.out.innerHTML = `<span>Base value: <b>${n1(V)} million</b></span><span>Expected value: <b>${n1(E)} million</b></span><span>If the cap rate rises by 1 point: <b>${h1(c.value / (c.value + 0.01) - 1)}</b></span>`;
      explain(f.calc, [
        ['NOI:', T`20{,}000\cdot ${r.value}\cdot(1 - ${F(v.value, 2)}) - 400{,}000 = ${F(N * 1e6, 0)}`],
        ['Value:', T`\frac{${F(N, 3)}}{${P(c.value, 2)}} = ${F(V, 1)}\ \text{million}`],
        ['Expected value:', T`0.25\cdot ${F(g(S[0][1], S[0][2]) / c.value, 1)} + 0.5\cdot ${F(V, 1)} + 0.25\cdot ${F(g(S[2][1], S[2][2]) / c.value, 1)} = ${F(E, 1)}`],
        ['Costs are mostly fixed, so a small fall in rent takes away a larger part of NOI. The cap rate works like a discount rate: value reacts most strongly when it is low.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Positive and negative leverage', 'Purchase price 50 million, NOI yield (cap rate) 6%, interest-only loan, one year.');
    const l = slider(f.ctr, { label: 'Loan-to-value', min: 0, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Interest rate', min: 0.02, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Change in value', min: -0.2, max: 0.15, step: 0.01, value: 0.02, format: sp(p0) }, upd);
    function upd() {
      const e = x => (0.06 - x * i.value) / (1 - x), t = x => (0.06 + g.value - x * i.value) / (1 - x), X = linspace(0, 0.8, 60), y = X.flatMap(x => [e(x), t(x)]);
      draw(f.plot, { height: 210, x: { domain: [0, 0.8], label: 'Loan-to-value', format: p0 }, y: { domain: [Math.min(0, ...y) - 0.02, Math.max(...y) + 0.02], label: 'Return on equity', format: p0 }, legend: [{ label: 'dividend', color: C1 }, { label: 'with change in value', color: C3 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, e(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, t(x)]), color: C3, width: 3 }, { type: 'points', data: [[l.value, e(l.value)]], color: C1, r: 6 }, { type: 'points', data: [[l.value, t(l.value)]], color: C3, r: 6 }] });
      f.out.innerHTML = `<span>Equity dividend rate: <b>${p1(e(l.value))}</b></span><span>Total: <b>${h1(t(l.value))}</b></span><span>${i.value < 0.06 ? 'Interest below cap rate: <b>leverage raises income</b>' : i.value > 0.06 ? 'Interest above cap rate: <b>negative leverage</b>' : '<b>Leverage is neutral</b>'}</span>`;
      explain(f.calc, [
        ['Dividend:', T`\frac{6\% - ${F(l.value, 2)}\cdot ${P(i.value, 2)}}{1 - ${F(l.value, 2)}} = ${P(e(l.value), 1)}`],
        ['With change in value:', T`\frac{6\% ${g.value < 0 ? '-' : '+'} ${P(Math.abs(g.value), 0)} - ${F(l.value, 2)}\cdot ${P(i.value, 2)}}{1 - ${F(l.value, 2)}} = ${P(t(l.value), 1)}`],
        ['After 2022 interest rates rose above cap rates in many cities: debt then took away income instead of adding to it, and refinancing required fresh equity.', null],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'Real option: decide later whether to build luxury flats', 'Plot: 5 million now; construction 9 million at the end of years 1 and 2; building then worth 25 million. Upgrade: +2 million at the end of year 2, decided after year 1. (Million.)');
    const p = slider(f.ctr, { label: 'Probability of luxury demand', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Value of the luxury building', min: 25, max: 36, step: 0.5, value: 30, format: mln }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.06, max: 0.18, step: 0.005, value: 0.12, format: p1 }, upd);
    function upd() {
      const q = 1 + r.value, b = -5 - 9 / q - 9 / q ** 2 + 25 / q ** 2, g = Math.max(0, v.value - 25 - 2), o = p.value * g / q ** 2;
      f.plot.innerHTML = bars([{ label: 'NPV without option', ...mid(b, 12), color: b < 0 ? C2 : C1, text: g2(b) }, { label: 'Value of the option', ...mid(o, 12), color: C4, text: g2(o) }, { label: 'NPV with option', ...mid(b + o, 12), color: b + o < 0 ? C2 : C3, text: g2(b + o) }]);
      f.out.innerHTML = `<span>With option: <b>${g2(b + o)} million</b></span><span><b>${b + o > 0 ? 'start it' : 'do not start it'}</b></span>`;
      explain(f.calc, [
        ['Without option:', T`-5 - \frac{9}{${F(q, 3)}} - \frac{9}{${F(q, 3)}^2} + \frac{25}{${F(q, 3)}^2} = ${F(b, 2)}`],
        ['Gain of the upgrade, if there is demand:', T`\max(0;\ ${F(v.value, 1)} - 25 - 2) = ${F(g, 1)}`],
        ['Value of the option:', T`${F(p.value, 2)}\cdot\frac{${F(g, 1)}}{${F(q, 3)}^2} = ${F(o, 2)}`],
        ['An option is never worth less than zero, because we use it only when it pays. In exchange it has a price: larger foundations, double plans, permits.', null],
      ]);
    }
    upd();
  }

  function vizComp(root) {
    const f = frame(root, 'Comparable sales: adjusting neighbours', 'Subject: 4,000 m² office, age 10 years. Three recent sales; adjustment for location is given.');
    const a = slider(f.ctr, { label: 'Price falls for a year of age by', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Market growth since, a month', min: -0.02, max: 0.02, step: 0.001, value: 0.003, format: h1 }, upd);
    const C = [['Harbour St.', 3150, 4, 3, -0.05], ['Station Sq.', 2700, 16, 8, 0.04], ['Park Lane', 2980, 12, 5, 0]];
    function upd() {
      const R = C.map(([n, p, y, m, l]) => { const A = (y - 10) * a.value, M = m * t.value; return [n, p, A, M, l, p * (1 + A + M + l)]; }), av = R.reduce((s, x) => s + x[5], 0) / 3;
      f.plot.innerHTML = table(['Sale', 'Price per m²', 'Age', 'Time', 'Location', 'Adjusted'], R.map(x => [x[0], n0(x[1]), h1(x[2]), h1(x[3]), h1(x[4]), n0(x[5])]));
      f.out.innerHTML = `<span>Average: <b>${n0(av)} per m²</b></span><span>Value: <b>${n1(av * 0.004)} million</b></span>`;
      explain(f.calc, [
        ['Harbour St. is six years younger than ours, so its price has to be reduced:', T`(4 - 10)\cdot ${P(a.value, 2)} = ${P(R[0][2], 1)}`],
        ['Its adjusted price:', T`3{,}150\cdot(1 ${R[0][2] + R[0][3] + R[0][4] < 0 ? '-' : '+'} ${F(Math.abs(R[0][2] + R[0][3] + R[0][4]), 3)}) = ${F(R[0][5], 0)}`],
        ['Average value:', T`${F(av, 0)}\cdot 4{,}000 = ${F(av * 0.004, 1)}\ \text{million}`],
        ['The direction is always towards our building: if the comparable is better, its price is reduced.', null],
      ]);
    }
    upd();
  }

  const stump = (n, p) => p * 420 * (1 - Math.exp(-0.05 * n)) ** 3;
  function lev(n, r, p) { const q = (1 + r) ** n, th = n > 16 ? 900 * p / 45 * (1 + r) ** (n - 16) : 0, N = stump(n, p) + th - 1200 * q - 25 * (q - 1) / r; return [N, N / (q - 1), th, q]; }
  function vizTimber(root) {
    const f = frame(root, 'Timberland: when to cut, and what is the land worth?', 'Per hectare: planting 1,200, management 25 a year, thinning in year 16.');
    const n = slider(f.ctr, { label: 'Harvest cycle', min: 18, max: 60, step: 1, value: 30, format: v => n0(v) + ' years' }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.02, max: 0.07, step: 0.0025, value: 0.04, format: p2 }, upd);
    const p = slider(f.ctr, { label: 'Stumpage price per m³', min: 25, max: 80, step: 1, value: 45, format: n0 }, upd);
    function upd() {
      const [N, L, th, q] = lev(n.value, r.value, p.value), X = linspace(18, 60, 42), Y = X.map(x => [x, lev(x, r.value, p.value)[1]]), b = Y.reduce((a, x) => x[1] > a[1] ? x : a), y = Y.map(d => d[1]);
      draw(f.plot, { height: 200, x: { domain: [18, 60], label: 'Harvest cycle, years', format: n0 }, y: { domain: [Math.min(0, ...y) * 1.05 - 100, Math.max(100, ...y) * 1.1], label: 'Land value per hectare', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [b], color: C4, r: 6 }, { type: 'points', data: [[n.value, L]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Net future value: <b>${n0(N)}</b></span><span>Land expectation value: <b>${n0(L)} per hectare</b></span><span>Best cycle: <b>${n0(b[0])} years</b></span>`;
      explain(f.calc, [
        ['Wood at harvest + thinning with interest:', T`${F(stump(n.value, p.value), 0)} + ${F(th, 0)}`],
        ['Costs with interest:', T`1{,}200\cdot ${F(q, 3)} + 25\cdot\frac{${F(q, 3)} - 1}{${F(r.value, 4)}} = ${F(1200 * q + 25 * (q - 1) / r.value, 0)}`],
        ['Land expectation value: the same cycle repeats for ever.', T`LEV = \frac{NFV}{(1 + r)^n - 1} = \frac{${F(N, 0)}}{${F(q - 1, 3)}} = ${F(L, 0)}`],
        ['If prices are low, we wait: trees go on growing. That is the special option of timberland.', null],
      ]);
    }
    upd();
  }

  function vizFarm(root) {
    const f = frame(root, 'Farmland leased out: where does the return come from?', 'Land price: 20,000 per hectare. Property tax 0.4% of the value a year. Holding period 10 years.');
    const l = slider(f.ctr, { label: 'Rent per hectare', min: 200, max: 1600, step: 20, value: 640, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Growth of the land price', min: -0.02, max: 0.08, step: 0.005, value: 0.035, format: h1 }, upd);
    const i = slider(f.ctr, { label: 'Inflation', min: 0, max: 0.08, step: 0.005, value: 0.025, format: p1 }, upd);
    function upd() {
      const y = l.value / 20000 - 0.004, R = irr([-20000, ...Array.from({ length: 10 }, (_, t) => (l.value - 80) * (1 + g.value) ** t + (t === 9 ? 20000 * (1 + g.value) ** 10 : 0))]), re = (1 + R) / (1 + i.value) - 1;
      f.plot.innerHTML = bars([{ label: 'Net rent', ...mid(y, 450), color: C1, text: h1(y) }, { label: 'Price growth', ...mid(g.value, 450), color: g.value < 0 ? C2 : C4, text: h1(g.value) }, { label: 'Nominal return', ...mid(R, 450), color: C3, text: h1(R) }, { label: 'Real return', ...mid(re, 450), color: C5, text: h1(re) }]);
      f.out.innerHTML = `<span>Return: <b>${p1(R)}</b> a year</span><span>Real: <b>${p1(re)}</b></span>`;
      explain(f.calc, [
        ['Net rental yield:', T`\frac{${l.value} - 80}{20{,}000} = ${P(y, 1)}`],
        ['If rent grows together with the land price:', T`${P(y, 1)} ${g.value < 0 ? '-' : '+'} ${P(Math.abs(g.value), 1)} = ${P(R, 1)}`],
        ['Real return:', T`\frac{${F(1 + R, 4)}}{${F(1 + i.value, 3)}} - 1 = ${P(re, 1)}`],
        ['Permanent crops (fruit, vines) bring more per hectare, but need years and money before the first harvest. Row crops can be changed every year.', null],
      ]);
    }
    upd();
  }

  function vizMoic(root) {
    const f = frame(root, 'Renovating a housing estate: multiple and IRR', 'Purchase 40 million; renovation 3 million a year for three years; NOI now 3.0 million, 2.8 during the work; sale at the end of year 4. No debt.');
    const u = slider(f.ctr, { label: 'NOI in year 4, higher by', min: 0, max: 0.8, step: 0.02, value: 0.36, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Exit cap rate', min: 0.05, max: 0.1, step: 0.0025, value: 0.065, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Performance fee above the hurdle', min: 0, max: 0.3, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const N = 3 * (1 + u.value), S = N / c.value, cf = [-40, -0.2, -0.2, -0.2, N + S], out = 40 + 9, inn = 2.8 * 3 + N + S, g = irr(cf), base = [-40, -0.6, -0.6, -0.6, N + S - 0.4], m = irr(base), fee = m > 0.08 ? h.value * Math.max(0, S - 40 - 9) : 0, net = irr([-40, -0.6, -0.6, -0.6, N + S - 0.4 - fee]);
      f.plot.innerHTML = table(['Year', 'Investment', 'NOI', 'Sale', 'Together'], [0, 1, 2, 3, 4].map(t => [String(t), n1(t === 0 ? -40 : t < 4 ? -3 : 0), n2(t === 0 ? 0 : t < 4 ? 2.8 : N), t === 4 ? n1(S) : '–', g1(cf[t])]), [4]);
      f.out.innerHTML = `<span>MOIC (gross): <b>${x2(inn / out)}</b></span><span>Gross IRR: <b>${p1(g)}</b></span><span>After a 1% management fee: <b>${p1(m)}</b></span><span>After performance fee (${n1(fee)} million): <b>${p1(net)}</b></span>`;
      explain(f.calc, [
        ['Sale price:', T`\frac{3.0\cdot ${F(1 + u.value, 2)}}{${P(c.value, 2)}} = \frac{${F(N, 2)}}{${P(c.value, 2)}} = ${F(S, 1)}`],
        ['Multiple = all inflows / all outflows:', T`\frac{3\cdot 2.8 + ${F(N, 2)} + ${F(S, 1)}}{40 + 9} = ${F(inn / out, 2)}`],
        [m > 0.08 ? 'The IRR after the management fee exceeds the 8% hurdle, so the performance fee is due on the gain in value above costs:' : 'The IRR after the management fee does not reach the hurdle of 8%: no performance fee.', m > 0.08 ? T`${F(h.value, 2)}\cdot(${F(S, 1)} - 49) = ${F(fee, 2)}` : null],
        ['The multiple does not see time: the same multiple is worth much less if the renovation takes two years longer.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3mp/realestate', level: 'III',
    kicker: 'CFA Level III pathway · Private Markets',
    title: 'Private Real Estate Investments',
    lead: 'A finished office building behaves like a bond; an empty plot behaves like a start-up. In this chapter we follow a development from plan to rent, value it with several methods, count the value of flexibility, and look at forests and farmland, too.',
    tex: T`V = \frac{\htmlClass{c-beta}{NOI}}{\htmlClass{c-prem}{cap}}`,
    legend: [['c-beta', 'net operating income'], ['c-prem', 'capitalisation rate']],
    story: [
      ['pr-dev', '<path d="M12 56 H108 M24 56 V28 H52 V56 M62 56 V14 H92 V56" fill="none" stroke="currentColor" stroke-width="4"/><path d="M30 36 H46 M30 46 H46 M68 24 H86 M68 36 H86 M68 46 H86" stroke="var(--hero-accent)" stroke-width="4"/>', 'Features and development', 'Five phases, loans, ratios'],
      ['pr-value', '<path d="M10 54 C34 54 40 22 60 22 S92 40 110 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 54 H112" stroke="currentColor" stroke-width="4"/>', 'Economic drivers', 'Rent, vacancy, cap rate, leverage'],
      ['pr-dd', '<path d="M12 32 H42 M42 32 L70 14 M42 32 L70 50 M70 14 H104 M70 50 H104" stroke="currentColor" stroke-width="4" fill="none"/><circle cx="42" cy="32" r="7" fill="var(--hero-accent)"/>', 'Due diligence, valuation', 'Six areas, methods, options'],
      ['pr-land', '<path d="M30 56 V42 M30 8 L14 42 H46 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M62 56 C70 40 70 40 70 24 M84 56 C90 40 90 40 90 24 M104 56 C108 44 108 40 108 30" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'Timber, farmland, risk', 'Land value, MOIC, allocation'],
    ],
    secs: [
      ['pr-theory', 'Theory', 'Theory: a building is a stream of rent plus an option', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>NOI</b><p>Rent received − operating costs, before interest and tax.</p></div>
<div><b>Cap rate</b><p>NOI / value.</p></div>
<div><b>LTV</b><p>Loan / value.</p></div>
<div><b>Debt service coverage</b><p>NOI / (interest + repayment).</p></div>
<div><b>Equity dividend rate</b><p>(NOI − debt service) / equity.</p></div>
<div><b>Core, value-add, opportunistic</b><p>Ready, to be improved, to be built.</p></div>
<div><b>Setback</b><p>Obligatory distance from the plot’s border.</p></div>
<div><b>Stumpage</b><p>Price of standing timber.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The German forester <b>Martin Faustmann</b> asked in 1849 what bare land is worth if a forest is planted and cut on it for ever. His formula is still the basis of the land expectation value: in fact one of the first correct present value calculations with an infinite horizon. The idea of real options in construction was described by <b>Sheridan Titman</b> in 1985: that is why a car park sometimes stands on the most expensive plot in the city centre. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>In core real estate rent dominates; in development, the change in value. The latter pays because someone takes on the risk of permits, construction and letting. Each finished phase reduces the risk, and the required return with it: this fall is the developer’s profit.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. NOI is stable or grows steadily.</b> Direct capitalisation holds only then; otherwise discounted cash flow is needed.</p>
<p><b>2. The cap rate can be observed.</b> With few sales it is an estimate.</p>
<p><b>3. The loan can be refinanced on completion.</b> Rates may be higher by then.</p>
<p><b>4. Appraised values follow the market.</b> With a delay, so reported risk is too low.</p>
</div>`],
      ['pr-dev', 'Features, development', 'Features and the five phases of development', T`
<viz which>
<table class="t"><tr><th>Phase</th><th>What happens?</th><th>Financing</th><th>Main risk</th></tr>
<tr><td>1. Planning</td><td>physical and economic feasibility</td><td>equity</td><td>small amount, uncertain outcome</td></tr>
<tr><td>2. Land purchase</td><td>title, environment, permits</td><td>acquisition and development loan</td><td>permits</td></tr>
<tr><td>3. Construction</td><td>drawdowns by milestones</td><td>construction and development loan</td><td>costs, delay</td></tr>
<tr><td>4. Completion, letting</td><td>tenants move in</td><td>combined into a commercial mortgage</td><td>highest: market may have changed</td></tr>
<tr><td>5. Operation</td><td>rent, dividends</td><td>mortgage</td><td>decreasing</td></tr></table>
<viz plot>
<deal dev>
<viz dev>
<p><b>Vehicles:</b> limited partnership; separately managed account for large investors; closed-end fund with a finite life; <b>interval fund</b>, which redeems a limited amount at fixed times.</p>`],
      ['pr-value', 'Economic drivers', 'Economic value drivers and role in the portfolio', T`
<p><b>National:</b> GDP, employment, wages, interest rates. <b>Local:</b> business climate, taxes, regulation, supply under construction, transport. For core real estate the rent, for opportunistic investments the change in price is decisive; and because building takes years, not today’s market but the one at completion.</p>
<viz vac>
<viz lev>
<p><b>Liquidity:</b> stakes can be sold on the secondary market, usually below net asset value. Interval funds help in quiet times, but in a crisis everyone wants to redeem at once, and the limit applies.</p>`],
      ['pr-dd', 'Due diligence, valuation', 'Due diligence and valuation', T`
<table class="t"><tr><th>Area</th><th>Questions</th></tr>
<tr><td>1. Market</td><td>occupancy, rents, sales, land prices, construction costs</td></tr>
<tr><td>2. Property, plans</td><td>survey, environment, architect and engineer</td></tr>
<tr><td>3. Developer, contractors</td><td>track record, creditworthiness, insurance; turnkey concentrates risk in one firm</td></tr>
<tr><td>4. Leases, cash flow</td><td>anchor tenant, preliminary contracts, assumptions</td></tr>
<tr><td>5. Financing</td><td>leverage, commitment for the final loan, use of drawdowns</td></tr>
<tr><td>6. Partnership, law</td><td>lock-up, removal of the manager, title, taxes</td></tr></table>
<table class="t"><tr><th>Method</th><th>For what?</th></tr>
<tr><td>Direct capitalisation</td><td>let building with stable income</td></tr>
<tr><td>Discounted cash flow</td><td>changing income; terminal value with the cap rate</td></tr>
<tr><td>Comparable sales</td><td>plot, flats; per m² or by rent multiple</td></tr>
<tr><td>Cost</td><td>new or special building; as a check</td></tr></table>
<viz comp>
<viz opt>
<div class="fgrid"><div class="fcard"><span class="flabel">Project with a real option</span>$$NPV = NPV_0 + V_{option} - C_{option}$$</div></div>`],
      ['pr-land', 'Timber, farmland, risk', 'Timberland, farmland, risk and return', T`
<viz timber>
<p>Low-quality wood goes to paper mills, thick trunks to construction; the older the tree, the higher the price per m³. Additional income: carbon credits, hunting, recreation. Risks: fire, drought, pests, storms.</p>
<viz farm>
<table class="t"><tr><th></th><th>Timberland</th><th>Farmland</th></tr>
<tr><td>Cycle</td><td>25 years or more</td><td>one year (row crops) or several (permanent)</td></tr>
<tr><td>Income</td><td>at harvest</td><td>rent every year</td></tr>
<tr><td>Flexibility</td><td>harvest can wait</td><td>rezoning, change of crop</td></tr>
<tr><td>State</td><td>carbon credits</td><td>price support, biofuel rules</td></tr>
<tr><td>Diversification</td><td>good, growth is biological</td><td>good, food is always needed</td></tr></table>
<viz moic>
<p><b>In the allocation:</b> core real estate replaces part of the bonds (income, some inflation protection); value-add and opportunistic belong to private equity (growth, illiquidity). The premium for illiquidity can only be earned by those who do not need the money.</p>`],
      ['pr-prac', 'In practice', 'How is it done in practice? An old printing house', T`
<ol class="steps">
<li><b>Opportunity</b><span class="who">acquisitions</span><p>Empty printing house near a university: 9 million.</p></li>
<li><b>Feasibility</b><p>Student housing with 220 rooms; 6,400 m²; the plan fits, permit for change of use needed.</p></li>
<li><b>Budget</b><span class="who">engineer</span><p>Conversion 21 million + 10% reserve.</p></li>
<li><b>Income</b><p>220 rooms · 520 a month · 11 months · 95% − 24% costs: NOI 0.91 million... too little.</p></li>
<li><b>Decision</b><span class="who">committee</span><p>Yield on cost only 2.8%. In this form: no.</p></li>
<li><b>New plan</b><p>Two more floors, 430 rooms, 34 million in all: NOI 1.78 million, 5.2%. Still below the 6.5% needed.</p></li>
<li><b>Negotiation</b><p>The seller gives an option for a year for 200,000: buy only if the city permits 600 rooms.</p></li>
<li><b>Result</b><p>Permit arrives in month ten; 41 million cost, 2.48 million NOI: 6.0%; purchase price reduced by 3 million: 6.5%. Start.</p></li>
</ol>`],
    ],
    deals: {
      dev: { w: 740, h: 280, aria: 'Financing of a real estate development', nodes: { I: { x: 110, y: 60, label: 'Investors', sub: 'limited partners', kind: 'me', w: 140 }, L: { x: 110, y: 215, label: 'Construction lender', sub: 'land and building loans', kind: 'bank', w: 180 }, P: { x: 385, y: 135, label: 'Project company', kind: 'me', w: 150 }, C: { x: 635, y: 60, label: 'Contractors', kind: 'mkt', w: 130 }, M: { x: 635, y: 215, label: 'Mortgage bank', sub: 'after completion', kind: 'bank', w: 150 } }, edges: [{ from: 'I', to: 'P', label: 'equity', color: 'c1' }, { from: 'L', to: 'P', label: 'drawdowns', color: 'c4' }, { from: 'P', to: 'C', label: 'milestones', color: 'c2' }, { from: 'M', to: 'P', label: 'mortgage', color: 'c3' }], caption: 'Money is paid as construction progresses. After completion the mortgage repays the land and construction loans.' },
    },
    viz: { which: vizWhich, plot: vizPlot, dev: vizDev, vac: vizVac, lev: vizLev, opt: vizOpt, comp: vizComp, timber: vizTimber, farm: vizFarm, moic: vizMoic },
    qa: [
      ['Describe the phases of a development and the changes in risk.', 'Planning, land purchase, construction, completion with letting, and operation. Invested money and thus exposure grows until completion, and the market may change during the years of construction, so risk peaks just before letting. When tenants pay, risk falls, and the expensive construction loans can be replaced with a cheaper mortgage.', ['five phases', 'peak before letting', 'mortgage replaces loans']],
      ['How do the three real estate styles differ?', 'Core: let, good quality buildings with little leverage; the return is mostly rent. Value-add: renovation, new tenants; rent and growth. Opportunistic: new development or a complete change; almost only growth in value, with high leverage and construction risk.', ['core: rent', 'value-add: improvement', 'opportunistic: development']],
      ['What do real options add to a project, and how are they valued?', 'The developer may delay, split into parts, or change the use. These rights are exercised only if favourable, so their value is never negative. First the NPV without options is calculated, then the option’s value from a decision tree or a pricing model is added, minus its cost.', ['delay, sequencing, switching', 'value ≥ 0', 'NPV + option − cost']],
      ['How is timberland valued?', 'All income and cost of a harvest cycle are compounded to the harvest: this is the net future value. Dividing by (1 + r)ⁿ − 1 gives the value of the bare land for infinitely repeated cycles. Special features: biological growth regardless of the economy, and the option of waiting with the harvest.', ['NFV', 'infinite cycles', 'biological growth, waiting']],
      ['What are the limits of the money multiple, and what should be examined beside it?', 'MOIC is the ratio of all inflows to outflows; it ignores time, and is usually calculated before fees. IRR takes timing into account, but assumes reinvestment. Both should be examined net of fees, together with leverage and the assumed exit cap rate.', ['no time', 'gross', 'IRR + leverage + exit']],
    ],
    probs: [
      ['Development ratios (5 points)', 'Land loan 2 million at 9%, accrued three years. Construction loan: 7 million at the end of years 1 and 2 each at 10%. Equity in total 8 million. At the end of year 3 a 7% interest-only mortgage replaces both. NOI in year 4: 2.4 million. Mortgage, coverage, equity dividend rate?', [
        ['Land loan', T`$$2\cdot 1.09^3 = 2.590$$`],
        ['Construction loan', T`$$(7\cdot 1.1 + 7)\cdot 1.1 = 16.17$$`],
        ['Mortgage, interest', T`$$18.76;\quad 1.313$$`],
        ['Ratios', T`$$\frac{2.4}{1.313} = 1.83;\quad \frac{2.4 - 1.313}{8} = 13.6\%$$`]]],
      ['Feasibility (3 points)', 'A finished building would bring 1.9 million NOI; cap rate 6.25%. Total cost 27 million. Profit? Yield on cost? What cap rate makes the profit zero?', [
        ['Value', T`$$1.9/0.0625 = 30.4;\ \text{profit } 3.4$$`],
        ['Yield on cost', T`$$1.9/27 = 7.04\%$$`],
        ['Break-even', T`$$7.04\%,\ \text{i.e. 79 basis points of cushion}$$`]]],
      ['Timberland (4 points)', 'Net future value per hectare in a 28-year cycle: 6,300. Required return 4.5%. Land expectation value? For 250 hectares?', [
        ['Factor', T`$$1.045^{28} - 1 = 2.4297$$`],
        ['LEV', T`$$6{,}300/2.4297 = 2{,}593$$`],
        ['Together', T`$$648{,}000$$`]]],
      ['Real option (4 points)', 'Plot now 4 million, construction 12 million at the end of year 1, value at the end of year 1: 17.5 million as offices; or with 50% probability 21 million as flats, with 1.2 million extra cost. Required return 11%. NPV without and with the option?', [
        ['Without', T`$$-4 + \frac{17.5 - 12}{1.11} = +0.95$$`],
        ['Option', T`$$0.5\cdot\frac{21 - 17.5 - 1.2}{1.11} = 1.04$$`],
        ['With', T`$$+1.99\ \text{million}$$`]]],
      ['Recommend (4 points)', 'A foundation wants stable income of 4% from real estate, with little leverage; a sovereign fund wants long-term growth, and can wait 12 years. Recommend styles and vehicles.', [
        ['Foundation', 'Core: let buildings, sale and leaseback; open-ended or interval fund, low LTV.'],
        ['Sovereign fund', 'Value-add and opportunistic closed-end funds, co-investments, timberland; spread over vintages.'],
        ['Common', 'Due diligence of the manager, valuation policy, limit for a single region or sector.']]],
    ],
    vignette: '<p><b>Case.</b> <b>Halvard Property</b> plans a logistics centre. The plot costs 5 million, 2 million of it with a loan (8%, interest accrued for three years). Construction: 12 million at the end of year 1 and year 2 each, of which 8 million each with a construction loan at 9% (interest accrued). At the end of year 3 an interest-only mortgage at 6.5% repays both loans. From year 4 rent is 3.2 million, operating costs 0.4 million. Market cap rate: 7%.</p><p>Halvard also examines 400 hectares of forest: net future value per hectare 5,400 in a 30-year cycle, required return 4%.</p>',
    mcq: [
      ['Balance of the land loan at the end of year 3:', ['2.52 million', '2.00 million', '2.48 million'], 0, '2·1.08³.'],
      ['Balance of the construction loan at the end of year 3:', ['18.22 million', '16.72 million', '17.44 million'], 0, '(8·1.09 + 8)·1.09.'],
      ['Debt service coverage in year 4:', ['2.08×', '2.37×', '1.48×'], 0, '2.8/(20.74·6.5%).'],
      ['Halvard’s own equity in the project:', ['11 million', '29 million', '13 million'], 0, '3 + 4 + 4.'],
      ['Equity dividend rate in year 4:', ['13.2%', '25.5%', '9.7%'], 0, '(2.8 − 1.348)/11.'],
      ['Value of the finished centre:', ['40.0 million', '45.7 million', '29.0 million'], 0, '2.8/7%.'],
      ['LTV after completion, on this value:', ['52%', '72%', '65%'], 0, '20.74/40.'],
      ['Style of the investment:', ['opportunistic', 'core', 'value-add'], 0, 'New development.'],
      ['The phase with the highest risk is typically:', ['completion before letting', 'stable operation', 'after refinancing with a mortgage'], 0, 'All the money has been spent and debt is at its maximum, but there is no rent yet and nobody knows whether tenants will be found.'],
      ['Land expectation value of the forest per hectare:', ['about 2,400', 'about 1,660', 'about 5,400'], 0, '5,400/(1.04³⁰ − 1).'],
      ['If half of the centre is built only after the first half has been let, Halvard uses a:', ['sequencing option', 'switching option', 'delay option for the entire project'], 0, 'The second phase is started only if the first is a success. A delay option would postpone the entire project.'],
      ['Valuation of the empty plot is best based on:', ['comparable sales', 'direct capitalisation', 'rent multiples'], 0, 'It has no income.'],
    ],
    sum: {
      formulas: [['value', T`$V = \frac{NOI}{cap}$`, 'stable income'], ['debt service coverage', T`$DSCR = \frac{NOI}{DS}$`, ''], ['equity dividend rate', T`$\frac{NOI - DS}{E}$`, ''], ['project with option', T`$NPV_0 + V_{option} - C_{option}$`, ''], ['land expectation value', T`$LEV = \frac{NFV}{(1 + r)^n - 1}$`, 'timberland'], ['multiple', T`$MOIC = \frac{\text{inflows}}{\text{outflows}}$`, 'no time value']],
      mistakes: [['Accrued interest during construction forgotten.', 'It increases the final mortgage.'], ['Interest deducted from NOI.', 'NOI is before financing.'], ['Better comparable, higher adjustment.', 'It is reduced.'], ['Leverage always helps.', 'Only if interest is below the cap rate.']],
      terms: [['anchor tenant', 'large tenant attracting others'], ['turnkey', 'contractor hands over a completely finished building'], ['sale and leaseback', 'sale with immediate lease'], ['interval fund', 'limited redemption at fixed dates'], ['pulpwood', 'thin wood for paper'], ['yield on cost', 'NOI / total cost']],
      goals: [['Features and development', '<a href="#pr-dev">Part 1</a>, T1–T2, P1'], ['Economic drivers, role in the portfolio', '<a href="#pr-value">Part 2</a>, P2, P5'], ['Due diligence and valuation', '<a href="#pr-dd">Part 3</a>, T3, P4'], ['Timberland and farmland', '<a href="#pr-land">Part 4</a>, T4, P3'], ['Risk and return', '<a href="#pr-land">Part 4</a>, T5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3mp/special">Private Special Situations</a>. Next: <a href="#/cfa3mp/infra">Infrastructure</a>.',
    },
    defs: { V: ['Value of the property', ''], N: ['Net operating income', 'Rent − operating costs, before interest and tax.'], c: ['Cap rate', 'NOI / value.'], DS: ['Debt service', 'Interest + repayment in the year.'], DC: ['Debt service coverage ratio', 'NOI / debt service.'], E: ['Equity', ''], P: ['Net present value', 'Index 0: without option.'], o: ['Value and cost of the option', ''], L: ['Land expectation value', 'Value of bare land for endless harvest cycles.'], F: ['Net future value', 'Income minus costs compounded to the harvest.'], r: ['Required return', ''], n: ['Length of the harvest cycle', ''], M: ['Multiple of invested capital', ''] },
    symbols: [['V', 'V'], ['NOI', 'N'], ['cap', 'c'], ['DS', 'DS'], ['DSCR', 'DC'], ['E', 'E'], ['NPV', 'P'], ['NPV_0', 'P'], ['V_{option}', 'o'], ['C_{option}', 'o'], ['LEV', 'L'], ['NFV', 'F'], ['r', 'r'], ['n', 'n'], ['MOIC', 'M']],
    terms: [['anchor tenant', 'Large tenant which attracts others.'], ['leverage', 'Use of debt.'], ['GDP', 'Gross domestic product.'], ['carbon credits', 'Tradable proof of carbon dioxide absorbed or avoided.'], ['thinning', 'Cutting some trees so that the rest grow better.'], ['net asset value', 'Value of the fund’s assets minus debts.'], ['title', 'Legal ownership of the land.']],
  });
})();
