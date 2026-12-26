/* CFA Level I · Derivatives · Reading 73: Pricing and Valuation of Options
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, linspace, normCdf } = KT.tools;

  /* model price of a European option (Black–Scholes with a benefit rate q), used only to draw the curves */
  function bs(call, S, X, r, v, t, q = 0) {
    if (t <= 0 || v <= 0) { const f = S * Math.exp(-q * t) - X * Math.exp(-r * t); return Math.max(0, call ? f : -f); }
    if (S <= 0) return call ? 0 : X * Math.exp(-r * t);
    const d1 = (Math.log(S / X) + (r - q + v * v / 2) * t) / (v * Math.sqrt(t)), d2 = d1 - v * Math.sqrt(t);
    return call ? S * Math.exp(-q * t) * normCdf(d1) - X * Math.exp(-r * t) * normCdf(d2) : X * Math.exp(-r * t) * normCdf(-d2) - S * Math.exp(-q * t) * normCdf(-d1);
  }

  function vizTime(root) {
    const f = frame(root, 'Option price = exercise value + time value', 'Exercise price 50, volatility 30%, interest rate 3%. The curve is the price given by a model.');
    const o = slider(f.ctr, { label: 'Option', min: 0, max: 1, step: 1, value: 0, format: x => ['call', 'put'][x] }, upd);
    const s = slider(f.ctr, { label: 'Price of the underlying', min: 20, max: 80, step: 1, value: 53, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Months to expiration', min: 0, max: 24, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const call = !o.value, ev = x => Math.max(0, call ? x - 50 : 50 - x), pr = x => bs(call, x, 50, 0.03, 0.3, t.value / 12), X = linspace(20, 80, 121), p = pr(s.value), e = ev(s.value);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [20, 80], label: 'Price of the underlying', format: n0 }, y: { domain: [0, 36], label: 'Value', format: n0 }, legend: [{ label: 'price of the option', color: C1 }, { label: 'exercise value', color: MUTED }, { label: 'time value', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, ev(x)]), color: MUTED, width: 2.5, dash: '5 4' }, { type: 'line', data: X.map(x => [x, pr(x)]), color: C1, width: 3 }, { type: 'segment', from: [s.value, e], to: [s.value, p], color: C4, width: 5 }, { type: 'points', data: [[s.value, p]], color: C1, r: 7 }] });
      const m = call ? s.value - 50 : 50 - s.value;
      f.out.innerHTML = `<span>${m > 0 ? 'In the money' : m < 0 ? 'Out of the money' : 'At the money'}</span><span>Exercise value: <b>${n2(e)}</b></span><span>Time value: <b>${n2(p - e)}</b></span>`;
      explain(f.calc, [
        ['Exercise value: what we would get for exercising immediately.', call ? T`\max(0;\ ${s.value} - 50) = ${F(e, 0)}` : T`\max(0;\ 50 - ${s.value}) = ${F(e, 0)}`],
        ['Price of the option:', F(p)],
        ['Time value: price minus exercise value.', T`${F(p)} - ${F(e)} = ${F(p - e)}`],
        [t.value === 0 ? 'At expiration there is no time value: only the exercise value is left.' : p < e - 1e-6 ? 'For a European put deep in the money time value is negative: we cannot exercise yet, so we receive the money only later.' : 'Time value is the largest near the exercise price, because there it is the least certain how it will end.', null],
      ]);
    }
    upd();
  }

  function vizBound(root) {
    const f = frame(root, 'Where can the price of the option be?', 'European option, exercise price 60. Below the lower bound there would be free money.');
    const o = slider(f.ctr, { label: 'Option', min: 0, max: 1, step: 1, value: 0, format: x => ['call', 'put'][x] }, upd);
    const s = slider(f.ctr, { label: 'Price of the underlying', min: 0, max: 120, step: 1, value: 75, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.12, step: 0.01, value: 0.05, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Years to expiration', min: 0, max: 4, step: 0.25, value: 2, format: n2 }, upd);
    function upd() {
      const call = !o.value, K = 60 * (1 + r.value) ** -t.value, lo = x => Math.max(0, call ? x - K : K - x), hi = x => call ? x : K, X = linspace(0, 120, 121);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 120], label: 'Price of the underlying', format: n0 }, y: { domain: [0, 122], label: 'Price of the option', format: n0 }, legend: [{ label: 'upper bound', color: C2 }, { label: 'lower bound', color: C3 }, { label: 'a model price', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, hi(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, lo(x)]), color: C3, width: 3 }, { type: 'line', data: X.map(x => [x, bs(call, x, 60, Math.log(1 + r.value), 0.3, t.value)]), color: MUTED, width: 2, dash: '5 4' }, { type: 'segment', from: [s.value, lo(s.value)], to: [s.value, hi(s.value)], color: C4, width: 4 }] });
      f.out.innerHTML = `<span>Lowest: <b>${n2(lo(s.value))}</b></span><span>Highest: <b>${n2(hi(s.value))}</b></span>`;
      explain(f.calc, [
        ['Present value of the exercise price:', T`\frac{60}{${F(1 + r.value)}^{${F(t.value)}}} = ${F(K)}`],
        ['Lower bound:', call ? T`\max(0;\ ${s.value} - ${F(K)}) = ${F(lo(s.value))}` : T`\max(0;\ ${F(K)} - ${s.value}) = ${F(lo(s.value))}`],
        ['Upper bound:', call ? T`c_0 \le S_0 = ${s.value}` : T`p_0 \le X(1 + R_f)^{-T} = ${F(K)}`],
        [call ? 'Nobody would pay more for the right to buy a share than the share itself costs.' : 'The most a European put can pay is X, and only at expiration.', null],
      ]);
    }
    upd();
  }

  const FAC = [['Price of the underlying', 'S'], ['Exercise price', 'X'], ['Risk-free rate', 'r'], ['Volatility', 'v'], ['Time to expiration', 't'], ['Benefit (dividend yield)', 'q']];
  function vizSix(root) {
    const f = frame(root, 'Six factors, two options', 'Starting point: S = X = 100, r = 4%, volatility 25%, one year, no dividend. Change one factor.');
    const k = slider(f.ctr, { label: 'Factor', min: 0, max: 5, step: 1, value: 3, format: x => FAC[x][0] }, upd);
    const c = slider(f.ctr, { label: 'Its change', min: -1, max: 1, step: 0.1, value: 0.5, format: x => (x > 0 ? '+' : '') + p0(x) }, upd);
    const R = { S: [100, 60, 140], X: [100, 60, 140], r: [0.04, 0, 0.12], v: [0.25, 0.05, 0.6], t: [1, 0.05, 3], q: [0, 0, 0.08] };
    function upd() {
      const key = FAC[k.value][1], [b, lo, hi] = R[key], at = u => u >= 0 ? b + u * (hi - b) : b + u * (b - lo), P0 = { S: 100, X: 100, r: 0.04, v: 0.25, t: 1, q: 0 }, val = (call, u) => { const z = { ...P0, [key]: at(u) }; return bs(call, z.S, z.X, z.r, z.v, z.t, z.q); }, X = linspace(key === 'q' ? 0 : lo, hi, 60), g = (call, x) => { const z = { ...P0, [key]: x }; return bs(call, z.S, z.X, z.r, z.v, z.t, z.q); }, fm = ['r', 'v', 'q'].includes(key) ? p0 : key === 't' ? n1 : n0, u = at(c.value), M = Math.max(...X.map(x => Math.max(g(true, x), g(false, x)))) * 1.1;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [X[0], hi], label: FAC[k.value][0], format: fm }, y: { domain: [0, M], label: 'Price of the option', format: n0 }, legend: [{ label: 'call', color: C1 }, { label: 'put', color: C2 }], series: [{ type: 'vline', value: b, color: MUTED }, { type: 'line', data: X.map(x => [x, g(true, x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, g(false, x)]), color: C2, width: 3 }, { type: 'points', data: [[u, g(true, u)]], color: C1, r: 7 }, { type: 'points', data: [[u, g(false, u)]], color: C2, r: 7 }] });
      const a0 = bs(true, 100, 100, 0.04, 0.25, 1), b0 = bs(false, 100, 100, 0.04, 0.25, 1), a1 = val(true, c.value), b1 = val(false, c.value), fd = key === 'S' || key === 'X' ? n0 : key === 't' ? n2 : p1;
      f.out.innerHTML = `<span>${FAC[k.value][0]}: <b>${fd(b)} → ${fd(u)}</b></span><span>Call: <b>${n2(a0)} → ${n2(a1)}</b></span><span>Put: <b>${n2(b0)} → ${n2(b1)}</b></span>`;
      explain(f.calc, [
        ['Change in the price of the call:', T`${F(a1)} - ${F(a0)} = ${F(a1 - a0)}`],
        ['Of the put:', T`${F(b1)} - ${F(b0)} = ${F(b1 - b0)}`],
        [['The call gives a right to something more expensive, the put to selling it at a now less attractive price.', 'The call may be used only at a higher price: worse. The put allows selling at a higher price: better.', 'The exercise price is paid (call) or received (put) later. With a higher rate its present value is lower: good for the call, bad for the put.', 'Larger swings help both: the owner takes part in the favourable ones, while in unfavourable ones loses only the premium.', 'More time means more uncertainty. For the call it is always good (without dividends), for the put mostly.', 'The dividend is received by the owner of the share, not of the option. It lowers the future price of the share: bad for the call, good for the put.'][k.value], null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1der/options',
    kicker: 'CFA Level I · Derivatives · Reading 73',
    title: 'Pricing and Valuation of Options',
    lead: 'A share stands at 50, and a right to buy it at 50 is sold for 4. If we exercised it now, it would bring nothing. What do we pay 4 for? For time. Until expiration anything may happen, and only the good part concerns us. This chapter shows what the price of an option consists of, between what limits it can move, and what makes it more expensive or cheaper.',
    tex: T`\text{premium} = \underbrace{\max(0;\ S_t - X)}_{\text{exercise value}} + \text{time value}`,
    legend: [['c-beta', 'what it would bring now'], ['c-prem', 'hope for more']],
    story: [
      ['do-mon', '<path d="M12 44 H56 L104 14" fill="none" stroke="currentColor" stroke-width="3"/><path d="M56 10 V54" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="5 4"/>', 'Moneyness', 'In, at, out'],
      ['do-time', '<circle cx="60" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 18 V32 L72 40" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Time value', 'Price of uncertainty'],
      ['do-bound', '<path d="M12 54 L64 12 M44 54 L104 14" stroke="currentColor" stroke-width="3"/><path d="M26 54 C52 48 70 34 90 14" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Bounds', 'How much at least?'],
      ['do-fac', '<path d="M18 50 V28 M36 50 V16 M54 50 V34 M72 50 V22 M90 50 V12 M106 50 V38" stroke="currentColor" stroke-width="7"/><path d="M90 50 V12" stroke="var(--hero-accent)" stroke-width="7"/>', 'Six factors', 'What moves the price?'],
    ],
    secs: [
      ['do-theory', 'Theory', 'Theory: what does asymmetry cost?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Moneyness</b><p>Would it pay to exercise the option now?</p></div>
<div><b>In the money (ITM)</b><p>Yes. The payoff would be positive.</p></div>
<div><b>At the money (ATM)</b><p>The price is equal to the exercise price.</p></div>
<div><b>Out of the money (OTM)</b><p>No, it would bring a loss.</p></div>
<div><b>Exercise value (intrinsic)</b><p>What immediate exercise would bring, at least 0.</p></div>
<div><b>Time value</b><p>The part of the price above the exercise value.</p></div>
<div><b>European / American</b><p>Exercise only at expiration / at any time.</p></div>
<div><b>Volatility</b><p>How strongly the price of the underlying fluctuates.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1688 <b>Joseph de la Vega</b> described the Amsterdam exchange in a book titled “Confusion of Confusions”. A philosopher in it asks how one can trade shares without sinking. The merchant answers: buy an option. If it goes well, you win a lot, if not, you know in advance how much you lose. He compares it to a sail in good weather, and an anchor in a storm. Traders knew then already that such a right is worth money. But for its <i>fair</i> price the world had to wait another 285 years. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: fluctuation is a friend here</h3>
<p>The owner of a share fears swings, because they work both ways. The owner of an option gets only the good half: above the exercise price all of it, below it nothing. Therefore the <b>greater the uncertainty, the more the option is worth</b>. This is what makes it different from every other instrument.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The option is European.</b> The bounds in this chapter refer to it. The American one is worth at least as much, because it can do everything the European one can.</p>
<p><b>2. No arbitrage, no trading costs.</b> The bounds follow from this alone. No model is needed for them.</p>
<p><b>3. The underlying pays nothing until expiration</b>, unless we say so. A dividend shifts the bounds.</p>
<p><b>4. We change one factor at a time.</b> In reality they move together. When shares fall, volatility usually rises.</p>
</div>`],
      ['do-mon', 'Moneyness', 'Moneyness and exercise value', T`
<table class="t"><tr><th></th><th>Call</th><th>Put</th></tr>
<tr><td><b>In the money</b></td><td>$S > X$</td><td>$S < X$</td></tr>
<tr><td><b>At the money</b></td><td>$S = X$</td><td>$S = X$</td></tr>
<tr><td><b>Out of the money</b></td><td>$S < X$</td><td>$S > X$</td></tr>
<tr><td><b>Exercise value</b></td><td>$\max(0; S - X)$</td><td>$\max(0; X - S)$</td></tr></table>
<p><b>Example.</b> The share stands at 63. The 60 call is in the money by 3, the 60 put is out of the money by 3. The 70 call is out of the money by 7, the 70 put is in the money by 7.</p>
<div class="box warn"><p>In the money does not mean that the owner has made a profit. Whoever paid 5 for the 60 call has lost 2 so far, although the option is in the money.</p></div>`],
      ['do-time', 'Time value', 'Time value', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Parts of the price</span>$$\text{option premium} = \text{exercise value} + \text{time value}$$</div></div>
<viz time>
<ul>
<li>It is the largest <b>at the money</b>. Far from it in either direction it is almost certain how it will end.</li>
<li>As expiration approaches, it <b>melts away</b>, faster and faster. At expiration it is zero.</li>
<li>An option out of the money consists entirely of time value.</li>
</ul>
<h3>Why does a different kind of pricing apply than to forwards?</h3>
<table class="t"><tr><th></th><th>Forward commitment</th><th>Contingent claim</th></tr>
<tr><td>Value at the start</td><td>zero</td><td>positive (premium)</td></tr>
<tr><td>Payoff</td><td>symmetric</td><td>one-sided</td></tr>
<tr><td>Replication</td><td>once, at the start: buy the asset on credit</td><td>depends on where the price goes: the proportion has to be changed</td></tr>
<tr><td>Does volatility matter?</td><td>no</td><td><b>yes</b></td></tr></table>
<p>Arbitrage and replication are the basis for both. With options, however, they give only <b>bounds</b> without a model. For an exact price we also have to know how the underlying may move.</p>`],
      ['do-bound', 'Bounds', 'Upper and lower bounds', T`
<table class="t"><tr><th>European option</th><th>At least</th><th>At most</th></tr>
<tr><td><b>Call</b></td><td>$\max\left(0;\ S_0 - X(1 + R_f)^{-T}\right)$</td><td>$S_0$</td></tr>
<tr><td><b>Put</b></td><td>$\max\left(0;\ X(1 + R_f)^{-T} - S_0\right)$</td><td>$X(1 + R_f)^{-T}$</td></tr></table>
<viz bound>
<details class="derive"><summary>Where does the lower bound of the call come from?</summary>
<p>Portfolio: long call, short share, and a deposit that pays $X$ at expiration. Its value today: $c_0 - S_0 + X(1 + R_f)^{-T}$. At expiration:</p>
<table class="t"><tr><th></th><th>$S_T \ge X$</th><th>$S_T < X$</th></tr>
<tr><td>Call</td><td>$S_T - X$</td><td>0</td></tr>
<tr><td>Short share</td><td>$-S_T$</td><td>$-S_T$</td></tr>
<tr><td>Deposit</td><td>$X$</td><td>$X$</td></tr>
<tr><td><b>Together</b></td><td>0</td><td>$X - S_T > 0$</td></tr></table>
<p>It never costs anything, and sometimes pays. So today it cannot have a negative price: $c_0 \ge S_0 - X(1 + R_f)^{-T}$. For the put, the mirror image: long put, long share, loan of $X$.</p></details>
<div class="box key"><p><b>What if it falls below the bound?</b> $S_0 = 75$, $X = 60$, two years, 5%: the lower bound of the call is 20.58. If it is sold for 19: buy the call, sell the share short, deposit 54.42. 1.58 is left today, and at expiration nothing has to be paid.</p></div>
<deal arb>`],
      ['do-fac', 'Six factors', 'What moves the price of the option?', T`
<viz six>
<table class="t"><tr><th>If this rises</th><th>Call</th><th>Put</th></tr>
<tr><td>Price of the underlying</td><td>↑</td><td>↓</td></tr>
<tr><td>Exercise price</td><td>↓</td><td>↑</td></tr>
<tr><td>Risk-free rate</td><td>↑</td><td>↓</td></tr>
<tr><td>Volatility</td><td>↑</td><td>↑</td></tr>
<tr><td>Time to expiration</td><td>↑</td><td>↑ (mostly)</td></tr>
<tr><td>Benefits of holding (dividend, coupon)</td><td>↓</td><td>↑</td></tr>
<tr><td>Costs of holding (storage)</td><td>↑</td><td>↓</td></tr></table>
<h3>The exception: a European put deep in the money</h3>
<p>Exercise price 20, and the share has fallen to 1. The put is worth almost 19, but we get the money only at expiration. There is hardly any room for a further gain, while the share may recover. More waiting therefore only <b>reduces</b> the value. This is more likely the deeper in the money the put is, the higher the interest rate, and the longer the maturity.</p>`],
      ['do-prac', 'In practice', 'How is it done in practice? Insurance before an announcement', T`
<p>An investor has 1,000 shares of a drug company at 48. In a month the authority decides on its main product. They do not want to sell, but are afraid.</p>
<ol class="steps">
<li><b>Offers</b><p>Two-month puts: exercise price 48: 4.10; 44: 2.30; 40: 1.10.</p></li>
<li><b>Why so expensive?</b><span class="who">investor</span><p>All three consist entirely of time value. The market expects a large movement, so implied volatility is 60% instead of the usual 28%.</p></li>
<li><b>What do they protect?</b><table class="t"><tr><th>Put</th><th>Price</th><th>Lowest value of share + put, minus premium</th></tr><tr><td>48</td><td>4.10</td><td>43.90</td></tr><tr><td>44</td><td>2.30</td><td>41.70</td></tr><tr><td>40</td><td>1.10</td><td>38.90</td></tr></table></li>
<li><b>Choice</b><p>The 44 put. A fall of 4 is acceptable, a collapse is not. Cost: 2,300.</p></li>
<li><b>The decision</b><p>Approval. The share rises to 57. The put is worth 0.10.</p></li>
<li><b>Balance</b><p>Gain of 9,000 on the shares, loss of 2,200 on the put. The premium was the price of the insurance.</p></li>
<li><b>Interesting</b><p>If the share had stayed at 48, the put would still have fallen, to about 0.60: after the announcement uncertainty is gone, and volatility with it.</p></li>
</ol>`],
    ],
    deals: {
      arb: { type: 'cf', n: 1, ticks: ['today', 'expiration'], rowH: 66, left: 170, right: 90, aria: 'Arbitrage if the call is too cheap', rows: [{ name: 'Buy the call', sub: 'exercise at 60', flows: [{ t: 0, v: -19, text: '−19', color: 'c1' }, { t: 1, v: -60, text: '−60', color: 'c1' }] }, { name: 'Short the share', sub: 'return it from the call', flows: [{ t: 0, v: 75, text: '+75', color: 'c3' }] }, { name: 'Deposit', sub: '2 years at 5%', flows: [{ t: 0, v: -54.42, text: '−54.42', color: 'c4' }, { t: 1, v: 60, text: '+60', color: 'c4' }] }, { name: 'Together', sub: 'if the price is above 60', flows: [{ t: 0, v: 15, text: '+1.58', color: 'c2' }] }], caption: 'If the share ends below 60, we do not exercise, but buy it in the market more cheaply. Then something is left at expiration too.' },
    },
    viz: { time: vizTime, bound: vizBound, six: vizSix },
    qa: [
      ['Define moneyness, exercise value and time value.', 'Moneyness tells whether immediate exercise would bring a positive payoff. A call is in the money if the price of the underlying is above the exercise price, a put if it is below. The exercise value is this payoff, but at least zero. The time value is the difference between the option premium and the exercise value. It reflects the chance that the option will be worth more at expiration, and falls to zero by then.', ['in, at, out of the money', 'at least zero', 'premium minus exercise value', 'zero at expiration']],
      ['Why does higher volatility increase the value of both calls and puts?', 'Because the payoff is one-sided. With larger swings very favourable outcomes become more likely, and the owner takes part in these fully. Very unfavourable ones become more likely as well, but there the loss does not grow, since the option is simply not exercised. So the expected payoff is larger for both types.', ['one-sided payoff', 'gain from favourable moves', 'limited loss', 'both types']],
      ['Derive in words the lower bound of a European call.', 'Take a long call, a short share and a deposit that pays the exercise price at expiration. If the share ends above the exercise price, the three cancel out. If below, the deposit is worth more than the share to be returned, so something is left. The portfolio never requires a payment, so today it cannot have a negative value. Therefore the price of the call is at least the share price minus the present value of the exercise price, and of course at least zero.', ['three elements', 'never negative', 'no arbitrage', 'spot minus PV of X']],
      ['How do the risk-free rate and dividends influence option prices?', 'A higher risk-free rate lowers the present value of the exercise price. The owner of a call will pay it, so the call gains, the owner of a put will receive it, so the put loses. A dividend reduces the price of the share, but the owner of the option does not receive it. So the call loses value, and the put gains.', ['PV of X', 'call up, put down with rates', 'dividend lowers the share price', 'call down, put up']],
      ['Can more time reduce the value of an option?', 'For American options never, because they can be exercised at any time. For a European call on a share without dividends neither. But a European put deep in the money may be worth less with a longer maturity: there is hardly any room for a further gain, the price may recover, and the exercise price is received later, so its present value is lower. This is the more likely, the higher the interest rate.', ['European put', 'deep in the money', 'money received later', 'high interest rate']],
      ['How does pricing contingent claims differ from pricing forward commitments?', 'Both rest on no arbitrage and replication. A forward is replicated with a single trade at the start, and its price does not depend on volatility. The payoff of an option is asymmetric, so its replication depends on the movement of the price, and volatility matters. Without a model only upper and lower bounds can be stated for the option price. Another difference is that the option has a positive value at the start.', ['no arbitrage in both', 'static vs changing replication', 'volatility', 'positive initial value']],
    ],
    probs: [
      ['Exercise value and time value', 'A share stands at 84. A 80 call costs 6.90, a 80 put 1.80. How much are the exercise values and time values?', [
        ['Call', T`$$\max(0;\ 84 - 80) = 4,\qquad 6.90 - 4 = 2.90$$`],
        ['Put', T`$$\max(0;\ 80 - 84) = 0,\qquad 1.80 - 0 = 1.80$$`]]],
      ['Bounds', 'S = 42, X = 45, T = 9 months, risk-free rate 6%. How much are the lower and upper bounds of the European call and put?', [
        ['Present value of X', T`$$\frac{45}{1.06^{0.75}} = 43.08$$`],
        ['Call', T`$$\max(0;\ 42 - 43.08) = 0 \le c_0 \le 42$$`],
        ['Put', T`$$43.08 - 42 = 1.08 \le p_0 \le 43.08$$`]]],
      ['Arbitrage from a violated bound', 'S = 100, X = 90, one year, risk-free rate 5%. The European call is offered for 13. What do you do, and how much do you earn at least?', [
        ['Lower bound', T`$$100 - \frac{90}{1.05} = 100 - 85.71 = 14.29 > 13$$`],
        ['Today', 'Buy the call (−13), sell the share short (+100), deposit 85.71.', ],
        ['Left today', T`$$100 - 13 - 85.71 = 1.29$$`],
        ['At expiration', T`If $S_T \ge 90$: exercise with the 90 of the deposit, return the share. If $S_T < 90$: buy it in the market more cheaply, the difference is an additional gain.`]]],
      ['Directions', 'What happens to a European call and put, if (a) the company announces a higher dividend, (b) the central bank raises rates, (c) the market calms down?', [
        ['(a)', 'Call falls, put rises.'],
        ['(b)', 'Call rises, put falls (if the share price does not change).'],
        ['(c)', 'Volatility falls: both fall.']]],
    ],
    mcq: [
      ['S = 28, X = 25. Which one is in the money?', ['The call', 'The put', 'Neither'], 0, '28 > 25.'],
      ['Call premium 5.2, S = 63, X = 60. The time value:', ['2.2', '3.0', '5.2'], 0, '5.2 − 3.'],
      ['The time value of an option at expiration is:', ['zero', 'equal to the premium paid', 'equal to the exercise value'], 0, 'Nothing can change any more.'],
      ['The price of an out-of-the-money option before expiration consists of:', ['exercise value only', 'time value only', 'both'], 1, 'The exercise value is zero.'],
      ['The upper bound of a European put is:', ['X', 'the present value of X', 'S'], 1, 'It pays at most X, and only at expiration.'],
      ['S = 55, PV(X) = 49. The lower bound of a European call:', ['0', '6', '55'], 1, '55 − 49.'],
      ['Which change increases the value of both calls and puts?', ['Higher volatility', 'Higher interest rate', 'Higher share price'], 0, 'One-sided payoff.'],
      ['A rise in the exercise price:', ['raises calls and lowers puts', 'lowers calls and raises puts', 'raises both'], 1, 'Buying becomes worse, selling better.'],
      ['Higher risk-free rates, all else equal:', ['raise calls, lower puts', 'lower calls, raise puts', 'do not matter'], 0, 'PV of X falls.'],
      ['Higher storage costs of a commodity:', ['raise the value of calls', 'lower the value of calls', 'do not affect calls'], 0, 'The owner of the call avoids the cost.'],
      ['When may a European put lose value with a longer maturity?', ['Deep in the money, high interest rate', 'At the money, low interest rate', 'Out of the money'], 0, 'The money arrives later.'],
      ['The volatility of the underlying does not influence the price of:', ['a call', 'a put', 'a forward'], 2, 'A forward is replicated at the start once and for all.'],
    ],
    sum: {
      formulas: [
        ['exercise value of a call', T`$\max(0;\ S_t - X)$`, ''],
        ['exercise value of a put', T`$\max(0;\ X - S_t)$`, ''],
        ['time value', T`$\text{premium} - \text{exercise value}$`, ''],
        ['bounds of a European call', T`$\max(0;\ S_0 - X(1 + R_f)^{-T}) \le c_0 \le S_0$`, ''],
        ['bounds of a European put', T`$\max(0;\ X(1 + R_f)^{-T} - S_0) \le p_0 \le X(1 + R_f)^{-T}$`, ''],
      ],
      mistakes: [['Thinking an option in the money has already brought a profit.', 'The premium also counts.'], ['Not discounting X in the bounds.', 'With a European option its present value counts.'], ['Thinking volatility is bad for the owner of an option.', 'It is good for both types.'], ['Swapping the effect of interest rates.', 'Rates up: call up, put down.'], ['Forgetting that dividends hurt the call.', 'They lower the share price.']],
      terms: [['ITM / ATM / OTM', 'in / at / out of the money'], ['exercise (intrinsic) value', 'payoff of immediate exercise'], ['time value', 'premium above it'], ['volatility', 'size of fluctuations'], ['European / American', 'exercise at expiration / at any time'], ['implied volatility', 'volatility that the price assumes']],
      goals: [['Exercise value, moneyness, time value', '<a href="#do-mon">Part 1</a>, <a href="#do-time">Part 2</a>, T1, P1'], ['Arbitrage and replication: commitments and claims', '<a href="#do-time">Part 2</a>, <a href="#do-bound">Part 3</a>, T3, T6, P2, P3'], ['Factors that determine the value of an option', '<a href="#do-fac">Part 4</a>, T2, T4, T5, P4']],
      note: '<b>Which year is your exam?</b> The Derivatives readings are the same in 2026 and 2027.',
    },
    defs: { S: ['Price of the underlying', '0: today, t: at a given time, T: at expiration.'], X: ['Exercise price', ''], c: ['Price of the European call today', ''], p: ['Price of the European put today', ''], R: ['Risk-free rate', 'Effective annual rate.'], T: ['Time to expiration', 'In years.'] },
    symbols: [[/(?<![A-Za-z\\])S(?:_[0tT])?/, 'S'], ['X', 'X'], ['c_0', 'c'], ['p_0', 'p'], ['R_f', 'R']],
    terms: [['implied volatility', 'The volatility with which a model gives the market price of the option.'], ['short share', 'Borrowed and sold share, to be returned later.'], ['symmetric', 'Gains and losses are equally possible.'], ['one-sided', 'It can only be zero or positive for the owner.']],
  });
})();
