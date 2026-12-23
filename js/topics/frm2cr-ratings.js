/* FRM Part II · Credit Risk · Rating Assignment Methodologies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf;
  function vizMig(root) {
    const f = frame(root, 'Migration matrix and cumulative default', 'Simplified matrix with four grades (own numbers). Markov property: only today’s grade counts.');
    const G = ['A', 'BBB', 'BB', 'Default'], M = [[0.92, 0.07, 0.0095, 0.0005], [0.05, 0.88, 0.066, 0.004], [0.005, 0.075, 0.89, 0.03], [0, 0, 0, 1]];
    let g = 1; G.slice(0, 3).forEach((n, i) => button(f, 'Start: ' + n, () => { g = i; upd(); }));
    const y = slider(f.ctr, { label: 'Years', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      let v = [0, 0, 0, 0]; v[g] = 1; const C = [0]; for (let k = 0; k < 10; k++) { v = v.map((_, j) => v.reduce((s, x, i) => s + x * M[i][j], 0)); C.push(v[3]); } const k = y.value, cum = C[k], mar = C[k] - C[k - 1], fw = mar / (1 - C[k - 1]), ann = 1 - (1 - cum) ** (1 / k), an2 = -Math.log(1 - cum) / k, X = linspace(1, 10, 9);
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      f.plot.querySelector('.a').innerHTML = table(['From \\ to', ...G], M.slice(0, 3).map((r, i) => [G[i], ...r.map(p2)]), [g]);
      draw(f.plot.querySelector('.b'), { height: 170, x: { domain: [0, 10], label: 'Years', format: n0 }, y: { domain: [0, C[10] * 1.1], label: 'Cumulative default rate', format: p1 }, series: [{ type: 'line', data: C.map((c, i) => [i, c]), color: C1, width: 3 }, { type: 'points', data: [[k, cum]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Cumulative ${k} years: <b>${p2(cum)}</b></span><span>Marginal in year ${k}: <b>${p2(mar)}</b></span><span>Forward (given survival): <b>${p2(fw)}</b></span><span>Annualised: <b>${p2(ann)}</b> (continuous ${p2(an2)})</span>`;
      explain(f.calc, [
        ['Marginal: difference of cumulative rates; forward: divided by the survivors:', T`PD_{fwd} = \frac{${F(C[k], 5)} - ${F(C[k - 1], 5)}}{1 - ${F(C[k - 1], 5)}} = ${F(fw, 5)}`],
        ['Annualised:', T`ADR = 1 - (1 - ${F(cum, 5)})^{1/${k}} = ${F(ann, 5)}`],
        [g < 2 ? 'Good grades: the annual rate rises over time, since they can only get worse.' : 'Weak grade: the forward rate hardly rises or falls; whoever survives has often improved.', null],
      ]);
    }
    upd();
  }

  function vizLda(root) {
    const f = frame(root, 'Discriminant analysis with two ratios', 'Healthy (blue) and later defaulted companies (red).');
    let sd = 2; button(f, 'New sample', () => { sd++; upd(); });
    const d = slider(f.ctr, { label: 'Difference between groups', min: 0.2, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Cut-off for Z', min: -3, max: 3, step: 0.1, value: 0, format: s1 }, upd);
    function upd() {
      const R = rng(sd * 5), mk = (m, n) => Array.from({ length: n }, () => { const a = normal(R), b = 0.3 * a + 0.954 * normal(R); return [m[0] + a, m[1] + b]; }), H = mk([d.value, 0.7 * d.value], 160), D = mk([-d.value, -0.7 * d.value], 160), mh = [mean(H.map(x => x[0])), mean(H.map(x => x[1]))], md = [mean(D.map(x => x[0])), mean(D.map(x => x[1]))], S = [[0, 0], [0, 0]]; [[H, mh], [D, md]].forEach(([G, m]) => G.forEach(x => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) S[i][j] += (x[i] - m[i]) * (x[j] - m[j]) / 318; })); const det = S[0][0] * S[1][1] - S[0][1] ** 2, dm = [mh[0] - md[0], mh[1] - md[1]], w = [(S[1][1] * dm[0] - S[0][1] * dm[1]) / det, (S[0][0] * dm[1] - S[0][1] * dm[0]) / det], mid = (w[0] * (mh[0] + md[0]) + w[1] * (mh[1] + md[1])) / 2, Z = x => w[0] * x[0] + w[1] * x[1] - mid, t1 = D.filter(x => Z(x) > c.value).length / 160, t2 = H.filter(x => Z(x) <= c.value).length / 160, ln = x => (c.value + mid - w[0] * x) / w[1];
      const line = linspace(-5, 5, 100).map(x => [x, ln(x)]).filter(p => Math.abs(p[1]) <= 4.5), inn = p => Math.abs(p[0]) < 5 && Math.abs(p[1]) < 4.5;
      draw(f.plot, { height: 240, x: { domain: [-5, 5], label: 'Profitability (standardised)', format: n0 }, y: { domain: [-4.5, 4.5], label: 'Equity ratio (standardised)', format: n0 }, series: [{ type: 'points', data: H.filter(inn), color: C1, r: 2.6 }, { type: 'points', data: D.filter(inn), color: C2, r: 2.6 }, ...(line.length > 1 ? [{ type: 'line', data: line, color: MUTED, width: 3 }] : [])] });
      f.out.innerHTML = `<span>Defaulters accepted (type I): <b>${p0(t1)}</b></span><span>Healthy rejected (type II): <b>${p0(t2)}</b></span>`;
      explain(f.calc, [
        ['The weights are chosen so that the groups lie as far apart as possible in relation to their dispersion:', T`Z = ${F(w[0], 2)}\,x_1 + ${F(w[1], 2)}\,x_2 - ${FP(mid, 2)}`],
        ['A stricter cut-off (to the right) lowers one error and raises the other. Since a default costs far more than a lost customer, the optimum is usually above zero.', null],
      ]);
    }
    upd();
  }

  function vizAlt(root) {
    const f = frame(root, 'Altman’s Z-score (1968)', 'For listed industrial companies in the US.');
    const S = [['Working capital / assets', -0.3, 0.6, 0.12], ['Retained earnings / assets', -0.5, 0.8, 0.18], ['EBIT / assets', -0.2, 0.35, 0.07], ['Market value of equity / debt', 0, 5, 1.1], ['Sales / assets', 0, 3, 1.1]].map(([l, a, b, v]) => slider(f.ctr, { label: l, min: a, max: b, step: 0.01, value: v, format: x => (x < 0 ? '−' : '') + n2(Math.abs(x)) }, upd));
    function upd() {
      const w = [1.2, 1.4, 3.3, 0.6, 0.999], v = S.map((s, i) => s.value * w[i]), Z = v.reduce((a, b) => a + b, 0), L = ['Liquidity', 'Accumulated profits', 'Earning power', 'Leverage at market value', 'Turnover'], m = Math.max(...v.map(Math.abs), 0.1);
      f.plot.innerHTML = bars(L.map((l, i) => ({ label: l, off: v[i] < 0 ? 50 + 50 * v[i] / m : 50, w: 50 * Math.abs(v[i]) / m, color: v[i] < 0 ? C2 : C1, text: s2(v[i]) })));
      f.out.innerHTML = `<span>Z = <b>${(Z < 0 ? '−' : '') + n2(Math.abs(Z))}</b></span><span>${Z > 2.99 ? 'Safe zone (above 2.99)' : Z < 1.81 ? '<b>Distress zone (below 1.81)</b>' : 'Grey zone (1.81 to 2.99)'}</span>`;
      explain(f.calc, [
        ['Formula:', T`Z = 1.2x_1 + 1.4x_2 + 3.3x_3 + 0.6x_4 + 0.999x_5 = ${F(Z, 2)}`],
        ['Earning power has the greatest weight. The score classifies; a default probability has to be derived in a further step (calibration).', null],
      ]);
    }
    upd();
  }

  function vizLog(root) {
    const f = frame(root, 'Logistic regression', 'The result is a probability directly.');
    const a = slider(f.ctr, { label: 'Debt / assets', min: 0, max: 1, step: 0.01, value: 0.6, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Return on assets', min: -0.2, max: 0.3, step: 0.01, value: 0.05, format: h0 }, upd);
    const c = slider(f.ctr, { label: 'Constant (calibration)', min: -9, max: -3, step: 0.1, value: -6, format: x => '−' + n1(-x) }, upd);
    function upd() {
      const L = x => c.value + 5 * x - 12 * b.value, P0 = z => 1 / (1 + Math.exp(-z)), z = L(a.value), X = linspace(0, 1, 60);
      draw(f.plot, { height: 180, x: { domain: [0, 1], label: 'Debt / assets', format: p0 }, y: { domain: [0, Math.max(0.05, P0(L(1)) * 1.1)], label: 'PD', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, P0(L(x))]), color: C1, width: 3 }, { type: 'points', data: [[a.value, P0(z)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>PD = <b>${p2(P0(z))}</b></span><span>Odds: <b>${n4(P0(z) / (1 - P0(z)))}</b></span>`;
      explain(f.calc, [
        ['Logarithm of the odds is linear (own coefficients):', T`\ln\frac{PD}{1-PD} = ${F(c.value, 1)} + 5\cdot ${F(a.value, 2)} - 12\cdot ${FP(b.value, 2)} = ${F(z, 2)}`],
        ['Solved for the probability:', T`PD = \frac{1}{1 + e^{-(${F(z, 2)})}} = ${P(P0(z), 2)}`],
        ['Ten percentage points more debt multiply the odds by', T`e^{0.5} = 1.65`],
      ]);
    }
    upd();
  }

  function vizMer(root) {
    const f = frame(root, 'Merton model: distance to default', 'Default if assets at the horizon are below debt.');
    const V = slider(f.ctr, { label: 'Value of assets', min: 60, max: 300, step: 5, value: 140, format: n0 }, upd);
    const D = slider(f.ctr, { label: 'Debt', min: 20, max: 200, step: 5, value: 100, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of assets', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Expected growth of assets', min: -0.05, max: 0.2, step: 0.01, value: 0.05, format: h0 }, upd);
    const T0 = slider(f.ctr, { label: 'Horizon in years', min: 1, max: 10, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const t = T0.value, d = (Math.log(V.value / D.value) + (m.value - s.value ** 2 / 2) * t) / s.value / Math.sqrt(t), p = N(-d), X = linspace(0, t, 40), md = x => V.value * Math.exp((m.value - s.value ** 2 / 2) * x), hi = md(t) * Math.exp(1.65 * s.value * Math.sqrt(t)), lo = md(t) * Math.exp(-1.65 * s.value * Math.sqrt(t));
      draw(f.plot, { height: 210, x: { domain: [0, t], label: 'Years', format: n1 }, y: { domain: [Math.min(lo, D.value) * 0.8, Math.max(hi, D.value) * 1.05], label: 'Value', format: n0 }, series: [band(X, x => md(x) * Math.exp(-1.65 * s.value * Math.sqrt(x)), x => md(x) * Math.exp(1.65 * s.value * Math.sqrt(x)), C1), { type: 'line', data: X.map(x => [x, md(x)]), color: C1, width: 3 }, { type: 'hline', value: D.value, color: C2 }].flat() });
      f.out.innerHTML = `<span>Distance to default: <b>${(d < 0 ? '−' : '') + n2(Math.abs(d))}</b> standard deviations</span><span>PD (normal distribution): <b>${p2(p)}</b></span>`;
      explain(f.calc, [
        ['Distance to default:', T`DtD = \frac{\ln(${F(V.value, 0)}/${F(D.value, 0)}) + (${F(m.value, 2)} - ${F(s.value, 2)}^2/2)\cdot ${F(t, 0)}}{${F(s.value, 2)}\sqrt{${F(t, 0)}}} = ${F(d, 2)}`],
        ['Default probability:', T`N(-DtD) = ${P(p, 2)}`],
        ['With the risk-free rate instead of actual growth one gets the risk-neutral probability. In practice, DtD is assigned to observed default frequencies, since the normal distribution gives values that are too small for good companies.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/ratings', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 4',
    title: 'Rating Assignment Methodologies',
    lead: 'What does BBB mean? Not “safe” or “unsafe”, but a place in an order and, with statistics, a probability. This chapter shows how ratings are made: by experts, by statistical separation of good and bad companies, by economic theory of default, and finally by machines that find patterns without explaining them.',
    tex: T`DtD = \frac{\ln\frac{V_A}{D} + \left(\mu - \frac{\sigma_A^2}{2}\right)T}{\htmlClass{c-prem}{\sigma_A}\sqrt T},\qquad \htmlClass{c-beta}{PD} = N(-DtD)`,
    legend: [['c-beta', 'default probability'], ['c-prem', 'business risk']],
    story: [
      ['rm-mig', '<rect x="20" y="8" width="80" height="48" fill="none" stroke="currentColor" stroke-width="4"/><path d="M40 8 V56 M60 8 V56 M80 8 V56 M20 20 H100 M20 32 H100 M20 44 H100" stroke="currentColor" stroke-width="2"/><path d="M20 8 H40 V20 H60 V32 H80 V44 H100 V56 H80 V44 H60 V32 H40 V20 H20 Z" fill="var(--hero-accent)"/>', 'Migration', 'Ratings change'],
      ['rm-exp', '<circle cx="32" cy="22" r="10" fill="currentColor"/><path d="M16 56 C16 36 48 36 48 56 Z" fill="currentColor"/><path d="M66 52 V34 M82 52 V20 M98 52 V10" stroke="var(--hero-accent)" stroke-width="9"/>', 'Experts and statistics', 'Two schools'],
      ['rm-lda', '<circle cx="28" cy="44" r="4" fill="currentColor"/><circle cx="40" cy="50" r="4" fill="currentColor"/><circle cx="36" cy="32" r="4" fill="currentColor"/><circle cx="82" cy="16" r="4" fill="var(--hero-accent)"/><circle cx="94" cy="26" r="4" fill="var(--hero-accent)"/><circle cx="76" cy="30" r="4" fill="var(--hero-accent)"/><path d="M40 8 L78 58" stroke="currentColor" stroke-width="4"/>', 'Discriminant analysis', 'A line between two groups'],
      ['rm-mer', '<path d="M10 24 L26 16 L42 28 L58 18 L74 32 L90 38 L108 50" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 44 H110" stroke="var(--hero-accent)" stroke-width="5"/>', 'Merton model', 'When assets fall below debt'],
    ],
    secs: [
      ['rm-theory', '0. Theory', 'What makes a good rating?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Rating system</b><p>Rules and processes that assign a grade and a PD to a borrower.</p></div>
<div><b>Borrower and issue rating</b><p>PD of the debtor; or additionally the expected recovery of a certain bond.</p></div>
<div><b>Migration matrix</b><p>Probabilities of moving from one grade to another.</p></div>
<div><b>Heuristic</b><p>Based on experience and rules of thumb.</p></div>
<div><b>Structural approach</b><p>Default is explained by assets and debt.</p></div>
<div><b>Reduced-form approach</b><p>Default falls from the sky; only its frequency is modelled.</p></div>
<div><b>Calibration</b><p>Assigning default probabilities to a score.</p></div>
<div><b>Type I, type II error</b><p>Bad borrower accepted; good one rejected.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>William Beaver examined single ratios of failed companies in 1966; two years later Edward Altman combined five of them into the Z-score. Robert Merton in 1974 regarded a loan as an option. The company KMV made a product of it in the 1990s that estimated a daily default probability for 30,000 companies from share prices. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three demands</h3>
<ol><li><b>Objectivity and homogeneity:</b> the same borrower receives the same grade from every analyst.</li><li><b>Specificity:</b> the rating measures default risk and nothing else.</li><li><b>Measurability and verifiability:</b> it corresponds to a probability that can be tested afterwards.</li></ol>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The past population resembles the future one.</b> A model from industrial firms does not fit banks or start-ups.</p>
<p><b>2. Migration has no memory</b> (Markov). In fact a downgrade is more likely after a downgrade.</p>
<p><b>3. Assets are lognormally distributed</b> (Merton) and cannot jump: short-term defaults are practically impossible.</p>
</div>`],
      ['rm-mig', '1. Migration', 'Ratings change', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Cumulative and forward</span>$$1 - PD^{cum}_t = \prod_{i=1}^{t}\left(1 - PD^{fwd}_i\right)$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Annualised default rate</span>$$ADR_t = 1 - \sqrt[t]{1 - PD^{cum}_t}\qquad\text{or}\qquad -\frac{\ln(1 - PD^{cum}_t)}{t}$$</div></div>
<viz vizMig>`],
      ['rm-exp', '2. Experts and statistics', 'Two schools', T`
<table class="t"><thead><tr><th>Expert scheme</th><th>Content</th></tr></thead><tbody>
<tr><td>Four or five Cs</td><td>character, capital, capacity (coverage), collateral, cycle or conditions</td></tr>
<tr><td>LAPS</td><td>liquidity, activity, profitability, structure</td></tr>
<tr><td>CAMELS</td><td>for banks: capital, assets, management, earnings, liquidity, sensitivity</td></tr>
<tr><td>Porter</td><td>competitive forces in the industry</td></tr>
</tbody></table>
<h3>How do agencies proceed?</h3>
<p>Business risk (country, industry, competitive position) and financial risk (cash flow, leverage, liquidity, policy) are assessed separately and combined; a committee votes. The issue rating differs from the issuer rating according to rank and security.</p>
<table class="t"><thead><tr><th></th><th>Agencies</th><th>Internal expert-based</th><th>Statistical models</th></tr></thead><tbody>
<tr><td>Objectivity</td><td>good (committee, method)</td><td>limited</td><td>very good</td></tr>
<tr><td>Specificity</td><td>good</td><td>limited: mixes PD, LGD, business interests</td><td>very good</td></tr>
<tr><td>Verifiability</td><td>good (long statistics)</td><td>weak</td><td>very good</td></tr>
<tr><td>Qualitative information</td><td>yes, including confidential</td><td>yes</td><td>only if converted into variables</td></tr>
</tbody></table>`],
      ['rm-lda', '3. Discriminant analysis', 'A line between two groups', T`
<viz vizLda>
<viz vizAlt>
<viz vizLog>
<table class="t"><thead><tr><th>Technique</th><th>What for?</th><th>Weakness</th></tr></thead><tbody>
<tr><td>Discriminant analysis (LDA)</td><td>separates two groups with a linear score</td><td>normal distribution, equal covariances; no direct PD</td></tr>
<tr><td>Logistic regression</td><td>PD directly; also yes/no variables</td><td>large sample necessary, linear in the logit</td></tr>
<tr><td>Cluster analysis</td><td>finds groups of similar borrowers (segments)</td><td>says nothing about default</td></tr>
<tr><td>Principal components</td><td>condenses many ratios to a few</td><td>components hard to interpret</td></tr>
<tr><td>Cash flow simulation</td><td>future statements in many scenarios; for new companies and projects</td><td>model risk, much effort</td></tr>
<tr><td>Expert systems, fuzzy logic</td><td>rules “if ..., then ...”; blurred limits</td><td>rules must be known</td></tr>
<tr><td>Neural networks, genetic algorithms</td><td>non-linear patterns in large data</td><td>black box, overfitting, no economic explanation</td></tr>
</tbody></table>
<p>Qualitative data are recorded with closed questions (yes/no, scales) so that they can be tested statistically. They are most useful where figures are missing: small and young companies.</p>`],
      ['rm-mer', '4. Merton model', 'When assets fall below debt', T`
<viz vizMer>
<ul><li>Shares are a call on the assets with debt as the exercise price.</li><li>Assets and their volatility are not observable; they are obtained from share price and share volatility by two equations.</li></ul>
<table class="t"><thead><tr><th></th><th>Structural</th><th>Reduced form</th></tr></thead><tbody>
<tr><td>Cause of default</td><td>assets below debt</td><td>not explained; default intensity</td></tr>
<tr><td>Data</td><td>share prices, balance sheet</td><td>bond spreads, CDS, statistics</td></tr>
<tr><td>Strength</td><td>explanation, early warning</td><td>fits market prices</td></tr>
<tr><td>Weakness</td><td>only listed companies; simplified debt; no sudden default</td><td>no economic insight; depends on data period</td></tr>
</tbody></table>
<p>Valuation of debt with Merton: <a href="#/frm2cr/derivatives">Credit risks and credit derivatives</a>. Intensities: <a href="#/frm2cr/spread">Spread risk</a>. Agencies: <a href="#/frm1vrm/ratings">Ratings (Part I)</a>.</p>`],
      ['rm-prac', 'In practice', 'Building an internal rating model for SMEs', T`
<ol class="steps">
<li><b>Define default</b><span class="who">risk methodology</span><p>90 days overdue or unlikely to pay.</p></li>
<li><b>Collect data</b><span class="who">data team</span><p>12 years, 40,000 companies, 900 defaults.</p></li>
<li><b>Choose ratios</b><span class="who">statistician</span><p>60 tested one by one, 8 kept.</p></li>
<li><b>Estimate</b><span class="who">statistician</span><p>Logistic regression per segment.</p></li>
<li><b>Add qualitative part</b><span class="who">credit department</span><p>Ten closed questions, weight 30%.</p></li>
<li><b>Form grades and calibrate</b><span class="who">risk methodology</span><p>Ten grades with PD from 0.05% to 20%.</p></li>
<li><b>Validate</b><span class="who">independent unit</span><p>Accuracy ratio 62% out of sample.</p></li>
<li><b>Limit overrides</b><span class="who">credit committee</span><p>At most two grades, with reasons, under 10% of cases.</p></li>
</ol>`],
    ],
    viz: { vizMig, vizLda, vizAlt, vizLog, vizMer },
    qa: [
      ['What are the features of a good rating system?', 'It is objective and homogeneous: judgements depend only on the credit characteristics and are comparable across analysts and segments. It is specific: it measures only the distance to default, not other aspects such as recovery or business interests. It is measurable and verifiable: grades correspond to default probabilities that are continually backtested.', ['objectivity and homogeneity', 'specificity', 'measurability']],
      ['Explain cumulative, marginal, forward and annualised default rates.', 'The cumulative rate is the share that has defaulted up to a point in time. The marginal rate is its increase in a certain year, relative to the initial population. The forward rate relates this to those that have survived so far. The annualised rate is the constant yearly rate that leads to the same cumulative rate.', ['up to t', 'difference', 'given survival', 'constant rate']],
      ['Describe linear discriminant analysis and the Z-score.', 'LDA seeks a linear combination of financial ratios that best separates failed from healthy companies: the distance between the group means is maximised relative to the dispersion within groups. The result is a score; a company is assigned to a group by comparison with a cut-off. Altman’s Z-score uses five ratios; below 1.81 there is a high risk, above 2.99 a low one.', ['maximum separation', 'cut-off', 'five ratios']],
      ['Compare structural and reduced-form approaches.', 'Structural models such as Merton’s explain default as the result of assets falling below debt. They provide insight and early warnings but require market prices of shares and simplify the capital structure. Reduced-form models take default as an unexplained event with an intensity that is estimated from spreads or statistics. They fit prices well but do not explain causes.', ['assets below debt', 'intensity', 'explanation versus fit']],
      ['Name advantages and disadvantages of neural networks for rating.', 'They recognise non-linear relations and interactions without a prescribed form and can handle large, incomplete data. Disadvantages: they need many data, tend to overfit, their results are hard to explain to customers and supervisors, and they give no economic reason. They are thus used mainly for retail loans and fraud detection.', ['non-linear', 'black box', 'overfitting']],
    ],
    probs: [
      ['Default rates (4 points)', '1,000 BB companies. Defaults in years 1 to 3: 15, 20, 22. Cumulative, marginal and forward rate for year 3? Annualised rate over three years?', [
        ['Cumulative', T`$$57/1000 = 5.7\%$$`],
        ['Marginal', T`$$2.2\%$$`],
        ['Forward', T`$$22/965 = 2.28\%$$`],
        ['Annualised', T`$$1 - 0.943^{1/3} = 1.94\%$$`]]],
      ['Matrix (3 points)', 'BBB: 5% to A, 88% BBB, 6.6% to BB, 0.4% default. Default probabilities in one year: A 0.05%, BB 3%. Default probability within two years?', [
        ['Second year', T`$$0.05\cdot 0.0005 + 0.88\cdot 0.004 + 0.066\cdot 0.03 = 0.553\%$$`],
        ['Two years', T`$$0.40 + 0.55 = 0.95\%$$`],
        ['Reading', 'The second year is riskier than the first, since some have slipped to BB.']]],
      ['Z-score (3 points)', 'Ratios: 0.12; 0.18; 0.07; 1.1; 1.1. Z? Zone?', [
        ['Z', T`$$0.144 + 0.252 + 0.231 + 0.660 + 1.099 = 2.39$$`],
        ['Zone', 'Grey zone.']]],
      ['Merton (3 points)', 'Assets 140, debt 100, volatility 20%, growth 5%, one year. DtD and PD?', [
        ['DtD', T`$$\frac{0.3365 + 0.03}{0.2} = 1.83$$`],
        ['PD', T`$$N(-1.83) = 3.3\%$$`]]],
      ['Logit (2 points)', 'Score z = −3.6. PD? How does PD change if debt adds 0.5 to the score?', [
        ['PD', T`$$\frac{1}{1 + e^{3.6}} = 2.66\%$$`],
        ['New', T`$$\frac{1}{1 + e^{3.1}} = 4.31\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Lyra assigns internal ratings to medium-sized companies by means of experts. In a test, five analysts gave the same company grades between BB+ and B. Collateral is often taken into account in the grade. Head of risk Demir wants to introduce logistic regression and to use the Merton model for listed customers. For start-ups there are only business plans.</p>',
    mcq: [
      ['Case: the test shows a violation of:', ['objectivity and homogeneity', 'specificity', 'verifiability', 'the Markov property'], 0, 'The result depends on the person. With a good system all would arrive at about the same grade.'],
      ['Case: considering collateral in the borrower rating violates:', ['specificity', 'objectivity', 'measurability', 'nothing'], 0, 'Collateral influences the loss given default, not the PD, and must be measured separately.'],
      ['Case: for the start-ups the most suitable is:', ['cash flow simulation with qualitative judgement', 'the Merton model', 'the Z-score', 'migration matrices'], 0, 'There are neither past accounts nor share prices.'],
      ['Case: an advantage of logistic regression over discriminant analysis is:', ['it provides a default probability directly', 'it needs no data', 'it is not linear in the logit', 'it assumes normal distributions'], 0, 'It is also less demanding with regard to the distribution of the ratios.'],
      ['Cumulative default rate after 2 years 3%, after 3 years 5%. The forward rate for year 3 is:', ['2.06%', '2.00%', '1.67%', '5.00%'], 0, '2% / 97%. 2.00% is the marginal rate.'],
      ['Cumulative default rate after five years is 10%. The annualised (discrete) rate:', ['2.09%', '2.00%', '10%', '0.5%'], 0, '1 − 0.9^(1/5).'],
      ['In the Merton model equity is:', ['a call on the assets with debt as exercise price', 'a put on the assets', 'a bond', 'a call on the debt'], 0, 'Shareholders receive what remains after repayment, but never less than zero.'],
      ['The distance to default rises if:', ['the volatility of assets falls', 'debt rises', 'assets fall', 'the volatility rises'], 0, 'The assets then lie more standard deviations above the debt.'],
      ['Which technique groups borrowers without knowing who defaulted?', ['Cluster analysis', 'Discriminant analysis', 'Logistic regression', 'Merton model'], 0, 'It works only on the similarity of characteristics.'],
      ['The Merton model greatly underestimates short-term default probabilities because:', ['asset values cannot jump in it', 'it uses share prices', 'it ignores interest rates', 'it contains no volatility'], 0, 'With continuous movement a company far above the barrier cannot default next month.'],
      ['The issue rating may differ from the issuer rating since it also considers:', ['rank and security of the bond', 'the currency of the agency', 'the number of analysts', 'the share price'], 0, 'A secured bond may be rated better than the company, a subordinated one worse.'],
      ['Main disadvantage of neural networks for rating:', ['results are hard to explain', 'they only recognise linear relations', 'they need no data', 'they cannot be computed'], 0, 'Banks must give reasons for rejections and explain models to supervisors.'],
    ],
    sum: {
      formulas: [['forward', T`$\tfrac{PD^{cum}_t-PD^{cum}_{t-1}}{1-PD^{cum}_{t-1}}$`, 'given survival'], ['annualised', T`$1-(1-PD^{cum}_t)^{1/t}$`, ''], ['Z', T`$1.2x_1+1.4x_2+3.3x_3+0.6x_4+0.999x_5$`, '1.81 / 2.99'], ['logit', T`$PD=1/(1+e^{-z})$`, '']],
      mistakes: [['Marginal = forward rate.', 'Different denominators.'], ['Score = probability.', 'Calibrate first.'], ['Rating contains LGD.', 'Borrower rating: only PD.'], ['Merton without real growth for actual PD.', 'Risk-neutral otherwise.']],
      terms: [['EBIT', 'earnings before interest and taxes'], ['SME', 'small and medium-sized enterprise'], ['override', 'manual change of a model rating'], ['odds', 'probability / counter-probability'], ['KMV', 'provider of default probabilities from share prices']],
      goals: [['Migration, default rates', '<a href="#rm-mig">Part 1</a>, T2, P1, P2'], ['Rating systems, agencies, experts', '<a href="#rm-exp">Part 2</a>, T1'], ['LDA, logit, other techniques', '<a href="#rm-lda">Part 3</a>, T3, T5, P3, P5'], ['Merton, structural and reduced form', '<a href="#rm-mer">Part 4</a>, T4, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/capital">Capital Structure in Banks</a>. Next: <a href="#/frm2cr/derivatives">Credit Risks and Credit Derivatives</a>.',
    },
    defs: { PD: ['Probability of default', ''], DtD: ['Distance to default', 'In standard deviations.'], V: ['Value of assets', ''], D: ['Debt', 'Default barrier.'], s: ['Volatility of assets', ''], mu: ['Expected growth of assets', ''], N: ['Standard normal distribution function', ''], Z: ['Score', ''], A: ['Annualised default rate', ''], x: ['Financial ratio', ''] },
    symbols: [['PD', 'PD'], ['DtD', 'DtD'], ['V_A', 'V'], ['D', 'D'], [T`\sigma_A`, 's'], [T`\mu`, 'mu'], ['N', 'N'], ['Z', 'Z'], ['ADR', 'A'], ['ADR_t', 'A'], ['x_1', 'x'], ['x_2', 'x']],
    terms: [['Accuracy ratio', 'Measure of how well a model separates good from bad borrowers.'], ['call', 'Option to buy at a fixed price.'], ['covariances', 'Measures of joint fluctuation.']],
  });
})();
