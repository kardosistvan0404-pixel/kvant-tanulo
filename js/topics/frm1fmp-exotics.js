/* FRM Part I · Financial Markets and Products · Exotic Options
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, d1 = (S, K, r, q, s, t) => (Math.log(S / K) + (r - q + s * s / 2) * t) / (s * Math.sqrt(t));
  const bs = (S, K, r, q, s, t, c = 1) => { const a = d1(S, K, r, q, s, t), b = a - s * Math.sqrt(t); return c * (S * Math.exp(-q * t) * N(c * a) - K * Math.exp(-r * t) * N(c * b)); };
  const path = (seed, s, n, mu = 0) => { const R = rng(seed), v = [100]; for (let i = 0; i < n; i++) v.push(v[i] * Math.exp((mu - s * s / 2) / n + s / Math.sqrt(n) * normal(R))); return v; };
  function vizBar(root) {
    const f = frame(root, 'Barrier options: living and dying on the way', 'Share at 100, call with exercise price 100, one year. A new path at each click.');
    let seed = 21; button(f, 'New path', () => { seed++; upd(); });
    const H = slider(f.ctr, { label: 'Lower barrier', min: 60, max: 98, step: 1, value: 88, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const v = path(seed, s.value, 250, 0.03), hit = v.findIndex(x => x <= H.value), p = Math.max(v[250] - 100, 0), h = H.value, r = 0.03, sg = s.value;
      const lam = (r + sg * sg / 2) / (sg * sg), y = Math.log(h * h / 1e4) / sg + lam * sg, cdi = 100 * Math.pow(h / 100, 2 * lam) * N(y) - 100 * Math.exp(-r) * Math.pow(h / 100, 2 * lam - 2) * N(y - sg), c = bs(100, 100, r, 0, sg, 1);
      draw(f.plot, { height: 210, x: { domain: [0, 250], label: 'Trading day', format: n0 }, y: { domain: [Math.min(...v, h) - 4, Math.max(...v) + 4], label: 'Share price', format: n0 }, series: [{ type: 'hline', value: h, color: C2 }, { type: 'hline', value: 100, color: MUTED }, { type: 'line', data: v.map((x, i) => [i, x]), color: C1, width: 2 }, ...(hit >= 0 ? [{ type: 'points', data: [[hit, v[hit]]], color: C2, r: 7 }] : [])] });
      f.out.innerHTML = `<span>Payoff on this path: ordinary call <b>${n1(p)}</b>, down-and-out <b>${n1(hit >= 0 ? 0 : p)}</b>, down-and-in <b>${n1(hit >= 0 ? p : 0)}</b></span><span>Prices today: <b>${n2(c)}</b> = <b>${n2(c - cdi)}</b> + <b>${n2(cdi)}</b></span>`;
      explain(f.calc, [
        ['Knock-in plus knock-out always give the ordinary option:', T`c_{do} + c_{di} = ${F(c - cdi, 2)} + ${F(cdi, 2)} = ${F(c, 2)} = c`],
        ['Barrier options are cheaper, which is why companies like them. Higher volatility may even lower the price of a knock-out, because the barrier is touched more frequently. Prices assume continuous observation; if it is checked only daily, the barrier is touched less often.', null],
      ]);
    }
    upd();
  }

  function vizBin(root) {
    const f = frame(root, 'Binary and gap options', 'Exercise price 100, one year, interest 3%, volatility 25%.');
    let k = 'Cash or nothing'; ['Cash or nothing', 'Asset or nothing', 'Gap call'].forEach(n => button(f, n, () => { k = n; upd(); }));
    const S = slider(f.ctr, { label: 'Share price today', min: 60, max: 140, step: 1, value: 100, format: n0 }, upd);
    const G = slider(f.ctr, { label: 'Trigger K₂ (gap)', min: 80, max: 130, step: 1, value: 110, format: n0 }, upd);
    function upd() {
      const r = 0.03, s = 0.25, D = Math.exp(-r), a = x => d1(x, 100, r, 0, s, 1), b = x => a(x) - s, a2 = x => d1(x, G.value, r, 0, s, 1), b2 = x => a2(x) - s;
      const Z = { 'Cash or nothing': [x => x > 100 ? 20 : 0, x => 20 * D * N(b(x)), 'pays 20 if the price is above 100'], 'Asset or nothing': [x => x > 100 ? x : 0, x => x * N(a(x)), 'pays the share itself if it is above 100'], 'Gap call': [x => x > G.value ? x - 100 : 0, x => x * N(a2(x)) - 100 * D * N(b2(x)), `pays S − 100, but only if S is above ${n0(G.value)}`] }[k], X = linspace(60, 140, 160), m = Math.max(...X.map(Z[0]), ...X.map(Z[1])), lo = Math.min(0, ...X.map(Z[0]));
      draw(f.plot, { height: 210, x: { domain: [60, 140], label: 'Share price', format: n0 }, y: { domain: [lo - 2, m * 1.1], label: 'Value', format: n0 }, legend: [{ label: 'payoff at expiration', color: MUTED }, { label: 'value today', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, Z[0](x)]), color: MUTED, width: 2.4 }, { type: 'line', data: X.map(x => [x, Z[1](x)]), color: C1, width: 3 }, { type: 'points', data: [[S.value, Z[1](S.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Value today: <b>${n2(Z[1](S.value))}</b></span><span>${Z[2]}</span>`;
      explain(f.calc, [
        k === 'Cash or nothing' ? ['Amount × discounting × risk-neutral probability:', T`20\cdot ${F(D, 4)}\cdot N(d_2) = 20\cdot ${F(D, 4)}\cdot ${F(N(b(S.value)), 4)} = ${F(Z[1](S.value), 2)}`] : k === 'Asset or nothing' ? ['Value:', T`S\,N(d_1) = ${F(S.value, 0)}\cdot ${F(N(a(S.value)), 4)} = ${F(Z[1](S.value), 2)}`] : ['Value, d with the trigger:', T`S\,N(d_1) - 100\,e^{-r}N(d_2) = ${F(S.value * N(a2(S.value)), 2)} - ${F(100 * D * N(b2(S.value)), 2)} = ${FP(Z[1](S.value), 2)}`],
        ['Ordinary call = one asset-or-nothing call − K cash-or-nothing calls of 1. A jump in the payoff makes hedging near expiration very difficult: a tiny movement decides on everything.', null],
      ]);
    }
    upd();
  }

  function vizPath(root) {
    const f = frame(root, 'One path, many payoffs', 'Average, highest and lowest price: which option pays what? Exercise price 100.');
    let seed = 47; button(f, 'New path', () => { seed++; upd(); });
    const s = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    function upd() {
      const v = path(seed, s.value, 250, 0.03), e = v[250], A = mean(v.slice(1)), M = Math.max(...v), m = Math.min(...v), z = x => Math.max(x, 0);
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 190, x: { domain: [0, 250], label: 'Trading day', format: n0 }, y: { domain: [m - 4, M + 4], label: 'Share price', format: n0 }, legend: [{ label: 'average', color: C4 }, { label: 'highest and lowest', color: C2 }], series: [{ type: 'hline', value: A, color: C4 }, { type: 'hline', value: M, color: C2 }, { type: 'hline', value: m, color: C2 }, { type: 'line', data: v.map((x, i) => [i, x]), color: C1, width: 2 }] });
      f.plot.querySelector('.b').innerHTML = table(['Option', 'Call', 'Put'], [['Ordinary', n1(z(e - 100)), n1(z(100 - e))], ['Asian, average price', n1(z(A - 100)), n1(z(100 - A))], ['Asian, average strike', n1(z(e - A)), n1(z(A - e))], ['Lookback, floating', n1(e - m), n1(M - e)], ['Lookback, fixed at 100', n1(z(M - 100)), n1(z(100 - m))]]);
      f.out.innerHTML = `<span>End: <b>${n1(e)}</b></span><span>Average: <b>${n1(A)}</b></span><span>Highest: <b>${n1(M)}</b></span><span>Lowest: <b>${n1(m)}</b></span>`;
      explain(f.calc, [
        ['Floating lookback call:', T`S_T - S_{min} = ${F(e, 1)} - ${F(m, 1)} = ${F(e - m, 1)}`],
        ['Asian options are cheaper than ordinary ones, because an average fluctuates less than the final price; they fit companies with regular payments. Lookbacks are never worthless in hindsight, and correspondingly expensive.', null],
      ]);
    }
    upd();
  }

  function vizVar(root) {
    const f = frame(root, 'Volatility swap and variance swap', 'Agreed volatility 20%. Both pay the same per point near 20%, but not further away.');
    const v = slider(f.ctr, { label: 'Realised volatility', min: 0.05, max: 0.7, step: 0.01, value: 0.35, format: p0 }, upd);
    const L = slider(f.ctr, { label: 'Volatility notional (per 1 percentage point)', min: 50000, max: 200000, step: 10000, value: 100000, format: n0 }, upd);
    function upd() {
      const K = 0.2, a = x => L.value * (x - K) * 100, b = x => L.value / (2 * K * 100) * (x * x - K * K) * 1e4, X = linspace(0.05, 0.7, 60);
      draw(f.plot, { height: 210, x: { domain: [0.05, 0.7], label: 'Realised volatility', format: p0 }, y: { domain: [b(0.05) / 1e6 - 0.5, b(0.7) / 1e6 * 1.05], label: 'Payment (million)', format: n0 }, legend: [{ label: 'volatility swap', color: C1 }, { label: 'variance swap', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, a(x) / 1e6]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, b(x) / 1e6]), color: C2, width: 3 }, { type: 'points', data: [[v.value, a(v.value) / 1e6]], color: C1, r: 6 }, { type: 'points', data: [[v.value, b(v.value) / 1e6]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Volatility swap: <b>${s2(a(v.value) / 1e6)} million</b></span><span>Variance swap: <b>${s2(b(v.value) / 1e6)} million</b></span>`;
      explain(f.calc, [
        ['Volatility swap:', T`${F(L.value, 0)}\cdot(${F(v.value * 100, 0)} - 20) = ${F(a(v.value), 0)}`],
        ['Variance swap, notional = volatility notional ÷ (2 · 20):', T`${F(L.value / 40, 0)}\cdot(${F(v.value * 100, 0)}^2 - 20^2) = ${F(b(v.value), 0)}`],
        ['The variance swap can be reproduced with a portfolio of ordinary calls and puts of all exercise prices and is therefore easier to price and hedge. In October 2008 its sellers lost disproportionately.', null],
      ]);
    }
    upd();
  }

  function vizRep(root) {
    const f = frame(root, 'Static replication', 'A stepped payoff (cash-or-nothing, 10 above 100) from ordinary calls: many narrow bull spreads.');
    const h = slider(f.ctr, { label: 'Distance between exercise prices', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    const S = slider(f.ctr, { label: 'Share price today', min: 70, max: 130, step: 1, value: 100, format: n0 }, upd);
    function upd() {
      const n = 10 / h.value, g = x => n * (Math.max(x - 100 + h.value, 0) - Math.max(x - 100, 0)), t = x => x > 100 ? 10 : 0, X = linspace(70, 130, 240), r = 0.03, s = 0.25, ex = 10 * Math.exp(-r) * N(d1(S.value, 100, r, 0, s, 1) - s), ap = n * (bs(S.value, 100 - h.value, r, 0, s, 1) - bs(S.value, 100, r, 0, s, 1));
      draw(f.plot, { height: 200, x: { domain: [70, 130], label: 'Share price at expiration', format: n0 }, y: { domain: [-1, 12], label: 'Payoff', format: n0 }, legend: [{ label: 'binary option', color: MUTED }, { label: 'bull spreads', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, t(x)]), color: MUTED, width: 2.6 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Spreads needed: <b>${n1(n)}</b></span><span>Cost of the replication: <b>${n2(ap)}</b></span><span>Theoretical value of the binary: <b>${n2(ex)}</b></span>`;
      explain(f.calc, [
        ['Number of spreads:', T`\frac{10}{${F(h.value, 0)}} = ${F(n, 1)}`],
        ['The replication lies above the binary everywhere, so the seller is on the safe side; the narrower, the more precise, but the more options must be traded. Afterwards, nothing has to be adjusted: <b>static</b>, as opposed to daily delta hedging.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which exotic option?', 'Find the suitable instrument.', [
    ['An exporter receives a small amount in dollars every week.', 0, 'Part 2', ''], ['A company needs protection only if the exchange rate has already fallen strongly.', 1, 'Part 1', 'Down-and-in put.'], ['A bidder in a tender will know in two months whether it needs a call.', 2, 'Part 0', 'Call on a call: small premium today, the rest only if needed.'], ['An investor knows that something will happen, but only next month whether it is good or bad.', 3, 'Part 0', ''], ['A fund manager wants to receive the better of two shares.', 4, 'Part 0', 'One share plus the right to exchange it.'], ['The payoff should depend on the average electricity price of the month.', 0, 'Part 2', ''],
  ], ['Asian', 'Barrier', 'Compound', 'Chooser', 'Exchange option']);

  KT.chapter({
    id: 'frm1fmp/exotics', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 15',
    title: 'Exotic Options',
    lead: 'What is not available on the exchange a bank tailors: options that vanish if a price is touched, that depend on an average, or that let the buyer decide only later whether they are calls or puts. Exotic does not mean mysterious: each one has a purpose, and many can be composed of ordinary options.',
    tex: T`\htmlClass{c-beta}{c_{\text{knock-in}}} + \htmlClass{c-prem}{c_{\text{knock-out}}} = c`,
    legend: [['c-beta', 'comes to life at the barrier'], ['c-prem', 'dies at the barrier']],
    story: [
      ['ex-bar', '<path d="M10 24 L28 16 L44 34 L58 22 L74 48" fill="none" stroke="currentColor" stroke-width="5"/><path d="M8 48 H112" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="9 5"/><path d="M68 42 L80 54 M80 42 L68 54" stroke="var(--hero-accent)" stroke-width="5"/>', 'Barriers and binaries', 'All or nothing'],
      ['ex-asian', '<path d="M8 40 L24 18 L40 46 L56 14 L72 40 L88 20 L110 34" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 31 H112" stroke="var(--hero-accent)" stroke-width="5"/>', 'Asian and lookback', 'The whole path counts'],
      ['ex-vol', '<path d="M8 32 L16 28 L24 36 L32 26 L40 40 L48 20 L56 46 L64 14 L72 50 L80 8 L88 56 L96 12 L108 52" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Volatility swaps', 'Trading fluctuation'],
      ['ex-rep', '<rect x="12" y="34" width="22" height="20" fill="currentColor"/><rect x="38" y="24" width="22" height="30" fill="currentColor"/><rect x="64" y="14" width="22" height="40" fill="var(--hero-accent)"/><path d="M92 34 H108 M92 42 H108" stroke="currentColor" stroke-width="5"/>', 'Static replication', 'Copying with ordinary options'],
    ],
    secs: [
      ['ex-theory', '0. Theory', 'Why exotic options exist', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Plain vanilla</b><p>Ordinary European or American calls and puts.</p></div>
<div><b>Exotic</b><p>Any other option, almost always OTC.</p></div>
<div><b>Path-dependent</b><p>The way counts, not only the end.</p></div>
<div><b>Package</b><p>Portfolio of ordinary options, forwards and cash.</p></div>
<div><b>Zero-cost product</b><p>Premiums paid and received cancel out.</p></div>
<div><b>Barrier</b><p>Price at which an option arises or ceases.</p></div>
<div><b>Realised volatility</b><p>Fluctuation actually measured during the period.</p></div>
<div><b>Static hedge</b><p>Set up once, not adjusted.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Two bankers of Bankers Trust are said to have invented the average option in Tokyo in 1987, whence the name “Asian”; it has nothing to do with Asian exchanges. Compound options go back to Robert Geske (1979), exchange options to William Margrabe (1978). In 2008 many Asian companies and Polish exporters lost fortunes with barrier products that seemed to cost nothing. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: price what the client really needs</h3>
<table class="t"><thead><tr><th>Reason</th><th>Example</th></tr></thead><tbody>
<tr><td>Exact hedge</td><td>average rate for weekly receipts</td></tr>
<tr><td>Lower premium</td><td>barrier in a region where protection is not needed</td></tr>
<tr><td>Market view</td><td>lookback, variance swap</td></tr>
<tr><td>Tax, accounting, regulation</td><td>embedded in a bond</td></tr>
<tr><td>Hiding risk or fees (bad reason)</td><td>complicated structures for inexperienced clients</td></tr>
</tbody></table>
<h3>The large family</h3>
<table class="t"><thead><tr><th>Type</th><th>Feature</th></tr></thead><tbody>
<tr><td>Package, zero-cost collar</td><td>exercise prices chosen so that the premium is zero; a premium may also be deferred: then c·e^{rT} is paid at the end</td></tr>
<tr><td>Bermudan, nonstandard American</td><td>exercise only on certain dates or after a waiting period; exercise price may change</td></tr>
<tr><td>Forward start</td><td>begins later, at the money then; today’s value equals that of an at-the-money option with the same life (without dividends)</td></tr>
<tr><td>Cliquet (ratchet)</td><td>chain of forward start options</td></tr>
<tr><td>Compound</td><td>option on an option: two exercise prices, two dates</td></tr>
<tr><td>Chooser</td><td>after a certain time the holder chooses call or put; value then max(c, p), i.e. a package of a call and a put</td></tr>
<tr><td>Exchange</td><td>give up U, receive V: max(V − U, 0); price depends on the volatility of the ratio, not on interest</td></tr>
<tr><td>Basket, rainbow</td><td>several underlyings; low correlation makes a basket option cheaper</td></tr>
<tr><td>Shout</td><td>once in its life the holder may lock in the value</td></tr>
</tbody></table>
<viz vizCase>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Constant volatility.</b> Barriers and binaries react sensitively to the smile; with the simple model, prices may be clearly wrong.</p>
<p><b>2. Continuous observation.</b> Contracts mostly check once a day: the difference is worth money.</p>
<p><b>3. Hedging is possible.</b> With jumps in the payoff the hedge would have to be turned over completely within minutes.</p>
</div>`],
      ['ex-bar', '1. Barriers and binaries', 'All or nothing', T`
<table class="t"><thead><tr><th>Name</th><th>Barrier</th><th>When touched</th></tr></thead><tbody>
<tr><td>down-and-out / down-and-in</td><td>below today’s price</td><td>option ceases / begins</td></tr>
<tr><td>up-and-out / up-and-in</td><td>above today’s price</td><td>option ceases / begins</td></tr>
</tbody></table>
<viz vizBar>
<div class="fgrid"><div class="fcard"><span class="flabel">Cash-or-nothing call</span>$$Q\,e^{-rT}N(d_2)$$</div><div class="fcard"><span class="flabel">Asset-or-nothing call</span>$$S_0\,e^{-qT}N(d_1)$$</div><div class="fcard"><span class="flabel">Gap call (d with K₂)</span>$$S_0e^{-qT}N(d_1) - K_1e^{-rT}N(d_2)$$</div></div>
<viz vizBin>`],
      ['ex-asian', '2. Asian and lookback', 'The whole path counts', T`
<viz vizPath>
<p>In a <b>floating lookback</b> the exercise price is the most favourable price of the life: the holder buys at the low or sells at the high. In a <b>fixed lookback</b> the best price replaces the final price.</p>`],
      ['ex-vol', '3. Volatility swaps', 'Trading fluctuation', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Volatility swap</span>$$L_{vol}\,(\hat\sigma - \sigma_K)$$</div><div class="fcard"><span class="flabel">Variance swap</span>$$L_{var}\,(\hat V - V_K)$$</div></div>
<viz vizVar>`],
      ['ex-rep', '4. Static replication', 'Copying with ordinary options', T`
<p>With <b>dynamic</b> hedging one adjusts the share position daily. That is simple for Asian options (towards the end the average is almost known) and difficult for barriers. With <b>static</b> replication one looks for a portfolio of ordinary options with the same value on the boundary, i.e. at expiration and at the barrier. If the values agree there, they agree everywhere inside.</p>
<viz vizRep>
<table class="t"><thead><tr><th>For an up-and-out call (K = 50, barrier 60, 9 months)</th><th></th></tr></thead><tbody>
<tr><td>1. Boundary at expiration</td><td>buy a call with K = 50 and nine months: right below the barrier</td></tr>
<tr><td>2. Boundary at the barrier in month 6</td><td>sell as many calls with K = 60 and nine months as needed for the portfolio to be worth zero at a price of 60</td></tr>
<tr><td>3. Barrier in month 3 and today</td><td>the same with calls of shorter maturity</td></tr>
<tr><td>4. If the barrier is touched</td><td>dissolve the portfolio: value about zero, as for the option</td></tr>
</tbody></table>`],
      ['ex-prac', 'In practice', 'A company is offered a “free” product', T`
<ol class="steps">
<li><b>Describe the need</b><span class="who">treasurer</span><p>Every month 2 million dollars come in, costs are in euros.</p></li>
<li><b>Offer of the bank</b><span class="who">bank</span><p>Better than the forward rate, free of charge, ends if the dollar weakens strongly, double quantity if it rises.</p></li>
<li><b>Take apart</b><span class="who">treasurer</span><p>Bought put with knock-out, two sold calls: the company sells insurance.</p></li>
<li><b>Calculate extreme cases</b><span class="who">risk manager</span><p>Dollar +25%: obligation to deliver twice what comes in.</p></li>
<li><b>Ask for prices of the parts</b><span class="who">treasurer</span><p>The hidden margin becomes visible.</p></li>
<li><b>Look for simple alternatives</b><span class="who">treasurer</span><p>Asian put on the monthly average, or forwards for 70%.</p></li>
<li><b>Check policy</b><span class="who">board</span><p>Sold options only up to the covered quantity.</p></li>
<li><b>Document</b><span class="who">treasurer</span><p>Reason, price comparison and worst case.</p></li>
</ol>`],
    ],
    viz: { vizCase, vizBar, vizBin, vizPath, vizVar, vizRep },
    qa: [
      ['Why do exotic options exist, and what risk do they pose to clients?', 'They hedge precisely what a company needs, cost less because unnecessary protection is omitted, allow special market views, or suit tax and regulatory purposes. The danger is that clients do not recognise sold options and hidden margins in a product that costs nothing at the beginning. Since they are traded OTC, comparable prices are lacking and resale is expensive.', ['precise hedge, lower price', 'views, tax', 'hidden risk, opaque']],
      ['Explain barrier options and the relationship between knock-in and knock-out.', 'Knock-out options cease to exist if the price touches the barrier, knock-in options only come into being then. Holding both means having an ordinary option in every case, so the prices add up to the ordinary one. Barrier options are therefore cheaper. Frequency of observation matters, and with knock-outs higher volatility may lower the price.', ['cease / arise', 'sum = ordinary', 'volatility may reduce']],
      ['Compare Asian and lookback options.', 'Both depend on the path. Asian options use the average as price or exercise price; averages fluctuate less, so they are cheaper than ordinary ones, harder to manipulate and easy to hedge near the end. Lookbacks use the best price in the period; they always give the best date of purchase or sale and are therefore very expensive.', ['average, cheap', 'extreme, expensive', 'path-dependent']],
      ['How do volatility swaps and variance swaps differ?', 'A volatility swap pays the difference between realised and agreed volatility, linearly. A variance swap pays the difference of the squares and thus grows disproportionately if volatility rises strongly. The variance swap is easier to value because it can be reproduced with ordinary options of all exercise prices; for the volatility swap a model for the fluctuation of volatility is needed.', ['linear versus squared', 'variance can be replicated', 'convexity']],
      ['What is static option replication, and when is it preferable to delta hedging?', 'One builds a portfolio of traded ordinary options with the same value as the exotic option along a boundary, for example at the barrier and at expiration. Then values agree inside as well and no adjustments are necessary until the boundary is reached. It is useful where the delta jumps, as with barrier and binary options, since daily adjustments there would be expensive and unreliable.', ['same value on the boundary', 'no adjustment', 'discontinuous payoffs']],
    ],
    probs: [
      ['Barrier (2 points)', 'An ordinary call costs 11.30, the down-and-in call with the same data 3.10. Down-and-out call?', [
        ['Price', T`$$11.30 - 3.10 = 8.20$$`]]],
      ['Binary (3 points)', 'S = 100, K = 100, r = 3%, σ = 25%, one year, d₂ = −0.005. A payment of 20 if S > K?', [
        ['Probability', T`$$N(-0.005) = 0.498$$`],
        ['Value', T`$$20\,e^{-0.03}\cdot 0.498 = 9.67$$`]]],
      ['Path (4 points)', 'Prices: 100, 104, 96, 92, 98, 108 (end). K = 100. Payoffs: average price call (average over the last five), average strike call, floating lookback call, fixed lookback call?', [
        ['Average', T`$$\tfrac{104+96+92+98+108}{5} = 99.6 \Rightarrow 0$$`],
        ['Average strike', T`$$108 - 99.6 = 8.4$$`],
        ['Floating', T`$$108 - 92 = 16$$`],
        ['Fixed', T`$$108 - 100 = 8$$`]]],
      ['Swaps (4 points)', 'Agreed volatility 20%. Volatility swap 100,000 per point; variance swap 2,500 per squared point. Payments at 35% and at 10%?', [
        ['35%', T`$$1.5\ \text{million};\quad 2500(1225-400) = 2.06\ \text{million}$$`],
        ['10%', T`$$-1.0\ \text{million};\quad 2500(100-400) = -0.75\ \text{million}$$`],
        ['Observation', 'The buyer of variance gains more and loses less: therefore its strike lies higher than that of the volatility swap.']]],
      ['Deferred premium (2 points)', 'A call costs 4 today; the client wants to pay only at expiration in two years, r = 5% continuous. Amount?', [
        ['Amount', T`$$4\,e^{0.10} = 4.42,\ \text{also if the option expires worthless}$$`]]],
    ],
    mcq: [
      ['An option that ceases to exist when the price rises to the barrier is called:', ['up-and-out', 'up-and-in', 'down-and-out', 'chooser'], 0, 'Up: the barrier lies above today’s price. Out: the option ends there.'],
      ['Knock-in call plus knock-out call with the same barrier equal:', ['an ordinary call', 'a put', 'a straddle', 'a forward'], 0, 'Either the barrier is touched or not: in each case exactly one of the two is alive at the end.'],
      ['An average price option usually costs, compared with an ordinary one:', ['less', 'more', 'the same', 'double'], 0, 'The average of the prices fluctuates less than the final price. Lower volatility means a lower option price.'],
      ['The holder of a chooser option can:', ['decide later whether it is a call or a put', 'choose the underlying', 'choose the exercise price at expiration', 'extend the maturity at will'], 0, 'On the agreed date the holder takes whichever of the two is worth more.'],
      ['A cash-or-nothing call pays:', ['a fixed amount if S is above K', 'the share if S is above K', 'S − K', 'the average price'], 0, 'How far above K the price lies does not matter. Asset-or-nothing pays the share instead.'],
      ['An option on an option is called:', ['compound', 'cliquet', 'basket', 'rainbow'], 0, 'It has two exercise prices and two dates. A cliquet is a chain of forward start options.'],
      ['A floating lookback put pays:', ['highest price minus final price', 'final price minus lowest price', 'exercise price minus average', 'a fixed amount'], 0, 'The holder may in hindsight sell at the highest price. The second answer describes the lookback call.'],
      ['A variance swap compared with a volatility swap reacts to an extreme rise in volatility:', ['more strongly', 'less strongly', 'the same', 'not at all'], 0, 'The payment grows with the square of volatility.'],
      ['Static replication is particularly useful for:', ['barrier and binary options', 'forwards', 'shares', 'Treasury bills'], 0, 'Their delta changes abruptly near the barrier, so that daily hedging would fail. With static hedging nothing has to be traded there.'],
      ['The value of an option to exchange asset U for V depends on:', ['the volatility of the ratio V/U', 'the risk-free rate', 'the exercise price in cash', 'only the price of V'], 0, 'No fixed amount is paid, so nothing needs discounting at the risk-free rate; the correlation of the two enters through the volatility of the ratio.'],
      ['A Bermudan option can be exercised:', ['on certain dates', 'at any time', 'only at expiration', 'never'], 0, 'Its place lies between Europe and America, and so does its price.'],
      ['Zero-cost products:', ['contain sold options that finance the bought ones', 'have no risk', 'are subsidised by the state', 'never lead to losses'], 0, 'The premium is zero because the client gives up or guarantees something of the same value.'],
    ],
    sum: {
      formulas: [['barrier', T`$c_{in}+c_{out}=c$`, 'same data'], ['cash-or-nothing', T`$Qe^{-rT}N(d_2)$`, ''], ['asset-or-nothing', T`$S_0e^{-qT}N(d_1)$`, ''], ['variance swap', T`$L_{var}=L_{vol}/(2\sigma_K)$`, 'same slope at the strike']],
      mistakes: [['Free of charge = without risk.', 'Options were sold.'], ['More volatility makes every option dearer.', 'Not up-and-out calls.'], ['Asian = traded in Asia.', 'It uses the average.'], ['Delta hedging always works.', 'Not with a jump in the payoff.']],
      terms: [['cliquet', 'chain of forward start options'], ['chooser', 'call or put chosen later'], ['gap option', 'trigger differs from exercise price'], ['shout option', 'lock in value once'], ['package', 'portfolio of ordinary options']],
      goals: [['Exotic versus vanilla, reasons, zero-cost, families', '<a href="#ex-theory">Part 0</a>, T1, P5'], ['Barrier, binary, gap', '<a href="#ex-bar">Part 1</a>, T2, P1, P2'], ['Asian and lookback', '<a href="#ex-asian">Part 2</a>, T3, P3'], ['Volatility and variance swaps', '<a href="#ex-vol">Part 3</a>, T4, P4'], ['Hedging, static replication', '<a href="#ex-rep">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/strategies">Trading Strategies</a>. Next: <a href="#/frm1fmp/rates">Properties of Interest Rates</a>.',
    },
    defs: { S0: ['Share price today', ''], K: ['Exercise price', ''], K1: ['Exercise price of the gap option', ''], Q: ['Fixed payment', ''], r: ['Risk-free rate', ''], q: ['Dividend yield', ''], s: ['Realised volatility', ''], sK: ['Agreed volatility', ''], V: ['Realised variance', ''], VK: ['Agreed variance', ''], L: ['Notional per point', ''], N: ['Standard normal distribution function', ''] },
    symbols: [['S_0', 'S0'], ['K', 'K'], ['K_1', 'K1'], ['Q', 'Q'], [T`\hat\sigma`, 's'], [T`\sigma_K`, 'sK'], [T`\hat V`, 'V'], ['V_K', 'VK'], ['L_{vol}', 'L'], ['L_{var}', 'L'], ['N', 'N']],
    terms: [['smile', 'Pattern of implied volatility across exercise prices.'], ['tender', 'Competition for a contract.'], ['delta hedging', 'Constantly adjusted counter-position in the underlying.']],
  });
})();
