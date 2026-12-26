/* CAIA Level I · Real Assets · Real Estate Assets and Debt
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s0 = sp(n0), yr = v => n0(v) + ' years';
  const pmt = (B, i, n, fv = 0) => i === 0 ? (B - fv) / n : (B - fv / (1 + i) ** n) * i / (1 - (1 + i) ** -n);
  const pv = (m, i, n) => i === 0 ? m * n : m * (1 - (1 + i) ** -n) / i;

  const vizStyle = root => caseLab(root, 'Core, value-added or opportunistic?', 'Classify it by source of return, occupancy and leverage.', [
    ['Office tower in the centre of a large city, let for 12 years to a bank, 25% debt.', 0, '', 'Income-driven, stable, recognised: core.'],
    ['Shopping centre 78% let; after renovation it could be rented for 20% more.', 1, '', 'Income and growth, moderate risk.'],
    ['Empty factory site to be turned into flats, with 70% debt.', 2, '', 'Almost the whole return comes from the rise in value.'],
    ['Fully occupied rental apartment building in a primary market.', 0, '', 'Apartments belong to the core property types.'],
    ['Hotel under conversion to a clinic, in an emerging country.', 2, '', 'Unusual type, vacancy, development and country risk.'],
    ['Senior housing with good occupancy, 45% debt.', 1, '', 'A more specialised type with moderate leverage: value-added.'],
  ], ['Core', 'Value-added', 'Opportunistic']);

  function vizAmort(root) {
    const f = frame(root, 'Where does the monthly payment go?', 'Loan of 200,000 with a fixed rate. Payments are equal every month; their composition changes.');
    const r = slider(f.ctr, { label: 'Yearly rate', min: 0.01, max: 0.12, step: 0.0025, value: 0.05, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Term', min: 10, max: 30, step: 1, value: 25, format: yr }, upd);
    const io = slider(f.ctr, { label: 'Interest-only years at the start', min: 0, max: 9, step: 1, value: 0, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Balloon at the end', min: 0, max: 200000, step: 10000, value: 0, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'After how many years do we look?', min: 1, max: 30, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const i = r.value / 12, N = (n.value - io.value) * 12, M = pmt(2e5, i, N, b.value), bal = y => { const k = y * 12; if (k <= io.value * 12) return 2e5; const q = Math.min(k - io.value * 12, N); return 2e5 * (1 + i) ** q - M * ((1 + i) ** q - 1) / i; }, tt = Math.min(t.value, n.value), X = linspace(0, n.value, 80), now = tt * 12 < io.value * 12 ? 2e5 * i : M, it = bal(tt) * i;
      draw(f.plot, { height: 210, x: { domain: [0, n.value], label: 'Years', format: n0 }, y: { domain: [0, 210000], label: 'Outstanding balance', format: n0 }, series: [{ type: 'area', data: X.map(y => [y, bal(y)]), base: 0, color: C1 }, { type: 'line', data: X.map(y => [y, bal(y)]), color: C1, width: 3 }, { type: 'points', data: [[tt, bal(tt)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Monthly payment${io.value ? ' after the interest-only period' : ''}: <b>${n2(M)}</b></span>${io.value ? `<span>until then: <b>${n2(2e5 * i)}</b></span>` : ''}<span>Balance after ${tt} years: <b>${n0(bal(tt))}</b></span>${tt < n.value ? `<span>Next payment: interest ${n0(it)}, principal ${n0(Math.max(now - it, 0))}</span>` : ''}`;
      explain(f.calc, [
        ['Monthly rate and number of payments:', T`i = \frac{${P(r.value, 2)}}{12} = ${P(i, 4)},\qquad n = ${N}`],
        ['Monthly payment:', b.value ? T`MP = \left(200\,000 - \frac{${F(b.value, 0)}}{(1 + i)^{${N}}}\right)\frac{i}{1 - (1+i)^{-${N}}} = ${F(M, 2)}` : T`MP = 200\,000\cdot\frac{i}{1 - (1+i)^{-${N}}} = ${F(M, 2)}`],
        ...(tt < n.value ? [['Interest part of the next payment:', T`${F(bal(tt), 0)}\cdot ${P(i, 4)} = ${F(it, 0)}`]] : []),
        ['At the beginning we pay mostly interest. A balloon or interest-only period makes the instalment lower and the final risk higher.', null],
      ]);
    }
    upd();
  }

  function vizValue(root) {
    const f = frame(root, 'Whose gain is the change of rates?', 'Loan of 200,000 at 6%, 25 years, after five years. Market value with the present mortgage rate, without prepayment.');
    const m = slider(f.ctr, { label: 'Market mortgage rate now', min: 0.02, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Cost of refinancing', min: 0, max: 10000, step: 500, value: 3000, format: n0 }, upd);
    function upd() {
      const i = 0.005, M = pmt(2e5, i, 300), B = pv(M, i, 240), V = pv(M, m.value / 12, 240), X = linspace(0.02, 0.1, 60), g = V - B - c.value;
      draw(f.plot, { height: 220, x: { domain: [0.02, 0.1], label: 'Market mortgage rate', format: p0 }, y: { domain: [120000, 260000], label: 'Value', format: n0 }, legend: [{ label: 'without prepayment right', color: C4 }, { label: 'if everyone refinanced rationally', color: C1 }], series: [{ type: 'hline', value: B, color: MUTED }, { type: 'line', data: X.map(x => [x, pv(M, x / 12, 240)]), color: C4, dash: true, width: 2.5 }, { type: 'line', data: X.map(x => [x, Math.min(pv(M, x / 12, 240), B + c.value)]), color: C1, width: 3 }, { type: 'points', data: [[m.value, V]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Balance: <b>${n0(B)}</b></span><span>Value of remaining payments: <b>${n0(V)}</b></span><span>${g > 0 ? `The debtor gains <b>${n0(g)}</b> by refinancing` : 'Refinancing is not worth it'}</span>`;
      explain(f.calc, [
        ['Monthly payment and balance:', T`MP = ${F(M, 2)},\qquad B_{60} = ${F(B, 0)}`],
        ['The same payments at the market rate:', T`${F(M, 2)}\cdot\frac{1 - (1 + ${P(m.value / 12, 3)})^{-240}}{${P(m.value / 12, 3)}} = ${F(V, 0)}`],
        ['Gain of the debtor:', T`${F(V, 0)} - ${F(B, 0)} - ${F(c.value, 0)} = ${F(g, 0)}`],
        ['The lender has sold a call option: its gain is limited when rates fall, its loss is not when they rise. For this it asks a higher rate.', null],
      ]);
    }
    upd();
  }

  function vizARM(root) {
    const f = frame(root, 'Adjustable-rate mortgage: payment shock', '200,000 for 25 years. Rate = index + 2%, reviewed yearly; the first year has a teaser rate of 3.5%.');
    const x = slider(f.ctr, { label: 'Index in 5 years', min: 0, max: 0.12, step: 0.005, value: 0.055, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Yearly cap on the rise of the rate', min: 0.005, max: 0.05, step: 0.005, value: 0.02, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Lifetime cap on the rate', min: 0.05, max: 0.15, step: 0.005, value: 0.09, format: p1 }, upd);
    function upd() {
      let B = 2e5, r = 0.035; const rows = [], pts = [];
      for (let y = 1; y <= 10; y++) { const ix = 0.03 + (x.value - 0.03) * Math.min((y - 1) / 5, 1), full = ix + 0.02; if (y > 1) r = Math.min(full, r + c.value, l.value); const n = (26 - y) * 12, M = pmt(B, r / 12, n); if (y <= 7) rows.push([y, p1(ix), p1(full), '<b>' + p1(r) + '</b>', n0(M)]); pts.push([y, M]); B = B * (1 + r / 12) ** 12 - M * ((1 + r / 12) ** 12 - 1) / (r / 12); }
      const fx = pmt(2e5, 0.05 / 12, 300);
      draw(f.plot, { height: 190, x: { domain: [1, 10], label: 'Year', format: n0 }, y: { domain: [0, Math.max(...pts.map(q => q[1]), fx) * 1.15], label: 'Monthly payment', format: n0 }, legend: [{ label: 'adjustable', color: C1 }, { label: 'fixed at 5%', color: C4 }], series: [{ type: 'hline', value: fx, color: C4 }, { type: 'line', data: pts, color: C1, width: 3 }] });
      f.plot.insertAdjacentHTML('beforeend', table(['Year', 'Index', 'Index + 2%', 'Rate paid', 'Monthly payment'], rows));
      f.out.innerHTML = `<span>First payment <b>${n0(pts[0][1])}</b>, in year 7 <b>${n0(pts[6][1])}</b>: <b>${h0(pts[6][1] / pts[0][1] - 1)}</b></span>`;
      explain(f.calc, [
        ['Rate for the second year:', T`\min(\text{index} + 2\%,\ 3.5\% + ${P(c.value, 1)},\ ${P(l.value, 1)}) = \text{${rows[1][3].replace(/<\/?b>/g, '').replace('%', '\\%')}}`],
        ['First payment:', T`200\,000\cdot\frac{0.035/12}{1 - (1 + 0.035/12)^{-300}} = ${F(pts[0][1], 0)}`],
        ['The lender gets rid of interest rate risk, but takes on more default risk: the debtor may not be able to pay the increased instalment. The two risks are two sides of the same coin.', null],
      ]);
    }
    upd();
  }

  function vizPSA(root) {
    const f = frame(root, 'Prepayment speed: the PSA benchmark', 'Pool of 30-year mortgages of 100 million at 6%. 100% PSA: CPR rises by 0.2 points a month up to 6% in month 30.');
    const s = slider(f.ctr, { label: 'Speed', min: 0, max: 5, step: 0.25, value: 1.5, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Month', min: 1, max: 360, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const cp = t => Math.min(1, s.value * Math.min(t, 30) * 0.002), run = k => { let B = 100; const o = [[0, 100]]; let w = 0; for (let t = 1; t <= 360; t++) { const M = pmt(B, 0.005, 361 - t), sch = M - B * 0.005, smm = 1 - (1 - Math.min(1, k * Math.min(t, 30) * 0.002)) ** (1 / 12), pre = (B - sch) * smm; w += t * (sch + pre); B = Math.max(B - sch - pre, 0); o.push([t, B]); } return { o, wal: w / 1200 }; };
      const A = run(s.value), Z = run(0), c = cp(m.value), smm = 1 - (1 - c) ** (1 / 12);
      draw(f.plot, { height: 220, x: { domain: [0, 360], label: 'Month', format: n0 }, y: { domain: [0, 105], label: 'Remaining pool (million)', format: n0 }, legend: [{ label: 'at this speed', color: C1 }, { label: 'no prepayment', color: C4 }], series: [{ type: 'line', data: Z.o, color: C4, dash: true, width: 2 }, { type: 'line', data: A.o, color: C1, width: 3 }, { type: 'points', data: [A.o[m.value]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>CPR in month ${m.value}: <b>${p2(c)}</b></span><span>Monthly: <b>${p2(smm)}</b></span><span>Average life: <b>${n1(A.wal)} years</b> (without prepayment ${n1(Z.wal)})</span>`;
      explain(f.calc, [
        ['Benchmark CPR in this month:', T`\min(${m.value},\ 30)\cdot 0.2\% = ${P(Math.min(m.value, 30) * 0.002, 1)}`],
        ['At this speed:', T`${F(s.value, 2)}\cdot ${P(Math.min(m.value, 30) * 0.002, 1)} = ${P(c, 2)}`],
        ['Monthly rate:', T`1 - (1 - ${F(c, 4)})^{1/12} = ${P(smm, 2)}`],
        ['When rates fall, speed rises (contraction: money comes back when we can invest it only cheaply). When they rise, it slows down (extension: we remain stuck in the low rate).', null],
      ]);
    }
    upd();
  }

  function vizRatios(root) {
    const f = frame(root, 'Would the bank finance this office building?', 'Property value 50 million, rate fixed, amortised over 25 years, balloon after 10 years. Typical limits: LTV at most 70%, interest coverage at least 1.3.');
    const l = slider(f.ctr, { label: 'Loan (million)', min: 10, max: 45, step: 0.5, value: 32, format: n1 }, upd);
    const o = slider(f.ctr, { label: 'Net operating income (million)', min: 1, max: 6, step: 0.1, value: 3, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0.02, max: 0.1, step: 0.0025, value: 0.055, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Fall in value of the property', min: 0, max: 0.5, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const V = 50 * (1 - v.value), ltv = l.value / V, ic = o.value / (l.value * r.value), A = pmt(l.value, r.value / 12, 300) * 12, ds = o.value / A, dy = o.value / l.value, ok = [ltv <= 0.7, ic >= 1.3, ds >= 1.2, dy >= 0.09], g = (x, y) => y ? '<b>✓</b>' : '<b>✗</b>';
      f.plot.innerHTML = table(['Ratio', 'Value', 'Limit', ''], [['Loan-to-value', p0(ltv), '≤ 70%', g(0, ok[0])], ['Interest coverage', n2(ic), '≥ 1.30', g(0, ok[1])], ['Debt service coverage', n2(ds), '≥ 1.20', g(0, ok[2])], ['Debt yield', p1(dy), '≥ 9%', g(0, ok[3])]]);
      const mx = Math.min(0.7 * V, o.value / (1.3 * r.value), o.value / 0.09, o.value / 1.2 / (pmt(1, r.value / 12, 300) * 12));
      f.out.innerHTML = `<span><b>${ok.every(x => x) ? 'Every condition is met' : ok.filter(x => !x).length + ' condition(s) violated'}</b></span><span>Largest loan meeting all of them: <b>${n1(mx)} million</b></span>`;
      explain(f.calc, [
        ['Loan-to-value:', T`\frac{${F(l.value, 1)}}{${F(V, 1)}} = ${P(ltv, 0)}`],
        ['Interest coverage:', T`\frac{${F(o.value, 1)}}{${F(l.value, 1)}\cdot ${P(r.value, 2)}} = ${F(ic, 2)}`],
        ['Debt service (with amortisation):', T`\frac{${F(o.value, 1)}}{${F(A, 2)}} = ${F(ds, 2)}`],
        ['Debt yield, independent of interest rate and appraisal:', T`\frac{${F(o.value, 1)}}{${F(l.value, 1)}} = ${P(dy, 1)}`],
        ['LTV shows what remains if the building has to be sold; coverage shows whether it must be sold at all.', null],
      ]);
    }
    upd();
  }

  function vizNeg(root) {
    const f = frame(root, 'Option ARM: when the debt grows', '200,000 at 7%, 30 years. The debtor chooses how much to pay each month; after five years or at 115% of the debt full amortisation begins.');
    const m = slider(f.ctr, { label: 'Chosen monthly payment', min: 600, max: 1500, step: 25, value: 850, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Yearly change of house prices', min: -0.1, max: 0.1, step: 0.005, value: -0.03, format: h1 }, upd);
    function upd() {
      const i = 0.07 / 12; let B = 2e5, k = 0; const D = [[0, 2e5]]; while (k < 60 && B < 230000) { B = B * (1 + i) - m.value; k++; D.push([k / 12, B]); } const full = pmt(B, i, 360 - k); for (let t = k + 1; t <= 96; t++) { B = B * (1 + i) - full; D.push([t / 12, B]); }
      const H = t => 225000 * (1 + h.value) ** t, X = linspace(0, 8, 50), hi = Math.max(...D.map(q => q[1]), H(0), H(8)) * 1.05, lo = Math.min(...D.map(q => q[1]), H(8)) * 0.9;
      draw(f.plot, { height: 220, x: { domain: [0, 8], label: 'Years', format: n0 }, y: { domain: [lo, hi], label: 'Euros', format: n0 }, legend: [{ label: 'debt', color: C2 }, { label: 'value of the house', color: C4 }], series: [{ type: 'line', data: X.map(t => [t, H(t)]), color: C4, width: 2.5 }, { type: 'line', data: D, color: C2, width: 3 }] });
      const Bk = D[k][1], ltv = Bk / H(k / 12);
      f.out.innerHTML = `<span>Monthly interest at first: <b>1,167</b></span><span>Debt at the switch (month ${k}): <b>${n0(Bk)}</b></span><span>New payment: <b>${n0(full)}</b> (${h0(full / m.value - 1)})</span><span>LTV then: <b>${p0(ltv)}</b></span>`;
      explain(f.calc, [
        ['Interest of the first month:', T`200\,000\cdot\frac{7\%}{12} = 1167`],
        [m.value < 1167 ? 'Unpaid interest is added to the debt: negative amortisation' : 'The payment covers interest, the debt does not grow:', T`1167 - ${m.value} = ${F(1166.67 - m.value, 0)}`],
        ['Payment after the switch:', T`${F(Bk, 0)}\cdot\frac{i}{1 - (1 + i)^{-${360 - k}}} = ${F(full, 0)}`],
        ['Rising debt, falling house price and jumping payment: this combination turned many subprime loans of 2005 and 2006 into defaults.', null],
      ]);
    }
    upd();
  }

  const vizMBS = root => caseLab(root, 'Residential or commercial pool?', 'Which one is the statement more typical of?', [
    ['The main question is when the debtors prepay.', 0, '', 'Repayment is insured, prepayment is free: RMBS.'],
    ['The borrower pays a penalty for early repayment.', 1, '', 'This is why prepayment risk is small with CMBS.'],
    ['One loan makes up 8% of the pool.', 1, '', 'Few large loans: concentrated default risk.'],
    ['The payments are guaranteed by a government-related institution.', 0, '', 'So investors do not have to worry about default.'],
    ['Analysts examine rental contracts and vacancy.', 1, '', 'The source of payment is the net operating income of the property.'],
    ['Loans end with a large balloon after ten years.', 1, '', 'Refinancing (balloon) risk.'],
    ['When interest rates fall, its price rises less than that of a similar bond.', 0, '', 'Negative convexity due to the sold prepayment option.'],
  ], ['Insured RMBS', 'CMBS']);

  function vizREIT(root) {
    const f = frame(root, 'How does a mortgage REIT earn?', 'It borrows short, buys mortgage bonds. Equity 100.');
    const y = slider(f.ctr, { label: 'Yield of mortgages', min: 0.02, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Short-term funding rate', min: 0, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Assets / equity', min: 1, max: 10, step: 0.5, value: 7, format: v => n1(v) + '×' }, upd);
    const d = slider(f.ctr, { label: 'Price change of mortgages', min: -0.1, max: 0.05, step: 0.005, value: 0, format: h1 }, upd);
    function upd() {
      const i = l.value * y.value, k = (l.value - 1) * c.value, p = l.value * d.value, R = i - k + p;
      f.plot.innerHTML = bars([['Interest received', i, C3], ['Interest paid', -k, C2], ['Price change', p, C5], ['Return on equity', R, C1]].map(([t, v, q]) => ({ label: t, off: v < 0 ? Math.max(0, 50 + v * 50) : 50, w: Math.min(50, Math.abs(v) * 50), color: q, text: h1(v) })));
      f.out.innerHTML = `<span>Current income: <b>${p1(i - k)}</b></span><span>Return with price change: <b>${h1(R)}</b></span><span>A price fall of <b>${p1(1 / l.value)}</b> wipes out equity</span>`;
      explain(f.calc, [
        ['Interest received and paid:', T`${F(l.value, 1)}\cdot ${P(y.value, 2)} - ${F(l.value - 1, 1)}\cdot ${P(c.value, 2)} = ${P(i - k, 1)}`],
        ['Price change on the whole portfolio:', T`${F(l.value, 1)}\cdot(${P(d.value, 1)}) = ${P(p, 1)}`],
        ['High leverage explains why mortgage REITs, although they hold bonds, historically fluctuated like shares and lost almost 70% from peak to trough.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1ra/mortgages', level: 'C1',
    kicker: 'CAIA Level I · Real Assets',
    title: 'Real Estate Assets and Debt',
    lead: 'Real estate can be a bond (a tower let for twenty years) and a share (an empty one next to it). We sort the types and styles, then look at the debt side: monthly instalments, the debtor’s right to prepay, bank ratios, mortgage-backed securities and REITs.',
    tex: T`MP = MB\cdot\frac{\htmlClass{c-beta}{i}}{1 - (1 + \htmlClass{c-beta}{i})^{-\htmlClass{c-prem}{n}}}`,
    legend: [['c-beta', 'monthly rate'], ['c-prem', 'number of payments']],
    story: [
      ['mt-style', '<rect x="12" y="24" width="22" height="34" fill="none" stroke="currentColor" stroke-width="4"/><rect x="46" y="8" width="24" height="50" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M82 58 V34 H108 V58 M82 34 L95 20 L108 34" fill="none" stroke="currentColor" stroke-width="4"/>', 'Types and styles', 'Core to opportunistic'],
      ['mt-loan', '<path d="M8 14 H112 M8 14 C60 16 96 30 112 56" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 56 H112" stroke="var(--hero-accent)" stroke-width="5"/>', 'Residential mortgages', 'Instalment, prepayment, ARM'],
      ['mt-comm', '<rect x="30" y="8" width="60" height="50" fill="none" stroke="currentColor" stroke-width="4"/><path d="M42 20 H52 M66 20 H78 M42 32 H52 M66 32 H78 M54 58 V44 H66 V58" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Commercial mortgages', 'Covenants and ratios'],
      ['mt-mbs', '<path d="M10 12 H36 M10 28 H36 M10 44 H36" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="30" r="13" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M80 30 H110 M100 20 L112 30 L100 40" fill="none" stroke="currentColor" stroke-width="4"/>', 'MBS and REITs', 'Prepayment speed, leverage'],
    ],
    secs: [
      ['mt-theory', 'Theory', 'Theory: one building, two investments', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Mortgage</b><p>Loan secured by real estate.</p></div>
<div><b>Amortisation</b><p>Reduction of principal through instalments.</p></div>
<div><b>Prepayment option</b><p>The debtor’s right to repay earlier.</p></div>
<div><b>ARM</b><p>Adjustable-rate mortgage.</p></div>
<div><b>LTV</b><p>Loan divided by the value of the property.</p></div>
<div><b>CPR</b><p>Share of principal prepaid, yearly rate.</p></div>
<div><b>MBS</b><p>Security backed by a pool of mortgages.</p></div>
<div><b>REIT</b><p>Real estate company free of corporate tax if it distributes its income.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Before the Great Depression, American home loans typically lasted five to ten years and ended with one large repayment. When in the 1930s nobody refinanced them, masses lost their homes. The state then introduced the long, fixed-rate, fully amortising loan with insurance: today’s “ordinary” mortgage is a <i>product of a crisis</i>. In 1970 the first pass-through security followed, guaranteed by a state agency. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Imagine two identical office buildings next to each other. One is let to a strong company for 20 years: it pays the same amount every month, like a bond. The other is empty: its value depends on whether tenants are found, like a share. <b>What matters in real estate is not the bricks but the contracts: who pays, for how long, and who can walk away.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The instalment formula assumes a constant rate.</b> With adjustable rates it has to be recalculated at every review.</p>
<p><b>2. Debtors prepay rationally.</b> In reality, moves, divorces and inattention also count.</p>
<p><b>3. Appraised value can be obtained in a forced sale, too.</b> In a crisis LTV is worse than on paper.</p>
<p><b>4. Defaults in a pool are largely independent.</b> House prices in 2007 fell everywhere at once.</p>
</div>`],
      ['mt-style', 'Types, styles', 'Real estate assets and styles', T`
<p>Five dichotomies: equity or debt · domestic or international · residential or commercial · private or public · primary, secondary or tertiary market (by size and recognition of the city).</p>
<table class="t"><tr><th>For</th><th>Against</th></tr>
<tr><td>absolute returns; protection from unexpected inflation; diversification; current income; possible tax advantages</td><td>heterogeneity (every property is different); lumpiness (it cannot be bought in small pieces); illiquidity</td></tr></table>
<viz style>
<table class="t"><tr><th>Style</th><th>Source of return</th><th>Volatility</th><th>Leverage</th><th>Behaves like</th></tr>
<tr><td>Core</td><td>mainly rent</td><td>low</td><td>low</td><td>bond</td></tr>
<tr><td>Value-added</td><td>rent and growth</td><td>medium</td><td>medium</td><td>in between</td></tr>
<tr><td>Opportunistic</td><td>rise in value, 3–5 years</td><td>high</td><td>high</td><td>share</td></tr></table>
<p><b>Eight attributes for classification:</b> property type, life cycle, occupancy, concentration and nearness of rollover, leverage, market recognition, and structure and control. <b>What is it good for?</b> Performance measurement (suitable benchmark), monitoring style drift, and diversification among styles. In a <b>style box</b> the style is on one axis, and e.g. market size on the other.</p>
<p>Investing abroad improves diversification, mainly for investors from small countries, but with obstacles: lack of local knowledge and contacts, cost of due diligence, liquidity, political risk, currency, taxes and law.</p>`],
      ['mt-loan', 'Residential', 'Residential mortgages', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Monthly payment</span>$$MP = MB\cdot\frac{i}{1 - (1+i)^{-n}}$$</div><div class="fcard"><span class="flabel">Loan-to-value</span>$$LTV = \frac{\text{loan}}{\text{value of the property}}$$</div></div>
<viz amort>
<h3>The debtor’s option</h3>
<viz value>
<p>Prepayment is a <b>call option</b> on the loan (in other words, a put on mortgage rates). The debtor is long, the lender short. If volatility of interest rates grows, the option is worth more, and the mortgage less.</p>
<h3>Adjustable rates</h3>
<viz arm>
<p>Rate = <b>index + margin</b>, often with a low <b>teaser rate</b> at the start and with <b>caps</b>. For the lender it behaves like a series of short deposits, so its value hardly fluctuates.</p>
<viz neg>
<h3>Default</h3>
<p><b>Prime</b> debtors are creditworthy, <b>subprime</b> ones less so and their loans are typically uninsured. Two usual limits: housing costs / gross income at most 28% (<i>front-end</i>), all debts / gross income at most 36% (<i>back-end</i>).</p>`],
      ['mt-comm', 'Commercial', 'Commercial mortgages', T`
<viz ratios>
<table class="t"><tr><th></th><th>Residential</th><th>Commercial</th></tr>
<tr><td>Who pays?</td><td>household from its income</td><td>company from rental income</td></tr>
<tr><td>Main risk</td><td>prepayment, interest rate</td><td>default</td></tr>
<tr><td>Standardisation</td><td>high</td><td>low</td></tr>
<tr><td>End of term</td><td>fully amortised</td><td>balloon, to be refinanced</td></tr>
<tr><td>Prepayment</td><td>usually free</td><td>restricted, penalty</td></tr></table>
<p><b>Covenants:</b> maintenance of the building, limits on further debt, seniority, part of the rent goes to a reserve account, minimum coverage. <b>Recourse:</b> can the lender turn to the borrower’s other assets as well? <b>Cross-collateral:</b> the collateral of one loan also secures the other, so the borrower cannot abandon only the bad building.</p>
<p>Defaults are strongly cyclical: loans granted at the top of a boom, with loose conditions, are the worst. Development loans are drawn in phases, as construction proceeds, and are riskier.</p>`],
      ['mt-mbs', 'MBS, REIT', 'Mortgage-backed securities and REITs', T`
<deal pool>
<p>A <b>pass-through</b> distributes payments proportionally, whereas a <b>collateralised mortgage obligation</b> divides them into tranches with different risks (see the chapter on structuring).</p>
<viz psa>
<p>Prepayment is moved by <b>systematic</b> factors (interest rates, activity of the housing market, season) and <b>idiosyncratic</b> ones (moving, divorce, bonus). A pool that has already experienced one refinancing wave reacts more weakly to the next one (<i>burnout</i>): whoever wanted to go has gone.</p>
<viz mbs>
<h3>REITs</h3>
<p><b>Equity REITs</b> own buildings, <b>mortgage REITs</b> own loans, hybrid ones both. Advantages: liquidity, professional management with a board, no double taxation. Conditions in the United States: at least 75% of income from real estate, distribution of at least 90% of taxable income. Disadvantages: management fees, no say, and volatility of the share market.</p>
<viz reit>
<p>More: <a href="#/cfa1fi/mbs">Mortgage-Backed Securities</a> at CFA Level I, with waterfalls and tranches.</p>`],
      ['mt-prac', 'In practice', 'How is it done in practice? Refinancing an office building', T`
<ol class="steps">
<li><b>Situation</b><span class="who">owner</span><p>Building worth 60 million; the balloon of 38 million falls due in nine months.</p></li>
<li><b>Request</b><span class="who">broker</span><p>Data book for eight lenders: list of tenants, expiry dates, last three years of income.</p></li>
<li><b>Income</b><span class="who">bank analyst</span><p>Net operating income 3.9 million, but one tenant with 0.6 million leaves next year: the bank counts with 3.4.</p></li>
<li><b>Limits</b><p>LTV 65%: 39 million. Debt yield of 9%: 37.8 million. Coverage of 1.3 at 6%: 43.6 million. The smallest decides: 37.8.</p></li>
<li><b>Gap</b><p>0.2 million plus costs: the owner has to add equity.</p></li>
<li><b>Contract</b><span class="who">lawyers</span><p>Ten years, no recourse except for fraud, reserve account for the vacant floor.</p></li>
<li><b>Securitisation</b><span class="who">investment bank</span><p>The loan goes with 45 others into a pool; CMBS tranches are sold.</p></li>
<li><b>Monitoring</b><span class="who">servicer</span><p>If coverage falls below 1.15, rents go directly to an account controlled by the lender.</p></li>
</ol>`],
    ],
    deals: {
      pool: { w: 740, h: 250, aria: 'Mortgage securitisation', nodes: { H: { x: 100, y: 60, label: 'Home owners', sub: 'thousands of loans', kind: 'mkt', w: 150 }, B: { x: 370, y: 60, label: 'Lender, then pool', sub: 'pass-through', kind: 'me', w: 160 }, I: { x: 640, y: 60, label: 'Investors', sub: 'RMBS', kind: 'bank', w: 140 }, G: { x: 370, y: 180, label: 'Guarantor', sub: 'against default', kind: 'mkt', w: 150 } }, edges: [{ from: 'H', to: 'B', label: 'instalments', color: 'c3' }, { from: 'B', to: 'I', label: 'pro rata', color: 'c1' }, { from: 'G', to: 'B', label: 'guarantee', color: 'c4' }], caption: 'The guarantee removes default risk, but not prepayment risk: early repayments also go straight through to investors.' },
    },
    viz: { style: vizStyle, amort: vizAmort, value: vizValue, arm: vizARM, neg: vizNeg, ratios: vizRatios, psa: vizPSA, mbs: vizMBS, reit: vizREIT },
    qa: [
      ['Compare the three real estate styles, and name what style analysis is used for.', 'Core: mostly income, low volatility and leverage, fully let and recognised properties. Value-added: income and appreciation, moderate risk. Opportunistic: mainly appreciation, high leverage, development or repositioning. The analysis helps to select a benchmark for performance measurement, to detect style drift, and to diversify among styles.', ['income vs growth', 'leverage', 'three purposes']],
      ['Why is a fixed-rate residential mortgage a callable bond from the point of view of the investor?', 'The debtor may repay the balance at par at any time, which is a call option on the debt. When rates fall, the option is exercised, the investor gets back their money early and can reinvest it only at a lower rate. When rates rise, prepayments slow down. The investor is short an option, and is compensated with a higher rate.', ['call at par', 'reinvestment', 'short option']],
      ['How does an adjustable-rate mortgage divide risk between lender and debtor?', 'Interest rate risk passes to the debtor: the rate follows an index plus a margin, so the value of the loan stays near par. In exchange, the lender bears more default risk, since a rise in rates or the end of a teaser period may raise payments beyond the ability of the debtor. Caps return part of the interest rate risk to the lender.', ['index + margin', 'payment shock', 'caps']],
      ['Which risks dominate insured RMBS and CMBS, and why?', 'In insured RMBS default is covered by a guarantee, but home owners can prepay freely, so prepayment and interest rate risk dominate. Commercial loans have prepayment penalties and shorter terms, but are not insured, are few and heterogeneous, and end with a balloon, so CMBS mainly carry default and concentration risk.', ['guarantee', 'free prepayment', 'penalty', 'balloon']],
      ['Which ratios are examined for a commercial mortgage, and what does each show?', 'Loan-to-value shows the reserve in the value of the property in the event of sale. Interest coverage (net operating income over interest) shows whether income covers interest; the debt service or fixed charges ratio also includes principal repayment and other fixed payments. Debt yield compares income with the loan, independently of appraisals and interest rates.', ['LTV', 'interest coverage', 'debt service', 'debt yield']],
    ],
    probs: [
      ['Monthly payment', 'Loan of 180,000, 20 years, 4.8% a year. Monthly payment, and principal part of the first one?', [
        ['Data', T`$$i = 0.4\%,\quad n = 240$$`],
        ['Payment', T`$$180\,000\cdot\frac{0.004}{1 - 1.004^{-240}} = 1168.12$$`],
        ['First month', T`$$180\,000\cdot 0.4\% = 720,\qquad 1168.12 - 720 = 448.12$$`]]],
      ['Interest-only', 'The same loan as a 5/15 interest-only mortgage. Payment in the first 5 years, then?', [
        ['First 5 years', T`$$180\,000\cdot 0.004 = 720$$`],
        ['Then, 180 months', T`$$180\,000\cdot\frac{0.004}{1 - 1.004^{-180}} = 1404.75$$`],
        ['Jump', T`$$1404.75/720 - 1 = 95\%$$`]]],
      ['PSA', 'A pool is in its 12th month and its CPR is 3.6%. What is its PSA speed? What CPR belongs to the same speed in month 50?', [
        ['Benchmark', T`$$12\cdot 0.2\% = 2.4\%$$`],
        ['Speed', T`$$3.6/2.4 = 150\%$$`],
        ['Month 50', T`$$1.5\cdot 6\% = 9\%$$`]]],
      ['Commercial loan', 'Value 80 million, net operating income 5.2 million, rate 6%. The bank requires LTV of at most 70%, interest coverage of at least 1.5. Largest loan?', [
        ['LTV', T`$$0.70\cdot 80 = 56$$`],
        ['Coverage', T`$$\frac{5.2}{1.5\cdot 0.06} = 57.8$$`],
        ['Decision', 'The stricter one: 56 million. If the rate rose to 7%, coverage would allow only 49.5 million.']]],
      ['Value of a mortgage', 'Remaining 180 monthly payments of 1,000. The contractual rate is 6%, the market rate 4.2%. Balance and market value? Is it worth refinancing for 5,000?', [
        ['Balance', T`$$1000\cdot\frac{1 - 1.005^{-180}}{0.005} = 118\,504$$`],
        ['Market value', T`$$1000\cdot\frac{1 - 1.0035^{-180}}{0.0035} = 133\,378$$`],
        ['Gain', T`$$133\,378 - 118\,504 - 5\,000 = 9\,874 \gt 0$$`]]],
    ],
    mcq: [
      ['Which one is most characteristic of core real estate?', ['a large part of return comes from income', 'high leverage', 'development risk', 'high vacancy'], 0, 'Fully let buildings in good locations bring reliable rent. Opportunistic projects live from increases in value.'],
      ['“Lumpiness” of real estate means that:', ['it cannot be easily traded in the desired size', 'its rent is paid irregularly', 'every building is different', 'it has no market price'], 0, 'Buildings are large and indivisible, so one often holds too much or too little.'],
      ['With a fixed-rate, fully amortising mortgage, as time passes, the interest part of the payment:', ['falls', 'rises', 'stays the same', 'is zero from the middle of the term'], 0, 'The debt decreases, and with it the interest. As the instalment is constant, repayment increases accordingly.'],
      ['Loan 120,000 at 6%, 10/15 interest-only. Monthly payment in the first year:', ['600', '720', '1,013', '773'], 0, '120,000 · 0.5%.'],
      ['Which is negative amortisation?', ['the payment is lower than the interest, so the debt grows', 'the payment is higher than the interest', 'the rate becomes negative', 'the whole principal is prepaid'], 0, 'The unpaid interest is added to the loan. Some option mortgages permitted this before 2008.'],
      ['When mortgage rates fall, investors in an insured pool:', ['get back principal earlier and reinvest it at lower rates', 'get back principal later', 'suffer more defaults', 'gain more than with a noncallable bond'], 0, 'Homeowners refinance. The return falls exactly when one would like to have kept the high interest.'],
      ['CPR of a pool in month 10 is 3%. PSA speed:', ['150%', '50%', '100%', '300%'], 0, 'Benchmark: 2%.'],
      ['200% PSA in month 60 means a CPR of:', ['12%', '6%', '24%', '2%'], 0, '100% PSA reaches 6% from month 30 on. Twice that is 12%.'],
      ['Net operating income 2.4 million, loan 25 million, rate 6%. Interest coverage:', ['1.60', '0.63', '1.04', '9.6'], 0, '2.4 / 1.5.'],
      ['In a cross-collateral provision:', ['the collateral of one loan also secures another', 'the lender waives recourse', 'two lenders share one loan', 'the borrower’s shares are the collateral'], 0, 'Several buildings are liable jointly. This strengthens the position of the lender if one of them fails.'],
      ['Compared with insured RMBS, CMBS typically carry:', ['less prepayment risk and more default risk', 'more prepayment risk and less default risk', 'less of both', 'more of both'], 0, 'Commercial loans contain prepayment penalties, but there is no state guarantee. For insured residential mortgages it is the reverse.'],
      ['Historically, returns of mortgage REITs resembled mostly:', ['shares, because of leverage', 'treasury bills', 'investment-grade bonds with short maturity', 'gold'], 0, 'They finance bonds with a multiple of borrowed money and are traded on the exchange. Both make the return resemble shares.'],
    ],
    sum: {
      formulas: [['monthly payment', T`$MP = MB\cdot\frac{i}{1 - (1+i)^{-n}}$`, ''], ['loan-to-value', T`$LTV = \text{loan}/\text{value}$`, ''], ['interest coverage', 'net operating income / interest', 'usually at least 1.2–1.3'], ['debt yield', 'net operating income / loan', ''], ['100% PSA', T`$CPR = 0.2\%\cdot\min(t, 30)$`, 't: month'], ['monthly prepayment', T`$1 - (1 - CPR)^{1/12}$`, '']],
      mistakes: [['Insured mortgage = no risk.', 'Prepayment remains.'], ['ARM = less risk.', 'Interest rate risk is exchanged for default risk.'], ['Low LTV is enough.', 'Without income the loan still defaults.'], ['Mortgage REIT = bond.', 'With leverage of 5–8 it is not.']],
      terms: [['balloon payment', 'large final repayment'], ['teaser rate', 'temporarily low initial rate'], ['recourse', 'right to the borrower’s other assets'], ['style drift', 'gradual departure from the declared style'], ['burnout', 'weakening reaction to low rates'], ['extension, contraction risk', 'later or earlier repayment at the wrong time'], ["NOI", "net operating income"]],
      goals: [['Categories, styles', '<a href="#mt-style">Part 1</a>, T1'], ['Residential mortgages', '<a href="#mt-loan">Part 2</a>, T2–T3, P1–P2, P5'], ['Commercial mortgages', '<a href="#mt-comm">Part 3</a>, T5, P4'], ['MBS, REITs', '<a href="#mt-mbs">Part 4</a>, T4, P3']],
      note: 'Core reading of CAIA Level I. Previous: <a href="#/caia1ra/other">Other Real Assets</a>. Next: <a href="#/caia1ra/property">Real Estate Equity</a>.',
    },
    defs: { MP: ['Monthly payment', ''], MB: ['Mortgage balance', 'Amount borrowed.'], i: ['Monthly interest rate', 'Yearly rate divided by 12.'], n: ['Number of monthly payments', ''], LTV: ['Loan-to-value', ''], CPR: ['Conditional prepayment rate', 'Yearly rate.'], t: ['Age of the pool in months', ''], B: ['Balance after 60 months', ''] },
    symbols: [['MP', 'MP'], ['MB', 'MB'], ['i', 'i'], ['n', 'n'], ['LTV', 'LTV'], ['CPR', 'CPR'], ['t', 't'], ['B_{60}', 'B']],
    terms: [['tranches', 'Slices of a pool with different priority and risk.'], ['Covenants', 'covenants', 'Conditions undertaken by the borrower.'], ['pass-through', 'Security passing on the cash flow of the pool proportionally.'], ['net operating income', 'Net operating income', 'Rent minus operating expenses, before financing.'], ['Negative convexity', 'negative convexity', 'Price rises less when rates fall than it falls when they rise.'], ['servicer', 'Company collecting and managing loan payments.']],
  });
})();
