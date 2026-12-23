/* CFA Level III pathway · Private Wealth · Preserving the Wealth
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h2 = sp(p2), g0 = sp(n0), g1 = sp(n1), g2 = sp(n2), th = v => n0(v) + ' thousand', yr = v => n0(v) + ' years';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });
  // Gompertz-szerű szemléltető túlélés: feltételes valószínűség a kiinduló kortól
  const surv = (from, to, m = 88, b = 10) => Math.exp(Math.exp((from - m) / b) - Math.exp((to - m) / b));
  const ann = (r, n) => r === 0 ? n : (1 - (1 + r) ** -n) / r;

  const vizResp = root => caseLab(root, 'Which response fits the risk?', 'Consider probability and impact together.', [
    ['A family house could burn down. The chance is small, the damage would be half of the family’s wealth.', 0, '', 'Low probability, high impact: transfer it to an insurer.'],
    ['The son would like to take part in illegal street races.', 1, '', 'High probability, high impact: avoid it altogether.'],
    ['Small falls are frequent on the wet stairs of the family hotel.', 2, '', 'High probability, low impact: mitigate, for example with non-slip flooring.'],
    ['A telephone worth 600 might be lost; wealth is 9 million.', 3, '', 'Low probability, low impact: accept it, insurance would only cost money.'],
    ['An adviser, the only earner of the family, might die early.', 0, '', 'Life insurance transfers the loss of human capital.'],
    ['A loan with floating interest could become unpayable in a rare rate shock. The bank offers a fixed rate.', 0, '', 'A contract, such as a fixed-rate loan, also transfers risk.'],
  ], ['Transfer', 'Avoid', 'Mitigate', 'Accept']);

  function vizHC(root) {
    const f = frame(root, 'Is your salary a bond or a share?', 'Working until 65. Salary grows by 1% above inflation. Survival is taken into account.');
    const a = slider(f.ctr, { label: 'Age', min: 22, max: 64, step: 1, value: 38, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Yearly salary', min: 20, max: 300, step: 5, value: 90, format: th }, upd);
    const v = slider(f.ctr, { label: 'Riskiness of the salary (0 = civil servant, 1 = broker)', min: 0, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'Financial wealth', min: 0, max: 3000, step: 50, value: 1200, format: th }, upd);
    function upd() {
      const r = 0.02 + 0.06 * v.value, hc = x => { let q = 0; for (let t = 1; x + t <= 65; t++) q += surv(x, x + t) * s.value * 1.01 ** t / (1 + r) ** t; return q; }, H = hc(a.value), X = linspace(22, 64, 42), tot = H + w.value, need = (0.6 * tot - v.value * H) / Math.max(1, w.value);
      draw(f.plot, { height: 200, x: { domain: [22, 65], label: 'Age', format: n0 }, y: { domain: [0, hc(22) * 1.08], label: 'Human capital, thousand', format: n0 }, series: [{ type: 'area', data: X.map(x => [x, hc(x)]), base: 0, color: C1 }, { type: 'line', data: X.map(x => [x, hc(x)]), color: C1, width: 3 }, { type: 'points', data: [[a.value, H]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Human capital: <b>${n0(H)} thousand</b>, <b>${p0(H / tot)}</b> of total wealth</span><span>${w.value ? `Share weight in the financial portfolio for 60% risky total wealth: <b>${p0(Math.max(0, Math.min(1, need)))}</b>${need > 1 ? ' (limit reached)' : need < 0 ? ' (salary is too risky in itself)' : ''}` : 'No financial wealth yet'}</span>`;
      explain(f.calc, [
        ['Discount rate from the risk of the job:', T`2\% + ${F(v.value, 2)}\cdot 6\% = ${P(r, 1)}`],
        ['Human capital = salaries × probability of survival, discounted. The first term:', T`${F(surv(a.value, a.value + 1), 3)}\cdot\frac{${s.value}\cdot 1.01}{${F(1 + r, 3)}} = ${F(surv(a.value, a.value + 1) * s.value * 1.01 / (1 + r), 1)}`],
        ['Part of human capital which behaves like a share:', T`${F(v.value, 2)}\cdot ${F(H, 0)} = ${F(v.value * H, 0)}`],
        ['A broker’s salary falls together with the market, so the broker needs a safer portfolio than a civil servant of the same age.', null],
      ]);
    }
    upd();
  }

  function vizLong(root) {
    const f = frame(root, 'How much money does spending until death need?', 'Real yearly spending, weighted with the probability of being alive. Illustrative mortality.');
    const a = slider(f.ctr, { label: 'Age', min: 55, max: 80, step: 1, value: 66, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Yearly spending', min: 20, max: 200, step: 5, value: 70, format: th }, upd);
    const r = slider(f.ctr, { label: 'Real risk-free rate', min: 0, max: 0.04, step: 0.0025, value: 0.015, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Persons', min: 1, max: 2, step: 1, value: 2, format: n0 }, upd);
    const z = slider(f.ctr, { label: 'Safety reserve', min: 0, max: 4, step: 0.5, value: 2, format: v => n1(v) + ' years of spending' }, upd);
    function upd() {
      const q = t => { const p = surv(a.value, a.value + t); return b.value === 1 ? p : 1 - (1 - p) ** 2; }, X = Array.from({ length: 110 - a.value }, (_, i) => i + 1), V = X.reduce((s, t) => s + c.value * q(t) / (1 + r.value) ** t, 0), n90 = X.filter(t => q(t) >= 0.1).pop() || 1, R = z.value * c.value;
      draw(f.plot, { height: 200, x: { domain: [a.value, 110], label: 'Age', format: n0 }, y: { domain: [0, 1.02], label: b.value === 2 ? 'At least one alive' : 'Alive', format: p0 }, series: [{ type: 'hline', value: 0.1, color: MUTED }, { type: 'line', data: [[a.value, 1], ...X.map(t => [a.value + t, q(t)])], color: C1, width: 3 }, { type: 'points', data: [[a.value + n90, q(n90)]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Present value of spending: <b>${n0(V)} thousand</b></span><span>With the reserve: <b>${n0(V + R)}</b></span><span>With a chance of 10% it must last until <b>${a.value + n90}</b></span>`;
      explain(f.calc, [
        ...(b.value === 2 ? [['Probability that at least one of the two is alive after 20 years:', T`1 - (1 - ${F(surv(a.value, a.value + 20), 2)})^2 = ${F(q(20), 2)}`]] : [['Probability of being alive after 20 years:', T`${F(q(20), 2)}`]]),
        ['The 20th payment today:', T`\frac{${F(q(20), 2)}\cdot ${c.value}}{${F(1 + r.value, 4)}^{20}} = ${F(q(20) * c.value / (1 + r.value) ** 20, 1)}`],
        ['Sum of all plus the reserve:', T`${F(V, 0)} + ${F(R, 0)} = ${F(V + R, 0)}`],
        ['The expected value is enough only on average; those living long need more. That is why there is a reserve or an annuity.', null],
      ]);
    }
    upd();
  }

  function vizRuin(root) {
    const f = frame(root, 'Probability of ruin at different spending rates', 'Reciprocal gamma approximation of lifetime spending (formula of Milevsky and Robinson); illustrative.');
    const s = slider(f.ctr, { label: 'Spending', min: 0.02, max: 0.1, step: 0.0025, value: 0.045, format: v => p2(v) + ' of wealth' }, upd);
    const m = slider(f.ctr, { label: 'Real return', min: 0.01, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0.04, max: 0.22, step: 0.01, value: 0.12, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Median remaining lifespan', min: 8, max: 40, step: 1, value: 20, format: yr }, upd);
    // reciprok-gamma közelítés
    function gam(x) { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let q = 1.000000000190015; for (const c of g) q += c / ++y; return -t + Math.log(2.5066282746310005 * q / x); }
    function gcdf(x, a) { let s0 = 1 / a, t = s0; for (let n = 1; n < 600; n++) { t *= x / (a + n); s0 += t; if (t < s0 * 1e-12) break; } return Math.min(1, s0 * Math.exp(-x + a * Math.log(x) - gam(a))); }
    const ruin = (sp0, mu, vol, L) => { const la = Math.log(2) / L, A = (2 * mu + 4 * la) / (vol * vol + la) - 1, B = (vol * vol + la) / 2; return gcdf(sp0 / B, A); };
    function upd() {
      const X = linspace(0.02, 0.1, 40), R = ruin(s.value, m.value, v.value, l.value); let lo = 0.001, hi = 0.2; for (let i = 0; i < 50; i++) { const k = (lo + hi) / 2; ruin(k, m.value, v.value, l.value) > 0.05 ? hi = k : lo = k; }
      draw(f.plot, { height: 200, x: { domain: [0.02, 0.1], label: 'Yearly spending / wealth', format: p0 }, y: { domain: [0, 1], label: 'Probability of ruin', format: p0 }, series: [{ type: 'hline', value: 0.05, color: C4 }, { type: 'line', data: X.map(x => [x, ruin(x, m.value, v.value, l.value)]), color: C2, width: 3 }, { type: 'points', data: [[s.value, R]], color: C3, r: 7 }] });
      const la = Math.log(2) / l.value;
      f.out.innerHTML = `<span>Ruin: <b>${p1(R)}</b></span><span>Spending with 95% certainty: <b>${p2(lo)}</b>, that is ${n0(lo * 2000)} thousand from 2 million</span>`;
      explain(f.calc, [
        ['Average mortality rate:', T`\frac{\ln 2}{${l.value}} = ${P(la, 2)}`],
        ['Parameters of the (reciprocal gamma) distribution:', T`\small \alpha = \frac{2\cdot ${F(m.value, 4)} + 4\cdot ${F(la, 4)}}{${F(v.value ** 2, 4)} + ${F(la, 4)}} - 1 = ${F((2 * m.value + 4 * la) / (v.value ** 2 + la) - 1, 2)};\quad \beta = \frac{${F(v.value ** 2, 4)} + ${F(la, 4)}}{2} = ${F((v.value ** 2 + la) / 2, 4)}`],
        ['The three levers: lifespan, return and withdrawal rate. The last one is in the client’s hands.', null],
      ]);
    }
    upd();
  }

  function vizIns(root) {
    const f = frame(root, 'How much life insurance? Two methods', 'Tax 25% on salary. Existing assets for this purpose 250, existing insurance 100 (thousand).');
    const s = slider(f.ctr, { label: 'Salary before tax', min: 30, max: 300, step: 5, value: 100, format: th }, upd);
    const c = slider(f.ctr, { label: 'Own spending of the insured', min: 5, max: 60, step: 1, value: 20, format: th }, upd);
    const n = slider(f.ctr, { label: 'Years until retirement', min: 1, max: 40, step: 1, value: 22, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Yearly need of the family', min: 10, max: 150, step: 1, value: 48, format: th }, upd);
    const m = slider(f.ctr, { label: 'Family needs it for', min: 5, max: 60, step: 1, value: 35, format: yr }, upd);
    const r = slider(f.ctr, { label: 'Real discount rate', min: 0.005, max: 0.06, step: 0.005, value: 0.025, format: p1 }, upd);
    function upd() {
      const net = Math.max(0, s.value * 0.75 - c.value), H = net * ann(r.value, n.value) * (1 + r.value), cash = 320, L = e.value * ann(r.value, m.value) * (1 + r.value), a = Math.max(0, H - 100), b = Math.max(0, cash + L - 250 - 100), M = Math.max(H, cash + L, 1);
      f.plot.innerHTML = bars([{ label: 'Lost income, present value', off: 0, w: 100 * H / M, color: C1, text: n0(H) }, { label: 'One-off costs (funeral, debts, school)', off: 0, w: 100 * cash / M, color: C5, text: n0(cash) }, { label: 'Family’s living costs', off: 100 * cash / M, w: 100 * L / M, color: C4, text: n0(L) }]);
      f.out.innerHTML = `<span>Human life value: new cover of <b>${n0(a)} thousand</b></span><span>Needs analysis: <b>${n0(b)} thousand</b></span>`;
      explain(f.calc, [
        ['Human life value (payments at the start of the year):', T`(${s.value}\cdot 0.75 - ${c.value})\cdot\frac{1 - ${F(1 + r.value, 3)}^{-${n.value}}}{${F(r.value, 3)}}\cdot ${F(1 + r.value, 3)} - 100 = ${F(H - 100, 0)}`],
        ['Needs analysis:', T`320 + ${e.value}\cdot\frac{1 - ${F(1 + r.value, 3)}^{-${m.value}}}{${F(r.value, 3)}}\cdot ${F(1 + r.value, 3)} - 250 - 100 = ${F(cash + L - 350, 0)}`],
        ['The first looks at what is lost, the second at what is needed. The two together give a range.', null],
      ]);
    }
    upd();
  }

  function vizMort(root) {
    const f = frame(root, 'Mortality credit: what can an annuity give which a bond cannot?', 'Those who die leave their money to the surviving members of the pool.');
    const a = slider(f.ctr, { label: 'Age', min: 55, max: 95, step: 1, value: 78, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Bond yield', min: 0, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Insurer’s yearly cost', min: 0, max: 0.03, step: 0.0025, value: 0.0075, format: p2 }, upd);
    function upd() {
      const q = x => { const p = surv(x, x + 1); return { p, Q: (1 - p) / p, R: (1 + r.value) / p - 1 - c.value }; }, k = q(a.value), X = linspace(55, 95, 40);
      let be = 55; while (be < 95 && q(be).R < r.value) be++;
      draw(f.plot, { height: 200, x: { domain: [55, 95], label: 'Age', format: n0 }, y: { domain: [0, q(95).R * 1.05], label: 'Return of the year if alive', format: p0 }, legend: [{ label: 'annuity', color: C1 }, { label: 'bond', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, q(x).R]), color: C1, width: 3 }, { type: 'hline', value: r.value, color: C4 }, { type: 'points', data: [[a.value, k.R]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Mortality credit: <b>${p2(k.Q)}</b></span><span>Annuity: <b>${p2(k.R)}</b>, bond: <b>${p2(r.value)}</b></span><span>Annuity better from about the age of <b>${be}</b></span>`;
      explain(f.calc, [
        ['Survival probability of the year p; improvement:', T`Q = \frac{1 - ${F(k.p, 4)}}{${F(k.p, 4)}} = ${P(k.Q, 2)}`],
        ['Return of the survivors:', T`\frac{${F(1 + r.value, 4)}}{${F(k.p, 4)}} - 1 - ${P(c.value, 2)} = ${P(k.R, 2)}`],
        ['An annuity payment has three parts: own money returned, interest, and this mortality credit. The credit grows quickly with age, hence the idea of deferring.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Withdrawal with a floor and a ceiling', '3,000 thousand, 4% at first, then growing with 2.5% inflation, but always between the two limits of current wealth.');
    const a = slider(f.ctr, { label: 'Return in the first four years', min: -0.15, max: 0.15, step: 0.01, value: -0.06, format: sp(p0) }, upd);
    const b = slider(f.ctr, { label: 'Return afterwards', min: 0, max: 0.12, step: 0.01, value: 0.07, format: sp(p0) }, upd);
    const lo = slider(f.ctr, { label: 'Floor', min: 0.02, max: 0.04, step: 0.0025, value: 0.0325, format: p2 }, upd);
    const hi = slider(f.ctr, { label: 'Ceiling', min: 0.04, max: 0.07, step: 0.0025, value: 0.0475, format: p2 }, upd);
    function upd() {
      let W = 3000; const S = [], R = [], pl = [];
      for (let t = 0; t < 25; t++) { const plan = 120 * 1.025 ** t, w = Math.min(hi.value * W, Math.max(lo.value * W, plan)); S.push([t + 1, w]); pl.push([t + 1, plan]); if (t < 6) R.push([t + 1, n0(W), n1(plan), p2(plan / W), n1(w), w < plan - 0.01 ? 'ceiling' : w > plan + 0.01 ? 'floor' : 'plan']); W = (W - w) * (1 + (t < 4 ? a.value : b.value)); }
      const M = Math.max(...S.map(q => q[1]), ...pl.map(q => q[1]));
      const d1 = document.createElement('div'); f.plot.innerHTML = ''; f.plot.appendChild(d1); draw(d1, { height: 190, x: { domain: [1, 25], label: 'Year', format: n0 }, y: { domain: [0, M * 1.08], label: 'Withdrawal, thousand', format: n0 }, legend: [{ label: 'inflation plan', color: MUTED }, { label: 'with limits', color: C1 }], series: [{ type: 'line', data: pl, color: MUTED, width: 2 }, { type: 'line', data: S, color: C1, width: 3 }] });
      d1.insertAdjacentHTML('afterend', table(['Year', 'Wealth', 'Plan', 'Plan / wealth', 'Withdrawal', 'Decided by'], R));
      f.out.innerHTML = `<span>Wealth after 25 years: <b>${n0(W)} thousand</b></span>`;
      const W2 = (3000 - 120) * (1 + a.value);
      explain(f.calc, [
        ['Wealth at the start of year 2:', T`(3{,}000 - 120)\cdot ${F(1 + a.value, 2)} = ${F(W2, 0)}`],
        ['Plan in year 2, in proportion to wealth:', T`\frac{120\cdot 1.025}{${F(W2, 0)}} = ${P(123 / W2, 2)}`],
        ['The ceiling reduces spending in bad years, so the portfolio survives; the floor lets the client enjoy good years.', null],
      ]);
    }
    upd();
  }

  function vizInfl(root) {
    const f = frame(root, 'Inflation and tax attack together', 'Tax is due on the nominal gain at the end, also on the part which only makes up for inflation. Starting amount 100.');
    const r = slider(f.ctr, { label: 'Real return before tax', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const i = slider(f.ctr, { label: 'Inflation', min: 0, max: 0.12, step: 0.005, value: 0.03, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Capital gains tax', min: 0, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 40, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const g = (inf, N) => { const V = ((1 + r.value) * (1 + inf)) ** N; return 100 * (V - (V - 1) * t.value) / (1 + inf) ** N; }, A = g(i.value, n.value), B = g(0, n.value), X = linspace(0, 40, 40), Y = X.map(x => [x, g(i.value, x)]), V = ((1 + r.value) * (1 + i.value)) ** n.value;
      draw(f.plot, { height: 200, x: { domain: [0, 40], label: 'Years', format: n0 }, y: { domain: [0, Math.max(120, g(0, 40)) * 1.05], label: 'Real value after tax', format: n0 }, legend: [{ label: 'without inflation', color: C4 }, { label: 'with inflation', color: C1 }], series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: X.map(x => [x, g(0, x)]), color: C4, width: 2 }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [[n.value, A]], color: C3, r: 6 }] });
      f.out.innerHTML = `<span>Real value: <b>${n1(A)}</b>, without inflation ${n1(B)}</span><span>Real after-tax return: <b>${h2((A / 100) ** (1 / n.value) - 1)}</b> a year</span><span>Prices: <b>${n2((1 + i.value) ** n.value)}×</b></span>`;
      explain(f.calc, [
        ['Nominal growth:', T`(${F(1 + r.value, 3)}\cdot ${F(1 + i.value, 3)})^{${n.value}} = ${F(V, 3)}`],
        ['After tax:', T`${F(V, 3)} - (${F(V, 3)} - 1)\cdot ${F(t.value, 2)} = ${F(V - (V - 1) * t.value, 3)}`],
        ['In today’s money:', T`100\cdot\frac{${F(V - (V - 1) * t.value, 3)}}{${F((1 + i.value) ** n.value, 3)}} = ${F(A, 1)}`],
      ]);
    }
    upd();
  }

  function vizHedge(root) {
    const f = frame(root, 'How much inflation hedge is needed?', 'The inflation beta shows by how many per cent the value changes if inflation is one percentage point higher.');
    const w = slider(f.ctr, { label: 'Portfolio', min: 1, max: 20, step: 0.5, value: 8, format: v => n1(v) + ' million' }, upd);
    const b = slider(f.ctr, { label: 'Inflation beta of the portfolio (real)', min: -4, max: 1, step: 0.1, value: -1.2, format: g1 }, upd);
    const t = slider(f.ctr, { label: 'Target beta', min: -1, max: 1, step: 0.1, value: 0, format: g1 }, upd);
    const h = slider(f.ctr, { label: 'Beta of the hedging asset', min: 0.5, max: 8, step: 0.25, value: 4, format: g2 }, upd);
    function upd() {
      const q = (t.value - b.value) / h.value, x = [1, 2, 3, 4];
      f.plot.innerHTML = table(['Surprise in inflation', 'Portfolio', 'Hedge', 'Together'], x.map(d => { const A = w.value * b.value * d / 100, B = q * w.value * h.value * d / 100; return ['+' + d + ' points', g2(A) + ' million', g2(B) + ' million', '<b>' + g2(A + B) + ' million</b>']; }));
      f.out.innerHTML = `<span>Hedge ratio: <b>${p0(q)}</b></span><span>Notional amount: <b>${g2(q * w.value)} million</b></span>`;
      explain(f.calc, [
        ['Hedge ratio:', T`\frac{\beta_{target} - \beta_{portfolio}}{\beta_{hedge}} = \frac{${F(t.value, 1)} - (${F(b.value, 1)})}{${F(h.value, 2)}} = ${P(q, 0)}`],
        ['Amount:', T`${F(q, 3)}\cdot ${F(w.value, 1)} = ${F(q * w.value, 2)}\ \text{million}`],
        ['The beta is an average from the past with large error; the hedge covers essential spending rather than all wealth.', null],
      ]);
    }
    upd();
  }

  function vizFx(root) {
    const f = frame(root, 'A family between two currencies', 'They work in Switzerland (assets in francs), and will retire in the euro area. Assets: CHF 9 million and EUR 1 million; liabilities: CHF 1.5 million and EUR 6 million.');
    const s = slider(f.ctr, { label: 'Euro price of a franc today', min: 0.8, max: 1.3, step: 0.01, value: 1.05, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Change of the franc', min: -0.4, max: 0.4, step: 0.01, value: -0.2, format: sp(p0) }, upd);
    const h = slider(f.ctr, { label: 'Hedge ratio', min: 0, max: 1.2, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const net = 9 - 1.5, sur = x => net * x + 1 - 6, S0 = sur(s.value), S1 = sur(s.value * (1 + d.value)), exp = net * s.value, hg = -h.value * exp * d.value, X = linspace(-0.4, 0.4, 40);
      draw(f.plot, { height: 200, x: { domain: [-0.4, 0.4], label: 'Change of the franc', format: p0 }, y: { domain: [sur(1.3 * 0.6) - 0.6, sur(1.3 * 1.4) + 0.3], label: 'Surplus, million euros', format: n0 }, legend: [{ label: 'unhedged', color: C2 }, { label: 'hedged', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, sur(s.value * (1 + x))]), color: C2, width: 2.5 }, { type: 'line', data: X.map(x => [x, sur(s.value * (1 + x)) - h.value * exp * x]), color: C1, width: 3 }, { type: 'points', data: [[d.value, S1 + hg]], color: C3, r: 6 }] });
      f.out.innerHTML = `<span>Surplus today: <b>${g2(S0)} million euros</b></span><span>After the move: <b>${g2(S1)}</b> unhedged, <b>${g2(S1 + hg)}</b> hedged</span>`;
      explain(f.calc, [
        ['Net franc exposure in euros:', T`(9 - 1.5)\cdot ${F(s.value, 2)} = ${F(exp, 2)}`],
        ['Surplus:', T`${F(exp, 2)} + 1 - 6 = ${F(S0, 2)}`],
        ['Loss without a hedge, and result of the forward (franc sold):', T`${F(exp, 2)}\cdot(${P(d.value, 0)}) = ${F(exp * d.value, 2)};\qquad ${F(hg, 2)}`],
        ['The franc salary of future years is part of assets, too, so the hedge must be renewed and adjusted; forwards have to be rolled over and margin may need liquidity.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3pw/preserving', level: 'III',
    kicker: 'CFA Level III pathway · Private Wealth',
    title: 'Preserving the Wealth',
    lead: 'Building wealth is about return, keeping it is about risks which appear in no price series: death too early, life too long, illness, a lawsuit, creeping inflation, and a currency which weakens exactly before we move.',
    tex: T`\text{amount} = \htmlClass{c-beta}{\sum_t \frac{p_t\, C_t}{(1 + r)^t}} + \htmlClass{c-prem}{\text{reserve}}`,
    legend: [['c-beta', 'spending weighted with survival'], ['c-prem', 'for a life longer than average']],
    story: [
      ['pr-human', '<circle cx="60" cy="16" r="10" fill="none" stroke="currentColor" stroke-width="4"/><path d="M36 56 C36 36 84 36 84 56" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 30 H34 M86 30 H108" stroke="var(--hero-accent)" stroke-width="5"/>', 'Risks to people', 'Death, longevity, health'],
      ['pr-ins', '<path d="M12 34 C16 8 104 8 108 34 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M60 34 V52 C60 60 48 60 48 52" fill="none" stroke="currentColor" stroke-width="4"/>', 'Insurance and annuities', 'How much, which type'],
      ['pr-infl', '<path d="M10 54 C40 52 70 40 110 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 54 H110" stroke="currentColor" stroke-width="3"/>', 'Inflation', 'Hedging, tax'],
      ['pr-fx', '<circle cx="42" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="78" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Currency risk', 'Assets and liabilities in two currencies'],
    ],
    secs: [
      ['pr-theory', 'Theory', 'Theory: the wealth which has to be protected', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Human capital</b><p>Future salary, weighted with survival, discounted.</p></div>
<div><b>Mortality risk</b><p>Death before the income has been earned.</p></div>
<div><b>Longevity risk</b><p>Living longer than the money.</p></div>
<div><b>Probability of ruin</b><p>Chance that wealth runs out before the goal.</p></div>
<div><b>Mortality credit</b><p>What survivors gain in a common pool.</p></div>
<div><b>Umbrella policy</b><p>Liability cover above home and car insurance.</p></div>
<div><b>Inflation beta</b><p>Sensitivity of value to inflation.</p></div>
<div><b>Currency basket</b><p>Several currencies, weighted by liabilities.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first life table based on good data was made in 1693 by the astronomer <b>Edmond Halley</b>, from the records of the town of Breslau, in order to price annuities: the English state had been selling them at the same price to young and old. That buying an annuity should be rational for almost everyone was shown by <b>Menahem Yaari</b> in 1965; that hardly anyone does so is still called the annuity puzzle. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Every risk is seen on the surplus: assets (with human capital) minus liabilities (with future spending). What would swallow the surplus must be passed on; what is only unpleasant can be kept. An early death and a long life are opposite risks, so one is insured with life insurance, the other with an annuity.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Mortality tables apply to us.</b> Wealthy people on average live longer, so the need is larger.</p>
<p><b>2. The insurer remains solvent.</b> Its rating is part of the decision.</p>
<p><b>3. Correlations with inflation persist.</b> Those of gold and commodities change by decade.</p>
<p><b>4. Liabilities are known, with their currency.</b> Families move, and so does the currency of spending.</p>
</div>`],
      ['pr-human', 'People', 'Risks to human and financial capital', T`
<ol class="steps">
<li><b>Set the goal</b><p>What level of living must survive every event?</p></li>
<li><b>Identify risks</b><p>Earnings, death, long life, health, property, liability.</p></li>
<li><b>Evaluate</b><p>Probability and impact on the surplus.</p></li>
<li><b>Respond</b><p>Avoid, mitigate, transfer or accept.</p></li>
<li><b>Monitor</b><p>After every change of life.</p></li>
</ol>
<viz resp>
<viz hc>
<p><b>Risk of earnings</b> has three parts: correlation with the economy, fluctuation (including unemployment), and how easily a similar job can be found.</p>
<viz lng>
<viz ruin>
<table class="t"><tr><th>Method for the capital needed</th><th>Calculation</th></tr>
<tr><td>Withdrawal rate</td><td>spending / rate, for example 60/0.04 = 1,500</td></tr>
<tr><td>Mortality table</td><td>Σ survival × spending, at the real risk-free rate + reserve</td></tr>
<tr><td>Simulation</td><td>expected returns, inflation, taxes, probability of ruin</td></tr>
<tr><td>Price of annuity</td><td>spending / payout rate of an inflation-linked annuity</td></tr></table>
<p><b>Health:</b> direct costs (treatment) and indirect ones (lost income). <b>Disability</b> can be defined strictly (unable to do any work) or mildly (unable to do one’s own profession): a surgeon needs the latter. The cost of <b>long-term care</b> grows faster than inflation.</p>`],
      ['pr-ins', 'Insurance', 'Life insurance, annuities, property and liability', T`
<deal life>
<viz ins>
<table class="t"><tr><th>Life insurance</th><th>Feature</th></tr>
<tr><td>Term</td><td>for a fixed period, cheap, no savings</td></tr>
<tr><td>Whole life</td><td>for life, fixed premium, cash value; participating: shares profit</td></tr>
<tr><td>Universal</td><td>flexible premium and investment</td></tr>
<tr><td>Endowment</td><td>pays also if the insured is alive at maturity</td></tr></table>
<p>If premiums stop, a <b>nonforfeiture clause</b> allows cash to be paid out, a reduced paid-up policy, or extended term cover. Insurance is also a tool of estate planning: immediate cash for taxes, and in many countries tax-favoured saving.</p>
<h3>Annuities</h3>
<viz mort>
<table class="t"><tr><th>Type</th><th>What does it pay?</th></tr>
<tr><td>Immediate fixed</td><td>from now on a fixed amount, for a lump sum</td></tr>
<tr><td>Immediate variable</td><td>depends on investments, measured against an assumed return</td></tr>
<tr><td>Deferred fixed / variable</td><td>collects first, pays later; can be cashed out or annuitised</td></tr>
<tr><td>Advanced life deferred</td><td>from an old age (80–85), only longevity, cheap</td></tr>
<tr><td>Life with period certain</td><td>lifelong, but for at least a given number of years (then to the heir)</td></tr>
<tr><td>With return of premium</td><td>the heir gets back what has not been paid out</td></tr>
<tr><td>Joint life</td><td>as long as either spouse lives</td></tr>
<tr><td>Inflation-linked</td><td>starts lower, then rises</td></tr></table>
<p>More guarantee means a lower payment. The efficient frontier of retirement income shows this trade-off: secure income against wealth left behind.</p>
<viz cap>
<p><b>Other tools:</b> bond ladder (interest and maturities match spending, but do not cover longevity), buckets by time, working longer, and no inflation increase after a bad year. <b>Property and liability:</b> insure home and car; above their limits an inexpensive <b>umbrella policy</b> protects the wealth against lawsuits.</p>`],
      ['pr-infl', 'Inflation', 'Inflation: the slow thief', T`
<p><b>Its sources:</b> strong demand (demand-pull), rising costs (cost-push), and expectations which have come loose. An average index may differ from the family’s own: for the elderly, health costs weigh more, and they rise faster.</p>
<viz infl>
<table class="t"><tr><th>Asset</th><th>Real return and inflation (long history)</th><th>Remark</th></tr>
<tr><td>Bonds, bills</td><td>strongly negative</td><td>fixed payments lose value</td></tr>
<tr><td>Inflation-linked bonds</td><td>negative, if real yields rise</td><td>hedge if held to maturity</td></tr>
<tr><td>Shares, real estate</td><td>slightly negative</td><td>good in the long run, weak in a shock</td></tr>
<tr><td>Commodities, futures</td><td>slightly positive</td><td>energy against cost shocks, metals against demand shocks</td></tr>
<tr><td>Gold</td><td>the most positive</td><td>real price fluctuates a lot</td></tr></table>
<viz hedge>
<p>Further tools: fixed-rate debt (repaid in weaker money, but with leverage), inflation-linked annuity and state pension, and prepayment of known costs, such as tuition.</p>`],
      ['pr-fx', 'Currencies', 'Exchange rates in family wealth', T`
<p>Holding assets in several countries has good reasons: protection from devaluation, from claims, from expropriation, and lower tax. The price is currency risk, which should be measured against the currency of the <b>liabilities</b>.</p>
<viz fx>
<table class="t"><tr><th>Tool</th><th>When?</th></tr>
<tr><td>Forward, futures (passive hedge)</td><td>short and medium term; rollover, margin</td></tr>
<tr><td>Hedge within a band (e.g. 85–115%)</td><td>if the client also has a view</td></tr>
<tr><td>Borrowing in one currency, investing in the other</td><td>instead of forwards, with interest cost</td></tr>
<tr><td>Fund priced at home, investing in the target currency</td><td>gradual switch, simple</td></tr>
<tr><td>Currency basket</td><td>several homes and goals; weights by liabilities or by GDP</td></tr></table>
<p>No single currency is a store of value under every circumstance, so for a global family the basket serves as the unit of account in which results are measured in the long run.</p>`],
      ['pr-prac', 'In practice', 'How is it done in practice? A doctor’s risk plan', T`
<ol class="steps">
<li><b>Situation</b><span class="who">adviser</span><p>Surgeon (41), two children, spouse at home; surplus 0.9 million, of which human capital 2.6 million.</p></li>
<li><b>Greatest risk</b><p>Death or a hand injury: both would swallow the surplus.</p></li>
<li><b>Life insurance</b><p>Human life value 2.4, needs analysis 1.8 million: 2.0 million for 20 years, term.</p></li>
<li><b>Disability</b><p>“Own profession” definition, 60% of income until 65.</p></li>
<li><b>Liability</b><p>Malpractice cover plus an umbrella policy of 5 million.</p></li>
<li><b>Inflation</b><p>Fixed-rate mortgage kept; 25% of bonds inflation-linked.</p></li>
<li><b>Currency</b><p>Studies planned in the USA: a dollar fund rising from year to year.</p></li>
<li><b>Review</b><p>In ten years cover can decrease, and longevity comes to the fore.</p></li>
</ol>`],
    ],
    deals: {
      life: { w: 740, h: 260, aria: 'Parties of a life insurance contract', nodes: { P: { x: 105, y: 130, label: 'Policyholder', sub: 'owns the policy', kind: 'me', w: 150 }, I: { x: 385, y: 130, label: 'Insurer', kind: 'bank', w: 130 }, B: { x: 640, y: 60, label: 'Beneficiary', sub: 'family, trust', kind: 'me', w: 130 }, L: { x: 640, y: 205, label: 'Insured', sub: 'whose life counts', kind: 'mkt', w: 140 } }, edges: [{ from: 'P', to: 'I', label: 'premium', color: 'c2' }, { from: 'I', to: 'B', label: 'on death', color: 'c3' }, { from: 'L', to: 'I', label: 'risk', color: 'muted', dash: true }], caption: 'The four roles may coincide: the insured is often the policyholder. For estate tax it matters who owns the policy.' },
    },
    viz: { resp: vizResp, hc: vizHC, lng: vizLong, ruin: vizRuin, ins: vizIns, mort: vizMort, cap: vizCap, infl: vizInfl, hedge: vizHedge, fx: vizFx },
    qa: [
      ['How does the nature of human capital influence the investment portfolio?', 'A safe salary, independent of the market, is like a bond: the financial portfolio may hold more shares. An uncertain one, moving with the market, is like a share: a safer portfolio and larger liquidity reserve are needed, and the employer’s sector should be avoided. As retirement comes closer human capital falls, so the portfolio usually becomes safer.', ['bond-like / share-like', 'avoid own sector', 'falls with age']],
      ['Compare the two methods of determining life insurance.', 'Human life value is the present value of lost after-tax income less the insured’s own spending: asset-based. Needs analysis adds up one-off costs and the living costs of survivors, less existing assets: liability-based. They give different figures; the two together mark a range, within which price and preferences decide.', ['income lost', 'needs of survivors', 'range']],
      ['What is mortality credit, and why does it favour annuities at an advanced age?', 'In a pool, the money of those who die is distributed among survivors, so the survivor earns (1 − p)/p more than on a bond. At a young age p is nearly 1, so the credit is negligible, and costs outweigh it. Over 80 it is several per cent a year, which no safe investment can match. Hence advanced deferred annuities.', ['(1 − p)/p', 'grows with age', 'deferring']],
      ['Why are traditional assets poor inflation hedges, and what can be done?', 'The payments of fixed-rate bonds lose value; real returns of shares and real estate are also weak in the years of an inflation shock. Better: inflation-linked bonds held to maturity, a small share of commodities and gold, inflation-linked annuities, fixed-rate debt, prepayment. Only essential lifetime expenses should be fully hedged.', ['fixed payments', 'linked bonds, commodities', 'essential spending']],
      ['How should a family with several currencies handle currency risk?', 'Balance sheet by currency, including human capital and future spending; the mismatch is the exposure. Sell forward the currency of excess assets, or borrow in it, or shift investments gradually into the currency of goals. If goals are spread among countries, a basket weighted by liabilities is the unit of account. Rollover cost and liquidity must be considered.', ['balance sheet by currency', 'forward, loan, funds', 'basket']],
    ],
    probs: [
      ['Capital needed (4 points)', 'Yearly real spending 60 thousand. (a) At a 4% withdrawal rate? (b) With an inflation-linked annuity paying 4.8%? (c) Survival probabilities for the first three years 0.99, 0.98, 0.96, real rate 2%: value of these three payments?', [
        ['4%', T`$$60/0.04 = 1{,}500$$`],
        ['Annuity', T`$$60/0.048 = 1{,}250$$`],
        ['Three payments', T`$$60\cdot\left(\frac{0.99}{1.02} + \frac{0.98}{1.02^2} + \frac{0.96}{1.02^3}\right) = 169.0$$`]]],
      ['Life insurance (4 points)', 'After-tax income 80, own spending 24 thousand, 18 years, 3% real rate, payments at year-end. Existing insurance 150. Human life value method: how much more insurance?', [
        ['Net loss a year', T`$$80 - 24 = 56$$`],
        ['Present value', T`$$56\cdot\frac{1 - 1.03^{-18}}{0.03} = 770$$`],
        ['New insurance', T`$$770 - 150 = 620\ \text{thousand}$$`]]],
      ['Withdrawal with a ceiling (4 points)', '2 million, 4% at first, inflation 3%, ceiling 4.75%. The withdrawal is at the start of the year; year 1 return −15%, year 2 −5%. Withdrawals in years 2 and 3?', [
        ['Year 2', T`$$1{,}920\cdot 0.85 = 1{,}632;\qquad \min(82.4;\ 77.5) = 77.5$$`],
        ['Year 3', T`$$(1{,}632 - 77.5)\cdot 0.95 = 1{,}476.8;\qquad 4.75\%\cdot 1{,}476.8 = 70.1$$`],
        ['Meaning', 'The inflation plan would have been 84.9; the ceiling reduces spending by 17%, but preserves the portfolio.']]],
      ['Inflation and tax (3 points)', 'Real return 5%, inflation 4%, tax on nominal gains 20%, one year (nominal return = 9%). Real after-tax return? And without inflation?', [
        ['With inflation', T`$$\frac{1 + 0.09\cdot 0.8}{1.04} - 1 = 3.08\%$$`],
        ['Without', T`$$0.05\cdot 0.8 = 4.00\%$$`],
        ['Difference', 'Almost one percentage point is lost, because the inflationary gain is taxed too.']]],
      ['Currency exposure (4 points)', 'A family has assets of USD 7 million and EUR 1 million, liabilities of EUR 4.5 million. Rate: 0.90 euros for a dollar. Surplus in euros, and after a 20% fall of the dollar? How much to hedge fully?', [
        ['Today', T`$$7\cdot 0.9 + 1 - 4.5 = 2.8$$`],
        ['After the fall', T`$$7\cdot 0.72 + 1 - 4.5 = 1.54\quad(-45\%)$$`],
        ['Hedge', 'Forward sale of USD 7 million (6.3 million euros), rolled over; in practice within a band, for example 85–115%.']]],
    ],
    vignette: '<p><b>Case.</b> <b>Jorge Medina</b> (45) is a trader at an investment bank in New York; his bonus follows the stock market. He earns 200 thousand after tax, of which he spends 50 thousand on himself; his wife looks after three children. He would work for another 20 years. The real discount rate is 4%, payments come at year-end. Existing life insurance: 300 thousand.</p><p>His father, <b>Raúl</b> (80), lives off a portfolio of 1.5 million. His survival probability for the next year is 0.94; bonds pay 4%.</p><p>The family intends to return to Spain: assets USD 5 million, future euro spending EUR 3 million, rate 0.90 euros for a dollar.</p>',
    mcq: [
      ['Jorge’s human capital is most like:', ['a share', 'an inflation-linked bond', 'cash'], 0, 'It moves together with the market.'],
      ['Therefore his financial portfolio should be:', ['safer than that of a teacher of the same age', 'riskier than that', 'full of bank shares'], 0, 'His salary depends on the stock market and thus already resembles shares. The teacher’s resembles a bond.'],
      ['Present value of his net income by the human life value method, thousand:', ['2,039', '3,000', '1,500'], 0, '150·(1 − 1.04⁻²⁰)/0.04.'],
      ['Additional insurance needed, thousand:', ['1,739', '2,339', '2,039'], 0, '2,039 − 300.'],
      ['The cheapest cover for the 20 years:', ['term insurance', 'whole life', 'endowment'], 0, 'One pays only for the risk of death during the period in which it is needed, without a savings component.'],
      ['Raúl’s mortality credit for the next year:', ['6.4%', '6.0%', '4.0%'], 0, '0.06/0.94.'],
      ['Return of a fair one-year annuity for Raúl, if he survives:', ['10.6%', '4.0%', '8.0%'], 0, '1.04/0.94 − 1.'],
      ['Raúl’s greatest risk is:', ['longevity', 'early death', 'loss of his job'], 0, 'He lives off his portfolio.'],
      ['The family’s surplus in euros:', ['1.5 million', '2.0 million', '1.8 million'], 0, '5·0.9 − 3.'],
      ['If the dollar falls by 10%, the surplus changes by:', ['−30%', '−10%', '−20%'], 0, '4.05 − 3 = 1.05.'],
      ['A suitable hedge is:', ['sale of dollars against euros by forward', 'purchase of dollars by forward', 'a dollar loan converted into dollar bonds'], 0, 'Assets are in dollars, spending will be in euros. The danger is a falling dollar, so dollars are sold forward.'],
      ['Which risk should be accepted rather than insured?', ['low probability, low impact', 'low probability, high impact', 'high probability, high impact'], 0, 'Small and rare damage can be paid from one’s own pocket. Rare but severe damage is the classic case for insurance.'],
    ],
    sum: {
      formulas: [['spending with survival', T`$\sum_t \frac{p_t C_t}{(1 + r)^t}$`, '+ reserve'], ['couple', T`$1 - (1 - p_1)(1 - p_2)$`, 'at least one alive'], ['mortality credit', T`$\frac{1 - p}{p}$`, ''], ['inflation hedge ratio', T`$\frac{\beta_{target} - \beta_{portfolio}}{\beta_{hedge}}$`, 'fully: target 0'], ['real value after tax', T`$\frac{V - (V - 1)t}{(1 + i)^n}$`, 'V: nominal growth factor'], ['capital needed', T`$\frac{C}{w}$`, 'w: withdrawal rate']],
      mistakes: [['Life insurance and annuity protect from the same thing.', 'They are opposites: early death and long life.'], ['Everything should be insured.', 'Only what would threaten the surplus.'], ['Shares are a good hedge in an inflation shock.', 'Only in the long run.'], ['Currency risk is measured only on investments.', 'Human capital and future spending count too.']],
      terms: [['nonforfeiture', 'the policy keeps its value if premiums stop'], ['period certain', 'minimum number of payments'], ['annuitant', 'the person whose life determines payments'], ['umbrella policy', 'additional liability insurance'], ['cost-push / demand-pull', 'inflation from costs / from demand'], ['rollover', 'replacing an expiring contract with a new one']],
      goals: [['Risks to human and financial capital', '<a href="#pr-human">Part 1</a>, T1, P1, P3'], ['Insurance, annuities', '<a href="#pr-ins">Part 2</a>, T2–T3, P2'], ['Inflation', '<a href="#pr-infl">Part 3</a>, T4, P4'], ['Exchange rates', '<a href="#pr-fx">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pw/investment">Investment Planning</a>. Next: <a href="#/cfa3pw/advising">Advising the Wealthy</a>.',
    },
    defs: { p: ['Survival probability', 'Of being alive at the date of the payment.'], p1: ['Survival of the first spouse', ''], p2: ['Survival of the second spouse', ''], C: ['Spending', 'Real, yearly.'], r: ['Real discount rate', ''], t: ['Time in years; in tax formulas the tax rate', ''], bt: ['Target inflation beta', ''], bp: ['Inflation beta of the portfolio', ''], bh: ['Inflation beta of the hedging asset', ''], V: ['Nominal growth factor', ''], i: ['Inflation', ''], n: ['Number of years', ''], w: ['Withdrawal rate', ''], Q: ['Mortality credit', ''], al: ['Shape parameter', ''], be: ['Scale parameter', ''] },
    symbols: [['p_t', 'p'], ['p_1', 'p1'], ['p_2', 'p2'], ['p', 'p'], ['C_t', 'C'], ['C', 'C'], ['r', 'r'], ['t', 't'], ['\\beta_{target}', 'bt'], ['\\beta_{portfolio}', 'bp'], ['\\beta_{hedge}', 'bh'], ['V', 'V'], ['i', 'i'], ['n', 'n'], ['w', 'w'], ['Q', 'Q'], ['\\alpha', 'al'], ['\\beta', 'be']],
    terms: [['surplus', 'All assets, with human capital, minus all liabilities, with future spending.'], ['cash value', 'Savings part of a permanent life insurance.'], ['nonforfeiture clause', 'The policy keeps its value even if premiums stop.'], ['bond ladder', 'Bonds maturing one after another in the years of spending.'], ['annuitised', 'Converted into regular payments.'], ['margin', 'Collateral for a futures position.'], ['malpractice', 'A mistake in professional work which causes damage.']],
  });
})();
