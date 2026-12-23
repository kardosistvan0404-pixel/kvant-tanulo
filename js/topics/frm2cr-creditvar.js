/* FRM Part II · Credit Risk · Credit Value at Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, qn = p => { let a = -9, b = 9; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (N(m) < p) a = m; else b = m; } return (a + b) / 2; };
  const wc = (p, r, x) => N((qn(p) + Math.sqrt(r) * qn(x)) / Math.sqrt(1 - r));
  function vizTra(root) {
    const f = frame(root, 'Transition matrix over several years', 'Three states: good, weak, in default.');
    const S = [['Good → weak', 0, 0.4, 0.07], ['Good → default', 0, 0.1, 0.01], ['Weak → good', 0, 0.4, 0.06], ['Weak → default', 0, 0.4, 0.08]].map(([l, a, b, v]) => slider(f.ctr, { label: l, min: a, max: b, step: 0.005, value: v, format: p1 }, upd));
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 20, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const [a, b, c, d] = S.map(s => s.value), M = [[1 - a - b, a, b], [c, 1 - c - d, d], [0, 0, 1]], mul = (A, B) => A.map(r => [0, 1, 2].map(j => r.reduce((s, x, k) => s + x * B[k][j], 0))); let K = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; const G = [[0, 0]], W = [[0, 0]]; let Kn = K; for (let t = 1; t <= 20; t++) { K = mul(K, M); G.push([t, K[0][2]]); W.push([t, K[1][2]]); if (t === n.value) Kn = K; }
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 170, x: { domain: [0, 20], label: 'Years', format: n0 }, y: { domain: [0, Math.max(W[20][1], G[20][1], 0.05) * 1.05], label: 'Cumulative default', format: p0 }, legend: [{ label: 'starting good', color: C1 }, { label: 'starting weak', color: C2 }], series: [{ type: 'line', data: G, color: C1, width: 3 }, { type: 'line', data: W, color: C2, width: 3 }, { type: 'vline', value: n.value, color: MUTED }] });
      f.plot.querySelector('.b').innerHTML = table([`After ${n.value} years`, 'good', 'weak', 'default'], [['from good', ...Kn[0].map(p2)], ['from weak', ...Kn[1].map(p2)]]);
      f.out.innerHTML = `<span>Good borrower fails within ${n.value} years: <b>${p2(Kn[0][2])}</b></span><span>${n.value} times the annual rate: ${p2(n.value * b)}</span>`;
      explain(f.calc, [
        ['Two years: survive well and then fail, become weak and then fail, or fail at once:', T`${F(M[0][0], 3)}\cdot ${F(b, 3)} + ${F(a, 3)}\cdot ${F(d, 3)} + ${F(b, 3)}\cdot 1 = ${P(M[0][0] * b + a * d + b, 2)}`],
        ['General rule: n years = nth power of the matrix, one month = twelfth root. This presupposes independent years. In fact someone recently downgraded is more likely to be downgraded again (ratings momentum).', null],
      ]);
    }
    upd();
  }

  function vizVas(root) {
    const f = frame(root, 'Vasicek: worst-case default rate', 'Very large portfolio of equal small loans.');
    const p = slider(f.ctr, { label: 'PD', min: 0.002, max: 0.15, step: 0.001, value: 0.015, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation ρ', min: 0.02, max: 0.6, step: 0.01, value: 0.2, format: n2 }, upd);
    const x = slider(f.ctr, { label: 'Confidence', min: 0.9, max: 0.999, step: 0.001, value: 0.999, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'LGD', min: 0.05, max: 1, step: 0.05, value: 0.45, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Portfolio (million)', min: 50, max: 1000, step: 10, value: 200, format: n0 }, upd);
    function upd() {
      const w = wc(p.value, r.value, x.value), hi = Math.min(0.98, w * 1.3), g = v => { const q = qn(v); return Math.sqrt((1 - r.value) / r.value) * Math.exp(q * q / 2 - (Math.sqrt(1 - r.value) * q - qn(p.value)) ** 2 / (2 * r.value)); }, X = linspace(hi / 150, hi, 120), Y = X.map(v => [v, g(v)]), mx = Math.max(...Y.slice(1).map(y => y[1]));
      draw(f.plot, { height: 200, x: { domain: [0, hi], label: 'Share of defaults in the year', format: p0 }, y: { domain: [0, mx * 1.08], label: 'Density', format: () => '' }, series: [{ type: 'line', data: Y.map(y => [y[0], Math.min(y[1], mx)]), color: C1, width: 3 }, { type: 'vline', value: p.value, color: MUTED }, { type: 'vline', value: w, color: C2 }], labels: [{ x: Math.min(w, hi * 0.8), y: mx * 0.85, text: 'worst case' }] });
      const L = w * l.value * e.value, EL = p.value * l.value * e.value;
      f.out.innerHTML = `<span>Worst-case rate: <b>${p1(w)}</b></span><span>Loss: <b>${n1(L)}</b>, expected ${n1(EL)}, capital <b>${n1(L - EL)} million</b></span>`;
      explain(f.calc, [
        ['Formula:', T`WCDR = N\!\left(\frac{${F(qn(p.value), 3)} + \sqrt{${F(r.value, 2)}}\cdot ${F(qn(x.value), 3)}}{\sqrt{${F(1 - r.value, 2)}}}\right) = ${P(w, 1)}`],
        ['Loss:', T`${F(e.value, 0)}\cdot ${F(l.value, 2)}\cdot ${F(w, 3)} = ${F(L, 2)}`],
        ['Move ρ: expected loss stays where it is, only the tail moves.', null],
      ]);
    }
    upd();
  }

  function vizCrp(root) {
    const f = frame(root, 'CreditRisk+: the uncertain default rate', 'Number of defaults in a year. The expected number itself is random.');
    const m = slider(f.ctr, { label: 'Expected number μ', min: 1, max: 15, step: 0.5, value: 4, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Its standard deviation σ', min: 0, max: 10, step: 0.25, value: 2, format: n2 }, upd);
    function upd() {
      const D = [], P0 = []; let y = Math.exp(-m.value), acc = 0, q = null, ap = 0, qp = null; for (let k = 0; k <= 400; k++) { P0.push(y); ap += y; if (qp === null && ap >= 0.999) qp = k; y *= m.value / (k + 1); }
      if (s.value < 0.01) { D.push(...P0); } else { const a = m.value ** 2 / s.value ** 2, p = s.value ** 2 / (m.value + s.value ** 2); let z = (1 - p) ** a; for (let k = 0; k <= 400; k++) { D.push(z); z *= p * (k + a) / (k + 1); } }
      D.forEach((v, k) => { acc += v; if (q === null && acc >= 0.999) q = k; }); const K = Math.min(60, Math.max(q + 2, 14));
      draw(f.plot, { height: 200, x: { domain: [-0.5, K + 0.5], label: 'Defaults', format: n0 }, y: { domain: [0, Math.max(...D, ...P0) * 1.08], label: 'Probability', format: p0 }, legend: [{ label: 'uncertain rate', color: C1 }, { label: 'known rate (Poisson)', color: MUTED }], series: [...D.slice(0, K + 1).map((v, i) => ({ type: 'area', data: [[i - 0.4, v], [i + 0.4, v]], color: i > q ? C2 : C1 })), { type: 'line', data: P0.slice(0, K + 1).map((v, i) => [i, v]), color: MUTED, width: 2 }] });
      f.out.innerHTML = `<span>99.9% percentile: <b>${q} defaults</b></span><span>With a known rate: ${qp}</span>`;
      explain(f.calc, [
        ['Gamma-distributed expected number gives a negative binomial distribution:', s.value < 0.01 ? T`\sigma = 0:\ \text{Poisson}` : T`\alpha = \frac{\mu^2}{\sigma^2} = ${F(m.value ** 2 / s.value ** 2, 2)},\quad p = \frac{\sigma^2}{\mu + \sigma^2} = ${F(s.value ** 2 / (m.value + s.value ** 2), 3)}`],
        ['The common uncertain rate is the default correlation: in a bad year it is high for all at the same time.', null],
      ]);
    }
    upd();
  }

  function vizCm(root) {
    const f = frame(root, 'CreditMetrics: downgrades count too', 'Bonds of 100 each with four possible values at year-end; 4,000 simulated years.');
    const n = slider(f.ctr, { label: 'Number of bonds', min: 1, max: 60, step: 1, value: 25, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of asset values', min: 0, max: 0.7, step: 0.05, value: 0.2, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Default probability', min: 0.005, max: 0.1, step: 0.005, value: 0.02, format: p1 }, upd);
    const dn = slider(f.ctr, { label: 'Probability of a downgrade', min: 0, max: 0.3, step: 0.01, value: 0.06, format: p0 }, upd);
    let on = true; button(f, 'Count downgrades: yes / no', () => { on = !on; upd(); });
    function upd() {
      const v = [102.5, 100, on ? 95 : 100, 51], p = [0.05, 1 - 0.05 - d.value - dn.value, dn.value, d.value], mu = v.reduce((a, x, i) => a + x * p[i], 0), sd = Math.sqrt(v.reduce((a, x, i) => a + (x - mu) ** 2 * p[i], 0)), t1 = qn(d.value), t2 = qn(d.value + dn.value), t3 = qn(0.95), Rg = rng(11), G = () => normal(Rg), a = Math.sqrt(r.value), b = Math.sqrt(1 - r.value), L = [];
      for (let k = 0; k < 4000; k++) { const F0 = G(); let s = 0; for (let i = 0; i < n.value; i++) { const x = a * F0 + b * G(); s += x < t1 ? v[3] : x < t2 ? v[2] : x < t3 ? v[1] : v[0]; } L.push(mu - s / n.value); } L.sort((x, y) => x - y); const q = L[3960], mx = Math.max(L[3999], q) * 1.05 + 0.5, H = hist(L, L[0] - 0.1, mx, 40);
      draw(f.plot, { height: 190, x: { domain: [L[0] - 0.1, mx], label: 'Loss per bond compared with the average', format: n0 }, y: { domain: [0, H.max * 1.05], label: 'Frequency', format: () => '' }, series: [{ type: 'area', data: H.pts, color: C1 }, { type: 'vline', value: q, color: C2 }] });
      f.out.innerHTML = `<span>One bond: mean <b>${n2(mu)}</b>, standard deviation <b>${n2(sd)}</b></span><span>99% VaR per bond: <b>${n1(q)}</b></span>`;
      explain(f.calc, [
        ['Average value:', T`${p.map((x, i) => `${F(x, 3)}\\cdot ${F(v[i], 1)}`).join('+')} = ${F(mu, 2)}`],
        ['Thresholds for the normal variable from the transition matrix:', T`x \lt ${F(t1, 3)}: \text{default};\quad x \lt ${F(t2, 3)}: \text{downgrade};\quad x \gt ${F(t3, 3)}: \text{upgrade}`],
        ['More bonds make the distribution narrower, but with correlation the tail remains.', null],
      ]);
    }
    upd();
  }

  function vizCon(root) {
    const f = frame(root, 'Constant level of risk', 'Portfolio of BBB bonds over one year. Every so often bonds that have deteriorated are replaced with new BBB ones.');
    const h = slider(f.ctr, { label: 'Months until a position can be replaced', min: 1, max: 12, step: 1, value: 3, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Annual migration BBB → weak', min: 0.02, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Annual default probability of weak ones', min: 0.02, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Annual default probability of BBB', min: 0, max: 0.02, step: 0.0005, value: 0.002, format: p2 }, upd);
    function upd() {
      const run = k => { let g = 1, w = 0, d = 0; const ga = 1 - (1 - a.value) ** (1 / 12), gb = 1 - (1 - b.value) ** (1 / 12), gc = 1 - (1 - c.value) ** (1 / 12), o = [[0, 0]]; for (let m = 1; m <= 12; m++) { d += g * gc + w * gb; const ng = g * (1 - ga - gc), nw = w * (1 - gb) + g * ga; g = ng; w = nw; if (m % k === 0) { g = 1; w = 0; } o.push([m, d]); } return o; }, A = run(12), B = run(h.value), m = Math.max(A[12][1], B[12][1]);
      draw(f.plot, { height: 180, x: { domain: [0, 12], label: 'Months', format: n0 }, y: { domain: [0, m * 1.1], label: 'Defaults', format: p1 }, legend: [{ label: 'buy and hold', color: C2 }, { label: 'constant level of risk', color: C1 }], series: [{ type: 'line', data: A, color: C2, width: 3 }, { type: 'line', data: B, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Expected defaults: held <b>${p2(A[12][1])}</b>, replaced every ${h.value} months <b>${p2(B[12][1])}</b></span>`;
      explain(f.calc, [['Good companies rarely fail suddenly: they first migrate downwards. Whoever sells in time avoids part of the paths to default and realises a small loss instead. The assumption is only acceptable if the market really allows selling.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/creditvar', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · New reading',
    title: 'Credit Value at Risk',
    lead: 'Market VaR asks about tomorrow, credit VaR about the coming year. One can hardly ever check it: at 99.9% one would have to wait a thousand years for a single exceedance. All the more important is it to understand what the three great models assume and where the tail comes from.',
    tex: T`WCDR = N\!\left(\frac{N^{-1}(PD) + \sqrt{\htmlClass{c-beta}{\rho}}\,N^{-1}(\htmlClass{c-prem}{X})}{\sqrt{1-\htmlClass{c-beta}{\rho}}}\right)`,
    legend: [['c-beta', 'moves only the tail'], ['c-prem', 'confidence level']],
    story: [
      ['cr-tra', '<g fill="none" stroke="currentColor" stroke-width="4"><rect x="26" y="6" width="68" height="52"/><path d="M26 23 H94 M26 41 H94 M49 6 V58 M71 6 V58"/></g><rect x="26" y="6" width="23" height="17" fill="var(--hero-accent)"/><rect x="49" y="23" width="22" height="18" fill="var(--hero-accent)"/><rect x="71" y="41" width="23" height="17" fill="var(--hero-accent)"/>', 'Transition matrices', 'Migration between grades'],
      ['cr-vas', '<path d="M10 54 C18 54 20 10 32 10 C46 10 50 50 110 53" fill="none" stroke="currentColor" stroke-width="5"/><path d="M84 20 V56" stroke="var(--hero-accent)" stroke-width="6"/>', 'Vasicek', 'One factor, one formula'],
      ['cr-crp', '<path d="M18 54 V44 M32 54 V24 M46 54 V14 M60 54 V26 M74 54 V38 M88 54 V46 M102 54 V50" stroke="currentColor" stroke-width="9"/><path d="M92 40 H112" stroke="var(--hero-accent)" stroke-width="6"/>', 'CreditRisk+', 'Counting defaults'],
      ['cr-cme', '<path d="M12 14 L48 30 L84 22 L108 28 M12 14 L48 40 L84 54" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="84" cy="54" r="7" fill="var(--hero-accent)"/>', 'CreditMetrics', 'Revaluing everything'],
    ],
    secs: [
      ['cr-theory', '0. Theory', 'The long tail', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Credit VaR</b><p>Loss from credit events that is exceeded only with a small probability, usually in one year.</p></div>
<div><b>Transition matrix</b><p>Probabilities of moving from one rating to another.</p></div>
<div><b>WCDR</b><p>Worst-case default rate at a confidence level.</p></div>
<div><b>Common factor F</b><p>State of the economy.</p></div>
<div><b>Poisson distribution</b><p>Number of rare, independent events.</p></div>
<div><b>Gaussian copula</b><p>Joins individual distributions using normal correlation.</p></div>
<div><b>Ratings momentum</b><p>Downgrades tend to be followed by others.</p></div>
<div><b>Buy and hold</b><p>Positions remain unchanged all year.</p></div>
</div>
<table class="t"><thead><tr><th></th><th>Market VaR</th><th>Credit VaR</th></tr></thead><tbody>
<tr><td>Horizon</td><td>days</td><td>usually one year</td></tr>
<tr><td>Method</td><td>historical simulation</td><td>copula, matrices, Monte Carlo</td></tr>
<tr><td>Distribution</td><td>approximately symmetric</td><td>very skewed</td></tr>
<tr><td>Backtesting</td><td>possible</td><td>practically impossible</td></tr>
</tbody></table>
<h3>Where does the idea come from?</h3>
<p>In 1997 three models appeared within a few months: CreditMetrics from J.P. Morgan, CreditRisk+ from Credit Suisse, and KMV’s portfolio model. They looked completely different. Researchers later showed that under the same assumptions they give nearly the same loss distribution. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: diversification removes the individual, never the common</h3>
<p>With given economic conditions defaults are independent, and with many loans their share is practically certain. The only uncertainty left is the economy. Vasicek’s formula simply inserts a very bad year.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Independent years.</b> Ratings momentum violates this; multi-year default probabilities from matrix powers are only approximate.</p>
<p><b>2. Normal dependence.</b> The Gaussian copula has hardly any tail dependence: joint extremes are too rare.</p>
<p><b>3. Constant LGD.</b> In a bad year it rises as well.</p>
</div>`],
      ['cr-tra', '1. Transition matrices', 'Migration between grades', T`
<viz vizTra>`],
      ['cr-vas', '2. Vasicek', 'One factor, one formula', T`
<h3>Derivation in three steps</h3>
<ol><li>Situation of borrower i: $x_i = \sqrt\rho\,F + \sqrt{1-\rho}\,Z_i$; default if $x_i \lt N^{-1}(PD)$.</li><li>With given F: default probability $N\!\left(\frac{N^{-1}(PD) - \sqrt\rho F}{\sqrt{1-\rho}}\right)$; defaults are now independent, so with many loans this is exactly the share of defaults.</li><li>Worst case with probability 1 − X: $F = -N^{-1}(X)$. Inserted, this gives the formula at the top.</li></ol>
<viz vizVas>
<p>Basel uses this with X = 99.9% and one year: <a href="#/frm2cr/modelling">Credit risk modelling</a>. For several segments: add up WCDR · EAD · LGD.</p>`],
      ['cr-crp', '3. CreditRisk+', 'Counting defaults', T`
<viz vizCrp>
<p>From insurance mathematics: no question why anybody fails, just how many. Losses per default are sorted into size classes. In a simulation: draw the overall default rate, then the number of defaults, then loss sizes.</p>`],
      ['cr-cme', '4. CreditMetrics', 'Revaluing everything', T`
<viz vizCm>
<table class="t"><thead><tr><th></th><th>Vasicek</th><th>CreditRisk+</th><th>CreditMetrics</th></tr></thead><tbody>
<tr><td>Joint defaults through</td><td>common factor</td><td>common uncertain rate</td><td>correlated asset returns</td></tr>
<tr><td>Downgrades</td><td>no</td><td>no</td><td>yes</td></tr>
<tr><td>Calculation</td><td>formula</td><td>closed distribution</td><td>simulation</td></tr>
</tbody></table>
<h3>Credit spread risk in the trading book</h3>
<p>Historical simulation has a problem here: a company that exists today has never defaulted, and spreads are not updated every day. Alternative: CreditMetrics with transition matrices for ten days, or revaluation of spreads for each rating class.</p>
<viz vizCon>
<p>See also: <a href="#/frm2cr/portfolio">Portfolio credit risk</a>, <a href="#/frm2mr/frtb">FRTB: default risk charge</a>.</p>`],
      ['cr-prac', 'In practice', 'Credit VaR report of a bank', T`
<ol class="steps">
<li><b>Collect positions</b><span class="who">risk IT</span><p>41,000 loans, 900 bonds.</p></li>
<li><b>Assign PD, LGD</b><span class="who">credit risk</span><p>Actual probabilities, not from spreads.</p></li>
<li><b>Correlations</b><span class="who">quantitative analyst</span><p>From share returns by industry and country.</p></li>
<li><b>Simulate</b><span class="who">system</span><p>One million years; importance sampling for the tail.</p></li>
<li><b>Read results</b><span class="who">credit risk</span><p>99.9%: 640 million; expected 85.</p></li>
<li><b>Attribute</b><span class="who">credit risk</span><p>Real estate is 30% of exposure, 52% of VaR.</p></li>
<li><b>Validate</b><span class="who">validation unit</span><p>No backtest: compare with a second model and stress correlations.</p></li>
<li><b>Act</b><span class="who">board</span><p>Real estate limit lowered by a fifth.</p></li>
</ol>`],
    ],
    viz: { vizTra, vizVas, vizCrp, vizCm, vizCon },
    qa: [
      ['How does credit VaR differ from market VaR?', 'The horizon is usually one year instead of days, the confidence level higher, and the distribution strongly skewed because many small losses contrast with rare very large ones. Historical simulation is hardly suitable; one uses factor models, matrices and Monte Carlo. Backtesting is practically impossible, so inputs, stress tests and model comparisons are examined instead.', ['one year', 'skewed', 'no backtest']],
      ['Derive the worst-case default rate in the Vasicek model.', 'Each borrower’s situation is a mixture of a common factor F and an individual part, both standard normal. Default occurs below N⁻¹(PD). Given F, defaults are independent with probability N((N⁻¹(PD) − √ρ F)/√(1−ρ)). In a large portfolio this is the share of defaults. Inserting the unfavourable factor value F = −N⁻¹(X) yields the formula.', ['factor model', 'conditional independence', 'worst factor value']],
      ['What happens to expected loss and credit VaR if correlation rises with PD unchanged?', 'Expected loss does not change, since it is an average and averages do not depend on correlation. The distribution becomes wider and more skewed: more years with hardly any defaults and more with very many. The 99.9% loss and thus the capital requirement rise.', ['EL unchanged', 'tail thicker']],
      ['Compare CreditRisk+ and CreditMetrics.', 'CreditRisk+ considers only defaults, with an uncertain overall default rate, which gives a negative binomial distribution in closed form. CreditMetrics simulates the rating of every counterparty at year-end using a transition matrix and a Gaussian copula and revalues all positions, so losses from downgrades are included. With the same assumptions they give similar long-term results; the timing of losses differs.', ['only default', 'downgrades', 'formula versus simulation']],
      ['What does the constant level of risk assumption mean?', 'It is assumed that after a certain period positions that have deteriorated are sold and replaced by ones with the original quality. As default is often preceded by downgrades, some paths to default are interrupted and VaR is lower than with buy and hold. The assumption requires sufficient liquidity.', ['replacement', 'fewer defaults', 'liquidity']],
    ],
    probs: [
      ['WCDR (4 points)', 'PD 2%, ρ = 0.15, X = 99.9%. N⁻¹(0.02) = −2.054. Portfolio 500 million, LGD 40%. WCDR, loss, capital?', [
        ['Argument', T`$$\frac{-2.054 + 0.3873\cdot 3.090}{0.9220} = -0.929$$`],
        ['WCDR', T`$$N(-0.929) = 17.6\%$$`],
        ['Loss', T`$$500\cdot 0.4\cdot 0.176 = 35.3$$`],
        ['Capital', T`$$35.3 - 4.0 = 31.3\ \text{million}$$`]]],
      ['Two-year transition (3 points)', 'Good: 92% good, 7% weak, 1% default. Weak: 6%, 86%, 8%. Default probability of a good borrower in two years?', [
        ['Paths', T`$$0.92\cdot 1\% + 0.07\cdot 8\% + 1\% = 2.48\%$$`],
        ['Compare', 'More than twice 1%, because it may become weak in the meantime.']]],
      ['CreditMetrics (3 points)', 'Values at year-end 102.5; 100; 95; 51 with probabilities 5, 87, 6, 2%. Mean and standard deviation?', [
        ['Mean', T`$$5.125 + 87 + 5.7 + 1.02 = 98.85$$`],
        ['Variance', T`$$0.67 + 1.16 + 0.89 + 45.78 = 48.5$$`],
        ['Standard deviation', T`$$6.96;\ \text{almost entirely from default}$$`]]],
      ['CreditRisk+ (3 points)', 'μ = 4, σ = 2. Parameters of the negative binomial distribution? Probability of no default? Compare with Poisson.', [
        ['Parameters', T`$$\alpha = 4,\quad p = 4/8 = 0.5$$`],
        ['Zero defaults', T`$$0.5^4 = 6.25\%$$`],
        ['Poisson', T`$$e^{-4} = 1.83\%:\ \text{quiet years are more frequent, and very bad ones too}$$`]]],
      ['Two segments (2 points)', 'Segment 1: 300 million, WCDR 10%, LGD 50%. Segment 2: 200 million, WCDR 25%, LGD 60%. Expected losses 2 and 3.6 million. Capital?', [
        ['Loss', T`$$15 + 30 = 45$$`],
        ['Capital', T`$$39.4\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Lomnitz compares two models for a portfolio of 1,000 loans of 1 million each, PD 1.5%, LGD 45%. Vasicek with ρ = 0.2 gives a WCDR of 18.9% at 99.9%. A CreditRisk+ version assumes a known default rate without uncertainty and gives 28 defaults at 99.9%. The board asks why the second number is so much lower, and demands that the model be backtested within two years.</p>',
    mcq: [
      ['Case: the 99.9% loss according to Vasicek is about:', ['85 million', '189 million', '6.8 million', '12.6 million'], 0, '1,000 · 0.189 · 0.45.'],
      ['Case: the CreditRisk+ result is so low because:', ['without uncertainty of the common rate defaults are independent', 'PD was set lower', 'it considers downgrades', 'LGD is zero'], 0, 'With σ = 0 the Poisson distribution has a thin tail.'],
      ['Case: the board’s demand is:', ['not feasible: at 99.9% and one year there are far too few observations', 'usual and informative', 'required every month', 'only possible with market data'], 0, 'Validation must be based on inputs, stress tests and other models.'],
      ['Case: if ρ rises to 0.3 the expected loss:', ['stays at 6.75 million', 'rises by half', 'falls', 'is 85 million'], 0, 'Correlation does not influence averages.'],
      ['A five-year transition matrix with independence is obtained by:', ['raising the annual matrix to the fifth power', 'multiplying by 5', 'taking the fifth root', 'adding five matrices'], 0, 'The root would be used for periods shorter than a year.'],
      ['Ratings momentum means that:', ['a recently downgraded company is more likely to be downgraded again', 'ratings always return to their mean', 'upgrades are more frequent than downgrades', 'ratings follow share prices daily'], 0, 'It violates the assumption of independent years.'],
      ['In the Vasicek model for infinitely many small loans the remaining risk is:', ['only the common factor', 'only individual risk', 'zero', 'LGD uncertainty'], 0, 'Individual parts cancel out with many loans.'],
      ['Which model takes into account losses from downgrades?', ['CreditMetrics', 'CreditRisk+', 'Vasicek', 'None'], 0, 'It revalues each position at the new rating.'],
      ['If the expected number of defaults in CreditRisk+ is uncertain (σ rises):', ['the high percentiles rise sharply', 'the mean rises', 'the distribution becomes Poisson', 'the percentiles fall'], 0, 'With μ = 4 the 99.9% value rises from 11 to 17 with σ = 2 and to 39 with σ = 5.'],
      ['The constant level of risk assumption compared with buy and hold leads to:', ['a lower credit VaR', 'a higher one', 'the same', 'no VaR'], 0, 'Deteriorating positions are replaced before they default.'],
      ['A weakness of historical simulation for credit spreads is:', ['a company alive today has no default in its history', 'it is too expensive', 'spreads never change', 'it needs a copula'], 0, 'The most important event is thus missing from the data.'],
      ['Which correlation is typically used in CreditMetrics?', ['That of share returns as a substitute for asset returns', 'That of historical defaults', 'That of interest rates', 'Always zero'], 0, 'Joint defaults are too rare to estimate correlation directly.'],
    ],
    sum: {
      formulas: [['WCDR', T`$N\left(\tfrac{N^{-1}(PD)+\sqrt\rho N^{-1}(X)}{\sqrt{1-\rho}}\right)$`, ''], ['capital', T`$\sum EAD\cdot LGD(WCDR-PD)$`, ''], ['CreditRisk+', T`$\alpha=\mu^2/\sigma^2,\ p=\sigma^2/(\mu+\sigma^2)$`, 'negative binomial'], ['n years', T`$M^n$`, 'transition matrix']],
      mistakes: [['Higher ρ raises EL.', 'Only the tail.'], ['PD from spreads in credit VaR.', 'Actual PD.'], ['n · annual PD for a good rating.', 'More, because of migration.'], ['Backtest credit VaR.', 'Not possible.']],
      terms: [['importance sampling', 'simulating the tail more often'], ['negative binomial', 'Poisson with random mean'], ['tail dependence', 'joint extremes'], ['granularity', 'number and evenness of loans'], ['EAD', 'exposure at default']],
      goals: [['Market vs credit VaR, matrices', '<a href="#cr-tra">Part 1</a>, T1, P2'], ['Vasicek', '<a href="#cr-vas">Part 2</a>, T2, T3, P1, P5'], ['CreditRisk+', '<a href="#cr-crp">Part 3</a>, T4, P4'], ['CreditMetrics, spread risk', '<a href="#cr-cme">Part 4</a>, T4, T5, P3']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2cr/defaultprob">Estimating Default Probabilities</a>. Next: <a href="#/frm2cr/derivcredit">Credit Risk in Derivatives</a>.',
    },
    defs: { W: ['Worst-case default rate', ''], N: ['Standard normal distribution function', ''], PD: ['Probability of default', ''], rho: ['Correlation of asset values', ''], X: ['Confidence level', ''], F: ['Common factor', ''], Z: ['Individual part', ''], x: ['Situation of borrower i', ''], a: ['Shape parameter', ''], p: ['Parameter of the negative binomial distribution', ''], mu: ['Expected number of defaults', ''], sig: ['Standard deviation of this number', ''] },
    symbols: [['WCDR', 'W'], ['N', 'N'], ['PD', 'PD'], [T`\rho`, 'rho'], ['X', 'X'], ['F', 'F'], ['Z_i', 'Z'], ['x_i', 'x'], [T`\alpha`, 'a'], [T`\mu`, 'mu'], [T`\sigma`, 'sig']],
    terms: [['Monte Carlo', 'Simulation with random numbers.'], ['copula', 'Function that joins individual distributions into a joint one.'], ['LGD', 'Loss given default.']],
  });
})();
