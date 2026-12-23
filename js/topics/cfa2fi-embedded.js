/* CFA Level II · Fixed Income · Valuation and Analysis of Bonds with Embedded Options
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, tree, rateTree, bondTree, caseLab, root: solve, F, FP, P, PP, p0, p1, p2, n0, n1, n2, normCdf, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;
  const H = ['Today', 'Year 1', 'Year 2', 'Year 3'];
  const dfs = (S, sh = 0) => S.map((x, i) => (1 + Math.max(0.0005, x + sh)) ** -(i + 1));

  function vizCall(root) {
    const f = frame(root, 'Who decides at the node?', 'Three-year bond, 5% coupon. From year 1 the issuer may call it at par, or the investor may put it back at par. Spot rates 3.5%, 4.2%, 4.8% (with the shift you set).');
    const k = slider(f.ctr, { label: 'Type', min: 1, max: 3, step: 1, value: 2, format: v => ['straight', 'callable', 'putable'][v - 1] }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Shift of the curve', min: -0.02, max: 0.02, step: 0.0025, value: 0, format: p2 }, upd);
    function upd() {
      const r = rateTree(dfs([0.035, 0.042, 0.048], s.value), v.value), o = [{}, { call: [100, 1] }, { put: [100, 1] }][k.value - 1], S = bondTree(r, 5), V = bondTree(r, 5, o), A = bondTree(r, 5, { call: [100, 1] })[0][0], B = bondTree(r, 5, { put: [100, 1] })[0][0], s0 = S[0][0];
      const ho = (t, j) => (0.5 * (V[t + 1][j] + V[t + 1][j + 1]) + 5) / (1 + r[t][j]), ex = (t, j) => t > 0 && t < 3 && k.value > 1 && Math.abs(ho(t, j) - V[t][j]) > 1e-9;
      f.plot.innerHTML = tree(V.map((c, t) => c.map((x, j) => ({ a: t < 3 ? `${p2(r[t][j])}${ex(t, j) ? (k.value === 2 ? ' call' : ' put') : ''}` : 'repayment', b: n2(x), ex: ex(t, j) }))), H);
      f.out.innerHTML = `<span>Straight: <b>${n2(s0)}</b></span><span>Callable: <b>${n2(A)}</b> (call ${n2(s0 - A)})</span><span>Putable: <b>${n2(B)}</b> (put ${n2(B - s0)})</span>`;
      const h = ho(1, 1), h0 = ho(1, 0);
      explain(f.calc, [
        ['Lower node of year 1 (low rate): value if nobody exercises.', T`\frac{\tfrac12(${F(V[2][1], 2)} + ${F(V[2][2], 2)}) + 5}{${F(1 + r[1][1], 4)}} = ${F(h, 2)}`],
        [k.value === 2 ? 'The issuer pays the less: calls if the value is above 100.' : k.value === 3 ? 'The investor receives the more: puts if the value is below 100.' : 'A straight bond: nobody has a choice.', k.value === 2 ? T`\min(${F(h, 2)};\ 100) = ${F(V[1][1], 2)}` : k.value === 3 ? T`\text{at the upper node: } \max(${F(h0, 2)};\ 100) = ${F(V[1][0], 2)}` : null],
        ['Today:', T`\frac{\tfrac12(${F(V[1][0], 2)} + ${F(V[1][1], 2)}) + 5}{${F(1 + r[0][0], 4)}} = ${F(V[0][0], 2)}`],
        ['The value of the option is the difference from the straight bond:', T`V_{\text{call}} = ${F(s0, 2)} - ${F(A, 2)} = ${F(s0 - A, 2)},\qquad V_{\text{put}} = ${F(B, 2)} - ${F(s0, 2)} = ${F(B - s0, 2)}`],
      ]);
    }
    upd();
  }

  function vizVol(root) {
    const f = frame(root, 'Volatility and the slope of the curve', 'Five-year bonds with a 5% coupon, options from year 1 at par.');
    const v = slider(f.ctr, { label: 'Volatility', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Slope: five-year minus one-year rate', min: -0.02, max: 0.03, step: 0.005, value: 0.01, format: p1 }, upd);
    function upd() {
      const X = linspace(0, 0.4, 20), D = dfs([0, 1, 2, 3, 4].map(i => 0.05 - s.value * (4 - i) / 4)), g = x => { const r = rateTree(D, x); return [bondTree(r, 5)[0][0], bondTree(r, 5, { call: [100, 1] })[0][0], bondTree(r, 5, { put: [100, 1] })[0][0]]; }, R = X.map(x => [x, ...g(x)]), q = g(v.value), Y = R.flatMap(a => a.slice(1));
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, 0.4], label: 'Volatility', format: p0 }, y: { domain: [Math.min(...Y) - 0.4, Math.max(...Y) + 0.4], label: 'Value', format: n1 }, legend: [{ label: 'putable', color: C3 }, { label: 'straight', color: C1 }, { label: 'callable', color: C2 }], series: [{ type: 'line', data: R.map(a => [a[0], a[3]]), color: C3, width: 3 }, { type: 'line', data: R.map(a => [a[0], a[1]]), color: C1, width: 3 }, { type: 'line', data: R.map(a => [a[0], a[2]]), color: C2, width: 3 }, { type: 'vline', value: v.value, color: MUTED }] });
      f.out.innerHTML = `<span>Straight: <b>${n2(q[0])}</b></span><span>Call: <b>${n2(q[0] - q[1])}</b></span><span>Put: <b>${n2(q[2] - q[0])}</b></span>`;
      explain(f.calc, [
        ['Value of the call and of the put:', T`${F(q[0], 2)} - ${F(q[1], 2)} = ${F(q[0] - q[1], 2)},\qquad ${F(q[2], 2)} - ${F(q[0], 2)} = ${F(q[2] - q[0], 2)}`],
        ['Volatility makes both options more valuable. The investor has sold the call, bought the put: therefore the callable bond falls, the putable one rises, the straight one does not move.', null],
        ['Slope: with a rising curve future rates are high, so the call is worth little and the put a lot. If the curve becomes flatter or falling, the call becomes dearer and the put cheaper.', null],
      ]);
    }
    upd();
  }

  function vizOas(root) {
    const f = frame(root, 'OAS: spread without the option', 'Callable corporate bond: four years, 6.5% coupon, callable at par from year 1. Government spot curve 3.0–4.2%.');
    const p = slider(f.ctr, { label: 'Market price', min: 96, max: 104, step: 0.1, value: 100.5, format: n1 }, upd);
    const v = slider(f.ctr, { label: 'Volatility assumed', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const D = dfs([0.03, 0.034, 0.038, 0.042]);
    const oas = (vol, pr) => { const r = rateTree(D, vol); return solve(s => bondTree(r, 6.5, { s, call: [100, 1] })[0][0] - pr, -0.03, 0.2); };
    function upd() {
      const r0 = rateTree(D, 0), z = solve(s => bondTree(r0, 6.5, { s })[0][0] - p.value, -0.03, 0.2), o = oas(v.value, p.value), X = linspace(0, 0.4, 16), R = X.map(x => [x, oas(x, p.value) * 1e4]), r = rateTree(D, v.value), m = bondTree(r, 6.5, { call: [100, 1] })[0][0];
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 0.4], label: 'Volatility assumed', format: p0 }, y: { domain: [Math.min(0, ...R.map(q => q[1])) - 10, z * 1e4 + 20], label: 'Spread, bp', format: n0 }, legend: [{ label: 'Z-spread', color: MUTED }, { label: 'OAS', color: C1 }], series: [{ type: 'hline', value: z * 1e4, color: MUTED }, { type: 'line', data: R, color: C1, width: 3 }, { type: 'segment', from: [v.value, o * 1e4], to: [v.value, z * 1e4], color: C2, dash: '5 4' }, { type: 'points', data: [[v.value, o * 1e4]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Z-spread: <b>${n0(z * 1e4)} bp</b></span><span>OAS: <b>${n0(o * 1e4)} bp</b></span><span>Cost of the option: <b>${n0((z - o) * 1e4)} bp</b></span>`;
      explain(f.calc, [
        ['On the government tree, with the call, the bond would be worth:', T`${F(m, 2)}`],
        ['The market price is different. What constant spread has to be added to every rate of the tree so that we get back the price?', T`V(\text{tree} + ${F(o * 1e4, 0)}\ \text{bp}) = ${F(p.value, 1)}`],
        ['Z-spread ignores the call, therefore it contains its price as well:', T`${F(z * 1e4, 0)} - ${F(o * 1e4, 0)} = ${F((z - o) * 1e4, 0)}\ \text{bp for the option}`],
        ['If we assume too low a volatility, the OAS of a callable bond will be too high, and it will look cheap wrongly. For a putable bond the reverse.', null],
      ]);
    }
    upd();
  }

  function vizDur(root) {
    const f = frame(root, 'Price curve: who is protected from what?', 'Ten-year bonds, 5% coupon, options from year 1 at par, volatility 15%. Flat curve.');
    const y = slider(f.ctr, { label: 'Level of interest rates', min: 0.01, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    const g = (x, o) => bondTree(rateTree(dfs(Array(10).fill(x)), 0.15), 5, o)[0][0], O = [{}, { call: [100, 1] }, { put: [100, 1] }];
    const X = linspace(0.01, 0.1, 30), R = O.map(o => X.map(x => [x, g(x, o)]));
    function upd() {
      const h = 0.0025, a = O.map(o => { const v0 = g(y.value, o), up = g(y.value + h, o), dn = g(y.value - h, o); return { v0, up, dn, d: (dn - up) / (2 * h * v0), c: (dn + up - 2 * v0) / (h * h * v0), u: (v0 - up) / (h * v0), w: (dn - v0) / (h * v0) }; });
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0.01, 0.1], label: 'Interest rate', format: p0 }, y: { domain: [60, 140], label: 'Price', format: n0 }, legend: [{ label: 'straight', color: C1 }, { label: 'callable', color: C2 }, { label: 'putable', color: C3 }], series: [...R.map((d, i) => ({ type: 'line', data: d, color: [C1, C2, C3][i], width: 3 })), { type: 'vline', value: y.value, color: MUTED }] });
      f.plot.insertAdjacentHTML('beforeend', table(['', 'Price', 'Effective duration', 'Up-duration', 'Down-duration', 'Convexity'], ['Straight', 'Callable', 'Putable'].map((l, i) => [l, n2(a[i].v0), n2(a[i].d), n2(a[i].u), n2(a[i].w), n0(a[i].c)])));
      f.out.innerHTML = `<span>${a[1].c < 0 ? 'The callable bond has negative convexity here' : 'Every convexity is positive here'}</span>`;
      explain(f.calc, [
        ['Effective duration of the callable bond, with a shift of 25 bp:', T`\frac{${F(a[1].dn, 2)} - ${F(a[1].up, 2)}}{2\cdot 0.0025\cdot ${F(a[1].v0, 2)}} = ${F(a[1].d, 2)}`],
        ['Effective convexity:', T`\frac{${F(a[1].dn, 3)} + ${F(a[1].up, 3)} - 2\cdot ${F(a[1].v0, 3)}}{0.0025^2\cdot ${F(a[1].v0, 2)}} = ${F(a[1].c, 0)}`],
        ['One-sided durations: near the option the two directions differ. The callable one loses more than it gains, the putable one gains more than it loses.', T`\text{callable: } ${F(a[1].u, 2)}\ \text{upwards},\ ${F(a[1].w, 2)}\ \text{downwards}`],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Floating rate with a ceiling or a floor', 'Three-year floater paying the one-year reference rate. Spot rates 3%, 3.6%, 4.2%.');
    const c = slider(f.ctr, { label: 'Cap (highest coupon)', min: 0.02, max: 0.09, step: 0.0025, value: 0.05, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Floor (lowest coupon)', min: 0, max: 0.06, step: 0.0025, value: 0.035, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const r = rateTree(dfs([0.03, 0.036, 0.042]), v.value), A = bondTree(r, 0, { cpn: (t, j) => 100 * Math.min(r[t][j], c.value) }), B = bondTree(r, 0, { cpn: (t, j) => 100 * Math.max(r[t][j], l.value) });
      f.plot.innerHTML = tree(A.map((x, t) => x.map((q, j) => ({ a: t < 3 ? `pays ${p2(Math.min(r[t][j], c.value))}` : 'repayment', b: n2(q), ex: t < 3 && r[t][j] > c.value + 1e-9 }))), H);
      f.out.innerHTML = `<span>Ordinary floater: <b>100.00</b></span><span>Capped: <b>${n2(A[0][0])}</b> (cap ${n2(100 - A[0][0])})</span><span>Floored: <b>${n2(B[0][0])}</b> (floor ${n2(B[0][0] - 100)})</span>`;
      explain(f.calc, [
        ['The tree shows the capped floater. At the yellow nodes the rate would be above the ceiling:', T`\text{top of year 2: } \min(${P(r[2][0], 2)};\ ${P(c.value, 2)}) = ${P(Math.min(r[2][0], c.value), 2)}`],
        ['Value of the same node:', T`\frac{100 + ${F(100 * Math.min(r[2][0], c.value), 2)}}{${F(1 + r[2][0], 4)}} = ${F(A[2][0], 2)}`],
        ['Backwards to today, and the value of the cap (this protects the issuer):', T`100 - ${F(A[0][0], 2)} = ${F(100 - A[0][0], 2)}`],
        ['The floor protects the investor, so it adds to value:', T`${F(B[0][0], 2)} - 100 = ${F(B[0][0] - 100, 2)}`],
      ]);
    }
    upd();
  }

  function vizConv(root) {
    const f = frame(root, 'Convertible: bond and share at once', 'Face value 1,000, convertible into 25 shares, five years, 2% coupon. Similar straight bonds yield 6%.');
    const s = slider(f.ctr, { label: 'Share price', min: 5, max: 80, step: 1, value: 34, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of the share', min: 0.05, max: 0.7, step: 0.05, value: 0.3, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'Yield of straight bonds', min: 0.02, max: 0.15, step: 0.005, value: 0.06, format: p1 }, upd);
    const X = linspace(1, 80, 60);
    function upd() {
      const sb = 20 * (1 - (1 + y.value) ** -5) / y.value + 1000 * (1 + y.value) ** -5, K = sb / 25, call = S => { const q = v.value * Math.sqrt(5), a = (Math.log(S / 40) + (0.03 + v.value ** 2 / 2) * 5) / q; return 25 * (S * normCdf(a) - 40 * Math.exp(-0.15) * normCdf(a - q)); }, V = S => Math.max(sb + call(S), 25 * S), p = V(s.value), cv = 25 * s.value, mn = Math.max(cv, sb);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, 80], label: 'Share price', format: n0 }, y: { domain: [0, 2100], label: 'Value', format: n0 }, legend: [{ label: 'convertible bond', color: C1 }, { label: 'straight value', color: MUTED }, { label: 'conversion value', color: C4 }], series: [{ type: 'hline', value: sb, color: MUTED }, { type: 'line', data: X.map(x => [x, 25 * x]), color: C4, width: 2 }, { type: 'line', data: X.map(x => [x, V(x)]), color: C1, width: 3 }, { type: 'points', data: [[s.value, p]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Conversion value: <b>${n0(cv)}</b></span><span>Straight value: <b>${n0(sb)}</b></span><span>Price (model): <b>${n0(p)}</b></span><span>${cv > 1.4 * sb ? 'Behaves like a share' : cv < 0.6 * sb ? 'Behaves like a bond (busted)' : 'Hybrid'}</span>`;
      explain(f.calc, [
        ['Minimum value: the larger of the conversion value and the straight value.', T`\max(25\cdot ${s.value};\ ${F(sb, 0)}) = ${F(mn, 0)}`],
        ['Market conversion price and premium per share:', T`\frac{${F(p, 0)}}{25} = ${F(p / 25, 2)},\qquad ${F(p / 25, 2)} - ${s.value} = ${F(p / 25 - s.value, 2)}\ (${P(p / 25 / s.value - 1, 0)})`],
        ['How much could we lose if the share collapsed, and the yield did not change?', T`\frac{${F(p, 0)}}{${F(sb, 0)}} - 1 = ${P(p / sb - 1, 0)}`],
        ['Convertible = straight bond + call option on the shares.', T`${F(sb, 0)} + ${F(p - sb, 0)} = ${F(p, 0)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2fi/embedded', level: 'II',
    kicker: 'CFA Level II · Fixed Income',
    title: 'Valuation and Analysis of Bonds with Embedded Options',
    lead: 'Many bonds hide a sentence beginning with “may”. The issuer may repay early, the investor may ask for the money back, may exchange the bond for shares. Such a “may” is always worth something to someone, and costs the other the same. Here we take the bond apart: how much is the bond worth, how much the sentence, and what remains as compensation for risk.',
    tex: T`V_{\text{callable}} = \htmlClass{c-beta}{V_{\text{straight}}} - \htmlClass{c-prem}{V_{\text{call}}}`,
    legend: [['c-beta', 'the plain bond'], ['c-prem', 'the right we have sold to the issuer']],
    story: [
      ['em-val', '<rect x="16" y="14" width="46" height="36" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M68 32 H80" stroke="currentColor" stroke-width="4"/><circle cx="96" cy="32" r="12" fill="var(--hero-accent)"/>', 'Callable, putable', 'On the tree'],
      ['em-oas', '<path d="M14 44 L106 30" stroke="currentColor" stroke-width="3"/><path d="M14 24 L106 10" stroke="var(--hero-accent)" stroke-width="4"/><path d="M60 20 V34" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="4 3"/>', 'OAS', 'Spread without the option'],
      ['em-dur', '<path d="M14 10 C30 38 60 48 108 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 24 C40 26 60 36 108 54" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Duration, convexity', 'Asymmetric risk'],
      ['em-conv', '<path d="M12 44 H58 L104 10" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 40 C50 38 70 26 104 6" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Floaters, convertibles', 'Cap, floor, exchange'],
    ],
    secs: [
      ['em-theory', 'Theory', 'Theory: a bond and a right in one paper', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Callable bond</b><p>The issuer may repay it earlier.</p></div>
<div><b>Putable bond</b><p>The investor may give it back earlier.</p></div>
<div><b>Straight bond</b><p>Without any option.</p></div>
<div><b>Lockout period</b><p>During this the option cannot yet be exercised.</p></div>
<div><b>OAS</b><p>Option-adjusted spread: what remains as spread after removing the option.</p></div>
<div><b>Effective duration</b><p>Sensitivity, if payments also depend on interest rates.</p></div>
<div><b>Conversion ratio</b><p>For how many shares one bond can be exchanged.</p></div>
<div><b>Cap, floor</b><p>Ceiling and floor of a floating rate.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Convertible bonds are older than option theory: in the 1870s and 80s American <b>railways</b> raised money with them from those who trusted neither the shares nor the bonds. In the 1970s and 80s, with interest rates of 15%, almost every company put a call right into its bonds, and when interest rates fell, called them in one after the other. Investors realised that a high coupon does not equal high return. The <b>OAS</b> was developed at Salomon Brothers and other houses in the mid-1980s, primarily for mortgages. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: who holds the right?</h3>
<p>There is only one question. If the issuer: the investor has sold an option, therefore the bond is cheaper, the yield higher. If the investor: they have bought one, so the bond is dearer, the yield lower.</p>
<deal who>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Exercise is rational.</b> The issuer calls as soon as it is worth it. In reality costs and laziness delay it.</p>
<p><b>2. The tree is calibrated</b> to benchmark bonds.</p>
<p><b>3. The volatility assumption is right.</b> Here, unlike with a straight bond, it changes the value.</p>
<p><b>4. Spread is constant</b> in every node (OAS).</p>
</div>`],
      ['em-val', 'Callable, putable', 'Callable and putable bonds on the tree', T`
<viz call>
<div class="fgrid">
<div class="fcard"><span class="flabel">Callable</span>$$\footnotesize V_{\text{call}} = V_{\text{straight}} - V_{\text{callable}}$$<p>At the node: the smaller of the two.</p></div>
<div class="fcard"><span class="flabel">Putable</span>$$\footnotesize V_{\text{put}} = V_{\text{putable}} - V_{\text{straight}}$$<p>At the node: the larger of the two.</p></div>
</div>
<viz vol>
<p><b>Styles:</b> European (one date), American (any time after lockout), Bermudan (on fixed dates). <b>Others:</b> extendible bond (the investor may extend: same as a longer putable bond), estate put (heirs may give it back), sinking fund (part is repaid every year), with acceleration and delivery options.</p>`],
      ['em-oas', 'OAS', 'Option-adjusted spread', T`
<viz oas>
<table class="t"><tr><th></th><th>Callable</th><th>Putable</th></tr>
<tr><td>Relation to Z-spread</td><td>OAS &lt; Z</td><td>OAS &gt; Z</td></tr>
<tr><td>Higher volatility assumption</td><td>OAS falls</td><td>OAS rises</td></tr></table>
<div class="box key"><b>Relative value.</b> Two bonds of the same credit quality and liquidity: the one with the higher OAS is cheaper. If the OAS from the issuer’s own curve is positive, the bond is undervalued; if from the government curve, compare with what similar bonds give.</div>`],
      ['em-dur', 'Duration, convexity', 'Duration and convexity with options', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Effective duration</span>$$\footnotesize ED = \frac{V_- - V_+}{2\,V_0\,\Delta y}$$</div>
<div class="fcard"><span class="flabel">Effective convexity</span>$$\footnotesize EC = \frac{V_- + V_+ - 2V_0}{V_0\,(\Delta y)^2}$$</div>
</div>
<ol class="steps">
<li><b>OAS</b><p>from the market price.</p></li>
<li><b>Shift</b><p>of the benchmark curve by Δy, and recalibrate the tree.</p></li>
<li><b>Revalue</b><p>with the same OAS: V₋ and V₊.</p></li>
</ol>
<viz dur>
<table class="t"><tr><th>Bond</th><th>Effective duration</th></tr>
<tr><td>zero-coupon</td><td>≈ maturity</td></tr><tr><td>fixed rate</td><td>&lt; maturity</td></tr><tr><td>callable, putable</td><td>≤ that of the straight bond</td></tr><tr><td>floating</td><td>≈ time until the next reset</td></tr></table>
<p><b>Key rate durations:</b> a callable bond with a low coupon is most sensitive to the rate of its maturity; with a high coupon, to the rate of the exercise date. For a putable bond in reverse: the lower the coupon, the more important the exercise date.</p>`],
      ['em-conv', 'Floaters, convertibles', 'Capped floaters and convertible bonds', T`
<viz cap>
<h3>Convertible bond</h3>
<viz conv>
<table class="t"><tr><th>Concept</th><th>Calculation</th></tr>
<tr><td>Conversion price</td><td>issue price / conversion ratio</td></tr>
<tr><td>Conversion value</td><td>share price × conversion ratio</td></tr>
<tr><td>Minimum value</td><td>max(conversion value; straight value)</td></tr>
<tr><td>Market conversion price</td><td>price of the bond / conversion ratio</td></tr>
<tr><td>Conversion premium</td><td>market conversion price − share price (or as a ratio to it)</td></tr>
<tr><td>Premium over straight value</td><td>price of the bond / straight value − 1</td></tr></table>
<div class="compare">
<div><h4>Compared with the share</h4><p>Falls less, but rises less because of the premium. If the share does not move, the coupon gives more.</p></div>
<div><h4>Together with a call</h4><p>Convertible and callable: the issuer may force conversion.<br>Value = straight + call on shares − call on the bond (+ put, if there is one).</p></div>
</div>
<p><b>Protection:</b> the conversion ratio is adjusted after a split or a large dividend; in case of takeover a hard put (cash) or soft put (other securities as well).</p>`],
      ['em-prac', 'In practice', 'How is it done in practice? Which of two bonds?', T`
<ol class="steps">
<li><b>Offer</b><span class="who">trader</span><p>Same telecommunications company: A straight, 7 years, yield 5.1%; B callable from year 3, yield 5.8%.</p></li>
<li><b>First thought</b><span class="who">junior</span><p>“B, 70 basis points more!”</p></li>
<li><b>Model</b><p>Volatility from swaptions: 22%. OAS of A: 118 bp, of B: 104 bp.</p></li>
<li><b>Meaning</b><p>For the sold option B pays 84, though it is worth 98.</p></li>
<li><b>Sensitivity</b><p>With 16% volatility the OAS of B would be 119. The decision depends on this assumption.</p></li>
<li><b>Scenario</b><p>Rates −100 bp: A +6.4%, B +3.1%. Rates +100 bp: A −5.7%, B −5.0%.</p></li>
<li><b>Decision</b><p>A. The high coupon would have vanished exactly when it is most needed.</p></li>
</ol>`],
    ],
    deals: {
      who: { w: 740, h: 215, aria: 'Who holds the option?', nodes: { A: { x: 130, y: 60, label: 'Issuer', sub: 'owns the call', kind: 'mkt', w: 160 }, B: { x: 610, y: 60, label: 'Investor', sub: 'owns the put, conversion', kind: 'me', w: 200 }, C: { x: 370, y: 165, label: 'Option value', sub: 'moves with volatility', kind: 'bank', w: 190 } }, edges: [{ from: 'B', to: 'A', label: 'price of the bond', color: 'c1', lane: 1 }, { from: 'A', to: 'B', label: 'coupon, repayment', color: 'c3', lane: 1 }, { from: 'A', to: 'C', color: 'c4', dash: true }, { from: 'B', to: 'C', color: 'c4', dash: true }], caption: 'Whoever owns the option pays for it: the issuer with a higher coupon, the investor with a higher price.' },
    },
    viz: { call: vizCall, vol: vizVol, oas: vizOas, dur: vizDur, cap: vizCap, conv: vizConv },
    qa: [
      ['How is a callable or putable bond valued?', 'On a calibrated interest rate tree by backward induction. At every node where the option can be exercised, for a callable bond the smaller of the computed value and the call price is taken, for a putable one the larger of the computed value and the put price. The option is worth the difference from the straight bond.', ['calibrated tree', 'min / max', 'difference = option']],
      ['How do volatility and the shape of the curve influence these bonds?', 'Volatility raises the value of both options, so the callable bond falls, the putable one rises, the straight one is unchanged. With a rising curve the call is less likely to be exercised, so cheaper, and the put is dearer. As the curve flattens or inverts, the call rises and the put falls.', ['options rise with volatility', 'investor short call, long put', 'slope']],
      ['What is the OAS, and how is it used?', 'The constant spread added to every rate of the benchmark tree with which the model value equals the market price, taking the option into account. It therefore contains compensation only for credit and liquidity risk. Among similar bonds the one with a higher OAS is relatively cheap. If assumed volatility is too low, the OAS of a callable bond is overstated.', ['constant spread on the tree', 'credit and liquidity', 'volatility error']],
      ['Why is effective duration necessary, and why one-sided durations?', 'Because payments change with interest rates, so modified duration based on YTM is not suitable. Effective duration measures the change in value for a shift of the curve. Near the exercise price the reaction is asymmetric: a callable bond gains less when rates fall than it loses when they rise, and may have negative convexity. One-sided durations show this.', ['cash flows change', 'asymmetry', 'negative convexity']],
      ['What does the value of a convertible bond consist of, and how does it behave?', 'Straight bond plus a call option on the issuer’s shares, minus the issuer’s call if there is one. Minimum value is the larger of conversion value and straight value. At a high share price it behaves like a share, at a low one like a bond. The straight value is not a fixed floor, since it falls if yields rise.', ['bond + call', 'minimum value', 'floor moves']],
    ],
    probs: [
      ['Callable bond on a two-year tree', 'Rates: 4%; in year 1 5.5% or 3.8%. Two-year bond, 5% coupon, callable at 100 in year 1. Value, and value of the call?', [
        ['Year 1', T`$$\frac{105}{1.055} = 99.53;\qquad \frac{105}{1.038} = 101.16 \to 100$$`],
        ['Straight', T`$$\frac{\tfrac12(99.53 + 101.16) + 5}{1.04} = 101.29$$`],
        ['Callable', T`$$\frac{\tfrac12(99.53 + 100) + 5}{1.04} = 100.73$$`],
        ['Call', T`$$0.56$$`]]],
      ['Putable', 'Same tree, putable at 100 in year 1. Value, value of the put?', [
        ['Upper node', T`$$99.53 \to 100$$`],
        ['Value', T`$$\frac{\tfrac12(100 + 101.16) + 5}{1.04} = 101.52$$`],
        ['Put', T`$$101.52 - 101.29 = 0.23$$`]]],
      ['Effective duration and convexity', T`$V_0 = 99.80$; with a 30 bp fall 100.65; with a 30 bp rise 98.70.`, [
        ['Duration', T`$$\frac{100.65 - 98.70}{2\cdot 0.003\cdot 99.80} = 3.26$$`],
        ['Convexity', T`$$\frac{100.65 + 98.70 - 199.60}{0.003^2\cdot 99.80} = -278$$`],
        ['Meaning', 'Negative convexity: a callable bond close to the call price.']]],
      ['Convertible', 'Price 1,080, conversion ratio 20, share 46, straight value 880. Measures?', [
        ['Conversion value', T`$$920\ \Rightarrow\ \text{minimum value } 920$$`],
        ['Premium per share', T`$$\frac{1080}{20} - 46 = 8\ (17.4\%)$$`],
        ['Downside', T`$$\frac{1080}{880} - 1 = 22.7\%$$`],
        ['Share rises to 60', T`$$\text{at least } 1200:\ +11\%,\ \text{share: } +30\%$$`]]],
      ['Capped floater', 'Rates: 4%; in year 1 6% or 4.4%. Two-year floater with a cap of 5%. Value of the cap?', [
        ['Upper node', T`$$\frac{105}{1.06} = 99.06;\qquad \text{lower: } 100$$`],
        ['Today', T`$$\frac{\tfrac12(99.06 + 100) + 4}{1.04} = 99.55$$`],
        ['Cap', T`$$0.45$$`]]],
    ],
    vignette: '<p><b>Case.</b> Ines Walker compares bonds of Ferrand, a car parts maker. All have a 5% annual coupon and mature in three years. <b>A</b>: straight, 101.40. <b>B</b>: callable at par from year 1, price 100.60. <b>C</b>: putable at par from year 1, price 102.10. The implied volatility is 20%, but the model of Ines’s predecessor used 12%. The yield curve is rising. There is also a convertible bond <b>D</b>: price 1,120, ratio 40, share price 24, straight value 930. On a shift of ±25 bp the model gives 100.95 and 100.10 for B.</p>',
    mcq: [
      ['Value of the call embedded in B, from market prices:', ['0.80', '0.70', '1.50'], 0, '101.40 − 100.60.'],
      ['Value of the put in C:', ['0.70', '0.80', '1.50'], 0, '102.10 − 101.40.'],
      ['With the predecessor’s volatility the OAS of B is:', ['too high', 'too low', 'unchanged'], 0, 'With 12% the call seems too cheap, so the model price of the bond too high. To get down to the market price, a larger spread must be added.'],
      ['And the OAS of C:', ['too high', 'too low', 'unchanged'], 1, 'With low volatility the put seems worth too little and the model price too low. The spread that leads to the market price is therefore too small.'],
      ['Effective duration of B:', ['1.69', '3.38', '0.84'], 0, '(100.95 − 100.10)/(2·0.0025·100.60).'],
      ['Effective convexity of B is:', ['positive', 'negative', 'zero'], 1, '100.95 + 100.10 − 201.20 < 0.'],
      ['If the curve flattens at an unchanged average level, the call in B:', ['becomes dearer', 'becomes cheaper', 'does not change'], 0, 'A flatter curve means lower forward rates, so the issuer is more likely to refinance. This raises the value of the call.'],
      ['Minimum value of D:', ['930', '960', '1,120'], 1, 'max(40·24; 930).'],
      ['Conversion premium of D as a ratio:', ['16.7%', '20.4%', '14.3%'], 0, '28/24 − 1.'],
      ['If volatility rises, the price of which bond falls?', ['A', 'B', 'C'], 1, 'The investor has sold the call to the issuer. The option gains with volatility, which reduces the value of the callable bond.'],
      ['If the share of Ferrand falls to 5, D behaves mainly like:', ['a share', 'a bond', 'an option'], 1, 'Conversion would bring only 40 · 5 = 200, far below the straight value of 930. The option is almost worthless.'],
      ['Which bond has the highest one-sided duration for falling rates among A, B and C?', ['A or C', 'B', 'all are equal'], 0, 'The callable one is limited when rates fall.'],
    ],
    sum: {
      formulas: [['callable', T`$V_{\text{straight}} - V_{\text{call}}$`, 'min at the node'], ['putable', T`$V_{\text{straight}} + V_{\text{put}}$`, 'max at the node'], ['OAS', 'constant spread on the tree', T`callable: OAS < Z; putable: OAS > Z`.replace('<', '&lt;').replace('>', '&gt;')], ['effective duration', T`$\dfrac{V_- - V_+}{2V_0\Delta y}$`, ''], ['effective convexity', T`$\dfrac{V_- + V_+ - 2V_0}{V_0(\Delta y)^2}$`, ''], ['minimum value of a convertible', 'max(conversion value; straight value)', ''], ['capped / floored floater', 'straight − cap / straight + floor', '']],
      mistakes: [['Volatility up: every bond with an option is dearer.', 'The callable one is cheaper.'], ['High yield of a callable bond = bargain.', 'Look at the OAS.'], ['Modified duration for a callable bond.', 'Effective.'], ['Straight value is a certain floor.', 'It falls if yields rise.']],
      terms: [['lockout', 'no exercise yet'], ['Bermudan', 'on fixed dates'], ['one-sided duration', 'separately up and down'], ['conversion ratio', 'shares per bond'], ['busted convertible', 'behaves like a bond'], ['estate put', 'heirs may give it back']],
      goals: [['Kinds, relation to straight bond, valuation', '<a href="#em-val">Part 1</a>, T1–T2, P1–P2'], ['OAS and volatility', '<a href="#em-oas">Part 2</a>, T3'], ['Effective, one-sided, key rate duration; convexity', '<a href="#em-dur">Part 3</a>, T4, P3'], ['Capped and floored floaters, convertibles', '<a href="#em-conv">Part 4</a>, T5, P4–P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2fi/trees">Arbitrage-Free Valuation Framework</a>, next: <a href="#/cfa2fi/credit">Credit Analysis Models</a>.',
    },
    defs: { V: ['Value', '−: after a fall of rates, +: after a rise, 0: now.'], y: ['Shift of the curve', ''], D: ['Effective duration', ''], C: ['Effective convexity', ''] },
    symbols: [[T`V_{\text{callable}}`, 'V'], [T`V_{\text{straight}}`, 'V'], [T`V_{\text{call}}`, 'V'], [T`V_{\text{putable}}`, 'V'], [T`V_{\text{put}}`, 'V'], ['V_-', 'V'], ['V_+', 'V'], ['V_0', 'V'], [T`\Delta y`, 'y'], ['ED', 'D'], ['EC', 'C']],
    terms: [['Z-spread', 'Spread added to every spot rate, ignoring the option.'], ['Backward induction', 'Valuation from maturity back to today.'], ['modified duration', 'Sensitivity based on the bond’s own yield.'], ['swaptions', 'Options on interest rate swaps.'], ['sinking fund', 'Regular repayment of part of the issue.'], ['negative convexity', 'The price rises less than it falls.'], ['key rate durations', 'Sensitivity to one point of the curve.']],
  });
})();
