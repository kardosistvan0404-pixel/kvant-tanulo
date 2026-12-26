/* CAIA Level I · Real Assets · Commodities
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s2 = sp(n2);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  const vizWays = root => caseLab(root, 'Which way suits whom?', 'Six investors, five ways of access.', [
    ['A mill wants to be sure that its machines never have to stop for lack of wheat.', 0, '', 'It enjoys the convenience yield, so for it physical stock makes sense.'],
    ['A pension fund wants a broad, cheap exposure to 20 raw materials, with a daily liquid market.', 1, '', 'Index futures or swaps, with bonds as collateral.'],
    ['An investor buys oil shares, and is surprised that in a share market crash they lose although oil has risen.', 2, '', 'Commodity shares have two betas: to the commodity and to the share market.'],
    ['An insurer may not trade futures, but wants a guaranteed principal and a share in the rise of oil.', 3, '', 'A commodity-linked note: bond plus option. Risk: the issuer.'],
    ['A private investor wants to hold a little gold in their brokerage account, in a trust with bars in a vault.', 4, '', 'A physically backed exchange-traded fund; the holder has a claim on the portfolio.'],
    ['Investors in a listed product became simple creditors when its issuing bank failed.', 3, '', 'An exchange-traded note is a debt security, unlike a fund. Credit risk of the issuer.'],
  ], ['Physical stock', 'Futures, swaps', 'Producer shares', 'Commodity-linked note, ETN', 'Exchange-traded fund']);

  function vizNote(root) {
    const f = frame(root, 'Commodity-linked note with a guaranteed principal', 'Principal 1,000,000; index today 500; one year. Payment = principal · (1 + rise above the strike) + coupon.');
    const k = slider(f.ctr, { label: 'Strike price', min: 450, max: 650, step: 10, value: 540, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.06, step: 0.0025, value: 0.015, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Index at maturity', min: 300, max: 800, step: 10, value: 600, format: n0 }, upd);
    function upd() {
      const pay = x => 1000 * (1 + Math.max(x - k.value, 0) / k.value) + 1000 * c.value, X = linspace(300, 800, 100), dir = x => 1000 * x / 500;
      draw(f.plot, { height: 220, x: { domain: [300, 800], label: 'Index at maturity', format: n0 }, y: { domain: [550, 1700], label: 'Payment (thousand)', format: n0 }, legend: [{ label: 'note', color: C1 }, { label: 'the index itself', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, dir(x)]), color: C4, dash: true, width: 2 }, { type: 'line', data: X.map(x => [x, pay(x)]), color: C1, width: 3 }, { type: 'points', data: [[g.value, pay(g.value)]], color: C3, r: 7 }] });
      const pr = 1e6 * (1 + Math.max(g.value - k.value, 0) / k.value);
      f.out.innerHTML = `<span>Principal: <b>${n0(pr)}</b></span><span>Coupon: <b>${n0(1e6 * c.value)}</b></span><span>Together: <b>${n0(pr + 1e6 * c.value)}</b></span><span>Return of the index: ${h1(g.value / 500 - 1)}</span>`;
      explain(f.calc, [
        ['Principal payment:', g.value > k.value ? T`1\,000\,000\cdot\left(1 + \frac{${g.value} - ${k.value}}{${k.value}}\right) = ${F(pr, 0)}` : T`${g.value} \le ${k.value}\ \Rightarrow\ 1\,000\,000`],
        ['Coupon:', T`1\,000\,000\cdot ${P(c.value, 2)} = ${F(1e6 * c.value, 0)}`],
        ['The option is paid for by the lower coupon: the lower the strike, the lower the coupon the issuer can give. The guarantee is worth as much as the issuer.', null],
      ]);
    }
    upd();
  }

  function vizHot(root) {
    const f = frame(root, 'Hotelling or Simon?', 'Expected price of an exhaustible raw material, today 100. Extraction technology improves, inflation is 2.5%.');
    const r = slider(f.ctr, { label: 'Required nominal return', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Yearly fall in price from technology', min: 0, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 5, max: 50, step: 1, value: 30, format: n0 }, upd);
    function upd() {
      const A = x => 100 * Math.exp(r.value * x), B = x => 100 * Math.exp((r.value - t.value) * x), I = x => 100 * Math.exp(0.025 * x), X = linspace(0, n.value, 60), M = Math.max(A(n.value), I(n.value));
      draw(f.plot, { height: 220, x: { domain: [0, n.value], label: 'Years', format: n0 }, y: { domain: [Math.min(20, B(n.value)) * 0.9, M * 1.08], label: 'Price', format: n0 }, legend: [{ label: 'Hotelling: upper bound', color: C4 }, { label: 'with technology', color: C1 }, { label: 'price level', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, I(x)]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(x => [x, A(x)]), color: C4, width: 3 }, { type: 'line', data: X.map(x => [x, B(x)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Hotelling: <b>${n0(A(n.value))}</b></span><span>With technology: <b>${n0(B(n.value))}</b>, in real terms <b>${n0(100 * B(n.value) / I(n.value))}</b></span>`;
      explain(f.calc, [
        ['Upper bound:', T`100\,e^{${F(r.value, 3)}\cdot ${n.value}} = ${F(A(n.value), 0)}`],
        ['With technology:', T`100\,e^{(${F(r.value, 3)} - ${F(t.value, 4)})\cdot ${n.value}} = ${F(B(n.value), 0)}`],
        ['In today’s money:', T`${F(B(n.value), 0)}\,e^{-0.025\cdot ${n.value}} = ${F(B(n.value) * Math.exp(-0.025 * n.value), 0)}`],
        ['If the price were expected to rise faster than the bound, everybody would hoard. It can rise more slowly, however, because it is difficult to sell short raw materials that do not exist in our warehouse.', null],
      ]);
    }
    upd();
  }

  function vizCurve(root) {
    const f = frame(root, 'Cost of carry and the shape of the curve', 'Spot price 80. Everything is a continuously compounded yearly rate.');
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Storage cost', min: 0, max: 0.15, step: 0.005, value: 0.03, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Convenience yield', min: 0, max: 0.3, step: 0.005, value: 0.12, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Expected return of the spot', min: -0.1, max: 0.15, step: 0.005, value: 0.02, format: h1 }, upd);
    function upd() {
      const b = r.value + c.value - y.value, Fw = t => 80 * Math.exp(b * t), E = t => 80 * Math.exp(h.value * t), X = linspace(0, 2, 40), a = [Fw(2), E(2), 80];
      const nm = Math.abs(b) < 1e-9 ? 'Flat' : b > 0 ? 'Contango' : 'Backwardation', nn = Math.abs(b - h.value) < 1e-9 ? 'Forward = expected spot' : b < h.value ? 'Normal backwardation' : 'Normal contango';
      draw(f.plot, { height: 220, x: { domain: [0, 2], label: 'Time to settlement (years)', format: n1 }, y: { domain: [Math.min(...a) - 3, Math.max(...a) + 3], label: 'Price', format: n0 }, legend: [{ label: 'forward curve', color: C1 }, { label: 'expected spot price (not observable)', color: C4 }], series: [{ type: 'hline', value: 80, color: MUTED }, { type: 'line', data: X.map(t => [t, E(t)]), color: C4, dash: true, width: 2.5 }, { type: 'line', data: X.map(t => [t, Fw(t)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span><b>${nm}</b></span><span>1-year forward <b>${n2(Fw(1))}</b>, 2-year <b>${n2(Fw(2))}</b></span><span>Basis (1 year): <b>${s2(80 - Fw(1))}</b></span><span>${nn}</span>`;
      explain(f.calc, [
        ['One-year forward:', T`F(1) = 80\,e^{(${F(r.value, 3)} + ${F(c.value, 3)} - ${F(y.value, 3)})\cdot 1} = ${F(Fw(1), 2)}`],
        ['Basis = spot minus forward:', T`80 - ${F(Fw(1), 2)} = ${F(80 - Fw(1), 2)}`],
        ['Expected spot price in one year:', T`80\,e^{${F(h.value, 3)}} = ${F(E(1), 2)}`],
        ['Contango and backwardation compare with <b>today’s</b> spot price and are visible. The “normal” versions compare with the <b>expected</b> spot price and can only be estimated.', null],
      ]);
    }
    upd();
  }

  function vizCal(root) {
    const f = frame(root, 'Calendar spread: a bet on the cost of carry', 'Spot 100, all costs of carry are zero at first, so the curve is flat. Long the farther contract, short the nearer one.');
    const a = slider(f.ctr, { label: 'Change in the cost of carry', min: -0.05, max: 0.05, step: 0.0025, value: 0.01, format: h2 }, upd);
    const s = slider(f.ctr, { label: 'Change in the spot price', min: -30, max: 30, step: 1, value: -10, format: sp(n0) }, upd);
    const t = slider(f.ctr, { label: 'Farther contract (years)', min: 1.5, max: 5, step: 0.5, value: 3, format: n1 }, upd);
    function upd() {
      const S = 100 + s.value, l = S * Math.exp(a.value * t.value) - 100, k = -(S * Math.exp(a.value) - 100);
      f.plot.innerHTML = bars([['Long, farther', l, C1], ['Short, 1 year', k, C2], ['Together', l + k, C3]].map(([q, v, c]) => ({ label: q, ...mid(v, 1.1), color: c, text: s2(v) })));
      f.out.innerHTML = `<span>Result of the spread: <b>${s2(l + k)}</b></span><span>A simple long forward would have brought ${s2(l)}</span>`;
      explain(f.calc, [
        ['Farther contract:', T`${F(S, 0)}\,e^{${F(a.value, 4)}\cdot ${F(t.value, 1)}} - 100 = ${F(l, 2)}`],
        ['Nearer contract, sold:', T`100 - ${F(S, 0)}\,e^{${F(a.value, 4)}} = ${F(k, 2)}`],
        ['The change in spot price almost disappears; what remains is the change of the cost of carry, times the distance in time:', T`${F(S, 0)}\cdot ${F(a.value, 4)}\cdot ${F(t.value - 1, 1)} \approx ${F(S * a.value * (t.value - 1), 2)}`],
      ]);
    }
    upd();
  }

  function vizThree(root) {
    const f = frame(root, 'Three sources of a collateralised futures return', 'One year, contract held to settlement. Return in per cent of the initial spot price.');
    const s = slider(f.ctr, { label: 'Spot return', min: -0.4, max: 0.4, step: 0.01, value: 0.05, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Initial basis (spot − futures) / spot', min: -0.15, max: 0.15, step: 0.005, value: -0.04, format: h1 }, upd);
    const r = slider(f.ctr, { label: 'Collateral yield', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Share of collateral', min: 0.1, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      const e = s.value + b.value, t = e + r.value, lev = e / c.value + r.value;
      f.plot.innerHTML = bars([['Spot return', s.value, C1], ['Roll yield', b.value, C2], ['Excess return', e, C5], ['Collateral yield', r.value, C4], ['Total, full collateral', t, C3]].map(([q, v, k]) => ({ label: q, ...mid(v, 100), color: k, text: h1(v) })));
      f.out.innerHTML = `<span>Total return: <b>${h1(t)}</b></span>${c.value < 1 ? `<span>With ${p0(c.value)} collateral (leverage ${n1(1 / c.value)}×): <b>${h1(lev)}</b></span>` : ''}<span>${b.value > 0 ? 'Backwardation' : b.value < 0 ? 'Contango' : 'Flat curve'}</span>`;
      explain(f.calc, [
        ['Roll yield = change of the basis; at settlement the basis is zero:', T`\text{roll yield} = ${P(b.value, 1)}`],
        ['Excess return of the futures:', T`${P(s.value, 0)} + (${P(b.value, 1)}) = ${P(e, 1)}`],
        ['Fully collateralised:', T`${P(e, 1)} + ${P(r.value, 2)} = ${P(t, 1)}`],
        c.value < 1 ? ['On the collateral actually posted:', T`\frac{${P(e, 1)}}{${F(c.value, 2)}} + ${P(r.value, 2)} = ${P(lev, 1)}`] : ['In contango the fall of the contract towards the spot price eats part of the spot return; in backwardation it adds to it.', null],
      ]);
    }
    upd();
  }

  function vizRoll(root) {
    const f = frame(root, 'Does rolling create money?', 'Spot price 60; it does not change for a year. The curve has a constant slope, contracts are rolled monthly, 100 units.');
    const b = slider(f.ctr, { label: 'Yearly slope of the curve', min: -0.3, max: 0.3, step: 0.01, value: -0.12, format: h0 }, upd);
    const m = slider(f.ctr, { label: 'Month', min: 1, max: 12, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const Fw = t => 60 * Math.exp(b.value * t / 12), g = 60 - Fw(1), X = Array.from({ length: 13 }, (_, i) => [i, 100 * g * i]), a = Math.max(...X.map(q => Math.abs(q[1])), 50);
      draw(f.plot, { height: 210, x: { domain: [0, 12], label: 'Month', format: n0 }, y: { domain: [-a * 1.1, a * 1.1], label: 'Accumulated gain', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: [[m.value, 100 * g * m.value]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Contract bought at <b>${n2(Fw(1))}</b>, settled at <b>60.00</b></span><span>Gain in the month: <b>${s2(100 * g)}</b></span><span>At the moment of rolling: <b>0</b></span><span>So far: <b>${s2(100 * g * m.value)}</b></span>`;
      explain(f.calc, [
        ['Price of the contract with one month left:', T`60\,e^{${F(b.value, 2)}/12} = ${F(Fw(1), 2)}`],
        ['During the month it converges to the spot price:', T`100\cdot(60 - ${F(Fw(1), 2)}) = ${F(100 * g, 1)}`],
        ['Rolling: we sell something worth 60.00 for 60.00, and buy something worth ' + n2(Fw(1)) + ' for ' + n2(Fw(1)) + '. No gain arises.', null],
        ['The gain accrued <b>while holding</b>. And it is not alpha: whoever has backwardation gives up convenience yield, which the owner of the physical stock enjoys.', null],
      ]);
    }
    upd();
  }

  function vizIndex(root) {
    const f = frame(root, 'One market, three indices', 'Three commodity groups with invented returns. Only the weights differ. Weights are rounded and simplified.');
    const e = slider(f.ctr, { label: 'Energy', min: -0.6, max: 0.6, step: 0.05, value: -0.3, format: h0 }, upd);
    const a = slider(f.ctr, { label: 'Agriculture', min: -0.6, max: 0.6, step: 0.05, value: 0.1, format: h0 }, upd);
    const m = slider(f.ctr, { label: 'Metals', min: -0.6, max: 0.6, step: 0.05, value: 0.15, format: h0 }, upd);
    function upd() {
      const W = [['Production-weighted', 0.68, 0.2, 0.12], ['Liquidity-weighted, capped', 0.31, 0.35, 0.34], ['Tier-weighted', 0.38, 0.4, 0.22]], R = W.map(w => w[1] * e.value + w[2] * a.value + w[3] * m.value);
      f.plot.innerHTML = table(['Index type', 'Energy', 'Agriculture', 'Metals', 'Return'], W.map((w, i) => [w[0], p0(w[1]), p0(w[2]), p0(w[3]), '<b>' + h1(R[i]) + '</b>'])) + bars(W.map((w, i) => ({ label: w[0], ...mid(R[i], 90), color: [C1, C3, C4][i], text: h1(R[i]) })));
      f.out.innerHTML = `<span>Largest difference: <b>${p1(Math.max(...R) - Math.min(...R))}</b></span>`;
      explain(f.calc, [
        ['Production-weighted:', T`0.68\cdot(${P(e.value, 0)}) + 0.20\cdot(${P(a.value, 0)}) + 0.12\cdot(${P(m.value, 0)}) = ${P(R[0], 1)}`],
        ['Liquidity-weighted:', T`0.31\cdot(${P(e.value, 0)}) + 0.35\cdot(${P(a.value, 0)}) + 0.34\cdot(${P(m.value, 0)}) = ${P(R[1], 1)}`],
        ['“Commodities” is therefore not one asset class with one return. Choosing the index is itself an investment decision.', null],
      ]);
    }
    upd();
  }

  function vizInfl(root) {
    const f = frame(root, 'Unexpected inflation and the portfolio', 'Portfolio of shares and bonds, partly exchanged for commodities. Sensitivities to one point of inflation surprise are assumptions: portfolio −3, commodities +6.');
    const w = slider(f.ctr, { label: 'Weight of commodities', min: 0, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Inflation surprise', min: -0.03, max: 0.05, step: 0.0025, value: 0.03, format: h2 }, upd);
    const c = slider(f.ctr, { label: 'Other correlation of the two', min: -0.5, max: 0.8, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const eA = 0.055, eC = 0.035, vA = 0.09, vC = 0.18, sI = 0.0125, k = x => (1 - x) * -3 + x * 6, vol = x => Math.sqrt(((1 - x) * vA) ** 2 + (x * vC) ** 2 + 2 * x * (1 - x) * c.value * vA * vC + (k(x) * sI) ** 2), X = linspace(0, 0.5, 50), r = (1 - w.value) * eA + w.value * eC + k(w.value) * s.value;
      let b = 0; X.forEach(x => { if (vol(x) < vol(b)) b = x; });
      draw(f.plot, { height: 210, x: { domain: [0, 0.5], label: 'Weight of commodities', format: p0 }, y: { domain: [Math.min(...X.map(vol)) * 0.95, Math.max(...X.map(vol)) * 1.05], label: 'Volatility of the portfolio', format: p1 }, series: [{ type: 'line', data: X.map(x => [x, vol(x)]), color: C1, width: 3 }, { type: 'points', data: [[w.value, vol(w.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Return with this surprise: <b>${h1(r)}</b></span><span>without commodities: ${h1(eA - 3 * s.value)}</span><span>Volatility: <b>${p1(vol(w.value))}</b>, smallest at a weight of about ${p0(b)}</span><span>Sensitivity: <b>${s2(k(w.value))}</b></span>`;
      explain(f.calc, [
        ['Sensitivity of the portfolio to inflation surprise:', T`${F(1 - w.value, 2)}\cdot(-3) + ${F(w.value, 2)}\cdot 6 = ${F(k(w.value), 2)}`],
        ['Expected return without surprise:', T`${F(1 - w.value, 2)}\cdot 5.5\% + ${F(w.value, 2)}\cdot 3.5\% = ${P((1 - w.value) * eA + w.value * eC, 2)}`],
        ['With the surprise:', T`${P((1 - w.value) * eA + w.value * eC, 2)} + (${F(k(w.value), 2)})\cdot(${P(s.value, 2)}) = ${P(r, 1)}`],
        ['The aim of commodities is not a higher expected return, but protection when shares and bonds both suffer.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1ra/commodities', level: 'C1',
    kicker: 'CAIA Level I · Real Assets',
    title: 'Commodities',
    lead: 'Oil, wheat, copper, gold: how does an institution buy them without a warehouse? The answer is futures, but the return of a futures contract is not the change of the spot price. This chapter takes it apart, clears up the misunderstandings about rolling, and asks what commodities are for in a portfolio.',
    tex: T`R = \htmlClass{c-beta}{\text{spot}} + \htmlClass{c-prem}{\text{roll}} + \text{collateral}`,
    legend: [['c-beta', 'change of the spot price'], ['c-prem', 'change of the basis']],
    story: [
      ['co-ways', '<ellipse cx="34" cy="16" rx="20" ry="7" fill="none" stroke="currentColor" stroke-width="4"/><path d="M14 16 V48 C14 58 54 58 54 48 V16" fill="none" stroke="currentColor" stroke-width="4"/><path d="M70 14 H108 V54 H70 Z M78 26 H100 M78 38 H100" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Ways of access', 'Physical, shares, notes'],
      ['co-curve', '<path d="M10 34 C40 26 76 16 110 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 34 C40 42 76 50 110 56" fill="none" stroke="currentColor" stroke-width="4"/>', 'Forward curve', 'Contango, backwardation'],
      ['co-roll', '<rect x="16" y="28" width="22" height="30" fill="currentColor"/><rect x="50" y="42" width="22" height="16" fill="var(--hero-accent)"/><rect x="84" y="36" width="22" height="22" fill="currentColor"/>', 'Return and rolling', 'Three components'],
      ['co-port', '<circle cx="60" cy="32" r="25" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 32 V7 A25 25 0 0 1 84 26 Z" fill="var(--hero-accent)"/>', 'In the portfolio', 'Diversification, indices'],
    ],
    secs: [
      ['co-theory', 'Theory', 'Theory: a raw material has no cash flow', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Convenience yield</b><p>Benefit of having the physical commodity at hand.</p></div>
<div><b>Contango</b><p>Upward-sloping forward curve.</p></div>
<div><b>Backwardation</b><p>Downward-sloping forward curve.</p></div>
<div><b>Basis</b><p>Spot price minus futures price (the usual definition).</p></div>
<div><b>Roll yield</b><p>Return from the change of the basis.</p></div>
<div><b>Collateral yield</b><p>Interest on the bonds behind the futures.</p></div>
<div><b>Excess return</b><p>Percentage change of the futures price.</p></div>
<div><b>Calendar spread</b><p>Long and short contracts of different settlement.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1980 the biologist <b>Paul Ehrlich</b> and the economist <b>Julian Simon</b> bet on the prices of five metals. Ehrlich expected scarcity, Simon ingenuity. Ten years later the price of all five had fallen in real terms, and Ehrlich sent a cheque. (Had they started in another decade, he might have won.) The other great ancestor is <b>John Maynard Keynes</b>, according to whom producers pay a premium to speculators for insuring them against falling prices. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>A share earns, a bond pays interest; a barrel of oil lies there and costs money. Why hold it then? Either because we need it (convenience yield), or because its price moves when everything else stands badly. <b>And because in a futures price the expected fall or rise is already included, the question is never “will oil be more expensive?”, but “will it be more expensive than the futures price?”</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The commodity can be stored.</b> Without that there is no cost-of-carry link between today and tomorrow (electricity).</p>
<p><b>2. Storage cost and convenience yield can be measured.</b> In reality, they change and differ from one participant to another.</p>
<p><b>3. Somebody can borrow the commodity.</b> If not, a too low forward price cannot be corrected by arbitrage.</p>
<p><b>4. The position is fully collateralised.</b> Only then can its return be compared with other investments.</p>
</div>`],
      ['co-ways', 'Ways of access', 'Four ways besides futures', T`
<viz ways>
<table class="t"><tr><th>Way</th><th>For</th><th>Against</th></tr>
<tr><td>Physical stock</td><td>convenience yield for users</td><td>storage, transport, financing; an investor wastes the convenience yield</td></tr>
<tr><td>Shares of producers</td><td>simple, dividends</td><td>two betas, own operating risk, hedging by the firm, changing P/E ratio</td></tr>
<tr><td>ETF, ETN</td><td>cheap for small investors</td><td>futures-based ones deviate from spot; ETN: issuer’s default</td></tr>
<tr><td>Commodity-linked note</td><td>issuer’s risk matches its income; no rolling; allowed where futures are not</td><td>credit risk of the issuer</td></tr></table>
<viz note>
<h3>Is it worth holding it physically for the long term?</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Hotelling (exhaustible)</span>$$E(P_T) = P_0\,e^{rT}$$</div><div class="fcard"><span class="flabel">With technology</span>$$E(P_T) \le P_0\,e^{rT}$$</div></div>
<viz hot>
<p>Hotelling: the owner of an oil field leaves the oil in the ground only if its price rises at least as fast as money in the bank. Simon: ingenuity makes extraction ever cheaper and finds substitutes. Long data series support the latter: spot prices typically have not kept up with the riskless rate.</p>`],
      ['co-curve', 'Forward curve', 'The forward curve and the basis', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Cost of carry</span>$$F(T) = P_0\,e^{(r + c - y)T}$$</div><div class="fcard"><span class="flabel">Basis</span>$$\text{basis} = P_0 - F(T)$$</div></div>
<viz curve>
<p><b>What keeps the curve in place?</b> In a perfect market arbitrage. With commodities, three things weaken it: storage capacity is limited and its price jumps; convenience yield depends on stocks; and a scarce commodity can hardly be borrowed. The formula is therefore rather an <b>upper bound</b> for forward prices.</p>
<table class="t"><tr><th>Explanation</th><th>Message</th></tr>
<tr><td>Normal backwardation (Keynes)</td><td>producers sell, speculators are paid for buying: forward below expected spot</td></tr>
<tr><td>Theory of storage</td><td>low stocks → high convenience yield → falling curve; the risk of running out makes it nonlinear (Working curve)</td></tr>
<tr><td>Market segmentation</td><td>hedgers of different maturities press different parts: humped curve (often with crude oil)</td></tr>
<tr><td>Real options</td><td>mines can be shut, stocks can run out: volatility is larger when prices are high</td></tr></table>
<p>Supply elasticity also matters: what can be produced at once (currency) has no convenience yield; what grows once a year has a high one.</p>
<viz cal>`],
      ['co-roll', 'Return, rolling', 'The return of a futures position', T`
<deal coll>
<div class="fgrid"><div class="fcard"><span class="flabel">Two components</span><p>collateral yield + excess return</p></div><div class="fcard"><span class="flabel">Three components</span><p>spot return + collateral yield + roll yield</p></div></div>
<viz three>
<h3>Three statements about roll yield</h3>
<ol><li>It does <b>not</b> arise when we change contracts; it arises <b>while holding</b> them.</li>
<li>In backwardation it is <b>not necessarily positive</b> before settlement: the cost of carry may change.</li>
<li>Positive roll yield is <b>not alpha</b>. In an efficient market it just makes futures and physical position equally good.</li></ol>
<viz roll>
<p><b>Rolling strategies:</b> always the nearest contract, always the farthest, always one with six months. In an ideal market they give equal returns; in reality transaction costs, crowding and different points of the curve make a difference.</p>`],
      ['co-port', 'In the portfolio', 'Commodities in a portfolio', T`
<h3>Why do they diversify?</h3>
<ol><li>Their price is not a present value of cash flows, but a balance of supply and demand.</li>
<li>They are themselves a part of the price index: they rise with inflation.</li>
<li>They react to a different phase of the business cycle: strong late in an expansion, when shares already look ahead.</li>
<li>They are costs for many companies: what is good for one is bad for the other.</li></ol>
<viz infl>
<p><b>But no miracle:</b> an asset with little systematic risk deserves little expected premium. In equilibrium, everyone would hold commodities by market weight (which is hard to measure, because oil is also inside shares). Commodities therefore primarily reduce risk; they are not a promise of extra return. Expected changes of the spot price are already in the futures price.</p>
<h3>Indices</h3>
<viz index>
<p>Production-weighted: S&amp;P GSCI, dominated by energy. Liquidity-weighted with limits: Bloomberg Commodity Index (at most 15% for one commodity, 33% for a sector). Tier-weighted: CRB. All use futures, and are investable.</p>
<h3>Event risk</h3>
<p>Wars, droughts and strikes usually reduce supply, so most shocks move prices <b>up</b> (positive skewness), are independent of one another, and often hurt shares at the same time. The exception is a large recession, in which demand for commodities also collapses. Whether index investors themselves inflated prices in 2007–2008 is disputed; growth of demand from emerging countries seems a stronger explanation.</p>
<p>More: <a href="#/cfa2alt/commodities">Commodities and Commodity Derivatives</a> at CFA Level II.</p>`],
      ['co-prac', 'In practice', 'How is it done in practice? A 3% commodity allocation', T`
<ol class="steps">
<li><b>Aim</b><span class="who">pension fund</span><p>Protection from inflation surprises; 90 million euros.</p></li>
<li><b>Index</b><p>Liquidity-weighted, because in the production-weighted one energy would have made up more than half.</p></li>
<li><b>Vehicle</b><span class="who">derivatives desk</span><p>Total return swap with three banks, 30 million each.</p></li>
<li><b>Collateral</b><p>The 90 million is in short government bonds: this gives the collateral yield.</p></li>
<li><b>Rolling</b><p>An “enhanced” version of the index buys contracts along the curve where contango is the smallest; extra fee 0.15%.</p></li>
<li><b>First year</b><p>Spot +9%, roll yield −5%, collateral +3%: total 7%.</p></li>
<li><b>Question of the board</b><span class="who">trustees</span><p>“Why only 7%, if commodities rose 9%?” The report explains the contango in advance, not afterwards.</p></li>
<li><b>Rebalancing</b><p>If its weight leaves the band of 2–4%, it is returned to 3%.</p></li>
</ol>`],
    ],
    deals: {
      coll: { w: 740, h: 250, aria: 'Fully collateralised futures position', nodes: { M: { x: 370, y: 50, label: 'Investor', sub: '100 cash', kind: 'me', w: 130 }, B: { x: 120, y: 180, label: 'Government bonds', sub: '100 as collateral', kind: 'bank', w: 170 }, X: { x: 620, y: 180, label: 'Futures exchange', sub: 'long, value 100', kind: 'mkt', w: 170 } }, edges: [{ from: 'B', to: 'M', label: 'collateral yield', color: 'c3' }, { from: 'X', to: 'M', label: 'excess return', color: 'c1' }, { from: 'B', to: 'X', label: 'daily settlement', color: 'muted', dash: true }], caption: 'Money works in bonds, exposure comes from the futures. The two returns are added together.' },
    },
    viz: { ways: vizWays, note: vizNote, hot: vizHot, curve: vizCurve, cal: vizCal, three: vizThree, roll: vizRoll, index: vizIndex, infl: vizInfl },
    qa: [
      ['Compare Hotelling’s theory with Simon’s view of long-term commodity prices.', 'According to Hotelling, the price of an exhaustible commodity should rise at the rate of interest (with a risk adjustment), because otherwise the owner would extract and sell it immediately. According to Simon, technological development and substitution reduce the cost of extraction, so real prices may fall for a long time. Arbitrage only sets an upper bound on the expected rise, because short selling of commodities is limited; experience favours Simon.', ['rise at the interest rate', 'technology', 'upper bound only']],
      ['Distinguish backwardation from normal backwardation.', 'Backwardation means a falling forward curve: the forward price is below today’s spot price, which can be observed. Normal backwardation means that the forward price is below the expected spot price; this cannot be observed, only estimated. The latter gives the long side an expected profit, as payment for bearing the hedgers’ risk. A market in contango may also be in normal backwardation.', ['today’s spot price', 'expected spot price', 'payment for risk']],
      ['Name the three components of the return of a fully collateralised futures position, and when the third is negative.', 'Spot return, collateral yield and roll yield. Roll yield is the change of the basis (spot minus futures). In contango the futures price is above the spot and falls towards it with time, so for the long side the roll yield is negative if the cost of carry does not change.', ['spot', 'collateral', 'roll', 'contango']],
      ['Why is it false that selling the expiring contract at 95 and buying the next one at 92 brings a profit of 3?', 'Both trades take place at market price, so they do not change wealth: something worth 95 is exchanged for cash, and a different contract worth 92 is entered. Roll yield arises earlier, while a contract is held and its price converges to the spot price. Rolling at most recognises gains already accrued.', ['market prices', 'accrues while holding', 'recognition only']],
      ['Why can commodities diversify, and why does this not mean a high expected return?', 'Their prices depend on supply and demand rather than discounted cash flows; they are components of inflation; they react to another phase of the business cycle; and they are costs of companies. Their correlation with shares and bonds is therefore low or negative, especially in inflation surprises. Low systematic risk, however, deserves only a low premium in equilibrium.', ['four reasons', 'inflation surprise', 'low premium']],
    ],
    probs: [
      ['Implied convenience yield', 'Spot price of maize 200, six-month futures 203. Interest is 4% a year, spoilage 1% a year, storage 0.60 a month. Convenience yield per year with simple interest?', [
        ['Costs', T`$$200\cdot 0.04/2 + 200\cdot 0.01/2 + 6\cdot 0.60 = 4 + 1 + 3.6 = 8.6$$`],
        ['Convenience yield in half a year', T`$$200 + 8.6 - CY = 203\ \Rightarrow\ CY = 5.6$$`],
        ['Yearly', T`$$\frac{5.6}{200}\cdot 2 = 5.6\%$$`]]],
      ['Three components', 'In a year spot fell by 6%. At the beginning the futures price was 5% below spot, at the end equal to it. Interest 3%. Excess return, roll yield, total return with full collateral?', [
        ['Roll yield', T`$$5\% - 0\% = +5\%$$`],
        ['Excess return', T`$$-6\% + 5\% = -1\%$$`],
        ['Total', T`$$-1\% + 3\% = 2\%$$`],
        ['Note', 'Storage cost would not have to be deducted separately: it is contained in the basis.']]],
      ['Commodity-linked note', 'Principal 2 million, index 800, strike 5% above it, coupon 2%. Payment at maturity if the index is 780? If it is 924?', [
        ['Strike', T`$$800\cdot 1.05 = 840$$`],
        ['At 780', T`$$2\,000\,000 + 40\,000 = 2\,040\,000$$`],
        ['At 924', T`$$2\,000\,000\cdot\left(1 + \tfrac{84}{840}\right) + 40\,000 = 2\,240\,000$$`]]],
      ['Calendar spread', 'Spot 50, r = c = y = 0. A trader buys the 3-year and sells the 1-year forward. Storage cost rises to 2% (continuous). Result per unit?', [
        ['3-year', T`$$50e^{0.06} = 53.09$$`],
        ['1-year', T`$$50e^{0.02} = 51.01$$`],
        ['Result', T`$$3.09 - 1.01 = 2.08$$`]]],
      ['Which condition?', 'Spot 70, one-year forward 73, expected spot price in a year 76. What can be said about the curve and about the relation to the expected price? Expected excess return of the long side?', [
        ['Curve', '73 > 70: contango.'],
        ['Expected price', '73 < 76: normal backwardation at the same time.'],
        ['Expected gain', T`$$76/73 - 1 = 4.1\%$$`],
        ['Meaning', 'It is a payment for bearing systematic risk, not a free lunch.']]],
    ],
    mcq: [
      ['Benefit of physical possession that a futures contract does not give:', ['convenience yield', 'collateral yield', 'roll yield', 'excess return'], 0, 'Whoever has the goods in stock can continue production when they are scarce. A contract for later delivery does not help with that.'],
      ['Main risk of an exchange-traded note that an exchange-traded fund does not have in this form:', ['default of the issuer', 'storage cost', 'spoilage', 'fluctuation of the commodity price'], 0, 'A note is an unsecured debt of a bank. The fund owns the collateral or futures.'],
      ['Shares of an oil company, compared with oil:', ['have a second beta, to the share market', 'have no idiosyncratic risk', 'always have a correlation of 1 with oil', 'give convenience yield'], 0, 'They depend on management, costs and above all on the general share market.'],
      ['According to Hotelling, the expected price of an exhaustible commodity rises:', ['at the risk-adjusted nominal interest rate', 'at the rate of technological development', 'not at all', 'at the storage cost'], 0, 'Otherwise it would pay to extract everything today or nothing at all. In equilibrium waiting is rewarded like any other investment.'],
      ['r = 3%, c = 2%, y = 9% (continuous). The curve is in:', ['backwardation', 'contango', 'a flat shape', 'normal contango by all means'], 0, 'r + c − y < 0.'],
      ['The forward price is below the expected spot price. This is:', ['normal backwardation', 'contango', 'normal contango', 'arbitrage'], 0, 'Hedging producers accept a lower price, and the long side earns this difference as a premium. Contango and backwardation without “normal” compare with the spot price.'],
      ['Low stocks of a commodity are typically accompanied by:', ['high convenience yield and a falling curve', 'low convenience yield and a rising curve', 'zero volatility', 'high collateral yield'], 0, 'Immediate availability is worth a lot, so the near price is above the distant one.'],
      ['Spot return +4%, roll yield −7%, collateral yield +2%. Total return, fully collateralised:', ['−1%', '−3%', '+6%', '+13%'], 0, '4 − 7 + 2 = −1%. Collateral yield is part of the total return only.'],
      ['In the previous question, the excess return is:', ['−3%', '−1%', '+4%', '+6%'], 0, 'Spot plus roll.'],
      ['A long position in the farther and short in the nearer contract gains when:', ['the cost of carry rises', 'the cost of carry falls', 'the convenience yield rises', 'only the spot price rises'], 0, 'Distant contracts contain more carry and rise more than near ones if interest or storage become dearer.'],
      ['An index in which energy may exceed two thirds of the weight is typically:', ['production-weighted', 'liquidity-weighted with limits', 'equal-weighted', 'tier-weighted'], 0, 'The world consumes far more energy by value than wheat or metals. Other methods use limits for this reason.'],
      ['Commodities protect mainly from:', ['unexpected inflation', 'expected inflation', 'falling interest rates', 'default of the issuer'], 0, 'Expected inflation is already included in bond yields. What hurts is surprise, often triggered by commodity prices themselves.'],
    ],
    sum: {
      formulas: [['forward price', T`$F(T) = P_0e^{(r + c - y)T}$`, 'cost of carry'], ['basis', T`$P_0 - F(T)$`, 'in some books with the opposite sign'], ['return, full collateral', 'spot + collateral + roll', 'or collateral + excess return'], ['calendar spread', T`$F(T + t) - F(T)$`, ''], ['note with guaranteed principal', T`$N\left[1 + \tfrac{\max(I_T - X, 0)}{X}\right] + \text{coupon}$`, '']],
      mistakes: [['Rolling brings a profit.', 'Only holding does.'], ['Backwardation = expected rise of the spot price.', 'It compares with today’s price.'], ['Expected fall in prices = short futures.', 'It is already in the futures price.'], ['Commodity index = commodities.', 'Weights decide.']],
      terms: [['storage cost', 'cost of physical holding'], ['spoilage cost', 'loss of value with time'], ['stock-out', 'running out of stock'], ['Working curve', 'relation between stocks and the slope of the curve'], ['nominal, real price', 'in current money, and after inflation'], ['investable index', 'index whose positions can really be held'], ['CLN', 'commodity-linked note']],
      goals: [['Ways of access', '<a href="#co-ways">Part 1</a>, T1, P3'], ['Forward curve, basis, spreads', '<a href="#co-curve">Part 2</a>, T2, P1, P4–P5'], ['Components of return, rolling', '<a href="#co-roll">Part 3</a>, T3–T4, P2'], ['Diversification, indices, event risk', '<a href="#co-port">Part 4</a>, T5']],
      note: 'Core reading of CAIA Level I. Previous: <a href="#/caia1ra/natural">Natural Resources and Land</a>. Next: <a href="#/caia1ra/other">Other Real Assets</a>.',
    },
    defs: { PT: ['Price at time T', ''], EP: ['Expected price at time T', ''], P0: ['Spot price today', ''], FT: ['Forward price for settlement at T', ''], r: ['Interest rate', 'In Hotelling’s formula risk-adjusted.'], c: ['Storage cost', 'Yearly, continuous rate.'], y: ['Convenience yield', 'Yearly, continuous rate.'], TT: ['Time to settlement', ''], R: ['Total return', ''], FTt: ['Forward price of the farther contract', ''], N: ['Principal of the note', ''], I: ['Index at maturity', ''], X: ['Strike price', ''], CY: ['Convenience yield in money', ''], F1: ['One-year forward price', ''] },
    symbols: [['E(P_T)', 'EP'], ['P_T', 'PT'], ['P_0', 'P0'], ['F(T)', 'FT'], ['F(1)', 'F1'], ['r', 'r'], ['c', 'c'], ['y', 'y'], ['T', 'TT'], ['R', 'R'], ['F(T + t)', 'FTt'], ['N', 'N'], ['I_T', 'I'], ['X', 'X'], ['CY', 'CY']],
    terms: [['Total return swap', 'total return swap', 'Exchange of the total return of an index for interest or a fee.'], ['principal', 'Amount of a debt without interest.'], ['CRB', 'One of the oldest commodity indices.'], ['Real options', 'real options', 'Rights to decide concerning real assets.'], ['positive skewness', 'Occasional large gains rather than large losses.'], ['P/E ratio', 'Price of a share divided by earnings per share.']],
  });
})();
