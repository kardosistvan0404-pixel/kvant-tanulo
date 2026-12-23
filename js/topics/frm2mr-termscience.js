/* FRM Part II · Market Risk · The Science of Term Structure Models
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const z6 = r => 1000 / (1 + r / 2);
  function box(rows, w = 640, h = 190) { return `<div style="overflow-x:auto"><svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:520px;display:block">${rows}</svg></div>`; }
  const nd = (x, y, a, b, hot) => `<rect x="${x - 52}" y="${y - 21}" width="104" height="42" rx="8" fill="var(--bg2, #14142b)" stroke="${hot ? C2 : C1}" stroke-width="${hot ? 3 : 1.6}"/><text x="${x}" y="${y - 4}" text-anchor="middle" font-size="12" fill="currentColor">${a}</text><text x="${x}" y="${y + 13}" text-anchor="middle" font-size="13" font-weight="700" fill="${hot ? C2 : C1}">${b}</text>`;
  const ln = (a, b, c, d) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${MUTED}" stroke-width="1.8"/>`;
  function vizZero(root) {
    const f = frame(root, 'Expected discounted value and market price', 'One-year zero with 1,000 principal. In half a year the six-month rate goes up or down with probability one half each.');
    const r = slider(f.ctr, { label: 'Six-month rate today', min: 0.01, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    const y = slider(f.ctr, { label: 'One-year spot rate (market)', min: 0.01, max: 0.09, step: 0.0005, value: 0.042, format: p2 }, upd);
    const u = slider(f.ctr, { label: 'Up state', min: 0.02, max: 0.1, step: 0.0025, value: 0.0475, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Down state', min: 0, max: 0.08, step: 0.0025, value: 0.0375, format: p2 }, upd);
    function upd() {
      const U = Math.max(u.value, d.value + 0.0025), Pu = z6(U), Pd = z6(d.value), M = 1000 / (1 + y.value / 2) ** 2, E = (Pu + Pd) / 2 / (1 + r.value / 2), q = (Pd - M * (1 + r.value / 2)) / (Pd - Pu);
      f.plot.innerHTML = box(ln(160, 95, 320, 45) + ln(160, 95, 320, 145) + ln(320, 45, 520, 95) + ln(320, 145, 520, 95) + nd(120, 95, p2(r.value), n2(M), true) + nd(340, 45, p2(U), n2(Pu)) + nd(340, 145, p2(d.value), n2(Pd)) + nd(540, 95, 'maturity', '1000.00'));
      f.out.innerHTML = `<span>Expected discounted value: <b>${n2(E)}</b></span><span>Market: <b>${n2(M)}</b></span><span>Risk-neutral probability of the up state: <b>${n4(q)}</b></span>${q <= 0 || q >= 1 ? '<span><b>Outside 0 to 1: the assumed rates permit arbitrage</b></span>' : ''}`;
      explain(f.calc, [
        ['With true probabilities:', T`\frac{0.5\cdot ${F(Pu, 2)} + 0.5\cdot ${F(Pd, 2)}}{1 + ${F(r.value, 4)}/2} = ${F(E, 2)}`],
        [M < E - 0.005 ? 'The market pays less: investors demand compensation for the risk that rates rise.' : M > E + 0.005 ? 'The market pays more than the expected value: here investors would accept a negative premium.' : 'No risk premium.', null],
        ['Risk-neutral: the probability at which the expected value equals the market price:', T`\frac{q\cdot ${F(Pu, 2)} + (1-q)\cdot ${F(Pd, 2)}}{1 + ${F(r.value, 4)}/2} = ${F(M, 2)} \Rightarrow q = ${F(q, 4)}`],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'Pricing an option by replication', 'Rates as above: 4.00% today, 4.75% or 3.75% in half a year, one-year spot rate 4.20%. Option on a six-month zero, exercisable in half a year.');
    let call = true; button(f, 'Call', () => { call = true; upd(); }); button(f, 'Put', () => { call = false; upd(); });
    const K = slider(f.ctr, { label: 'Exercise price', min: 974, max: 984, step: 0.1, value: 978.5, format: n1 }, upd);
    function upd() {
      const Pu = z6(0.0475), Pd = z6(0.0375), B1 = 1000 / 1.021 ** 2, g = p => Math.max(call ? p - K.value : K.value - p, 0), a = g(Pu), b = g(Pd), F1 = (b - a) / (Pd - Pu), F5 = a - F1 * Pu, V = F1 * B1 + F5 / 1.02, q = (Pd - B1 * 1.02) / (Pd - Pu);
      f.plot.innerHTML = table(['', 'Today', 'Up state (4.75%)', 'Down state (3.75%)'], [['One-year zero, 1,000', n2(B1), n2(Pu), n2(Pd)], [`${n3(F1)} one-year zeros`, n3(F1 * B1), n3(F1 * Pu), n3(F1 * Pd)], [`${n2(F5)} principal in six-month zeros`, n3(F5 / 1.02), n3(F5), n3(F5)], ['Option = sum', n3(V), n3(a), n3(b)]], [3]);
      f.out.innerHTML = `<span>Price: <b>${n3(V)}</b></span><span>With true probabilities it would be: <b>${n3((a + b) / 2 / 1.02)}</b></span>`;
      explain(f.calc, [
        ['Quantity of the one-year zero (as delta):', T`F_1 = \frac{${F(b, 3)} - ${F(a, 3)}}{${F(Pd, 2)} - ${F(Pu, 2)}} = ${F(F1, 3)}`],
        ['The same with risk-neutral probabilities:', T`\frac{${F(q, 4)}\cdot ${F(a, 3)} + ${F(1 - q, 4)}\cdot ${F(b, 3)}}{1.02} = ${F(V, 3)}`],
        ['The true probabilities do not appear: whoever finds the down state more likely must also find the zero too cheap.', null],
      ]);
    }
    upd();
  }

  function rTree(r0, s, dr) { const R = []; for (let i = 0; i < 4; i++) R.push(Array.from({ length: i + 1 }, (_, j) => Math.max(0, r0 + i * dr + (i - 2 * j) * s))); return R; }
  function vizCmt(root) {
    const f = frame(root, 'Constant-maturity Treasury swap', 'Every half year one receives 1,000,000 · (CMT rate − fixed rate)/2. Two steps; risk-neutral probabilities one half; the CMT yield is taken to be equal to the rate in the tree.');
    const k = slider(f.ctr, { label: 'Fixed rate', min: 0.02, max: 0.07, step: 0.0025, value: 0.04, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Step size of the rate', min: 0.0025, max: 0.015, step: 0.0025, value: 0.01, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Risk-neutral drift per step', min: -0.005, max: 0.01, step: 0.0005, value: 0.001, format: p2 }, upd);
    function upd() {
      const R = rTree(0.04, s.value, e.value), cf = r => 5e5 * (r - k.value), V2 = R[2].map(cf), V1 = [0, 1].map(j => cf(R[1][j]) + (V2[j] + V2[j + 1]) / 2 / (1 + R[1][j] / 2)), V0 = (V1[0] + V1[1]) / 2 / (1 + R[0][0] / 2);
      f.plot.innerHTML = box(ln(110, 95, 320, 50) + ln(110, 95, 320, 140) + ln(320, 50, 530, 26) + ln(320, 50, 530, 95) + ln(320, 140, 530, 95) + ln(320, 140, 530, 164) + nd(100, 95, p2(R[0][0]), s0(V0), true) + nd(320, 50, p2(R[1][0]), s0(V1[0])) + nd(320, 140, p2(R[1][1]), s0(V1[1])) + nd(540, 26, p2(R[2][0]), s0(V2[0])) + nd(540, 95, p2(R[2][1]), s0(V2[1])) + nd(540, 164, p2(R[2][2]), s0(V2[2])));
      f.out.innerHTML = `<span>Value of the swap: <b>${s0(V0)}</b></span>`;
      explain(f.calc, [
        ['Up node after half a year: its own payment plus the discounted value of the later ones:', T`500{,}000\,(${F(R[1][0], 4)} - ${F(k.value, 4)}) + \frac{0.5\,(${F(V2[0], 0)}) + 0.5\,(${F(V2[1], 0)})}{1 + ${F(R[1][0], 4)}/2} = ${F(V1[0], 0)}`],
        ['Today:', T`\frac{0.5\,(${F(V1[0], 0)}) + 0.5\,(${F(V1[1], 0)})}{1.02} = ${F(V0, 0)}`],
      ]);
    }
    upd();
  }

  function vizNodes(root) {
    const f = frame(root, 'Recombining trees and the size of the steps', 'How many nodes after ten years?');
    const n = slider(f.ctr, { label: 'Steps a year', min: 1, max: 12, step: 1, value: 2, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Years', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const m = n.value * y.value, k = m * Math.log10(2);
      f.plot.innerHTML = table(['', 'Nodes at the last date', 'Example: after 3 steps'], [['Recombining', n0(m + 1), '4'], ['Non-recombining', k < 6 ? n0(2 ** m) : 'about 10 to the power of ' + n0(k), '8']]);
      f.out.innerHTML = `<span>Steps: <b>${n0(m)}</b></span><span>Nodes in the entire recombining tree: <b>${n0((m + 1) * (m + 2) / 2)}</b></span>`;
      explain(f.calc, [
        ['Recombining: up–down leads to the same rate as down–up. If the volatility depends on the level of the rate, a tree may fail to recombine: then it quickly becomes incalculable.', null],
        ['Smaller steps: more realistic distribution, exercise dates and payment dates matched more precisely. But: more computing time, rounding errors, and more parameters to be determined from market prices.', null],
      ]);
    }
    upd();
  }

  function vizOas(root) {
    const f = frame(root, 'Option-adjusted spread', 'A 1.5-year bond with 5% coupon, callable at 100 in half a year. Spread added to all discount rates until the model gives the market price.');
    const m = slider(f.ctr, { label: 'Market price of the callable bond', min: 97, max: 101, step: 0.05, value: 99.6, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Step size of the rate', min: 0.0025, max: 0.02, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const R = rTree(0.045, s.value, 0.001), P0 = (o, c) => { const V3 = 102.5, V2 = R[2].map(r => V3 / (1 + (r + o) / 2) + 2.5), V1 = [0, 1].map(j => { const v = (V2[j] + V2[j + 1]) / 2 / (1 + (R[1][j] + o) / 2); return (c ? Math.min(v, 100) : v) + 2.5; }); return (V1[0] + V1[1]) / 2 / (1 + (R[0][0] + o) / 2); }; let a = -0.1, b = 0.2; for (let i = 0; i < 60; i++) { const x = (a + b) / 2; if (P0(x, true) > m.value) a = x; else b = x; } const O = (a + b) / 2, X = linspace(-0.03, 0.06, 50);
      draw(f.plot, { height: 180, x: { domain: [-0.03, 0.06], label: 'Spread added', format: p0 }, y: { domain: [92, 104], label: 'Model price', format: n0 }, legend: [{ label: 'callable', color: C1 }, { label: 'not callable', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, P0(x, false)]), color: MUTED, width: 2 }, { type: 'line', data: X.map(x => [x, P0(x, true)]), color: C1, width: 3 }, { type: 'hline', value: m.value, color: C2 }, { type: 'points', data: [[O, m.value]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Model price without spread: <b>${n3(P0(0, true))}</b> (not callable ${n3(P0(0, false))})</span><span>OAS: <b>${n0(O * 1e4)} bp</b></span>`;
      explain(f.calc, [
        [O > 0 ? 'Positive OAS: according to the model the security is cheap.' : 'Negative OAS: according to the model it is dear.', null],
        ['If the position is hedged with the correct model, one earns the OAS as an additional return while waiting for the price to return. OAS is only as good as the model and the volatility used.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/termscience', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 11',
    title: 'The Science of Term Structure Models',
    lead: 'How much is an option on a bond worth if nobody knows where interest rates are heading? The answer is the same as for shares: build the option from other securities. But bonds have special features: their prices approach 100, their volatility dies out, and an entire curve moves at once. This chapter lays the foundation for all term structure models.',
    tex: T`V = \frac{\htmlClass{c-beta}{q}\,V_u + (1-\htmlClass{c-beta}{q})\,V_d}{1 + \frac{\htmlClass{c-prem}{r}}{2}}`,
    legend: [['c-beta', 'risk-neutral probability'], ['c-prem', 'rate at this node']],
    story: [
      ['tt-tree', '<path d="M12 32 L44 18 L76 6 M12 32 L44 46 L76 58 M44 18 L76 32 L44 46" stroke="currentColor" stroke-width="4" fill="none"/><circle cx="12" cy="32" r="7" fill="var(--hero-accent)"/><text x="98" y="40" font-size="22" text-anchor="middle" fill="currentColor">r</text>', 'Rate trees', 'Many futures'],
      ['tt-rep', '<path d="M60 10 V54 M30 20 H90" stroke="currentColor" stroke-width="5"/><rect x="14" y="26" width="32" height="14" fill="var(--hero-accent)"/><rect x="74" y="26" width="14" height="14" fill="currentColor"/><rect x="92" y="26" width="14" height="14" fill="currentColor"/>', 'Replication', 'Built from two zeros'],
      ['tt-rn', '<circle cx="42" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><path d="M42 32 V10 A22 22 0 0 1 62 40 Z" fill="var(--hero-accent)"/><text x="92" y="42" font-size="28" text-anchor="middle" fill="currentColor" font-weight="700">q</text>', 'Risk-neutral pricing', 'Prices without opinions'],
      ['tt-oas', '<path d="M12 50 C40 40 74 34 108 32" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 32 C40 22 74 16 108 14" fill="none" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="8 4"/>', 'Option-adjusted spread', 'Dear or cheap?'],
    ],
    secs: [
      ['tt-theory', '0. Theory', 'Arbitrage with moving rates', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Contingent claim</b><p>Payment depends on future rates.</p></div>
<div><b>Underlying</b><p>Security whose price is taken as given.</p></div>
<div><b>Expected discounted value</b><p>Average of discounted payments with true probabilities.</p></div>
<div><b>Risk-neutral probabilities</b><p>Those at which market prices equal expected discounted values.</p></div>
<div><b>Drift</b><p>Average change of the rate.</p></div>
<div><b>Recombining</b><p>Different paths meet at one node.</p></div>
<div><b>CMT rate</b><p>Yield of a Treasury with constant maturity.</p></div>
<div><b>OAS</b><p>Spread at which the model price equals the market price.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Soon after 1973 traders applied the Black–Scholes formula to bond options and got absurd results: calls with an exercise price above the sum of all payments had a positive value. In the 1980s Fischer Black, Emanuel Derman and Bill Toy at Goldman Sachs, and Thomas Ho and Sang-Bin Lee, built trees for the interest rate instead. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: start with the rate, not the price</h3>
<p>One models the short rate; bond prices then follow in each node by discounting and automatically reach par at maturity. Prices of all other securities are derived from the bonds without knowing the true probabilities.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The possible rates are known.</b> This is a strong assumption, which shares do not require in this form: here everything depends on the tree.</p>
<p><b>2. One factor drives the whole curve.</b> All bonds change in perfect dependence.</p>
<p><b>3. Trading without costs</b> at every node.</p>
</div>
<p>One-step replication with shares: <a href="#/frm1vrm/binomial">Binomial trees</a>. CFA view: <a href="#/cfa2fi/trees">Arbitrage-free valuation</a>.</p>`],
      ['tt-tree', '1. Rate trees', 'Many futures', T`
<viz vizZero>`],
      ['tt-rep', '2. Replication', 'Built from two zeros', T`
<viz vizOpt>
<p>Over several dates one repeats the procedure at every node, starting from the end. The hedge has to be adjusted each time (dynamic replication), but no money needs to be added.</p>`],
      ['tt-rn', '3. Risk-neutral pricing', 'Prices without opinions', T`
<table class="t"><thead><tr><th></th><th>True</th><th>Risk-neutral</th></tr></thead><tbody>
<tr><td>Probabilities</td><td>opinion or statistics</td><td>derived from market prices</td></tr>
<tr><td>Drift of the rate</td><td>expected change</td><td>expected change + compensation for risk</td></tr>
<tr><td>Use</td><td>forecasts, risk measurement</td><td>pricing</td></tr>
</tbody></table>
<viz vizCmt>
<viz vizNodes>
<h3>Why not Black–Scholes–Merton for bonds?</h3>
<ul>
<li>The formula permits any price; bonds without negative rates have an upper limit, the sum of their payments.</li>
<li>It assumes a constant short rate; for bond options precisely this must fluctuate.</li>
<li>It assumes constant volatility of the price; that of a bond disappears towards maturity.</li>
</ul>
<p>Acceptable for short options on long bonds, where these effects hardly matter.</p>`],
      ['tt-oas', '4. Option-adjusted spread', 'Dear or cheap?', T`
<viz vizOas>
<p>More about callable bonds: <a href="#/cfa2fi/embedded">Bonds with embedded options</a>. New edition of this topic: <a href="#/frm2mr/arbtrees">Arbitrage pricing with term structure models</a>.</p>`],
      ['tt-prac', 'In practice', 'Is this callable bond cheap?', T`
<ol class="steps">
<li><b>Build the curve</b><span class="who">quant</span><p>From swaps and government bonds.</p></li>
<li><b>Choose the model</b><span class="who">quant</span><p>Mean reversion, volatility from swaptions.</p></li>
<li><b>Calibrate the drift</b><span class="who">system</span><p>All benchmark bonds priced exactly.</p></li>
<li><b>Enter the call dates</b><span class="who">quant</span><p>With notice periods.</p></li>
<li><b>Work backwards</b><span class="who">system</span><p>At each node: call or not?</p></li>
<li><b>Look for the spread</b><span class="who">system</span><p>OAS 48 bp.</p></li>
<li><b>Compare</b><span class="who">portfolio manager</span><p>Similar non-callable bonds of the issuer: 35 bp. Difference 13 bp cheap.</p></li>
<li><b>Vary the model</b><span class="who">risk manager</span><p>Volatility +10%: OAS only 41 bp. How much is model risk?</p></li>
</ol>`],
    ],
    viz: { vizZero, vizOpt, vizCmt, vizNodes, vizOas },
    qa: [
      ['Why does the market price of a zero-coupon bond differ from its expected discounted value?', 'Because investors are risk-averse. In the tree, the one-year zero is a risky security over the next six months, since its price depends on the rate then. Investors therefore pay less than the expected value discounted at the current short rate. The difference is the risk premium.', ['risky over the period', 'risk aversion', 'lower price']],
      ['Explain the arbitrage argument for pricing an option on a bond.', 'One seeks a portfolio of the six-month and the one-year zero that has the same value as the option in both states. Two equations determine the two quantities. Because of the law of one price, the option costs the same as this portfolio; otherwise one could sell the dearer and buy the cheaper. The probabilities of the states are not needed.', ['two zeros, two equations', 'law of one price', 'no probabilities']],
      ['What are risk-neutral probabilities, and how do they relate to the drift?', 'They are those probabilities at which expected discounted values equal market prices of the underlying bonds. With them every other security can be priced. Changing from true to risk-neutral probabilities is equivalent to raising the expected drift of the rate: risk-averse investors price bonds as if rates rose faster than expected.', ['fit market prices', 'price everything', 'higher drift']],
      ['Discuss recombining trees and the size of time steps.', 'In a recombining tree the number of nodes increases by one per date, in a non-recombining one it doubles, which is soon incalculable. Smaller time steps improve the distribution and match cash flow dates better, but need more computing time, and numerical errors may accumulate. In practice the step size is chosen depending on the security.', ['n + 1 versus 2ⁿ', 'accuracy', 'effort']],
      ['Define option-adjusted spread and its use.', 'OAS is the constant spread that must be added to the short rates of the model tree so that the model price equals the market price, considering the option features. A positive OAS shows that the security is cheap relative to the model. A trader who hedges the rate risk with the model earns the OAS as an excess return. It depends on the correctness of the model.', ['added to tree rates', 'positive = cheap', 'model-dependent']],
    ],
    probs: [
      ['Expected value (3 points)', 'Six-month rate 4%; in half a year 4.75% or 3.75% with 50% each; one-year spot rate 4.20%. Expected discounted value of the one-year zero (1,000)? Market price?', [
        ['Nodes', T`$$976.80;\quad 981.60$$`],
        ['Expected', T`$$979.20/1.02 = 960.00$$`],
        ['Market', T`$$1000/1.021^2 = 959.29$$`]]],
      ['Risk-neutral probability (3 points)', 'Determine q from this.', [
        ['Equation', T`$$q\cdot 976.80 + (1-q)\cdot 981.60 = 959.29\cdot 1.02 = 978.48$$`],
        ['q', T`$$\frac{981.60 - 978.48}{4.80} = 0.65$$`]]],
      ['Option (3 points)', 'Call on the six-month zero, K = 978.5, in half a year. Price? Replicating quantities?', [
        ['Payoffs', T`$$0;\quad 3.10$$`],
        ['Price', T`$$\frac{0.35\cdot 3.10}{1.02} = 1.06$$`],
        ['Quantities', T`$$\frac{3.10}{4.80} = 0.645\ \text{one-year zeros, financed with six-month zeros}$$`]]],
      ['CMT swap (4 points)', 'Payment 500,000 · (rate − 4%) after half a year and after a year. Tree (q = 0.5): 4%; 5.1% / 3.1%; 6.2% / 4.2% / 2.2%. Value?', [
        ['After a year', T`$$11{,}000;\ 1{,}000;\ -9{,}000$$`],
        ['Up', T`$$5{,}500 + \tfrac{6{,}000}{1.0255} = 11{,}351$$`],
        ['Down', T`$$-4{,}500 + \tfrac{-4{,}000}{1.0155} = -8{,}439$$`],
        ['Today', T`$$\frac{0.5(11{,}351 - 8{,}439)}{1.02} = 1{,}427$$`]]],
      ['Nodes (2 points)', 'Monthly steps over five years. Nodes at the last date, recombining and not?', [
        ['Recombining', T`$$61$$`],
        ['Not', T`$$2^{60} \approx 1.15\cdot 10^{18}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Analyst Kim prices options on short-term bonds with a tree. The six-month rate is 3.0%; in half a year it will be 3.8% or 2.8%, which the house economists consider equally likely. The one-year spot rate is 3.3%. A colleague proposes calculating “simply with 50:50, because our economists are good”, and to use Black–Scholes–Merton for an option that expires three months before the maturity of the bond.</p>',
    mcq: [
      ['Case: the price of the one-year zero (1,000) in the up state is:', ['981.35', '986.19', '962.93', '967.80'], 0, '1000 / 1.019. In the down state it is 986.19.'],
      ['Case: the risk-neutral probability of the up state is about:', ['0.80', '0.50', '0.35', '0.20'], 0, 'Market price 1000/1.0165² = 967.80; times 1.015 = 982.32; (986.19 − 982.32) / 4.84 = 0.80.'],
      ['Case: calculating with 50:50 is wrong for pricing because:', ['the zero itself would then not be priced correctly', 'economists are always wrong', 'probabilities must be 0 or 1', 'rates cannot rise'], 0, 'One would create an arbitrage opportunity between the option and the bonds it depends on.'],
      ['Case: Black–Scholes–Merton is unsuitable for this option above all because:', ['the volatility of the bond price disappears towards maturity', 'bonds have no price', 'the option is too long', 'coupons are missing'], 0, 'With only three months remaining to maturity the price is already almost fixed.'],
      ['The replicating portfolio of an option on a six-month zero consists of:', ['six-month and one-year zeros', 'shares and a loan', 'two options', 'only the six-month zero'], 0, 'Two states require two instruments.'],
      ['If investors are risk-averse, the risk-neutral drift of the short rate compared with the true one is:', ['higher', 'lower', 'the same', 'zero'], 0, 'Bond prices are lower than expected values, as if rates rose faster.'],
      ['A recombining tree has after 20 steps:', ['21 nodes', '20 nodes', '40 nodes', '1,048,576 nodes'], 0, 'One more per date. The last figure is that of a non-recombining tree.'],
      ['The OAS of a security is −25 bp. According to the model it is:', ['dear', 'cheap', 'correctly valued', 'in default'], 0, 'To reach the high market price, one has to discount at lower rates than the model.'],
      ['Probabilities disappear from the arbitrage price because:', ['the replicating portfolio has the same value in every state', 'they are always one half', 'rates are fixed', 'options are worthless'], 0, 'Whichever state occurs, portfolio and option pay the same.'],
      ['Smaller time steps in a tree generally lead to:', ['more precise results and more computing', 'fewer nodes', 'non-recombining trees', 'higher OAS'], 0, 'The rate distribution becomes more realistic, and payment dates are matched better.'],
      ['Value of a security at a node: up 105, down 101, q = 0.6, rate 4% (semiannual). Value:', ['101.37', '103.40', '99.42', '103.00'], 0, '(0.6 · 105 + 0.4 · 101) / 1.02 = 103.4 / 1.02.'],
      ['A trader hedges a security with an OAS of 30 bp using the model. If the model is right and OAS stays unchanged, they earn over a year:', ['the short rate plus 30 bp', 'the short rate only', '30 bp only', 'nothing'], 0, 'The OAS is received as an additional return; if it narrows, a price gain is added.'],
    ],
    sum: {
      formulas: [['node', T`$V=\tfrac{qV_u+(1-q)V_d}{1+r/2}$`, 'semiannual'], ['q', T`$\tfrac{P_d-P(1+r/2)}{P_d-P_u}$`, 'from the market price'], ['replication', T`$F_1=\tfrac{V_d-V_u}{P_d-P_u}$`, 'long bond'], ['OAS', T`$r\to r+OAS$`, 'at all nodes']],
      mistakes: [['Pricing with true probabilities.', 'Risk-neutral ones.'], ['Up state = price up.', 'Rate up, price down.'], ['OAS compared across different models.', 'Only with the same model.'], ['Payment at the node forgotten.', 'Own payment + discounted later ones.']],
      terms: [['zero', 'bond without coupons'], ['calibration', 'adjusting the model to market prices'], ['swaption', 'option on a swap'], ['dynamic replication', 'adjusting at each node'], ['par', 'price of 100']],
      goals: [['Expected discounted value', '<a href="#tt-tree">Part 1</a>, T1, P1'], ['Arbitrage argument', '<a href="#tt-rep">Part 2</a>, T2, P3'], ['Risk-neutral pricing, drift, CMT swap, steps, BSM', '<a href="#tt-rn">Part 3</a>, T3, T4, P2, P4, P5'], ['OAS', '<a href="#tt-oas">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/reghedge">Empirical Approaches to Risk Metrics and Hedging</a>. Next: <a href="#/frm2mr/shortrate">The Evolution of Short Rates and the Shape of the Term Structure</a>.',
    },
    defs: { V: ['Value of the security at a node', ''], Vu: ['Value in the up state', 'Rate higher.'], Vd: ['Value in the down state', 'Rate lower.'], q: ['Risk-neutral probability of the up state', ''], r: ['Six-month rate at the node', 'Semiannual compounding.'], F1: ['Quantity of the one-year zero', ''], O: ['Option-adjusted spread', ''] },
    symbols: [['V', 'V'], ['V_u', 'Vu'], ['V_d', 'Vd'], ['q', 'q'], ['r', 'r'], ['F_1', 'F1'], ['OAS', 'O']],
    terms: [['mean reversion', 'Tendency of the rate to return to an average.'], ['callable', 'May be repaid early by the issuer.'], ['law of one price', 'Equal payments must have the same price.']],
  });
})();
