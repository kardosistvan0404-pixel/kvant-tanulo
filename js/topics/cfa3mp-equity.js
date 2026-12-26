/* CFA Level III pathway · Private Markets · Private Equity
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), x1 = v => n1(v) + '×', x2 = v => n2(v) + '×', mln = v => n0(v) + ' million';

  function vizVc(root) {
    const f = frame(root, 'What is a start-up worth today? Count backwards from the exit', 'Before the round founders hold 1,000,000 shares.');
    const s = slider(f.ctr, { label: 'Sales at exit', min: 10, max: 300, step: 5, value: 90, format: mln }, upd);
    const m = slider(f.ctr, { label: 'Price/sales at exit', min: 0.5, max: 8, step: 0.1, value: 2.8, format: x1 }, upd);
    const r = slider(f.ctr, { label: 'Required multiple', min: 5, max: 40, step: 1, value: 15, format: v => n0(v) + '×' }, upd);
    const i = slider(f.ctr, { label: 'New money', min: 0.1, max: 0.6, step: 0.01, value: 0.25, format: v => p0(v) + ' of the post-money value' }, upd);
    const y = slider(f.ctr, { label: 'Years to exit', min: 2, max: 10, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const E = s.value * m.value, Q = E / r.value, N = i.value * Q, pre = Q - N, px = pre * 1e6 / 1e6, sh = N / px;
      f.plot.innerHTML = bars([{ label: 'Exit value', off: 0, w: 100, color: C3, text: n0(E) + ' m' }, { label: 'Post-money', off: 0, w: Math.max(1, Q / E * 100 * 4), color: C1, text: n2(Q) + ' m' }, { label: 'Pre-money', off: 0, w: Math.max(1, pre / E * 100 * 4), color: C4, text: n2(pre) + ' m' }, { label: 'New money', off: pre / E * 400, w: N / E * 400, color: C2, text: n2(N) + ' m' }]);
      f.out.innerHTML = `<span>Share price: <b>${n2(px)}</b></span><span>New shares: <b>${n0(sh * 1e6)}</b></span><span>Investor’s part: <b>${p1(i.value)}</b></span><span>Required IRR: <b>${p0(r.value ** (1 / y.value) - 1)}</b></span>`;
      explain(f.calc, [
        ['Exit value:', T`${s.value}\cdot ${F(m.value, 1)} = ${F(E, 0)}`],
        ['Post-money value = exit value / required multiple:', T`\frac{${F(E, 0)}}{${r.value}} = ${F(Q, 2)}`],
        ['Pre-money value = post-money − new money:', T`${F(Q, 2)} - ${F(N, 2)} = ${F(pre, 2)}`],
        ['Price and new shares:', T`\frac{${F(pre, 2)}\text{m}}{1\text{m}} = ${F(px, 2)},\qquad \frac{${F(N, 2)}\text{m}}{${F(px, 2)}} = ${F(sh, 3)}\text{m}`],
        ['The multiple required corresponds to a very high IRR, because most start-ups fail: winners have to pay for the losers. (Lower bars are shown four times enlarged.)', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Dilution: who owns the company after each round?', 'Founders 1,000,000 shares. Series A: 4 million at 10 per share (400,000 shares). Exit value: 250 million.');
    const b = slider(f.ctr, { label: 'Series B: new money', min: 0, max: 40, step: 1, value: 12, format: mln }, upd);
    const p = slider(f.ctr, { label: 'Series B: pre-money value', min: 5, max: 100, step: 1, value: 42, format: mln }, upd);
    const o = slider(f.ctr, { label: 'Employee options (exercise price 5)', min: 0, max: 400, step: 10, value: 100, format: v => n0(v) + ' thousand' }, upd);
    function upd() {
      const px = p.value / 1.4, nb = b.value / px, op = o.value / 1000, N = 1.4 + nb + op, E = 250 + op * 5, W = [['Founders', 1, C1], ['Series A', 0.4, C4], ['Series B', nb, C3], ['Employees', op, C5]];
      f.plot.innerHTML = table(['Owner', 'Shares, thousand', 'Before B', 'At exit', 'Value at exit'], W.map(([n, s], i) => [n, n0(s * 1000), i < 2 ? p1(s / 1.4) : '–', p1(s / N), n1(s / N * E) + ' m'])) + bars(W.map(([n, s, c]) => ({ label: n, off: 0, w: s / N * 100, color: c, text: p1(s / N) })));
      f.out.innerHTML = `<span>Price in B: <b>${n2(px)}</b></span><span>Step-up against A: <b>${x2(px / 10)}</b> ${px < 10 ? '(down round)' : ''}</span><span>Multiple of series A: <b>${x1(0.4 / N * E / 4)}</b></span>`;
      explain(f.calc, [
        ['Share price in series B:', T`\frac{${p.value}\text{m}}{1.4\text{m}} = ${F(px, 2)}`],
        ['New shares:', T`\frac{${b.value}\text{m}}{${F(px, 2)}} = ${F(nb, 3)}\text{m}`],
        ['Series A at exit:', T`\frac{0.4}{1 + 0.4 + ${F(nb, 3)} + ${F(op, 2)}} = ${P(0.4 / N, 1)}`],
        ['Value at exit, with the exercise price paid in:', T`${F(0.4 / N, 4)}\cdot ${F(E, 1)} = ${F(0.4 / N * E, 1)}`],
        ['Being diluted is not bad in itself: a smaller part of a larger company may be worth more. In a down round anti-dilution clauses protect earlier investors, at the founders’ expense.', null],
      ]);
    }
    upd();
  }

  function vizCps(root) {
    const f = frame(root, 'Convertible preferred shares: when to convert?', 'Growth investor pays 30 million. Common shares outstanding: 2,000,000.');
    const l = slider(f.ctr, { label: 'Liquidation preference', min: 1, max: 3, step: 0.25, value: 1.5, format: x2 }, upd);
    const c = slider(f.ctr, { label: 'Common shares received on conversion', min: 200, max: 2000, step: 50, value: 800, format: v => n0(v) + ' thousand' }, upd);
    const e = slider(f.ctr, { label: 'Value of the equity at exit', min: 0, max: 400, step: 5, value: 140, format: mln }, upd);
    function upd() {
      const L = 30 * l.value, w = c.value / 1000 / (2 + c.value / 1000), O = L / w, g = x => x < L ? x : x < O ? L : w * x, X = linspace(0, 400, 200), v = g(e.value);
      draw(f.plot, { height: 220, x: { domain: [0, 400], label: 'Equity value at exit, million', format: n0 }, y: { domain: [0, 400], label: 'Value of the part, million', format: n0 }, legend: [{ label: 'preferred', color: C1 }, { label: 'common', color: C4 }], series: [{ type: 'vline', value: L, color: MUTED }, ...(O < 400 ? [{ type: 'vline', value: O, color: C3 }] : []), { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, x - g(x)]), color: C4, width: 2.5 }, { type: 'points', data: [[e.value, v]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Growth investor: <b>${n1(v)} million</b></span><span>Common: <b>${n1(e.value - v)} million</b></span><span><b>${e.value > O ? 'converts' : 'does not convert'}</b></span>`;
      explain(f.calc, [
        ['Liquidation preference:', T`${F(l.value, 2)}\cdot 30 = ${F(L, 1)}`],
        ['Conversion pays above this common share price:', T`\frac{${F(L, 1)}\text{m}}{${F(c.value / 1000, 2)}\text{m}} = ${F(L / (c.value / 1000), 2)}`],
        ['That is, above this equity value:', T`${F(L / (c.value / 1000), 2)}\cdot(2 + ${F(c.value / 1000, 2)})\text{m} = ${F(O, 1)}\text{m}`],
        ['In three zones: first everything belongs to the investor; then a fixed amount; finally a proportional part.', null],
      ]);
    }
    upd();
  }

  function vizFail(root) {
    const f = frame(root, 'Why does a venture investor want 10–20 times the money?', 'Equal amounts in 20 companies; the failed ones return nothing.');
    const q = slider(f.ctr, { label: 'Fail', min: 0, max: 0.95, step: 0.05, value: 0.7, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Average multiple of the rest', min: 1, max: 30, step: 0.5, value: 9, format: x1 }, upd);
    const y = slider(f.ctr, { label: 'Years', min: 2, max: 12, step: 1, value: 7, format: n0 }, upd);
    function upd() {
      const M = (1 - q.value) * m.value, r = M ** (1 / y.value) - 1, X = linspace(0, 0.95, 60), g = x => ((1 - x) * m.value) ** (1 / y.value) - 1;
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Part that fails', format: p0 }, y: { domain: [Math.min(-0.1, g(0.95)), Math.max(0.1, g(0)) * 1.08], label: 'IRR of the portfolio', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[q.value, r]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Multiple of the portfolio: <b>${x2(M)}</b></span><span>IRR: <b>${p1(r)}</b></span>`;
      explain(f.calc, [
        ['Portfolio:', T`${F(1 - q.value, 2)}\cdot ${F(m.value, 1)} = ${F(M, 2)}`],
        ['Yearly:', T`${F(M, 2)}^{1/${y.value}} - 1 = ${P(r, 1)}`],
        ['Multiple needed from winners for 20% a year:', T`\frac{1.2^{${y.value}}}{${F(1 - q.value, 2)}} = ${F(1.2 ** y.value / (1 - q.value), 1)}`],
        ['In practice a single company often brings most of the return, so missing the best one is the largest risk.', null],
      ]);
    }
    upd();
  }

  function lbo(E0, m0, d, g, pay, m1, n) { const V0 = E0 * m0, D0 = V0 * d, Q0 = V0 - D0, E1 = E0 * (1 + g) ** n, V1 = E1 * m1, D1 = D0 * (1 - pay), Q1 = V1 - D1; return { V0, D0, Q0, E1, V1, D1, Q1, a: (E1 - E0) * m0, b: (m1 - m0) * E1, c: D0 - D1 }; }
  function vizLbo(root) {
    const f = frame(root, 'Where does the return of a buyout come from?', 'EBITDA at purchase: 60 million; purchase at 8× EBITDA; exit after five years.');
    const d = slider(f.ctr, { label: 'Debt', min: 0, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'EBITDA growth a year', min: -0.1, max: 0.15, step: 0.005, value: 0.05, format: h1 }, upd);
    const q = slider(f.ctr, { label: 'Debt repaid by exit', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Exit multiple', min: 5, max: 12, step: 0.25, value: 8.5, format: x2 }, upd);
    function upd() {
      const r = lbo(60, 8, d.value, g.value, q.value, m.value, 5), k = 0.085, B = [['Equity at purchase', 0, r.Q0, C1], ['EBITDA growth', r.Q0, r.a, C3], ['Change of the multiple', r.Q0 + r.a, r.b, C4], ['Debt repayment', r.Q0 + r.a + r.b, r.c, C5], ['Equity at exit', 0, r.Q1, C1]];
      f.plot.innerHTML = bars(B.map(([l, s, v, c]) => { const lo = Math.max(0, Math.min(s, s + v)), hi = Math.max(0, Math.max(s, s + v)); return { label: l, off: lo * k, w: (hi - lo) * k, color: v < 0 ? C2 : c, text: (l.startsWith('Equity') ? n1 : sp(n1))(v) }; }));
      const M = r.Q1 / r.Q0, I = M > 0 ? M ** 0.2 - 1 : -1;
      f.out.innerHTML = `<span>Multiple: <b>${x2(Math.max(0, M))}</b></span><span>IRR: <b>${M > 0 ? p1(I) : 'total loss'}</b></span>`;
      explain(f.calc, [
        ['Purchase: value, debt, equity.', T`60\cdot 8 = 480;\quad ${F(r.D0, 0)};\quad ${F(r.Q0, 0)}`],
        ['EBITDA at exit, and value:', T`60\cdot ${F(1 + g.value, 3)}^5 = ${F(r.E1, 1)},\qquad ${F(r.E1, 1)}\cdot ${F(m.value, 2)} = ${F(r.V1, 1)}`],
        ['Equity at exit, after the remaining debt:', T`${F(r.V1, 1)} - ${F(r.D1, 1)} = ${F(r.Q1, 1)}`],
        M > 0 ? ['Multiple and IRR:', T`\frac{${F(r.Q1, 1)}}{${F(r.Q0, 1)}} = ${F(M, 2)},\qquad ${F(M, 2)}^{1/5} - 1 = ${P(I, 1)}`] : ['The value of the company does not cover the debt.', null],
        ['Growth of EBITDA is work; the multiple is partly luck; debt repayment is discipline.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Leverage magnifies in both directions', 'Three scenarios of the same company (5 years, bought at 8×).');
    const d = slider(f.ctr, { label: 'Debt', min: 0, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Interest on the debt', min: 0.03, max: 0.14, step: 0.005, value: 0.08, format: p1 }, upd);
    const S = [['good', 0.09, 9, C3], ['expected', 0.05, 8, C1], ['bad', -0.04, 6.5, C2]];
    function run(D, g, m) { let E = 60, B = 480 * D; for (let t = 0; t < 5; t++) { E *= 1 + g; B = B * (1 + i.value) - 0.55 * E; } const q = E * m - B, M = q / (480 * (1 - D)); return M > 0 ? M ** 0.2 - 1 : -1; }
    function upd() {
      const X = linspace(0, 0.8, 50), c = S.map(s => run(d.value, s[1], s[2]));
      draw(f.plot, { height: 220, x: { domain: [0, 0.8], label: 'Debt', format: p0 }, y: { domain: [-1, Math.max(0.3, run(0.8, 0.09, 9)) * 1.08], label: 'IRR', format: p0 }, legend: S.map(s => ({ label: s[0], color: s[3] })), series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: d.value, color: MUTED }, ...S.map(s => ({ type: 'line', data: X.map(x => [x, run(x, s[1], s[2])]), color: s[3], width: 2.5 }))] });
      f.out.innerHTML = S.map((s, k) => `<span>${s[0]}: <b>${c[k] <= -1 ? 'total loss' : h1(c[k])}</b></span>`).join('') + `<span>EBITDA / interest at start: <b>${d.value ? x1(60 / (480 * d.value * i.value)) : 'no debt'}</b></span>`;
      explain(f.calc, [
        ['Each year 55% of EBITDA remains for debt service after tax and investment. Expected scenario, first year:', T`${F(480 * d.value, 0)}\cdot ${F(1 + i.value, 3)} - 0.55\cdot 63 = ${F(480 * d.value * (1 + i.value) - 34.65, 1)}`],
        ['The assets yield the same for every level of debt. If they yield more than the interest, debt helps; if less, it destroys.', null],
      ]);
    }
    upd();
  }

  function vizProj(root) {
    const f = frame(root, 'EBITDA projection from sales and costs', 'Sales now 400 million; cost of goods 62%, selling and administrative costs 26% of sales.');
    const g = slider(f.ctr, { label: 'Growth of sales', min: -0.05, max: 0.15, step: 0.005, value: 0.04, format: h1 }, upd);
    const c = slider(f.ctr, { label: 'Cost of goods falls a year by', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: v => n2(v * 100) + ' points' }, upd);
    const s = slider(f.ctr, { label: 'Administrative costs fall a year by', min: 0, max: 0.02, step: 0.0025, value: 0.005, format: v => n2(v * 100) + ' points' }, upd);
    function upd() {
      const R = [0, 1, 2, 3, 4, 5].map(t => { const S = 400 * (1 + g.value) ** t, a = 0.62 - c.value * t, b = 0.26 - s.value * t; return [t, S, a, b, 1 - a - b, S * (1 - a - b)]; }), e = R[5];
      f.plot.innerHTML = table(['Year', 'Sales', 'Goods', 'Admin.', 'Margin', 'EBITDA'], R.map(r => [String(r[0]), n1(r[1]), p1(r[2]), p1(r[3]), p1(r[4]), n1(r[5])]), [5]);
      f.out.innerHTML = `<span>EBITDA: <b>48.0 → ${n1(e[5])} million</b></span><span>of which from margin alone: <b>${n1(e[1] * (e[4] - 0.12))} million</b></span>`;
      explain(f.calc, [
        ['Sales in year 5:', T`400\cdot ${F(1 + g.value, 3)}^5 = ${F(e[1], 1)}`],
        ['Margin:', T`1 - ${P(e[2], 1)} - ${P(e[3], 1)} = ${P(e[4], 1)}`],
        ['EBITDA:', T`${F(e[1], 1)}\cdot ${F(e[4], 3)} = ${F(e[5], 1)}`],
        ['Small steps in the margin are worth more than they look: one percentage point brings about 8% more EBITDA at a margin of 12%.', null],
      ]);
    }
    upd();
  }

  function vizSm(root) {
    const f = frame(root, 'How risky is private equity really?', 'Reported value follows the true one slowly: only a part of the change is recognised in each quarter.');
    const v = slider(f.ctr, { label: 'Reported volatility', min: 0.04, max: 0.2, step: 0.005, value: 0.1, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Recognised immediately', min: 0.2, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Reported correlation with shares', min: 0, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    function upd() {
      const w = a.value, k = Math.sqrt(w / (2 - w)), t = v.value / k, rr = Math.min(1, b.value * k / w);
      f.plot.innerHTML = bars([{ label: 'Reported volatility', off: 0, w: v.value * 180, color: MUTED, text: p1(v.value) }, { label: 'True volatility', off: 0, w: Math.min(100, t * 180), color: C1, text: p1(t) }, { label: 'Reported correlation', off: 0, w: b.value * 100, color: MUTED, text: n2(b.value) }, { label: 'True correlation', off: 0, w: rr * 100, color: C4, text: n2(rr) }]);
      f.out.innerHTML = `<span>Volatility is <b>${x2(1 / k)}</b> the reported one</span>`;
      explain(f.calc, [
        ['Smoothing factor:', T`\sqrt{\frac{${F(w, 2)}}{2 - ${F(w, 2)}}} = ${F(k, 3)}`],
        ['True volatility:', T`\frac{${P(v.value, 1)}}{${F(k, 3)}} = ${P(t, 1)}`],
        ['Same-quarter correlation, corrected:', T`\min\left(1;\ ${F(b.value, 2)}\cdot\frac{${F(k, 3)}}{${F(w, 2)}}\right) = ${F(rr, 2)}`],
        ['Low reported risk is thus partly an optical illusion. Allocation has to be calculated with corrected data.', null],
      ]);
    }
    upd();
  }

  const vizWhich = root => caseLab(root, 'Which strategy fits?', '', [
    ['Three engineers with a prototype, no revenue.', 0, ''],
    ['Software company with proven product; sales double yearly, money is needed for foreign expansion; founders keep control.', 1, ''],
    ['Neglected division of a conglomerate with stable cash flow.', 2, '', 'Corporate divestiture.'],
    ['Listed company whose management owns 0.3%, with high costs and little debt.', 2, '', 'Take-private.'],
    ['Minority stake with convertible preferred shares and a board seat.', 1, ''],
    ['Investment in rounds: seed, series A, series B.', 0, ''],
  ], ['Venture capital', 'Growth equity', 'Buyout']);

  KT.chapter({
    id: 'cfa3mp/equity', level: 'III',
    kicker: 'CFA Level III pathway · Private Markets',
    title: 'Private Equity',
    lead: 'Two friends with an idea, a fast-growing company, and a tired old giant: three completely different investments with one name. In this chapter we value all three, and see where the return comes from.',
    tex: T`V_{post} = \frac{\htmlClass{c-beta}{V_{exit}}}{\htmlClass{c-prem}{ROI}}`,
    legend: [['c-beta', 'expected value at exit'], ['c-prem', 'multiple required for the risk']],
    story: [
      ['pe-strat', '<path d="M10 54 C30 54 40 50 52 32 S84 12 108 12" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="53" r="6" fill="var(--hero-accent)"/><circle cx="54" cy="29" r="6" fill="var(--hero-accent)"/><circle cx="98" cy="12" r="6" fill="var(--hero-accent)"/>', 'Three strategies', 'Venture, growth, buyout'],
      ['pe-vc', '<path d="M60 6 C74 16 78 30 74 44 H46 C42 30 46 16 60 6 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M52 48 L60 62 L68 48 Z" fill="var(--hero-accent)"/><circle cx="60" cy="26" r="6" fill="var(--hero-accent)"/>', 'Venture and growth', 'Rounds, dilution, conversion'],
      ['pe-lbo', '<rect x="22" y="8" width="30" height="48" fill="none" stroke="currentColor" stroke-width="4"/><rect x="24" y="26" width="26" height="28" fill="currentColor"/><rect x="70" y="8" width="30" height="48" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><rect x="72" y="44" width="26" height="10" fill="currentColor"/>', 'Buyout', 'Debt, EBITDA, value bridge'],
      ['pe-risk', '<path d="M60 8 L104 56 H16 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 24 V40 M60 46 V50" stroke="var(--hero-accent)" stroke-width="6"/>', 'Risk and return', 'Smoothing, dilution, agency'],
    ],
    secs: [
      ['pe-theory', 'Theory', 'Theory: value is made, not found', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Pre-money value</b><p>Value of the company before the new money.</p></div>
<div><b>Post-money value</b><p>Pre-money value + new money.</p></div>
<div><b>Series A, B, C</b><p>Successive rounds of financing.</p></div>
<div><b>Dilution</b><p>Smaller ownership because of new shares.</p></div>
<div><b>Convertible preferred share</b><p>Ranks before common shares, can be exchanged for them.</p></div>
<div><b>Liquidation preference</b><p>Amount due first to preferred shares, e.g. 1.5× the price.</p></div>
<div><b>EBITDA multiple</b><p>Enterprise value / EBITDA.</p></div>
<div><b>Leveraged buyout (LBO)</b><p>Purchase of control mostly with debt.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The most famous buyout was RJR Nabisco in 1988: <b>KKR</b> paid about 25 billion dollars, mostly borrowed, after a bidding war which became a bestseller. At the same time, in California, venture funds financed companies in garages. The economist <b>Michael Jensen</b> wrote in 1989 that debt and concentrated ownership discipline managers better than the stock exchange. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The private equity investor wants to earn not by predicting the market, but by changing the company: money for an idea (venture), for expansion (growth), or new discipline and owner’s control (buyout). The earlier the stage, the less past data there is, and the larger the return required.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Exit value can be estimated.</b> For start-ups this is a guess with a long name.</p>
<p><b>2. The multiple at exit is similar to today’s.</b> A higher one is an optimistic assumption, not a plan.</p>
<p><b>3. Debt can be refinanced.</b> In 2009 and 2022 this became much harder.</p>
<p><b>4. Interests are common.</b> Founders, managers, different investors all have their own.</p>
</div>`],
      ['pe-strat', 'Three strategies', 'Three strategies along the life of a company', T`
<table class="t"><tr><th></th><th>Venture capital</th><th>Growth equity</th><th>Buyout</th></tr>
<tr><td>Company</td><td>no or little revenue</td><td>proven product, fast growth</td><td>mature, stable cash flow</td></tr>
<tr><td>Ownership</td><td>minority, common or preferred</td><td>minority, convertible preferred</td><td>control</td></tr>
<tr><td>Debt</td><td>none</td><td>little</td><td>much (50–70%)</td></tr>
<tr><td>Number of investments</td><td>many</td><td>medium</td><td>few</td></tr>
<tr><td>Main risk</td><td>product, market, team</td><td>execution of growth</td><td>leverage, integration, exit</td></tr>
<tr><td>Agency problem</td><td>handled with contract clauses</td><td>rights, board seat</td><td>solved most strongly by control</td></tr></table>
<viz which>
<p><b>Rule 100 / 10 / 1:</b> of a hundred companies seen, ten are examined in depth and one is bought.</p>`],
      ['pe-vc', 'Venture and growth', 'Venture capital and growth equity: rounds, dilution, conversion', T`
<viz vc>
<viz cap>
<viz fail>
<p><b>Growth equity</b> usually buys convertible preferred shares: protection against a bad result, participation in a good one. Further rights: redemption, participation in dividends, board seat, veto, anti-dilution. A company at this stage may pay dividends: they are added to the numerator of the multiple, and by date to the IRR.</p>
<viz cps>`],
      ['pe-lbo', 'Buyout', 'Buyout: deal structure and valuation', T`
<deal lbo>
<table class="t"><tr><th>Type of target</th><th>Why is it cheap or improvable?</th></tr>
<tr><td>Take-private</td><td>dispersed owners, little management ownership, high costs</td></tr>
<tr><td>Corporate divestiture</td><td>neglected division without synergies</td></tr>
<tr><td>Private or family company</td><td>succession, lack of capital, price by negotiation</td></tr></table>
<p><b>Do not confuse</b> with dividend recapitalisation: there ownership does not change; new debt finances a dividend.</p>
<viz proj>
<viz lbo>
<viz lev>`],
      ['pe-risk', 'Risk and return', 'Risk and return, role in the allocation', T`
<viz sm>
<table class="t"><tr><th>Risk</th><th>Defence</th></tr>
<tr><td>Liquidity: 10 years, discount on the secondary market</td><td>liquidity plan, several vintages</td></tr>
<tr><td>Valuation: rare, smoothed</td><td>unsmoothing, listed comparables</td></tr>
<tr><td>Agency</td><td>partnership agreement, co-investment, due diligence</td></tr>
<tr><td>Dilution</td><td>pro rata rights, reserves for later rounds</td></tr>
<tr><td>Operating, macroeconomic</td><td>diversification over sector, region, strategy</td></tr></table>
<p>In good times correlation with listed shares is moderate; in crises it rises, since the same companies’ profits, the same multiples and the same credit market determine both. After fees only better-than-average managers beat a leveraged public portfolio.</p>`],
      ['pe-prac', 'In practice', 'How is it done in practice? An investment committee paper', T`
<ol class="steps">
<li><b>Thesis</b><span class="who">deal team</span><p>Veterinary clinics: fragmented market, stable demand; platform with 14 clinics.</p></li>
<li><b>Numbers</b><p>EBITDA 18 million, price 9.0×; comparable transactions 8.5–10.5×.</p></li>
<li><b>Structure</b><p>55% debt; interest cover 2.6×; management buys 8% of the equity.</p></li>
<li><b>Plan</b><p>Six clinics a year at 6× EBITDA; common purchasing; margin +2 points.</p></li>
<li><b>Base case</b><p>2.6×, 21% with an unchanged multiple.</p></li>
<li><b>Bad case</b><p>EBITDA −15%, multiple 7.5×: 0.9×; the covenant holds barely.</p></li>
<li><b>Decision</b><span class="who">committee</span><p>Yes, with 50% debt and a reserve of 20 million for acquisitions.</p></li>
<li><b>100 days</b><p>New finance director, common IT, monthly figures.</p></li>
</ol>`],
    ],
    deals: {
      lbo: { w: 740, h: 270, aria: 'Structure of a leveraged buyout', nodes: { F: { x: 110, y: 55, label: 'Buyout fund', sub: 'sponsor', kind: 'me', w: 140 }, B: { x: 110, y: 200, label: 'Lenders', sub: 'bridge, then long-term', kind: 'bank', w: 160 }, A: { x: 385, y: 125, label: 'Acquisition company', kind: 'me', w: 170 }, S: { x: 640, y: 55, label: 'Sellers', kind: 'mkt', w: 120 }, T: { x: 640, y: 200, label: 'Target', sub: 'pays the debt', kind: 'mkt', w: 140 } }, edges: [{ from: 'F', to: 'A', label: 'equity', color: 'c1' }, { from: 'B', to: 'A', label: 'debt', color: 'c4' }, { from: 'A', to: 'S', label: 'price', color: 'c2' }, { from: 'A', to: 'T', label: 'merger', color: 'c3' }], caption: 'Step 1: purchase with equity and short-term loans. Step 2: merger with the target and long-term financing, from which the bridge loan and old debts are repaid.' },
    },
    viz: { which: vizWhich, vc: vizVc, cap: vizCap, fail: vizFail, cps: vizCps, lbo: vizLbo, lev: vizLev, proj: vizProj, sm: vizSm },
    qa: [
      ['Compare venture capital, growth equity and buyout.', 'Venture capital buys a minority in companies without profit, in rounds, with a high failure rate. Growth equity finances the expansion of a proven company, usually with convertible preferred shares and strong rights. A buyout gains control over a mature company with a lot of debt, and improves operation. Accordingly return comes from innovation, growth, or efficiency and debt repayment.', ['stage', 'minority versus control', 'source of return']],
      ['How is a start-up valued by the venture capital method?', 'Value at exit is estimated from expected sales and a comparable multiple. This is divided by the multiple required by the investor, which gives the post-money value today. Subtracting the new money we get the pre-money value; divided by existing shares, the price. The required multiple is high because it covers failures and later dilution, too.', ['exit value', 'required multiple', 'post − new = pre']],
      ['When does the owner of convertible preferred shares convert?', 'If the common shares received are worth more than the liquidation preference. Below the preference the investor receives everything; between the preference and the optimal conversion point a fixed amount; above it a proportional part. The payoff is thus like a bond with a call option.', ['three zones', 'optimal conversion point', 'bond + call']],
      ['What are the three sources of value in a buyout, and which is the most reliable?', 'Growth of EBITDA (sales, margin), change of the valuation multiple, and debt repayment from cash flow. EBITDA growth and debt repayment depend mainly on the owner’s work; the multiple depends mostly on the market, so a prudent base case assumes the same multiple at exit as at purchase.', ['EBITDA', 'multiple', 'debt repayment']],
      ['Why does the reported risk of private equity mislead?', 'Values are appraised quarterly, and follow the market with delay, therefore reported volatility and correlation are too low. In an optimiser this leads to too much private equity. Unsmoothing, or the volatility of listed companies with similar size and leverage, gives a more realistic picture.', ['appraisal', 'low volatility, correlation', 'unsmoothing']],
    ],
    probs: [
      ['Venture valuation (5 points)', 'Sales at exit in six years: 60 million, price/sales 4. Required multiple 16. New money 3 million; founders have 800,000 shares. Post-money, pre-money, price, new shares, ownership?', [
        ['Exit value', T`$$60\cdot 4 = 240\ \text{million}$$`],
        ['Post, pre', T`$$240/16 = 15;\quad 15 - 3 = 12\ \text{million}$$`],
        ['Price, shares', T`$$12\text{m}/0.8\text{m} = 15;\quad 3\text{m}/15 = 200{,}000$$`],
        ['Ownership', T`$$3/15 = 20\%$$`]]],
      ['Dilution (4 points)', 'Continue: in series B the pre-money value is 45 million, new money 9 million. New ownership of the three groups? Price step-up?', [
        ['Price', T`$$45/1.0 = 45;\quad \text{step-up } 3\times$$`],
        ['New shares', T`$$9/45 = 0.2\ \text{million}$$`],
        ['Ownership', T`$$\frac{0.8}{1.2} = 66.7\%;\ \frac{0.2}{1.2} = 16.7\%;\ 16.7\%$$`]]],
      ['Conversion (4 points)', 'An investor pays 24 million for preferred shares convertible into 600,000 common shares, with a preference of 2×. There are 1.4 million common shares. From what equity value does it convert? What does it get at 100 million and at 200 million?', [
        ['Price', T`$$48\text{m}/0.6\text{m} = 80$$`],
        ['Equity value', T`$$80\cdot 2.0\text{m} = 160\ \text{million}$$`],
        ['At 100', T`$$48\ \text{million (no conversion)}$$`],
        ['At 200', T`$$30\%\cdot 200 = 60\ \text{million}$$`]]],
      ['Buyout return (5 points)', 'EBITDA 40 million, price 7.5×, debt 65%. After four years EBITDA is 50, the multiple 7.5×, 35% of the debt repaid. Multiple, IRR, sources of value?', [
        ['Purchase', T`$$300;\ \text{debt } 195;\ \text{equity } 105$$`],
        ['Exit', T`$$375 - 126.75 = 248.25$$`],
        ['Return', T`$$2.36\times;\quad 2.36^{1/4} - 1 = 24.0\%$$`],
        ['Sources', T`$$75\ \text{from EBITDA},\ 68.25\ \text{from debt}$$`]]],
      ['Evaluate an assumption (4 points)', 'A buyout plan: purchase at 11×, exit at 13×, debt 7.5× EBITDA at a floating rate, EBITDA growth 12% a year in an industry growing 3%. Three objections.', [
        ['Multiple', 'Expansion is a market forecast; with 11× or 9× the return may disappear. Base case: unchanged.'],
        ['Debt', 'Very high; a rise of interest endangers coverage. Hedging and less debt are needed.'],
        ['Growth', 'Four times the industry’s: where does it come from? Acquisitions need money, synergies have to be proven.']]],
    ],
    vignette: '<p><b>Case.</b> Fjordgate Capital examines three deals.</p><p><b>Aerlo</b> (start-up): expected sales in five years 80 million, price/sales multiple 3; required multiple 12; new money 5 million; founders hold 1.5 million shares.</p><p><b>Brindle</b> (growing company): 30 million for convertible preferred shares, liquidation preference 1.5×, convertible into 0.9 million common shares; 2.1 million common shares exist.</p><p><b>Corvane</b> (mature): EBITDA 60 million, purchase at 8×, 60% debt. Plan: EBITDA grows by 5% a year for five years, 40% of the debt is repaid, exit at 8.5×.</p>',
    mcq: [
      ['Post-money value of Aerlo:', ['20 million', '15 million', '48 million'], 0, '240/12.'],
      ['Price per share in the round:', ['10.00', '13.33', '3.33'], 0, '15 million / 1.5 million.'],
      ['Fjordgate’s ownership of Aerlo:', ['25%', '33%', '20%'], 0, '5/20.'],
      ['The IRR corresponding to the required multiple of 12:', ['64%', '140%', '24%'], 0, '12^(1/5) − 1.'],
      ['Optimal conversion point per common share of Brindle:', ['50.00', '33.33', '21.43'], 0, '45/0.9.'],
      ['The equity value above which conversion is worthwhile:', ['150 million', '105 million', '45 million'], 0, '50 · 3.0 million.'],
      ['Fjordgate’s amount if Brindle’s equity is worth 120 million at exit:', ['45 million', '36 million', '30 million'], 0, 'No conversion: the preference.'],
      ['Equity invested in Corvane:', ['192 million', '288 million', '480 million'], 0, '40% of 480.'],
      ['Planned IRR of Corvane:', ['20%', '29%', '12%'], 0, '478.1/192 = 2.49×.'],
      ['Part of Corvane’s value gain which depends mostly on the market:', ['the higher multiple', 'debt repayment', 'EBITDA growth'], 0, 'Earnings growth and debt repayment are achieved by the company itself. What multiple the next buyer pays depends largely on market sentiment.'],
      ['The strongest solution to the conflict of owners and managers is offered by:', ['the buyout', 'venture capital', 'growth equity'], 0, 'Control.'],
      ['If a later round of Aerlo takes place at a lower price, it is a:', ['down round', 'dividend recapitalisation', 'bridge loan'], 0, 'New shares are issued below the price of the previous round. Existing holders are diluted, unless anti-dilution clauses protect them.'],
    ],
    sum: {
      formulas: [['post-money', T`$V_{post} = \frac{V_{exit}}{ROI}$`, 'ROI as a multiple'], ['pre-money', T`$V_{pre} = V_{post} - I$`, ''], ['ownership', T`$\frac{I}{V_{post}}$`, ''], ['conversion point', T`$\frac{L}{n_c}$`, 'per common share'], ['equity at exit', T`$EBITDA_n\cdot m_n - D_n$`, ''], ['IRR', T`$\left(\frac{Q_n}{Q_0}\right)^{1/n} - 1$`, 'without interim payments']],
      mistakes: [['Ownership = new money / pre-money.', 'Post-money is the denominator.'], ['Preference counted per share twice.', 'Total preference / total common shares received.'], ['Multiple expansion in the base case.', 'Assume an unchanged one.'], ['Reported volatility is true.', 'It is smoothed.']],
      terms: [['seed', 'first outside money'], ['step-up', 'price of this round / price of the former'], ['down round', 'round at a lower price'], ['sponsor', 'fund leading a buyout'], ['anti-dilution', 'protection of earlier investors'], ['covenant', 'condition in a loan agreement']],
      goals: [['Features of the three strategies', '<a href="#pe-strat">Part 1</a>, T1'], ['Venture and growth: valuation', '<a href="#pe-vc">Part 2</a>, T2–T3, P1–P3'], ['Buyout: structure, valuation', '<a href="#pe-lbo">Part 3</a>, T4, P4–P5'], ['Risk and return in the allocation', '<a href="#pe-risk">Part 4</a>, T5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3mp/gp">General Partner and Investor Perspectives and the Investment Process</a>. Next: <a href="#/cfa3mp/debt">Private Debt</a>.',
    },
    defs: { V: ['Value of the company', 'post: after the new money; pre: before it; exit: at the sale.'], R: ['Required return as a multiple', 'Final value over money invested.'], I: ['New money', ''], L: ['Liquidation preference in money', ''], c: ['Common shares received on conversion', ''], E: ['EBITDA at exit', ''], m: ['Valuation multiple at exit', ''], D: ['Remaining debt', ''], Q: ['Value of the equity', '0: at purchase; n: at exit.'], n: ['Years', ''] },
    symbols: [['V_{post}', 'V'], ['V_{pre}', 'V'], ['V_{exit}', 'V'], ['ROI', 'R'], ['I', 'I'], ['L', 'L'], ['n_c', 'c'], ['EBITDA_n', 'E'], ['m_n', 'm'], ['D_n', 'D'], ['Q_n', 'Q'], ['Q_0', 'Q'], ['n', 'n']],
    terms: [['EBITDA', 'Earnings before interest, taxes, depreciation and amortisation.'], ['IRR', 'Internal rate of return.'], ['secondary market', 'Sale of fund stakes between investors.'], ['pro rata rights', 'Right to keep one’s share in later rounds.'], ['synergies', 'Advantages from uniting two companies.'], ['Unsmoothing', 'Recovering true volatility from appraised values.'], ['vintages', 'Starting years of funds.']],
  });
})();
