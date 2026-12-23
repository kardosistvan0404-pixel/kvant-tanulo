/* CFA Level III pathway · Private Markets · Private Special Situations
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, normCdf, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), g1 = sp(n1), g2 = sp(n2), bp = v => n0(v * 1e4) + ' bp', mln = v => n0(v) + ' million', N = normCdf;
  const bs = (S, K, s, r, t) => { const d1 = (Math.log(S / K) + (r + s * s / 2) * t) / (s * Math.sqrt(t)), d2 = d1 - s * Math.sqrt(t); return { c: S * N(d1) - K * Math.exp(-r * t) * N(d2), d1, d2 }; };
  const mer = (V, D, s, r, t) => { const o = bs(V, D, s, r, t), B = V - o.c; return { ...o, E: o.c, B, s: Math.log(D / B) / t - r, put: D * Math.exp(-r * t) - B }; };
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  const vizWhich = root => caseLab(root, 'Is this company in distress, and how?', '', [
    ['It did not pay the coupon due yesterday, and the grace period has passed.', 0, ''],
    ['It pays everything on time, but debt/EBITDA is 6.4×, while the contract allows 6×.', 1, '', 'A breached covenant is a technical default.'],
    ['Its bond has a spread of 1,250 basis points; it has paid everything, and complies with every covenant.', 2, '', 'By custom above 1,000 bp we call it distressed, but it is not in default.'],
    ['It forgot to deliver its audited report by the deadline in the loan agreement.', 1, ''],
    ['Its loan is quoted at 84% of face value; payments are regular.', 2, '', 'Loans below 90% count as distressed.'],
    ['It has missed the repayment of principal.', 0, ''],
  ], ['Actual default', 'Technical default', 'Distressed, no default']);

  function vizCva(root) {
    const f = frame(root, 'Credit valuation adjustment: the price of expected loss', '4-year bond, face value 100, coupon 8% a year.');
    const q = slider(f.ctr, { label: 'Default probability a year', min: 0, max: 0.6, step: 0.01, value: 0.18, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Loss given default', min: 0.1, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0.01, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      let s = 1, C = 0, cum = 0; const R = [1, 2, 3, 4].map(t => { let e = 0; for (let k = t; k <= 4; k++) e += (k === 4 ? 108 : 8) / (1 + r.value) ** (k - t); const pd = s * q.value, el = pd * e * l.value, d = el / (1 + r.value) ** t; s -= pd; C += d; cum += pd; return [String(t), n1(e), p1(pd), n2(el), n2(d)]; });
      let G = 0; for (let k = 1; k <= 4; k++) G += (k === 4 ? 108 : 8) / (1 + r.value) ** k;
      f.plot.innerHTML = table(['Year', 'Exposure', 'Default in this year', 'Expected loss', 'Present value'], R);
      f.out.innerHTML = `<span>Risk-free value: <b>${n2(G)}</b></span><span>CVA: <b>${n2(C)}</b></span><span>Fair price: <b>${n2(G - C)}</b></span><span>Survives four years: <b>${p0(s)}</b></span>`;
      explain(f.calc, [
        ['Default in year 2: it survived the first, and fails in the second.', T`(1 - ${F(q.value, 2)})\cdot ${F(q.value, 2)} = ${P((1 - q.value) * q.value, 1)}`],
        ['Expected loss of year 1:', T`${R[0][1]}\cdot ${F(q.value, 2)}\cdot ${F(l.value, 2)} = ${R[0][3]}`],
        ['Fair price:', T`${F(G, 2)} - ${F(C, 2)} = ${F(G - C, 2)}`],
        ['If default is almost certain, expected loss is nearly the loss given default: then it is no longer probability, but recovery that has to be analysed.', null],
      ]);
    }
    upd();
  }

  function vizMerton(root) {
    const f = frame(root, 'Equity is a call option on the company', 'Debt with face value 80, due in one payment.');
    const V = slider(f.ctr, { label: 'Value of assets', min: 40, max: 200, step: 2, value: 100, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of assets', min: 0.1, max: 0.6, step: 0.01, value: 0.28, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Years to maturity', min: 1, max: 8, step: 1, value: 4, format: n0 }, upd);
    const r = 0.04;
    function upd() {
      const m = mer(V.value, 80, s.value, r, t.value), X = linspace(5, 200, 100);
      draw(f.plot, { height: 220, x: { domain: [0, 200], label: 'Value of assets', format: n0 }, y: { domain: [0, 150], label: 'Value today', format: n0 }, legend: [{ label: 'equity', color: C1 }, { label: 'debt', color: C4 }], series: [{ type: 'vline', value: 80, color: MUTED }, { type: 'line', data: X.map(x => [x, mer(x, 80, s.value, r, t.value).E]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, mer(x, 80, s.value, r, t.value).B]), color: C4, width: 3 }, { type: 'points', data: [[V.value, m.E]], color: C1, r: 6 }, { type: 'points', data: [[V.value, m.B]], color: C4, r: 6 }] });
      f.out.innerHTML = `<span>Equity: <b>${n1(m.E)}</b></span><span>Debt: <b>${n1(m.B)}</b></span><span>Credit spread: <b>${bp(m.s)}</b></span><span>Default probability (risk-neutral): <b>${p0(1 - N(m.d2))}</b></span>`;
      explain(f.calc, [
        ['Two auxiliary quantities:', T`d_1 = \frac{\ln(${V.value}/80) + (0.04 + ${F(s.value, 2)}^2/2)\cdot ${t.value}}{${F(s.value, 2)}\sqrt{${t.value}}} = ${F(m.d1, 3)},\quad d_2 = ${F(m.d2, 3)}`],
        ['Equity as a call:', T`${V.value}\cdot ${F(N(m.d1), 3)} - 80e^{-0.04\cdot ${t.value}}\cdot ${F(N(m.d2), 3)} = ${F(m.E, 1)}`],
        ['Debt = assets − equity:', T`${V.value} - ${F(m.E, 1)} = ${F(m.B, 1)}`],
        ['The put sold by lenders = CVA:', T`80e^{-0.04\cdot ${t.value}} - ${F(m.B, 1)} = ${F(m.put, 1)}`],
        ['Spread:', T`\frac{\ln(80/${F(m.B, 1)})}{${t.value}} - 4\% = ${P(m.s, 2)}`],
        ['Volatility is good for owners, and bad for lenders. A company near the edge therefore likes to gamble with lenders’ money.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Capital structure arbitrage: the share and the bond say different things', 'Assets 100, debt 80, four years, risk-free rate 4%. The share price implies one spread, the bond market shows another.');
    const s = slider(f.ctr, { label: 'Asset volatility implied by the share', min: 0.15, max: 0.45, step: 0.01, value: 0.28, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Spread in the bond market', min: 0.01, max: 0.15, step: 0.0025, value: 0.065, format: bp }, upd);
    const v = slider(f.ctr, { label: 'Value of assets changes by', min: -0.15, max: 0.15, step: 0.01, value: -0.05, format: sp(p0) }, upd);
    function upd() {
      const m = mer(100, 80, s.value, 0.04, 4), PB = 80 * Math.exp(-(0.04 + b.value) * 4), h = (1 - N(m.d1)) / N(m.d1), up = b.value > m.s, k = up ? 1 : -1, m2 = mer(100 * (1 + v.value), 80, s.value, 0.04, 4), conv = k * (m.B - PB), dB = k * (m2.B - m.B), dE = -k * h * (m2.E - m.E);
      f.plot.innerHTML = bars([['Convergence of the bond', conv, C3], ['Bond, from assets', dB, C4], ['Share hedge, from assets', dE, C1], ['Total', conv + dB + dE, C5]].map(([l, x, c]) => ({ label: l, ...mid(x, 4), color: x < 0 ? C2 : c, text: g2(x) })));
      f.out.innerHTML = `<span>Spread implied by the share: <b>${bp(m.s)}</b></span><span>Trade: <b>${Math.abs(b.value - m.s) < 0.0005 ? 'none' : up ? 'buy the bond, short the share' : 'short the bond, buy the share'}</b></span><span>Hedge ratio: <b>${n2(h)}</b></span>`;
      explain(f.calc, [
        ['Bond price in the market and in the model:', T`80e^{-(0.04 + ${F(b.value, 4)})\cdot 4} = ${F(PB, 2)}\ \text{against}\ ${F(m.B, 2)}`],
        [up ? 'The bond pays a higher spread than the share suggests: the bond is cheap relative to the share.' : 'The bond pays a lower spread than the share suggests: the bond is expensive relative to the share.', null],
        ['Hedge ratio: change in bond value for a unit change in equity:', T`\frac{\partial D}{\partial E} = \frac{1 - N(d_1)}{N(d_1)} = \frac{${F(1 - N(m.d1), 3)}}{${F(N(m.d1), 3)}} = ${F(h, 3)}`],
        ['The two legs almost cancel if the value of the company changes, so what remains is convergence. For large moves the ratio changes, and has to be readjusted.', null],
      ]);
    }
    upd();
  }

  function vizMa(root) {
    const f = frame(root, 'Merger arbitrage: how likely does the market think the deal is?', 'Offer: 20 in cash + 0.5 acquirer share per target share. Acquirer share: 64. Without the deal the target is worth 38.');
    const p = slider(f.ctr, { label: 'Target’s price now', min: 38, max: 52, step: 0.25, value: 49, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'Months to closing', min: 1, max: 18, step: 1, value: 6, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Your estimate of success', min: 0, max: 1, step: 0.01, value: 0.9, format: p0 }, upd);
    function upd() {
      const O = 52, g = (O - p.value) / p.value, im = (p.value - 38) / 14, e = q.value * O + (1 - q.value) * 38 - p.value, ann = (1 + g) ** (12 / t.value) - 1;
      f.plot.innerHTML = bars([{ label: 'Success', ...mid(O - p.value, 3), color: C3, text: g2(O - p.value) }, { label: 'Failure', ...mid(38 - p.value, 3), color: C2, text: g2(38 - p.value) }, { label: 'Expected', ...mid(e, 3), color: C1, text: g2(e) }]);
      f.out.innerHTML = `<span>Spread: <b>${p1(g)}</b>, yearly <b>${p1(ann)}</b></span><span>Probability in the price: <b>${p0(im)}</b></span><span>Decision: <b>${e > 0 ? 'buy' : 'stay away'}</b></span>`;
      explain(f.calc, [
        ['Value of the offer:', T`20 + 0.5\cdot 64 = 52`],
        ['Gross spread:', T`\frac{52 - ${F(p.value, 2)}}{${F(p.value, 2)}} = ${P(g, 1)}`],
        ['Implied probability:', T`\frac{${F(p.value, 2)} - 38}{52 - 38} = ${P(im, 0)}`],
        ['Expected gain:', T`${F(q.value, 2)}\cdot 52 + ${F(1 - q.value, 2)}\cdot 38 - ${F(p.value, 2)} = ${F(e, 2)}`],
        ['Position: long one target share, short 0.5 acquirer share, so the acquirer’s price does not matter. Small gains often, big loss rarely: like a sold put.', null],
      ]);
    }
    upd();
  }

  function vizFul(root) {
    const f = frame(root, 'Buying the fulcrum security: from debt to ownership', 'Senior loan 400, bond 300 (million). In the reorganisation the loan remains, bonds are exchanged for all the new shares.');
    const p = slider(f.ctr, { label: 'Purchase price of the bond', min: 10, max: 90, step: 1, value: 42, format: v => n0(v) + ' %' }, upd);
    const v = slider(f.ctr, { label: 'Company value at exit', min: 300, max: 1000, step: 10, value: 640, format: mln }, upd);
    const t = slider(f.ctr, { label: 'Years', min: 1, max: 5, step: 0.5, value: 2.5, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Costs of the proceedings', min: 0, max: 80, step: 5, value: 25, format: mln }, upd);
    function upd() {
      const I = 3 * p.value, g = x => Math.max(0, x - 400 - c.value), W = g(v.value), M = W / I, r = M > 0 ? M ** (1 / t.value) - 1 : -1, X = linspace(300, 1000, 120);
      draw(f.plot, { height: 210, x: { domain: [300, 1000], label: 'Company value at exit, million', format: n0 }, y: { domain: [0, 620], label: 'Value of the class, million', format: n0 }, series: [{ type: 'hline', value: I, color: C4 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, Math.min(300, g(x))]), color: MUTED, width: 1.5, dash: '5 4' }, { type: 'points', data: [[v.value, W]], color: C3, r: 7 }], legend: [{ label: 'with new shares', color: C1 }, { label: 'as a bond', color: MUTED }, { label: 'purchase price', color: C4 }] });
      f.out.innerHTML = `<span>Cost: <b>${n0(I)} million</b></span><span>Result: <b>${n0(W)} million, ${n2(M)}×</b></span><span>IRR: <b>${M > 0 ? h1(r) : 'total loss'}</b></span>`;
      explain(f.calc, [
        ['Purchase of the class:', T`300\cdot ${F(p.value / 100, 2)} = ${F(I, 0)}`],
        ['Value of new shares:', T`\max(0;\ ${v.value} - 400 - ${c.value}) = ${F(W, 0)}`],
        M > 0 ? ['Return:', T`\left(\frac{${F(W, 0)}}{${F(I, 0)}}\right)^{1/${F(t.value, 1)}} - 1 = ${P(r, 1)}`] : ['Nothing remains for the class: value broke in the senior loan.', null],
        ['As a bond, gain ends at face value; as an owner it does not. This is why long-term investors choose the class where the value breaks. Voting needs a stake: above one third it can block a plan, above two thirds it can carry it in its class.', null],
      ]);
    }
    upd();
  }

  function vizConv(root) {
    const f = frame(root, 'Convertible arbitrage: buying volatility cheaply', 'Convertible: bond value 85, right to one share at 100 for three years, true volatility 35%. Share: 90; risk-free rate 4%.');
    const i = slider(f.ctr, { label: 'Volatility implied in the convertible’s price', min: 0.15, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Shares sold short', min: 0, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Share price changes by', min: -0.5, max: 0.5, step: 0.05, value: -0.2, format: sp(p0) }, upd);
    function upd() {
      const c0 = bs(90, 100, i.value, 0.04, 3), g = (x, k) => bs(x, 100, 0.35, 0.04, 3).c - c0.c - k * (x - 90), X = linspace(45, 135, 90), x0 = 90 * (1 + s.value), a = X.map(x => [x, g(x, h.value)]), b = X.map(x => [x, g(x, 0)]), y = [...a, ...b].map(d => d[1]), d = N(bs(90, 100, 0.35, 0.04, 3).d1);
      draw(f.plot, { height: 220, x: { domain: [45, 135], label: 'Share price', format: n0 }, y: { domain: [Math.min(...y) - 2, Math.max(...y) + 2], label: 'Result after price correction', format: n0 }, legend: [{ label: 'hedged', color: C1 }, { label: 'only the convertible', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: b, color: C4, width: 2 }, { type: 'line', data: a, color: C1, width: 3 }, { type: 'points', data: [[x0, g(x0, h.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Price paid: <b>${n1(85 + c0.c)}</b></span><span>Neutral hedge: <b>${n2(d)} share</b></span><span>Result: <b>${g1(g(x0, h.value))}</b>, without hedge ${g1(g(x0, 0))}</span>`;
      explain(f.calc, [
        ['Option in the convertible at the paid and at the true volatility:', T`${F(c0.c, 1)}\ \text{and}\ ${F(bs(90, 100, 0.35, 0.04, 3).c, 1)}`],
        ['Result = change of the option − shares sold short · change of price:', T`${F(bs(x0, 100, 0.35, 0.04, 3).c - c0.c, 1)} - ${F(h.value, 2)}\cdot(${F(x0 - 90, 1)}) = ${F(g(x0, h.value), 1)}`],
        ['The hedged curve bends upwards: it gains from large moves in either direction. Credit risk remains (bond value 85); that is hedged with a CDS, interest rate risk with a swap.', null],
      ]);
    }
    upd();
  }

  function vizVal(root) {
    const f = frame(root, 'What is a distressed company worth?', 'Debt: senior loan 200, bond 250 (million). Two scenarios: reorganisation or liquidation.');
    const c = slider(f.ctr, { label: 'Free cash flow after reorganisation', min: 10, max: 80, step: 2, value: 44, format: mln }, upd);
    const w = slider(f.ctr, { label: 'Cost of capital', min: 0.08, max: 0.2, step: 0.005, value: 0.13, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Lasting growth', min: 0, max: 0.03, step: 0.005, value: 0.01, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Liquidation value', min: 50, max: 400, step: 10, value: 230, format: mln }, upd);
    const q = slider(f.ctr, { label: 'Probability of liquidation', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const G = c.value / (w.value - g.value), a = v => Math.min(200, v), b = v => Math.min(250, Math.max(0, v - 200)), o = v => Math.max(0, v - 450), E = k => (1 - q.value) * k(G) + q.value * k(l.value);
      f.plot.innerHTML = table(['', 'Reorganisation', 'Liquidation', 'Expected', 'Of face value'], [['Company', n0(G), n0(l.value), n0(E(x => x)), '–'], ['Senior loan', n0(a(G)), n0(a(l.value)), n0(E(a)), p0(E(a) / 200)], ['Bond', n0(b(G)), n0(b(l.value)), n0(E(b)), p0(E(b) / 250)], ['Equity', n0(o(G)), n0(o(l.value)), n0(E(o)), '–']], [2]);
      f.out.innerHTML = `<span>Expected value of the bond: <b>${n1(E(b) / 2.5)} per 100</b></span>`;
      explain(f.calc, [
        ['Value as a going concern:', T`\frac{${c.value}}{${P(w.value, 1)} - ${P(g.value, 1)}} = ${F(G, 0)}`],
        ['Bond in the two scenarios:', T`${F(b(G), 0)}\ \text{and}\ ${F(b(l.value), 0)}`],
        ['Expected:', T`${F(1 - q.value, 2)}\cdot ${F(b(G), 0)} + ${F(q.value, 2)}\cdot ${F(b(l.value), 0)} = ${F(E(b), 0)}`],
        ['A single going concern DCF would be too optimistic: with liquidation there is no terminal value. Classes have to be valued scenario by scenario, never from the average company value.', null],
      ]);
    }
    upd();
  }

  function vizZ(root) {
    const f = frame(root, 'Altman’s Z-score: how close is failure?', 'Total assets 1,000 million, sales 900 million.');
    const a = slider(f.ctr, { label: 'Working capital', min: -200, max: 300, step: 10, value: 40, format: mln }, upd);
    const b = slider(f.ctr, { label: 'Retained earnings', min: -300, max: 500, step: 10, value: 60, format: mln }, upd);
    const c = slider(f.ctr, { label: 'EBIT', min: -100, max: 200, step: 5, value: 45, format: mln }, upd);
    const d = slider(f.ctr, { label: 'Equity’s market value / liabilities', min: 0, max: 3, step: 0.05, value: 0.35, format: n2 }, upd);
    function upd() {
      const v = [1.2 * a.value / 1000, 1.4 * b.value / 1000, 3.3 * c.value / 1000, 0.6 * d.value, 0.9], Z = v.reduce((x, y) => x + y, 0);
      f.plot.innerHTML = bars([...['Liquidity', 'Accumulated profit', 'Profitability', 'Market cushion', 'Asset turnover'].map((l, i) => ({ label: l, ...mid(v[i], 15), color: v[i] < 0 ? C2 : C1, text: g2(v[i]) })), { label: 'Z-score', ...mid(Z, 15), color: Z < 1.8 ? C2 : Z < 3 ? C4 : C3, text: g2(Z) }]);
      f.out.innerHTML = `<span>Z = <b>${n2(Z)}</b>: <b>${Z < 1.8 ? 'distress zone (below 1.8)' : Z < 3 ? 'grey zone (1.8–3.0)' : 'safe zone (above 3.0)'}</b></span>`;
      explain(f.calc, [
        ['Weighted sum of five ratios:', T`\small 1.2\cdot ${F(a.value / 1000, 3)} + 1.4\cdot ${F(b.value / 1000, 3)} + 3.3\cdot ${F(c.value / 1000, 3)} + 0.6\cdot ${F(d.value, 2)} + 1.0\cdot 0.9 = ${F(Z, 2)}`],
        ['This is a reduced-form model: it does not explain why a company fails, only compares it with companies that did. The structural (Merton) model starts from assets and debt.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3mp/special', level: 'III',
    kicker: 'CFA Level III pathway · Private Markets',
    title: 'Private Special Situations',
    lead: 'A bond at 40, a merger waiting for approval, a share and a bond which contradict each other: special situations are where others must sell. In this chapter we follow a company through distress, and learn who earns on it and how.',
    tex: T`E = \htmlClass{c-beta}{\max(V - D;\ 0)},\quad D_T = \htmlClass{c-prem}{D - \max(D - V;\ 0)}`,
    legend: [['c-beta', 'owners hold a call'], ['c-prem', 'lenders have sold a put']],
    story: [
      ['ss-what', '<path d="M8 14 L34 26 L52 20 L74 50 L88 44 L112 58" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="74" cy="50" r="8" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'What is special?', 'Distress, mergers, risks'],
      ['ss-dist', '<path d="M14 54 V24 H46 V54 M46 54 V12 H78 V54 M78 54 V34 H106 V54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 54 H112" stroke="var(--hero-accent)" stroke-width="4"/>', 'Distressed debt', 'Way out, court, strategies'],
      ['ss-cplx', '<path d="M8 54 H56 L108 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 54 L56 14 H108" fill="none" stroke="currentColor" stroke-width="4"/>', 'Complex situations', 'Merton, arbitrage'],
      ['ss-dd', '<circle cx="48" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="4"/><path d="M62 42 L88 58" stroke="var(--hero-accent)" stroke-width="7"/>', 'Due diligence, valuation', 'Scenarios, Z-score, role'],
    ],
    secs: [
      ['ss-theory', 'Theory', 'Theory: earning from forced selling', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Special situation</b><p>Investment around an event: distress, merger, spin-off.</p></div>
<div><b>Distressed debt</b><p>Debt whose full repayment is doubtful.</p></div>
<div><b>Actual / technical default</b><p>Missed payment / breached condition.</p></div>
<div><b>Restructuring</b><p>New terms for old debt, in or out of court.</p></div>
<div><b>Automatic stay</b><p>Creditors’ claims are suspended from the filing.</p></div>
<div><b>DIP financing</b><p>New loan to a company in proceedings, with top priority.</p></div>
<div><b>Fulcrum security</b><p>Class in which the value of the company runs out.</p></div>
<div><b>CVA</b><p>Present value of expected credit loss.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1974 <b>Robert Merton</b> noticed that a share is an option: owners receive what remains above the debt, but cannot lose more than their stake. <b>Edward Altman</b> had constructed the Z-score in 1968, and later measured the returns of defaulted bonds. Investors such as <b>Howard Marks</b> built a business on it: when everyone has to sell, the question is not whether the company is good, but whether it is cheap. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Banks, insurers and bond funds often must sell when a rating falls or a payment is missed, regardless of price. This creates a <b>dislocation</b>: price falls below value. Whoever has patient capital, legal knowledge and appetite for negotiation buys. The return comes from price recovery, not from interest.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Selling is forced, not informed.</b> If sellers know something, the price is not cheap.</p>
<p><b>2. Rank is respected.</b> Courts and negotiations sometimes decide differently.</p>
<p><b>3. Time can be estimated.</b> A year’s delay may halve the IRR.</p>
<p><b>4. Models describe the relation between share and bond.</b> Merton’s debt has a single maturity; reality is more complicated.</p>
</div>`],
      ['ss-what', 'What is special?', 'Features of special situations', T`
<viz which>
<table class="t"><tr><th>Risk</th><th>In distress</th></tr>
<tr><td>Credit</td><td>default probability approaches 100%; recovery matters. Separate short-term liquidity from long-term solvency</td></tr>
<tr><td>Investor’s liquidity</td><td>forced sale, delisting</td></tr>
<tr><td>Operating</td><td>employees, suppliers, customers leave</td></tr>
<tr><td>Legal</td><td>lawsuits, costs, uncertain rank</td></tr>
<tr><td>Reputation</td><td>dismissals, heavily indebted poor countries (“vulture fund”)</td></tr></table>
<viz cva>
<viz ma>
<p>Mergers fail because of competition authorities, shareholders’ votes, financing, unfavourable news discovered, or falling share prices. The bond of a target may gain from a <b>change-of-control</b> clause: it has to be repurchased at a fixed price.</p>
<p><b>Governments in distress:</b> they cannot be sued without consent and cannot be liquidated, so the end is restructuring, often together with an international institution. Debt in foreign currency, few export products and a fixed exchange rate raise the danger. In a <b>debt-for-nature swap</b> the debt is bought back cheaply, and part of the saving goes to nature conservation.</p>`],
      ['ss-dist', 'Distressed debt', 'Distressed debt: causes, ways out, strategies', T`
<p><b>Usual thresholds:</b> bond spread above 1,000 basis points; loan price below 90%; share price near the exchange’s minimum.</p>
<p><b>Causes:</b> too much debt; fall in value of assets or new liabilities (lawsuit, product recall); weak operation; outdated business model; loss of confidence (accounting scandal).</p>
<table class="t"><tr><th>Way out</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td>Extension, waiver</td><td>quick</td><td>only buys time</td></tr>
<tr><td>Sale of assets</td><td>cash</td><td>low price, weaker business</td></tr>
<tr><td>Secured loan, new shares</td><td>liquidity</td><td>dilutes, worsens the rank of others</td></tr>
<tr><td>Repurchase, exchange of bonds</td><td>less debt</td><td>needs cash or consent (“holdouts”)</td></tr>
<tr><td>Debt for equity</td><td>debt disappears</td><td>old owners lose control</td></tr></table>
<deal ch11>
<table class="t"><tr><th>Path</th><th>What happens?</th></tr>
<tr><td>Out of court</td><td>cheap and quick, but practically everybody must agree</td></tr>
<tr><td>Prepackaged</td><td>plan agreed in advance; two thirds by amount and half by number in each class; weeks or months</td></tr>
<tr><td>Free-fall filing</td><td>without an agreement; expensive and long</td></tr>
<tr><td>Liquidation (US: Chapter 7)</td><td>trustee sells the assets, distribution by rank</td></tr></table>
<p>Transfers which harmed creditors in the two years before the filing may be reversed (<b>fraudulent conveyance</b>). US law favours survival of the company; Germany’s and Japan’s is traditionally friendlier to creditors.</p>
<viz ful>
<table class="t"><tr><th>Strategy</th><th>Horizon</th><th>What does it do?</th></tr>
<tr><td>Trading</td><td>6–12 months</td><td>fallen angels, forced sales, CDS</td></tr>
<tr><td>Active, without control</td><td>1–2 years</td><td>small stake, creditors’ committee</td></tr>
<tr><td>Control</td><td>2–3 years</td><td>at least a third (veto) or half; debt for equity, new management</td></tr></table>`],
      ['ss-cplx', 'Complex situations', 'Complex situations: options within the company', T`
<viz merton>
<div class="fgrid"><div class="fcard"><span class="flabel">Owners</span>$$E_T = \max(V_T - D;\ 0)$$</div><div class="fcard"><span class="flabel">Lenders</span>$$D - \max(D - V_T;\ 0)$$</div></div>
<viz cap>
<table class="t"><tr><th>What we see</th><th>What we do</th></tr>
<tr><td>bond spread &gt; spread implied by the share</td><td>buy the bond, short the share</td></tr>
<tr><td>bond spread &lt; implied spread</td><td>short the bond, buy the share</td></tr>
<tr><td>CDS spread &gt; implied spread</td><td>sell protection, short the share</td></tr>
<tr><td>CDS spread &lt; implied spread</td><td>buy protection, buy the share</td></tr></table>
<p><b>CDS basis</b> = CDS spread − bond spread. If it is negative: buy the bond with borrowed money, buy protection, swap the fixed coupon to floating. An <b>asset swap</b> removes interest rate risk, leaving the spread.</p>
<viz conv>`],
      ['ss-dd', 'Due diligence, valuation', 'Due diligence, valuation, role in the allocation', T`
<p><b>Little time, little information.</b> A short-term investor relies on public data: ratings, prices, debt/EBITDA. A long-term one builds up a stake gradually, and signs a confidentiality agreement for inside information, which on the other hand forbids trading. Always examine: contracts and rank, hidden subordination, court files, and the liquidation scenario.</p>
<viz z>
<viz val>
<table class="t"><tr><th>Method</th><th>What has to be corrected?</th></tr>
<tr><td>Discounted cash flow</td><td>lower cash flow, higher cost of capital, uncertain terminal value; debt at market value</td></tr>
<tr><td>Multiples</td><td>only if it returns to normal; use normalised EBITDA</td></tr>
<tr><td>Assets, liquidation</td><td>lower bound; forced sale discount, costs</td></tr>
<tr><td>Sum of the parts, real options</td><td>divisions may be sold separately</td></tr></table>
<table class="t"><tr><th></th><th>Private debt</th><th>Special situations</th></tr>
<tr><td>Source of return</td><td>interest, repayment</td><td>price recovery, control</td></tr>
<tr><td>Good time to invest</td><td>steady economy</td><td>recession</td></tr>
<tr><td>Manager’s knowledge</td><td>credit analysis</td><td>plus law, restructuring, operation</td></tr>
<tr><td>Role</td><td>income</td><td>return, diversification of timing</td></tr></table>
<p>Some funds call capital only if a certain event occurs (contingent fund), so the money does not lie idle.</p>`],
      ['ss-prac', 'In practice', 'How is it done in practice? A bond at 38', T`
<ol class="steps">
<li><b>News</b><span class="who">analyst</span><p>A shipyard’s rating falls to CCC; bond funds sell; price falls from 71 to 38.</p></li>
<li><b>Capital structure</b><p>Senior loan 180, bond 260, owed to suppliers 90 million.</p></li>
<li><b>Liquidation</b><p>Docks, cranes, land: 240 million net. For the bond about 17%.</p></li>
<li><b>Going concern</b><p>EBITDA of 62 million normalised at 6×: 372 million: 74% if suppliers are paid separately.</p></li>
<li><b>Scenarios</b><p>65% reorganisation, 35% liquidation: expected 54. Price: 38.</p></li>
<li><b>Purchase</b><span class="who">trader</span><p>In two months 95 million face value: 37% of the class, enough for a veto.</p></li>
<li><b>Negotiation</b><span class="who">lawyers</span><p>Prepackaged plan: bonds receive 88% of new shares; DIP loan of 40 million from us.</p></li>
<li><b>Exit</b><p>After 26 months a competitor buys the company: value of the stake 0.71 per euro of face value, 1.9×.</p></li>
</ol>`],
    ],
    deals: {
      ch11: { w: 740, h: 280, aria: 'Reorganisation under court protection', nodes: { D: { x: 370, y: 140, label: 'Company', sub: 'debtor in possession', kind: 'me', w: 170 }, C: { x: 370, y: 40, label: 'Court', sub: 'stay, approval', kind: 'mkt', w: 140 }, L: { x: 110, y: 215, label: 'DIP lender', sub: 'first in rank', kind: 'bank', w: 140 }, B: { x: 630, y: 215, label: 'Old creditors', sub: 'vote class by class', kind: 'bank', w: 160 } }, edges: [{ from: 'C', to: 'D', label: 'protection', color: 'c4' }, { from: 'L', to: 'D', label: 'fresh money', color: 'c1' }, { from: 'D', to: 'B', label: 'new shares', color: 'c3' }], caption: 'US Chapter 11: the company keeps operating, old claims are frozen, and the plan exchanges them for new debt or shares.' },
    },
    viz: { which: vizWhich, cva: vizCva, ma: vizMa, ful: vizFul, merton: vizMerton, cap: vizCap, conv: vizConv, z: vizZ, val: vizVal },
    qa: [
      ['Distinguish actual and technical default.', 'In an actual default the borrower misses interest or principal. In a technical default it breaches a condition, for example a leverage covenant, though it pays. After a technical default lenders may demand immediate repayment, but usually negotiate: waiver for a fee, higher interest or more collateral.', ['missed payment', 'breached covenant', 'negotiation']],
      ['Why may prices fall below value in distress?', 'Many holders must sell: banks because of capital, pension funds and bond funds because of rating limits. There are few buyers, information is uncertain, proceedings are long. Whoever can wait and understands legal rank is paid for providing liquidity and for expertise.', ['forced sale', 'few buyers', 'reward for patience and knowledge']],
      ['Explain equity and debt with options.', 'Shareholders have a call on the company’s assets with a strike equal to the debt’s face value. Lenders hold a risk-free bond and have sold a put. The value of the put is the present value of expected loss, i.e. the CVA. Rising volatility increases both options: it helps owners and harms lenders.', ['call', 'risk-free bond − put', 'volatility']],
      ['How does capital structure arbitrage work?', 'A model calculates the credit spread implied by the share price. If the bond’s spread is higher, the bond is relatively cheap: buy it and short the share in the hedge ratio. Profit comes when the two spreads converge, whichever direction the company moves. Risks: model error, widening of the gap, illiquidity.', ['implied spread', 'long cheap, short expensive', 'hedge ratio']],
      ['How is the role of special situations in the allocation different from that of private debt?', 'Private debt gives regular income with moderate risk; special situations give price gains depending on events and the manager. They find most opportunities in recessions, so they complement private debt over time. In return they carry higher uncertainty, legal and reputational risk, and demand a specialised manager.', ['income versus price gain', 'recession', 'specialised manager']],
    ],
    probs: [
      ['Expected loss (3 points)', 'One-year zero-coupon bond, face value 100, default probability 30%, recovery 35%, risk-free rate 4%. CVA, fair price, yield?', [
        ['CVA', T`$$\frac{100\cdot 0.3\cdot 0.65}{1.04} = 18.75$$`],
        ['Price', T`$$96.15 - 18.75 = 77.40$$`],
        ['Yield', T`$$100/77.40 - 1 = 29.2\%;\ \text{expected return only } 4\%$$`]]],
      ['Merger (4 points)', 'All-cash offer of 60; the target trades at 56; without the deal it is worth 42. Closing in 4 months. Implied probability? You estimate 85%. Expected gain? Annualised spread?', [
        ['Implied', T`$$\frac{56 - 42}{60 - 42} = 77.8\%$$`],
        ['Expected gain', T`$$0.85\cdot 60 + 0.15\cdot 42 - 56 = 1.30$$`],
        ['Annualised', T`$$(60/56)^{3} - 1 = 23.0\%$$`]]],
      ['Fulcrum (5 points)', 'First-lien loan 250, bond 200, subordinated 100 (million). Company value 380, costs 20. Recovery per class? Which is the fulcrum? The fund buys 40% of the bonds at 45. Return if the plan gives this recovery after 18 months?', [
        ['Distribution', T`$$360:\ 250;\ 110;\ 0$$`],
        ['Recovery', T`$$100\%;\ 55\%;\ 0\%$$`],
        ['Fulcrum', 'The bond. With 40% the fund can block a plan.'],
        ['Return', T`$$55/45 = 1.22\times;\quad 1.222^{1/1.5} - 1 = 14.3\%$$`]]],
      ['Merton (4 points)', 'Assets 150, debt 120 due in 2 years, r = 3%, N(d₁) = 0.86, N(d₂) = 0.79. Equity, debt, value of the put, hedge ratio?', [
        ['Equity', T`$$150\cdot 0.86 - 120e^{-0.06}\cdot 0.79 = 129 - 89.28 = 39.72$$`],
        ['Debt', T`$$110.28$$`],
        ['Put', T`$$113.01 - 110.28 = 2.73$$`],
        ['Ratio', T`$$0.14/0.86 = 0.163$$`]]],
      ['Evaluate (4 points)', 'An analyst: “The bond yields 34% at a price of 48, so our expected return is 34%.” Two objections, and a better method.', [
        ['Yield is a promise', 'It assumes payment of every coupon and the face value; in distress that is the best case.'],
        ['Time', 'Payments stop during proceedings, and duration is uncertain.'],
        ['Better', 'Recovery by scenario and rank, probabilities, time and costs: expected IRR.']]],
    ],
    vignette: '<p><b>Case.</b> The special situations team of <b>Ravnsborg</b> follows two companies.</p><p><b>Tessaly Foods</b>: pays regularly, but its leverage exceeds the limit in the contract. Capital structure: senior loan 300, bond 200 (million). Value as a going concern 420, in liquidation 280; probabilities 70% and 30%. The bond trades at 44. The team’s model shows a credit spread of 9% from the share price, while the bond market shows 13%.</p><p><b>Oriel Systems</b>: a competitor offers 30 in cash and 0.25 own share (price 80) for each share. Oriel trades at 47; without the deal it would be worth 35.</p>',
    mcq: [
      ['Tessaly’s situation is:', ['technical default', 'actual default', 'liquidation'], 0, 'It breaches a covenant.'],
      ['Expected recovery of Tessaly’s bond:', ['42%', '60%', '39%'], 0, '0.7·120/200 + 0.3·0.'],
      ['Compared with the market price, buying only on the basis of expected recovery is:', ['not attractive', 'attractive', 'neutral by definition'], 0, '42 < 44.'],
      ['The bond’s spread of 1,300 bp in itself means that:', ['by custom the bond is distressed', 'the company has defaulted', 'the bond is mispriced for certain'], 0, 'Threshold: 1,000 bp.'],
      ['The capital structure arbitrage trade in Tessaly:', ['buy the bond, short the share', 'short the bond, buy the share', 'buy both'], 0, '13% > 9%.'],
      ['The fulcrum security in the going concern scenario:', ['the bond', 'the senior loan', 'the shares'], 0, 'Value runs out there.'],
      ['Stake in the class with which Ravnsborg can surely block a plan:', ['more than one third', '10%', 'exactly 25%'], 0, 'Two thirds are needed by amount.'],
      ['Value of the offer per Oriel share:', ['50', '30', '110'], 0, '30 + 0.25·80.'],
      ['Implied probability of the merger:', ['80%', '94%', '20%'], 0, '12/15.'],
      ['To hedge the arbitrage in Oriel, for every share bought:', ['0.25 of the acquirer’s share is sold short', '1 acquirer share is bought', '0.25 of the target’s share is sold'], 0, 'Each share brings 0.25 of the acquirer’s shares. Selling them now fixes their value, so only the risk of the deal failing remains.'],
      ['Financing with top rank during court proceedings is:', ['DIP financing', 'mezzanine debt', 'a dividend recapitalisation'], 0, 'Debtor-in-possession financing is ranked first by the court, since without fresh money the company could not continue.'],
      ['In Merton’s model higher asset volatility:', ['raises the value of equity and lowers that of debt', 'lowers both', 'raises both'], 0, 'Equity is a call on the assets and gains from volatility. Creditors have sold a put, so their claim loses the same amount.'],
    ],
    sum: {
      formulas: [['CVA', T`$\sum PV(EE_t\cdot PD_t\cdot LGD)$`, ''], ['equity (Merton)', T`$E = V\cdot N(d_1) - De^{-rT}N(d_2)$`, 'call'], ['debt', T`$D_0 = V - E = De^{-rT} - \text{put}$`, ''], ['hedge ratio', T`$\frac{1 - N(d_1)}{N(d_1)}$`, 'bond / equity'], ['implied probability of a merger', T`$\frac{P - P_{fail}}{P_{offer} - P_{fail}}$`, ''], ['CDS basis', T`$s_{CDS} - s_{bond}$`, 'negative: buy bond + protection']],
      mistakes: [['High yield = high expected return.', 'It counts on full payment.'], ['The cheapest class is the best.', 'What matters is where the value breaks.'], ['Recovery from the average company value.', 'Scenario by scenario, then the average.'], ['Default = liquidation.', 'It often ends in agreement.']],
      terms: [['fallen angel', 'bond falling out of investment grade'], ['holdout', 'creditor who does not accept the exchange'], ['prepack', 'plan agreed before filing'], ['liquidation', 'end of the company, sale of its assets'], ['reserve currency', 'currency held by other central banks'], ['dislocation', 'price far from value because of forced trades']],
      goals: [['Features of special situations', '<a href="#ss-what">Part 1</a>, T1, P1–P2'], ['Distressed debt, financing, strategies', '<a href="#ss-dist">Part 2</a>, T2, P3'], ['Complex situations', '<a href="#ss-cplx">Part 3</a>, T3–T4, P4'], ['Due diligence and valuation', '<a href="#ss-dd">Part 4</a>, P5'], ['Risk, return, allocation', '<a href="#ss-dd">Part 4</a>, T5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3mp/debt">Private Debt</a>. Next: <a href="#/cfa3mp/realestate">Private Real Estate Investments</a>.',
    },
    defs: { E: ['Value of equity', ''], V: ['Value of the company’s assets', ''], D: ['Debt', 'Face value; with index 0: value today.'], N: ['Normal distribution function', 'Probability-like weight between 0 and 1.'], r: ['Risk-free rate', ''], T: ['Time to maturity', 'In years.'], EE: ['Expected exposure', ''], PD: ['Probability of default in the period', ''], L: ['Loss given default', ''], P: ['Price', 'now; offer: value of the offer; fail: without the deal.'], s: ['Credit spread', 'in the CDS or in the bond market.'], d: ['Auxiliary quantity of the option formula', ''] },
    symbols: [['E', 'E'], ['E_T', 'E'], ['V', 'V'], ['V_T', 'V'], ['D', 'D'], ['D_0', 'D'], ['D_T', 'D'], ['N', 'N'], ['d_1', 'd'], ['d_2', 'd'], ['EE_t', 'EE'], ['PD_t', 'PD'], ['LGD', 'L'], ['P', 'P'], ['P_{fail}', 'P'], ['P_{offer}', 'P'], ['s_{CDS}', 's'], ['s_{bond}', 's']],
    terms: [['CDS', 'Credit default swap: insurance against default.'], ['fallen angels', 'Bonds downgraded from investment grade to high yield.'], ['holdouts', 'Creditors who refuse an exchange, hoping for full payment.'], ['spin-off', 'Separation of a division into an independent company.'], ['asset swap', 'Bond + swap: fixed coupon exchanged for floating.'], ['confidentiality agreement', 'Promise not to pass on or trade on information received.'], ['terminal value', 'Value of all cash flows after the forecast period.'], ['creditors’ committee', 'Body representing unsecured creditors in the proceedings.']],
  });
})();
