/* FRM Part I · Valuation and Risk Models · Binomial Trees
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function price(S, K, s, r, q, T, n, call, am) { const h = T / n, u = Math.exp(s * Math.sqrt(h)), d = 1 / u, p = (Math.exp((r - q) * h) - d) / (u - d), D = Math.exp(-r * h), pay = x => Math.max(call ? x - K : K - x, 0); let V = Array.from({ length: n + 1 }, (_, j) => pay(S * u ** (2 * j - n))); const tr = [V]; for (let i = n - 1; i >= 0; i--) { V = Array.from({ length: i + 1 }, (_, j) => { const c = D * (p * V[j + 1] + (1 - p) * V[j]); return am ? Math.max(c, pay(S * u ** (2 * j - i))) : c; }); tr.unshift(V); } return { v: tr[0][0], tr, u, d, p, D, pay }; }
  function vizOne(root) {
    const f = frame(root, 'One step: replicating the option', 'Share at 20, in three months either at the upper or the lower price.');
    let call = true; button(f, 'Call', () => { call = true; upd(); }); button(f, 'Put', () => { call = false; upd(); });
    const U = slider(f.ctr, { label: 'Upper price', min: 20.5, max: 30, step: 0.5, value: 22, format: n1 }, upd);
    const L = slider(f.ctr, { label: 'Lower price', min: 12, max: 19.5, step: 0.5, value: 18, format: n1 }, upd);
    const K = slider(f.ctr, { label: 'Exercise price', min: 14, max: 28, step: 0.5, value: 21, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate (continuous)', min: 0, max: 0.09, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const g = x => Math.max(call ? x - K.value : K.value - x, 0), a = g(U.value), b = g(L.value), de = (a - b) / (U.value - L.value), W = L.value * de - b, D = Math.exp(-r.value / 4), v = 20 * de - W * D, p = (20 / D - L.value) / (U.value - L.value);
      f.plot.innerHTML = table(['', 'Today', `Share ${n1(U.value)}`, `Share ${n1(L.value)}`], [[`${n3(de)} shares`, n3(20 * de), n3(U.value * de), n3(L.value * de)], ['Option sold', n3(-v), n3(-a), n3(-b)], ['Portfolio', n3(20 * de - v), n3(U.value * de - a), n3(L.value * de - b)]], [2]);
      f.out.innerHTML = `<span>Delta: <b>${n3(de)}</b></span><span>Option price: <b>${n3(v)}</b></span><span>Risk-neutral probability of a rise: <b>${n3(p)}</b></span>`;
      explain(f.calc, [
        ['Delta makes both outcomes equal:', T`\Delta = \frac{f_u - f_d}{S_u - S_d} = \frac{${F(a, 1)} - ${F(b, 1)}}{${F(U.value, 1)} - ${F(L.value, 1)}} = ${F(de, 3)}`],
        ['The portfolio is riskless, therefore it earns the riskless rate:', T`20\cdot ${FP(de, 3)} - f = ${FP(W, 3)}\,e^{-${F(r.value, 3)}\cdot 0.25} \Rightarrow f = ${F(v, 3)}`],
        ['The same with probabilities:', T`p = \frac{20e^{${F(r.value, 3)}\cdot 0.25} - ${F(L.value, 1)}}{${F(U.value - L.value, 1)}} = ${F(p, 4)},\quad f = e^{-rT}[p f_u + (1-p)f_d] = ${F(v, 3)}`],
        ['The actual probability of a rise does not appear anywhere: it is already contained in the share price.', null],
      ]);
    }
    upd();
  }

  function treeSvg(R, S, am, n) {
    const W = 640, H = 60 + 52 * n, x = i => 60 + i * (W - 130) / n, y = (i, j) => H / 2 - (2 * j - i) * (H - 60) / (2 * n); let s = '';
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) [0, 1].forEach(k => { s += `<line x1="${x(i)}" y1="${y(i, j)}" x2="${x(i + 1)}" y2="${y(i + 1, j + k)}" stroke="${MUTED}" stroke-width="1.6"/>`; });
    for (let i = 0; i <= n; i++) for (let j = 0; j <= i; j++) { const sp = S * R.u ** (2 * j - i), v = R.tr[i][j], ex = am && i < n && v > 1e-9 && Math.abs(v - R.pay(sp)) < 1e-9; s += `<rect x="${x(i) - 36}" y="${y(i, j) - 19}" width="72" height="38" rx="7" fill="var(--bg2, #14142b)" stroke="${ex ? C2 : C1}" stroke-width="${ex ? 3 : 1.6}"/><text x="${x(i)}" y="${y(i, j) - 3}" text-anchor="middle" font-size="12" fill="currentColor">${n2(sp)}</text><text x="${x(i)}" y="${y(i, j) + 13}" text-anchor="middle" font-size="13" font-weight="700" fill="${ex ? C2 : C1}">${n3(v)}</text>`; }
    return `<div style="overflow-x:auto"><svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:520px;display:block">${s}</svg></div>`;
  }
  function vizTwo(root) {
    const f = frame(root, 'Trees with several steps', 'Upper number: share price. Lower number: option value. Thick frame: exercise immediately.');
    let call = false, am = true; [['Call', () => { call = true; }], ['Put', () => { call = false; }], ['European', () => { am = false; }], ['American', () => { am = true; }]].forEach(([l, g]) => button(f, l, () => { g(); upd(); }));
    const n = slider(f.ctr, { label: 'Steps', min: 1, max: 4, step: 1, value: 2, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Exercise price', min: 40, max: 60, step: 1, value: 52, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const T0 = slider(f.ctr, { label: 'Years', min: 0.25, max: 3, step: 0.25, value: 2, format: n2 }, upd);
    function upd() {
      const R = price(50, K.value, s.value, r.value, 0, T0.value, n.value, call, am), E = price(50, K.value, s.value, r.value, 0, T0.value, n.value, call, false), h = T0.value / n.value; f.plot.innerHTML = treeSvg(R, 50, am, n.value);
      const V = R.tr[1], de = (V[1] - V[0]) / (50 * (R.u - R.d));
      f.out.innerHTML = `<span>${am ? 'American' : 'European'} ${call ? 'call' : 'put'}: <b>${n3(R.v)}</b></span>${am ? `<span>European: <b>${n3(E.v)}</b>, premium for early exercise <b>${n3(R.v - E.v)}</b></span>` : ''}<span>Delta today: <b>${n3(de)}</b></span>`;
      explain(f.calc, [
        ['Size of the steps from volatility:', T`u = e^{\sigma\sqrt{\Delta t}} = e^{${F(s.value, 2)}\sqrt{${F(h, 3)}}} = ${F(R.u, 4)},\quad d = \frac1u = ${F(R.d, 4)}`],
        ['Probability:', T`p = \frac{e^{r\Delta t} - d}{u - d} = ${F(R.p, 4)}`],
        ['First node, backwards:', T`e^{-r\Delta t}\left[${F(R.p, 4)}\cdot ${F(V[1], 3)} + ${F(1 - R.p, 4)}\cdot ${F(V[0], 3)}\right] = ${F(R.D * (R.p * V[1] + (1 - R.p) * V[0]), 3)}`],
        [am ? 'American: at each node compare this value with immediate exercise and take the larger.' : 'European: without comparison at the nodes.', null],
      ]);
    }
    upd();
  }

  function vizConv(root) {
    const f = frame(root, 'More steps: convergence', 'European call, S = K = 50, one year, against the Black–Scholes–Merton price.');
    const s = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Steps', min: 1, max: 60, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const a = (0.05 + s.value ** 2 / 2) / s.value, B = 50 * normCdf(a) - 50 * Math.exp(-0.05) * normCdf(a - s.value), X = Array.from({ length: 60 }, (_, i) => i + 1), Y = X.map(k => price(50, 50, s.value, 0.05, 0, 1, k, true, false).v);
      draw(f.plot, { height: 190, x: { domain: [0, 60], label: 'Number of steps', format: n0 }, y: { domain: [Math.min(...Y) - 0.1, Math.max(...Y) + 0.1], label: 'Price', format: n1 }, series: [{ type: 'hline', value: B, color: C2 }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 2 }, { type: 'points', data: [[n.value, Y[n.value - 1]]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Tree with ${n0(n.value)} steps: <b>${n4(Y[n.value - 1])}</b></span><span>Black–Scholes–Merton: <b>${n4(B)}</b></span>`;
      explain(f.calc, [
        ['The tree swings around the limit with odd and even numbers of steps. The average of two neighbouring numbers is much better than either:', n.value < 60 ? T`\frac{${F(Y[n.value - 1], 4)} + ${F(Y[n.value], 4)}}{2} = ${F((Y[n.value - 1] + Y[n.value]) / 2, 4)}` : null],
        ['In practice at least 30, usually several hundred steps are used.', null],
      ]);
    }
    upd();
  }

  function vizOth(root) {
    const f = frame(root, 'Other underlyings', 'Two-step tree. Only the growth factor in p changes.');
    let k = 'Share index'; const Q = { 'Share index': 'dividend yield q', Currency: 'foreign interest rate', Futures: 'q = r, growth zero' }; Object.keys(Q).forEach(n => button(f, n, () => { k = n; upd(); }));
    let call = true; button(f, 'Call / put', () => { call = !call; upd(); });
    const q = slider(f.ctr, { label: 'Dividend yield or foreign rate', min: 0, max: 0.1, step: 0.0025, value: 0.02, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const qq = k === 'Futures' ? r.value : q.value, R = price(100, 100, s.value, r.value, qq, 0.5, 2, call, true); f.plot.innerHTML = treeSvg(R, 100, true, 2);
      f.out.innerHTML = `<span>American ${call ? 'call' : 'put'} on ${k.toLowerCase()} at 100, K = 100, half a year: <b>${n3(R.v)}</b></span><span>p = <b>${n4(R.p)}</b></span>`;
      explain(f.calc, [
        ['Growth factor:', k === 'Futures' ? T`a = 1\ \text{(a futures costs nothing, so its expected change is zero)}` : T`a = e^{(r-q)\Delta t} = e^{(${F(r.value, 4)} - ${F(qq, 4)})\cdot 0.25} = ${F(Math.exp((r.value - qq) * 0.25), 5)}`],
        ['Probability:', T`p = \frac{a - d}{u - d} = \frac{${F(Math.exp((r.value - qq) * 0.25), 5)} - ${F(R.d, 5)}}{${F(R.u, 5)} - ${F(R.d, 5)}} = ${F(R.p, 4)}`],
        [`Here: ${Q[k]}. Discounting is always at r.`, null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1vrm/binomial', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 14',
    title: 'Binomial Trees',
    lead: 'A share can go up or down. From this childishly simple assumption follows an option price that does not depend on whether a rise is likely. The binomial tree is therefore more than an exercise: with enough steps it reaches the famous formula, and it can do what the formula cannot, namely decide on early exercise.',
    tex: T`f = e^{-r\Delta t}\left[\htmlClass{c-beta}{p}\,f_u + (1-\htmlClass{c-beta}{p})\,f_d\right]\qquad \htmlClass{c-beta}{p} = \frac{e^{r\Delta t} - d}{\htmlClass{c-prem}{u} - d}`,
    legend: [['c-beta', 'risk-neutral probability'], ['c-prem', 'step size, from volatility']],
    story: [
      ['bi-rep', '<path d="M18 32 L84 12 M18 32 L84 52" stroke="currentColor" stroke-width="5"/><circle cx="18" cy="32" r="9" fill="var(--hero-accent)"/><circle cx="92" cy="12" r="8" fill="currentColor"/><circle cx="92" cy="52" r="8" fill="currentColor"/>', 'Replication', 'Shares and a loan'],
      ['bi-rn', '<circle cx="42" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><path d="M42 32 V10 A22 22 0 0 1 62 40 Z" fill="var(--hero-accent)"/><text x="92" y="42" font-size="28" text-anchor="middle" fill="currentColor" font-weight="700">p</text>', 'Risk-neutral valuation', 'A world without risk aversion'],
      ['bi-am', '<path d="M12 32 L44 18 L76 6 M12 32 L44 46 L76 58 M44 18 L76 32 L44 46" stroke="currentColor" stroke-width="4" fill="none"/><circle cx="44" cy="46" r="8" fill="var(--hero-accent)"/><path d="M92 32 H110" stroke="var(--hero-accent)" stroke-width="5"/>', 'American options', 'Checking at every node'],
      ['bi-oth', '<circle cx="28" cy="32" r="14" fill="none" stroke="currentColor" stroke-width="5"/><rect x="50" y="18" width="24" height="28" fill="currentColor"/><path d="M84 46 L96 18 L108 46 Z" fill="var(--hero-accent)"/>', 'Other underlyings', 'Indices, currencies, futures'],
    ],
    secs: [
      ['bi-theory', '0. Theory', 'Up or down', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Tree</b><p>All possible price paths in discrete steps.</p></div>
<div><b>u, d</b><p>Factors for up and down movements.</p></div>
<div><b>Delta</b><p>Number of shares that offsets one option.</p></div>
<div><b>Replication</b><p>Same payoff from shares and a loan.</p></div>
<div><b>Risk-neutral world</b><p>All investments earn the riskless rate on average.</p></div>
<div><b>p</b><p>Probability of a rise in this world.</p></div>
<div><b>Backward induction</b><p>Calculating from the end to the beginning.</p></div>
<div><b>Recombining</b><p>Up–down and down–up lead to the same node.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>William Sharpe explained the idea over lunch in 1975 in order to spare his students stochastic calculus. John Cox, Stephen Ross and Mark Rubinstein worked it out in 1979 and published it with the choice u = e^{σ√Δt} that everyone uses today. For American options it has remained the most common method. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: probability is irrelevant</h3>
<p>If option and share together can be made riskless, there is only one price without arbitrage. Whoever considers a rise likelier would already have bought the share and raised its price. One may thus calculate as if all investors were indifferent to risk, and obtains the correct price for the real world.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Only two outcomes per step.</b> Unrealistic for a month, reasonable for an hour: therefore many steps.</p>
<p><b>2. Constant volatility and interest rate.</b> The market contradicts this with the volatility smile.</p>
<p><b>3. Hedging without costs at each node.</b></p>
<p><b>4. No arbitrage: d &lt; e^{rΔt} &lt; u.</b> Otherwise p would lie outside 0 and 1.</p>
</div>`],
      ['bi-rep', '1. Replication', 'Shares and a loan', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Delta</span>$$\Delta = \frac{f_u - f_d}{S_0u - S_0d}$$</div><div class="fcard"><span class="flabel">Riskless portfolio</span>$$S_0\Delta - f = (S_0u\Delta - f_u)\,e^{-rT}$$</div></div>
<viz vizOne>`],
      ['bi-rn', '2. Risk-neutral valuation', 'A world without risk aversion', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Volatility fixes the steps</span>$$u = e^{\sigma\sqrt{\Delta t}},\quad d = e^{-\sigma\sqrt{\Delta t}}$$</div><div class="fcard"><span class="flabel">Probability</span>$$p = \frac{e^{r\Delta t}-d}{u-d}$$</div></div>
<p>Compare: if the share earns 10% in reality, the probability of a rise is higher than p, but the option then needs a much higher discount rate, which nobody knows. The risk-neutral way avoids it.</p>
<viz vizConv>`],
      ['bi-am', '3. American options', 'Checking at every node', T`
<viz vizTwo>
<p>Delta changes from node to node; the hedge must be adjusted: <b>dynamic</b> hedging.</p>`],
      ['bi-oth', '4. Other underlyings', 'Indices, currencies, futures', T`
<table class="t"><thead><tr><th>Underlying</th><th>Growth factor a in p = (a − d)/(u − d)</th></tr></thead><tbody>
<tr><td>Share without dividends</td><td>$e^{r\Delta t}$</td></tr>
<tr><td>Share or index with dividend yield q</td><td>$e^{(r-q)\Delta t}$</td></tr>
<tr><td>Currency with foreign rate $r_f$</td><td>$e^{(r-r_f)\Delta t}$</td></tr>
<tr><td>Futures</td><td>1</td></tr>
</tbody></table>
<viz vizOth>
<p>CFA view of the single step: <a href="#/cfa1der/binomial">Binomial model</a>; several steps and interest rate options: <a href="#/cfa2der/claims">Contingent claims</a>.</p>`],
      ['bi-prac', 'In practice', 'Valuing an employee option with a tree', T`
<ol class="steps">
<li><b>Read the conditions</b><span class="who">valuer</span><p>Exercise price 40, ten years, exercise after three years at the earliest.</p></li>
<li><b>Estimate volatility</b><span class="who">valuer</span><p>Own history and comparable companies: 32%.</p></li>
<li><b>Dividends and interest</b><span class="who">valuer</span><p>1.5% and 4%.</p></li>
<li><b>Model behaviour</b><span class="who">valuer</span><p>Employees exercise when the price reaches twice the exercise price; 5% leave every year.</p></li>
<li><b>Set up the tree</b><span class="who">quant</span><p>500 steps; before year three no exercise.</p></li>
<li><b>Work backwards</b><span class="who">quant</span><p>At each node with the behaviour rule instead of the optimum.</p></li>
<li><b>Check</b><span class="who">auditor</span><p>Without special rules the tree must give the formula price.</p></li>
<li><b>Book</b><span class="who">accounting</span><p>Fair value spread over three years.</p></li>
</ol>`],
    ],
    viz: { vizOne, vizConv, vizTwo, vizOth },
    qa: [
      ['Explain valuation with a riskless portfolio in a one-step tree.', 'One buys delta shares and sells one option. Delta is chosen so that the portfolio has the same value after a rise and after a fall: the difference in option values divided by the difference in share prices. Since it is riskless, it must earn the riskless rate; its present value minus the cost of the shares gives the option price. No assumption about the probability of a rise is necessary.', ['delta shares, short option', 'same value in both cases', 'discount at r']],
      ['What does risk-neutral valuation mean, and why is it correct?', 'One pretends that the expected return of every investment is the riskless rate, determines the corresponding probability p, calculates the expected payoff and discounts it at the riskless rate. The result agrees with the arbitrage argument, which does not depend on risk preferences. If it is valid for one world, it is valid for all, including the risk-neutral one.', ['expected return r', 'p from u and d', 'independent of preferences']],
      ['How is volatility taken into account in a binomial tree?', 'The up and down factors are chosen as e^{σ√Δt} and its reciprocal, so that the standard deviation of the return per step corresponds to σ√Δt. This applies in the real and the risk-neutral world alike. The expected return only influences the probability, not the size of the steps.', ['u = e^{σ√Δt}', 'variance matches', 'same in both worlds']],
      ['How does the valuation of American options differ from that of European ones?', 'One also works backwards, but compares at each node the discounted expected value with the value of immediate exercise and continues with the larger. The tree thus shows at which prices and times early exercise is optimal. For a call without dividends it never is; for a put deep in the money it may be.', ['maximum at each node', 'exercise boundary', 'puts, calls with dividends']],
      ['How is the model adapted to indices, currencies and futures?', 'Only the probability changes, because the expected growth of the underlying in the risk-neutral world is different: r − q for an index with dividend yield q, r minus the foreign rate for a currency, and zero for a futures, since entering it costs nothing. Factors u and d and discounting at r remain the same.', ['growth factor a', 'r − q, r − r_f, 0', 'discounting unchanged']],
    ],
    probs: [
      ['One step (4 points)', 'S = 20, in three months 22 or 18; call K = 21; r = 4%. Delta, price, p?', [
        ['Delta', T`$$1/4 = 0.25$$`],
        ['Portfolio', T`$$18\cdot 0.25 = 4.5;\quad 4.5e^{-0.01} = 4.455$$`],
        ['Price', T`$$5 - 4.455 = 0.545$$`],
        ['p', T`$$\frac{20e^{0.01} - 18}{4} = 0.5503;\quad e^{-0.01}\cdot 0.5503 = 0.545$$`]]],
      ['Steps from volatility (2 points)', 'σ = 30%, Δt = 1 year, r = 5%. u, d, p?', [
        ['u, d', T`$$1.3499;\quad 0.7408$$`],
        ['p', T`$$\frac{1.0513 - 0.7408}{0.6091} = 0.5097$$`]]],
      ['European put with two steps (4 points)', 'S = 50, K = 52, two years, these values. Price?', [
        ['End nodes', T`$$91.11,\ 50,\ 27.44 \Rightarrow 0,\ 2,\ 24.56$$`],
        ['After a year', T`$$e^{-0.05}(0.4903\cdot 2) = 0.933;\quad e^{-0.05}(0.5097\cdot 2 + 0.4903\cdot 24.56) = 12.424$$`],
        ['Today', T`$$e^{-0.05}(0.5097\cdot 0.933 + 0.4903\cdot 12.424) = 6.246$$`]]],
      ['American put (3 points)', 'The same as an American option. Where is exercise worthwhile? Price?', [
        ['Lower node: S = 37.04', T`$$52 - 37.04 = 14.96 \gt 12.42:\ \text{exercise}$$`],
        ['Today', T`$$e^{-0.05}(0.5097\cdot 0.933 + 0.4903\cdot 14.96) = 7.43$$`]]],
      ['Currency (3 points)', 'Exchange rate volatility 12%, domestic rate 5%, foreign 7%, Δt = 0.25. u, d, p?', [
        ['u, d', T`$$1.0618;\quad 0.9418$$`],
        ['a', T`$$e^{-0.005} = 0.99501$$`],
        ['p', T`$$\frac{0.99501 - 0.9418}{0.1201} = 0.443$$`]]],
    ],
    mcq: [
      ['The option price in the binomial model does not depend on:', ['the actual probability of a rise', 'volatility', 'the interest rate', 'the exercise price'], 0, 'It is already contained in the share price. The other three appear in the formulas.'],
      ['S = 50, afterwards 60 or 40, call K = 50. Delta:', ['0.5', '1.0', '0.25', '0.2'], 0, '(10 − 0) / (60 − 40).'],
      ['u = 1.1, d = 0.9, growth factor for the period 1.02. Risk-neutral probability of a rise:', ['0.60', '0.50', '0.52', '0.40'], 0, '(1.02 − 0.9) / (1.1 − 0.9).'],
      ['In a risk-neutral world the expected return of a share is:', ['the riskless rate', 'the return according to the CAPM', 'zero', 'the dividend yield'], 0, 'Nobody demands a premium for risk there. Option prices calculated in this way are nevertheless valid in the real world.'],
      ['With rising volatility in the tree:', ['u becomes larger and d smaller', 'u and d both become larger', 'only p changes', 'the interest rate rises'], 0, 'The steps go further apart: u = e^(σ√Δt), d = 1/u.'],
      ['With American options, at each node one uses:', ['the larger of continuation value and exercise value', 'the smaller of the two', 'always the exercise value', 'the average'], 0, 'The holder chooses what is better for them.'],
      ['For an option on a futures contract the growth factor a equals:', ['1', 'e^{rΔt}', 'e^{−rΔt}', 'u'], 0, 'A futures requires no investment, so its expected change in the risk-neutral world is zero.'],
      ['Delta of a put lies between:', ['−1 and 0', '0 and 1', '−1 and 1', '1 and 2'], 0, 'If the share rises, a put falls, but at most by the same amount.'],
      ['p is calculated to be 1.08. This means:', ['the assumed prices permit arbitrage', 'a rise is certain', 'the option is worthless', 'volatility is zero'], 0, 'The riskless growth would then exceed the upper outcome: one would sell the share short and invest the money.'],
      ['As the number of steps increases, the price of a European option in the tree approaches:', ['the Black–Scholes–Merton price', 'its intrinsic value', 'zero', 'the share price'], 0, 'The distribution of prices then becomes lognormal, exactly as that model assumes.'],
      ['f_u = 8, f_d = 2, p = 0.6, discount factor 0.98. Option price:', ['5.49', '5.60', '4.90', '9.80'], 0, '0.98 · (0.6 · 8 + 0.4 · 2) = 0.98 · 5.6.'],
      ['Hedging in a tree with several steps is called dynamic because:', ['delta changes from node to node', 'the exercise price changes', 'interest is variable', 'the option is American'], 0, 'After each step the number of shares has to be adjusted.'],
    ],
    sum: {
      formulas: [['delta', T`$\tfrac{f_u-f_d}{S_0u-S_0d}$`, ''], ['steps', T`$u=e^{\sigma\sqrt{\Delta t}},\ d=1/u$`, ''], ['probability', T`$p=\tfrac{a-d}{u-d}$`, 'a by underlying'], ['value', T`$e^{-r\Delta t}[pf_u+(1-p)f_d]$`, 'American: max with exercise']],
      mistakes: [['p = actual probability.', 'Only in the risk-neutral world.'], ['Checking exercise only at the end.', 'At every node.'], ['√Δt forgotten.', 'Volatility is per year.'], ['Futures: discount factor 1.', 'Only growth is 1; discounting stays.']],
      terms: [['node', 'point in the tree'], ['Cox–Ross–Rubinstein', 'the usual choice of u and d'], ['continuation value', 'value if not exercised'], ['dynamic hedging', 'constant adjustment'], ['recombining', 'paths meet again']],
      goals: [['One step, delta', '<a href="#bi-rep">Part 1</a>, T1, P1'], ['Volatility, convergence', '<a href="#bi-rn">Part 2</a>, T2, T3, P2'], ['Two steps, European and American', '<a href="#bi-am">Part 3</a>, T4, P3, P4'], ['Dividends, indices, currencies, futures', '<a href="#bi-oth">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/nonparallel">Modelling Non-Parallel Term Structure Shifts and Hedging</a>. Next: <a href="#/frm1vrm/bsm">The Black–Scholes–Merton Model</a>.',
    },
    defs: { f: ['Option value', ''], fu: ['Option value after a rise', ''], fd: ['Option value after a fall', ''], p: ['Risk-neutral probability of a rise', ''], u: ['Factor for a rise', ''], d: ['Factor for a fall', ''], r: ['Riskless rate, continuous', ''], dt: ['Length of a step in years', ''], s: ['Volatility a year', ''], S0: ['Share price today', ''], De: ['Delta: number of shares per option', ''] },
    symbols: [['f', 'f'], ['f_u', 'fu'], ['f_d', 'fd'], ['p', 'p'], ['u', 'u'], ['d', 'd'], [T`\sigma`, 's'], ['S_0', 'S0'], [T`\Delta t`, 'dt']],
    terms: [['volatility smile', 'Implied volatility depends on the exercise price.'], ['stochastic calculus', 'Mathematics of random processes in continuous time.'], ['CAPM', 'Model linking expected return and beta.']],
  });
})();
