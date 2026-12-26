/* CFA Level I · Derivatives · Reading 67: Forward Commitment and Contingent Claim Features and Instruments
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, table, rng, normal, button, linspace } = KT.tools;

  function vizMargin(root) {
    const f = frame(root, 'Margin account of a futures buyer', 'Contract for 100 units, bought at 500. The balance changes every day with the settlement price.');
    const im = slider(f.ctr, { label: 'Initial margin', min: 1500, max: 5000, step: 250, value: 2500, format: n0 }, upd);
    const mm = slider(f.ctr, { label: 'Maintenance margin', min: 1000, max: 4500, step: 250, value: 2000, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Daily volatility', min: 0.002, max: 0.02, step: 0.001, value: 0.008, format: p1 }, upd);
    let seed = 4; button(f, 'New price path', () => { seed++; upd(); });
    function upd() {
      const M = Math.min(mm.value, im.value), R = rng(seed), p = [500], b = [im.value], calls = [], pre = [im.value]; let dep = im.value;
      for (let d = 1; d <= 15; d++) { p.push(Math.round(10 * p[d - 1] * (1 + v.value * normal(R))) / 10); let x = b[d - 1] + 100 * (p[d] - p[d - 1]); pre.push(x); if (x < M) { calls.push([d, im.value - x]); dep += im.value - x; x = im.value; } b.push(x); }
      const pts = []; for (let d = 0; d <= 15; d++) { pts.push([d, pre[d]]); if (b[d] !== pre[d]) pts.push([d, b[d]]); }
      const lo = Math.min(...pre, M), hi = Math.max(...b);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 15.4], label: 'Day', format: n0 }, y: { domain: [lo - 200, hi + 300], label: 'Balance', format: n0 }, legend: [{ label: 'balance', color: C1 }, { label: 'initial margin', color: C3 }, { label: 'maintenance margin', color: C2 }, { label: 'margin call', color: C4 }], series: [{ type: 'hline', value: im.value, color: C3 }, { type: 'hline', value: M, color: C2 }, { type: 'line', data: pts, color: C1, width: 3 }, { type: 'points', data: calls.map(c => [c[0], pre[c[0]]]), color: C4, r: 7 }] });
      const g = 100 * (p[15] - 500);
      f.out.innerHTML = `<span>Margin calls: <b>${calls.length}</b></span><span>Total paid in: <b>${n0(dep)}</b></span><span>Total result: <b>${n0(g)}</b></span>`;
      const d = calls.length ? calls[0][0] : 1;
      explain(f.calc, [
        [`Day ${d}: the settlement price moves from ${n1(p[d - 1])} to ${n1(p[d])}. The daily result:`, T`100\cdot(${F(p[d], 1)} - ${F(p[d - 1], 1)}) = ${F(100 * (p[d] - p[d - 1]), 0)}`],
        ['The balance after it:', T`${F(b[d - 1], 0)} ${p[d] < p[d - 1] ? '-' : '+'} ${F(Math.abs(100 * (p[d] - p[d - 1])), 0)} = ${F(pre[d], 0)}`],
        [calls.length ? `This is below the maintenance margin of ${M}. The balance has to be brought up to the initial margin, not only to the maintenance one:` : `It never fell below ${M}, so there was no margin call.`, calls.length ? T`${im.value} - ${F(pre[d], 0)} = ${F(im.value - pre[d], 0)}` : null],
        ['Result of the 15 days: final balance minus everything paid in. It is the same as if we had settled only at the end:', T`${F(b[15], 0)} - ${F(dep, 0)} = 100\cdot(${F(p[15], 1)} - 500) = ${F(g, 0)}`],
      ]);
    }
    upd();
  }

  function vizSwap(root) {
    const f = frame(root, 'Payments of an interest rate swap', 'Notional 10 million, quarterly payments for 2 years. The fixed payer receives the floating rate.');
    const k = slider(f.ctr, { label: 'Swap rate (fixed)', min: 0.01, max: 0.06, step: 0.0025, value: 0.03, format: p2 }, upd);
    const a = slider(f.ctr, { label: 'Reference rate today', min: 0, max: 0.06, step: 0.0025, value: 0.02, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Its change per quarter', min: -0.005, max: 0.005, step: 0.0005, value: 0.002, format: x => p2(x) }, upd);
    function upd() {
      const r = [...Array(8).keys()].map(i => Math.max(0, a.value + i * d.value)), N = r.map(x => 10000 * (x - k.value) / 4), M = Math.max(20, ...N.map(Math.abs)) * 1.15;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0.4, 8.6], label: 'Quarter', format: n0, ticks: [1, 2, 3, 4, 5, 6, 7, 8] }, y: { domain: [-M, M], label: 'Net payment to the fixed payer (thousand)', format: n0 }, legend: [{ label: 'receives', color: C3 }, { label: 'pays', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, ...N.map((x, i) => ({ type: 'segment', from: [i + 1, 0], to: [i + 1, x], color: x >= 0 ? C3 : C2, width: 22 }))] });
      f.out.innerHTML = `<span>First payment: <b>${n1(N[0])} thousand</b></span><span>Total: <b>${n1(N.reduce((x, y) => x + y, 0))} thousand</b></span>`;
      explain(f.calc, [
        ['Fixed payment every quarter:', T`10{,}000{,}000\cdot\frac{${P(k.value, 2)}}{4} = ${F(1e7 * k.value / 4, 0)}`],
        ['The first floating payment is based on today’s rate, so it is already known:', T`10{,}000{,}000\cdot\frac{${P(r[0], 2)}}{4} = ${F(1e7 * r[0] / 4, 0)}`],
        ['The second one uses the rate at the end of the first quarter:', T`10{,}000{,}000\cdot\frac{${P(r[1], 2)}}{4} = ${F(1e7 * r[1] / 4, 0)}`],
        ['Only the difference is paid. In the second quarter:', T`${F(1e7 * r[1] / 4, 0)} - ${F(1e7 * k.value / 4, 0)} = ${F(1000 * N[1], 0)}`],
        ['The notional of 10 million never changes hands: it is only used to calculate interest.', null],
      ]);
    }
    upd();
  }

  const POS = ['long call', 'short call', 'long put', 'short put'];
  function vizOpt(root) {
    const f = frame(root, 'Payoff and profit of an option', 'Payoff: what it is worth at expiration. Profit: the premium is taken into account too.');
    const o = slider(f.ctr, { label: 'Position', min: 0, max: 3, step: 1, value: 0, format: x => POS[x] }, upd);
    const X = slider(f.ctr, { label: 'Exercise price', min: 30, max: 70, step: 1, value: 50, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Premium', min: 1, max: 12, step: 0.5, value: 4, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Price at expiration', min: 0, max: 100, step: 1, value: 58, format: n0 }, upd);
    function upd() {
      const call = o.value < 2, sg = o.value % 2 ? -1 : 1, pay = x => Math.max(0, call ? x - X.value : X.value - x), pr = x => sg * (pay(x) - c.value), be = call ? X.value + c.value : X.value - c.value, D = [0, X.value, 100];
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 100], label: 'Price of the underlying at expiration', format: n0 }, y: { domain: [-72, 72], label: 'Value', format: n0 }, legend: [{ label: 'profit', color: sg > 0 ? C3 : C2 }, { label: 'payoff', color: MUTED }, { label: 'break-even', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: D.map(x => [x, sg * pay(x)]), color: MUTED, width: 2.5, dash: '5 4' }, { type: 'line', data: D.map(x => [x, pr(x)]), color: sg > 0 ? C3 : C2, width: 3.5 }, { type: 'points', data: [[be, 0]], color: C4, r: 7 }, { type: 'points', data: [[s.value, pr(s.value)]], color: C1, r: 8 }] });
      f.out.innerHTML = `<span>Payoff: <b>${n1(sg * pay(s.value))}</b></span><span>Profit: <b>${n1(pr(s.value))}</b></span><span>Break-even: <b>${n1(be)}</b></span>`;
      explain(f.calc, [
        [`Payoff of the ${call ? 'call' : 'put'} for its owner:`, call ? T`\max(0;\ ${s.value} - ${X.value}) = ${F(pay(s.value), 0)}` : T`\max(0;\ ${X.value} - ${s.value}) = ${F(pay(s.value), 0)}`],
        [sg > 0 ? 'Profit of the buyer: payoff minus the premium paid.' : 'Profit of the writer: premium received minus the payoff.', sg > 0 ? T`${F(pay(s.value), 0)} - ${F(c.value, 1)} = ${F(pr(s.value), 1)}` : T`${F(c.value, 1)} - ${F(pay(s.value), 0)} = ${F(pr(s.value), 1)}`],
        ['Break-even price:', T`${X.value} ${call ? '+' : '-'} ${F(c.value, 1)} = ${F(be, 1)}`],
        [['Largest loss: the premium. The gain has no upper limit.', 'Largest gain: the premium. The loss has no upper limit.', `Largest loss: the premium. Largest gain: ${n1(X.value - c.value)}, if the price falls to zero.`, `Largest gain: the premium. Largest loss: ${n1(X.value - c.value)}, if the price falls to zero.`][o.value], null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1der/instruments',
    kicker: 'CFA Level I · Derivatives · Reading 67',
    title: 'Forwards, Futures, Swaps, Options and Credit Derivatives',
    lead: 'Two sentences that sound alike, but are entirely different: “I will buy your car in May for 9,000”, and “I may buy your car in May for 9,000”. The first one is an obligation for both of us. The second one is a right for me, and an obligation for you, so you will rightly ask for money for it. All derivatives belong to one of the two families. In this chapter we meet every important member.',
    story: [
      ['di-fut', '<path d="M10 20 L30 28 L50 18 L70 40 L90 34 L110 48" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 54 H110" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="6 4"/>', 'Futures', 'Settlement every day'],
      ['di-swap', '<path d="M24 22 H92 L82 14 M96 42 H28 L38 50" fill="none" stroke="currentColor" stroke-width="4"/><path d="M24 22 H92" stroke="var(--hero-accent)" stroke-width="4"/>', 'Swaps', 'Fixed for floating, CDS'],
      ['di-opt', '<path d="M12 46 H56 L104 12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 36 H108" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>', 'Options', 'Right for a price'],
      ['di-comp', '<path d="M60 8 V20 M28 20 H92 M28 20 V34 M92 20 V34" stroke="currentColor" stroke-width="3" fill="none"/><rect x="10" y="34" width="36" height="20" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="74" y="34" width="36" height="20" rx="4" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Two families', 'Obligation or right'],
    ],
    secs: [
      ['di-theory', 'Theory', 'Theory: obligation or right', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Forward commitment</b><p>Obligation of both parties: forward, futures, most swaps.</p></div>
<div><b>Contingent claim</b><p>Pays only if something happens: option, credit default swap.</p></div>
<div><b>Margin</b><p>Collateral deposited for futures. Not a loan.</p></div>
<div><b>Mark-to-market</b><p>Gains and losses are settled every day at the new price.</p></div>
<div><b>Notional principal</b><p>Amount on which the payments of a swap are calculated.</p></div>
<div><b>Exercise (strike) price</b><p>Price at which the owner of the option may trade.</p></div>
<div><b>Premium</b><p>Price of the option, paid by the buyer to the writer.</p></div>
<div><b>Credit event</b><p>Bankruptcy, missed payment, forced restructuring.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1840s farmers took their grain to <b>Chicago</b> after harvest, when everybody else did. Prices collapsed, and corn was thrown into the lake. In spring there was a shortage. So merchants began to agree on prices ahead, with “to arrive” contracts. Many broke them if the price turned against them. In 1865 the Chicago Board of Trade therefore standardized the contracts, and required a deposit: this is how the modern futures contract was born. Daily settlement exists because of people who did not keep their word. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: symmetric and asymmetric</h3>
<p>With a <b>forward commitment</b> the gain and the loss are symmetric, so at the start it is worth zero, and costs nothing. With a <b>contingent claim</b> the buyer can only win at expiration, the writer can only lose. No one would sell this for free, so it has a price: the <b>premium</b>.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Options are examined at expiration.</b> Before that they are worth more, because something may still happen. This is the subject of a later chapter.</p>
<p><b>2. The option is European.</b> It can be exercised only at expiration. An American one at any time. At expiration there is no difference between them.</p>
<p><b>3. We ignore the interest on the premium.</b> It is paid today, the payoff arrives later. In precise calculations this counts too.</p>
<p><b>4. The owner is rational.</b> They exercise only if it is worth it.</p>
</div>`],
      ['di-fut', 'Futures', 'Forwards and futures', T`
<table class="t"><tr><th></th><th>Forward</th><th>Futures</th></tr>
<tr><td>Market</td><td>OTC, custom-made</td><td>exchange, standardized</td></tr>
<tr><td>Settlement of gains</td><td>once, at maturity</td><td>every day</td></tr>
<tr><td>Collateral</td><td>by agreement</td><td>margin, compulsory</td></tr>
<tr><td>Counterparty risk</td><td>present</td><td>minimal: clearing house</td></tr>
<tr><td>Can it be closed early?</td><td>with difficulty</td><td>easily, there is a secondary market</td></tr></table>
<viz margin>
<ol class="steps">
<li><b>Initial margin</b><p>Both buyer and seller deposit it before trading. About as much as the largest move expected in a day.</p></li>
<li><b>Settlement price</b><span class="who">exchange</span><p>Average of the trades at the end of the day.</p></li>
<li><b>Mark-to-market</b><p>The gain is credited to one account, and the loss is taken from the other. After this the value of the contract is zero again.</p></li>
<li><b>Margin call</b><p>If the balance is below the maintenance margin, it has to be brought up to the <b>initial</b> margin, or the position is closed.</p></li>
</ol>
<div class="box warn"><p><b>Not the same as with shares.</b> When buying shares on margin we borrow, pay interest, and only have to reach the maintenance level again. With futures there is no loan, and the initial level has to be reached.</p></div>
<p><b>Price limits:</b> some exchanges allow only a certain change in a day. <b>Circuit breaker:</b> when the limit is reached, trading stops for a short time.</p>`],
      ['di-swap', 'Swaps', 'Swaps and credit derivatives', T`
<deal swap>
<viz swap>
<ul>
<li>The swap rate is chosen so that the swap is worth <b>zero</b> at the start.</li>
<li>Floating payments are set in <b>advance</b>, and paid at the end of the period (in arrears).</li>
<li>Usual user: a company with a floating-rate loan pays fixed in the swap. What it receives from the swap covers its loan, so it has a fixed-rate debt.</li>
<li>A swap can be regarded as a <b>series of forwards</b>.</li>
</ul>
<h3>Credit default swap (CDS)</h3>
<deal cds>
<div class="compare">
<div><b>Protection buyer</b><p>Pays a regular premium. If there is a credit event, receives the loss in value. Whoever owns the bond is thus insured.</p></div>
<div><b>Protection seller</b><p>Receives the premium, and bears the loss. The risk is similar to owning the bond, but it does not have to be bought.</p></div>
</div>
<p>The premium corresponds roughly to the yield spread of the bond: compensation for the expected loss, that is, probability of default times loss given default.</p>`],
      ['di-opt', 'Options', 'Options: value and profit at expiration', T`
<div class="compare">
<div><b>Call</b><p>Right to <b>buy</b>. Good if the price rises.</p></div>
<div><b>Put</b><p>Right to <b>sell</b>. Good if the price falls.</p></div>
</div>
<viz opt>
<table class="t"><tr><th>Position</th><th>Payoff</th><th>Profit</th><th>Largest gain</th><th>Largest loss</th><th>Exposure</th></tr>
<tr><td><b>Long call</b></td><td>$\max(0; S_T - X)$</td><td>payoff $- c_0$</td><td>unlimited</td><td>$c_0$</td><td>long</td></tr>
<tr><td><b>Short call</b></td><td>$-\max(0; S_T - X)$</td><td>$c_0 -$ payoff</td><td>$c_0$</td><td>unlimited</td><td>short</td></tr>
<tr><td><b>Long put</b></td><td>$\max(0; X - S_T)$</td><td>payoff $- p_0$</td><td>$X - p_0$</td><td>$p_0$</td><td>short</td></tr>
<tr><td><b>Short put</b></td><td>$-\max(0; X - S_T)$</td><td>$p_0 -$ payoff</td><td>$p_0$</td><td>$X - p_0$</td><td>long</td></tr></table>
<div class="fgrid">
<div class="fcard"><span class="flabel">Break-even of a call</span>$$S_T = X + c_0$$</div>
<div class="fcard"><span class="flabel">Break-even of a put</span>$$S_T = X - p_0$$</div>
</div>
<div class="box warn"><p>An option may be worth <b>exercising</b> even if the profit is negative. With $X = 50$, premium 4 and $S_T = 52$ the payoff is 2, the profit −2. Without exercising it would be −4.</p></div>`],
      ['di-comp', 'Two families', 'Forward commitments and contingent claims', T`
<table class="t"><tr><th></th><th>Forward commitment</th><th>Contingent claim</th></tr>
<tr><td>Members</td><td>forward, futures, interest rate swap</td><td>options, CDS</td></tr>
<tr><td>Who is obliged?</td><td>both parties</td><td>only the seller (writer)</td></tr>
<tr><td>Value at the start</td><td>zero</td><td>positive: the buyer pays a premium</td></tr>
<tr><td>Result</td><td>symmetric, a straight line</td><td>one-sided, a broken line</td></tr>
<tr><td>Loss of the buyer</td><td>may be large</td><td>at most the premium</td></tr></table>
<h3>Same expectation, four instruments</h3>
<p>You think that a share trading at 50 will rise. After three months it stands at 60, or at 40:</p>
<table class="t"><tr><th>Position</th><th>If 60</th><th>If 40</th></tr>
<tr><td>Buy the share</td><td>+10</td><td>−10</td></tr>
<tr><td>Long forward at 50.5</td><td>+9.5</td><td>−10.5</td></tr>
<tr><td>Long call, $X = 50$, premium 3</td><td>+7</td><td>−3</td></tr>
<tr><td>Short put, $X = 50$, premium 2.5</td><td>+2.5</td><td>−7.5</td></tr></table>`],
      ['di-prac', 'In practice', 'How is it done in practice? One coffee roaster, three solutions', T`
<p>A roaster needs 37,500 pounds of coffee in four months. The price is now 1.80 per pound. It can still make a profit up to 2.05.</p>
<ol class="steps">
<li><b>Futures</b><p>One contract is exactly 37,500 pounds, price: 1.84. Initial margin 6,000. The purchase price is fixed, but if coffee becomes cheaper, daily losses have to be paid.</p></li>
<li><b>Forward from a trader</b><p>1.86 with delivery to the door, in the quality used. No margin, but what if the trader goes bankrupt?</p></li>
<li><b>Call option</b><p>Exercise price 1.90, premium 0.07 = 2,625. The most expensive outcome is 1.97, but if coffee becomes cheaper, it can buy cheaply.</p></li>
<li><b>Comparison</b><span class="who">owner</span><table class="t"><tr><th>Price in 4 months</th><th>Futures</th><th>Call</th><th>Nothing</th></tr><tr><td>1.40</td><td>1.84</td><td>1.47</td><td>1.40</td></tr><tr><td>1.80</td><td>1.84</td><td>1.87</td><td>1.80</td></tr><tr><td>2.40</td><td>1.84</td><td>1.97</td><td>2.40</td></tr></table></li>
<li><b>Decision</b><p>Competitors do not hedge, so if coffee becomes cheap, they will lower their prices. The owner therefore chooses the call: a ceiling on the cost, but cheap coffee is still possible.</p></li>
</ol>`],
    ],
    deals: {
      swap: { w: 720, h: 155, aria: 'Fixed for floating interest rate swap', nodes: { L: { x: 95, y: 80, label: 'Lender', sub: 'floating-rate loan', kind: 'mkt', w: 140 }, C: { x: 340, y: 80, label: 'Company', sub: 'pays fixed', kind: 'me', w: 130 }, D: { x: 620, y: 80, label: 'Swap dealer', sub: 'pays floating', kind: 'bank', w: 140 } }, edges: [{ from: 'C', to: 'L', label: 'MRR', color: 'c1' }, { from: 'D', to: 'C', label: 'MRR', color: 'c1', lane: 1 }, { from: 'C', to: 'D', label: 'fixed 3%', color: 'c4', lane: 1 }], caption: 'What comes from the dealer goes on to the lender. The company is left with the fixed 3%.' },
      cds: { w: 720, h: 260, aria: 'Credit default swap', nodes: { B: { x: 110, y: 75, label: 'Protection buyer', sub: 'owns the bond', kind: 'me', w: 160 }, S: { x: 610, y: 75, label: 'Protection seller', sub: 'takes the risk', kind: 'bank', w: 160 }, R: { x: 110, y: 205, label: 'Reference bond', sub: 'issuer X', kind: 'mkt', w: 160 } }, edges: [{ from: 'B', to: 'S', label: 'premium every quarter', color: 'c4', lane: 1 }, { from: 'S', to: 'B', label: 'after a credit event: the loss', color: 'c2', dash: true, lane: 1 }, { from: 'R', to: 'B', label: 'interest', color: 'c3' }], caption: 'The protection seller pays only if the issuer of the reference bond fails. This is why it is a contingent claim.' },
    },
    viz: { margin: vizMargin, swap: vizSwap, opt: vizOpt },
    qa: [
      ['Compare forward and futures contracts.', 'Both oblige the parties to trade an underlying later at a price agreed today. A forward is a custom contract in the OTC market, settled once at maturity, and carries counterparty risk. A futures contract is standardized, traded on an exchange, backed by a clearing house, and its gains and losses are settled every day through margin accounts. Therefore its counterparty risk is minimal and it can be closed easily, but it is less flexible.', ['same obligation', 'custom vs standard', 'daily settlement', 'counterparty risk']],
      ['How does the margin system of futures work?', 'Buyer and seller deposit the initial margin. At the end of every day the exchange determines the settlement price, and the change is credited to one account and debited to the other. If a balance falls below the maintenance margin, the owner gets a margin call, and has to bring it back to the initial margin, or the position is closed. As a loss can be at most about one day’s move, the clearing house can guarantee the contract.', ['initial margin', 'mark-to-market', 'maintenance margin', 'restore to initial']],
      ['What is a credit default swap, and why is it a contingent claim?', 'The protection buyer pays a regular premium to the protection seller. If a credit event occurs at the reference issuer, such as bankruptcy, failure to pay or involuntary restructuring, the seller pays an amount that offsets the loss in value. Since the payment of the seller depends on an event, it is a contingent claim, unlike other swaps. The seller has an exposure similar to owning the bond.', ['premium', 'credit event', 'payment for the loss', 'depends on an event']],
      ['Why must an option buyer pay a premium, while the buyer of a forward does not?', 'The forward is symmetric: either party may gain or lose, and the price is set so that its value is zero at the start. The option buyer has only a right: they exercise when it is favourable, so the payoff can never be negative. The writer can only lose at expiration. They take on this obligation only for a payment, the premium.', ['symmetric vs asymmetric', 'right vs obligation', 'nonnegative payoff', 'compensation']],
      ['Which option positions are bullish, and which are bearish? What are the largest gains and losses?', 'Bullish are the long call and the short put, bearish are the long put and the short call. The buyer of a call may lose at most the premium, and may gain without limit. The writer of a call is in the opposite situation. The buyer of a put may also lose the premium, and gains at most the exercise price minus the premium, if the underlying falls to zero. The writer of the put loses at most this amount.', ['long call, short put', 'long put, short call', 'premium', 'unlimited loss of the call writer']],
      ['Contrast forward commitments with contingent claims.', 'A forward commitment is a binding promise of both parties: forwards, futures and most swaps. A contingent claim gives a payoff only if a certain event occurs: options, where the price has to be above or below the exercise price, and credit default swaps, where a credit event has to occur. In the first case the value at the start is zero and the payoff is symmetric, in the second a premium is paid and the payoff is one-sided.', ['binding on both', 'event', 'premium', 'shape of payoff']],
    ],
    probs: [
      ['Margin account', 'You sell a futures contract for 1,000 barrels at 80.00. Initial margin 6,000, maintenance margin 4,800. Settlement prices: day 1: 80.70, day 2: 81.40, day 3: 80.90. How does the balance change?', [
        ['Day 1 (short: a rise is a loss)', T`$$6{,}000 - 1{,}000\cdot 0.70 = 5{,}300$$ Above 4,800, no call.`],
        ['Day 2', T`$$5{,}300 - 1{,}000\cdot 0.70 = 4{,}600 \lt 4{,}800$$`],
        ['Margin call: up to the initial margin', T`$$6{,}000 - 4{,}600 = 1{,}400$$`],
        ['Day 3', T`$$6{,}000 + 1{,}000\cdot 0.50 = 6{,}500$$`],
        ['Check', T`$$6{,}500 - (6{,}000 + 1{,}400) = -900 = 1{,}000\cdot(80.00 - 80.90)$$`]]],
      ['Swap payment', 'Notional 25 million, semiannual payments, swap rate 3.4%. The reference rate at the beginning of the period was 4.1%, at its end it is 3.8%. Who pays how much at the end of the period?', [
        ['Fixed', T`$$25{,}000{,}000\cdot\frac{0.034}{2} = 425{,}000$$`],
        ['Floating: the rate at the beginning counts', T`$$25{,}000{,}000\cdot\frac{0.041}{2} = 512{,}500$$`],
        ['Net', 'The floating payer pays 87,500 to the fixed payer.']]],
      ['Profit from options', 'A call with an exercise price of 80 costs 5, a put with the same exercise price costs 3.5. How much are the profits of all four positions if the price at expiration is 72, and if it is 88?', [
        ['At 72: payoffs', T`$$\text{call: } 0,\qquad \text{put: } 80 - 72 = 8$$`],
        ['At 72: profits', 'Long call −5, short call +5, long put +4.5, short put −4.5.'],
        ['At 88: payoffs', T`$$\text{call: } 8,\qquad \text{put: } 0$$`],
        ['At 88: profits', 'Long call +3, short call −3, long put −3.5, short put +3.5.']]],
      ['Break-even and extremes', 'You write a put: exercise price 40, premium 2.20, for 100 shares. How much is the break-even price, the largest gain and the largest loss?', [
        ['Break-even', T`$$40 - 2.20 = 37.80$$`],
        ['Largest gain', T`$$100\cdot 2.20 = 220$$`],
        ['Largest loss (price falls to 0)', T`$$100\cdot(40 - 2.20) = 3{,}780$$`]]],
    ],
    mcq: [
      ['Which one is a contingent claim?', ['Futures', 'Interest rate swap', 'Credit default swap'], 2, 'It pays only after a credit event.'],
      ['After a margin call the futures account has to be brought up to:', ['the maintenance margin', 'the initial margin', 'the full contract value'], 1, 'Unlike with shares bought on margin.'],
      ['Futures margin is:', ['a loan from the broker', 'collateral deposited by both parties', 'a fee to the exchange'], 1, 'No interest is paid on it as on a loan.'],
      ['Daily mark-to-market of futures:', ['returns the value of the contract to zero', 'changes the contract size', 'increases counterparty risk'], 0, 'Gains and losses have been paid out.'],
      ['Notional 8 million, quarterly payments, fixed 2.5%, floating 3.0%. The fixed payer:', ['pays 10,000', 'receives 10,000', 'receives 40,000'], 1, '8,000,000·0.5%/4.'],
      ['In a swap the floating payment at the end of the first period is:', ['known at the start', 'determined at its end', 'always zero'], 0, 'It is based on the rate at the beginning.'],
      ['The largest loss of a put buyer:', ['the premium', 'the exercise price', 'unlimited'], 0, 'They do not have to exercise.'],
      ['Which position can have an unlimited loss?', ['Short put', 'Short call', 'Long put'], 1, 'The price can rise without limit.'],
      ['Call: X = 60, premium 4. The price at expiration is 62. The buyer:', ['does not exercise', 'exercises, and loses 2 in total', 'exercises, and gains 2 in total'], 1, 'Payoff 2, premium 4.'],
      ['Break-even price of a put with X = 45, premium 3:', ['42', '45', '48'], 0, '45 − 3.'],
      ['Which two have long exposure to the underlying?', ['Long call and short put', 'Long call and long put', 'Short call and long put'], 0, 'Both gain if the price rises.'],
      ['The seller of protection in a CDS has a risk similar to:', ['the owner of the reference bond', 'the short seller of the bond', 'the buyer of a put on the bond'], 0, 'They lose if the issuer fails.'],
    ],
    sum: {
      formulas: [
        ['payoff of a call', T`$\max(0;\ S_T - X)$`, 'for its owner'],
        ['payoff of a put', T`$\max(0;\ X - S_T)$`, 'for its owner'],
        ['profit of a buyer', T`$\text{payoff} - \text{premium}$`, 'writer: the opposite'],
        ['break-even', T`$X + c_0,\qquad X - p_0$`, 'call, put'],
        ['swap payment to the fixed payer', T`$N\cdot(MRR - r_{fix})\cdot\dfrac{1}{m}$`, T`$m$: payments a year`],
        ['daily result of a futures', T`$\pm\,\text{size}\cdot(f_t - f_{t-1})$`, '+ long, − short'],
      ],
      mistakes: [['Bringing the balance up only to the maintenance margin.', 'With futures to the initial margin.'], ['Mixing up payoff and profit.', 'Profit also contains the premium.'], ['Using the rate at the end of the period in a swap.', 'The one at the beginning counts.'], ['Believing that a CDS is a forward commitment, because it is called a swap.', 'It is a contingent claim.'], ['Not exercising because the total result is negative.', 'The premium has already been spent. Only the payoff counts.']],
      terms: [['initial / maintenance margin', 'deposit at the start / lowest level'], ['settlement price', 'official closing price'], ['notional', 'basis for calculating payments'], ['writer', 'seller of the option'], ['premium', 'price of the option'], ['credit event', 'default, bankruptcy, forced restructuring'], ['SOFR', 'US overnight reference rate']],
      goals: [['Forwards, futures, swaps, options, credit derivatives', '<a href="#di-fut">Part 1</a>, <a href="#di-swap">Part 2</a>, <a href="#di-opt">Part 3</a>, T1, T2, T3, P1, P2'], ['Value at expiration and profit of calls and puts', '<a href="#di-opt">Part 3</a>, T4, T5, P3, P4'], ['Forward commitments and contingent claims', '<a href="#di-comp">Part 4</a>, T6']],
      note: '<b>Which year is your exam?</b> The Derivatives readings are the same in 2026 and 2027.',
    },
    defs: { S: ['Price at expiration', 'Market price of the underlying on the day T.'], X: ['Exercise price', 'The owner of the option may trade at this price.'], c: ['Call premium', 'Price of the call today.'], p: ['Put premium', 'Price of the put today.'], MRR: ['Market reference rate', 'For example SOFR or EURIBOR.'], f: ['Futures price', 'Settlement price on the given day.'] },
    symbols: [['S_T', 'S'], ['X', 'X'], ['c_0', 'c'], ['p_0', 'p'], ['MRR', 'MRR'], [/(?<![A-Za-z\\{])f_(?:t|\{t-1\})/, 'f']],
    terms: [['secondary market', 'Where existing contracts are bought and sold.'], ['in arrears', 'At the end of the period.'], ['restructuring', 'The terms of the debt are changed to the disadvantage of the creditor.'], ['yield spread', 'How much more it yields than a government bond.'], ['loss given default', 'The part of the claim that is lost.'], ['Bullish', 'Expecting a rise.'], ['bearish', 'Expecting a fall.'], ['close to that', '']].filter(t => t[1]),
  });
})();
