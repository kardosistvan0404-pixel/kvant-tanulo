/* FRM Part II · Credit Risk · Introduction to Credit Risk Modelling
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, qn = p => { let a = -9, b = 9; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (N(m) < p) a = m; else b = m; } return (a + b) / 2; };
  const Rr = p => { const w = (1 - Math.exp(-50 * p)) / (1 - Math.exp(-50)); return 0.12 * w + 0.24 * (1 - w); };
  const irb = (p, l, M) => { const R = Rr(p), b = (0.11852 - 0.05478 * Math.log(p)) ** 2, q = N((qn(p) + Math.sqrt(R) * qn(0.999)) / Math.sqrt(1 - R)); return [R, b, q, l * (q - p) * (1 + (M - 2.5) * b) / (1 - 1.5 * b)]; };
  function vizApp(root) {
    caseLab(root, 'Which approach?', 'Expert, statistical, structural or reduced form.', [
      ['A committee assesses character, capacity, capital, collateral and conditions.', 0, 'Expert', 'The five Cs: useful with few data, but subjective.'],
      ['Default probability is derived daily from share price, share volatility and debt.', 2, 'Structural', 'Merton, KMV: default when assets fall below debt.'],
      ['The hazard rate is calibrated to CDS spreads; why a company fails is not asked.', 3, 'Reduced form', 'Default is an unexpected event with an intensity.'],
      ['Points for 14 ratios, estimated from 3,000 cases.', 1, 'Statistical (empirical)', 'Transparent and testable, but accounting data are static.'],
      ['A start-up without accounts applies for a loan.', 0, 'Expert', 'Statistics and markets offer nothing here.'],
      ['Pricing a complicated credit derivative consistently with market spreads.', 3, 'Reduced form', 'It fits market prices exactly.'],
    ], ['Expert', 'Statistical', 'Structural', 'Reduced form']);
  }

  function vizIrb(root) {
    const f = frame(root, 'The Basel capital formula for corporate loans', 'Internal ratings approach.');
    const p = slider(f.ctr, { label: 'PD', min: 0.0005, max: 0.2, step: 0.0005, value: 0.01, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'LGD', min: 0.05, max: 0.9, step: 0.05, value: 0.45, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Effective maturity M', min: 1, max: 5, step: 0.25, value: 2.5, format: n2 }, upd);
    function upd() {
      const [R, b, q, K] = irb(p.value, l.value, m.value), X = linspace(0.0005, 0.2, 80);
      draw(f.plot, { height: 200, x: { domain: [0, 0.2], label: 'PD', format: p0 }, y: { domain: [0, irb(0.2, l.value, m.value)[3] * 12.5 * 1.05], label: 'Risk weight', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, irb(x, l.value, m.value)[3] * 12.5]), color: C1, width: 3 }, { type: 'hline', value: 1, color: MUTED }, { type: 'points', data: [[p.value, K * 12.5]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Capital K: <b>${p2(K)}</b></span><span>Risk weight 12.5 · K: <b>${p1(12.5 * K)}</b></span><span>Correlation R: <b>${n3(R)}</b></span>`;
      explain(f.calc, [
        ['Default rate in the worst year out of a thousand:', T`N\!\left(\frac{${F(qn(p.value), 3)} + \sqrt{${F(R, 3)}}\cdot 3.090}{\sqrt{${F(1 - R, 3)}}}\right) = ${P(q, 2)}`],
        ['Minus expected loss, times LGD:', T`${F(l.value, 2)}\,(${P(q, 2)} - ${P(p.value, 2)}) = ${P(l.value * (q - p.value), 2)}`],
        ['Maturity adjustment for the risk of downgrades:', T`\frac{1 + (${F(m.value, 2)} - 2.5)\cdot ${F(b, 4)}}{1 - 1.5\cdot ${F(b, 4)}} = ${F((1 + (m.value - 2.5) * b) / (1 - 1.5 * b), 3)}\Rightarrow K = ${P(K, 2)}`],
        ['The correlation falls with PD: a weak company usually fails for reasons of its own, a strong one only in a general crisis.', null],
      ]);
    }
    upd();
  }

  function vizMer(root) {
    const f = frame(root, 'Two worlds: actual and risk-neutral PD', 'Merton model.');
    const V = slider(f.ctr, { label: 'Assets', min: 60, max: 250, step: 5, value: 100, format: n0 }, upd);
    const D = slider(f.ctr, { label: 'Debt', min: 20, max: 150, step: 5, value: 80, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of assets', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Expected return on assets μ', min: -0.05, max: 0.2, step: 0.01, value: 0.08, format: h0 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const dd = k => (Math.log(V.value / D.value) + k - s.value ** 2 / 2) / s.value, a = dd(m.value), b = dd(r.value), d1 = b + s.value, E = V.value * N(d1) - D.value * Math.exp(-r.value) * N(b), B = V.value - E, sp = Math.log(D.value / B) - r.value;
      f.plot.innerHTML = bars([{ label: 'Actual PD (μ)', off: 0, w: 100 * N(-a), color: C1, text: p1(N(-a)) }, { label: 'Risk-neutral PD (r)', off: 0, w: 100 * N(-b), color: C2, text: p1(N(-b)) }]) + table(['Assets', 'Equity', 'Debt'], [[n1(V.value), n2(E), n2(B)]]);
      f.out.innerHTML = `<span>Distance to default: <b>${(a < 0 ? '−' : '') + n2(Math.abs(a))}</b></span><span>Spread: <b>${p2(sp)}</b></span>`;
      explain(f.calc, [
        ['Actual:', T`DD = \frac{\ln(${F(V.value, 0)}/${F(D.value, 0)}) + ${F(m.value, 2)} - ${F(s.value ** 2 / 2, 4)}}{${F(s.value, 2)}} = ${F(a, 3)},\quad N(-DD) = ${P(N(-a), 1)}`],
        ['Risk-neutral (for prices): r instead of μ', T`${F(b, 3)}\Rightarrow ${P(N(-b), 1)}`],
        ['KMV uses debt due soon plus half of the long-term debt as default point and looks up how many companies with the same distance have failed historically.', null],
      ]);
    }
    upd();
  }

  function vizRar(root) {
    const f = frame(root, 'RAROC of a loan', 'Loan of 1 million, amounts in thousand.');
    const s = slider(f.ctr, { label: 'Spread', min: 0, max: 0.08, step: 0.001, value: 0.025, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Fees', min: 0, max: 0.02, step: 0.001, value: 0.005, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Operating costs', min: 0, max: 0.04, step: 0.001, value: 0.012, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'PD', min: 0.001, max: 0.1, step: 0.001, value: 0.01, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'LGD', min: 0.1, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Economic capital', min: 0.01, max: 0.2, step: 0.005, value: 0.06, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Required RAROC', min: 0.05, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const el = p.value * l.value, pre = s.value + g.value - c.value - el, R = 0.8 * pre / k.value, sm = h.value * k.value / 0.8 + c.value + el - g.value, T0 = [['Spread', s.value, C1], ['Fees', g.value, C1], ['Costs', -c.value, C2], ['Expected loss', -el, C2], ['Tax (20%)', -0.2 * Math.max(0, pre), C2]], m = Math.max(...T0.map(x => Math.abs(x[1])), 0.001);
      f.plot.innerHTML = bars(T0.map(x => ({ label: x[0], off: x[1] < 0 ? 50 + 50 * x[1] / m : 50, w: 50 * Math.abs(x[1]) / m, color: x[2], text: s1(x[1] * 1000) })));
      f.out.innerHTML = `<span>RAROC: <b>${h1(R)}</b></span><span>${R >= h.value ? 'Worthwhile' : 'Not worthwhile'}</span><span>Minimum spread: <b>${p2(Math.max(0, sm))}</b></span>`;
      explain(f.calc, [
        ['After tax:', T`(${F(s.value * 1000, 1)} + ${F(g.value * 1000, 1)} - ${F(c.value * 1000, 1)} - ${F(el * 1000, 1)})\cdot 0.8 = ${F(800 * pre, 1)}`],
        ['Relative to economic capital:', T`RAROC = \frac{${F(800 * pre, 1)}}{${F(k.value * 1000, 0)}} = ${P(R, 1)}`],
        ['Backwards: spread for the required RAROC:', T`\frac{${F(h.value, 2)}\cdot ${F(k.value, 3)}}{0.8} + ${F(c.value, 3)} + ${F(el, 4)} - ${F(g.value, 3)} = ${P(sm, 2)}`],
      ]);
    }
    upd();
  }

  function vizLgd(root) {
    const f = frame(root, 'Which definition of default?', 'Portfolio of 10,000 loans: number of defaults and loss per default depend on the definition.');
    let k = 1; const D = [['30 days overdue', 620, 0.12], ['90 days overdue', 240, 0.31], ['Bankruptcy', 95, 0.78]]; D.forEach((d, i) => button(f, d[0], () => { k = i; upd(); }));
    const e = slider(f.ctr, { label: 'Exposure per loan (thousand)', min: 10, max: 500, step: 10, value: 100, format: n0 }, upd);
    function upd() {
      f.plot.innerHTML = table(['Definition', 'PD', 'LGD', 'PD · LGD', 'Expected loss (million)'], D.map(d => [d[0], p2(d[1] / 1e4), p0(d[2]), p2(d[1] / 1e4 * d[2]), n1(d[1] * d[2] * e.value / 1000)]), [k]);
      f.out.innerHTML = `<span>${D[k][0]}: <b>PD ${p2(D[k][1] / 1e4)}, LGD ${p0(D[k][2])}</b></span>`;
      explain(f.calc, [['The stricter the definition, the fewer defaults but the higher the loss per case: many who are 30 days late pay in the end. The product stays about the same, provided PD and LGD use the same definition.', T`${F(D[k][1] / 1e4, 4)}\cdot ${F(D[k][2], 2)} = ${P(D[k][1] / 1e4 * D[k][2], 2)}`], ['The most frequent error is combining a PD for bankruptcy with an LGD for 90 days.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/modelling', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · New reading',
    title: 'Introduction to Credit Risk Modelling',
    lead: 'Three questions lead through this chapter. How does one know how likely a borrower is to fail? How do many borrowers become a portfolio loss? And what interest rate is necessary for it all to be worthwhile? For the first question alone there are four schools, and each sees something different.',
    tex: T`K = LGD\left[N\!\left(\frac{N^{-1}(\htmlClass{c-beta}{PD}) + \sqrt{\htmlClass{c-prem}{R}}\,N^{-1}(0.999)}{\sqrt{1-R}}\right) - PD\right]\cdot MA`,
    legend: [['c-beta', 'from one of four approaches'], ['c-prem', 'correlation: prescribed by regulators']],
    story: [
      ['mo-typ', '<circle cx="24" cy="24" r="10" fill="currentColor"/><rect x="44" y="14" width="20" height="20" fill="currentColor"/><path d="M84 34 L96 12 L108 34 Z" fill="var(--hero-accent)"/><path d="M24 40 V54 M54 40 V54 M96 40 V54 M14 54 H108" stroke="currentColor" stroke-width="4"/>', 'Types of model', 'Expert to intensity'],
      ['mo-dat', '<ellipse cx="60" cy="14" rx="34" ry="8" fill="var(--hero-accent)"/><path d="M26 14 V32 C26 44 94 44 94 32 V14" fill="none" stroke="currentColor" stroke-width="5"/><path d="M26 32 V48 C26 60 94 60 94 48 V32" fill="none" stroke="currentColor" stroke-width="5"/>', 'Data', 'Market, accounts, history'],
      ['mo-def', '<path d="M12 32 H54" stroke="currentColor" stroke-width="6"/><path d="M58 12 V52" stroke="var(--hero-accent)" stroke-width="7"/><path d="M66 32 H108" stroke="currentColor" stroke-width="6" stroke-dasharray="6 5"/>', 'Default definition', 'Where is the line?'],
      ['mo-val', '<path d="M12 54 L36 40 L58 44 L82 22 L108 14" fill="none" stroke="currentColor" stroke-width="5"/><g fill="var(--hero-accent)"><circle cx="24" cy="44" r="5"/><circle cx="46" cy="46" r="5"/><circle cx="70" cy="30" r="5"/><circle cx="96" cy="20" r="5"/></g>', 'Validation', 'Does it hold?'],
    ],
    secs: [
      ['mo-theory', '0. Theory', 'From borrower to capital', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>PD, LGD, EAD</b><p>Mainly dependent on the borrower; on collateral, rank and economy; on the structure of the loan.</p></div>
<div><b>Structural</b><p>Default follows from the model (assets below debt).</p></div>
<div><b>Reduced form</b><p>Default is an external random event.</p></div>
<div><b>IRB</b><p>Internal ratings-based approach of Basel.</p></div>
<div><b>Risk weight</b><p>12.5 · K, since 1/8% = 12.5.</p></div>
<div><b>Granularity</b><p>Many small loans.</p></div>
<div><b>RAROC</b><p>Risk-adjusted return on capital.</p></div>
<div><b>EDF</b><p>Expected default frequency (KMV).</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The formula in the title appears in the Basel text without derivation. In fact it is Vašíček’s portfolio model of 1987 with 99.9% inserted: in one year out of a thousand capital should not suffice. Correlations of 12 to 24% were chosen so that total capital did not change too much compared with before. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three levels</h3>
<p>First each borrower on their own (PD), then the portfolio (correlation), finally the price (return on capital). An error on the first level goes through all the others.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. One factor and very many small loans</b> in the Basel formula. For concentrated portfolios it underestimates risk; pillar 2 deals with this.</p>
<p><b>2. LGD is that of a downturn</b> but fixed; dependence on PD is ignored.</p>
<p><b>3. Assets move continuously</b> in the Merton model, so short-term spreads are too low.</p>
</div>`],
      ['mo-typ', '1. Types of model', 'Expert to intensity', T`
<viz vizApp>
<table class="t"><thead><tr><th>Portfolio model</th><th>Risk considered</th><th>Dependence through</th></tr></thead><tbody>
<tr><td>KMV</td><td>asset value and threshold, empirical EDF</td><td>asset returns</td></tr>
<tr><td>CreditMetrics</td><td>downgrade and default, market values</td><td>Gaussian copula</td></tr>
<tr><td>CreditRisk+</td><td>only default</td><td>common, uncertain default rate</td></tr>
</tbody></table>
<viz vizMer>`],
      ['mo-dat', '2. Data', 'Market, accounts, history', T`
<table class="t"><thead><tr><th>Source</th><th>Strength</th><th>Weakness</th></tr></thead><tbody>
<tr><td>Accounts</td><td>available for all companies</td><td>old, static, can be shaped</td></tr>
<tr><td>Share prices</td><td>daily, forward-looking</td><td>only listed companies; mood</td></tr>
<tr><td>CDS, bonds</td><td>direct price for default</td><td>risk premium, few names</td></tr>
<tr><td>Default history</td><td>real events</td><td>few defaults with good ratings, one crisis per decade</td></tr>
</tbody></table>
<p>For banks, CAMEL complements the models (<a href="#/frm2cr/analyst">The credit analyst</a>). With few defaults one uses pooled data of several banks or adds a margin of conservatism.</p>
<viz vizIrb>`],
      ['mo-def', '3. Default definition', 'Where is the line?', T`
<viz vizLgd>
<p>Basel: more than 90 days overdue on a material obligation, or unlikely to pay in full without recourse to collateral. PD, LGD and EAD must use the same definition.</p>`],
      ['mo-val', '4. Validation', 'Does it hold?', T`
<ul><li><b>Discrimination:</b> does the model rank bad ones below good ones? (accuracy ratio)</li><li><b>Calibration:</b> is the level right?</li><li><b>Stability:</b> do population and relationships change?</li><li><b>Use test:</b> are the figures really used for decisions and prices?</li></ul>
<viz vizRar>
<p>Validation in detail: <a href="#/frm2cr/scoringrating">Credit scoring and rating</a>. Capital allocation: <a href="#/frm2or/raroc">RAROC</a>.</p>`],
      ['mo-prac', 'In practice', 'From PD to the price of a loan', T`
<ol class="steps">
<li><b>Choose the model</b><span class="who">credit analyst</span><p>Medium-sized company without listing: statistical.</p></li>
<li><b>Calculate PD</b><span class="who">system</span><p>1.0%.</p></li>
<li><b>Estimate LGD, EAD</b><span class="who">recovery team</span><p>45%; 1 million.</p></li>
<li><b>Regulatory capital</b><span class="who">system</span><p>K = 7.4%, risk weight 92%.</p></li>
<li><b>Economic capital</b><span class="who">portfolio risk</span><p>6% because of a fresh industry.</p></li>
<li><b>Set the spread</b><span class="who">relationship manager</span><p>At least 2.2% for a RAROC of 15%.</p></li>
<li><b>Negotiate</b><span class="who">relationship manager</span><p>Customer offers 1.9% plus payment transactions.</p></li>
<li><b>Check afterwards</b><span class="who">controlling</span><p>RAROC of the whole relationship: 16%.</p></li>
</ol>`],
    ],
    viz: { vizApp, vizMer, vizIrb, vizLgd, vizRar },
    qa: [
      ['Compare structural and reduced-form models.', 'Structural models explain why a company fails: assets fall below debt. They use accounts and share prices, provide insight, but give too low spreads in the short term. Reduced-form models describe default as an unexpected event with an intensity that is adjusted to market spreads. They fit prices better and are therefore preferred for valuation, but give no reason.', ['reason versus intensity', 'share price versus spread', 'short-term spread']],
      ['Explain the Basel IRB formula.', 'It gives the 99.9% quantile of the default rate of an infinitely fine portfolio in a one-factor model, multiplied by LGD, minus expected loss, which is to be covered by provisions. A maturity adjustment considers the risk of downgrades for longer loans. The correlation is prescribed as a decreasing function of PD between 24% and 12%. The result times 12.5 is the risk weight.', ['Vasicek at 99.9%', 'minus EL', 'maturity adjustment']],
      ['Why does the correlation in the Basel formula fall as PD rises?', 'Weak borrowers fail mostly for reasons of their own, such as poor management, so their dependence on the economy is relatively small. Strong companies usually only fail in a general crisis, their risk is mostly systematic. Besides, this reduces procyclicality, as capital rises less steeply when PDs rise.', ['idiosyncratic versus systematic', 'less procyclical']],
      ['What is RAROC and how is it used?', 'Risk-adjusted return on capital is income minus costs, expected loss and tax, divided by economic capital. A loan is accepted if RAROC exceeds the cost of capital. It allows comparison of transactions with different risks, and backwards the calculation of the minimum spread. Its weakness is the dependence on the capital estimate.', ['net of EL', 'economic capital', 'hurdle rate']],
      ['Why does the definition of default matter?', 'With a strict definition such as bankruptcy there are few defaults with large losses; with 30 days overdue many with small losses. PD, LGD and EAD are therefore only meaningful together if they are based on the same definition. Basel prescribes 90 days overdue or unlikely to pay. Mixing definitions distorts expected loss and capital.', ['same definition', '90 days or unlikely to pay']],
    ],
    probs: [
      ['IRB (4 points)', 'PD 1%, LGD 45%, M = 2.5, R = 0.1928, b = 0.1375. N⁻¹(0.01) = −2.326. K and risk weight?', [
        ['Argument', T`$$\frac{-2.326 + 0.4391\cdot 3.090}{0.8984} = -1.079$$`],
        ['Rate', T`$$N(-1.079) = 14.03\%$$`],
        ['K', T`$$0.45\,(0.1403 - 0.01)\cdot\frac{1}{1 - 0.2063} = 7.39\%$$`],
        ['Weight', T`$$12.5\cdot 7.39\% = 92.3\%$$`]]],
      ['Merton (3 points)', 'V = 100, D = 80, σ = 25%, one year, μ = 8%, r = 4%. Actual and risk-neutral PD?', [
        ['Actual', T`$$DD = \frac{0.2231 + 0.04875}{0.25} = 1.088:\ 13.8\%$$`],
        ['Risk-neutral', T`$$\frac{0.2231 + 0.00875}{0.25} = 0.928:\ 17.7\%$$`]]],
      ['RAROC (3 points)', 'Loan 1 million, spread 2.5%, fee 0.5%, costs 1.2%, PD 1%, LGD 40%, tax 20%, economic capital 60,000. RAROC?', [
        ['Before tax', T`$$25 + 5 - 12 - 4 = 14\ \text{thousand}$$`],
        ['RAROC', T`$$11.2/60 = 18.7\%$$`]]],
      ['Minimum spread (2 points)', 'Required RAROC 15%, other data as before. Spread?', [
        ['Before tax', T`$$0.15\cdot 60/0.8 = 11.25$$`],
        ['Spread', T`$$\frac{11.25 + 12 + 4 - 5}{1000} = 2.23\%$$`]]],
      ['Definition (2 points)', 'PD for bankruptcy 0.95% with LGD 78%; PD for 90 days 2.4% with LGD 31%. Expected loss with both? With a mixture of bankruptcy PD and 90-day LGD?', [
        ['Correct', T`$$0.74\%\ \text{each}$$`],
        ['Mixture', T`$$0.95\%\cdot 31\% = 0.29\%:\ \text{far too low}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Orsa uses the IRB approach with PD 1%, LGD 45%, M 2.5 for a portfolio of twelve loans of 50 million each. Risk weight 92.3%. The model developer used PDs from bankruptcies and LGDs from cases 90 days overdue. For listed customers the treasurer compares PDs from the Merton model with μ = 8% and those from bond spreads: the latter are always higher. A loan earns a RAROC of 11% with a cost of capital of 12%.</p>',
    mcq: [
      ['Case: the Basel formula underestimates the risk of the portfolio because:', ['twelve large loans are not granular', 'the PD is below 3%', 'M is too short', 'LGD is above 40%'], 0, 'The formula assumes that individual risks are diversified away.'],
      ['Case: combining both definitions leads to:', ['underestimated expected loss', 'overestimated expected loss', 'correct results', 'higher correlation'], 0, 'Few defaults (bankruptcy) are multiplied by the small loss of cases that are 90 days late.'],
      ['Case: PDs from spreads are higher because:', ['they are risk-neutral and contain premiums', 'bonds are safer than shares', 'the Merton model has an error of sign', 'μ is lower than r'], 0, 'In the risk-neutral world assets only grow at the risk-free rate.'],
      ['Case: the loan with a RAROC of 11%:', ['destroys value at a cost of capital of 12%', 'creates value', 'is free of risk', 'has negative income'], 0, 'It earns something, but less than owners demand for the capital tied up.'],
      ['A risk weight of 92.3% corresponds to capital (8%) of:', ['7.38% of exposure', '92.3%', '0.92%', '12.5%'], 0, 'Divide by 12.5.'],
      ['The Basel formula deducts expected loss because:', ['it is to be covered by provisions and price', 'it is always zero', 'it is contained in LGD', 'it is not known'], 0, 'Capital only covers unexpected loss.'],
      ['Which approach suits a newly founded company best?', ['Expert judgement', 'Merton model', 'Reduced form from CDS', 'Z-score'], 0, 'There are neither data from the past nor market prices.'],
      ['KMV’s default point usually equals:', ['short-term debt plus half of long-term debt', 'total debt', 'equity', 'long-term debt only'], 0, 'Companies often keep going with long-term debts above assets as long as nothing is due.'],
      ['PD depends mainly on ..., LGD mainly on ...:', ['the borrower; collateral, rank and economy', 'collateral; the borrower', 'maturity; currency', 'the bank; the regulator'], 0, 'This is why borrower and facility are rated separately.'],
      ['If PD increases from 0.5 to 3%, the Basel capital requirement rises:', ['by less than a factor of two', 'sixfold', 'not at all', 'tenfold'], 0, 'From 5.6 to 10.3%: concave because of the falling correlation, among other things.'],
      ['The maturity adjustment in the IRB formula considers:', ['the risk of downgrades over longer terms', 'inflation', 'early repayment', 'fees'], 0, 'The basic model only covers default within one year.'],
      ['CreditMetrics differs from CreditRisk+ in that it:', ['also measures losses from downgrades', 'only considers default', 'needs no correlation', 'is solvable by formula'], 0, 'It revalues each instrument after every possible migration.'],
    ],
    sum: {
      formulas: [['correlation', T`$0.12w+0.24(1-w),\ w=\tfrac{1-e^{-50PD}}{1-e^{-50}}$`, 'companies'], ['capital', T`$LGD(q_{99.9}-PD)\cdot MA$`, ''], ['risk weight', '12.5 · K', ''], ['RAROC', '(income − costs − EL)(1 − tax) / capital', '']],
      mistakes: [['μ and r confused.', 'μ: actual, r: prices.'], ['EL included in K.', 'Deducted.'], ['PD and LGD from different definitions.', 'Same line.'], ['IRB for concentrated portfolios.', 'Pillar 2 surcharge.']],
      terms: [['pillar 2', 'supervisory review'], ['MA', 'maturity adjustment'], ['downturn LGD', 'loss rate in bad times'], ['use test', 'figures must be used in the business'], ['CAR', 'capital adequacy ratio']],
      goals: [['Approaches, portfolio models', '<a href="#mo-typ">Part 1</a>, T1, P2'], ['Data, IRB', '<a href="#mo-dat">Part 2</a>, T2, T3, P1'], ['Definition of default', '<a href="#mo-def">Part 3</a>, T5, P5'], ['Validation, RAROC', '<a href="#mo-val">Part 4</a>, T4, P3, P4']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2cr/management">Credit Risk Management in Banks</a>. Next: <a href="#/frm2cr/scoringrating">Credit Scoring and Rating</a>.',
    },
    defs: { K: ['Capital requirement', 'Share of exposure.'], LGD: ['Loss given default', ''], PD: ['Probability of default', ''], R: ['Asset correlation', 'Prescribed.'], N: ['Standard normal distribution function', ''], MA: ['Maturity adjustment', ''], DD: ['Distance to default', ''] },
    symbols: [['K', 'K'], ['LGD', 'LGD'], ['PD', 'PD'], ['R', 'R'], ['N', 'N'], ['MA', 'MA'], ['DD', 'DD']],
    terms: [['Gaussian copula', 'Dependence taken from the multivariate normal distribution.'], ['accuracy ratio', 'Quality of ranking, 0 to 100%.'], ['recourse', 'Right to claim from someone or something.']],
  });
})();
