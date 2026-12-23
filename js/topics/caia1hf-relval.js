/* CAIA Level I · Hedge Funds · Relative Value Hedge Funds
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, normPdf, normCdf, mean, sdev, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s0 = sp(n0), s1 = sp(n1), s2 = sp(n2);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  const bs = (S, K, v, t, r) => { const s = v * Math.sqrt(t), d = (Math.log(S / K) + (r + v * v / 2) * t) / s; return { c: S * normCdf(d) - K * Math.exp(-r * t) * normCdf(d - s), d: normCdf(d), g: normPdf(d) / (S * s), v: S * normPdf(d) * Math.sqrt(t) }; };
  /* convertible: face 1000, coupon 3%, 4 years, ratio 20, credit yield y */
  const CB = (S, v, y) => { let b = 0; for (let t = 1; t <= 4; t++) b += 30 / (1 + y) ** t; b += 1000 / (1 + y) ** 4; const o = bs(S, 50, v, 4, 0.03); return { b, o: 20 * o.c, x: b + 20 * o.c, d: o.d, g: o.g, vega: 20 * o.v }; };

  function vizConv(root) {
    const f = frame(root, 'What is in a convertible bond?', 'Face value 1,000, coupon 3%, 4 years, 20 shares per bond (conversion price 50). Value = straight bond + 20 call options.');
    const S = slider(f.ctr, { label: 'Share price', min: 10, max: 100, step: 1, value: 42, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of the share', min: 0.1, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'Yield of the company’s straight bond', min: 0.03, max: 0.15, step: 0.005, value: 0.07, format: p1 }, upd);
    function upd() {
      const q = CB(S.value, v.value, y.value), cv = 20 * S.value, X = linspace(10, 100, 60), ty = S.value < 28 ? 'busted (behaves like a bond)' : S.value > 75 ? 'equity-like' : 'hybrid';
      draw(f.plot, { height: 240, x: { domain: [10, 100], label: 'Share price', format: n0 }, y: { domain: [0, 2200], label: 'Value', format: n0 }, legend: [{ label: 'convertible', color: C1 }, { label: 'straight bond', color: C4 }, { label: 'conversion value', color: C2 }], series: [{ type: 'line', data: [[10, q.b], [100, q.b]], color: C4, dash: true, width: 2 }, { type: 'line', data: [[10, 200], [100, 2000]], color: C2, dash: true, width: 2 }, { type: 'line', data: X.map(s => [s, CB(s, v.value, y.value).x]), color: C1, width: 3 }, { type: 'points', data: [[S.value, q.x]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Value: <b>${n0(q.x)}</b></span><span>Conversion premium: <b>${p0(q.x / cv - 1)}</b></span><span>Type: <b>${ty}</b></span><span>Delta: ${n2(q.d)}</span>`;
      explain(f.calc, [
        ['Straight bond (3% coupon discounted at its yield):', T`${F(q.b, 1)}`],
        ['20 call options with a strike of 1,000/20 = 50:', T`20\cdot ${F(q.o / 20, 2)} = ${F(q.o, 1)}`],
        ['Convertible:', T`${F(q.b, 1)} + ${F(q.o, 1)} = ${F(q.x, 1)}`],
        ['Conversion premium over the value of 20 shares:', T`\frac{${F(q.x, 1)}}{20\cdot ${S.value}} - 1 = ${P(q.x / cv - 1, 0)}`],
        ['A simplification: in reality the credit risk grows when the share falls, and Black–Scholes assumptions do not hold for such long options.', null],
      ]);
    }
    upd();
  }

  function vizHedge(root) {
    const f = frame(root, 'The hedged position', 'We hold 100 convertibles bought at a share price of 45, and have sold delta × 2,000 shares short. What happens if the share moves at once?');
    const x = slider(f.ctr, { label: 'Share price moves to', min: 25, max: 65, step: 1, value: 52, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Hedge as a share of delta', min: 0, max: 1.5, step: 0.05, value: 1, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0.15, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const a = CB(45, v.value, 0.07), N = Math.round(2000 * a.d * h.value), L = s => 100 * (CB(s, v.value, 0.07).x - a.x), W = s => L(s) - N * (s - 45), X = linspace(25, 65, 60), ys = [...X.map(W), ...X.map(L)], q = CB(x.value, v.value, 0.07);
      draw(f.plot, { height: 230, x: { domain: [25, 65], label: 'New share price', format: n0 }, y: { domain: [Math.min(...ys) * 1.1, Math.max(...ys) * 1.1], label: 'Profit', format: n0 }, legend: [{ label: '100 convertibles', color: MUTED }, { label: 'hedged', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED, dash: true }, { type: 'line', data: X.map(s => [s, L(s)]), color: MUTED, width: 2 }, { type: 'line', data: X.map(s => [s, W(s)]), color: C1, width: 3 }, { type: 'points', data: [[x.value, W(x.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Shares sold short: <b>${n0(N)}</b></span><span>Profit: <b>${s0(W(x.value))}</b></span><span>Delta at the new price: <b>${n2(q.d)}</b></span>`;
      explain(f.calc, [
        ['Short position:', T`100\cdot 20\cdot ${F(a.d, 3)}\cdot ${F(h.value, 2)} = ${N}`],
        ['Convertibles and shares:', T`${F(L(x.value), 0)} - ${N}\cdot(${x.value} - 45) = ${F(W(x.value), 0)}`],
        [`Rebalancing: the full hedge at the new price is ${n0(2000 * q.d)} shares, so we ${q.d > a.d ? 'sell more at the higher price' : 'buy back at the lower price'}. This is gamma trading: sell high, buy low.`, null],
      ]);
    }
    upd();
  }

  function vizGT(root) {
    const f = frame(root, 'Gamma against theta', 'Delta-hedged long option position (100,000 at-the-money options on a share of 50, half a year) over one day.');
    const i = slider(f.ctr, { label: 'Implied volatility paid', min: 0.1, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Daily move of the share', min: 0, max: 0.06, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      const o = bs(50, 50, i.value, 0.5, 0), G = 0.5e5 * o.g * (50 * r.value) ** 2, TH = -0.5e5 * o.g * 2500 * i.value ** 2 / 252, be = i.value / Math.sqrt(252), X = linspace(-0.06, 0.06, 60), g = x => 0.5e5 * o.g * 2500 * x * x + TH;
      draw(f.plot, { height: 210, x: { domain: [-0.06, 0.06], label: 'Move of the share in a day', format: h0 }, y: { domain: [TH * 1.6, g(0.06) * 1.08], label: 'Profit of the day', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED, dash: true }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, G + TH]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Gamma: <b>${s0(G)}</b></span><span>Theta: <b>${s0(TH)}</b></span><span>Total: <b>${s0(G + TH)}</b></span><span>Break-even move: <b>±${p2(be)}</b></span>`;
      explain(f.calc, [
        ['Gain from gamma:', T`\tfrac12\cdot 100{,}000\cdot ${F(o.g, 4)}\cdot(50\cdot ${P(r.value, 2)})^2 = ${F(G, 0)}`],
        ['Time decay of a day:', T`-\tfrac12\cdot 100{,}000\cdot ${F(o.g, 4)}\cdot 50^2\cdot\frac{${F(i.value, 2)}^2}{252} = ${F(TH, 0)}`],
        ['Break-even daily move:', T`\frac{${P(i.value, 0)}}{\sqrt{252}} = ${P(be, 2)}`],
        ['So the whole trade is one question: will <b>realised</b> volatility be larger than the <b>implied</b> one we have paid?', null],
      ]);
    }
    upd();
  }

  function vizVar(root) {
    const f = frame(root, 'Variance swap and volatility swap', 'The buyer receives realised and pays the strike. Both have the same vega notional.');
    const k = slider(f.ctr, { label: 'Strike volatility (points)', min: 10, max: 40, step: 0.5, value: 20, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Realised volatility (points)', min: 5, max: 80, step: 0.5, value: 26, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'Vega notional (thousand)', min: 10, max: 200, step: 10, value: 50, format: n0 }, upd);
    function upd() {
      const vn = n.value / (2 * k.value), V = s => vn * (s * s - k.value ** 2), W = s => n.value * (s - k.value), X = linspace(5, 80, 60);
      draw(f.plot, { height: 220, x: { domain: [5, 80], label: 'Realised volatility', format: n0 }, y: { domain: [Math.min(W(5), V(5)) * 1.1, Math.max(V(80), W(80)) * 1.05], label: 'Payoff to the buyer (thousand)', format: n0 }, legend: [{ label: 'variance swap', color: C1 }, { label: 'volatility swap', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED, dash: true }, { type: 'line', data: X.map(s => [s, W(s)]), color: C4, width: 2.5 }, { type: 'line', data: X.map(s => [s, V(s)]), color: C1, width: 3 }, { type: 'points', data: [[x.value, V(x.value)], [x.value, W(x.value)]], color: C3, r: 6 }] });
      f.out.innerHTML = `<span>Variance swap: <b>${s0(V(x.value))} thousand</b></span><span>Volatility swap: <b>${s0(W(x.value))} thousand</b></span>`;
      explain(f.calc, [
        ['Variance notional from vega notional:', T`\frac{${n.value}}{2\cdot ${F(k.value, 1)}} = ${F(vn, 3)}\text{ thousand}`],
        ['Variance swap:', T`${F(vn, 3)}\cdot(${F(x.value, 1)}^2 - ${F(k.value, 1)}^2) = ${F(V(x.value), 0)}`],
        ['Volatility swap:', T`${n.value}\cdot(${F(x.value, 1)} - ${F(k.value, 1)}) = ${F(W(x.value), 0)}`],
        ['The variance swap is convex in volatility: this is why its seller suffers so much in a crisis, and why its fair strike is higher than expected volatility.', null],
      ]);
    }
    upd();
  }

  function vizJen(root) {
    const f = frame(root, 'Expected variance is not the square of expected volatility', 'Three equally likely volatilities: calm, medium, crisis.');
    const a = slider(f.ctr, { label: 'Calm', min: 5, max: 20, step: 1, value: 10, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Medium', min: 10, max: 35, step: 1, value: 18, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Crisis', min: 20, max: 90, step: 1, value: 44, format: n0 }, upd);
    function upd() {
      const x = [a.value, b.value, c.value], m = mean(x), q = mean(x.map(v => v * v));
      f.plot.innerHTML = bars([['Expected volatility', m, C4], ['Square root of expected variance', Math.sqrt(q), C1]].map(([t, v, k]) => ({ label: t, off: 0, w: Math.min(100, v * 1.4), color: k, text: n1(v) })));
      f.out.innerHTML = `<span>Difference: <b>${n1(Math.sqrt(q) - m)} points</b></span>`;
      explain(f.calc, [
        ['Expected volatility:', T`\frac{${x.join('+')}}{3} = ${F(m, 1)}`],
        ['Expected variance:', T`\frac{${x.map(v => v + '^2').join('+')}}{3} = ${F(q, 0)}`],
        ['Its square root:', T`\sqrt{${F(q, 0)}} = ${F(Math.sqrt(q), 1)}`],
        ['The more uncertain volatility is, the larger the difference (Jensen’s inequality). Do not compare the strike of a variance swap directly with a volatility forecast.', null],
      ]);
    }
    upd();
  }

  function vizDisp(root) {
    const f = frame(root, 'Dispersion trade', 'Index of 50 equal shares with equal volatility. Long options on the shares, short options on the index: a bet that realised correlation will be lower than implied.');
    const s = slider(f.ctr, { label: 'Volatility of single shares', min: 0.15, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Implied correlation', min: 0.05, max: 0.95, step: 0.01, value: 0.45, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Realised correlation', min: 0, max: 1, step: 0.01, value: 0.3, format: n2 }, upd);
    function upd() {
      const V = c => s.value * Math.sqrt(1 / 50 + 49 / 50 * c), X = linspace(0, 1, 60), d = V(i.value) - V(r.value);
      draw(f.plot, { height: 210, x: { domain: [0, 1], label: 'Correlation', format: n1 }, y: { domain: [0, s.value * 1.1], label: 'Volatility of the index', format: p0 }, series: [{ type: 'line', data: X.map(c => [c, V(c)]), color: C1, width: 3 }, { type: 'points', data: [[i.value, V(i.value)]], color: C2, r: 7 }, { type: 'points', data: [[r.value, V(r.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Index volatility, implied: <b>${p1(V(i.value))}</b>, realised: <b>${p1(V(r.value))}</b></span><span>Result of the trade: <b>${Math.abs(d) < 0.0005 ? 'about zero' : d > 0 ? 'profit' : 'loss'}</b></span>`;
      explain(f.calc, [
        ['Variance of the index:', T`\sigma_I^2 = \sigma^2\left(\tfrac{1}{50} + \tfrac{49}{50}\rho\right)`],
        ['Implied:', T`${P(s.value, 0)}\cdot\sqrt{0.02 + 0.98\cdot ${F(i.value, 2)}} = ${P(V(i.value), 1)}`],
        ['Realised:', T`${P(s.value, 0)}\cdot\sqrt{0.02 + 0.98\cdot ${F(r.value, 2)}} = ${P(V(r.value), 1)}`],
        ['In crises “correlations go to one”: the dispersion trader then loses. Tail risk funds are on the other side: long correlation and long volatility.', null],
      ]);
    }
    upd();
  }

  function vizFI(root) {
    const f = frame(root, 'Duration-neutral trade in two bonds', 'Old (off-the-run) 10-year bond: yield 4.30%, duration 8.1, long 100 million. New (on-the-run) one: yield 4.18%, duration 8.3, short. We expect the spread to shrink.');
    const d = slider(f.ctr, { label: 'Parallel shift (basis points)', min: -150, max: 150, step: 5, value: 50, format: s0 }, upd);
    const s = slider(f.ctr, { label: 'Final spread (basis points)', min: 0, max: 60, step: 1, value: 5, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Own capital (million)', min: 2, max: 50, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const N = 100 * 8.1 / 8.3, L = -100 * 8.1 * (d.value + (s.value - 12)) / 1e4, S = N * 8.3 * d.value / 1e4, t = L + S;
      f.plot.innerHTML = bars([['Long, old bond', L, C1], ['Short, new bond', S, C4], ['Total', t, C3]].map(([a, v, c]) => ({ label: a, ...mid(v, 3), color: c, text: s2(v) })));
      f.out.innerHTML = `<span>Profit: <b>${s2(t)} million</b> = ${h1(t / e.value)} on own capital</span><span>Leverage: <b>${n0(100 / e.value)}×</b></span>`;
      explain(f.calc, [
        ['Short position for duration neutrality:', T`100\cdot\frac{8.1}{8.3} = ${F(N, 1)}\text{ million}`],
        ['Long leg:', T`-100\cdot 8.1\cdot ${F((d.value + s.value - 12) / 1e4, 4)} = ${F(L, 2)}`],
        ['Short leg:', T`+${F(N, 1)}\cdot 8.3\cdot ${F(d.value / 1e4, 4)} = ${F(S, 2)}`],
        ['The parallel shift falls out; only the change in the spread counts. It is tiny, so it needs huge leverage. In 1998 the spread did not narrow but widened, and lenders asked for their money back.', null],
      ]);
    }
    upd();
  }

  function vizRoll(root) {
    const f = frame(root, 'Riding down the yield curve', 'We buy a zero-coupon bond and sell it one year later on an unchanged curve.');
    const a = slider(f.ctr, { label: '1-year yield', min: 0.01, max: 0.06, step: 0.0025, value: 0.03, format: p2 }, upd);
    const b = slider(f.ctr, { label: '10-year yield', min: 0.01, max: 0.08, step: 0.0025, value: 0.05, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Maturity bought (years)', min: 2, max: 10, step: 1, value: 5, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Shift of the curve during the year', min: -0.02, max: 0.02, step: 0.001, value: 0, format: h1 }, upd);
    function upd() {
      const y = m => a.value + (b.value - a.value) * Math.log(m) / Math.log(10), R = m => (1 + y(m)) ** m / (1 + y(m - 1) + s.value) ** (m - 1) - 1, X = linspace(1, 10, 45), rr = [2, 3, 4, 5, 6, 7, 8, 9, 10].map(m => [m, R(m)]), ys = [...X.map(y), ...rr.map(q => q[1])];
      draw(f.plot, { height: 220, x: { domain: [1, 10], label: 'Maturity (years)', format: n0 }, y: { domain: [Math.min(0, ...ys) - 0.005, Math.max(...ys) + 0.005], label: 'Yield, return', format: p0 }, legend: [{ label: 'yield curve', color: C1 }, { label: 'return over one year', color: C3 }], series: [{ type: 'line', data: X.map(m => [m, y(m)]), color: C1, width: 3 }, { type: 'line', data: rr, color: C3, width: 2.5 }, { type: 'points', data: [[t.value, R(t.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Yield at purchase: <b>${p2(y(t.value))}</b></span><span>Return over one year: <b>${p2(R(t.value))}</b></span><span>1-year yield: ${p2(a.value)}</span>`;
      explain(f.calc, [
        ['Yields:', T`y_{${t.value}} = ${P(y(t.value), 2)},\qquad y_{${t.value - 1}} + \Delta = ${P(y(t.value - 1) + s.value, 2)}`],
        ['Return:', T`\frac{(1 + ${P(y(t.value), 2)})^{${t.value}}}{(1 + ${P(y(t.value - 1) + s.value, 2)})^{${t.value - 1}}} - 1 = ${P(R(t.value), 2)}`],
        ['On a rising curve the ageing bond moves to lower yields: its price rises beyond the accrued interest (<b>rolldown</b>). It is not free: a small upward shift can take it away.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1hf/relval', level: 'C1',
    kicker: 'CAIA Level I · Hedge Funds',
    title: 'Relative Value Hedge Funds',
    lead: 'Not “is it cheap?”, but “is it cheap compared with that one?” Relative value funds buy one thing, sell its close relative, and wait for convergence. We look at convertible bonds, volatility and fixed-income arbitrage, and at why small profits with large leverage are dangerous.',
    tex: T`\text{P\&L} \approx \tfrac12\Gamma S^2\left(\htmlClass{c-prem}{\sigma_{real}^2} - \htmlClass{c-beta}{\sigma_{impl}^2}\right)\Delta t`,
    legend: [['c-prem', 'what the market really does'], ['c-beta', 'what we have paid for']],
    story: [
      ['rv-conv', '<path d="M6 48 H50 C74 46 90 26 112 6" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M6 60 L112 14" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/>', 'Convertible arbitrage', 'Bond plus option, delta, gamma, theta'],
      ['rv-vol', '<path d="M4 32 L14 26 L22 38 L32 20 L42 46 L52 8 L64 58 L74 16 L84 42 L94 28 L104 36 L116 32" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Volatility arbitrage', 'Swaps, dispersion, tail risk'],
      ['rv-fi', '<path d="M6 54 C30 22 70 14 114 12" fill="none" stroke="currentColor" stroke-width="4"/><path d="M6 58 C34 36 70 24 114 18" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Fixed-income arbitrage', 'Duration neutral, yield curve, MBS'],
      ['rv-risk', '<path d="M10 54 L46 26 L62 40 L84 14" fill="none" stroke="currentColor" stroke-width="4"/><path d="M84 14 L94 58" stroke="var(--hero-accent)" stroke-width="6"/>', 'Common dangers', 'Leverage, liquidity, crisis'],
    ],
    secs: [
      ['rv-theory', 'Theory', 'Theory: the price of a relative', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Convergence</b><p>Return of a price relationship to normal.</p></div>
<div><b>Convertible bond</b><p>Bond that can be exchanged for a fixed number of shares.</p></div>
<div><b>Delta</b><p>How much value changes if the share changes by 1.</p></div>
<div><b>Gamma</b><p>How much delta changes: curvature.</p></div>
<div><b>Theta</b><p>Loss of value through time passing.</p></div>
<div><b>Vega</b><p>Change in value if volatility rises by one point.</p></div>
<div><b>Implied volatility</b><p>Volatility that reproduces the option’s market price.</p></div>
<div><b>Duration-neutral</b><p>Insensitive to a parallel shift in yields.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1967 Edward Thorp, a mathematician known for beating blackjack by card counting, and the economist Sheen Kassouf published “Beat the Market”. They showed how to buy cheap warrants and hedge them with the short sale of the share. Thorp used a formula similar to that of Black and Scholes years before its publication, and his fund did not have a single losing quarter in almost twenty years. He never published the formula; he preferred to trade with it. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Two apples lie on the counter from the same tree; one costs 100, the other 102. Somebody buys the first and sells the second, and does not care whether apples will be dearer tomorrow. The gain is only 2, so it is worth it only with thousands of apples, on credit. <b>If, however, the difference grows to 10 before it disappears, the lender may take the cart before the trader is proved right.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The relationship is real.</b> There must be a reason why the two prices should converge.</p>
<p><b>2. We hedge the right risk.</b> Delta-neutral is not neutral to credit, liquidity or volatility.</p>
<p><b>3. We can wait.</b> Leverage and redemptions may force us out at the worst time.</p>
<p><b>4. Others are not in the same trade.</b> If they are, everybody leaves at the same time.</p>
</div>`],
      ['rv-conv', 'Convertibles', 'Convertible bond arbitrage', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Conversion price and value</span>$$K = \frac{\text{face value}}{CR},\quad CV = CR\cdot S$$</div><div class="fcard"><span class="flabel">Conversion premium</span>$$\frac{\text{price of convertible}}{CV} - 1$$</div></div>
<viz conv>
<table class="t"><tr><th>Type</th><th>Option</th><th>Premium</th><th>Behaves like</th></tr>
<tr><td>Busted</td><td>far out of the money</td><td>very high</td><td>a bond (credit risk)</td></tr>
<tr><td>Hybrid</td><td>near the money</td><td>medium</td><td>both; most gamma: the arbitrageur’s favourite</td></tr>
<tr><td>Equity-like</td><td>deep in the money</td><td>close to zero</td><td>a share</td></tr></table>
<deal ca>
<p>The classic trade: buy the cheap convertible, sell the share short in proportion to delta.</p>
<viz hedge>
<viz gt>
<h3>Why would convertibles be cheap?</h3>
<ul><li>The company’s managers underestimate their true cost: the coupon is low, and the option given away does not appear.</li>
<li>Smaller, riskier companies have few alternatives; the bonds are often sold only to institutions, so they are illiquid.</li>
<li>They reduce the conflict between creditors and shareholders: bondholders also gain from higher volatility.</li>
<li>They serve as a delayed issue of shares; and complicated products have few buyers.</li></ul>
<p><b>Return components:</b> bond interest − dividends on borrowed shares + interest on the proceeds of the short sale (rebate) − financing cost ± capital gains on both legs.</p>
<table class="t"><tr><th>Risk</th><th>Position is …</th></tr>
<tr><td>Interest rate</td><td>long bond: loses if yields rise (can be hedged by swaps)</td></tr><tr><td>Volatility, gamma, vega</td><td>long; theta works against it</td></tr><tr><td>Credit</td><td>long: spreads widen in crises</td></tr><tr><td>Liquidity, short squeeze, regulation</td><td>the shares may be recalled, short selling banned (2008)</td></tr></table>`],
      ['rv-vol', 'Volatility', 'Volatility arbitrage', T`
<p><b>Three kinds of volatility:</b> <i>implied</i> (in the price of the option), <i>anticipated</i> (what we expect) and <i>realised</i> (what has happened). <b>Observations:</b> it clusters and returns to a mean; it is low for long, then jumps; it rises when shares fall, and rises faster than it falls.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Variance swap</span>$$N_{var}\,(\sigma_{real}^2 - K^2)$$</div><div class="fcard"><span class="flabel">Volatility swap</span>$$N_{vega}\,(\sigma_{real} - K)$$</div><div class="fcard"><span class="flabel">Connection</span>$$N_{var} = \frac{N_{vega}}{2K}$$</div></div>
<viz var>
<viz jen>
<p><b>Market-neutral funds</b> usually sell what is expensive (out-of-the-money index puts, sought by those who want insurance), buy cheaper volatility against it, and keep delta at zero. <b>Tail risk funds</b> do the opposite: long gamma, long vega, long correlation; they lose a little regularly, and earn a lot in a crisis.</p>
<viz disp>
<p><b>Exchange or over the counter?</b> Exchange-traded options have less <b>counterparty risk</b> (clearing house), better <b>price transparency</b> (mark-to-market instead of mark-to-model) and more <b>liquidity</b>. Swaps are flexible, but these advantages are missing.</p>`],
      ['rv-fi', 'Fixed income', 'Fixed-income arbitrage', T`
<p>Two or more related bonds or swaps, hedged against a general change in yields, waiting for the spread to converge.</p>
<viz fi>
<ul><li><b>Intracurve</b> trades within one curve: <b>flattener</b> (we expect a smaller slope), <b>steepener</b> (a larger one), <b>butterfly</b> (the middle against the two ends).</li>
<li><b>Intercurve</b> trades between two curves: swap spread, government against corporate bonds, two countries, <b>carry trade</b>.</li>
<li><b>On-the-run / off-the-run:</b> the newest government bond is the most liquid, so it is somewhat more expensive.</li></ul>
<viz roll>
<h3>Asset-backed and mortgage-backed securities</h3>
<p>The holder of a mortgage-backed security has sold the borrower an option: they may prepay if interest rates fall. The <b>option-adjusted spread (OAS)</b> is what is left of the extra yield after deducting the value of this option. The arbitrageur looks for securities with a high OAS, and hedges duration, but the model of prepayment may be wrong, and negative convexity causes losses on large movements in either direction. (More: <a href="#/caia1ra/mortgages">real estate debt</a>.)</p>`],
      ['rv-risk', 'Dangers', 'Common dangers and multistrategy', T`
<table class="t"><tr><th></th><th>Convertible</th><th>Volatility, market-neutral</th><th>Tail risk</th><th>Fixed income</th></tr>
<tr><td>Volatility</td><td>long</td><td>neutral or short</td><td>long</td><td>short</td></tr>
<tr><td>Correlation</td><td></td><td>often short</td><td>long</td><td></td></tr>
<tr><td>Credit, liquidity</td><td>exposed</td><td>depends on instrument</td><td>earns in crisis</td><td>strongly exposed</td></tr>
<tr><td>Leverage</td><td>medium</td><td>built into options</td><td>small</td><td>very high</td></tr></table>
<p><b>The common pattern:</b> low volatility, good Sharpe ratio, negative skewness, high kurtosis, positive autocorrelation (slow, estimated prices). In 2008 convertible funds lost a quarter of their value in a few months: lenders withdrew leverage, everybody sold the same bonds, and short selling was restricted.</p>
<p>The dilemma of the arbitrageur: when the spread widens, the opportunity is <i>better</i>, but capital is <i>smaller</i>. Those who reduce the position realise the loss; those who increase it may go bankrupt.</p>
<p><b>Relative value multistrategy funds</b> move capital among these areas, and to some extent diversify; in a liquidity crisis, however, they all suffer together. See also: <a href="#/caia1hf/event">Event-Driven Hedge Funds</a>, <a href="#/caia1in/derivatives">Derivatives and Risk-Neutral Valuation</a>.</p>`],
      ['rv-prac', 'In practice', 'How is it done in practice? A convertible trade', T`
<ol class="steps">
<li><b>Screening</b><span class="who">analyst</span><p>A program compares 900 convertibles with their straight bond and option values. One, issued by a shipping company, trades with an implied volatility of 24%; listed options on the same share show 33%.</p></li>
<li><b>Why is it cheap?</b><p>A pension fund had to sell after a downgrade. Is this a reason that will pass? Yes.</p></li>
<li><b>Credit</b><span class="who">credit analyst</span><p>Debt is falling, no maturity for two years. Credit default swap at 280 basis points: hedging half of it.</p></li>
<li><b>Borrowing the shares</b><span class="who">prime broker</span><p>Available, at 0.6% a year; can be recalled with three days’ notice.</p></li>
<li><b>Trade</b><p>Long 20 million of the bond, short 0.55 delta: 11 million of shares. Leverage 3.</p></li>
<li><b>Rebalancing</b><span class="who">trader</span><p>At every 3% move of the share. In six weeks 14 adjustments; gamma gain exceeds theta.</p></li>
<li><b>Stress test</b><span class="who">risk manager</span><p>Share −50%, spread +500 points, financing cost doubled: loss of 1.9% of the fund. Acceptable.</p></li>
<li><b>Closing</b><p>After five months implied volatility is 31%. They sell, although the bond is still not “expensive”.</p></li>
</ol>`],
    ],
    deals: {
      ca: { w: 740, h: 250, aria: 'Convertible bond arbitrage', nodes: { I: { x: 110, y: 130, label: 'Convertible', sub: 'bond + call', kind: 'mkt', w: 140 }, F: { x: 370, y: 130, label: 'Hedge fund', kind: 'me', w: 130 }, P: { x: 640, y: 50, label: 'Prime broker', sub: 'lends money, shares', kind: 'bank', w: 170 }, M: { x: 640, y: 200, label: 'Stock market', kind: 'mkt', w: 140 } }, edges: [{ from: 'F', to: 'I', label: 'buys', color: 'c1', lane: 1 }, { from: 'I', to: 'F', label: 'coupon', color: 'c3', lane: 1 }, { from: 'P', to: 'F', label: 'loan, shares', color: 'c4' }, { from: 'F', to: 'M', label: 'short sale', color: 'c2' }], caption: 'The proceeds of the short sale remain with the prime broker as collateral, and bear interest (rebate). Dividends must be paid to the lender of the shares.' },
    },
    viz: { conv: vizConv, hedge: vizHedge, gt: vizGT, var: vizVar, jen: vizJen, disp: vizDisp, fi: vizFI, roll: vizRoll },
    qa: [
      ['Describe the traditional convertible bond arbitrage trade, and how it makes a profit.', 'The arbitrageur buys an undervalued convertible, usually a hybrid one, and sells the underlying share short in proportion to delta. For small moves the position is neutral; because of positive gamma it gains on large moves in either direction, and the gain is realised by rebalancing. Against it works theta. Profit arises if realised volatility exceeds that implied in the purchase price, in addition to interest and rebate.', ['long convertible, short delta shares', 'long gamma', 'negative theta', 'realised vs implied']],
      ['How do busted, hybrid and equity-like convertibles differ?', 'In a busted convertible the option is far out of the money: it behaves like the company’s straight bond, with credit risk. A hybrid is near the money, with moderate conversion premium and the greatest gamma. An equity-like one is deep in the money; its price moves with the conversion value, its premium is nearly zero.', ['moneyness', 'conversion premium', 'gamma']],
      ['What is the classic dispersion trade, and when does it lose?', 'The fund buys options on individual shares and sells options on the index containing them, delta-neutral. It is a short correlation position: it earns if realised correlation is lower than the correlation implied by option prices. It loses when shares move together, typically in a crisis, because the index is then as volatile as the shares.', ['long single, short index', 'short correlation', 'crisis']],
      ['Why does the strike of a variance swap exceed expected volatility even without a risk premium?', 'The payoff is linear in variance, i.e. convex in volatility. The fair strike is the square root of expected variance, which by Jensen’s inequality is greater than expected volatility if volatility is uncertain. The more uncertain volatility is, the greater the difference.', ['convex', 'Jensen', 'uncertain volatility']],
      ['Why are fixed-income arbitrage funds highly leveraged, and what danger does this create?', 'The mispricing between similar bonds amounts to a few basis points, so without leverage the return on capital would be negligible. If the spread temporarily widens, however, losses are magnified, lenders ask for more collateral, and positions must be closed just when the opportunity is the best. Simultaneous forced selling widens spreads further.', ['small mispricing', 'margin calls', 'forced selling']],
    ],
    probs: [
      ['Conversion', 'Convertible with a face value of 1,000 and a conversion ratio of 25; the share is at 36, the convertible at 1,050. Conversion price, value, premium?', [
        ['Conversion price', T`$$1{,}000/25 = 40$$`],
        ['Conversion value', T`$$25\cdot 36 = 900$$`],
        ['Premium', T`$$1{,}050/900 - 1 = 16.7\%$$`]]],
      ['Value from parts', 'Same company, 2-year 2% annual coupon convertible, straight bond yield 6%, conversion ratio 25, one call is worth 3.60. Value?', [
        ['Straight bond', T`$$\frac{20}{1.06} + \frac{1{,}020}{1.06^2} = 926.66$$`],
        ['Options', T`$$25\cdot 3.60 = 90$$`],
        ['Convertible', T`$$1{,}016.66$$`]]],
      ['Hedge', '500 convertibles with a conversion ratio of 25 and a delta of 0.60. Short position? What must be done if delta rises to 0.68?', [
        ['Short', T`$$500\cdot 25\cdot 0.60 = 7{,}500\text{ shares}$$`],
        ['After', T`$$500\cdot 25\cdot 0.68 = 8{,}500$$`],
        ['Action', 'Sell another 1,000 shares short, at the higher price.']]],
      ['Swaps', 'Strike 18, realised volatility 24 (points), vega notional 90,000. Payoff of the volatility swap and of the variance swap?', [
        ['Volatility swap', T`$$90{,}000\cdot(24 - 18) = 540{,}000$$`],
        ['Variance notional', T`$$90{,}000/(2\cdot 18) = 2{,}500$$`],
        ['Variance swap', T`$$2{,}500\cdot(576 - 324) = 630{,}000$$`]]],
      ['Duration-neutral', 'Long 80 million of a bond with duration 4.5; short a bond with duration 9. Size of the short? Result if yields rise by 40 basis points everywhere, and the long bond’s yield rises by only 34?', [
        ['Short', T`$$80\cdot 4.5/9 = 40\text{ million}$$`],
        ['Long leg', T`$$-80\cdot 4.5\cdot 0.0034 = -1.224$$`],
        ['Short leg', T`$$+40\cdot 9\cdot 0.0040 = +1.440$$`],
        ['Total', T`$$+0.216\text{ million}$$`]]],
    ],
    mcq: [
      ['The classic convertible arbitrage position:', ['long convertible, short share', 'short convertible, long share', 'long both', 'long convertible, short government bond only'], 0, 'The bond contains a cheap option, and the short sale removes the share risk. What remains is volatility at a favourable price.'],
      ['Which convertible has the largest gamma?', ['hybrid', 'busted', 'equity-like', 'all the same'], 0, 'Gamma is largest near the conversion price. Far out of the money it behaves like a bond, far in the money like a share.'],
      ['A delta-hedged long option position earns if:', ['realised volatility exceeds implied', 'implied exceeds realised', 'the share does not move', 'time passes'], 0, 'Hedging earns from actual movements and time value costs what was priced in. If more happens than was paid for, there is a profit.'],
      ['Face value 1,000, conversion price 62.50. Conversion ratio:', ['16', '62.5', '1.6', '25'], 0, '1,000/62.50 = 16 shares per bond.'],
      ['If the share rises, the hedger of a convertible must:', ['sell more shares short', 'buy back shares', 'do nothing', 'sell the bond'], 0, 'Delta rises.'],
      ['Buyer of a volatility swap: strike 20, realised 17, vega notional 40,000.', ['pays 120,000', 'receives 120,000', 'pays 4,440,000', 'pays nothing'], 0, '(17 − 20) · 40,000 = −120,000. Realised volatility was below the strike, so the buyer pays.'],
      ['The classic dispersion trade is:', ['short correlation', 'long correlation', 'short single-share volatility', 'a directional equity bet'], 0, 'Index volatility is sold and volatility of single shares bought. One gains if shares move independently of each other.'],
      ['Tail risk funds are typically:', ['long vega and long gamma', 'short vega and short gamma', 'short correlation', 'without option positions'], 0, 'They pay continuously for options that gain enormously in a crash, when both price movements and implied volatility rise.'],
      ['Volatility equally likely to be 10 or 30. Square root of expected variance:', ['22.4', '20.0', '25.0', '31.6'], 0, '√((100 + 900)/2).'],
      ['An investor expects long yields to fall relative to short ones. The trade is a:', ['flattener', 'steepener', 'carry trade', 'dispersion trade'], 0, 'If long yields approach short ones, the curve becomes flatter. Long bonds are bought and short ones sold.'],
      ['Which is an intercurve trade?', ['swap rate against government yield', '2-year against 10-year government bond', 'butterfly of government bonds', 'rolldown'], 0, 'Two different curves are compared. The others involve two or three points on the same curve.'],
      ['What does OAS measure for a mortgage-backed security?', ['spread after deducting the value of the prepayment option', 'the whole spread over government bonds', 'the delinquency rate', 'the duration'], 0, 'The yield spread also pays for the homeowner’s right to repay early. OAS leaves only the compensation for the remaining risks.'],
    ],
    sum: {
      formulas: [['conversion price', T`$\text{face}/CR$`, ''], ['short shares', T`$CR\cdot\text{bonds}\cdot\delta$`, 'delta-neutral'], ['daily result', T`$\tfrac12\Gamma S^2(\sigma_{real}^2 - \sigma_{impl}^2)\Delta t$`, 'hedged option'], ['variance swap', T`$N_{var}(\sigma_{real}^2 - K^2)$`, T`$N_{var} = N_{vega}/(2K)$`], ['duration-neutral short', T`$N_L D_L/D_S$`, '']],
      mistakes: [['Delta-neutral = riskless.', 'Credit, volatility, liquidity remain.'], ['Theta is only a detail.', 'It is the price of gamma.'], ['Variance swap strike = expected volatility.', 'It is higher.'], ['A wider spread is good news.', 'Only if the capital survives.']],
      terms: [['dilution', 'smaller share per owner after conversion'], ['short rebate', 'interest on the proceeds of a short sale'], ['on-the-run', 'most recently issued government bond'], ['mark-to-model', 'valuation by a model without market price'], ['correlations go to one', 'everything falls together in a crisis'], ['rolldown', 'gain as a bond ages on a rising curve']],
      goals: [['Convertible arbitrage', '<a href="#rv-conv">Part 1</a>, T1–T2, P1–P3'], ['Volatility arbitrage', '<a href="#rv-vol">Part 2</a>, T3–T4, P4'], ['Fixed-income arbitrage', '<a href="#rv-fi">Part 3</a>, T5, P5'], ['Risks, multistrategy', '<a href="#rv-risk">Part 4</a>']],
      note: 'Units: here volatility is given in points (20 = 20%), and variance in its square. Contracts and textbooks scale variance in various ways, so check the unit first. Previous: <a href="#/caia1hf/event">Event-Driven Hedge Funds</a>. Next: <a href="#/caia1hf/equity">Equity Hedge Funds</a>.',
    },
    defs: { K: ['Conversion price, or strike of the swap', ''], CR: ['Conversion ratio', 'Shares per bond.'], CV: ['Conversion value', ''], S: ['Share price', ''], sr: ['Realised volatility', ''], si: ['Implied volatility', ''], Nv: ['Variance notional', 'Payment per unit of variance.'], Ng: ['Vega notional', 'Payment per volatility point.'], G: ['Gamma', 'Change of delta per unit of share price.'], dt: ['Length of the period, in years', ''], d: ['Delta', ''], ND: ['Size and duration of the long and the short position', ''] },
    symbols: [['K', 'K'], ['CR', 'CR'], ['CV', 'CV'], ['S', 'S'], ['\\sigma_{real}', 'sr'], ['\\sigma_{real}^2', 'sr'], ['\\sigma_{impl}', 'si'], ['\\sigma_{impl}^2', 'si'], ['N_{var}', 'Nv'], ['N_{vega}', 'Ng'], ['\\Gamma', 'G'], ['\\Delta t', 'dt'], ['\\delta', 'd']],
    terms: [['prime broker', 'Bank that lends money and securities to the fund.'], ['short squeeze', 'Rapid price rise as short sellers are forced to buy.'], ['credit default swap', 'Insurance against the default of a borrower.'], ['swap spread', 'Swap rate minus government bond yield.'], ['negative convexity', 'Price rises less than it falls.'], ['clearing house', 'Stands between buyer and seller and guarantees the trade.']],
  });
})();
