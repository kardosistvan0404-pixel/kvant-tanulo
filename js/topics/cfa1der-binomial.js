/* CFA Level I · Derivatives · Reading 75: Valuing a Derivative Using a One-Period Binomial Model
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, bars, table } = KT.tools;
  const OP = ['call', 'put'];

  function vizHedge(root) {
    const f = frame(root, 'Look for the riskless portfolio', 'Share: 100 today, in a year 130 or 80. Exercise price 105. Find how many shares belong to one option.');
    const o = slider(f.ctr, { label: 'Option', min: 0, max: 1, step: 1, value: 0, format: x => ['short call', 'long put'][x] }, upd);
    const h = slider(f.ctr, { label: 'Number of shares h', min: 0, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const call = !o.value, cu = call ? 25 : 0, cd = call ? 0 : 25, sg = call ? -1 : 1, U = h.value * 130 + sg * cu, D = h.value * 80 + sg * cd, k = 80 / 130;
      f.plot.innerHTML = bars([{ label: 'If 130', w: Math.max(0, U) * k, color: C3, text: n1(U) }, { label: 'If 80', w: Math.max(0, D) * k, color: C2, text: n1(D) }]);
      const ok = Math.abs(U - D) < 0.01;
      f.out.innerHTML = `<span>Difference: <b>${n1(U - D)}</b></span><span>${ok ? 'Riskless! It is worth the same in both cases' : 'Still risky'}</span>`;
      explain(f.calc, [
        ['If the share goes up:', T`${F(h.value)}\cdot 130 ${sg < 0 ? '-' : '+'} ${cu} = ${F(U, 1)}`],
        ['If it goes down:', T`${F(h.value)}\cdot 80 ${sg < 0 ? '-' : '+'} ${cd} = ${F(D, 1)}`],
        ['The proportion with which the two are equal:', call ? T`h = \frac{25 - 0}{130 - 80} = 0.50` : T`h = \frac{25 - 0}{130 - 80} = 0.50\quad(\text{put: } p^d - p^u)`],
        [ok ? 'If the value is certain, the portfolio must yield the risk-free rate. From this comes the price of the option.' : 'Move the slider until the two bars are of equal length.', null],
      ]);
    }
    upd();
  }

  function vizTree(root) {
    const f = frame(root, 'One-period binomial model', 'Change anything. Two methods, one price.');
    const o = slider(f.ctr, { label: 'Option', min: 0, max: 1, step: 1, value: 0, format: x => OP[x] }, upd);
    const S = slider(f.ctr, { label: 'Share price today', min: 40, max: 160, step: 5, value: 100, format: n0 }, upd);
    const X = slider(f.ctr, { label: 'Exercise price', min: 40, max: 160, step: 5, value: 105, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Up factor', min: 1.12, max: 1.6, step: 0.02, value: 1.3, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Down factor', min: 0.4, max: 0.98, step: 0.02, value: 0.8, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const call = !o.value, Su = S.value * u.value, Sd = S.value * d.value, g = x => Math.max(0, call ? x - X.value : X.value - x), fu = g(Su), fd = g(Sd), h = Math.abs(fu - fd) / (Su - Sd), R = 1 + r.value, q = (R - d.value) / (u.value - d.value), v = (q * fu + (1 - q) * fd) / R, V1 = call ? h * Sd - fd : h * Su + fu, V0 = V1 / R, nm = call ? 'c' : 'p';
      const hi = Math.max(Su, X.value) + 12, lo = Math.min(Sd, X.value) - 12;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [-0.12, 1.35], label: 'Time', format: x => x === 0 ? 'today' : x === 1 ? 'in a year' : '', ticks: [0, 1] }, y: { domain: [lo, hi], label: 'Share price', format: n0 }, legend: [{ label: 'share price', color: C1 }, { label: 'exercise price', color: C4 }], series: [{ type: 'hline', value: X.value, color: C4 }, { type: 'line', data: [[0, S.value], [1, Su]], color: C3, width: 3 }, { type: 'line', data: [[0, S.value], [1, Sd]], color: C2, width: 3 }, { type: 'points', data: [[0, S.value], [1, Su], [1, Sd]], color: C1, r: 7 }], labels: [{ x: 1, y: Su, text: `${n1(Su)}, ${OP[o.value]}: ${n1(fu)}`, dx: 10, anchor: 'start' }, { x: 1, y: Sd, text: `${n1(Sd)}, ${OP[o.value]}: ${n1(fd)}`, dx: 10, anchor: 'start' }] });
      f.out.innerHTML = `<span>Price of the ${OP[o.value]}: <b>${n2(v)}</b></span><span>Hedge ratio: <b>${n3(h)}</b></span><span>Risk-neutral probability of a rise: <b>${p1(q)}</b></span>`;
      explain(f.calc, [
        ['Payoffs in the two cases:', T`${nm}^u = ${F(fu)},\qquad ${nm}^d = ${F(fd)}`],
        ['Hedge ratio:', T`h = \frac{${F(Math.max(fu, fd))} - ${F(Math.min(fu, fd))}}{${F(Su)} - ${F(Sd)}} = ${F(h, 4)}`],
        ['The riskless portfolio in a year, and today:', T`V_1 = ${F(V1)},\qquad V_0 = \frac{${F(V1)}}{${F(R, 3)}} = ${F(V0)}`],
        ['Method 1: price of the option from the portfolio.', call ? T`c_0 = hS_0 - V_0 = ${F(h * S.value)} - ${F(V0)} = ${F(v)}` : T`p_0 = V_0 - hS_0 = ${F(V0)} - ${F(h * S.value)} = ${F(v)}`],
        ['Method 2: risk-neutral probability, then expected payoff discounted.', T`\pi = \frac{${F(R, 3)} - ${F(d.value)}}{${F(u.value)} - ${F(d.value)}} = ${F(q, 4)}`],
        ['The same price:', T`\frac{${F(q, 4)}\cdot ${F(fu)} + ${F(1 - q, 4)}\cdot ${F(fd)}}{${F(R, 3)}} = ${F(v)}`],
      ]);
    }
    upd();
  }

  function vizProb(root) {
    const f = frame(root, 'Does it matter how likely a rise is?', 'Share 100, up 130, down 80, call with an exercise price of 105, interest rate 5%. Move your opinion.');
    const p = slider(f.ctr, { label: 'Your probability of a rise', min: 0.5, max: 0.95, step: 0.01, value: 0.65, format: p0 }, upd);
    function upd() {
      const es = p.value * 130 + (1 - p.value) * 80, rs = es / 100 - 1, ec = p.value * 25, c = 0.5 * 25 / 1.05, rc = ec / c - 1;
      f.plot.innerHTML = bars([{ label: 'Risk-free rate', w: 5 * 0.7, color: MUTED, text: '5.0%' }, { label: 'Expected return of the share', w: Math.max(0, rs * 100 * 0.7), color: C1, text: p1(rs) }, { label: 'Expected return of the call', w: Math.max(0, Math.min(88, rc * 100 * 0.7)), color: C4, text: p1(rc) }]);
      f.out.innerHTML = `<span>Price of the call: <b>${n2(c)}</b>, always</span>`;
      explain(f.calc, [
        ['Expected price of the share, with your probability:', T`${F(p.value)}\cdot 130 + ${F(1 - p.value)}\cdot 80 = ${F(es, 1)}\ \Rightarrow\ ${P(rs, 1)}`],
        ['Expected payoff of the call:', T`${F(p.value)}\cdot 25 = ${F(ec)}`],
        ['Its price comes from replication, so your opinion is not in it:', T`c_0 = 0.5\cdot 100 - \frac{0.5\cdot 80}{1.05} = ${F(c)}`],
        ['Expected return of the call:', T`\frac{${F(ec)}}{${F(c)}} - 1 = ${P(rc, 1)}`],
        [Math.abs(p.value - 0.5) < 1e-9 ? 'With 50% everything yields 5%: this is the risk-neutral probability.' : 'The more optimistic you are, the better both seem to you. But the ratio of the two prices is the same for everybody.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1der/binomial',
    kicker: 'CFA Level I · Derivatives · Reading 75',
    title: 'One-Period Binomial Model',
    lead: 'Let us simplify the world as far as possible: in a year the share is worth either 130 or 80, and nothing else. In this tiny world an option can be priced exactly, with elementary school mathematics. Surprisingly, we do not have to know how likely a rise is. From this small model grew the entire modern pricing of options.',
    tex: T`c_0 = \frac{\pi\, c^u + (1 - \pi)\, c^d}{1 + R_f},\qquad \pi = \frac{(1 + R_f) - R^d}{R^u - R^d}`,
    legend: [['c-beta', 'payoffs in the two cases'], ['c-prem', 'risk-neutral probability']],
    story: [
      ['db-tree', '<path d="M16 32 L96 12 M16 32 L96 52" stroke="currentColor" stroke-width="3"/><circle cx="16" cy="32" r="6" fill="var(--hero-accent)"/><circle cx="98" cy="12" r="6" fill="currentColor"/><circle cx="98" cy="52" r="6" fill="currentColor"/>', 'The tree', 'Two possible futures'],
      ['db-hedge', '<path d="M60 10 V52 M20 18 H100" stroke="currentColor" stroke-width="3"/><path d="M20 18 V40 M100 18 V40" stroke="currentColor" stroke-width="2"/><rect x="8" y="38" width="24" height="12" rx="3" fill="var(--hero-accent)"/><rect x="88" y="38" width="24" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="3"/>', 'Hedge ratio', 'When is it riskless?'],
      ['db-rn', '<circle cx="60" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 32 L60 10 A22 22 0 0 1 79 43 Z" fill="var(--hero-accent)"/>', 'Risk neutrality', 'An invented probability'],
      ['db-opin', '<path d="M18 46 C18 24 40 14 60 14 C80 14 102 24 102 46" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 46 L82 24" stroke="var(--hero-accent)" stroke-width="4"/>', 'Opinions', 'Why don’t they matter?'],
    ],
    secs: [
      ['db-theory', 'Theory', 'Theory: a model with two outcomes', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Binomial</b><p>Two outcomes are possible: up or down.</p></div>
<div><b>Up / down factor</b><p>By how much the price is multiplied: $R^u$, $R^d$.</p></div>
<div><b>Hedge ratio $h$</b><p>How many shares neutralize one option.</p></div>
<div><b>Riskless portfolio</b><p>Worth the same in both cases.</p></div>
<div><b>Risk-neutral investor</b><p>Looks only at expected value, asks nothing for risk.</p></div>
<div><b>Risk-neutral probability</b><p>With which every asset would yield the risk-free rate.</p></div>
<div><b>Actual probability</b><p>How likely it really is. Not needed for pricing.</p></div>
<div><b>One period</b><p>From today to expiration there is a single step.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1973 <b>Black, Scholes and Merton</b> solved the pricing of options with a complicated differential equation. Few people understood it. At the end of the 1970s <b>William Sharpe</b>, later a Nobel laureate, was looking for a way to explain it to students. His idea: let the price move only up or down. <b>Cox, Ross and Rubinstein</b> developed it into a complete model in 1979. It turned out that if the year is divided into more and more small steps, we arrive back at the original formula. Since then banks have calculated with trees every day. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: share and option carry the same risk</h3>
<p>Both depend on the same thing: whether the share goes up or down. So if they are combined in the right proportion, the risk <b>cancels out</b>. What is left is a riskless portfolio, and this must yield the risk-free rate. We know the price of the share, so only one price can be missing: that of the option.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Only two outcomes.</b> Not realistic, but with many small steps we get a good approximation of reality.</p>
<p><b>2. $R^d \lt 1 + R_f \lt R^u$.</b> Otherwise the share would be always better or always worse than the bond: an arbitrage.</p>
<p><b>3. The share can be bought in fractions, and sold short, without costs.</b></p>
<p><b>4. The size of the movements is known.</b> In fact this is the most difficult input: it corresponds to volatility.</p>
</div>`],
      ['db-tree', 'The tree', 'What do we need for the model?', T`
<table class="t"><tr><th>Input</th><th>Symbol</th><th>In our example</th></tr>
<tr><td>Share price today</td><td>$S_0$</td><td>100</td></tr>
<tr><td>Up and down factor</td><td>$R^u,\ R^d$</td><td>1.30 and 0.80</td></tr>
<tr><td>Prices in a year</td><td>$S^u = R^u S_0,\ S^d = R^d S_0$</td><td>130 and 80</td></tr>
<tr><td>Exercise price</td><td>$X$</td><td>105</td></tr>
<tr><td>Risk-free rate for the period</td><td>$R_f$</td><td>5%</td></tr>
<tr><td>Payoff of the call</td><td>$c^u,\ c^d$</td><td>25 and 0</td></tr>
<tr><td>Payoff of the put</td><td>$p^u,\ p^d$</td><td>0 and 25</td></tr></table>
<viz tree>
<p>What is <b>missing</b> from the list: the probability of a rise, and the risk aversion of investors.</p>`],
      ['db-hedge', 'Hedge ratio', 'Pricing with a riskless portfolio', T`
<viz hedge>
<h3>Call: sell one call, buy $h$ shares</h3>
<ol class="steps">
<li><b>Hedge ratio</b><p>$h = \dfrac{c^u - c^d}{S^u - S^d} = \dfrac{25 - 0}{130 - 80} = 0.5$</p></li>
<li><b>Value in a year</b><p>Up: $0.5\cdot 130 - 25 = 40$. Down: $0.5\cdot 80 - 0 = 40$. It is certain.</p></li>
<li><b>Value today</b><p>$V_0 = \dfrac{40}{1.05} = 38.10$</p></li>
<li><b>Price of the call</b><p>$V_0 = hS_0 - c_0$, so $c_0 = 0.5\cdot 100 - 38.10 = 11.90$</p></li>
</ol>
<h3>Put: buy one put, buy $h$ shares</h3>
<ol class="steps">
<li><b>Hedge ratio</b><p>$h = \dfrac{p^d - p^u}{S^u - S^d} = \dfrac{25 - 0}{50} = 0.5$</p></li>
<li><b>Value in a year</b><p>Up: $65 + 0 = 65$. Down: $40 + 25 = 65$.</p></li>
<li><b>Value today</b><p>$V_0 = \dfrac{65}{1.05} = 61.90$</p></li>
<li><b>Price of the put</b><p>$V_0 = hS_0 + p_0$, so $p_0 = 61.90 - 50 = 11.90$</p></li>
</ol>
<div class="box key"><p>Check with put–call parity: $c_0 + \dfrac{105}{1.05} = 11.90 + 100 = 111.90$, and $S_0 + p_0 = 100 + 11.90 = 111.90$. The two are equal, because here the exercise price is the forward price.</p></div>
<deal port>`],
      ['db-rn', 'Risk neutrality', 'Risk-neutral pricing', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Risk-neutral probability of a rise</span>$$\pi = \frac{(1 + R_f) - R^d}{R^u - R^d}$$</div>
<div class="fcard"><span class="flabel">Price of any derivative</span>$$\frac{\pi\cdot\text{payoff}^u + (1 - \pi)\cdot\text{payoff}^d}{1 + R_f}$$</div>
</div>
<p>In the example:</p>
$$\pi = \frac{1.05 - 0.80}{1.30 - 0.80} = 0.5,\qquad c_0 = \frac{0.5\cdot 25 + 0.5\cdot 0}{1.05} = 11.90$$
<p>With $\pi$ the expected return of the share is exactly the risk-free rate: $0.5\cdot 130 + 0.5\cdot 80 = 105 = 100\cdot 1.05$. This is where the name comes from: a <b>risk-neutral</b> investor would be satisfied with this.</p>
<div class="box warn"><p><b>This is not a real probability.</b> We do not claim that investors are risk-neutral, or that a rise has a chance of 50%. It is only a calculation method that gives the same as replication. The risk premium is contained in the share price, and in the hedge it drops out.</p></div>`],
      ['db-opin', 'Opinions', 'Why does the actual probability not matter?', T`
<viz prob>
<p>If more investors believe in a rise, they buy the <b>share</b>, and its price goes up. This changes the price of the option too, but only through $S_0$. At a given share price an optimist and a pessimist agree on the price of the option.</p>
<table class="t"><tr><th>What influences the price of the option?</th><th>What does not?</th></tr>
<tr><td>share price, exercise price, size of movements, interest rate</td><td>actual probabilities, expected return of the share, risk aversion</td></tr></table>
<p>A larger distance between $R^u$ and $R^d$ means higher volatility, so <b>both</b> options become more expensive.</p>`],
      ['db-prac', 'In practice', 'How is it done in practice? Pricing an unusual option', T`
<p>A client of a bank would like a contract that pays 10 euros in six months, if a share now at 60 is above 65, and nothing otherwise. There is no market for it.</p>
<ol class="steps">
<li><b>Model</b><span class="who">quant</span><p>For a first estimate one step: volatility suggests up 72, down 50. Interest for six months: 2%.</p></li>
<li><b>Payoffs</b><p>Up: 10. Down: 0.</p></li>
<li><b>Hedge ratio</b><p>$\dfrac{10 - 0}{72 - 50} = 0.4545$ shares for each contract sold.</p></li>
<li><b>Price</b><p>$\pi = \dfrac{1.02 - 0.8333}{1.2 - 0.8333} = 0.5091$, so $\dfrac{0.5091\cdot 10}{1.02} = 4.99$</p></li>
<li><b>Refinement</b><p>With 200 steps the result is a little different. The logic is exactly the same in every node.</p></li>
<li><b>Sale</b><span class="who">trader</span><p>The client gets a quote of 5.40, and buys 20,000 contracts. The trader buys 9,090 shares.</p></li>
<li><b>Daily work</b><p>If the share price moves, the hedge ratio also changes, so shares have to be bought or sold. This is the difference between a single step and reality.</p></li>
</ol>`],
    ],
    deals: {
      port: { type: 'cf', n: 1, ticks: ['today', 'in a year'], rowH: 74, left: 180, right: 110, aria: 'Riskless portfolio of half a share and a short call', rows: [{ name: 'Half a share', sub: 'buy', flows: [{ t: 0, v: -50, text: '−50', color: 'c1' }, { t: 1, v: 55, text: '+65 or +40', color: 'c1' }] }, { name: 'One call', sub: 'sell', flows: [{ t: 0, v: 16, text: '+11.90', color: 'c4' }, { t: 1, v: -22, text: '−25 or 0', color: 'c4' }] }, { name: 'Together', sub: 'riskless: 5%', flows: [{ t: 0, v: -38, text: '−38.10', color: 'c3' }, { t: 1, v: 40, text: '+40', color: 'c3' }] }], caption: 'We invest 38.10, and receive 40 in any case. This is exactly 5%, as with a bond.' },
    },
    viz: { hedge: vizHedge, tree: vizTree, prob: vizProb },
    qa: [
      ['Describe how a call is valued with a one-period binomial model.', 'We assume that the price of the underlying moves to one of two values by expiration, and determine the payoff of the call in both cases. Then we form a portfolio of a short call and h shares, where the hedge ratio is the difference between the payoffs divided by the difference between the share prices. This portfolio is worth the same in both cases, so it is riskless, and its value today is its future value discounted at the risk-free rate. The price of the call is the value of h shares minus this present value.', ['two outcomes', 'hedge ratio', 'riskless portfolio', 'risk-free discounting']],
      ['What does the hedge ratio mean?', 'It tells how many units of the underlying have to be held against one option, so that the value of the portfolio is the same whether the price rises or falls. It is the change in the option value divided by the change in the share price. With a call the option is sold, with a put it is bought beside the shares. The deeper the option is in the money, the closer the ratio is to one.', ['units per option', 'difference quotient', 'short call or long put', 'between 0 and 1']],
      ['Explain the concept of risk neutrality in derivative pricing.', 'Since a derivative can be hedged with the underlying, its price does not depend on how much investors dislike risk. So we may calculate as if everybody were risk-neutral. In this world every asset earns the risk-free rate, which determines the risk-neutral probabilities. The price of the derivative is the expected payoff with these probabilities, discounted at the risk-free rate. These are not real probabilities, but the result is the same as with replication.', ['hedging removes risk', 'every asset earns risk-free', 'pseudo-probabilities', 'discounted expectation']],
      ['Two investors have different opinions on the probability of a rise. Why do they agree on the option price?', 'Because the option can be replicated with the share and a loan, whose prices are the same for both. If one of them paid more, the other could sell the option, and hedge with the replicating portfolio, with a riskless profit. Opinions influence the share price itself, and through it the option, but at a given share price they have no additional role.', ['replication', 'same prices for all', 'arbitrage', 'expectations in the share price']],
      ['How does the option price change if the up and down movements become larger?', 'Larger movements mean higher volatility. The payoff in the favourable case rises, in the unfavourable case it remains zero. Therefore both the call and the put become more valuable. The actual probabilities still do not matter, only the size of the moves.', ['volatility', 'asymmetric payoff', 'both rise', 'size, not probability']],
    ],
    probs: [
      ['Call with a hedge ratio', 'S = 60, up to 75, down to 51. X = 63, risk-free rate 4% for the period. How much are the hedge ratio and the price of the call?', [
        ['Payoffs', T`$$c^u = 75 - 63 = 12,\qquad c^d = 0$$`],
        ['Hedge ratio', T`$$h = \frac{12 - 0}{75 - 51} = 0.5$$`],
        ['Portfolio', T`$$V_1 = 0.5\cdot 51 = 25.5\ (= 37.5 - 12),\qquad V_0 = \frac{25.5}{1.04} = 24.52$$`],
        ['Call', T`$$c_0 = 0.5\cdot 60 - 24.52 = 5.48$$`]]],
      ['The same with risk-neutral probability', 'Check the previous result with the other method, and price the put with X = 63 too.', [
        ['Probability', T`$$\pi = \frac{1.04 - 0.85}{1.25 - 0.85} = 0.475$$`],
        ['Call', T`$$\frac{0.475\cdot 12}{1.04} = 5.48$$`],
        ['Put', T`$$\frac{0.525\cdot(63 - 51)}{1.04} = 6.06$$`],
        ['Parity', T`$$5.48 + \frac{63}{1.04} = 66.06 = 60 + 6.06$$`]]],
      ['Put with a portfolio', 'S = 40, factors 1.20 and 0.90, X = 41, interest rate 3%. How much is the put?', [
        ['Payoffs', T`$$S^u = 48,\ p^u = 0;\qquad S^d = 36,\ p^d = 5$$`],
        ['Hedge ratio', T`$$h = \frac{5 - 0}{48 - 36} = 0.4167$$`],
        ['Portfolio', T`$$V_1 = 0.4167\cdot 48 = 20,\qquad V_0 = \frac{20}{1.03} = 19.42$$`],
        ['Put', T`$$p_0 = 19.42 - 0.4167\cdot 40 = 2.75$$`]]],
      ['Mispriced option', 'In the first problem the call is offered for 6.50. How do you earn on it?', [
        ['It is too expensive', T`$$6.50 > 5.48$$`],
        ['Today', 'Sell the call (+6.50), buy half a share (−30), borrow 24.52. Left: 1.02.'],
        ['In a year', T`Up: $37.5 - 12 = 25.5$. Down: $25.5 - 0 = 25.5$. The loan with interest: $24.52\cdot 1.04 = 25.5$. Nothing remains to be paid.`]]],
    ],
    mcq: [
      ['Which one is NOT needed for the one-period binomial model?', ['The risk-free rate', 'The actual probability of a rise', 'The size of the moves'], 1, 'It drops out thanks to the hedge.'],
      ['Payoffs of a call: 8 and 0, share prices: 58 and 42. Hedge ratio:', ['0.14', '0.50', '0.80'], 1, '8/16.'],
      ['The riskless portfolio for valuing a call consists of:', ['long shares and a short call', 'long shares and a long call', 'short shares and a short call'], 0, 'The two moves cancel out.'],
      ['The riskless portfolio for valuing a put consists of:', ['long shares and a long put', 'long shares and a short put', 'short shares and a long put'], 0, 'They move in opposite directions.'],
      ['The value of the hedged portfolio is discounted at:', ['the expected return of the share', 'the risk-free rate', 'the cost of capital'], 1, 'It is riskless.'],
      [T`$R^u = 1.25$, $R^d = 0.80$, $R_f = 7\%$. The risk-neutral probability of a rise:`, ['0.50', '0.60', '0.75'], 1, '0.27/0.45.'],
      ['With risk-neutral probabilities the expected return of the share is:', ['zero', 'the risk-free rate', 'its actual expected return'], 1, 'This is how they are defined.'],
      ['Risk-neutral probabilities are:', ['the true probabilities', 'a computational tool', 'estimates of analysts'], 1, 'They give the same result as replication.'],
      ['The distance between the up and down factors grows. The price of the put:', ['rises', 'falls', 'does not change'], 0, 'Higher volatility.'],
      ['An investor becomes more optimistic, but the share price does not change. The no-arbitrage price of the call:', ['rises', 'falls', 'does not change'], 2, 'Opinion is not an input.'],
      ['π = 0.6, payoffs 10 and 0, interest rate 5%. The option price:', ['5.71', '6.00', '9.52'], 0, '6/1.05.'],
      ['The model is free of arbitrage only if:', [T`$R^d \lt 1 + R_f \lt R^u$`, T`$R^d \lt R^u \lt 1 + R_f$`, T`$1 + R_f \lt R^d$`], 0, 'Neither asset is always better.'],
    ],
    sum: {
      formulas: [
        ['hedge ratio, call', T`$h = \dfrac{c^u - c^d}{S^u - S^d}$`, 'short call + h shares'],
        ['hedge ratio, put', T`$h = \dfrac{p^d - p^u}{S^u - S^d}$`, 'long put + h shares'],
        ['price of the call', T`$c_0 = hS_0 - \dfrac{hS^u - c^u}{1 + R_f}$`, ''],
        ['price of the put', T`$p_0 = \dfrac{hS^u + p^u}{1 + R_f} - hS_0$`, ''],
        ['risk-neutral probability', T`$\pi = \dfrac{(1 + R_f) - R^d}{R^u - R^d}$`, ''],
        ['price from it', T`$\dfrac{\pi f^u + (1 - \pi)f^d}{1 + R_f}$`, T`$f$: payoff of any derivative`],
      ],
      mistakes: [['Calculating with the actual probability.', 'With the risk-neutral one, or with the hedge ratio.'], ['Discounting at the expected return of the share.', 'At the risk-free rate.'], ['Selling the put in the hedge.', 'The put has to be bought beside the shares.'], ['Using the annual rate for a period of another length.', 'The rate should refer to the period.'], ['Forgetting to discount.', 'The payoff comes at the end of the period.']],
      terms: [['up / down factor', 'multiplier of the price'], ['hedge ratio', 'shares per option'], ['risk-neutral probability', 'computational probability'], ['replication', 'share + loan = option'], ['one-period model', 'a single step until expiration']],
      goals: [['Valuing a derivative with a one-period binomial model', '<a href="#db-tree">Part 1</a>, <a href="#db-hedge">Part 2</a>, T1, T2, P1, P3, P4'], ['Risk neutrality in derivatives pricing', '<a href="#db-rn">Part 3</a>, <a href="#db-opin">Part 4</a>, T3, T4, T5, P2']],
      note: '<b>Which year is your exam?</b> The Derivatives readings are the same in 2026 and 2027.',
    },
    defs: { S0: ['Share price today', ''], Su: ['Share price at the end', 'u: after a rise, d: after a fall.'], cu: ['Payoff of the call', 'u: after a rise, d: after a fall.'], pu: ['Payoff of the put', 'u: after a rise, d: after a fall.'], Ru: ['Factor of the move', 'New price divided by the old one. u: up, d: down.'], R: ['Risk-free rate', 'For the period of the model.'], h: ['Hedge ratio', 'Number of shares for one option.'], pi: ['Risk-neutral probability of a rise', ''], c: ['Price of the call today', ''], p: ['Price of the put today', ''], V: ['Value of the riskless portfolio', '0: today, 1: at the end.'], X: ['Exercise price', ''] },
    symbols: [['S_0', 'S0'], [/(?<![A-Za-z\\])S\^[ud]/, 'Su'], [/(?<![A-Za-z\\])c\^[ud]/, 'cu'], [/(?<![A-Za-z\\])p\^[ud]/, 'pu'], [/(?<![A-Za-z\\])R\^[ud]/, 'Ru'], ['R_f', 'R'], [/(?<![A-Za-z\\])h(?![A-Za-z])/, 'h'], [T`\pi`, 'pi'], ['c_0', 'c'], ['p_0', 'p'], [/(?<![A-Za-z\\])V_[01]/, 'V']],
    terms: [['risk aversion', 'How much investors dislike risk.'], ['differential equation', 'Equation on how a quantity changes from moment to moment.'], ['node', 'A point of the tree.'], ['pseudo-probabilities', 'They look like probabilities, but are not real ones.']],
  });
})();
