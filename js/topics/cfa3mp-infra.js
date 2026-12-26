/* CFA Level III pathway · Private Markets · Infrastructure
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), g1 = sp(n1), g2 = sp(n2), x2 = v => n2(v) + '×', mln = v => n0(v) + ' million', ml1 = v => n1(v) + ' million';
  const YR = Array.from({ length: 17 }, (_, i) => i + 4);
  const JB = 60 * 1.08 ** 10, JA = JB * 0.08 / (1 - 1.08 ** -6);
  /* Harbour terminal: debt service and interest in year t (4..20), million */
  function debt(t) {
    const sb = t <= 5 ? 160 : t <= 13 ? 160 - 20 * (t - 6) : 0, sp0 = t >= 6 && t <= 13 ? 20 : 0, si = sb * 0.06, bi = t <= 12 ? 3.3 : 0, bp = t === 12 ? 60 : 0;
    let jb = t <= 10 ? 60 * 1.08 ** t : JB; let ji = 0, jp = 0; if (t > 10 && t <= 16) { for (let k = 11; k < t; k++) jb = jb * 1.08 - JA; ji = jb * 0.08; jp = JA; jb = jb * 1.08 - JA; } if (t > 16) jb = 0;
    return { s: si + sp0, b: bi + bp, j: jp, ds: si + sp0 + bi + bp + jp, i: si + bi + ji, bal: Math.max(0, sb - sp0) + (t < 12 ? 60 : 0) + jb };
  }

  const vizWhich = root => caseLab(root, 'Who pays, and for what?', '', [
    ['Drivers pay a toll at the entrance of a bridge.', 0, ''],
    ['The city pays a fixed amount each month to the operator of a school building if classrooms are heated, clean and open.', 1, ''],
    ['The authority sets the network fee of an electricity grid so that investors earn 6% on the invested capital.', 2, ''],
    ['A wind farm sells its electricity through a contract for difference with a state company.', 2, '', 'A public body stabilises the price.'],
    ['A data centre operator charges customers by usage.', 0, ''],
    ['A hospital wing: the ministry pays whether or not beds are occupied, but deducts money if an operating theatre is closed.', 1, ''],
  ], ['Commercial', 'Availability-based', 'Regulation-based']);

  function vizCfd(root) {
    const f = frame(root, 'Contract for difference: fixed price for the wind farm', 'Contract for 25 MW, 90 days. Strike: 80 per MWh.');
    const p = slider(f.ctr, { label: 'Market price', min: 20, max: 160, step: 1, value: 62, format: v => n0(v) + ' per MWh' }, upd);
    const q = slider(f.ctr, { label: 'Actual output', min: 0, max: 45, step: 1, value: 25, format: v => n0(v) + ' MW' }, upd);
    function upd() {
      const h = 2160, s = q.value * h * p.value / 1e6, c = (80 - p.value) * 25 * h / 1e6, X = linspace(20, 160, 60);
      draw(f.plot, { height: 200, x: { domain: [20, 160], label: 'Market price per MWh', format: n0 }, y: { domain: [Math.min(-5, (80 - 160) * 25 * h / 1e6), Math.max(8, q.value * h * 160 / 1e6)], label: 'Income in the quarter, million', format: n0 }, legend: [{ label: 'sale of electricity', color: C4 }, { label: 'contract', color: C2 }, { label: 'together', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, q.value * h * x / 1e6]), color: C4, width: 2 }, { type: 'line', data: X.map(x => [x, (80 - x) * 25 * h / 1e6]), color: C2, width: 2 }, { type: 'line', data: X.map(x => [x, (q.value * x + (80 - x) * 25) * h / 1e6]), color: C1, width: 3 }, { type: 'points', data: [[p.value, s + c]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Sales: <b>${n2(s)} million</b></span><span>Contract: <b>${g2(c)} million</b></span><span>Together: <b>${n2(s + c)} million</b></span>${q.value ? `<span>Per MWh: <b>${n1((s + c) * 1e6 / (q.value * h))}</b></span>` : ''}`;
      explain(f.calc, [
        ['Sales:', T`${q.value}\cdot 2{,}160\cdot ${p.value} = ${F(s, 2)}\ \text{million}`],
        ['Contract (the state pays the difference below the strike; above it the wind farm pays):', T`(80 - ${p.value})\cdot 25\cdot 2{,}160 = ${F(c, 2)}\ \text{million}`],
        ['Only if output equals the contracted amount is income completely fixed. The price is hedged, the wind is not.', null],
      ]);
    }
    upd();
  }

  function vizLoans(root) {
    const f = frame(root, 'Harbour terminal: will cash flow cover the debt every year?', 'Senior loan 160 (6%, principal in years 6–13), bullet loan 60 (5.5%, repaid in year 12), junior loan 60 (8%, accrued for ten years, then annuity in years 11–16). (Million.)');
    const c = slider(f.ctr, { label: 'Operating cash flow in year 4', min: 25, max: 80, step: 1, value: 46, format: mln }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Year examined', min: 4, max: 20, step: 1, value: 12, format: n0 }, upd);
    function upd() {
      const o = t => c.value * (1 + g.value) ** (t - 4), t = y.value, d = debt(t), O = o(t), worst = YR.filter(k => debt(k).ds > 0).reduce((a, k) => o(k) / debt(k).ds < o(a) / debt(a).ds ? k : a), step = YR.flatMap(k => [[k - 0.5, debt(k).ds], [k + 0.5, debt(k).ds]]);
      draw(f.plot, { height: 220, x: { domain: [3.5, 20.5], label: 'Year', format: n0 }, y: { domain: [0, Math.max(120, o(20)) * 1.05], label: 'Million', format: n0 }, legend: [{ label: 'operating cash flow', color: C1 }, { label: 'debt service', color: C2 }], series: [{ type: 'vline', value: t, color: MUTED }, { type: 'area', data: step, y0: 0, color: C2, opacity: 0.25 }, { type: 'line', data: step, color: C2, width: 2 }, { type: 'line', data: YR.map(k => [k, o(k)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Debt service in year ${t}: <b>${n1(d.ds)}</b></span><span>Coverage: <b>${d.ds ? x2(O / d.ds) : 'debt-free'}</b></span><span>Weakest: year <b>${worst}</b>, <b>${x2(o(worst) / debt(worst).ds)}</b></span><span>Debt outstanding: <b>${n1(d.bal)}</b></span>`;
      explain(f.calc, [
        ['Operating cash flow:', T`${c.value}\cdot ${F(1 + g.value, 3)}^{${t - 4}} = ${F(O, 1)}`],
        ['Debt service: senior + bullet + junior:', T`${F(d.s, 1)} + ${F(d.b, 1)} + ${F(d.j, 1)} = ${F(d.ds, 1)}`],
        ['Junior loan after ten years, and its annuity:', T`60\cdot 1.08^{10} = ${F(JB, 1)};\quad \frac{${F(JB, 1)}\cdot 0.08}{1 - 1.08^{-6}} = ${F(JA, 1)}`],
        ...(d.ds ? [['Debt service coverage ratio:', T`\frac{${F(O, 1)}}{${F(d.ds, 1)}} = ${F(O / d.ds, 2)}`]] : []),
        ['A single bad year is enough for default. The large payment in year 12 has to be saved up for in advance or refinanced.', null],
      ]);
    }
    upd();
  }

  function vizRes(root) {
    const f = frame(root, 'Debt service reserve account: saving for the hard year', 'Same terminal: cash flow 46 million in year 4, growing by 4%.');
    const s = slider(f.ctr, { label: 'Put aside from free cash flow', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest on the account', min: 0, max: 0.05, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      let R = 0; const B = [], O = t => 46 * 1.04 ** (t - 4); let miss = 0;
      YR.filter(t => t <= 13).forEach(t => { const x = O(t) - debt(t).ds; R *= 1 + r.value; const mv = x > 0 ? (t < 12 ? x * s.value : 0) : -Math.min(R, -x); R += mv; const sh = x < 0 ? -x + mv : 0; miss += sh; B.push([t, x, mv, R, x > 0 ? x - Math.max(0, mv) : 0, sh]); });
      f.plot.innerHTML = table(['Year', 'After debt service', 'To / from reserve', 'Reserve', 'Dividend', 'Missing'], B.map(b => [String(b[0]), g1(b[1]), g1(b[2]), n1(b[3]), n1(b[4]), b[5] > 0.05 ? n1(b[5]) : '–']), [8]);
      f.out.innerHTML = `<span>Reserve before year 12: <b>${n1(B[7][3])} million</b></span><span>${miss > 0.05 ? `Missing: <b>${n1(miss)} million</b>` : '<b>The hard year is covered</b>'}</span>`;
      explain(f.calc, [
        ['Shortfall in year 12:', T`46\cdot 1.04^8 - ${F(debt(12).ds, 1)} = ${F(O(12) - debt(12).ds, 1)}`],
        ['The reserve makes the debt safer, and therefore cheaper, but owners receive their dividends later, so their IRR falls. The agreement usually prescribes the minimum balance, for example six months of debt service.', null],
      ]);
    }
    upd();
  }

  function vizYear(root) {
    const f = frame(root, 'First year of a toll tunnel: four ratios', 'Cost 300 million, equity 30%. Senior loan 150 million, junior loan 60 million with accrued interest, balance now 76 million. Value of the tunnel: cost + 10%.');
    const u = slider(f.ctr, { label: 'Vehicles', min: 4, max: 16, step: 0.5, value: 9, format: ml1 }, upd);
    const p = slider(f.ctr, { label: 'Toll', min: 2, max: 8, step: 0.25, value: 4.5, format: n2 }, upd);
    const o = slider(f.ctr, { label: 'Operating costs', min: 0.2, max: 0.7, step: 0.05, value: 0.4, format: v => p0(v) + ' of revenue' }, upd);
    const r = slider(f.ctr, { label: 'Interest on the senior loan', min: 0.03, max: 0.1, step: 0.005, value: 0.065, format: p1 }, upd);
    function upd() {
      const R = u.value * p.value, C = R * (1 - o.value), D = 150 * r.value, e = (C - D) / 90, fee = 0.15 * Math.max(0, C - D - 9);
      f.plot.innerHTML = table(['Item', 'Million', 'Ratio', 'Value'], [['Revenue', n2(R), 'Debt service coverage', x2(C / D)], ['Operating cash flow', n2(C), 'Loan-to-value', p0(226 / 330)], ['Debt service (interest)', n2(D), 'Equity dividend rate', p1(e)], ['For the owners', n2(C - D), 'Performance fee (15% above 10%)', n2(fee)]]);
      f.out.innerHTML = `<span>Coverage: <b>${x2(C / D)}</b> ${C / D < 1.2 ? '(lenders usually want at least 1.2–1.4×)' : ''}</span><span>Dividend rate after the fee: <b>${p1((C - D - fee) / 90)}</b></span>`;
      explain(f.calc, [
        ['Operating cash flow:', T`${F(u.value, 1)}\cdot ${F(p.value, 2)}\cdot(1 - ${F(o.value, 2)}) = ${F(C, 2)}`],
        ['Debt service: only the senior loan pays interest in cash:', T`150\cdot ${F(r.value, 3)} = ${F(D, 2)}`],
        ['Loan-to-value with the accrued balance:', T`\frac{150 + 76}{1.1\cdot 300} = ${P(226 / 330, 0)}`],
        ['Equity dividend rate:', T`\frac{${F(C, 2)} - ${F(D, 2)}}{90} = ${P(e, 1)}`],
        ['Performance fee:', T`0.15\cdot\max(0;\ ${F(C - D, 2)} - 0.10\cdot 90) = ${F(fee, 2)}`],
      ]);
    }
    upd();
  }

  function vizWind(root) {
    const f = frame(root, 'What will a wind farm bring in?', 'Fixed price for ten years; debt: 90 million, 15-year annuity loan.');
    const m = slider(f.ctr, { label: 'Capacity', min: 20, max: 120, step: 5, value: 60, format: v => n0(v) + ' MW' }, upd);
    const w = slider(f.ctr, { label: 'Utilisation of capacity', min: 0.2, max: 0.55, step: 0.01, value: 0.38, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Downtime', min: 0, max: 0.2, step: 0.01, value: 0.06, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Price per kWh', min: 0.04, max: 0.2, step: 0.005, value: 0.095, format: n3 }, upd);
    function upd() {
      const g = x => m.value * 1000 * 8760 * x * (1 - d.value) * p.value / 1e6, R = g(w.value), A = 90 * 0.07 / (1 - 1.07 ** -15), S = [['P50 (average wind)', w.value], ['P75', w.value * 0.92], ['P90 (weak wind)', w.value * 0.85], ['P99', w.value * 0.75]];
      f.plot.innerHTML = table(['Wind', 'Utilisation', 'Revenue, million', 'After 6 million costs', 'Coverage'], S.map(([n, x]) => [n, p1(x), n2(g(x)), n2(g(x) - 6), x2((g(x) - 6) / A)]), [2]);
      f.out.innerHTML = `<span>Expected revenue: <b>${n1(R)} million</b></span><span>Debt service: <b>${n2(A)} million</b></span><span>Coverage at P90: <b>${x2((g(S[2][1]) - 6) / A)}</b></span>`;
      explain(f.calc, [
        ['Expected revenue:', T`\small ${F(m.value * 1000, 0)}\cdot 8{,}760\cdot ${F(w.value, 2)}\cdot(1 - ${F(d.value, 2)})\cdot ${F(p.value, 3)} = ${F(R, 2)}\ \text{million}`],
        ['Yearly debt service at 7%:', T`\frac{90\cdot 0.07}{1 - 1.07^{-15}} = ${F(A, 2)}`],
        ['P90: output exceeded with 90% probability. Lenders size the loan to this, not to the average. (Here P90 = 85% of the average.)', null],
      ]);
    }
    upd();
  }

  function vizDraw(root) {
    const f = frame(root, 'Construction loan with monthly drawdowns', 'Drawn in equal monthly amounts with accrued interest; then replaced by a term loan with equal monthly payments.');
    const B = slider(f.ctr, { label: 'Balance at completion', min: 20, max: 200, step: 5, value: 80, format: mln }, upd);
    const i = slider(f.ctr, { label: 'Yearly interest', min: 0.03, max: 0.12, step: 0.005, value: 0.08, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Construction, years', min: 1, max: 5, step: 1, value: 3, format: n0 }, upd);
    const z = slider(f.ctr, { label: 'Term loan (7%), years', min: 5, max: 25, step: 1, value: 15, format: n0 }, upd);
    function upd() {
      const m = (1 + i.value) ** (1 / 12) - 1, n = y.value * 12, D = B.value * m / ((1 + m) ** n - 1), k = 1.07 ** (1 / 12) - 1, N = z.value * 12, A = B.value * k / (1 - (1 + k) ** -N), bal = t => t <= n ? D * ((1 + m) ** t - 1) / m : B.value * (1 + k) ** (t - n) - A * ((1 + k) ** (t - n) - 1) / k, X = linspace(0, n + N, 160);
      draw(f.plot, { height: 200, x: { domain: [0, (n + N) / 12], label: 'Year', format: n0 }, y: { domain: [0, B.value * 1.1], label: 'Debt, million', format: n0 }, series: [{ type: 'vline', value: y.value, color: MUTED }, { type: 'area', data: X.map(t => [t / 12, Math.max(0, bal(t))]), y0: 0, color: C1, opacity: 0.2 }, { type: 'line', data: X.map(t => [t / 12, Math.max(0, bal(t))]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Monthly drawdown: <b>${n3(D)} million</b></span><span>Interest accrued: <b>${n1(B.value - n * D)} million</b></span><span>After a year: <b>${n2(bal(12))} million</b></span><span>Later monthly payment: <b>${n3(A)} million</b></span>`;
      explain(f.calc, [
        ['Monthly rate:', T`${F(1 + i.value, 3)}^{1/12} - 1 = ${P(m, 4)}`],
        ['Monthly drawdown (future value of an annuity):', T`\frac{${B.value}\cdot ${F(m, 6)}}{${F(1 + m, 6)}^{${n}} - 1} = ${F(D, 3)}`],
        ['Term loan’s monthly payment and yearly debt service:', T`\frac{${B.value}\cdot ${F(k, 6)}}{1 - ${F(1 + k, 6)}^{-${N}}} = ${F(A, 3)};\qquad 12\cdot ${F(A, 3)} = ${F(12 * A, 2)}`],
      ]);
    }
    upd();
  }

  function val(g, q, b, tax) { let D = 1, V = 0; const R = YR.map(t => { const o = 46 * ((1 + g) * (1 + q)) ** (t - 4), d = debt(t), tx = tax * Math.max(0, o - d.i), dv = o - d.ds - tx, lv = t <= 8 ? 0.03 : t <= 12 ? 0.02 : t <= 16 ? 0.01 : 0, r = b + lv; D /= 1 + r; V += dv * D; return [t, o, d.ds, tx, dv, r, dv * D]; }); return [V, R]; }
  function vizVal(root) {
    const f = frame(root, 'What is the concession worth when construction is ready?', 'Harbour terminal, end of year 3; equity invested 120 million at the start; terminal value zero. Leverage premium falls as debt is repaid: 3%, 2%, 1%, 0%.');
    const g = slider(f.ctr, { label: 'Growth of traffic', min: -0.02, max: 0.06, step: 0.005, value: 0.03, format: h1 }, upd);
    const q = slider(f.ctr, { label: 'Growth of fees', min: -0.01, max: 0.04, step: 0.005, value: 0.015, format: h1 }, upd);
    const b = slider(f.ctr, { label: 'Risk-free rate + other premiums', min: 0.04, max: 0.12, step: 0.005, value: 0.075, format: p1 }, upd);
    const x = slider(f.ctr, { label: 'Tax', min: 0, max: 0.35, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const [V, R] = val(g.value, q.value, b.value, x.value), I = V > 0 ? (V / 120) ** (1 / 3) - 1 : -1;
      f.plot.innerHTML = table(['Year', 'Operating cash flow', 'Debt service', 'Tax', 'Dividend', 'Discount rate', 'Present value'], R.filter(r => [4, 6, 8, 10, 12, 14, 16, 18, 20].includes(r[0])).map(r => [String(r[0]), n1(r[1]), n1(r[2]), n1(r[3]), g1(r[4]), p1(r[5]), g1(r[6])]));
      f.out.innerHTML = `<span>Value of the equity at completion: <b>${n0(V)} million</b></span><span>Return during construction: <b>${V > 0 ? h1(I) : 'loss'}</b> a year</span>`;
      const r = R[0];
      explain(f.calc, [
        ['Year 4: dividend = cash flow − debt service − tax on (cash flow − interest):', T`${F(r[1], 1)} - ${F(r[2], 1)} - ${F(r[3], 1)} = ${F(r[4], 1)}`],
        ['Discount rate in the first years:', T`${P(b.value, 1)} + 3\% = ${P(r[5], 1)}`],
        ['Later years are discounted with the product of the yearly rates:', T`\frac{D_t}{(1 + r_4)(1 + r_5)\cdots(1 + r_t)}`],
        ...(V > 0 ? [['Return for three years of construction:', T`\left(\frac{${F(V, 0)}}{120}\right)^{1/3} - 1 = ${P(I, 1)}`]] : []),
        ['The table shows every second year; the sum contains all seventeen. The asset returns to the state for nothing, so there is no terminal value.', null],
      ]);
    }
    upd();
  }

  function vizDelay(root) {
    const f = frame(root, 'Overrun and delay: the price of construction risk', 'Equity 120 million at the start; planned value at completion 200 million after three years; total cost 400 million.');
    const o = slider(f.ctr, { label: 'Cost overrun', min: 0, max: 0.4, step: 0.02, value: 0.1, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Delay', min: 0, max: 4, step: 0.5, value: 1, format: v => n1(v) + ' years' }, upd);
    function upd() {
      const r = (a, b) => { const v = 200 - 400 * a; return v > 0 ? (v / 120) ** (1 / (3 + b)) - 1 : -1; }, S = [['Plan', 0, 0], ['Only overrun', o.value, 0], ['Only delay', 0, d.value], ['Both', o.value, d.value]];
      f.plot.innerHTML = bars(S.map(([l, a, b]) => { const x = r(a, b); return { label: l, off: x < 0 ? Math.max(0, 50 + x * 200) : 50, w: Math.min(50, Math.abs(x) * 200), color: x < 0 ? C2 : l === 'Plan' ? C3 : C1, text: h1(x) }; }));
      f.out.innerHTML = `<span>Return with both: <b>${h1(r(o.value, d.value))}</b> a year, instead of ${p1(r(0, 0))}</span>`;
      explain(f.calc, [
        ['Overrun paid by the owners:', T`${P(o.value, 0)}\cdot 400 = ${F(400 * o.value, 0)}`],
        ['Return:', 200 - 400 * o.value > 0 ? T`\left(\frac{200 - ${F(400 * o.value, 0)}}{120}\right)^{1/${F(3 + d.value, 1)}} - 1 = ${P(r(o.value, d.value), 1)}` : T`200 - ${F(400 * o.value, 0)} \le 0`],
        ['Owners carry the whole overrun, though they gave less than a third of the money. That is why fixed-price, turnkey contracts with penalties are so important.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3mp/infra', level: 'III',
    kicker: 'CFA Level III pathway · Private Markets',
    title: 'Infrastructure',
    lead: 'A bridge, a wind farm, a school: things nobody wants to live without, financed for decades and then handed back for nothing. In this chapter we follow the money through such a project, year by year, loan by loan.',
    tex: T`DSCR = \frac{\htmlClass{c-beta}{CFO}}{\htmlClass{c-prem}{DS}}`,
    legend: [['c-beta', 'operating cash flow'], ['c-prem', 'interest + repayment']],
    story: [
      ['in-feat', '<path d="M8 46 H112 M24 46 V20 M96 46 V20" stroke="currentColor" stroke-width="4"/><path d="M8 34 Q24 22 24 20 Q60 60 96 20 Q96 22 112 34" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Features', 'Styles, payments, concession'],
      ['in-veh', '<rect x="42" y="22" width="36" height="20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M10 12 L42 26 M10 52 L42 38 M78 26 L110 12 M78 38 L110 52" stroke="currentColor" stroke-width="4"/>', 'Vehicles', 'SPV, funds, export credit'],
      ['in-cycle', '<path d="M8 32 C20 60 36 60 44 32 C54 8 96 12 112 20" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 32 H112" stroke="var(--hero-accent)" stroke-width="3"/>', 'Life cycle, debt, equity', 'Drawdown, coverage, reserve'],
      ['in-val', '<path d="M16 54 V14 M34 54 V20 M52 54 V28 M70 54 V36 M88 54 V44 M106 54 V50" stroke="currentColor" stroke-width="9"/><path d="M8 58 H114" stroke="var(--hero-accent)" stroke-width="4"/>', 'Valuation and risk', 'Discount rates, overrun, allocation'],
    ],
    secs: [
      ['in-theory', 'Theory', 'Theory: a contract with concrete around it', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Greenfield / brownfield</b><p>To be built / already operating.</p></div>
<div><b>Concession</b><p>Right to build and operate for a fixed period.</p></div>
<div><b>Grantor / concessionaire</b><p>Public authority / private operator.</p></div>
<div><b>SPV (SPE)</b><p>Separate company for a single project.</p></div>
<div><b>BOT</b><p>Build, operate, transfer back.</p></div>
<div><b>Availability payment</b><p>Fee for a usable asset, not for its use.</p></div>
<div><b>DSCR</b><p>Operating cash flow / debt service.</p></div>
<div><b>DSRA</b><p>Reserve account for future debt service.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The Suez Canal opened in 1869 under a 99-year concession given to <b>Ferdinand de Lesseps</b>’s company: private money, public land, return of the asset at the end. The modern wave started with Australian and Canadian pension funds in the 1990s: they saw that a motorway with indexed tolls resembles their own long, inflation-linked liabilities more closely than anything on the stock exchange. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The value of a tunnel is not in the concrete: it cannot be used for anything else, and at the end it goes back to the state. The value is in the <b>contract</b>: who pays, for what, how long, and who carries which risk. Whoever analyses infrastructure reads contracts first and only then calculates.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The state keeps its word.</b> A new government may cut the tariff.</p>
<p><b>2. Demand is insensitive to price and the business cycle.</b> Airports in 2020 showed that this is not always true.</p>
<p><b>3. Construction ends on time and on budget.</b> Large projects often do neither.</p>
<p><b>4. Terminal value is zero.</b> Everything must be earned back during the concession.</p>
</div>`],
      ['in-feat', 'Features', 'Features of infrastructure investments', T`
<table class="t"><tr><th>Style</th><th>Asset</th><th>Return comes from</th></tr>
<tr><td>Core</td><td>operating, developed market, long contract</td><td>stable income</td></tr>
<tr><td>Core-plus</td><td>operating, with some extension</td><td>income + growth</td></tr>
<tr><td>Value-add</td><td>new or operating with construction, less established market</td><td>growth + income</td></tr>
<tr><td>Opportunistic</td><td>new, often in developing markets</td><td>growth</td></tr></table>
<p><b>Difference from real estate:</b> the state is a participant; the asset has a single purpose; the contract gives its value; terminal value is often zero.</p>
<viz which>
<viz cfd>
<h3>The four viewpoints of TICCS</h3>
<table class="t"><tr><th>Viewpoint</th><th>Question</th></tr>
<tr><td>Business risk</td><td>commercial (demand), availability (performance, contract) or regulated (political) income?</td></tr>
<tr><td>Industry</td><td>cyclicality, competition, growth</td></tr>
<tr><td>Corporate governance</td><td>one project (SPV) or a company with many</td></tr>
<tr><td>Geoeconomics</td><td>local, national, global exposure; partnership policy; developing countries: currency, development banks</td></tr></table>
<p><b>Advantages in the portfolio:</b> high cash yield (little to reinvest in), low correlation with the business cycle, long and predictable cash flow for matching pension liabilities.</p>`],
      ['in-veh', 'Vehicles', 'Investment methods and vehicles', T`
<deal spv>
<p><b>Why an SPV?</b> The claims of lenders and owners are attached directly to the project’s cash flow; liability is limited to the capital promised; the debts of the state or the sponsor do not matter; lenders therefore give more credit than to a large, mixed company.</p>
<table class="t"><tr><th>Vehicle</th><th>For whom?</th></tr>
<tr><td>Direct investment</td><td>large pension and sovereign funds with their own team</td></tr>
<tr><td>Closed-end or open-end fund</td><td>most institutions</td></tr>
<tr><td>Co-investment</td><td>beside an experienced manager, with a lower fee</td></tr>
<tr><td>Listed company, listed fund</td><td>small investors; liquid, but moves with shares</td></tr>
<tr><td>Debt</td><td>insurers, banks, bond investors</td></tr></table>
<p><b>Export credit agency:</b> a developed state’s institution, which guarantees or finances a developing country’s project if it buys the machines from its exporters. Cheaper debt, less political risk.</p>
<p><b>Procurement:</b> the authority publishes a request for proposal; bidders prove capital, technical and regulatory knowledge; the winner signs the concession agreement.</p>`],
      ['in-cycle', 'Life cycle, financing', 'Life cycle, debt and equity', T`
<table class="t"><tr><th>Stage</th><th>Cash flow</th><th>Financing</th></tr>
<tr><td>Build (years)</td><td>negative, drawdowns</td><td>equity, construction loan</td></tr>
<tr><td>Operate (decades)</td><td>positive: operation, maintenance, debt service, dividend</td><td>term loan, bonds</td></tr>
<tr><td>Transfer</td><td>ends</td><td>debt must have been repaid</td></tr></table>
<viz draw>
<viz loans>
<viz res>
<viz year>
<viz wind>`],
      ['in-val', 'Valuation, risk', 'Due diligence, valuation, risk and return', T`
<table class="t"><tr><th>Due diligence area</th><th>Questions</th></tr>
<tr><td>Jurisdiction, law, regulation</td><td>validity of the concession, disputes, security, sustainability, development banks</td></tr>
<tr><td>Design, procurement, construction</td><td>costs, delay, technical requirements, contractors’ strength</td></tr>
<tr><td>Concession’s content and term</td><td>size and timing of income and costs, renewal obligations</td></tr></table>
<h3>The discount rate</h3>
<table class="t"><tr><th>Premium for</th><th>Higher if</th></tr>
<tr><td>Size</td><td>the project is larger (less liquid)</td></tr>
<tr><td>Leverage</td><td>there is more debt; falls with repayment</td></tr>
<tr><td>Profitability</td><td>the project is less profitable</td></tr>
<tr><td>Investment</td><td>it is greenfield</td></tr>
<tr><td>Country, currency</td><td>it is a developing market</td></tr></table>
<viz val>
<viz delay>
<p><b>Role in the allocation:</b> core debt and availability-based projects can replace long bonds with a higher yield, but are illiquid. Tolls linked to inflation protect real value; fixed payments do not. Commercial and greenfield projects are closer to private equity.</p>`],
      ['in-prac', 'In practice', 'How is it done in practice? A tram line for 25 years', T`
<ol class="steps">
<li><b>Tender</b><span class="who">city</span><p>Extension of the tram by 9 km; availability payment, 25 years of operation.</p></li>
<li><b>Consortium</b><span class="who">bidders</span><p>Builder, tram manufacturer, infrastructure fund.</p></li>
<li><b>Contracts</b><p>Fixed-price construction with penalties; 25-year maintenance.</p></li>
<li><b>Financing</b><p>Cost 340 million; 15% equity: thanks to the city’s payments lenders accept high leverage.</p></li>
<li><b>Test</b><p>Lowest coverage 1.22×; with 5% deduction for faults 1.14×: still enough.</p></li>
<li><b>Signing</b><p>SPV, reserve account for six months, interest rate swap for 20 years.</p></li>
<li><b>Construction</b><p>Archaeological find: four months’ delay; the contract places this risk on the city.</p></li>
<li><b>Operation</b><p>In year three the builder sells its stake to a pension fund: the risk has fallen, so the price has risen.</p></li>
</ol>`],
    ],
    deals: {
      spv: { w: 740, h: 330, aria: 'Structure of an infrastructure project company', nodes: { G: { x: 370, y: 45, label: 'Public authority', sub: 'grantor', kind: 'mkt', w: 150 }, S: { x: 370, y: 165, label: 'SPV', sub: 'concessionaire', kind: 'me', w: 140 }, E: { x: 105, y: 80, label: 'Equity investors', sub: 'fund, sponsor', kind: 'me', w: 150 }, L: { x: 105, y: 250, label: 'Lenders', sub: 'banks, bonds', kind: 'bank', w: 130 }, C: { x: 640, y: 80, label: 'Builder', sub: 'fixed price', kind: 'mkt', w: 130 }, U: { x: 640, y: 250, label: 'Users or state', kind: 'mkt', w: 140 } }, edges: [{ from: 'G', to: 'S', label: 'concession', color: 'c4' }, { from: 'E', to: 'S', label: 'equity', color: 'c1' }, { from: 'L', to: 'S', label: 'debt', color: 'c4' }, { from: 'S', to: 'C', label: 'construction', color: 'c2' }, { from: 'U', to: 'S', label: 'payments', color: 'c3' }], caption: 'Every contract meets in the SPV. Payments go in a fixed order: operation, debt service, reserve, and only then dividends.' },
    },
    viz: { which: vizWhich, cfd: vizCfd, loans: vizLoans, res: vizRes, year: vizYear, wind: vizWind, draw: vizDraw, val: vizVal, delay: vizDelay },
    qa: [
      ['Compare the three ways in which infrastructure earns money.', 'With commercial payments users pay, so demand risk is with the investor. With availability payments the state pays if the asset is usable; the risk is performance and the state’s creditworthiness. With regulation-based income the authority sets or stabilises the price; volatility is low, but there is political risk.', ['demand', 'availability', 'regulation']],
      ['Why is a project placed in an SPV?', 'The company deals only with this one project, so lenders and owners have a direct claim to its cash flow, separated from the debts of the sponsor and the state. Investors’ liability is limited. Lenders can control the use of cash flow, so they grant more credit. Contractors also negotiate with a specialised partner.', ['direct claim', 'limited liability', 'more leverage']],
      ['How do the debt and equity of a BOT project change over time?', 'During construction equity and construction loans are drawn, interest is often accrued. In operation a term loan replaces it, and is amortised from cash flow, often with a reserve account. As debt falls, risk and the required return fall, and dividends rise. By the end of the concession debt must be zero, since the asset is handed over.', ['drawdown', 'amortisation, reserve', 'zero at the end']],
      ['How is an infrastructure project valued?', 'By discounting after-tax dividends for the period of the concession, usually without a terminal value. The discount rate is the risk-free rate for the given maturity plus premiums for size, leverage, profitability, investment and country; the leverage premium falls as debt is repaid. Scenarios for traffic, fees, overrun and delay complete the picture.', ['dividends, zero terminal value', 'premiums', 'scenarios']],
      ['Which investor should hold infrastructure, and in what form?', 'Investors with long horizons and liabilities, for example pension funds: core projects with availability or indexed income match liabilities and diversify. Growth-oriented investors may choose greenfield projects. Small investors enter through funds or listed companies, but the latter move with the stock market.', ['long liabilities', 'core versus greenfield', 'fund or listed']],
    ],
    probs: [
      ['First year of operation (5 points)', 'Bridge: cost 200 million, equity 25%. 8 million vehicles, toll 3, costs 45%. Debt service in the year: 9 million; debt outstanding 158 million; value 220 million. Coverage, LTV, equity dividend rate, 20% performance fee above an 8% hurdle?', [
        ['Operating cash flow', T`$$8\cdot 3\cdot 0.55 = 13.2$$`],
        ['Coverage, LTV', T`$$13.2/9 = 1.47;\quad 158/220 = 72\%$$`],
        ['Dividend rate', T`$$(13.2 - 9)/50 = 8.4\%$$`],
        ['Fee', T`$$0.2\cdot(4.2 - 4.0) = 0.04\ \text{million}$$`]]],
      ['Contract for difference (3 points)', 'Contract: 30 MW, strike 90 per MWh, 91 days. Market price 110, actual output 24 MW. Sales, contract, total, per MWh?', [
        ['Sales', T`$$24\cdot 2{,}184\cdot 110 = 5.77\ \text{million}$$`],
        ['Contract', T`$$(90 - 110)\cdot 30\cdot 2{,}184 = -1.31\ \text{million}$$`],
        ['Total', T`$$4.46\ \text{million};\quad 85.0\ \text{per MWh}$$`],
        ['Meaning', 'With less wind it had to pay for electricity it did not produce.']]],
      ['Accrued loan (4 points)', 'Junior loan of 40 million at 9%, interest accrued for 6 years, then 4 equal yearly payments. Balance and payment?', [
        ['Balance', T`$$40\cdot 1.09^6 = 67.08$$`],
        ['Payment', T`$$\frac{67.08\cdot 0.09}{1 - 1.09^{-4}} = 20.71$$`]]],
      ['Wind farm (4 points)', 'Capacity 50 MW, utilisation 36%, downtime 5%, price 0.08 per kWh, costs 4 million, debt service 6.2 million. Coverage? And if P90 is 84% of the average?', [
        ['Revenue', T`$$50{,}000\cdot 8{,}760\cdot 0.36\cdot 0.95\cdot 0.08 = 11.98\ \text{million}$$`],
        ['Coverage', T`$$7.98/6.2 = 1.29$$`],
        ['P90', T`$$(10.07 - 4)/6.2 = 0.98:\ \text{too much debt}$$`]]],
      ['Recommend (4 points)', 'A pension fund with indexed liabilities may choose: (A) hospital with a fixed availability payment, (B) water network with inflation-linked regulated fees, (C) new port in a developing country. Order them and justify.', [
        ['First', 'B: stable and linked to inflation, like the liability. Regulatory risk has to be examined.'],
        ['Second', 'A: stable, but nominal: inflation eats its value.'],
        ['Third', 'C: growth, demand, construction and currency risk; at most a small satellite.']]],
    ],
    vignette: '<p><b>Case.</b> <b>Solenta Infrastructure Fund</b> takes part in a motorway project (build-operate-transfer). Cost 500 million, 30% equity paid at the start; construction takes three years, operation 20 years.</p><p>Debt: a senior loan of 250 million, drawn at the end of year 3, 6% interest, only interest in year 4; and a junior loan of 100 million, drawn at the start, 8%, accrued until year 10.</p><p>In year 4: 14 million vehicles, toll 5, operating costs 40% of revenue. The value of the project is estimated at 550 million at the end of year 4. Performance fee: 15% above a 10% hurdle on equity.</p>',
    mcq: [
      ['Operating cash flow in year 4:', ['42 million', '70 million', '28 million'], 0, '14·5·0.6.'],
      ['Debt service paid in cash in year 4:', ['15 million', '23 million', '26 million'], 0, '250·6%; the junior loan accrues.'],
      ['Debt service coverage in year 4:', ['2.8×', '1.8×', '4.7×'], 0, '42/15.'],
      ['Balance of the junior loan at the end of year 4:', ['136 million', '132 million', '100 million'], 0, '100·1.08⁴.'],
      ['LTV at the end of year 4:', ['70%', '64%', '77%'], 0, '(250 + 136)/550.'],
      ['Equity dividend rate in year 4:', ['18.0%', '28.0%', '5.4%'], 0, '27/150.'],
      ['Performance fee in year 4:', ['1.8 million', '4.1 million', '2.7 million'], 0, '0.15·(27 − 15).'],
      ['The income of the motorway is:', ['commercial', 'availability-based', 'regulation-based'], 0, 'Drivers pay for use.'],
      ['At the end of the operating period the terminal value for Solenta is most probably:', ['zero', '550 million', 'equal to the cost'], 0, 'The asset is transferred.'],
      ['The leverage premium in the discount rate over the life of the project:', ['falls', 'rises', 'stays the same by definition'], 0, 'Debt is repaid.'],
      ['Which would reduce demand risk for the investor?', ['availability payments instead of tolls', 'higher tolls', 'more leverage'], 0, 'With availability payments the state pays for a road ready for use, however many cars drive on it. Higher tolls might even reduce demand.'],
      ['The debt service reserve account primarily serves:', ['lenders’ security in weaker years', 'a higher early dividend', 'reduction of construction costs'], 0, 'It holds several months of interest and repayment, so that debt can still be served if income temporarily fails.'],
    ],
    sum: {
      formulas: [['coverage', T`$DSCR = \frac{CFO}{DS}$`, ''], ['loan-to-value', T`$LTV = \frac{D}{V}$`, 'with accrued interest'], ['equity dividend rate', T`$\frac{CFO - DS}{E}$`, ''], ['performance fee', T`$k\cdot\max(0;\ CFO - DS - h\cdot E)$`, ''], ['wind farm revenue', T`$MW\cdot 1000\cdot 8760\cdot u\cdot(1 - d)\cdot p$`, 'price per kWh'], ['discount rate', T`$r_f + \sum \text{premiums}$`, 'for each year']],
      mistakes: [['The accrued loan stands at the original amount.', 'It grows with compound interest.'], ['Terminal value as for a company.', 'Usually zero.'], ['Contract for difference = no risk at all.', 'Quantity remains.'], ['Availability payment depends on traffic.', 'Only on usability.']],
      terms: [['PPP', 'public-private partnership'], ['RFP', 'request for proposal'], ['P90', 'output exceeded with 90% probability'], ['bullet loan', 'principal repaid in one amount at the end'], ['turnkey contract', 'contractor delivers a complete, working asset'], ['ECA', 'export credit agency']],
      goals: [['Features of infrastructure', '<a href="#in-feat">Part 1</a>, T1, P2'], ['Methods and vehicles', '<a href="#in-veh">Part 2</a>, T2'], ['Process over the life cycle, debt, equity', '<a href="#in-cycle">Part 3</a>, T3, P1, P3–P4'], ['Due diligence and valuation', '<a href="#in-val">Part 4</a>, T4'], ['Risk, return, allocation', '<a href="#in-val">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3mp/realestate">Private Real Estate Investments</a>. Next pathway: <a href="#/cfa3pw/industry">The Private Wealth Management Industry</a>.',
    },
    defs: { C: ['Operating cash flow', 'Revenue − operating costs.'], DS: ['Debt service', 'Interest + principal paid in the year.'], DC: ['Debt service coverage ratio', 'Above 1: the year’s cash flow covers the debt.'], LT: ['Loan-to-value', ''], D: ['Debt outstanding, or dividend in year t', ''], V: ['Value of the project', ''], E: ['Equity invested', ''], k: ['Performance fee rate', ''], h: ['Hurdle rate', ''], M: ['Capacity in megawatts', ''], u: ['Utilisation of capacity', ''], d: ['Downtime', 'Part of the time when the asset stands still.'], p: ['Price per kWh', ''], rf: ['Risk-free rate', 'For the given maturity.'], r: ['Discount rate of a year', ''] },
    symbols: [['CFO', 'C'], ['DS', 'DS'], ['DSCR', 'DC'], ['LTV', 'LT'], ['D', 'D'], ['D_t', 'D'], ['V', 'V'], ['E', 'E'], ['k', 'k'], ['h', 'h'], ['MW', 'M'], ['u', 'u'], ['d', 'd'], ['p', 'p'], ['r_f', 'rf'], ['r_4', 'r'], ['r_5', 'r'], ['r_t', 'r']],
    terms: [['TICCS', 'The Infrastructure Company Classification Standard.'], ['core-plus', 'Mostly stable income with moderate growth.'], ['terminal value', 'Value at the end of the forecast period.'], ['interest rate swap', 'Exchange of floating interest for fixed.'], ['sovereign funds', 'State-owned investment funds.'], ['turnkey', 'Contractor delivers a complete, working asset.'], ['consortium', 'Companies bidding together.']],
  });
})();
