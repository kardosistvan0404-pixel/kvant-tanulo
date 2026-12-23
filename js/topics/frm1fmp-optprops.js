/* FRM Part I · Financial Markets and Products · Properties of Options
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const bs = (S, K, r, s, t, c = 1, q = 0) => { if (t <= 0 || s <= 0) return Math.max(0, c * (S * Math.exp(-q * t) - K * Math.exp(-r * t))); const a = (Math.log(S / K) + (r - q + s * s / 2) * t) / (s * Math.sqrt(t)), b = a - s * Math.sqrt(t); return c * (S * Math.exp(-q * t) * normCdf(c * a) - K * Math.exp(-r * t) * normCdf(c * b)); };
  function vizFac(root) {
    const f = frame(root, 'Six factors and the price', 'European options, exercise price 50. Change one factor and watch both prices.');
    const S = slider(f.ctr, { label: 'Share price', min: 25, max: 75, step: 1, value: 50, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Months', min: 1, max: 36, step: 1, value: 6, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.05, max: 0.8, step: 0.01, value: 0.3, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.12, step: 0.005, value: 0.04, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Dividend yield', min: 0, max: 0.1, step: 0.005, value: 0, format: p1 }, upd);
    function upd() {
      const T0 = t.value / 12, g = (x, c) => bs(x, 50, r.value, s.value, T0, c, q.value), X = linspace(25, 75, 60), c0 = bs(50, 50, 0.04, 0.3, 0.5), p0x = bs(50, 50, 0.04, 0.3, 0.5, -1), c = g(S.value, 1), p = g(S.value, -1);
      draw(f.plot, { height: 220, x: { domain: [25, 75], label: 'Share price', format: n0 }, y: { domain: [0, 35], label: 'Option price', format: n0 }, legend: [{ label: 'call', color: C1 }, { label: 'put', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, g(x, 1)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, g(x, -1)]), color: C2, width: 3 }, { type: 'points', data: [[S.value, c]], color: C1, r: 6 }, { type: 'points', data: [[S.value, p]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Call: <b>${n2(c)}</b> (${s2(c - c0)} against the start)</span><span>Put: <b>${n2(p)}</b> (${s2(p - p0x)})</span>`;
      explain(f.calc, [
        ['Higher share price: call +, put −. Higher volatility: both +, because only the good side of the fluctuation counts.', null],
        ['Higher interest rates: call +, put −, because the exercise price is paid (received) later. Dividends: call −, put +, because the share price falls by them.', null],
        ['More time: always good for American options; European ones may lose, for example a put deep in the money. (Prices with Black–Scholes–Merton, which follows in <a href="#/frm1vrm/bsm">Valuation and Risk Models</a>.)', null],
      ]);
    }
    upd();
  }

  function vizBound(root) {
    const f = frame(root, 'Bounds that no option may cross', 'Exercise price 50, one year, no dividends.');
    let call = true; button(f, 'Call', () => { call = true; upd(); }); button(f, 'Put', () => { call = false; upd(); });
    const r = slider(f.ctr, { label: 'Interest rate (continuous)', min: 0, max: 0.12, step: 0.01, value: 0.06, format: p0 }, upd);
    const S = slider(f.ctr, { label: 'Share price', min: 10, max: 90, step: 1, value: 60, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Market price of the European option', min: 0, max: 60, step: 0.5, value: 11, format: n1 }, upd);
    function upd() {
      const D = 50 * Math.exp(-r.value), lo = x => Math.max(0, call ? x - D : D - x), hi = x => call ? x : D, X = linspace(10, 90, 60), L = lo(S.value), H = hi(S.value);
      draw(f.plot, { height: 220, x: { domain: [10, 90], label: 'Share price', format: n0 }, y: { domain: [0, 90], label: 'Option price', format: n0 }, legend: [{ label: 'upper bound', color: C2 }, { label: 'lower bound', color: C1 }], series: [band(X, lo, hi, C1), { type: 'line', data: X.map(x => [x, hi(x)]), color: C2, width: 2.4 }, { type: 'line', data: X.map(x => [x, lo(x)]), color: C1, width: 2.4 }, { type: 'points', data: [[S.value, m.value]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Bounds: <b>${n2(L)}</b> to <b>${n2(H)}</b></span><span><b>${m.value < L - 0.005 ? `Too cheap: riskless profit of at least ${n2((L - m.value) * Math.exp(r.value))} in a year` : m.value > H + 0.005 ? 'Too dear: sell the option' : 'Permitted'}</b></span>`;
      explain(f.calc, [
        ['Lower bound:', call ? T`\max(S - Ke^{-rT},0) = \max(${F(S.value, 0)} - ${F(D, 2)},\ 0) = ${F(L, 2)}` : T`\max(Ke^{-rT} - S,0) = \max(${F(D, 2)} - ${F(S.value, 0)},\ 0) = ${F(L, 2)}`],
        call ? ['Below that: buy the call, sell the share short, invest the proceeds. At expiration one needs at most 50 for the share.', null] : ['Below that: borrow, buy put and share. At expiration one receives at least 50.', null],
      ]);
    }
    upd();
  }

  function vizPcp(root) {
    const f = frame(root, 'Put–call parity as a balance', 'Exercise price 40, six months, no dividends.');
    const S = slider(f.ctr, { label: 'Share price', min: 25, max: 55, step: 1, value: 41, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate (continuous)', min: 0, max: 0.12, step: 0.01, value: 0.04, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Call price', min: 0.5, max: 18, step: 0.1, value: 4.5, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Put price', min: 0.5, max: 16, step: 0.1, value: 2, format: n1 }, upd);
    function upd() {
      const D = 40 * Math.exp(-r.value / 2), A = c.value + D, B = p.value + S.value, d = A - B, k = 100 / 80;
      f.plot.innerHTML = bars([{ label: 'Call + present value of 40', w: A * k, color: C1, text: n2(A) }, { label: 'Put + share', w: B * k, color: C2, text: n2(B) }]);
      f.out.innerHTML = `<span>Difference: <b>${s2(d)}</b></span><span>${Math.abs(d) < 0.05 ? '<b>In balance</b>' : d > 0 ? '<b>Sell call, buy put and share</b>' : '<b>Buy call, sell put, sell share short, invest</b>'}</span><span>Put price suitable for the call: <b>${n2(c.value + D - S.value)}</b></span>`;
      explain(f.calc, [
        ['Left:', T`c + Ke^{-rT} = ${F(c.value, 1)} + ${F(D, 2)} = ${F(A, 2)}`],
        ['Right:', T`p + S = ${F(p.value, 1)} + ${F(S.value, 0)} = ${F(B, 2)}`],
        ['Both portfolios are worth the larger of share price and 40 at expiration. Whoever sells the dear one and buys the cheap one keeps the difference.', null],
      ]);
    }
    upd();
  }

  function vizEarly(root) {
    const f = frame(root, 'Exercising early: call and put', 'Exercise price 100, one year remaining, volatility 25%.');
    let call = false; button(f, 'Put', () => { call = false; upd(); }); button(f, 'Call', () => { call = true; upd(); });
    const S = slider(f.ctr, { label: 'Share price', min: 40, max: 160, step: 1, value: 65, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Dividend yield', min: 0, max: 0.12, step: 0.005, value: 0, format: p1 }, upd);
    function upd() {
      const c = call ? 1 : -1, iv = x => Math.max(0, c * (x - 100)), eu = x => bs(x, 100, r.value, 0.25, 1, c, q.value), X = linspace(40, 160, 70), a = iv(S.value), b = eu(S.value);
      draw(f.plot, { height: 220, x: { domain: [40, 160], label: 'Share price', format: n0 }, y: { domain: [0, 65], label: 'Value', format: n0 }, legend: [{ label: 'European value (waiting)', color: C1 }, { label: 'exercise now', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, eu(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, iv(x)]), color: C2, width: 2.4 }, { type: 'points', data: [[S.value, b]], color: C1, r: 6 }, { type: 'points', data: [[S.value, a]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Exercise now: <b>${n2(a)}</b></span><span>Hold to the end: <b>${n2(b)}</b></span><span><b>${a > b ? 'The right to exercise early is worth something here' : 'Holding is better than exercising now'}</b></span>`;
      explain(f.calc, [
        call ? ['Call without dividends: always', T`c \ge S - Ke^{-rT} > S - K`] : ['Put: money now instead of later. Interest for a year on 100:', T`100\,(1 - e^{-${F(r.value, 3)}}) = ${F(100 * (1 - Math.exp(-r.value)), 2)}`],
        [call ? 'With dividends early exercise may be worthwhile, but only immediately before the ex-dividend day.' : 'If the share is almost worthless, there is hardly anything left to gain by waiting, but interest to be lost.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'What happens to the price?', 'All other factors remain the same.', [
    ['Call; the share price rises.', 0, 'Part 1', ''], ['Put; the interest rate rises.', 1, 'Part 1', 'The exercise price received later is worth less today.'], ['Put; volatility rises.', 0, 'Part 1', ''], ['Call; an unexpectedly high dividend is announced.', 1, 'Part 1', ''], ['European put deep in the money; maturity is extended.', 2, 'Part 1', 'More uncertainty helps, but the money comes later.'], ['American call; maturity is extended.', 0, 'Part 1', 'It contains all possibilities of the shorter one.'],
  ], ['Rises', 'Falls', 'Not certain']);

  KT.chapter({
    id: 'frm1fmp/optprops', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 13',
    title: 'Properties of Options',
    lead: 'How much may be said about option prices without any model of share prices? Surprisingly much: limits that cannot be crossed, an equation linking call and put, and the certainty that a call without dividends should never be exercised early. All that is needed is the absence of arbitrage.',
    tex: T`\htmlClass{c-beta}{c} + Ke^{-rT} = \htmlClass{c-prem}{p} + S_0`,
    legend: [['c-beta', 'European call'], ['c-prem', 'European put']],
    story: [
      ['op-fac', '<circle cx="60" cy="32" r="12" fill="var(--hero-accent)"/><path d="M60 6 V16 M60 48 V58 M20 14 L44 24 M20 50 L44 40 M100 14 L76 24 M100 50 L76 40" stroke="currentColor" stroke-width="5"/>', 'Price drivers', 'Six levers'],
      ['op-bound', '<path d="M12 54 L108 6" stroke="currentColor" stroke-width="4"/><path d="M12 54 H50 L108 22" stroke="currentColor" stroke-width="4" fill="none"/><path d="M12 53 C50 50 76 34 108 14" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Bounds', 'Between floor and ceiling'],
      ['op-pcp', '<path d="M60 10 V54 M36 54 H84 M20 18 H100" stroke="currentColor" stroke-width="5"/><path d="M10 34 A10 10 0 0 0 30 34 Z" fill="currentColor"/><path d="M90 34 A10 10 0 0 0 110 34 Z" fill="var(--hero-accent)"/>', 'Put–call parity', 'Two portfolios, one value'],
      ['op-early', '<circle cx="42" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><path d="M42 18 V32 L52 38" stroke="currentColor" stroke-width="4" fill="none"/><path d="M76 32 H106 M96 22 L107 32 L96 42" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Early exercise', 'Now or later?'],
    ],
    secs: [
      ['op-theory', '0. Theory', 'What can be proved without a model', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>c, p</b><p>Prices of European call and put.</p></div>
<div><b>C, P</b><p>Prices of American call and put.</p></div>
<div><b>Present value of K</b><p>Amount that grows to the exercise price.</p></div>
<div><b>Lower bound</b><p>Below it riskless profit would be possible.</p></div>
<div><b>Protective put</b><p>Share plus put.</p></div>
<div><b>Fiduciary call</b><p>Call plus present value of K.</p></div>
<div><b>Synthetic position</b><p>Same payoff from other instruments.</p></div>
<div><b>Early exercise premium</b><p>Additional value of the American option.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Russell Sage used put–call parity in New York in the 1870s to grant loans disguised as option trades and so to evade the ban on high interest rates. Hans Stoll described the relationship scientifically in 1969. Robert Merton compiled everything that follows from “more is better than less” in 1973: the bounds in this chapter. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: compare two portfolios</h3>
<p>All proofs follow the same pattern. One builds two portfolios and looks at their values at expiration in every case. If one is never worth less than the other, it must not cost less today. If they are always equal, they must cost the same.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. No transaction costs, equal rates for borrowing and lending.</b> In practice, the equation becomes a narrow band.</p>
<p><b>2. Short selling is possible.</b> If a share cannot be borrowed, puts may appear too dear for a long time.</p>
<p><b>3. Dividends are known,</b> at least during the life of the option.</p>
<p><b>4. Parity applies to European options.</b> For American ones there is only an inequality.</p>
</div>`],
      ['op-fac', '1. Price drivers', 'Six levers', T`
<table class="t"><thead><tr><th>Factor rises</th><th>European call</th><th>European put</th><th>American call</th><th>American put</th></tr></thead><tbody>
<tr><td>Share price</td><td>+</td><td>−</td><td>+</td><td>−</td></tr>
<tr><td>Exercise price</td><td>−</td><td>+</td><td>−</td><td>+</td></tr>
<tr><td>Time to expiration</td><td>? (+ without dividends)</td><td>?</td><td>+</td><td>+</td></tr>
<tr><td>Volatility</td><td>+</td><td>+</td><td>+</td><td>+</td></tr>
<tr><td>Risk-free rate</td><td>+</td><td>−</td><td>+</td><td>−</td></tr>
<tr><td>Dividends</td><td>−</td><td>+</td><td>−</td><td>+</td></tr>
</tbody></table>
<viz vizFac>
<viz vizCase>`],
      ['op-bound', '2. Bounds', 'Between floor and ceiling', T`
<table class="t"><thead><tr><th>Option (no dividends)</th><th>Lower bound</th><th>Upper bound</th></tr></thead><tbody>
<tr><td>European call</td><td>$\max(S_0-Ke^{-rT},0)$</td><td>$S_0$</td></tr>
<tr><td>American call</td><td>$\max(S_0-Ke^{-rT},0)$</td><td>$S_0$</td></tr>
<tr><td>European put</td><td>$\max(Ke^{-rT}-S_0,0)$</td><td>$Ke^{-rT}$</td></tr>
<tr><td>American put</td><td>$\max(K-S_0,0)$</td><td>$K$</td></tr>
</tbody></table>
<p>With dividends of present value $D$ during the life, replace $S_0$ in the European lower bounds with $S_0 - D$.</p>
<viz vizBound>`],
      ['op-pcp', '3. Put–call parity', 'Two portfolios, one value', T`
<div class="fgrid"><div class="fcard"><span class="flabel">No dividends</span>$$c + Ke^{-rT} = p + S_0$$</div><div class="fcard"><span class="flabel">With dividends</span>$$c + D + Ke^{-rT} = p + S_0$$</div><div class="fcard"><span class="flabel">With the forward price</span>$$c - p = (F-K)\,e^{-rT}$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">American, no dividends</span>$$S_0 - K \le C - P \le S_0 - Ke^{-rT}$$</div></div>
<viz vizPcp>
<table class="t"><thead><tr><th>Synthetic</th><th>Composition</th></tr></thead><tbody>
<tr><td>Share</td><td>long call, short put, invest $Ke^{-rT}$</td></tr>
<tr><td>Call</td><td>long put, long share, borrow $Ke^{-rT}$</td></tr>
<tr><td>Put</td><td>long call, short share, invest $Ke^{-rT}$</td></tr>
<tr><td>Forward at K</td><td>long call, short put</td></tr>
</tbody></table>`],
      ['op-early', '4. Early exercise', 'Now or later?', T`
<viz vizEarly>
<table class="t"><thead><tr><th></th><th>American call</th><th>American put</th></tr></thead><tbody>
<tr><td>No dividends</td><td>never early: insurance and interest would be lost, C = c</td><td>may be worthwhile deep in the money, P &gt; p</td></tr>
<tr><td>With dividends</td><td>possibly immediately before the ex-dividend day, if the dividend exceeds the interest on K and the remaining time value</td><td>less attractive before a dividend</td></tr>
</tbody></table>
<p>Whoever holds a call deep in the money and wants out should sell it or sell the share short, not exercise. The CFA view of parity: <a href="#/cfa1der/parity">Put–Call Parity</a>.</p>`],
      ['op-prac', 'In practice', 'Checking option quotes for errors', T`
<ol class="steps">
<li><b>Collect simultaneously</b><span class="who">trader</span><p>Share, call, put, interest rate from the same second; old prices simulate arbitrage.</p></li>
<li><b>Estimate dividends</b><span class="who">trader</span><p>Present value of those before expiration.</p></li>
<li><b>Calculate the implied forward</b><span class="who">quant</span><p>K + (c − p)·e^{rT} for several exercise prices: all must agree.</p></li>
<li><b>Deviations</b><span class="who">quant</span><p>One single strike: stale quote. All: wrong dividend or interest rate.</p></li>
<li><b>Check borrowing costs</b><span class="who">securities lending</span><p>A share that is hard to borrow has expensive puts.</p></li>
<li><b>Subtract costs</b><span class="who">trader</span><p>Buy at the ask, sell at the bid: does anything remain?</p></li>
<li><b>Trade all parts at once</b><span class="who">trader</span><p>Otherwise arbitrage becomes speculation.</p></li>
<li><b>Before ex-dividend days</b><span class="who">operations</span><p>Compile a list of calls to be exercised.</p></li>
</ol>`],
    ],
    viz: { vizFac, vizCase, vizBound, vizPcp, vizEarly },
    qa: [
      ['Explain how each of the six factors affects option prices.', 'A higher share price helps calls and harms puts, a higher exercise price does the opposite. More volatility raises both, because gains grow while losses remain limited. Higher interest rates reduce the present value of the exercise price, which favours calls. Dividends reduce the share price and therefore harm calls and favour puts. More time always benefits American options, European ones not necessarily.', ['share, exercise price', 'volatility: both', 'interest, dividends, time']],
      ['Derive the lower bound of a European call on a share without dividends.', 'Portfolio A: a call and an amount of Ke^{−rT}. Portfolio B: one share. At expiration A is worth max(S_T, K), B is worth S_T. A is never worth less than B, so its price today must not be lower: c + Ke^{−rT} ≥ S₀. In addition an option cannot have a negative value. Thus c ≥ max(S₀ − Ke^{−rT}, 0).', ['two portfolios', 'max(S, K) ≥ S', 'rearrange']],
      ['State put–call parity and describe the arbitrage if the put is too cheap.', 'A call plus the present value of the exercise price equals a put plus the share, because both are worth max(S_T, K) at expiration. If the put is too cheap, the right side costs less: buy put and share, sell the call and borrow the present value of K. At expiration the share is sold for K in any case, which repays the loan; the initial surplus is the profit.', ['same payoff', 'buy put and share', 'sell call, borrow']],
      ['Why should an American call on a share without dividends never be exercised early?', 'By waiting one keeps the insurance against a price fall below K, earns interest on K, and loses nothing, as there is no dividend. Formally the value is at least S₀ − Ke^{−rT}, which is more than S₀ − K. If one no longer believes in the share, one should sell the option. Therefore the American call is worth the same as the European one.', ['insurance', 'interest on K', 'C = c']],
      ['When is early exercise of an American put sensible?', 'If the share price is far below the exercise price, there is hardly any more to be gained, but the interest on K is lost by waiting. The higher the interest rate and the lower the volatility, the earlier it pays. This is why American puts are worth more than European ones, which may even be worth less than their intrinsic value.', ['deep in the money', 'interest on K', 'P > p']],
    ],
    probs: [
      ['Bounds (3 points)', 'S = 60, K = 50, r = 6% continuous, one year. Lower bound of a call; what if the call costs 11?', [
        ['Bound', T`$$60 - 50e^{-0.06} = 12.91$$`],
        ['Action', 'Sell the share short, buy the call, invest 49.'],
        ['Profit', T`$$49e^{0.06} - 50 = 2.03\ \text{at least}$$`]]],
      ['Parity (4 points)', 'S = 41, K = 40, r = 4%, six months, c = 4.50. Fair put? In the market the put costs 2.00: arbitrage?', [
        ['Present value', T`$$40e^{-0.02} = 39.21$$`],
        ['Put', T`$$4.50 + 39.21 - 41 = 2.71$$`],
        ['Action', 'Buy put and share, sell the call, borrow 39.21.'],
        ['Profit today', T`$$0.71$$`]]],
      ['Dividends (3 points)', 'As before, but a dividend of 1.00 is paid in three months. Fair put?', [
        ['Present value', T`$$D = e^{-0.01} = 0.99$$`],
        ['Put', T`$$4.50 + 39.21 + 0.99 - 41 = 3.70$$`]]],
      ['American options (3 points)', 'S = 41, K = 40, r = 4%, six months, American call 4.50, no dividends. Bounds for the American put?', [
        ['Inequality', T`$$1 \le C - P \le 41 - 39.21 = 1.79$$`],
        ['Put', T`$$2.71 \le P \le 3.50$$`]]],
      ['Forward (2 points)', 'One-year options with K = 100: c = 9, p = 7, r = 5% continuous. Implied forward price?', [
        ['Forward', T`$$100 + 2e^{0.05} = 102.10$$`]]],
    ],
    mcq: [
      ['Which factor raises the prices of both calls and puts?', ['volatility', 'share price', 'interest rate', 'dividends'], 0, 'Larger movements improve the chance of a gain, while the loss remains limited to the premium. The other three act in opposite directions.'],
      ['An American call on a share without dividends is worth, compared with a European one:', ['the same', 'more', 'less', 'twice as much'], 0, 'Early exercise is never worthwhile, so the additional right has no value.'],
      ['S = 30, K = 35, r = 5% continuous, one year. Lower bound of the European put:', ['3.29', '5.00', '0', '1.71'], 0, '35 · e^(−0.05) − 30 = 33.29 − 30. For the American put it would be the intrinsic value of 5.'],
      ['Upper bound of a call price:', ['the share price', 'the exercise price', 'the present value of the exercise price', 'infinity'], 0, 'Nobody pays more for the right to buy a share than for the share itself.'],
      ['A long call and a short put with the same K and date correspond to:', ['a long forward', 'a straddle', 'a covered call', 'a bond'], 0, 'One buys the share at K in any case: voluntarily above K, compelled by the sold put below.'],
      ['c = 6, S = 52, K = 50, present value of K 48. Put price by parity:', ['2', '4', '10', '0'], 0, 'p = c + PV(K) − S = 6 + 48 − 52.'],
      ['If the exercise price of two otherwise identical calls differs, the one with the lower exercise price costs:', ['more', 'less', 'the same', 'zero'], 0, 'The right to buy more cheaply cannot be worth less. The difference is at most the present value of the difference in exercise prices.'],
      ['Early exercise of an American call may be worthwhile:', ['immediately before an ex-dividend day', 'immediately after an ex-dividend day', 'on the first day', 'when interest rates are high'], 0, 'Only thus does one receive the dividend. After the ex-dividend day the reason has gone, and high interest speaks for waiting.'],
      ['Portfolio of a share and a put has the same payoff as:', ['a call and the present value of K', 'a call and a short share', 'a short call', 'two puts'], 0, 'At expiration both are worth the larger of S and K.'],
      ['A rise in interest rates makes a European put:', ['cheaper', 'dearer', 'unchanged', 'worthless'], 0, 'The holder receives the exercise price only later, and its present value falls.'],
      ['A European put deep in the money may cost less than its intrinsic value because:', ['the exercise price can only be received at expiration', 'volatility is negative', 'parity does not hold', 'puts have no time value'], 0, 'The interest lost until then may exceed the value of the insurance.'],
      ['In put–call parity with dividends, the present value of dividends is:', ['added to the call side', 'added to the put side', 'ignored', 'multiplied by K'], 0, 'Whoever holds the share also receives the dividends. The other side must contain this money as well: c + D + PV(K) = p + S.'],
    ],
    sum: {
      formulas: [['call, lower bound', T`$S_0 - Ke^{-rT}$`, 'not below 0'], ['put, lower bound', T`$Ke^{-rT} - S_0$`, 'American: K − S₀'], ['parity', T`$c + Ke^{-rT} = p + S_0$`, 'D on the left with dividends'], ['American', T`$S_0-K \le C-P \le S_0-Ke^{-rT}$`, 'only an inequality']],
      mistakes: [['More time is always worth more.', 'Not with European options.'], ['A call deep in the money should be exercised.', 'Sell it.'], ['Parity applies to American options.', 'Only European.'], ['Higher expected return of the share makes calls dearer.', 'It is not one of the six factors.']],
      terms: [['protective put', 'share + put'], ['fiduciary call', 'call + bond'], ['synthetic', 'reproduced from other instruments'], ['implied forward', 'K + (c − p)e^{rT}'], ['moneyness', 'relation of S to K']],
      goals: [['Six factors', '<a href="#op-fac">Part 1</a>, T1'], ['Upper and lower bounds', '<a href="#op-bound">Part 2</a>, T2, P1'], ['Put–call parity, also with forwards', '<a href="#op-pcp">Part 3</a>, T3, P2 to P5'], ['Early exercise', '<a href="#op-early">Part 4</a>, T4, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/optmarkets">Options Markets</a>. Next: <a href="#/frm1fmp/strategies">Trading Strategies</a>.',
    },
    defs: { c: ['Price of the European call', ''], p: ['Price of the European put', ''], C: ['Price of the American call', ''], P: ['Price of the American put', ''], S0: ['Share price today', ''], K: ['Exercise price', ''], r: ['Risk-free rate, continuous', ''], T: ['Time to expiration in years', ''], D: ['Present value of dividends', ''], F: ['Forward price', ''] },
    symbols: [['S_0', 'S0'], ['K', 'K'], ['C', 'C'], ['P', 'P'], ['D', 'D'], ['F', 'F'], ['r', 'r'], ['T', 'T']],
    terms: [['intrinsic value', 'Value on immediate exercise.'], ['stale quote', 'Price that is no longer up to date.'], ['ex-dividend day', 'From this day the buyer no longer receives the dividend.']],
  });
})();
