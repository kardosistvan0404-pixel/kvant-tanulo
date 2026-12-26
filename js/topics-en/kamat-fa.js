/* English version of js/topics/kamat-fa.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p1 = pct(1), p2 = pct(2), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';
  const n6 = v => num(6)(v);

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  // ---------- a fa ----------
  const FWD = [4.5, 4.7, 4.8, 4.6, 4.5, 4.2, 4.3, 4.6, 4.5, 4.6, 4.3, 4.5, 4.7, 4.6, 4.6].map(v => v / 100);
  const PV = { k: 0.004, th: 0.09, s: 0.01, r: 0.045 }, PC = { a: 0.004, b: 0.09, s: 0.0475, r: 0.045 }, K0 = 0.043;
  function buildTree(model, p, o = {}) {
    const dt = 0.5, N = 15, K = o.K ?? K0, Ta = 4, Tb = 10, fwd = FWD, S3 = Math.sqrt(3);
    let V, mean, toR, cA = 0; const c0 = [];
    if (model === 'vas') {
      const em = Math.exp(-p.th * dt), cd = p.k / p.th * (1 - em); V = Math.sqrt(p.s * p.s / (2 * p.th) * (1 - em * em));
      mean = x => x * em + cd; toR = x => x; c0.push(p.r); for (let i = 0; i < N; i++) c0.push(mean(c0[i]));
    } else {
      V = p.s / 2 * Math.sqrt(dt); cA = p.a / 2 - p.s * p.s / 8;
      mean = x => x + (cA / x - p.b / 2 * x) * dt; toR = x => x * x; c0.push(Math.sqrt(p.r)); for (let i = 0; i < N; i++) c0.push(mean(c0[i]));
    }
    const dx = S3 * V, X = (i, j) => c0[i] + j * dx, lv = [[0]], br = [];
    for (let i = 0; i < N; i++) {
      const b = {}, nx = new Set();
      for (const j of lv[i]) {
        const x = X(i, j), m = mean(x), k = model === 'vas' ? j : Math.round((m - c0[i + 1]) / dx), e = m - X(i + 1, k);
        const pu = 1 / 6 + e * e / (6 * V * V) + e / (2 * S3 * V), pd = 1 / 6 + e * e / (6 * V * V) - e / (2 * S3 * V);
        b[j] = { k, pu, pm: 1 - pu - pd, pd, e, m }; nx.add(k - 1); nx.add(k); nx.add(k + 1);
      }
      br.push(b); lv.push([...nx].sort((a, c) => a - c));
    }
    const P = [1]; let cs = 0; for (let i = 0; i < N; i++) { cs += fwd[i] * dt; P.push(Math.exp(-cs)); }
    const Q = [{ 0: 1 }], R = [], phi = [], sums = [];
    for (let i = 0; i < N; i++) {
      let s = 0; for (const j of lv[i]) s += Q[i][j] * Math.exp(-dt * toR(X(i, j)));
      const ph = (Math.log(s) - Math.log(P[i + 1])) / dt; phi.push(ph); sums.push(s);
      const ri = {}; for (const j of lv[i]) ri[j] = toR(X(i, j)) + ph; R.push(ri);
      const q = {}; for (const j of lv[i + 1]) q[j] = 0;
      for (const j of lv[i]) { const { k, pu, pm, pd } = br[i][j], d = Q[i][j] * Math.exp(-dt * ri[j]); q[k + 1] += pu * d; q[k] += pm * d; q[k - 1] += pd * d; }
      Q.push(q);
    }
    const ri = {}; for (const j of lv[N]) ri[j] = toR(X(N, j)) + phi[N - 1]; R.push(ri);
    const disc = (i, j, v) => { const { k, pu, pm, pd } = br[i][j]; return Math.exp(-dt * R[i][j]) * (pu * v[k + 1] + pm * v[k] + pd * v[k - 1]); };
    const Z = {};
    for (let m = 2; m < N; m += 2) { Z[m] = []; let v = {}; for (const j of lv[m]) v[j] = 1; Z[m][m] = v; for (let i = m - 1; i >= 0; i--) { const nv = {}; for (const j of lv[i]) nv[j] = disc(i, j, v); Z[m][i] = nv; v = nv; } }
    const last = N - 1;
    const swap = (i, j) => { let v = 1 - Z[last][i][j]; for (let m = last; m > i + 1; m -= 2) v -= K * Z[m][i][j]; return v; };
    const annuity = (i, j) => { let a = 0; for (let m = last; m > i + 1; m -= 2) a += Z[m][i][j]; return a; };
    const exs = []; for (let i = Ta; i <= Tb; i += 2) exs.push(i);
    const back = list => { const T0 = Math.max(...list), out = [], cont = [], exer = []; let v = {}; out[T0] = {}; exer[T0] = {};
      for (const j of lv[T0]) { const s = swap(T0, j); v[j] = Math.max(s, 0); out[T0][j] = v[j]; exer[T0][j] = s > 0; }
      for (let i = T0 - 1; i >= 0; i--) { const nv = {}, cv = {}, ev = {}; for (const j of lv[i]) { const c = disc(i, j, v); cv[j] = c; if (list.includes(i)) { const s = swap(i, j); ev[j] = s > c && s > 0; nv[j] = Math.max(c, s); } else nv[j] = c; } out[i] = nv; cont[i] = cv; exer[i] = ev; v = nv; }
      return { out, cont, exer }; };
    const berm = back(exs), eur = back([Ta]);
    let minp = 1; br.forEach(b => Object.values(b).forEach(q => { minp = Math.min(minp, q.pu, q.pm, q.pd); }));
    return { model, p, dt, N, K, Ta, Tb, V, dx, c0, X, toR, mean, cA, lv, br, P, Q, R, phi, sums, Z, swap, annuity, exs, berm, eur, price: berm.out[0][0], euro: eur.out[0][0], minp };
  }
  const TV = buildTree('vas', PV), TC = buildTree('cir', PC);

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    berm: { w: 920, h: 290, aria: 'The parties of a Bermudan payer swaption',
      nodes: { B: party(150, 75, 'Buyer of the option', 'e.g. a company with a floating-rate loan', 'cp', 240), S: party(720, 75, 'Seller of the option', 'interest rate derivatives desk of a bank', 'me', 240), M: party(720, 230, 'Swap market', 'hedge: swaps, swaptions', 'mkt', 220) },
      edges: [{ from: 'B', to: 'S', label: `premium today: ${n2(TV.price * 100)} (per 100)`, color: 'c2', lane: -1 }, { from: 'S', to: 'B', label: 'right: to enter yearly in years 2–5', color: 'c3', lane: -1 },
        { from: 'S', to: 'M', label: 'delta and vega hedge', color: 'muted', dash: '4 4' }],
      caption: `The product of the homework: a Bermudan payer swaption. The buyer pays a premium today; in return, at the end of year 2, 3, 4 and 5 (on any one of these occasions) the buyer can enter into an interest rate swap lasting until year 7, paying 4.3% fixed interest per year and receiving floating interest. It is worth exercising if interest rates have risen by then. With István's parameters the price of the Vasicek tree for a notional of 100 is ${n4(TV.price * 100)}, that of the CIR tree ${n4(TC.price * 100)}.` },
    bermcf: { type: 'cf', n: 14, w: 900, rowH: 110, left: 210, right: 60, ticks: ['0', '', '1', '', '2', '', '3', '', '4', '', '5', '', '6', '', '7'],
      rows: [{ name: 'Option', sub: 'premium, exercise dates', flows: [{ t: 0, v: -3, text: 'premium', color: 'c2' }, { t: 4, v: 1.2, text: '2 years', color: 'c4' }, { t: 6, v: 1.2, text: '3 years', color: 'c4' }, { t: 8, v: 1.2, text: '4 years', color: 'c4' }, { t: 10, v: 1.2, text: '5 years', color: 'c4' }] },
        { name: 'Swap if exercised at year 3', sub: 'pays fixed, receives floating', flows: [8, 10, 12, 14].map(t => ({ t, v: -4.3, text: t === 8 ? '−4.3' : '', color: 'c2' })).concat([7, 8, 9, 10, 11, 12, 13, 14].map(t => ({ t, v: 2.3, text: t === 7 ? 'floating' : '', color: 'c3', dx: 6 }))) }],
      caption: 'On top the premium and the four exercise dates (orange). Below one possible outcome: the buyer exercises at the end of year 3, from then until year 7 pays 4.3 per year, and receives the floating interest every half year (in the tree we step every half year, and the payments of the floating leg are semi-annual). At exercise the swap is worth 1 − P(t, 7) − K·Σ P(t, T_k); exercising is right if this is positive and more than the value of waiting.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Interest Rate Models · Chapter 5</p>
  <h1>The trinomial interest rate tree and the Bermudan swaption</h1>
  <p class="hero-lead">The Bermudan swaption has no closed pricing formula, because on every exercise date a decision has to be made: exercise now, or wait. The decision needs the full distribution of future interest rates, and the simplest tool for this is a recombining trinomial tree. The chapter goes through the method of the homework step by step: building the tree, the probabilities, fitting today's curve with Arrow–Debreu prices, bond and swap prices in the tree, and finally the backward induction. Every number can be checked with István's parameters.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{p_{u,d} = \frac{1}{6} + \frac{e^2}{6V^2} \pm \frac{e}{2\sqrt{3}V}, \quad p_m = \frac{2}{3} - \frac{e^2}{3V^2}} \qquad \htmlClass{c-prem}{V_{i,j} = \max\Big(\mathrm{IRS}_{i,j},\; e^{-r_{i,j}\Delta t}\sum p\,V_{i+1}\Big)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>branching probabilities (moment matching)</span><span><i class="c-prem-bg"></i>backward induction on the exercise dates</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-epites"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 32 L40 16 M10 32 L40 32 M10 32 L40 48 M40 16 L70 6 M40 16 L70 22 M40 32 L70 22 M40 32 L70 42 M40 48 L70 42 M40 48 L70 58" stroke="var(--hero-accent)" stroke-width="2" fill="none"/></svg><b>1. Building the tree</b><span>step size, probabilities</span></a></li>
    <li><a href="#c-illesztes"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L30 40 L30 30 L52 30 L52 36 L74 36 L74 26 L96 26 L96 32 L112 32" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. Fitting</b><span>Arrow–Debreu prices, φ</span></a></li>
    <li><a href="#c-arazas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M110 32 L80 16 M110 32 L80 48 M80 16 L50 32 M80 48 L50 32 M50 32 L14 32" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Backward induction</b><span>exercise or wait</span></a></li>
    <li><a href="#c-erzekeny"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 C 40 50, 70 30, 112 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 54 C 40 52, 70 40, 112 26" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>4. Sensitivity</b><span>effect of σ, θ, K</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-termek">The product</a><a href="#c-epites">Building the tree</a><a href="#c-illesztes">Fitting</a><a href="#c-arazas">Pricing</a><a href="#c-erzekeny">Sensitivity</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The models: <a href="#/kamat/vasicek">Vasicek (Chapter 2)</a>, <a href="#/kamat/cir">CIR (Chapter 3)</a>; the theory of optimal stopping: <a href="#/pfm/amerikai">Mathematics of Financial Processes I, Chapter 3</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Trinomial tree</b><i>up, middle, down</i><p>A discrete-time approximation: three branches start from every node (up, middle, down). With three branches the first two moments of a diffusion can be matched in such a way that the probabilities remain positive and the branches stay on a grid.</p></div>
  <div><b>Recombining tree</b><i>branches meet again</i><p>“Up, then down” leads to the same node as “down, then up”. So after N steps there are only 2N + 1 nodes on a level, not $3^N$; without this the tree would be unmanageably large.</p></div>
  <div><b>Node (i, j)</b><i>time and state</i><p>The j-th state of the i-th time step ($t_i = i\Delta t$). The value of the state variable is $x_{i,j} = c_i + j\Delta x$, where $c_i$ is the middle node and $\Delta x$ the step size.</p></div>
  <div><b>Conditional standard deviation, V</b><i>over one step</i><p>The standard deviation of the state variable over one step. For Vasicek $V = \sqrt{\frac{\sigma^2}{2\theta}(1 - e^{-2\theta\Delta t})}$, in the CIR tree built on √r $V = \frac{\sigma}{2}\sqrt{\Delta t}$.</p></div>
  <div><b>Arrow–Debreu price</b><i>state price</i><p>$Q_{i,j}$: today's price of the security that pays 1 if in the i-th step the tree is in node j, and 0 elsewhere. Their sum on a level is the price of the zero-coupon bond maturing at $t_i$.</p></div>
  <div><b>Forward induction</b><i>from the root outwards</i><p>The Arrow–Debreu prices can be calculated step by step from the root of the tree outwards: with this the shift comes from a single equation on every level. The idea of Jamshidian (1991); the template of the homework works in this way too.</p></div>
  <div><b>Backward induction</b><i>rolling back the tree</i><p>The value of a derivative product from the maturity backwards: in every node the discounted expected value of the values of the next level. On exercise dates we compare this with the value of immediate exercise.</p></div>
  <div><b>Payer swaption</b><i>payer swaption</i><p>The right to enter into an interest rate swap paying a fixed rate K agreed in advance and receiving floating. It is worth a lot if interest rates rise. Its counterpart is the receiver swaption (receives fixed).</p></div>
  <div><b>Bermudan option</b><i>between European and American</i><p>It can be exercised (once) on several dates fixed in advance. It is between the European (one day) and the American (any time) option; Bermuda too is “halfway” between Europe and America.</p></div>
  <div><b>Exercise boundary</b><i>critical interest rate</i><p>The level of the interest rate above which on an exercise date it is better to exercise immediately than to wait. In the tree it is the edge of the set of exercising nodes; the boundary changes with time.</p></div>
</div>

<h3>A little history</h3>
<p>Fischer Black, Emanuel Derman and William Toy (Goldman Sachs, 1990) gave the first widely used binomial interest rate tree fitted to the market yield curve. In 1991 Farshid Jamshidian showed that going forward with Arrow–Debreu prices the fitting is a single equation on every level. In 1994 John Hull and Alan White published the trinomial construction still used today: the step size is $\sqrt{3}V$, the middle branch points to (the neighbourhood of) the conditional expected value, and at the edge of the tree the branching is modified so that the probabilities remain positive. Bermudan swaptions became important because of callable bonds: an issuer that can call its 10-year bond every year after 2 years in essence holds a Bermudan receiver swaption.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Two moments, three branches</strong><p>The probabilities are chosen so that in one step the expected value and the variance are exactly those of the model. The third condition is that their sum is 1. Three equations, three unknowns.</p></div>
  <div class="tile t2"><strong>Forward: fitting, backward: pricing</strong><p>Going forward with the Arrow–Debreu prices we calculate in every step a shift φ so that the tree reproduces today's curve. After that we price the product from the maturity backwards.</p></div>
  <div class="tile t3"><strong>Exercise = optimal stopping</strong><p>On every exercise date we choose the larger: the value of the immediate swap or the value of waiting. So the Bermudan price is at least as large as that of any of the European swaptions.</p></div>
</div>

<details class="derive"><summary>Derivation: the probabilities from moment matching</summary>
<p><b>1. Conditions.</b> From node (i, j) we step to the nodes $k + 1$, $k$, $k - 1$ ($k = j$ in the Vasicek tree). Let $e = M_{i,j} - x_{i+1,k}$ be the deviation of the conditional expected value from the middle child. The deviation after the step is $+\Delta x$, $0$ or $-\Delta x$. Three conditions:</p>
$$p_u + p_m + p_d = 1, \qquad (p_u - p_d)\Delta x = e, \qquad (p_u + p_d)\Delta x^2 = V^2 + e^2$$
<p>The second is the matching of the expected value, the third that of the second moment ($\mathrm{Var} + \text{average}^2$).</p>
<p><b>2. Solution.</b> From the 2nd and 3rd equations $p_u = \frac{1}{2}\big(\frac{V^2 + e^2}{\Delta x^2} + \frac{e}{\Delta x}\big)$, $p_d = \frac{1}{2}\big(\frac{V^2 + e^2}{\Delta x^2} - \frac{e}{\Delta x}\big)$. Substituting $\Delta x = \sqrt{3}V$:</p>
$$p_u = \frac{1}{6} + \frac{e^2}{6V^2} + \frac{e}{2\sqrt{3}V}, \quad p_d = \frac{1}{6} + \frac{e^2}{6V^2} - \frac{e}{2\sqrt{3}V}, \quad p_m = \frac{2}{3} - \frac{e^2}{3V^2}$$
<p><b>3. Why exactly $\sqrt{3}V$?</b> If $e = 0$, the probabilities are $1/6$, $2/3$, $1/6$: this is a good three-valued approximation of the normal distribution (the fourth moment agrees too: $\frac{1}{3}\Delta x^4 = 3V^4$). <b>4. When is it good?</b> $p_u$ and $p_d$ are always positive (the discriminant is negative), but $p_m$ only if $|e| \lt \sqrt{2}V \approx 0.82\Delta x$. If the expected value gets too far from the middle child, the middle branch has to be moved to the nearest node.</p>
</details>

<h3>The assumptions of the method, and why they are needed</h3>
<div class="assume">
<p><b>1. The short rate is a one-factor Markov process (shifted).</b> Only because of this is a one-dimensional tree enough: the future depends only on the present state. For a two-factor model a two-dimensional (and much larger) tree would be needed.</p>
<p><b>2. The volatility of the state variable is constant.</b> This allows the step size to be the same on every level, and this makes the tree recombine. For Vasicek this holds, for CIR only after the transformation $\sqrt{r}$.</p>
<p><b>3. Δt = 0.5 years is fine enough.</b> The discretisation error of the tree decreases with $\Delta t$. The step of the homework is coarse, but it fits the semi-annual forward curve and the annual exercise dates; in practice daily or weekly steps are used, which give greater accuracy.</p>
<p><b>4. The forward rate is constant within each half year.</b> Today's discount factors are $P(0,t_i) = e^{-\Delta t\sum_{l \lt i}f_l}$. The 15 given forward rates thus determine the curve uniquely, and the tree reproduces exactly this.</p>
<p><b>5. Exercise is possible only on the four dates fixed in advance, and only once.</b> This makes the product Bermudan; the tree compares exercise with waiting only in these steps (4, 6, 8, 10).</p>
</div>
</section>

<section class="sec" id="c-termek">
<h2><span class="num">1</span>The product: a Bermudan payer swaption</h2>
<p>In the homework we price a Bermudan payer swaption. At the end of year 2, 3, 4 or 5 the buyer can decide once to enter into an interest rate swap lasting until year 7, paying K = 4.3% fixed interest per year and receiving floating. The value of the swap at the moment of exercise (notional 1; a floating-rate bond is always at par, so it is worth 1):</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The value of the swap at t</span>$$\mathrm{IRS}(t) = 1 - P(t,7) - K\sum_{T_k \gt t}P(t,T_k)$$<p>$T_k = t + 1, \dots, 7$: the annual fixed payments. The value of the floating leg is $1 - P(t,7)$.</p></div>
  <div class="fcard"><span class="flabel">Bermudan value</span>$$V(t_i) = \max\big(\mathrm{IRS}(t_i),\ \text{value of waiting}\big)$$<p>Only on the exercise dates; at other times the value of waiting.</p></div>
  <div class="fcard"><span class="flabel">Its European counterpart</span>$$V^{E}(0) = \mathbb{E}^*\Big[e^{-\int_0^2r}\,\mathrm{IRS}(2)^+\Big]$$<p>It can be exercised only in year 2; the Bermudan one is worth more than this.</p></div>
</div>
<div class="deal" data-deal="berm"></div>
<div class="deal" data-deal="bermcf"></div>
<h3>How is a Bermudan swaption concluded?</h3>
<ol class="steps">
  <li><span class="who">Client</span><b>Need.</b> A company has taken out a 7-year floating-rate loan and fears that interest rates will rise in 2–5 years. It does not want to fix the interest rate today (with a swap), because it may be expensive now, but wants the right to fix it later at 4.3%.</li>
  <li><span class="who">Bank</span><b>Pricing.</b> The desk calibrates the Hull–White (or a two-factor) model to the market prices of the coterminal European swaptions (also ending in year 7), then prices with a tree or with Monte Carlo simulation (Longstaff–Schwartz).</li>
  <li><span class="who">Legal framework</span><b>Contract.</b> An ISDA Master Agreement and a confirmation lay down the exercise dates, the notice period (typically 2 business days before exercise), the terms of the underlying swap and the method of settlement (physical: the swap is really created; or cash).</li>
  <li><span class="who">Client</span><b>Exercise decision.</b> Before every exercise date the client (or its adviser) compares the value of the underlying swap with the value of keeping the option. The bank shows this daily with the values of the tree.</li>
  <li><span class="who">Settlement</span><b>After exercise.</b> If it is exercised, the 4.3% payer swap is created for the remaining years; the floating interest on the loan and the floating leg of the swap cancel each other, so the company effectively pays a fixed rate.</li>
</ol>
</section>

<section class="sec" id="c-epites">
<h2><span class="num">2</span>Building the tree</h2>
<p>The tree is built on a state variable: for Vasicek this is the (not yet shifted) interest rate x itself, for CIR $x = \sqrt{r}$. The path of the middle node is $c_{i+1} = M(c_i)$, the conditional expected value; the other nodes are at a distance of $j\Delta x$ from it. From every node we branch to the grid point nearest to the conditional expected value and to its two neighbours.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Vasicek-fa</span>$$M(x) = xe^{-\theta\Delta t} + \frac{k}{\theta}\big(1 - e^{-\theta\Delta t}\big), \quad V = \sqrt{\frac{\sigma^2}{2\theta}\big(1 - e^{-2\theta\Delta t}\big)}$$<p>Exact conditional moments; $r_{i,j} = x_{i,j} + \varphi_i$.</p></div>
  <div class="fcard"><span class="flabel">CIR-fa (x = √r)</span>$$M(x) = x + \Big[\Big(\frac{\alpha}{2} - \frac{\sigma^2}{8}\Big)\frac{1}{x} - \frac{\beta}{2}x\Big]\Delta t, \quad V = \frac{\sigma}{2}\sqrt{\Delta t}$$<p>Euler step; $r_{i,j} = x_{i,j}^2 + \varphi_i$.</p></div>
  <div class="fcard"><span class="flabel">Step size and deviation</span>$$\Delta x = \sqrt{3}\,V, \qquad e = M(x_{i,j}) - x_{i+1,k}$$<p>k is the nearest grid point (for Vasicek k = j is enough).</p></div>
</div>
<p>At the lower edge of the CIR tree the $1/x$ term of the drift is very large: the conditional expected value can get a whole step above the node. If we branched to level j in this case too, $p_m$ would be negative (in some solutions of the homework down to −0.54). By branching to the nearest grid point $|e| \le \Delta x/2$, and every probability is positive; with István's parameters the smallest probability is ${n3(TC.minp)} and the smallest x is ${n4(Math.min(...TC.lv.flatMap((l, i) => l.map(j => TC.X(i, j)))))}, that is, the tree never goes below 0. The price differs from that of the solution with cutting off only in the 6th decimal place.</p>
<div class="viz" id="viz-tree"></div>
</section>

<section class="sec" id="c-illesztes">
<h2><span class="num">3</span>Fitting today's curve: Arrow–Debreu prices and φ</h2>
<p>In the nodes of the tree the interest rate is $r_{i,j} = R(x_{i,j}) + \varphi_i$, where $\varphi_i$ is the shift of the i-th level. We choose this so that the tree exactly reproduces today's zero-coupon prices. With the Arrow–Debreu prices this is a single equation per step, which has a closed solution.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Condition</span>$$\sum_jQ_{i,j}\,e^{-(R(x_{i,j}) + \varphi_i)\Delta t} = P(0, t_{i+1})$$<p>The price in the tree of the bond maturing at $t_{i+1}$ should agree with the market price.</p></div>
  <div class="fcard"><span class="flabel">The shift</span>$$\varphi_i = \frac{1}{\Delta t}\ln\frac{\sum_jQ_{i,j}e^{-R(x_{i,j})\Delta t}}{P(0,t_{i+1})}$$<p>φ can be taken out of the sum, because it is the same everywhere on a level.</p></div>
  <div class="fcard"><span class="flabel">Stepping forward</span>$$Q_{i+1,l} = \sum_{j \to l}Q_{i,j}\,p_{j\to l}\,e^{-r_{i,j}\Delta t}$$<p>$Q_{0,0} = 1$; the contribution of every parent: Arrow–Debreu price × probability × discount.</p></div>
</div>
<div class="viz" id="viz-fit"></div>
</section>

<section class="sec" id="c-arazas">
<h2><span class="num">4</span>Pricing backwards: bonds, swap, swaption</h2>
<ol class="steps">
  <li><span class="who">Step 1</span><b>Zero-coupon bonds in the tree.</b> For every annual maturity ($T = 1, \dots, 7$, that is, steps 2, 4, …, 14) we start from the value 1 at maturity and calculate $P(t_i, T)$ in every node with backward induction.</li>
  <li><span class="who">Step 2</span><b>The value of the swap.</b> In the exercise nodes (steps 4, 6, 8, 10) $\mathrm{IRS}_{i,j} = 1 - P_{i,j}(7) - K\sum_{T_k \gt t_i}P_{i,j}(T_k)$.</li>
  <li><span class="who">Step 3</span><b>Starting on the last exercise date.</b> In year 5 (step 10) there is no further waiting: $V_{10,j} = \max(\mathrm{IRS}_{10,j}, 0)$.</li>
  <li><span class="who">Step 4</span><b>Backwards.</b> In every earlier node the value of waiting is $e^{-r_{i,j}\Delta t}(p_uV_{i+1,k+1} + p_mV_{i+1,k} + p_dV_{i+1,k-1})$; in steps 8, 6, 4 we compare this with $\mathrm{IRS}_{i,j}$ and take the larger.</li>
  <li><span class="who">Step 5</span><b>The price.</b> The value $V_{0,0}$ obtained in the root is the price of the Bermudan swaption for a notional of 1. Its European counterpart is calculated in the same way, only started in step 4.</li>
</ol>
<div class="viz" id="viz-exer"></div>
</section>

<section class="sec" id="c-erzekeny">
<h2><span class="num">5</span>Sensitivity analysis</h2>
<p>The “Sensitivity analysis” sheet of the homework template shows that after fitting the Vasicek price does not depend on k and $r_0$: φ completely absorbs their effect, because the shape of the tree (V, mean reversion) is determined only by θ and σ. In the CIR tree this is not so: there the volatility is $\sigma\sqrt{r}$, so the level of the interest rate, and with it α and $r_0$, affects the price through volatility.</p>
<div class="viz" id="viz-sens"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The step size of the tree is σ√Δt.</b><p class="ok">✓ $\Delta x = \sqrt{3}V$, where V is the conditional standard deviation; for Vasicek this is the square root of $\frac{\sigma^2}{2\theta}(1 - e^{-2\theta\Delta t})$, which is slightly smaller than $\sigma\sqrt{\Delta t}$.</p></div>
  <div class="bad"><b>✗ We calculate the shift from the difference of the forward rate and the interest rate of the model.</b><p class="ok">✓ In the tree we have to fit with the Arrow–Debreu prices, because owing to the discretisation and convexity the continuous formula does not reproduce the prices exactly in the tree.</p></div>
  <div class="bad"><b>✗ The value of the swap is only the fixed leg.</b><p class="ok">✓ $1 - P(t,7) - K\sum P(t,T_k)$: the difference of the floating leg (a par bond minus the 7-year zero-coupon bond) and the fixed payments.</p></div>
  <div class="bad"><b>✗ On the exercise dates too we take only the value of waiting.</b><p class="ok">✓ In steps 4, 6, 8 $\max(\mathrm{IRS}, \text{waiting})$; in step 10 $\max(\mathrm{IRS}, 0)$. Otherwise we price a European option.</p></div>
  <div class="bad"><b>✗ The CIR tree is built on r in the same way as the Vasicek tree.</b><p class="ok">✓ It is built on $x = \sqrt{r}$, with constant volatility $V = \sigma\sqrt{\Delta t}/2$, and $r = x^2 + \varphi$.</p></div>
  <div class="bad"><b>✗ Negative probabilities are not a problem if the price comes out right.</b><p class="ok">✓ With a negative probability the tree is not a probability model, and the prices may contain arbitrage. Branching to the nearest grid point removes the problem.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Practice questions</h2>
<div class="quiz">
<details><summary>Derive the probabilities of the trinomial tree!</summary>
<div class="ans">$\sum p = 1$, $(p_u - p_d)\Delta x = e$, $(p_u + p_d)\Delta x^2 = V^2 + e^2$; with $\Delta x = \sqrt{3}V$ $p_{u,d} = \frac{1}{6} + \frac{e^2}{6V^2} \pm \frac{e}{2\sqrt{3}V}$, $p_m = \frac{2}{3} - \frac{e^2}{3V^2}$.</div></details>
<details><summary>How do you fit the tree to today's yield curve?</summary>
<div class="ans">Forward with Arrow–Debreu prices: $\varphi_i = \frac{1}{\Delta t}\ln\frac{\sum_jQ_{i,j}e^{-R(x_{i,j})\Delta t}}{P(0,t_{i+1})}$, then $Q_{i+1}$ is the sum of the contributions of the parents.</div></details>
<details><summary>How much is the swap worth at exercise?</summary>
<div class="ans">$1 - P(t,7) - K\sum_{T_k \gt t}P(t,T_k)$, in the tree with the zero-coupon prices of the node.</div></details>
<details><summary>Why is the Bermudan swaption worth more than the European one?</summary>
<div class="ans">Because it has several exercise opportunities; if interest rates rise only later, it can be exercised later too. Exercise in year 2 is one of the permitted strategies, so the Bermudan price is at least the European one.</div></details>
<details><summary>Why does the price of the Vasicek tree not depend on k and $r_0$ after fitting?</summary>
<div class="ans">The shape of the tree (V, the values e due to mean reversion, the probabilities) depends only on θ and σ; k and $r_0$ only shift the middle path, which φ restores to the market curve.</div></details>
<details><summary>Why and how is the CIR tree built on √r? What is the problem at its edge?</summary>
<div class="ans">Because the CIR volatility $\sigma\sqrt{r}$ is not constant; for $x = \sqrt{r}$ it is $\sigma/2$. The drift contains $1/x$, which explodes near 0; if we branch to level j there too, we get a negative probability, so we branch to the nearest grid point.</div></details>
</div>
</section>
`;

  // ---------- 1. A fa ----------
  function vizTree(root) {
    const f = frame(root, 'The interest rate tree with István\'s parameters', 'Every point is a node: horizontally the time (every half year), vertically the short rate of the node, r = R(x) + φ. The size of the points is proportional to the Arrow–Debreu price (probability and discount together). Choose a node with the sliders: we highlight its three branches, and below we go through the calculation of the probabilities. Orange outline: exercise date.');
    let model = 'vas';
    modeButtons(f, ['Vasicek-fa', 'CIR-fa (√r)'], i => { model = i ? 'cir' : 'vas'; upd(); });
    const sI = slider(f.ctr, { label: 'Step i', min: 0, max: 14, step: 1, value: 4, format: n0 }, upd);
    const sJ = slider(f.ctr, { label: 'Node j', min: -14, max: 14, step: 1, value: 0, format: n0 }, upd);
    const box = document.createElement('div'); box.className = 'treebox'; f.plot.appendChild(box);
    function upd() {
      const T = model === 'vas' ? TV : TC, i = sI.value, js = T.lv[i], j = Math.max(js[0], Math.min(js[js.length - 1], sJ.value));
      const W = 900, H = 440, L = 62, Rm = 20, top = 16, bot = 58;
      let rmin = Infinity, rmax = -Infinity, qmax = 0; for (let a = 0; a <= T.N; a++) for (const b of T.lv[a]) { rmin = Math.min(rmin, T.R[a][b]); rmax = Math.max(rmax, T.R[a][b]); }
      for (let a = 1; a <= T.N; a++) for (const b of T.lv[a]) qmax = Math.max(qmax, T.Q[a][b]);
      const xs = a => L + a * (W - L - Rm) / T.N, ys = r => top + (rmax - r) / (rmax - rmin) * (H - top - bot);
      let s = `<svg viewBox="0 0 ${W} ${H}" class="tree" role="img" aria-label="Trinomial interest rate tree" style="min-width:${Math.round(W * 0.72)}px;max-width:${Math.round(W * 1.12)}px">`;
      const step = (rmax - rmin) > 0.2 ? 0.05 : (rmax - rmin) > 0.08 ? 0.02 : 0.01;
      for (let g = Math.ceil(rmin / step) * step; g <= rmax + 1e-12; g += step) { const y = ys(g); s += `<line x1="${L}" x2="${W - Rm}" y1="${y}" y2="${y}" stroke="var(--grid, rgba(255,255,255,.07))"/><text x="${L - 8}" y="${y + 4}" class="tr-g" style="text-anchor:end">${p1(g)}</text>`; }
      for (let a = 0; a <= T.N; a += 2) s += `<text x="${xs(a)}" y="${H - bot + 22}" class="tr-g">${n0(a * T.dt)}</text>`;
      s += `<text x="${(L + W - Rm) / 2}" y="${H - 6}" class="tr-g">time (years)</text>`;
      T.exs.forEach(a => { s += `<rect x="${xs(a) - 9}" y="${top - 6}" width="18" height="${H - top - bot + 12}" rx="6" fill="none" stroke="${C4}" stroke-opacity=".55" stroke-dasharray="4 4"/>`; });
      for (let a = 0; a < T.N; a++) for (const b of T.lv[a]) { const { k } = T.br[a][b], x0 = xs(a), y0 = ys(T.R[a][b]); for (const c of [k - 1, k, k + 1]) s += `<path d="M${x0} ${y0} L${xs(a + 1)} ${ys(T.R[a + 1][c])}" class="tr-e" style="stroke-width:.7;opacity:.55"/>`; }
      const sel = T.br[i][j]; for (const c of [sel.k - 1, sel.k, sel.k + 1]) s += `<path d="M${xs(i)} ${ys(T.R[i][j])} L${xs(i + 1)} ${ys(T.R[i + 1][c])}" class="tr-e on"/>`;
      for (let a = 0; a <= T.N; a++) for (const b of T.lv[a]) { const q = T.Q[a][b], rr = a === 0 ? 6 : 2 + 6 * Math.sqrt(q / qmax), on = a === i && b === j;
        s += `<circle cx="${xs(a)}" cy="${ys(T.R[a][b])}" r="${on ? rr + 3 : rr}" fill="${on ? C4 : C1}" fill-opacity="${on ? 1 : 0.85}"${on ? ' stroke="var(--text-primary)" stroke-width="1.5"' : ''}><title>t = ${n1(a * T.dt)}, j = ${b}: r = ${p2(T.R[a][b])}, Q = ${n4(q)}</title></circle>`; }
      s += '</svg>'; box.innerHTML = s;
      const x = T.X(i, j), { k, pu, pm, pd, e, m } = sel, Vv = T.V, xr = T.toR(x);
      f.out.innerHTML = `<span>node (${i}, ${j}), t = ${n1(i * T.dt)} years</span><span>r = <b>${p3(T.R[i][j])}</b></span><span>Q = <b>${n4(T.Q[i][j])}</b></span><span>p<sub>u</sub>, p<sub>m</sub>, p<sub>d</sub> = <b>${n3(pu)}, ${n3(pm)}, ${n3(pd)}</b></span><span>child: <b>${k}</b>${k !== j ? '  (moved)' : ''}</span>`;
      const meanTex = model === 'vas'
        ? String.raw`M = ${F(x, 5)}\cdot e^{-${F(T.p.th, 2)}\cdot 0.5} + ${F(T.p.k / T.p.th, 5)}\big(1 - e^{-${F(T.p.th * 0.5, 3)}}\big) = ${F(m, 5)}`
        : String.raw`M = ${F(x, 5)} + \Big(\frac{${F(T.cA, 6)}}{${F(x, 5)}} - \frac{${F(T.p.b, 2)}}{2}\cdot ${F(x, 5)}\Big)\cdot 0.5 = ${F(m, 5)}`;
      explain(f.calc, null, [
        [`The parameters of the tree: ${model === 'vas' ? 'for Vasicek the exact conditional standard deviation' : 'in the √r tree V = σ√Δt/2'}, the step size is √3 times this:`, String.raw`V = ${F(Vv, 6)}, \qquad \Delta x = \sqrt{3}\,V = ${F(T.dx, 6)}, \qquad x_{${i},${j}} = c_{${i}} + ${j}\Delta x = ${F(x, 5)}`],
        ['The conditional expected value one step ahead, and its deviation from the middle child:', String.raw`${meanTex}, \qquad e = M - x_{${i + 1},${k}} = ${F(e, 6)}`],
        ['The probabilities from moment matching (the ratio e/V: ' + n3(e / Vv) + '):', String.raw`p_u = \tfrac{1}{6} + \tfrac{e^2}{6V^2} + \tfrac{e}{2\sqrt{3}V} = ${F(pu, 4)}, \quad p_m = \tfrac{2}{3} - \tfrac{e^2}{3V^2} = ${F(pm, 4)}, \quad p_d = ${F(pd, 4)}`],
        [`The interest rate of the node with the shift (φ${i} = ${p3(T.phi[Math.min(i, T.N - 1)])}), and its Arrow–Debreu price:`, String.raw`r_{${i},${j}} = ${model === 'vas' ? F(x, 5) : F(x, 5) + '^2'} + \varphi_{${i}} = ${pTex(xr, 3)} + ${pTex(T.phi[Math.min(i, T.N - 1)], 3)} = ${pTex(T.R[i][j], 3)}, \qquad Q_{${i},${j}} = ${F(T.Q[i][j], 5)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Illesztés ----------
  function vizFit(root) {
    const f = frame(root, 'Fitting: the shift φ and the Arrow–Debreu prices', 'On the left the market forward rate (blue steps) and the shifts φ_i of the two trees (Vasicek pink, CIR green). On the right the Arrow–Debreu prices of the chosen step by the interest rate of the node: their sum is the zero-coupon price. Below we check that the tree gives exactly the market discount factor.');
    let model = 'vas';
    modeButtons(f, ['Vasicek-fa', 'CIR-fa (√r)'], i => { model = i ? 'cir' : 'vas'; upd(); });
    const sI = slider(f.ctr, { label: 'Step i', min: 1, max: 14, step: 1, value: 6, format: n0 }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const T = model === 'vas' ? TV : TC, i = sI.value;
      const mk = [], pv = [], pc = []; for (let a = 0; a < 15; a++) { mk.push([a * 0.5, FWD[a]], [(a + 1) * 0.5, FWD[a]]); pv.push([a * 0.5, TV.phi[a]], [(a + 1) * 0.5, TV.phi[a]]); pc.push([a * 0.5, TC.phi[a]], [(a + 1) * 0.5, TC.phi[a]]); }
      const all = mk.concat(pv, pc).map(q => q[1]), lo = Math.min(...all, 0), hi = Math.max(...all);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (years)', format: n0, ticks: 8 }, y: { domain: [lo - 0.003, hi + 0.004], label: 'interest rate', format: p1 },
        legend: [{ label: 'market f', color: C1 }, { label: 'φ Vasicek', color: C2 }, { label: 'φ CIR', color: C3 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: mk, color: C1, width: 2.4 }, { type: 'line', data: pv, color: C2, width: 2 }, { type: 'line', data: pc, color: C3, width: 2, dash: '6 4' }, { type: 'vline', value: i * 0.5, color: C4, dash: '3 4' }],
        tooltip: q => `t = ${n2(q[0])}: ${p3(q[1])}` });
      const pts = T.lv[i].map(j => [T.R[i][j], T.Q[i][j]]), qm = Math.max(...pts.map(q => q[1])), rl = Math.min(...pts.map(q => q[0])), rh = Math.max(...pts.map(q => q[0])), w = (rh - rl) / Math.max(pts.length, 2) * 0.55;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [rl - 0.005, rh + 0.005], label: `r in step ${i}`, format: p1, ticks: 5 }, y: { domain: [0, qm * 1.15], label: 'Arrow–Debreu price Q', format: n2 },
        legend: [{ label: `Q(${i}, j)`, color: model === 'vas' ? C2 : C3 }],
        series: pts.map(q => ({ type: 'segment', from: [q[0], 0], to: [q[0], q[1]], color: model === 'vas' ? C2 : C3, width: Math.max(3, Math.min(10, 300 / pts.length)) })),
        tooltip: q => `r = ${p2(q[0])}` });
      let sQ = 0, sQd = 0; for (const j of T.lv[i]) { sQ += T.Q[i][j]; sQd += T.Q[i][j] * Math.exp(-0.5 * T.toR(T.X(i, j))); }
      let chk = 0; for (const j of T.lv[i]) chk += T.Q[i][j] * Math.exp(-0.5 * T.R[i][j]);
      f.out.innerHTML = `<span>Σ Q = <b>${n6(sQ)}</b> = P(0, ${n1(i * 0.5)})</span><span>φ<sub>${i}</sub> = <b>${p3(T.phi[i])}</b></span><span>nodes: <b>${T.lv[i].length}</b></span>`;
      explain(f.calc, null, [
        [`The sum of the Arrow–Debreu prices of level i = ${i} is the price of the zero-coupon bond maturing at t = ${n1(i * 0.5)} years (this is guaranteed by the fitting of the previous step):`, String.raw`\sum_jQ_{${i},j} = ${F(sQ, 6)} = P(0, ${F(i * 0.5, 1)}) = e^{-0.5\,(f_0 + \dots + f_{${i - 1}})} = ${F(T.P[i], 6)}`],
        ['The sum discounted with the unshifted interest rates, and the target (the price of the bond maturing at the end of the next half year):', String.raw`\sum_jQ_{${i},j}e^{-R(x_{${i},j})\cdot 0.5} = ${F(sQd, 6)}, \qquad P(0, ${F((i + 1) * 0.5, 1)}) = ${F(T.P[i + 1], 6)}`],
        ['The shift: this much has to be added to (or taken from) every interest rate of the level:', String.raw`\varphi_{${i}} = \frac{1}{0.5}\ln\frac{${F(sQd, 6)}}{${F(T.P[i + 1], 6)}} = ${pTex(T.phi[i], 4)}`],
        ['Check: with the shifted interest rates the tree gives exactly the market discount factor.', String.raw`\sum_jQ_{${i},j}e^{-r_{${i},j}\cdot 0.5} = ${F(chk, 6)} = P(0, ${F((i + 1) * 0.5, 1)})`],
      ]);
    }
    upd();
  }

  // ---------- 3. Lehívás ----------
  function vizExer(root) {
    const f = frame(root, 'Backward induction: exercise or wait', 'On the left, in every node of the chosen exercise date, the value of immediate exercise (the value of the swap, grey if negative) and the value of waiting (pink). Where the value of the swap is larger, we exercise (orange point): this is the exercise region, and its boundary is the critical interest rate. On the right the Bermudan and the European price, and their difference, the Bermudan premium.');
    let model = 'vas';
    modeButtons(f, ['Vasicek-fa', 'CIR-fa (√r)'], i => { model = i ? 'cir' : 'vas'; upd(); });
    const sE = slider(f.ctr, { label: 'Exercise date (year)', min: 2, max: 5, step: 1, value: 3, format: n0 }, upd);
    const [Lp, Rp] = twin(f);
    function upd() {
      const T = model === 'vas' ? TV : TC, i = sE.value * 2, js = T.lv[i], last = i === T.Tb;
      const sw = js.map(j => [T.R[i][j], T.swap(i, j)]), co = last ? js.map(j => [T.R[i][j], 0]) : js.map(j => [T.R[i][j], T.berm.cont[i][j]]);
      const exr = js.filter(j => T.berm.exer[i][j]).map(j => [T.R[i][j], T.swap(i, j)]);
      const allv = sw.concat(co).map(q => q[1]), lo = Math.min(...allv), hi = Math.max(...allv), rl = Math.min(...sw.map(q => q[0])), rh = Math.max(...sw.map(q => q[0]));
      const crit = exr.length ? Math.min(...exr.map(q => q[0])) : null;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [rl - 0.003, rh + 0.003], label: `interest rate of the node, year ${sE.value}`, format: p1, ticks: 5 }, y: { domain: [Math.max(lo, -0.3) - 0.01, hi * 1.1 + 0.005], label: 'value (per notional of 1)', format: n2 },
        legend: [{ label: 'swap (exercise)', color: MUTED }, { label: last ? '0 (no more dates)' : 'waiting', color: C2 }, { label: 'exercise', color: C4 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: sw, color: MUTED, width: 1.8 }, { type: 'line', data: co, color: C2, width: 2.2 }, { type: 'points', data: exr, color: C4, r: 5 }].concat(crit !== null ? [{ type: 'vline', value: crit, color: C4, dash: '3 4' }] : []),
        tooltip: q => `r = ${p2(q[0])}: ${n4(q[1])}` });
      const bars = [[0, TV.euro], [2, TV.price], [4, TC.euro], [6, TC.price]];
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [-1, 7], label: '', format: v => ({ 0: 'Vas. eur.', 2: 'Vas. berm.', 4: 'CIR eur.', 6: 'CIR berm.' })[Math.round(v)] || '', ticks: 4 }, y: { domain: [0, 0.036], label: 'price (per notional of 1)', format: n3 },
        legend: [{ label: 'European (2 years)', color: C1 }, { label: 'Bermudan (2–5 years)', color: C4 }],
        series: bars.map((b, k) => ({ type: 'segment', from: [b[0], 0], to: [b[0], b[1]], color: k % 2 ? C4 : C1, width: 34 })).concat([{ type: 'points', data: bars, color: 'var(--text-primary)', r: 0.1 }]),
        tooltip: q => `${n6(q[1])}` });
      const j0 = js.reduce((a, b) => Math.abs(b) < Math.abs(a) ? b : a), zl = []; for (let m = T.N - 1; m > i + 1; m -= 2) zl.push(T.Z[m][i][j0]);
      const a0 = T.annuity(i, j0), s0 = T.swap(i, j0), c0v = last ? 0 : T.berm.cont[i][j0];
      f.out.innerHTML = `<span>Bermudan: <b>${n6(T.price)}</b></span><span>European: <b>${n6(T.euro)}</b></span><span>premium: <b>${n6(T.price - T.euro)}</b></span><span>critical interest rate (year ${sE.value}): <b>${crit !== null ? p2(crit) : 'no exercise'}</b></span>`;
      explain(f.calc, null, [
        [`The zero-coupon prices of the middle node (j = ${j0}) in year ${sE.value}, for the remaining annual payments (${zl.length} of them):`, String.raw`P_{${i},${j0}}(T_k) = ${zl.slice().reverse().map(z => F(z, 4)).join(',\\;')}, \qquad \sum_k P = ${F(a0, 4)}`],
        ['The value of the swap in this node (per notional of 1):', String.raw`\mathrm{IRS} = 1 - P(\cdot, 7) - K\sum_kP = 1 - ${F(T.Z[T.N - 1][i][j0], 4)} - 0.043\cdot ${F(a0, 4)} = ${F(s0, 5)}`],
        [last ? 'On the last exercise date there is nothing to wait for: the value is the positive part of the swap.' : 'The value of waiting is the discounted expected value of the option values of the next level; the value of the node is the maximum of the two:', last ? String.raw`V_{${i},${j0}} = \max(${F(s0, 5)},\ 0) = ${F(Math.max(s0, 0), 5)}` : String.raw`V_{${i},${j0}} = \max\big(${F(s0, 5)},\ ${F(c0v, 5)}\big) = ${F(Math.max(s0, c0v), 5)} \;\Rightarrow\; \text{${s0 > c0v && s0 > 0 ? 'exercise' : 'wait'}}`],
        [`Calculated back to the root, we get the price. The Bermudan premium is the value of the opportunity of later exercise (in the ${model === 'vas' ? 'Vasicek' : 'CIR'} tree it is ${p1((T.price - T.euro) / T.euro)} more than the European one).`, String.raw`V^{\text{Berm}}_{0,0} = ${F(T.price, 6)}, \qquad V^{\text{Eur}}_{0,0} = ${F(T.euro, 6)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Érzékenység ----------
  function vizSens(root) {
    const f = frame(root, 'Sensitivity analysis: what does the price depend on?', 'On the left the price as a function of volatility (Bermudan orange, European blue), on the right as a function of the strike rate. The other parameters are on the sliders. For Vasicek try k and r₀: the price does not change. For CIR α and r₀ act through the level of volatility. The small breaks in the curves are caused by the discreteness of the tree: as the parameter changes, a node moves from one side of the exercise region to the other.');
    let model = 'vas';
    const sA = slider(f.ctr, { label: 'k / α', min: 0.001, max: 0.01, step: 0.0005, value: 0.004, format: p2 }, upd);
    const sB = slider(f.ctr, { label: 'θ / β', min: 0.01, max: 0.5, step: 0.01, value: 0.09, format: n2 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.002, max: 0.12, step: 0.0005, value: 0.01, format: p2 }, upd);
    const sR = slider(f.ctr, { label: 'r₀', min: 0.01, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const sK = slider(f.ctr, { label: 'K (strike rate)', min: 0.03, max: 0.06, step: 0.001, value: 0.043, format: p1 }, upd);
    modeButtons(f, ['Vasicek', 'CIR'], i => { model = i ? 'cir' : 'vas'; const d = i ? PC : PV; sA.value = i ? d.a : d.k; sB.value = i ? d.b : d.th; sS.value = d.s; sR.value = d.r; upd(); });
    const [Lp, Rp] = twin(f);
    const par = (a, b, s, r) => model === 'vas' ? { k: a, th: b, s, r } : { a, b, s, r };
    function upd() {
      const a = sA.value, b = sB.value, s = sS.value, r = sR.value, K = sK.value, sMax = model === 'vas' ? 0.03 : 0.12;
      const bs = [], es = []; for (let q = 1; q <= 24; q++) { const sv = sMax * q / 24, T = buildTree(model, par(a, b, sv, r), { K }); bs.push([sv, T.price]); es.push([sv, T.euro]); }
      const T0 = buildTree(model, par(a, b, Math.min(s, sMax), r), { K });
      const bk = [], ek = []; for (let q = 0; q <= 30; q++) { const kk = 0.03 + 0.001 * q, T = buildTree(model, par(a, b, s, r), { K: kk }); bk.push([kk, T.price]); ek.push([kk, T.euro]); }
      const ymax = Math.max(...bs.map(q => q[1])) * 1.1 + 0.002, ymk = Math.max(...bk.map(q => q[1])) * 1.1 + 0.002;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, sMax], label: 'σ', format: p1, ticks: 6 }, y: { domain: [0, ymax], label: 'price (per notional of 1)', format: n3 },
        legend: [{ label: 'Bermudan', color: C4 }, { label: 'European', color: C1 }],
        series: [{ type: 'line', data: es, color: C1, width: 2 }, { type: 'line', data: bs, color: C4, width: 2.4 }, { type: 'points', data: [[Math.min(s, sMax), T0.price]], color: C4, r: 6 }],
        tooltip: q => `σ = ${p2(q[0])}: ${n4(q[1])}` });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0.03, 0.06], label: 'K (strike rate)', format: p1, ticks: 6 }, y: { domain: [0, ymk], label: 'price (per notional of 1)', format: n3 },
        legend: [{ label: 'Bermudan', color: C4 }, { label: 'European', color: C1 }],
        series: [{ type: 'line', data: ek, color: C1, width: 2 }, { type: 'line', data: bk, color: C4, width: 2.4 }, { type: 'points', data: [[K, T0.price]], color: C4, r: 6 }],
        tooltip: q => `K = ${p2(q[0])}: ${n4(q[1])}` });
      const base = buildTree(model, model === 'vas' ? PV : PC, { K });
      f.out.innerHTML = `<span>Bermudan: <b>${n6(T0.price)}</b></span><span>European: <b>${n6(T0.euro)}</b></span><span>min. probability: <b>${n3(T0.minp)}</b></span><span>base (István's parameters, with the same K): <b>${n6(base.price)}</b></span>`;
      const T1 = buildTree(model, par(a * 1.5, b, s, r), { K }), T2 = buildTree(model, par(a, b, s, r + 0.01), { K }), T3 = buildTree(model, par(a, b, s * 1.1, r), { K });
      explain(f.calc, null, [
        [`The price with the current parameters (${model === 'vas' ? 'Vasicek' : 'CIR'}, K = ${p1(K)}):`, String.raw`V^{\text{Berm}} = ${F(T0.price, 6)}, \qquad V^{\text{Eur}} = ${F(T0.euro, 6)}`],
        [`Raising ${model === 'vas' ? 'k' : 'α'} by 50% and raising r₀ by 1 percentage point:`, String.raw`V(${model === 'vas' ? 'k' : '\\alpha'}\cdot 1.5) = ${F(T1.price, 6)}, \qquad V(r_0 + 1\%) = ${F(T2.price, 6)}`],
        [model === 'vas' ? 'For Vasicek both are the same as the base price: k and r₀ only shift the middle path, which the fitted φ restores.' : 'For CIR both change the price: at a higher interest rate level the volatility σ√r is larger, which makes the option more expensive.', String.raw`\Delta V = ${F(T1.price - T0.price, 6)}, \qquad ${F(T2.price - T0.price, 6)}`],
        ['Raising the volatility by 10% (vega): this is the most important parameter.', String.raw`V(\sigma\cdot 1.1) - V = ${F(T3.price, 6)} - ${F(T0.price, 6)} = ${F(T3.price - T0.price, 6)}`],
      ]);
    }
    const p0x = pct(0);
    upd();
  }

  KT.topicsEn['kamat/fa'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        pu: ['p_u, p_m, p_d', 'Branching probabilities (up, middle, down).'], e: ['e', 'The deviation of the conditional expected value from the middle child node.'], V: ['V', 'The conditional standard deviation of the state variable over one step.'], dx: ['Δx', 'The step size of the tree: √3·V.'],
        Q: ['Q_{i,j}', 'Arrow–Debreu price: it pays 1 if in the i-th step the tree is in node j.'], phi: ['φ_i', 'The shift of the i-th level, which fits the tree to today\'s curve.'], r: ['r_{i,j}', 'The short rate of the node: R(x) + φ_i.'], x: ['x_{i,j}', 'The state variable in the node.'],
        M: ['M', 'Conditional expected value one step ahead.'], P: ['P(0, t)', 'Today\'s zero-coupon price (discount factor).'], IRS: ['IRS', 'The value of the payer swap: 1 − P(t,7) − K·ΣP(t, T_k).'], K: ['K', 'Strike (fixed) rate: 4.3%.'], Vij: ['V_{i,j}', 'The value of the option in the node.'],
        th: ['θ', 'Speed of mean reversion (Vasicek).'], sig: ['σ', 'Volatility parameter.'], al: ['α', 'The constant term of the CIR drift.'], be: ['β', 'Speed of mean reversion (CIR).'], dt: ['Δt', 'Time step: 0.5 years.'], c: ['c_i', 'The path of the middle node.'],
      },
      symbols: [
        [String.raw`p_(?:[umd]|\{[umd]\})(?![A-Za-z])`, 'pu'], [String.raw`p_\{u,d\}`, 'pu'], [String.raw`\\Delta x`, 'dx'], [String.raw`Q_\{[^{}]*\}`, 'Q'], [String.raw`\\varphi(?:_[i0-9]|_\{[i0-9]+\})?`, 'phi'], [String.raw`(?<![A-Za-z\\{_])r_\{[^{}]*\}`, 'r'], [String.raw`(?<![A-Za-z\\{_])x_\{[^{}]*\}`, 'x'],
        [String.raw`\\mathrm\{IRS\}(?:_\{[^{}]*\})?`, 'IRS'], [String.raw`(?<![A-Za-z\\{_])V_\{[^{}]*\}`, 'Vij'], [String.raw`\\theta(?![A-Za-z])`, 'th'], [String.raw`\\sigma(?![A-Za-z])`, 'sig'], [String.raw`\\alpha(?![A-Za-z])`, 'al'], [String.raw`\\beta(?![A-Za-z])`, 'be'], [String.raw`\\Delta t`, 'dt'],
        [String.raw`(?<![A-Za-z\\{_])c_(?:i|\{i(?:\+1)?\})`, 'c'],
      ],
      terms: [
        ['trinomial', 'Trinomial tree', 'Three branches start from every node; they match the first two moments.'], ['recombining', 'Recombining tree', 'Up-down and down-up lead to the same place, so the number of nodes grows linearly.'], ['Arrow–Debreu', 'Arrow–Debreu price', 'Today\'s price of an elementary security paying 1 in a given node.'],
        ['forward induction', 'Forward induction', 'Calculating the Arrow–Debreu prices from the root outwards; we fit the tree with this.'], ['backward induction', 'Backward induction', 'Valuation from the maturity towards the root, with expected values and discounting.'], ['Bermudan', 'Bermudan option', 'An option that can be exercised (once) on several dates fixed in advance.'],
        ['payer swaption', 'Payer swaption', 'The right to pay fixed and receive floating interest in an interest rate swap.'], ['exercise boundary', 'Exercise boundary', 'The interest rate level above which it is worth exercising on an exercise date.'], ['critical interest rate', 'Critical interest rate', 'The value of the exercise boundary on a given exercise date.'],
        ['coterminal', 'Coterminal swaption', 'Swaptions with the same final maturity; the instruments for calibrating a Bermudan swaption.'], ['moment matching', 'Moment matching', 'We choose the probabilities so that the one-step expected value and variance are those of the model.'], ['ISDA', 'ISDA', 'The organisation that provides the standard of derivatives master agreements.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizTree(c.querySelector('#viz-tree')); vizFit(c.querySelector('#viz-fit')); vizExer(c.querySelector('#viz-exer')); vizSens(c.querySelector('#viz-sens'));
      wireJumps(c);
    },
  };
})();
