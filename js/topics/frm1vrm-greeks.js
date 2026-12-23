/* FRM Part I · Valuation and Risk Models · Option Sensitivity Measures: The Greeks
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function G(S, K, r, s, t, c = 1, q = 0) { const v = s * Math.sqrt(t), a = (Math.log(S / K) + (r - q + s * s / 2) * t) / v, b = a - v, eq = Math.exp(-q * t), er = Math.exp(-r * t); return { v: c * (S * eq * N(c * a) - K * er * N(c * b)), d: c * eq * N(c * a), g: phi(a) * eq / (S * v), th: -S * phi(a) * s * eq / (2 * Math.sqrt(t)) - c * r * K * er * N(c * b) + c * q * S * eq * N(c * a), ve: S * Math.sqrt(t) * phi(a) * eq, rh: c * K * t * er * N(c * b), d1: a, d2: b }; }
  function vizStop(root) {
    const f = frame(root, 'Stop loss or delta hedge?', 'A bank has sold 100,000 calls (K = 50, 20 weeks, σ = 20%, r = 5%) for 300,000. One simulated path at a time.');
    let sd = 3; button(f, 'New path', () => { sd++; upd(); });
    const n = slider(f.ctr, { label: 'Rebalancings in total', min: 5, max: 200, step: 5, value: 20, format: n0 }, upd);
    const V = slider(f.ctr, { label: 'Actual volatility', min: 0.1, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const run = (seed, m) => { const T0 = 20 / 52, h = T0 / 200, R = rng(seed), P = [49]; for (let i = 0; i < 200; i++) P.push(P[i] * Math.exp((0.1 - V.value ** 2 / 2) * h + V.value * Math.sqrt(h) * normal(R))); let c1 = 0, d0 = 0, c2 = 0, x = false; const st = Math.max(1, Math.round(200 / m)); for (let i = 0; i <= 200; i += st) { const g = Math.exp(0.05 * h * st); if (i) { c1 *= g; c2 *= g; } const e = i + st > 200, dl = e ? (P[200] > 50 ? 1 : 0) : G(P[i], 50, 0.05, 0.2, T0 - i * h).d; c1 += (dl - d0) * P[i]; d0 = dl; const w = P[i] > 50; if (w !== x) { c2 += (w ? 1 : -1) * P[i]; x = w; } } const ITM = P[200] > 50, D = Math.exp(-0.05 * T0); return { P, a: (c1 - (ITM ? 50 : 0) - (ITM ? 0 : d0 * P[200])) * D * 1e5, b: (c2 - (x ? 50 : 0)) * D * 1e5 }; };
    function upd() {
      const r = run(sd * 7 + 1, n.value), Z = Array.from({ length: 250 }, (_, i) => run(1000 + i, n.value)), a = Z.map(z => z.a), b = Z.map(z => z.b);
      draw(f.plot, { height: 180, x: { domain: [0, 20], label: 'Week', format: n0 }, y: { domain: [Math.min(...r.P, 49) - 1, Math.max(...r.P, 51) + 1], label: 'Share price', format: n0 }, series: [{ type: 'hline', value: 50, color: C2 }, { type: 'line', data: r.P.map((p, i) => [i / 10, p]), color: C1, width: 2.4 }] });
      f.out.innerHTML = `<span>Cost on this path: delta hedge <b>${n0(r.a)}</b>, stop loss <b>${n0(r.b)}</b></span><span>250 paths, average ± standard deviation: delta <b>${n0(mean(a))} ± ${n0(sdev(a))}</b>, stop loss <b>${n0(mean(b))} ± ${n0(sdev(b))}</b></span>`;
      explain(f.calc, [
        ['Theoretical price of the options:', T`${F(G(49, 50, 0.05, 0.2, 20 / 52).v * 1e5, 0)}`],
        ['Stop loss: own the share exactly when it is above 50. This sounds free, but one always buys a little higher and sells a little lower, with each crossing.', null],
        ['The cost of delta hedging hardly fluctuates and approaches the theoretical price with more frequent adjustment, provided that actual volatility equals the 20% in the price. Whoever sold at 20% and experiences 30% loses.', null],
      ]);
    }
    upd();
  }

  function vizGr(root) {
    const f = frame(root, 'All Greeks', 'Option on a share, exercise price 50, r = 5%.');
    let k = 'Delta', call = true; ['Delta', 'Gamma', 'Vega', 'Theta', 'Rho'].forEach(n => button(f, n, () => { k = n; upd(); })); button(f, 'Call / put', () => { call = !call; upd(); });
    const S = slider(f.ctr, { label: 'Share price', min: 25, max: 80, step: 1, value: 49, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Weeks', min: 1, max: 104, step: 1, value: 20, format: n0 }, upd);
    const key = { Delta: 'd', Gamma: 'g', Vega: 've', Theta: 'th', Rho: 'rh' };
    function upd() {
      const T0 = t.value / 52, c = call ? 1 : -1, g = x => G(x, 50, 0.05, s.value, T0, c), X = linspace(25, 80, 110), Y = X.map(x => g(x)[key[k]]), R = g(S.value), hi = Math.max(...Y, 0), lo = Math.min(...Y, 0), m = (hi - lo) * 0.1 || 1;
      draw(f.plot, { height: 210, x: { domain: [25, 80], label: 'Share price', format: n0 }, y: { domain: [lo - m, hi + m], label: k, format: Math.max(hi, -lo) < 3 ? n2 : n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[S.value, R[key[k]]]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Price <b>${n3(R.v)}</b></span><span>Delta <b>${n3(R.d)}</b></span><span>Gamma <b>${n4(R.g)}</b></span><span>Vega <b>${n2(R.ve)}</b></span><span>Theta <b>${n2(R.th)}</b> a year</span><span>Rho <b>${n2(R.rh)}</b></span>`;
      const EX = { Delta: ['Change in price per unit of share price', call ? T`N(d_1) = N(${F(R.d1, 4)}) = ${F(R.d, 4)}` : T`N(d_1) - 1 = ${F(R.d, 4)}`], Gamma: ['Change of delta per unit of share price; the same for call and put', T`\frac{N'(d_1)}{S_0\sigma\sqrt T} = \frac{${F(phi(R.d1), 4)}}{${F(S.value, 0)}\cdot ${F(s.value, 2)}\sqrt{${F(T0, 4)}}} = ${F(R.g, 4)}`], Vega: ['Change if volatility rises by 1.00; per percentage point divide by 100', T`S_0\sqrt T\,N'(d_1) = ${F(R.ve, 2)} \Rightarrow ${F(R.ve / 100, 4)}\text{ per point}`], Theta: ['Loss of value over time; per calendar day divide by 365', T`${F(R.th, 2)}/365 = ${F(R.th / 365, 4)}`], Rho: ['Change if the interest rate rises by 1.00; per point divide by 100', T`${call ? '' : '-'}KTe^{-rT}N(${call ? '' : '-'}d_2) = ${F(R.rh, 2)}`] }[k];
      explain(f.calc, [[EX[0] + ':', EX[1]], [{ Delta: 'Close to expiration the curve becomes a step at the exercise price.', Gamma: 'Highest at the money shortly before expiration: there the hedge has to be adjusted most often.', Vega: 'Highest for long maturities at the money.', Theta: 'Most negative at the money shortly before expiration. Puts deep in the money may have a positive theta.', Rho: 'Only important for long maturities.' }[k], null]]);
    }
    upd();
  }

  function vizNeu(root) {
    const f = frame(root, 'Delta-, gamma- and vega-neutral', 'A portfolio with given Greeks is neutralised with two options and the share. Option 1: delta 0.6, gamma 0.05, vega 20. Option 2: delta 0.5, gamma 0.08, vega 12.');
    const d = slider(f.ctr, { label: 'Delta of the portfolio', min: -5000, max: 5000, step: 100, value: 0, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Gamma of the portfolio', min: -500, max: 500, step: 10, value: -400, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Vega of the portfolio', min: -100000, max: 100000, step: 1000, value: -80000, format: n0 }, upd);
    function upd() {
      const D = 0.05 * 12 - 0.08 * 20, a = (-g.value * 12 + v.value * 0.08) / D, b = (-0.05 * v.value + 20 * g.value) / D, sh = -(d.value + 0.6 * a + 0.5 * b), ga = -g.value / 0.08;
      f.plot.innerHTML = table(['', 'Quantity', 'Delta', 'Gamma', 'Vega'], [['Portfolio', '1', s0(d.value), s0(g.value), s0(v.value)], ['Option 1', s0(a), s0(0.6 * a), s0(0.05 * a), s0(20 * a)], ['Option 2', s0(b), s0(0.5 * b), s0(0.08 * b), s0(12 * b)], ['Shares', s0(sh), s0(sh), '0', '0'], ['Sum', '', '0', '0', '0']], [4]);
      f.out.innerHTML = `<span>Only gamma with option 2: <b>${s0(ga)}</b> options and <b>${s0(-(d.value + 0.5 * ga))}</b> shares; vega would then be <b>${s0(v.value + 12 * ga)}</b></span>`;
      explain(f.calc, [
        ['Two equations:', T`0.05\,w_1 + 0.08\,w_2 = ${F(-g.value, 0)},\quad 20\,w_1 + 12\,w_2 = ${F(-v.value, 0)}`],
        ['Solution:', T`w_1 = ${F(a, 0)},\quad w_2 = ${F(b, 0)}`],
        ['At the end shares, since they only have delta:', T`-(${F(d.value, 0)} + 0.6\cdot ${FP(a, 0)} + 0.5\cdot ${FP(b, 0)}) = ${F(sh, 0)}`],
        ['Shares can never change gamma or vega. The options need not be the first ones traded: first gamma and vega, delta last.', null],
      ]);
    }
    upd();
  }

  function vizTg(root) {
    const f = frame(root, 'Delta-neutral: theta against gamma', 'Straddle at 50 (one call, one put; 13 weeks, σ = 25%, r = 0), delta-hedged. Result after some days.');
    let long = true; button(f, 'Bought', () => { long = true; upd(); }); button(f, 'Sold', () => { long = false; upd(); });
    const x = slider(f.ctr, { label: 'Movement of the share price', min: -10, max: 10, step: 0.5, value: 3, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Days passed', min: 0, max: 30, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const q = long ? 1 : -1, A = u => [G(u, 50, 0, 0.25, 0.25), G(u, 50, 0, 0.25, 0.25, -1)], a = A(50), de = a[0].d + a[1].d, ga = a[0].g + a[1].g, th = a[0].th + a[1].th, T1 = 0.25 - t.value / 365, g = u => q * (G(50 + u, 50, 0, 0.25, T1).v + G(50 + u, 50, 0, 0.25, T1, -1).v - a[0].v - a[1].v - de * u), X = linspace(-10, 10, 80), Y = X.map(g), M = Math.max(...Y.map(Math.abs), 1), be = Math.sqrt(-2 * th * t.value / 365 / ga);
      draw(f.plot, { height: 200, x: { domain: [-10, 10], label: 'Change of the share price', format: n0 }, y: { domain: [-M * 1.1, M * 1.1], label: 'Result', format: n1 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((u, i) => [u, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[x.value, g(x.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Result: <b>${s2(g(x.value))}</b></span><span>Break-even movement: <b>±${n2(be)}</b></span>`;
      explain(f.calc, [
        ['Approximation for a delta-neutral position:', T`\Delta\Pi \approx \Theta\,\Delta t + \tfrac12\Gamma(\Delta S)^2 = ${FP(q * th, 2)}\cdot\tfrac{${F(t.value, 0)}}{365} + \tfrac12\cdot ${FP(q * ga, 4)}\cdot ${FP(x.value, 1)}^2 = ${F(q * (th * t.value / 365 + ga / 2 * x.value ** 2), 2)}`],
        ['Relationship in the Black–Scholes–Merton model:', T`\Theta + rS\Delta + \tfrac12\sigma^2S^2\Gamma = r\Pi`],
        [long ? 'Positive gamma costs time value: one gains from movement and pays with every calm day.' : 'Negative gamma earns time value: many small gains, and with a large movement a big loss.', null],
      ]);
    }
    upd();
  }

  function vizIns(root) {
    const f = frame(root, 'Portfolio insurance: creating a put yourself', 'Fund of 100 million, floor 95 after one year, r = 4%, σ = 18%. Shares are sold as they fall.');
    const x = slider(f.ctr, { label: 'Value of the index (start 100)', min: 70, max: 130, step: 1, value: 92, format: n0 }, upd);
    const j = slider(f.ctr, { label: 'Sudden crash without the chance to trade', min: 0, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const t = 0.75, P0 = G(x.value, 95, 0.04, 0.18, t, -1), sh = 1 + P0.d, X = linspace(70, 130, 60), y = x.value * (1 - j.value), W = x.value + P0.v, after = W - sh * x.value * j.value, real = y + G(y, 95, 0.04, 0.18, t, -1).v;
      draw(f.plot, { height: 190, x: { domain: [70, 130], label: 'Index', format: n0 }, y: { domain: [0, 1.05], label: 'Share of the index still held', format: p0 }, series: [{ type: 'line', data: X.map(u => [u, 1 + G(u, 95, 0.04, 0.18, t, -1).d]), color: C1, width: 3 }, { type: 'points', data: [[x.value, sh]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Shares held: <b>${p0(sh)}</b>, already sold <b>${p0(1 - sh)}</b></span><span>After a crash of ${p0(j.value)}: synthetic <b>${n1(after)}</b>, with a real put <b>${n1(real)}</b></span>`;
      explain(f.calc, [
        ['Delta of the put, three quarters of a year remaining:', T`N(d_1) - 1 = ${F(P0.d, 3)}`],
        ['So one sells this share and invests in riskless bonds. Falling: sell more, rising: buy back, i.e. always in the unfavourable direction. These costs are the price of the put.', null],
        ['In a sudden crash one cannot trade: the synthetic put fails exactly when it is needed. In October 1987 the sales of the insurers themselves deepened the fall.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1vrm/greeks', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 16',
    title: 'Option Sensitivity Measures: The Greeks',
    lead: 'Whoever sells an option holds a risk that changes its form every day. The Greek letters are the instruments in the cockpit: delta shows direction, gamma how fast it turns, vega the danger from volatility, theta the income from passing time. This chapter shows how a trader flies with them.',
    tex: T`\Delta\Pi \approx \htmlClass{c-beta}{\Theta}\,\Delta t + \tfrac12\,\htmlClass{c-prem}{\Gamma}\,(\Delta S)^2\quad(\text{delta-neutral})`,
    legend: [['c-beta', 'theta: time'], ['c-prem', 'gamma: movement']],
    story: [
      ['gk-del', '<path d="M12 54 H46 C62 54 60 12 78 12 H108" fill="none" stroke="currentColor" stroke-width="5"/><path d="M44 46 L78 20" stroke="var(--hero-accent)" stroke-width="5"/>', 'Delta', 'Direction and hedge'],
      ['gk-gam', '<path d="M10 54 C40 54 44 10 60 10 C76 10 80 54 110 54" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 54 C34 54 40 28 60 28 C80 28 86 54 110 54" fill="none" stroke="currentColor" stroke-width="4"/>', 'Gamma and vega', 'What shares cannot hedge'],
      ['gk-the', '<circle cx="40" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><path d="M40 18 V32 L50 38" stroke="currentColor" stroke-width="4" fill="none"/><path d="M74 14 C80 36 92 48 110 52" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Theta and rho', 'Time and interest'],
      ['gk-ins', '<path d="M12 12 L40 36 H64 L108 8" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 42 H108" stroke="var(--hero-accent)" stroke-width="6"/>', 'Portfolio insurance', 'A home-made put'],
    ],
    secs: [
      ['gk-theory', '0. Theory', 'Instruments in the cockpit', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Naked position</b><p>Option sold without hedge.</p></div>
<div><b>Covered position</b><p>Share held against the sold call.</p></div>
<div><b>Delta Δ</b><p>Sensitivity to the share price.</p></div>
<div><b>Gamma Γ</b><p>Sensitivity of delta.</p></div>
<div><b>Vega 𝒱</b><p>Sensitivity to volatility.</p></div>
<div><b>Theta Θ</b><p>Change through the passing of time.</p></div>
<div><b>Rho</b><p>Sensitivity to the interest rate.</p></div>
<div><b>Rebalancing</b><p>Regular adjustment of the hedge.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Hayne Leland and Mark Rubinstein founded a company in 1980 that sold portfolio insurance: options created through trading. By 1987 more than 60 billion dollars were “insured” in this way. On 19 October 1987 the programs all wanted to sell at once; the Dow Jones lost 22.6% in one day. Vega, by the way, is not a Greek letter: traders needed a name with V. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: sensitivities add up</h3>
<p>The Greeks of a portfolio are the sums of the Greeks of its positions. A trader therefore does not hedge a thousand options individually but the sum: once a day delta with shares, and gamma and vega when they become too large.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Small movements.</b> Greeks describe the immediate surroundings of the current price; a crash lies outside.</p>
<p><b>2. Constant volatility.</b> Strictly speaking vega contradicts the model in which it is calculated, but it works well.</p>
<p><b>3. Costs of trading are small.</b> For large portfolios yes; a single option is expensive to hedge.</p>
</div>`],
      ['gk-del', '1. Delta', 'Direction and hedge', T`
<table class="t"><thead><tr><th>Strategy after selling a call</th><th>Risk</th></tr></thead><tbody>
<tr><td>Naked</td><td>share price rises strongly: unlimited loss</td></tr>
<tr><td>Covered</td><td>share price falls strongly: loss on the shares</td></tr>
<tr><td>Stop loss</td><td>buys above K, sells below: costs with each crossing, unpredictable result</td></tr>
<tr><td>Delta hedge</td><td>costs almost predictable; remains: gamma, volatility</td></tr>
</tbody></table>
<viz vizStop>
<div class="fgrid"><div class="fcard"><span class="flabel">Call</span>$$\Delta = e^{-qT}N(d_1)$$</div><div class="fcard"><span class="flabel">Put</span>$$\Delta = e^{-qT}[N(d_1) - 1]$$</div><div class="fcard"><span class="flabel">Portfolio</span>$$\Delta_P = \sum_i w_i\Delta_i$$</div></div>
<viz vizGr>`],
      ['gk-gam', '2. Gamma and vega', 'What shares cannot hedge', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Gamma</span>$$\Gamma = \frac{N'(d_1)\,e^{-qT}}{S_0\sigma\sqrt T}$$</div><div class="fcard"><span class="flabel">Vega</span>$$\mathcal V = S_0\sqrt T\,N'(d_1)\,e^{-qT}$$</div></div>
<viz vizNeu>
<p>Order in practice: delta daily to zero; gamma and vega are watched and reduced when limits are reached or favourable prices occur. Small gamma means that the hedge rarely needs to be adjusted.</p>`],
      ['gk-the', '3. Theta and rho', 'Time and interest', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Theta of a call (no dividends)</span>$$\Theta = -\frac{S_0N'(d_1)\sigma}{2\sqrt T} - rKe^{-rT}N(d_2)$$</div><div class="fcard"><span class="flabel">Rho of a call</span>$$\text{rho} = KTe^{-rT}N(d_2)$$</div><div class="fcard"><span class="flabel">Relationship</span>$$\Theta + rS\Delta + \tfrac12\sigma^2S^2\Gamma = r\Pi$$</div></div>
<viz vizTg>
<p>Theta is not a risk to be hedged: time passes for certain. For delta-neutral portfolios it is a substitute for gamma, with the opposite sign.</p>`],
      ['gk-ins', '4. Portfolio insurance', 'A home-made put', T`
<viz vizIns>
<table class="t"><thead><tr><th></th><th>Bought put</th><th>Synthetic put</th></tr></thead><tbody>
<tr><td>Cost</td><td>known in advance</td><td>depends on realised volatility</td></tr>
<tr><td>Crash</td><td>protects</td><td>fails</td></tr>
<tr><td>Size</td><td>limited by the options market</td><td>futures are more liquid</td></tr>
<tr><td>Effect on the market</td><td>none directly</td><td>selling into a fall reinforces it</td></tr>
</tbody></table>
<p>It is the reverse of delta hedging by a bank: the fund wants to create the option position, the bank to remove it. CFA view: <a href="#/cfa2der/claims">Contingent claims</a> and <a href="#/cfa3der/options">Options strategies</a>.</p>`],
      ['gk-prac', 'In practice', 'A day of an options trader', T`
<ol class="steps">
<li><b>Before the opening</b><span class="who">trader</span><p>Greeks per underlying, with the prices of last night.</p></li>
<li><b>Read the profile</b><span class="who">trader</span><p>Gamma −12,000 at the money, expiration in four days: dangerous.</p></li>
<li><b>Hedge delta</b><span class="who">trader</span><p>At fixed thresholds instead of fixed times.</p></li>
<li><b>Customer orders</b><span class="who">trader</span><p>Quote so that one’s own gamma improves.</p></li>
<li><b>Reduce gamma</b><span class="who">trader</span><p>Buy short options; pays theta.</p></li>
<li><b>Look at vega</b><span class="who">trader</span><p>By maturity, because one-month and two-year volatility do not move alike.</p></li>
<li><b>Scenario grid</b><span class="who">risk control</span><p>Price ±20%, volatility ±10 points: where is the greatest loss?</p></li>
<li><b>Explain the result</b><span class="who">product control</span><p>Delta, gamma, vega, theta, rest.</p></li>
</ol>`],
    ],
    viz: { vizStop, vizGr, vizNeu, vizTg, vizIns },
    qa: [
      ['Describe naked and covered positions and the stop loss strategy with their weaknesses.', 'With a naked sold call one loses without limit if the price rises; with a covered one the shares lose if it falls. Under the stop loss strategy one holds the share only while it is above the exercise price. In practice one buys at slightly higher and sells at slightly lower prices than K, and with frequent crossings the costs mount up. The result is unpredictable, and the option price would seem to be zero, which cannot be correct.', ['unlimited / fall', 'above K own, below not', 'costs of crossings']],
      ['Explain delta hedging and its dynamic nature.', 'One holds delta shares for each option sold, so that small price movements have no effect. Since delta changes with price and time, the hedge must be adjusted continually: after rises one buys, after falls one sells. The present value of these losses corresponds to the option price if volatility is as expected. More frequent adjustment makes the result more certain but costs more.', ['delta shares', 'buy high, sell low', 'cost ≈ option price']],
      ['How is a portfolio made delta-, gamma- and vega-neutral?', 'Shares have neither gamma nor vega. To eliminate one of them one needs one traded option, for both two different options. One solves equations for the quantities such that gamma and vega add up to zero, calculates the new delta including these options, and brings it to zero with shares. Neutrality only lasts until price, time or volatility change.', ['options for Γ and 𝒱', 'equations', 'delta last with shares']],
      ['Describe the relationship between theta, gamma and delta.', 'From the Black–Scholes–Merton equation follows Θ + rSΔ + ½σ²S²Γ = rΠ. For a delta-neutral portfolio theta and gamma therefore usually have opposite signs: whoever has positive gamma gains from large movements and loses time value every day; whoever has sold options earns theta and suffers from large movements.', ['equation', 'opposite signs', 'movement versus calm']],
      ['What is portfolio insurance, and how does it compare with delta hedging?', 'An investor creates a put on the portfolio synthetically by selling a share of it corresponding to the delta of the put, or index futures, and adjusting this: selling when prices fall, buying when they rise. Delta hedging neutralises an option position, portfolio insurance creates one. It fails when prices jump or many use it at once, as in October 1987.', ['synthetic put', 'sells into a falling market', '1987']],
    ],
    probs: [
      ['Greeks (4 points)', 'S = 49, K = 50, r = 5%, σ = 20%, T = 0.3846. d₁ = 0.0542, N′(d₁) = 0.3984. Delta of the call and the put, gamma, vega per point?', [
        ['Delta', T`$$N(0.0542) = 0.522;\quad -0.478$$`],
        ['Gamma', T`$$\frac{0.3984}{49\cdot 0.2\cdot 0.6202} = 0.0655$$`],
        ['Vega', T`$$49\cdot 0.6202\cdot 0.3984/100 = 0.121$$`]]],
      ['Delta hedge (2 points)', 'A bank has sold 100,000 of these calls. Hedge? If the price rises to 50, delta becomes 0.587: adjustment?', [
        ['Hedge', 'Buy 52,200 shares.'],
        ['Adjustment', T`$$6{,}500\ \text{more}$$`]]],
      ['Neutrality (4 points)', 'Portfolio: delta 0, gamma −400, vega −80,000. Option 1: 0.6 / 0.05 / 20; option 2: 0.5 / 0.08 / 12. Quantities?', [
        ['Equations', T`$$0.05w_1 + 0.08w_2 = 400;\quad 20w_1 + 12w_2 = 80{,}000$$`],
        ['Solution', T`$$w_1 = 1{,}600;\quad w_2 = 4{,}000$$`],
        ['Shares', T`$$-(960 + 2{,}000) = -2{,}960$$`]]],
      ['Gamma and theta (3 points)', 'Delta-neutral portfolio with gamma −10,000 and theta +2,500 a day. Result of a day with a price change of 0.40? Of 1.20? Break-even?', [
        ['0.40', T`$$2500 - \tfrac12\cdot 10{,}000\cdot 0.16 = 1{,}700$$`],
        ['1.20', T`$$2500 - 7{,}200 = -4{,}700$$`],
        ['Break-even', T`$$\sqrt{5000/10{,}000} = 0.707$$`]]],
      ['Portfolio insurance (2 points)', 'Fund of 100 million wants the protection of a put with delta −0.38. What must be sold? If the index falls by 5%, delta becomes −0.52: what then?', [
        ['At first', T`$$38\ \text{million}$$`],
        ['Then', 'Sell a further 14 percentage points of the shares originally held.']]],
    ],
    mcq: [
      ['Delta of a European call is 0.60. If the share rises by 0.50, the call rises by about:', ['0.30', '0.60', '0.50', '0.83'], 0, '0.60 · 0.50. With positive gamma slightly more.'],
      ['Which instrument cannot change the gamma of a portfolio?', ['the underlying share', 'a call', 'a put', 'a straddle'], 0, 'Its delta is always one, so its gamma is zero. The same applies to forwards.'],
      ['Gamma is highest for options that are:', ['at the money shortly before expiration', 'deep in the money', 'deep out of the money', 'long-dated'], 0, 'There a small movement decides whether the option is exercised; delta jumps from almost 0 to almost 1.'],
      ['A delta-neutral portfolio with a strongly positive theta typically has:', ['negative gamma', 'positive gamma', 'zero gamma', 'positive vega'], 0, 'Income from passing time is the pay for the danger of large movements.'],
      ['When hedging sold calls, a price rise means that one:', ['buys more shares', 'sells shares', 'does nothing', 'buys puts'], 0, 'Delta rises. One buys after rises and sells after falls: this is the cost of the hedge.'],
      ['The main disadvantage of the stop loss strategy is:', ['costs of repeated crossings of the exercise price', 'high margin', 'that it needs no shares', 'that it requires a model'], 0, 'One always buys slightly higher than one sells. With continuous movement, the number of crossings becomes unlimited.'],
      ['Portfolio with gamma −600. A traded option has gamma 1.5 and delta 0.6. To become gamma-neutral one buys:', ['400 options and then sells 240 shares', '400 options only', '900 options', '240 options'], 0, '600 / 1.5 = 400. These add delta of 240, which is removed with shares.'],
      ['Vega of a portfolio is the sensitivity to:', ['volatility', 'the interest rate', 'time', 'the dividend'], 0, 'Interest belongs to rho, time to theta.'],
      ['The delta of a European put equals (no dividends):', ['delta of the call minus 1', 'delta of the call plus 1', 'minus the delta of the call', '1 minus delta of the call'], 0, 'This follows from put–call parity: p = c − S + PV(K).'],
      ['Synthetic portfolio insurance failed in October 1987 because:', ['prices fell too fast to adjust positions', 'interest rates were too high', 'puts were prohibited', 'volatility was too low'], 0, 'The model assumes continuous trading. In addition, the insurers’ own sales intensified the fall.'],
      ['Theta of a bought option is usually negative because:', ['time value declines', 'the interest rate falls', 'delta falls', 'the share pays no dividend'], 0, 'With each day less time remains for a favourable movement. European puts deep in the money are an exception.'],
      ['Realised volatility turns out higher than that at which a hedged option was sold. The seller:', ['loses money', 'earns money', 'has no effect', 'receives margin'], 0, 'Adjustments cost more than the premium brought in. In essence a delta-hedged seller has sold volatility.'],
    ],
    sum: {
      formulas: [['delta', T`$e^{-qT}N(d_1)$`, 'put: −1 more'], ['gamma', T`$\tfrac{N'(d_1)}{S_0\sigma\sqrt T}$`, 'call = put'], ['vega', T`$S_0\sqrt T\,N'(d_1)$`, 'per 1.00 of σ'], ['relation', T`$\Theta+rS\Delta+\tfrac12\sigma^2S^2\Gamma=r\Pi$`, '']],
      mistakes: [['Delta-neutral = riskless.', 'Gamma and vega remain.'], ['Hedging gamma with shares.', 'Only with options.'], ['Delta first, then gamma.', 'Delta last.'], ['Theta must be hedged.', 'Time is no risk.']],
      terms: [['rebalancing', 'adjusting the hedge'], ['gamma scalping', 'earning from hedging a long gamma position'], ['naked', 'without hedge'], ['synthetic put', 'put created by trading'], ['scenario grid', 'table of profits for price and volatility']],
      goals: [['Naked, covered, stop loss, delta hedge', '<a href="#gk-del">Part 1</a>, T1, T2, P2'], ['Gamma, vega, neutrality, portfolio Greeks', '<a href="#gk-gam">Part 2</a>, T3, P1, P3'], ['Theta, rho, relationships', '<a href="#gk-the">Part 3</a>, T4, P4'], ['Portfolio insurance', '<a href="#gk-ins">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/bsm">The Black–Scholes–Merton Model</a>. Next: <a href="#/frm2mr/estimating">Estimating Market Risk Measures</a>.',
    },
    defs: { Pi: ['Value of the portfolio', ''], Th: ['Theta', ''], Ga: ['Gamma', ''], De: ['Delta', ''], Ve: ['Vega', ''], S: ['Share price', ''], N: ['Standard normal distribution function', ''], Np: ['Density of the standard normal distribution', ''], s: ['Volatility', ''], r: ['Riskless rate', ''], q: ['Dividend yield', ''], T: ['Time to expiration', ''], K: ['Exercise price', ''], w: ['Number of options', ''] },
    symbols: [[T`\Pi`, 'Pi'], [T`\Theta`, 'Th'], [T`\Gamma`, 'Ga'], ['S_0', 'S'], [T`\sigma`, 's'], ['r', 'r'], ['q', 'q'], ['K', 'K'], [T`\mathcal V`, 'Ve']],
    terms: [['time value', 'Option price minus intrinsic value.'], ['at the money', 'Share price equal to the exercise price.'], ['Dow Jones', 'US share index of 30 large companies.']],
  });
})();
