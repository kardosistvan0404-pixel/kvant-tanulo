/* FRM Part I · Valuation and Risk Models · Measuring Credit Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const qn = p => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (normCdf(m) < p) a = m; else b = m; } return (a + b) / 2; }, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const wcdr = (p, r, x) => normCdf((qn(p) + Math.sqrt(r) * qn(x)) / Math.sqrt(1 - r));
  function vizSd(root) {
    const f = frame(root, 'Mean and standard deviation of losses', 'n equal loans, total 100 million.');
    const n = slider(f.ctr, { label: 'Number of loans', min: 1, max: 500, step: 1, value: 100, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'PD', min: 0.001, max: 0.1, step: 0.001, value: 0.02, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'LGD', min: 0.1, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Default correlation', min: 0, max: 0.3, step: 0.005, value: 0.02, format: n3 }, upd);
    function upd() {
      const s = l.value * Math.sqrt(p.value * (1 - p.value)), g = (k, c) => 100 * s * Math.sqrt((1 + (k - 1) * c) / k), X = linspace(1, 500, 120), Y = X.map(k => g(k, r.value));
      draw(f.plot, { height: 210, x: { domain: [1, 500], label: 'Number of loans', format: n0 }, y: { domain: [0, 100 * s * 1.05], label: 'Standard deviation (million)', format: n1 }, legend: [{ label: 'with correlation', color: C1 }, { label: 'independent', color: MUTED }], series: [{ type: 'line', data: X.map(k => [k, g(k, 0)]), color: MUTED, width: 2.2 }, { type: 'line', data: X.map((k, i) => [k, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[n.value, g(n.value, r.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Expected loss: <b>${n2(100 * p.value * l.value)} million</b></span><span>Standard deviation: <b>${n2(g(n.value, r.value))} million</b></span><span>Lower limit with infinitely many loans: <b>${n2(100 * s * Math.sqrt(r.value))}</b></span>`;
      explain(f.calc, [
        ['One loan of size L:', T`\sigma = L\cdot LGD\cdot\sqrt{PD(1-PD)} = ${F(100 / n.value, 3)}\cdot ${F(s, 4)} = ${F(100 / n.value * s, 4)}`],
        ['Portfolio:', T`\sigma_P = \sigma\sqrt{n + n(n-1)\rho} = ${F(g(n.value, r.value), 2)}`],
        ['As a share of the portfolio, for large n:', T`LGD\sqrt{\rho\,PD(1-PD)}`],
        ['Even small correlations set a floor that diversification does not go below.', null],
      ]);
    }
    upd();
  }

  function vizVas(root) {
    const f = frame(root, 'The Vasicek model: a common factor', 'Default rate of a large portfolio depending on the state of the economy.');
    const p = slider(f.ctr, { label: 'PD', min: 0.001, max: 0.1, step: 0.001, value: 0.02, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Copula correlation ρ', min: 0.01, max: 0.6, step: 0.01, value: 0.15, format: n2 }, upd);
    const x = slider(f.ctr, { label: 'Confidence', min: 0.9, max: 0.999, step: 0.001, value: 0.999, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'LGD', min: 0.1, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const a = qn(p.value), w = wcdr(p.value, r.value, x.value), g = d => { const z = qn(d); return Math.sqrt((1 - r.value) / r.value) * Math.exp(0.5 * (z * z - ((Math.sqrt(1 - r.value) * z - a) ** 2) / r.value)); }, m = Math.min(1, Math.max(w * 1.15, p.value * 3)), X = linspace(m / 300, m, 150), Y = X.map(g), hi = Math.max(...Y.slice(3)), k = l.value * (w - p.value);
      draw(f.plot, { height: 220, x: { domain: [0, m], label: 'Default rate in the year', format: p0 }, y: { domain: [0, hi * 1.1], label: 'Density', format: n0 }, series: [{ type: 'line', data: X.map((d, i) => [d, Math.min(hi * 1.1, Y[i])]), color: C1, width: 3 }, { type: 'vline', value: p.value, color: MUTED }, { type: 'vline', value: w, color: C2 }] });
      f.out.innerHTML = `<span>Expected default rate: <b>${p2(p.value)}</b></span><span>Worst case at ${p1(x.value)}: <b>${p2(w)}</b></span><span>Capital: <b>${p2(k)}</b> of exposure</span>`;
      explain(f.calc, [
        ['Worst-case default rate:', T`WCDR = N\!\left(\frac{N^{-1}(PD) + \sqrt{\rho}\,N^{-1}(X)}{\sqrt{1-\rho}}\right) = N\!\left(\frac{${F(a, 3)} + ${F(Math.sqrt(r.value), 3)}\cdot ${F(qn(x.value), 3)}}{${F(Math.sqrt(1 - r.value), 3)}}\right) = ${P(w, 2)}`],
        ['Capital = unexpected loss:', T`LGD\cdot(WCDR - PD) = ${F(l.value, 2)}\cdot(${P(w, 2)} - ${P(p.value, 2)}) = ${P(k, 2)}`],
        ['Expected loss is not covered by capital but by the interest margin.', null],
      ]);
    }
    upd();
  }

  function vizCop(root) {
    const f = frame(root, 'Gaussian copula: from default times to normal variables', 'Two companies, 600 scenarios. Default in a year if the variable is below its threshold.');
    const p = slider(f.ctr, { label: 'PD of company 1', min: 0.01, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'PD of company 2', min: 0.01, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Copula correlation', min: 0, max: 0.95, step: 0.05, value: 0.5, format: n2 }, upd);
    const R = rng(3), Z = Array.from({ length: 600 }, () => [normal(R), normal(R)]);
    function upd() {
      const D = Z.map(([a, b]) => [a, r.value * a + Math.sqrt(1 - r.value ** 2) * b]), a = qn(p.value), b = qn(q.value), H = 2000; let J = 0; for (let i = 0; i < H; i++) { const u = qnTab(p.value * (i + 0.5) / H); J += p.value / H * normCdf((b - r.value * u) / Math.sqrt(1 - r.value ** 2)); }
      const c = (J - p.value * q.value) / Math.sqrt(p.value * (1 - p.value) * q.value * (1 - q.value)), both = D.filter(z => z[0] < a && z[1] < b);
      draw(f.plot, { height: 240, x: { domain: [-3.5, 3.5], label: 'Variable of company 1', format: n0 }, y: { domain: [-3.5, 3.5], label: 'Variable of company 2', format: n0 }, series: [{ type: 'points', data: D.filter(z => Math.abs(z[0]) < 3.5 && Math.abs(z[1]) < 3.5), color: MUTED, r: 1.8 }, { type: 'points', data: both.filter(z => z[0] > -3.5 && z[1] > -3.5), color: C2, r: 3.5 }, { type: 'vline', value: a, color: C1 }, { type: 'hline', value: b, color: C1 }] });
      f.out.innerHTML = `<span>Both default: <b>${p2(J)}</b> (independent: ${p2(p.value * q.value)})</span><span>Default correlation: <b>${n3(c)}</b></span><span>In the picture: <b>${n0(both.length)}</b> of 600</span>`;
      explain(f.calc, [
        ['Thresholds:', T`N^{-1}(${F(p.value, 2)}) = ${F(a, 3)},\quad N^{-1}(${F(q.value, 2)}) = ${F(b, 3)}`],
        ['Default correlation:', T`\frac{${F(J, 5)} - ${F(p.value * q.value, 5)}}{\sqrt{${F(p.value, 2)}\cdot ${F(1 - p.value, 2)}\cdot ${F(q.value, 2)}\cdot ${F(1 - q.value, 2)}}} = ${F(c, 3)}`],
        ['It is considerably smaller than the copula correlation: do not confuse the two. Every PD can be mapped to a normal variable in this way, whatever its original distribution.', null],
      ]);
    }
    const TB = linspace(0.00005, 0.30005, 3000).map(qn), qnTab = u => TB[Math.max(0, Math.min(3000, Math.round((u - 0.00005) / 0.3 * 3000)))];
    upd();
  }

  function vizCm(root) {
    const f = frame(root, 'CreditMetrics for one bond', 'Rating BBB today; value of 100 at the end of the year for each possible rating (stylised).');
    const s = slider(f.ctr, { label: 'Factor on downgrade probabilities (stress)', min: 0.5, max: 4, step: 0.1, value: 1, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Confidence', min: 0.9, max: 0.999, step: 0.001, value: 0.99, format: p1 }, upd);
    const B = [['A or better', 0.044, 108.2], ['BBB', 0, 107.1], ['BB', 0.047, 101.6], ['B', 0.009, 97.8], ['CCC', 0.002, 83.0], ['Default', 0.002, 51.1]];
    function upd() {
      const P0 = B.map((b, i) => i === 1 ? 0 : i > 1 ? b[1] * s.value : b[1]); P0[1] = 1 - P0.reduce((a, b) => a + b, 0); const m = P0.reduce((a, q, i) => a + q * B[i][2], 0), sd = Math.sqrt(P0.reduce((a, q, i) => a + q * (B[i][2] - m) ** 2, 0)); let c = 0, v = 0; for (let i = 5; i >= 0; i--) { c += P0[i]; if (c > 1 - x.value + 1e-12) { v = i; break; } }
      f.plot.innerHTML = table(['Rating in a year', 'Probability', 'Value', 'Deviation from the mean'], B.map((b, i) => [b[0], p2(P0[i]), n1(b[2]), s2(b[2] - m)]), [v]);
      f.out.innerHTML = `<span>Mean: <b>${n2(m)}</b></span><span>Standard deviation: <b>${n2(sd)}</b></span><span>VaR ${p1(x.value)}: <b>${n2(m - B[v][2])}</b></span>`;
      explain(f.calc, [
        ['Mean:', T`\sum p_i\,V_i = ${F(m, 2)}`],
        ['VaR = mean − value at the percentile:', T`${F(m, 2)} - ${F(B[v][2], 1)} = ${F(m - B[v][2], 2)}`],
        ['For a portfolio, one draws correlated normal variables with a copula, translates each into a rating, revalues, and repeats this many thousand times. Unlike Vasicek, losses from downgrades count as well.', null],
      ]);
    }
    upd();
  }

  function vizEul(root) {
    const f = frame(root, 'Euler: who contributes how much?', 'Three loans with given standard deviations of loss; the risk of the whole is divided without remainder.');
    const a = slider(f.ctr, { label: 'σ of loan 1', min: 0.5, max: 5, step: 0.1, value: 1.1, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'σ of loan 2', min: 0.5, max: 5, step: 0.1, value: 0.9, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'σ of loan 3', min: 0.5, max: 5, step: 0.1, value: 0.9, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of 2 and 3', min: -0.4, max: 1, step: 0.05, value: 0.7, format: n2 }, upd);
    function upd() {
      const s = [a.value, b.value, c.value], C = [[1, 0, 0], [0, 1, r.value], [0, r.value, 1]], V = s.map((x, i) => s.reduce((m, y, j) => m + C[i][j] * x * y, 0)), sp = Math.sqrt(V[0] + V[1] + V[2]), q = V.map(v => v / sp);
      f.plot.innerHTML = bars(q.map((x, i) => ({ label: `Loan ${i + 1}: contribution`, w: Math.max(0, x / sp * 100), color: [C1, C2, C4][i], text: `${n3(x)} (${p0(x / sp)})` })));
      f.out.innerHTML = `<span>σ of the portfolio: <b>${n3(sp)}</b></span><span>Sum of single σ: <b>${n2(s[0] + s[1] + s[2])}</b></span>`;
      explain(f.calc, [
        ['Portfolio:', T`\sigma_P = \sqrt{${F(s[0], 1)}^2 + ${F(s[1], 1)}^2 + ${F(s[2], 1)}^2 + 2\cdot ${FP(r.value, 2)}\cdot ${F(s[1], 1)}\cdot ${F(s[2], 1)}} = ${F(sp, 3)}`],
        ['Contribution of loan 1:', T`Q_1 = x_1\frac{\partial\sigma_P}{\partial x_1} = \frac{${F(s[0], 1)}^2}{${F(sp, 3)}} = ${F(q[0], 3)}`],
        ['In practice: enlarge loan i by 1%, look at the change in risk, and divide by 0.01. The sum of the contributions always gives the total, provided that the risk measure is homogeneous.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1vrm/credit', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 6',
    title: 'Measuring Credit Risk',
    lead: 'A bank with ten thousand loans knows fairly exactly how many will fail in a normal year. Capital is needed for the other years, when all sectors suffer at once. The whole art of credit risk measurement therefore lies in one question: how strongly do defaults hang together?',
    tex: T`WCDR = N\!\left(\frac{N^{-1}(\htmlClass{c-beta}{PD}) + \sqrt{\htmlClass{c-prem}{\rho}}\;N^{-1}(X)}{\sqrt{1-\htmlClass{c-prem}{\rho}}}\right)`,
    legend: [['c-beta', 'default probability in an average year'], ['c-prem', 'dependence on the common factor']],
    story: [
      ['cd-el', '<rect x="14" y="30" width="24" height="26" fill="currentColor"/><rect x="44" y="24" width="24" height="32" fill="currentColor"/><rect x="74" y="8" width="24" height="48" fill="var(--hero-accent)"/>', 'Expected loss', 'Mean and fluctuation'],
      ['cd-vas', '<circle cx="60" cy="14" r="9" fill="var(--hero-accent)"/><path d="M54 22 L20 46 M58 24 L46 46 M62 24 L74 46 M66 22 L100 46" stroke="currentColor" stroke-width="4"/><circle cx="18" cy="50" r="7" fill="currentColor"/><circle cx="45" cy="50" r="7" fill="currentColor"/><circle cx="75" cy="50" r="7" fill="currentColor"/><circle cx="102" cy="50" r="7" fill="currentColor"/>', 'Vasicek model', 'One factor for all'],
      ['cd-cm', '<path d="M12 32 H40 M40 32 L72 12 H106 M40 32 H106 M40 32 L72 52 H106" stroke="currentColor" stroke-width="5" fill="none"/><circle cx="106" cy="52" r="7" fill="var(--hero-accent)"/>', 'CreditMetrics', 'Downgrades count too'],
      ['cd-eul', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 32 V8 M60 32 L82 42 M60 32 L38 42" stroke="currentColor" stroke-width="4"/><path d="M60 32 V8 A24 24 0 0 1 82 42 Z" fill="var(--hero-accent)"/>', 'Euler allocation', 'Dividing without remainder'],
    ],
    secs: [
      ['cd-theory', '0. Theory', 'Average years and bad years', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Expected loss</b><p>Average; a cost item, covered by the margin.</p></div>
<div><b>Unexpected loss</b><p>Loss beyond it up to a high percentile; covered by capital.</p></div>
<div><b>Regulatory capital</b><p>Minimum required by supervisors.</p></div>
<div><b>Economic capital</b><p>The bank’s own estimate of what it needs.</p></div>
<div><b>Default correlation</b><p>Correlation of two yes/no variables.</p></div>
<div><b>Copula</b><p>Links single distributions to a common one.</p></div>
<div><b>WCDR</b><p>Default rate not exceeded with probability X.</p></div>
<div><b>Economic factor F</b><p>Common influence on all borrowers.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Oldřich Vašíček, who had left Prague in 1968, developed the one-factor model at KMV in 1987; it became the basis of the internal ratings approach of Basel II in 2004. David Li used the Gaussian copula in 2000 for the default times of companies, and the market priced billions of CDOs with it. In 2009 the magazine Wired called it “the formula that killed Wall Street”. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: common factor</h3>
<p>Every borrower depends partly on the general situation F and partly on itself. If F is known, all defaults are independent, and in a large portfolio the default rate is then practically certain. Risk consists only of F.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Portfolio large and evenly spread.</b> With a few large loans there is additional concentration risk.</p>
<p><b>2. Normal dependence.</b> A Gaussian copula produces too few simultaneous extreme events.</p>
<p><b>3. LGD is fixed.</b> In reality it rises in years with many defaults.</p>
<p><b>4. A horizon of one year.</b> Market losses before default are missing in the Vasicek model.</p>
</div>`],
      ['cd-el', '1. Expected loss', 'Mean and fluctuation', T`
<table class="t"><thead><tr><th></th><th>Regulatory capital</th><th>Economic capital</th></tr></thead><tbody>
<tr><td>Who determines it</td><td>Basel Committee, national supervisors</td><td>the bank</td></tr>
<tr><td>Purpose</td><td>minimum protection of the system</td><td>steering, pricing, risk-adjusted return</td></tr>
<tr><td>Confidence</td><td>99.9%, one year for credit risk</td><td>according to the desired rating: AA corresponds to about 99.98%</td></tr>
<tr><td>Diversification between risks</td><td>hardly recognised</td><td>considered</td></tr>
</tbody></table>
<div class="fgrid"><div class="fcard"><span class="flabel">Expected loss</span>$$EL = \sum_i L_i\,PD_i\,LGD_i$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Single loan</span>$$\sigma_i = L_i\,LGD_i\sqrt{PD_i(1-PD_i)}$$</div><div class="fcard"><span class="flabel">Portfolio</span>$$\sigma_P^2 = \sum_i\sum_j \rho_{ij}\sigma_i\sigma_j$$</div></div>
<viz vizSd>
<p>Default rates of US companies rated by the agencies lay between about 0.1% and 5% in the years since 1970: independent defaults would never bring about such fluctuations.</p>`],
      ['cd-vas', '2. Vasicek model', 'One factor for all', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Variable of borrower i</span>$$U_i = \sqrt{\rho}\,F + \sqrt{1-\rho}\,Z_i$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Default rate for a given F</span>$$N\!\left(\frac{N^{-1}(PD) - \sqrt{\rho}\,F}{\sqrt{1-\rho}}\right)$$</div></div>
<viz vizCop>
<viz vizVas>
<p>Basel’s internal ratings formula uses X = 99.9% and prescribes the correlation depending on PD: for companies between 12% and 24%, falling with rising PD; for mortgages 15%. Extensions multiply by a maturity factor.</p>`],
      ['cd-cm', '3. CreditMetrics', 'Downgrades count too', T`
<viz vizCm>
<h3>Why derivatives are more difficult</h3>
<p>With a loan the exposure is known. With a derivative it changes daily and may be negative; it depends on future prices, netting and collateral, and may even be related to the partner’s creditworthiness (wrong-way risk). More: <a href="#/frm2cr/exposure">Credit exposure</a>.</p>`],
      ['cd-eul', '4. Euler allocation', 'Dividing without remainder', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Euler’s theorem, homogeneous F</span>$$F = \sum_i x_i\frac{\partial F}{\partial x_i}$$</div><div class="fcard"><span class="flabel">Contribution</span>$$Q_i = x_i\frac{\partial F}{\partial x_i} \approx \frac{\Delta F_i}{\Delta x_i/x_i}$$</div></div>
<viz vizEul>
<table class="t"><thead><tr><th>Difficulty in quantifying credit risk</th><th></th></tr></thead><tbody>
<tr><td>PD</td><td>rare events; through the cycle or point in time?</td></tr>
<tr><td>LGD, EAD</td><td>few data, dependent on the economy, credit lines are drawn just before default</td></tr>
<tr><td>Correlation</td><td>practically impossible to measure exactly, but decisive</td></tr>
<tr><td>Validation</td><td>99.9% means once in 1,000 years: cannot be tested</td></tr>
</tbody></table>`],
      ['cd-prac', 'In practice', 'Calculating capital for a loan portfolio', T`
<ol class="steps">
<li><b>Segment</b><span class="who">credit risk</span><p>Companies, small businesses, mortgages, cards.</p></li>
<li><b>Assign PD, LGD, EAD</b><span class="who">credit risk</span><p>From internal ratings, through the cycle for capital.</p></li>
<li><b>Set correlation</b><span class="who">quant</span><p>Regulator’s formula and an estimate from own default rates.</p></li>
<li><b>Calculate EL</b><span class="who">finance</span><p>Provision; check with margins.</p></li>
<li><b>Calculate WCDR and capital</b><span class="who">quant</span><p>99.9% regulatory, 99.95% economic.</p></li>
<li><b>Treat large loans separately</b><span class="who">credit risk</span><p>Simulation instead of formula: concentration.</p></li>
<li><b>Allocate</b><span class="who">finance</span><p>Euler contributions per business unit; basis for risk-adjusted return.</p></li>
<li><b>Stress</b><span class="who">risk manager</span><p>PD × 2.5, LGD + 10 points.</p></li>
</ol>`],
    ],
    viz: { vizSd, vizCop, vizVas, vizCm, vizEul },
    qa: [
      ['Distinguish economic from regulatory capital and explain how economic capital is derived.', 'Regulatory capital is the legal minimum according to uniform rules. Economic capital is the bank’s own estimate of the equity needed to survive a year with a desired probability, for instance 99.98% for an AA rating. It is the difference between the loss at this percentile and the expected loss, calculated for each type of risk and then combined, taking diversification into account.', ['minimum rule', 'own estimate, target rating', 'percentile minus EL']],
      ['Explain the Vasicek model and how capital follows from it.', 'Each borrower’s creditworthiness is a normal variable made up of a common factor and an individual part, with weights √ρ and √(1 − ρ). Default occurs below a threshold that corresponds to the PD. For a given factor defaults are independent; in a large portfolio the default rate is therefore a function of the factor. Its bad percentile gives WCDR, and capital is EAD · LGD · (WCDR − PD).', ['common factor', 'threshold', 'WCDR − PD']],
      ['Describe CreditMetrics and the difference from the Vasicek approach.', 'For each loan the probabilities of all ratings in a year are taken from a transition matrix, and its value for each of these is calculated with the corresponding spreads. In a Monte Carlo simulation, correlated normal variables determine the new ratings of all borrowers; the resulting distribution of portfolio values gives capital. Unlike Vasicek, losses from downgrades are included and unequal portfolios can be handled.', ['transition matrix', 'revaluation, simulation', 'downgrades included']],
      ['How does Euler’s theorem help to allocate risk?', 'If a risk measure is homogeneous, i.e. doubles with the portfolio, it equals the sum of position sizes times partial derivatives. Each term can be regarded as the contribution of that position; they add up exactly to the total. Contributions are practically obtained by slightly increasing a position. They show which loans cause risk and are used for pricing and performance measurement.', ['homogeneous', 'x·∂F/∂x', 'adds up']],
      ['Why is credit risk capital harder to calculate for derivatives than for loans?', 'With a loan one knows roughly the amount outstanding at default. The value of a derivative fluctuates with the market and can be positive or negative, so the exposure is uncertain. In addition, netting, collateral and possible dependence between exposure and the partner’s default must be modelled. That requires joint simulation of market and credit risk.', ['uncertain exposure', 'netting, collateral', 'wrong-way risk']],
    ],
    probs: [
      ['Portfolio (4 points)', '100 loans of 1 million each, PD 2%, LGD 60%, default correlation 0.02. Expected loss, σ of a loan, σ of the portfolio? What if independent?', [
        ['EL', T`$$1.2\ \text{million}$$`],
        ['Single', T`$$0.6\sqrt{0.02\cdot 0.98} = 0.0840$$`],
        ['Portfolio', T`$$0.0840\sqrt{100 + 9900\cdot 0.02} = 1.450$$`],
        ['Independent', T`$$0.840$$`]]],
      ['Vasicek (4 points)', 'PD 2%, ρ = 0.15, LGD 60%, X = 99.9%, EAD 500 million. WCDR and capital?', [
        ['Inverse values', T`$$N^{-1}(0.02) = -2.054;\quad N^{-1}(0.999) = 3.090$$`],
        ['WCDR', T`$$N\!\left(\frac{-2.054 + 0.3873\cdot 3.090}{0.9220}\right) = N(-0.930) = 17.6\%$$`],
        ['Capital', T`$$500\cdot 0.6\cdot(0.176 - 0.02) = 46.9\ \text{million}$$`]]],
      ['Euler (4 points)', 'Three loans with σ = 1.1, 0.9, 0.9; loan 1 independent, correlation of 2 and 3 is 0.7. σ of the portfolio and contributions?', [
        ['Portfolio', T`$$\sqrt{1.21 + 0.81 + 0.81 + 2\cdot 0.7\cdot 0.81} = 1.991$$`],
        ['Loan 1', T`$$1.21/1.991 = 0.608$$`],
        ['Loans 2, 3', T`$$(0.81 + 0.567)/1.991 = 0.692\ \text{each}$$`],
        ['Check', T`$$0.608 + 2\cdot 0.692 = 1.991$$`]]],
      ['Joint default (3 points)', 'PD 10% and 15%; both default with 4.1%. Default correlation?', [
        ['Correlation', T`$$\frac{0.041 - 0.015}{\sqrt{0.09\cdot 0.1275}} = 0.243$$`]]],
      ['Economic capital (2 points)', 'Loss at 99.95%: 210 million; expected loss 35 million. Economic capital? Who bears the 35 million?', [
        ['Capital', T`$$175\ \text{million}$$`],
        ['EL', 'Customers, via the interest margin.']]],
    ],
    mcq: [
      ['Credit risk capital covers:', ['the unexpected loss', 'the expected loss', 'all conceivable losses', 'operational losses only'], 0, 'The expected loss is a normal cost of the business and is included in the interest rate.'],
      ['When correlation ρ in the Vasicek model rises, the expected loss:', ['stays the same while WCDR rises', 'rises while WCDR stays the same', 'falls', 'becomes zero'], 0, 'Correlation shifts defaults into common bad years but does not change their average number.'],
      ['With many equal loans and default correlation 0, the standard deviation of the loss as a share of the portfolio:', ['approaches zero', 'approaches LGD', 'stays constant', 'rises'], 0, 'Independent defaults diversify completely. Any positive correlation sets a floor.'],
      ['The factor F in the Vasicek model stands for:', ['the common state of the economy', 'the size of the loan', 'the recovery rate', 'the individual luck of a company'], 0, 'Individual influences are contained in Z and cancel out in a large portfolio.'],
      ['PD 1%, WCDR 14%, LGD 45%, EAD 200 million. Capital:', ['11.7 million', '12.6 million', '26 million', '0.9 million'], 0, '200 · 0.45 · (0.14 − 0.01). The 12.6 forgets to subtract the expected loss.'],
      ['Which model takes losses from downgrades into account?', ['CreditMetrics', 'Vasicek (basic form)', 'binomial default model', 'none'], 0, 'It revalues each loan for every possible rating at the end of the year.'],
      ['Euler contributions of a homogeneous risk measure:', ['add up to the total risk', 'add up to zero', 'add up to more than the total', 'are all equal'], 0, 'This is precisely the content of the theorem. Stand-alone risks, by contrast, usually add up to more.'],
      ['A single loan of 5 million, PD 4%, LGD 50%. Standard deviation of loss:', ['0.49 million', '0.10 million', '0.98 million', '2.5 million'], 0, '5 · 0.5 · √(0.04 · 0.96) = 2.5 · 0.196.'],
      ['The Gaussian copula is criticised mainly because it:', ['underestimates simultaneous extreme defaults', 'does not allow correlations', 'can only be used for one borrower', 'requires normally distributed losses'], 0, 'With a normal dependence extreme events become practically independent. The crisis of 2007–2009 showed the opposite.'],
      ['The confidence level of economic capital is typically chosen:', ['to match the desired credit rating', 'at 50%', 'by the customer', 'at 100%'], 0, 'If AA banks default with 0.02% a year, one needs capital for 99.98% of cases.'],
      ['Default correlation compared with the copula (asset) correlation is usually:', ['smaller', 'larger', 'identical', 'negative'], 0, 'Even with strongly related asset values, both falling below their low thresholds is rare.'],
      ['Concentration risk is a problem for the Vasicek formula because it assumes:', ['a large, finely divided portfolio', 'a single borrower', 'zero correlation', 'known defaults'], 0, 'If one loan makes up 10% of the portfolio, its individual fate remains important. Then one has to simulate.'],
    ],
    sum: {
      formulas: [['loan', T`$\sigma=L\,LGD\sqrt{PD(1-PD)}$`, ''], ['portfolio', T`$\sigma\sqrt{n+n(n-1)\rho}$`, 'n equal loans'], ['capital', T`$EAD\cdot LGD\cdot(WCDR-PD)$`, ''], ['Euler', T`$Q_i=x_i\,\partial F/\partial x_i$`, 'sums to F']],
      mistakes: [['Capital covers EL.', 'Only the unexpected loss.'], ['Default correlation = ρ of the copula.', 'Clearly smaller.'], ['More loans remove all risk.', 'Not the common factor.'], ['Allocation by stand-alone σ.', 'Use Euler contributions.']],
      terms: [['WCDR', 'worst-case default rate'], ['wrong-way risk', 'exposure rises when the partner weakens'], ['threshold', 'N⁻¹(PD)'], ['factor model', 'common plus individual part'], ['concentration', 'large single exposures']],
      goals: [['Economic vs regulatory capital, mean and σ', '<a href="#cd-el">Part 1</a>, T1, P1, P5'], ['Copula, Vasicek, dependence', '<a href="#cd-vas">Part 2</a>, T2, P2, P4'], ['CreditMetrics, derivatives', '<a href="#cd-cm">Part 3</a>, T3, T5'], ['Euler, challenges', '<a href="#cd-eul">Part 4</a>, T4, P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/country">Country Risk</a>. Next: <a href="#/frm1vrm/operational">Operational Risk</a>.',
    },
    defs: { PD: ['Probability of default', ''], LGD: ['Loss given default', ''], EAD: ['Exposure at default', ''], EL: ['Expected loss', ''], WCDR: ['Worst-case default rate', ''], rho: ['Correlation', 'In the Vasicek model: of the underlying normal variables.'], X: ['Confidence level', ''], F: ['Common factor (Vasicek) or risk measure (Euler)', ''], N: ['Standard normal distribution function', ''], s: ['Standard deviation of the loss', ''], L: ['Loan amount', ''], U: ['Variable of borrower i', ''], Z: ['Individual part', ''], Q: ['Risk contribution', ''], x: ['Size of position i', ''] },
    symbols: [['PD', 'PD'], ['LGD', 'LGD'], ['EL', 'EL'], ['WCDR', 'WCDR'], [T`\rho`, 'rho'], ['F', 'F'], ['N', 'N'], [T`\sigma_P`, 's'], [T`\sigma_i`, 's'], ['L_i', 'L'], ['U_i', 'U'], ['Z_i', 'Z'], ['Q_i', 'Q'], ['x_i', 'x']],
    terms: [['CDO', 'Collateralised debt obligation: securitised pool with tranches.'], ['Basel II', 'International capital rules for banks of 2004.'], ['margin', 'Difference between lending rate and cost of funds.']],
  });
})();
