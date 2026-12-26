/* FRM Part I · Valuation and Risk Models · The Black–Scholes–Merton Model
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, bs = (S, K, r, q, s, t, c = 1) => { if (t <= 0 || s <= 0) return Math.max(0, c * (S * Math.exp(-q * t) - K * Math.exp(-r * t))); const a = (Math.log(S / K) + (r - q + s * s / 2) * t) / (s * Math.sqrt(t)), b = a - s * Math.sqrt(t); return c * (S * Math.exp(-q * t) * N(c * a) - K * Math.exp(-r * t) * N(c * b)); };
  function vizLog(root) {
    const f = frame(root, 'Lognormal share prices', 'Share at 40 today.');
    const m = slider(f.ctr, { label: 'Expected return μ a year', min: -0.1, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility σ', min: 0.05, max: 0.8, step: 0.01, value: 0.25, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Years', min: 0.25, max: 5, step: 0.25, value: 1, format: n2 }, upd);
    function upd() {
      const a = Math.log(40) + (m.value - s.value ** 2 / 2) * t.value, b = s.value * Math.sqrt(t.value), g = x => Math.exp(-(((Math.log(x) - a) / b) ** 2) / 2) / (x * b * Math.sqrt(2 * Math.PI)), lo = Math.exp(a - 1.96 * b), hi = Math.exp(a + 1.96 * b), E = 40 * Math.exp(m.value * t.value), xm = Math.max(hi * 1.2, 60), X = linspace(xm / 300, xm, 160), Y = X.map(g);
      draw(f.plot, { height: 210, x: { domain: [0, xm], label: 'Share price', format: n0 }, y: { domain: [0, Math.max(...Y) * 1.1], label: 'Density', format: n2 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'vline', value: Math.exp(a), color: C2 }, { type: 'vline', value: E, color: C4 }] });
      f.out.innerHTML = `<span>Median: <b>${n2(Math.exp(a))}</b></span><span>Expected value: <b>${n2(E)}</b></span><span>95% range: <b>${n2(lo)}</b> to <b>${n2(hi)}</b></span>`;
      explain(f.calc, [
        ['Distribution:', T`\ln S_T \sim \phi\!\left[\ln 40 + \left(${F(m.value, 2)} - \tfrac{${F(s.value, 2)}^2}{2}\right)${F(t.value, 2)},\ ${F(b, 3)}^2\right] = \phi(${F(a, 4)},\ ${F(b, 3)}^2)`],
        ['Range:', T`e^{${F(a, 4)} \pm 1.96\cdot ${F(b, 3)}}`],
        ['Expected value:', T`40e^{${F(m.value, 2)}\cdot ${F(t.value, 2)}} = ${F(E, 2)}`],
        ['Average continuously compounded return is only', T`\mu - \tfrac{\sigma^2}{2} = ${PP(m.value - s.value ** 2 / 2, 2)}`],
      ]);
    }
    upd();
  }

  function vizHist(root) {
    const f = frame(root, 'Historical volatility from prices', 'Artificial daily closing prices with known true volatility.');
    let sd = 4; button(f, 'New sample', () => { sd++; upd(); });
    const n = slider(f.ctr, { label: 'Number of days', min: 10, max: 250, step: 10, value: 60, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'True volatility a year', min: 0.1, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const R = rng(sd), P0 = [50]; for (let i = 0; i < n.value; i++) P0.push(P0[i] * Math.exp(v.value / Math.sqrt(252) * normal(R))); const u = P0.slice(1).map((p, i) => Math.log(p / P0[i])), m = mean(u), s = Math.sqrt(u.reduce((a, x) => a + (x - m) ** 2, 0) / (u.length - 1)), y = s * Math.sqrt(252), se = y / Math.sqrt(2 * n.value);
      draw(f.plot, { height: 180, x: { domain: [0, n.value], label: 'Day', format: n0 }, y: { domain: [Math.min(...P0) - 1, Math.max(...P0) + 1], label: 'Price', format: n0 }, series: [{ type: 'line', data: P0.map((p, i) => [i, p]), color: C1, width: 2 }] });
      f.out.innerHTML = `<span>Estimate: <b>${p1(y)}</b> a year</span><span>Standard error: <b>${p1(se)}</b></span><span>Realised return of the period: <b>${h1(P0[n.value] / 50 - 1)}</b></span>`;
      explain(f.calc, [
        ['Daily return:', T`u_i = \ln\frac{S_i}{S_{i-1}};\quad \text{e.g. } \ln\frac{${F(P0[1], 2)}}{50} = ${F(u[0], 5)}`],
        ['Daily standard deviation times √252:', T`${F(s, 5)}\cdot\sqrt{252} = ${P(y, 1)}`],
        ['Standard error:', T`\frac{\hat\sigma}{\sqrt{2n}} = \frac{${F(y, 3)}}{\sqrt{${F(2 * n.value, 0)}}} = ${P(se, 1)}`],
        ['One counts trading days, since volatility is much greater when exchanges are open.', null],
      ]);
    }
    upd();
  }

  function vizBs(root) {
    const f = frame(root, 'The Black–Scholes–Merton calculator', 'For shares, indices (q), currencies (q = foreign rate) and futures (q = r, S = futures price).');
    const S = slider(f.ctr, { label: 'S₀', min: 20, max: 80, step: 1, value: 42, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'K', min: 20, max: 80, step: 1, value: 40, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'r', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'q', min: 0, max: 0.12, step: 0.005, value: 0, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'σ', min: 0.05, max: 0.8, step: 0.01, value: 0.25, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'T (years)', min: 0.05, max: 3, step: 0.05, value: 0.5, format: n2 }, upd);
    function upd() {
      const v = s.value * Math.sqrt(t.value), a = (Math.log(S.value / K.value) + (r.value - q.value + s.value ** 2 / 2) * t.value) / v, b = a - v, c = bs(S.value, K.value, r.value, q.value, s.value, t.value), p = bs(S.value, K.value, r.value, q.value, s.value, t.value, -1), X = linspace(20, 80, 60);
      draw(f.plot, { height: 200, x: { domain: [20, 80], label: 'Share price', format: n0 }, y: { domain: [0, 45], label: 'Option price', format: n0 }, legend: [{ label: 'call', color: C1 }, { label: 'put', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, bs(x, K.value, r.value, q.value, s.value, t.value)]).filter(z => z[1] <= 45), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, bs(x, K.value, r.value, q.value, s.value, t.value, -1)]).filter(z => z[1] <= 45), color: C2, width: 3 }, { type: 'vline', value: S.value, color: MUTED }] });
      f.out.innerHTML = `<span>Call: <b>${n3(c)}</b></span><span>Put: <b>${n3(p)}</b></span><span>Probability of exercise of the call (risk-neutral): <b>${p1(N(b))}</b></span>`;
      explain(f.calc, [
        ['First number:', T`d_1 = \frac{\ln\frac{${F(S.value, 0)}}{${F(K.value, 0)}} + \left(${F(r.value, 3)} - ${F(q.value, 3)} + \frac{${F(s.value, 2)}^2}{2}\right)${F(t.value, 2)}}{${F(s.value, 2)}\sqrt{${F(t.value, 2)}}} = ${F(a, 4)}`],
        ['Second:', T`d_2 = d_1 - ${F(v, 4)} = ${F(b, 4)}`],
        ['Call:', T`${F(S.value, 0)}e^{-${F(q.value * t.value, 4)}}\cdot ${F(N(a), 4)} - ${F(K.value, 0)}e^{-${F(r.value * t.value, 4)}}\cdot ${F(N(b), 4)} = ${F(c, 3)}`],
        ['Put, with N(−d):', T`${F(K.value, 0)}e^{-${F(r.value * t.value, 4)}}\cdot ${F(N(-b), 4)} - ${F(S.value, 0)}e^{-${F(q.value * t.value, 4)}}\cdot ${F(N(-a), 4)} = ${F(p, 3)}`],
      ]);
    }
    upd();
  }

  function vizImp(root) {
    const f = frame(root, 'Implied volatility: calculating backwards', 'Call with S = 50, K = 52, r = 4%, four months.');
    const c = slider(f.ctr, { label: 'Market price of the call', min: 0.3, max: 12, step: 0.05, value: 2.5, format: n2 }, upd);
    function upd() {
      const g = s => bs(50, 52, 0.04, 0, s, 1 / 3); let a = 0.001, b = 3; const L = []; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (i < 6) L.push([n0(i + 1), p1(m), n3(g(m)), g(m) > c.value ? 'too high' : 'too low']); if (g(m) > c.value) b = m; else a = m; } const v = (a + b) / 2, X = linspace(0.02, 1.2, 60);
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 170, x: { domain: [0, 1.2], label: 'Volatility', format: p0 }, y: { domain: [0, 14], label: 'Call price', format: n0 }, series: [{ type: 'line', data: X.map(s => [s, g(s)]).filter(z => z[1] <= 14), color: C1, width: 3 }, { type: 'hline', value: c.value, color: MUTED }, { type: 'points', data: [[Math.min(1.2, v), c.value]], color: C2, r: 7 }] });
      f.plot.querySelector('.b').innerHTML = table(['Trial', 'Volatility', 'Price', ''], L);
      f.out.innerHTML = `<span>Implied volatility: <b>${p2(v)}</b></span>`;
      explain(f.calc, [
        ['The formula cannot be solved for σ, but the price rises steadily with σ. One halves the interval until the price fits:', T`c(\sigma) = ${F(c.value, 2)} \Rightarrow \sigma = ${P(v, 2)}`],
        ['Options are often quoted by implied volatility, because it changes less than the price. The VIX summarises it for the S&P 500.', null],
      ]);
    }
    upd();
  }

  function vizDiv(root) {
    const f = frame(root, 'Dividends: price and early exercise of a call', 'Share at 60, exercise price 55, r = 4%, volatility 25%, six months; one dividend.');
    const D = slider(f.ctr, { label: 'Dividend', min: 0, max: 5, step: 0.1, value: 1.5, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Paid in months', min: 0.5, max: 5.5, step: 0.5, value: 5, format: n1 }, upd);
    function upd() {
      const x = t.value / 12, V = D.value * Math.exp(-0.04 * x), e = bs(60 - V, 55, 0.04, 0, 0.25, 0.5), k = 55 * (1 - Math.exp(-0.04 * (0.5 - x))), bl = Math.max(e, bs(60, 55, 0.04, 0, 0.25, x));
      f.plot.innerHTML = bars([{ label: 'European without dividend', w: bs(60, 55, 0.04, 0, 0.25, 0.5) * 9, color: MUTED, text: n3(bs(60, 55, 0.04, 0, 0.25, 0.5)) }, { label: 'European with dividend', w: e * 9, color: C1, text: n3(e) }, { label: 'American, Black’s approximation', w: bl * 9, color: C2, text: n3(bl) }]);
      f.out.innerHTML = `<span>Dividend <b>${n2(D.value)}</b> against interest saved on K <b>${n2(k)}</b></span><span><b>${D.value <= k ? 'Early exercise is never optimal' : 'Early exercise just before the ex-dividend day may be optimal'}</b></span>`;
      explain(f.calc, [
        ['Subtract the present value of the dividend from the share price:', T`60 - ${F(D.value, 1)}e^{-0.04\cdot ${F(x, 3)}} = ${F(60 - V, 3)}`],
        ['No early exercise if', T`D \le K\left(1 - e^{-r(T-t)}\right) = 55\left(1 - e^{-0.04\cdot ${F(0.5 - x, 3)}}\right) = ${F(k, 3)}`],
        ['Black’s approximation: the larger of two European prices, one until the end and one until just before the dividend.', T`\max(${F(e, 3)},\ ${F(bs(60, 55, 0.04, 0, 0.25, x), 3)})`],
      ]);
    }
    upd();
  }

  function vizWar(root) {
    const f = frame(root, 'Warrants and dilution', 'Company with 5 million shares at 50, volatility 30%, r = 4%. It issues warrants free of charge with K = 55 and five years.');
    const M = slider(f.ctr, { label: 'Number of warrants (million)', min: 0.1, max: 5, step: 0.1, value: 1, format: n1 }, upd);
    const K = slider(f.ctr, { label: 'Exercise price', min: 40, max: 80, step: 1, value: 55, format: n0 }, upd);
    function upd() {
      const c = bs(50, K.value, 0.04, 0, 0.3, 5), w = 5 / (5 + M.value) * c, cost = w * M.value;
      f.plot.innerHTML = bars([{ label: 'Exchange-traded call', w: c * 4, color: MUTED, text: n3(c) }, { label: 'Warrant', w: w * 4, color: C1, text: n3(w) }, { label: 'Fall of the share price', w: cost / 5 * 4, color: C2, text: n3(cost / 5) }]);
      f.out.innerHTML = `<span>Total cost of the issue: <b>${n2(cost)} million</b></span><span>Share price after the announcement: <b>${n2(50 - cost / 5)}</b></span>`;
      explain(f.calc, [
        ['Dilution factor:', T`\frac{N}{N+M} = \frac{5}{5 + ${F(M.value, 1)}} = ${F(5 / (5 + M.value), 4)}`],
        ['Warrant:', T`${F(5 / (5 + M.value), 4)}\cdot ${F(c, 3)} = ${F(w, 3)}`],
        ['Cost to existing shareholders per share:', T`\frac{${F(M.value, 1)}\cdot ${F(w, 3)}}{5} = ${F(cost / 5, 3)}`],
        ['If the issue brings no benefit such as motivated staff, an efficient market reduces the price by this amount as soon as it learns of it.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1vrm/bsm', level: 'F1', lesson: true,
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 15',
    title: 'The Black–Scholes–Merton Model',
    lead: 'What is the right to buy a share worth? This chapter answers the question with one small example, from two possible prices up to the famous formula and its derivation. After the lesson come the exam tools: dividends, warrants, implied volatility, problems and a test.',
    tex: T`c = S_0\,\htmlClass{c-beta}{N(d_1)} - Ke^{-rT}\,\htmlClass{c-prem}{N(d_2)}`,
    legend: [['c-beta', 'delta: shares held in the hedge'], ['c-prem', 'risk-neutral probability of exercise']],
    story: [
      ['bs-log', '<path d="M10 54 C20 52 26 10 40 10 C58 10 66 48 110 53" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 56 H110" stroke="currentColor" stroke-width="4"/>', 'Lognormal prices', 'Never below zero'],
      ['bs-form', '<rect x="16" y="8" width="88" height="48" fill="none" stroke="currentColor" stroke-width="5"/><text x="60" y="42" font-size="26" text-anchor="middle" fill="var(--hero-accent)" font-weight="700">N(d)</text>', 'The formula', 'Five numbers, one price'],
      ['bs-imp', '<path d="M104 32 H28 M42 18 L26 32 L42 46" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><text x="16" y="42" font-size="26" text-anchor="middle" fill="currentColor">σ</text>', 'Implied volatility', 'The formula backwards'],
      ['bs-div', '<circle cx="30" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="30" cy="32" r="7" fill="var(--hero-accent)"/><path d="M62 14 H100 L108 24 V52 H62 Z M72 28 H96 M72 38 H96" fill="none" stroke="currentColor" stroke-width="4.5"/>', 'Dividends and warrants', 'Extensions'],
    ],
    secs: [
      ['bs-theory', '0. The lesson', 'What is an option worth, and why?', ''],
      ['bs-log', '1. Lognormal prices', 'Never below zero', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Price at T</span>$$\ln S_T \sim \phi\!\left[\ln S_0 + \left(\mu - \tfrac{\sigma^2}{2}\right)T,\ \sigma^2T\right]$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Continuous return a year</span>$$x \sim \phi\!\left(\mu - \tfrac{\sigma^2}{2},\ \tfrac{\sigma^2}{T}\right)$$</div></div>
<viz vizLog>
<p>Example of the difference: returns of +50% and −50% average zero, but 100 becomes 75. The realised return over several years is a geometric average and lies about σ²/2 below the arithmetic one.</p>
<viz vizHist>`],
      ['bs-form', '2. The formula', 'Five numbers, one price', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Call</span>$$c = S_0e^{-qT}N(d_1) - Ke^{-rT}N(d_2)$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Put</span>$$p = Ke^{-rT}N(-d_2) - S_0e^{-qT}N(-d_1)$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">With</span>$$d_1 = \frac{\ln(S_0/K) + (r - q + \sigma^2/2)T}{\sigma\sqrt T},\quad d_2 = d_1 - \sigma\sqrt T$$</div></div>
<table class="t"><thead><tr><th>Underlying</th><th>Insert</th></tr></thead><tbody>
<tr><td>Share without dividends</td><td>q = 0</td></tr>
<tr><td>Share with known dividends</td><td>S₀ minus present value of dividends, q = 0</td></tr>
<tr><td>Index</td><td>q = dividend yield</td></tr>
<tr><td>Currency</td><td>q = foreign riskless rate</td></tr>
<tr><td>Futures</td><td>S₀ = futures price, q = r (Black’s model)</td></tr>
</tbody></table>
<viz vizBs>`],
      ['bs-imp', '3. Implied volatility', 'The formula backwards', T`
<viz vizImp>`],
      ['bs-div', '4. Dividends and warrants', 'Extensions', T`
<viz vizDiv>
<table class="t"><thead><tr><th>American option</th><th>Early exercise</th></tr></thead><tbody>
<tr><td>Call without dividends</td><td>never</td></tr>
<tr><td>Call with dividends</td><td>only immediately before an ex-dividend day, most often the last one</td></tr>
<tr><td>Put</td><td>possible at any time; dividends make it less attractive</td></tr>
</tbody></table>
<viz vizWar>
<p>The CFA view with interpretation of the formula’s components: <a href="#/cfa2der/claims">Contingent claims</a>.</p>`],
      ['bs-prac', 'In practice', 'Quoting an option on request', T`
<ol class="steps">
<li><b>Understand the request</b><span class="who">trader</span><p>Put on 200,000 shares, seven months, K = 85% of the price.</p></li>
<li><b>Take the inputs</b><span class="who">trader</span><p>Price, rate, dividends until then from analysts’ estimates.</p></li>
<li><b>Look up volatility</b><span class="who">trader</span><p>Exchange options with similar K and date: 31% and 32%, interpolated 31.4%.</p></li>
<li><b>Calculate</b><span class="who">system</span><p>Tree instead of formula, as it is American.</p></li>
<li><b>Add margin</b><span class="who">trader</span><p>One volatility point for hedging costs and uncertainty.</p></li>
<li><b>Quote</b><span class="who">sales</span><p>Price firm for 30 seconds.</p></li>
<li><b>Hedge at once</b><span class="who">trader</span><p>Sell delta shares, buy exchange options against vega.</p></li>
<li><b>Record</b><span class="who">back office</span><p>Including the volatility used: basis for daily valuation.</p></li>
</ol>`],
    ],
    viz: { vizLog, vizHist, vizBs, vizImp, vizDiv, vizWar },
    qa: [
      ['Explain the lognormal property of share prices and the two different expected returns.', 'In the model the logarithm of the price is normally distributed, so prices are always positive and the distribution is skewed to the right. The expected price grows with μ, but the average continuously compounded return realised over a longer period is μ − σ²/2. The difference arises because fluctuation lowers the geometric average.', ['ln S normal', 'expected price: μ', 'realised: μ − σ²/2']],
      ['Which assumptions underlie the Black–Scholes–Merton model, and which are violated?', 'Lognormal prices with constant μ and σ, continuous costless trading with short selling, no dividends in the basic version, constant riskless rate, no arbitrage, European exercise. In reality volatility fluctuates and depends on exercise price and maturity, prices jump, and hedging costs money. That is why traders use the formula with a different volatility for each option.', ['constant volatility', 'no costs, continuous', 'smile, jumps']],
      ['What do N(d₁) and N(d₂) mean?', 'N(d₂) is the probability in the risk-neutral world that a call will be exercised; K·e^{−rT}·N(d₂) is therefore the present value of the expected payment of the exercise price. S₀·N(d₁) is the present value of the expected share received on exercise, and N(d₁) is also delta, the number of shares needed to hedge.', ['risk-neutral probability of exercise', 'delta', 'present values']],
      ['How is implied volatility calculated, and what is it used for?', 'One inserts the market price and looks by trial for the volatility at which the formula gives this price; that is possible since the price rises with volatility. It shows the market’s opinion, serves as a quotation, and is used to value less liquid options consistently with liquid ones. Different exercise prices give different values, which contradicts the model.', ['solve numerically', 'market opinion', 'consistent pricing']],
      ['How do dividends affect valuation and early exercise?', 'For European options one subtracts the present value of dividends from the share price or uses the dividend yield. An American call may be worth exercising immediately before an ex-dividend day if the dividend exceeds the interest on the exercise price for the remaining time. American puts are exercised less readily, because after the dividend the share price is lower.', ['S₀ − PV(D)', 'D > K(1 − e^{−r(T−t)})', 'just before the ex-day']],
    ],
    probs: [
      ['Distribution (3 points)', 'S = 40, μ = 12%, σ = 25%, one year. 95% range of the price? Expected price?', [
        ['Parameters', T`$$\ln 40 + 0.12 - 0.03125 = 3.7776;\quad 0.25$$`],
        ['Range', T`$$e^{3.7776 \pm 0.49} = 26.78\ \text{to}\ 71.36$$`],
        ['Expected', T`$$45.10$$`]]],
      ['Formula (4 points)', 'S = 42, K = 40, r = 5%, σ = 25%, six months. Call and put?', [
        ['d₁, d₂', T`$$0.5058;\quad 0.3290$$`],
        ['N', T`$$0.6935;\quad 0.6289$$`],
        ['Call', T`$$42\cdot 0.6935 - 39.012\cdot 0.6289 = 4.59$$`],
        ['Put', T`$$4.59 + 39.01 - 42 = 1.60$$`]]],
      ['Dividend (3 points)', 'The same share pays a dividend of 1.00 in two months. Price to be inserted? Is early exercise of an American call possibly optimal?', [
        ['Price', T`$$42 - e^{-0.05/6} = 41.008$$`],
        ['Limit', T`$$40(1 - e^{-0.05/3}) = 0.661 \lt 1:\ \text{possibly yes}$$`]]],
      ['Historical volatility (2 points)', 'Daily standard deviation of log returns from 90 days: 1.6%. Yearly volatility and standard error?', [
        ['Yearly', T`$$1.6\%\sqrt{252} = 25.4\%$$`],
        ['Error', T`$$25.4\%/\sqrt{180} = 1.9\%$$`]]],
      ['Warrants (3 points)', '5 million shares, 1 million warrants, corresponding call worth 14.61. Value of a warrant, total cost, fall of the share price?', [
        ['Warrant', T`$$\tfrac56\cdot 14.61 = 12.18$$`],
        ['Cost', T`$$12.18\ \text{million}$$`],
        ['Per share', T`$$2.44$$`]]],
    ],
    mcq: [
      ['Which variable does NOT appear in the Black–Scholes–Merton formula?', ['the expected return of the share', 'volatility', 'the riskless rate', 'time to expiration'], 0, 'It would influence option and share alike and is already contained in the share price.'],
      ['Expected return 14%, volatility 40%. Expected continuously compounded return realised over many years:', ['6%', '14%', '10%', '−2%'], 0, '14% − 0.16/2 = 6%. High volatility costs growth.'],
      ['N(d₂) = 0.40 means:', ['the call will be exercised with 40% probability in the risk-neutral world', 'one needs 0.40 shares to hedge', 'volatility is 40%', 'the option costs 0.40'], 0, 'The number of shares would be N(d₁). In the real world the probability is usually higher.'],
      ['The implied volatility of an option rises. Its price, other things equal:', ['rises', 'falls', 'stays the same', 'becomes zero'], 0, 'Price and volatility are linked one to one; both calls and puts become dearer.'],
      ['For European options on currencies, q is replaced by:', ['the foreign riskless rate', 'the domestic riskless rate', 'zero', 'the inflation rate'], 0, 'The holder of the currency receives this interest, just like dividends.'],
      ['In Black’s model for options on futures one sets:', ['q = r', 'q = 0', 'r = 0', 'σ = 0'], 0, 'The futures price has no expected growth in the risk-neutral world: r − q = 0.'],
      ['σ = 20% a year. Standard deviation of the return over one month:', ['5.8%', '1.7%', '20%', '6.9%'], 0, '20% · √(1/12). Dividing by 12 would be wrong, because variances grow with time, not standard deviations.'],
      ['Early exercise of an American call with dividend D shortly before expiration is excluded if:', ['D ≤ K(1 − e^{−r(T−t)})', 'D > K', 'volatility is high', 'the call is in the money'], 0, 'Then the interest saved on the exercise price is worth more than the dividend forgone.'],
      ['A company issues 2 million warrants with 8 million existing shares; an identical call is worth 5. Value of a warrant:', ['4.00', '5.00', '1.25', '6.25'], 0, '8 / (8 + 2) · 5. The gain is shared with new shares.'],
      ['Yearly volatility is calculated from daily returns with the factor:', ['√252', '252', '√365', '1/252'], 0, 'One counts trading days, as little happens on weekends.'],
      ['The put price can be found from the call price with:', ['put–call parity', 'the CAPM', 'the lognormal distribution', 'the VIX'], 0, 'p = c + K·e^{−rT} − S·e^{−qT}, independently of any model.'],
      ['A share price in the model can never become negative because:', ['its logarithm is normally distributed', 'volatility is constant', 'dividends are excluded', 'the interest rate is positive'], 0, 'e to any power is positive. A normal distribution of the price itself would permit negative prices.'],
    ],
    sum: {
      formulas: [['d₁', T`$\tfrac{\ln(S_0/K)+(r-q+\sigma^2/2)T}{\sigma\sqrt T}$`, 'd₂ = d₁ − σ√T'], ['call', T`$S_0e^{-qT}N(d_1)-Ke^{-rT}N(d_2)$`, ''], ['no early exercise', T`$D\le K(1-e^{-r(T-t)})$`, 'call'], ['warrant', T`$\tfrac{N}{N+M}\,c$`, '']],
      mistakes: [['T in months.', 'In years.'], ['N(d₂) is the real probability.', 'The risk-neutral one.'], ['Dividing volatility by 12.', 'By √12.'], ['Subtracting dividends after expiration.', 'Only those during the life.']],
      terms: [['Black’s approximation', 'larger of two European prices'], ['geometric average', 'average growth including fluctuation'], ['log return', 'ln(S_i/S_{i−1})'], ['smile', 'implied volatility by exercise price'], ['ex-dividend day', 'from here without dividend']],
      goals: [['Why the price is what it is: hedge, recipe, derivation', '<a href="#bs-theory">The lesson</a>'], ['Lognormal, realised return, historical volatility', '<a href="#bs-log">Part 1</a>, T1, P1, P4'], ['Assumptions, formula, underlyings', '<a href="#bs-theory">The lesson</a>, <a href="#bs-form">Part 2</a>, T2, T3, P2'], ['Implied volatility', '<a href="#bs-imp">Part 3</a>, T4'], ['Dividends, American options, warrants', '<a href="#bs-div">Part 4</a>, T5, P3, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/binomial">Binomial Trees</a>. Next: <a href="#/frm1vrm/greeks">Option Sensitivity Measures: The Greeks</a>.',
    },
    defs: {
      c: ['Price of the European call, c', 'What the right to buy at expiration is worth today.'], p: ['Price of the European put, p', 'What the right to sell at expiration is worth today.'],
      S0: ['Share price today, S₀', 'The market price of the underlying at the time of valuation.'], ST: ['Share price at expiration, S_T', 'Unknown today, so it is a random number.'], Si: ['Closing price of day i', 'The price of the share at the end of day number i.'], Sj: ['Closing price of the day before', 'The price of the share one trading day before day i.'], u: ['Log return of day i', 'The logarithm of the price divided by the price of the day before. Nearly the same as the percentage change.'],
      K: ['Exercise price, K', 'The price fixed in the contract, at which the holder may buy or sell.'], r: ['Riskless rate, r', 'The yearly interest on a loan without default risk, continuously compounded.'], q: ['Dividend yield, q', 'The yearly income of the underlying as a percentage of its price. For a currency it is the foreign interest rate.'],
      T: ['Time to expiration, T', 'In years. Six months are 0.5.'], t: ['Time t', 'The moment at which the dividend is paid, in years from today. T − t is the time left after it.'], s: ['Volatility, σ', 'The standard deviation of the yearly return of the share, continuously compounded.'], sh: ['Estimated volatility', 'The hat means: calculated from a sample of past prices, so it has an error.'],
      mu: ['Expected return, μ', 'What the share is expected to earn in a year. It does not appear in the option formula.'], N: ['Normal probability N( )', 'The probability that a standard normal number is below the value in the brackets.'], N1: ['N(d₁)', 'The share factor: S₀·N(d₁) is the value today of the share, counted only when you exercise. At the same time delta, the number of shares in the hedge.'], N2: ['N(d₂)', 'The probability, in the risk-neutral world, that the call is exercised.'], N1m: ['N(−d₁)', 'Equal to 1 − N(d₁): the share factor of the put.'], N2m: ['N(−d₂)', 'Equal to 1 − N(d₂): the probability, in the risk-neutral world, that the put is exercised.'],
      d1: ['d₁', 'd₂ plus σ√T.'], d2: ['d₂', 'How many widths of the bell curve the exercise price lies below the middle outcome.'], e: ['e = 2.71828…', 'The base of continuous growth. e^(−rT) converts money paid at time T into today’s money.'], ln: ['Natural logarithm, ln', 'The opposite of e to a power. It turns multiplication into addition.'],
      phi: ['Normal distribution φ[ , ]', 'The first number in the brackets is the average, the second the variance.'], x: ['Continuous return a year, x', 'The yearly growth rate that leads from S₀ to S_T. In N(x): any number.'], n: ['Number of days, n', 'How many daily returns were used for the estimate.'], D: ['Dividend, D', 'The amount paid per share.'], max: ['max', 'The larger of the numbers in the brackets.'], M: ['Number of warrants, M', 'Each gives the right to one new share.'], Ns: ['Number of existing shares, N', 'The shares that exist before the warrants are exercised.'],
    },
    symbols: [['c', 'c'], ['p', 'p'], ['S_0', 'S0'], ['S_T', 'ST'], ['S_i', 'Si'], ['S_{i-1}', 'Sj'], ['u_i', 'u'], ['K', 'K'], ['r', 'r'], ['q', 'q'], ['T', 'T'], ['t', 't'], [T`\sigma`, 's'], [T`\hat\sigma`, 'sh'], [T`\mu`, 'mu'], ['N', 'N'], ['N(d_1)', 'N1'], ['N(d_2)', 'N2'], ['N(-d_1)', 'N1m'], ['N(-d_2)', 'N2m'], ['d_1', 'd1'], ['d_2', 'd2'], [/(?<![A-Za-z\\])e(?=\^)|(?<=\dK?|K|S_0)e(?=\^)/, 'e'], [T`\ln`, 'ln'], [T`\phi`, 'phi'], ['x', 'x'], ['n', 'n'], ['D', 'D'], [T`\max`, 'max'], ['M', 'M'], [/(?<=\\t?frac\{)N(?=\}\{N)|(?<=\}\{)N(?=\+M)/, 'Ns']],
    terms: [['implied volatility', 'The volatility that must be entered in the formula to get the market price of the option.'], ['historical volatility', 'Estimated from past prices.'], ['volatility', 'The standard deviation of the yearly return of the share.'], ['risk-neutral', 'Calculated as if every asset grew on average at the riskless rate. Correct for pricing, not a forecast.'], ['lognormal', 'The logarithm of the price is normally distributed, so the price can never be negative.'], ['delta', 'Change of the option price if the share rises by 1; also the number of shares in the hedge.'], ['dilution', 'The value of the company is spread over more shares.'], ['put–call parity', 'c + K·e^(−rT) = p + S₀·e^(−qT).'], ['warrant', 'A call written by the company itself; on exercise it issues new shares.'], ['standard error', 'The typical error of an estimate from a sample.'], ['smile', 'Implied volatility differs between exercise prices.'], ['geometric average', 'Average growth, including the loss caused by fluctuation.'], ['dividend yield', 'Dividends of a year as a percentage of the price.'], ['Black’s model', 'The same formula for futures and forwards.'], ['early exercise', 'Using an American option before its last day.'], ['American', 'Can be exercised on any day until expiration.'], ['European', 'Can be exercised only on the last day.'], ['arbitrage', 'A gain without risk and without own money.'], ['vega', 'Change of the option price if volatility rises by one percentage point.'], ['ex-dividend day', 'From this day the buyer no longer receives the dividend.'], ['random walk', 'Movement in random, independent steps.']],
  });
})();
