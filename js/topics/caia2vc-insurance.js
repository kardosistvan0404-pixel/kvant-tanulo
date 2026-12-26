/* CAIA Level II · Volatility and Complexity · Insurance-Linked Products and Hybrid Securities (chapter 39)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizCat(root) {
    const f = frame(root, 'A catastrophe bond over three years', 'Principal 100. Each year an event may consume part or all of it.');
    const a = slider(f.ctr, { label: 'Yearly probability that losses reach the bond', min: 0.005, max: 0.1, step: 0.005, value: 0.02, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Average share of principal lost in that case', min: 0.1, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Spread', min: 0.01, max: 0.15, step: 0.005, value: 0.065, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Interest on the collateral', min: 0, max: 0.07, step: 0.005, value: 0.035, format: p1 }, upd);
    function upd() {
      const EL = a.value * e.value, q0 = (1 - a.value) ** 3, c = s.value + r.value, good = 100 * (1 + 3 * c), ev = [1, 2, 3].map(t => { const k = 1 - e.value; return 100 * c * (t - 1) + 100 * c + 100 * c * k * (3 - t) + 100 * k; });
      f.plot.innerHTML = table(['Course', 'Probability', 'Paid in total per 100', 'Return a year (simple)'], [['No event', p1(q0), n1(good), h1((good / 100 - 1) / 3)], ...[1, 2, 3].map((t, i) => [`Event in year ${t}`, p1((1 - a.value) ** (t - 1) * a.value), n1(ev[i]), h1((ev[i] / 100 - 1) / 3)])], [0]);
      f.out.innerHTML = `<span>Expected loss: <b>${p2(EL)}</b> a year</span><span>Expected return: <b>${p2(c - EL)}</b></span><span>Spread / expected loss: <b>${n1(s.value / EL)}</b> times</span>`;
      explain(f.calc, [
        ['Expected loss:', T`${P(a.value, 1)}\cdot ${P(e.value, 0)} = ${P(EL, 2)}`],
        ['Expected return above the riskless rate:', T`${P(s.value, 1)} - ${P(EL, 2)} = ${P(s.value - EL, 2)}`],
        ['Most investors never see an event during the term; a few lose more than all the coupons together. The picture is the same as with sold options, only that the trigger is wind instead of the stock market. Second events and compounding are ignored here.', null],
      ]);
    }
    upd();
  }

  function vizTrig(root) {
    const f = frame(root, 'Same storm, three triggers', 'Bond of 200 million: indemnity layer from 400 to 600 million of claims; industry index from 8 to 12 billion; parametric by wind speed.');
    const c = slider(f.ctr, { label: 'Actual claims of the insurer (million)', min: 0, max: 900, step: 20, value: 480, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Loss of the whole industry (billion)', min: 0, max: 16, step: 0.2, value: 10.4, format: n1 }, upd);
    const w = slider(f.ctr, { label: 'Wind speed measured (km/h)', min: 120, max: 300, step: 5, value: 195, format: n0 }, upd);
    function upd() {
      const cl = x => Math.max(0, Math.min(1, x)), A = cl((c.value - 400) / 200), B = cl((i.value - 8) / 4), C = w.value >= 250 ? 1 : w.value >= 210 ? 0.5 : 0, need = 200 * A, row = (n, q) => [n, p0(q), n0(200 * q), s0(200 * q - need)];
      f.plot.innerHTML = table(['Trigger', 'Loss of the investors', 'Paid to the insurer (million)', 'Difference from the actual need'], [row('Indemnity', A), row('Industry index', B), row('Parametric (50% from 210, 100% from 250 km/h)', C)], [0]);
      f.out.innerHTML = `<span>Need of the insurer in this layer: <b>${n0(need)}</b> million</span><span>Greatest basis risk: <b>${n0(200 * Math.max(Math.abs(B - A), Math.abs(C - A)))}</b> million</span>`;
      explain(f.calc, [
        ['Indemnity:', T`\frac{${c.value} - 400}{600 - 400} \to ${P(A, 0)}`],
        ['Industry index:', T`\frac{${F(i.value, 1)} - 8}{12 - 8} \to ${P(B, 0)}`],
        ['The indemnity trigger fits exactly, but investors must trust the insurer’s claims handling and wait for months or years. The others pay quickly and cannot be influenced by the insurer; in return it bears the risk that payment and need differ.', null],
      ]);
    }
    upd();
  }

  const vizType = root => caseLab(root, 'Which trigger?', 'On what does the loss of principal depend?', [
    ['The bond loses principal if an earthquake of magnitude 7.2 or more occurs within 100 km of the city.', 2, '', 'Physical measurement.'],
    ['Principal is reduced by the claims that the insurer actually pays beyond 500 million.', 0, '', ''],
    ['An independent agency estimates the damage of all insurers; from 20 billion the bond pays.', 1, '', ''],
    ['The measured storm data are entered into a computer model with an agreed portfolio of houses.', 3, '', 'Modelled claims.'],
    ['The structure in which the insurer may be tempted to write careless policies.', 0, '', 'Moral hazard, since actual losses are passed on.'],
    ['The structure in which payment is certain within days, and least related to the insurer’s real losses.', 2, '', ''],
  ], ['Indemnity', 'Industry loss', 'Parametric', 'Modelled']);

  function vizSpr(root) {
    const f = frame(root, 'What spread is fair?', 'Linear model: constant plus multiplier times expected loss.');
    const e = slider(f.ctr, { label: 'Expected loss a year', min: 0, max: 0.06, step: 0.001, value: 0.016, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Constant', min: 0, max: 0.06, step: 0.0005, value: 0.033, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Loss multiplier', min: 1, max: 5, step: 0.1, value: 2.4, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Short-term reference rate', min: 0, max: 0.07, step: 0.005, value: 0.035, format: p1 }, upd);
    function upd() {
      const s = x => a.value + b.value * x, X = linspace(0, 0.06, 20);
      draw(f.plot, { height: 200, x: { domain: [0, 0.06], label: 'Expected loss', format: p0 }, y: { domain: [0, s(0.06) * 1.05], label: 'Spread', format: p0 }, legend: [{ label: 'spread', color: C1 }, { label: 'actuarially neutral', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, s(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, x]), color: MUTED, width: 2, dash: true }, { type: 'points', data: [[e.value, s(e.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Spread: <b>${p2(s(e.value))}</b></span><span>Coupon: <b>${p2(s(e.value) + r.value)}</b></span><span>Expected excess return: <b>${p2(s(e.value) - e.value)}</b></span>`;
      explain(f.calc, [
        ['Spread:', T`${P(a.value, 2)} + ${F(b.value, 1)}\cdot ${P(e.value, 1)} = ${P(s(e.value), 2)}`],
        ['Coupon:', T`${P(r.value, 1)} + ${P(s(e.value), 2)} = ${P(s(e.value) + r.value, 2)}`],
        ['Bodoff and Gan estimated about 3.33% and 2.40 for American wind risks from 1998 to 2008. The multiplier exceeds 1 because the expected loss itself is only an estimate, and because everybody already has plenty of Florida in the portfolio. After major storms capital becomes scarce and spreads rise.', null],
      ]);
    }
    upd();
  }

  function vizPort(root) {
    const f = frame(root, 'What do cat bonds contribute to a portfolio?', 'Portfolio of stocks and bonds plus cat bonds with a correlation close to zero.');
    const w = slider(f.ctr, { label: 'Share of cat bonds', min: 0, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of cat bonds', min: 0.01, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Expected excess return of cat bonds', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Correlation', min: -0.2, max: 0.6, step: 0.05, value: 0.05, format: s2 }, upd);
    function upd() {
      const R = x => (1 - x) * 0.035 + x * m.value, V = x => Math.sqrt(((1 - x) * 0.1) ** 2 + (x * v.value) ** 2 + 2 * x * (1 - x) * c.value * 0.1 * v.value), X = linspace(0, 1, 60), Y = X.map(x => R(x) / V(x));
      draw(f.plot, { height: 190, x: { domain: [0, 1], label: 'Share of cat bonds', format: p0 }, y: { domain: [0, Math.max(...Y) * 1.1], label: 'Sharpe ratio', format: n1 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[w.value, R(w.value) / V(w.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Volatility: <b>${p1(V(w.value))}</b> instead of 10.0%</span><span>Excess return: <b>${p2(R(w.value))}</b></span><span>Sharpe ratio: <b>${n2(R(w.value) / V(w.value))}</b> instead of 0.35</span>`;
      explain(f.calc, [
        ['Volatility:', T`\sqrt{(${F(1 - w.value, 2)}\cdot 10\%)^2 + (${F(w.value, 2)}\cdot ${P(v.value, 1)})^2 + 2\cdot ${F(w.value * (1 - w.value), 3)}\cdot(${F(c.value, 2)})\cdot 10\%\cdot ${P(v.value, 1)}} = ${P(V(w.value), 2)}`],
        ['The calculation says “as much as possible”. It overlooks that volatility says little about a bond that either pays its coupon or loses half. So limit the share by the loss that occurs in the worst case: 10% of the portfolio in Florida wind may cost 10%.', null],
      ]);
    }
    upd();
  }

  const surv = (imp, x0 = 65) => { const S = [1]; for (let t = 0; t < 50; t++) { const q = Math.min(1, 0.0125 * Math.exp(0.105 * (x0 - 65 + t)) * (1 - imp) ** (t + 1)); S.push(S[t] * (1 - q)); } return S; };

  function vizLong(root) {
    const f = frame(root, 'Longevity: the cost of living longer than planned', 'Pension of 1 a year from age 65, group of many people.');
    const g = slider(f.ctr, { label: 'Yearly fall in mortality that occurs', min: 0, max: 0.05, step: 0.0025, value: 0.025, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Yearly fall assumed in the plan', min: 0, max: 0.05, step: 0.0025, value: 0.01, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const A = surv(b.value), B = surv(g.value), pv = S => S.reduce((u, s, t) => u + (t > 0 ? s / (1 + r.value) ** t : 0), 0), ex = S => S.reduce((u, s, t) => u + (t > 0 ? s : 0), 0) + 0.5, a = pv(A), c = pv(B);
      draw(f.plot, { height: 210, x: { domain: [65, 110], label: 'Age', format: n0 }, y: { domain: [0, 1.05], label: 'Share still alive', format: p0 }, legend: [{ label: 'assumed', color: MUTED }, { label: 'actual', color: C1 }], series: [{ type: 'line', data: A.slice(0, 46).map((s, t) => [65 + t, s]), color: MUTED, dash: true, width: 2.4 }, { type: 'line', data: B.slice(0, 46).map((s, t) => [65 + t, s]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Life expectancy at 65: planned <b>${n1(ex(A))}</b>, actual <b>${n1(ex(B))}</b> years</span><span>Present value: <b>${n2(a)}</b> → <b>${n2(c)}</b></span><span>Liability <b>${h1(c / a - 1)}</b></span>`;
      explain(f.calc, [
        ['Present value of a pension:', T`\sum_{t\ge1}\frac{S(t)}{(1 + ${F(r.value, 3)})^t}`],
        ['Change:', T`\frac{${F(c, 2)}}{${F(a, 2)}} - 1 = ${P(c / a - 1, 1)}`],
        ['A rule of thumb: every additional year of life expectancy raises pension liabilities by 3% to 5%. The error affects all pensioners at the same time, so it cannot be diversified away with more members. Low interest rates increase it, because late payments then count for more.', null],
      ]);
    }
    upd();
  }

  function vizLswap(root) {
    const f = frame(root, 'Longevity swap: fixed against actual pensions', 'Plan with 1,000 pensioners aged 65, pension of 10,000 a year each.');
    const g = slider(f.ctr, { label: 'Yearly fall in mortality in the plan', min: 0, max: 0.05, step: 0.0025, value: 0.025, format: p2 }, upd);
    const x = slider(f.ctr, { label: 'Yearly fall in the population index', min: 0, max: 0.05, step: 0.0025, value: 0.018, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Margin on the fixed payments', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const A = surv(0.01), B = surv(g.value), C = surv(x.value), S = Y => Y.slice(1, 41).map((v, t) => [66 + t, 10 * v]), fix = S(A).map(p => [p[0], p[1] * (1 + m.value)]), act = S(B), idx = S(C), pv = Y => Y.reduce((u, p, i) => u + p[1] / 1.03 ** (i + 1), 0), a = pv(fix), b = pv(act), c = pv(idx);
      draw(f.plot, { height: 210, x: { domain: [65, 105], label: 'Age of the group', format: n0 }, y: { domain: [0, 11], label: 'Million a year', format: n0 }, legend: [{ label: 'fixed (paid by the plan)', color: C2 }, { label: 'actual pensions', color: C1 }, { label: 'index', color: C4 }], series: [{ type: 'line', data: fix, color: C2, width: 2.6, dash: true }, { type: 'line', data: act, color: C1, width: 3 }, { type: 'line', data: idx, color: C4, width: 2 }] });
      f.out.innerHTML = `<span>Indemnity swap, value for the plan: <b>${s1(b - a)}</b> million</span><span>Index swap: <b>${s1(c - a)}</b> million</span><span>Not covered with the index swap: <b>${s1(b - c)}</b> million</span>`;
      explain(f.calc, [
        ['Present values at 3%: actual pensions, fixed payments:', T`${F(b, 1)} - ${F(a, 1)} = ${F(b - a, 1)}\ \text{million}`],
        ['At first the fixed payments exceed the actual ones (margin), later the relation is reversed, if people live longer. The index swap is standardised, cheaper and tradable, but the plan’s own members may live longer than the population: basis risk.', null],
      ]);
    }
    upd();
  }

  function vizMort(root) {
    const f = frame(root, 'Extreme mortality bond', 'Principal is lost linearly between attachment and exhaustion point of a mortality index (normal year = 100%).');
    const a = slider(f.ctr, { label: 'Attachment point', min: 1.05, max: 1.5, step: 0.01, value: 1.3, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Width up to the exhaustion point', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Mortality index', min: 0.9, max: 1.8, step: 0.01, value: 1.42, format: p0 }, upd);
    function upd() {
      const L = x => Math.max(0, Math.min(1, (x - a.value) / b.value)), X = linspace(0.9, 1.8, 180);
      draw(f.plot, { height: 180, x: { domain: [0.9, 1.8], label: 'Mortality index', format: p0 }, y: { domain: [0, 1.05], label: 'Principal repaid', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, 1 - L(x)]), color: C1, width: 3 }, { type: 'points', data: [[i.value, 1 - L(i.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Lost: <b>${p0(L(i.value))}</b></span><span>Repaid: <b>${p0(1 - L(i.value))}</b></span>`;
      explain(f.calc, [
        ['Share lost:', T`\frac{${P(i.value, 0)} - ${P(a.value, 0)}}{${P(b.value, 0)}} \to ${P(L(i.value), 0)}`],
        ['Such an increase would mean a pandemic of a severity that would hardly leave stocks unaffected. So this bond diversifies less than one on earthquakes: when it fails, much else fails as well.', null],
      ]);
    }
    upd();
  }

  function vizLife(root) {
    const f = frame(root, 'Life settlement: a bond with an unknown maturity', 'The investor buys a policy, pays the premiums and receives the sum insured at death.');
    const F0 = slider(f.ctr, { label: 'Sum insured (thousand)', min: 100, max: 2000, step: 50, value: 800, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Yearly premium, % of the sum', min: 0.01, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0.02, max: 0.15, step: 0.005, value: 0.09, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Life expectancy (years)', min: 2, max: 20, step: 1, value: 8, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Purchase price (thousand)', min: 0, max: 800, step: 10, value: 200, format: n0 }, upd);
    function upd() {
      const V = n => F0.value * ((1 + r.value) ** -n - p.value * (1 - (1 + r.value) ** -n) / r.value), X = linspace(1, 25, 60), Y = X.map(V), be = X.find(n => V(n) < c.value), irr = n => { let lo = -0.9, hi = 3; const g = y => -c.value + F0.value * ((1 + y) ** -n - p.value * (Math.abs(y) < 1e-9 ? n : (1 - (1 + y) ** -n) / y)); for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; };
      draw(f.plot, { height: 200, x: { domain: [0, 25], label: 'Actual remaining life (years)', format: n0 }, y: { domain: [Math.min(0, ...Y) * 1.05, Math.max(...Y, c.value) * 1.05], label: 'Present value, thousand', format: n0 }, series: [{ type: 'hline', value: c.value, color: C2 }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[e.value, V(e.value)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Value at life expectancy: <b>${n0(V(e.value))}</b></span><span>Advantage over the price: <b>${s0(V(e.value) - c.value)}</b></span><span>Return: <b>${c.value > 0 ? p1(irr(e.value)) : 'n/a'}</b>, with 4 years longer: <b>${c.value > 0 ? p1(irr(e.value + 4)) : 'n/a'}</b></span>`;
      explain(f.calc, [
        ['Premiums:', T`${F(F0.value * p.value, 0)}\cdot\frac{1 - ${F(1 + r.value, 3)}^{-${e.value}}}{${F(r.value, 3)}} = ${F(F0.value * p.value * (1 - (1 + r.value) ** -e.value) / r.value, 0)}`],
        ['Sum insured:', T`\frac{${F0.value}}{${F(1 + r.value, 3)}^{${e.value}}} = ${F(F0.value * (1 + r.value) ** -e.value, 0)}`],
        ['Value:', T`${F(V(e.value), 0)}\ \text{thousand}${be !== undefined ? T`,\ \text{below the price from year } ${F(be, 0)}` : ''}`],
        ['The buyer loses if the insured person lives longer than estimated: longevity risk. The estimate comes from doctors paid by the seller’s side; sick people sell gladly, but so do those who feel healthier than their file suggests.', null],
      ]);
    }
    upd();
  }

  function vizStep(root) {
    const f = frame(root, 'Rising interest: by calendar or by performance?', 'Subordinated loan of 10 million, five years.');
    const e = slider(f.ctr, { label: 'Interest coverage ratio in year 1', min: 0.8, max: 3, step: 0.1, value: 1.4, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Yearly change of the ratio', min: -0.3, max: 0.6, step: 0.05, value: 0.25, format: s2 }, upd);
    function upd() {
      const Y = [1, 2, 3, 4, 5], tm = [0.06, 0.07, 0.085, 0.1, 0.12], need = [0, 1.6, 1.9, 2.2, 2.5], bon = [0, 0.02, 0.035, 0.05, 0.07], ic = Y.map(y => Math.max(0, e.value + g.value * (y - 1))), cr = Y.map((y, i) => 0.05 + (ic[i] >= need[i] ? bon[i] : 0)), hy = Y.map((y, i) => tm[i] * 0.6 + (ic[i] >= need[i] ? bon[i] : 0)), sm = x => x.reduce((u, v) => u + v, 0);
      f.plot.innerHTML = table(['Year', 'Coverage', 'Required', 'By calendar', 'By criterion', 'Hybrid'], Y.map((y, i) => [y, n2(ic[i]), i ? n1(need[i]) : '', p1(tm[i]), p1(cr[i]), p1(hy[i])]), Y.map((y, i) => (i && ic[i] >= need[i] ? i : -1)).filter(i => i >= 0));
      f.out.innerHTML = `<span>Interest over five years: calendar <b>${p1(sm(tm))}</b>, criterion <b>${p1(sm(cr))}</b>, hybrid <b>${p1(sm(hy))}</b></span>`;
      explain(f.calc, [
        ['By calendar interest rises no matter what: if business does not grow as planned, the burden rises just when money is lacking.', null],
        ['By criterion the firm pays more only if it can afford to (highlighted years). The lender bears more risk and demands a higher basic rate or additional share. In practice both are combined.', null],
      ]);
    }
    upd();
  }

  function vizPik(root) {
    const f = frame(root, 'PIK: interest is paid with more debt', 'What does the borrower owe?');
    const a = slider(f.ctr, { label: 'Loan (million)', min: 1, max: 20, step: 0.5, value: 3, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Interest', min: 0.04, max: 0.18, step: 0.005, value: 0.11, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Term (years)', min: 2, max: 10, step: 1, value: 4, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Toggle: share paid in cash', min: 0, max: 1, step: 0.1, value: 0, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth of the firm’s value', min: -0.05, max: 0.2, step: 0.01, value: 0.06, format: p0 }, upd);
    function upd() {
      const rr = r.value + (t.value < 1 && t.value > 0 ? 0.005 : 0), D = Array.from({ length: n.value + 1 }, (_, i) => [i, a.value * (1 + rr * (1 - t.value)) ** i]), V = D.map(([i]) => [i, 2 * a.value * (1 + g.value) ** i]), end = D[n.value][1], cash = D.slice(0, -1).reduce((u, x) => u + x[1] * rr * t.value, 0);
      draw(f.plot, { height: 200, x: { domain: [0, n.value], label: 'Year', format: n0 }, y: { domain: [0, Math.max(end, V[n.value][1], V[0][1]) * 1.08], label: 'Million', format: n0 }, legend: [{ label: 'debt', color: C2 }, { label: 'value left for this rank (at the start twice the loan)', color: C1 }], series: [{ type: 'line', data: V, color: C1, width: 2.4, dash: true }, { type: 'line', data: D, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Due at the end: <b>${n2(end)}</b></span><span>Interest paid in cash before: <b>${n2(cash)}</b></span><span>Loan to value: 50% → <b>${p0(end / V[n.value][1])}</b></span>`;
      explain(f.calc, [
        ['Balloon payment:', T`${F(a.value, 1)}\cdot(1 + ${F(rr * (1 - t.value), 4)})^{${n.value}} = ${F(end, 2)}`],
        ['The firm keeps its cash, but debt grows with compound interest. If it grows faster than the firm’s value, the cushion disappears without any default being visible beforehand. With a toggle note the borrower may choose; unpaid interest costs a surcharge (here 0.5 points).', null],
      ]);
    }
    upd();
  }

  function vizPart(root) {
    const f = frame(root, 'Interest, profit participation, warrants', 'Return on a mezzanine loan of 10 million over five years, depending on the success of the firm.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0.02, max: 0.12, step: 0.005, value: 0.07, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Participation in EBIT', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const w = slider(f.ctr, { label: 'Warrants: share of the firm at today’s price', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth of the firm', min: -0.1, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const eb = t => 5 * (1 + g.value) ** t, pp = t => (s.value > 0 ? Math.max(0.16, Math.min(0.25, s.value * eb(t))) : 0), war = gg => w.value * Math.max(0, 40 * (1 + gg) ** 5 - 40), irr = cf => { let lo = -0.9, hi = 2; const N = y => cf.reduce((u, x, i) => u + x / (1 + y) ** i, 0); for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (N(m) > 0) lo = m; else hi = m; } return lo; }, mk = (cc, p, wr) => [-10, ...[1, 2, 3, 4, 5].map(t => 10 * cc + (p ? pp(t) : 0) + (t === 5 ? 10 + (wr ? war(g.value) : 0) : 0))], A = irr(mk(c.value, 0, 0)), B = irr(mk(c.value, 1, 0)), C = irr(mk(c.value, 1, 1)), mx = Math.max(A, B, C, 0.01);
      f.plot.innerHTML = bars([{ label: 'Coupon only', off: 0, w: 100 * A / mx, color: MUTED, text: p1(A) }, { label: '+ profit participation', off: 0, w: 100 * B / mx, color: C4, text: p1(B) }, { label: '+ warrants', off: 0, w: 100 * C / mx, color: C1, text: p1(C) }]);
      f.out.innerHTML = `<span>EBIT in year 5: <b>${n1(eb(5))}</b> million</span><span>Participation in year 5: <b>${n2(pp(5))}</b> (floor 0.16, cap 0.25)</span><span>Warrants at the end: <b>${n2(war(g.value))}</b></span>`;
      explain(f.calc, [
        ['Profit participation in year 1:', T`\max(0.16,\ \min(0.25,\ ${P(s.value, 1)}\cdot ${F(eb(1), 2)})) = ${F(pp(1), 2)}`],
        ['Warrants:', T`${P(w.value, 1)}\cdot\max(0,\ 40\cdot(1 + ${F(g.value, 2)})^5 - 40) = ${F(war(g.value), 2)}`],
        ['The three components form a ladder from debt to equity. The floor limits the lender’s disappointment, the cap the owner’s regret. Warrants pay only on success and cost the firm no cash, but dilute its owners.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2vc/insurance', level: 'C2',
    kicker: 'CAIA Level II · Volatility and Complexity · Chapter 39',
    title: 'Insurance-Linked Products and Hybrid Securities',
    lead: 'A hurricane does not read the financial news. That is precisely why its risk is interesting: it has nothing to do with stocks and interest rates. This chapter shows how storms, long lives and early deaths became securities, and how lenders at the border between debt and equity make themselves comfortable.',
    tex: T`s = a + \htmlClass{c-prem}{b}\cdot \htmlClass{c-beta}{EL}`,
    legend: [['c-beta', 'expected loss'], ['c-prem', 'multiplier demanded']],
    story: [
      ['il-cat', '<path d="M60 32 m-22 0 a22 22 0 1 1 22 22 a14 14 0 1 1 0 -28 a7 7 0 1 1 0 14" fill="none" stroke="currentColor" stroke-width="5"/><path d="M82 12 L104 6 M38 54 L16 60" stroke="var(--hero-accent)" stroke-width="5"/>', 'Catastrophe bonds', 'Wind as a coupon'],
      ['il-long', '<path d="M10 10 C50 12 80 20 110 54" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="6 5"/><path d="M10 10 C70 10 96 20 112 48" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Longevity and mortality', 'Two opposite risks'],
      ['il-life', '<rect x="26" y="8" width="68" height="48" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M38 22 H82 M38 34 H66" stroke="currentColor" stroke-width="4"/><circle cx="80" cy="44" r="7" fill="var(--hero-accent)"/>', 'Life settlements', 'Buying a policy'],
      ['il-mezz', '<rect x="20" y="40" width="80" height="16" fill="currentColor"/><rect x="20" y="24" width="80" height="14" fill="var(--hero-accent)"/><rect x="20" y="8" width="80" height="14" fill="currentColor" opacity=".4"/>', 'Mezzanine', 'Between debt and equity'],
    ],
    secs: [
      ['il-theory', '0. Theory', 'How does an insurance risk become a security?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Insurance-linked security (ILS)</b><p>A tradable instrument whose payment depends on an insured event.</p></div>
<div><b>Reinsurance</b><p>Insurance for insurance companies.</p></div>
<div><b>Sponsor</b><p>The insurer or reinsurer who passes on the risk.</p></div>
<div><b>Trigger</b><p>The rule that determines whether investors lose principal.</p></div>
<div><b>Attachment and exhaustion point</b><p>Level of loss at which the loss of principal begins, and at which everything is gone.</p></div>
<div><b>Basis risk</b><p>Payment and actual loss of the protected party do not coincide.</p></div>
<div><b>Longevity risk</b><p>People live longer than expected and draw pensions for longer.</p></div>
<div><b>Mezzanine</b><p>Subordinated financing between senior debt and equity.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In August 1992 Hurricane Andrew destroyed large parts of southern Florida. Several insurers went bankrupt, and reinsurance became scarce and expensive. The earthquakes of Northridge (1994) and Kobe (1995) followed. The insurance industry realised that its own capital was not enough for the largest events, whereas for the world’s capital markets even 50 billion are only the movement of an ordinary day. From the mid-1990s this led to the first <b>catastrophe bonds</b>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: idiosyncratic to the world, but large for one industry</h3>
<p>A storm is a severe blow to regional insurers, but for a globally diversified investor it is almost pure diversifiable risk. According to pure theory it should therefore bring <b>no premium</b>. That it nevertheless does is due to the fact that few investors are willing and able to analyse it, and that insurers cannot spread it further. Thus both sides gain: the insurer obtains protection, the investor a source of return with a beta of almost zero.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Nature and financial markets are independent.</b> This is approximately true for storms and earthquakes. For pandemics it is not: they affect death rates, stocks and credit at once.</p>
<p><b>2. Expected loss can be modelled.</b> Three specialised firms supply the figures on which almost the whole market relies. If climate or building density changes, all may be wrong at the same time.</p>
<p><b>3. The collateral is safe.</b> Investors bear the risk of nature, not of the bank. In 2008 this proved wrong for some bonds, when Lehman was the partner that guaranteed the collateral’s return. Since then the collateral has consisted of very safe short-term paper.</p>
<p><b>4. The insured party does not change its behaviour.</b> If it can pass on its actual losses, it may examine less carefully (moral hazard). Therefore it usually retains part of the risk.</p>
</div>`],
      ['il-cat', '1. Catastrophe bonds', 'Structure, triggers and price', T`
<h3>The structure</h3>
<deal cat>
<p>The <b>SPV</b> receives the principal from investors, invests it safely and sells protection to the sponsor. If nothing happens, investors receive the interest on the collateral <b>plus</b> the premium from the sponsor, and at the end their principal. If the event occurs, the collateral goes in part or entirely to the sponsor. Terms are 1 to 5 years, mostly 3; coupons are floating, usually paid quarterly. The investor is a <b>seller of protection</b>.</p>
<viz vizCat>
<h3>Four triggers</h3>
<viz vizTrig>
<table class="t"><thead><tr><th>Trigger</th><th>Based on</th><th>Sponsor</th><th>Investor</th></tr></thead><tbody>
<tr><td><b>Indemnity</b></td><td>actual claims of the sponsor</td><td>no basis risk</td><td>slow settlement, moral hazard, higher spread</td></tr>
<tr><td><b>Industry loss</b></td><td>index of all insurers’ claims</td><td>basis risk</td><td>faster, no influence of the sponsor</td></tr>
<tr><td><b>Parametric</b></td><td>physical measurement: wind, magnitude, place</td><td>largest basis risk</td><td>fast, transparent</td></tr>
<tr><td><b>Modelled</b></td><td>calculation with event data and an agreed portfolio</td><td>basis risk, model risk</td><td>quite fast, depends on the model</td></tr>
</tbody></table>
<viz vizType>
<h3>Price</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Coupon</span>$$\text{reference rate} + s$$</div><div class="fcard"><span class="flabel">Spread</span>$$s = a + b\cdot EL$$</div><div class="fcard"><span class="flabel">Expected loss</span>$$\small EL = P(\text{event})\cdot \text{loss share}$$</div></div>
<viz vizSpr>
<h3>Benefits and drawbacks</h3>
<viz vizPort>
<table class="t"><thead><tr><th>For</th><th>Against</th></tr></thead><tbody>
<tr><td>practically no correlation with financial risks</td><td>low liquidity</td></tr>
<tr><td>hardly any interest rate risk (floating)</td><td>distribution strongly skewed to the left</td></tr>
<tr><td>attractive spread in relation to expected loss</td><td>residual credit risk of collateral and partners</td></tr>
<tr><td>alternative beta: payment for event risk; perhaps alpha through selection, timing and understanding complexity</td><td>model risk; concentration in a few regions such as US wind</td></tr>
</tbody></table>
<p>Besides bonds there are <b>derivatives</b>: options, swaps and industry loss warranties that pay according to an index. They need less structuring, but usually entail basis risk.</p>`],
      ['il-long', '2. Longevity and mortality', 'Living too long, dying too soon', T`
<h3>Longevity risk</h3>
<p>In rich European countries a 60-year-old could expect about 15 more years a century ago; today it is roughly 24. What is good news for people is expensive for those who promised lifelong pensions: <b>pension funds, life insurers and states</b>. States are affected in three ways: through civil servants’ pensions, through social security, and as the last resort if others fail.</p>
<viz vizLong>
<h3>Longevity swap</h3>
<deal lswap>
<viz vizLswap>
<table class="t"><thead><tr><th>Risk with a longevity swap</th><th>Meaning</th></tr></thead><tbody>
<tr><td><b>Counterparty</b></td><td>it must pay for decades</td></tr>
<tr><td><b>Rollover</b></td><td>the contract ends before the pensions do</td></tr>
<tr><td><b>Basis</b></td><td>with an index: own members differ from the population</td></tr>
<tr><td><b>Legal</b></td><td>private contracts with individual clauses</td></tr>
</tbody></table>
<h3>Mortality risk and extreme mortality</h3>
<p>For life insurers the opposite is dangerous: many <b>early</b> deaths. An insurer that sells pensions and life insurance alike thus hedges itself in part. For the extreme case (pandemic, terror, natural disaster) there are <b>extreme mortality bonds</b> with an SPV like that of cat bonds:</p>
<viz vizMort>
<p>Models divide mortality into a <b>base</b>, a <b>terror</b> and a <b>pandemic</b> component; the last dominates. According to Krutov errors arise from catastrophic events, chance, wrongly estimated trends, wrongly estimated claims, and bad data. Individual tranches may be improved by a <b>credit wrap</b>, a guarantee by another insurer.</p>`],
      ['il-life', '3. Life settlements', 'Buying other people’s policies', T`
<h3>The transaction</h3>
<deal life>
<p>Premiums for a life insurance policy are often constant while the probability of dying rises with age. In the first years the insured person pays too much, later too little. An old policy therefore has a value, often far above the <b>surrender value</b> that the insurer pays on cancellation. If the insured no longer needs or can no longer afford it, a sale to a third party is better for them than cancellation.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Both sides gain if</span>$$\text{surrender value} \lt \text{price} \lt NPV$$</div><div class="fcard"><span class="flabel">Net present value for the buyer</span>$$NPV = \frac{F}{(1+r)^n} - c\,F\,\frac{1 - (1+r)^{-n}}{r}$$</div></div>
<viz vizLife>
<p>If the insured is terminally ill with a life expectancy below two years, one speaks of a <b>viatical settlement</b>; it is strictly regulated in many places. Supporters point out that it provides money when it is needed most.</p>
<h3>What the investor should know</h3>
<ul>
<li><b>Low correlation</b> with stocks; but changes in interest rates affect value like that of a long bond.</li>
<li><b>Longevity risk</b>: medical progress lengthens all lives at the same time.</li>
<li><b>Valuation</b> by the fund itself, with estimated life expectancies: reported returns look smooth and may be wrong.</li>
<li><b>Liquidity</b>: hardly any secondary market; and premiums must be paid throughout, i.e. negative cash flow for years.</li>
<li><b>Law and ethics</b>: insurable interest, data protection, and the uneasy feeling of profiting from an early death.</li>
</ul>
<p>Studies: for 17 open-end funds Braun, Gatzert and Schmeiser found positive, steady returns between 2003 and 2010, but warned of valuation risk. In a data set of about 9,000 policies Januário and Naik found that sellers received more than four times the surrender value and buyers could expect about 12.5% a year.</p>`],
      ['il-mezz', '4. Mezzanine', 'Between debt and equity', T`
<h3>The problem: no free cash for interest</h3>
<p>A firm needs more capital, but senior loans already use up its cash flow. Mezzanine lenders therefore move their compensation to where it hurts least: <b>later</b>, <b>only on success</b>, or <b>in shares</b>. The basics are in <a href="#/caia1pd/credit">private credit</a>.</p>
<table class="t"><thead><tr><th>Feature</th><th>Compensation depends on</th><th>Suitable for</th></tr></thead><tbody>
<tr><td><b>Step-up rate</b></td><td>time or key figures</td><td>firms whose cash flow grows in the foreseeable future</td></tr>
<tr><td><b>PIK</b></td><td>time, paid at the end</td><td>firms without free cash today</td></tr>
<tr><td><b>Profit participation</b></td><td>EBIT, with floor and cap</td><td>firms with stable but uncertain profits</td></tr>
<tr><td><b>Warrants</b></td><td>value of the shares</td><td>firms with unpredictable cash flow and great opportunities</td></tr>
</tbody></table>
<h3>Step-up rates</h3>
<viz vizStep>
<h3>Payment in kind (PIK)</h3>
<viz vizPik>
<div class="fgrid"><div class="fcard"><span class="flabel">Amount due with PIK</span>$$D_n = D_0(1 + r)^n$$</div></div>
<p>PIK lenders receive a commitment or arrangement fee, compound interest, and sometimes a <b>ticking fee</b> for the time between commitment and payment. With a <b>PIK toggle</b> note the borrower may switch between cash and additional debt; for deferral the rate rises by typically 0.25 to 1 point.</p>
<h3>Profit participation and warrants</h3>
<viz vizPart>
<table class="t"><thead><tr><th></th><th>Warrant</th><th>Exchange-traded option</th><th>Convertible bond</th></tr></thead><tbody>
<tr><td>Issuer</td><td>the firm itself</td><td>other market participants</td><td>the firm</td></tr>
<tr><td>Exercise</td><td>new shares, dilution</td><td>existing shares</td><td>bond is surrendered</td></tr>
<tr><td>Term</td><td>years</td><td>months</td><td>years</td></tr>
<tr><td>Loan after exercise</td><td>continues</td><td>—</td><td>extinguished</td></tr>
</tbody></table>
<h3>Project finance and public-private partnerships</h3>
<p>In project finance an <b>SPV</b> is established for a single project, such as a road or a hospital. Lenders look only at the project’s cash flows and have usually no recourse to the owners. Debt often makes up 70% and more; mezzanine closes the gap to equity. In a <b>public-private partnership</b> (PPP) state and firms divide risks by contract: construction and operation usually go to the private party, the state pays for availability or users pay tolls. See also <a href="#/caia1ra/infra">infrastructure</a>.</p>`],
      ['il-prac', 'In practice', 'How a fund buys a cat bond', T`
<ol class="steps">
<li><b>Set the limit</b><span class="who">investor</span><p>How much may the portfolio lose in a single event of the century? This amount, not volatility, determines the share.</p></li>
<li><b>Read the offering</b><span class="who">analyst</span><p>Which region, which perils, which trigger, what definition of an “event”? Does the 72-hour clause apply to storms?</p></li>
<li><b>Check the model</b><span class="who">actuary</span><p>Compare expected loss, attachment and exhaustion probabilities with a second model. Apply a surcharge for climate and building density.</p></li>
<li><b>Examine collateral</b><span class="who">lawyer</span><p>What is the money invested in, who holds it, what happens if a partner fails?</p></li>
<li><b>Compare price</b><span class="who">portfolio manager</span><p>Spread divided by expected loss, compared with bonds of similar risk and with reinsurance prices.</p></li>
<li><b>Check overlap</b><span class="who">risk team</span><p>Five bonds with different names but all Florida wind are one risk.</p></li>
<li><b>Watch the season</b><span class="who">June to November</span><p>Prices fall when a storm approaches. Trading then means betting on the weather.</p></li>
<li><b>After the event</b><span class="who">trustee, investors</span><p>With indemnity triggers principal may be retained for months or years beyond maturity until all claims are settled.</p></li>
</ol>`],
    ],
    deals: {
      cat: { w: 740, h: 270, aria: 'Catastrophe bond', nodes: { S: { x: 100, y: 65, label: 'Sponsor', sub: 'insurer', kind: 'mkt', w: 130 }, V: { x: 370, y: 65, label: 'SPV', kind: 'bank', w: 120 }, I: { x: 640, y: 65, label: 'Investors', kind: 'me', w: 130 }, C: { x: 370, y: 205, label: 'Collateral account', sub: 'safe short-term paper', kind: 'bank', w: 180 } }, edges: [{ from: 'S', to: 'V', label: 'premium', color: 'c1', lane: 1 }, { from: 'V', to: 'S', label: 'payment on event', color: 'c2', lane: 1, dash: true }, { from: 'I', to: 'V', label: 'principal', color: 'c1', lane: 1 }, { from: 'V', to: 'I', label: 'coupon, principal', color: 'c1', lane: 1 }, { from: 'V', to: 'C', label: 'invests', color: 'c4', both: true }], caption: 'The dashed payment comes from the investors’ principal. As the money is already in the account, the sponsor need not worry about whether anyone will pay.' },
      lswap: { w: 740, h: 170, aria: 'Longevity swap', nodes: { P: { x: 130, y: 70, label: 'Pension plan', sub: 'fears long lives', kind: 'me', w: 150 }, C: { x: 610, y: 70, label: 'Reinsurer', sub: 'takes them over', kind: 'bank', w: 150 } }, edges: [{ from: 'P', to: 'C', label: 'fixed: assumed pensions plus margin', color: 'c2', lane: 1 }, { from: 'C', to: 'P', label: 'floating: pensions by actual survival or index', color: 'c1', lane: 1 }], caption: 'Indemnity-based: survival of the plan’s own members. Index-based: survival of the population.' },
      life: { w: 740, h: 270, aria: 'Life settlement', nodes: { O: { x: 100, y: 65, label: 'Insured person', sub: 'sells the policy', kind: 'mkt', w: 150 }, I: { x: 620, y: 65, label: 'Investor', sub: 'new beneficiary', kind: 'me', w: 140 }, L: { x: 620, y: 205, label: 'Life insurer', kind: 'bank', w: 140 } }, edges: [{ from: 'I', to: 'O', label: 'purchase price', color: 'c1', lane: 1 }, { from: 'O', to: 'I', label: 'policy', color: 'c4', lane: 1 }, { from: 'I', to: 'L', label: 'premiums', color: 'c2', lane: 1 }, { from: 'L', to: 'I', label: 'sum insured', color: 'c1', lane: 1 }], caption: 'For the investor the policy is a zero-coupon bond with negative interest and an unknown maturity date.' },
    },
    viz: { vizCat, vizTrig, vizType, vizSpr, vizPort, vizLong, vizLswap, vizMort, vizLife, vizStep, vizPik, vizPart },
    qa: [
      ['Describe the structure of a catastrophe bond and the role of the collateral account.', 'A sponsor concludes a protection contract with an SPV, which issues bonds to investors. The principal is held in a collateral account in safe short-term paper. The sponsor pays a premium, and investors receive it together with the interest on the collateral. If the trigger is met, the SPV pays the sponsor from the collateral, and the investors lose principal. As the money is available from the start, credit risk is largely eliminated on both sides.', ['SPV', 'collateral', 'loss of principal']],
      ['Compare indemnity and parametric triggers from the point of view of sponsor and investor.', 'With the indemnity trigger the payment follows the sponsor’s actual claims: no basis risk for the sponsor, but moral hazard, slow settlement and thus a higher spread for investors. The parametric trigger depends on physical measurements: transparent, quick and free of influence, but the sponsor bears the risk that payment and actual loss differ considerably.', ['actual claims', 'measurement', 'basis risk vs moral hazard']],
      ['Why do extreme mortality bonds diversify less than earthquake bonds?', 'The main cause of a jump in mortality is a pandemic. It interrupts production, trade and travel and depresses stocks and credit, so the bond loses at the same time as other investments. The occurrence of an earthquake, on the other hand, is practically independent of financial markets, and its economic effects are regional.', ['pandemic', 'simultaneous losses', 'regional event']],
      ['Which risks does a buyer of a life insurance policy bear, and between which limits must the price lie?', 'The most important is longevity risk: if the insured lives longer, more premiums are due and the payment comes later. In addition there are interest rate risk, uncertain valuation, illiquidity, continuous need for cash, and legal and ethical risks. The price must exceed the surrender value, otherwise the owner would not sell, and be below the net present value of the policy, otherwise the buyer does not earn.', ['longevity', 'liquidity, valuation', 'surrender value to NPV']],
      ['Which mezzanine form suits a firm with little cash today but uncertain, possibly large growth?', 'Warrants, possibly together with PIK interest. Warrants burden cash flow not at all and pay the lender for the uncertainty on success; PIK postpones interest until maturity. A time-based step-up rate would be dangerous, because interest rises even if growth fails to materialise. Disadvantages are the dilution of owners and rapidly growing debt.', ['no cash', 'participation in success', 'dilution, compounding']],
    ],
    probs: [
      ['Spread (3 points)', 'Spread model: 3.33% + 2.40 · expected loss. Expected loss 1.6%, reference rate 3.5%. Coupon and expected return above the reference rate?', [
        ['Spread', T`$$3.33 + 2.40\cdot 1.6 = 7.17\%$$`],
        ['Coupon', T`$$3.5 + 7.17 = 10.67\%$$`],
        ['Expected excess', T`$$7.17 - 1.6 = 5.57\%$$`]]],
      ['Triggers (4 points)', 'A bond of 200 million covers claims from 400 to 600 million. The insurer has claims of 480 million; the industry lost 10.4 billion (index trigger from 8 to 12 billion). Payment under both variants, and the insurer’s basis risk?', [
        ['Indemnity', T`$$\frac{480 - 400}{200} = 40\%\ \Rightarrow\ 80\ \text{million}$$`],
        ['Industry index', T`$$\frac{10.4 - 8}{4} = 60\%\ \Rightarrow\ 120\ \text{million}$$`],
        ['Basis', 'The insurer receives 40 million too much; with a different storm it may be too little.']]],
      ['Life settlement (5 points)', 'Sum insured 800,000, premium 3% a year at year end, life expectancy 8 years, discount rate 9%. Value of the policy? Value if the person lives 12 years? Result with a purchase price of 200,000?', [
        ['Premiums, 8 years', T`$$24{,}000\cdot 5.535 = 132{,}836$$`],
        ['Sum insured', T`$$800{,}000/1.09^8 = 401{,}493$$`],
        ['Value', T`$$268{,}657;\ \text{advantage } +68{,}657$$`],
        ['12 years', T`$$284{,}428 - 171{,}857 = 112{,}571;\ \text{i.e. } -87{,}429$$`],
        ['Interpretation', 'Four more years of life turn the gain into a loss.']]],
      ['PIK (3 points)', 'Loan of 3 million, 11% PIK, 4 years. Final payment? Compare total payments with a loan paying interest in cash.', [
        ['Final payment', T`$$3\cdot 1.11^4 = 4.554\ \text{million}$$`],
        ['With cash interest', T`$$4\cdot 0.33 + 3 = 4.32\ \text{million}$$`],
        ['Interpretation', '0.23 million more, but no payment for four years; everything depends on the last day.']]],
      ['Profit participation (3 points)', 'Participation of 5% of EBIT, floor 0.25 million, cap 0.60 million a year. EBIT 4, 7.5 and 14 million. Payments?', [
        ['Year 1', T`$$5\%\cdot 4 = 0.20\ \Rightarrow\ 0.25\ \text{(floor)}$$`],
        ['Year 2', T`$$5\%\cdot 7.5 = 0.375$$`],
        ['Year 3', T`$$5\%\cdot 14 = 0.70\ \Rightarrow\ 0.60\ \text{(cap)}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Rosalind Ferreira manages alternative income for the Calder Endowment. Four proposals are on the table:</p><p><b>1.</b> Three-year cat bond on hurricanes, indemnity trigger, layer from 300 to 500 million of claims, bond volume 200 million, expected loss 1.2%, spread 6.5%, interest on collateral 3.8%. <b>2.</b> Extreme mortality bond, attachment point 120%, exhaustion point 145% of the index, spread 4%. <b>3.</b> A single life insurance policy: sum insured 1 million, yearly premium 35,000, life expectancy 9 years, asking price 290,000, surrender value 60,000, discount rate 8%. <b>4.</b> A subordinated loan of 5 million to a software company, 12% PIK, five years.</p><p>The broker emphasises: “All four are uncorrelated with stocks.”</p>',
    mcq: [
      ['Expected return of the cat bond a year:', ['9.1%', '10.3%', '5.3%', '6.5%'], 0, '3.8 + 6.5 − 1.2.'],
      ['A hurricane causes claims of 350 million. Loss of principal:', ['25%', '50%', '70%', 'none'], 0, '(350 − 300) / 200.'],
      ['The disadvantage of this trigger for Calder is mainly:', ['moral hazard and slow settlement', 'basis risk', 'lack of a legal basis', 'dependence on wind speed'], 0, 'It pays according to the insurer’s actual claims, so the insurer has less reason to be economical, and settling takes years. Basis risk is low for this trigger.'],
      ['In a pandemic the mortality index reaches 130%. Loss of the second bond:', ['40%', '30%', '10%', '100%'], 0, '(130 − 120) / 25.'],
      ['In this case Calder must expect that:', ['stocks fall at the same time', 'stocks are unaffected', 'the cat bond fails as well', 'the policy loses its entire value'], 0, 'A mortality of 20% above normal means a severe pandemic. In 2020 one saw what this means for stock markets.'],
      ['The net present value of the policy is about:', ['282,000', '500,000', '219,000', '400,000'], 0, '500,249 − 35,000 · 6.247 = 281,600.'],
      ['The asking price is therefore:', ['too high for the buyer', 'below the surrender value', 'favourable', 'exactly fair'], 0, '1 million/1.08⁹ − 35,000 · 6.25 = 282,000. The price of 290,000 is above this.'],
      ['If the insured lives longer than expected, the value for the buyer:', ['falls', 'rises', 'remains unchanged', 'becomes equal to the surrender value'], 0, 'The sum insured comes later, and additional premiums must be paid until then.'],
      ['Amount due from the software company after five years:', ['8.8 million', '8.0 million', '5.0 million', '5.6 million'], 0, '5 · 1.12⁵ = 8.81.'],
      ['The main danger of the PIK structure is that:', ['debt may grow faster than the value of the firm', 'interest falls due every quarter', 'the lender becomes a senior creditor', 'warrants dilute'], 0, 'Interest is added to the debt: 5 million become 8.8 million in five years. If the company does not grow accordingly, repayment is lacking.'],
      ['The broker’s statement is least true of:', ['the software loan', 'the cat bond', 'an earthquake bond', 'all are equally uncorrelated'], 0, 'Corporate credit risk moves with stocks.'],
      ['How should Ferreira limit the share of cat bonds?', ['by the loss in a single extreme event', 'by volatility', 'by the Sharpe ratio', 'not at all, because of zero correlation'], 0, 'Volatility and Sharpe ratio look excellent until the hurricane comes. What counts is how much would be missing afterwards.'],
    ],
    sum: {
      formulas: [['spread', T`$a + b\cdot EL$`, 'model of Bodoff and Gan'], ['loss of principal', T`$\dfrac{L - A}{E - A}$`, 'between 0 and 1'], ['life settlement', T`$\dfrac{F}{(1+r)^n} - cF\,\dfrac{1-(1+r)^{-n}}{r}$`, 'premiums are negative coupons'], ['PIK', T`$D_0(1+r)^n$`, 'one final payment'], ['profit participation', T`$\min(\max(s\cdot\text{EBIT},\text{floor}),\text{cap})$`, '']],
      mistakes: [['Uncorrelated = harmless.', 'The entire principal may be lost.'], ['Mortality bonds = cat bonds.', 'A pandemic hits everything.'], ['Policy value rises with a longer life.', 'It falls.'], ['PIK = cheaper.', 'Compound interest.']],
      terms: [['cat bond', 'bond that loses principal upon a natural disaster'], ['indemnity trigger', 'based on the sponsor’s actual claims'], ['longevity swap', 'fixed against actual pension payments'], ['viatical settlement', 'policy of a terminally ill person'], ['surrender value', 'amount the insurer pays on cancellation'], ['toggle', 'right to choose between cash and PIK'], ['PPP', 'public-private partnership']],
      goals: [['Catastrophe bonds', '<a href="#il-cat">Part 1</a>, T1–T2, P1–P2'], ['Longevity and mortality', '<a href="#il-long">Part 2</a>, T3'], ['Life settlements', '<a href="#il-life">Part 3</a>, T4, P3'], ['Mezzanine', '<a href="#il-mezz">Part 4</a>, T5, P4–P5']],
      note: 'Previous: <a href="#/caia2vc/structured">Complexity and Structured Products</a>. Next: <a href="#/caia2vc/crossborder">Cross-Border Real Estate</a>.',
    },
    defs: { s: ['Spread', 'or share of profit'], a: ['Constant', ''], b: ['Loss multiplier', ''], EL: ['Expected loss per year', ''], L: ['Actual loss', ''], A: ['Attachment point', ''], E: ['Exhaustion point', ''], F: ['Sum insured', ''], r: ['Discount or interest rate', ''], n: ['Years', ''], c: ['Premium as a share of the sum insured', ''], NPV: ['Net present value', ''], D0: ['Initial loan', ''], Dn: ['Debt after n years', ''] },
    symbols: [['s', 's'], ['a', 'a'], ['b', 'b'], ['EL', 'EL'], ['L', 'L'], ['A', 'A'], ['E', 'E'], ['F', 'F'], ['r', 'r'], ['n', 'n'], ['c', 'c'], ['NPV', 'NPV'], ['D_0', 'D0'], ['D_n', 'Dn']],
    terms: [['moral hazard', 'Careless or self-serving behaviour, because others bear the consequences.'], ['alternative beta', 'Reward for risks other than the stock market.'], ['letter of credit', 'Payment promise by a bank.'], ['interest coverage ratio', 'EBIT divided by interest.'], ['recourse', 'The borrower or owner is liable beyond the collateral.'], ['dilution', 'Existing owners’ share falls through new shares.'], ['trustee', 'Independent party who holds the assets for the investors.']],
  });
})();
