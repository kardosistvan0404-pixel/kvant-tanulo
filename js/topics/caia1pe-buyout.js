/* CAIA Level I · Private Equity · Buyouts: Fees, Long Holds, Value Creation (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s0 = sp(n0), s1 = sp(n1);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });
  const br = (x, d = 0) => (x < 0 ? `(${P(x, d)})` : P(x, d));

  function vizLBO(root) {
    const f = frame(root, 'A buyout from entry to exit', 'EBITDA at entry 80 million. The free cash flow repays the debt.');
    const m = slider(f.ctr, { label: 'Purchase multiple', min: 5, max: 15, step: 0.5, value: 9, format: v => n1(v) + '×' }, upd);
    const d = slider(f.ctr, { label: 'Debt / EBITDA', min: 0, max: 4.5, step: 0.5, value: 4.5, format: v => n1(v) + '×' }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth of EBITDA', min: -0.05, max: 0.15, step: 0.01, value: 0.06, format: h0 }, upd);
    const q = slider(f.ctr, { label: 'Exit multiple', min: 5, max: 15, step: 0.5, value: 9, format: v => n1(v) + '×' }, upd);
    const c = slider(f.ctr, { label: 'Repayment a year (million)', min: 0, max: 60, step: 5, value: 30, format: n0 }, upd);
    function upd() {
      const go = Q => { const EV = 80 * m.value, D = 80 * d.value, E = EV - D, X = 80 * (1 + g.value) ** 5, W = X * Q, L = Math.max(0, D - 5 * c.value), cash = Math.max(0, 5 * c.value - D); return { EV, D, E, X, W, L, cash, F: Math.max(0, W - L + cash) }; };
      const r = go(q.value), M = r.F / r.E, y = M ** 0.2 - 1, X = linspace(5, 15, 50).map(Q => [Q, (go(Q).F / r.E) ** 0.2 - 1]);
      const lo = Math.max(-1, Math.min(...X.map(v => v[1]))), hi = Math.max(...X.map(v => v[1]), 0.05);
      draw(f.plot, { height: 200, x: { domain: [5, 15], label: 'Exit multiple', format: n0 }, y: { domain: [Math.min(lo, 0) - 0.02, hi + 0.03], label: 'IRR of equity', format: h0 }, series: [{ type: 'hline', value: 0, color: MUTED, dash: true }, { type: 'vline', value: m.value, color: MUTED, dash: true }, { type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: [[q.value, y]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Equity: <b>${n0(r.E)} → ${n0(r.F)} million</b></span><span>Multiple: <b>${n2(M)}×</b></span><span>IRR: <b>${h1(y)}</b></span>`;
      explain(f.calc, [
        ['Entry:', T`80\cdot ${F(m.value, 1)} = ${F(r.EV, 0)};\quad \text{equity} = ${F(r.EV, 0)} - ${F(r.D, 0)} = ${F(r.E, 0)}`],
        ['EBITDA in year 5:', T`80\cdot ${F(1 + g.value, 2)}^5 = ${F(r.X, 1)}`],
        ['Exit value:', T`${F(r.X, 1)}\cdot ${F(q.value, 1)} = ${F(r.W, 0)}`],
        ['Equity at the exit:', T`${F(r.W, 0)} - ${F(r.L, 0)}${r.cash > 0 ? ' + ' + F(r.cash, 0) : ''} = ${F(r.F, 0)}`],
        ['Yearly return:', T`(${F(r.F, 0)}/${F(r.E, 0)})^{1/5} - 1 = ${P(y, 1)}`],
        ['The dashed vertical line is the purchase multiple: a careful plan does not assume anything to the right of it.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Leverage multiplies, in both directions', 'Return on equity as a function of the return on the company’s assets.');
    const d = slider(f.ctr, { label: 'Debt / equity', min: 0, max: 4, step: 0.25, value: 1.5, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Cost of debt', min: 0.02, max: 0.14, step: 0.005, value: 0.08, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Return on assets', min: -0.1, max: 0.25, step: 0.01, value: 0.12, format: h0 }, upd);
    function upd() {
      const g = x => x + d.value * (x - r.value), X = linspace(-0.1, 0.25, 20);
      draw(f.plot, { height: 210, x: { domain: [-0.1, 0.25], label: 'Return on assets', format: h0 }, y: { domain: [Math.min(-0.12, g(-0.1)) * 1.05, Math.max(0.27, g(0.25)) * 1.05], label: 'Return on equity', format: h0 }, legend: [{ label: 'with leverage', color: C1 }, { label: 'without', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, x]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'vline', value: r.value, color: C2, dash: true }, { type: 'points', data: [[a.value, g(a.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Return on equity: <b>${h1(g(a.value))}</b></span><span>Effect of leverage: <b>${h1(g(a.value) - a.value)}</b></span>`;
      explain(f.calc, [
        ['Formula:', T`r_E = r_A + \frac{D}{E}(r_A - r_D)`],
        ['With numbers:', T`${P(a.value, 0)} + ${F(d.value, 2)}\cdot(${P(a.value, 0)} - ${P(r.value, 1)}) = ${P(g(a.value), 1)}`],
        ['The two lines cross where the return on assets equals the cost of debt (red line). To its left leverage harms. Leverage is not skill: it can also be produced with listed shares.', null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'From gross to net', 'Commitment of 100 million, investments sold after 5 years on average. Preferred return 8%, full catch-up, whole-fund carry.');
    const M = slider(f.ctr, { label: 'Gross multiple of investments', min: 0.8, max: 4, step: 0.1, value: 2.3, format: v => n1(v) + '×' }, upd);
    const m = slider(f.ctr, { label: 'Management fee, whole life (% of commitment)', min: 0.05, max: 0.25, step: 0.01, value: 0.14, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Carried interest', min: 0, max: 0.3, step: 0.05, value: 0.2, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Transaction fees not offset (% of investments)', min: 0, max: 0.05, step: 0.005, value: 0.01, format: p1 }, upd);
    function upd() {
      const I = 100 * (1 - m.value), tr = t.value * I, W = (I - tr) * M.value, prof = W - 100, pref = 100 * (1.08 ** 5 - 1), full = c.value * Math.max(0, prof), C = prof <= pref ? 0 : Math.min(full, prof - pref), N = (W - C) / 100, gi = M.value ** 0.2 - 1, ni = N ** 0.2 - 1;
      f.plot.innerHTML = bars([['Gross profit', I * (M.value - 1), C3], ['Management fee', -100 * m.value, C2], ['Transaction fees', -(tr * M.value), C5], ['Carried interest', -C, C4], ['Net profit of investors', (N - 1) * 100, C1]].map(([x, v, cc]) => ({ label: x, ...mid(v, 0.18), color: cc, text: s1(v) })));
      f.out.innerHTML = `<span>Multiple: <b>${n2(M.value)}× → ${n2(N)}×</b></span><span>IRR: <b>${h1(gi)} → ${h1(ni)}</b></span><span>Difference: <b>${n1(100 * (gi - ni))} percentage points</b></span>`;
      explain(f.calc, [
        ['Actually invested:', T`100 - ${F(100 * m.value, 0)} - ${F(tr, 2)} = ${F(I - tr, 1)}`],
        ['Proceeds:', T`${F(I - tr, 1)}\cdot ${F(M.value, 1)} = ${F(W, 1)}`],
        ['Preferred return due:', T`100\cdot(1.08^5 - 1) = ${F(pref, 1)}`],
        ['Carried interest:', T`${P(c.value, 0)}\text{ of the profit of } ${F(prof, 1)}\ \to\ ${F(C, 1)}`],
        ['Net multiple:', T`\frac{${F(W, 1)} - ${F(C, 1)}}{100} = ${F(N, 2)}`],
        ['(Simplified: everything is paid in at once and comes back after five years.) Fees are paid also on the capital that is not invested at all.', null],
      ]);
    }
    upd();
  }

  function vizMega(root) {
    const f = frame(root, 'What does the manager live on?', 'Yearly income of the manager: fixed fee and average yearly carried interest, over a ten-year fund.');
    const A = slider(f.ctr, { label: 'Size of the fund (billion)', min: 0.2, max: 20, step: 0.2, value: 6, format: n1 }, upd);
    const k = slider(f.ctr, { label: 'Net multiple before carry', min: 0.8, max: 3, step: 0.1, value: 1.6, format: v => n1(v) + '×' }, upd);
    const n = slider(f.ctr, { label: 'Investment professionals', min: 5, max: 300, step: 5, value: 80, format: n0 }, upd);
    function upd() {
      const S = A.value * 1000, fee = 0.0135 * S, car = k.value > 1.45 ? 0.2 * (k.value - 1) * S / 10 : 0, pp = fee / n.value;
      f.plot.innerHTML = bars([['Fixed fee', fee, C4], ['Carried interest', car, C1]].map(([x, v, c]) => ({ label: x, off: 0, w: 95 * v / Math.max(fee, car), color: c, text: n0(v) + ' m' })));
      f.out.innerHTML = `<span>Share of the fixed fee: <b>${p0(fee / (fee + car))}</b></span><span>Fixed fee per professional: <b>${n2(pp)} million a year</b></span>`;
      explain(f.calc, [
        ['Average yearly fee (1.35% of the commitment over ten years):', T`1.35\%\cdot ${F(S, 0)} = ${F(fee, 0)}\text{ million}`],
        ['Yearly carry, if the 8% hurdle (about 1.45×) is reached:', T`${k.value > 1.45 ? T`\frac{20\%\cdot ${F(k.value - 1, 1)}\cdot ${F(S, 0)}}{10} = ${F(car, 0)}` : T`0`}`],
        ['Expenses do not grow in proportion to size. Above a certain size the fee is a profit in itself: the interest shifts from results to raising an even larger fund.', null],
      ]);
    }
    upd();
  }

  function vizHold(root) {
    const f = frame(root, 'One long holding or several short ones?', 'Twenty years, the same gross return. Short: sale, tax and transaction cost at the end of each period, then a new purchase.');
    const r = slider(f.ctr, { label: 'Gross yearly return', min: 0.04, max: 0.25, step: 0.01, value: 0.13, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Number of short holdings', min: 2, max: 10, step: 1, value: 4, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Tax on gains', min: 0, max: 0.4, step: 0.05, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost of each change', min: 0, max: 0.08, step: 0.01, value: 0.03, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Extra return of a new owner', min: 0, max: 0.05, step: 0.005, value: 0, format: p1 }, upd);
    function upd() {
      const G = (1 + r.value + e.value) ** (20 / k.value), one = (G - x.value * (G - 1)) * (1 - c.value), S = one ** k.value, L0 = (1 + r.value) ** 20, L = (L0 - x.value * (L0 - 1)) * (1 - c.value);
      f.plot.innerHTML = bars([['One long holding', L, C1], [k.value + ' short holdings', S, C4]].map(([a, v, cc]) => ({ label: a, off: 0, w: 95 * v / Math.max(L, S), color: cc, text: n2(v) + '×' })));
      f.out.innerHTML = `<span>Net yearly return: <b>${p1(L ** 0.05 - 1)}</b> and <b>${p1(S ** 0.05 - 1)}</b></span><span>Advantage of the long one: <b>${h0(L / S - 1)}</b></span>`;
      explain(f.calc, [
        ['Long, before tax:', T`${F(1 + r.value, 2)}^{20} = ${F(L0, 2)}`],
        ['After tax and one sale:', T`(${F(L0, 2)} - ${F(x.value, 2)}\cdot ${F(L0 - 1, 2)})\cdot ${F(1 - c.value, 2)} = ${F(L, 2)}`],
        ['Factor of one short holding:', T`(${F(G, 3)} - ${F(x.value, 2)}\cdot ${F(G - 1, 3)})\cdot ${F(1 - c.value, 2)} = ${F(one, 3)}`],
        ['All of them:', T`${F(one, 3)}^{${k.value}} = ${F(S, 2)}`],
        ['Short holdings are justified if each new owner really adds something: raise the last slider to see how much is needed. (Many LPs are tax-exempt: then only costs count.)', null],
      ]);
    }
    upd();
  }

  function vizBridge(root) {
    const f = frame(root, 'Value creation bridge', 'Where did the increase in equity value come from? At entry: EBITDA 60 million, value 9 × EBITDA, debt 300 million.');
    const e = slider(f.ctr, { label: 'EBITDA at exit (million)', min: 30, max: 150, step: 2, value: 84, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Exit multiple', min: 5, max: 14, step: 0.5, value: 10, format: v => n1(v) + '×' }, upd);
    const d = slider(f.ctr, { label: 'Debt at exit (million)', min: 0, max: 400, step: 10, value: 210, format: n0 }, upd);
    function upd() {
      const a = (e.value - 60) * 9, b = (m.value - 9) * 60, c = (e.value - 60) * (m.value - 9), x = 300 - d.value, tot = a + b + c + x, E = e.value * m.value - d.value;
      f.plot.innerHTML = bars([['Growth of EBITDA', a, C3], ['Change of multiple', b, C2], ['Combined effect', c, C5], ['Repayment of debt', x, C4], ['Total', tot, C1]].map(([l, v, cc]) => ({ label: l, ...mid(v, 0.05), color: cc, text: s0(v) })));
      f.out.innerHTML = `<span>Equity: <b>240 → ${n0(E)} million</b></span><span>Multiple: <b>${n2(E / 240)}×</b></span>${tot > 0 ? `<span>From operations: <b>${p0(a / tot)}</b></span>` : ''}`;
      explain(f.calc, [
        ['Growth of EBITDA:', T`(${e.value} - 60)\cdot 9 = ${F(a, 0)}`],
        ['Multiple:', T`(${F(m.value, 1)} - 9)\cdot 60 = ${F(b, 0)}`],
        ['Combined:', T`(${e.value} - 60)\cdot(${F(m.value, 1)} - 9) = ${F(c, 0)}`],
        ['Debt:', T`300 - ${d.value} = ${F(x, 0)}`],
        ['Check:', T`240 + ${F(tot, 0)} = ${F(E, 0)}`],
        ['Repayment of debt also comes from the cash flow, so good operations are partly hidden in it; and growth of EBITDA may come from purchases rather than improvement.', null],
      ]);
    }
    upd();
  }

  function vizAlpha(root) {
    const f = frame(root, 'What remains without leverage and the market?', 'We break down the yearly return of a buyout deal (simplified).');
    const y = slider(f.ctr, { label: 'IRR of the deal', min: -0.1, max: 0.45, step: 0.01, value: 0.24, format: h0 }, upd);
    const d = slider(f.ctr, { label: 'Average debt / equity', min: 0, max: 3, step: 0.25, value: 1, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Cost of debt', min: 0.03, max: 0.12, step: 0.01, value: 0.07, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Unlevered return of listed peers', min: -0.05, max: 0.2, step: 0.01, value: 0.09, format: h0 }, upd);
    function upd() {
      const u = (y.value + d.value * r.value) / (1 + d.value), a = u - s.value, L = y.value - u;
      f.plot.innerHTML = bars([['Listed sector, unlevered', s.value, MUTED], ['Alpha of the company', a, C3], ['Effect of leverage', L, C4], ['IRR', y.value, C1]].map(([l, v, cc]) => ({ label: l, ...mid(v, 100), color: cc, text: h1(v) })));
      f.out.innerHTML = `<span>Unlevered return: <b>${h1(u)}</b></span><span>Alpha: <b>${h1(a)}</b></span>`;
      explain(f.calc, [
        ['Unlevered return:', T`\frac{r_E + (D/E)\,r_D}{1 + D/E} = \frac{${br(y.value)} + ${F(d.value, 2)}\cdot ${P(r.value, 0)}}{${F(1 + d.value, 2)}} = ${P(u, 1)}`],
        ['Effect of leverage:', T`${P(y.value, 0)} - ${br(u, 1)} = ${P(L, 1)}`],
        ['Alpha:', T`${P(u, 1)} - ${br(s.value)} = ${P(a, 1)}`],
        ['This is the part the manager earned. For a comparison take listed companies of the same sector, over the same dates.', null],
      ]);
    }
    upd();
  }

  function vizBuild(root) {
    const f = frame(root, 'Buy-and-build: multiple arbitrage', 'Platform: EBITDA of 20 million at 10×. Small competitors are purchased and joined to it.');
    const n = slider(f.ctr, { label: 'Number of add-ons (EBITDA 3 million each)', min: 0, max: 12, step: 1, value: 6, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Multiple of add-ons', min: 3, max: 10, step: 0.5, value: 6, format: v => n1(v) + '×' }, upd);
    const x = slider(f.ctr, { label: 'Exit multiple of the group', min: 6, max: 13, step: 0.5, value: 10, format: v => n1(v) + '×' }, upd);
    const s = slider(f.ctr, { label: 'Synergy (share of EBITDA bought)', min: -0.3, max: 0.4, step: 0.05, value: 0.1, format: h0 }, upd);
    function upd() {
      const e = 3 * n.value, cost = 200 + e * m.value, E = 20 + e * (1 + s.value), V = E * x.value, avg = cost / (20 + e), arb = e * (x.value - m.value), syn = e * s.value * x.value, pl = 20 * (x.value - 10);
      f.plot.innerHTML = bars([['Arbitrage on add-ons', arb, C2], ['Synergy', syn, C3], ['Revaluation of platform', pl, C4], ['Total', V - cost, C1]].map(([l, v, c]) => ({ label: l, ...mid(v, 0.2), color: c, text: s0(v) })));
      f.out.innerHTML = `<span>Average purchase multiple: <b>${n1(avg)}×</b></span><span>Paid: <b>${n0(cost)}</b>, worth: <b>${n0(V)} million</b></span>`;
      explain(f.calc, [
        ['Cost:', T`20\cdot 10 + ${F(e, 0)}\cdot ${F(m.value, 1)} = ${F(cost, 0)}`],
        ['EBITDA of the group:', T`20 + ${F(e, 0)}\cdot ${F(1 + s.value, 2)} = ${F(E, 1)}`],
        ['Value:', T`${F(E, 1)}\cdot ${F(x.value, 1)} = ${F(V, 0)}`],
        ['Arbitrage is real value only if the larger group is really safer, or can be sold to more buyers. A failed integration (negative synergy) uses it up quickly.', null],
      ]);
    }
    upd();
  }

  const vizDrv = root => caseLab(root, 'Which source of value?', '', [
    ['New purchasing system: raw material costs fall by 6%.', 0, '', 'Operational improvement: margin.'],
    ['The industry becomes fashionable, buyers pay 12× instead of 9×.', 1, '', 'Multiple expansion: mostly the market’s gift.'],
    ['The surplus cash flow repays half of the loan.', 2, '', 'Deleveraging.'],
    ['Twelve dental surgeries are merged into one chain.', 3, '', 'Buy-and-build.'],
    ['A new loan is taken and paid out to the owners.', 4, '', 'Dividend recapitalisation: brings the money forward, does not create value.'],
    ['Entering the Polish and Czech markets doubles revenue.', 0, '', 'Operational: growth of revenue.'],
  ], ['Operations', 'Multiple', 'Debt repayment', 'Buy-and-build', 'Recapitalisation']);

  KT.chapter({
    id: 'caia1pe/buyout', level: 'C1',
    kicker: 'CAIA Level I · Private Equity · New chapter',
    title: 'Buyouts: Fees, Long Holds, Value Creation',
    lead: 'A fund reports 24% a year. How much of it is better management, how much the loan, how much the rising market, and how much of it reaches the investor? We take a buyout to pieces: return, fees, holding period, sources of value.',
    tex: T`\htmlClass{c-beta}{r_E} = \htmlClass{c-prem}{r_A} + \frac{D}{E}\,(\htmlClass{c-prem}{r_A} - r_D)`,
    legend: [['c-beta', 'return on equity'], ['c-prem', 'return on the company’s assets']],
    story: [
      ['bo-ret', '<path d="M20 58 V34 H46 V58 Z" fill="var(--hero-accent)"/><path d="M20 34 V8 H46 V34 Z" fill="currentColor"/><path d="M76 58 V18 H102 V58 Z" fill="var(--hero-accent)"/><path d="M76 18 V8 H102 V18 Z" fill="currentColor"/>', 'Returns of a buyout', 'Debt falls, equity grows'],
      ['bo-fee', '<circle cx="60" cy="32" r="25" fill="currentColor"/><path d="M60 32 V7 A25 25 0 0 1 84 26 Z" fill="var(--hero-accent)"/>', 'Fees', 'Gross and net, incentives'],
      ['bo-long', '<path d="M8 54 C46 50 86 36 112 8" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M8 54 L30 44 V50 L56 38 V44 L82 30 V36 L108 22" fill="none" stroke="currentColor" stroke-width="3"/>', 'Long-hold funds', '15–20 years in the same company'],
      ['bo-val', '<path d="M8 58 V40 H28 V58 Z M34 40 V24 H54 V40 Z M60 24 V14 H80 V24 Z" fill="currentColor"/><path d="M90 58 V8 H112 V58 Z" fill="var(--hero-accent)"/>', 'Value creation', 'Bridge, alpha, buy-and-build'],
    ],
    secs: [
      ['bo-theory', 'Theory', 'Theory: why would a new owner be better?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Leveraged buyout (LBO)</b><p>Purchase of a company mostly with debt that the company itself repays.</p></div>
<div><b>EBITDA</b><p>Profit before interest, tax, depreciation and amortisation.</p></div>
<div><b>Enterprise value</b><p>EBITDA · multiple = equity + net debt.</p></div>
<div><b>MOIC</b><p>Multiple of invested capital: money returned / paid in.</p></div>
<div><b>Platform and add-on</b><p>Base company and smaller ones joined to it.</p></div>
<div><b>Fee offset</b><p>Transaction fees deducted from the management fee.</p></div>
<div><b>Long-hold fund</b><p>Fund with a life of 15–20 years.</p></div>
<div><b>Dividend recapitalisation</b><p>New loan, paid out to the owners.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1989 Michael Jensen predicted in a famous article the “eclipse of the public corporation”: he thought buyout firms with high debt, concentrated ownership and strong incentives were superior to listed companies that wasted free cash flow. In the same year the 25-billion-dollar purchase of RJR Nabisco closed, which then became the symbol of excess and brought a modest result. The prophecy was fulfilled only partly, yet the arguments and the doubts have remained the same ever since. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Four mechanisms may justify a buyout: the <b>discipline</b> of debt (there is no money to waste), <b>concentrated ownership</b> (the owner really watches), <b>managers’ own stake</b>, and <b>tax savings</b> on interest. But a high return alone does not prove any of them: leverage raises every return if the market rises. <b>The question is therefore always: what would have been the result of the same money, with the same leverage, in listed shares of the same sector?</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Exit multiple is at least equal to the purchase multiple.</b> This is the most sensitive input.</p>
<p><b>2. Cash flow covers interest and repayment.</b> With floating rates an increase in interest is a separate danger.</p>
<p><b>3. EBITDA is real.</b> Sellers like to “adjust” it: added-back costs and expected synergies.</p>
<p><b>4. The debt market is open.</b> Prices of deals follow the availability of credit.</p>
</div>`],
      ['bo-ret', 'Returns', 'Returns of a buyout', T`
<deal cf>
<viz lbo>
<div class="fgrid"><div class="fcard"><span class="flabel">Leverage</span>$$r_E = r_A + \frac{D}{E}(r_A - r_D)$$</div><div class="fcard"><span class="flabel">Unlevered return</span>$$r_A = \frac{r_E + (D/E)\,r_D}{1 + D/E}$$</div></div>
<viz lev>
<p>In the plan, always calculate a bad case as well: exit multiple two points lower, EBITDA 20% lower, interest 2 percentage points higher. If the company cannot pay even then, the loan is the enemy.</p>`],
      ['bo-fee', 'Fees', 'Fees: from gross to net', T`
<viz net>
<table class="t"><tr><th>Fee</th><th>Typical</th><th>What should an LP ask?</th></tr>
<tr><td>Management fee</td><td>1.5–2% of commitment, later of invested capital</td><td>does it decrease after the investment period?</td></tr>
<tr><td>Carried interest</td><td>20% above 8%</td><td>whole fund or deal by deal, catch-up, clawback?</td></tr>
<tr><td>Transaction and monitoring fees</td><td>paid by the portfolio company</td><td>is 100% of it offset?</td></tr>
<tr><td>Fund expenses</td><td>audit, legal, broken deals</td><td>is there a cap?</td></tr></table>
<viz mega>
<p>The preferred return with full catch-up is not a discount but a <i>condition</i>: in a good fund the manager receives 20% of the whole profit. Waterfall step by step, credit lines and IRR: <a href="#/caia1pe/funds">Private Equity Funds</a>.</p>`],
      ['bo-long', 'Long-hold funds', 'Long-hold funds', T`
<p>Traditional funds sell after 4–6 years, even if the company could still grow, because the fund expires. A <b>long-hold</b> (core) fund has a life of 15–20 years and buys stable, steadily growing companies, with a lower target return and usually a lower fee.</p>
<viz hold>
<table class="t"><tr><th>Advantages</th><th>Drawbacks</th></tr>
<tr><td>fewer transaction costs · deferred tax · capital remains invested (no idle periods) · investments with a slow return become possible (research, plants)</td><td>very long commitment · distributions late · difficult to measure performance · carried interest late, so staff retention is harder · weaker discipline of the exit · key-person risk over two decades</td></tr></table>
<p><b>Relatives:</b> evergreen funds, family holdings, and <b>continuation funds</b>, where the manager sells to its own new fund (see <a href="#/caia2et/continuation">Continuation Funds</a>). For the latter the main question is a fair price, since the same manager is on both sides.</p>`],
      ['bo-val', 'Value creation', 'Value creation', T`
<viz bridge>
<viz drv>
<viz alpha>
<h3>Operational toolbox</h3>
<ul><li><b>Revenue:</b> pricing, new markets, better sales organisation.</li><li><b>Costs:</b> purchasing, plants, digitalisation.</li><li><b>Capital:</b> inventories, receivables, sale of surplus property.</li><li><b>People:</b> replacing managers in the first hundred days, 5–15% stake for management.</li></ul>
<viz build>
<p>In the 1980s most of the value came from debt repayment and cheap purchases; today, with high entry prices, growth and margins matter more. But an increase in multiples was also considerable in the decade after 2010: with falling interest rates it was easy to look like a good manager.</p>
<p>Related: <a href="#/caia1pe/assets">Private Equity Assets</a>, <a href="#/cfa3mp/equity">Private Equity (CFA III)</a>.</p>`],
      ['bo-prac', 'In practice', 'How is it done in practice? The first hundred days and the four years after', T`
<ol class="steps">
<li><b>Investment thesis</b><span class="who">deal team</span><p>Packaging manufacturer, EBITDA of 45 million at 8.5×. Three levers: pricing, two plants instead of three, purchase of smaller firms.</p></li>
<li><b>Quality of earnings</b><span class="who">auditor</span><p>Of the “adjusted” EBITDA of 51 million only 45 is accepted.</p></li>
<li><b>Financing</b><p>Debt of 4.5 × EBITDA, 70% of the interest hedged. The bad case still covers interest 1.4 times.</p></li>
<li><b>First hundred days</b><span class="who">operating partner</span><p>New CFO, weekly cash report, managers buy a 9% stake with their own money.</p></li>
<li><b>Year 1</b><p>Price rises are accepted by 85% of customers; margin +1.5 percentage points.</p></li>
<li><b>Years 2–3</b><p>Four add-ons at 5–6×; one integration drags on for a year longer.</p></li>
<li><b>Year 4: decision</b><p>Sell or continue? Two strategic buyers offer 9×; the fund has three years left.</p></li>
<li><b>Closing report</b><span class="who">for the LPs</span><p>2.9×, IRR 24%: 55% operations, 20% add-ons, 15% repayment, 10% multiple. Transaction fee fully offset.</p></li>
</ol>`],
    ],
    deals: {
      cf: { w: 740, h: 270, aria: 'Structure and cash flows of a buyout', nodes: { F: { x: 95, y: 60, label: 'Buyout fund', sub: 'equity', kind: 'me', w: 150 }, B: { x: 95, y: 200, label: 'Lenders', sub: 'loans, bonds', kind: 'bank', w: 150 }, C: { x: 390, y: 130, label: 'Company', sub: 'pays the debt', kind: 'mkt', w: 160 }, S: { x: 650, y: 130, label: 'Previous owner', sub: 'seller', kind: 'mkt', w: 150 } }, edges: [{ from: 'F', to: 'C', label: 'equity 45%', color: 'c1' }, { from: 'B', to: 'C', label: 'debt 55%', color: 'c4' }, { from: 'C', to: 'S', label: 'price', color: 'c3' }], caption: 'From then on the company’s cash flow pays the interest and the loan; what remains at the exit belongs to the fund.' },
    },
    viz: { lbo: vizLBO, lev: vizLev, net: vizNet, mega: vizMega, hold: vizHold, bridge: vizBridge, drv: vizDrv, alpha: vizAlpha, build: vizBuild },
    qa: [
      ['A fund’s IRR is 25%, its multiple is 1.3×. Is it a good fund?', 'It cannot be decided from this. A high IRR with a low multiple indicates a short holding or the use of a subscription credit line. We would ask for IRR without the credit line, the share actually distributed (DPI), a comparison with listed shares over the same dates (PME), and how large a part of the commitment was invested.', ['short holding or credit line', 'DPI, PME', 'IRR without line']],
      ['List the sources of value creation in a buyout, and rank them by quality.', 'Growth of EBITDA (revenue, margin), repayment of debt from cash flow, change of the multiple, and buy-and-build. Operational growth is the most convincing, as it is repeatable. Deleveraging depends on cash flow and shows financial discipline; multiple expansion depends mostly on the market; arbitrage is real only if the larger company is less risky.', ['EBITDA growth', 'deleveraging', 'multiple', 'buy-and-build']],
      ['What are the advantages and drawbacks of long-hold funds for an LP?', 'Advantages: fewer transaction costs, deferred taxes, continuously invested capital and long-term improvements. Drawbacks: very long illiquidity, late distributions, difficult performance evaluation, late carry and hence retention of staff, weaker discipline imposed by the exit. It suits investors with a long horizon, such as sovereign wealth funds or families.', ['costs, tax, compounding', 'illiquidity, measurement', 'suitable investor']],
      ['When does leverage reduce the return on equity?', 'When the return on assets is lower than the cost of debt: then the difference multiplied by D/E is deducted. High leverage also raises the probability of distress, when costs of bankruptcy, lost customers and forced sales reduce the value of the company as well.', ['return on assets < cost of debt', 'distress costs']],
      ['Why does fund size matter for the alignment of interests?', 'The management fee is proportional to the size, while costs increase less. In a very large fund the fixed fee alone enriches the partners, so the relative weight of carried interest and of performance decreases, and raising a larger fund becomes the aim. Remedies: a lower fee for large sizes, a budget-based fee, full offset, and a larger commitment by the GP.', ['fixed fee dominates', 'asset gathering', 'remedies']],
    ],
    probs: [
      ['LBO', 'EBITDA 50 million, bought at 8× with 220 million debt. In 4 years EBITDA is 65 million, debt 140 million, exit at 8×. Multiple and IRR?', [
        ['Entry equity', T`$$400 - 220 = 180$$`],
        ['Exit equity', T`$$65\cdot 8 - 140 = 380$$`],
        ['Return', T`$$380/180 = 2.11\times,\quad 2.11^{1/4} - 1 = 20.5\%$$`]]],
      ['Bridge', 'Break down the gain of 200 million from the previous problem.', [
        ['EBITDA', T`$$15\cdot 8 = 120$$`],
        ['Multiple', T`$$0$$`],
        ['Debt', T`$$220 - 140 = 80;\quad 60\%\text{ operations},\ 40\%\text{ repayment}$$`]]],
      ['Unlevered return', 'IRR 22%, average D/E 1.2, cost of debt 8%. Listed peers return 11% unlevered. Alpha?', [
        ['Unlevered', T`$$\frac{0.22 + 1.2\cdot 0.08}{2.2} = 14.4\%$$`],
        ['Alpha', T`$$14.4\% - 11\% = 3.4\%$$`],
        ['Leverage', T`$$22\% - 14.4\% = 7.6\%$$`]]],
      ['Long or short holding', '12% a year, 12 years, 25% tax on gains, no costs. One holding or three of four years each?', [
        ['One', T`$$1.12^{12} = 3.896;\quad 3.896 - 0.25\cdot 2.896 = 3.172$$`],
        ['One short', T`$$1.12^4 = 1.5735;\quad 1.5735 - 0.25\cdot 0.5735 = 1.4301$$`],
        ['Three', T`$$1.4301^3 = 2.925;\quad 3.172/2.925 - 1 = 8.4\%\text{ more}$$`]]],
      ['Buy-and-build', 'Platform with EBITDA of 30 million at 11×; five add-ons of 4 million each at 7×. The group is sold at 11×, without synergy. Gain and average multiple?', [
        ['Cost', T`$$330 + 140 = 470$$`],
        ['Value', T`$$50\cdot 11 = 550$$`],
        ['Result', T`$$+80;\quad 470/50 = 9.4\times$$`]]],
    ],
    mcq: [
      ['Return on assets 10%, cost of debt 7%, D/E = 2. Return on equity:', ['16%', '13%', '20%', '24%'], 0, '10 + 2 · 3.'],
      ['Which source of value depends most on the market rather than on the manager?', ['multiple expansion', 'margin improvement', 'growth of revenue', 'reduction of working capital'], 0, 'The multiple at exit depends on market sentiment. The other three can be influenced by work in the company.'],
      ['EBITDA rises from 40 to 50 with a multiple of 9 at entry. Contribution of EBITDA growth:', ['90', '10', '450', '360'], 0, '10 · 9.'],
      ['Transaction fee offset means that:', ['fees received from companies reduce the management fee', 'the LP pays twice', 'the seller pays the tax', 'carried interest is given up'], 0, 'Without the offset the manager would receive the fee from the company, which finally belongs to the investors, and also the full management fee.'],
      ['Which is not an advantage of long-hold funds?', ['rapid distributions', 'deferred tax', 'fewer transaction costs', 'continuously invested capital'], 0, 'Holding for longer means waiting longer for the money. The other points are precisely its advantages.'],
      ['A dividend recapitalisation:', ['increases debt and pays cash to the owners', 'reduces debt', 'raises new equity', 'increases EBITDA'], 0, 'The company borrows and distributes the money. The fund recovers part of its investment before the exit, and the risk of the company rises.'],
      ['Free cash flow theory (Jensen) says that debt:', ['reduces waste by managers', 'always destroys value', 'has no effect on behaviour', 'is suitable only for young companies'], 0, 'Interest and repayment take away the money managers might otherwise spend on prestigious projects.'],
      ['Multiple arbitrage:', ['small companies are bought at a lower multiple than that of the group', 'risk-free trading in futures', 'purchase of debt below par', 'sale of options'], 0, 'Small companies are bought for, say, 6 times EBITDA and are valued within the group at 9 times. This is not free of risk.'],
      ['With an increasing fund size, the share of the fixed fee in the manager’s income usually:', ['increases', 'decreases to zero', 'stays exactly constant', 'becomes negative'], 0, 'The fee grows with assets even if results fall. With very large funds it alone brings a high income.'],
      ['1.5× in one year and 2.5× in five years. Yearly returns:', ['50% and 20%', '50% and 50%', '20% and 50%', '15% and 25%'], 0, '2.5^(1/5) − 1 = 20.1%.'],
      ['For a fair comparison of buyout returns we use listed shares:', ['adjusted for leverage, over the same dates', 'with the highest return', 'of another country', 'without dividends'], 0, 'Buyouts use much more debt than listed companies. Without adjustment one would confuse leverage with skill.'],
      ['Which assumption in an LBO plan is the most careful?', ['exit multiple at or below the entry multiple', 'exit multiple 3 points higher', 'no interest', 'EBITDA growth of 30% for ten years'], 0, 'A plan should work even if the market does not pay more later. A higher exit multiple makes almost any purchase look good.'],
    ],
    sum: {
      formulas: [['leverage', T`$r_E = r_A + \frac{D}{E}(r_A - r_D)$`, ''], ['EBITDA effect', T`$\Delta EBITDA\cdot m_0$`, ''], ['multiple effect', T`$\Delta m\cdot EBITDA_0$`, ''], ['combined effect', T`$\Delta EBITDA\cdot\Delta m$`, ''], ['after-tax holding', T`$G - \tau(G-1)$`, T`$G = (1+r)^T$`]],
      mistakes: [['High return = skill.', 'First take out leverage and the market.'], ['Preferred return lowers the fee.', 'With full catch-up it is only a condition.'], ['Arbitrage always creates value.', 'Only if the risk also falls.'], ['Recapitalisation is an exit.', 'The company remains, with more debt.']],
      terms: [['operating partner', 'experienced manager employed by the fund to improve companies'], ['quality of earnings', 'examination of how real the profit is'], ['covenant', 'condition in the loan agreement'], ['deleveraging', 'reduction of debt'], ['synergy', 'extra profit from joining companies'], ['DPI', 'distributions / paid-in capital']],
      goals: [['Return of a buyout', '<a href="#bo-ret">Part 1</a>, T4, P1'], ['Fees and alignment', '<a href="#bo-fee">Part 2</a>, T1, T5'], ['Long-hold funds', '<a href="#bo-long">Part 3</a>, T3, P4'], ['Value creation', '<a href="#bo-val">Part 4</a>, T2, P2–P3, P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia1pe/venture">Venture and Growth Capital</a>. Next: <a href="#/caia1pe/exit">Exits: IPO, Direct Listing, SPAC</a>.',
    },
    defs: { rE: ['Return on equity', ''], rA: ['Return on assets', 'Return of the company without debt.'], rD: ['Cost of debt', ''], D: ['Debt', ''], E: ['Equity', ''], m: ['Multiple', 'Enterprise value / EBITDA.'], eb: ['EBITDA', ''], G: ['Growth factor before tax', ''], tau: ['Tax rate', ''], r: ['Yearly return', ''], T: ['Years', ''] },
    symbols: [['r_E', 'rE'], ['r_A', 'rA'], ['r_D', 'rD'], ['D', 'D'], ['E', 'E'], ['m_0', 'm'], ['m', 'm'], ['EBITDA_0', 'eb'], ['EBITDA', 'eb'], ['G', 'G'], [T`\tau`, 'tau'], ['r', 'r'], ['T', 'T']],
    terms: [['multiple expansion', 'Sale at a higher multiple than the purchase.'], ['buy-and-build', 'Several small acquisitions joined to a platform.'], ['alpha', 'Return above that explained by the market and leverage.'], ['clawback', 'Repayment of excess carried interest.'], ['PME', 'Public market equivalent: comparison with an index using the same cash flows.'], ['catch-up', 'The manager gets a larger share until it has reached its agreed part of the whole profit.']],
  });
})();
