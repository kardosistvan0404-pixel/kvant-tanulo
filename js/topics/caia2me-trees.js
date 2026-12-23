/* CAIA Level II · Methods for Alternatives · Valuation and Hedging with Binomial Trees (chapter 21)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, tree, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));

  function vizPQ(root) {
    const f = frame(root, 'One price, many explanations', 'Zero-coupon bond, one year, no recovery, riskless rate 0. All points on the line give the same price.');
    const v = slider(f.ctr, { label: 'Bond price (face value 100)', min: 80, max: 100, step: 0.5, value: 94, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'True probability of default (nobody knows it)', min: 0, max: 0.2, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const s = -Math.log(v.value / 100), dl = -Math.log(1 - d.value), pi = s - dl;
      draw(f.plot, { height: 210, x: { domain: [0, 0.23], label: 'Default rate δ', format: p0 }, y: { domain: [-0.23, 0.23], label: 'Risk premium π', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: [[0, s], [0.23, s - 0.23]], color: C1, width: 3 }, { type: 'points', data: [[s, 0]], color: C3, r: 8 }, { type: 'points', data: [[Math.min(0.23, dl), Math.max(-0.23, pi)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Risk-neutral default probability (green): <b>${p1(1 - v.value / 100)}</b></span><span>With the true ${p1(d.value)} the risk premium is <b>${h2(pi)}</b></span>`;
      explain(f.calc, [
        ['Price:', T`${F(v.value, 1)} = 100\,e^{-(\delta + \pi)}\ \Rightarrow\ \delta + \pi = ${P(s, 2)}`],
        ['The true pair (red) cannot be read from the price. But one point on the line is known exactly: the one with zero premium. For pricing derivatives it is enough; as a forecast of defaults it is wrong, usually too high.', null],
      ]);
    }
    upd();
  }

  function vizOne(root) {
    const f = frame(root, 'One period: option and its replica', 'Share price 100. The option is copied with shares and a loan.');
    const u = slider(f.ctr, { label: 'Up factor u (d = 1/u)', min: 1.05, max: 1.6, step: 0.01, value: 1.25, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.045, step: 0.005, value: 0.03, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Strike price', min: 70, max: 140, step: 1, value: 105, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Type (1: call, 2: put)', min: 1, max: 2, step: 1, value: 1, format: x => (x === 1 ? 'call' : 'put') }, upd);
    function upd() {
      const d = 1 / u.value, R = 1 + r.value, p = (R - d) / (u.value - d), pay = S => Math.max(0, t.value === 1 ? S - k.value : k.value - S), fu = pay(100 * u.value), fd = pay(100 * d), v = (p * fu + (1 - p) * fd) / R, D = (fu - fd) / (100 * (u.value - d)), B = v - 100 * D;
      f.plot.innerHTML = tree([[{ a: 'share 100', b: n2(v), ex: true }], [{ a: `share ${n1(100 * u.value)}`, b: n2(fu) }, { a: `share ${n1(100 * d)}`, b: n2(fd) }]], ['Today', 'One period later']);
      f.out.innerHTML = `<span>Risk-neutral p: <b>${p1(p)}</b></span><span>Option: <b>${n2(v)}</b></span><span>Replica: <b>${s2(D)}</b> shares and <b>${s1(B)}</b> in cash</span>`;
      explain(f.calc, [
        ['Probability:', T`p = \frac{r - d}{u - d} = \frac{${F(R, 3)} - ${F(d, 3)}}{${F(u.value, 2)} - ${F(d, 3)}} = ${F(p, 3)}`],
        ['Value:', T`\frac{${F(p, 3)}\cdot ${F(fu, 2)} + ${F(1 - p, 3)}\cdot ${F(fd, 2)}}{${F(R, 3)}} = ${F(v, 2)}`],
        ['Hedge ratio:', T`\Delta = \frac{f_u - f_d}{S_u - S_d} = ${F(D, 3)}`],
        ['The probability of the share actually rising appears nowhere: the replica gives the same in both cases, whoever is right about the market.', null],
      ]);
    }
    upd();
  }

  function vizAvg(root) {
    const f = frame(root, 'Average returns mislead', 'Fair game: up or down by the same percentage each period, 50–50. Expected value stays 1.');
    const s = slider(f.ctr, { label: 'Move per period', min: 0.02, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Leverage of the fund', min: -3, max: 3, step: 1, value: 1, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Number of periods', min: 1, max: 40, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const m = Math.min(0.99, Math.abs(s.value * l.value)), N = n.value, ch = []; let c = 1; for (let k = 0; k <= N; k++) { ch.push(c * 0.5 ** N); c = c * (N - k) / (k + 1); }
      const V = ch.map((_, k) => (1 + m) ** k * (1 - m) ** (N - k)), E = V.reduce((a, v, k) => a + v * ch[k], 0), g = ch.reduce((a, p, k) => a + p * (V[k] ** (1 / N) - 1), 0), loss = ch.reduce((a, p, k) => a + (V[k] < 1 - 1e-9 ? p : 0), 0), X = linspace(0, N, N).map(i => [i, 1]), M = X.map(([i]) => [i, Math.sqrt(1 - m * m) ** i]);
      draw(f.plot, { height: 180, x: { domain: [0, N], label: 'Period', format: n0 }, y: { domain: [0, 1.15], label: 'Value', format: n1 }, legend: [{ label: 'expected value', color: C1 }, { label: 'typical (median) path', color: C2 }], series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'line', data: M, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Expected value: <b>${n2(E)}</b></span><span>Average compounded rate: <b>${h2(g)}</b> per period</span><span>Probability of a loss: <b>${p0(loss)}</b></span>`;
      explain(f.calc, [
        ['One up, one down:', T`(1 + ${F(m, 2)})(1 - ${F(m, 2)}) = ${F(1 - m * m, 4)}`],
        ['Typical rate per period:', T`\sqrt{${F(1 - m * m, 4)}} - 1 = ${P(Math.sqrt(1 - m * m) - 1, 2)}`],
        ['Many small losses, few very large gains: in money the game is fair, in average compounded rates it looks bad. “Leveraged funds destroy value”, “rebalancing creates value”, “regular purchases create value” are three forms of the same mistake. In an efficient market no trading rule has a nonzero net present value.', null],
      ]);
    }
    upd();
  }

  function convTree(S, s, r, N, ratio, cpn, call) {
    const u = Math.exp(s), d = 1 / u, R = 1 + r, p = (R - d) / (u - d), S_ = (t, k) => S * u ** (t - 2 * k), V = [], A = [], W = []; let nx = Array.from({ length: N + 1 }, (_, k) => Math.max(1000 + cpn, ratio * S_(N, k))); V[N] = nx; W[N] = nx.map((v, k) => (ratio * S_(N, k) > 1000 + cpn ? 'convert' : 'repaid'));
    for (let t = N - 1; t >= 0; t--) { const row = [], w = []; for (let k = 0; k <= t; k++) { const hold = (p * nx[k] + (1 - p) * nx[k + 1]) / R, c = ratio * S_(t, k); let v = hold, a = ''; if (call && t > 0 && v > call) { v = Math.max(call, c); a = c > call ? 'forced' : 'called'; } if (c > v) { v = c; a = 'convert'; } row.push(v + (t ? cpn : 0)); w.push(a); } nx = row; V[t] = row; W[t] = w; }
    return { u, d, p, V, W, S_ };
  }

  function vizConv(root) {
    const f = frame(root, 'Convertible bond on a tree', 'Face value 1,000, three years, 20 shares per bond, no credit risk. Large figures: value of the bond including the coupon just due.');
    const S = slider(f.ctr, { label: 'Share price', min: 20, max: 70, step: 1, value: 40, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the share', min: 0.12, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Issuer may call at (1,300: no)', min: 1000, max: 1300, step: 10, value: 1300, format: n0 }, upd);
    function upd() {
      const cp = 1000 * c.value, C = k.value < 1300 ? k.value : 0, X = convTree(S.value, s.value, r.value, 3, 20, cp, C), R = 1 + r.value, st = cp / R + cp / R ** 2 + (1000 + cp) / R ** 3;
      f.plot.innerHTML = tree(X.V.map((q, t) => q.map((v, j) => ({ a: `share ${n1(X.S_(t, j))}`, b: n0(v), ex: ['convert', 'forced', 'called'].includes(X.W[t][j]) }))), ['Today', 'Year 1', 'Year 2', 'Year 3']);
      const v0 = X.V[0][0];
      f.out.innerHTML = `<span>Convertible: <b>${n1(v0)}</b></span><span>Straight bond: ${n1(st)}, conversion value ${n0(20 * S.value)}</span><span>Value of the conversion right: <b>${n1(v0 - st)}</b></span>`;
      explain(f.calc, [
        ['Factors and probability:', T`u = e^{${F(s.value, 2)}} = ${F(X.u, 4)},\quad d = ${F(X.d, 4)},\quad p = \frac{${F(R, 3)} - ${F(X.d, 4)}}{${F(X.u, 4)} - ${F(X.d, 4)}} = ${F(X.p, 4)}`],
        ['Top node of year 3:', T`\max(${F(1000 + cp, 0)},\ 20\cdot ${F(X.S_(3, 0), 2)}) = ${F(X.V[3][0], 0)}`],
        ['Middle node of year 2 before the coupon:', T`\frac{${F(X.p, 3)}\cdot ${F(X.V[3][1], 0)} + ${F(1 - X.p, 3)}\cdot ${F(X.V[3][2], 0)}}{${F(R, 3)}} = ${F((X.p * X.V[3][1] + (1 - X.p) * X.V[3][2]) / R, 0)}`],
        ['Yellow: conversion or call. A higher volatility raises the value; the issuer’s right to call lowers it, since it forces investors to convert early.', null],
      ]);
    }
    upd();
  }

  function vizSteps(root) {
    const f = frame(root, 'More steps, more accuracy', 'European call on a share at 100, one year, volatility 25%, interest rate 4% (continuous).');
    const k = slider(f.ctr, { label: 'Strike price', min: 70, max: 140, step: 5, value: 105, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Number of steps', min: 1, max: 60, step: 1, value: 4, format: n0 }, upd);
    const am = slider(f.ctr, { label: 'Option (1: call, 2: American put)', min: 1, max: 2, step: 1, value: 1, format: x => (x === 1 ? 'European call' : 'American put') }, upd);
    const val = (N, K, a) => { const dt = 1 / N, u = Math.exp(0.25 * Math.sqrt(dt)), d = 1 / u, R = Math.exp(0.04 * dt), p = (R - d) / (u - d), g = S => Math.max(0, a ? K - S : S - K); let V = Array.from({ length: N + 1 }, (_, j) => g(100 * u ** (N - 2 * j))); for (let t = N - 1; t >= 0; t--) V = Array.from({ length: t + 1 }, (_, j) => { const h = (p * V[j] + (1 - p) * V[j + 1]) / R; return a ? Math.max(h, g(100 * u ** (t - 2 * j))) : h; }); return V[0]; };
    function upd() {
      const K = k.value, a = am.value === 2, d1 = (Math.log(100 / K) + 0.04 + 0.03125) / 0.25, d2 = d1 - 0.25, bs = a ? K * Math.exp(-0.04) * normCdf(-d2) - 100 * normCdf(-d1) : 100 * normCdf(d1) - K * Math.exp(-0.04) * normCdf(d2), D = Array.from({ length: 60 }, (_, i) => [i + 1, val(i + 1, K, a)]), y = D.map(d => d[1]).concat(bs), v = val(n.value, K, a), lim = val(400, K, a);
      draw(f.plot, { height: 190, x: { domain: [1, 60], label: 'Steps', format: n0 }, y: { domain: [Math.min(...y) - 0.3, Math.max(...y) + 0.3], label: 'Value', format: n1 }, series: [{ type: 'hline', value: bs, color: C3, dash: true }, { type: 'line', data: D, color: C1, width: 2.6 }, { type: 'points', data: [[n.value, v]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Tree: <b>${n2(v)}</b></span><span>Black–Scholes (European): <b>${n2(bs)}</b></span>${a ? `<span>Early exercise is worth about <b>${n2(lim - bs)}</b></span>` : ''}`;
      explain(f.calc, [
        ['Factor with n steps:', T`u = e^{\sigma\sqrt{\Delta t}} = e^{0.25\sqrt{1/${n.value}}} = ${F(Math.exp(0.25 / Math.sqrt(n.value)), 4)}`],
        [a ? 'The American put has no closed formula: here the tree is not an approximation of convenience but a necessary tool.' : 'The value oscillates around the formula and approaches it. For European options the formula is quicker; the tree pays off as soon as something may happen before maturity.', null],
      ]);
    }
    upd();
  }

  function vizCall(root) {
    const f = frame(root, 'Callable bond on an interest rate tree', 'Two years, yearly coupon, face value 100, callable after one year. Probabilities 50–50.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 9, step: 0.25, value: 5, format: n2 }, upd);
    const r0 = slider(f.ctr, { label: 'One-year rate today', min: 0.005, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const rl = slider(f.ctr, { label: 'Lower rate next year', min: 0.005, max: 0.08, step: 0.0025, value: 0.0375, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the rate', min: 0, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Call price', min: 98, max: 106, step: 0.5, value: 100, format: n1 }, upd);
    function upd() {
      const ru = rl.value * Math.exp(2 * s.value), B = r => (100 + c.value) / (1 + r), bu = B(ru), bl = B(rl.value), cu = Math.min(bu, k.value), cl = Math.min(bl, k.value), v = (0.5 * (bu + bl) + c.value) / (1 + r0.value), w = (0.5 * (cu + cl) + c.value) / (1 + r0.value);
      f.plot.innerHTML = tree([[{ a: p2(r0.value), b: n2(w) }], [{ a: `${p2(ru)}${cu < bu ? ' call' : ''}`, b: n2(cu), ex: cu < bu }, { a: `${p2(rl.value)}${cl < bl ? ' call' : ''}`, b: n2(cl), ex: cl < bl }], [0, 1, 2].map(() => ({ a: 'repayment', b: n2(100 + c.value) }))], ['Today', 'Year 1', 'Year 2']);
      f.out.innerHTML = `<span>Without call right: <b>${n3(v)}</b></span><span>Callable: <b>${n3(w)}</b></span><span>Issuer’s option: <b>${n3(v - w)}</b></span>`;
      explain(f.calc, [
        ['Upper rate:', T`${P(rl.value, 2)}\cdot e^{2\cdot ${F(s.value, 2)}} = ${P(ru, 2)}`],
        ['Lower node without call:', T`\frac{${F(100 + c.value, 2)}}{1 + ${F(rl.value, 4)}} = ${F(bl, 2)}${cl < bl ? T`\ \rightarrow ${F(k.value, 1)}` : ''}`],
        ['Option directly:', T`\frac{0.5\cdot ${F(bu - cu, 3)} + 0.5\cdot ${F(bl - cl, 3)}}{1 + ${F(r0.value, 4)}} = ${F(v - w, 3)}`],
        ['The issuer calls when rates have fallen, i.e. exactly when the investor would like to keep the bond.', null],
      ]);
    }
    upd();
  }

  const vizM = root => caseLab(root, 'P or Q?', 'Which probabilities are meant?', [
    ['A bank reserves capital for the defaults it actually expects next year.', 0, '', 'Real defaults, statistical probabilities.'],
    ['From a CDS premium of 3% and recovery of 40% we calculate a default rate of 5%.', 1, '', 'Derived from a price: contains the risk premium.'],
    ['The up probability in an option tree.', 1, '', 'Set so that the share earns the riskless rate.'],
    ['In the past 40 years 1.7% of such companies failed each year.', 0, '', 'Historical frequency.'],
    ['N(d₂) in the Black–Scholes formula.', 1, '', 'Risk-neutral probability of exercise.'],
    ['A pension fund simulates how probable a deficit is in ten years.', 0, '', 'A forecast needs real probabilities.'],
  ], ['P-measure (real world)', 'Q-measure (risk-neutral)']);

  KT.chapter({
    id: 'caia2me/trees', level: 'C2',
    kicker: 'CAIA Level II · Methods for Alternatives · Chapter 21',
    title: 'Valuation and Hedging with Binomial Trees',
    lead: 'What is a right worth which may or may not be used, any day, by either of two parties? Formulas give up here. A tree does not: at each fork it asks only what the holder would do. Five steps are enough for options, convertible and callable bonds.',
    tex: T`f = \frac{\htmlClass{c-prem}{p}\,f_u + (1 - \htmlClass{c-prem}{p})\,f_d}{\htmlClass{c-beta}{r}}`,
    legend: [['c-prem', 'risk-neutral probability'], ['c-beta', '1 + riskless rate']],
    story: [
      ['tr-pq', '<path d="M14 32 L104 10 M14 32 L104 54" stroke="currentColor" stroke-width="4"/><circle cx="14" cy="32" r="8" fill="var(--hero-accent)"/><circle cx="104" cy="10" r="6" fill="currentColor"/><circle cx="104" cy="54" r="6" fill="currentColor"/>', 'Risk-neutral tree', 'P and Q'],
      ['tr-sev', '<path d="M10 32 L40 18 L70 6 M40 18 L70 32 M10 32 L40 46 L70 32 M40 46 L70 58" stroke="currentColor" stroke-width="3" fill="none"/><path d="M106 14 V50 M98 42 L106 52 L114 42" stroke="var(--hero-accent)" stroke-width="4" fill="none" transform="rotate(90 106 32)"/>', 'Several periods', 'Backwards from the end'],
      ['tr-con', '<path d="M10 44 H56 L108 8" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 56 L108 8" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 4"/>', 'Convertible bonds', 'Bond or shares?'],
      ['tr-cal', '<path d="M10 56 Q50 48 66 30 T110 8" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/><path d="M10 56 Q50 48 66 34 T110 28" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Callable bonds', 'The issuer’s right'],
    ],
    secs: [
      ['tr-theory', 'Theory', 'Theory: calculating without knowing probabilities', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Binomial tree</b><p>In each period the price takes one of two values.</p></div>
<div><b>Recombining</b><p>Up–down and down–up lead to the same node.</p></div>
<div><b>P-measure</b><p>Probabilities of the real world.</p></div>
<div><b>Q-measure</b><p>Probabilities with which all assets earn the riskless rate.</p></div>
<div><b>Backward induction</b><p>Values are calculated from the end to the beginning.</p></div>
<div><b>Conversion ratio</b><p>Number of shares per convertible bond.</p></div>
<div><b>Conversion value (parity)</b><p>Conversion ratio · share price.</p></div>
<div><b>Call price</b><p>Price at which the issuer may redeem early.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The formula of Black, Scholes and Merton (1973) demanded stochastic calculus. William Sharpe is said to have remarked to Mark Rubinstein during a break at a conference near the Dead Sea that everything should be explainable with only two possible future prices. Cox, Ross and Rubinstein worked it out and published it in 1979 as a “simplified approach”. Meant as a teaching aid, it turned out to be able to do more than the formula: for early exercise it became the standard tool. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: replicate, not forecast</h3>
<p>If a derivative can be copied with a share and a loan, its price is the price of the copy, whatever one thinks of the future. We may therefore calculate <i>as if</i> all investors were indifferent to risk: then every asset earns the riskless rate, and the probabilities follow. The result also applies in our risk-averse world.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The derivative can be replicated.</b> The underlying asset must be tradable, without gaps or excessive cost.</p>
<p><b>2. d &lt; r &lt; u.</b> Otherwise there would be a riskless profit.</p>
<p><b>3. Volatility is known and constant.</b> It drives everything; in practice it is estimated.</p>
<p><b>4. Both parties exercise optimally.</b> Real issuers often call late.</p>
</div>`],
      ['tr-pq', 'Risk-neutral tree', 'P, Q and the risk-neutral tree', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Bond with default risk</span>$$V_0 = e^{-(\delta + \pi)}$$</div>
<div class="fcard"><span class="flabel">Risk-neutral probability</span>$$p = \frac{r - d}{u - d}$$</div></div>
<viz pq>
<p><b>Four statements on risk-neutral modelling:</b> (1) endless combinations of probability and premium fit one price; (2) true premiums cannot be observed; (3) in many cases the value of the derivative is the same in both worlds; (4) the Q-world has only observable inputs, so we calculate there.</p>
<viz m>
<viz one>
<p>In this chapter $r$ stands for <i>one plus</i> the riskless rate per period.</p>`],
      ['tr-sev', 'Several periods', 'Several periods', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Cox–Ross–Rubinstein</span>$$u = e^{\sigma\sqrt{\Delta t}},\quad d = \frac1u$$</div>
<div class="fcard"><span class="flabel">Backwards</span>$$f = \frac{p\,f_u + (1-p)\,f_d}{r}$$</div></div>
<p><b>Five steps:</b> (1) volatility → u and d; (2) interest rate → p; (3) tree of the underlying asset; (4) payoffs at the end; (5) back to today, considering at every node whether someone would exercise.</p>
<viz steps>
<h3>A trap: averages of compounded returns</h3>
<viz avg>
<p>Therefore: compare strategies by expected <i>values</i>, not by average compounded rates. (The typical investor’s experience is still described by the median, a different and legitimate question.)</p>`],
      ['tr-con', 'Convertible bonds', 'Convertible bonds', T`
<p>The bond’s value depends on the share price, so the tree is one of share prices. At each node: the investor takes the larger of keeping and converting. At the end: the larger of repayment with coupon and conversion value.</p>
<viz conv>
<p>What does this version neglect? The <b>credit risk</b> of the issuer (if the share price falls, the bond also becomes less safe), dividends, and new shares diluting the price. A common solution: discount at the riskless rate where conversion is certain, and at a rate with a credit spread where the bond is repaid.</p>
<p>The tree also gives the <b>hedge ratio</b> for convertible arbitrage: $\Delta = (f_u - f_d)/(S_u - S_d)$ shares sold short per bond. On the strategy: <a href="#/caia1hf/relval">Relative Value Hedge Funds</a>.</p>`],
      ['tr-cal', 'Callable bonds', 'Callable bonds', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Neighbouring rates</span>$$i_U = i_L\,e^{2\sigma}$$</div>
<div class="fcard"><span class="flabel">Issuer’s option</span>$$\small V_{call} = V_{noncallable} - V_{callable}$$</div></div>
<viz call>
<p>Here the tree is one of interest rates, calibrated to the yield curve (Black–Derman–Toy, see <a href="#/caia2mod/rates">Interest Rate Models</a>). Trees with more years, putable bonds and spreads: <a href="#/cfa2fi/embedded">Bonds with Embedded Options</a>.</p>
<p><b>Both at once:</b> many convertible bonds are callable, too. If the issuer calls while the conversion value is above the call price, investors are <i>forced to convert</i>. For such bonds two-factor trees (share price and interest rate) or simulations are used.</p>
<p><b>Spreadsheet or program?</b> Models with many steps are programmed; a small version in a spreadsheet remains useful, for checking and for explaining to those who make decisions. A model that only its author understands is itself a risk.</p>`],
      ['tr-prac', 'In practice', 'How is it done in practice? Offer of a convertible bond', T`
<ol class="steps">
<li><b>Offer</b><span class="who">trader</span><p>Four-year convertible of a software firm at 1,015; coupon 1.5%, ratio 12.5, share at 68.</p></li>
<li><b>Volatility</b><span class="who">analyst</span><p>Historical 44%, implied by one-year options 41%. For four years they take 36%.</p></li>
<li><b>Tree</b><p>Monthly steps, 48 periods; credit spread 3.5% where the bond is likely to be repaid.</p></li>
<li><b>Check</b><p>The same tree with volatility close to zero must produce the straight bond: 893. It does.</p></li>
<li><b>Result</b><p>1,052; without the issuer’s call right 1,071.</p></li>
<li><b>Sensitivity</b><p>Volatility −5 points: −24. Spread +2 points: −31. Both together bring it to the price.</p></li>
<li><b>Hedge</b><p>Delta 0.62 · 12.5 = 7.75 shares short per bond; borrowing fee 0.8%.</p></li>
<li><b>Decision</b><span class="who">manager</span><p>Purchase of 6 million. In a note: “We buy volatility at an implied 29%, not a cheap bond.”</p></li>
</ol>`],
    ],
    viz: { pq: vizPQ, m: vizM, one: vizOne, steps: vizSteps, avg: vizAvg, conv: vizConv, call: vizCall },
    qa: [
      ['Explain the difference between P- and Q-measures, and why derivatives are valued with the latter.', 'P-measures are actual probabilities and expected returns, including risk premiums that cannot be observed. Q-measures are probabilities with which every asset earns the riskless rate. As a derivative can be replicated, its price does not depend on attitudes to risk; it is therefore the same in both worlds, and the Q-world needs only observable inputs.', ['real vs risk-neutral', 'replication', 'observable']],
      ['List the five steps of valuing a derivative with a CRR tree.', 'First, u = e^(σ√Δt) and d = 1/u from volatility. Second, p = (r − d)/(u − d) from the interest rate. Third, the tree of the underlying asset’s prices. Fourth, payoffs at the end. Fifth, backward induction: discounted expected value at each node, compared with the value of immediate exercise.', ['u, d', 'p', 'backwards with exercise']],
      ['Why does the average of compounded returns lead to false conclusions?', 'Compounding is asymmetric: +10% and −10% give −1%. The average of compounded rates is therefore negative even for a fair game whose expected value is unchanged. From this it is wrongly concluded that leveraged funds destroy and rebalancing creates value. The right yardstick is the expected value, i.e. net present value.', ['asymmetry', 'expected value', 'three fallacies']],
      ['How does the valuation of a convertible differ from that of a callable bond?', 'The convertible’s value depends mainly on the share price: tree of share prices; the investor has the option, and the value at each node is the maximum. The callable bond depends on interest rates: tree of rates calibrated to the curve; the issuer has the option, and the value is limited to the call price: minimum.', ['underlying variable', 'who holds the option', 'max vs min']],
      ['When is a tree preferable to a closed formula?', 'Whenever decisions are possible before maturity: American options, convertible, callable or putable bonds, and several interacting rights. With many steps the tree converges to the formula for European options. Its drawbacks are computing effort with several risk factors and path-dependent payoffs, for which simulation is better.', ['early exercise', 'convergence', 'limits']],
    ],
    probs: [
      ['One period (3 points)', 'Share 80, u = 1.2, d = 1/1.2, riskless rate 4%. p? Value of a put with a strike price of 78?', [
        ['d, p', T`$$d = 0.8333;\quad p = \frac{1.04 - 0.8333}{1.2 - 0.8333} = 0.564$$`],
        ['Payoffs', T`$$f_u = 0;\quad f_d = 78 - 66.67 = 11.33$$`],
        ['Value', T`$$0.436\cdot 11.33/1.04 = 4.75$$`]]],
      ['Default rate and premium (2 points)', 'One-year bond without recovery at 95, riskless rate 0. Risk-neutral probability of default? True probability 1.5%: risk premium (continuous)?', [
        ['Q', '5.0%'],
        ['Total', T`$$-\ln 0.95 = 5.13\%$$`],
        ['Premium', T`$$5.13 - (-\ln 0.985 = 1.51) = 3.62\%$$`]]],
      ['Convertible (5 points)', 'Two years, face value 1,000, coupon 2%, ratio 10, share 90, u = 1.25, d = 0.8, riskless rate 4%, conversion possible at the end only. Value today?', [
        ['p', T`$$(1.04 - 0.8)/0.45 = 0.5333$$`],
        ['End', T`$$S = 140.6;\ 90;\ 57.6\ \Rightarrow\ 1406.25;\ 1020;\ 1020$$`],
        ['Year 1, above', T`$$\frac{0.5333\cdot 1406.25 + 0.4667\cdot 1020}{1.04} + 20 = 1178.9 + 20 = 1198.9$$`],
        ['Year 1, below', T`$$1020/1.04 + 20 = 1000.8$$`],
        ['Today', T`$$\frac{0.5333\cdot 1198.9 + 0.4667\cdot 1000.8}{1.04} = 1063.9$$`]]],
      ['Callable bond (4 points)', 'Two years, coupon 6, callable at 101 after one year. Rate today 4%; then 6.71% or 4.5%. Value with and without the call right?', [
        ['Nodes', T`$$106/1.0671 = 99.33;\quad 106/1.045 = 101.44$$`],
        ['Without', T`$$\frac{0.5(99.33 + 101.44) + 6}{1.04} = 102.29$$`],
        ['With', T`$$\frac{0.5(99.33 + 101) + 6}{1.04} = 102.08$$`],
        ['Option', '0.21']]],
      ['Evaluate (3 points)', '“A 2× leveraged ETF loses 4% in a market that first rises 10% and then falls 10%... so these funds are a bad deal by construction.” Evaluate.', [
        ['Calculation', T`$$1.2\cdot 0.8 = 0.96\ \text{is right for this path}$$`],
        ['Other paths', T`$$1.44;\ 0.96;\ 0.96;\ 0.64:\ \text{average } 1.00$$`],
        ['Conclusion', 'No loss of value in expectation, but the typical result is worse and the dispersion larger; fees come on top.']]],
    ],
    vignette: '<p><b>Case.</b> Kestrel Partners examines the convertible bond of Ostrava Robotics: face value 1,000, two years, no coupon, conversion ratio 8, share price 110. Analyst Noor Halvorsen uses a tree with u = 1.30, d = 1/1.30 and a riskless rate of 3% per year; no credit risk; conversion only at the end.</p><p>A colleague, Emil Tran, asks: “Where is your forecast for the share?” He also states that the default probability of 6% derived from the firm’s CDS is “what the market really expects”. The second candidate is a two-year 5% bond callable at 100 after one year: rates today 3%, then 5.4% or 3.6%.</p>',
    mcq: [
      ['d in Halvorsen’s tree:', ['0.769', '0.700', '1.300', '0.231'], 0, '1 / 1.30.'],
      ['Risk-neutral probability of a rise:', ['0.491', '0.500', '0.565', '0.435'], 0, '(1.03 − 0.7692) / (1.30 − 0.7692).'],
      ['Conversion value at the top node at the end:', ['1,487', '1,144', '880', '1,000'], 0, '8 · 110 · 1.69.'],
      ['Value at the middle node at the end:', ['1,000', '880', '1,144', '0'], 0, 'Repayment exceeds 8 · 110.'],
      ['Value today:', ['about 1,054', 'about 943', 'about 880', 'about 1,170'], 0, '0.491² · 1,487 + (1 − 0.491²) · 1,000, divided by 1.03².'],
      ['Answer to Tran’s first question:', ['not needed, as the derivative is replicated', 'the forecast is in u', 'the forecast is in p', 'it is 3%'], 0, 'A portfolio of shares and riskless loans produces the same payoff. Its price is known, whatever anyone expects.'],
      ['His statement on the CDS is wrong because the 6%:', ['also contains a risk premium', 'is historical', 'ignores interest', 'is a P-measure'], 0, 'It is a probability under Q. Investors demand a reward for default risk, so it exceeds the actual expectation.'],
      ['With higher volatility the convertible would be:', ['worth more', 'worth less', 'unchanged', 'worthless'], 0, 'The holder may choose between bond and shares. A right to choose gains from greater fluctuation, while the bond protects below.'],
      ['Value of the callable bond’s lower-rate node:', ['100', '101.35', '99.62', '105'], 0, '105/1.036 = 101.35 is above the call price.'],
      ['Value of the issuer’s option today:', ['0.66', '1.35', '1.31', '0.38'], 0, '0.5 · 1.35 / 1.03.'],
      ['In a fair game with ±20% per period the expected value after two periods is:', ['unchanged', '4% lower', '4% higher', '2% lower'], 0, 'With equal probability up and down the average is the starting value: 1.44 · ¼ + 0.96 · ½ + 0.64 · ¼ = 1. The typical path, however, falls to 0.96.'],
      ['For European options the tree with many steps:', ['converges to the Black–Scholes value', 'diverges', 'equals intrinsic value', 'depends on expected return'], 0, 'With small steps, the binomial distribution approaches the lognormal one, on which the formula is based.'],
    ],
    sum: {
      formulas: [['up factor', T`$u = e^{\sigma\sqrt{\Delta t}},\ d = 1/u$`, ''], ['probability', '$p = (r-d)/(u-d)$', 'r: 1 + interest rate'], ['backwards', '$f = [p f_u + (1-p) f_d]/r$', ''], ['neighbouring rates', T`$i_U = i_L e^{2\sigma}$`, ''], ['hedge ratio', T`$\Delta = (f_u-f_d)/(S_u-S_d)$`, '']],
      mistakes: [['p is a forecast.', 'It is a calculation aid.'], ['CDS-implied = expected defaults.', 'The premium is included.'], ['Average compounded rate as a yardstick.', 'Expected value.'], ['Callable: take the maximum.', 'The issuer’s right: minimum.']],
      terms: [['CRR', 'Cox–Ross–Rubinstein model'], ['BDT', 'Black–Derman–Toy interest rate model'], ['forced conversion', 'call when conversion value exceeds the call price'], ['putable', 'investor may return the bond'], ['noncallable', 'cannot be redeemed early'], ['American option', 'exercise possible at any time']],
      goals: [['Risk-neutral tree', '<a href="#tr-pq">Part 1</a>, T1, P1–P2'], ['Several periods', '<a href="#tr-sev">Part 2</a>, T2–T3, T5, P5'], ['Convertible bonds', '<a href="#tr-con">Part 3</a>, T4, P3'], ['Callable bonds', '<a href="#tr-cal">Part 4</a>, P4']],
      note: 'Previous: <a href="#/caia2rm/pacing">Commitment Pacing and Cash Flows</a>. Next: <a href="#/caia2me/directional">Directional Strategies and Methods</a>.',
    },
    defs: { f: ['Value of the derivative at a node', ''], fu: ['Value after a rise', ''], fd: ['Value after a fall', ''], p: ['Risk-neutral probability of a rise', ''], r: ['One plus the riskless rate per period', ''], u: ['Up factor', ''], d: ['Down factor', ''], del: ['Default rate', 'continuous'], pi: ['Risk premium', 'continuous'], V0: ['Price of the bond', ''], s: ['Volatility', ''], dt: ['Length of a period', 'in years'], D: ['Hedge ratio', 'number of shares'], iU: ['Upper rate', ''], iL: ['Lower rate', ''], Su: ['Share price after a rise', ''], Sd: ['Share price after a fall', ''], Vc: ['Value of the issuer’s call option', ''], Vn: ['Value without call right', ''], Vb: ['Value of the callable bond', ''] },
    symbols: [['f', 'f'], ['f_u', 'fu'], ['f_d', 'fd'], ['p', 'p'], ['r', 'r'], ['u', 'u'], ['d', 'd'], [T`\delta`, 'del'], [T`\pi`, 'pi'], ['V_0', 'V0'], [T`\sigma`, 's'], [T`\Delta t`, 'dt'], [T`\Delta`, 'D'], ['i_U', 'iU'], ['i_L', 'iL'], ['S_u', 'Su'], ['S_d', 'Sd'], ['V_{call}', 'Vc'], ['V_{noncallable}', 'Vn'], ['V_{callable}', 'Vb']],
    terms: [['CDS', 'Credit default swap: insurance against default.'], ['net present value', 'Present value of all cash flows less the price.'], ['implied', 'Derived from the market price by means of a model.'], ['convertible arbitrage', 'Long convertible bond, short the shares.'], ['credit spread', 'Yield above a riskless bond.'], ['yield curve', 'Interest rates by maturity.'], ['Black–Scholes', 'Formula for European options.']],
  });
})();
