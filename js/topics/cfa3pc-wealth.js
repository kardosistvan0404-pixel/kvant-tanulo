/* CFA Level III · Portfolio Construction · An Overview of Private Wealth Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;
  const tn = x => n0(x).replace(/,/g, '{,}');

  function vizGini(root) {
    const f = frame(root, 'How unequal is wealth?', 'Five groups of equal size. The curve shows what share of wealth belongs to the poorest x percent.');
    const a = slider(f.ctr, { label: 'Share of the richest fifth', min: 0.2, max: 1, step: 0.02, value: 0.7, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Of the rest, what does the fourth fifth own?', min: 0.25, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const R = 1 - a.value, q = b.value, w = [R * (1 - q) / 6, R * (1 - q) / 3, R * (1 - q) / 2, R * q, a.value].sort((x, y) => x - y); let c = 0; const L = [[0, 0]]; w.forEach((x, i) => { c += x; L.push([(i + 1) / 5, c]); });
      let B = 0; for (let i = 1; i < 6; i++) B += (L[i][1] + L[i - 1][1]) / 10; const G = 1 - 2 * B;
      draw(f.plot, { height: 240, autoFit: false, x: { domain: [0, 1], label: 'Share of people', format: p0 }, y: { domain: [0, 1], label: 'Share of wealth', format: p0 }, legend: [{ label: 'perfect equality', color: MUTED }, { label: 'Lorenz curve', color: C1 }], series: [{ type: 'line', data: [[0, 0], [1, 1]], color: MUTED, width: 2 }, { type: 'line', data: L, color: C1, width: 3 }, { type: 'points', data: L, color: C1, r: 4 }] });
      f.out.innerHTML = `<span>Gini coefficient: <b>${n2(G)}</b></span>`;
      explain(f.calc, [
        ['Shares of the five groups:', T`${w.map(x => P(x, 1)).join(',\\ ')}`],
        ['Area below the curve, with trapezoids:', T`B = ${F(B, 3)}`],
        ['The Gini coefficient is the area between the two lines, relative to the triangle:', T`G = 1 - 2\cdot ${F(B, 3)} = ${F(G, 2)}`],
        ['0 is complete equality, 1 is when one person owns everything. Because of the few very rich, the average is many times the median.', null],
      ]);
    }
    upd();
  }

  const vizKind = root => caseLab(root, 'What kind of wealth is it?', '', [
    ['The house in which the family lives, and their car.', 0, '', 'It is used, not invested; usually not expected to earn a return.'],
    ['A rented-out flat, a forest, a gold bar.', 1, '', 'Tangible, but not for personal use.'],
    ['Listed shares and bonds, fund units.', 2, ''],
    ['The family’s own factory.', 3, '', 'Produces income; often the largest item for the rich, and hard to sell.'],
    ['Present value of future salaries.', 4, '', 'Not in the traditional balance sheet.'],
    ['Pension promised by the state from age 65.', 4, '', 'A claim: it belongs to economic net worth, but cannot be sold.'],
  ], ['Personal', 'Real', 'Financial', 'Productive', 'Human capital, claims']);

  const surv = (x, t) => Math.exp(-(Math.exp((x + t - 88) / 10) - Math.exp((x - 88) / 10)));
  const HC = (age, w, g, r, ret) => { let s = 0, W = w; for (let t = 1; age + t <= ret; t++) { W *= 1 + g; s += surv(age, t) * W / (1 + r) ** t; } return s; };
  function vizLife(root) {
    const f = frame(root, 'From human capital to financial capital', 'Career from 25, salary 30 thousand at the start. Savings earn 5%.');
    const g = slider(f.ctr, { label: 'Growth of the salary', min: 0, max: 0.06, step: 0.005, value: 0.035, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Risk premium of the profession', min: 0, max: 0.08, step: 0.005, value: 0.01, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Saved from the salary', min: 0, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd);
    const R = slider(f.ctr, { label: 'Retirement age', min: 50, max: 75, step: 1, value: 65, format: n0 }, upd);
    function upd() {
      const rr = 0.03 + y.value, H = [], K = []; let k = 0, w = 30; for (let a = 25; a <= 90; a++) { H.push([a, a < R.value ? HC(a, w, g.value, rr, R.value) : 0]); K.push([a, k]); if (a < R.value) { w *= 1 + g.value; k = k * 1.05 + w * s.value; } else { const n = 91 - a, A = n > 1 ? k * 0.05 / (1 - 1.05 ** -n) : k; k = Math.max(0, (k - A) * 1.05 + 0); if (a > 89) k = 0; } }
      const pk = K.reduce((a, b) => b[1] > a[1] ? b : a), cr = H.find((h, i) => K[i][1] > h[1]);
      draw(f.plot, { height: 250, x: { domain: [25, 90], label: 'Age', format: n0 }, y: { domain: [0, Math.max(H[0][1], pk[1], ...H.map(h => h[1])) * 1.08], label: 'Thousand', format: n0 }, legend: [{ label: 'human capital', color: C1 }, { label: 'financial capital', color: C3 }], series: [{ type: 'line', data: H, color: C1, width: 3 }, { type: 'line', data: K, color: C3, width: 3 }, { type: 'vline', value: R.value, color: MUTED }] });
      f.out.innerHTML = `<span>Human capital at 25: <b>${n0(H[0][1])}</b></span><span>Financial capital at retirement: <b>${n0(K[R.value - 25][1])}</b></span>${cr ? `<span>The latter becomes larger at age <b>${cr[0]}</b></span>` : ''}`;
      const w1 = 30 * (1 + g.value), p = surv(25, 1);
      explain(f.calc, [
        ['Discount rate: risk-free 3% + premium of the profession:', T`3\% + ${P(y.value, 1)} = ${P(rr, 1)}`],
        ['First year: probability of survival × salary, discounted:', T`\frac{${F(p, 4)}\cdot 30\cdot ${F(1 + g.value, 3)}}{${F(1 + rr, 3)}} = ${F(p * w1 / (1 + rr), 2)}`],
        [`The same for every year until ${R.value}. Sum: ${n0(H[0][1])} thousand.`, null],
        ['As years pass there is less and less work ahead: human capital runs out, and by then savings should have replaced it.', null],
      ]);
    }
    upd();
  }

  function vizEbs(root) {
    const f = frame(root, 'What should the savings be invested in?', 'Aim: 60% share risk in the total wealth. The work itself also carries share risk.');
    const h = slider(f.ctr, { label: 'Human capital, thousand', min: 0, max: 2000, step: 50, value: 500, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Share-like part of the work', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Financial capital', min: 50, max: 2000, step: 50, value: 600, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Present value of planned consumption', min: 0, max: 3000, step: 50, value: 900, format: n0 }, upd);
    function upd() {
      const need = 0.6 * (h.value + k.value) - b.value * h.value, w = need / k.value, v = Math.min(1, Math.max(0, w)), su = h.value + k.value - c.value, M = Math.max(h.value + k.value, c.value);
      f.plot.innerHTML = bars([{ label: 'Human capital', w: h.value / M * 100, color: C1, text: n0(h.value) }, { label: 'Financial capital', w: k.value / M * 100, color: C3, text: n0(k.value) }, { label: 'Consumption', w: c.value / M * 100, color: C2, text: n0(c.value) }]);
      f.out.innerHTML = `<span>Surplus: <b>${n0(su)}</b></span><span>Share weight of the savings: <b>${p0(v)}</b>${w > 1 ? ' (even more would be needed)' : w < 0 ? ' (the work alone is already too much)' : ''}</span>`;
      explain(f.calc, [
        ['Surplus of the economic balance sheet:', T`${h.value} + ${k.value} - ${c.value} = ${n0(su).replace(/,/g, '{,}').replace('−', '-')}`],
        ['Target share risk minus what the work already contains:', T`0.6\cdot ${h.value + k.value} - ${F(b.value, 2)}\cdot ${h.value} = ${F(need, 0)}`],
        ['As a share of the savings:', T`\frac{${F(need, 0)}}{${k.value}} = ${P(w, 0)}`],
        ['Civil servant: bond-like income, so shares are fine. Entrepreneur: share-like income, so safer savings, and not in their own industry.', null],
      ]);
    }
    upd();
  }

  const vizStage = root => caseLab(root, 'Which stage of life, which task?', '', [
    ['Aged 24, first job, student loan, almost no savings.', 1, '', 'Budget, emergency reserve, insurance against loss of income.'],
    ['Aged 38, two children, mortgage, growing income.', 2, '', 'Saving for education and pension, life insurance.'],
    ['Aged 51, highest income, children leaving home.', 3, '', 'Largest saving capacity, tax planning.'],
    ['Aged 61, four years until retirement.', 4, '', 'Total wealth at its peak; risk falls, income plan is prepared.'],
    ['Aged 67, travels a lot, new hobbies.', 5, '', 'Spending is often higher than later.'],
    ['Aged 84, care and inheritance are the topics.', 6, '', 'Longevity, health, cognitive decline.'],
    ['Aged 17, studying.', 0, '', 'Building human capital.'],
  ], ['Education', 'Early career', 'Career development', 'Peak accumulation', 'Pre-retirement', 'Early retirement', 'Late retirement']);

  const vizRisk = root => caseLab(root, 'Tolerance, capacity or perception?', '', [
    ['“I sleep badly if my portfolio falls by 10%.”', 0, '', 'Attitude, willingness.'],
    ['Has 40 years of expenses in savings, and a secure pension.', 1, '', 'Objective ability to bear losses.'],
    ['After two good years the client thinks shares are not risky.', 2, '', 'A subjective view of the situation, which the adviser can influence.'],
    ['Needs the money for a house next year.', 1, '', 'Short horizon: low capacity.'],
    ['Has the same answers on every questionnaire for 15 years.', 0, '', 'Attitude is rather stable.'],
  ], ['Risk tolerance', 'Risk capacity', 'Risk perception']);

  function vizTax(root) {
    const f = frame(root, 'Tax every year, or only at the end?', 'Three taxes, the same pre-tax return. Initial amount: 100.');
    const r = slider(f.ctr, { label: 'Return', min: 0.01, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Tax on the return', min: 0, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Wealth tax a year', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 40, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const G = N => 100 * (1 + r.value) ** N, A = N => 100 * (1 + r.value * (1 - t.value)) ** N, D = N => G(N) - (G(N) - 100) * t.value, W = N => G(N) * (1 - w.value) ** N, X = linspace(0, n.value, 40), N = n.value, d = x => (G(N) - x) / (G(N) - 100);
      draw(f.plot, { height: 240, x: { domain: [0, N], label: 'Years', format: n0 }, y: { domain: [Math.min(100, W(N)) * 0.95, G(N) * 1.05], label: 'Wealth', format: n0 }, legend: [{ label: 'no tax', color: MUTED }, { label: 'taxed at sale', color: C3 }, { label: 'taxed every year', color: C2 }, { label: 'wealth tax', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, G(x)]), color: MUTED, width: 2 }, { type: 'line', data: X.map(x => [x, D(x)]), color: C3, width: 3 }, { type: 'line', data: X.map(x => [x, A(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, W(x)]), color: C4, width: 2 }] });
      f.out.innerHTML = `<span>Share of the gain taken by tax: every year <b>${p0(d(A(N)))}</b>, at sale <b>${p0(d(D(N)))}</b>, wealth tax <b>${p0(d(W(N)))}</b></span>`;
      explain(f.calc, [
        ['Taxed every year:', T`100\cdot[1 + ${F(r.value, 3)}\cdot(1 - ${F(t.value, 2)})]^{${N}} = ${F(A(N), 1)}`],
        ['Taxed at the end:', T`${F(G(N), 1)} - (${F(G(N), 1)} - 100)\cdot ${F(t.value, 2)} = ${F(D(N), 1)}`],
        ['Wealth tax:', T`100\cdot[${F(1 + r.value, 3)}\cdot(1 - ${F(w.value, 4)})]^{${N}} = ${F(W(N), 1)}`],
        ['Tax drag for the yearly tax:', T`\frac{${F(G(N), 1)} - ${F(A(N), 1)}}{${F(G(N), 1)} - 100} = ${P(d(A(N)), 0)}`],
        ['If taxed at the end, tax drag equals the tax rate, for any return and horizon. If taxed every year, it grows with both.', null],
      ]);
    }
    upd();
  }

  function vizBasis(root) {
    const f = frame(root, 'The price at which we bought it matters', 'Investment with a market value of 100, taxed at sale.');
    const b = slider(f.ctr, { label: 'Cost basis relative to market value', min: 0, max: 1.4, step: 0.05, value: 0.6, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Return', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years until sale', min: 0, max: 30, step: 1, value: 10, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Tax on gains', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const g = (1 + r.value) ** n.value, v = 100 * (g * (1 - t.value) + t.value - (1 - b.value) * t.value), v1 = 100 * (g * (1 - t.value) + t.value), now = 100 - 100 * (1 - b.value) * t.value, M = Math.max(v, v1, now, 100);
      f.plot.innerHTML = bars([{ label: 'If sold today', w: now / M * 100, color: MUTED, text: n1(now) }, { label: `In ${n.value} years`, w: v / M * 100, color: C1, text: n1(v) }, { label: 'The same with a basis of 100', w: v1 / M * 100, color: C3, text: n1(v1) }]);
      f.out.innerHTML = `<span>Embedded tax today: <b>${n1(100 - now)}</b></span>`;
      explain(f.calc, [
        ['Future value after tax:', T`100\cdot[${F(g, 4)}\cdot ${F(1 - t.value, 2)} + ${F(t.value, 2)}\cdot ${F(b.value, 2)}] = ${F(v, 1)}`],
        ['The difference from a full basis is constant in time:', T`100\cdot(1 - ${F(b.value, 2)})\cdot ${F(t.value, 2)} = ${F(v1 - v, 1)}`],
        ['The tax on the old gain does not grow, so its present value falls as we wait. This must be weighed against the risk of concentration.', null],
      ]);
    }
    upd();
  }

  function vizReal(root) {
    const f = frame(root, 'After tax and inflation', 'Brackets: 20% up to 50 thousand, 30% up to 120 thousand, 40% above.');
    const I = slider(f.ctr, { label: 'Taxable income, thousand', min: 10, max: 400, step: 5, value: 150, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Nominal return on a deposit', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const i = slider(f.ctr, { label: 'Inflation', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const x = I.value, tax = Math.min(x, 50) * 0.2 + Math.max(0, Math.min(x, 120) - 50) * 0.3 + Math.max(0, x - 120) * 0.4, m = x >= 120 ? 0.4 : x >= 50 ? 0.3 : 0.2, at = r.value * (1 - m), re = (1 + at) / (1 + i.value) - 1, A = [['Nominal return', r.value], ['After tax', at], ['After tax and inflation', re]], M = Math.max(...A.map(a => Math.abs(a[1])), 0.01);
      f.plot.innerHTML = bars(A.map((a, k) => ({ label: a[0], off: a[1] < 0 ? 45 - Math.abs(a[1]) / M * 45 : 45, w: Math.abs(a[1]) / M * (a[1] < 0 ? 45 : 55), color: a[1] < 0 ? C2 : [MUTED, C1, C3][k], text: p2(a[1]) })));
      f.out.innerHTML = `<span>Average rate: <b>${p1(tax / x)}</b></span><span>Marginal rate: <b>${p0(m)}</b></span>`;
      explain(f.calc, [
        ['Tax:', T`${[`0.2\\cdot ${Math.min(x, 50)}`, x > 50 ? `0.3\\cdot ${Math.min(x, 120) - 50}` : '', x > 120 ? `0.4\\cdot ${x - 120}` : ''].filter(Boolean).join(' + ')} = ${F(tax, 1)}`],
        ['Average rate:', T`\frac{${F(tax, 1)}}{${x}} = ${P(tax / x, 1)}`],
        ['Extra interest is taxed at the marginal rate:', T`${P(r.value, 1)}\cdot(1 - ${F(m, 2)}) = ${P(at, 2)}`],
        ['In purchasing power:', T`\frac{${F(1 + at, 4)}}{${F(1 + i.value, 3)}} - 1 = ${P(re, 2)}`],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Is there enough? Capital sufficiency', 'Portfolio now 1.5 million. Everything in today’s purchasing power, so with real returns.');
    const s = slider(f.ctr, { label: 'Yearly saving until retirement, thousand', min: 0, max: 150, step: 5, value: 40, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Years until retirement', min: 0, max: 30, step: 1, value: 10, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Spending from the portfolio afterwards, thousand', min: 20, max: 250, step: 5, value: 120, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Real return', min: -0.01, max: 0.07, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const run = R => { const o = [[0, 1500]]; let v = 1500, dead = null; for (let t = 1; t <= n.value + 40; t++) { v = v * (1 + R) + (t <= n.value ? s.value : -w.value); if (v < 0) { dead = t; o.push([t, 0]); break; } o.push([t, v]); } return { o, dead }; }, a = run(r.value), b = run(r.value - 0.02), M = Math.max(...a.o.map(x => x[1]));
      draw(f.plot, { height: 230, x: { domain: [0, n.value + 40], label: 'Years', format: n0 }, y: { domain: [0, M * 1.08], label: 'Thousand', format: n0 }, legend: [{ label: 'expected return', color: C1 }, { label: '2 points less', color: C2 }], series: [{ type: 'line', data: a.o, color: C1, width: 3 }, { type: 'line', data: b.o, color: C2, width: 2 }, { type: 'vline', value: n.value, color: MUTED }] });
      const V = a.o[n.value] ? a.o[n.value][1] : 0, tx = z => z.dead ? `runs out after ${z.dead - n.value} years of retirement` : 'lasts for at least 40 years of retirement';
      f.out.innerHTML = `<span>As expected: <b>${tx(a)}</b></span><span>With 2 points less: <b>${tx(b)}</b></span>`;
      const q = r.value ? ((1 + r.value) ** n.value - 1) / r.value : n.value;
      explain(f.calc, [
        ['At retirement:', T`1500\cdot ${F((1 + r.value) ** n.value, 4)} + ${s.value}\cdot ${F(q, 3)} = ${F(V, 0)}`],
        ['First-year withdrawal rate:', T`\frac{${w.value}}{${F(V, 0)}} = ${P(w.value / V, 1)}`],
        ['A deterministic calculation gives a yes or a no. Monte Carlo simulation gives a probability of success, and shows bad sequences, too.', null],
      ]);
    }
    upd();
  }

  const vizIps = root => caseLab(root, 'Where does it go in the investment policy statement?', '', [
    ['Aged 58, widowed, two children, owns a flat, portfolio 2 million.', 0, ''],
    ['Wants 60 thousand a year in real terms, from age 65.', 1, '', 'Quantified, with a date.'],
    ['Would like to leave something to the university if possible.', 1, '', 'Secondary, not yet quantified goal.'],
    ['Does not want tobacco shares; the inherited shares must not be sold.', 2, '', 'Preferences and legacy holdings.'],
    ['Shares 50%, allowed between 45 and 55%.', 3, ''],
    ['Rebalancing when a range is left; no tactical changes.', 4, ''],
    ['The bank keeps the assets, the adviser reviews the document yearly.', 5, ''],
    ['Expected returns and simulated range of results.', 6, '', 'It changes often, so it does not belong in the main text.'],
  ], ['Background', 'Investment objectives', 'Investment parameters', 'Asset allocation', 'Portfolio management', 'Duties', 'Appendix']);

  KT.chapter({
    id: 'cfa3pc/wealth', level: 'III',
    kicker: 'CFA Level III · Portfolio Construction',
    title: 'An Overview of Private Wealth Management',
    lead: 'An institution compares itself with an index. A person compares themselves with a question: will it be enough? The answer depends on their work, their family, their taxes and their nerves at least as much as on the portfolio.',
    tex: T`HC_0 = \sum_t \frac{\htmlClass{c-beta}{p(s_t)\,w_{t-1}(1+g_t)}}{(1 + \htmlClass{c-prem}{r_f + y})^t}`,
    legend: [['c-beta', 'expected wage, if we live to earn it'], ['c-prem', 'risk-free rate + risk of the profession']],
    story: [
      ['we-world', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M36 32 H84 M60 8 C46 22 46 42 60 56 C74 42 74 22 60 8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="70" cy="22" r="6" fill="var(--hero-accent)"/>', 'Wealth in the world', 'What counts as wealth?'],
      ['we-life', '<path d="M12 10 C40 12 60 40 106 54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 54 C44 50 60 14 78 12 C90 11 98 28 106 44" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Stages of life', 'Human and financial capital'],
      ['we-tax', '<path d="M14 52 L104 8" stroke="currentColor" stroke-width="3"/><path d="M14 52 C50 40 80 32 104 28" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M104 10 V26" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/>', 'Risk, tax, inflation', 'Tax drag'],
      ['we-ips', '<rect x="34" y="6" width="50" height="52" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M42 18 H76 M42 28 H76 M42 38 H62" stroke="currentColor" stroke-width="3"/><path d="M62 50 L70 44 L78 52" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Policy statement', 'Goals, constraints, ranges'],
    ],
    secs: [
      ['we-theory', 'Theory', 'Theory: how is a person different from an institution?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Net worth</b><p>Assets minus debts.</p></div>
<div><b>Investable (liquid) net worth</b><p>Only what can be turned into money soon, minus short-term debt.</p></div>
<div><b>Economic net worth</b><p>Net worth + human capital + pension claims.</p></div>
<div><b>Human capital</b><p>Present value of future wages, weighted by survival.</p></div>
<div><b>Longevity risk</b><p>We live longer than our money lasts.</p></div>
<div><b>Tax drag</b><p>Share of the gain taken by tax.</p></div>
<div><b>Cost basis</b><p>Purchase price from which the taxable gain is counted.</p></div>
<div><b>Investment policy statement</b><p>Written agreement of client and manager.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1954 <b>Franco Modigliani</b> and <b>Richard Brumberg</b> described the life-cycle hypothesis: people save while they work, and spend it afterwards, so that their consumption stays smooth. <b>Gary Becker</b> made “human capital” popular in the 1960s. Both later received a Nobel Prize, as did <b>Robert Merton</b>, who built investment into the same framework. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Do not look at the securities account alone. The largest asset of a young person is their work, that of an old one is their savings. Investment has to complement whatever else there is.</p>
<table class="t"><tr><th></th><th>Institution</th><th>Individual</th></tr>
<tr><td>Horizon</td><td>long, often perpetual</td><td>life stages, several goals</td></tr>
<tr><td>Performance</td><td>relative to a benchmark</td><td>are the goals reached?</td></tr>
<tr><td>Risk</td><td>volatility, tracking error</td><td>not reaching the goal, loss</td></tr>
<tr><td>Tax</td><td>often exempt</td><td>central</td></tr>
<tr><td>Decision</td><td>committee, rules</td><td>personal, with emotions</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Wages can be forecast.</b> Growth, illness, unemployment: the human capital formula is an estimate.</p>
<p><b>2. Tax rules stay.</b> They change often, and differ from country to country.</p>
<p><b>3. Risk tolerance can be measured.</b> Questionnaires are sensitive to the order and wording of the questions. A conversation is needed, too.</p>
<p><b>4. Goals are known.</b> Many have not been formulated by the client themselves.</p>
</div>`],
      ['we-world', 'Wealth in the world', 'Types, creation and distribution of wealth', T`
<viz kind>
<p><b>What creates it?</b> Entrepreneurship and sale of companies, growth of open markets, privatisation, rising asset prices, high wages, natural resources; and inheritance, which does not create but passes on.</p>
<viz gini>
<table class="t"><tr><th>Segment (net investable assets, approx.)</th><th>What do they need?</th></tr>
<tr><td>mass affluent (0.1–1 million)</td><td>budget, saving, pension, simple portfolio</td></tr>
<tr><td>high net worth (1–5 million)</td><td>tax planning, tailored portfolio</td></tr>
<tr><td>very high net worth (5–50 million)</td><td>concentrated positions, inheritance, alternatives</td></tr>
<tr><td>ultra high net worth (above 50 million)</td><td>family office, governance, charity, several countries</td></tr></table>
<p class="small">The limits differ by firm. The amount alone does not show how complicated a client is.</p>
<p><b>In crises</b> nominal and real wealth separate: after a devaluation the number is larger, but it buys less.</p>`],
      ['we-life', 'Stages of life', 'Human capital, financial capital, stages of life', T`
<viz stage>
<viz life>
<div class="fcard"><span class="flabel">Human capital</span>$$HC_0 = \sum_{t=1}^{N}\frac{p(s_t)\,w_{t-1}\,(1+g_t)}{(1 + r_f + y)^t}$$</div>
<viz ebs>
<table class="t"><tr><th>Economic balance sheet: assets</th><th>Liabilities</th></tr>
<tr><td>financial assets, real estate, company</td><td>loans</td></tr>
<tr><td><b>human capital</b></td><td><b>present value of future consumption</b></td></tr>
<tr><td><b>pension claims</b></td><td><b>planned gifts, inheritance</b></td></tr></table>
<p>The difference is the <b>surplus</b>. With a defined benefit pension the employer bears the investment risk, with defined contribution the employee does. The former can also fail: it is a credit claim on the employer.</p>`],
      ['we-tax', 'Risk, tax, inflation', 'Risk tolerance, taxation and inflation', T`
<viz risk>
<p>A person may have <b>several</b> risk tolerances: low for the education of their children, higher for travelling. Among goals there are planned (pension, house) and unplanned ones (medical expenses, repair).</p>
<viz real>
<viz tax>
<div class="fgrid">
<div class="fcard"><span class="flabel">Tax every year</span>$$\footnotesize FV = [1 + R(1-t_x)]^{T}$$</div>
<div class="fcard"><span class="flabel">Tax at sale</span>$$\scriptsize FV = (1+R)^{T}(1-t_{CG}) + t_{CG}$$</div>
<div class="fcard"><span class="flabel">With cost basis B</span>$$\scriptsize\begin{aligned}FV ={}& (1+R)^{T}(1-t_{CG})\\ & + t_{CG}B\end{aligned}$$</div>
</div>
<viz basis>
<p><b>Real return after tax:</b> tax is due on the nominal return, so with high inflation the state also taxes the compensation for the loss of value.</p>
<div class="fcard"><span class="flabel">Real return after tax</span>$$\frac{1 + R(1-t_x)}{1+\pi} - 1$$</div>`],
      ['we-ips', 'Policy statement', 'Investment objectives, constraints and the policy statement', T`
<viz ips>
<table class="t"><tr><th>Good objective</th><th>Weak objective</th></tr>
<tr><td>“60 thousand a year in today’s money from age 65”</td><td>“I want to live well”</td></tr>
<tr><td>primary and secondary, in order</td><td>list of wishes, without order</td></tr></table>
<h3>Capital sufficiency</h3>
<viz cap>
<p><b>If it is not enough:</b> save more, work longer, spend less, give up secondary goals, or take more risk, the last only if tolerance and capacity allow it.</p>
<h3>Rebalancing</h3>
<table class="t"><tr><th></th><th>By calendar</th><th>By threshold</th></tr>
<tr><td>When?</td><td>e.g. every quarter</td><td>when a range is left</td></tr>
<tr><td>Advantage</td><td>simple</td><td>follows the risk more closely</td></tr>
<tr><td>Disadvantage</td><td>may be needless or late</td><td>needs continuous monitoring; many trades in stormy times</td></tr></table>
<p><b>Constraints in the statement:</b> horizon, liquidity, tax, legal form, concentrated holdings, environmental and social preferences, level of authority given to the manager.</p>`],
      ['we-prac', 'In practice', 'How is it done in practice? A first year with a client', T`
<ol class="steps">
<li><b>Data</b><span class="who">adviser</span><p>Family, work, assets and debts, tax status, insurance, pension claims.</p></li>
<li><b>Economic balance sheet</b><p>At 45: human capital 1.4 million, savings 0.6, planned consumption 1.7: surplus 0.3.</p></li>
<li><b>Goals in order</b><p>1. pension, 2. education, 3. holiday home.</p></li>
<li><b>Risk</b><p>Questionnaire and conversation; separately for each goal.</p></li>
<li><b>Capital sufficiency</b><p>Pension 88%, holiday home 40%: the latter is postponed by five years.</p></li>
<li><b>Policy statement</b><p>Ranges, preferences, rebalancing, yearly review; signed by both parties.</p></li>
<li><b>Placement by tax</b><p>Interest-paying assets in the tax-advantaged account, shares held for long in the taxable one.</p></li>
<li><b>Review</b><p>Every year, and at every big change: marriage, sale of a company, illness.</p></li>
</ol>`],
    ],
    viz: { kind: vizKind, gini: vizGini, stage: vizStage, life: vizLife, ebs: vizEbs, risk: vizRisk, real: vizReal, tax: vizTax, basis: vizBasis, ips: vizIps, cap: vizCap },
    qa: [
      ['How does human capital influence the investment of savings?', 'Human capital is an asset with its own risk. If it is stable and bond-like, as for a civil servant, the financial portfolio may contain more shares. If it is volatile and linked to a sector, as for an entrepreneur, savings should be safer and invested outside that sector. As retirement approaches, human capital runs out, and the portfolio usually becomes more cautious.', ['stable income: more shares', 'risky income: fewer', 'diversify the sector']],
      ['Compare risk tolerance, risk capacity and risk perception.', 'Risk tolerance is the attitude, how much uncertainty someone is willing to bear. Risk capacity is objective ability, given by wealth, income, horizon and liquidity needs. Perception is how risky somebody considers a given situation; it changes with circumstances, and the adviser can influence it.', ['willingness', 'ability', 'subjective view']],
      ['Why is deferral of tax valuable?', 'If the gain is taxed only at sale, the amount of the tax keeps earning a return until then. The share of the gain lost equals the tax rate, while with yearly taxation it exceeds it, and grows with the return and the horizon. Capital gains are often also taxed at a lower rate.', ['tax earns a return', 'drag = rate', 'grows with yearly tax']],
      ['What is the difference between the traditional and the economic balance sheet?', 'The traditional one contains only assets that exist today and debts. The economic one adds human capital and pension claims to the assets, and the present value of planned consumption and gifts to the liabilities. Its surplus shows whether the plans can be financed.', ['human capital, pensions', 'planned consumption', 'surplus']],
      ['What are the main parts of an investment policy statement?', 'Background of the client and investment objectives; investment parameters such as risk tolerance, horizon, liquidity, tax and preferences; asset allocation with ranges; rules of portfolio management such as authority, rebalancing and tactical changes; duties and responsibilities; and an appendix with data that change often.', ['background, objectives', 'parameters, allocation', 'management, duties, appendix']],
    ],
    probs: [
      ['Calculate human capital (4 points)', 'Two working years remain. Last salary 80 thousand, growth 3%, risk-free rate 2%, profession premium 3%. Probabilities of survival: 0.99 and 0.98.', [
        ['Year 1', T`$$\frac{0.99\cdot 82.4}{1.05} = 77.69$$`],
        ['Year 2', T`$$\frac{0.98\cdot 84.87}{1.05^2} = 75.44$$`],
        ['Together', T`$$153.1\ \text{thousand}$$`]]],
      ['Compare the taxes (5 points)', '200 thousand for 15 years at 8%, tax rate 25%. How much remains if taxed every year, and if at the end? Calculate the tax drag.', [
        ['Every year', T`$$200\cdot 1.06^{15} = 479.3$$`],
        ['At the end', T`$$200\cdot(1.08^{15}\cdot 0.75 + 0.25) = 200\cdot 2.6291 = 525.8$$`],
        ['Without tax', T`$$200\cdot 3.1722 = 634.4$$`],
        ['Tax drag', T`$$\frac{634.4 - 479.3}{434.4} = 35.7\%,\qquad 25\%$$`]]],
      ['Cost basis (3 points)', 'Market value 500 thousand, basis 200 thousand, tax 20%, return 6%, 10 years. Value after tax?', [
        ['Ratio', T`$$B = 0.4$$`],
        ['Factor', T`$$1.7908\cdot 0.8 + 0.2\cdot 0.4 = 1.5127$$`],
        ['Value', T`$$756.3\ \text{thousand}$$`]]],
      ['Sufficiency (4 points)', 'A client retires today with 2.4 million. Needs 110 thousand a year, the pension gives 40 thousand (both follow inflation). Real return 2.5%, 30 years. Is it enough?', [
        ['From the portfolio', T`$$110 - 40 = 70$$`],
        ['Present value of the need (end of year)', T`$$70\cdot\frac{1 - 1.025^{-30}}{0.025} = 70\cdot 20.93 = 1465$$`],
        ['Verdict', T`$$2400 - 1465 = 935\ \text{thousand surplus}$$`]]],
      ['Justify (4 points)', 'Two clients aged 40, each with 500 thousand savings and 1 million human capital. One is a judge, the other owns a restaurant. Which one should have more shares? Give two reasons.', [
        ['Choice', 'The judge.'],
        ['Reason 1', 'The judge’s income is stable, similar to a bond, so total wealth has little share risk.'],
        ['Reason 2', 'The restaurant’s income falls in a recession, together with shares; the owner needs a liquid, safe reserve.']]],
    ],
    vignette: '<p><b>Case.</b> Solveig Abara, a wealth manager, has two new clients. Teodor (28) is a teacher with 20 thousand in savings and a 35 thousand student loan; the human capital is estimated at 800 thousand, planned consumption at 700 thousand. Marguerite (55) owns a shipbuilding company worth 12 million, has 3 million in listed securities, of which 1 million in shares with a cost basis of 300 thousand, and plans to retire in five years.</p><p>Marguerite pays 35% on interest every year, and 20% on gains at sale. She expects 5% from bonds and 5% from shares without dividends. Inflation is 3%. She says a 25% fall “would not take away her sleep”, but she needs 2 million in cash in one year for her child’s company.</p><p>After three excellent years Marguerite believes that shipbuilding carries no risk.</p>',
    mcq: [
      ['The traditional net worth of Teodor:', ['−15 thousand', '785 thousand', '85 thousand'], 0, '20 − 35.'],
      ['The surplus of Teodor’s economic balance sheet:', ['85 thousand', '−15 thousand', '100 thousand'], 0, '20 + 800 − 35 − 700.'],
      ['Compared to a self-employed actor of the same age, Teodor may hold:', ['more shares', 'fewer shares', 'only cash'], 0, 'Stable, bond-like human capital.'],
      ['Marguerite’s company is an example of:', ['productive wealth', 'personal wealth', 'investable net worth'], 0, 'It brings in income and is used for production, but cannot be sold quickly. Personal wealth would be her home or furniture.'],
      ['The after-tax return of the bonds:', ['3.25%', '5.00%', '1.75%'], 0, '5·0.65.'],
      ['The same in real terms:', ['0.24%', '2.00%', '−1.75%'], 0, '1.0325/1.03 − 1.'],
      ['If the shares are sold today, the tax is:', ['140 thousand', '200 thousand', '60 thousand'], 0, '(1000 − 300)·0.2.'],
      ['If the shares are held for ten years, tax drag on new gains is:', ['20%', 'more than 20%', '35%'], 0, 'Deferred tax: drag equals the rate.'],
      ['Marguerite’s sentence about sleep expresses:', ['risk tolerance', 'risk capacity', 'liquidity'], 0, 'Tolerance is the emotional willingness to accept losses. Capacity depends on the figures: here, the 2 million needed in a year reduces it.'],
      ['The 2 million cash need:', ['reduces risk capacity', 'raises risk capacity', 'has no effect on it'], 0, 'Short horizon, high liquidity need.'],
      ['Her opinion of shipbuilding is a case of:', ['mistaken risk perception', 'high capacity', 'low tolerance'], 0, 'After good years, danger is underestimated. The industry is highly cyclical, whatever she believes.'],
      ['The expected returns used should be put into:', ['the appendix of the policy statement', 'the investment objectives', 'the background'], 0, 'Assumptions on returns change often. In the appendix they can be updated without altering the statement itself.'],
    ],
    sum: {
      formulas: [['human capital', T`$\sum \frac{p(s_t)w_{t-1}(1+g_t)}{(1+r_f+y)^t}$`, ''], ['taxed every year', T`$[1+R(1-t_x)]^T$`, ''], ['taxed at sale', T`$(1+R)^T(1-t_{CG}) + t_{CG}B$`, 'B: basis / market value'], ['tax drag', T`$\frac{FV_{gross} - FV_{net}}{FV_{gross} - 1}$`, 'share of the gain'], ['real, after tax', T`$\frac{1+R(1-t_x)}{1+\pi} - 1$`, ''], ['average tax', 'tax / income', 'marginal: on the last unit']],
      mistakes: [['Tolerance = capacity.', 'One is willingness, the other ability.'], ['Tax drag = tax rate, always.', 'Only with deferred tax.'], ['Young people have nothing.', 'They have human capital.'], ['Higher nominal wealth after a devaluation.', 'Count in real terms.']],
      terms: [['family office', 'organisation managing the wealth of one or a few families'], ['reverse mortgage', 'loan on the home of a retired owner'], ['decumulation', 'spending of savings'], ['Lorenz curve', 'share of wealth of the poorest x percent'], ['capital sufficiency', 'are the resources enough for the goals?'], ['legacy holding', 'inherited or old position the client insists on']],
      goals: [['Types, creation, distribution of wealth', '<a href="#we-world">Part 1</a>'], ['Human and financial capital across stages', '<a href="#we-life">Part 2</a>, T1, T4, P1, P5'], ['Risk, objectives; tax and inflation', '<a href="#we-tax">Part 3</a>, T2–T3, P2–P3'], ['Constraints, policy statement', '<a href="#we-ips">Part 4</a>, T5, P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pc/alts">Asset Allocation to Alternative Investments</a>. Next: <a href="#/cfa3pc/institutional">Portfolio Management for Institutional Investors</a>. More detail in the <a href="#/cfa3pw/industry">Private Wealth pathway</a>.',
    },
    defs: { H: ['Human capital', ''], p: ['Probability of survival', 'To year t.'], w: ['Wage', 'Of the previous year.'], g: ['Growth of the wage', ''], rf: ['Risk-free rate', ''], y: ['Risk premium of the profession', 'For uncertainty of income.'], R: ['Pre-tax return', ''], t: ['Tax on yearly income', ''], c: ['Tax on capital gains', ''], T: ['Horizon', 'In years.'], B: ['Basis relative to market value', ''], i: ['Inflation', ''], V: ['Future value of 1', 'gross: without tax, net: after tax.'], N: ['Remaining working years', ''], G: ['Gini coefficient', '']},
    symbols: [['HC_0', 'H'], ['p(s_t)', 'p'], ['w_{t-1}', 'w'], ['g_t', 'g'], ['r_f', 'rf'], ['y', 'y'], ['R', 'R'], ['t_x', 't'], ['t_{CG}', 'c'], ['T', 'T'], ['B', 'B'], [T`\pi`, 'i'], ['FV', 'V'], ['FV_{gross}', 'V'], ['FV_{net}', 'V'], ['N', 'N'], ['G', 'G']],
    terms: [['defined benefit', 'The pension is promised by formula.'], ['defined contribution', 'Only the payment is fixed, the pension depends on the results.'], ['marginal rate', 'Tax rate on the last unit of income.'], ['tactical', 'Short-term departure from the target.'], ['net investable assets', 'Liquid assets minus short-term debts.'], ['median', 'The middle value.'], ['concentrated positions', 'A large part of wealth in one company.']],
  });
})();
