/* FRM Part I · Valuation and Risk Models · Applying Duration, Convexity and DV01
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const pv = (c, n, y) => { const q = 1 / (1 + y / 2); let s = 0; for (let i = 1; i <= 2 * n; i++) s += 50 * c * q ** i; return s + 100 * q ** (2 * n); };
  const dv = (c, n, y) => (pv(c, n, y - 0.0001) - pv(c, n, y + 0.0001)) / 2, du = (c, n, y) => dv(c, n, y) * 1e4 / pv(c, n, y), cx = (c, n, y) => (pv(c, n, y + 0.001) + pv(c, n, y - 0.001) - 2 * pv(c, n, y)) / 1e-6 / pv(c, n, y);
  function vizDv(root) {
    const f = frame(root, 'DV01 and duration by maturity', 'Bonds with semiannual coupons.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.12, step: 0.005, value: 0.04, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Yield', min: 0.01, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>'; const X = Array.from({ length: 30 }, (_, i) => i + 1), A = X.map(t => dv(c.value, t, y.value)), B = X.map(t => du(c.value, t, y.value)), D = A[n.value - 1], P0 = pv(c.value, n.value, y.value);
      draw(f.plot.querySelector('.a'), { height: 160, x: { domain: [0, 30], label: 'Years', format: n0 }, y: { domain: [0, Math.max(...A) * 1.15], label: 'DV01 per 100', format: n2 }, series: [{ type: 'line', data: X.map((t, i) => [t, A[i]]), color: C1, width: 3 }, { type: 'points', data: [[n.value, D]], color: C2, r: 6 }] });
      draw(f.plot.querySelector('.b'), { height: 160, x: { domain: [0, 30], label: 'Years', format: n0 }, y: { domain: [0, Math.max(...B) * 1.15], label: 'Effective duration', format: n0 }, series: [{ type: 'line', data: X.map((t, i) => [t, B[i]]), color: C4, width: 3 }, { type: 'points', data: [[n.value, B[n.value - 1]]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Price: <b>${n3(P0)}</b></span><span>DV01: <b>${n4(D)}</b> per 100 = <b>${n0(D * 1e4)}</b> per million</span><span>Duration: <b>${n2(B[n.value - 1])}</b></span>`;
      explain(f.calc, [
        ['DV01, from yields one basis point lower and higher:', T`-\frac{${F(pv(c.value, n.value, y.value + 0.0001), 5)} - ${F(pv(c.value, n.value, y.value - 0.0001), 5)}}{2} = ${F(D, 5)}`],
        ['Duration = relative change per 1 (100%) of yield:', T`D = \frac{DV01\cdot 10{,}000}{P} = \frac{${F(D * 1e4, 2)}}{${F(P0, 3)}} = ${F(B[n.value - 1], 2)}`],
        ['DV01 measures in currency and also depends on the price; duration measures in percent. For hedging one needs DV01, for comparing returns duration.', null],
      ]);
    }
    upd();
  }

  function vizHedge(root) {
    const f = frame(root, 'Hedging with DV01', 'A market maker owns 20 million of a ten-year bond (coupon 4%) and hedges with a second bond.');
    const m = slider(f.ctr, { label: 'Maturity of the hedging bond', min: 1, max: 30, step: 1, value: 5, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Yield change (parallel, bp)', min: -200, max: 200, step: 10, value: 50, format: n0 }, upd);
    function upd() {
      const y = 0.045, a = dv(0.04, 10, y), b = dv(0.04, m.value, y), N = 20 * a / b, g = (n, x) => pv(0.04, n, y + x) - pv(0.04, n, y), R = x => 0.2 * g(10, x) - N / 100 * g(m.value, x), X = linspace(-0.02, 0.02, 40), Y = X.map(R), x = h.value / 1e4, M = Math.max(...Y.map(Math.abs), 0.01);
      draw(f.plot, { height: 190, x: { domain: [-0.02, 0.02], label: 'Yield change', format: p1 }, y: { domain: [-M * 1.1, M * 1.1], label: 'Result of the hedged position (million)', format: n2 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((u, i) => [u, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[x, R(x)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>To be sold: <b>${n1(N)} million</b></span><span>Bond alone: <b>${s2(0.2 * g(10, x))}</b></span><span>Hedged: <b>${s3(R(x))} million</b></span>`;
      explain(f.calc, [
        ['Hedge amount:', T`F_2 = F_1\,\frac{DV01_1}{DV01_2} = 20\cdot\frac{${F(a, 5)}}{${F(b, 5)}} = ${F(N, 2)}`],
        [m.value < 10 ? 'Remaining risk: the bond owned has more convexity than the shorter hedging bond. Large movements in either direction therefore bring a gain.' : m.value > 10 ? 'The hedging bond has more convexity than the one owned: large movements in either direction bring a loss.' : 'Same bond: a perfect hedge.', null],
      ]);
    }
    upd();
  }
  const s3 = x => (x < -0.0005 ? '−' : x > 0.0005 ? '+' : '') + Math.abs(x).toFixed(3);

  function vizCx(root) {
    const f = frame(root, 'Convexity: with and without an embedded option', 'Ten-year bond; the callable one may be called at 100 (stylised).');
    const y = slider(f.ctr, { label: 'Yield', min: 0.02, max: 0.09, step: 0.0025, value: 0.045, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Yield change', min: -0.03, max: 0.03, step: 0.0025, value: 0.02, format: p2 }, upd);
    const pc = u => { const p = pv(0.05, 10, u), k = 4; return p - k * Math.log(1 + Math.exp((p - 100) / k)); }, D = (g, u) => (g(u - 1e-4) - g(u + 1e-4)) / 2e-4 / g(u), C = (g, u) => (g(u + 1e-3) + g(u - 1e-3) - 2 * g(u)) / 1e-6 / g(u), p = u => pv(0.05, 10, u);
    function upd() {
      const X = linspace(0.005, 0.1, 60), u = y.value + h.value < 0.002 ? 0.002 : y.value + h.value, d = u - y.value, L = [p, pc].map(g => [g(y.value), D(g, y.value), C(g, y.value), g(u) / g(y.value) - 1]);
      draw(f.plot, { height: 210, x: { domain: [0, 0.1], label: 'Yield', format: p0 }, y: { domain: [55, 140], label: 'Price', format: n0 }, legend: [{ label: 'ordinary', color: C1 }, { label: 'callable', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, p(x)]).filter(z => z[1] < 140), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, pc(x)]), color: C2, width: 3 }, { type: 'vline', value: y.value, color: MUTED }] });
      f.out.innerHTML = L.map((l, i) => `<span>${['Ordinary', 'Callable'][i]}: duration <b>${n2(l[1])}</b>, convexity <b>${h1(l[2] / 100).replace('%', '')}</b></span>`).join('');
      explain(f.calc, [
        ['Ordinary bond, estimate:', T`-D\,\Delta y + \tfrac12C(\Delta y)^2 = -${F(L[0][1], 2)}\cdot ${FP(d, 4)} + \tfrac12\cdot ${F(L[0][2], 1)}\cdot ${F(d * d, 6)} = ${PP(-L[0][1] * d + L[0][2] * d * d / 2, 2)}\quad(\text{exact } ${PP(L[0][3], 2)})`],
        ['Callable bond, estimate:', T`-${F(L[1][1], 2)}\cdot ${FP(d, 4)} + \tfrac12\cdot ${FP(L[1][2], 1)}\cdot ${F(d * d, 6)} = ${PP(-L[1][1] * d + L[1][2] * d * d / 2, 2)}\quad(\text{exact } ${PP(L[1][3], 2)})`],
        ['The callable bond has negative convexity at low yields: duration falls when rates fall, because the bond will be repaid early. Effective duration therefore uses new prices from a model, not fixed payments.', null],
      ]);
    }
    upd();
  }

  function vizBar(root) {
    const f = frame(root, 'Barbell or bullet?', '100 million in a ten-year bond, or the same amount and duration from a 2-year and a 30-year bond (coupons = yields: par).');
    const a = slider(f.ctr, { label: 'Yield 2 years', min: 0.01, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Yield 10 years', min: 0.01, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Yield 30 years', min: 0.01, max: 0.08, step: 0.0025, value: 0.0475, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Parallel shift (bp)', min: -200, max: 200, step: 10, value: 100, format: n0 }, upd);
    function upd() {
      const Y = [a.value, b.value, c.value], M = [2, 10, 30], D = M.map((m, i) => du(Y[i], m, Y[i])), C = M.map((m, i) => cx(Y[i], m, Y[i])), w = (D[1] - D[2]) / (D[0] - D[2]), g = (i, x) => pv(Y[i], M[i], Y[i] + x) - 100, dif = x => w * g(0, x) + (1 - w) * g(2, x) - g(1, x), X = linspace(-0.02, 0.02, 40).filter(x => Math.min(...Y) + x > 0.0005), V = X.map(dif), yb = w * Y[0] + (1 - w) * Y[2], x0 = Math.max(h.value / 1e4, 0.0005 - Math.min(...Y)), m = Math.max(...V.map(Math.abs), 0.05);
      draw(f.plot, { height: 190, x: { domain: [-0.02, 0.02], label: 'Parallel shift', format: p1 }, y: { domain: [-m * 0.2, m * 1.1], label: 'Barbell minus bullet (million)', format: n2 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, V[i]]), color: C1, width: 3 }, { type: 'points', data: [[x0, dif(x0)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Barbell: <b>${p1(w)}</b> in 2 years, <b>${p1(1 - w)}</b> in 30 years</span><span>Convexity: barbell <b>${n0(w * C[0] + (1 - w) * C[2])}</b>, bullet <b>${n0(C[1])}</b></span><span>Yield: barbell <b>${p2(yb)}</b>, bullet <b>${p2(Y[1])}</b></span>`;
      explain(f.calc, [
        ['Same duration:', T`w\cdot ${F(D[0], 2)} + (1-w)\cdot ${F(D[2], 2)} = ${F(D[1], 2)} \Rightarrow w = ${F(w, 4)}`],
        ['At the chosen shift the barbell gains', T`${F(dif(x0), 3)}\ \text{million more}`],
        [`Its price is a yield ${n0(Math.abs(yb - Y[1]) * 1e4)} bp ${yb < Y[1] ? 'lower' : 'higher'} a year. If rates hardly move, the bullet is better; with strong movement, the barbell. If the curve steepens, the barbell loses.`, null],
      ]);
    }
    upd();
  }

  function vizTwo(root) {
    const f = frame(root, 'Hedging duration and convexity', 'Liability: 100 million with duration 8 and convexity 90. Two bonds: A (duration 4, convexity 20), B (duration 14, convexity 260).');
    const D = slider(f.ctr, { label: 'Duration of the liability', min: 2, max: 15, step: 0.5, value: 8, format: n1 }, upd);
    const C = slider(f.ctr, { label: 'Convexity of the liability', min: 10, max: 300, step: 5, value: 90, format: n0 }, upd);
    function upd() {
      const det = 4 * 260 - 14 * 20, a = (D.value * 260 - 14 * C.value) / det * 100, b = (4 * C.value - 20 * D.value) / det * 100;
      f.plot.innerHTML = table(['', 'Value (million)', 'Duration × value', 'Convexity × value'], [['Liability', '−100.0', n0(-100 * D.value), n0(-100 * C.value)], ['Bond A', s1(a), s0(4 * a), s0(20 * a)], ['Bond B', s1(b), s0(14 * b), s0(260 * b)], ['Cash (rest)', s1(100 - a - b), '0', '0'], ['Sum', '0', s0(4 * a + 14 * b - 100 * D.value), s0(20 * a + 260 * b - 100 * C.value)]], [4]);
      f.out.innerHTML = `<span>A: <b>${s1(a)}</b></span><span>B: <b>${s1(b)}</b> million</span>`;
      explain(f.calc, [
        ['Two equations:', T`4a + 14b = ${F(100 * D.value, 0)},\quad 20a + 260b = ${F(100 * C.value, 0)}`],
        ['Solution:', T`a = ${F(a, 2)},\quad b = ${F(b, 2)}`],
        ['A negative number means selling short. With one more instrument one more property can be hedged.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1vrm/duration', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 12',
    title: 'Applying Duration, Convexity and DV01',
    lead: 'If interest rates move by a hundredth of a percentage point, how much money does it cost? The answer is called DV01 and is the number that bond traders have in their heads. Duration turns it into a percentage, convexity corrects both for large movements, and with all three a portfolio can be built that reacts exactly as one wishes.',
    tex: T`\Delta P \approx -\htmlClass{c-beta}{D}\,P\,\Delta y + \tfrac12\htmlClass{c-prem}{C}\,P\,(\Delta y)^2`,
    legend: [['c-beta', 'effective duration'], ['c-prem', 'convexity']],
    story: [
      ['du-dv', '<path d="M12 12 C30 36 60 48 108 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M44 28 V46 M60 38 V46 M44 46 H60" stroke="var(--hero-accent)" stroke-width="4"/>', 'DV01', 'Money per basis point'],
      ['du-dur', '<path d="M14 54 H108 M20 54 V46 M36 54 V44 M52 54 V42 M68 54 V40 M84 54 V38 M100 54 V10" stroke="currentColor" stroke-width="6"/><path d="M76 58 L68 64 H84 Z" fill="var(--hero-accent)"/><circle cx="80" cy="26" r="6" fill="var(--hero-accent)"/>', 'Duration', 'Percent per percent'],
      ['du-cx', '<path d="M12 8 C28 40 62 52 108 54" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 30 L96 58" stroke="currentColor" stroke-width="4"/>', 'Convexity', 'The curvature helps'],
      ['du-bb', '<circle cx="20" cy="26" r="14" fill="var(--hero-accent)"/><circle cx="100" cy="26" r="14" fill="var(--hero-accent)"/><path d="M34 26 H86" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="50" r="9" fill="currentColor"/>', 'Barbell and bullet', 'Edges or middle'],
    ],
    secs: [
      ['du-theory', '0. Theory', 'Sensitivity in one number', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>One-factor model</b><p>One variable determines the movement of the whole curve.</p></div>
<div><b>DV01</b><p>Dollar value of an 01: price change for one basis point.</p></div>
<div><b>Effective duration</b><p>Percentage price change for 1 percentage point, from revaluation.</p></div>
<div><b>Convexity</b><p>Change of the sensitivity.</p></div>
<div><b>Bullet</b><p>Investment concentrated on one maturity.</p></div>
<div><b>Barbell</b><p>Short and long maturities, nothing in between.</p></div>
<div><b>Hedge ratio</b><p>Ratio of DV01s.</p></div>
<div><b>Negative convexity</b><p>Price curve bends the wrong way: callable bonds, mortgages.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Frederick Macaulay defined duration in 1938 in a study for the National Bureau of Economic Research; nobody took notice for decades, because rates hardly moved. In 1952 the British actuary Frank Redington discovered independently how insurers can immunise themselves. When rates rose to 15% around 1980, Wall Street needed both ideas immediately. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: slope and curvature</h3>
<p>Price as a function of yield is a curve. DV01 and duration describe its slope at one point, convexity its bend. For small movements the slope is enough.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. All rates move together,</b> here in parallel. In reality short ones fluctuate more; see <a href="#/frm1vrm/nonparallel">Non-parallel shifts</a>.</p>
<p><b>2. Which rate changes?</b> Yield, spot, forward or par rates give slightly different DV01s. One must say which.</p>
<p><b>3. The spread remains the same.</b> A hedge with Treasuries does not protect against wider credit spreads.</p>
</div>`],
      ['du-dv', '1. DV01', 'Money per basis point', T`
<div class="fgrid"><div class="fcard"><span class="flabel">DV01</span>$$DV01 = -\frac{\Delta P}{\Delta y\ (\text{in bp})}$$</div><div class="fcard"><span class="flabel">Hedge</span>$$F_2 = F_1\cdot\frac{DV01_1}{DV01_2}$$</div></div>
<viz vizDv>
<viz vizHedge>`],
      ['du-dur', '2. Duration', 'Percent per percent', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Effective duration</span>$$D = -\frac{1}{P}\frac{\Delta P}{\Delta y}$$</div><div class="fcard"><span class="flabel">Portfolio</span>$$D_P = \sum_i w_iD_i,\quad DV01_P = \sum_i DV01_i$$</div></div>
<table class="t"><thead><tr><th></th><th>DV01</th><th>Duration</th></tr></thead><tbody>
<tr><td>Unit</td><td>currency</td><td>percent</td></tr>
<tr><td>Best for</td><td>hedging, trading, swaps with value zero</td><td>investors, comparing returns</td></tr>
<tr><td>Zero-coupon bonds, longer maturity</td><td>first rises, then falls with maturity, as the price shrinks</td><td>always rises</td></tr>
</tbody></table>
<p>Macaulay and modified duration in detail, with proof: <a href="#/cfa1fi/duration">Duration and convexity</a>.</p>`],
      ['du-cx', '3. Convexity', 'The curvature helps', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Convexity from three prices</span>$$C = \frac{1}{P}\,\frac{P^+ + P^- - 2P}{(\Delta y)^2}$$</div></div>
<viz vizCx>
<viz vizTwo>`],
      ['du-bb', '4. Barbell and bullet', 'Edges or middle', T`
<viz vizBar>
<table class="t"><thead><tr><th></th><th>Barbell</th><th>Bullet</th></tr></thead><tbody>
<tr><td>Convexity</td><td>higher (convexity grows with the square of maturity)</td><td>lower</td></tr>
<tr><td>Yield</td><td>mostly lower</td><td>mostly higher</td></tr>
<tr><td>Good if</td><td>rates fluctuate strongly, curve flattens</td><td>rates are calm, curve steepens</td></tr>
</tbody></table>`],
      ['du-prac', 'In practice', 'A pension fund switches from bullet to barbell', T`
<ol class="steps">
<li><b>Starting point</b><span class="who">fund manager</span><p>300 million in ten-year bonds, DV01 240,000.</p></li>
<li><b>Expectation</b><span class="who">economist</span><p>Interest rate decision with great uncertainty: strong movements in either direction.</p></li>
<li><b>Calculate the mix</b><span class="who">analyst</span><p>Same value, same DV01: 2 and 30 years.</p></li>
<li><b>Determine the price</b><span class="who">analyst</span><p>Yield 25 bp lower: 0.75 million a year.</p></li>
<li><b>Find break-even</b><span class="who">analyst</span><p>Movement needed within three months: about 60 bp.</p></li>
<li><b>Test the curve</b><span class="who">risk manager</span><p>Steepening by 20 bp: loss of 1.6 million.</p></li>
<li><b>Trade as a package</b><span class="who">trader</span><p>All three legs at once.</p></li>
<li><b>Review</b><span class="who">fund manager</span><p>After the decision: switch back?</p></li>
</ol>`],
    ],
    viz: { vizDv, vizHedge, vizCx, vizTwo, vizBar },
    qa: [
      ['Define DV01 and effective duration and compare them.', 'DV01 is the change in value in currency when rates fall by one basis point. Effective duration is the percentage change for a rate change of one percentage point, calculated by revaluation, so that embedded options are considered. DV01 = duration · price / 10,000. DV01 is suitable for hedging and for positions worth zero, duration for comparing the sensitivity of returns.', ['currency per bp', 'percent', 'hedging versus comparison']],
      ['How is an interest rate position hedged with DV01, and what risk remains?', 'One sells as much of the hedging instrument as needed for both DV01s to be equal: amount times the ratio of the DV01s. What remains is risk from non-parallel movements, from different convexity in the case of large movements, from changes in credit spreads, and the need to adjust, since DV01s change with rates and time.', ['ratio of DV01s', 'curve, convexity, spread', 'adjust']],
      ['Explain convexity and negative convexity.', 'Convexity measures how duration changes with yield. For ordinary bonds it is positive: prices rise more with falling yields than they fall with rising ones. Callable bonds and mortgage securities have negative convexity at low yields, since early repayment limits price gains and shortens duration. Investors demand a higher yield for this.', ['change of duration', 'asymmetry in favour', 'callable: against']],
      ['Compare barbell and bullet portfolios with the same duration.', 'The barbell combines short and long bonds and has higher convexity, because this grows disproportionately with maturity. It performs better with large parallel shifts in either direction and with a flattening curve. The bullet usually has the higher yield and is better when rates hardly move or the curve steepens. So convexity is bought with yield.', ['barbell: more convexity', 'bullet: more yield', 'curve risk']],
      ['Describe the assumptions behind a one-factor approach and name examples of factors.', 'One assumes that a single variable determines all rate changes, so that one number describes the risk. Common factors are a parallel shift of the yield of the bond, of all spot rates, all forward rates, or all par or swap rates. In reality the curve also changes its slope and curvature, for which several factors are needed.', ['one variable', 'yield, spot, forward, par', 'slope ignored']],
    ],
    probs: [
      ['DV01 and duration (3 points)', 'Prices of a bond: yield 4.99%: 92.284; 5.01%: 92.127; 5.00%: 92.205. DV01, duration?', [
        ['DV01', T`$$\frac{92.284 - 92.127}{2} = 0.0785$$`],
        ['Duration', T`$$\frac{0.0785\cdot 10{,}000}{92.205} = 8.51$$`]]],
      ['Hedge (3 points)', 'You own 20 million of a bond with DV01 0.080 per 100. Hedging bond: DV01 0.0445. Amount? Profit of the hedging bond if yields rise by 5 bp?', [
        ['Amount', T`$$20\cdot\tfrac{0.080}{0.0445} = 35.96\ \text{million short}$$`],
        ['Profit', T`$$16{,}000\cdot 5 = 80{,}000$$`]]],
      ['Convexity (3 points)', 'Prices: 100.00; at +25 bp 97.84; at −25 bp 102.24. Duration, convexity, estimated change at +100 bp?', [
        ['Duration', T`$$\frac{102.24 - 97.84}{2\cdot 100\cdot 0.0025} = 8.8$$`],
        ['Convexity', T`$$\frac{102.24 + 97.84 - 200}{100\cdot 0.0025^2} = 128$$`],
        ['Change', T`$$-8.8 + 0.64 = -8.16\%$$`]]],
      ['Barbell (3 points)', 'Durations: 2 years 1.9; 10 years 8.0; 30 years 16.0. Weights of a barbell with the duration of the bullet? Convexities 4.5, 77, 390: compare.', [
        ['Weight of 2 years', T`$$\frac{16 - 8}{16 - 1.9} = 56.7\%$$`],
        ['Convexity', T`$$0.567\cdot 4.5 + 0.433\cdot 390 = 171.3 \gt 77$$`]]],
      ['Two hedging instruments (4 points)', 'Liability 100 million, duration 8, convexity 90. A: 4 and 20. B: 14 and 260. Amounts?', [
        ['Equations', T`$$4a + 14b = 800;\quad 20a + 260b = 9000$$`],
        ['Solution', T`$$b = 26.32;\quad a = 107.89$$`]]],
    ],
    mcq: [
      ['DV01 of a bond is 0.065 per 100. For 30 million, a rise in yields by 10 bp means:', ['a loss of 195,000', 'a loss of 19,500', 'a gain of 195,000', 'a loss of 1.95 million'], 0, '0.065 / 100 · 30,000,000 = 19,500 per basis point, times ten.'],
      ['Which measure is suitable for a swap with a value of zero?', ['DV01', 'effective duration', 'yield to maturity', 'current yield'], 0, 'Duration divides by the value, which is impossible with zero. DV01 remains defined.'],
      ['Duration 7, convexity 60, yields fall by 1%. Estimated price change:', ['+7.30%', '+7.00%', '+6.70%', '−7.30%'], 0, '7% + ½ · 60 · 0.0001 = 7.3%. Positive convexity helps in both directions.'],
      ['A callable bond has negative convexity when:', ['yields are low and a call is likely', 'yields are very high', 'the coupon is zero', 'it has just been issued'], 0, 'The price is stuck near the call price. With high yields nobody calls, and it behaves like an ordinary bond.'],
      ['With the same duration, a barbell compared with a bullet has:', ['higher convexity', 'lower convexity', 'a shorter duration', 'always the higher yield'], 0, 'Convexity rises with about the square of maturity, so the long end outweighs.'],
      ['The hedge ratio between two bonds is determined by:', ['the ratio of their DV01s', 'the ratio of their coupons', 'the ratio of maturities', 'their ratings'], 0, 'Only then do both change by the same amount per basis point.'],
      ['You own a bond with convexity 200 and hedge duration with one of convexity 60. A large yield movement leads to:', ['a gain in either direction', 'a loss in either direction', 'a gain only if rates fall', 'no effect'], 0, 'The curvature of your own bond is larger. In a market without arbitrage, one usually pays for it with a lower running yield.'],
      ['Portfolio: 40 million with duration 3 and 60 million with duration 9. DV01:', ['66,000', '60,000', '6.6', '660,000'], 0, 'Duration 6.6 · 100 million / 10,000.'],
      ['Effective duration differs from modified duration in that it:', ['takes into account that payments change with rates', 'is always larger', 'uses no prices', 'only applies to zero-coupon bonds'], 0, 'Prices after the shift come from a model with the option, and may include early repayment.'],
      ['The DV01 of zero-coupon bonds with very long maturity falls with maturity because:', ['the price becomes very small', 'duration falls', 'convexity is negative', 'yields fall'], 0, 'DV01 is duration times price; at some point the price falls faster than duration rises.'],
      ['The bullet beats the barbell when:', ['rates barely move or the curve steepens', 'rates move strongly in parallel', 'the curve flattens strongly', 'volatility is very high'], 0, 'Then the higher yield counts, and the long bonds of the barbell lose.'],
      ['To hedge both duration and convexity one needs at least:', ['two hedging instruments', 'one instrument', 'no instrument', 'ten instruments'], 0, 'Two conditions require two unknown amounts.'],
    ],
    sum: {
      formulas: [['DV01', T`$\tfrac{D\,P}{10{,}000}$`, 'per bp'], ['duration', T`$-\tfrac1P\tfrac{\Delta P}{\Delta y}$`, 'effective'], ['convexity', T`$\tfrac{P^++P^--2P}{P\,\Delta y^2}$`, ''], ['hedge', T`$F_2=F_1\tfrac{DV01_1}{DV01_2}$`, 'opposite position']],
      mistakes: [['Hedging with equal amounts.', 'Equal DV01.'], ['Convexity is free.', 'It costs yield.'], ['Convexity term with Δy in percent.', 'As a decimal.'], ['Portfolio duration weighted by principal.', 'By market value.']],
      terms: [['immunisation', 'protection by matching durations'], ['butterfly trade', 'barbell against bullet'], ['P⁺, P⁻', 'prices after a rise, a fall in yields'], ['market value', 'price times quantity'], ['basis risk', 'hedge and position do not move alike']],
      goals: [['One-factor model, DV01, hedge', '<a href="#du-dv">Part 1</a>, T2, T5, P1, P2'], ['Effective duration, comparison, portfolio', '<a href="#du-dur">Part 2</a>, T1'], ['Convexity, hedge with both', '<a href="#du-cx">Part 3</a>, T3, P3, P5'], ['Barbell and bullet', '<a href="#du-bb">Part 4</a>, T4, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/yields">Bond Yields and Return Calculations</a>. Next: <a href="#/frm1vrm/nonparallel">Modelling Non-Parallel Term Structure Shifts and Hedging</a>.',
    },
    defs: { D: ['Effective duration', ''], C: ['Convexity', ''], P: ['Price', ''], y: ['Yield', ''], DV01: ['Price change for one basis point', ''], F: ['Principal amounts', ''], w: ['Weight by market value', ''] },
    symbols: [['D', 'D'], ['C', 'C'], ['P', 'P'], ['DV01', 'DV01'], ['F_1', 'F'], ['F_2', 'F'], ['w_i', 'w']],
    terms: [['basis point', 'One hundredth of a percentage point.'], ['actuary', 'Insurance mathematician.'], ['market maker', 'Trader who constantly quotes prices.']],
  });
})();
