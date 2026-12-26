/* FRM Part II · Credit Risk · Capital Structure in Banks
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, qn = p => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (N(m) < p) a = m; else b = m; } return (a + b) / 2; };
  const ul1 = (EA, PD, LR, s) => EA * Math.sqrt(PD * s * s + LR * LR * PD * (1 - PD));
  function vizUl(root) {
    const f = frame(root, 'Expected and unexpected loss of one loan', 'Commitment 5 million, of which part is drawn.');
    const e = slider(f.ctr, { label: 'Exposure at default (million)', min: 0.5, max: 5, step: 0.1, value: 4, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'PD', min: 0.0005, max: 0.2, step: 0.0005, value: 0.01, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Loss rate LR', min: 0.05, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation of the loss rate', min: 0, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const EL = e.value * p.value * l.value, UL = ul1(e.value, p.value, l.value, s.value), X = linspace(0.0005, 0.2, 60);
      draw(f.plot, { height: 190, x: { domain: [0, 0.2], label: 'PD', format: p0 }, y: { domain: [0, ul1(e.value, 0.2, l.value, s.value) * 1.05], label: 'Million', format: n1 }, legend: [{ label: 'UL', color: C2 }, { label: 'EL', color: C1 }], series: [{ type: 'line', data: X.map(q => [q, ul1(e.value, q, l.value, s.value)]), color: C2, width: 3 }, { type: 'line', data: X.map(q => [q, e.value * q * l.value]), color: C1, width: 3 }, { type: 'points', data: [[p.value, UL], [p.value, EL]], color: MUTED, r: 6 }] });
      f.out.innerHTML = `<span>EL = <b>${n0(EL * 1e6)}</b></span><span>UL = <b>${n0(UL * 1e6)}</b> (${n1(UL / EL)} times EL)</span>`;
      explain(f.calc, [
        ['Variance of default (yes or no: Bernoulli):', T`\sigma^2_{PD} = PD(1-PD) = ${F(p.value * (1 - p.value), 6)}`],
        ['Unexpected loss = standard deviation of the loss:', T`UL = ${F(e.value, 1)}\sqrt{${F(p.value, 4)}\cdot ${F(s.value, 2)}^2 + ${F(l.value, 2)}^2\cdot ${F(p.value * (1 - p.value), 6)}} = ${F(UL, 4)}`],
        ['The smaller the PD, the larger UL in relation to EL: safe loans rarely surprise, but then badly.', null],
      ]);
    }
    upd();
  }

  function vizPort(root) {
    const f = frame(root, 'Two loans: who brings how much risk?', 'Loan A: EL and UL as calculated from EA 4 million, PD 1%, LR 50% (std 25%). Loan B below.');
    const e = slider(f.ctr, { label: 'B: exposure (million)', min: 0.5, max: 10, step: 0.5, value: 2, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'B: PD', min: 0.001, max: 0.2, step: 0.001, value: 0.03, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Default correlation', min: 0, max: 1, step: 0.01, value: 0.05, format: n2 }, upd);
    function upd() {
      const A = ul1(4, 0.01, 0.5, 0.25), B = ul1(e.value, p.value, 0.4, 0.2), U = Math.sqrt(A * A + B * B + 2 * r.value * A * B), ca = (A * A + r.value * A * B) / U, cb = (B * B + r.value * A * B) / U, EA0 = 0.02, EB = e.value * p.value * 0.4;
      f.plot.innerHTML = table(['', 'EL', 'UL alone', 'UL contribution', 'Share'], [['A', n3(EA0), n3(A), n3(ca), p0(ca / U)], ['B (LR 40%, std 20%)', n3(EB), n3(B), n3(cb), p0(cb / U)], ['Portfolio', n3(EA0 + EB), n3(A + B) + ' (sum)', n3(U), '100%']], [2]);
      f.out.innerHTML = `<span>Portfolio UL: <b>${n3(U)} million</b></span><span>Diversification saves <b>${p0(1 - U / (A + B))}</b></span>`;
      explain(f.calc, [
        ['Portfolio:', T`UL_P = \sqrt{${F(A, 3)}^2 + ${F(B, 3)}^2 + 2\cdot ${F(r.value, 2)}\cdot ${F(A, 3)}\cdot ${F(B, 3)}} = ${F(U, 3)}`],
        ['Contribution of A:', T`ULC_A = \frac{UL_A\,(UL_A + \rho\,UL_B)}{UL_P} = \frac{${F(A, 3)}\,(${F(A, 3)} + ${F(r.value, 2)}\cdot ${F(B, 3)})}{${F(U, 3)}} = ${F(ca, 3)}`],
        ['EL simply adds up, UL does not. Contributions add up to the portfolio’s UL again.', null],
      ]);
    }
    upd();
  }

  function vizMany(root) {
    const f = frame(root, 'Diversification has a floor', 'Many equal loans with UL of 1 each: contribution per loan.');
    const r = slider(f.ctr, { label: 'Default correlation', min: 0, max: 0.3, step: 0.005, value: 0.03, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Number of loans', min: 1, max: 1000, step: 1, value: 200, format: n0 }, upd);
    function upd() {
      const g = k => Math.sqrt(1 / k + (1 - 1 / k) * r.value), X = linspace(0, 3, 60).map(x => 10 ** x);
      draw(f.plot, { height: 190, x: { domain: [0, 3], label: 'Number of loans (logarithmic)', format: x => n0(10 ** x) }, y: { domain: [0, 1.05], label: 'UL contribution per loan', format: n1 }, series: [{ type: 'line', data: X.map(k => [Math.log10(k), g(k)]), color: C1, width: 3 }, { type: 'hline', value: Math.sqrt(r.value), color: C2 }, { type: 'points', data: [[Math.log10(n.value), g(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>With ${n0(n.value)} loans: <b>${n3(g(n.value))}</b></span><span>Floor √ρ: <b>${n3(Math.sqrt(r.value))}</b></span>`;
      explain(f.calc, [
        ['For equal loans:', T`\frac{ULC}{UL} = \sqrt{\frac1n + \left(1 - \frac1n\right)\rho} = ${F(g(n.value), 3)}`],
        ['However many loans are granted: the common part remains. For large portfolios UL contribution = UL · √ρ.', null],
      ]);
    }
    upd();
  }

  const lgam = z => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953]; let y = z, t = z + 5.5; t -= (z + 0.5) * Math.log(t); let q = 1.000000000190015; for (let j = 0; j < 6; j++) q += c[j] / ++y; return -t + Math.log(2.5066282746310005 * q / z); };
  function vizEc(root) {
    const f = frame(root, 'Loss distribution and economic capital', 'Beta distribution fitted to EL and UL of the portfolio (in percent of exposure).');
    const m = slider(f.ctr, { label: 'EL', min: 0.001, max: 0.03, step: 0.0005, value: 0.01, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'UL', min: 0.002, max: 0.03, step: 0.0005, value: 0.0125, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Survival probability', min: 0.99, max: 0.9997, step: 0.0001, value: 0.9997, format: p2 }, upd);
    function upd() {
      const M = m.value, S = Math.min(s.value, Math.sqrt(M * (1 - M)) * 0.9), k = M * (1 - M) / S / S - 1, a = M * k, b = (1 - M) * k, lb = lgam(a) + lgam(b) - lgam(a + b);
      // integrate the cdf in y = x^a to remove the singularity at 0
      const n = 6000, cdfTo = []; let acc = 0; const ymax = 1; const h = ymax / n; let q = null; const inv = 1 / a; for (let i = 0; i < n; i++) { const y = (i + 0.5) * h, x = Math.pow(y, inv); acc += Math.exp((b - 1) * Math.log(Math.max(1e-300, 1 - x)) - lb) / a * h; cdfTo.push([Math.pow((i + 1) * h, inv), acc]); } const qf = p => { let lo = 0, hi = 1; const cdf = x => { const bt = Math.exp(a * Math.log(x) + b * Math.log(1 - x) - lb), cf = (a, b, x) => { let c0 = 1, d = 1 - (a + b) * x / (a + 1); if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let hh = d; for (let m0 = 1; m0 <= 300; m0++) { const m2 = 2 * m0; let aa = m0 * (b - m0) * x / ((a + m2 - 1) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c0 = 1 + aa / c0; if (Math.abs(c0) < 1e-30) c0 = 1e-30; d = 1 / d; hh *= d * c0; aa = -(a + m0) * (a + b + m0) * x / ((a + m2) * (a + m2 + 1)); d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c0 = 1 + aa / c0; if (Math.abs(c0) < 1e-30) c0 = 1e-30; d = 1 / d; const de = d * c0; hh *= de; if (Math.abs(de - 1) < 1e-9) break; } return hh; }; return x < (a + 1) / (a + b + 2) ? bt * cf(a, b, x) / a : 1 - bt * cf(b, a, 1 - x) / b; }; for (let i = 0; i < 60; i++) { const z = (lo + hi) / 2; if (cdf(Math.min(0.999999, Math.max(1e-12, z))) < p) lo = z; else hi = z; } return (lo + hi) / 2; };
      const Q = qf(c.value), EC = Q - M, CM = EC / S, xm = Math.min(1, Math.max(Q * 1.15, M + 6 * S)), X = linspace(xm / 150, xm, 120), pd = X.map(x => [x, Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - lb)]), top = Math.min(Math.max(...pd.map(z => z[1])), 80);
      draw(f.plot, { height: 210, x: { domain: [0, xm], label: 'Loss (share of exposure)', format: p0 }, y: { domain: [0, top * 1.05], label: 'Density', format: n0 }, legend: [{ label: 'EL', color: C4 }, { label: 'quantile', color: C2 }], series: [{ type: 'line', data: pd.map(z => [z[0], Math.min(z[1], top)]), color: C1, width: 3 }, { type: 'vline', value: M, color: C4 }, { type: 'vline', value: Q, color: C2 }] });
      f.out.innerHTML = `<span>Quantile: <b>${p2(Q)}</b></span><span>Economic capital: <b>${p2(EC)}</b> of exposure</span><span>Capital multiplier: <b>${n1(CM)}</b> (normal distribution ${n1(qn(c.value))})</span>`;
      explain(f.calc, [
        ['Parameters of the beta distribution:', T`\alpha = EL\left(\frac{EL(1-EL)}{UL^2} - 1\right) = ${F(a, 2)},\quad \beta = ${F(b, 1)}`],
        ['Economic capital is the distance from EL to the quantile:', T`EC = CM\cdot UL_P = ${F(CM, 1)}\cdot ${P(S, 2)} = ${P(EC, 2)}`],
        ['EL is covered by the interest margin and provisions, capital only covers what goes beyond.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/capital', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 3',
    title: 'Capital Structure in Banks',
    lead: 'A bank expects losses; they are part of the business and are priced in like broken glass in a restaurant. Capital is needed for the bad years. This chapter builds the bridge from a single loan to the capital of the entire bank: expected loss, unexpected loss, each loan’s contribution, and finally the multiple required for the desired rating.',
    tex: T`UL = EA\sqrt{PD\,\sigma_{LR}^2 + LR^2\,\htmlClass{c-beta}{\sigma_{PD}^2}},\qquad EC = \htmlClass{c-prem}{CM}\cdot UL_P`,
    legend: [['c-beta', 'PD(1 − PD): default or not'], ['c-prem', 'capital multiplier: from the target rating']],
    story: [
      ['cs-el', '<path d="M10 40 H110" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 44 L24 30 L38 48 L52 36 L66 42 L80 28 L94 46 L108 38" stroke="currentColor" stroke-width="4" fill="none"/>', 'Expected loss', 'A cost of doing business'],
      ['cs-ul', '<path d="M10 44 H110" stroke="currentColor" stroke-width="4" stroke-dasharray="6 4"/><path d="M10 48 L30 40 L46 50 L62 10 L78 46 L94 38 L110 48" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Unexpected loss', 'Fluctuation around it'],
      ['cs-ulc', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 32 V8 A24 24 0 0 1 80 46 Z" fill="var(--hero-accent)"/>', 'Contribution', 'Shares of the portfolio risk'],
      ['cs-ec', '<path d="M10 54 C20 8 34 6 46 28 C58 48 80 52 110 53" fill="none" stroke="currentColor" stroke-width="5"/><path d="M40 58 H92 M40 52 V62 M92 52 V62" stroke="var(--hero-accent)" stroke-width="5"/>', 'Economic capital', 'Up to the target rating'],
    ],
    secs: [
      ['cs-theory', '0. Theory', 'How much equity does a loan book need?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>EL</b><p>Average loss; covered by margin and provisions.</p></div>
<div><b>UL</b><p>Standard deviation of losses.</p></div>
<div><b>Exposure amount EA</b><p>Amount outstanding at default, including expected drawdowns.</p></div>
<div><b>Loss rate LR</b><p>1 − recovery rate.</p></div>
<div><b>Default correlation</b><p>Tendency to default together.</p></div>
<div><b>ULC</b><p>Contribution of a loan to portfolio UL.</p></div>
<div><b>Capital multiplier CM</b><p>How many UL are needed for the confidence level.</p></div>
<div><b>Economic capital</b><p>Own estimate of the capital needed, not the regulatory one.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Bankers Trust developed risk-adjusted capital at the end of the 1970s to compare divisions with each other. In the 1990s banks combined it with default statistics of the agencies. The confidence level of 99.97% often used corresponds to the default frequency of companies rated AA, about 0.03% a year. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: price the expected, hold capital against the rest</h3>
<p>If losses were exactly as high as expected each year, there would be no risk and no need for equity. Capital protects creditors against the difference between a bad and an average year.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Default is a yes or no event</b> (Bernoulli). Deterioration in quality without default is left out in the basic model.</p>
<p><b>2. Default and loss rate are independent.</b> In recessions both rise, so UL is understated.</p>
<p><b>3. EL and UL determine the shape of the distribution</b> (beta). The tail is an assumption, not an observation.</p>
</div>`],
      ['cs-el', '1. Expected loss', 'A cost of doing business', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Expected loss</span>$$EL = EA\cdot PD\cdot LR$$</div><div class="fcard"><span class="flabel">With an undrawn line</span>$$EA = OS + (COM - OS)\cdot UGD$$</div></div>
<p>OS: outstanding, COM: commitment, UGD: share of the unused line drawn by default. Borrowers in difficulty draw on their credit lines before the bank can cancel them.</p>
<p>EL refers to the average over the economic cycle, not to a forecast for next year.</p>`],
      ['cs-ul', '2. Unexpected loss', 'Fluctuation around it', T`
<viz vizUl>`],
      ['cs-ulc', '3. Contribution', 'Shares of the portfolio risk', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Portfolio</span>$$EL_P = \sum_i EL_i,\qquad UL_P = \sqrt{\sum_i\sum_j\rho_{ij}\,UL_i\,UL_j}$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Contribution of loan i</span>$$ULC_i = \frac{UL_i\sum_j\rho_{ij}\,UL_j}{UL_P},\qquad \sum_i ULC_i = UL_P$$</div></div>
<viz vizPort>
<viz vizMany>`],
      ['cs-ec', '4. Economic capital', 'Up to the target rating', T`
<viz vizEc>
<h3>Difficulties</h3>
<ul>
<li>Credit risk is considered loan by loan from below; losses are rare and skewed, data scarce.</li>
<li>Correlations between defaults cannot be observed directly.</li>
<li>Horizon of one year, though loans run longer; deterioration in quality is often ignored.</li>
<li>Other risks (interest rate, operational) and their dependence must be added.</li>
</ul>
<p>Calculation with a factor model: <a href="#/frm2cr/portfolio">Portfolio credit risk</a>. Use for performance measurement: <a href="#/frm2or/raroc">RAROC</a>. Introduction: <a href="#/frm1vrm/credit">Measuring credit risk (Part I)</a>.</p>`],
      ['cs-prac', 'In practice', 'Economic capital for a new corporate loan', T`
<ol class="steps">
<li><b>Determine the exposure</b><span class="who">credit analyst</span><p>10 million line, 6 drawn, UGD 65%: 8.6 million.</p></li>
<li><b>Take PD from the rating</b><span class="who">system</span><p>BBB: 0.20%.</p></li>
<li><b>Estimate LR</b><span class="who">recovery team</span><p>45%, standard deviation 25%.</p></li>
<li><b>Calculate EL and UL</b><span class="who">system</span><p>7,740 and 0.197 million.</p></li>
<li><b>Take the correlation</b><span class="who">portfolio risk</span><p>√ρ = 0.17: ULC 0.034 million.</p></li>
<li><b>Multiply</b><span class="who">system</span><p>CM 7: capital 0.24 million, 2.8% of exposure.</p></li>
<li><b>Set the price</b><span class="who">relationship manager</span><p>EL 0.09% + capital 2.8% · 10% = 0.37% plus costs.</p></li>
<li><b>Check concentration</b><span class="who">portfolio risk</span><p>Fourth loan in the same industry: surcharge.</p></li>
</ol>`],
    ],
    viz: { vizUl, vizPort, vizMany, vizEc },
    qa: [
      ['Distinguish between expected and unexpected loss.', 'Expected loss is the average loss over the credit cycle, the product of exposure, default probability and loss rate. It is a cost and is covered by the loan’s price and provisions. Unexpected loss is the standard deviation of losses around this average. It is the actual risk and is backed by economic capital.', ['average: price', 'standard deviation: capital']],
      ['Derive the variance of the default event.', 'Default is a Bernoulli variable that takes the value 1 with probability PD and 0 otherwise. Its mean is PD, the mean of its square also PD. The variance is therefore PD − PD² = PD(1 − PD). It is highest at 50% and almost equal to PD for small probabilities.', ['Bernoulli', 'E[D²] = PD', 'PD(1 − PD)']],
      ['Why is the unexpected loss of a portfolio smaller than the sum of the individual ones?', 'Because borrowers do not all default at the same time: correlations are far below one. The variance of the portfolio is the double sum of products of the single UL and correlations. Expected losses add up without a diversification effect. With many loans the contribution of each falls towards UL times the root of the average correlation, but not to zero.', ['correlation below 1', 'EL additive', 'floor √ρ']],
      ['How is economic capital derived?', 'One determines the desired survival probability, usually from the target rating, for example 99.97%. The loss distribution is approximated, for example by a beta distribution with given EL and UL. Capital is the distance between the quantile and EL, expressed as a multiple of portfolio UL, the capital multiplier. Because of the skewness it is much larger than with a normal distribution.', ['target rating', 'beta distribution', 'quantile − EL = CM·UL']],
      ['Name the difficulties in quantifying credit risk.', 'Defaults are rare, so data are few; the distribution is highly skewed; correlations are not observable. Usually only one year and only default are examined, although loans run longer and lose value through downgrades. Independence of default and loss rate is assumed. In addition, credit risk must be combined with other risks, for which dependencies are uncertain.', ['few data', 'skewed', 'correlation, horizon']],
    ],
    probs: [
      ['EL with a credit line (2 points)', 'Commitment 5 million, 3 million drawn, UGD 50%, PD 1%, LR 50%. EA, EL?', [
        ['EA', T`$$3 + 0.5\cdot 2 = 4\ \text{million}$$`],
        ['EL', T`$$4\text{m}\cdot 0.01\cdot 0.5 = 20{,}000$$`]]],
      ['UL (3 points)', 'The same loan, standard deviation of the loss rate 25%. UL?', [
        ['σ² of PD', T`$$0.01\cdot 0.99 = 0.0099$$`],
        ['UL', T`$$4\text{m}\sqrt{0.01\cdot 0.0625 + 0.25\cdot 0.0099} = 4\text{m}\cdot 0.05568 = 222{,}700$$`]]],
      ['Portfolio (4 points)', 'In addition loan B: UL 0.152 million. Default correlation 5%. UL of the portfolio, contributions?', [
        ['UL', T`$$\sqrt{0.2227^2 + 0.152^2 + 2\cdot 0.05\cdot 0.2227\cdot 0.152} = 0.2758$$`],
        ['A', T`$$\frac{0.2227(0.2227 + 0.0076)}{0.2758} = 0.186$$`],
        ['B', T`$$\frac{0.152(0.152 + 0.0111)}{0.2758} = 0.090$$`]]],
      ['Large portfolio (2 points)', '1,000 equal loans with UL of 0.1 million each and correlation 4%. Contribution per loan? UL of the portfolio?', [
        ['Contribution', T`$$0.1\sqrt{0.001 + 0.999\cdot 0.04} = 0.0202$$`],
        ['Portfolio', T`$$20.2\ \text{million (sum 100)}$$`]]],
      ['Economic capital (2 points)', 'Portfolio 8 billion, EL 0.6%, UL 0.9%, capital multiplier 7. Economic capital? What covers EL?', [
        ['Capital', T`$$7\cdot 0.9\%\cdot 8\text{bn} = 504\ \text{million}$$`],
        ['EL', '48 million a year: margins and provisions.']]],
    ],
    vignette: '<p><b>Case.</b> Bank Kestrel wants an AA rating (default probability 0.03%). Its loan book: 10 billion, EL 0.8%, UL 1.1%; the fitted loss distribution gives a multiplier of 8. A division proposes a loan of 100 million to a steel company with PD 2%, LR 40% (standard deviation 20%). The book already has a high share of steel, with a default correlation of 20% among them; with the rest it is 3%.</p>',
    mcq: [
      ['Case: economic capital of the loan book is:', ['880 million', '80 million', '110 million', '960 million'], 0, '8 · 1.1% · 10 billion. EL of 80 million is not included since it is covered by prices.'],
      ['Case: EL of the steel loan is:', ['0.8 million', '2 million', '40 million', '8 million'], 0, '100 · 2% · 40%.'],
      ['Case: UL of the loan on its own is about:', ['6.3 million', '0.8 million', '2.0 million', '14 million'], 0, '100 · √(0.02 · 0.04 + 0.16 · 0.0196) = 100 · 0.0627.'],
      ['Case: the loan’s contribution to UL is particularly high because:', ['of its correlation with the other steel loans', 'its EL is negative', 'its PD is below average', 'of the AA target'], 0, 'A concentration raises the contribution; the same loan to another industry would need less capital.'],
      ['Expected loss is covered by:', ['pricing and provisions', 'economic capital', 'deposit insurance', 'subordinated debt'], 0, 'It is a normal cost. Capital stands for the deviation from it.'],
      ['The variance of a default event with PD = 4% is:', ['0.0384', '0.0016', '0.04', '0.2'], 0, '0.04 · 0.96.'],
      ['If both PD and the loss rate were known with certainty (PD = 0 or 1, no fluctuation), UL would be:', ['zero', 'equal to EL', 'maximum', 'equal to exposure'], 0, 'Without uncertainty there is no unexpected loss.'],
      ['The sum of UL contributions of all loans equals:', ['the portfolio’s UL', 'the sum of stand-alone UL', 'the EL', 'the economic capital'], 0, 'This property permits capital to be allocated without a remainder.'],
      ['A bank changes its target rating from A to AA. The capital multiplier:', ['rises', 'falls', 'remains the same', 'becomes zero'], 0, 'A higher survival probability requires a quantile further out.'],
      ['Compared with a normal distribution, the multiplier for credit losses is higher since:', ['the loss distribution is skewed with a long right tail', 'losses are symmetric', 'EL is zero', 'correlation is negative'], 0, 'At 99.97% it is 3.4 with a normal distribution and often 6 to 10 for loans.'],
      ['In a large portfolio with a correlation of 9%, the contribution of a loan with UL of 1 tends to:', ['0.30', '0.09', '0', '0.91'], 0, 'The root of ρ.'],
      ['Default and loss rate both rise in a recession. If the model assumes independence, UL is:', ['underestimated', 'overestimated', 'correct', 'equal to zero'], 0, 'Losses are then higher precisely in years with many defaults.'],
    ],
    sum: {
      formulas: [['EL', T`$EA\cdot PD\cdot LR$`, ''], ['UL', T`$EA\sqrt{PD\sigma_{LR}^2+LR^2PD(1-PD)}$`, 'one loan'], ['contribution', T`$\tfrac{UL_i\sum_j\rho_{ij}UL_j}{UL_P}$`, 'adds up'], ['capital', T`$CM\cdot UL_P$`, 'quantile − EL']],
      mistakes: [['Capital covers EL.', 'Only the unexpected part.'], ['Adding UL.', 'Use correlations.'], ['EA = drawn amount.', 'Plus expected drawdowns.'], ['CM from the normal distribution.', 'Skewed distribution.']],
      terms: [['UGD', 'usage given default'], ['provision', 'reserve for expected losses'], ['beta distribution', 'flexible distribution between 0 and 1'], ['confidence level', 'desired survival probability'], ['stand-alone', 'without considering the portfolio']],
      goals: [['EL and its factors', '<a href="#cs-el">Part 1</a>, T1, P1'], ['UL, variance of default', '<a href="#cs-ul">Part 2</a>, T2, P2'], ['Portfolio UL, contribution', '<a href="#cs-ulc">Part 3</a>, T3, P3, P4'], ['Economic capital, distribution, difficulties', '<a href="#cs-ec">Part 4</a>, T4, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/analyst">The Credit Analyst</a>. Next: <a href="#/frm2cr/ratings">Rating Assignment Methodologies</a>.',
    },
    defs: { EL: ['Expected loss', ''], UL: ['Unexpected loss', 'Standard deviation of the loss.'], EA: ['Exposure amount at default', ''], PD: ['Probability of default', ''], LR: ['Loss rate', '1 minus recovery.'], sl: ['Standard deviation of the loss rate', ''], sp: ['Variance of the default event', 'PD(1 − PD).'], UP: ['UL of the portfolio', ''], C: ['Contribution to portfolio UL', ''], r: ['Default correlation', ''], CM: ['Capital multiplier', ''], EC: ['Economic capital', ''], OS: ['Outstanding amount', ''], COM: ['Commitment', 'Total credit line.'], UGD: ['Usage given default', 'Share of the unused line drawn.'] },
    symbols: [['EL', 'EL'], ['UL', 'UL'], ['EA', 'EA'], ['PD', 'PD'], ['LR', 'LR'], [T`\sigma_{LR}`, 'sl'], [T`\sigma_{PD}`, 'sp'], ['UL_P', 'UP'], ['ULC_i', 'C'], ['ULC_A', 'C'], [T`\rho_{ij}`, 'r'], ['CM', 'CM'], ['EC', 'EC'], ['OS', 'OS'], ['COM', 'COM'], ['UGD', 'UGD']],
    terms: [['Bernoulli', 'Variable with only two values, 1 and 0.'], ['quantile', 'Value not exceeded with a given probability.'], ['relationship manager', 'The bank’s contact for the customer.']],
  });
})();
