/* CFA Level III pathway · Private Wealth · Investment Planning
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h2 = sp(p2), g0 = sp(n0), g1 = sp(n1), g2 = sp(n2), th = v => n0(v) + ' thousand', yr = v => n0(v) + ' years';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  function vizBond(root) {
    const f = frame(root, 'When does a bond portfolio earn its starting yield?', 'Duration is held constant by rebalancing. The yield changes by the same amount each year.');
    const d = slider(f.ctr, { label: 'Modified duration', min: 1, max: 12, step: 0.5, value: 6, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'Starting yield', min: 0.02, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Change of yield a year', min: 0.0005, max: 0.004, step: 0.0005, value: 0.002, format: v => n0(v * 1e4) + ' bp up or down' }, upd);
    const h = slider(f.ctr, { label: 'Horizon', min: 1, max: 25, step: 1, value: 5, format: yr }, upd);
    function upd() {
      const g = (n, s) => y.value + s * c.value * ((n + 1) / 2 - d.value), X = Array.from({ length: 25 }, (_, i) => i + 1), Y = X.flatMap(n => [g(n, 1), g(n, -1)]), N = 2 * d.value - 1;
      draw(f.plot, { height: 220, x: { domain: [1, 25], label: 'Horizon, years', format: n0 }, y: { domain: [Math.min(...Y) - 0.003, Math.max(...Y) + 0.003], label: 'Average yearly return', format: p0 }, legend: [{ label: 'yields rise', color: C2 }, { label: 'yields fall', color: C3 }], series: [{ type: 'hline', value: y.value, color: MUTED }, { type: 'vline', value: Math.min(25, 2 * d.value), color: C4 }, { type: 'line', data: X.map(n => [n, g(n, 1)]), color: C2, width: 3 }, { type: 'line', data: X.map(n => [n, g(n, -1)]), color: C3, width: 3 }, { type: 'points', data: [[h.value, g(h.value, 1)]], color: C2, r: 6 }, { type: 'points', data: [[h.value, g(h.value, -1)]], color: C3, r: 6 }] });
      f.out.innerHTML = `<span>If yields rise: <b>${p2(g(h.value, 1))}</b></span><span>If they fall: <b>${p2(g(h.value, -1))}</b></span><span>The two meet near twice the duration: <b>${n0(2 * d.value)} years</b></span>`;
      explain(f.calc, [
        ['Return of a year = yield − duration · change of yield. First year, rising yields:', T`${P(y.value + c.value, 2)} - ${F(d.value, 1)}\cdot ${P(c.value, 2)} = ${P(g(1, 1), 2)}`],
        ['Price loss each year, but a yield which is higher every year; average over the horizon:', T`${P(y.value, 2)} + ${P(c.value, 2)}\cdot\left(\frac{${h.value} + 1}{2} - ${F(d.value, 1)}\right) = ${P(g(h.value, 1), 2)}`],
        ['The two effects cancel at about 2 · duration. For a 12-year goal therefore a duration of about 6 is the most predictable.', null],
      ]);
    }
    upd();
  }

  function vizCme(root) {
    const f = frame(root, 'Building an expected return from parts', 'High-yield bonds and shares.');
    const y = slider(f.ctr, { label: 'High-yield: yield to maturity', min: 0.03, max: 0.14, step: 0.0025, value: 0.08, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Default probability', min: 0, max: 0.12, step: 0.0025, value: 0.035, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Shares: dividend yield', min: 0, max: 0.06, step: 0.0025, value: 0.025, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Dividend growth', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'P/E with 10-year real earnings (CAPE)', min: 8, max: 45, step: 1, value: 28, format: n0 }, upd);
    function upd() {
      const H = (1 - q.value) * y.value - q.value * 0.6, r = (20 / c.value) ** 0.1 - 1, E = d.value + g.value + r, k = 330;
      f.plot.innerHTML = bars([['High yield: coupon part', (1 - q.value) * y.value, C1], ['Default losses', -q.value * 0.6, C2], ['High yield together', H, C3], ['Dividend', d.value, C1], ['Growth', g.value, C4], ['Return of P/E to 20', r, C5], ['Shares together', E, C3]].map(([l, v, col]) => ({ label: l, ...mid(v, k), color: v < 0 ? C2 : col, text: h2(v) })));
      f.out.innerHTML = `<span>High-yield bonds: <b>${p2(H)}</b></span><span>Shares: <b>${p2(E)}</b></span>`;
      explain(f.calc, [
        ['High-yield bonds with a loss given default of 60%:', T`(1 - ${F(q.value, 4)})\cdot ${P(y.value, 2)} - ${F(q.value, 4)}\cdot 60\% = ${P(H, 2)}`],
        ['If valuation returns to 20 within ten years:', T`\left(\frac{20}{${c.value}}\right)^{1/10} - 1 = ${P(r, 2)}`],
        ['Shares (rearranged Gordon model + valuation):', T`${P(d.value, 2)} + ${P(g.value, 2)} ${r < 0 ? '-' : '+'} ${P(Math.abs(r), 2)} = ${P(E, 2)}`],
        ['Dividends grow more slowly than the economy in the long run, because new companies and new shares take part of the growth.', null],
      ]);
    }
    upd();
  }

  function vizTax(root) {
    const f = frame(root, 'The state as a partner: how does tax change the best allocation?', 'Risk-free return 3%, shares 7.5% with 17% volatility. Same tax on every return, losses fully deductible.');
    const g = slider(f.ctr, { label: 'Risk aversion', min: 1, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const U = (w, x) => (1 - x) * (0.03 + 0.045 * w) - g.value / 2 * (w * 0.17 * (1 - x)) ** 2, o = x => 0.045 / (g.value * 0.0289 * (1 - x)), X = linspace(0, 1.5, 80), a = o(0), b = o(t.value), Y = X.flatMap(w => [U(w, 0), U(w, t.value)]);
      draw(f.plot, { height: 210, x: { domain: [0, 1.5], label: 'Shares in the portfolio', format: p0 }, y: { domain: [Math.max(-0.05, Math.min(...Y)), Math.max(...Y) * 1.08 + 0.001], label: 'Utility', format: p1 }, legend: [{ label: 'without tax', color: C4 }, { label: 'after tax', color: C1 }], series: [{ type: 'line', data: X.map(w => [w, U(w, 0)]), color: C4, width: 2.5 }, { type: 'line', data: X.map(w => [w, U(w, t.value)]), color: C1, width: 3 }, ...(a <= 1.5 ? [{ type: 'points', data: [[a, U(a, 0)]], color: C4, r: 7 }] : []), ...(b <= 1.5 ? [{ type: 'points', data: [[b, U(b, t.value)]], color: C1, r: 7 }] : [])] });
      f.out.innerHTML = `<span>Best without tax: <b>${p0(a)}</b></span><span>After tax: <b>${p0(b)}</b></span><span>Behaves as if risk aversion were <b>${n2(g.value * (1 - t.value))}</b></span>`;
      explain(f.calc, [
        ['After-tax utility:', T`(1 - t)\left(\mu - \frac{\gamma}{2}(1 - t)\sigma^2\right)`],
        ['Optimal share weight without tax:', T`\frac{7.5\% - 3\%}{${F(g.value, 1)}\cdot 0.17^2} = ${P(a, 0)}`],
        ['With tax:', T`\frac{4.5\%}{${F(g.value, 1)}\cdot 0.17^2\cdot(1 - ${F(t.value, 2)})} = ${P(b, 0)}`],
        ['The state takes a part of the gains, but also of the losses, so it shares the risk. This holds only if losses can really be deducted.', null],
      ]);
    }
    upd();
  }

  function vizConc(root) {
    const f = frame(root, 'Concentrated position: how much to sell, if tax is due?', 'Wealth 5 million, of which one share 3 million (40% volatility, 6% return). Diversified: 7%, 15%. Correlation 0.5. Risk aversion 4. In two years the client moves to a country where gains are not taxed.');
    const s = slider(f.ctr, { label: 'Sell now', min: 0, max: 1, step: 0.05, value: 0.4, format: v => p0(v) + ' of the position' }, upd);
    const b = slider(f.ctr, { label: 'Cost base', min: 0, max: 1, step: 0.05, value: 0.2, format: v => p0(v) + ' of the price' }, upd);
    const t = slider(f.ctr, { label: 'Capital gains tax', min: 0, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Harvested losses available', min: 0, max: 1, step: 0.1, value: 0, format: v => n1(v) + ' million' }, upd);
    function upd() {
      const g = x => { const X = Math.max(0, 3 * x * (1 - b.value) - l.value) * t.value, W = 5 - X, w = 3 * (1 - x) / W, m = w * 0.06 + (1 - w) * 0.07, v = (w * 0.4) ** 2 + ((1 - w) * 0.15) ** 2 + 2 * w * (1 - w) * 0.4 * 0.15 * 0.5; return { X, w, m, v: Math.sqrt(v), u: m - 2 * v - X / 5 / 2 }; }, X = linspace(0, 1, 50), Y = X.map(x => [x, g(x).u]), best = Y.reduce((a, q) => q[1] > a[1] ? q : a), c = g(s.value);
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Part sold', format: p0 }, y: { domain: [Math.min(...Y.map(q => q[1])) - 0.01, best[1] + 0.01], label: 'Utility a year, after tax', format: p0 }, series: [{ type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [best], color: C4, r: 6 }, { type: 'points', data: [[s.value, c.u]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Tax now: <b>${n2(c.X)} million</b></span><span>Weight of the share: <b>${p0(c.w)}</b></span><span>Volatility: <b>${p1(c.v)}</b></span><span>Best sale: <b>${p0(best[0])}</b></span>`;
      explain(f.calc, [
        ['Tax:', T`\max(0;\ 3\cdot ${F(s.value, 2)}\cdot(1 - ${F(b.value, 2)}) - ${F(l.value, 1)})\cdot ${F(t.value, 2)} = ${F(c.X, 2)}`],
        ['Remaining weight:', T`\frac{3\cdot(1 - ${F(s.value, 2)})}{5 - ${F(c.X, 2)}} = ${P(c.w, 0)}`],
        ['The tax is spread over the two years, and compared with the yearly gain of lower risk. What is kept until the move will escape the tax. Without such a move the later tax would have to be counted too, and selling now would be worth even more.', null],
        ['A complementary portfolio of other sectors reduces risk at once, and its harvested losses pay the tax of the sale step by step.', null],
      ]);
    }
    upd();
  }

  function vizFund(root) {
    const f = frame(root, 'Funding ratio: will the money be enough for the promises to ourselves?', 'All assets (with human capital) against all planned spending and bequests.');
    const a = slider(f.ctr, { label: 'Assets', min: 1, max: 12, step: 0.1, value: 6.3, format: v => n1(v) + ' million' }, upd);
    const l = slider(f.ctr, { label: 'Liabilities', min: 1, max: 10, step: 0.1, value: 5.4, format: v => n1(v) + ' million' }, upd);
    const ra = slider(f.ctr, { label: 'Return on assets', min: -0.3, max: 0.3, step: 0.01, value: -0.1, format: sp(p0) }, upd);
    const rl = slider(f.ctr, { label: 'Change of liabilities', min: -0.2, max: 0.2, step: 0.01, value: 0.04, format: sp(p0) }, upd);
    function upd() {
      const A = a.value * (1 + ra.value), L = l.value * (1 + rl.value), F0 = a.value / l.value, F1 = A / L, k = 100 / 16, S = a.value - l.value;
      f.plot.innerHTML = bars([{ label: 'Assets before', off: 0, w: a.value * k, color: C1, text: n2(a.value) }, { label: 'Liabilities before', off: 0, w: l.value * k, color: C2, text: n2(l.value) }, { label: 'Assets after', off: 0, w: A * k, color: C1, text: n2(A) }, { label: 'Liabilities after', off: 0, w: L * k, color: C2, text: n2(L) }]);
      f.out.innerHTML = `<span>Funding ratio: <b>${n2(F0)} → ${n2(F1)}</b> (${h1(F1 / F0 - 1)})</span><span>Surplus: <b>${g2(S)} → ${g2(A - L)} million</b></span>${S > 0.05 ? `<span>Leverage of the surplus: <b>${n1(a.value / S)}×</b></span>` : ''}`;
      explain(f.calc, [
        ['Ratio before and after:', T`\frac{${F(a.value, 1)}}{${F(l.value, 1)}} = ${F(F0, 3)};\qquad \frac{${F(A, 2)}}{${F(L, 2)}} = ${F(F1, 3)}`],
        ['Funding ratio return:', T`\frac{1 ${ra.value < 0 ? '-' : '+'} ${F(Math.abs(ra.value), 2)}}{1 ${rl.value < 0 ? '-' : '+'} ${F(Math.abs(rl.value), 2)}} - 1 = ${P(F1 / F0 - 1, 1)}`],
        ...(S > 0.05 ? [['With such leverage, assets may fall this much before the surplus is gone:', T`\frac{${F(S, 1)}}{${F(a.value, 1)}} = ${P(S / a.value, 0)}`]] : [['Shortfall: save more, work longer, spend less. More risk only if the client can bear it.', null]]),
        ['The funding ratio return does not depend on the starting ratio, so clients of different wealth can be compared.', null],
      ]);
    }
    upd();
  }

  function vizSave(root) {
    const f = frame(root, 'What is an early start worth?', 'The same amount at the beginning of each year until the age of 65.');
    const s = slider(f.ctr, { label: 'Starts at the age of', min: 20, max: 60, step: 1, value: 28, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Yearly saving', min: 1, max: 40, step: 1, value: 6, format: th }, upd);
    const r = slider(f.ctr, { label: 'Return', min: 0.01, max: 0.1, step: 0.005, value: 0.055, format: p1 }, upd);
    function upd() {
      const fv = a => c.value * ((1 + r.value) ** (65 - a) - 1) / r.value * (1 + r.value), V = fv(s.value), n = 65 - s.value, d = 0.72 / r.value, m = Math.min(n, Math.round(d)), half = c.value * ((1 + r.value) ** m - 1) / r.value * (1 + r.value) ** (n - m + 1), X = linspace(20, 60, 41), L = s.value + 10 <= 62 ? fv(s.value + 10) : null;
      draw(f.plot, { height: 200, x: { domain: [20, 60], label: 'Age at the start', format: n0 }, y: { domain: [0, fv(20) * 1.05], label: 'At 65, thousand', format: n0 }, series: [{ type: 'line', data: X.map(a => [a, fv(a)]), color: C1, width: 3 }, { type: 'points', data: [[s.value, V]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>At 65: <b>${n0(V)} thousand</b></span>${L ? `<span>If it starts ten years later: <b>${n0(L)}</b> (${p0(1 - L / V)} less)</span>` : ''}<span>Money doubles in about <b>${n1(d)} years</b></span><span>Share of the first ${m} payments: <b>${p0(half / V)}</b></span>`;
      explain(f.calc, [
        ['Future value (payments at the start of the year):', T`${c.value}\cdot\frac{${F(1 + r.value, 3)}^{${n}} - 1}{${F(r.value, 3)}}\cdot ${F(1 + r.value, 3)} = ${F(V, 0)}`],
        ['Rule of 72:', T`72 / ${F(r.value * 100, 1)} = ${F(d, 1)}\ \text{years}`],
        ['About half of the final wealth usually comes from the payments of the first doubling period.', null],
      ]);
    }
    upd();
  }

  function vizAnn(root) {
    const f = frame(root, 'Withdraw or buy an annuity? What if we live to 98?', 'Wealth at 65: 1,000 thousand. Withdrawal plan until the planned age; or part of the money buys a deferred annuity from 85.');
    const a = slider(f.ctr, { label: 'Plan until the age of', min: 75, max: 105, step: 1, value: 90, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Return', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Yearly increase', min: 0, max: 0.05, step: 0.005, value: 0.02, format: p1 }, upd);
    const x = slider(f.ctr, { label: 'Actual lifespan', min: 70, max: 105, step: 1, value: 98, format: n0 }, upd);
    const S85 = 0.52; // 65-ről 85-re a túlélés, szemléltető
    function upd() {
      const gr = n => Math.abs(r.value - g.value) < 1e-9 ? n / (1 + r.value) : (1 - ((1 + g.value) / (1 + r.value)) ** n) / (r.value - g.value), N = a.value - 65, C = 1000 / gr(N), q = (1 + g.value) / (1 + r.value);
      const P85 = S85 * q ** 20 * gr(11) * 1.15, C2v = 1000 / (gr(20) + P85), prem = C2v * P85, path = [], pathB = []; let W = 1000, B = 1000 - prem;
      for (let t = 0; t <= 40; t++) { path.push([65 + t, Math.max(0, W)]); pathB.push([65 + t, Math.max(0, B)]); W = W * (1 + r.value) - C * (1 + g.value) ** t; B = B * (1 + r.value) - (t < 20 ? C2v * (1 + g.value) ** t : 0); }
      draw(f.plot, { height: 210, x: { domain: [65, 105], label: 'Age', format: n0 }, y: { domain: [0, 1300], label: 'Wealth, thousand', format: n0 }, legend: [{ label: 'withdrawal only', color: C4 }, { label: 'with deferred annuity', color: C1 }], series: [{ type: 'vline', value: x.value, color: MUTED }, { type: 'line', data: path, color: C4, width: 3 }, { type: 'line', data: pathB, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Withdrawal only: <b>${n1(C)} thousand</b> in the first year${x.value > a.value ? `, <b>${x.value - a.value} years without money</b>` : ''}</span><span>With annuity: <b>${n1(C2v)} thousand</b>, for life (premium ${n0(prem)})</span>`;
      explain(f.calc, [
        ['First withdrawal, if the money must last exactly until the planned age:', Math.abs(r.value - g.value) < 1e-9 ? T`\frac{1{,}000\cdot ${F(1 + r.value, 3)}}{${N}} = ${F(C, 1)}` : T`1{,}000\cdot\frac{${F(r.value, 3)} - ${F(g.value, 3)}}{1 - (${F(1 + g.value, 3)}/${F(1 + r.value, 3)})^{${N}}} = ${F(C, 1)}`],
        ['If growth equals the return, the formula simplifies: present value = N · first payment / (1 + r).', null],
        ['The deferred annuity is cheap: about half of the buyers live to 85 (illustrative 52%), and payments are far away. The insurer pools the lifespan risk; its cost here is 15%, and its credit risk remains.', null],
      ]);
    }
    upd();
  }

  function vizWd(root) {
    const f = frame(root, 'Two withdrawal rules in good and bad markets', '1,000 thousand at 65, inflation 2%.');
    const r1 = slider(f.ctr, { label: 'Return in the first ten years', min: -0.06, max: 0.12, step: 0.005, value: 0, format: h1 }, upd);
    const r2 = slider(f.ctr, { label: 'Return afterwards', min: 0, max: 0.12, step: 0.005, value: 0.065, format: h1 }, upd);
    const p = slider(f.ctr, { label: 'First withdrawal in rule 1', min: 0.02, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    function upd() {
      let A = 1000, B = 1000; const a = [], b = []; let ruin = null;
      for (let t = 0; t < 35; t++) { const r = t < 10 ? r1.value : r2.value, ca = Math.min(A, 1000 * p.value * 1.02 ** t), e = Math.max(5, 25 - 0.72 * t), cb = B * Math.min(0.2, 1 / e); a.push([65 + t, ca / 1.02 ** t]); b.push([65 + t, cb / 1.02 ** t]); if (ruin === null && ca < 1000 * p.value * 1.02 ** t - 1e-6) ruin = 65 + t; A = (A - ca) * (1 + r); B = (B - cb) * (1 + r); }
      const M = Math.max(60, ...a.map(q => q[1]), ...b.map(q => q[1]));
      draw(f.plot, { height: 200, x: { domain: [65, 99], label: 'Age', format: n0 }, y: { domain: [0, M * 1.1], label: 'Real yearly spending, thousand', format: n0 }, legend: [{ label: 'indexed fixed amount', color: C4 }, { label: 'wealth / life expectancy', color: C1 }], series: [{ type: 'line', data: a, color: C4, width: 3 }, { type: 'line', data: b, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Rule 1: <b>${ruin ? 'money runs out at ' + ruin : 'lasts to 99'}</b></span><span>Rule 2: between <b>${n0(Math.min(...b.map(q => q[1])))}</b> and <b>${n0(Math.max(...b.map(q => q[1])))}</b> thousand, never zero</span>`;
      explain(f.calc, [
        ['Rule 1: known living standard, uncertain duration. Rule 2 in the first year:', T`\frac{1{,}000}{25} = 40`],
        ['Bad returns at the beginning (sequence risk) do much more harm than later, because withdrawals make the loss permanent.', null],
        ['Rule 2 withdraws at most 20%, and adapts to the market: no ruin, but living standard fluctuates.', null],
      ]);
    }
    upd();
  }

  function vizLog(root) {
    const f = frame(root, 'Arithmetic, geometric, logarithmic: which tells the truth?', 'Two-year return of a portfolio; the benchmark earns the same amount on average with less fluctuation.');
    const a = slider(f.ctr, { label: 'Portfolio, year 1', min: -0.5, max: 0.8, step: 0.01, value: 0.4, format: sp(p0) }, upd);
    const b = slider(f.ctr, { label: 'Portfolio, year 2', min: -0.5, max: 0.8, step: 0.01, value: -0.3, format: sp(p0) }, upd);
    const c = slider(f.ctr, { label: 'Benchmark deviates from the average by', min: 0, max: 0.3, step: 0.01, value: 0.05, format: v => '±' + p0(v) }, upd);
    function upd() {
      const m = (a.value + b.value) / 2, B = [m + c.value, m - c.value], R = [[a.value, b.value], B], g = x => Math.sqrt((1 + x[0]) * (1 + x[1])) - 1, l = x => (Math.log(1 + x[0]) + Math.log(1 + x[1])) / 2;
      f.plot.innerHTML = table(['', 'Arithmetic', 'Geometric', 'Logarithmic', '100 becomes'], [['Portfolio', h2(m), h2(g(R[0])), h2(l(R[0])), n1(100 * (1 + a.value) * (1 + b.value))], ['Benchmark', h2(m), h2(g(B)), h2(l(B)), n1(100 * (1 + B[0]) * (1 + B[1]))], ['Active', '+0.00%', h2(g(R[0]) - g(B)), h2(l(R[0]) - l(B)), '']], [2]);
      f.out.innerHTML = `<span>By arithmetic mean there is no difference; the client’s money differs by <b>${g1(100 * (1 + a.value) * (1 + b.value) - 100 * (1 + B[0]) * (1 + B[1]))}</b></span>`;
      explain(f.calc, [
        ['Geometric mean:', T`\sqrt{${F(1 + a.value, 2)}\cdot ${F(1 + b.value, 2)}} - 1 = ${P(g(R[0]), 2)}`],
        ['Mean of logarithmic returns:', T`\frac{${F(Math.log(1 + a.value), 4)} ${b.value < 0 ? '-' : '+'} ${F(Math.abs(Math.log(1 + b.value)), 4)}}{2} = ${P(l(R[0]), 2)}`],
        ['Fluctuation eats up return: geometric ≈ arithmetic − σ²/2. The Sharpe and information ratios calculated from logarithmic returns take this into account.', null],
      ]);
    }
    upd();
  }

  function vizBri(root) {
    const f = frame(root, 'Did the adviser’s advice help? Attribution in three parts', 'Former allocation: 50% shares, 50% bonds, index funds. Index returns: shares 10%, bonds 1%.');
    const w = slider(f.ctr, { label: 'Shares on the adviser’s proposal', min: 0, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Chosen share fund', min: -0.05, max: 0.25, step: 0.005, value: 0.085, format: h1 }, upd);
    const b = slider(f.ctr, { label: 'Chosen bond fund', min: -0.05, max: 0.08, step: 0.005, value: 0.02, format: h1 }, upd);
    function upd() {
      const d = w.value - 0.5, A = d * 0.1 - d * 0.01, S = 0.5 * (a.value - 0.1) + 0.5 * (b.value - 0.01), I = d * (a.value - 0.1) - d * (b.value - 0.01), k = 800;
      f.plot.innerHTML = bars([['Allocation', A, C4], ['Selection', S, C1], ['Interaction', I, C5], ['Active return', A + S + I, C3]].map(([l, v, c]) => ({ label: l, ...mid(v, k), color: v < 0 ? C2 : c, text: h2(v) })));
      f.out.innerHTML = `<span>Portfolio: <b>${p2(w.value * a.value + (1 - w.value) * b.value)}</b></span><span>Benchmark: <b>5.50%</b></span>`;
      explain(f.calc, [
        ['Allocation: difference of weights · index return:', T`${F(d, 2)}\cdot 10\% - (${F(d, 2)})\cdot 1\% = ${P(A, 2)}`],
        ['Selection: benchmark weight · difference of returns:', T`0.5\cdot(${P(a.value, 1)} - 10\%) + 0.5\cdot(${P(b.value, 1)} - 1\%) = ${P(S, 2)}`],
        ['Interaction: product of the two differences:', T`${F(d, 2)}\cdot(${P(a.value - 0.1, 1)}) - (${F(d, 2)})\cdot(${P(b.value - 0.01, 1)}) = ${P(I, 2)}`],
        ['If positions are not known, regression on factors (size, value, credit) replaces this decomposition.', null],
      ]);
    }
    upd();
  }

  function vizT(root) {
    const f = frame(root, 'How many years prove a manager’s skill?', '');
    const m = slider(f.ctr, { label: 'Average active return', min: 0.0025, max: 0.05, step: 0.0025, value: 0.015, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of active return', min: 0.01, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years observed', min: 1, max: 60, step: 1, value: 8, format: n0 }, upd);
    function upd() {
      const t = m.value / s.value * Math.sqrt(n.value), N = (2 * s.value / m.value) ** 2, X = linspace(0, 60, 60);
      draw(f.plot, { height: 200, x: { domain: [0, 60], label: 'Years', format: n0 }, y: { domain: [0, Math.max(3, m.value / s.value * Math.sqrt(60)) * 1.05], label: 't-statistic', format: n1 }, series: [{ type: 'hline', value: 2, color: C2 }, { type: 'line', data: X.map(x => [x, m.value / s.value * Math.sqrt(x)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, t]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>t = <b>${n2(t)}</b>: <b>${t > 2 ? 'significant' : 'not yet proved'}</b></span><span>Years needed: <b>${n0(Math.ceil(N - 1e-9))}</b></span>`;
      explain(f.calc, [
        ['t-statistic:', T`\sqrt{${n.value}}\cdot\frac{${P(m.value, 2)}}{${P(s.value, 1)}} = ${F(t, 2)}`],
        ['Years needed for t = 2:', T`\left(\frac{2\cdot ${P(s.value, 1)}}{${P(m.value, 2)}}\right)^2 = ${F(N, 0)}`],
        ['We cannot wait that long. Therefore process, people, fees and style have to be examined too, and statistical control schemes (CUSUM) signal earlier if something has changed.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3pw/investment', level: 'III',
    kicker: 'CFA Level III pathway · Private Wealth',
    title: 'Investment Planning',
    lead: 'The goals are known; now the portfolio has to be built, protected from tax, stretched over an uncertain lifespan, and its results examined honestly. This chapter goes through all four steps with the numbers of a private client.',
    tex: T`U = (1 - t)\left(\htmlClass{c-beta}{\mu} - \frac{\gamma}{2}(1 - t)\,\htmlClass{c-prem}{\sigma^2}\right)`,
    legend: [['c-beta', 'expected return'], ['c-prem', 'variance: the state bears a part']],
    story: [
      ['iv-alloc', '<circle cx="60" cy="32" r="25" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 32 V7 A25 25 0 0 1 81 46 Z" fill="var(--hero-accent)"/><path d="M60 32 L38 44" stroke="currentColor" stroke-width="4"/>', 'Allocation', 'Risk, expectations, utility'],
      ['iv-tax', '<rect x="14" y="10" width="92" height="44" fill="none" stroke="currentColor" stroke-width="4"/><path d="M74 10 V54" stroke="currentColor" stroke-width="4"/><path d="M80 32 H100" stroke="var(--hero-accent)" stroke-width="6"/>', 'Tax-efficient portfolio', 'After-tax utility, concentrated position'],
      ['iv-ret', '<path d="M8 54 L56 12 L112 50" fill="none" stroke="currentColor" stroke-width="4"/><path d="M56 12 V56" stroke="var(--hero-accent)" stroke-width="4"/>', 'Retirement', 'Funding ratio, saving, annuity'],
      ['iv-perf', '<path d="M12 50 L36 34 L58 42 L84 16 L108 24" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 54 L108 36" stroke="currentColor" stroke-width="3"/>', 'Evaluating results', 'Log returns, attribution, proof'],
    ],
    secs: [
      ['iv-theory', 'Theory', 'Theory: four decisions about one life', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Capital market expectations</b><p>Forecast of returns, risks and correlations.</p></div>
<div><b>CAPE</b><p>Price / average real earnings of ten years.</p></div>
<div><b>Utility</b><p>Return − penalty for risk.</p></div>
<div><b>Tax drag</b><p>Return lost to taxes.</p></div>
<div><b>Funding ratio</b><p>Assets / liabilities, with implicit ones too.</p></div>
<div><b>Accumulation / decumulation</b><p>Saving / spending stage.</p></div>
<div><b>Longevity risk</b><p>Outliving our money.</p></div>
<div><b>Attribution</b><p>Splitting active return by its sources.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The surprising idea that a tax may make investors take <b>more</b> risk comes from <b>Evsey Domar</b> and <b>Richard Musgrave</b> (1944): the state is a silent partner. The attribution model was published by <b>Gary Brinson</b>, <b>Randolph Hood</b> and <b>Gilbert Beebower</b> in 1986; their famous result, that allocation explains most of the fluctuation, has been misunderstood ever since: it is about variation over time, not about the size of returns. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>For an institution the horizon is infinite, tax is low, and the statistics are long. For a private person none of these is true: life is finite, tax takes a large bite, and there are only a few decades. Therefore after-tax thinking, matching with own liabilities, and modesty in judging managers are worth more than a refined forecast.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Losses are deductible.</b> The state shares the risk only then.</p>
<p><b>2. Returns can be forecast from starting values.</b> Yield for bonds is a good guide; CAPE for shares only in the long run.</p>
<p><b>3. Risk tolerance is stable.</b> In a crisis it often falls just when it is needed.</p>
<p><b>4. The insurer pays.</b> The annuity is only as good as the company behind it.</p>
</div>`],
      ['iv-alloc', 'Allocation', 'Allocation and investments for a private client', T`
<p><b>How do we measure tolerance?</b> Questionnaire (the wording changes the answer), continuing conversation (how did they become rich? what did they do in the last crisis?), goals-based division, and simulation, which shows the consequences in money.</p>
<h3>Capital market expectations</h3>
<p>Past return is a poor forecast: a bond which gained in the first year must yield less in the second. Better starting points are the yield, valuation and growth.</p>
<viz bond>
<viz cme>
<p><b>Risks:</b> historical covariance contains estimation error, so it is shrunk towards our own view. For illiquid assets smoothed data have to be corrected; for a venture fund with n independent companies and leverage k we may begin with a small company’s volatility: k · σ/√n.</p>
<p><b>Optimisation</b> is a starting point; it is followed by constraints (limits, no short selling), preferences of the client, tactical views, and matching with liabilities (surplus = assets − liabilities, reviewed at least yearly).</p>
<viz fund>`],
      ['iv-tax', 'Taxes', 'Tax-efficient investing', T`
<viz tax>
<table class="t"><tr><th>Asset</th><th>Usual tax treatment (differs by country)</th></tr>
<tr><td>Bond</td><td>interest and amortised discount: ordinary income; US municipal interest: exempt</td></tr>
<tr><td>Share</td><td>long-term gain and qualified dividend: lower rate</td></tr>
<tr><td>Derivative</td><td>by contract; may depend on the underlying position</td></tr>
<tr><td>Currency, crypto</td><td>ordinary gain, or like property</td></tr>
<tr><td>Real estate</td><td>depreciation reduces tax, may be recaptured at sale</td></tr>
<tr><td>Fund, partnership</td><td>passes the tax on to investors</td></tr>
<tr><td>Trust</td><td>may be a separate taxpayer, high rate early</td></tr></table>
<deal desk>
<p><b>Central dealing for the family:</b> all accounts are seen together, so there is no accidental wash sale; the lots with the highest cost are sold first; different tax brackets of family members are used; trades fit the common policy.</p>
<p><b>Direct indexing</b> holds the shares of the index one by one, so losses can be harvested while the pre-tax return stays close to the index. <b>Customisation</b> starts from the client’s goals instead of a benchmark.</p>
<viz conc>
<p>Known, unrealised gains are a certain deduction in the utility function, they do not increase variance. A tax-aware optimiser trades less.</p>`],
      ['iv-ret', 'Retirement', 'Planning for retirement', T`
<viz save>
<viz wd>
<viz ann>
<p><b>Why do few people buy annuities?</b> High costs, credit risk of the insurer, loss of control, and adverse selection: those expecting a long life buy, so it is dearer. A <b>deferred annuity</b> (for example from 85) covers precisely the tail of longevity for little money.</p>
<table class="t"><tr><th>Innovation</th><th>Idea</th></tr>
<tr><td>Modern tontine</td><td>common fund, lifelong income, longevity pooled among members</td></tr>
<tr><td>Retirement security bond</td><td>state-issued, deferred, inflation-linked income (Brazil)</td></tr>
<tr><td>Combined insurance</td><td>annuity + long-term care: whoever falls ill lives a shorter time, so the risks offset each other</td></tr></table>
<p><b>Law and jurisdiction:</b> age limits and penalties of pension accounts, obligatory withdrawals, recognition of a foreign pension account, social security agreements, taxation after moving abroad: these have to be checked before a decision.</p>`],
      ['iv-perf', 'Results', 'Evaluating the investment programme', T`
<viz log>
<table class="t"><tr><th>Measure</th><th>What does it show?</th></tr>
<tr><td>Sharpe ratio</td><td>excess return / volatility</td></tr>
<tr><td>Information ratio</td><td>active return / its volatility</td></tr>
<tr><td>Sortino ratio</td><td>only downside deviation counts</td></tr>
<tr><td>Value at risk, expected shortfall</td><td>loss exceeded with a given probability / the average of those</td></tr></table>
<p>Monthly ratios are converted to yearly ones by multiplying by $\sqrt{12}$, if months are independent. A good benchmark leaves behind an active return without autocorrelation and without systematic sources.</p>
<viz bri>
<viz t>
<p><b>Selecting and monitoring managers:</b> does the philosophy make sense and fit the client? Are fees like an option (gain from success, no loss from failure)? Is there enough data? If there is a problem: find the cause, talk, and only then terminate.</p>`],
      ['iv-prac', 'In practice', 'How is it done in practice? The yearly review', T`
<ol class="steps">
<li><b>News of life</b><span class="who">adviser</span><p>The client (57) has inherited 400 thousand, and would like to retire two years earlier.</p></li>
<li><b>Funding ratio</b><p>1.12 last year, 1.06 now with earlier retirement and the inheritance.</p></li>
<li><b>Expectations</b><p>Bonds 4.3%, shares 6.2%: the starting yield is higher than a year ago.</p></li>
<li><b>Allocation</b><p>Shares 60 → 50%; duration 7 for the first 14 years of retirement.</p></li>
<li><b>Tax</b><span class="who">trading desk</span><p>Highest-cost lots sold; harvested losses cover two thirds of the gain.</p></li>
<li><b>Longevity</b><p>Offers for an annuity from 85: 9% of wealth.</p></li>
<li><b>Results</b><p>−0.4% against the benchmark: allocation +0.3, selection −0.6, interaction −0.1.</p></li>
<li><b>Managers</b><p>Bond manager: five years, t = −0.9. Not proof; but the style has changed: talks.</p></li>
</ol>`],
    ],
    deals: {
      desk: { w: 740, h: 280, aria: 'Central dealing for the accounts of a family', nodes: { A: { x: 105, y: 45, label: 'Joint account', kind: 'me', w: 140 }, B: { x: 105, y: 135, label: 'Pension account', kind: 'me', w: 150 }, C: { x: 105, y: 225, label: 'Trust for children', kind: 'me', w: 150 }, D: { x: 385, y: 135, label: 'Central desk', sub: 'tax lots, limits', kind: 'bank', w: 150 }, M: { x: 640, y: 135, label: 'Market', kind: 'mkt', w: 110 } }, edges: [{ from: 'A', to: 'D', label: 'needs', color: 'c1' }, { from: 'B', to: 'D', label: 'needs', color: 'c1' }, { from: 'C', to: 'D', label: 'needs', color: 'c1' }, { from: 'D', to: 'M', label: 'one order', color: 'c3' }], caption: 'One place sees every account, so what one sells at a loss the other does not buy on the same day.' },
    },
    viz: { bond: vizBond, cme: vizCme, tax: vizTax, conc: vizConc, fund: vizFund, save: vizSave, ann: vizAnn, wd: vizWd, log: vizLog, bri: vizBri, t: vizT },
    qa: [
      ['How can the return of a constant-duration bond portfolio be forecast?', 'Over a horizon of about twice the duration, average return is close to the starting yield, whatever happens to yields: the price loss is made up by higher reinvestment yields, and vice versa. So for a horizon of T years a duration of T/2 gives the most predictable result. For high-yield bonds expected default losses must be subtracted.', ['2 × duration', 'price versus reinvestment', 'default losses']],
      ['Why may an investor who pays tax hold more risky assets?', 'Tax reduces return and volatility in the same proportion, so variance falls by the square of (1 − t). In the utility function the investor behaves as if risk aversion were γ(1 − t). The state takes over part of the risk. Condition: losses are deductible, and every asset is taxed equally.', ['return × (1 − t)', 'variance × (1 − t)²', 'lower effective risk aversion']],
      ['How would you handle a large concentrated position?', 'Compare the tax due now with the yearly benefit of lower risk. Options: gradual sale over several tax years, sale of high-cost lots first, a complementary portfolio of other sectors, harvesting its losses to offset the gain, hedging with options, or charitable gift. The client’s emotional ties and insider rules matter, too.', ['tax versus risk', 'gradual, complementary portfolio', 'harvested losses']],
      ['Compare systematic withdrawals and annuities.', 'Withdrawals preserve control and possible inheritance, but market, longevity and inflation risk stay with the client. An annuity guarantees lifelong income, but gives up control, has costs and the credit risk of the insurer. A good compromise is withdrawal until an advanced age combined with a cheap deferred annuity.', ['control versus guarantee', 'longevity risk', 'deferred annuity as a combination']],
      ['Why is it difficult to prove a manager’s skill, and what can be done?', 'The t-statistic grows only with the square root of time: with 1.5% active return and 5% volatility it takes about 44 years to reach 2. Therefore attribution, consistency of style, soundness of the process, people and fees have to be examined, and statistical control methods used. A single bad year is not a reason to terminate.', ['√N', 'decades', 'process, style, fees']],
    ],
    probs: [
      ['Expected returns (4 points)', '(a) High-yield index: yield 7.5%, default 3% a year, recovery 40%. (b) Shares: dividend yield 2.2%, dividend growth 4.4%, valuation falls by 1% a year. (c) What duration for a goal 9 years away?', [
        ['High yield', T`$$0.97\cdot 7.5\% - 0.03\cdot 60\% = 5.48\%$$`],
        ['Shares', T`$$2.2 + 4.4 - 1.0 = 5.6\%$$`],
        ['Duration', T`$$9/2 = 4.5$$`]]],
      ['After-tax allocation (4 points)', 'Excess return of shares 4%, volatility 18%, risk aversion 3, tax 30% on everything. Optimal share weight without and with tax? What if losses are not deductible?', [
        ['Without', T`$$\frac{0.04}{3\cdot 0.0324} = 41\%$$`],
        ['With', T`$$41.2\%/0.7 = 59\%$$`],
        ['Not deductible', 'The state shares only the gain: the argument fails, and shares become less attractive.']]],
      ['Funding ratio (3 points)', 'Assets 4.2 million, liabilities 4.0 million. In a year assets return 6%, withdrawals 0.2 million; liabilities +4%, and 0.2 million is paid. Ratio before, after, funding ratio return?', [
        ['Before', T`$$1.050$$`],
        ['After', T`$$\frac{4.2\cdot 1.06 - 0.2}{4.0\cdot 1.04 - 0.2} = \frac{4.252}{3.96} = 1.074$$`],
        ['Return', T`$$1.074/1.050 - 1 = 2.3\%$$`]]],
      ['Attribution (5 points)', 'Benchmark: 60% shares (7%), 40% bonds (3%). Portfolio: 50% shares (8%), 50% bonds (2.5%). The three effects and the active return?', [
        ['Allocation', T`$$-0.1\cdot 7\% + 0.1\cdot 3\% = -0.40\%$$`],
        ['Selection', T`$$0.6\cdot 1\% + 0.4\cdot(-0.5\%) = +0.40\%$$`],
        ['Interaction', T`$$-0.1\cdot 1\% + 0.1\cdot(-0.5\%) = -0.15\%$$`],
        ['Active', T`$$5.25\% - 5.40\% = -0.15\%$$`]]],
      ['Annuity (4 points)', 'Wealth of 800 thousand at 65, lifespan 28 years, return 3.5%, payments growing by 3.5%. First and last payment? Recommend something against living longer.', [
        ['First', T`$$\frac{800\cdot 1.035}{28} = 29.6\ \text{thousand}$$`],
        ['Last', T`$$29.57\cdot 1.035^{27} = 74.9\ \text{thousand}$$`],
        ['Recommendation', 'Deferred annuity from about 88–90 with a small part of the wealth, from a strong insurer, inflation-linked if possible.']]],
    ],
    vignette: '<p><b>Case.</b> <b>Helene Roth</b> (62) has 3.6 million of investments; the present value of her planned spending is 3.2 million. She will retire in three years. Tax is 25% on every return, losses are deductible. Risk aversion is 5; the excess return of shares is 4.5%, volatility 16%.</p><p>Her bond portfolio has a yield of 4.2%, and has to finance a spending in 10 years. Half of her wealth is in the shares of her former employer with a very low cost base.</p><p>Last year the benchmark (50% shares, 50% bonds) had returns of 12% and 2%. Helene’s adviser held 60% shares with 11% and 40% bonds with 3% return.</p>',
    mcq: [
      ['Helene’s funding ratio:', ['1.125', '0.889', '1.40'], 0, '3.6/3.2.'],
      ['How much may assets fall before the surplus disappears?', ['11%', '25%', '40%'], 0, '0.4/3.6.'],
      ['Optimal weight of shares without tax:', ['35%', '56%', '28%'], 0, '0.045/(5·0.0256).'],
      ['Optimal weight of shares after tax:', ['47%', '26%', '35%'], 0, '35.2%/0.75.'],
      ['Duration giving the most predictable result for the 10-year spending:', ['5', '10', '2.5'], 0, 'Half of the horizon.'],
      ['Then the expected return of the bond portfolio for the 10 years is about:', ['4.2%', '8.4%', '2.1%'], 0, 'The starting yield.'],
      ['Allocation effect of the adviser:', ['+1.0%', '+0.5%', '0.0%'], 0, '0.1·12% − 0.1·2%.'],
      ['Selection effect:', ['0.0%', '−1.0%', '+1.0%'], 0, '0.5·(−1%) + 0.5·1%.'],
      ['Interaction effect:', ['−0.2%', '+0.2%', '0.0%'], 0, '0.1·(−1%) − 0.1·1%.'],
      ['The best first step for the concentrated position:', ['a complementary portfolio and gradual sale, with harvested losses', 'immediate sale of everything regardless of tax', 'purchase of further shares'], 0, 'A complementary portfolio reduces the risk without tax, and gradual sales are offset by harvested losses. An immediate sale would trigger the full tax.'],
      ['Lifelong income from 85 for a small premium is provided by:', ['a deferred annuity', 'a two-year bond', 'direct indexing'], 0, 'It only pays from a high age and thus insures precisely the danger of living longer than the money lasts. Since many never receive it, it is cheap.'],
      ['If the adviser’s active return is 1% with 4% volatility, how many years are needed for t = 2?', ['64', '8', '16'], 0, '(2·4/1)².'],
    ],
    sum: {
      formulas: [['high-yield return', T`$(1 - q)y - q\cdot LGD$`, 'q: default probability'], ['share return', T`$\frac{D_1}{P_0} + g$`, '+ change in valuation'], ['after-tax utility', T`$(1 - t)\left(\mu - \frac{\gamma}{2}(1 - t)\sigma^2\right)$`, ''], ['funding ratio return', T`$\frac{1 + r_A}{1 + r_L} - 1$`, ''], ['growing annuity, if growth = return', T`$PV = \frac{N\cdot C_1}{1 + r}$`, ''], ['t-statistic', T`$\sqrt{N}\cdot\frac{\bar{r}}{s}$`, '']],
      mistakes: [['Duration = horizon for the most predictable return.', 'Half of the horizon, if duration is kept constant.'], ['Tax makes everyone more cautious.', 'With deductible losses the opposite is true.'], ['Selection with the portfolio’s weight.', 'With the benchmark’s; the rest is interaction.'], ['Good arithmetic mean = more money.', 'Compounding needs the geometric mean.']],
      terms: [['adverse selection', 'those with higher risk are the ones who buy insurance'], ['tax lot', 'units bought at the same time and price'], ['sequence risk', 'danger of early bad returns'], ['tontine', 'common fund with lifelong payments'], ['shrinkage', 'mixing historical data with a prior view'], ['CUSUM', 'cumulative sum control method']],
      goals: [['Allocation for private clients', '<a href="#iv-alloc">Part 1</a>, T1, P1, P3'], ['Tax efficiency', '<a href="#iv-tax">Part 2</a>, T2–T3, P2'], ['Retirement', '<a href="#iv-ret">Part 3</a>, T4, P5'], ['Evaluation of the programme', '<a href="#iv-perf">Part 4</a>, T5, P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pw/planning">Wealth Planning</a>. Next: <a href="#/cfa3pw/preserving">Preserving the Wealth</a>.',
    },
    defs: { U: ['Utility', ''], t: ['Tax rate', ''], mu: ['Expected return', ''], ga: ['Risk aversion', ''], s: ['Volatility', 'Its square is the variance.'], q: ['Default probability', ''], y: ['Yield to maturity', ''], L: ['Loss given default', ''], D: ['Next year’s dividend', ''], P: ['Price today', ''], g: ['Growth of dividends', ''], rA: ['Return on assets', 'After contributions and withdrawals.'], rL: ['Change of liabilities', ''], PV: ['Present value', ''], N: ['Number of years', ''], C: ['First payment', ''], r: ['Return', ''], rb: ['Average (active) return', ''], sd: ['Standard deviation of returns', ''] },
    symbols: [['U', 'U'], ['t', 't'], ['\\mu', 'mu'], ['\\gamma', 'ga'], ['\\sigma^2', 's'], ['\\sigma', 's'], ['q', 'q'], ['y', 'y'], ['LGD', 'L'], ['D_1', 'D'], ['P_0', 'P'], ['g', 'g'], ['r_A', 'rA'], ['r_L', 'rL'], ['PV', 'PV'], ['N', 'N'], ['C_1', 'C'], ['r', 'r'], ['\\bar{r}', 'rb'], ['s', 'sd']],
    terms: [['Gordon model', 'Value from a constantly growing dividend.'], ['wash sale', 'Repurchase within the prohibited period; the tax loss is denied.'], ['adverse selection', 'Those with the higher risk are the ones who buy insurance.'], ['autocorrelation', 'Dependence of a return on the former ones.'], ['CUSUM', 'Cumulative sum control: signals a change in performance early.'], ['municipal interest', 'Interest on bonds of US states and cities.'], ['social security', 'State pension and insurance system.']],
  });
})();
