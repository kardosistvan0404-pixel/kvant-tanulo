/* FRM Part I · Financial Markets and Products · Trading Strategies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, bs = (S, K, r, s, t, c = 1) => { const a = (Math.log(S / K) + (r + s * s / 2) * t) / (s * Math.sqrt(t)), b = a - s * Math.sqrt(t); return c * (S * N(c * a) - K * Math.exp(-r * t) * N(c * b)); };
  const R0 = 0.04, T0 = 0.5, pr = (K, s, c = 1) => bs(50, K, R0, s, T0, c);
  const T_ = T;
  function chart(f, g, lab, parts, at) {
    const X = linspace(25, 75, 100), Y = X.map(g), a = Math.min(...Y), b = Math.max(...Y), m = Math.max(3, (b - a) * 0.12);
    draw(f.plot, { height: 230, x: { domain: [25, 75], label: 'Share price at expiration', format: n0 }, y: { domain: [a - m, b + m], label: 'Profit', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, ...(parts || []).map(h => ({ type: 'line', data: X.map(x => [x, Math.max(a - m, Math.min(b + m, h(x)))]), color: MUTED, width: 1.6, dash: true })), { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[at, g(at)]], color: C2, r: 7 }] });
  }
  function vizPpn(root) {
    const f = frame(root, 'Principal-protected note', 'Investor pays 1,000. The bank promises at least the amount back, plus the gains of a share index.');
    const r = slider(f.ctr, { label: 'Interest rate (continuous)', min: 0, max: 0.1, step: 0.0025, value: 0.06, format: p2 }, upd);
    const T = slider(f.ctr, { label: 'Years', min: 1, max: 10, step: 1, value: 3, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.08, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Dividend yield', min: 0, max: 0.04, step: 0.0025, value: 0.015, format: p2 }, upd);
    function upd() {
      const B = 1000 * Math.exp(-r.value * T.value), left = 1000 - B, c = bs(1000 * Math.exp(-q.value * T.value), 1000, r.value, s.value, T.value), part = left / c, k = 100 / 1100;
      f.plot.innerHTML = bars([{ label: 'Zero-coupon bond', w: B * k, color: C1, text: n1(B) }, { label: 'left for the option', off: B * k, w: left * k, color: C2, text: n1(left) }, { label: 'Price of an at-the-money call', w: c * k, color: MUTED, text: n1(c) }]);
      f.out.innerHTML = `<span>Maximum participation in gains: <b>${p0(Math.min(part, 9.99))}</b></span><span><b>${part >= 1 ? `Profitable for the bank: ${n1(left - c)} remains` : 'Full participation is not affordable'}</b></span>`;
      explain(f.calc, [
        ['Bond:', T_`1000\,e^{-${F(r.value, 4)}\cdot ${F(T.value, 0)}} = ${F(B, 1)}`],
        ['Participation:', T_`\frac{1000 - ${F(B, 1)}}{${F(c, 1)}} = ${P(part, 0)}`],
        ['With low interest rates and high volatility the note no longer works; then banks cap gains or lengthen the maturity. The investor loses dividends and interest and bears the credit risk of the bank.', null],
      ]);
    }
    upd();
  }


  function vizStock(root) {
    const f = frame(root, 'One option and the share', 'Share bought at 50, options with six months.');
    let k = 'Covered call'; ['Covered call', 'Protective put', 'Short share + call', 'Short share + short put'].forEach(n => button(f, n, () => { k = n; upd(); }));
    const K = slider(f.ctr, { label: 'Exercise price', min: 40, max: 60, step: 1, value: 52, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const S = slider(f.ctr, { label: 'Share price at expiration', min: 25, max: 75, step: 1, value: 58, format: n0 }, upd);
    function upd() {
      const c = pr(K.value, s.value), p = pr(K.value, s.value, -1), cc = x => Math.max(x - K.value, 0), pp = x => Math.max(K.value - x, 0);
      const Z = { 'Covered call': [x => x - 50, x => c - cc(x), 'short put'], 'Protective put': [x => x - 50, x => pp(x) - p, 'long call'], 'Short share + call': [x => 50 - x, x => cc(x) - c, 'long put'], 'Short share + short put': [x => 50 - x, x => p - pp(x), 'short call'] }[k];
      const g = x => Z[0](x) + Z[1](x);
      chart(f, g, k, [Z[0], Z[1]], S.value);
      f.out.innerHTML = `<span><b>${k}</b> looks like: <b>${Z[2]}</b></span><span>Profit: <b>${s1(g(S.value))}</b></span><span>Premium: <b>${n2(k === 'Covered call' || k === 'Short share + call' ? c : p)}</b></span>`;
      explain(f.calc, [
        ['Share plus option:', T_`${FP(Z[0](S.value), 1)} + ${FP(Z[1](S.value), 1)} = ${F(g(S.value), 1)}`],
        ['Put–call parity explains the shape: share − call = present value of K − put.', null],
      ]);
    }
    upd();
  }

  function vizSpr(root) {
    const f = frame(root, 'Spreads: options of the same type', 'Share price today 50, six months, prices with a volatility you can choose.');
    let k = 'Bull (calls)'; ['Bull (calls)', 'Bull (puts)', 'Bear (puts)', 'Butterfly', 'Box'].forEach(n => button(f, n, () => { k = n; upd(); }));
    const a = slider(f.ctr, { label: 'Lower exercise price', min: 36, max: 48, step: 1, value: 45, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Upper exercise price', min: 50, max: 64, step: 1, value: 55, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const S = slider(f.ctr, { label: 'Share price at expiration', min: 25, max: 75, step: 1, value: 53, format: n0 }, upd);
    function upd() {
      const L = a.value, U = b.value, M = (L + U) / 2, w = s.value, c = (x, K) => Math.max(x - K, 0), p = (x, K) => Math.max(K - x, 0);
      const Z = {
        'Bull (calls)': [x => c(x, L) - c(x, U), pr(L, w) - pr(U, w), 'buy call with low K, sell call with high K'],
        'Bull (puts)': [x => p(x, L) - p(x, U), pr(L, w, -1) - pr(U, w, -1), 'buy put with low K, sell put with high K: money comes in first'],
        'Bear (puts)': [x => p(x, U) - p(x, L), pr(U, w, -1) - pr(L, w, -1), 'buy put with high K, sell put with low K'],
        'Butterfly': [x => c(x, L) - 2 * c(x, M) + c(x, U), pr(L, w) - 2 * pr(M, w) + pr(U, w), `buy calls at ${n1(L)} and ${n1(U)}, sell two at ${n1(M)}`],
        'Box': [x => c(x, L) - c(x, U) + p(x, U) - p(x, L), (U - L) * Math.exp(-R0 * T0), 'bull with calls plus bear with puts: a loan']
      }[k];
      const g = x => Z[0](x) - Z[1];
      chart(f, g, k, [], S.value);
      f.out.innerHTML = `<span>Cost: <b>${n2(Z[1])}</b></span><span>Payoff: <b>${n1(Z[0](S.value))}</b></span><span>Profit: <b>${s2(g(S.value))}</b></span><span>${Z[2]}</span>`;
      explain(f.calc, [
        ['Profit:', T_`${FP(Z[0](S.value), 1)} - ${FP(Z[1], 2)} = ${F(g(S.value), 2)}`],
        [k === 'Box' ? 'The payoff is always the difference in exercise prices, so the box must cost its present value. This applies only to European options.' : k === 'Butterfly' ? 'Gains if the price hardly moves. Its cost is always positive: otherwise arbitrage.' : 'Both gain and loss are limited: one gives up the large gain and thereby finances part of the premium.', null],
      ]);
    }
    upd();
  }

  function vizCal(root) {
    const f = frame(root, 'Calendar spread: selling time', 'Sell a call with three months, buy one with six months, both with exercise price 50. Value when the shorter one expires.');
    const s = slider(f.ctr, { label: 'Volatility today', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility in three months', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const S = slider(f.ctr, { label: 'Share price in three months', min: 25, max: 75, step: 1, value: 50, format: n0 }, upd);
    function upd() {
      const a = bs(50, 50, R0, s.value, 0.25), b = bs(50, 50, R0, s.value, 0.5), g = x => bs(x, 50, R0, v.value, 0.25) - Math.max(x - 50, 0) - (b - a);
      chart(f, g, '', [], S.value);
      f.out.innerHTML = `<span>Cost: <b>${n2(b - a)}</b></span><span>Profit: <b>${s2(g(S.value))}</b></span>`;
      explain(f.calc, [
        ['Cost:', T_`${F(b, 2)} - ${F(a, 2)} = ${F(b - a, 2)}`],
        ['Shape similar to a butterfly: near the exercise price the short option expires worthless while the long one still has the most time value. If volatility rises, the curve moves up. With different exercise prices one speaks of a diagonal spread.', null],
      ]);
    }
    upd();
  }

  function vizComb(root) {
    const f = frame(root, 'Combinations: call and put together', 'Betting on movement, no matter in which direction.');
    let k = 'Straddle'; ['Straddle', 'Strangle', 'Strip', 'Strap', 'Short straddle'].forEach(n => button(f, n, () => { k = n; upd(); }));
    const s = slider(f.ctr, { label: 'Volatility in the price', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const S = slider(f.ctr, { label: 'Share price at expiration', min: 25, max: 75, step: 1, value: 40, format: n0 }, upd);
    function upd() {
      const c = (x, K) => Math.max(x - K, 0), p = (x, K) => Math.max(K - x, 0), w = s.value;
      const Z = { Straddle: [x => c(x, 50) + p(x, 50), pr(50, w) + pr(50, w, -1), 'one call, one put'], Strangle: [x => c(x, 55) + p(x, 45), pr(55, w) + pr(45, w, -1), 'put at 45, call at 55: cheaper, larger movement required'], Strip: [x => c(x, 50) + 2 * p(x, 50), pr(50, w) + 2 * pr(50, w, -1), 'one call, two puts'], Strap: [x => 2 * c(x, 50) + p(x, 50), 2 * pr(50, w) + pr(50, w, -1), 'two calls, one put'], 'Short straddle': [x => -c(x, 50) - p(x, 50), -pr(50, w) - pr(50, w, -1), 'both sold: loss without limit'] }[k];
      const g = x => Z[0](x) - Z[1], X = linspace(0, 150, 1500), be = X.filter((x, i) => i && g(x) * g(X[i - 1]) <= 0 && g(x) !== 0);
      chart(f, g, k, [], S.value);
      f.out.innerHTML = `<span><b>${k}</b>: ${Z[2]}</span><span>Cost: <b>${n2(Z[1])}</b></span><span>Profit: <b>${s2(g(S.value))}</b></span><span>Break-even: <b>${be.map(x => n1(x)).join(' and ')}</b></span>`;
      explain(f.calc, [
        ['Profit:', T_`${FP(Z[0](S.value), 1)} - ${FP(Z[1], 2)} = ${F(g(S.value), 2)}`],
        ['The market already knows of the event: before results or a court ruling volatility and premium are high. One only gains if the movement is larger than priced in.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which strategy fits?', 'Choose the most suitable position.', [
    ['Owns shares and fears a crash, but wants to keep the gains.', 0, 'Part 1', ''], ['Expects a moderate rise and wants a low premium.', 1, 'Part 2', ''], ['A court ruling: either strong rise or strong fall.', 2, 'Part 3', ''], ['Believes that the price will hardly change; loss should be limited.', 3, 'Part 2', 'A short straddle would also gain, but with unlimited loss.'], ['Large movement expected, more probably downwards, and options seem cheap.', 2, 'Part 3', 'More precisely a strip.'], ['Takeover rumours, gains capped at the bid price anyway.', 1, 'Part 2', ''],
  ], ['Protective put', 'Bull spread', 'Straddle or similar', 'Butterfly']);

  KT.chapter({
    id: 'frm1fmp/strategies', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 14',
    title: 'Trading Strategies',
    lead: 'With call, put, share and bond, almost any payoff can be built like with bricks. That is fascinating, but not a free lunch: whoever wants more in one place has to pay for it in another. This chapter gives names to the most frequent building plans.',
    tex: T`\underbrace{\htmlClass{c-beta}{\max(S_T-K_1,0)}}_{\text{bought}}\ -\ \underbrace{\htmlClass{c-prem}{\max(S_T-K_2,0)}}_{\text{sold}}`,
    legend: [['c-beta', 'gain that one wants'], ['c-prem', 'gain that one gives up to finance it']],
    story: [
      ['st-ppn', '<path d="M60 6 L98 18 V34 C98 48 80 56 60 60 C40 56 22 48 22 34 V18 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M42 34 L55 46 L80 22" stroke="var(--hero-accent)" stroke-width="6" fill="none"/>', 'Protected notes', 'Bond plus option'],
      ['st-spr', '<path d="M12 48 H44 L76 16 H108" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 32 H108" stroke="currentColor" stroke-width="2.4"/>', 'Spreads', 'Both sides limited'],
      ['st-comb', '<path d="M14 10 L60 50 L106 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 32 H110" stroke="currentColor" stroke-width="2.4"/>', 'Combinations', 'Betting on movement'],
      ['st-pay', '<path d="M12 52 H34 L46 30 L58 52 H70 L84 14 L98 52 H110" fill="none" stroke="currentColor" stroke-width="4"/><path d="M34 52 L46 30 L58 52 Z M70 52 L84 14 L98 52 Z" fill="var(--hero-accent)"/>', 'Payoffs', 'Assembled from bricks'],
    ],
    secs: [
      ['st-theory', '0. Theory', 'Building payoffs', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Naked position</b><p>Option without the share.</p></div>
<div><b>Covered</b><p>The share for delivery is available.</p></div>
<div><b>Spread</b><p>Several options of the same type.</p></div>
<div><b>Combination</b><p>Calls and puts together.</p></div>
<div><b>Legs</b><p>The components of a strategy.</p></div>
<div><b>Net premium</b><p>Paid minus received.</p></div>
<div><b>Break-even</b><p>Price at which the profit is zero.</p></div>
<div><b>Participation rate</b><p>Share of the gains that one receives.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Douglas Breeden and Robert Litzenberger noted in 1978 that very narrow butterflies are practically bets on a particular price: whoever knows the prices of all calls knows the risk-neutral probability of every outcome. In February 1995 Nick Leeson was sitting on thousands of short straddles on the Nikkei when an earthquake struck Kobe; it brought down Barings Bank. <span class="small">(Extra background, not exam material. The case is discussed under <a href="#/frm1fd/disasters">Financial Disasters</a>.)</span></p>
<h3>The key idea: add up payoffs</h3>
<p>For every price at expiration one adds the payoffs of all legs. Each leg contributes a kink at its exercise price. With enough exercise prices every function can be approximated with butterflies.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. European options, held to expiration.</b> Sold American options may be assigned early and destroy the plan.</p>
<p><b>2. No transaction costs.</b> A butterfly has three legs with three bid–ask spreads.</p>
<p><b>3. Profit = payoff − premium,</b> without interest, as is usual in diagrams.</p>
</div>`],
      ['st-ppn', '1. Protected notes and share strategies', 'Bond plus option', T`
<viz vizPpn>
<deal dealPpn>
<viz vizStock>`],
      ['st-spr', '2. Spreads', 'Both sides limited', T`
<table class="t"><thead><tr><th>Spread</th><th>Composition</th><th>View</th></tr></thead><tbody>
<tr><td>Bull</td><td>buy low K, sell high K (calls or puts)</td><td>moderately rising</td></tr>
<tr><td>Bear</td><td>buy high K, sell low K (puts or calls)</td><td>moderately falling</td></tr>
<tr><td>Box</td><td>bull with calls + bear with puts</td><td>none: loan at the risk-free rate</td></tr>
<tr><td>Butterfly</td><td>one low, one high, two in the middle sold</td><td>little movement</td></tr>
<tr><td>Calendar</td><td>sell short maturity, buy long one, same K</td><td>little movement for now</td></tr>
<tr><td>Diagonal</td><td>different K and different maturity</td><td>mixed</td></tr>
</tbody></table>
<viz vizSpr>
<viz vizCal>`],
      ['st-comb', '3. Combinations', 'Betting on movement', T`
<viz vizComb>`],
      ['st-pay', '4. Payoffs', 'Assembled from bricks', T`
<viz vizCase>
<table class="t"><thead><tr><th>Strategy</th><th>Largest gain</th><th>Largest loss</th></tr></thead><tbody>
<tr><td>Covered call</td><td>K − S₀ + c</td><td>S₀ − c</td></tr>
<tr><td>Protective put</td><td>unlimited</td><td>S₀ − K + p</td></tr>
<tr><td>Bull spread with calls</td><td>K₂ − K₁ − net premium</td><td>net premium</td></tr>
<tr><td>Bear spread with puts</td><td>K₂ − K₁ − net premium</td><td>net premium</td></tr>
<tr><td>Butterfly</td><td>K₂ − K₁ − net premium</td><td>net premium</td></tr>
<tr><td>Long straddle</td><td>unlimited</td><td>c + p</td></tr>
<tr><td>Short strangle</td><td>c + p</td><td>unlimited</td></tr>
</tbody></table>
<p>More on use in portfolios, including Greeks: <a href="#/cfa3der/options">Options strategies</a>.</p>`],
      ['st-prac', 'In practice', 'A pension fund buys cheap protection', T`
<ol class="steps">
<li><b>Define the risk</b><span class="who">risk manager</span><p>Equity 500 million, no more than 10% loss by the end of the year.</p></li>
<li><b>Price the direct way</b><span class="who">bank</span><p>Put at 90%: premium 2.5%, that is 12.5 million.</p></li>
<li><b>Look for financing</b><span class="who">fund manager</span><p>Sell a call at 110%: premium 1.8%.</p></li>
<li><b>Draw the profile</b><span class="who">risk manager</span><p>Collar: between −10% and +10%, cost 0.7%.</p></li>
<li><b>Approve</b><span class="who">committee</span><p>In writing: gains above 10% are given up.</p></li>
<li><b>Request quotes</b><span class="who">trader</span><p>As a package from several banks, not leg by leg.</p></li>
<li><b>Collateral</b><span class="who">operations</span><p>If markets rise strongly, the sold call demands margin.</p></li>
<li><b>Review</b><span class="who">committee</span><p>Is the index of the options the same as that of the fund?</p></li>
</ol>`],
    ],
    deals: { dealPpn: { w: 740, h: 270, aria: 'Principal-protected note', nodes: { I: { x: 100, y: 135, label: 'Investor', sub: 'wants protection', kind: 'me', w: 140 }, B: { x: 370, y: 135, label: 'Bank', sub: 'issues the note', kind: 'bank', w: 140 }, Z: { x: 640, y: 65, label: 'Bond market', sub: 'zero-coupon bond', kind: 'mkt', w: 150 }, O: { x: 640, y: 205, label: 'Option market', sub: 'call on the index', kind: 'mkt', w: 150 } }, edges: [{ from: 'I', to: 'B', label: '1,000', color: 'c1', lane: 1 }, { from: 'B', to: 'I', label: '1,000 + gains', color: 'c2', lane: 1 }, { from: 'B', to: 'Z', label: '835', color: 'c3' }, { from: 'B', to: 'O', label: 'up to 165', color: 'c4' }], caption: 'The bond secures the repayment, the option the gains. What remains is the margin of the bank.' } },
    viz: { vizPpn, vizStock, vizSpr, vizCal, vizComb, vizCase },
    qa: [
      ['Explain how a principal-protected note is built and when it is attractive for the issuer.', 'The bank buys a zero-coupon bond which pays the principal at maturity, and with the remaining money a call on the desired underlying. The note works if the interest saved is larger than the price of the call: high interest rates, long maturity, low volatility and high dividends help. Otherwise gains are capped or only partly passed on.', ['zero-coupon bond + call', 'interest ≥ option price', 'cap, participation']],
      ['Compare a covered call with a protective put.', 'With a covered call one owns the share and sells a call: the premium cushions small losses, but gains end at the exercise price; the shape is that of a short put. With a protective put one buys a put as insurance: the loss is limited, gains remain, minus the premium; the shape is that of a long call. One sells volatility, the other buys it.', ['short put shape', 'long call shape', 'premium received or paid']],
      ['How is a bull spread constructed with calls, and how with puts?', 'With calls one buys the lower exercise price and sells the higher. Since the call with the lower K is dearer, a net payment is required. With puts one also buys the lower and sells the higher K, but receives money at the beginning. The payoff differs by the constant K₂ − K₁, so by parity both have the same profit apart from interest.', ['buy low, sell high', 'debit or credit', 'same profit']],
      ['What is a box spread, and what may it be used for?', 'It consists of a bull spread with calls and a bear spread with puts with the same exercise prices. The payoff is always K₂ − K₁. With European options its price must therefore be the present value of this amount; otherwise there is arbitrage. It can be used to lend or borrow at an implied rate. With American options early exercise destroys this argument.', ['constant payoff', 'present value of K₂ − K₁', 'only European']],
      ['Describe straddle, strangle, strip and strap.', 'A straddle consists of a call and a put with the same exercise price and gains from strong movement in either direction. A strangle uses a lower put and a higher call; it is cheaper but needs a larger movement. A strip has two puts and one call, for those who consider a fall more probable; a strap has two calls and one put. Sellers of these positions bear practically unlimited risk.', ['movement in either direction', 'cheaper, larger movement', '2 puts / 2 calls']],
    ],
    probs: [
      ['Bull spread (3 points)', 'Call K = 45 costs 7.40, call K = 55 costs 2.60. Cost, largest gain, break-even?', [
        ['Cost', T`$$4.80$$`],
        ['Largest gain', T`$$10 - 4.80 = 5.20$$`],
        ['Break-even', T`$$45 + 4.80 = 49.80$$`]]],
      ['Butterfly (4 points)', 'Calls: K = 45 at 7.40, K = 50 at 4.60, K = 55 at 2.60. Cost and profit at 48, 50 and 60?', [
        ['Cost', T`$$7.40 - 9.20 + 2.60 = 0.80$$`],
        ['48', T`$$3 - 0.80 = 2.20$$`],
        ['50', T`$$5 - 0.80 = 4.20$$`],
        ['60', T`$$15 - 20 + 5 - 0.80 = -0.80$$`]]],
      ['Box (3 points)', 'European box with K = 45 and 55, six months, r = 4% continuous, price in the market 9.70. Arbitrage?', [
        ['Value', T`$$10\,e^{-0.02} = 9.80$$`],
        ['Action', 'Buy the box, borrow 9.70.'],
        ['Profit', T`$$10 - 9.70e^{0.02} = 0.10\ \text{per share}$$`]]],
      ['Protected note (3 points)', 'r = 6% continuous, three years, amount 1,000; an at-the-money call costs 130. Is full participation possible? Margin?', [
        ['Bond', T`$$1000e^{-0.18} = 835.3$$`],
        ['Left', T`$$164.7 \gt 130$$`],
        ['Margin', T`$$34.7$$`]]],
      ['Strangle (3 points)', 'Put K = 45 costs 1.70, call K = 55 costs 2.60. Break-evens, profit at 38 and at 50?', [
        ['Cost', T`$$4.30$$`],
        ['Break-evens', T`$$40.70\ \text{and}\ 59.30$$`],
        ['Profit', T`$$38: 2.70;\quad 50: -4.30$$`]]],
    ],
    mcq: [
      ['Covered call means:', ['long share, short call', 'short share, long call', 'long share, long put', 'long call, short put'], 0, 'The sold call is covered by the share in the portfolio. Share plus long put is a protective put.'],
      ['The profit pattern of a protective put resembles:', ['a long call', 'a short put', 'a long put', 'a short call'], 0, 'By parity share + put = call + bond: limited loss, unlimited gain.'],
      ['A bear spread with puts is built by:', ['buying a put with a high K and selling one with a low K', 'buying a put with a low K and selling one with a high K', 'buying two puts', 'selling a put and buying a call'], 0, 'One gains if the price falls, down to the lower K. The other way round yields a bull spread.'],
      ['The largest loss of a butterfly with calls is:', ['the net premium', 'unlimited', 'the middle exercise price', 'zero'], 0, 'The payoff is never negative, so only the amount paid can be lost.'],
      ['A calendar spread consists of options with:', ['the same K and different maturities', 'different K and the same maturity', 'the same K and maturity', 'different underlyings'], 0, 'One sells the time value of the short option, which decays faster. Different K with the same maturity give a vertical spread.'],
      ['An investor who expects large movements with a fall more probable buys a:', ['strip', 'strap', 'butterfly', 'box'], 0, 'The strip contains two puts for each call. The strap is weighted upwards.'],
      ['A principal-protected note is easiest to offer with:', ['high interest rates and low volatility', 'low interest rates and high volatility', 'low interest rates and short maturity', 'zero interest rates'], 0, 'High interest makes the zero-coupon bond cheap, and low volatility the option.'],
      ['The value of a European box spread depends on:', ['only the exercise prices, interest rate and time', 'the volatility', 'the share price', 'the dividend'], 0, 'Its payoff is always K₂ − K₁, whatever the share does. All other influences cancel out.'],
      ['Straddle with call 4 and put 3, K = 60. Break-even points:', ['53 and 67', '56 and 63', '57 and 64', '60 and 67'], 0, 'The movement must earn the total premium of 7, in either direction.'],
      ['A strangle compared with a straddle is usually:', ['cheaper, but needs a larger movement', 'dearer and needs less movement', 'the same', 'a bet on calm markets'], 0, 'Both options are out of the money. The premium falls, but so does the chance of a payoff.'],
      ['A bull spread with puts typically brings at the beginning:', ['an inflow', 'an outflow', 'neither', 'a share'], 0, 'The put sold with the higher exercise price is dearer than the one bought. The payoff later is zero or negative.'],
      ['The seller of a straddle fears most:', ['a sudden large move', 'falling volatility', 'the passing of time', 'an unchanged price'], 0, 'Loss grows with the distance from the exercise price. The other three points are to the seller’s advantage.'],
    ],
    sum: {
      formulas: [['bull spread', T`$K_2-K_1-\text{premium}$`, 'largest gain'], ['butterfly', T`$c_1 - 2c_2 + c_3$`, 'cost, never negative'], ['box', T`$(K_2-K_1)e^{-rT}$`, 'European'], ['note', T`$\text{call} \le N(1-e^{-rT})$`, 'full participation possible']],
      mistakes: [['A covered call protects against losses.', 'Only by the premium.'], ['Protected note = riskless.', 'Credit risk, lost interest and dividends.'], ['Box spread with American options.', 'Early exercise ruins it.'], ['Straddle before results is a safe gain.', 'The movement is already priced in.']],
      terms: [['collar', 'long put, short call, with the share'], ['strap', 'two calls, one put'], ['strip', 'one call, two puts'], ['diagonal spread', 'different K and maturity'], ['participation', 'share of gains']],
      goals: [['Covered call, protective put, protected notes', '<a href="#st-ppn">Part 1</a>, T1, T2, P4'], ['Spreads', '<a href="#st-spr">Part 2</a>, T3, T4, P1 to P3'], ['Combinations', '<a href="#st-comb">Part 3</a>, T5, P5'], ['Compute payoffs', '<a href="#st-pay">Part 4</a>, all problems']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/optprops">Properties of Options</a>. Next: <a href="#/frm1fmp/exotics">Exotic Options</a>.',
    },
    defs: { S: ['Share price at expiration', ''], K1: ['Lower exercise price', ''], K2: ['Upper (or middle) exercise price', ''], c: ['Call prices with rising exercise price', ''], N: ['Principal of the note', ''], r: ['Risk-free rate', ''], T: ['Time to expiration', ''] },
    symbols: [['S_T', 'S'], ['K_1', 'K1'], ['K_2', 'K2'], ['c_1', 'c'], ['N', 'N']],
    terms: [['earnings release', 'Publication of results.'], ['vertical spread', 'Spread with different exercise prices and the same maturity.'], ['Nikkei', 'Japanese share index.']],
  });
})();
