/* CAIA Level I · Structured Products · Equity-Linked Structured Products
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, mean, sdev, normCdf, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });
  const call = (S, K, r, q, s, t) => { const d1 = (Math.log(S / K) + (r - q + s * s / 2) * t) / (s * Math.sqrt(t)), d2 = d1 - s * Math.sqrt(t); return S * Math.exp(-q * t) * normCdf(d1) - K * Math.exp(-r * t) * normCdf(d2); };

  function vizTax(root) {
    const f = frame(root, 'What does the wrapper do to the return?', 'The same investment in four tax situations.');
    const r = slider(f.ctr, { label: 'Pre-tax return', min: 0.01, max: 0.15, step: 0.005, value: 0.07, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Tax rate now', min: 0, max: 0.55, step: 0.01, value: 0.35, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Tax rate at withdrawal', min: 0, max: 0.55, step: 0.01, value: 0.25, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 40, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const G = (1 + r.value) ** n.value, A = r.value * (1 - a.value), B = (1 + (G - 1) * (1 - b.value)) ** (1 / n.value) - 1, C = (G * (1 - b.value) / (1 - a.value)) ** (1 / n.value) - 1;
      f.plot.innerHTML = bars([['Taxed every year', A, C2], ['Deferred', B, C4], ['Tax-free', r.value, C3], ['Deducted and deferred', C, C1]].map(([x, v, c]) => ({ label: x, off: 0, w: Math.max(0, Math.min(100, 500 * v)), color: c, text: p2(v) })));
      f.out.innerHTML = `<span>1 becomes: <b>${n2((1 + A) ** n.value)}</b> / <b>${n2((1 + B) ** n.value)}</b> / <b>${n2(G)}</b> / <b>${n2((1 + C) ** n.value)}</b></span>`;
      explain(f.calc, [
        ['Taxed every year:', T`${P(r.value, 1)}\cdot(1 - ${F(a.value, 2)}) = ${P(A, 2)}`],
        ['Deferred: tax only at the end, on the whole gain:', T`\left[1 + (${F(1 + r.value, 3)}^{${n.value}} - 1)(1 - ${F(b.value, 2)})\right]^{1/${n.value}} - 1 = ${P(B, 2)}`],
        ['Deducted at payment, taxed at withdrawal:', T`\left[${F(G, 3)}\cdot\frac{1 - ${F(b.value, 2)}}{1 - ${F(a.value, 2)}}\right]^{1/${n.value}} - 1 = ${P(C, 2)}`],
        ['If the two tax rates are equal, the last one gives exactly the pre-tax return; if the later one is lower, even more than that.', null],
      ]);
    }
    upd();
  }

  function vizPP(root) {
    const f = frame(root, 'Principal protection: a bond and a call', 'Investment of 100. The issuer buys a zero-coupon bond and spends the rest on index calls.');
    const r = slider(f.ctr, { label: 'Interest rate', min: 0.0025, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the index', min: 0.08, max: 0.45, step: 0.01, value: 0.18, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Years', min: 1, max: 10, step: 1, value: 6, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Protected part of the principal', min: 0.7, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Fee of the issuer', min: 0, max: 6, step: 0.5, value: 3, format: n1 }, upd);
    function upd() {
      const B = 100 * g.value * Math.exp(-r.value * t.value), O = call(100, 100, r.value, 0.02, s.value, t.value), m = Math.max(0, 100 - B - c.value), pr = m / O, X = linspace(40, 220, 90), pay = x => 100 * g.value + pr * Math.max(x - 100, 0);
      draw(f.plot, { height: 210, x: { domain: [40, 220], label: 'Index at maturity', format: n0 }, y: { domain: [30, Math.max(225, pay(220) * 1.03)], label: 'Payment', format: n0 }, legend: [{ label: 'product', color: C1 }, { label: 'index without dividends', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, x]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(x => [x, pay(x)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Participation rate: <b>${p0(pr)}</b></span><span>Bond: ${n1(B)}, options: ${n1(m)}, fee: ${n1(c.value)}</span>`;
      explain(f.calc, [
        ['Cost of protection:', T`${F(100 * g.value, 0)}\cdot e^{-${F(r.value, 4)}\cdot ${t.value}} = ${F(B, 2)}`],
        ['Remains for options:', T`100 - ${F(B, 2)} - ${F(c.value, 1)} = ${F(m, 2)}`],
        ['Price of one at-the-money call (dividend yield 2%):', T`${F(O, 2)}`],
        ['Participation rate:', T`\frac{${F(m, 2)}}{${F(O, 2)}} = ${P(pr, 0)}`],
        ['Low interest rates and high volatility make protection expensive: then only a small participation, a cap, or partial protection can be offered.', null],
      ]);
    }
    upd();
  }

  const PR = [
    ['Tracker certificate', x => x, 'The index itself in a wrapper.'],
    ['Capital protection, capped', x => Math.min(Math.max(x, 100), 130), 'No loss, but gain only up to 30%.'],
    ['Discount certificate', x => Math.min(x, 112) - 0, 'Bought cheaper than the index (say at 92), gain capped: the same as a sold put.'],
    ['Reverse convertible', x => 109 - Math.max(100 - x, 0), 'High coupon (9) in return for a sold put.'],
    ['Bonus certificate (barrier 70 not reached)', x => x < 70 ? x : Math.max(x, 115), 'If the barrier is never touched, at least 115 is paid.'],
    ['Outperformance certificate', x => x <= 100 ? x : 100 + 1.4 * (x - 100), 'Above 100 a participation of 140%, in return for giving up dividends.'],
  ];
  function vizMap(root) {
    const f = frame(root, 'Map of products by payoff', 'Index 100 at the start, value at maturity.');
    const k = slider(f.ctr, { label: 'Product', min: 1, max: 6, step: 1, value: 3, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Index at maturity', min: 40, max: 180, step: 1, value: 85, format: n0 }, upd);
    function upd() {
      const q = PR[k.value - 1], X = linspace(40, 180, 280);
      draw(f.plot, { height: 210, x: { domain: [40, 180], label: 'Index at maturity', format: n0 }, y: { domain: [30, 220], label: 'Payment', format: n0 }, legend: [{ label: q[0], color: C1 }, { label: 'index', color: MUTED }], series: [{ type: 'line', data: X.map(v => [v, v]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(v => [v, q[1](v)]), color: C1, width: 3 }, { type: 'points', data: [[x.value, q[1](x.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span><b>${q[0]}</b>: ${q[2]}</span><span>Pays: <b>${n0(q[1](x.value))}</b></span>`;
      explain(f.calc, [
        ['At the chosen index value:', T`S_T = ${x.value}\ \to\ ${F(q[1](x.value), 1)}`],
        ['How is it built?', ['long index', 'bond 100 + call(100) − call(130)', 'index − call(112), or bond 112 − put(112)', 'bond 109 − put(100)', 'index + down-and-out put (strike 115, barrier 70)', 'index + 0.4 call(100)'].map(s => T`\text{${s}}`)[k.value - 1]],
        ['Every payoff can be put together from a bond, the index and options: this is how its price can be checked.', null],
      ]);
    }
    upd();
  }

  const path = (R, s, n = 120, mu = 0.03) => { const D = [100]; for (let i = 1; i <= n; i++) D.push(D[i - 1] * Math.exp((mu - s * s / 2) / n + s * Math.sqrt(1 / n) * normal(R))); return D; };
  function vizPath(root) {
    let seed = 12;
    const f = frame(root, 'One path, several options', 'One year in 120 trading periods, all options with a strike of 100. Path-dependent options pay differently from the simple call.');
    const s = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Barrier', min: 105, max: 150, step: 1, value: 118, format: n0 }, upd);
    button(f, 'New path', () => { seed++; upd(); });
    function upd() {
      const D = path(rng(seed * 71), s.value), E = D[D.length - 1], mx = Math.max(...D), mn = Math.min(...D), av = mean(D.slice(1)), hit = mx >= h.value, c = Math.max(E - 100, 0);
      draw(f.plot, { height: 200, x: { domain: [0, 120], label: 'Trading period', format: n0 }, y: { domain: [Math.min(mn, 90) * 0.98, Math.max(mx, h.value) * 1.03], label: 'Price', format: n0 }, series: [{ type: 'hline', value: 100, color: MUTED, dash: true }, { type: 'hline', value: h.value, color: C2, dash: true }, { type: 'line', data: D.map((v, i) => [i, v]), color: C1, width: 2 }] });
      const rows = [['Simple call', c], ['Asian (average price)', Math.max(av - 100, 0)], ['Look-back (maximum)', mx - 100], ['Up-and-in call', hit ? c : 0], ['Up-and-out call', hit ? 0 : c], ['Binary (pays 20)', E > 100 ? 20 : 0]];
      f.plot.insertAdjacentHTML('beforeend', bars(rows.map(([x, v], i) => ({ label: x, off: 0, w: Math.min(100, 2 * v), color: [C1, C3, C4, C5, C2, MUTED][i], text: n1(v) }))));
      f.out.innerHTML = `<span>Closing price: <b>${n1(E)}</b>, average: <b>${n1(av)}</b>, maximum: <b>${n1(mx)}</b></span><span>Barrier: <b>${hit ? 'reached' : 'not reached'}</b></span>`;
      explain(f.calc, [
        ['Knock-in + knock-out = simple call:', T`${F(hit ? c : 0, 1)} + ${F(hit ? 0 : c, 1)} = ${F(c, 1)}`],
        ['Look-back:', T`${F(mx, 1)} - 100 = ${F(mx - 100, 1)}`],
        ['Asian:', T`\max(${F(av, 1)} - 100;\ 0) = ${F(Math.max(av - 100, 0), 1)}`],
        ['A barrier option can never be worth more than the simple one; the look-back is always worth at least as much. The average fluctuates less, so the Asian option is cheaper.', null],
      ]);
    }
    upd();
  }

  function vizAbs(root) {
    const f = frame(root, 'Absolute return barrier note', 'Principal is guaranteed. If the index stays between the barriers all the time, the absolute value of its return is paid as well.');
    const b = slider(f.ctr, { label: 'Barriers (±)', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.08, max: 0.45, step: 0.01, value: 0.18, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Return of the index at maturity', min: -0.5, max: 0.5, step: 0.01, value: -0.12, format: h0 }, upd);
    let S = null, key = null;
    function upd() {
      const X = linspace(-0.5, 0.5, 200), g = v => Math.abs(v) < b.value ? 100 * (1 + Math.abs(v)) : 100;
      if (key !== s.value) { key = s.value; const R = rng(99); S = Array.from({ length: 1500 }, () => { const d = path(R, s.value, 60); return [Math.max(...d) / 100 - 1, Math.min(...d) / 100 - 1, d[60] / 100 - 1]; }); }
      const inn = S.filter(q => q[0] < b.value && q[1] > -b.value), pr = inn.length / S.length, av = inn.reduce((a, q) => a + Math.abs(q[2]), 0) / S.length;
      draw(f.plot, { height: 200, x: { domain: [-0.5, 0.5], label: 'Return of the index at maturity', format: h0 }, y: { domain: [95, 100 + 100 * b.value + 5], label: 'Payment if the barrier is not touched', format: n0 }, series: [{ type: 'line', data: X.map(v => [v, g(v)]), color: C1, width: 3 }, { type: 'points', data: [[x.value, g(x.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>If never touched: <b>${n0(g(x.value))}</b>, if touched: <b>100</b></span><span>Probability of staying inside for a year: <b>${p0(pr)}</b></span><span>Average extra payment: <b>${n2(100 * av)}</b></span>`;
      explain(f.calc, [
        ['Without the barrier it would be a bond and an at-the-money straddle:', T`100\cdot(1 + |${P(x.value, 0)}|) = ${F(100 * (1 + Math.abs(x.value)), 0)}`],
        ['1,500 simulated paths: share staying inside:', T`\frac{${inn.length}}{1500} = ${P(pr, 0)}`],
        ['The advertisement shows the peaks of the figure; what counts is the average payment, which should be compared with the interest given up.', null],
      ]);
    }
    upd();
  }

  function vizMC(root) {
    const f = frame(root, 'Pricing by simulation: the hidden fee', 'Capital protection of 100, four years, participation in the average of the yearly closing values, capped. Interest 3%, issuer sells at 100.');
    const s = slider(f.ctr, { label: 'Volatility', min: 0.08, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Participation rate', min: 0, max: 2, step: 0.05, value: 0.8, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cap on the gain', min: 0.05, max: 1, step: 0.05, value: 0.35, format: p0 }, upd);
    const N = slider(f.ctr, { label: 'Number of simulations', min: 100, max: 5000, step: 100, value: 1000, format: n0 }, upd);
    function upd() {
      const R = rng(2024), V = []; for (let i = 0; i < N.value; i++) { let x = 1, a = 0; for (let t = 0; t < 4; t++) { x *= Math.exp(0.01 - s.value * s.value / 2 + s.value * normal(R)); a += x / 4; } V.push(100 * Math.exp(-0.12) * (1 + Math.min(c.value, p.value * Math.max(a - 1, 0)))); }
      const m = mean(V), se = sdev(V) / Math.sqrt(N.value), run = []; let z = 0; const st = Math.max(1, Math.floor(N.value / 60)); V.forEach((v, i) => { z += v; if ((i + 1) % st === 0) run.push([i + 1, z / (i + 1)]); });
      const lo = Math.min(...run.map(q => q[1]), m), hi = Math.max(100.5, ...run.map(q => q[1]));
      draw(f.plot, { height: 200, x: { domain: [0, N.value], label: 'Simulation', format: n0 }, y: { domain: [lo - 0.8, hi + 0.4], label: 'Average value', format: n0 }, legend: [{ label: 'average so far', color: C1 }, { label: 'issue price', color: C2 }], series: [{ type: 'hline', value: 100, color: C2, dash: true }, { type: 'line', data: run, color: C1, width: 2 }] });
      f.out.innerHTML = `<span>Estimated value: <b>${n2(m)} ± ${n2(1.96 * se)}</b></span><span>Hidden margin: <b>${n2(100 - m)}</b></span>`;
      explain(f.calc, [
        ['For every path: payment discounted with the riskless rate:', T`100\,e^{-0.03\cdot 4}\left[1 + \min(${F(c.value, 2)},\ ${F(p.value, 2)}\cdot\max(\bar S - 1, 0))\right]`],
        ['Average and its error:', T`${F(m, 2)}\pm 1.96\cdot\frac{${F(sdev(V), 2)}}{\sqrt{${N.value}}} = ${F(m, 2)}\pm ${F(1.96 * se, 2)}`],
        ['The error decreases with the square root of the number: four times as many simulations halve it. (Dividend yield 2%, i.e. a risk-neutral growth of 1% a year.)', null],
      ]);
    }
    upd();
  }

  const vizName = root => caseLab(root, 'Which option is hidden in it?', '', [
    ['Pays on the basis of the average of the twelve month-end prices.', 0, '', 'Asian option.'],
    ['The protection ends if the index falls by 40% at any time.', 1, '', 'Down-and-out: knock-out barrier.'],
    ['Pays 1 euro for each point of the Japanese index above 40,000.', 2, '', 'Quanto: the exchange rate has no influence.'],
    ['Pays a fixed 8% if the index is higher at the end than at the beginning.', 3, '', 'Binary (digital) option.'],
    ['Pays the lead of small shares over large ones above 2%.', 4, '', 'Spread option.'],
    ['Pays according to the highest level reached during the term.', 5, '', 'Look-back option.'],
  ], ['Asian', 'Barrier', 'Quanto', 'Binary', 'Spread', 'Look-back']);

  KT.chapter({
    id: 'caia1sp/equitylinked', level: 'C1',
    kicker: 'CAIA Level I · Structured Products',
    title: 'Equity-Linked Structured Products',
    lead: '“You share in the gains of the stock market, and you cannot lose.” What is such a promise made of, and what does it cost? We take apart products sold to the public into bonds and options, look at what the wrapper means for taxes, and calculate the hidden margin.',
    tex: T`\text{participation} = \frac{100 - \htmlClass{c-beta}{\text{bond}} - \text{fee}}{\htmlClass{c-prem}{\text{call}}}`,
    legend: [['c-beta', 'price of protection'], ['c-prem', 'price of the upside']],
    story: [
      ['el-wrap', '<rect x="16" y="14" width="88" height="40" fill="currentColor"/><path d="M60 8 V60 M10 34 H110" stroke="var(--hero-accent)" stroke-width="6"/>', 'Wrappers and tax', 'Same content, different tax'],
      ['el-exo', '<path d="M8 46 L24 30 L38 40 L54 14 L70 28 L86 10 L112 24" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 12 H112" stroke="currentColor" stroke-width="4" stroke-dasharray="7 5"/>', 'Exotic options', 'Barrier, Asian, binary, quanto'],
      ['el-map', '<path d="M8 44 H50 L112 14" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M8 58 L112 6" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/>', 'Products of the world', 'Protection, yield, participation'],
      ['el-price', '<path d="M12 56 V22 H46 V56 Z" fill="currentColor"/><path d="M62 56 V8 H96 V56" fill="none" stroke="currentColor" stroke-width="4"/><path d="M62 22 V8 H96 V22 Z" fill="var(--hero-accent)"/>', 'Pricing', 'Three methods and the margin'],
    ],
    secs: [
      ['el-theory', 'Theory', 'Theory: desires cast into options', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Equity-linked product</b><p>Payment depends on a share or index according to a formula.</p></div>
<div><b>Wrapper</b><p>Legal form in which the product is sold.</p></div>
<div><b>Principal protection</b><p>Issuer promises to repay most or all of the principal.</p></div>
<div><b>Participation rate</b><p>Share of the index’s gain that is paid.</p></div>
<div><b>Exotic option</b><p>Any option more complicated than a plain call or put.</p></div>
<div><b>Path-dependent</b><p>The price during the term matters, too.</p></div>
<div><b>Cash-and-call</b><p>Zero-coupon bond + call.</p></div>
<div><b>Counterparty risk</b><p>The product is worth as much as its issuer.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1987 Chase Manhattan offered a deposit that paid a part of the gain of the American stock index but could not lose. Months later came Black Monday, and protection became an easy sale. The largest market arose in Europe: German savers bought certificates by the hundred thousand types. On 15 September 2008 it turned out what the small print meant: “guaranteed” certificates of Lehman Brothers became claims in a bankruptcy. The index was protected, the issuer was not. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The products of the previous chapters shared the risk of a pool; these are <b>tailored bets</b>, and the issuer’s motive is the fee. The most important rule: <b>in an efficient market any shape can be produced, but not any level.</b> If the payoff is better somewhere, it must be worse elsewhere, or the price is higher. “No loss, full gain” does not exist: we pay with interest, dividends, a cap or a hidden margin.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The issuer will be able to pay.</b> The guarantee is an unsecured promise, except for deposits.</p>
<p><b>2. We hold it until maturity.</b> Before that the price may fall below the protected amount, and the spread is wide.</p>
<p><b>3. The pricing model is right.</b> Barriers and correlations are highly sensitive to it.</p>
<p><b>4. Tax rules do not change.</b> The advantage of a wrapper may vanish with one act.</p>
</div>`],
      ['el-wrap', 'Wrappers, tax', 'Wrappers and taxation', T`
<table class="t"><tr><th>Six wrappers</th><th>Characteristics</th></tr>
<tr><td>OTC contract</td><td>private agreement, ISDA framework, large clients</td></tr>
<tr><td>Medium-term note, certificate, warrant</td><td>cheap, often listed; issuer’s credit risk</td></tr>
<tr><td>Fund</td><td>separate assets, public, tax advantage possible</td></tr>
<tr><td>Life insurance</td><td>tax advantage, investment restrictions</td></tr>
<tr><td>Structured deposit</td><td>deposit insurance up to a limit</td></tr>
<tr><td>Islamic wrapper</td><td>avoids interest, speculation, prohibited industries</td></tr></table>
<viz tax>
<div class="fgrid"><div class="fcard"><span class="flabel">Taxed every year</span>$$r^* = r(1 - T)$$</div><div class="fcard"><span class="flabel">Deferred</span>$$\small \left[1 + \big((1+r)^N - 1\big)(1-T)\right]^{1/N} - 1$$</div></div>
<div class="fgrid"><div class="fcard"><span class="flabel">Deducted and deferred</span>$$(1+r)\left[\frac{1 - T_N}{1 - T_0}\right]^{1/N} - 1$$</div><div class="fcard"><span class="flabel">Mixed income</span>$$r^* = \sum_j w_j\,r\,(1 - T_j)$$</div></div>
<p>Deferral works because the unpaid tax also earns a return for us: an interest-free loan from the state. A structured product can also turn interest (highly taxed) into a capital gain (taxed less), or avoid a transaction tax.</p>`],
      ['el-exo', 'Exotic options', 'Exotic options', T`
<viz pp>
<p>Principal protection and the participation rate do not need exotic options: a bond and a plain call are enough (or, by put-call parity, the index with a protective put). The following do:</p>
<viz path>
<table class="t"><tr><th>Option</th><th>Payoff</th></tr>
<tr><td>Asian</td><td>on the average price; useful for those who buy or sell regularly; cheaper</td></tr>
<tr><td>Binary (digital)</td><td>fixed amount or nothing</td></tr>
<tr><td>Barrier</td><td>up / down · in / out · call / put: eight types</td></tr>
<tr><td>Spread</td><td>difference of two prices less the strike</td></tr>
<tr><td>Look-back</td><td>maximum or minimum of the period</td></tr>
<tr><td>Quanto</td><td>value of a foreign index paid in our currency at a fixed rate</td></tr></table>
<p><b>Reading barrier options:</b> “down-and-in call, strike 110, barrier 90, price now 100”: it is activated if the price falls to 90 at any time; then it pays if the price closes above 110. Down to 90 and then up to 125: pays 15. Up to 125 without touching 90: nothing.</p>
<viz abs>
<viz name>`],
      ['el-map', 'Products', 'Products around the world', T`
<viz map>
<p>The European industry association (EUSIPA) arranges the products on a “derivative map”:</p>
<table class="t"><tr><th>Family</th><th>Market view</th><th>In option terms</th></tr>
<tr><td>Capital protection</td><td>rise, with fear of a fall</td><td>bought call; paid for with lost interest</td></tr>
<tr><td>Yield enhancement</td><td>sideways movement</td><td>sold put; full downside, capped upside</td></tr>
<tr><td>Participation</td><td>definite direction</td><td>index ± options, no cap</td></tr>
<tr><td>Leverage products</td><td>short-term bet</td><td>warrants, knock-outs</td></tr></table>
<p><b>Where are they sold?</b> United States: registered notes, some listed on the exchange (listing requires standardisation, so its share has decreased). United Kingdom: often in a tax-free savings account. Germany, Switzerland, Italy: certificates. Asia: notes with early redemption (<b>autocallables</b>) and reverse convertibles: high coupon, sold put.</p>`],
      ['el-price', 'Pricing', 'Pricing, and are they worth it?', T`
<table class="t"><tr><th>Three methods</th><th>When?</th></tr>
<tr><td><b>Differential equation</b> (PDE): analytical solution (closed formula) or numerical</td><td>few variables, simple payoff</td></tr>
<tr><td><b>Simulation</b> (Monte Carlo)</td><td>path-dependent, many underlying assets</td></tr>
<tr><td><b>Building blocks</b>: sum of the market prices of bonds and options</td><td>if it can be decomposed; best for checking</td></tr></table>
<viz mc>
<p><b>Evidence:</b> studies usually find that the issue price is higher than the fair value: about 4–5% for absolute return notes, and for equity-linked annuities 15–20% of the premium went to the insurer and its agents. Some issuers disclose 2–3%. Complexity makes comparison difficult, and that is where the margin hides.</p>
<h3>Eight motives of investors</h3>
<p>Risk management · return enhancement · diversification · relaxing regulation · access to a skilled manager · liquidity · <b>income tax</b> · <b>transaction tax</b>. And the ninth, common to all: <b>completing the market</b>, with payoffs otherwise unavailable. The issuer wants fees, cheaper funding, and sometimes a hedge.</p>
<p>Basics of options: <a href="#/cfa1der/options">Options (CFA)</a>; building: <a href="#/caia1sp/structuring">Introduction to Structuring</a>.</p>`],
      ['el-prac', 'In practice', 'How is it done in practice? Checking an offer in an afternoon', T`
<ol class="steps">
<li><b>The offer</b><span class="who">client’s adviser</span><p>“5 years, 100% capital protection, 70% of the gain of the European index, issue price 100.”</p></li>
<li><b>Reading</b><p>Price index, without dividends (3% a year!); gain capped at 45%; issuer rated A−.</p></li>
<li><b>Bond part</b><p>Yield of the issuer’s five-year bond 3.4%: 100/1.034⁵ = 84.6.</p></li>
<li><b>Option part</b><p>Call at 100: 13.4; call at the cap (100 + 45/0.7 = 164): 1.6. Value: 0.7 · (13.4 − 1.6) = 8.3.</p></li>
<li><b>Fair value</b><p>84.6 + 8.3 = 92.9: the margin is 7.1%, 1.4% a year.</p></li>
<li><b>Alternative</b><p>Bond of 84.6 and exchange-traded calls bought for 15.4 (13.4 each): participation of 115%, without a cap.</p></li>
<li><b>Tax</b><p>In the client’s case the certificate is taxed at 15%, the bond’s interest at 28%: this is worth 1.5% over the term.</p></li>
<li><b>Decision</b><p>Not bought; the client learns that protection can be made at home from two purchases.</p></li>
</ol>`],
    ],
    viz: { tax: vizTax, pp: vizPP, map: vizMap, path: vizPath, abs: vizAbs, mc: vizMC, name: vizName },
    qa: [
      ['List the six types of wrappers. Why does the wrapper matter?', 'OTC contracts; medium-term notes, certificates and warrants; funds; life insurance policies; structured deposits; Islamic wrappers. The wrapper determines taxation, regulation, access, transparency, and who bears the credit risk of the issuer; with the same payoff the after-tax return may differ considerably.', ['six types', 'tax, regulation', 'credit risk']],
      ['How can a principal-protected product be replicated?', 'By a zero-coupon bond that matures at the protected amount and a call bought with the remaining money (cash-and-call). By put-call parity this is equivalent to the index with a protective put. The participation rate equals the money left for options divided by the price of a call; it is low when rates are low or volatility is high.', ['bond + call', 'put-call parity', 'participation rate']],
      ['What is the difference between a down-and-out put and a put spread with the same two strikes?', 'The down-and-out put becomes worthless once the price touches the barrier at any time during the term. A put spread depends only on the price at expiry and pays the difference between the strikes if the price is below the lower one. The down-and-out put is path-dependent and in a large decline pays nothing.', ['path dependence', 'worthless at the barrier', 'spread keeps its maximum']],
      ['Describe the three approaches to valuing complex structured products.', 'The partial differential equation derives the value from a riskless hedge; it can be solved analytically or numerically. Simulation generates many risk-neutral paths, and averages the discounted payoffs; it handles path dependence and several underlyings. Building blocks decompose the product into instruments with known prices and add them up.', ['PDE', 'Monte Carlo', 'building blocks']],
      ['Can a product be created in an efficient market that offers full participation with no downside?', 'The shape can be created (a bond and a call), but not at the price of the index. Superior payoffs in some states must be paid for with lower ones in others or a higher price. If such an offer seems to exist, the price is hidden in lost dividends, a cap, averaging, a long term, or the credit risk of the issuer.', ['any shape, not any level', 'price is hidden', 'examples']],
    ],
    probs: [
      ['After-tax return', 'Pre-tax return 8%, tax rate 30%, 15 years. After-tax return if taxed yearly and if deferred?', [
        ['Yearly', T`$$8\%\cdot 0.7 = 5.6\%$$`],
        ['Deferred', T`$$1.08^{15} = 3.172;\quad 1 + 2.172\cdot 0.7 = 2.521$$`],
        ['Per year', T`$$2.521^{1/15} - 1 = 6.36\%$$`]]],
      ['Deduction and deferral', 'Pre-tax return 5%, tax rate now 40%, at withdrawal in 12 years 25%. After-tax return?', [
        ['Factor', T`$$1.05^{12}\cdot\frac{0.75}{0.60} = 1.796\cdot 1.25 = 2.245$$`],
        ['Per year', T`$$2.245^{1/12} - 1 = 6.97\% > 5\%$$`]]],
      ['Mixed taxation', 'Return 9%: two thirds capital gain taxed at 15%, one third interest taxed at 42%. After-tax return?', [
        ['Capital gain', T`$$6\%\cdot 0.85 = 5.10\%$$`],
        ['Interest', T`$$3\%\cdot 0.58 = 1.74\%$$`],
        ['Total', T`$$6.84\%\ (\text{average tax rate } 24\%)$$`]]],
      ['Participation rate', 'Four years, interest 4% (yearly compounding), full protection, call price 16, fee 2. Participation rate?', [
        ['Bond', T`$$100/1.04^4 = 85.48$$`],
        ['Remains', T`$$100 - 85.48 - 2 = 12.52$$`],
        ['Rate', T`$$12.52/16 = 78\%$$`]]],
      ['Barrier option', 'Up-and-out call, strike 50, barrier 70, price now 52. Payoffs if the price (a) closes at 64, maximum 68; (b) closes at 64, maximum 71; (c) closes at 48?', [
        ['(a)', T`$$64 - 50 = 14$$`],
        ['(b)', 'zero: the barrier was reached'],
        ['(c)', 'zero: out of the money']]],
    ],
    mcq: [
      ['Pre-tax return 10%, yearly tax rate 25%. After-tax return:', ['7.5%', '12.5%', '2.5%', '8.0%'], 0, '10% · (1 − 0.25) = 7.5%.'],
      ['With a deductible and deferred wrapper and unchanged tax rates the after-tax return equals:', ['the pre-tax return', 'the pre-tax return · (1 − T)', 'zero', 'twice the pre-tax return'], 0, 'The tax saved on contribution works along and exactly offsets the tax at the end.'],
      ['A principal-protected product consists of:', ['a zero-coupon bond and a call', 'a share and a sold call', 'a bond and a sold put', 'two futures'], 0, 'The bond ensures repayment, the call gives participation in the rise.'],
      ['Participation rates are highest when:', ['interest rates are high and volatility is low', 'interest rates are low and volatility is high', 'both are low', 'dividends are zero'], 0, 'With high interest the bond is cheap and leaves much money for options, which are cheap with low volatility.'],
      ['An option on the average price is called:', ['Asian', 'American', 'binary', 'quanto'], 0, 'Averaging dampens fluctuations, so the option is cheaper than an ordinary one.'],
      ['An up-and-in call with a strike of 100 and a barrier of 120; the maximum is 118, closing price 115. Payoff:', ['0', '15', '18', '20'], 0, 'It was never activated.'],
      ['The sum of a knock-in and a knock-out with the same terms equals:', ['the simple option', 'zero', 'twice the simple option', 'the underlying asset'], 0, 'Either the barrier is touched or it is not. In both cases exactly one of the two options is alive.'],
      ['A reverse convertible contains:', ['a sold put', 'a bought put', 'a bought call', 'no option'], 0, 'The high coupon is the premium for the obligation to accept shares when prices fall.'],
      ['The payoff of an absolute return product without barriers resembles:', ['a straddle', 'a forward', 'a covered call', 'a short put'], 0, 'It gains whether the price rises or falls, as with a call plus a put with the same strike.'],
      ['According to studies the issue prices of complex products are typically:', ['above fair value', 'below fair value', 'exactly fair', 'determined by the regulator'], 0, 'Costs and margin of the issuer are hidden in the price. For buyers this is a few percent they do not see.'],
      ['For a path-dependent product on ten shares the most practical method is:', ['Monte Carlo simulation', 'a closed formula', 'the dividend discount model', 'book value'], 0, 'One simulates many joint price paths and averages the payoffs. No formula exists for ten shares with path dependence.'],
      ['Which product family has full downside and capped upside?', ['yield enhancement', 'capital protection', 'participation', 'tracker'], 0, 'The buyer receives a high coupon and in return gives up gains and bears losses, as when selling a put.'],
    ],
    sum: {
      formulas: [['yearly tax', T`$r(1-T)$`, ''], ['deferral', T`$[1 + ((1+r)^N-1)(1-T)]^{1/N}-1$`, ''], ['deduction and deferral', T`$(1+r)\left[\frac{1-T_N}{1-T_0}\right]^{1/N}-1$`, ''], ['participation rate', '(100 − bond − fee) / call', ''], ['knock-in + knock-out', '= simple option', '']],
      mistakes: [['Capital protection is riskless.', 'Issuer’s default, inflation, lost interest.'], ['100% participation = the index.', 'Dividends are missing.'], ['High coupon = good bond.', 'It is the premium of a sold put.'], ['Barrier options are better because they are cheaper.', 'They are cheaper because they pay less often.']],
      terms: [['autocallable', 'redeemed early if the index is above a level on certain dates'], ['discount certificate', 'index cheaper, with capped gain'], ['straddle', 'call and put with the same strike'], ['warrant', 'securitised option'], ['analytical solution', 'closed formula'], ['underlier', 'asset on which the payment depends']],
      goals: [['Wrappers, tax', '<a href="#el-wrap">Part 1</a>, T1, P1–P3'], ['Exotic options', '<a href="#el-exo">Part 2</a>, T2–T3, P4–P5'], ['Products', '<a href="#el-map">Part 3</a>'], ['Pricing', '<a href="#el-price">Part 4</a>, T4–T5']],
      note: 'Previous: <a href="#/caia1sp/cdo">CDO Structuring of Credit Risk</a>. Next: <a href="#/caia1da/ledger">Distributed Ledger Technology</a>.',
    },
    defs: { rs: ['After-tax return', ''], r: ['Pre-tax return', ''], T: ['Tax rate', ''], TN: ['Tax rate at withdrawal', ''], T0: ['Tax rate at payment', ''], N: ['Years', ''], w: ['Share of the type of income', ''], Tj: ['Tax rate of the type of income', ''], ST: ['Index at maturity', ''], Sb: ['Average index value', 'Relative to the start.'] },
    symbols: [['r^*', 'rs'], ['r', 'r'], ['T', 'T'], ['T_N', 'TN'], ['T_0', 'T0'], ['N', 'N'], ['w_j', 'w'], ['T_j', 'Tj'], ['S_T', 'ST'], [T`\bar S`, 'Sb']],
    terms: [['put-call parity', 'Bond + call = share + put.'], ['protective put', 'Put bought for a share held.'], ['certificates', 'Securities issued by banks with a payoff according to a formula.'], ['risk-neutral', 'Valuation in which everything grows at the riskless rate.'], ['Monte Carlo', 'Estimation from many random simulations.'], ['at-the-money', 'Strike equals the current price.']],
  });
})();
