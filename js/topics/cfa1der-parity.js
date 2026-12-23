/* CFA Level I · Derivatives · Reading 74: Option Replication Using Put–Call Parity
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars } = KT.tools;

  function vizPay(root) {
    const f = frame(root, 'Two portfolios, one payoff', 'Exercise price 50. Choose which portfolio to take apart.');
    const w = slider(f.ctr, { label: 'Portfolio', min: 0, max: 1, step: 1, value: 0, format: x => ['protective put', 'fiduciary call'][x] }, upd);
    const s = slider(f.ctr, { label: 'Price at expiration', min: 0, max: 100, step: 1, value: 35, format: n0 }, upd);
    function upd() {
      const D = [0, 50, 100], put = x => Math.max(0, 50 - x), call = x => Math.max(0, x - 50), A = w.value ? [call, () => 50] : [x => x, put], N = w.value ? ['call', 'bond that pays 50'] : ['share', 'put'], x = s.value;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 100], label: 'Price of the share at expiration', format: n0 }, y: { domain: [0, 105], label: 'Payoff', format: n0 }, legend: [{ label: N[0], color: C1 }, { label: N[1], color: C2 }, { label: 'together', color: C3 }], series: [{ type: 'line', data: D.map(v => [v, A[0](v)]), color: C1, width: 2.5, dash: '5 4' }, { type: 'line', data: D.map(v => [v, A[1](v)]), color: C2, width: 2.5, dash: '5 4' }, { type: 'line', data: D.map(v => [v, A[0](v) + A[1](v)]), color: C3, width: 4 }, { type: 'points', data: [[x, Math.max(x, 50)]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Together: <b>${n0(A[0](x) + A[1](x))}</b></span><span>The other portfolio: <b>${n0(Math.max(x, 50))}</b></span>`;
      explain(f.calc, [
        ['Protective put: share + put.', T`${x} + \max(0;\ 50 - ${x}) = ${x} + ${put(x)} = ${x + put(x)}`],
        ['Fiduciary call: call + bond that pays 50.', T`\max(0;\ ${x} - 50) + 50 = ${call(x)} + 50 = ${call(x) + 50}`],
        ['Both pay the larger one of the share price and 50:', T`\max(${x};\ 50) = ${Math.max(x, 50)}`],
        ['Since it is so for every price, the two must cost the same today.', null],
      ]);
    }
    upd();
  }

  function vizPar(root) {
    const f = frame(root, 'Is parity satisfied?', 'Share 52, one of the options is mispriced. Where is the profit?');
    const c = slider(f.ctr, { label: 'Price of the call', min: 0, max: 15, step: 0.25, value: 6, format: n2 }, upd);
    const p = slider(f.ctr, { label: 'Price of the put', min: 0, max: 15, step: 0.25, value: 4, format: n2 }, upd);
    const X = slider(f.ctr, { label: 'Exercise price', min: 40, max: 65, step: 1, value: 50, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Months to expiration', min: 1, max: 24, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const B = X.value * (1 + r.value) ** (-t.value / 12), L = c.value + B, R = 52 + p.value, g = L - R, k = 84 / Math.max(L, R);
      f.plot.innerHTML = bars([{ label: 'Bond', w: B * k, color: C2, text: n2(B) }, { label: 'Call', off: B * k, w: c.value * k, color: C1, text: n2(c.value) }, { label: 'Fiduciary call', w: L * k, color: C4, text: n2(L) }, { label: 'Share', w: 52 * k, color: C5, text: '52.00' }, { label: 'Put', off: 52 * k, w: p.value * k, color: C1, text: n2(p.value) }, { label: 'Protective put', w: R * k, color: C3, text: n2(R) }]);
      const e = Math.abs(g) < 0.005;
      f.out.innerHTML = `<span>Call price from parity: <b>${n2(R - B)}</b></span><span>Riskless profit: <b>${n2(Math.abs(g))}</b></span><span>${e ? 'Parity holds' : g > 0 ? 'The fiduciary call is expensive' : 'The protective put is expensive'}</span>`;
      explain(f.calc, [
        ['Present value of the exercise price:', T`\frac{${X.value}}{${F(1 + r.value, 3)}^{${t.value}/12}} = ${F(B)}`],
        ['Left and right side:', T`c + PV(X) = ${F(c.value)} + ${F(B)} = ${F(L)},\qquad S + p = 52 + ${F(p.value)} = ${F(R)}`],
        ['Price of the call that follows from the put:', T`c = S + p - PV(X) = 52 + ${F(p.value)} - ${F(B)} = ${F(R - B)}`],
        [e ? 'There is nothing to do.' : g > 0 ? 'Sell what is expensive, buy what is cheap: sell the call, borrow PV(X), buy the share and the put.' : 'Sell what is expensive, buy what is cheap: sell the share short, sell the put, buy the call, and deposit PV(X).', e ? null : T`\text{today } ${F(Math.abs(g))},\quad\text{at expiration } 0\text{, whatever happens}`],
      ]);
    }
    upd();
  }

  const SY = [['share', 'c − p + PV(X)', [[1, 'call'], [-1, 'put'], [1, 'bond']]], ['call', 'S + p − PV(X)', [[1, 'share'], [1, 'put'], [-1, 'bond']]], ['put', 'c + PV(X) − S', [[1, 'call'], [1, 'bond'], [-1, 'share']]], ['bond', 'S + p − c', [[1, 'share'], [1, 'put'], [-1, 'call']]], ['long forward at 50', 'c − p', [[1, 'call'], [-1, 'put']]]];
  function vizSyn(root) {
    const f = frame(root, 'Build it from the other three', 'Exercise price 50. Which instrument would you like to produce?');
    const w = slider(f.ctr, { label: 'Synthetic', min: 0, max: 4, step: 1, value: 0, format: x => SY[x][0] }, upd);
    const s = slider(f.ctr, { label: 'Price at expiration', min: 0, max: 100, step: 1, value: 70, format: n0 }, upd);
    const g = { share: x => x, call: x => Math.max(0, x - 50), put: x => Math.max(0, 50 - x), bond: () => 50 };
    function upd() {
      const Y = SY[w.value], D = [0, 50, 100], col = [C1, C2, C5], sum = x => Y[2].reduce((a, [q, n]) => a + q * g[n](x), 0), x = s.value;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 100], label: 'Price of the share at expiration', format: n0 }, y: { domain: [-105, 105], label: 'Payoff', format: n0 }, legend: [...Y[2].map(([q, n], i) => ({ label: (q > 0 ? 'long ' : 'short ') + n, color: col[i] })), { label: 'together', color: C3 }], series: [{ type: 'hline', value: 0, color: MUTED }, ...Y[2].map(([q, n], i) => ({ type: 'line', data: D.map(v => [v, q * g[n](v)]), color: col[i], width: 2.5, dash: '5 4' })), { type: 'line', data: D.map(v => [v, sum(v)]), color: C3, width: 4 }, { type: 'points', data: [[x, sum(x)]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Recipe: <b>${Y[1]}</b></span><span>Payoff: <b>${n0(sum(x))}</b></span>`;
      explain(f.calc, [
        ['Payoffs one by one at this price:', Y[2].map(([q, n]) => T`\text{${q > 0 ? 'long' : 'short'} ${n}: } ${q * g[n](x) || 0}`).join(T`,\quad `)],
        ['Together:', T`${sum(x)}`],
        [w.value === 4 ? 'This is the payoff of a long forward: price at expiration minus 50.' : w.value === 3 ? 'It pays 50 in every case: riskless, like a bond.' : `This is exactly the payoff of a ${SY[w.value][0]}.`, w.value === 4 ? T`${x} - 50 = ${x - 50}` : null],
        ['Sign +: buy. Sign −: sell (with the bond: borrow).', null],
      ]);
    }
    upd();
  }

  function vizFirm(root) {
    const f = frame(root, 'Shareholders and creditors in the language of options', 'The company has to repay a single debt at maturity. Who gets how much of the assets?');
    const D = slider(f.ctr, { label: 'Debt due', min: 20, max: 100, step: 5, value: 60, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Value of assets at maturity', min: 0, max: 150, step: 5, value: 45, format: n0 }, upd);
    function upd() {
      const K = [0, D.value, 150], e = Math.max(0, v.value - D.value), d = Math.min(v.value, D.value), p = Math.max(0, D.value - v.value);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 150], label: 'Value of the assets at maturity', format: n0 }, y: { domain: [0, 155], label: 'What they receive', format: n0 }, legend: [{ label: 'shareholders', color: C1 }, { label: 'creditors', color: C4 }], series: [{ type: 'line', data: K.map(x => [x, Math.max(0, x - D.value)]), color: C1, width: 3.5 }, { type: 'line', data: K.map(x => [x, Math.min(x, D.value)]), color: C4, width: 3.5 }, { type: 'points', data: [[v.value, e]], color: C1, r: 7 }, { type: 'points', data: [[v.value, d]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Shareholders: <b>${e}</b></span><span>Creditors: <b>${d}</b></span><span>${p > 0 ? 'Default' : 'The debt is repaid'}</span>`;
      explain(f.calc, [
        ['Shareholders: a call on the assets, with the debt as the exercise price.', T`\max(0;\ ${v.value} - ${D.value}) = ${e}`],
        ['Creditors: a riskless claim minus a put, which they have sold to the shareholders.', T`${D.value} - \max(0;\ ${D.value} - ${v.value}) = ${D.value} - ${p} = ${d}`],
        ['Together they have all the assets:', T`${e} + ${d} = ${v.value}`],
        [p > 0 ? 'The shareholders “exercise the put”: they hand over the assets, and owe nothing more.' : 'The shareholders “exercise the call”: they pay the debt, and keep the rest.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1der/parity',
    kicker: 'CFA Level I · Derivatives · Reading 74',
    title: 'Put–Call Parity',
    lead: 'If you insure a share with a put, you cannot fall below the exercise price. If you buy a call, and put the rest of your money in a bond, you cannot either. Moreover, the two pay the same in every case. So they must cost the same. This single equation ties share, bond, call and put together: from any three we can build the fourth.',
    tex: T`c_0 + X(1 + R_f)^{-T} = S_0 + p_0`,
    legend: [['c-beta', 'fiduciary call: call + bond'], ['c-prem', 'protective put: share + put']],
    story: [
      ['dp-par', '<path d="M12 24 H48 L108 24" stroke="currentColor" stroke-width="0"/><path d="M14 40 H54 L104 12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M14 46 H54 L104 18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 4"/>', 'Parity', 'Two roads, one payoff'],
      ['dp-syn', '<path d="M14 14 H42 V28 H14 Z M14 36 H42 V50 H14 Z M50 25 H78 V39 H50 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M84 32 H92" stroke="currentColor" stroke-width="3"/><circle cx="104" cy="32" r="9" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Synthetics', 'Three make the fourth'],
      ['dp-fwd', '<path d="M12 46 H108" stroke="currentColor" stroke-width="3"/><path d="M20 46 V20 M100 46 V14" stroke="currentColor" stroke-width="3"/><path d="M20 20 L100 14" stroke="var(--hero-accent)" stroke-width="4"/>', 'With a forward', 'Without the share'],
      ['dp-firm', '<path d="M22 54 V14 H62 V54 M62 54 V28 H98 V54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 54 H110" stroke="var(--hero-accent)" stroke-width="4"/>', 'The company', 'Equity is a call'],
    ],
    secs: [
      ['dp-theory', 'Theory', 'Theory: one equation for four instruments', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Protective put</b><p>Share + put. Insurance under the price.</p></div>
<div><b>Fiduciary call</b><p>Call + riskless bond that pays the exercise price.</p></div>
<div><b>Put–call parity</b><p>These two cost the same.</p></div>
<div><b>Synthetic position</b><p>The payoff of an instrument, built from others.</p></div>
<div><b>European option</b><p>Can be exercised only at expiration. Parity holds for this.</p></div>
<div><b>Pure discount bond</b><p>Zero-coupon bond: pays only at maturity.</p></div>
<div><b>Put–call forward parity</b><p>The same, with a forward instead of the share.</p></div>
<div><b>Limited liability</b><p>A shareholder cannot lose more than the investment.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>At the end of the 19th century <b>Russell Sage</b>, an American financier, faced a problem: usury laws limited the interest on loans. So he did not lend. He bought a share from the client, bought a put, and sold a call, both at the same exercise price. Whatever happened to the share, he received a fixed amount at the end. This was a <i>loan</i> made of a share and two options, with an interest rate he chose himself. He used put–call parity seventy years before it was written down in a scientific journal. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: compare payoffs, not opinions</h3>
<p>We do not know what the price of the call <i>should</i> be. That would require a model. But we know what the <b>difference</b> between the call and the put has to be, because this follows from the law of one price. If we know one, we know the other.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. European options.</b> An American put could be exercised early, so the equation would become only an inequality.</p>
<p><b>2. The same exercise price, expiration and underlying.</b> The face value of the bond is also the exercise price.</p>
<p><b>3. No dividend until expiration.</b> If there is one, its present value has to be deducted from the share price.</p>
<p><b>4. Trading without costs, borrowing and lending at the same rate.</b> In reality parity holds only within a narrow band.</p>
</div>`],
      ['dp-par', 'Parity', 'Protective put = fiduciary call', T`
<viz pay>
<table class="t"><tr><th>At expiration</th><th>$S_T \lt X$</th><th>$S_T \ge X$</th></tr>
<tr><td><b>Protective put:</b> share + put</td><td>$S_T + (X - S_T) = X$</td><td>$S_T + 0 = S_T$</td></tr>
<tr><td><b>Fiduciary call:</b> bond + call</td><td>$X + 0 = X$</td><td>$X + (S_T - X) = S_T$</td></tr></table>
<div class="fgrid"><div class="fcard"><span class="flabel">Put–call parity</span>$$c_0 + X(1 + R_f)^{-T} = S_0 + p_0$$</div></div>
<viz par>`],
      ['dp-syn', 'Synthetics', 'Synthetic positions', T`
<p>Express what you need from parity. The sign tells you what to do: + buy, − sell.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Synthetic share</span>$$S_0 = c_0 - p_0 + PV(X)$$</div>
<div class="fcard"><span class="flabel">Synthetic call</span>$$c_0 = S_0 + p_0 - PV(X)$$</div>
<div class="fcard"><span class="flabel">Synthetic put</span>$$p_0 = c_0 - S_0 + PV(X)$$</div>
<div class="fcard"><span class="flabel">Synthetic bond</span>$$PV(X) = S_0 + p_0 - c_0$$</div>
</div>
<viz syn>
<deal box>
<p>What are they good for? If an instrument does not exist or is too expensive, it can be replaced. For option dealers this is daily routine: a call that has been sold is hedged with a synthetic call.</p>
<div class="box key"><p>Example: an investor owns shares, and buys a put for protection. This is the same as if they had sold the shares, bought a call, and put the rest in a bond. Both are the same <b>bet</b>, only in a different package.</p></div>`],
      ['dp-fwd', 'With a forward', 'Put–call forward parity', T`
<p>The share itself can be replaced too: a long forward and a bond that pays the forward price together give one share at expiration. The forward costs nothing today, so</p>
$$S_0 \rightarrow F_0(T)(1 + R_f)^{-T}$$
<div class="fgrid">
<div class="fcard"><span class="flabel">Put–call forward parity</span>$$\small c_0 + X(1 + R_f)^{-T} = p_0 + F_0(T)(1 + R_f)^{-T}$$</div>
<div class="fcard"><span class="flabel">Rearranged</span>$$p_0 - c_0 = \left[X - F_0(T)\right](1 + R_f)^{-T}$$</div>
</div>
<p><b>Example.</b> Forward price 104, exercise price 100, one year, 4%. The call costs 9.20. Then the put costs:</p>
$$p_0 = 9.20 + \frac{100 - 104}{1.04} = 9.20 - 3.85 = 5.35$$
<ul>
<li>If $X = F_0(T)$, call and put cost <b>the same</b>.</li>
<li>If $X \lt F_0(T)$, the call is more expensive.</li>
<li>Long call + short put with the same exercise price = <b>long forward</b> at $X$.</li>
</ul>`],
      ['dp-firm', 'The company', 'The company as an option', T`
<viz firm>
<table class="t"><tr><th>Who?</th><th>In the language of options</th></tr>
<tr><td><b>Shareholders</b></td><td>long call on the assets of the company, exercise price: the debt $D$. Equivalently: assets + long put − riskless debt</td></tr>
<tr><td><b>Creditors</b></td><td>riskless bond that pays $D$, and a <b>short put</b> on the assets</td></tr></table>
<p>From put–call parity, with the value of the assets as $V_0$:</p>
$$V_0 = \underbrace{c_0}_{\text{equity}} + \underbrace{PV(D) - p_0}_{\text{debt}}$$
<ul>
<li>The put is the <b>value of default</b>: this is why risky debt is cheaper than a riskless one, and pays a credit spread.</li>
<li>If the risk of the assets grows, both options become more valuable. Shareholders gain, creditors lose. From this comes the conflict between them, and the need for <b>covenants</b>.</li>
</ul>`],
      ['dp-prac', 'In practice', 'How is it done in practice? A missing quote', T`
<p>At an options desk a client asks for the price of a three-month 90 call on a less traded share. There is no quote.</p>
<ol class="steps">
<li><b>What is known?</b><p>Share: 87.40; three-month 90 put: 6.10; interest rate 3.6%; no dividend.</p></li>
<li><b>Parity</b><span class="who">trader</span><p>$PV(X) = \dfrac{90}{1.036^{0.25}} = 89.21$</p><p>$c_0 = 87.40 + 6.10 - 89.21 = 4.29$</p></li>
<li><b>Quote</b><p>They sell at 4.45, they would buy at 4.15. The difference covers costs.</p></li>
<li><b>The client buys 10,000</b><p>The desk is now short 10,000 calls.</p></li>
<li><b>Hedge</b><p>Synthetic long call: buys 10,000 shares and 10,000 puts, and borrows 892,100. Cost: 42,900. Received: 44,500.</p></li>
<li><b>Profit</b><p>1,600 euros without any market risk. At expiration the two positions cancel out at any price.</p></li>
<li><b>What if there is a dividend?</b><p>If one of 0.80 is due before expiration, its present value has to be subtracted from the share price. Whoever forgets it sells the call too expensively, and does not get the trade, or buys it at a loss.</p></li>
</ol>`],
    ],
    deals: {
      box: { w: 720, h: 270, aria: 'Dealer hedging a sold call', nodes: { C: { x: 95, y: 130, label: 'Client', sub: 'buys the call', kind: 'mkt', w: 130 }, D: { x: 345, y: 130, label: 'Dealer', sub: 'short call', kind: 'me', w: 120 }, S: { x: 620, y: 40, label: 'Share', sub: 'long', kind: 'bank', w: 130 }, P: { x: 620, y: 130, label: 'Put', sub: 'long', kind: 'bank', w: 130 }, B: { x: 620, y: 220, label: 'Loan', sub: 'PV of X', kind: 'bank', w: 130 } }, edges: [{ from: 'D', to: 'C', label: 'call', color: 'c1' }, { from: 'S', to: 'D', label: 'buys', color: 'c3' }, { from: 'P', to: 'D', label: 'buys', color: 'c3' }, { from: 'B', to: 'D', label: 'borrows', color: 'c4' }], caption: 'The three elements on the right together are a synthetic long call. They cancel out the call sold to the client.' },
    },
    viz: { pay: vizPay, par: vizPar, syn: vizSyn, firm: vizFirm },
    qa: [
      ['Explain put–call parity for European options.', 'A fiduciary call consists of a call and a riskless bond that pays the exercise price at expiration. A protective put consists of the share and a put with the same exercise price and expiration. If the share ends above the exercise price, both pay the share price, if below, both pay the exercise price. Since their payoffs are always the same, they must have the same price today, otherwise there would be a riskless profit. Therefore the call plus the present value of the exercise price equals the share plus the put.', ['fiduciary call', 'protective put', 'same payoff', 'no arbitrage']],
      ['How do you create a synthetic long share, and what is it good for?', 'Rearranging parity: the share equals a long call, a short put and a bond that pays the exercise price. If the share price ends above it, we exercise the call with the money of the bond. If below, the owner of the put exercises it against us, and we buy the share for the same amount. In both cases we have one share. It is useful if trading the share is limited or expensive, and dealers use such combinations for hedging and arbitrage.', ['long call', 'short put', 'long bond', 'uses']],
      ['What do you do if the protective put is more expensive than the fiduciary call?', 'Sell what is expensive: sell the share short and sell the put. Buy what is cheap: buy the call, and deposit the present value of the exercise price. The difference is received today. At expiration the two sides cancel out at any share price, so it is a riskless profit. The trades raise the price of the call and lower that of the put, until parity is restored.', ['sell expensive', 'buy cheap', 'profit today', 'zero at expiration']],
      ['How does put–call forward parity follow from put–call parity?', 'A long forward and a bond that pays the forward price at expiration together provide one share at expiration. As the forward costs nothing at the start, the present value of the forward price replaces the spot price in the equation. After rearrangement the put minus the call equals the present value of the exercise price minus the forward price. If the exercise price is equal to the forward price, the two options cost the same.', ['synthetic asset', 'zero-cost forward', 'PV of forward price', 'equal prices if X = F']],
      ['How can the equity and debt of a company be described with options?', 'Shareholders have limited liability. If at maturity the assets are worth more than the debt, they repay it and keep the rest, otherwise they walk away. This is a call on the assets with the debt as the exercise price. Creditors receive at most the face value, but less in the case of default: this is a riskless bond and a short put. The value of the put corresponds to the credit risk, and explains the credit spread.', ['equity = long call', 'debt = bond + short put', 'default = exercise of the put', 'credit spread']],
    ],
    probs: [
      ['Price of the put', 'S = 74, X = 70, 9 months, risk-free rate 5%, the European call costs 8.30. How much is the put?', [
        ['Present value of X', T`$$\frac{70}{1.05^{0.75}} = 67.48$$`],
        ['Parity', T`$$p_0 = c_0 + PV(X) - S_0 = 8.30 + 67.48 - 74 = 1.78$$`]]],
      ['Arbitrage', 'S = 40, X = 40, one year, 3%. Call: 4.80, put: 3.10. Is there an arbitrage? What are the trades?', [
        ['Left side', T`$$4.80 + \frac{40}{1.03} = 4.80 + 38.83 = 43.63$$`],
        ['Right side', T`$$40 + 3.10 = 43.10$$`],
        ['Trades', 'Sell the call (+4.80), borrow 38.83, buy the share (−40) and the put (−3.10).'],
        ['Profit today', T`$$43.63 - 43.10 = 0.53$$ At expiration: exactly 40 is received for the share, which repays the loan.`]]],
      ['Implied interest rate', 'S = 120, X = 125, 6 months, call 7.90, put 10.60. What risk-free rate follows from the prices?', [
        ['Synthetic bond', T`$$PV(X) = 120 + 10.60 - 7.90 = 122.70$$`],
        ['Annual rate', T`$$\left(\frac{125}{122.70}\right)^2 - 1 = 3.78\%$$`]]],
      ['Put–call forward parity', 'The one-year forward price of an index is 5,150, the risk-free rate 4%. The put with an exercise price of 5,000 costs 210. How much is the call?', [
        ['Difference', T`$$\frac{5{,}150 - 5{,}000}{1.04} = 144.23$$`],
        ['Call', T`$$210 + 144.23 = 354.23$$`]]],
      ['Company as an option', 'The assets of a company are worth 500, its zero-coupon debt of 400 is due in 2 years, the risk-free rate is 4%. The market value of the equity is 148. How much is the debt worth, how much is the put, and what is the credit spread?', [
        ['Debt', T`$$500 - 148 = 352$$`],
        ['Riskless value', T`$$\frac{400}{1.04^2} = 369.82$$`],
        ['Put', T`$$369.82 - 352 = 17.82$$`],
        ['Yield and spread', T`$$\sqrt{\frac{400}{352}} - 1 = 6.60\%,\qquad 6.60\% - 4\% = 2.60\%$$`]]],
    ],
    mcq: [
      ['A fiduciary call consists of:', ['a call and a bond', 'a share and a put', 'a call and a share'], 0, 'The bond pays the exercise price.'],
      ['At expiration a protective put pays:', [T`$\max(S_T; X)$`, T`$\min(S_T; X)$`, T`$S_T - X$`], 0, 'The put puts a floor under it.'],
      ['Put–call parity holds exactly for:', ['American options', 'European options', 'both'], 1, 'Early exercise would spoil it.'],
      ['S = 30, PV(X) = 29, call 3. The put:', ['2', '3', '4'], 0, '3 + 29 − 30.'],
      ['A synthetic long call is:', ['long share, long put, borrowing', 'long share, short put, lending', 'short share, long put, borrowing'], 0, 'c = S + p − PV(X).'],
      ['Long call and short put with the same X and T equal:', ['a long forward at X', 'a short forward at X', 'a riskless bond'], 0, 'Payoff: S − X.'],
      ['Long share, long put, short call (same X) is:', ['a riskless position', 'a bet on volatility', 'a short share'], 0, 'It pays X in every case.'],
      ['The exercise price is equal to the forward price. Then:', ['the call is more expensive', 'the put is more expensive', 'they cost the same'], 2, 'Put–call forward parity.'],
      ['c + PV(X) < S + p. The arbitrageur:', ['buys the call and sells the put', 'sells the call and buys the put', 'buys the share'], 0, 'Buys the cheap side.'],
      ['The equity of a leveraged company resembles:', ['a long call on its assets', 'a short put on its assets', 'a long put on its assets'], 0, 'Limited loss, unlimited gain.'],
      ['Creditors have in effect:', ['sold a put to the shareholders', 'bought a call from the shareholders', 'sold a call to the shareholders only'], 0, 'They bear the loss in default.'],
      ['If the volatility of the assets rises (their value is unchanged), value moves:', ['from shareholders to creditors', 'from creditors to shareholders', 'nowhere'], 1, 'The call becomes more valuable.'],
    ],
    sum: {
      formulas: [
        ['put–call parity', T`$c_0 + X(1 + R_f)^{-T} = S_0 + p_0$`, 'European, no dividend'],
        ['synthetic call', T`$c_0 = S_0 + p_0 - PV(X)$`, ''],
        ['synthetic put', T`$p_0 = c_0 - S_0 + PV(X)$`, ''],
        ['with a forward', T`$p_0 - c_0 = [X - F_0(T)](1 + R_f)^{-T}$`, ''],
        ['company', T`$V_0 = c_0 + PV(D) - p_0$`, 'equity + debt'],
      ],
      mistakes: [['Leaving the exercise price undiscounted.', 'Today only its present value counts.'], ['Getting the sign wrong in a synthetic position.', 'First express what you need, then read the signs.'], ['Applying parity to different exercise prices or expirations.', 'Everything has to be the same.'], ['Applying it exactly to American options.', 'For them it is only an inequality.'], ['Forgetting the dividend.', 'Subtract its present value from S.']],
      terms: [['protective put', 'share + put'], ['fiduciary call', 'call + bond'], ['synthetic', 'built from other instruments'], ['short put', 'sold put: obligation to buy'], ['limited liability', 'loss at most the investment'], ['covenant', 'restriction in a debt contract']],
      goals: [['Put–call parity for European options', '<a href="#dp-par">Part 1</a>, <a href="#dp-syn">Part 2</a>, T1, T2, T3, P1, P2, P3'], ['Put–call forward parity', '<a href="#dp-fwd">Part 3</a>, <a href="#dp-firm">Part 4</a>, T4, T5, P4, P5']],
      note: '<b>Which year is your exam?</b> The Derivatives readings are the same in 2026 and 2027.',
    },
    defs: { S: ['Share price', '0: today, T: at expiration.'], X: ['Exercise price', 'Also the face value of the bond.'], c: ['Price of the European call today', ''], p: ['Price of the European put today', ''], R: ['Risk-free rate', 'Effective annual rate.'], F0: ['Forward price', ''], V: ['Value of the assets of the company', ''], D: ['Face value of the debt', 'Due at maturity.'], PV: ['Present value', 'Discounted at the risk-free rate.'] },
    symbols: [[/(?<![A-Za-z\\])S_[0T]/, 'S'], [/(?<![A-Za-z\\])X/, 'X'], ['c_0', 'c'], ['p_0', 'p'], ['R_f', 'R'], ['F_0(T)', 'F0'], ['V_0', 'V'], ['PV', 'PV']],
    terms: [['usury laws', 'Laws against excessive interest.'], ['credit spread', 'Extra yield over a riskless bond.'], ['leveraged company', 'A company with debt.'], ['law of one price', 'Same payoff, same price.'], ['Early exercise', 'Exercise before expiration.'], ['zero-coupon debt', 'Everything is repaid in one amount at maturity.']],
  });
})();
