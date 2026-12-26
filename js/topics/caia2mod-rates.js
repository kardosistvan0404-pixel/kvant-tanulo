/* CAIA Level II · Models · Modeling Overview and Interest Rate Models
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);

  const vizType = root => caseLab(root, 'What kind of model is it?', '', [
    ['Investors should hold the portfolio with the highest Sharpe ratio.', 0, '', 'Says what one ought to do: normative.', ['Normative', 'Positive']],
    ['Managers of losing funds take more risk in the last quarter.', 1, '', 'Describes what people do: positive.', ['Normative', 'Positive']],
    ['A formula for the price of an option derived from the absence of arbitrage.', 0, '', 'Built on assumptions by deduction: theoretical.', ['Theoretical', 'Empirical']],
    ['Yield spreads regressed on ten accounting ratios, whichever fits best.', 1, '', 'Starts from data: empirical.', ['Theoretical', 'Empirical']],
    ['Returns of 400 funds in 2025 explained by their size and fees.', 0, '', 'Many units at one time: cross-sectional.', ['Cross-sectional', 'Time-series', 'Panel']],
    ['Volatility of one index day by day, dependent on yesterday’s shock (ARCH/GARCH).', 1, '', 'One unit over time.', ['Cross-sectional', 'Time-series', 'Panel']],
    ['Returns of 400 funds over ten years, in one regression.', 2, '', 'Both dimensions: panel data.', ['Cross-sectional', 'Time-series', 'Panel']],
  ], []);

  function vizVas(root) {
    const f = frame(root, 'Vasicek: a spring pulling towards the mean', 'Monthly steps over ten years. The dashed line is the expected path.');
    let seed = 3;
    const r0 = slider(f.ctr, { label: 'Current short rate', min: 0, max: 0.12, step: 0.0025, value: 0.025, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Long-term mean μ', min: 0, max: 0.1, step: 0.0025, value: 0.04, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Speed of adjustment κ', min: 0, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility σ', min: 0, max: 0.03, step: 0.001, value: 0.01, format: p1 }, upd);
    button(f, 'New paths', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), ser = [], dt = 1 / 12; let lo = 0, hi = 0.08;
      for (let j = 0; j < 5; j++) { let r = r0.value; const d = [[0, r]]; for (let i = 1; i <= 120; i++) { r += k.value * (m.value - r) * dt + s.value * Math.sqrt(dt) * normal(R); d.push([i * dt, r]); lo = Math.min(lo, r); hi = Math.max(hi, r); } ser.push({ type: 'line', data: d, color: j ? MUTED : C1, width: j ? 1.4 : 2.4 }); }
      const e1 = r0.value + k.value * (m.value - r0.value);
      ser.push({ type: 'line', data: linspace(0, 10, 60).map(t => [t, m.value + (r0.value - m.value) * Math.exp(-k.value * t)]), color: C3, dash: true, width: 3 });
      draw(f.plot, { height: 210, x: { domain: [0, 10], label: 'Year', format: n0 }, y: { domain: [lo * 1.05, hi * 1.05], label: 'Short rate', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }].concat(ser) });
      f.out.innerHTML = `<span>Expected next year: <b>${p2(e1)}</b></span><span>Half of the gap closes in: <b>${k.value > 0 ? n1(Math.log(2) / k.value) + ' years' : 'never'}</b></span>`;
      explain(f.calc, [
        ['Expected rate one period (a year) ahead:', T`${P(r0.value, 2)} + ${F(k.value, 2)}\cdot(${P(m.value, 2)} - ${P(r0.value, 2)}) = ${P(e1, 2)}`],
        ['The spring closes the same fraction of the remaining gap each year. κ = 0: a random walk; κ = 1: back at the mean on average within one year.', null],
        ['σ is the same whatever the rate: at 1% and at 10% the rate moves by just as many percentage points. This is the main criticism of the model, along with the possibility of negative rates.', null],
      ]);
    }
    upd();
  }

  function vizNeg(root) {
    const f = frame(root, 'Vasicek or CIR: the same shocks near zero', '400 paths over five years, monthly steps, the same random numbers in both models.');
    const r0 = slider(f.ctr, { label: 'Current short rate', min: 0.0025, max: 0.08, step: 0.0025, value: 0.01, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the rate at its present level', min: 0.002, max: 0.02, step: 0.001, value: 0.01, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Long-term mean', min: 0.005, max: 0.08, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      const R = rng(11), dt = 1 / 12, K = 0.3, sc = s.value / Math.sqrt(r0.value); let nv = 0, nc = 0, V0, C0;
      for (let j = 0; j < 400; j++) { let v = r0.value, c = r0.value, a = false, b = false; const dv = [[0, v]], dc = [[0, c]]; for (let i = 1; i <= 60; i++) { const z = normal(R) * Math.sqrt(dt); v += K * (m.value - v) * dt + s.value * z; const cp = Math.max(c, 0); c = Math.max(0, c + K * (m.value - cp) * dt + sc * Math.sqrt(cp) * z); if (v < 0) a = true; if (c < 0) b = true; dv.push([i * dt, v]); dc.push([i * dt, c]); } nv += a; nc += b; if (!j) { V0 = dv; C0 = dc; } if (a && !(V0.neg)) { V0 = dv; V0.neg = true; C0 = dc; } }
      const all = V0.concat(C0).map(q => q[1]);
      draw(f.plot, { height: 200, x: { domain: [0, 5], label: 'Year', format: n0 }, y: { domain: [Math.min(-0.005, ...all) * 1.1, Math.max(...all, 0.02) * 1.1], label: 'Short rate', format: p1 }, legend: [{ label: 'Vasicek', color: C2 }, { label: 'CIR', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: V0, color: C2, width: 2.2 }, { type: 'line', data: C0, color: C1, width: 2.2 }] });
      f.out.innerHTML = `<span>Paths falling below zero at least once: Vasicek <b>${p0(nv / 400)}</b>, CIR <b>${p0(nc / 400)}</b></span>`;
      explain(f.calc, [
        ['Volatility parameter of the CIR model, set so that both start with the same volatility:', T`\frac{${P(s.value, 1)}}{\sqrt{${F(r0.value, 4)}}} = ${F(sc, 3)}`],
        ['Its volatility if the rate falls to a quarter:', T`${F(sc, 3)}\cdot\sqrt{${F(r0.value / 4, 5)}} = ${P(s.value / 2, 2)}\ \text{(half)}`],
        ['Near zero the shocks of CIR fade away and only the pull upwards remains. (In a simulation with finite steps a small overshoot is cut off at zero.) After 2014 negative rates did occur in Europe and Japan, so what had been a defect of Vasicek became an advantage.', null],
      ]);
    }
    upd();
  }

  function vizTerm(root) {
    const f = frame(root, 'From one short rate to a whole yield curve', 'Zero-coupon yields in the Vasicek model; the mean is the one investors price with.');
    const r0 = slider(f.ctr, { label: 'Current short rate', min: 0, max: 0.12, step: 0.0025, value: 0.03, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Long-term mean μ', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Speed κ', min: 0.05, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility σ', min: 0, max: 0.03, step: 0.001, value: 0.01, format: p1 }, upd);
    button(f, 'Falling curve', () => { r0.value = 0.07; m.value = 0.04; upd(); });
    button(f, 'Humped curve', () => { r0.value = 0.055; m.value = 0.06; k.value = 0.2; s.value = 0.018; upd(); });
    function upd() {
      const K = k.value, S = s.value, y = t => { const B = (1 - Math.exp(-K * t)) / K, A = (B - t) * (K * K * m.value - S * S / 2) / K / K - S * S * B * B / 4 / K; return (B * r0.value - A) / t; }, X = linspace(0.1, 30, 80), D = X.map(t => [t, y(t)]), v = D.map(d => d[1]).concat(r0.value, m.value), lo = Math.min(...v), hi = Math.max(...v), mx = Math.max(...D.map(d => d[1])), inf = m.value - S * S / 2 / K / K, sh = mx > Math.max(y(0.1), y(30)) + 0.0004 ? 'humped' : y(30) > r0.value + 0.0002 ? 'rising' : y(30) < r0.value - 0.0002 ? 'falling' : 'flat';
      draw(f.plot, { height: 210, x: { domain: [0, 30], label: 'Maturity (years)', format: n0 }, y: { domain: [Math.min(0, lo) - 0.002, hi + 0.01], label: 'Yield', format: p0 }, series: [{ type: 'hline', value: m.value, color: MUTED, dash: true }, { type: 'line', data: D, color: C1, width: 3 }, { type: 'points', data: [[0, r0.value]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Shape: <b>${sh}</b></span><span>2 years: <b>${p2(y(2))}</b>, 10 years: <b>${p2(y(10))}</b>, 30 years: <b>${p2(y(30))}</b></span>`;
      explain(f.calc, [
        ['Sensitivity of the bond price to the short rate at 10 years:', T`B(10) = \frac{1 - e^{-${F(K, 2)}\cdot 10}}{${F(K, 2)}} = ${F((1 - Math.exp(-10 * K)) / K, 2)}\ \text{instead of 10}`],
        ['Limit of very long yields:', T`\mu - \frac{\sigma^2}{2\kappa^2} = ${P(inf, 2)}`],
        ['The direction of the curve is mainly given by where the short rate stands compared with the mean. With a single factor all yields move together, and the model cannot be made to match every observed yield: its parameters are too few.', null],
      ]);
    }
    upd();
  }

  function vizHL(root) {
    const f = frame(root, 'Ho–Lee: the drift is chosen so that the model matches the market', 'Two-year tree with equal risk-neutral probabilities. The observed yields are inputs.');
    const y1 = slider(f.ctr, { label: 'One-year yield', min: 0.005, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const y2 = slider(f.ctr, { label: 'Two-year yield', min: 0.005, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility (percentage points)', min: 0, max: 0.03, step: 0.001, value: 0.01, format: p1 }, upd);
    const pr = (t) => 0.5 * (1 / (1 + y1.value + t + s.value) + 1 / (1 + y1.value + t - s.value)) / (1 + y1.value);
    function upd() {
      const tg = 1 / (1 + y2.value) ** 2; let a = -0.3, b = 0.3; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (pr(c) > tg) a = c; else b = c; } const th = (a + b) / 2, u = y1.value + th + s.value, d = y1.value + th - s.value, X = linspace(th - 0.03, th + 0.03, 40), P0 = X.map(x => [x, pr(x)]);
      draw(f.plot, { height: 180, x: { domain: [th - 0.03, th + 0.03], label: 'Drift θ', format: p1 }, y: { domain: [P0[40][1], P0[0][1]], label: 'Price of the 2-year bond', format: n2 }, series: [{ type: 'hline', value: tg, color: C3, dash: true }, { type: 'line', data: P0, color: C1, width: 3 }, { type: 'points', data: [[th, tg]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Drift θ: <b>${h2(th)}</b></span><span>Next year’s rate: <b>${p2(u)}</b> or <b>${p2(d)}</b></span>${d < 0 ? '<span>The lower rate is negative: possible in this model</span>' : ''}`;
      explain(f.calc, [
        ['Observed price of the two-year bond:', T`\frac{1}{${F(1 + y2.value, 4)}^2} = ${F(tg, 4)}`],
        ['Price in the tree with this drift:', T`\frac{1}{${F(1 + y1.value, 4)}}\cdot\frac{1}{2}\left(\frac{1}{${F(1 + u, 4)}} + \frac{1}{${F(1 + d, 4)}}\right) = ${F(pr(th), 4)}`],
        ['The difference between the two rates is 2σ, always the same: volatility does not depend on the level, and there is no reversion to a mean. For each further year there is one more θ and one more observed yield.', null],
      ]);
    }
    upd();
  }

  function vizBDT(root) {
    const f = frame(root, 'Calibrating a two-period Black–Derman–Toy tree', 'Two conditions, two unknowns: the level comes from the yields, the distance from caplet volatility.');
    const y1 = slider(f.ctr, { label: 'One-year rate', min: 0.01, max: 0.1, step: 0.0025, value: 0.04, format: p2 }, upd);
    const y2 = slider(f.ctr, { label: 'Two-year yield', min: 0.01, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Implied volatility of the 1-year caplet', min: 0, max: 0.6, step: 0.01, value: 0.18, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Strike of the caplet', min: 0.01, max: 0.12, step: 0.0025, value: 0.05, format: p2 }, upd);
    function upd() {
      const tot = (1 + y2.value) ** 2, av = tot / (1 + y1.value) - 1, d = 2 * av / (1 + Math.exp(2 * s.value)), u = d * Math.exp(2 * s.value), cu = Math.max(0, u - k.value) / (1 + u), cd = Math.max(0, d - k.value) / (1 + d), c = 0.5 * (cu + cd) / (1 + y1.value);
      const hi = Math.max(u, y1.value) * 1.15, lo = Math.min(0, d);
      draw(f.plot, { height: 180, x: { domain: [-0.1, 1.2], label: 'Year', format: n0 }, y: { domain: [lo, hi], label: 'Short rate', format: p0 }, series: [{ type: 'hline', value: k.value, color: MUTED, dash: true }, { type: 'line', data: [[0, y1.value], [1, u]], color: C2, width: 3 }, { type: 'line', data: [[0, y1.value], [1, d]], color: C3, width: 3 }, { type: 'points', data: [[0, y1.value], [1, u], [1, d]], color: C1, r: 7 }] });
      f.out.innerHTML = av > 0 ? `<span>Up: <b>${p2(u)}</b>, down: <b>${p2(d)}</b></span><span>Caplet on 100: <b>${n3(100 * c)}</b></span>` : '<span>The two yields imply a negative rate for next year: a lognormal model cannot show it.</span>';
      explain(f.calc, [
        ['Level: the average of the two rates from two-year returns:', T`\frac{${F(1 + y2.value, 4)}^2}{${F(1 + y1.value, 4)}} - 1 = ${P(av, 2)}`],
        ['Distance: ratio of the two rates:', T`\frac{r_u}{r_d} = e^{2\cdot ${F(s.value, 2)}} = ${F(Math.exp(2 * s.value), 3)}`],
        ['Solution:', T`r_d = \frac{2\cdot ${P(av, 2)}}{1 + ${F(Math.exp(2 * s.value), 3)}} = ${P(d, 2)},\qquad r_u = ${P(d, 2)}\cdot ${F(Math.exp(2 * s.value), 3)} = ${P(u, 2)}`],
        ['Caplet: discounted average payoff in the two states:', T`\frac{0.5\,(${F(100 * cu, 3)} + ${F(100 * cd, 3)})}{${F(1 + y1.value, 4)}} = ${F(100 * c, 3)}`],
      ]);
    }
    upd();
  }

  function vizPQ(root) {
    const f = frame(root, 'Two probabilities for the same event', 'An asset ends the year at one of two values. P: how often. Q: at what probability is today’s price right without a risk premium?');
    const p = slider(f.ctr, { label: 'True probability of the good outcome (P)', min: 0.05, max: 0.95, step: 0.01, value: 0.65, format: p0 }, upd);
    const S = slider(f.ctr, { label: 'Price today', min: 86, max: 112, step: 0.5, value: 100, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const U = 120, D = 85, q = (S.value * (1 + r.value) - D) / (U - D), e = p.value * U + (1 - p.value) * D, er = e / S.value - 1, ok = q > 0 && q < 1;
      f.plot.innerHTML = bars([['P: true frequency', p.value, C1], ['Q: priced in', Math.min(1, Math.max(0, q)), C2]].map(([x, v, c]) => ({ label: x, off: 0, w: 100 * v, color: c, text: p0(v) })));
      f.out.innerHTML = ok ? `<span>Expected return under P: <b>${p1(er)}</b>, under Q: <b>${p1(r.value)}</b></span><span>Risk premium: <b>${h1(er - r.value)}</b></span>` : '<span>At this price there would be an arbitrage: Q would have to be outside 0–1.</span>';
      explain(f.calc, [
        ['Q from today’s price:', T`q = \frac{${F(S.value, 1)}\cdot ${F(1 + r.value, 3)} - 85}{120 - 85} = ${F(q, 3)}`],
        ['Expected value under P:', T`${F(p.value, 2)}\cdot 120 + ${F(1 - p.value, 2)}\cdot 85 = ${F(e, 2)}`],
        ['A call with strike 100, valued by Q:', T`\frac{${F(Math.max(0, Math.min(1, q)), 3)}\cdot 20}{${F(1 + r.value, 3)}} = ${F(Math.max(0, Math.min(1, q)) * 20 / (1 + r.value), 2)}`],
        ['The price of the derivative needs only Q. For a forecast or a risk report P is needed. If you read Q as a forecast, you will usually overestimate bad outcomes.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2mod/rates', level: 'C2',
    kicker: 'CAIA Level II · Models and Allocation',
    title: 'Modeling Overview and Interest Rate Models',
    lead: 'A map is useful because it leaves things out. First we classify models, then we follow four ways of describing how the short-term interest rate moves: two that explain the yield curve and two that take it as given. At the end: why the probability in a price is not the probability in a forecast.',
    tex: T`r_{t+1} = r_t + \htmlClass{c-beta}{\kappa(\mu - r_t)} + \htmlClass{c-prem}{\sigma\,\varepsilon_{t+1}}`,
    legend: [['c-beta', 'pull towards the mean'], ['c-prem', 'random shock']],
    story: [
      ['ir-type', '<rect x="8" y="10" width="46" height="18" fill="currentColor"/><rect x="66" y="10" width="46" height="18" fill="var(--hero-accent)"/><rect x="8" y="38" width="46" height="18" fill="var(--hero-accent)"/><rect x="66" y="38" width="46" height="18" fill="currentColor"/>', 'Types of models', 'Four distinctions'],
      ['ir-eq', '<path d="M8 32 H112" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/><path d="M8 56 L22 44 L34 48 L48 34 L60 38 L74 26 L88 34 L100 28 L112 33" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Vasicek, CIR', 'Equilibrium models'],
      ['ir-arb', '<path d="M12 32 L52 16 L104 8 M12 32 L52 48 L104 56 M52 16 L104 32 L52 48" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="12" cy="32" r="7" fill="var(--hero-accent)"/>', 'Ho–Lee, BDT', 'Arbitrage-free models'],
      ['ir-pq', '<rect x="22" y="14" width="26" height="42" fill="currentColor"/><rect x="72" y="26" width="26" height="30" fill="var(--hero-accent)"/>', 'P and Q', 'Forecast or price?'],
    ],
    secs: [
      ['ir-theory', 'Theory', 'Theory: why model interest rates?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Exogenous variable</b><p>Comes from outside; the model does not explain it.</p></div>
<div><b>Endogenous variable</b><p>The result, determined inside the model.</p></div>
<div><b>Short rate</b><p>Riskless interest rate for a very short period (here often a year).</p></div>
<div><b>Mean reversion</b><p>High values tend to fall, low ones to rise.</p></div>
<div><b>Term structure</b><p>Yields of zero-coupon bonds by maturity.</p></div>
<div><b>Calibration</b><p>Choosing parameters so that the model reproduces observed prices.</p></div>
<div><b>Caplet</b><p>Option paying when a rate exceeds the strike in one period.</p></div>
<div><b>Risk-neutral probability</b><p>Probability with which every asset is expected to earn the riskless rate.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Oldřich Vašíček, a mathematician from Prague, was on holiday in Western Europe in August 1968 when tanks entered his country. He did not go home; in California he found a job at a bank which was experimenting with quantitative investing. His paper of 1977 borrowed a tool from physics: the process describing a particle on a spring in a warm liquid. The bond market became calculable, starting from a single random number. Nearly forty years later the feature criticised most often, that rates may turn negative, came true. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two questions, two families</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Equilibrium (first generation)</span><p>Economic assumptions about the short rate → <b>the yield curve is the output</b>. Question: what should the curve look like? Which bond is mispriced?</p></div><div class="fcard"><span class="flabel">Arbitrage-free (second generation)</span><p><b>The observed curve is the input</b> → parameters change over time so that it fits exactly. Question: what is an option worth, given today’s bond prices?</p></div></div>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. One factor moves everything.</b> All yields rise and fall together; the models here cannot show a curve that twists.</p>
<p><b>2. Shocks are of a known form.</b> Normal shocks with constant size allow negative rates; proportional ones do not.</p>
<p><b>3. Parameters are stable.</b> In equilibrium models yes. In arbitrage-free ones they are re-estimated daily: a sign that the model is a tool of interpolation.</p>
<p><b>4. No arbitrage.</b> This allows pricing without knowing risk premiums.</p>
</div>`],
      ['ir-type', 'Types', 'Types of models', T`
<table class="t"><tr><th>Distinction</th><th>One side</th><th>Other side</th></tr>
<tr><td>Purpose</td><td><b>Normative:</b> how one should act</td><td><b>Positive:</b> how people do act</td></tr>
<tr><td>Method</td><td><b>Theoretical:</b> deduced from assumptions</td><td><b>Empirical:</b> derived from observations</td></tr>
<tr><td>Use</td><td><b>Applied:</b> solves a present problem</td><td><b>Abstract:</b> insight for its own sake, perhaps useful later</td></tr>
<tr><td>Data</td><td><b>Cross-sectional:</b> many units at one time</td><td><b>Time-series:</b> one unit over time (both: <b>panel</b>)</td></tr></table>
<viz type>
<p><b>Which when?</b> Where securities can be compared exactly (options, bonds), theoretical models work well. Where there are few prices and complex behaviour (hedge funds, private equity, real estate), analysts rely rather on empirical ones: with more danger of mistaking coincidence for a rule.</p>
<p>A widely used time-series tool is <b>ARCH/GARCH</b>: volatility depends on recent shocks, so calm and stormy periods cluster (more: <a href="#/cfa2q/timeseries">Time-Series Analysis</a>).</p>`],
      ['ir-eq', 'Equilibrium', 'Equilibrium models: Vasicek and CIR', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Vasicek</span>$$r_{t+1} = r_t + \kappa(\mu - r_t) + \sigma\varepsilon_{t+1}$$</div><div class="fcard"><span class="flabel">Cox–Ingersoll–Ross (CIR)</span>$$\small r_{t+1} = r_t + \kappa(\mu - r_t) + \sqrt{r_t}\,\sigma\varepsilon_{t+1}$$</div><div class="fcard"><span class="flabel">Expected value (both)</span>$$E[r_{t+1}] = r_t + \kappa(\mu - r_t)$$</div><div class="fcard"><span class="flabel">Variance of the change</span>$$\text{Vasicek: }\sigma^2\qquad \text{CIR: }\sigma^2 r_t$$</div></div>
<viz vas>
<viz neg>
<viz term>`],
      ['ir-arb', 'Arbitrage-free', 'Arbitrage-free models: Ho–Lee and Black–Derman–Toy', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Ho–Lee</span>$$r_{t+1} = r_t + \theta_t + \sigma\varepsilon_{t+1}$$</div><div class="fcard"><span class="flabel">BDT, distance of the two rates</span>$$r_u = r_d\,e^{2\sigma}$$</div><div class="fcard"><span class="flabel">BDT, level (two periods)</span>$$\small (1 + r_0)\left(1 + \tfrac{r_u + r_d}{2}\right) = (1 + y_2)^2$$</div><div class="fcard"><span class="flabel">Two-period average yield</span>$$\small y_2 = \sqrt{(1 + r_0)\left(1 + \tfrac{r_u + r_d}{2}\right)} - 1$$</div></div>
<p>In Ho–Lee $\varepsilon$ is +1 or −1 with equal probability. The drift $\theta_t$ carries the index <i>t</i>: each period has its own.</p>
<viz hl>
<viz bdt>
<p class="small">The level condition averages future values, as in the CAIA reading. Many textbooks average the prices of the bond (discount factors) instead; for these numbers the difference in the bond price is less than 0.01%.</p>
<table class="t"><tr><th>Model</th><th>Mean reversion</th><th>Volatility</th><th>Negative rate?</th><th>Fits today’s curve?</th></tr>
<tr><td>Vasicek</td><td>yes</td><td>constant</td><td>yes</td><td>no</td></tr>
<tr><td>CIR</td><td>yes</td><td>grows with $\sqrt{r}$</td><td>no</td><td>no</td></tr>
<tr><td>Ho–Lee</td><td>no</td><td>constant</td><td>yes</td><td>yes</td></tr>
<tr><td>BDT</td><td>only through changing volatility</td><td>proportional (lognormal)</td><td>no</td><td>yes, and caplet volatilities too</td></tr></table>
<p>A real tree has 30 or more steps and is built by a program going forward step by step: each new column has one new yield and one new volatility. Valuing bonds with options on such trees: <a href="#/cfa2fi/trees">Binomial Trees</a>, <a href="#/cfa2fi/embedded">Bonds with Embedded Options</a>.</p>`],
      ['ir-pq', 'P and Q', 'P and Q measures', T`
<viz pq>
<table class="t"><tr><th></th><th>P measure</th><th>Q measure</th></tr>
<tr><td>Meaning</td><td>real, statistical probability</td><td>probability implied by prices, as if investors were risk-neutral</td></tr>
<tr><td>Source</td><td>history, analysis</td><td>market prices</td></tr>
<tr><td>Expected return</td><td>riskless rate + premium</td><td>riskless rate for everything</td></tr>
<tr><td>Use</td><td>forecast, risk measurement, allocation</td><td>pricing of derivatives, hedging</td></tr>
<tr><td>Examples</td><td>default frequency in the rating agency’s table</td><td>default probability in the credit spread; BDT tree</td></tr></table>
<p>Why is it allowed to price with “wrong” probabilities? Because the derivative can be replicated by traded assets, and their price already contains the premium. Details: <a href="#/caia2me/trees">Valuation and Hedging Using Binomial Trees</a>.</p>`],
      ['ir-prac', 'In practice', 'How is it done in practice? Value of a prepayment right', T`
<ol class="steps">
<li><b>Question</b><span class="who">private debt fund</span><p>Loan of 40 million, 6.5% fixed, 5 years; the borrower may repay early after two years. What is this right worth?</p></li>
<li><b>Choice of model</b><span class="who">quant</span><p>We need a price consistent with the market, so an arbitrage-free model: BDT. Vasicek would not even reproduce the government bond curve.</p></li>
<li><b>Inputs</b><p>Zero-coupon yields for 1–5 years, implied volatilities of caplets (18–24%).</p></li>
<li><b>Calibration</b><p>Column by column; check: the tree returns the five bond prices to the nearest hundredth.</p></li>
<li><b>Credit</b><p>A spread of 280 basis points is added to every node so that the loan without the option is worth its price.</p></li>
<li><b>Valuation</b><p>Backwards: at each node after year two the borrower repays if the loan is worth more than its face value. Value of the right: 1.3% of the loan.</p></li>
<li><b>Sensitivity</b><p>With volatility 5 points higher: 1.7%. With a normal instead of a lognormal model: 1.5%. Model risk is thus about 0.2 points.</p></li>
<li><b>Negotiation</b><p>The fund asks for a prepayment fee of 1.5% in year three, 0.75% in year four, and keeps the model for monthly valuation.</p></li>
</ol>`],
    ],
    viz: { type: vizType, vas: vizVas, neg: vizNeg, term: vizTerm, hl: vizHL, bdt: vizBDT, pq: vizPQ },
    qa: [
      ['Compare equilibrium and arbitrage-free interest rate models.', 'Equilibrium models (Vasicek, CIR) describe the short rate by a few constant parameters, and the yield curve is their output; it need not agree with the observed one. Arbitrage-free models (Ho–Lee, BDT) take the observed curve as input and use time-dependent parameters to fit it. The former give insight and may signal relative value; the latter are suited to pricing derivatives consistently with the market.', ['curve as output or input', 'constant or time-dependent', 'use']],
      ['Why did CIR change the random term of the Vasicek model?', 'In Vasicek the volatility of rate changes is constant, so rates may become negative and do not fluctuate more at high levels, contrary to experience. CIR multiplies the shock by the square root of the rate: variance is proportional to the level. Close to zero volatility disappears while the drift pulls upwards, so rates cannot turn negative.', ['constant volatility', 'square root', 'no negative rates']],
      ['Which two conditions determine the rates in a two-period BDT tree?', 'First, the average result of rolling over one-year investments along the two paths must equal the return of the two-year zero-coupon bond: this fixes the level. Second, the ratio of the upper to the lower rate must be e raised to twice the volatility implied by the one-year caplet: this fixes the distance.', ['two-year yield: level', 'caplet volatility: distance']],
      ['Distinguish P and Q measures and give a use of each.', 'P probabilities are actual statistical probabilities, used in forecasting, risk measurement and allocation. Q probabilities are derived from prices as if investors were neutral to risk; under them each asset earns the riskless rate. They are used in pricing derivatives. Q is a biased forecast when investors demand a risk premium.', ['statistical', 'implied by prices', 'biased forecast']],
      ['Classify: a regression of the 2025 returns of 300 private equity funds on size, age and region.', 'Positive (describes, does not prescribe), empirical (starts from data), applied if it serves fund selection, and cross-sectional (many funds in one period). With several years it would become panel data.', ['positive, empirical', 'cross-sectional', 'panel if several years']],
    ],
    probs: [
      ['Vasicek (3 points)', 'κ = 0.4, μ = 4%. Calculate the expected rate in a year from 2.5% and from 5.5%. What is it after three years from 2.5%?', [
        ['From 2.5%', T`$$2.5\% + 0.4\cdot 1.5\% = 3.1\%$$`],
        ['From 5.5%', T`$$5.5\% - 0.4\cdot 1.5\% = 4.9\%$$`],
        ['Three years', T`$$4\% - 1.5\%\cdot 0.6^3 = 3.68\%$$`]]],
      ['Unknown parameter (2 points)', 'The rate is 6%, the long-term mean 4.5%, the expected rate next year 5.1%. Calculate κ.', [
        ['Equation', T`$$5.1\% = 6\% + \kappa(4.5\% - 6\%)$$`],
        ['Solution', T`$$\kappa = 0.9/1.5 = 0.6$$`]]],
      ['BDT calibration (5 points)', 'One-year rate 3%, two-year yield 3.4%, caplet volatility 20%. Calculate the two rates for next year.', [
        ['Average', T`$$\frac{1.034^2}{1.03} - 1 = 3.80\%$$`],
        ['Ratio', T`$$e^{0.4} = 1.492$$`],
        ['Lower', T`$$r_d = \frac{2\cdot 3.80\%}{2.492} = 3.05\%$$`],
        ['Upper', T`$$3.05\%\cdot 1.492 = 4.55\%$$`]]],
      ['Volatility from the tree (3 points)', 'In a BDT tree the rates next year are 5.0% and 7.2%, the current rate 5%. What volatility and what two-year yield were used?', [
        ['Volatility', T`$$\tfrac12\ln(7.2/5.0) = 18.2\%$$`],
        ['Two-year return', T`$$1.05\cdot 1.061 = 1.11405$$`],
        ['Yield', T`$$\sqrt{1.11405} - 1 = 5.55\%$$`]]],
      ['CIR volatility (3 points)', 'In a CIR model σ = 6%. What is the standard deviation of the yearly change at 4% and at 1%? What would it be in a Vasicek model fitted at 4%?', [
        ['At 4%', T`$$0.06\cdot\sqrt{0.04} = 1.2\%$$`],
        ['At 1%', T`$$0.06\cdot\sqrt{0.01} = 0.6\%$$`],
        ['Vasicek', '1.2% at both levels: from 1% a fall below zero is less than one standard deviation away.']]],
    ],
    vignette: '<p><b>Case.</b> Pernille Aagaard has to value caps and callable notes for a credit fund. Market data: one-year rate 4%, two-year zero-coupon yield 4.5%, implied volatility of the one-year caplet 18%. Her colleague Tomasz Wrona suggests the Vasicek model (κ = 0.4, μ = 5%, σ = 1%), “because it explains the curve”.</p><p>In a separate project Pernille reads from bond spreads a default probability of 3.4% a year for a group of borrowers, while the actual default frequency of similar companies was 1.6%. Tomasz concludes that the market is wrong.</p>',
    mcq: [
      ['Expected short rate in a year in Tomasz’s model:', ['4.4%', '4.6%', '5.0%', '4.04%'], 0, '4% + 0.4 · 1%.'],
      ['For pricing the caps, the more suitable model is:', ['BDT, since it fits observed yields and volatilities', 'Vasicek, since it has mean reversion', 'CIR, since rates cannot be negative', 'any: they all give the same price'], 0, 'Caps should be valued consistently with what is quoted today. Mean reversion explains rates economically, but does not guarantee the market price.'],
      ['Average of next year’s two rates in the BDT tree:', ['5.00%', '4.50%', '4.25%', '9.20%'], 0, '1.045² / 1.04 − 1.'],
      ['Ratio of the upper to the lower rate:', ['1.433', '1.197', '1.180', '1.360'], 0, 'e^0.36.'],
      ['The lower rate is about:', ['4.11%', '5.89%', '5.00%', '3.60%'], 0, '10.0% / 2.433.'],
      ['The difference between 3.4% and 1.6% is best explained by:', ['Q versus P measure: a risk premium', 'an error in the database', 'negative interest rates', 'the recovery rate being above 100%'], 0, 'Prices contain a compensation for risk. Both numbers may be right, they just answer different questions.'],
      ['For estimating actual expected losses of a diversified portfolio, the starting point is:', ['1.6%', '3.4%', '5.0%', '1.8%'], 0, 'P measure.'],
      ['In which model is the observed yield curve an output?', ['CIR', 'Ho–Lee', 'Black–Derman–Toy', 'none'], 0, 'Equilibrium models start from the short rate and produce a curve. Ho–Lee and BDT take the curve as input.'],
      ['A weakness of Ho–Lee:', ['constant volatility and no mean reversion', 'it cannot fit the curve', 'it needs twenty factors', 'rates are always positive'], 0, 'Rates may drift away without limit in both directions, and all fluctuate equally. In return the model fits today’s curve.'],
      ['A model showing how investors ought to diversify is:', ['normative', 'positive', 'cross-sectional', 'exogenous'], 0, 'It says what one should do. A positive model would describe what investors actually do.'],
      ['Monthly returns of 50 funds over 8 years form:', ['panel data', 'a cross-section', 'a single time series', 'a Q measure'], 0, 'Many funds are observed over many points in time. A cross-section would only show one month.'],
      ['In the Vasicek model a rising curve results typically when the short rate is:', ['below its long-term mean', 'above its long-term mean', 'exactly zero volatility', 'negative only'], 0, 'The short rate is expected to rise towards its mean, and longer yields contain this expectation.'],
    ],
    sum: {
      formulas: [['Vasicek', T`$r+\kappa(\mu-r)+\sigma\varepsilon$`, 'constant volatility'], ['CIR', T`$\ldots+\sqrt r\,\sigma\varepsilon$`, 'variance ∝ rate'], ['Ho–Lee', T`$r+\theta_t+\sigma\varepsilon$`, 'θ fits the curve'], ['BDT', T`$r_u=r_d e^{2\sigma}$`, 'σ from the caplet']],
      mistakes: [['Rate falls below the mean because κ is positive.', 'κ always pulls towards the mean.'], ['Forgetting the 2 in the BDT exponent.', 'The distance is two standard deviations.'], ['Q = the market’s forecast.', 'It contains the risk premium.'], ['Arbitrage-free = better.', 'It depends on the purpose.']],
      terms: [['drift', 'expected change'], ['calibration', 'fitting parameters to prices'], ['zero-coupon bond', 'a single payment at maturity'], ['lognormal', 'the logarithm is normally distributed'], ['implied volatility', 'volatility that explains an option’s price'], ['GARCH', 'model of clustered volatility']],
      goals: [['Types of models', '<a href="#ir-type">Part 1</a>, T5'], ['Vasicek and CIR', '<a href="#ir-eq">Part 2</a>, T2, P1–P2, P5'], ['Ho–Lee and BDT', '<a href="#ir-arb">Part 3</a>, T1, T3, P3–P4'], ['P and Q measures', '<a href="#ir-pq">Part 4</a>, T4']],
      note: 'Previous: <a href="#/caia2reg/geopolitics">Geopolitics</a>. Next: <a href="#/caia2mod/credit">Credit Risk Models</a>. Related: <a href="#/cfa2fi/term">Term Structure (CFA)</a>.',
    },
    defs: { r: ['Short rate', ''], rt: ['Short rate now', ''], rn: ['Short rate one period later', ''], k: ['Speed of adjustment', 'Share of the gap closed in one period.'], m: ['Long-term mean of the short rate', ''], s: ['Volatility', 'In CIR it is multiplied by the root of the rate; in BDT it is relative.'], e: ['Random shock', 'Mean 0, standard deviation 1.'], th: ['Drift in period t', 'Chosen to fit the observed curve.'], ru: ['Upper rate next period', ''], rd: ['Lower rate next period', ''], r0: ['Current short rate', ''], y2: ['Two-period zero-coupon yield', ''], q: ['Risk-neutral probability', ''], B: ['Sensitivity to the short rate', ''] },
    symbols: [['r', 'r'], ['r_t', 'rt'], ['r_{t+1}', 'rn'], [T`\kappa`, 'k'], [T`\mu`, 'm'], [T`\sigma`, 's'], [T`\varepsilon`, 'e'], [T`\varepsilon_{t+1}`, 'e'], [T`\theta_t`, 'th'], ['r_u', 'ru'], ['r_d', 'rd'], ['r_0', 'r0'], ['y_2', 'y2'], ['q', 'q'], ['B', 'B']],
    terms: [['mean reversion', 'Return of high and low values towards the average.'], ['zero-coupon', 'Bond with a single payment at maturity.'], ['implied volatility', 'Volatility that explains the price of an option.'], ['implied volatilities', 'Volatilities that explain the prices of options.'], ['random walk', 'Process whose changes are unpredictable.'], ['replicated', 'Reproduced by a portfolio with the same payoff.'], ['basis points', 'Hundredths of a percentage point.']],
  });
})();
