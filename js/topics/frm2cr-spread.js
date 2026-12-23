/* FRM Part II · Credit Risk · Spread Risk and Default Intensity Models
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const solve = (g, lo, hi) => { for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; };
  function vizSpr(root) {
    const f = frame(root, 'One bond, several spreads', 'Three-year bond with an annual coupon. Spot rates of the swap curve below.');
    const p = slider(f.ctr, { label: 'Price of the bond', min: 80, max: 112, step: 0.25, value: 102, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.1, step: 0.0025, value: 0.055, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Slope of the swap curve (3 years − 1 year)', min: -0.02, max: 0.04, step: 0.0005, value: 0.011, format: h2 }, upd);
    const g = slider(f.ctr, { label: 'Yield of the government bond', min: 0.01, max: 0.05, step: 0.001, value: 0.027, format: p1 }, upd);
    function upd() {
      const Z = [0.02, 0.02 + 0.55 * s.value, 0.02 + s.value], C = 100 * c.value, cf = k => C + (k === 2 ? 100 : 0), pv = z => Z.reduce((a, x, k) => a + cf(k) / (1 + x + z) ** (k + 1), 0), py = y => Z.reduce((a, x, k) => a + cf(k) / (1 + y) ** (k + 1), 0), z = solve(m => pv(m) - p.value, -0.05, 0.6), y = solve(m => py(m) - p.value, -0.05, 0.6), df = Z.map((x, k) => 1 / (1 + x) ** (k + 1)), A = df[0] + df[1] + df[2], sw = (1 - df[2]) / A, asw = (pv(0) - p.value) / 100 / A, dv = (pv(z - 0.00005) - pv(z + 0.00005));
      const R = [['Yield spread (over government bond)', y - g.value], ['i-spread (over swap rate)', y - sw], ['z-spread (over the whole curve)', z], ['Asset swap spread (par)', asw]], m = Math.max(...R.map(r => Math.abs(r[1])), 0.001);
      f.plot.innerHTML = bars(R.map((r, i) => ({ label: r[0], off: 0, w: 100 * Math.abs(r[1]) / m, color: [MUTED, C1, C2, C4][i], text: `${(r[1] < 0 ? '−' : '') + n0(Math.abs(r[1] * 1e4))} bp` })));
      f.out.innerHTML = `<span>Yield: <b>${p2(y)}</b></span><span>3-year swap rate: <b>${p2(sw)}</b></span><span>Spread ’01: <b>${n4(dv)}</b> per 100</span>`;
      explain(f.calc, [
        ['Spot rates:', T`${P(Z[0], 2)},\ ${P(Z[1], 2)},\ ${P(Z[2], 2)}`],
        ['z-spread: same surcharge on every spot rate, so that the price fits:', T`${F(p.value, 2)} = \frac{${F(C, 2)}}{1 + ${F(Z[0] + z, 4)}} + \frac{${F(C, 2)}}{(1 + ${F(Z[1] + z, 4)})^2} + \frac{${F(C + 100, 2)}}{(1 + ${F(Z[2] + z, 4)})^3}`],
        ['i-spread: only one point of the curve:', T`${P(y, 2)} - ${P(sw, 2)} = ${P(y - sw, 2)}`],
        ['Spread ’01: price change for 1 bp, measured half a basis point to each side.', null],
      ]);
    }
    upd();
  }

  function vizS01(root) {
    const f = frame(root, 'Spread ’01 depends on the spread', 'Par bond at different spread levels.');
    const t = slider(f.ctr, { label: 'Maturity', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Spread (bp)', min: 0, max: 2000, step: 25, value: 200, format: n0 }, upd);
    function upd() {
      const n = t.value, dur = y => (y < 1e-6 ? n : (1 - (1 + y / 2) ** (-2 * n)) / y), g = x => dur(0.03 + x / 1e4) * 100 / 1e4, X = linspace(0, 2000, 60);
      draw(f.plot, { height: 180, x: { domain: [0, 2000], label: 'Spread (bp)', format: n0 }, y: { domain: [0, g(0) * 1.1], label: 'Loss per bp and 100 face value', format: n2 }, series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[s.value, g(s.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Spread ’01: <b>${n4(g(s.value))}</b></span><span>Spread duration: <b>${n2(g(s.value) * 100)} years</b></span>`;
      explain(f.calc, [['For a par bond the modified duration equals the value of an annuity:', T`D = \frac{1 - (1 + y/2)^{-${2 * n}}}{y},\quad y = ${P(0.03 + s.value / 1e4, 2)}\Rightarrow ${F(dur(0.03 + s.value / 1e4), 2)}`], ['The higher the spread, the less one additional basis point matters: distant payments already count for little (convexity).', null]]);
    }
    upd();
  }

  function vizHaz(root) {
    const f = frame(root, 'Default time with a constant hazard rate', 'Exponential distribution.');
    const h = slider(f.ctr, { label: 'Hazard rate λ per year', min: 0.005, max: 0.5, step: 0.005, value: 0.15, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Years t', min: 1, max: 20, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const l = h.value, S = x => Math.exp(-l * x), X = linspace(0, 20, 60), k = t.value, un = S(k - 1) - S(k), co = un / S(k - 1);
      draw(f.plot, { height: 190, x: { domain: [0, 20], label: 'Years', format: n0 }, y: { domain: [0, 1], label: 'Probability', format: p0 }, legend: [{ label: 'survived', color: C1 }, { label: 'defaulted by then', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, S(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, 1 - S(x)]), color: C2, width: 3 }, { type: 'vline', value: k, color: MUTED }] });
      f.out.innerHTML = `<span>Survived ${k} years: <b>${p2(S(k))}</b></span><span>Default in year ${k}: unconditional <b>${p2(un)}</b>, conditional on survival <b>${p2(co)}</b></span><span>Expected time to default: <b>${n1(1 / l)} years</b></span>`;
      explain(f.calc, [
        ['Survival:', T`e^{-${F(l, 3)}\cdot ${k}} = ${F(S(k), 4)}`],
        ['Unconditional: difference of two survival probabilities:', T`${F(S(k - 1), 4)} - ${F(S(k), 4)} = ${F(un, 4)}`],
        ['Conditional: divided by the survivors; the same each year (no memory):', T`1 - e^{-${F(l, 3)}} = ${F(co, 4)}`],
      ]);
    }
    upd();
  }

  function vizTri(root) {
    const f = frame(root, 'Hazard rate from a spread', 'Rule of thumb and exact one-period calculation.');
    const z = slider(f.ctr, { label: 'Spread (bp)', min: 10, max: 2000, step: 10, value: 300, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const s = z.value / 1e4, a = s / (1 - r.value), ex0 = (1 - Math.exp(-s)) / (1 - r.value), ex = Math.min(0.999, ex0), l = -Math.log(1 - ex), X = linspace(0, 0.8, 50);
      draw(f.plot, { height: 180, x: { domain: [0, 0.8], label: 'Assumed recovery rate', format: p0 }, y: { domain: [0, s * 5.2], label: 'Hazard rate', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, s / (1 - x)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, a]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Rule of thumb: <b>${p2(a)}</b></span><span>Exact: <b>${p2(l)}</b></span><span>Default within 5 years: <b>${p1(1 - Math.exp(-5 * a))}</b></span>`;
      explain(f.calc, [
        ['Spread compensates for expected loss:', T`\lambda^* \approx \frac{z}{1 - R} = \frac{${F(s, 4)}}{${F(1 - r.value, 2)}} = ${F(a, 4)}`],
        ['One period exactly:', T`1 - e^{-\lambda^*} = \frac{1 - e^{-z}}{1 - R} = ${F(ex, 4)}`],
        ['The result is risk-neutral: it contains the investors’ risk premium and is higher than actual default frequencies. And it depends on the recovery rate, which nobody knows.', null],
      ]);
    }
    upd();
  }

  const boot = (SP, R, r) => { const H = []; SP.forEach(sp => { H.push(solve(h => { let q = 1, A = 0, B = 0;[...H, h].forEach((x, j) => { const q2 = q * Math.exp(-x), D = Math.exp(-r * (j + 1)); A += D * (q2 + (q - q2) / 2); B += D * (q - q2) * (1 - R); q = q2; }); return sp * A - B; }, 0, 5)); }); return H; };
  function vizBoot(root) {
    const f = frame(root, 'Hazard curve from CDS spreads', 'CDS for one, two and three years, annual premiums, interest rate 3%.');
    const s = [1, 2, 3].map((k, i) => slider(f.ctr, { label: `CDS spread ${k} year${k > 1 ? 's' : ''} (bp)`, min: 20, max: 1000, step: 5, value: [100, 150, 200][i], format: n0 }, upd));
    const R = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const SP = s.map(x => x.value / 1e4), H = boot(SP, R.value, 0.03), bad = H.some(h => h < 1e-6), Q = [1]; H.forEach(h => Q.push(Q[Q.length - 1] * Math.exp(-h)));
      draw(f.plot, { height: 190, x: { domain: [0, 3], label: 'Years', format: n0 }, y: { domain: [0, Math.max(...H, ...SP) * 1.15], label: 'Rate per year', format: p0 }, legend: [{ label: 'hazard rate of the year', color: C2 }, { label: 'CDS spread', color: C1 }], series: [{ type: 'line', data: H.flatMap((h, i) => [[i, h], [i + 1, h]]), color: C2, width: 3 }, { type: 'points', data: SP.map((x, i) => [i + 1, x]), color: C1, r: 6 }] });
      f.out.innerHTML = `<span>Hazard rates: <b>${H.map(p2).join(' / ')}</b></span><span>Survival after 3 years: <b>${p1(Q[3])}</b></span>${bad ? '<span><b>Impossible curve</b>: a negative hazard rate would be needed</span>' : ''}`;
      const h1x = H[0], q1 = Q[1];
      explain(f.calc, [
        ['Year 1: present value of premiums = present value of compensation:', T`${F(SP[0], 4)}\,\Big(${F(q1, 4)} + \tfrac{${F(1 - q1, 4)}}{2}\Big) = ${F(1 - R.value, 2)}\cdot ${F(1 - q1, 4)}\Rightarrow \lambda_1 = ${F(h1x, 4)}`],
        ['Year 2: insert the first rate, solve for the second; and so on for year 3.', T`\lambda_2 = ${F(H[1], 4)},\quad \lambda_3 = ${F(H[2], 4)}`],
        ['A rising spread curve means that the hazard rate rises even more steeply: the average has to be pulled up.', null],
      ]);
    }
    upd();
  }

  function vizShape(root) {
    const f = frame(root, 'Shape of the curve and time of default', 'All three curves with the same probability of default over five years.');
    const p = slider(f.ctr, { label: 'Default within 5 years', min: 0.05, max: 0.7, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const L = -Math.log(1 - p.value), W = [['rising', [0.4, 0.7, 1, 1.3, 1.6], C1], ['flat', [1, 1, 1, 1, 1], MUTED], ['falling (inverted)', [1.9, 1.3, 0.8, 0.6, 0.4], C2]], D = W.map(w => { let q = 1; return w[1].map(x => { const u = q * (1 - Math.exp(-x * L / 5)); q -= u; return u; }); });
      f.plot.innerHTML = table(['Default in year', '1', '2', '3', '4', '5'], W.map((w, i) => [w[0], ...D[i].map(p1)]));
      f.out.innerHTML = `<span>First year: rising <b>${p1(D[0][0])}</b>, falling <b>${p1(D[2][0])}</b></span>`;
      explain(f.calc, [['A falling curve is typical of companies in acute difficulty: critical now, and whoever survives the next two years has overcome the crisis. Good companies have rising curves.', null], ['With the usual premium only one maturity is quoted: looking at it alone hides this information.', null]]);
    }
    upd();
  }

  function vizVol(root) {
    const f = frame(root, 'Spread VaR', 'Position in one bond. Spreads fluctuate in proportion to their level.');
    const n = slider(f.ctr, { label: 'Face value (million)', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Spread (bp)', min: 20, max: 1500, step: 10, value: 300, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Spread volatility per day (% of level)', min: 0.005, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Spread duration', min: 0.5, max: 12, step: 0.1, value: 4.3, format: n1 }, upd);
    function upd() {
      const s01 = n.value * 1e6 * d.value / 1e4, bp = s.value * v.value * 2.326, V = s01 * bp, X = linspace(20, 1500, 40);
      draw(f.plot, { height: 180, x: { domain: [0, 1500], label: 'Spread level (bp)', format: n0 }, y: { domain: [0, s01 * 1500 * v.value * 2.326 / 1e3 * 1.05], label: 'VaR (thousand)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, s01 * x * v.value * 2.326 / 1e3]), color: C1, width: 3 }, { type: 'points', data: [[s.value, V / 1e3]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>99% move in one day: <b>${n1(bp)} bp</b></span><span>Spread VaR: <b>${n0(V / 1e3)} thousand</b></span>`;
      explain(f.calc, [
        ['Spread ’01 of the position:', T`${F(n.value, 0)}\,\text{m}\cdot ${F(d.value, 1)}\cdot 0.0001 = ${F(s01, 0)}`],
        ['VaR:', T`${F(s01, 0)}\cdot ${F(s.value, 0)}\cdot ${F(v.value, 3)}\cdot 2.326 = ${F(V, 0)}`],
        ['This is market risk of credit: the bond loses value without anybody defaulting. Default itself is the subject of Credit VaR.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/spread', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 6',
    title: 'Spread Risk and Default Intensity Models',
    lead: 'Before a company defaults, its bond usually tells the story: the spread rises. The spread is a price for uncertainty, quoted every day. This chapter shows its various definitions, how to read a default probability from it, how to build a whole hazard curve from CDS, and how much money one can lose without anybody defaulting.',
    tex: T`\lambda^* \approx \frac{\htmlClass{c-beta}{z}}{1 - \htmlClass{c-prem}{R}},\qquad P(\text{no default until } t) = e^{-\lambda t}`,
    legend: [['c-beta', 'spread: observed'], ['c-prem', 'recovery rate: assumed']],
    story: [
      ['sp-meas', '<path d="M10 48 C36 42 70 34 110 32" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 28 C36 22 70 14 110 12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M60 20 V34" stroke="currentColor" stroke-width="3"/>', 'Spread measures', 'Above which curve?'],
      ['sp-haz', '<path d="M12 10 C24 40 60 52 110 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 54 C24 26 60 14 110 12" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Hazard rates', 'Default at any moment'],
      ['sp-boot', '<path d="M12 48 H42 V36 H74 V16 H108" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><circle cx="42" cy="46" r="4" fill="currentColor"/><circle cx="74" cy="40" r="4" fill="currentColor"/><circle cx="108" cy="32" r="4" fill="currentColor"/>', 'Curve bootstrapping', 'Year after year'],
      ['sp-vol', '<path d="M8 46 L22 42 L34 46 L46 36 L56 42 L66 14 L78 30 L88 22 L98 34 L112 28" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 54 H112" stroke="currentColor" stroke-width="4"/>', 'Spread volatility', 'Losses without default'],
    ],
    secs: [
      ['sp-theory', '0. Theory', 'What a price says about failure', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Spread</b><p>Additional yield for credit and liquidity risk.</p></div>
<div><b>Swap curve</b><p>Interest rates between banks for different maturities.</p></div>
<div><b>Spot rate</b><p>Rate for a single payment on a date.</p></div>
<div><b>Mark-to-market</b><p>Valuation at current prices.</p></div>
<div><b>Hazard rate λ</b><p>Default probability per unit of time given survival so far.</p></div>
<div><b>Recovery rate R</b><p>Share still paid after default.</p></div>
<div><b>CDS spread</b><p>Annual premium for protection.</p></div>
<div><b>Bernoulli trial</b><p>Experiment with two outcomes: default with probability π, survival with 1 − π.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Hazard rates come from demography and engineering: how likely is it that a light bulb that is still burning today will fail tomorrow? In the 1990s Robert Jarrow and Stuart Turnbull, and Darrell Duffie and Kenneth Singleton, applied this to bonds. Their insight: default risk may be treated like an addition to the discount rate. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: yield as an insurance premium</h3>
<p>If a bond pays 3 percentage points more than a safe one and 60% is lost on default, then a default probability of 5% a year precisely balances things. In reality investors demand more, so the actual probability is lower.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The recovery rate is known</b> (typically 40%). Hazard rates depend directly on it.</p>
<p><b>2. The spread only pays for default.</b> It also contains premiums for liquidity, taxes and risk aversion.</p>
<p><b>3. The hazard rate is constant between the quoted maturities.</b> This is a convention, not knowledge.</p>
</div>`],
      ['sp-meas', '1. Spread measures', 'Above which curve?', T`
<table class="t"><thead><tr><th>Measure</th><th>Definition</th></tr></thead><tbody>
<tr><td>Yield spread</td><td>yield minus yield of a government bond of similar maturity</td></tr>
<tr><td>i-spread</td><td>yield minus interpolated swap rate of the same maturity</td></tr>
<tr><td>z-spread</td><td>constant addition to all spot rates that explains the price</td></tr>
<tr><td>Asset swap spread</td><td>addition to the floating rate when the bond is packaged with a swap</td></tr>
<tr><td>CDS spread</td><td>premium for protection</td></tr>
<tr><td>Option-adjusted spread</td><td>z-spread after removing the value of embedded options</td></tr>
<tr><td>Discount margin</td><td>the same for floating rate notes: fixed addition to the reference rate that explains the price</td></tr>
</tbody></table>
<viz vizSpr>
<viz vizS01>`],
      ['sp-haz', '2. Hazard rates', 'Default at any moment', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Survival until t</span>$$1 - F(t) = e^{-\lambda t}$$</div><div class="fcard"><span class="flabel">Marginal probability (density)</span>$$F'(t) = \lambda e^{-\lambda t}$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Conditional</span>$$P(t\lt\tau\lt t+\Delta\,|\,\tau\gt t)\approx\lambda\Delta$$</div></div>
<viz vizHaz>
<viz vizTri>`],
      ['sp-boot', '3. Curve bootstrapping', 'Year after year', T`
<h3>Why from CDS rather than bonds?</h3>
<ul><li>Standard maturities (most liquid: five years) instead of whatever the company happened to issue.</li><li>Pure credit risk: no coupon, no interest rate risk to speak of, no embedded options.</li><li>Selling protection needs little capital; buying protection is easier than selling short a bond.</li></ul>
<viz vizBoot>
<viz vizShape>`],
      ['sp-vol', '4. Spread volatility', 'Losses without default', T`
<viz vizVol>
<p>Volatility is estimated either historically or taken from CDS options. As with interest rates, one distinguishes absolute (basis points) and proportional changes; the latter usually fit spreads better.</p>
<p>From one name to the portfolio: <a href="#/frm2cr/portfolio">Portfolio credit risk</a>. Default probabilities from history, spreads and shares compared: <a href="#/frm2cr/defaultprob">Estimating default probabilities</a>.</p>`],
      ['sp-prac', 'In practice', 'A trader’s morning with credit spreads', T`
<ol class="steps">
<li><b>Load quotations</b><span class="who">system</span><p>CDS for 1, 3, 5, 7, 10 years, swap curve.</p></li>
<li><b>Bootstrap</b><span class="who">system</span><p>Hazard curve for 300 companies.</p></li>
<li><b>Check</b><span class="who">risk controller</span><p>Negative hazard rate for one name: a stale quotation.</p></li>
<li><b>Value positions</b><span class="who">system</span><p>All bonds and CDS with the same curve.</p></li>
<li><b>Calculate spread ’01</b><span class="who">system</span><p>8,600 per bp for one position.</p></li>
<li><b>Compare bond and CDS</b><span class="who">trader</span><p>z-spread 171, CDS 150 bp: basis −21.</p></li>
<li><b>Calculate VaR</b><span class="who">risk controller</span><p>180 thousand.</p></li>
<li><b>Hedge</b><span class="who">trader</span><p>Buy five-year protection on half of it.</p></li>
</ol>`],
    ],
    viz: { vizSpr, vizS01, vizHaz, vizTri, vizBoot, vizShape, vizVol },
    qa: [
      ['Compare yield spread, i-spread and z-spread.', 'The yield spread is the difference in yield from a government bond of similar maturity, simple but dependent on the choice of benchmark. The i-spread uses the interpolated swap rate for the exact maturity. The z-spread is the constant amount added to every spot rate of the swap curve so that discounted cash flows equal the price; it takes the shape of the whole curve into account.', ['government bond', 'one swap rate', 'whole curve']],
      ['Explain hazard rate, conditional and unconditional default probability.', 'The hazard rate is the instantaneous default probability per unit of time given that no default has occurred. The unconditional probability for a period is the difference between cumulative default probabilities, as seen from today. The conditional one divides this by the probability of survival until the beginning of the period. With a constant hazard rate the conditional one is constant while the unconditional one falls.', ['instantaneous', 'seen from today', 'given survival']],
      ['How does one derive default probabilities from spreads and what are they worth?', 'The spread compensates expected loss, so the hazard rate is about spread divided by 1 minus recovery. The probability is risk-neutral and thus normally higher than the historical one, since it contains risk and liquidity premiums. It depends on the assumed recovery. For valuation it is the right one, for forecasting defaults it needs adjusting.', ['z/(1 − R)', 'risk-neutral', 'recovery assumed']],
      ['Describe bootstrapping of the hazard curve from CDS.', 'For the shortest CDS one chooses the hazard rate at which the present value of premiums, including accrued premium on default, equals the present value of compensation payments. This rate is kept, and the rate of the next period is determined such that the next longer CDS has value zero. The result is a step function. A solution with positive rates exists only if the spread curve does not fall too steeply.', ['fee leg = contingent leg', 'step by step', 'constant in between']],
      ['What is spread risk and how is it measured?', 'It is the risk of loss of value because the spread widens, without default. It is measured with spread ’01, the change in value for one basis point, and with VaR that combines it with the volatility of spreads. As spreads fluctuate in proportion to their level, spread risk is higher with weak names. Spread ’01 falls when the spread rises.', ['spread ’01', 'spread volatility', 'convexity']],
    ],
    probs: [
      ['Spreads (3 points)', 'Three-year bond: price 102, coupon 5.5%, yield 4.77%. Three-year swap rate 3.08%, government bond 2.70%. Yield spread and i-spread? With an additional 1.71% on spot rates 2.0/2.6/3.1% price?', [
        ['Yield spread', T`$$207\ \text{bp}$$`],
        ['i-spread', T`$$169\ \text{bp}$$`],
        ['Price', T`$$\frac{5.5}{1.0371} + \frac{5.5}{1.0431^2} + \frac{105.5}{1.0481^3} = 102.0:\ \text{z-spread } 171$$`]]],
      ['Hazard rate (3 points)', 'λ = 15% a year. Probability of surviving two years; of defaulting in the second year; of defaulting in the second year given survival of the first?', [
        ['Survival', T`$$e^{-0.3} = 74.1\%$$`],
        ['Unconditional', T`$$0.8607 - 0.7408 = 12.0\%$$`],
        ['Conditional', T`$$0.1199/0.8607 = 13.9\%$$`]]],
      ['Hazard from spread (2 points)', 'Spread 300 bp, recovery 40%. Hazard rate? With recovery 20%?', [
        ['40%', T`$$0.03/0.6 = 5\%$$`],
        ['20%', T`$$0.03/0.8 = 3.75\%$$`]]],
      ['Bootstrapping (3 points)', 'One-year CDS 100 bp, recovery 40%, premium at the end of the year, on default half. Hazard rate for year one? (Let q be the survival probability.)', [
        ['Equation', T`$$0.01\left(q + \tfrac{1-q}{2}\right) = 0.6(1 - q)$$`],
        ['Solution', T`$$1 - q = \frac{0.01}{0.605} = 1.653\%$$`],
        ['λ', T`$$-\ln 0.98347 = 1.667\%$$`]]],
      ['Spread VaR (2 points)', '20 million, spread duration 4.3, spread 300 bp, volatility 3% per day. 99% VaR for one day?', [
        ['Spread ’01', T`$$8{,}600$$`],
        ['VaR', T`$$8{,}600\cdot 300\cdot 0.03\cdot 2.326 = 180{,}000$$`]]],
    ],
    vignette: '<p><b>Case.</b> Trader Lindqvist looks at two retailers. CDS spreads (1/3/5 years) for Aster: 60/110/150 bp; for Borealis: 1,400/1,100/900 bp. Recovery of 40% is assumed for both. Aster’s five-year bond has a z-spread of 185 bp. Lindqvist holds 10 million of it with a spread duration of 4.5; the spread fluctuates by 2.5% of its level per day.</p>',
    mcq: [
      ['Case: Borealis’ inverted curve means that:', ['the danger of default is considered highest in the near future', 'default is impossible soon', 'the company is very sound', 'the recovery rate rises'], 0, 'Whoever survives the critical phase has better prospects afterwards.'],
      ['Case: approximate hazard rate of Aster from the five-year CDS:', ['2.5%', '1.5%', '0.9%', '3.75%'], 0, '1.5% / 0.6.'],
      ['Case: the hazard rate for Aster between years 3 and 5 is, compared with the average over five years:', ['higher', 'lower', 'equal', 'negative'], 0, 'With a rising spread curve later rates must lie above the average.'],
      ['Case: daily 99% spread VaR of the bond is about:', ['48,000', '20,800', '4,500', '185,000'], 0, 'Spread ’01 of 4,500 · 185 · 2.5% · 2.326.'],
      ['Which spread takes the shape of the whole yield curve into account?', ['z-spread', 'i-spread', 'yield spread', 'coupon'], 0, 'It is added to each spot rate, while the others only use one point of the curve.'],
      ['Spread ’01 of a bond is:', ['the change in value for a change in the spread of one basis point', 'the spread after one year', '1% of the spread', 'the CDS premium for one day'], 0, 'It is usually computed with half a basis point up and down.'],
      ['If the spread rises, spread ’01:', ['falls because of convexity', 'rises proportionally', 'remains the same', 'becomes negative'], 0, 'Distant cash flows are discounted more strongly, so duration falls.'],
      ['With a constant hazard rate of 10% the expected time until default is:', ['10 years', '1 year', '0.1 years', 'infinite'], 0, 'Mean of the exponential distribution: 1/λ.'],
      ['Risk-neutral default probabilities from spreads are usually:', ['higher than historical ones', 'lower than historical ones', 'equal to historical ones', 'independent of recovery'], 0, 'Investors demand a premium for bearing the risk, besides one for poor liquidity.'],
      ['Unconditional default probability for year 3 is computed as:', ['the difference between cumulative probabilities for 3 and 2 years', 'cumulative probability / 3', 'λ', 'the difference divided by survival'], 0, 'Dividing by the survival probability yields the conditional one.'],
      ['An advantage of CDS over bonds for estimating hazard curves is:', ['liquid standard maturities and hardly any interest rate risk', 'they contain no counterparty risk', 'they have higher coupons', 'recovery is known'], 0, 'Bonds have irregular maturities, coupons and options.'],
      ['A higher assumed recovery rate leads, with the same spread, to:', ['a higher hazard rate', 'a lower hazard rate', 'the same hazard rate', 'a negative hazard rate'], 0, 'If less is lost per default, more defaults are necessary to justify the spread.'],
    ],
    sum: {
      formulas: [['hazard rate', T`$\lambda^*\approx z/(1-R)$`, 'risk-neutral'], ['survival', T`$e^{-\lambda t}$`, ''], ['conditional', T`$\tfrac{F(t_2)-F(t_1)}{1-F(t_1)}$`, ''], ['spread VaR', T`$\text{spread01}\cdot s\cdot\sigma\cdot z_\alpha$`, '']],
      mistakes: [['i-spread = z-spread.', 'Only with a flat curve.'], ['Conditional = unconditional.', 'Divide by survival.'], ['Hazard from spread = forecast.', 'Contains risk premium.'], ['Spread ’01 is constant.', 'Falls with the spread.']],
      terms: [['basis', 'CDS spread − bond spread'], ['fee leg, contingent leg', 'premium side, compensation side'], ['inverted', 'falling with maturity'], ['τ', 'time of default'], ['credit triangle', 'spread, hazard rate, recovery']],
      goals: [['Spread measures, spread ’01', '<a href="#sp-meas">Part 1</a>, T1, P1'], ['Bernoulli, hazard rate, probabilities', '<a href="#sp-haz">Part 2</a>, T2, T3, P2, P3'], ['Bootstrapping, slope', '<a href="#sp-boot">Part 3</a>, T4, P4'], ['Spread risk', '<a href="#sp-vol">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/derivatives">Credit Risks and Credit Derivatives</a>. Next: <a href="#/frm2cr/portfolio">Portfolio Credit Risk</a>.',
    },
    defs: { l: ['Hazard rate', 'Per year, given survival.'], ls: ['Risk-neutral hazard rate', 'From market prices.'], z: ['Spread', 'z-spread or CDS spread.'], R: ['Recovery rate', ''], F: ['Cumulative probability of default until t', ''], tau: ['Time of default', ''], t: ['Time in years', ''], D: ['Spread duration', ''], y: ['Yield', ''] },
    symbols: [[T`\lambda`, 'l'], [T`\lambda^*`, 'ls'], [T`\lambda_1`, 'l'], ['z', 'z'], ['R', 'R'], ['F', 'F'], [T`\tau`, 'tau'], ['t', 't'], ['D', 'D'], ['y', 'y']],
    terms: [['basis point', 'One hundredth of a percentage point.'], ['embedded options', 'Rights in the bond contract, such as early repayment.'], ['annuity', 'Regular equal payments.']],
  });
})();
