/* FRM Part II · Market Risk · The Vasicek and Gauss+ Models
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N2p = [['αᵣ', 1.0547], ['αₘ', 0.6358], ['αₗ', 0.0165]];
  function vizVas(root) {
    const f = frame(root, 'Vasicek: curve and volatilities', 'Risk-neutral parameters. Left curve: spot rates; right: volatility of spot rates by maturity.');
    const k = slider(f.ctr, { label: 'Mean reversion k', min: 0.01, max: 0.6, step: 0.01, value: 0.12, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'Target θ', min: 0.01, max: 0.09, step: 0.0025, value: 0.045, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Short rate', min: 0, max: 0.09, step: 0.0025, value: 0.03, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility σ (bp)', min: 20, max: 200, step: 5, value: 110, format: n0 }, upd);
    function upd() {
      const K = k.value, v = s.value / 1e4, B = T0 => (1 - Math.exp(-K * T0)) / K, y = T0 => { const b = B(T0), A = (t.value - v * v / 2 / K / K) * (b - T0) - v * v * b * b / 4 / K; return (b * r.value - A) / T0; }, X = linspace(0.1, 30, 60), Y = X.map(x => [x, y(x)]), V = X.map(x => [x, v * B(x) / x]), all = Y.map(q => q[1]);
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 150, x: { domain: [0, 30], label: 'Maturity', format: n0 }, y: { domain: [Math.min(...all) - 0.003, Math.max(...all) + 0.003], label: 'Spot rate', format: p1 }, series: [{ type: 'line', data: Y, color: C1, width: 3 }] });
      draw(f.plot.querySelector('.b'), { height: 140, x: { domain: [0, 30], label: 'Maturity', format: n0 }, y: { domain: [0, v * 1e4 * 1.1], label: 'Volatility (bp)', format: n0 }, series: [{ type: 'line', data: V.map(q => [q[0], q[1] * 1e4]), color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Half-life: <b>${n1(Math.LN2 / K)} years</b></span><span>10 years: <b>${(y(10) < 0 ? '−' : '') + p2(Math.abs(y(10)))}</b>, volatility <b>${n0(v * B(10) / 10 * 1e4)} bp</b></span>`;
      explain(f.calc, [
        ['Sensitivity to the short rate:', T`B(10) = \frac{1 - e^{-${F(K, 2)}\cdot 10}}{${F(K, 2)}} = ${F(B(10), 3)}`],
        ['Volatility of the ten-year rate:', T`\sigma\,\frac{B(10)}{10} = ${F(s.value, 0)}\cdot ${F(B(10) / 10, 3)} = ${F(v * B(10) / 10 * 1e4, 0)}\text{ bp}`],
        ['Volatility always falls with maturity. In reality it is highest at 2 to 7 years; the Vasicek model cannot produce this hump.', null],
      ]);
    }
    upd();
  }

  function vizCas(root) {
    const f = frame(root, 'Cascade: a shock travels through three factors', 'Deviations from the starting state. The short factor follows the medium one, which follows the long one.');
    const a = slider(f.ctr, { label: 'Shock to the medium factor (bp)', min: -100, max: 100, step: 10, value: 0, format: s0 }, upd);
    const b = slider(f.ctr, { label: 'Shock to the long factor (bp)', min: -100, max: 100, step: 10, value: 100, format: s0 }, upd);
    const S = N2p.map(([n, v]) => slider(f.ctr, { label: 'Speed ' + n, min: v < 0.1 ? 0.0005 : 0.01, max: v < 0.1 ? 0.2 : 2, step: v < 0.1 ? 0.0005 : 0.01, value: v, format: v < 0.1 ? n4 : n2 }, upd));
    function upd() {
      let r = 0, m = a.value, l = b.value; const R = [[0, r]], M = [[0, m]], L = [[0, l]], h = 0.02; for (let i = 1; i <= 750; i++) { const dr = -S[0].value * (r - m) * h, dm = -S[1].value * (m - l) * h, dl = -S[2].value * l * h; r += dr; m += dm; l += dl; if (i % 5 === 0) { R.push([i * h, r]); M.push([i * h, m]); L.push([i * h, l]); } } const all = R.concat(M, L).map(q => q[1]);
      const pk = R.reduce((x, q) => Math.abs(q[1]) > Math.abs(x[1]) ? q : x, [0, 0]);
      draw(f.plot, { height: 210, x: { domain: [0, 15], label: 'Years after the shock', format: n0 }, y: { domain: [Math.min(0, ...all) - 5, Math.max(0, ...all) + 5], label: 'Deviation (bp)', format: n0 }, legend: [{ label: 'short r', color: C1 }, { label: 'medium m', color: C2 }, { label: 'long l', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: L, color: C4, width: 3 }, { type: 'line', data: M, color: C2, width: 3 }, { type: 'line', data: R, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Half-lives: ${S.map((s, i) => `${N2p[i][0]} <b>${n1(Math.LN2 / s.value)}</b>`).join(', ')} years</span><span>Short rate reacts most after <b>${n1(pk[0])} years</b> (${s0(pk[1])} bp)</span>`;
      explain(f.calc, [
        ['The short rate has no random term of its own: the central bank sets it, and it follows expectations.', T`dr = -\alpha_r(r - m)\,dt`],
        ['News about long-run inflation (l) thus first moves expectations for the next years (m) and only then the policy rate (r).', null],
      ]);
    }
    upd();
  }

  function vizStep(root) {
    const f = frame(root, 'One step of the model by hand', 'Parameters: αᵣ = 1.0547, αₘ = 0.6358, αₗ = 0.0165, σₘ = 109.2 bp, σₗ = 96.4 bp, ρ = 0.2, μ = 10.055%. Step: one month.');
    const r = slider(f.ctr, { label: 'r', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'm', min: 0, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'l', min: 0, max: 0.08, step: 0.0025, value: 0.05, format: p2 }, upd);
    const a = slider(f.ctr, { label: 'dW¹ (std of a month: 0.289)', min: -0.8, max: 0.8, step: 0.05, value: 0.2, format: s2 }, upd);
    const b = slider(f.ctr, { label: 'dW²', min: -0.8, max: 0.8, step: 0.05, value: -0.1, format: s2 }, upd);
    function upd() {
      const h = 1 / 12, [x, y, z] = [r, m, l].map(q => q.value * 100), dr = 1.0547 * (y - x) * h, dm = 0.6358 * (z - y) * h + 1.092 * (0.2 * a.value + Math.sqrt(0.96) * b.value), dl = 0.0165 * (10.055 - z) * h + 0.964 * a.value;
      f.plot.innerHTML = table(['Factor', 'Now', 'Pull', 'Random', 'New'], [['short r', n3(x) + '%', s3(1.0547 * (y - x) * h), 'none', n3s(x + dr) + '%'], ['medium m', n3(y) + '%', s3(0.6358 * (z - y) * h), s3(1.092 * (0.2 * a.value + Math.sqrt(0.96) * b.value)), n3s(y + dm) + '%'], ['long l', n3(z) + '%', s3(0.0165 * (10.055 - z) * h), s3(0.964 * a.value), n3s(z + dl) + '%']]);
      f.out.innerHTML = `<span>All factors use the values at the beginning of the step</span>`;
      explain(f.calc, [
        ['Short factor:', T`\Delta r = \frac{1.0547\,(${F(y, 2)} - ${F(x, 2)})}{12} = ${F(dr, 3)}`],
        ['Medium factor:', T`\Delta m = \frac{0.6358\,(${F(z, 2)} - ${F(y, 2)})}{12} + 1.092\,(0.2\cdot ${FP(a.value, 2)} + 0.980\cdot ${FP(b.value, 2)}) = ${F(dm, 3)}`],
        ['Long factor:', T`\Delta l = \frac{0.0165\,(10.055 - ${F(z, 2)})}{12} + 0.964\cdot ${FP(a.value, 2)} = ${F(dl, 3)}`],
      ]);
    }
    const s3 = x => (x < 0 ? '−' : '+') + Math.abs(x).toFixed(3), n3s = x => (x < 0 ? '−' : '') + Math.abs(x).toFixed(3);
    upd();
  }

  // forward-rate loadings of m and l
  const load = (ar, am, al, t) => { const e = Math.exp, g = (a, b) => Math.abs(a - b) < 1e-4 ? t * e(-a * t) : (e(-b * t) - e(-a * t)) / (a - b); const m = ar * g(ar, am); const l = am * ar * ((ar - am) && (al - am) ? (e(-ar * t) / ((am - ar) * (al - ar)) + e(-am * t) / ((ar - am) * (al - am)) + e(-al * t) / ((ar - al) * (am - al))) : 0); return [m, l]; };
  function vizHump(root) {
    const f = frame(root, 'The hump in volatility', 'Volatility of instantaneous forward rates: Gauss+ against a Vasicek model with the same volatility at 30 years.');
    const sm = slider(f.ctr, { label: 'σₘ (bp)', min: 0, max: 200, step: 1, value: 109, format: n0 }, upd);
    const sl = slider(f.ctr, { label: 'σₗ (bp)', min: 0, max: 200, step: 1, value: 96, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'ρ', min: -0.9, max: 0.9, step: 0.1, value: 0.2, format: n1 }, upd);
    function upd() {
      const g = t => { const [m, l] = load(1.0547, 0.6358, 0.0165, t); return Math.sqrt(Math.max(0, (m * sm.value) ** 2 + (l * sl.value) ** 2 + 2 * r.value * m * l * sm.value * sl.value)); }, X = linspace(0, 30, 90), Y = X.map(t => [t, g(t)]), pk = Y.reduce((a, q) => q[1] > a[1] ? q : a), v30 = g(30), k = 0.03;
      draw(f.plot, { height: 210, x: { domain: [0, 30], label: 'Maturity', format: n0 }, y: { domain: [0, Math.max(20, pk[1], v30 * Math.exp(k * 30)) * 1.1], label: 'Volatility (bp a year)', format: n0 }, legend: [{ label: 'Gauss+', color: C1 }, { label: 'Vasicek, k = 0.03', color: MUTED }], series: [{ type: 'line', data: X.map(t => [t, v30 * Math.exp(k * (30 - t))]), color: MUTED, width: 2 }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [pk], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>1 year <b>${n0(g(1))}</b>, 5 years <b>${n0(g(5))}</b>, 10 years <b>${n0(g(10))}</b>, 30 years <b>${n0(g(30))} bp</b></span><span>Peak at <b>${n1(pk[0])} years</b></span>`;
      explain(f.calc, [
        ['The very short end is calm, because the central bank moves predictably. News mostly affects the next few years, and at the far end mean reversion calms it again.', null],
        ['Since two sources of randomness exist, maturities no longer move in perfect unison: the model also permits changes of slope.', null],
      ]);
    }
    upd();
  }

  function vizHedge(root) {
    const f = frame(root, 'Hedging within the model', 'A 10-year zero is hedged with one or two other zeros. Shock to the factors, result by method (per 100 market value).');
    const a = slider(f.ctr, { label: 'Shock to m (bp)', min: -50, max: 50, step: 5, value: 20, format: s0 }, upd);
    const b = slider(f.ctr, { label: 'Shock to l (bp)', min: -50, max: 50, step: 5, value: 5, format: s0 }, upd);
    const I = T0 => { let m = 0, l = 0; const n = 200, h = T0 / n; for (let i = 0; i < n; i++) { const q = load(1.0547, 0.6358, 0.0165, (i + 0.5) * h); m += q[0] * h; l += q[1] * h; } return [m, l]; }, D = { 2: I(2), 5: I(5), 10: I(10), 30: I(30) };
    function upd() {
      const c = T0 => -(D[T0][0] * a.value + D[T0][1] * b.value) / 1e4, P0 = 100 * c(10), w5 = 10 / 5, det = D[2][0] * D[30][1] - D[30][0] * D[2][1], x = (D[10][0] * D[30][1] - D[30][0] * D[10][1]) / det, y = (D[2][0] * D[10][1] - D[10][0] * D[2][1]) / det, one = 100 * (c(10) - w5 * c(5)), two = 100 * (c(10) - x * c(2) - y * c(30));
      f.plot.innerHTML = table(['Method', 'Sold per 100', 'Result'], [['Unhedged', '–', s2(P0)], ['Duration, with the 5-year zero', n0(100 * w5) + ' of 5 years', s2(one)], ['Two factors, with 2 and 30 years', `${n1(100 * x)} of 2 years, ${n1(100 * y)} of 30 years`, s2(two)]], [2]);
      f.out.innerHTML = `<span>Sensitivity of the 10-year zero to m: <b>${n2(D[10][0])}</b>, to l: <b>${n2(D[10][1])}</b></span>`;
      explain(f.calc, [
        ['The hedge amounts solve two equations:', T`\begin{aligned} ${F(D[2][0], 2)}\,x + ${F(D[30][0], 2)}\,y &= ${F(D[10][0], 2)}\\ ${F(D[2][1], 2)}\,x + ${F(D[30][1], 2)}\,y &= ${F(D[10][1], 2)}\end{aligned}`],
        ['Two random sources require two hedging instruments. A duration hedge assumes that all rates move equally.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/gaussplus', level: 'F2',
    kicker: 'FRM Part II · Market Risk · New reading',
    title: 'The Vasicek and Gauss+ Models',
    lead: 'The central bank sets the shortest rate and moves it predictably. The greatest unrest is found in the rates for the next few years, about which opinion changes daily. And the long end depends on distant beliefs about inflation. A model with one factor cannot show this; the Gauss+ model with three linked factors can.',
    tex: T`\begin{aligned} dr &= -\alpha_r(r - \htmlClass{c-beta}{m})\,dt\\ dm &= -\alpha_m(m - \htmlClass{c-prem}{l})\,dt + \dots\end{aligned}`,
    legend: [['c-beta', 'medium factor: policy of the next years'], ['c-prem', 'long factor: distant inflation and real rate']],
    story: [
      ['gp-mr', '<path d="M10 18 H110" stroke="currentColor" stroke-width="4"/><path d="M10 56 C30 24 60 20 110 19" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Mean reversion', 'The Vasicek building block'],
      ['gp-cas', '<circle cx="98" cy="16" r="11" fill="currentColor"/><circle cx="60" cy="32" r="11" fill="currentColor"/><circle cx="22" cy="48" r="11" fill="var(--hero-accent)"/><path d="M86 21 L72 27 M48 37 L34 43" stroke="currentColor" stroke-width="4"/>', 'Cascade', 'Long pulls medium pulls short'],
      ['gp-est', '<path d="M10 54 C24 30 36 14 52 14 C74 14 88 28 110 34" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><circle cx="26" cy="28" r="4" fill="currentColor"/><circle cx="50" cy="16" r="4" fill="currentColor"/><circle cx="82" cy="24" r="4" fill="currentColor"/>', 'Estimation', 'The hump in volatility'],
      ['gp-hed', '<rect x="12" y="14" width="96" height="14" fill="currentColor"/><rect x="12" y="36" width="42" height="14" fill="var(--hero-accent)"/><rect x="60" y="36" width="48" height="14" fill="var(--hero-accent)"/>', 'Hedging', 'Two factors, two instruments'],
    ],
    secs: [
      ['gp-theory', '0. Theory', 'From one factor to three', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Factor</b><p>Variable driving the entire curve.</p></div>
<div><b>Source of randomness</b><p>Independent shock (dW). Gauss+ has two.</p></div>
<div><b>α</b><p>Speed at which a factor follows its target.</p></div>
<div><b>Half-life</b><p>ln 2 divided by the speed.</p></div>
<div><b>μ</b><p>Long-run target, including a risk premium.</p></div>
<div><b>Cascade</b><p>Each factor aims at the next one.</p></div>
<div><b>Volatility hump</b><p>Medium-term rates fluctuate most.</p></div>
<div><b>Relative value</b><p>Searching for bonds that are cheap compared with the model.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>“Gauss” stands for the normal distribution, the “+” for a short rate without its own random term: two shocks, but three factors. Such models were developed on trading desks in the 1990s and 2000s; the new edition of the textbook by Tuckman and Serrat includes one of them as the standard model. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: imitate the central bank</h3>
<p>Central banks change rates in small announced steps, so today’s short rate is calm. New information concerns the path for the next two to five years. The model puts this news in the medium factor, which the short rate then follows slowly.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Normal distribution, constant volatility.</b> Negative rates are possible; volatility does not depend on the level.</p>
<p><b>2. Constant parameters.</b> They must be re-estimated regularly, and changing them means an unexpected result.</p>
<p><b>3. μ is risk-neutral.</b> A value of 10% is not a forecast: it includes the risk premium.</p>
</div>`],
      ['gp-mr', '1. Mean reversion', 'The Vasicek building block', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Bond price in the Vasicek model</span>$$P(T) = e^{A(T) - B(T)r_0},\qquad B(T) = \frac{1 - e^{-kT}}{k}$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">A(T)</span>$$A(T) = \left(\theta - \frac{\sigma^2}{2k^2}\right)(B - T) - \frac{\sigma^2B^2}{4k}$$</div></div>
<viz vizVas>
<p>The spot rate for infinite maturity is θ − σ²/2k², whatever the short rate is today. Introduction to the model: <a href="#/frm2mr/drift">Models of drift</a>.</p>`],
      ['gp-cas', '2. Cascade', 'Long pulls medium pulls short', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Short factor</span>$$dr = -\alpha_r(r - m)\,dt$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Medium factor</span>$$dm = -\alpha_m(m - l)\,dt + \sigma_m\left(\rho\,dW^1 + \sqrt{1-\rho^2}\,dW^2\right)$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Long factor</span>$$dl = -\alpha_l(l - \mu)\,dt + \sigma_l\,dW^1$$</div></div>
<viz vizCas>
<viz vizStep>`],
      ['gp-est', '3. Estimation', 'The hump in volatility', T`
<ol><li><b>Speeds α:</b> changes in all yields are regressed on those of the 2 and 10-year yield. One chooses the α for which the model gives the same betas. These do not depend on the volatilities.</li><li><b>σ_m, σ_l, ρ:</b> fitted to observed volatilities and correlations.</li><li><b>μ:</b> chosen so that the average curve is matched with the smallest squared error.</li></ol>
<viz vizHump>`],
      ['gp-hed', '4. Hedging', 'Two factors, two instruments', T`
<viz vizHedge>
<p>In the one-factor Vasicek model a 5-year zero would suffice: the ratio is B(10)/B(5) = 5.823/3.760 = 1.55 by market value, not 2.0 as with duration, since long yields move less.</p>
<p>Regression and principal components as alternatives without a model: <a href="#/frm2mr/reghedge4">Regression hedging and PCA</a>.</p>`],
      ['gp-prac', 'In practice', 'Relative value with Gauss+', T`
<ol class="steps">
<li><b>Estimate the parameters</b><span class="who">quant</span><p>Swap data of the last ten years.</p></li>
<li><b>Derive the factors daily</b><span class="who">system</span><p>m and l from the 2 and 10-year rate, r from the policy rate.</p></li>
<li><b>Calculate model rates</b><span class="who">system</span><p>For all maturities.</p></li>
<li><b>Look at deviations</b><span class="who">trader</span><p>7 years is 9 bp above the model.</p></li>
<li><b>Look for a reason</b><span class="who">trader</span><p>Large issue last week: temporary.</p></li>
<li><b>Trade</b><span class="who">trader</span><p>Receive 7 years, pay 2 and 10 years in the model ratio.</p></li>
<li><b>Set a limit</b><span class="who">risk manager</span><p>Close at 18 bp.</p></li>
<li><b>Check the model</b><span class="who">validation</span><p>Do deviations return to zero? Half-life 25 days.</p></li>
</ol>`],
    ],
    viz: { vizVas, vizCas, vizStep, vizHump, vizHedge },
    qa: [
      ['Describe the structure of the Gauss+ model.', 'Three factors are linked in a cascade. The short factor, representing the policy rate, reverts to the medium factor; the medium one, representing monetary policy of the next few years, to the long one; the long factor, representing distant inflation and real rates, to a constant. Medium and long factors have random terms that may be correlated. The short one has none.', ['r → m → l → μ', 'two random sources', 'r without a shock']],
      ['Why does the short factor have no random term?', 'The central bank sets the short rate and moves it in predictable steps towards the level it considers appropriate. Surprises therefore do not concern today’s rate but its future path, which is represented by the medium factor. This gives low volatility at the very short end, as observed.', ['set by the central bank', 'news in m', 'low volatility at the short end']],
      ['What can Gauss+ do that Vasicek cannot?', 'In the Vasicek model, volatility falls continuously with maturity and all rates are perfectly correlated. Gauss+ gives a hump-shaped volatility curve with a maximum at medium maturities, and because of two sources of randomness the slope of the curve can change independently of its level. Therefore it is suitable for hedges and relative value between maturities.', ['hump', 'imperfect correlation', 'slope changes']],
      ['How are the parameters estimated?', 'First the speeds are chosen so that the model gives the empirical betas of regressions of yields on the 2 and 10-year yields. Then volatilities and correlation are fitted to observed volatilities and covariances. Finally μ is determined so that the average yield curve is reproduced as well as possible.', ['α from betas', 'σ, ρ from volatilities', 'μ from the curve level']],
      ['How should μ be interpreted?', 'It is a risk-neutral parameter and contains the risk premium in addition to the expected long-run rate. With a very slow speed of mean reversion, even a small premium leads to a high value such as 10%. It is therefore not a forecast of interest rates.', ['risk-neutral', 'premium/α', 'not a forecast']],
    ],
    probs: [
      ['Vasicek price (4 points)', 'k = 0.12, θ = 4.5%, r₀ = 3%, σ = 110 bp. Five-year zero: B, A, price, rate?', [
        ['B', T`$$(1 - e^{-0.6})/0.12 = 3.760$$`],
        ['A', T`$$(0.045 - 0.0042)(3.760 - 5) - \tfrac{0.000121\cdot 14.14}{0.48} = -0.0542$$`],
        ['Price', T`$$e^{-0.0542 - 0.1128} = 0.846$$`],
        ['Rate', T`$$-\ln(0.846)/5 = 3.34\%$$`]]],
      ['Step in Gauss+ (4 points)', 'r = 3%, m = 4%, l = 5%; α = 1.0547; 0.6358; 0.0165; σ_m = 1.092%, σ_l = 0.964%, ρ = 0.2, μ = 10.055%. One month, dW¹ = 0.2, dW² = −0.1.', [
        ['r', T`$$3 + 1.0547\cdot\tfrac{1}{12} = 3.088\%$$`],
        ['m', T`$$4 + 0.053 + 1.092(0.04 - 0.098) = 3.990\%$$`],
        ['l', T`$$5 + 0.007 + 0.193 = 5.200\%$$`]]],
      ['Half-lives (2 points)', 'Half-lives of the three factors?', [
        ['r, m, l', T`$$\tfrac{0.693}{1.0547} = 0.66;\quad 1.09;\quad 42\ \text{years}$$`]]],
      ['Volatility (3 points)', 'Vasicek k = 0.12, σ = 110 bp. Volatility of the 1, 10 and 30-year rate? Standard deviation of the short rate in 5 years?', [
        ['Rates', T`$$110\cdot\tfrac{B(T)}{T}:\ 104;\ 64;\ 30\ \text{bp}$$`],
        ['Short rate', T`$$110\sqrt{\tfrac{1 - e^{-1.2}}{0.24}} = 188\ \text{bp}$$`]]],
      ['Hedge ratio (2 points)', 'B(10) = 5.823, B(5) = 3.760. Market value of the 5-year zero per 100 of the 10-year one? With duration?', [
        ['Model', T`$$155$$`],
        ['Duration', T`$$200:\ \text{overhedged}$$`]]],
    ],
    vignette: '<p><b>Case.</b> A hedge fund uses Gauss+ with half-lives of 0.7 years (r), 1.1 years (m) and 40 years (l). The policy rate is 2.0%, m = 3.0%, l = 3.8%. After an inflation report, the market revises expectations for the next two years by +30 bp, while distant expectations remain. A trader hedges 10-year bonds with 5-year bonds according to duration.</p>',
    mcq: [
      ['Case: the report corresponds in the model to a shock to:', ['the medium factor', 'the short factor', 'the long factor', 'μ'], 0, 'It concerns the expected policy of the next years. The short factor has no shock of its own.'],
      ['Case: the policy rate will subsequently in the model:', ['rise gradually', 'jump at once by 30 bp', 'fall', 'remain unchanged forever'], 0, 'It is pulled towards the higher medium factor.'],
      ['Case: the speed of the short factor is about:', ['0.99', '0.70', '1.43', '0.02'], 0, 'ln 2 / 0.7 = 0.99.'],
      ['Case: after this shock, compared with 10-year rates, 2-year rates rise:', ['more', 'less', 'equally', 'not at all'], 0, 'A shock to m fades quickly and hardly changes distant forward rates. The duration hedge assumes equal movements.'],
      ['The “+” in Gauss+ refers to:', ['a further factor without its own randomness', 'positive interest rates', 'an additional jump', 'a higher volatility'], 0, 'There are two sources of randomness and three factors.'],
      ['Which volatility structure does Gauss+ produce typically?', ['Hump with a maximum at medium maturities', 'Continuously falling', 'Continuously rising', 'Constant'], 0, 'The short end is controlled by the central bank, the long end calmed by mean reversion.'],
      ['In the Vasicek model the rate for infinite maturity is:', ['θ − σ²/2k²', 'θ', 'r₀', '0'], 0, 'It does not depend on today’s short rate; the deduction is the convexity effect.'],
      ['An estimated μ of 10% means:', ['target including a risk premium, not a forecast', 'expected short rate in a year', 'a calculation error', 'current inflation'], 0, 'With a long half-life the premium per year is divided by a very small number.'],
      ['The speeds α are estimated from:', ['regression betas of yield changes', 'the level of the curve', 'option prices only', 'inflation figures'], 0, 'Betas show how strongly a shock is transmitted to various maturities.'],
      ['Factor values: r = 2%, m = 3.2%, αᵣ = 1. Expected change of r in a month:', ['+10 bp', '+120 bp', '+1 bp', '−10 bp'], 0, '1 · 1.2% / 12.'],
      ['How many hedging instruments does one need for a complete hedge in Gauss+?', ['Two', 'One', 'Three', 'None'], 0, 'One per source of randomness. The short factor changes without surprises.'],
      ['A weakness shared by Vasicek and Gauss+ is:', ['volatility does not depend on the level of rates', 'they have no mean reversion', 'they do not permit bond prices to be calculated', 'they have only one factor'], 0, 'Both are normal models; negative rates are possible.'],
    ],
    sum: {
      formulas: [['Vasicek', T`$B=\tfrac{1-e^{-kT}}{k}$`, 'price e^(A − Br)'], ['volatility', T`$\sigma B/T$`, 'spot rate'], ['cascade', T`$r\to m\to l\to\mu$`, ''], ['half-life', T`$\ln2/\alpha$`, '']],
      mistakes: [['Updating m with the new r.', 'Values at the start of the step.'], ['Three shocks.', 'Two.'], ['μ as a forecast.', 'Contains the premium.'], ['Hedge by duration.', 'By factor sensitivities.']],
      terms: [['policy rate', 'rate set by the central bank'], ['instantaneous forward', 'forward rate for a very short period'], ['cascade', 'chain in which one follows the other'], ['receive', 'receive fixed in a swap'], ['issue', 'sale of new bonds']],
      goals: [['Vasicek, prices, volatility', '<a href="#gp-mr">Part 1</a>, P1, P4'], ['Structure of Gauss+, simulation', '<a href="#gp-cas">Part 2</a>, T1, T2, P2, P3'], ['Estimation, hump', '<a href="#gp-est">Part 3</a>, T3, T4, T5'], ['Hedging', '<a href="#gp-hed">Part 4</a>, P5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2mr/shape">Expectations, Risk Premium, Convexity and the Shape of the Curve</a>. Next: <a href="#/frm2mr/frtbfinal">FRTB: The Final Rules</a>.',
    },
    defs: { r: ['Short factor', 'Policy rate.'], m: ['Medium factor', 'Expected policy of the next years.'], l: ['Long factor', 'Distant inflation and real rate.'], ar: ['Speed of the short factor', ''], am: ['Speed of the medium factor', ''], al: ['Speed of the long factor', ''], mu: ['Long-run target (risk-neutral)', ''], rho: ['Correlation of the shocks', ''], W: ['Random shocks', 'Standard deviation √dt.'], B: ['Sensitivity of the logarithm of the price to the short rate', ''], k: ['Speed of mean reversion (Vasicek)', ''], th: ['Target rate (Vasicek)', ''], s: ['Volatility', ''] },
    symbols: [['m', 'm'], ['l', 'l'], [T`\alpha_r`, 'ar'], [T`\alpha_m`, 'am'], [T`\alpha_l`, 'al'], [T`\mu`, 'mu'], [T`\rho`, 'rho'], ['dW^1', 'W'], ['dW^2', 'W'], ['B(T)', 'B'], ['B(10)', 'B'], ['k', 'k'], [T`\theta`, 'th'], [T`\sigma`, 's']],
    terms: [['risk premium', 'Additional return for bearing risk.'], ['real rate', 'Interest rate after inflation.'], ['mean reversion', 'Pull towards a target.']],
  });
})();
