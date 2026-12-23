/* FRM Part II · Market Risk · The Art of Term Structure Models: Drift
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function box(rows, w = 640, h = 190) { return `<div style="overflow-x:auto"><svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:520px;display:block">${rows}</svg></div>`; }
  const nd = (x, y, a, b, hot) => `<rect x="${x - 48}" y="${y - 19}" width="96" height="38" rx="8" fill="var(--bg2, #14142b)" stroke="${hot ? C2 : C1}" stroke-width="${hot ? 3 : 1.6}"/><text x="${x}" y="${y + (b ? -3 : 5)}" text-anchor="middle" font-size="13" font-weight="700" fill="${hot ? C2 : C1}">${a}</text>${b ? `<text x="${x}" y="${y + 13}" text-anchor="middle" font-size="11" fill="currentColor">${b}</text>` : ''}`;
  const ln = (a, b, c, d) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${MUTED}" stroke-width="1.8"/>`;
  const X3 = [80, 300, 540], Y3 = [[95], [48, 142], [24, 95, 166]];
  const lines = ln(80, 95, 300, 48) + ln(80, 95, 300, 142) + ln(300, 48, 540, 24) + ln(300, 48, 540, 95) + ln(300, 142, 540, 95) + ln(300, 142, 540, 166);
  function vizM12(root) {
    const f = frame(root, 'Model 1 and Model 2', 'Monthly steps. The rate changes by λ/12 plus or minus σ/√12; probability one half each.');
    const r = slider(f.ctr, { label: 'Short rate today', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility a year (bp)', min: 20, max: 250, step: 5, value: 120, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Drift λ a year (bp)', min: -100, max: 150, step: 5, value: 0, format: n0 }, upd);
    function upd() {
      const v = s.value / 1e4, a = l.value / 1e4, h = 1 / 12, u = v * Math.sqrt(h), R = [0, 1, 2].map(i => Array.from({ length: i + 1 }, (_, j) => r.value + i * a * h + (i - 2 * j) * u));
      f.plot.innerHTML = box(lines + R.flatMap((q, i) => q.map((x, j) => nd(X3[i], Y3[i][j], (x < 0 ? '−' : '') + p2(Math.abs(x)), ['today', 'month 1', 'month 2'][i], i === 0))).join(''));
      f.out.innerHTML = `<span>After ten years: mean <b>${h2(r.value + 10 * a).replace('+', '')}</b>, standard deviation <b>${p2(v * Math.sqrt(10))}</b></span><span>Probability of a negative rate then: <b>${p1(normCdf(-(r.value + 10 * a) / (v * Math.sqrt(10))))}</b></span>`;
      explain(f.calc, [
        [l.value === 0 ? 'Model 1 (no drift):' : 'Model 2 (constant drift, usually a risk premium):', T`dr = ${l.value === 0 ? '' : F(a, 4) + String.raw`\,dt + `}${F(v, 4)}\,dw`],
        ['Up move in a month:', T`${F(a, 4)}\cdot\tfrac{1}{12} + ${F(v, 4)}\sqrt{\tfrac{1}{12}} = ${F((a * h + u) * 1e4, 1)}\text{ bp}`],
        ['Rate after T years is normally distributed with', T`\text{mean } r_0 + \lambda T,\quad \text{standard deviation } \sigma\sqrt{T}`],
      ]);
    }
    upd();
  }

  const curve = (r0, l, v, X) => X.map(t => [t, r0 + l * t / 2 - v * v * t * t / 6]);
  function vizCurve(root) {
    const f = frame(root, 'Which curves can the models produce?', 'Spot curves (continuous compounding) with a constant volatility. The points are a market curve.');
    const mk = [[1, 0.0415], [2, 0.0428], [3, 0.0437], [5, 0.0452], [7, 0.0461], [10, 0.047], [15, 0.0478], [20, 0.0478], [30, 0.0465]];
    const r = slider(f.ctr, { label: 'Short rate', min: 0.02, max: 0.07, step: 0.0005, value: 0.0405, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility (bp)', min: 0, max: 200, step: 5, value: 95, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Drift λ (bp a year)', min: 0, max: 60, step: 1, value: 0, format: n0 }, upd);
    function upd() {
      const X = linspace(0, 30, 60), v = s.value / 1e4, C = curve(r.value, l.value / 1e4, v, X), e = Math.sqrt(mean(mk.map(([t, y]) => (r.value + l.value / 1e4 * t / 2 - v * v * t * t / 6 - y) ** 2)));
      draw(f.plot, { height: 210, x: { domain: [0, 30], label: 'Maturity', format: n0 }, y: { domain: [Math.min(0.03, ...C.map(c => c[1])) - 0.002, Math.max(0.052, ...C.map(c => c[1])) + 0.002], label: 'Spot rate', format: p1 }, series: [{ type: 'line', data: C, color: C1, width: 3 }, { type: 'points', data: mk, color: C2, r: 5 }] });
      f.out.innerHTML = `<span>Average error: <b>${n1(e * 1e4)} bp</b></span>`;
      explain(f.calc, [
        ['Spot rate of both models:', T`\hat r(T) = r_0 + \frac{\lambda T}{2} - \frac{\sigma^2T^2}{6}`],
        ['At 10 years:', T`${F(r.value, 4)} + ${F(l.value / 1e4 * 5, 4)} - ${F(v * v * 100 / 6, 4)} = ${P(r.value + l.value / 1e4 * 5 - v * v * 100 / 6, 2)}`],
        [l.value === 0 ? 'Without drift the curve can only fall, because of convexity. Model 1 is too poor.' : 'One parameter more, a rising curve becomes possible. An exact fit still is not.', null],
      ]);
    }
    upd();
  }

  function vizHl(root) {
    const f = frame(root, 'Ho–Lee: drift changes with time', 'Annual steps. The drifts are chosen so that the model prices the zeros of the market exactly.');
    const Y = [0.04, 0.043, 0.045].map((v, i) => slider(f.ctr, { label: `Market spot rate, ${i + 1} year${i ? 's' : ''}`, min: 0.01, max: 0.09, step: 0.0005, value: v, format: p2 }, upd));
    const s = slider(f.ctr, { label: 'Volatility (bp)', min: 0, max: 250, step: 10, value: 120, format: n0 }, upd);
    function upd() {
      const v = s.value / 1e4, y = Y.map(q => q.value), solve = g => { let a = -0.2, b = 0.4; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (g(m) > 0) a = m; else b = m; } return (a + b) / 2; }, d = r => 1 / (1 + r), P0 = y.map((q, i) => (1 + q) ** -(i + 1)), c1 = solve(m => (d(m + v) + d(m - v)) / 2 * d(y[0]) - P0[1]), c2 = solve(m => { const A = (d(m + 2 * v) + d(m)) / 2 * d(c1 + v), B = (d(m) + d(m - 2 * v)) / 2 * d(c1 - v); return (A + B) / 2 * d(y[0]) - P0[2]; }), R = [[y[0]], [c1 + v, c1 - v], [c2 + 2 * v, c2, c2 - 2 * v]], sh = x => (x < 0 ? '−' : '') + p2(Math.abs(x));
      f.plot.innerHTML = box(lines + R.flatMap((q, i) => q.map((x, j) => nd(X3[i], Y3[i][j], sh(x), ['today', 'year 1', 'year 2'][i], i === 0))).join(''));
      f.out.innerHTML = `<span>λ₁ = <b>${s1((c1 - y[0]) * 1e4)} bp</b></span><span>λ₂ = <b>${s1((c2 - c1) * 1e4)} bp</b></span>`;
      explain(f.calc, [
        ['First drift from the two-year zero:', T`\frac{1}{${F(1 + y[0], 4)}}\cdot\frac12\left[\frac{1}{${F(1 + c1 + v, 4)}} + \frac{1}{${F(1 + c1 - v, 4)}}\right] = ${F(P0[1], 5)} = \frac{1}{${F(1 + y[1], 4)}^2}`],
        ['Then the second from the three-year zero, and so on: bootstrapping of the drifts.', null],
        ['The drift is a mixture of expectations, risk premium and correction for convexity; it cannot be interpreted as a forecast.', null],
      ]);
    }
    upd();
  }

  function vizVas(root) {
    const f = frame(root, 'Vasicek: pulled back to the target', 'dr = k(θ − r)dt + σdw. Mean path, one-standard-deviation band and sample paths.');
    let sd = 4; button(f, 'New paths', () => { sd++; upd(); });
    const r = slider(f.ctr, { label: 'Short rate today', min: 0, max: 0.12, step: 0.0025, value: 0.05, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Target θ', min: 0, max: 0.14, step: 0.0025, value: 0.09, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Speed k', min: 0.005, max: 0.5, step: 0.005, value: 0.03, format: n3 }, upd);
    const s = slider(f.ctr, { label: 'Volatility (bp)', min: 0, max: 250, step: 5, value: 120, format: n0 }, upd);
    function upd() {
      const v = s.value / 1e4, X = linspace(0, 30, 90), M = x => t.value + (r.value - t.value) * Math.exp(-k.value * x), S = x => v * Math.sqrt((1 - Math.exp(-2 * k.value * x)) / (2 * k.value)), R = rng(sd * 5), path = () => { let x = r.value; return X.map((q, i) => { if (i) x += k.value * (t.value - x) / 3 + v * Math.sqrt(1 / 3) * normal(R); return [q, x]; }); }, A = [path(), path()], all = X.flatMap(x => [M(x) + 1.6 * S(x), M(x) - 1.6 * S(x)]);
      draw(f.plot, { height: 240, x: { domain: [0, 30], label: 'Years', format: n0 }, y: { domain: [Math.min(...all) - 0.01, Math.max(...all) + 0.01], label: 'Short rate', format: p0 }, series: [band(X, x => M(x) - S(x), x => M(x) + S(x), C1), ...A.map(a => ({ type: 'line', data: a, color: MUTED, width: 1.4 })), { type: 'hline', value: t.value, color: C2 }, { type: 'line', data: X.map(x => [x, M(x)]), color: C1, width: 3 }].flat() });
      f.out.innerHTML = `<span>Half-life: <b>${n1(Math.log(2) / k.value)} years</b></span><span>In 10 years: expected <b>${p2(M(10))}</b> ± <b>${p2(S(10))}</b> (without mean reversion ± ${p2(v * Math.sqrt(10))})</span>`;
      explain(f.calc, [
        ['Expected rate in 10 years:', T`${F(r.value, 4)}\,e^{-${F(k.value, 3)}\cdot 10} + ${F(t.value, 4)}\,(1 - e^{-${F(k.value, 3)}\cdot 10}) = ${P(M(10), 2)}`],
        ['Standard deviation:', T`\sqrt{\frac{${F(v, 4)}^2}{2\cdot ${F(k.value, 3)}}\left(1 - e^{-2\cdot ${F(k.value, 3)}\cdot 10}\right)} = ${P(S(10), 2)}`],
        ['Half-life, the time in which half of the distance is covered:', T`\frac{\ln 2}{k} = ${F(Math.log(2) / k.value, 1)}\text{ years}`],
      ]);
    }
    upd();
  }

  function vizVt(root) {
    const f = frame(root, 'The Vasicek tree does not recombine by itself', 'Monthly steps; the drift depends on the rate reached, so up–down and down–up give different rates.');
    const k = slider(f.ctr, { label: 'Speed k', min: 0, max: 1, step: 0.01, value: 0.4, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility (bp)', min: 40, max: 250, step: 5, value: 120, format: n0 }, upd);
    function upd() {
      const r0 = 0.05, th = 0.09, h = 1 / 12, v = s.value / 1e4 * Math.sqrt(h), g = r => r + k.value * (th - r) * h, u = g(r0) + v, d = g(r0) - v, uu = g(u) + v, ud = g(u) - v, du = g(d) + v, dd = g(d) - v, E = g(g(r0)), mid = (ud + du) / 2;
      const Vr = r0 + 0; let vr = 0; vr = v * v * (1 + (1 - k.value * h) ** 2); const a = 0.5;
      const S2 = Math.sqrt(vr), solve = (from, z0) => { const m = g(from), q = (m - E); let x = (m - z0); const w = v * v / (x) + (m - z0); return { x: z0 + w + 0, p: x / w }; };
      const up = solve(u, E), dn = (() => { const x = E - g(d), w = v * v / x + x; return { x: E - w, p: x / w }; })();
      f.plot.innerHTML = table(['Path', 'Simple tree', 'Recombining tree', 'Probability of the last step'], [['up, up', p3s(uu), p3s(up.x), p1(up.p)], ['up, down', p3s(ud), p3s(E), p1(1 - up.p)], ['down, up', p3s(du), p3s(E), p1(1 - dn.p)], ['down, down', p3s(dd), p3s(dn.x), p1(dn.p)]], [1, 2]);
      f.out.innerHTML = `<span>Gap between the middle nodes: <b>${n2(Math.abs(ud - du) * 1e4)} bp</b></span>`;
      explain(f.calc, [
        ['Middle node set to the expected rate after two steps:', T`E[r_2] = ${P(E, 3)}`],
        ['The outer node and the probability are chosen so that mean and standard deviation from each node are right (here from the up node):', T`p\,x + (1-p)\cdot ${F(E * 100, 3)} = ${F(g(u) * 100, 3)},\quad \sqrt{p(1-p)}\,(x - ${F(E * 100, 3)}) = ${F(v * 100, 3)}`],
        ['Result:', T`x = ${P(up.x, 3)},\quad p = ${F(up.p, 4)}`],
      ]);
    }
    const p3s = x => (x < 0 ? '−' : '') + (Math.abs(x) * 100).toFixed(3) + '%';
    upd();
  }

  KT.chapter({
    id: 'frm2mr/drift', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 13',
    title: 'The Art of Term Structure Models: Drift',
    lead: 'Four models, each repairing the weakness of its predecessor. The first says: rates wander aimlessly. The second: they drift upwards. The third: the drift is whatever the market curve requires. And the fourth: whoever strays too far is pulled back. They are easy to tell apart if one always asks the same question: what stands in front of dt?',
    tex: T`dr = \htmlClass{c-beta}{(\text{drift})}\,dt + \htmlClass{c-prem}{\sigma}\,dw:\quad 0,\ \ \lambda,\ \ \lambda_t,\ \ k(\theta - r)`,
    legend: [['c-beta', 'what the four models differ in'], ['c-prem', 'constant volatility in this chapter']],
    story: [
      ['dr-m1', '<path d="M10 32 H110" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/><path d="M10 32 L24 22 L36 36 L50 26 L64 44 L78 34 L92 48 L108 40" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'No drift', 'Aimless wandering'],
      ['dr-m2', '<path d="M10 52 L110 16" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/><path d="M10 52 L26 38 L40 46 L56 26 L72 36 L90 14 L108 20" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Constant drift', 'A premium upwards'],
      ['dr-hl', '<path d="M10 50 L34 42 L58 22 L82 18 L108 30" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="34" cy="42" r="6" fill="var(--hero-accent)"/><circle cx="58" cy="22" r="6" fill="var(--hero-accent)"/><circle cx="82" cy="18" r="6" fill="var(--hero-accent)"/>', 'Ho–Lee', 'Fits every price'],
      ['dr-vas', '<path d="M10 18 H110" stroke="currentColor" stroke-width="4"/><path d="M10 56 C30 24 60 20 110 19" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Vasicek', 'Back to the target'],
    ],
    secs: [
      ['dr-theory', '0. Theory', 'What stands in front of dt?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>dr</b><p>Change of the short rate in a tiny interval.</p></div>
<div><b>dw</b><p>Normal random number with mean 0 and standard deviation √dt.</p></div>
<div><b>Drift</b><p>Expected change per year.</p></div>
<div><b>Basis point volatility</b><p>Standard deviation of rate changes per year, in basis points.</p></div>
<div><b>Equilibrium model</b><p>Parameters from economics or statistics; does not fit the curve exactly.</p></div>
<div><b>Arbitrage-free model</b><p>Matches the prices of chosen bonds exactly.</p></div>
<div><b>Mean reversion</b><p>Pull towards a long-run level.</p></div>
<div><b>Half-life</b><p>Time until half the distance to the target is covered.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Oldřich Vašíček, a mathematician who had fled Prague in 1968, published his model in 1977 while working for a bank in California. Thomas Ho and Sang-Bin Lee turned the question round in 1986: instead of explaining the curve, take it as given. Practically all trading desks followed them. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: add a term, look at the curve</h3>
<p>For each model one asks three questions: how does the tree look, what distribution does the rate have in T years, and what curve shapes are possible? The drift determines the shape, volatility the convexity.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Normally distributed rates.</b> Simple, but negative rates have a positive probability. Since 2014 that has no longer been regarded as absurd, but the amount remains questionable.</p>
<p><b>2. One factor.</b> All rates move together; curve trades cannot be valued with it.</p>
<p><b>3. Volatility independent of the level.</b> The <a href="#/frm2mr/volmodels">next chapter</a> relaxes this.</p>
</div>`],
      ['dr-m1', '1. No drift', 'Aimless wandering', T`
<viz vizM12>
<h3>What to do about negative rates?</h3>
<ul>
<li>Set them to zero in the tree (shadow rate): the distribution piles up at zero.</li>
<li>Take a different distribution (lognormal, square root).</li>
<li>Accept them if the value of the security hardly depends on them. A put on long bonds does not, an interest rate floor does.</li>
</ul>`],
      ['dr-m2', '2. Constant drift', 'A premium upwards', T`
<viz vizCurve>
<p>λ can be read as a risk premium, or as a mixture of premium and expected change. An unchanged constant for thirty years is not very plausible as an expectation.</p>`],
      ['dr-hl', '3. Ho–Lee', 'Fits every price', T`
<viz vizHl>
<table class="t"><thead><tr><th></th><th>Arbitrage-free model</th><th>Equilibrium model</th></tr></thead><tbody>
<tr><td>Strength</td><td>quotes customers’ options consistently with bonds used for hedging</td><td>says which bonds are dear or cheap</td></tr>
<tr><td>Weakness</td><td>adopts mispricings; parameters change daily</td><td>does not reproduce market prices</td></tr>
<tr><td>Suitable for</td><td>valuing derivatives, market making</td><td>relative value, long-term simulation</td></tr>
</tbody></table>
<p>Even a perfect fit to the curve does not guarantee that the model describes changes correctly. An arbitrage-free model with a bad volatility assumption gives wrong option prices.</p>`],
      ['dr-vas', '4. Vasicek', 'Back to the target', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Expected rate</span>$$E[r_T] = r_0e^{-kT} + \theta(1 - e^{-kT})$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Standard deviation</span>$$\sqrt{\frac{\sigma^2}{2k}\left(1 - e^{-2kT}\right)}$$</div></div>
<viz vizVas>
<p>With the constant risk premium λ the risk-neutral target is <b>θ = r∞ + λ/k</b>: the long-run level plus premium. Effects of mean reversion:</p>
<ul><li>Volatility of long rates is lower than that of short ones: the term structure of volatility falls, as observed.</li><li>Long rates are less influenced by convexity.</li><li>News influences short rates more strongly; without mean reversion every shock would shift the entire curve in parallel.</li></ul>
<viz vizVt>`],
      ['dr-prac', 'In practice', 'Which model for which job?', T`
<ol class="steps">
<li><b>Describe the security</b><span class="who">trader</span><p>Bermudan swaption, 10 years, for a customer.</p></li>
<li><b>Choose the class</b><span class="who">quant</span><p>Arbitrage-free: it will be hedged with swaps.</p></li>
<li><b>Estimate mean reversion</b><span class="who">quant</span><p>From swaption volatilities of different maturities: k = 0.03.</p></li>
<li><b>Match the curve</b><span class="who">system</span><p>Time-dependent drift added to Vasicek (Hull–White).</p></li>
<li><b>Calibrate volatility</b><span class="who">system</span><p>To the most liquid European swaptions.</p></li>
<li><b>Check negative rates</b><span class="who">validation</span><p>Contribution to value 0.4%: tolerable.</p></li>
<li><b>Compare with a second model</b><span class="who">validation</span><p>Two factors: 2% price difference as a reserve.</p></li>
<li><b>Monitor</b><span class="who">risk manager</span><p>Do parameters jump from day to day?</p></li>
</ol>`],
    ],
    viz: { vizM12, vizCurve, vizHl, vizVas, vizVt },
    qa: [
      ['Compare Model 1 and Model 2.', 'In Model 1 the short rate changes only by a random term with constant volatility; its expected value stays at the present level, and the spot curve can only fall because of convexity. Model 2 adds a constant drift, interpreted as risk premium and expected change, which allows rising curves. In both models the rate is normally distributed with a standard deviation of σ√T.', ['no drift versus λ', 'curve shape', 'σ√T']],
      ['What does the Ho–Lee model change, and is that an advantage?', 'The drift may be different in every period and is chosen so that the model prices all given bonds exactly. This makes it arbitrage-free, which is necessary for quoting derivatives consistently with hedging instruments. However, it does not explain the curve; it takes over errors in market prices, and drifts have no economic meaning.', ['λ depends on time', 'exact fit', 'no explanation']],
      ['Describe the Vasicek model and its effects.', 'The drift is proportional to the distance between a target and the current rate, so the rate reverts to the target. The expected rate in T years is a weighted average of the current rate and target. The standard deviation grows less than with the square root of time and approaches a limit. Hence volatilities of long rates are lower than those of short ones.', ['k(θ − r)', 'weighted average', 'falling volatility']],
      ['What is the half-life, and what does it say about news?', 'It is the time in which the expected distance to the target halves, ln 2 divided by the speed of mean reversion. A small speed means a long half-life: information has a long-lasting effect on rate expectations. A high speed means that shocks quickly lose importance.', ['ln 2/k', 'small k = long effect']],
      ['How does one deal with negative interest rates in normal models?', 'One can set negative rates in the tree to zero, which defines a shadow rate, or choose another distribution. One may also accept them if the security’s value is little affected. The choice depends on the security: for floors and other contracts paying at low rates, the treatment is decisive.', ['set to zero', 'other distribution', 'depends on the security']],
    ],
    probs: [
      ['Model 1 (3 points)', 'r₀ = 5%, σ = 1.2%, monthly steps. Up and down node after a month? Standard deviation after ten years?', [
        ['Step', T`$$1.2\%\sqrt{1/12} = 34.6\ \text{bp}$$`],
        ['Nodes', T`$$5.346\%;\quad 4.654\%$$`],
        ['Ten years', T`$$1.2\%\sqrt{10} = 3.79\%$$`]]],
      ['Model 2 (2 points)', 'In addition λ = 0.36% a year. Nodes after a month? Expected rate after five years?', [
        ['Nodes', T`$$5 + 0.03 \pm 0.346:\ 5.376\%;\ 4.684\%$$`],
        ['Five years', T`$$5 + 1.8 = 6.8\%$$`]]],
      ['Vasicek (4 points)', 'r₀ = 5%, θ = 9%, k = 0.03, σ = 1.2%. Half-life, expected rate and standard deviation in 10 years? First monthly step?', [
        ['Half-life', T`$$\ln 2/0.03 = 23.1\ \text{years}$$`],
        ['Expected', T`$$5e^{-0.3} + 9(1 - e^{-0.3}) = 6.04\%$$`],
        ['Standard deviation', T`$$\sqrt{\tfrac{0.012^2}{0.06}(1 - e^{-0.6})} = 3.29\%$$`],
        ['Month', T`$$5 + 0.03\cdot\tfrac{4}{12} \pm 0.346 = 5.356\%;\ 4.664\%$$`]]],
      ['Target with risk premium (2 points)', 'Long-run rate 5.5%, risk premium 0.15% a year, k = 0.04. θ?', [
        ['θ', T`$$5.5 + \tfrac{0.15}{0.04} = 9.25\%$$`]]],
      ['Curve (3 points)', 'Model 2: r₀ = 4%, λ = 0.2%, σ = 1%. Spot rate 5, 20 years (approximation)? What would Model 1 give at 20?', [
        ['5 years', T`$$4 + 0.5 - 0.042 = 4.46\%$$`],
        ['20 years', T`$$4 + 2 - 0.667 = 5.33\%$$`],
        ['Model 1', T`$$3.33\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Quant Ferrante describes the short rate with a Vasicek model: r₀ = 3%, risk-neutral target θ = 6%, k = 0.08, σ = 1.0% a year. A trader uses the Ho–Lee model for options on the same bonds and praises its perfect fit to the curve. A portfolio manager wants to know which bonds are cheap, and asks both for advice.</p>',
    mcq: [
      ['Case: the half-life in Ferrante’s model is:', ['8.7 years', '12.5 years', '6.0 years', '0.08 years'], 0, 'ln 2 / 0.08 = 8.66. The value 12.5 is 1/k, after which 63% of the distance has been covered.'],
      ['Case: the expected short rate in five years (risk-neutral) is:', ['3.99%', '4.50%', '3.24%', '6.00%'], 0, '3e^(−0.4) + 6(1 − e^(−0.4)) = 2.011 + 1.978.'],
      ['Case: the standard deviation of the rate in five years is:', ['1.86%', '2.24%', '1.00%', '5.00%'], 0, '√(0.0001/0.16 · (1 − e^(−0.8))) = 1.855%. Without mean reversion it would be 2.24%.'],
      ['Case: for the question of the portfolio manager, more suitable is:', ['Ferrante’s model, since the trader’s model regards all bonds as correctly priced', 'the Ho–Lee model', 'both equally', 'neither, since models do not price bonds'], 0, 'An arbitrage-free model takes market prices as given and cannot say that they are wrong.'],
      ['The spot curve in Model 1 is:', ['slightly falling', 'rising', 'exactly flat', 'arbitrary'], 0, 'The expected rate is constant, and convexity lowers long rates.'],
      ['The parameter that distinguishes Model 2 from Model 1 is:', ['a constant drift', 'a time-dependent volatility', 'mean reversion', 'a lognormal distribution'], 0, 'It is usually understood as a risk premium.'],
      ['In the Ho–Lee model, the tree is:', ['recombining, because the drift depends only on time', 'non-recombining', 'only possible with two steps', 'identical to that of Vasicek'], 0, 'Up–down and down–up receive the same drifts. With Vasicek the drift depends on the rate.'],
      ['A high mean reversion speed means that:', ['economic news quickly loses influence on expected rates', 'news has a long-lasting effect', 'volatility is zero', 'the half-life is long'], 0, 'The half-life is short, and distant expectations hardly change.'],
      ['Volatility of long-term rates in the Vasicek model compared with short-term ones is:', ['lower', 'higher', 'equal', 'undefined'], 0, 'Shocks to the short rate are only temporary. In Models 1, 2 and Ho–Lee all rates have the same volatility.'],
      ['Standard deviation of the short rate after four years with σ = 0.9% and no mean reversion:', ['1.8%', '3.6%', '0.9%', '0.45%'], 0, '0.9% · √4.'],
      ['Setting negative rates in a tree to zero leads to:', ['a concentration of probability at zero', 'higher volatility', 'a non-recombining tree', 'a normal distribution'], 0, 'All nodes that would be negative now lie at zero; the distribution is no longer normal.'],
      ['Long-run rate 4%, risk premium 0.1% a year, k = 0.05. The risk-neutral target θ is:', ['6.0%', '4.1%', '4.5%', '2.0%'], 0, '4 + 0.1/0.05. A small premium has a considerable effect when mean reversion is slow.'],
    ],
    sum: {
      formulas: [['Model 1, 2', T`$dr=\lambda dt+\sigma dw$`, 'Model 1: λ = 0'], ['Ho–Lee', T`$dr=\lambda_tdt+\sigma dw$`, 'arbitrage-free'], ['Vasicek', T`$dr=k(\theta-r)dt+\sigma dw$`, 'θ = r∞ + λ/k'], ['half-life', T`$\ln2/k$`, '']],
      mistakes: [['σ·T.', 'σ√T.'], ['θ = expected real rate.', 'Contains the risk premium.'], ['Ho–Lee drift = forecast.', 'Only a fit.'], ['Vasicek avoids negative rates.', 'It does not.']],
      terms: [['Hull–White', 'Vasicek with time-dependent drift'], ['Bermudan', 'exercisable on several dates'], ['shadow rate', 'theoretical rate, of which only the positive part is seen'], ['factor', 'source of randomness'], ['floor', 'pays if rates fall below a limit']],
      goals: [['Tree without drift, rate change', '<a href="#dr-m1">Part 1</a>, T1, T5, P1'], ['Constant drift, curve', '<a href="#dr-m2">Part 2</a>, P2, P5'], ['Ho–Lee, two model classes', '<a href="#dr-hl">Part 3</a>, T2'], ['Vasicek, half-life, tree', '<a href="#dr-vas">Part 4</a>, T3, T4, P3, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/shortrate">The Evolution of Short Rates and the Shape of the Term Structure</a>. Next: <a href="#/frm2mr/volmodels">The Art of Term Structure Models: Volatility and Distribution</a>.',
    },
    defs: { r0: ['Short rate today', ''], la: ['Drift per year', 'Often a risk premium.'], lt: ['Time-dependent drift', ''], k: ['Speed of mean reversion', ''], th: ['Target rate (risk-neutral)', ''], s: ['Volatility of the short rate a year', 'In absolute terms, e.g. 1.2%.'], dw: ['Random term', 'Standard deviation √dt.'], rh: ['Spot rate for maturity T', ''], E: ['Expected value', ''] },
    symbols: [['r_0', 'r0'], [T`\lambda`, 'la'], [T`\lambda_t`, 'lt'], ['k', 'k'], [T`\theta`, 'th'], [T`\sigma`, 's'], ['dw', 'dw'], [T`\hat r(T)`, 'rh'], ['E', 'E']],
    terms: [['recombining', 'Different paths meet at the same node.'], ['swaption', 'Option on a swap.'], ['relative value', 'Comparison of prices of similar securities.']],
  });
})();
