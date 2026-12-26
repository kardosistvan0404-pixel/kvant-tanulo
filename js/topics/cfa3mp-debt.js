/* CFA Level III pathway · Private Markets · Private Debt
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h2 = sp(p2), g2 = sp(n2), x1 = v => n1(v) + '×', x2 = v => n2(v) + '×', bp = v => n0(v) + ' bp', mln = v => n0(v) + ' million';
  const pv = (c, y, n) => { let s = 0; for (let t = 1; t <= n; t++) s += c / (1 + y) ** t; return s + 100 / (1 + y) ** n; };

  const vizWhich = root => caseLab(root, 'Which instrument fits?', '', [
    ['Start-up with revenue but losses; it received equity from a venture fund a few months ago, and wants 18 more months.', 0, '', 'The loan is repaid from the next round or revenue; the warrant compensates for risk.', ['Venture debt', 'High-yield bond', 'Leveraged loan']],
    ['Senior, secured, floating rate, callable at par soon; most of it ends up in CLOs.', 2, '', '', ['Mezzanine debt', 'High-yield bond', 'Leveraged loan']],
    ['Long, subordinated, partly payment in kind, with warrants.', 0, '', '', ['Mezzanine debt', 'Unitranche debt', 'Asset-based loan']],
    ['One loan, one interest rate, one contract; lenders agree the order among themselves.', 1, '', '', ['Mezzanine debt', 'Unitranche debt', 'Leveraged loan']],
    ['Fixed coupon; early call only after a protected period, at a premium.', 1, '', '', ['Leveraged loan', 'High-yield bond', 'Venture debt']],
    ['Software company with stable subscriptions repays from monthly revenue.', 2, '', '', ['Mezzanine debt', 'Construction loan', 'Recurring revenue financing']],
    ['Credit line limited to 85% of receivables and 50% of inventory.', 0, '', 'The basis is collateral, not cash flow.', ['Asset-based loan', 'Unitranche debt', 'Convertible debt']],
  ], ['', '', '']);

  function vizLl(root) {
    const f = frame(root, 'Leveraged loan against a fixed-rate bond', 'Both issued at par at a reference rate of 3.5%, with a spread of 4%. Half-yearly payments.');
    const m = slider(f.ctr, { label: 'Reference rate now', min: 0, max: 0.08, step: 0.0025, value: 0.05, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Discount margin now', min: 0.01, max: 0.12, step: 0.0025, value: 0.05, format: p2 }, upd);
    const y = slider(f.ctr, { label: 'Years remaining', min: 1, max: 8, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const n = 2 * y.value, r = (m.value + d.value) / 2, c = (m.value + 0.04) * 50, L = pv(c, r, n), B = pv(3.75, r, n), X = linspace(0, 0.08, 60);
      draw(f.plot, { height: 210, x: { domain: [0, 0.08], label: 'Reference rate', format: p0 }, y: { domain: [Math.min(pv(3.75, (0.08 + d.value) / 2, n), 95) - 2, Math.max(pv(3.75, d.value / 2, n), 105) + 2], label: 'Price', format: n0 }, legend: [{ label: 'floating-rate loan', color: C1 }, { label: 'fixed-rate bond', color: C4 }], series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: X.map(x => [x, pv((x + 0.04) * 50, (x + d.value) / 2, n)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, pv(3.75, (x + d.value) / 2, n)]), color: C4, width: 3 }, { type: 'points', data: [[m.value, L]], color: C1, r: 6 }, { type: 'points', data: [[m.value, B]], color: C4, r: 6 }] });
      f.out.innerHTML = `<span>Loan: <b>${n2(L)}</b></span><span>Fixed-rate bond: <b>${n2(B)}</b></span>`;
      explain(f.calc, [
        ['Coupon of the loan in a half-year:', T`\frac{${P(m.value, 2)} + 4\%}{2} = ${F(c, 3)}\%`],
        ['Discount rate in a half-year:', T`\frac{${P(m.value, 2)} + ${P(d.value, 2)}}{2} = ${P(r, 3)}`],
        ['Price:', T`\sum_{t=1}^{${n}}\frac{${F(c, 3)}}{${F(1 + r, 5)}^t} + \frac{100}{${F(1 + r, 5)}^{${n}}} = ${F(L, 2)}`],
        ['The reference rate appears in the coupon as well as in the discount rate, so it hardly moves the price. The spread appears only in the discount rate: that is the remaining risk.', null],
      ]);
    }
    upd();
  }

  function vizCall(root) {
    const f = frame(root, 'Callable high-yield bond: will the issuer call it?', '5-year bond with a coupon of 8%, priced now to yield 8%. In a year the yield is higher or lower with equal probability.');
    const v = slider(f.ctr, { label: 'Yield volatility', min: 0, max: 0.35, step: 0.01, value: 0.15, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Call price', min: 100, max: 108, step: 0.5, value: 102, format: n1 }, upd);
    function upd() {
      const u = 0.08 * Math.exp(v.value), d = 0.08 * Math.exp(-v.value), U = pv(8, u, 4), D = pv(8, d, 4), Uc = Math.min(U, k.value), Dc = Math.min(D, k.value), s = ((U + D) / 2 + 8) / 1.08, c = ((Uc + Dc) / 2 + 8) / 1.08;
      f.plot.innerHTML = table(['In one year', 'Yield', 'Straight bond', 'Callable bond', 'Call?'], [['Yields rise', p2(u), n2(U), n2(Uc), U > k.value ? 'yes' : 'no'], ['Yields fall', p2(d), n2(D), n2(Dc), D > k.value ? 'yes' : 'no'], ['Today', '8.00%', n2(s), n2(c), '–']], [2]);
      f.out.innerHTML = `<span>Value of the call: <b>${n2(s - c)}</b></span>`;
      explain(f.calc, [
        ['Prices in a year, with four years left:', T`${F(U, 2)}\ \text{or}\ ${F(D, 2)}`],
        ['Callable: the issuer chooses the lower of the price and the call price:', T`\min(${F(D, 2)};\ ${F(k.value, 1)}) = ${F(Dc, 2)}`],
        ['Today:', T`\frac{0.5\cdot(${F(Uc, 2)} + ${F(Dc, 2)}) + 8}{1.08} = ${F(c, 2)}`],
        ['Callable = straight − call. More volatility makes the call more valuable, and the callable bond cheaper. Price gains are capped: negative convexity.', null],
      ]);
    }
    upd();
  }

  function vizConv(root) {
    const f = frame(root, 'Convertible bond: debt below, equity above', 'Face value 1,000; the share is worth 40 at issue.');
    const c = slider(f.ctr, { label: 'Conversion price', min: 42, max: 80, step: 1, value: 50, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Share price at maturity', min: 0, max: 120, step: 1, value: 72, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Coupon saved for the issuer', min: 0, max: 0.06, step: 0.005, value: 0.03, format: v => p1(v) + ' a year' }, upd);
    function upd() {
      const R = 1000 / c.value, cv = R * s.value, X = linspace(0, 120, 100), y = Math.max(1000, cv);
      draw(f.plot, { height: 210, x: { domain: [0, 120], label: 'Share price at maturity', format: n0 }, y: { domain: [0, 120 * R * 1.05], label: 'Payoff', format: n0 }, series: [{ type: 'vline', value: c.value, color: MUTED }, { type: 'line', data: X.map(x => [x, R * x]), color: C4, width: 1.5, dash: '5 4' }, { type: 'line', data: X.map(x => [x, Math.max(1000, R * x)]), color: C1, width: 3 }, { type: 'points', data: [[s.value, y]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Payoff: <b>${n0(y)}</b> (${cv > 1000 ? 'conversion' : 'repayment'})</span><span>Cost of the option for owners: <b>${n0(Math.max(0, cv - 1000))}</b></span><span>Coupons saved in 5 years: <b>${n0(1000 * q.value * 5)}</b></span>`;
      explain(f.calc, [
        ['Conversion ratio:', T`\frac{1{,}000}{${c.value}} = ${F(R, 2)}\ \text{shares}`],
        ['Conversion value:', T`${F(R, 2)}\cdot ${s.value} = ${F(cv, 0)}`],
        ['Payoff:', T`\max(1{,}000;\ ${F(cv, 0)}) = ${F(y, 0)}`],
        ['The issuer pays a lower coupon today, for possible dilution tomorrow. The company has to survive: if it fails, the lender gets the recovery, not 1,000.', null],
      ]);
    }
    upd();
  }

  function vizPik(root) {
    const f = frame(root, 'Payment in kind: interest which grows', 'Mezzanine loan of 50 million, 12% interest in all, 6 years.');
    const k = slider(f.ctr, { label: 'Of the 12%, paid in kind', min: 0, max: 0.12, step: 0.01, value: 0.05, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Value of the warrants at the end', min: 0, max: 40, step: 1, value: 10, format: mln }, upd);
    function upd() {
      const c = 0.12 - k.value, B = [50]; for (let t = 0; t < 6; t++) B.push(B[t] * (1 + k.value));
      const cf = B.map((b, t) => t ? B[t - 1] * c + (t === 6 ? B[6] + w.value : 0) : -50); let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const r = (lo + hi) / 2; cf.reduce((a, x, t) => a + x / (1 + r) ** t, 0) > 0 ? lo = r : hi = r; }
      f.plot.innerHTML = table(['Year', 'Debt at end', 'Cash interest', 'Interest in kind'], B.slice(1).map((b, i) => [String(i + 1), n1(b), n2(B[i] * c), n2(B[i] * k.value)]), [5]);
      f.out.innerHTML = `<span>Debt at the end: <b>${n1(B[6])} million</b></span><span>Lender’s return: <b>${p1(lo)}</b> (12% + ${p1(lo - 0.12)} from warrants)</span>`;
      explain(f.calc, [
        ['Debt after six years:', T`50\cdot ${F(1 + k.value, 2)}^6 = ${F(B[6], 1)}`],
        ['Cash interest in the first year:', T`50\cdot ${P(c, 0)} = ${F(50 * c, 2)}`],
        ['Payment in kind saves cash for the borrower, but the lender’s claim grows precisely when the borrower cannot pay. Rising payment in kind in a portfolio is a warning sign.', null],
      ]);
    }
    upd();
  }

  function vizUni(root) {
    const f = frame(root, 'Unitranche: one rate outside, two inside', 'Loan of 200 million. The borrower sees only the blended rate.');
    const y = slider(f.ctr, { label: 'Blended rate', min: 0.07, max: 0.14, step: 0.0025, value: 0.1, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'First-out part', min: 0.3, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'First-out rate', min: 0.05, max: 0.1, step: 0.0025, value: 0.08, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Recovered in default', min: 0, max: 200, step: 5, value: 150, format: mln }, upd);
    function upd() {
      const l = (y.value - s.value * a.value) / (1 - s.value), A = 200 * s.value, B = 200 - A, ra = Math.min(A, v.value), rb = Math.max(0, v.value - A);
      f.plot.innerHTML = table(['', 'Amount', 'Rate', 'Recovery', 'Recovery, %'], [['First-out', n0(A), p2(a.value), n0(ra), p0(ra / A)], ['Last-out', n0(B), p2(l), n0(rb), p0(rb / B)], ['Unitranche together', '200', p2(y.value), n0(v.value), p0(v.value / 200)]], [2]);
      f.out.innerHTML = `<span>Last-out rate: <b>${p2(l)}</b></span><span>If treated equally, both recover <b>${p0(v.value / 200)}</b></span>`;
      explain(f.calc, [
        ['The rates have to average to the blended one:', T`${F(s.value, 2)}\cdot ${P(a.value, 2)} + ${F(1 - s.value, 2)}\cdot r_L = ${P(y.value, 2)}`],
        ['Hence:', T`r_L = \frac{${P(y.value, 2)} - ${P(s.value * a.value, 2)}}{${F(1 - s.value, 2)}} = ${P(l, 2)}`],
        ['The agreement among lenders decides the order; the borrower does not even need to know about it.', null],
      ]);
    }
    upd();
  }

  function vizWater(root) {
    const f = frame(root, 'Who gets how much when the company fails?', 'First-lien loan 300, second-lien loan 80, high-yield bond 120, mezzanine 60 (million).');
    const v = slider(f.ctr, { label: 'Value of the company', min: 0, max: 700, step: 10, value: 450, format: mln }, upd);
    const c = slider(f.ctr, { label: 'Costs of the proceedings', min: 0, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    const L = [['First lien', 300, C1], ['Second lien', 80, C4], ['High-yield bond', 120, C5], ['Mezzanine', 60, C2]];
    function upd() {
      let r = v.value * (1 - c.value); const N = r, R = L.map(([l, a, col]) => { const g = Math.min(a, r); r -= g; return [l, a, g, col]; });
      f.plot.innerHTML = bars([...R.map(([l, a, g, col]) => ({ label: `${l}: ${n0(g)} of ${a}`, off: 0, w: g / a * 100, color: col, text: p0(g / a) })), { label: 'Equity', off: 0, w: Math.min(100, r / 2), color: C3, text: n0(r) }]);
      const h = R.find(x => x[2] < x[1] && x[2] > 0) || R.find(x => x[2] === 0);
      f.out.innerHTML = `<span>To distribute: <b>${n0(N)} million</b></span><span>Fulcrum class: <b>${h ? h[0] : 'none, everybody is repaid'}</b></span>`;
      explain(f.calc, [
        ['Distributable value:', T`${v.value}\cdot(1 - ${F(c.value, 2)}) = ${F(N, 0)}`],
        ['In order of rank:', T`${R.map(x => F(x[2], 0)).join(T`;\ `)};\ \text{equity } ${F(r, 0)}`],
        ['The class partly repaid (fulcrum) usually receives the new shares in a reorganisation, so it decides the future of the company.', null],
      ]);
    }
    upd();
  }

  const RT = [['BBB−', 0.16, 2.8, 0.28, 6, 170], ['BB+', 0.14, 3.4, 0.22, 4.8, 230], ['BB−', 0.12, 4.2, 0.16, 3.6, 330], ['B', 0.10, 5.4, 0.10, 2.4, 480], ['CCC', 0.07, 7, 0.04, 1.4, 850]];
  function vizRate(root) {
    const f = frame(root, 'From ratios to rating to spread', 'Sales 500 million. (Table of thresholds: own illustration for a sector.)');
    const m = slider(f.ctr, { label: 'EBITDA margin', min: 0.05, max: 0.2, step: 0.005, value: 0.15, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Debt', min: 100, max: 500, step: 10, value: 300, format: mln }, upd);
    const i = slider(f.ctr, { label: 'Interest rate', min: 0.04, max: 0.14, step: 0.005, value: 0.08, format: p1 }, upd);
    function upd() {
      const E = 500 * m.value, lv = d.value / E, cv = E / (d.value * i.value), rc = (E * 0.75 - d.value * i.value) / d.value, V = [m.value, lv, rc, cv], ok = (r, k) => k === 1 ? V[k] <= r[k + 1] + 1e-9 : V[k] >= r[k + 1] - 1e-9, gr = [0, 1, 2, 3].map(k => { const j = RT.findIndex(r => ok(r, k)); return j < 0 ? 4 : j; }), o = [...gr].sort((a, b) => a - b), g = Math.round((o[1] + o[2]) / 2);
      f.plot.innerHTML = table(['Rating', 'EBITDA margin, at least', 'Debt / EBITDA, at most', 'Retained cash flow / debt, at least', 'EBITDA / interest, at least', 'Spread'], [...RT.map(r => [r[0], p0(r[1]), x1(r[2]), p0(r[3]), x1(r[4]), bp(r[5])]), ['Company', p1(V[0]), x2(V[1]), p1(V[2]), x2(V[3]), '?']], [g]);
      f.out.innerHTML = `<span>By ratios: <b>${gr.map(j => RT[j][0]).join(', ')}</b></span><span>Middle: <b>${RT[g][0]}, ${RT[g][5]} bp</b></span>`;
      explain(f.calc, [
        ['EBITDA and leverage:', T`500\cdot ${F(m.value, 3)} = ${F(E, 1)};\qquad \frac{${d.value}}{${F(E, 1)}} = ${F(lv, 2)}`],
        ['Interest cover:', T`\frac{${F(E, 1)}}{${d.value}\cdot ${F(i.value, 3)}} = ${F(cv, 2)}`],
        ['Retained cash flow / debt (a quarter of EBITDA goes to tax and working capital):', T`\frac{0.75\cdot ${F(E, 1)} - ${F(d.value * i.value, 1)}}{${d.value}} = ${P(rc, 1)}`],
        ['The ratios rarely agree: what matters is the general picture, its trend, and how it stands a bad year.', null],
      ]);
    }
    upd();
  }

  function vizExp(root) {
    const f = frame(root, 'What remains of the spread after losses?', '');
    const s = slider(f.ctr, { label: 'Spread', min: 0.01, max: 0.12, step: 0.0025, value: 0.06, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Defaults a year', min: 0, max: 0.12, step: 0.0025, value: 0.03, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Recovery', min: 0, max: 0.9, step: 0.05, value: 0.6, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Fund’s costs', min: 0, max: 0.04, step: 0.0025, value: 0.015, format: p2 }, upd);
    function upd() {
      const l = q.value * (1 - r.value), e = s.value - l - c.value, be = (s.value - c.value) / (1 - r.value), k = 100 / 0.12;
      f.plot.innerHTML = bars([{ label: 'Spread', off: 0, w: s.value * k, color: C1, text: p2(s.value) }, { label: 'Expected loss', off: Math.max(0, s.value - l) * k, w: Math.min(l, s.value) * k, color: C2, text: h2(-l) }, { label: 'Costs', off: Math.max(0, s.value - l - c.value) * k, w: Math.min(c.value, Math.max(0, s.value - l)) * k, color: C4, text: h2(-c.value) }, { label: 'Remains', off: 0, w: Math.max(0, e) * k, color: C3, text: h2(e) }]);
      f.out.innerHTML = `<span>Premium for illiquidity and uncertainty: <b>${h2(e)}</b></span><span>Break-even default rate: <b>${p1(Math.max(0, be))}</b></span>`;
      explain(f.calc, [
        ['Expected loss:', T`${P(q.value, 2)}\cdot(1 - ${F(r.value, 2)}) = ${P(l, 2)}`],
        ['What remains:', T`${P(s.value, 2)} - ${P(l, 2)} - ${P(c.value, 2)} = ${P(e, 2)}`],
        ['Break-even default rate:', T`\frac{${P(s.value, 2)} - ${P(c.value, 2)}}{1 - ${F(r.value, 2)}} = ${P(be, 1)}`],
        ['In a recession defaults rise and recovery falls at the same time, so expected loss may triple.', null],
      ]);
    }
    upd();
  }

  function vizDur(root) {
    const f = frame(root, 'Flight to quality: rates down, spreads up', 'Change in price from effective duration and spread duration.');
    const a = slider(f.ctr, { label: 'Change in safe yields', min: -200, max: 200, step: 10, value: -80, format: v => sp(n0)(v) + ' bp' }, upd);
    const b = slider(f.ctr, { label: 'Change in spreads', min: -200, max: 600, step: 10, value: 250, format: v => sp(n0)(v) + ' bp' }, upd);
    const I = [['Leveraged loan', 0.25, 3.2], ['High-yield bond', 3.6, 3.9], ['Unitranche', 0.25, 3.6], ['Government bond', 4.5, 0]];
    function upd() {
      const R = I.map(([n, d, s]) => [n, d, s, -d * a.value / 1e4, -s * b.value / 1e4]), h = R[1];
      f.plot.innerHTML = table(['', 'Effective duration', 'Spread duration', 'From rates', 'From spreads', 'Together'], R.map(r => [r[0], n2(r[1]), n2(r[2]), h1(r[3]), h1(r[4]), h1(r[3] + r[4])]), [1]);
      f.out.innerHTML = `<span>High-yield bond: <b>${h1(h[3] + h[4])}</b></span><span>Leveraged loan: <b>${h1(R[0][3] + R[0][4])}</b></span>`;
      explain(f.calc, [
        ['High-yield bond:', T`-3.6\cdot(${F(a.value / 100, 2)}\%) - 3.9\cdot(${F(b.value / 100, 2)}\%) = ${P(h[3] + h[4], 1)}`],
        ['Leveraged loan:', T`-0.25\cdot(${F(a.value / 100, 2)}\%) - 3.2\cdot(${F(b.value / 100, 2)}\%) = ${P(R[0][3] + R[0][4], 1)}`],
        ['In a crisis falling safe yields soften the loss of fixed-rate bonds, but not of floating-rate loans, whose income falls, too.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3mp/debt', level: 'III',
    kicker: 'CFA Level III pathway · Private Markets',
    title: 'Private Debt',
    lead: 'When the bank says no, a fund may say yes, for a price. Here you learn the whole toolbox of private lending, from start-up loans to unitranche debt, what a loan is worth when spreads rise, and how much the borrower’s ratios tell.',
    tex: T`r_{exp} = \htmlClass{c-beta}{MRR + s} - \htmlClass{c-prem}{PD\cdot LGD}`,
    legend: [['c-beta', 'reference rate + spread'], ['c-prem', 'expected loss']],
    story: [
      ['pd-cycle', '<path d="M10 54 C40 52 44 14 108 12" fill="none" stroke="currentColor" stroke-width="4"/><rect x="18" y="40" width="14" height="10" fill="var(--hero-accent)"/><rect x="48" y="16" width="14" height="10" fill="var(--hero-accent)"/><rect x="86" y="2" width="14" height="8" fill="var(--hero-accent)"/>', 'Debt over the life cycle', 'From venture debt to bonds'],
      ['pd-inst', '<path d="M12 32 H108" stroke="currentColor" stroke-width="4"/><path d="M12 14 C40 18 70 34 108 56" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Loans, bonds, convertibles', 'Rates, spreads, options'],
      ['pd-mezz', '<rect x="24" y="8" width="72" height="14" fill="currentColor"/><rect x="24" y="25" width="72" height="14" fill="var(--hero-accent)"/><rect x="24" y="42" width="72" height="14" fill="none" stroke="currentColor" stroke-width="4"/>', 'Mezzanine and unitranche', 'Rank, kind, blended rate'],
      ['pd-ratio', '<path d="M16 54 V30 M40 54 V14 M64 54 V36 M88 54 V22" stroke="currentColor" stroke-width="12"/><path d="M8 26 H108" stroke="var(--hero-accent)" stroke-width="4"/>', 'Ratios, risk, allocation', 'Rating, loss, duration'],
    ],
    secs: [
      ['pd-theory', 'Theory', 'Theory: why does private credit exist?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Direct lending</b><p>A fund lends to a company without a bank.</p></div>
<div><b>Reference rate (MRR)</b><p>Floating market rate, e.g. SOFR or Euribor.</p></div>
<div><b>Quoted margin (QM)</b><p>Fixed supplement above the reference rate in the contract.</p></div>
<div><b>Discount margin (DM)</b><p>Supplement which the market demands now.</p></div>
<div><b>Covenant</b><p>Condition: maintenance (always tested) or incurrence (only at new debt).</p></div>
<div><b>Payment in kind (PIK)</b><p>Interest added to the debt instead of paid.</p></div>
<div><b>Subordination</b><p>Lower rank in repayment.</p></div>
<div><b>Warrant</b><p>Right to buy new shares at a fixed price.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1980s <b>Michael Milken</b> showed that a well-chosen portfolio of risky bonds may pay more than its losses cost, and built the high-yield bond market on this. After 2008 stricter capital rules made risky company loans expensive for banks, while yields near zero drove pension funds and insurers towards higher income. Between the two, private credit funds grew to over a trillion dollars. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The lender cannot win more than the promised interest, but can lose everything. So lending is the art of not losing: collateral, rank, covenants, information. Everything above this (warrant, conversion, payment in kind) is compensation for a weaker rank.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Loans are held to maturity.</b> There is hardly any secondary market.</p>
<p><b>2. Contracts work in distress.</b> Many new clauses have not been tested in a deep recession.</p>
<p><b>3. Reported value is fair.</b> The manager appraises; losses may show late.</p>
<p><b>4. Floating rates protect the lender.</b> Only as long as the borrower can pay the higher interest.</p>
</div>`],
      ['pd-cycle', 'Life cycle', 'Debt over the life of a company and a project', T`
<table class="t"><tr><th>Form</th><th>Borrower</th><th>Rank and rate</th><th>Special feature</th></tr>
<tr><td>Venture debt</td><td>start-up behind which a fund stands</td><td>secured, short</td><td>warrants; little dilution</td></tr>
<tr><td>Recurring revenue financing</td><td>subscription business</td><td>repaid from revenue</td><td>like factoring</td></tr>
<tr><td>Convertible debt</td><td>growing company</td><td>unsecured, low coupon</td><td>conversion</td></tr>
<tr><td>Mezzanine</td><td>growing, mature</td><td>subordinated, long</td><td>payment in kind, warrants</td></tr>
<tr><td>Leveraged loan</td><td>mature, much debt</td><td>senior, secured, floating</td><td>covenants, callable at par</td></tr>
<tr><td>High-yield bond</td><td>mature</td><td>often subordinated, fixed</td><td>call protection</td></tr>
<tr><td>Unitranche</td><td>mid-sized company, buyout</td><td>blended rate</td><td>one contract</td></tr></table>
<viz which>
<p><b>Projects:</b> in real estate a <b>construction loan</b>, drawn step by step, is repaid from a mortgage on the finished building; in infrastructure (<b>build-operate-transfer</b>) operating income repays the loan, then the asset passes to the state.</p>
<p><b>Sponsored loan:</b> a private equity fund stands behind the borrower. More information, more discipline, possible extra capital; therefore usually a lower spread than for a non-sponsored loan.</p>`],
      ['pd-inst', 'Loans, bonds, convertibles', 'Leveraged loans, high-yield bonds, convertible bonds', T`
<viz ll>
<viz call>
<p><b>Early repayment</b> has three forms: at par (loans), by the issuer’s call at a declining premium (high-yield bond), and by a tender offer, which the holder may refuse. A make-whole clause calculates the price with a yield near that of governments’ bonds, so it is expensive for the issuer.</p>
<viz conv>
<p>Typical clauses: <b>change of control</b> (right to repayment if a new owner comes), and lowering of the conversion price at dilution.</p>`],
      ['pd-mezz', 'Mezzanine, unitranche', 'Mezzanine and unitranche debt', T`
<deal sub>
<p><b>Contractual</b> subordination: an agreement among creditors. <b>Structural</b>: the lender finances the holding, which holds only equity in the operating company.</p>
<viz pik>
<viz uni>
<viz water>
<p><b>In insolvency</b> the company is either liquidated or reorganised under court protection: payments stop, fresh money comes with priority, creditors vote class by class on a plan, and junior debt is often changed into shares. Absolute priority is the principle; in negotiations it is sometimes broken to save time. (In detail: <a href="#/cfa3mp/special">Private Special Situations</a>.)</p>`],
      ['pd-ratio', 'Ratios, risk', 'Ratios, risk, and place in the allocation', T`
<viz rate>
<viz exp>
<viz dur>
<table class="t"><tr><th>Risk</th><th>What is special in private debt?</th></tr>
<tr><td>Credit</td><td>higher default probability; rank and collateral raise recovery</td></tr>
<tr><td>Liquidity</td><td>no secondary market; premium in the spread</td></tr>
<tr><td>Inflation, rates</td><td>floating rate protects; fixed does not</td></tr>
<tr><td>Manager</td><td>origination, due diligence, monitoring all depend on the fund</td></tr>
<tr><td>Data, law</td><td>short history, untested contracts</td></tr></table>
<p>In the allocation private debt stands between bonds and private equity: steady income, limited gain, with losses concentrated in recessions, together with shares.</p>`],
      ['pd-prac', 'In practice', 'How is it done in practice? The path of a direct loan', T`
<ol class="steps">
<li><b>Request</b><span class="who">sponsor</span><p>Unitranche of 120 million for buying a dental laboratory chain; EBITDA 26 million.</p></li>
<li><b>Quick check</b><p>4.6× leverage, 2.2× cover at an interest rate of 10%.</p></li>
<li><b>Due diligence</b><span class="who">credit team</span><p>Customers: the largest is 9%; contracts, quality of earnings, competition.</p></li>
<li><b>Bad year</b><p>EBITDA −25%, reference rate +2 points: cover 1.4×. Just enough.</p></li>
<li><b>Conditions</b><p>Reference rate + 6%, 1% floor, leverage covenant 6×, monthly reports.</p></li>
<li><b>Division</b><p>A bank takes 50 million first-out; the fund keeps last-out.</p></li>
<li><b>Monitoring</b><p>Quarterly covenant test; in year two 5.7×: warning, talks with the sponsor.</p></li>
<li><b>Solution</b><p>Sponsor brings in 10 million equity; in return the covenant is relaxed for a year.</p></li>
</ol>`],
    ],
    deals: {
      sub: { w: 740, h: 270, aria: 'Structural subordination of mezzanine debt', nodes: { P: { x: 100, y: 55, label: 'Sponsor', sub: 'equity', kind: 'me', w: 130 }, M: { x: 100, y: 200, label: 'Mezzanine fund', kind: 'bank', w: 150 }, H: { x: 370, y: 125, label: 'Holding', sub: 'only owns shares', kind: 'me', w: 150 }, O: { x: 640, y: 55, label: 'Operating company', kind: 'mkt', w: 160 }, B: { x: 640, y: 200, label: 'Senior lenders', kind: 'bank', w: 150 } }, edges: [{ from: 'P', to: 'H', label: 'shares', color: 'c1' }, { from: 'M', to: 'H', label: 'loan', color: 'c4' }, { from: 'H', to: 'O', label: 'equity', color: 'c3' }, { from: 'B', to: 'O', label: 'loan', color: 'c2' }], caption: 'The mezzanine lender has a claim only against the holding, which receives money only when the operating company’s own creditors have been paid.' },
    },
    viz: { which: vizWhich, ll: vizLl, call: vizCall, conv: vizConv, pik: vizPik, uni: vizUni, water: vizWater, rate: vizRate, exp: vizExp, dur: vizDur },
    qa: [
      ['How do forms of debt follow the life of a company?', 'A start-up without collateral can only borrow on the strength of its investors: venture debt with warrants. A growing company saves cash with convertible or mezzanine debt. A mature company with stable cash flow takes leveraged loans, high-yield bonds or unitranche debt, often for a buyout. As cash flow becomes stable, the equity-like element disappears.', ['venture debt', 'convertible, mezzanine', 'loans, bonds']],
      ['Why does a leveraged loan carry credit spread risk, but hardly any interest rate risk?', 'Its coupon follows the reference rate, so the coupon and the discount rate change together. The quoted margin, however, is fixed at issue. If credit quality worsens, the market’s discount margin is larger than the quoted one, and the price falls below par. Its effective duration is low, its spread duration is not.', ['MRR in both', 'fixed QM', 'QM < DM → discount']],
      ['Compare mezzanine and unitranche debt.', 'Mezzanine is a separate, subordinated layer, small and long, often with payment in kind and warrants. Unitranche merges senior and subordinated debt into one loan with one rate; this is simpler, quicker and cheaper for the borrower. Lenders may divide it into first-out and last-out parts, but this does not concern the borrower.', ['separate layer versus one loan', 'PIK, warrants', 'first-out / last-out']],
      ['Which ratios does a credit analyst examine?', 'Profitability (EBITDA margin), leverage (debt/EBITDA, retained cash flow/net debt) and coverage (EBITDA/interest). They are compared with the values of rated companies in the same sector to estimate a rating and spread. The trend and a stress test matter more than a single figure.', ['margin, leverage, cover', 'sector comparison', 'stress']],
      ['What role does private debt play in an institutional allocation?', 'It gives higher, mostly floating income, and preserves value with rank and collateral better than equity. In exchange it is illiquid, its appraisal is delayed, gain is limited, and losses come in recessions. It suits investors with long horizons and little need for liquidity, with careful manager selection.', ['income', 'illiquid', 'losses in recession']],
    ],
    probs: [
      ['Value of a loan (5 points)', 'Leveraged loan, reference rate 4%, QM 3.5%, DM now 5%, 3 years, half-yearly payments. Price per 100? What if the reference rate rises to 6%?', [
        ['Coupon, rate', T`$$3.75;\quad 4.5\%$$`],
        ['Price', T`$$\small 100 - (4.5 - 3.75)\cdot\frac{1 - 1.045^{-6}}{0.045} = 100 - 0.75\cdot 5.1579 = 96.13$$`],
        ['At 6%', T`$$\small 100 - 0.75\cdot\frac{1 - 1.055^{-6}}{0.055} = 100 - 0.75\cdot 4.9955 = 96.25;\ \text{hardly changes}$$`]]],
      ['Unitranche (3 points)', 'Blended rate 9.5%, first-out part 70% at 8%. Rate of last-out? Recovery is 80% of the loan in default: recovery of each part?', [
        ['Rate', T`$$\frac{9.5 - 0.7\cdot 8}{0.3} = 13.0\%$$`],
        ['Recovery', T`$$\text{first-out } 100\%;\quad \text{last-out } \frac{80 - 70}{30} = 33\%$$`]]],
      ['Effective durations (4 points)', 'Price of a high-yield bond now 98.0; if the benchmark falls by 50 bp 99.4, if it rises 96.3. When the spread changes by ±50 bp: 99.7 and 96.2. Two durations? Change in price at −100 bp yields and +200 bp spread?', [
        ['Effective', T`$$\frac{99.4 - 96.3}{2\cdot 98\cdot 0.005} = 3.16$$`],
        ['Spread', T`$$\frac{99.7 - 96.2}{2\cdot 98\cdot 0.005} = 3.57$$`],
        ['Change', T`$$+3.16\% - 7.14\% = -3.98\%$$`]]],
      ['Convertible (4 points)', 'Zero-coupon convertible, face value 1,000, conversion price 80. Share price at maturity 60 or 110. Payoff? At what share price does the investor convert?', [
        ['Ratio', T`$$1{,}000/80 = 12.5$$`],
        ['At 60', T`$$12.5\cdot 60 = 750 \lt 1{,}000:\ \text{repayment}$$`],
        ['At 110', T`$$12.5\cdot 110 = 1{,}375$$`],
        ['Threshold', 'Above 80.']]],
      ['Justify (5 points)', 'Portfolio: spread 5.5%, costs 1.25%, default 2.5%, recovery 60%. Remaining premium? And in recession with 8% default and 45% recovery? Is it a substitute for government bonds?', [
        ['Normal', T`$$5.5 - 1.25 - 1.0 = 3.25\%$$`],
        ['Recession', T`$$5.5 - 1.25 - 4.4 = -0.15\%$$`],
        ['Decision', 'No. It yields more on average, but loses together with shares and cannot be sold: it belongs to the growth or income part, not to the safe one.']]],
    ],
    vignette: '<p><b>Case.</b> Kestrel Credit examines <b>Norvane</b>, a packaging company which a private equity fund wants to buy. EBITDA is 50 million.</p><p>Offer 1: leveraged loan of 150 million (reference rate 4% + 4%) and mezzanine loan of 50 million (cash 7%, in kind 6%, with warrants, granted to the holding). Offer 2: unitranche of 200 million at 9.6%, of which 65% first-out at 8%.</p><p>Kestrel already holds an older loan: QM 3%, DM now 4.5%, 5 years, and a fixed-rate high-yield bond with effective duration of 3.5 and spread duration of 3.8.</p>',
    mcq: [
      ['Debt / EBITDA in each offer:', ['4.0×', '3.0×', '2.5×'], 0, '200/50.'],
      ['First-year cash interest in Offer 1:', ['15.5 million', '18.5 million', '12.0 million'], 0, '150·8% + 50·7%.'],
      ['EBITDA / cash interest in Offer 1:', ['3.2×', '2.7×', '4.2×'], 0, '50/15.5.'],
      ['The mezzanine debt after five years:', ['66.9 million', '50.0 million', '92.1 million'], 0, '50·1.06⁵.'],
      ['Subordination of the mezzanine debt is:', ['structural', 'only contractual', 'missing'], 0, 'It is granted to the holding.'],
      ['Rate of the last-out part in Offer 2:', ['12.6%', '11.2%', '9.6%'], 0, '(9.6 − 5.2)/0.35.'],
      ['Advantage of Offer 2 for the borrower:', ['simplicity, one contract and one rate', 'lower rank', 'no covenants by definition'], 0, 'Senior and subordinated parts are united in one loan, so there is only one negotiation and one interest rate. The lenders settle the order among themselves.'],
      ['The price of Kestrel’s older loan is:', ['below par', 'at par', 'above par'], 0, 'QM < DM.'],
      ['If the reference rate rises by one point and the spread is unchanged, the older loan’s price:', ['hardly changes', 'falls by about 4.5%', 'rises by about 4.5%'], 0, 'The coupon of a floating-rate loan rises along with the discount rate. Only a change in the spread (discount margin) moves the price.'],
      ['Safe yields fall by 100 bp, spreads rise by 300 bp. The high-yield bond changes by about:', ['−7.9%', '−14.9%', '−11.4%'], 0, '3.5 − 11.4.'],
      ['Since a private equity fund stands behind Norvane, the loan is:', ['sponsored', 'asset-based', 'recurring revenue financing'], 0, 'A sponsored loan is one to a company owned by a private equity fund, on whose support the lender also relies.'],
      ['A covenant tested every quarter is a:', ['maintenance covenant', 'incurrence covenant', 'make-whole provision'], 0, 'It has to be satisfied at every test. An incurrence covenant is only tested if the company does something specific, such as taking on new debt.'],
    ],
    sum: {
      formulas: [['loan coupon', T`$MRR + QM$`, 'fixed margin'], ['loan discount rate', T`$MRR + DM$`, 'market margin'], ['callable bond', T`$V_{callable} = V_{straight} - V_{call}$`, ''], ['convertible', T`$V_{conv} = V_{straight} + V_{call}$`, 'the call is the investor’s'], ['effective duration', T`$\frac{PV_- - PV_+}{2\cdot PV_0\cdot\Delta y}$`, 'for spread likewise'], ['last-out rate', T`$r_L = \frac{r_U - w\cdot r_F}{1 - w}$`, 'unitranche']],
      mistakes: [['Floating rate = no risk.', 'Spread risk and the borrower’s burden remain.'], ['Unitranche tranching is the borrower’s business.', 'It is only among the lenders.'], ['Payment in kind is free.', 'The debt grows with compound interest.'], ['High spread = high return.', 'Subtract expected loss and costs.']],
      terms: [['cov-lite', 'loan with weak covenants'], ['CLO', 'securitised pool of leveraged loans'], ['floor', 'minimum reference rate'], ['fulcrum', 'class partly repaid'], ['tender offer', 'repurchase offer which may be refused'], ['make-whole', 'expensive early repayment']],
      goals: [['Debt over the life cycle', '<a href="#pd-cycle">Part 1</a>, T1'], ['Leveraged loans, high-yield, convertible', '<a href="#pd-inst">Part 2</a>, T2, P1, P3–P4'], ['Mezzanine and unitranche', '<a href="#pd-mezz">Part 3</a>, T3, P2'], ['Ratios and debt profiles', '<a href="#pd-ratio">Part 4</a>, T4'], ['Risk, return, allocation', '<a href="#pd-ratio">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3mp/equity">Private Equity</a>. Next: <a href="#/cfa3mp/special">Private Special Situations</a>.',
    },
    defs: { M: ['Market reference rate', 'Floating rate, e.g. SOFR.'], s: ['Spread', 'Supplement over the reference rate.'], PD: ['Probability of default', ''], L: ['Loss given default', '1 − recovery.'], QM: ['Quoted margin', 'Fixed in the contract.'], DM: ['Discount margin', 'Required by the market now.'], V: ['Value of the instrument or option', ''], PV: ['Price', '−: after a fall of yield; +: after a rise; 0: now.'], dy: ['Change in yield (or spread)', ''], rL: ['Last-out rate', ''], rU: ['Blended unitranche rate', ''], rF: ['First-out rate', ''], w: ['First-out part of the loan', ''], r: ['Expected return', ''] },
    symbols: [['MRR', 'M'], ['s', 's'], ['PD', 'PD'], ['LGD', 'L'], ['QM', 'QM'], ['DM', 'DM'], ['V_{callable}', 'V'], ['V_{straight}', 'V'], ['V_{call}', 'V'], ['V_{conv}', 'V'], ['PV_-', 'PV'], ['PV_+', 'PV'], ['PV_0', 'PV'], ['\\Delta y', 'dy'], ['r_L', 'rL'], ['r_U', 'rU'], ['r_F', 'rF'], ['w', 'w'], ['r_{exp}', 'r']],
    terms: [['EBITDA', 'Earnings before interest, taxes, depreciation and amortisation.'], ['CLOs', 'Collateralised loan obligations: securitised pools of leveraged loans.'], ['factoring', 'Sale of receivables for cash.'], ['negative convexity', 'Gains are smaller than losses for equal changes in yield.'], ['Absolute priority', 'Junior creditors receive money only when senior ones are fully paid.'], ['quality of earnings', 'Check of how lasting reported profit is.'], ['call protection', 'Period in which the issuer may not call the bond.']],
  });
})();
