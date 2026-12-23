/* FRM Part II · Market Risk · Arbitrage Pricing With Term Structure Models
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const d = (r, o = 0) => 1 / (1 + (r + o) / 2);
  function box(rows, w = 640, h = 190) { return `<div style="overflow-x:auto"><svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:520px;display:block">${rows}</svg></div>`; }
  const nd = (x, y, a, b, hot) => `<rect x="${x - 52}" y="${y - 20}" width="104" height="40" rx="8" fill="var(--bg2, #14142b)" stroke="${hot ? C2 : C1}" stroke-width="${hot ? 3 : 1.6}"/><text x="${x}" y="${y - 3}" text-anchor="middle" font-size="12" fill="currentColor">${a}</text><text x="${x}" y="${y + 14}" text-anchor="middle" font-size="13" font-weight="700" fill="${hot ? C2 : C1}">${b}</text>`;
  const ln = (a, b, c, e) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${e}" stroke="${MUTED}" stroke-width="1.8"/>`;
  const R3 = [[0.04], [0.045, 0.035], [0.05, 0.04, 0.03]], Y3 = [[95], [48, 142], [24, 95, 166]], X3 = [70, 300, 530];
  const L3 = ln(70, 95, 300, 48) + ln(70, 95, 300, 142) + ln(300, 48, 530, 24) + ln(300, 48, 530, 95) + ln(300, 142, 530, 95) + ln(300, 142, 530, 166);
  function vizTree(root) {
    const f = frame(root, 'Calibrate the tree, then price', 'Six-month rate 4%, then 4.5% or 3.5%, then 5%, 4% or 3%. The market prices of the one and 1.5-year zeros determine q₁ and q₂.');
    const y1 = slider(f.ctr, { label: 'One-year spot rate', min: 0.0385, max: 0.0424, step: 0.0001, value: 0.0405, format: p2 }, upd);
    const y2 = slider(f.ctr, { label: '1.5-year spot rate', min: 0.0375, max: 0.0425, step: 0.0001, value: 0.0408, format: p2 }, upd);
    function upd() {
      const P1 = 100 / (1 + y1.value / 2) ** 2, P2 = 100 / (1 + y2.value / 2) ** 3, u = 100 * d(0.045), w = 100 * d(0.035), q1 = (w - P1 * 1.02) / (w - u), V = R3[2].map(r => 100 * d(r)), A = q1 * d(0.045) * d(0.04), B = (1 - q1) * d(0.035) * d(0.04), q2 = (A * V[1] + B * V[2] - P2) / (A * (V[1] - V[0]) + B * (V[2] - V[1])), v1 = [0, 1].map(j => (q2 * V[j] + (1 - q2) * V[j + 1]) * d(R3[1][j])), ok = q1 > 0 && q1 < 1 && q2 > 0 && q2 < 1;
      f.plot.innerHTML = box(L3 + nd(70, 95, '4.00%', n3(P2), true) + R3[1].map((r, j) => nd(300, Y3[1][j], p2(r), n3(v1[j]))).join('') + R3[2].map((r, j) => nd(530, Y3[2][j], p2(r), n3(V[j]))).join(''));
      f.out.innerHTML = `<span>q₁ = <b>${n3(q1)}</b></span><span>q₂ = <b>${n3(q2)}</b></span>${ok ? '' : '<span><b>Outside 0 to 1: this tree does not fit the market</b></span>'}`;
      explain(f.calc, [
        ['q₁ from the one-year zero:', T`\frac{q_1\cdot ${F(u, 3)} + (1-q_1)\cdot ${F(w, 3)}}{1.02} = ${F(P1, 3)} \Rightarrow q_1 = ${F(q1, 3)}`],
        ['q₂ from the 1.5-year zero in the same way. The values shown at the nodes are the prices of this zero.', null],
        ['Expected risk-neutral six-month rate in half a year:', T`${P(q1 * 0.045 + (1 - q1) * 0.035, 2)}\quad (4.00\%\ \text{with equal probabilities})`],
      ]);
    }
    upd();
  }

  function vizRep(root) {
    const f = frame(root, 'Replicating an option step by step', 'Call on the one-year zero (1,000), exercisable in half a year; rates as above, one-year rate 4.05%.');
    const K = slider(f.ctr, { label: 'Exercise price', min: 976, max: 984, step: 0.1, value: 980, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Price at which the option is offered', min: 0, max: 4, step: 0.05, value: 1.37, format: n2 }, upd);
    function upd() {
      const u = 1000 * d(0.045), w = 1000 * d(0.035), P = 1000 / 1.02025 ** 2, a = Math.max(u - K.value, 0), b = Math.max(w - K.value, 0), F1 = (b - a) / (w - u) * 1000, F5 = a - F1 / 1000 * u, V = F1 / 1000 * P + F5 / 1.02;
      f.plot.innerHTML = table(['', 'Today', 'Rate 4.5%', 'Rate 3.5%'], [['Option', '?', n3(a), n3(b)], [`${n1(F1)} principal of the one-year zero`, n3(F1 / 1000 * P), n3(F1 / 1000 * u), n3(F1 / 1000 * w)], [`−${n1(-F5)} principal of the six-month zero`, '−' + n3(-F5 / 1.02), '−' + n3(-F5), '−' + n3(-F5)], ['Portfolio', n3(V), n3(a), n3(b)]], [3]);
      f.out.innerHTML = `<span>Arbitrage price: <b>${n3(V)}</b></span><span>${Math.abs(m.value - V) < 0.026 ? 'The offer is fair' : m.value > V ? `Sell the option, buy the portfolio: <b>${n2(m.value - V)}</b> without risk` : `Buy the option, sell the portfolio: <b>${n2(V - m.value)}</b> without risk`}</span>`;
      explain(f.calc, [
        ['Two equations:', T`\begin{aligned} ${F(u / 1000, 5)}\,F_1 + F_{0.5} &= ${F(a, 3)}\\ ${F(w / 1000, 5)}\,F_1 + F_{0.5} &= ${F(b, 3)}\end{aligned}`],
        ['Solution:', T`F_1 = ${F(F1, 1)},\quad F_{0.5} = ${F(F5, 1)}`],
        ['An offer of 1.37 is what someone calculates with equal probabilities.', null],
      ]);
    }
    upd();
  }

  function vizCall(root) {
    const f = frame(root, 'Callable and putable bond on the tree', '1.5 years, semiannual coupon, q₁ = 0.601, q₂ = 0.55. The option may be exercised at 100 in half a year and in a year (values after the coupon).');
    let k = 'callable'; ['callable', 'putable'].forEach(n => button(f, n[0].toUpperCase() + n.slice(1), () => { k = n; upd(); }));
    const c = slider(f.ctr, { label: 'Coupon a year', min: 0.02, max: 0.07, step: 0.001, value: 0.042, format: p1 }, upd);
    const o = slider(f.ctr, { label: 'Spread added to all rates (OAS, bp)', min: -100, max: 200, step: 1, value: 0, format: n0 }, upd);
    function upd() {
      const q = [0.601, 0.55], C = 50 * c.value, s = o.value / 1e4, ap = v => k === 'callable' ? Math.min(v, 100) : Math.max(v, 100), go = opt => { const V2 = R3[2].map(r => { const v = (100 + C) * d(r, s); return opt ? ap(v) : v; }), V1 = [0, 1].map(j => { const v = (q[1] * V2[j] + (1 - q[1]) * V2[j + 1] + C) * d(R3[1][j], s); return opt ? ap(v) : v; }); return [[(q[0] * V1[0] + (1 - q[0]) * V1[1] + C) * d(0.04, s)], V1, V2]; }, A = go(false), B = go(true), ex = (i, j) => Math.abs(B[i][j] - 100) < 1e-9 && i > 0;
      f.plot.innerHTML = box(L3 + B.map((v, i) => v.map((x, j) => nd(X3[i], Y3[i][j], `${p2(R3[i][j])}: ${n2(A[i][j])}`, n2(x), ex(i, j))).join('')).join(''));
      f.out.innerHTML = `<span>Without option: <b>${n3(A[0][0])}</b></span><span>${k}: <b>${n3(B[0][0])}</b></span><span>Value of the option: <b>${n3(Math.abs(A[0][0] - B[0][0]))}</b></span>`;
      explain(f.calc, [
        ['Each node: expected value plus coupon, discounted at the node’s own rate:', T`\frac{0.55\cdot ${F(B[2][0], 3)} + 0.45\cdot ${F(B[2][1], 3)} + ${F(C, 2)}}{1 + ${F(0.045 + s, 4)}/2} = ${F((q[1] * B[2][0] + (1 - q[1]) * B[2][1] + C) * d(0.045, s), 3)}`],
        [k === 'callable' ? 'Then take the smaller of value and 100: the issuer decides. Upper number: value without option; framed nodes: exercise.' : 'Then take the larger of value and 100: the investor decides.', null],
        ['With a spread one can look for the OAS: change it until the price equals the market price.', null],
      ]);
    }
    upd();
  }

  function vizOas(root) {
    const f = frame(root, 'OAS depends on the volatility assumed', 'Callable bond with 5% coupon and 5 years to maturity, callable at 100 each half year from year 1; tree with equal probabilities around a flat 4.5%.');
    const s = slider(f.ctr, { label: 'Volatility a year (bp)', min: 20, max: 200, step: 10, value: 90, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Market price', min: 96, max: 102, step: 0.1, value: 99.5, format: n1 }, upd);
    const pr = (o, v, call) => { const u = v * Math.SQRT1_2; let V = Array(11).fill(100); for (let i = 9; i >= 0; i--) { V = Array.from({ length: i + 1 }, (_, j) => { const r = Math.max(0, 0.045 + (i - 2 * j) * u + v * v * i * i * 0.125); return ((V[j] + V[j + 1]) / 2 + 2.5) * d(r, o); }); if (call && i >= 2) V = V.map(x => Math.min(x, 100)); } return V[0]; };
    const oas = v => { let a = -0.05, b = 0.08; for (let i = 0; i < 45; i++) { const x = (a + b) / 2; if (pr(x, v, true) > m.value) a = x; else b = x; } return (a + b) / 2; };
    function upd() {
      const X = linspace(0.002, 0.02, 24), D = X.map(v => [v * 1e4, oas(v) * 1e4]), v = s.value / 1e4, O = oas(v) * 1e4, z = (() => { let a = -0.05, b = 0.08; for (let i = 0; i < 45; i++) { const x = (a + b) / 2; if (pr(x, v, false) > m.value) a = x; else b = x; } return (a + b) / 2 * 1e4; })(), all = D.map(q => q[1]);
      draw(f.plot, { height: 190, x: { domain: [20, 200], label: 'Volatility assumed (bp)', format: n0 }, y: { domain: [Math.min(0, ...all) - 5, Math.max(...all, z) + 10], label: 'OAS (bp)', format: n0 }, series: [{ type: 'hline', value: z, color: MUTED }, { type: 'line', data: D, color: C1, width: 3 }, { type: 'points', data: [[s.value, O]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>OAS: <b>${(O < 0 ? '−' : '') + n0(Math.abs(O))} bp</b></span><span>Spread if the call right is ignored: <b>${n0(z)} bp</b></span><span>Model price without spread: <b>${n2(pr(0, v, true))}</b></span>`;
      explain(f.calc, [
        ['The higher the volatility assumed, the more the call right is worth and the less spread is left for the buyer. Two analysts with different volatility see one as cheap, the other as dear.', null],
        ['OAS may contain compensation for credit risk and liquidity, and any error of the model.', null],
      ]);
    }
    upd();
  }

  function vizEq(root) {
    const f = frame(root, 'Why Black–Scholes does not fit bonds', 'Standard deviation of the price at a future date: share against zero-coupon bond.');
    const mt = slider(f.ctr, { label: 'Maturity of the bond (years)', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Rate volatility (bp)', min: 40, max: 200, step: 10, value: 100, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Share volatility', min: 0.02, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const M = mt.value, X = linspace(0, M, 80), g = t => (M - t) * s.value / 1e4 * Math.sqrt(t), h = t => e.value * Math.sqrt(t), top = Math.max(...X.map(g), h(M)), tm = M / 3;
      draw(f.plot, { height: 200, x: { domain: [0, M], label: 'Years from today', format: n0 }, y: { domain: [0, top * 1.1], label: 'Standard deviation of the price', format: p0 }, legend: [{ label: 'share', color: MUTED }, { label: 'zero-coupon bond', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, h(t)]), color: MUTED, width: 2 }, { type: 'line', data: X.map(t => [t, g(t)]), color: C1, width: 3 }, { type: 'vline', value: tm, color: C2 }] });
      f.out.innerHTML = `<span>Greatest uncertainty about the bond price after <b>${n1(tm)} years</b>: ±${p1(g(tm))}</span><span>At maturity: <b>0</b></span>`;
      explain(f.calc, [
        ['Uncertainty of the rate grows with the root of time, remaining duration decreases:', T`(${F(M, 0)} - t)\cdot ${F(s.value / 1e4, 4)}\cdot\sqrt t`],
        ['For an option with one year to expiry on a 30-year bond the difference is small: here Black–Scholes is an acceptable approximation.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/arbtrees', level: 'F2',
    kicker: 'FRM Part II · Market Risk · New reading',
    title: 'Arbitrage Pricing With Term Structure Models',
    lead: 'How does one price an interest rate option without knowing where rates will go? One need not know. It is sufficient to assemble its payments from bonds with market prices. This newer version of the chapter carries the idea through to the end: calibrating a tree over two steps, a callable bond, the OAS, and why shares and bonds need different models.',
    tex: T`V = \frac{\htmlClass{c-beta}{q}\,V_{up} + (1-\htmlClass{c-beta}{q})\,V_{down} + c}{1 + \frac{r + \htmlClass{c-prem}{OAS}}{2}}`,
    legend: [['c-beta', 'probability read from market prices'], ['c-prem', 'spread that makes model and market agree']],
    story: [
      ['a4-tree', '<path d="M14 32 L44 20 L76 10 M14 32 L44 46 L76 56 M44 20 L76 33 L44 46" stroke="currentColor" stroke-width="4" fill="none"/><circle cx="98" cy="20" r="9" fill="var(--hero-accent)"/><path d="M98 34 V54 M90 46 L98 54 L106 46" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'Rate tree', 'Fit it to the market'],
      ['a4-rep', '<rect x="12" y="16" width="36" height="32" fill="var(--hero-accent)"/><path d="M56 26 H70 M56 38 H70" stroke="currentColor" stroke-width="5"/><rect x="78" y="10" width="28" height="20" fill="currentColor"/><rect x="78" y="34" width="28" height="20" fill="none" stroke="currentColor" stroke-width="4"/>', 'Replication', 'Same payments, same price'],
      ['a4-rn', '<path d="M60 8 V54 M36 54 H84" stroke="currentColor" stroke-width="4"/><path d="M24 26 L96 16" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="34" r="9" fill="var(--hero-accent)"/><circle cx="96" cy="23" r="6" fill="currentColor"/>', 'Risk-neutral probabilities', 'Weights, not opinions'],
      ['a4-eq', '<path d="M10 54 C40 40 70 26 110 12" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 54 C34 18 60 14 110 54" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Fixed income versus equity', 'Bonds end at par'],
    ],
    secs: [
      ['a4-theory', '0. Theory', 'Prices from prices', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Arbitrage</b><p>Profit without risk and without capital.</p></div>
<div><b>Calibration</b><p>Choosing the free numbers of the model so that known prices are reproduced.</p></div>
<div><b>State</b><p>Node of the tree with its rate.</p></div>
<div><b>Backward induction</b><p>Valuing from the end to today.</p></div>
<div><b>Callable, putable</b><p>Early repayment at the issuer’s or the investor’s choice.</p></div>
<div><b>Negative convexity</b><p>Price rises less when rates fall than it falls when they rise.</p></div>
<div><b>OAS</b><p>Additional yield after deducting the option value.</p></div>
<div><b>Pull to par</b><p>A bond price approaches its principal at maturity.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>William Sharpe suggested the binomial tree to teach options without higher mathematics; Cox, Ross and Rubinstein published it in 1979. OAS arose in the 1980s among mortgage bond traders who wanted to compare securities with very different repayment rights. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: q is a rescaled price</h3>
<p>From the market price of a bond one calculates the weight of the two states at which the price is right. These weights then hold for all other securities on the same tree. They are not opinions about rates, but another way of writing bond prices.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Only the states of the tree occur.</b> With two states, two bonds suffice for a perfect hedge. In reality something is always left.</p>
<p><b>2. The issuer exercises rationally.</b> Companies often call late, homeowners even more so.</p>
<p><b>3. Volatility is chosen correctly.</b> It does not follow from bond prices but from option prices or judgement.</p>
</div>
<p>First introduction with a step: <a href="#/frm2mr/termscience">Science of term structure models</a>.</p>`],
      ['a4-tree', '1. Rate tree', 'Fit it to the market', T`
<viz vizTree>`],
      ['a4-rep', '2. Replication', 'Same payments, same price', T`
<viz vizRep>`],
      ['a4-rn', '3. Risk-neutral probabilities', 'Weights, not opinions', T`
<h3>Rules for working backwards</h3>
<ol><li>Enter values at the end.</li><li>At each node: weighted average with q plus coupon, discounted at the <b>node’s own</b> rate.</li><li>Callable: smaller of value and call price; putable: larger of value and put price.</li><li>Payments due at the node are added.</li></ol>
<viz vizCall>
<viz vizOas>`],
      ['a4-eq', '4. Fixed income versus equity', 'Bonds end at par', T`
<table class="t"><thead><tr><th></th><th>Share</th><th>Bond</th></tr></thead><tbody>
<tr><td>Uncertainty of the price</td><td>grows with time</td><td>grows, then returns to zero</td></tr>
<tr><td>Upper limit</td><td>none</td><td>sum of payments (without negative rates)</td></tr>
<tr><td>Discount rate</td><td>may be taken as constant</td><td>is itself the risk</td></tr>
<tr><td>Related securities</td><td>one share, one tree</td><td>whole curve must fit</td></tr>
</tbody></table>
<viz vizEq>
<p>CFA view of callable bonds: <a href="#/cfa2fi/embedded">Embedded options</a>. Share trees: <a href="#/frm1vrm/binomial">Binomial trees</a>.</p>`],
      ['a4-prac', 'In practice', 'Buying a callable agency bond', T`
<ol class="steps">
<li><b>Obtain the offer</b><span class="who">portfolio manager</span><p>5 years, coupon 5%, callable after one year, 99.5.</p></li>
<li><b>Calibrate the curve</b><span class="who">quant</span><p>Government curve; tree with monthly steps.</p></li>
<li><b>Take volatility from swaptions</b><span class="who">quant</span><p>90 bp.</p></li>
<li><b>Calculate the OAS</b><span class="who">system</span><p>About 35 bp.</p></li>
<li><b>Vary volatility</b><span class="who">quant</span><p>120 bp: considerably less spread remains.</p></li>
<li><b>Calculate effective duration</b><span class="who">system</span><p>2.4 years, negative convexity.</p></li>
<li><b>Compare</b><span class="who">portfolio manager</span><p>Bullet bond of the same issuer: 20 bp.</p></li>
<li><b>Buy and hedge</b><span class="who">trader</span><p>Sell futures, buy a small amount of receiver swaptions.</p></li>
</ol>`],
    ],
    viz: { vizTree, vizRep, vizCall, vizOas, vizEq },
    qa: [
      ['How is a rate tree calibrated to market prices?', 'The rates at the nodes are given. The probability of the first step is chosen so that the discounted expected value of the one-year zero equals its market price. With this value one determines the probability of the second step from the 1.5-year zero, and so on. If a probability lies outside 0 and 1, the rates of the tree are not compatible with the market.', ['first step from one-year zero', 'then next maturity', 'outside 0 to 1: arbitrage']],
      ['Why are true probabilities not needed for pricing?', 'A portfolio of two bonds gives the same payment as the option in each state. Its price is known from the market, so the option must have the same price, regardless of which state is more likely. Opinions about probabilities are already contained in the prices of the bonds.', ['same payment in each state', 'known price', 'contained in bond prices']],
      ['How is a callable bond valued on a tree?', 'One starts at maturity and works backwards: at each node, the weighted average of the next values plus the coupon is discounted at the node’s rate. If the bond may be called there, the smaller of this value and the call price is taken. The difference from the non-callable bond is the value of the option sold to the issuer.', ['backwards', 'minimum with call price', 'difference = option']],
      ['Interpret OAS and name its limits.', 'OAS is the constant addition to all rates of the tree at which the model price equals the market price. It shows the yield above the curve after deducting the option’s value. It depends on the model and volatility: higher volatility lowers the OAS of a callable bond. It may also include compensation for credit and liquidity risk or simply model error.', ['constant spread', 'after the option', 'depends on volatility']],
      ['Why does one need other models for bonds than for shares?', 'The price of a bond approaches par, therefore its volatility decreases and is not constant. Its price has an upper limit if rates are not negative. The short rate may not be constant if it is the source of risk. And all bonds of a curve must be priced consistently. Black–Scholes–Merton is only acceptable if the option expires long before the bond.', ['pull to par', 'random rate', 'whole curve']],
    ],
    probs: [
      ['Calibration (3 points)', 'Six-month rate 4%, one-year rate 4.05%. In half a year 4.5% or 3.5%. q? Expected rate?', [
        ['Market price', T`$$100/1.02025^2 = 96.070$$`],
        ['q', T`$$\frac{98.280 - 96.070\cdot 1.02}{98.280 - 97.800} = 0.601$$`],
        ['Expected', T`$$0.601\cdot 4.5 + 0.399\cdot 3.5 = 4.10\%$$`]]],
      ['Option (3 points)', 'Call on the one-year zero (1,000), K = 980, in half a year. Payoffs? Price? Quantities?', [
        ['Payoffs', T`$$0;\quad 982.80 - 980 = 2.80$$`],
        ['Price', T`$$0.399\cdot 2.80/1.02 = 1.095$$`],
        ['One-year zero', T`$$2.80/4.805 = 58.3\%\ \text{of } 1{,}000:\ 582.8$$`]]],
      ['1.5-year zero (3 points)', 'Third step 5%, 4%, 3%; q₂ = 0.55. Price?', [
        ['After one year', T`$$97.561;\ 98.039;\ 98.522$$`],
        ['After half a year', T`$$95.625;\ 96.567$$`],
        ['Today', T`$$\frac{0.601\cdot 95.625 + 0.399\cdot 96.567}{1.02} = 94.118$$`]]],
      ['Callable (4 points)', 'Coupon 4.2% (2.1 semiannually), 1.5 years, callable at 100 in half a year and in a year. The non-callable bond is worth 100.171. Value?', [
        ['After one year', T`$$99.610;\ 100;\ 100$$`],
        ['After half a year', T`$$99.643;\ \min(100.344;\ 100) = 100$$`],
        ['Today', T`$$\frac{0.601\cdot 99.643 + 0.399\cdot 100 + 2.1}{1.02} = 99.888$$`],
        ['Option', T`$$0.283$$`]]],
      ['Faulty tree (2 points)', 'One-year zero 95.90, six-month rate 4%, nodes 4.5% and 3.5%. q? Conclusion?', [
        ['q', T`$$\frac{98.280 - 97.818}{0.480} = 0.96$$`],
        ['Conclusion', 'Still permitted, but with 95.85 it would be 1.07: then even in the better state the bond would not be worth its price, and the tree would need other rates.']]],
    ],
    vignette: '<p><b>Case.</b> Two analysts value the same callable bond, market price 99.5. Ito assumes a volatility of 70 bp and gets an OAS of 45 bp; Schwartz assumes 130 bp and gets 12 bp. The spread without considering the call right would be 60 bp. The bond is offered to a fund that expects falling rates and wants to profit from rising prices.</p>',
    mcq: [
      ['Case: the difference between the two OAS arises because:', ['with higher volatility the option of the issuer is worth more', 'Schwartz made an arithmetic error', 'the market price differs', 'OAS does not depend on volatility'], 0, 'More of the 60 bp is then compensation for the call right.'],
      ['Case: according to Ito, compensation for the call right is:', ['15 bp', '45 bp', '60 bp', '105 bp'], 0, '60 − 45. According to Schwartz it is 48 bp.'],
      ['Case: the bond is little suited to the fund since:', ['the price rises only slightly above the call price when rates fall', 'its coupon falls', 'OAS is positive', 'the price falls when rates fall'], 0, 'This is negative convexity: the issuer calls when it is advantageous.'],
      ['Case: a positive OAS of 12 bp according to Schwartz means:', ['slightly cheap, if model and volatility are right and there is no other risk', 'free profit', 'overpriced', 'the bond will be called'], 0, 'The spread may just as well be compensation for credit or liquidity risk.'],
      ['Risk-neutral probabilities are determined from:', ['market prices of bonds', 'forecasts of economists', 'historical frequencies', 'the volatility of shares'], 0, 'They are the weights at which the tree reproduces these prices.'],
      ['On a tree, one discounts at:', ['the rate of the respective node', 'the average rate', 'today’s rate everywhere', 'the coupon'], 0, 'This is what distinguishes rate trees from share trees with a constant rate.'],
      ['For a putable bond, at an exercise date one takes:', ['the larger of value and put price', 'the smaller', 'the average', 'always the put price'], 0, 'The investor returns the bond if it is worth less than the put price.'],
      ['Callable bond = non-callable bond:', ['minus call option', 'plus call option', 'minus put option', 'plus put option'], 0, 'The investor has sold the issuer the right to repay early.'],
      ['The uncertainty of the price of a ten-year zero is highest:', ['at an intermediate date', 'at maturity', 'today', 'always the same'], 0, 'Rate uncertainty grows, but the remaining maturity decreases; at the end the price is certain.'],
      ['Black–Scholes–Merton can be used as an approximation for:', ['an option with 3 months on a 30-year bond', 'an option with 4.5 years on a 5-year bond', 'a caplet over ten years without adjustment', 'callable bonds'], 0, 'The bond’s volatility changes little within three months.'],
      ['The node values are 99 (up) and 101 (down), q = 0.6, coupon 2, rate 5% (semiannual). Value:', ['99.32', '97.37', '99.80', '101.80'], 0, '(0.6 · 99 + 0.4 · 101 + 2) / 1.025 = 101.8 / 1.025.'],
      ['The option is offered for less than the replicating portfolio costs. One:', ['buys the option and sells the portfolio', 'sells the option and buys the portfolio', 'does nothing', 'buys both'], 0, 'Payments cancel each other in both states; the price difference remains as profit.'],
    ],
    sum: {
      formulas: [['q', T`$\tfrac{V_{down}-P(1+r/2)}{V_{down}-V_{up}}$`, 'from the bond price'], ['callable', T`$\min(V,\text{call price})$`, 'issuer'], ['putable', T`$\max(V,\text{put price})$`, 'investor'], ['OAS', T`$r+OAS$ at each node`, 'price = market']],
      mistakes: [['q = forecast.', 'Rescaled price.'], ['Coupon forgotten in working backwards.', 'Add before discounting.'], ['OAS = pure profit.', 'Credit, liquidity, model error.'], ['Compare OAS with different volatilities.', 'Same assumptions.']],
      terms: [['agency bond', 'bond of a state-sponsored institution'], ['receiver swaption', 'right to receive fixed'], ['bullet', 'without early repayment'], ['effective duration', 'sensitivity taking options into account'], ['caplet', 'option on one interest period']],
      goals: [['Calibration of the tree', '<a href="#a4-tree">Part 1</a>, T1, P1, P3, P5'], ['Replication', '<a href="#a4-rep">Part 2</a>, T2, P2'], ['Risk-neutral valuation, OAS', '<a href="#a4-rn">Part 3</a>, T3, T4, P4'], ['Bonds versus shares', '<a href="#a4-eq">Part 4</a>, T5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2mr/reghedge4">Regression Hedging and PCA</a>. Next: <a href="#/frm2mr/shape">Expectations, Risk Premium, Convexity and the Shape of the Curve</a>.',
    },
    defs: { V: ['Value at the node', ''], Vu: ['Value if the rate rises', ''], Vd: ['Value if the rate falls', ''], q: ['Risk-neutral probability of a rise', ''], q1: ['Probability of the first step', ''], q2: ['Probability of the second step', ''], c: ['Coupon at the next date', ''], r: ['Six-month rate of the node', ''], O: ['Option-adjusted spread', ''], F1: ['Principal of the one-year zero', ''], F5: ['Principal of the six-month zero', 'Negative = borrowed.'] },
    symbols: [['V', 'V'], ['V_{up}', 'Vu'], ['V_{down}', 'Vd'], ['q', 'q'], ['q_1', 'q1'], ['q_2', 'q2'], ['c', 'c'], ['r', 'r'], ['OAS', 'O'], ['F_1', 'F1'], ['F_{0.5}', 'F5']],
    terms: [['zeros', 'Bonds without coupons.'], ['swaptions', 'Options on swaps.'], ['duration', 'Price sensitivity in percent per percentage point.']],
  });
})();
