/* FRM Part II · Credit Risk · Portfolio Credit Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI), qn = p => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (N(m) < p) a = m; else b = m; } return (a + b) / 2; };
  const joint = (k, r) => { const n = 400; let s = 0; for (let i = 0; i < n; i++) { const m = -8 + 16 * (i + 0.5) / n; s += phi(m) * N((k - Math.sqrt(r) * m) / Math.sqrt(1 - r)) ** 2 * 16 / n; } return s; };
  function vizCor(root) {
    const f = frame(root, 'Two borrowers: what does default correlation mean?', 'Bernoulli variables. Joint probability chosen directly.');
    const a = slider(f.ctr, { label: 'PD of borrower 1', min: 0.005, max: 0.2, step: 0.005, value: 0.02, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'PD of borrower 2', min: 0.005, max: 0.2, step: 0.005, value: 0.04, format: p1 }, upd);
    const j = slider(f.ctr, { label: 'Joint default probability (% of the maximum)', min: 0, max: 1, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const p = a.value, q = b.value, J = j.value * Math.min(p, q), r = (J - p * q) / Math.sqrt(p * (1 - p) * q * (1 - q));
      f.plot.innerHTML = table(['', '2 survives', '2 defaults', 'Sum'], [['1 survives', p2(1 - p - q + J), p2(q - J), p1(1 - p)], ['1 defaults', p2(p - J), p2(J), p1(p)]]);
      f.out.innerHTML = `<span>Default correlation: <b>${s2(r)}</b></span><span>PD of 2 if 1 has defaulted: <b>${p1(J / p)}</b> instead of ${p1(q)}</span>`;
      explain(f.calc, [
        ['Correlation of two yes/no variables:', T`\rho_{12} = \frac{\pi_{12} - \pi_1\pi_2}{\sqrt{\pi_1(1-\pi_1)}\sqrt{\pi_2(1-\pi_2)}} = \frac{${F(J, 5)} - ${F(p * q, 5)}}{${F(Math.sqrt(p * (1 - p) * q * (1 - q)), 5)}} = ${F(r, 3)}`],
        ['Even a small correlation multiplies the probability of joint default since the product of two small numbers is tiny.', null],
        ['With n borrowers there are 2ⁿ outcomes: pairwise correlations are far from sufficient to determine them.', null],
      ]);
    }
    upd();
  }

  function vizN(root) {
    const f = frame(root, 'Credit VaR and number of loans (independent)', 'Portfolio of 1,000 million, equal loans, nothing recovered.');
    const p = slider(f.ctr, { label: 'PD', min: 0.005, max: 0.1, step: 0.005, value: 0.02, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Number of loans', min: 1, max: 1000, step: 1, value: 50, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Confidence level', min: 0.95, max: 0.999, step: 0.001, value: 0.99, format: p1 }, upd);
    function upd() {
      const Q = (k, pp, al) => { let x = Math.exp(k * Math.log(1 - pp)), s = x, i = 0; while (s < al && i < k) { x *= (k - i) / (i + 1) * pp / (1 - pp); i++; s += x; } return i; }, g = k => Q(k, p.value, c.value) / k * 1000 - 1000 * p.value, X = [1, 2, 3, 5, 8, 12, 20, 30, 50, 80, 120, 200, 300, 500, 700, 1000], q = Q(n.value, p.value, c.value), V = g(n.value), Y = X.map(g), lo = Math.min(0, ...Y, V), hi = Math.max(50, ...Y.filter(v => v < 400));
      draw(f.plot, { height: 190, x: { domain: [0, 3], label: 'Number of loans (logarithmic)', format: x => n0(10 ** x) }, y: { domain: [lo * 1.1 - 5, hi * 1.1], label: 'Credit VaR (million, up to 400)', format: n0 }, series: [{ type: 'line', data: X.map((k, i) => [Math.log10(k), Y[i]]).filter(z => z[1] < 400), color: C1, width: 3 }, { type: 'points', data: V < 400 ? [[Math.log10(n.value), V]] : [], color: C2, r: 7 }, { type: 'hline', value: 0, color: MUTED }] });
      f.out.innerHTML = `<span>Quantile: <b>${q} defaults</b> = ${n0(q / n.value * 1000)} million</span><span>Expected loss: ${n0(1000 * p.value)} million</span><span>Credit VaR: <b>${V < 0 ? '−' : ''}${n0(Math.abs(V))} million</b></span>`;
      explain(f.calc, [
        ['Credit VaR = quantile minus expected loss:', T`${F(q / n.value * 1000, 0)} - ${F(1000 * p.value, 0)} = ${F(V, 0)}`],
        ['With a single loan and a PD below 1 − confidence level the quantile is zero and VaR negative: VaR does not see the danger at all.', null],
        ['With independent loans the VaR tends to zero. This never happens in reality, since loans depend on the economy together.', null],
      ]);
    }
    upd();
  }

  function vizFac(root) {
    const f = frame(root, 'Single-factor model: default rate depending on the economy', 'Company value = β · economy + own part.');
    const p = slider(f.ctr, { label: 'PD on average', min: 0.001, max: 0.2, step: 0.001, value: 0.02, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'β: dependence on the economy', min: 0, max: 0.95, step: 0.01, value: 0.4, format: n2 }, upd);
    const m = slider(f.ctr, { label: 'State of the economy m', min: -3.5, max: 3.5, step: 0.05, value: -2.33, format: s2 }, upd);
    function upd() {
      const k = qn(p.value), g = x => N((k - b.value * x) / Math.sqrt(1 - b.value ** 2)), X = linspace(-3.5, 3.5, 70), c = g(m.value);
      draw(f.plot, { height: 200, x: { domain: [-3.5, 3.5], label: 'State of the economy (standard deviations)', format: n0 }, y: { domain: [0, Math.max(0.02, g(-3.5)) * 1.05], label: 'Default rate', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'hline', value: p.value, color: MUTED }, { type: 'points', data: [[m.value, c]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Conditional PD: <b>${p2(c)}</b></span><span>Correlation of company values: <b>${n2(b.value ** 2)}</b></span><span>Default correlation: <b>${n3((joint(k, b.value ** 2) - p.value ** 2) / p.value / (1 - p.value))}</b></span>`;
      explain(f.calc, [
        ['Default threshold:', T`k = N^{-1}(${F(p.value, 3)}) = ${F(k, 3)}`],
        ['Conditional on m:', T`p(m) = N\!\left(\frac{k - \beta m}{\sqrt{1-\beta^2}}\right) = N\!\left(\frac{${F(k, 3)} - ${F(b.value, 2)}\cdot ${FP(m.value, 2)}}{${F(Math.sqrt(1 - b.value ** 2), 3)}}\right) = ${P(c, 2)}`],
        ['Given m, defaults are independent. All dependence is in the economy: this makes calculation easy.', null],
        ['Default correlation is much smaller than the correlation of company values.', null],
      ]);
    }
    upd();
  }

  function vizGran(root) {
    const f = frame(root, 'Loss distribution of a very fine-grained portfolio', 'Infinitely many small loans; the loss rate then equals p(m).');
    const p = slider(f.ctr, { label: 'PD', min: 0.005, max: 0.15, step: 0.005, value: 0.02, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of company values ρ = β²', min: 0.01, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Confidence level', min: 0.95, max: 0.999, step: 0.001, value: 0.999, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'LGD', min: 0.1, max: 1, step: 0.05, value: 0.45, format: p0 }, upd);
    function upd() {
      const k = qn(p.value), R = r.value, q = N((k + Math.sqrt(R) * qn(a.value)) / Math.sqrt(1 - R)), dens = x => { const z = qn(x); return Math.sqrt((1 - R) / R) * Math.exp(z * z / 2 - (Math.sqrt(1 - R) * z - k) ** 2 / (2 * R)); }, xm = Math.min(0.95, Math.max(q * 1.15, 3 * p.value)), X = linspace(xm / 200, xm, 100), D = X.map(x => [x, dens(x)]), top = Math.min(Math.max(...D.map(d => d[1])), 120);
      draw(f.plot, { height: 210, x: { domain: [0, xm], label: 'Share of loans in default', format: p0 }, y: { domain: [0, top * 1.05], label: 'Density', format: n0 }, legend: [{ label: 'average', color: C4 }, { label: 'quantile', color: C2 }], series: [{ type: 'line', data: D.map(d => [d[0], Math.min(d[1], top)]), color: C1, width: 3 }, { type: 'vline', value: p.value, color: C4 }, { type: 'vline', value: q, color: C2 }] });
      f.out.innerHTML = `<span>Default rate at ${p1(a.value)}: <b>${p2(q)}</b></span><span>Credit VaR: <b>${p2((q - p.value) * l.value)}</b> of the portfolio</span>`;
      explain(f.calc, [
        ['Worst economy at this confidence level:', T`m = -${F(qn(a.value), 3)}`],
        ['Default rate in it:', T`N\!\left(\frac{${F(k, 3)} + \sqrt{${F(R, 2)}}\cdot ${F(qn(a.value), 3)}}{\sqrt{${F(1 - R, 2)}}}\right) = ${P(q, 2)}`],
        ['Credit VaR:', T`(${P(q, 2)} - ${P(p.value, 1)})\cdot ${P(l.value, 0)} = ${P((q - p.value) * l.value, 2)}`],
        ['This is the core of the Basel formula. High correlation: most years are better than average, but a few catastrophic.', null],
      ]);
    }
    upd();
  }

  function vizSim(root) {
    const f = frame(root, 'Simulation with a copula', '2,000 scenarios. Dependence through one common normal factor.');
    let sd = 1; button(f, 'New simulation', () => { sd++; upd(); });
    const n = slider(f.ctr, { label: 'Number of loans', min: 5, max: 200, step: 5, value: 100, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'PD', min: 0.01, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Copula correlation', min: 0, max: 0.9, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const R = rng(sd * 7), k = qn(p.value), a = Math.sqrt(r.value), b = Math.sqrt(1 - r.value), S = 2000, D = []; for (let s = 0; s < S; s++) { const pm = N((k - a * normal(R)) / b); let d = 0; for (let i = 0; i < n.value; i++) if (R() < pm) d++; D.push(d); } const mx = Math.max(...D, 4), H = Array(mx + 1).fill(0); D.forEach(d => H[d]++); const so = [...D].sort((x, y) => x - y), q = so[Math.floor(0.99 * S)], cap = Math.min(mx, Math.max(12, q + 6));
      draw(f.plot, { height: 200, x: { domain: [-0.5, cap + 0.5], label: 'Number of defaults', format: n0 }, y: { domain: [0, Math.max(...H) / S * 1.1], label: 'Frequency', format: p0 }, series: [...H.slice(0, cap + 1).map((h, i) => ({ type: 'area', data: [[i - 0.4, h / S], [i + 0.4, h / S]], color: i > q ? C2 : C1 })), { type: 'vline', value: q, color: C2 }] });
      f.out.innerHTML = `<span>Average: <b>${n1(mean(D))}</b></span><span>99% quantile: <b>${q}</b></span><span>No default at all: <b>${p1(H[0] / S)}</b></span>`;
      explain(f.calc, [
        ['Steps: draw m, compute p(m), let each loan default independently with it, count; repeat.', T`p(m) = N\!\left(\frac{${F(k, 2)} - ${F(a, 2)}\,m}{${F(b, 2)}}\right)`],
        ['The average does not depend on correlation, both ends of the distribution do: more years with no default and more with very many.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/portfolio', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 7',
    title: 'Portfolio Credit Risk',
    lead: 'A bank with a thousand loans does not fear that one of them defaults, but that a hundred do so at the same time. Everything in this chapter turns around the word “together”: how to measure it, how a single economic factor creates it, and how much capital it requires.',
    tex: T`p(m) = N\!\left(\frac{k - \htmlClass{c-beta}{\beta}\,\htmlClass{c-prem}{m}}{\sqrt{1 - \beta^2}}\right)`,
    legend: [['c-beta', 'dependence on the economy'], ['c-prem', 'state of the economy']],
    story: [
      ['pc-cor', '<circle cx="46" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="76" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><path d="M61 16 A22 22 0 0 1 61 48 A22 22 0 0 1 61 16 Z" fill="var(--hero-accent)"/>', 'Default correlation', 'Both at once'],
      ['pc-var', '<path d="M10 54 C18 6 32 6 44 30 C56 48 80 52 110 53" fill="none" stroke="currentColor" stroke-width="5"/><path d="M78 10 V56" stroke="var(--hero-accent)" stroke-width="5"/>', 'Credit VaR', 'Quantile minus expectation'],
      ['pc-fac', '<circle cx="60" cy="12" r="8" fill="var(--hero-accent)"/><path d="M60 20 L18 46 M60 20 L46 46 M60 20 L74 46 M60 20 L102 46" stroke="currentColor" stroke-width="3"/><circle cx="18" cy="50" r="6" fill="currentColor"/><circle cx="46" cy="50" r="6" fill="currentColor"/><circle cx="74" cy="50" r="6" fill="currentColor"/><circle cx="102" cy="50" r="6" fill="currentColor"/>', 'Single-factor model', 'One economy for all'],
      ['pc-gran', '<rect x="10" y="12" width="40" height="40" fill="currentColor"/><g fill="var(--hero-accent)"><rect x="66" y="12" width="8" height="8"/><rect x="77" y="12" width="8" height="8"/><rect x="88" y="12" width="8" height="8"/><rect x="99" y="12" width="8" height="8"/><rect x="66" y="23" width="8" height="8"/><rect x="77" y="23" width="8" height="8"/><rect x="88" y="23" width="8" height="8"/><rect x="99" y="23" width="8" height="8"/><rect x="66" y="34" width="8" height="8"/><rect x="77" y="34" width="8" height="8"/><rect x="88" y="34" width="8" height="8"/><rect x="99" y="34" width="8" height="8"/></g>', 'Granularity', 'Many small or few large'],
    ],
    secs: [
      ['pc-theory', '0. Theory', 'Together is the dangerous word', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Default correlation</b><p>Correlation of two yes/no variables.</p></div>
<div><b>Asset correlation</b><p>Correlation of company values that lies behind defaults.</p></div>
<div><b>Credit VaR</b><p>Quantile of the loss minus expected loss.</p></div>
<div><b>Idiosyncratic</b><p>Affecting only one company.</p></div>
<div><b>Granularity</b><p>Fineness: many small loans rather than a few large ones.</p></div>
<div><b>Conditional independence</b><p>Independent once the state of the economy is known.</p></div>
<div><b>Copula</b><p>Joint distribution separated from the individual ones.</p></div>
<div><b>Default threshold k</b><p>Company value below which default occurs.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Oldřich Vašíček wrote a two-page internal note in 1987 at KMV: he let the number of loans go to infinity, and an unmanageable problem shrank to one line. In 2004 the Basel Committee used precisely this line for the capital of all large banks. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: own bad luck disappears, common bad luck remains</h3>
<p>With a thousand loans the individual misfortunes balance out. What remains is the common factor: the economy. The loss of a finely spread portfolio is then nothing but a function of the state of the economy.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. One factor explains all dependence.</b> Industries and countries have their own cycles; concentrations are thus missed.</p>
<p><b>2. Normal distributions.</b> Joint extremes are rarer in the Gaussian copula than in reality.</p>
<p><b>3. Fixed loss given default.</b> In recessions it rises, so losses are underestimated.</p>
</div>`],
      ['pc-cor', '1. Default correlation', 'Both at once', T`
<viz vizCor>
<h3>Drawbacks as a measure</h3>
<ul><li>For n borrowers, n(n − 1)/2 correlations are needed and yet do not determine the distribution.</li><li>Estimation: defaults are rare, joint ones even rarer.</li><li>Unfamiliar range: with small PDs even large dependence shows only small numbers, and the maximum of 1 cannot be reached if PDs differ.</li><li>Portfolios contain guarantees, revolving credit and derivatives for which one yes/no variable is insufficient.</li></ul>`],
      ['pc-var', '2. Credit VaR', 'Quantile minus expectation', T`
<viz vizN>
<p>Differences from market VaR: horizon of one year instead of one day, confidence level 99 to 99.98%, expected loss subtracted, strongly skewed distribution.</p>`],
      ['pc-fac', '3. Single-factor model', 'One economy for all', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Company value</span>$$a_i = \beta_i m + \sqrt{1 - \beta_i^2}\,\epsilon_i,\qquad \text{default if } a_i \le k_i = N^{-1}(\pi_i)$$</div><div class="fcard"><span class="flabel">Asset correlation</span>$$\beta_i\beta_j$$</div><div class="fcard"><span class="flabel">Joint default</span>$$\pi_{ij} = N_2(k_i, k_j;\ \beta_i\beta_j)$$</div></div>
<viz vizFac>
<p>N₂ is the bivariate normal distribution function. Estimating β: from share returns against an index, or from factor analysis.</p>`],
      ['pc-gran', '4. Granularity', 'Many small or few large', T`
<viz vizGran>
<viz vizSim>
<p>With large single loans the simulation shows more risk than the formula: a granularity surcharge is necessary. More about copulas: <a href="#/frm2mr/copulas">Copulas</a>. Regulatory formula: <a href="#/frm2or/basel">Basel I and II</a>. Other commercial models: <a href="#/frm2cr/creditvar">Credit value at risk</a>.</p>`],
      ['pc-prac', 'In practice', 'Credit VaR of a loan book', T`
<ol class="steps">
<li><b>List exposures</b><span class="who">data team</span><p>4,300 loans; connected clients combined.</p></li>
<li><b>Assign PD and LGD</b><span class="who">rating department</span><p>From internal grades.</p></li>
<li><b>Assign β</b><span class="who">model team</span><p>By country and industry, 0.3 to 0.6.</p></li>
<li><b>Simulate</b><span class="who">system</span><p>One million scenarios.</p></li>
<li><b>Read quantiles</b><span class="who">risk controller</span><p>EL 42, 99.9% quantile 310 million: Credit VaR 268.</p></li>
<li><b>Find drivers</b><span class="who">risk controller</span><p>Ten largest loans contribute a quarter.</p></li>
<li><b>Test sensitivity</b><span class="who">model team</span><p>Correlation +5 points: VaR +19%.</p></li>
<li><b>Act</b><span class="who">credit committee</span><p>Limit per name, CDS on two groups.</p></li>
</ol>`],
    ],
    viz: { vizCor, vizN, vizFac, vizGran, vizSim },
    qa: [
      ['Define default correlation and name its drawbacks.', 'It is the correlation of two default indicators: joint default probability minus the product of the individual ones, divided by the product of the standard deviations. Drawbacks: joint defaults are rare, so it is hard to estimate; pairwise values do not determine the joint distribution of many loans; its size depends on the PDs; and it is unsuited to more complex products.', ['formula', 'rare events', 'pairs insufficient']],
      ['What is Credit VaR and how does it depend on the number of loans and correlation?', 'Credit VaR is the quantile of the credit loss at a confidence level minus expected loss. With independent loans it falls towards zero when their number grows with constant total volume. With positive correlation it falls only to a floor determined by the common factor. Correlation moves probability from the centre to both ends without changing expected loss.', ['quantile − EL', 'granularity', 'floor from correlation']],
      ['Explain the single-factor model.', 'The value of each company consists of a common factor weighted by β and an own component weighted by √(1 − β²). Default occurs if it falls below a threshold that corresponds to the PD. Given the factor, defaults are independent with a conditional probability p(m) that rises in bad conditions. Between two companies asset correlation is the product of their betas.', ['β m + own part', 'threshold', 'conditionally independent']],
      ['Why can the loss of a granular portfolio be calculated directly?', 'With very many small loans the actual default rate, given the factor, equals the conditional PD by the law of large numbers. The loss is therefore a monotonic function of the factor: its quantile is found by inserting the corresponding quantile of the factor. No simulation is necessary.', ['law of large numbers', 'loss = p(m)', 'insert quantile']],
      ['How is a copula used to simulate defaults?', 'One draws correlated normal variables, for example through a common factor, and converts them into uniform ones. Each borrower defaults if its variable lies below its PD, or at the time given by its hazard curve. Repeating this many times yields the distribution of losses. Individual PDs and dependence can thus be specified separately.', ['correlated normals', 'comparison with PD', 'margins and dependence separate']],
    ],
    probs: [
      ['Default correlation (3 points)', 'PDs 2% and 4%; joint default probability 0.3%. Correlation? PD of the second one if the first has defaulted?', [
        ['Numerator', T`$$0.003 - 0.0008 = 0.0022$$`],
        ['Correlation', T`$$\frac{0.0022}{0.14\cdot 0.19596} = 0.080$$`],
        ['Conditional', T`$$0.003/0.02 = 15\%$$`]]],
      ['Few loans (3 points)', '1,000 million in 50 independent loans, PD 2%, nothing recovered. P(≤ 3 defaults) = 98.2%, P(≤ 4) = 99.7%. Credit VaR 99%? With a single loan?', [
        ['50 loans', T`$$4\cdot 20 - 20 = 60\ \text{million}$$`],
        ['One loan', 'The PD of 2% exceeds 1%, so the 99% quantile is the total loss.'],
        ['VaR', T`$$1000 - 20 = 980\ \text{million}$$`]]],
      ['Conditional PD (3 points)', 'PD 2% (k = −2.054), β = 0.4. PD if m = −2.33? If m = +1?', [
        ['m = −2.33', T`$$N\!\left(\frac{-2.054 + 0.932}{0.9165}\right) = N(-1.224) = 11.0\%$$`],
        ['m = 1', T`$$N\!\left(\frac{-2.454}{0.9165}\right) = N(-2.678) = 0.37\%$$`]]],
      ['Granular portfolio (3 points)', 'PD 2%, ρ = 20%, LGD 45%, confidence level 99.9% (3.090). Default rate and Credit VaR?', [
        ['Rate', T`$$N\!\left(\frac{-2.054 + 0.4472\cdot 3.090}{0.8944}\right) = N(-0.751) = 22.6\%$$`],
        ['VaR', T`$$(22.6\% - 2\%)\cdot 0.45 = 9.3\%$$`]]],
      ['Number of parameters (1 point)', 'How many pairwise correlations and how many possible default combinations are there for 10 borrowers?', [
        ['Pairs', T`$$45$$`],
        ['Combinations', T`$$2^{10} = 1024$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Halden has 600 loans of 2 million each, PD 2%, LGD 45%, β = 0.4. Bank Ister has 12 loans of 100 million with the same PD, LGD and β. Analyst Moreau uses the formula for infinitely fine portfolios for both. A colleague objects. In addition a crisis with m = −2.33 is to be examined.</p>',
    mcq: [
      ['Case: expected loss of both banks is:', ['equal: 10.8 million', 'higher for Ister', 'higher for Halden', '24 million'], 0, '1,200 million · 2% · 45%. Granularity does not change the average.'],
      ['Case: the formula underestimates the risk of:', ['Ister, whose loans are few and large', 'Halden', 'both equally', 'neither'], 0, 'With twelve loans own misfortune does not balance out.'],
      ['Case: default rate in the crisis for both banks (expected):', ['about 11%', '2%', '23%', '45%'], 0, 'N((−2.054 + 0.932)/0.9165) = 11%.'],
      ['Case: the asset correlation between two borrowers is:', ['0.16', '0.40', '0.80', '0.02'], 0, 'β · β. Default correlation is still much smaller.'],
      ['Default correlation compared with asset correlation is typically:', ['much smaller', 'larger', 'equal', 'negative'], 0, 'Two companies may move together a great deal and yet rarely fall below the threshold in the same year.'],
      ['Credit VaR is:', ['quantile of the loss minus expected loss', 'the quantile alone', 'expected loss', 'the standard deviation'], 0, 'Expected loss is already covered by prices and provisions.'],
      ['A single loan with PD 0.5%, 99% confidence. Credit VaR is:', ['minus the expected loss', 'the whole loan', 'zero', '99% of the loan'], 0, 'The 99% quantile is zero, since the probability of no loss is 99.5%.'],
      ['If the correlation rises with unchanged PD:', ['both very good and very bad years become more likely', 'expected loss rises', 'the median rises', 'VaR falls'], 0, 'The distribution becomes wider and more skewed, its mean stays.'],
      ['In the single-factor model defaults are:', ['independent given the state of the economy', 'always independent', 'perfectly dependent', 'negatively correlated'], 0, 'This permits calculations with binomial distributions for each m.'],
      ['Which statement about pairwise default correlations is correct?', ['They do not fully determine the joint distribution of many loans', 'They determine it completely', 'They are always above 0.5', 'They can be observed directly'], 0, 'For triples and larger groups further information is necessary, which is supplied by a model such as a copula.'],
      ['The common factor in the model is best interpreted as:', ['the general economic situation', 'the management of a company', 'the recovery rate', 'the bank’s rating'], 0, 'It affects all borrowers, more or less strongly depending on β.'],
      ['With β = 0 the default rate of a granular portfolio is:', ['constant and equal to the PD', 'zero', 'strongly fluctuating', 'equal to 50%'], 0, 'Without a common influence everything averages out, so Credit VaR is zero.'],
    ],
    sum: {
      formulas: [['default correlation', T`$\tfrac{\pi_{12}-\pi_1\pi_2}{\sqrt{\pi_1(1-\pi_1)\pi_2(1-\pi_2)}}$`, ''], ['conditional PD', T`$N\big(\tfrac{k-\beta m}{\sqrt{1-\beta^2}}\big)$`, ''], ['worst-case rate', T`$N\big(\tfrac{N^{-1}(PD)+\sqrt\rho N^{-1}(\alpha)}{\sqrt{1-\rho}}\big)$`, 'granular'], ['Credit VaR', 'quantile − EL', '']],
      mistakes: [['β = correlation.', 'Correlation is β² (equal betas).'], ['Correlation raises EL.', 'Only the tails.'], ['Diversification eliminates risk.', 'Common factor remains.'], ['Formula for a few large loans.', 'Granularity surcharge.']],
      terms: [['idiosyncratic', 'company-specific'], ['connected clients', 'companies of one group'], ['law of large numbers', 'averages approach the expectation'], ['median', 'middle value'], ['factor analysis', 'statistical search for common drivers']],
      goals: [['Default correlation, drawbacks', '<a href="#pc-cor">Part 1</a>, T1, P1, P5'], ['Credit VaR', '<a href="#pc-var">Part 2</a>, T2, P2'], ['Single-factor model', '<a href="#pc-fac">Part 3</a>, T3, P3'], ['Granular portfolio, copula simulation', '<a href="#pc-gran">Part 4</a>, T4, T5, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/spread">Spread Risk and Default Intensity Models</a>. Next: <a href="#/frm2cr/structured">Structured Credit Risk</a>.',
    },
    defs: { p: ['Conditional default probability', 'Given the economy m.'], pi: ['Default probability of a borrower', ''], pij: ['Joint default probability', ''], r: ['Correlation', ''], b: ['Dependence on the economy', ''], m: ['State of the economy', 'Standard normal.'], k: ['Default threshold', 'Quantile belonging to the PD.'], a: ['Value of the company (standardised)', ''], e: ['Own component', ''], N: ['Standard normal distribution function', ''], N2: ['Bivariate normal distribution function', ''] },
    symbols: [['p', 'p'], [T`\pi_1`, 'pi'], [T`\pi_2`, 'pi'], [T`\pi_i`, 'pi'], [T`\pi_{12}`, 'pij'], [T`\pi_{ij}`, 'pij'], [T`\rho`, 'r'], [T`\rho_{12}`, 'r'], [T`\beta`, 'b'], [T`\beta_i`, 'b'], [T`\beta_j`, 'b'], ['m', 'm'], ['k', 'k'], ['k_i', 'k'], ['a_i', 'a'], [T`\epsilon_i`, 'e'], ['N', 'N'], ['N_2', 'N2']],
    terms: [['Bernoulli variables', 'Variables that are either 0 or 1.'], ['Gaussian copula', 'Dependence taken from the multivariate normal distribution.'], ['expected loss', 'Average loss.']],
  });
})();
