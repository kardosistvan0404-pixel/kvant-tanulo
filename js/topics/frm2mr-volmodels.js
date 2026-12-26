/* FRM Part II · Market Risk · The Art of Term Structure Models: Volatility and Distribution
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTd(root) {
    const f = frame(root, 'Model 3: volatility that dies away', 'σ(t) = σe^(−αt). Compared with a Vasicek model with the same standard deviations.');
    const s = slider(f.ctr, { label: 'Initial volatility (bp)', min: 50, max: 250, step: 5, value: 126, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'α', min: 0.005, max: 0.3, step: 0.005, value: 0.025, format: n3 }, upd);
    const t = slider(f.ctr, { label: 'Horizon', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const v = s.value / 1e4, X = linspace(0, 30, 60), S = x => v * Math.sqrt((1 - Math.exp(-2 * a.value * x)) / (2 * a.value) + 0), V = x => v * Math.exp(-a.value * x);
      draw(f.plot, { height: 200, x: { domain: [0, 30], label: 'Years', format: n0 }, y: { domain: [0, v * Math.sqrt(30) * 1.05], label: 'Volatility / standard deviation', format: p1 }, legend: [{ label: 'volatility at time t', color: C2 }, { label: 'standard deviation of the rate until t', color: C1 }, { label: 'with constant volatility', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, V(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, S(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, v * Math.sqrt(x)]), color: MUTED, width: 2 }] });
      f.out.innerHTML = `<span>In ${n0(t.value)} years: volatility <b>${n0(V(t.value) * 1e4)} bp</b></span><span>Standard deviation of the rate: <b>${p2(S(t.value))}</b></span>`;
      explain(f.calc, [
        ['Volatility then:', T`${F(v, 4)}\cdot e^{-${F(a.value, 3)}\cdot ${F(t.value, 0)}} = ${F(V(t.value), 4)}`],
        ['Accumulated standard deviation:', T`\sqrt{\sigma^2\,\frac{1 - e^{-2\alpha T}}{2\alpha}} = ${P(S(t.value), 2)}`],
        ['A Vasicek model with k = α has the same distribution at each horizon. But there all rates have falling volatility with maturity; in Model 3 on any day all rates move in parallel. For options on long bonds this makes a difference.', null],
      ]);
    }
    upd();
  }

  function vizBp(root) {
    const f = frame(root, 'Basis point volatility and the level of rates', 'Three models that coincide at a rate of 8%.');
    const v = slider(f.ctr, { label: 'Volatility at 8% (bp)', min: 50, max: 250, step: 5, value: 120, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.16, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      const X = linspace(0, 0.16, 60), g = [x => v.value, x => v.value * Math.sqrt(x / 0.08), x => v.value * x / 0.08];
      draw(f.plot, { height: 200, x: { domain: [0, 0.16], label: 'Interest rate', format: p0 }, y: { domain: [0, v.value * 2.1], label: 'Basis point volatility a year', format: n0 }, legend: [{ label: 'normal: σ', color: MUTED }, { label: 'CIR: σ√r', color: C1 }, { label: 'lognormal: σr', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, g[0](x)]), color: MUTED, width: 2 }, { type: 'line', data: X.map(x => [x, g[1](x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, g[2](x)]), color: C2, width: 3 }, { type: 'vline', value: r.value, color: C4 }] });
      f.out.innerHTML = `<span>At ${p2(r.value)}: normal <b>${n0(g[0](r.value))} bp</b>, CIR <b>${n0(g[1](r.value))} bp</b>, lognormal <b>${n0(g[2](r.value))} bp</b></span>`;
      explain(f.calc, [
        ['Parameters from the common point:', T`\sigma_{CIR} = \frac{${F(v.value / 1e4, 4)}}{\sqrt{0.08}} = ${F(v.value / 1e4 / Math.sqrt(0.08), 4)},\quad \sigma_{LN} = \frac{${F(v.value / 1e4, 4)}}{0.08} = ${F(v.value / 1e4 / 0.08, 3)}`],
        ['Now:', T`${F(v.value / 1e4 / Math.sqrt(0.08), 4)}\sqrt{${F(r.value, 4)}} = ${F(g[1](r.value) / 1e4, 4)},\quad ${F(v.value / 1e4 / 0.08, 3)}\cdot ${F(r.value, 4)} = ${F(g[2](r.value) / 1e4, 4)}`],
        ['At a rate of zero there is no fluctuation in the last two: rates cannot become negative.', null],
      ]);
    }
    upd();
  }

  function vizDist(root) {
    const f = frame(root, 'Distribution of the short rate in ten years', 'Mean 5% and standard deviation 2.32% in all three cases, or your choice.');
    const m = slider(f.ctr, { label: 'Mean', min: 0.02, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation', min: 0.005, max: 0.035, step: 0.0005, value: 0.0232, format: p2 }, upd);
    const lg = z => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953]; let x = z, y = z, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let q = 1.000000000190015; for (let j = 0; j < 6; j++) q += c[j] / ++y; return -t + Math.log(2.5066282746310005 * q / x); };
    function upd() {
      const M = m.value, S = s.value, sl = Math.sqrt(Math.log(1 + S * S / M / M)), ml = Math.log(M) - sl * sl / 2, kg = M * M / S / S, th = S * S / M, X = linspace(-0.03, 0.16, 120), no = x => Math.exp(-(((x - M) / S) ** 2) / 2) / S / 2.5066, ln = x => x <= 0.0002 ? 0 : Math.exp(-(((Math.log(x) - ml) / sl) ** 2) / 2) / x / sl / 2.5066, ga = x => x <= 0.0002 ? 0 : Math.exp((kg - 1) * Math.log(x) - x / th - kg * Math.log(th) - lg(kg)), top = Math.max(...X.map(x => Math.max(no(x), ln(x), Math.min(ga(x), 80))));
      draw(f.plot, { height: 220, x: { domain: [-0.03, 0.16], label: 'Short rate', format: p0 }, y: { domain: [0, top * 1.05], label: 'Density', format: n0 }, legend: [{ label: 'normal', color: MUTED }, { label: 'CIR (gamma approximation)', color: C1 }, { label: 'lognormal', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, no(x)]), color: MUTED, width: 2 }, { type: 'line', data: X.map(x => [x, Math.min(ga(x), top)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, ln(x)]), color: C2, width: 3 }, { type: 'vline', value: 0, color: C4 }] });
      f.out.innerHTML = `<span>P(rate &lt; 0), normal: <b>${p1(normCdf(-M / S))}</b></span><span>P(rate &gt; ${p0(M + 3 * S)}): normal <b>${p2(1 - normCdf(3))}</b>, lognormal <b>${p2(1 - normCdf((Math.log(M + 3 * S) - ml) / sl))}</b></span>`;
      explain(f.calc, [
        ['Equal mean and variance, but different tails: options far out of the money have very different prices.', null],
        ['Right tail: lognormal heaviest, CIR in between, normal thinnest. Left tail: only the normal distribution reaches below zero.', null],
      ]);
    }
    upd();
  }

  function box(rows, w = 640, h = 190) { return `<div style="overflow-x:auto"><svg viewBox="0 0 ${w} ${h}" style="width:100%;min-width:520px;display:block">${rows}</svg></div>`; }
  const nd = (x, y, a, b, hot) => `<rect x="${x - 48}" y="${y - 19}" width="96" height="38" rx="8" fill="var(--bg2, #14142b)" stroke="${hot ? C2 : C1}" stroke-width="${hot ? 3 : 1.6}"/><text x="${x}" y="${y - 3}" text-anchor="middle" font-size="13" font-weight="700" fill="${hot ? C2 : C1}">${a}</text><text x="${x}" y="${y + 13}" text-anchor="middle" font-size="11" fill="currentColor">${b}</text>`;
  const ln = (a, b, c, d) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${MUTED}" stroke-width="1.8"/>`;
  function vizLn(root) {
    const f = frame(root, 'Lognormal tree with deterministic drift', 'Annual steps: the logarithm of the rate changes by a₁, a₂ plus or minus σ. (Salomon Brothers model)');
    const s = slider(f.ctr, { label: 'Volatility σ (percent of the rate)', min: 0.02, max: 0.4, step: 0.01, value: 0.16, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Drift a₁', min: -0.2, max: 0.3, step: 0.01, value: 0.05, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Drift a₂', min: -0.2, max: 0.3, step: 0.01, value: 0.03, format: n2 }, upd);
    function upd() {
      const r = 0.05, R = [[r], [1, -1].map(j => r * Math.exp(a.value + j * s.value)), [2, 0, -2].map(j => r * Math.exp(a.value + b.value + j * s.value))], X3 = [80, 300, 540], Y3 = [[95], [48, 142], [24, 95, 166]];
      f.plot.innerHTML = box(ln(80, 95, 300, 48) + ln(80, 95, 300, 142) + ln(300, 48, 540, 24) + ln(300, 48, 540, 95) + ln(300, 142, 540, 95) + ln(300, 142, 540, 166) + R.flatMap((q, i) => q.map((x, j) => nd(X3[i], Y3[i][j], p2(x), n0(x * s.value * 1e4) + ' bp', i === 0))).join(''));
      f.out.innerHTML = `<span>Below each rate: its basis point volatility for the next year</span>`;
      explain(f.calc, [
        ['Up node:', T`0.05\,e^{${F(a.value, 2)} + ${F(s.value, 2)}} = ${P(R[1][0], 2)}`],
        ['Two up moves:', T`0.05\,e^{${F(a.value, 2)} ${b.value < 0 ? '-' : '+'} ${F(Math.abs(b.value), 2)} + 2\cdot ${F(s.value, 2)}} = ${P(R[2][0], 2)}`],
        ['Rates are multiplied, not added: never negative, and distances between nodes grow with the level.', null],
      ]);
    }
    upd();
  }

  function vizBk(root) {
    const f = frame(root, 'Black–Karasinski: lognormal with mean reversion', 'The logarithm of the rate reverts to ln θ. Compared with CIR and Vasicek on the same random numbers.');
    let sd = 7; button(f, 'New path', () => { sd++; upd(); });
    const k = slider(f.ctr, { label: 'Speed k', min: 0.02, max: 0.6, step: 0.02, value: 0.15, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility at 5% (bp)', min: 40, max: 250, step: 10, value: 130, format: n0 }, upd);
    const r0 = slider(f.ctr, { label: 'Starting rate', min: 0.005, max: 0.12, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      const R = rng(sd * 3), s0x = v.value / 1e4, th = 0.05, h = 1 / 12; let a = r0.value, b = r0.value, c = r0.value; const A = [[0, a]], B = [[0, b]], D = [[0, c]]; for (let i = 1; i <= 360; i++) { const z = normal(R) * Math.sqrt(h); a += k.value * (th - a) * h + s0x * z; b = Math.max(0, b + k.value * (th - b) * h + s0x / Math.sqrt(th) * Math.sqrt(b) * z); c = c * Math.exp(k.value * (Math.log(th) - Math.log(c)) * h + s0x / th * z); A.push([i / 12, a]); B.push([i / 12, b]); D.push([i / 12, c]); } const all = A.concat(B, D).map(x => x[1]), top = Math.min(0.25, Math.max(...all) + 0.01);
      draw(f.plot, { height: 220, x: { domain: [0, 30], label: 'Years', format: n0 }, y: { domain: [Math.min(0, ...all) - 0.005, top], label: 'Short rate', format: p0 }, legend: [{ label: 'Vasicek', color: MUTED }, { label: 'CIR', color: C1 }, { label: 'Black–Karasinski', color: C2 }], series: [{ type: 'hline', value: 0, color: C4 }, { type: 'line', data: A, color: MUTED, width: 2 }, { type: 'line', data: B, color: C1, width: 2 }, { type: 'line', data: D.map(p => [p[0], Math.min(p[1], top)]), color: C2, width: 2 }] });
      f.out.innerHTML = `<span>Lowest rate: Vasicek <b>${(Math.min(...A.map(x => x[1])) * 100).toFixed(2).replace('-', '−')}%</b>, CIR <b>${p2(Math.min(...B.map(x => x[1])))}</b>, Black–Karasinski <b>${p2(Math.min(...D.map(x => x[1])))}</b></span>`;
      explain(f.calc, [
        ['Black–Karasinski:', T`d\ln r = k(\ln\theta - \ln r)\,dt + \sigma\,dw,\quad \sigma = \frac{${F(s0x, 4)}}{0.05} = ${F(s0x / 0.05, 2)}`],
        ['When rates are low, the lognormal model hardly moves; when they are high, it swings widely.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/volmodels', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 14',
    title: 'The Art of Term Structure Models: Volatility and Distribution',
    lead: 'If rates are at 1%, can they move as much in a year as at 10%? The answer decides which model prices an option correctly. This chapter keeps the drift simple and varies the second term: volatility that depends on time, on the square root of the rate, or on the rate itself.',
    tex: T`dr = k(\theta - r)\,dt + \htmlClass{c-beta}{\sigma}\,\htmlClass{c-prem}{r^{\gamma}}\,dw:\qquad \gamma = 0,\ \tfrac12,\ 1`,
    legend: [['c-beta', 'volatility parameter'], ['c-prem', 'dependence on the level: normal, CIR, lognormal']],
    story: [
      ['vm-td', '<path d="M12 10 C28 40 56 50 108 54" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 58 H110 M12 58 V6" stroke="currentColor" stroke-width="4"/>', 'Time-dependent volatility', 'Calmer in the distance'],
      ['vm-cir', '<path d="M12 56 C20 26 50 14 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><text x="84" y="50" font-size="24" text-anchor="middle" fill="currentColor">√r</text>', 'CIR', 'Square root of the rate'],
      ['vm-ln', '<path d="M12 56 L108 8" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 58 H110 M12 58 V6" stroke="currentColor" stroke-width="4"/>', 'Lognormal models', 'Proportional to the rate'],
      ['vm-bp', '<rect x="16" y="40" width="20" height="16" fill="currentColor"/><rect x="50" y="26" width="20" height="30" fill="currentColor"/><rect x="84" y="8" width="20" height="48" fill="var(--hero-accent)"/>', 'Basis point volatility', 'The common measure'],
    ],
    secs: [
      ['vm-theory', '0. Theory', 'How much can a rate move?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Basis point volatility</b><p>Standard deviation of absolute rate changes per year.</p></div>
<div><b>Yield volatility</b><p>Standard deviation relative to the level (percent of the rate).</p></div>
<div><b>Term structure of volatility</b><p>Volatility for options of different maturities.</p></div>
<div><b>CIR</b><p>Cox, Ingersoll and Ross 1985.</p></div>
<div><b>Lognormal rate</b><p>The logarithm is normally distributed; the rate is always positive.</p></div>
<div><b>Black–Karasinski</b><p>Lognormal with mean reversion.</p></div>
<div><b>Calibration</b><p>Choice of parameters according to market prices.</p></div>
<div><b>Overfitting</b><p>Exact fit without predictive power.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>John Cox, Jonathan Ingersoll and Stephen Ross derived their model from an economy in equilibrium; the paper circulated for years before being printed in 1985. In the high-rate years around 1980 fluctuations were huge, and this supported models with level dependence. Low rates after 2008 showed the opposite: basis point volatility hardly depended on the level. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: one term more</h3>
<p>Volatility may depend on time (then one can fit caps of all maturities) or on the level (then negative rates disappear). All models can be made to agree today; they differ in what they say about distant and extreme rates.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The dependence on the level is known.</b> Data give different answers by period.</p>
<p><b>2. Volatility is not random itself.</b> In reality it jumps; then options on options are wrongly priced.</p>
<p><b>3. The future volatility path is as foreseen today.</b> Models fitted to all options assume today that volatility will fall in exactly this manner.</p>
</div>`],
      ['vm-td', '1. Time-dependent volatility', 'Calmer in the distance', T`
<viz vizTd>
<table class="t"><thead><tr><th></th><th>Mean reversion (Vasicek)</th><th>Time-dependent (Model 3)</th></tr></thead><tbody>
<tr><td>Volatility of the 30-year rate today</td><td>lower than that of the short rate</td><td>equal to that of the short rate</td></tr>
<tr><td>In ten years</td><td>as today</td><td>all volatilities lower</td></tr>
<tr><td>Use</td><td>portfolios with long and short bonds</td><td>quoting caps consistently with market prices</td></tr>
</tbody></table>
<p>Prudent practice: time dependence only for interpolation between liquid prices, not as a forecast for thirty years.</p>`],
      ['vm-cir', '2. CIR', 'Square root of the rate', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Cox–Ingersoll–Ross</span>$$dr = k(\theta - r)\,dt + \sigma\sqrt{r}\,dw$$</div></div>
<viz vizBp>`],
      ['vm-ln', '3. Lognormal models', 'Proportional to the rate', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">With deterministic drift (Salomon Brothers)</span>$$dr = a_tr\,dt + \sigma r\,dw$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">With mean reversion (Black–Karasinski)</span>$$d\ln r = k_t(\ln\theta_t - \ln r)\,dt + \sigma_t\,dw$$</div></div>
<viz vizLn>
<viz vizBk>
<p>A Black–Karasinski tree recombines only if the time steps are adjusted: their length is chosen so that the change in volatility and mean reversion compensate each other.</p>`],
      ['vm-bp', '4. Basis point volatility', 'The common measure', T`
<viz vizDist>
<table class="t"><thead><tr><th>Model</th><th>bp volatility</th><th>Negative rates</th><th>Exact prices of simple options</th></tr></thead><tbody>
<tr><td>Vasicek, Ho–Lee</td><td>σ</td><td>possible</td><td>yes (formula)</td></tr>
<tr><td>CIR</td><td>σ√r</td><td>no</td><td>yes</td></tr>
<tr><td>Lognormal</td><td>σr</td><td>no</td><td>tree required</td></tr>
</tbody></table>
<p>For securities whose value depends on average rates, the three models agree when equally calibrated. For options far out of the money they differ greatly. For a more modern model with several factors see <a href="#/frm2mr/gaussplus">Gauss+</a>.</p>`],
      ['vm-prac', 'In practice', 'Choosing a volatility model for caps', T`
<ol class="steps">
<li><b>Collect prices</b><span class="who">trader</span><p>Caps of 1 to 10 years with several strikes.</p></li>
<li><b>Look at history</b><span class="who">quant</span><p>bp volatility by rate level since 1990.</p></li>
<li><b>Choose the exponent</b><span class="who">quant</span><p>Below 2% strong dependence, between 2% and 8% nearly none.</p></li>
<li><b>Consider negative rates</b><span class="who">quant</span><p>Shift the rate by 3% (shifted model).</p></li>
<li><b>Fit</b><span class="who">system</span><p>Time-dependent only up to 5 years.</p></li>
<li><b>Test out of sample</b><span class="who">validation</span><p>Do hedges work the following month?</p></li>
<li><b>Compare extremes</b><span class="who">validation</span><p>Cap at 9%: normal 0.04, lognormal 0.31. Reserve the difference.</p></li>
<li><b>Document limits</b><span class="who">model risk</span><p>Not for options with maturities above 10 years.</p></li>
</ol>`],
    ],
    viz: { vizTd, vizBp, vizLn, vizBk, vizDist },
    qa: [
      ['Describe the model with time-dependent volatility and assess it.', 'The volatility of the short rate is a function of time, for example σe^(−αt), so one can fit market prices of options with different maturities. It is useful for quoting further options consistently with these prices. But it implies a particular path of future volatility, for instance that it will be very low in twenty years, which is hardly credible, and in it all rates move in parallel.', ['σ(t)', 'fits caps', 'implausible future']],
      ['Compare CIR and lognormal models.', 'In the CIR model, the basis point volatility rises with the square root of the rate, in the lognormal model in proportion to it. Both prevent negative rates. The lognormal distribution has a heavier right tail and thus gives higher prices for options on high rates. For CIR there are closed-form bond prices, for lognormal models one uses trees.', ['√r versus r', 'no negative rates', 'tails']],
      ['How is the short rate tree built with a lognormal model with deterministic drift?', 'One builds a tree for the natural logarithm of the rate with normal steps: up adds a₁dt + σ√dt, down a₁dt − σ√dt. Then one takes the exponential function, so the factors multiply: r₀e^(a₁dt + σ√dt). The tree recombines, and with time-dependent drift it can be fitted to the curve, as a lognormal version of Ho–Lee.', ['tree for ln r', 'exponential', 'recombines']],
      ['What distinguishes the Black–Karasinski model?', 'The logarithm of the rate follows a process with mean reversion to a time-dependent target, with time-dependent speed and volatility. The rate is always positive, the model fits the curve and the volatility structure. The tree recombines only with specially chosen time steps, and no formulas exist.', ['ln r reverts', 'three functions of time', 'variable step lengths']],
      ['How would you judge which volatility specification is appropriate?', 'By looking at how the basis point volatility behaved at various levels of interest rates in the past, and at the smile in option prices. Then by considering what the security depends on: near-the-money options are robust, extreme strikes are sensitive. Finally by testing the hedging success out of sample. A good in-sample fit alone proves little.', ['data by level', 'dependence on tails', 'hedging test']],
    ],
    probs: [
      ['Model 3 (3 points)', 'σ = 1.26%, α = 0.025. Volatility in 10 years? Standard deviation of the rate after 10 years?', [
        ['Volatility', T`$$1.26e^{-0.25} = 0.981\%$$`],
        ['Standard deviation', T`$$1.26\sqrt{\frac{1 - e^{-0.5}}{0.05}} = 3.53\%$$`]]],
      ['Basis point volatility (3 points)', 'At 8% it is 120 bp. CIR and lognormal parameters? Volatility at 4%?', [
        ['CIR', T`$$0.012/\sqrt{0.08} = 0.0424;\quad 0.0424\sqrt{0.04} = 85\ \text{bp}$$`],
        ['Lognormal', T`$$0.012/0.08 = 0.15;\quad 0.15\cdot 0.04 = 60\ \text{bp}$$`]]],
      ['CIR step (3 points)', 'r = 3%, θ = 6%, k = 0.2, σ = 0.07. Expected change and volatility over a month? Nodes?', [
        ['Drift', T`$$0.2\cdot 0.03/12 = 5.0\ \text{bp}$$`],
        ['Volatility', T`$$0.07\sqrt{0.03}\sqrt{1/12} = 35.0\ \text{bp}$$`],
        ['Nodes', T`$$3.40\%;\quad 2.70\%$$`]]],
      ['Lognormal tree (3 points)', 'r₀ = 5%, σ = 16%, a₁ = 0.05, a₂ = 0.03, annual steps. Nodes after two years?', [
        ['uu', T`$$5e^{0.08 + 0.32} = 7.46\%$$`],
        ['ud', T`$$5e^{0.08} = 5.42\%$$`],
        ['dd', T`$$5e^{0.08 - 0.32} = 3.93\%$$`]]],
      ['Quotation (2 points)', 'A cap is quoted with a lognormal volatility of 22% at a forward rate of 4.5%. Approximate basis point volatility?', [
        ['bp', T`$$0.22\cdot 4.5\% = 99\ \text{bp}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Orso values interest rate caps with a lognormal model with σ = 25%. The model was calibrated when rates were at 4%. Since then rates have fallen to 1%, and traders observe that actual rate changes have remained at about 100 bp a year. A proposal: use a CIR model or a normal model instead. The bank also has written floors with a strike of 0%.</p>',
    mcq: [
      ['Case: when calibrated at 4%, the basis point volatility of the model was:', ['100 bp', '25 bp', '625 bp', '400 bp'], 0, '25% · 4%.'],
      ['Case: with unchanged σ the lognormal model at a rate of 1% assumes a volatility of:', ['25 bp', '100 bp', '50 bp', '10 bp'], 0, 'It understates the actual 100 bp by a factor of four. One would need σ = 100%.'],
      ['Case: a CIR model calibrated at 4% to 100 bp would give at 1%:', ['50 bp', '25 bp', '100 bp', '71 bp'], 0, '√(1/4) = one half. It is better, but still too low; the normal model would fit.'],
      ['Case: the floors with strike 0% have in the lognormal model a value of:', ['zero, since rates cannot become negative', 'the same as in the normal model', 'an infinite value', 'exactly 1%'], 0, 'The model is thus blind to a real risk of the bank.'],
      ['In the CIR model basis point volatility is proportional to:', ['the square root of the rate', 'the rate', 'the square of the rate', 'time'], 0, 'If the rate quadruples, volatility doubles.'],
      ['The disadvantage of a time-dependent volatility fitted to all caps is that:', ['it implies an implausible path of future volatility', 'it does not fit prices', 'rates become negative', 'it has no drift'], 0, 'Today’s structure is treated as a fixed forecast. In a year the model must be refitted.'],
      ['A lognormal tree with σ = 20% and no drift starts at 6%. The upper node after a year (annual step):', ['7.33%', '7.20%', '6.20%', '8.00%'], 0, '6 · e^0.2 = 7.328. Multiplying by 1.2 neglects the exponential form.'],
      ['Which model has the heaviest right tail with equal mean and variance?', ['Lognormal', 'Normal', 'CIR', 'All equal'], 0, 'Hence it gives the highest prices for caps with high strikes.'],
      ['The Black–Karasinski model is best described as:', ['lognormal with mean reversion', 'normal with constant drift', 'CIR with jumps', 'a model with constant basis point volatility'], 0, 'The logarithm of the rate returns to the logarithm of the target.'],
      ['Model 3 with α = 0.03 and Vasicek with k = 0.03 have in common:', ['the standard deviation of the short rate at each horizon', 'the volatility of the 30-year rate', 'the curve shifts', 'the same drift'], 0, 'They differ in how a shock affects long rates: in parallel, or fading.'],
      ['A volatility of 18% lognormal at a rate of 5% corresponds to a basis point volatility of:', ['90 bp', '180 bp', '18 bp', '36 bp'], 0, '0.18 · 5% = 0.90%.'],
      ['For which security is the choice of the volatility specification least important?', ['An option at the money with a model calibrated to this option', 'A cap with a very high strike', 'A floor at 0%', 'A 20-year option far out of the money'], 0, 'All models agree where they have been fitted. The differences lie in the tails.'],
    ],
    sum: {
      formulas: [['Model 3', T`$\sigma(t)=\sigma e^{-\alpha t}$`, 'all rates in parallel'], ['CIR', T`$\sigma\sqrt r$`, 'bp volatility'], ['lognormal', T`$\sigma r$`, 'bp volatility'], ['std dev Model 3', T`$\sigma\sqrt{\tfrac{1-e^{-2\alpha T}}{2\alpha}}$`, 'like Vasicek with k = α']],
      mistakes: [['σ of CIR in basis points.', 'Only σ√r is.'], ['Multiply by (1 + σ).', 'By e to the σ.'], ['Exact fit = right model.', 'Test hedges.'], ['Lognormal volatility constant when rates fall.', 'It usually rises sharply.']],
      terms: [['cap', 'pays if the rate exceeds a limit'], ['shifted model', 'rate + constant modelled'], ['parallel shift', 'all rates by the same amount'], ['strike', 'exercise price or rate'], ['closed form', 'formula without tree']],
      goals: [['Rate process with time-dependent volatility, comparison', '<a href="#vm-td">Part 1</a>, T1, P1'], ['CIR, basis point volatility', '<a href="#vm-cir">Part 2</a>, T2, P2, P3'], ['Lognormal with drift, mean reversion', '<a href="#vm-ln">Part 3</a>, T3, T4, P4'], ['Efficacy and choice', '<a href="#vm-bp">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/drift">The Art of Term Structure Models: Drift</a>. Next: <a href="#/frm2mr/smile">Volatility Smiles</a>.',
    },
    defs: { r: ['Short rate', ''], k: ['Speed of mean reversion', ''], th: ['Target rate', ''], s: ['Volatility parameter', 'Its unit depends on the model.'], g: ['Exponent of the level dependence', ''], a: ['Speed at which volatility decreases', ''], at: ['Drift of the logarithm in period t', ''], dw: ['Random term', 'Standard deviation √dt.'] },
    symbols: [['r', 'r'], ['k', 'k'], [T`\theta`, 'th'], [T`\sigma`, 's'], [T`\gamma`, 'g'], [T`\alpha`, 'a'], ['a_t', 'at'], ['dw', 'dw']],
    terms: [['smile', 'Implied volatility depending on the strike.'], ['caps', 'Options on high interest rates.'], ['out of sample', 'In a period not used for estimation.']],
  });
})();
