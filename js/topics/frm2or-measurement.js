/* FRM Part II · Operational Risk and Resilience · Risk Measurement and Assessment
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizDis(root) {
    const f = frame(root, 'Time until discovery', 'A clerk diverts small amounts (“salami fraud”), growing slowly.');
    const a = slider(f.ctr, { label: 'Amount per month at the beginning', min: 500, max: 20000, step: 500, value: 3000, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Growth per month', min: 0, max: 0.2, step: 0.01, value: 0.06, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Months until discovery', min: 1, max: 60, step: 1, value: 30, format: n0 }, upd);
    function upd() {
      const S = [[0, 0]]; let c = 0, x = a.value; for (let i = 1; i <= 60; i++) { c += x; x *= 1 + g.value; S.push([i, c]); } const v = S[d.value][1], h = S[Math.max(1, Math.round(d.value / 2))][1];
      draw(f.plot, { height: 190, x: { domain: [0, 60], label: 'Months', format: n0 }, y: { domain: [0, S[60][1] * 1.05 / 1000], label: 'Loss (thousand)', format: n0 }, series: [{ type: 'line', data: S.map(p => [p[0], p[1] / 1000]), color: C1, width: 3 }, { type: 'points', data: [[d.value, v / 1000]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Loss at discovery: <b>${n0(v)}</b></span><span>Discovered in half the time: <b>${n0(h)}</b> (${p0(1 - h / v)} less)</span>`;
      explain(f.calc, [['Four dates per event: occurrence, discovery, reporting, accounting. The gap between the first two measures the quality of detective controls, that between discovery and reporting the culture.', null]]);
    }
    upd();
  }

  function vizRcs(root) {
    const f = frame(root, 'From inherent to residual risk', 'Scale 1 to 4 for likelihood and impact.');
    const l = slider(f.ctr, { label: 'Inherent likelihood', min: 1, max: 4, step: 1, value: 4, format: v => ['', 'rare', 'unlikely', 'possible', 'likely'][v] }, upd);
    const i = slider(f.ctr, { label: 'Inherent impact', min: 1, max: 4, step: 1, value: 3, format: v => ['', 'low', 'moderate', 'major', 'extreme'][v] }, upd);
    const a = slider(f.ctr, { label: 'Preventive controls lower likelihood by', min: 0, max: 3, step: 1, value: 2, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Corrective controls lower impact by', min: 0, max: 3, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const L = Math.max(1, l.value - a.value), I = Math.max(1, i.value - b.value), col = (x, y) => { const s = x * y; return s >= 9 ? '#e07a5f' : s >= 6 ? '#e6b655' : s >= 3 ? '#e9dc8c' : '#8cc7a1'; }; let h = '<table class="t"><thead><tr><th>Impact</th><th>rare</th><th>unlikely</th><th>possible</th><th>likely</th></tr></thead><tbody>'; for (let y = 4; y >= 1; y--) { h += `<tr><td>${['', 'low', 'moderate', 'major', 'extreme'][y]}</td>`; for (let x = 1; x <= 4; x++) h += `<td style="background:${col(x, y)};color:#111;text-align:center">${x === l.value && y === i.value ? '<b>inherent</b>' : ''}${x === L && y === I ? ' <b>residual</b>' : ''}</td>`; h += '</tr>'; }
      f.plot.innerHTML = h + '</tbody></table>'; const sc = L * I;
      f.out.innerHTML = `<span>Residual: <b>${sc >= 9 ? 'red: outside appetite, act' : sc >= 6 ? 'orange: plan measures' : sc >= 3 ? 'yellow: monitor' : 'green: accept'}</b></span>`;
      explain(f.calc, [['A heat map ranks, it does not measure: “4” is not twice “2”. Colours in the lower right (frequent, small) and upper left (rare, huge) corner may be equal although the second can ruin the firm. Therefore examine rare extreme risks separately with scenarios.', null]]);
    }
    upd();
  }

  function vizKri(root) {
    caseLab(root, 'Risk, performance or control indicator?', 'Decide by what the figure warns of.', [
      ['Average age of critical unpatched vulnerabilities', 0, 'KRI (key risk indicator)', 'Shows rising probability of an attack before it happens.'],
      ['Share of orders completed on the same day', 1, 'KPI (key performance indicator)', 'Shows whether objectives are reached.'],
      ['Share of reconciliations carried out on time', 2, 'KCI (key control indicator)', 'Shows whether a control works.'],
      ['Employees with sales targets reached only by the top 5%', 0, 'KRI', 'Pressure is a cause of fraud: leading indicator.'],
      ['Failed tests of the back-up system', 2, 'KCI', 'A failed control is always also a risk signal.'],
      ['Cost per transaction', 1, 'KPI', 'Efficiency.'],
    ], ['KRI', 'KPI', 'KCI']);
  }

  function vizFta(root) {
    const f = frame(root, 'Fault tree: data leak through phishing', 'All five conditions must be met (AND).');
    const D = [['Attack reaches the firm (year)', 0.9], ['Mail filter lets it through', 0.1], ['Employee clicks', 0.1], ['Detection fails', 0.05], ['Data flow out unnoticed', 0.05]], S = D.map(d => slider(f.ctr, { label: d[0], min: 0.01, max: 1, step: 0.01, value: d[1], format: p0 }, upd));
    const n = slider(f.ctr, { label: 'Number of employees', min: 10, max: 20000, step: 10, value: 5000, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'If detection fails, outflow control fails too with', min: 0.01, max: 1, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const p = S.map(s => s.value), a = p.reduce((x, y) => x * y, 1), dep = p[0] * p[1] * p[2] * p[3] * Math.max(c.value, p[4]), one = q => 1 - (1 - q / p[0]) ** n.value, A = p[0] * one(a), B = p[0] * one(dep), m = Math.max(A, B, 1e-9);
      f.plot.innerHTML = bars([{ label: 'Independent controls', off: 0, w: 100 * A / m, color: C1, text: p2(A) }, { label: 'With dependence', off: 0, w: 100 * B / m, color: C2, text: p2(B) }]);
      f.out.innerHTML = `<span>Per employee: <b>1 in ${n0(1 / a)}</b></span><span>For the firm in a year: <b>${p1(A)}</b>, with dependent controls <b>${p1(B)}</b></span>`;
      explain(f.calc, [
        ['Product per employee:', T`${p.map(x => F(x, 2)).join(T`\cdot `)} = ${a.toExponential(2).replace(/e(.*)/, (_, e) => `\\cdot 10^{${+e}}`)}`],
        ['Times the number of exposures: with many employees something improbable becomes probable.', T`${F(p[0], 2)}\,[1 - (1 - q)^{${n.value}}] = ${P(A, 1)}`],
        ['Independence is the optimistic assumption: if the same team runs both controls, both fail together.', null],
      ]);
    }
    upd();
  }

  function vizSwi(root) {
    const f = frame(root, 'Swiss cheese', 'Controls in layers. Each has holes.');
    const k = slider(f.ctr, { label: 'Number of layers', min: 1, max: 6, step: 1, value: 3, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Failure rate of each layer', min: 0.01, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Share of failures with a common cause', min: 0, max: 1, step: 0.05, value: 0.1, format: p0 }, upd);
    function upd() {
      const g = (n, q) => b.value * p.value + (1 - b.value * p.value) * (((1 - q) * p.value) / (1 - b.value * p.value)) ** n, X = [1, 2, 3, 4, 5, 6], ind = X.map(n => p.value ** n), dep = X.map(n => n === 1 ? p.value : g(n, b.value));
      f.plot.innerHTML = table(['Layers', 'All fail, independent', 'With common causes'], X.map((n, i) => [String(n), ind[i] < 1e-4 ? `1 in ${n0(1 / ind[i])}` : p2(ind[i]), p2(dep[i])]), [k.value - 1]);
      f.out.innerHTML = `<span>${k.value} layers: <b>${ind[k.value - 1] < 1e-4 ? `1 in ${n0(1 / ind[k.value - 1])}` : p2(ind[k.value - 1])}</b> or <b>${p2(dep[k.value - 1])}</b></span>`;
      explain(f.calc, [['Independent:', T`${F(p.value, 2)}^{${k.value}} = ${ind[k.value - 1].toFixed(6)}`], ['Common causes such as the same person, the same software or the same power supply set a floor that no additional layer can break through:', T`${F(b.value, 2)}\cdot ${F(p.value, 2)} = ${P(b.value * p.value, 2)}`]]);
    }
    upd();
  }

  function vizLda(root) {
    const f = frame(root, 'Loss distribution approach', 'Number of events: Poisson. Size: lognormal. 20,000 simulated years.');
    const l = slider(f.ctr, { label: 'Events per year λ', min: 1, max: 40, step: 1, value: 10, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Median loss (thousand)', min: 5, max: 200, step: 5, value: 50, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'σ of the logarithm', min: 0.5, max: 2.4, step: 0.1, value: 1.5, format: n1 }, upd);
    function upd() {
      const R = rng(9), L = []; for (let i = 0; i < 20000; i++) { let k = 0, q = Math.exp(-l.value), u = R(), c = q; while (u > c && k < 200) { k++; q *= l.value / k; c += q; } let t = 0; for (let j = 0; j < k; j++) t += m.value * Math.exp(s.value * normal(R)); L.push(t / 1000); } L.sort((a, b) => a - b); const el = l.value * m.value * Math.exp(s.value ** 2 / 2) / 1000, q = L[19980], hi = L[19700], H = hist(L.filter(x => x < hi), 0, hi, 45);
      draw(f.plot, { height: 190, x: { domain: [0, hi], label: 'Annual loss (million), up to the 98.5th percentile', format: n1 }, y: { domain: [0, H.max * 1.05], label: 'Frequency', format: () => '' }, series: [{ type: 'area', data: H.pts, color: C1 }, { type: 'vline', value: Math.min(el, hi), color: MUTED }] });
      f.out.innerHTML = `<span>Expected: <b>${n2(el)}</b></span><span>99.9%: <b>${n1(q)}</b></span><span>Capital for the unexpected: <b>${n1(q - el)} million</b></span>`;
      const z = 3.0902, p1x = 1 - 0.001 / l.value; let a = 0, b = 8; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (normCdf(c) < p1x) a = c; else b = c; }
      explain(f.calc, [
        ['Expected annual loss:', T`${l.value}\cdot ${F(m.value, 0)}\cdot e^{${F(s.value, 1)}^2/2} = ${F(el * 1000, 0)}\ \text{thousand}`],
        ['Shortcut for heavy tails: the worst year consists of one single loss at the quantile 1 − 0.001/λ:', T`${F(m.value, 0)}\cdot e^{${F(s.value, 1)}\cdot ${F(a, 2)}} = ${F(m.value * Math.exp(s.value * a) / 1000, 1)}\ \text{million}`],
        ['Increase σ by 0.1 and see how capital reacts: this instability is why regulators gave up internal models for operational risk.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/measurement', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 4',
    title: 'Risk Measurement and Assessment',
    lead: 'How does one measure something that hardly ever happens and never happens twice in the same way? With three kinds of answer: count what has been, ask those who know, and take apart what could be. No method is enough by itself. Each has a hole, and one hopes that the holes do not lie one behind the other.',
    tex: T`S = \sum_{i=1}^{\htmlClass{c-beta}{N}} \htmlClass{c-prem}{X_i},\qquad P(\text{all controls fail}) = \prod_k p_k`,
    legend: [['c-beta', 'number of events: Poisson'], ['c-prem', 'size: lognormal or heavier']],
    story: [
      ['me-dat', '<rect x="20" y="8" width="80" height="48" rx="4" fill="none" stroke="currentColor" stroke-width="5"/><path d="M30 20 H90 M30 32 H90 M30 44 H70" stroke="currentColor" stroke-width="4"/><circle cx="84" cy="44" r="7" fill="var(--hero-accent)"/>', 'Loss data', 'What has been'],
      ['me-rcs', '<g><rect x="36" y="8" width="16" height="16" fill="currentColor" opacity=".5"/><rect x="54" y="8" width="16" height="16" fill="currentColor" opacity=".8"/><rect x="72" y="8" width="16" height="16" fill="var(--hero-accent)"/><rect x="36" y="26" width="16" height="16" fill="currentColor" opacity=".3"/><rect x="54" y="26" width="16" height="16" fill="currentColor" opacity=".5"/><rect x="72" y="26" width="16" height="16" fill="currentColor" opacity=".8"/><rect x="36" y="44" width="16" height="14" fill="currentColor" opacity=".15"/><rect x="54" y="44" width="16" height="14" fill="currentColor" opacity=".3"/><rect x="72" y="44" width="16" height="14" fill="currentColor" opacity=".5"/></g>', 'RCSA', 'What we think'],
      ['me-ind', '<path d="M10 46 L36 40 L58 44 L80 22 L108 12" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 26 H110" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="7 5"/>', 'Indicators', 'What announces itself'],
      ['me-cap', '<path d="M10 54 C18 54 20 12 32 12 C46 12 52 50 110 53" fill="none" stroke="currentColor" stroke-width="5"/><path d="M90 18 V56" stroke="var(--hero-accent)" stroke-width="6"/>', 'Capital models', 'What could be'],
    ],
    secs: [
      ['me-theory', '0. Theory', 'Measuring the rare', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Inherent risk</b><p>Before controls.</p></div>
<div><b>Residual risk</b><p>After controls.</p></div>
<div><b>RCSA</b><p>Risk and control self-assessment, usually annual.</p></div>
<div><b>KRI, KPI, KCI</b><p>Indicators of risk, performance, controls.</p></div>
<div><b>Fault tree analysis (FTA)</b><p>Breaking down a failure into conditions joined by AND and OR.</p></div>
<div><b>Bowtie</b><p>Causes on the left, consequences on the right, controls in between.</p></div>
<div><b>LDA</b><p>Loss distribution approach: frequency and severity separately.</p></div>
<div><b>Unit of measure</b><p>Homogeneous group of losses for modelling.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Fault trees were developed at Bell Laboratories in 1962 for the launch system of Minuteman missiles. The Swiss cheese comes from the British psychologist James Reason (1990), who studied accidents such as Chernobyl. The bowtie was made popular by Shell after the explosion of the Piper Alpha oil platform in 1988. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: separate frequency from severity</h3>
<p>They have different causes and different remedies: training makes errors rarer, a payment limit makes them smaller. And statistically one can estimate them separately, from different sources.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Number and size are independent.</b> A failed system increases both.</p>
<p><b>2. Losses in a class are independent and identically distributed.</b> Hardly ever true.</p>
<p><b>3. Controls are independent.</b> The most dangerous assumption of all.</p>
</div>`],
      ['me-dat', '1. Loss data', 'What has been', T`
<h3>Requirements by Basel</h3>
<ul><li>ten years of good data (at least five during transition);</li><li>threshold 20,000 euros, or lower internally;</li><li>gross loss, recoveries, dates, causes;</li><li>assignment to event types; grouped losses with one cause as one event;</li><li>documented process, independent review.</li></ul>
<viz vizDis>
<table class="t"><thead><tr><th>Recorded</th><th>Why?</th></tr></thead><tbody>
<tr><td>Direct losses</td><td>required</td></tr>
<tr><td>Indirect: customers leaving, management time, projects delayed</td><td>often larger, usually only on a scale of 1 to 4</td></tr>
<tr><td>Near misses, accidental gains</td><td>the same causes, for free</td></tr>
</tbody></table>
<p>Completeness is checked against the general ledger, IT tickets, lawsuits, complaints and press.</p>`],
      ['me-rcs', '2. RCSA', 'What we think', T`
<viz vizRcs>
<h3>Making assessments comparable</h3>
<table class="t"><thead><tr><th>Impact</th><th>Financial</th><th>Customers</th><th>Regulation</th></tr></thead><tbody>
<tr><td>Extreme</td><td>over 20% of annual profit</td><td>over 25%</td><td>licence in danger</td></tr>
<tr><td>Major</td><td>5 to 20%</td><td>5 to 25%</td><td>fine, public</td></tr>
<tr><td>Moderate</td><td>0.5 to 5%</td><td>1 to 5%</td><td>formal complaint</td></tr>
<tr><td>Low</td><td>below</td><td>below</td><td>none</td></tr>
</tbody></table>
<p class="small">Own example. Likelihood in the same way as “once in ... years” instead of “rarely”.</p>`],
      ['me-ind', '3. Indicators', 'What announces itself', T`
<viz vizKri>
<h3>What makes a good indicator</h3>
<p>Leading rather than lagging, tied to a cause, measurable, cheap to collect, with thresholds derived from risk appetite. Categories: exposure (volumes), stress (workload, vacancies), causal (skipped steps), failure (control not performed).</p>
<viz vizFta>
<viz vizSwi>
<deal dealBow>`],
      ['me-cap', '4. Capital models', 'What could be', T`
<viz vizLda>
<table class="t"><thead><tr><th>Component</th><th>Usual choice</th></tr></thead><tbody>
<tr><td>Frequency</td><td>Poisson; negative binomial if variance exceeds mean</td></tr>
<tr><td>Severity: body</td><td>lognormal, Weibull</td></tr>
<tr><td>Severity: tail</td><td>generalised Pareto above a threshold (<a href="#/frm2mr/evt">extreme value theory</a>)</td></tr>
<tr><td>Aggregation</td><td>Monte Carlo, Panjer recursion, Fourier</td></tr>
<tr><td>Between classes</td><td>copula; full dependence simply adds up capital</td></tr>
</tbody></table>
<h3>Four sources of data</h3>
<p>Internal losses (body), external losses (tail; scaled and filtered, threshold documented), scenarios (forward-looking), business environment and controls. For regulatory capital a simple formula applies today: <a href="#/frm2or/sma">The operational risk standard</a>. Models are still used for economic capital.</p>`],
      ['me-prac', 'In practice', 'Root-cause analysis of a loss', T`
<ol class="steps">
<li><b>Describe</b><span class="who">risk owner</span><p>Customer data stolen, damage 10 million.</p></li>
<li><b>Why? (1)</b><span class="who">team</span><p>An attacker used a gap in the software.</p></li>
<li><b>Why? (2)</b><span class="who">team</span><p>The patch had not been installed.</p></li>
<li><b>Why? (3)</b><span class="who">team</span><p>The only administrator was on holiday.</p></li>
<li><b>Why? (4)</b><span class="who">team</span><p>There is no deputy for the task.</p></li>
<li><b>Why? (5)</b><span class="who">team</span><p>Nobody demands deputies for critical activities.</p></li>
<li><b>Remedy</b><span class="who">head of IT</span><p>Deputies for 22 critical roles, not just a new firewall.</p></li>
<li><b>Look elsewhere</b><span class="who">second line</span><p>The same cause found in payments and accounting.</p></li>
</ol>`],
    ],
    deals: { dealBow: { w: 740, h: 270, aria: 'Bowtie for a data leak', nodes: { A: { x: 95, y: 65, label: 'Phishing', sub: 'training, filter', kind: 'bank', w: 130 }, B: { x: 95, y: 210, label: 'Old software', sub: 'patches', kind: 'bank', w: 130 }, E: { x: 370, y: 135, label: 'Data leak', sub: 'the event', kind: 'me', w: 140 }, X: { x: 640, y: 65, label: 'Fine', sub: 'report at once', kind: 'mkt', w: 140 }, Y: { x: 640, y: 210, label: 'Customers leave', sub: 'help, information', kind: 'mkt', w: 150 } }, edges: [{ from: 'A', to: 'E', label: '', color: 'c2' }, { from: 'B', to: 'E', label: '', color: 'c2' }, { from: 'E', to: 'X', label: '', color: 'c4' }, { from: 'E', to: 'Y', label: '', color: 'c4' }], caption: 'Left: preventive controls lower probability. Right: corrective ones lower the damage. Ask “why?” five times to the left and “and then?” five times to the right.' } },
    viz: { vizDis, vizRcs, vizKri, vizFta, vizSwi, vizLda },
    qa: [
      ['What are the regulatory requirements for loss data, and how is completeness checked?', 'Ten years of history, a threshold of 20,000 euros, assignment to event types, gross losses with recoveries and dates, treatment of boundary events and grouped losses, documented procedures and independent review. Completeness is checked by comparing with other sources, such as the general ledger, IT logs, complaints, provisions for lawsuits and press reports.', ['ten years', 'threshold', 'general ledger']],
      ['Describe an RCSA and its weaknesses.', 'Business units assess inherent risks by likelihood and impact, evaluate controls, and derive residual risk, which is compared with appetite on a heat map. Weaknesses are subjectivity, differing standards between units, strategic optimism and rough ordinal scales. Remedies are precise definitions in figures, challenge by the second line, comparison with loss data and moderated workshops.', ['inherent, control, residual', 'subjective', 'definitions, challenge']],
      ['Distinguish KRI, KPI and KCI.', 'A key risk indicator shows a change in likelihood or impact of a risk, ideally in advance. A key performance indicator shows whether objectives are met. A key control indicator shows whether a control works. One figure may be all three: late confirmations of trades mean poor performance, higher risk and a failed control.', ['risk in advance', 'objectives', 'effectiveness of controls']],
      ['Explain fault tree analysis and the Swiss cheese model.', 'Fault tree analysis breaks down an event into conditions linked by AND and OR; with independence, probabilities joined by AND are multiplied. The Swiss cheese model regards controls as slices with holes; damage occurs when holes line up. Both show that the independence of controls is decisive: common causes make the joint failure far more probable than the product.', ['AND: product', 'aligned holes', 'common causes']],
      ['Describe the loss distribution approach and its limitations.', 'Frequency is modelled for example by a Poisson, severity by a lognormal or heavy-tailed distribution for each unit of measure. Simulation combines them into an annual loss distribution; the 99.9% percentile determines capital. Limitations are scarce tail data, the assumption of independent and identically distributed losses, dependence between units, and extreme sensitivity to parameters.', ['frequency, severity', 'Monte Carlo', '99.9%', 'unstable']],
    ],
    probs: [
      ['Fault tree (3 points)', 'Attack 90%, filter fails 10%, click 10%, detection fails 5%, outflow unnoticed 5%. Probability per employee? Expected number with 5,000 employees?', [
        ['Per employee', T`$$0.9\cdot 0.1\cdot 0.1\cdot 0.05\cdot 0.05 = 2.25\cdot 10^{-5}$$`],
        ['Firm', T`$$5{,}000\cdot 2.25\cdot 10^{-5} = 0.11\ \text{a year}$$`]]],
      ['Expected loss (3 points)', 'Poisson with λ = 10, lognormal losses with median 50,000 and σ = 1.5. Average loss, expected annual loss?', [
        ['Average', T`$$50{,}000\,e^{1.125} = 154{,}011$$`],
        ['Year', T`$$1.54\ \text{million}$$`]]],
      ['Poisson (2 points)', 'λ = 2 system failures a year. Probability of none? Of at least three?', [
        ['None', T`$$e^{-2} = 13.5\%$$`],
        ['Three or more', T`$$1 - e^{-2}(1 + 2 + 2) = 32.3\%$$`]]],
      ['Dependence of controls (3 points)', 'Two controls fail with 10% each. Independent: joint failure? If the second fails in 40% of cases in which the first one fails?', [
        ['Independent', T`$$1\%$$`],
        ['Dependent', T`$$0.1\cdot 0.4 = 4\%$$`]]],
      ['Bayes (3 points)', 'Fraud occurs in 0.5% of transactions. An alert is triggered in 90% of frauds and in 2% of honest transactions. Probability of fraud after an alert?', [
        ['Alerts', T`$$0.0045 + 0.0199 = 0.0244$$`],
        ['Bayes', T`$$0.0045/0.0244 = 18.4\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Corsa models payment errors with a Poisson (λ = 25) and a lognormal distribution (median 8,000, σ = 1.8). Two controls check payments: a clerk and, afterwards, their supervisor; each misses 5% of errors. Since the supervisor trusts the clerk, he misses 50% of the errors overlooked by the clerk. A loss of 3 million from 2019 was discovered in 2023. Three units rate the same IT risk as low, major and extreme.</p>',
    mcq: [
      ['Case: probability that both controls miss an error:', ['2.5%', '0.25%', '5%', '10%'], 0, '0.05 · 0.50. With independence it would be ten times smaller.'],
      ['Case: expected annual loss is about:', ['1.01 million', '0.2 million', '8,000', '3 million'], 0, '25 · 8,000 · e^(1.62) = 25 · 40,425.'],
      ['Case: the four years until discovery indicate:', ['weak detective controls', 'a good reporting culture', 'a preventive control', 'wrong classification'], 0, 'The gap between occurrence and discovery measures detection.'],
      ['Case: the different ratings are best remedied by:', ['precise definitions of scales and challenge by the second line', 'taking the average', 'abolishing the RCSA', 'more colours'], 0, 'Without a common yardstick results cannot be compared.'],
      ['Residual risk is:', ['risk after considering controls', 'risk before controls', 'risk of small losses', 'insured risk'], 0, 'It is compared with appetite.'],
      ['Which is a leading indicator for processing errors?', ['Overtime in the department', 'Number of errors last year', 'Losses paid', 'Fine imposed'], 0, 'Workload is a cause; the others look backwards.'],
      ['Conditions joined by OR (independent, 5% each, three of them) give a probability of:', ['14.3%', '0.0125%', '5%', '15.0%'], 0, '1 − 0.95³.'],
      ['In a Poisson distribution:', ['mean and variance are equal', 'variance is always larger', 'only negative numbers occur', 'there are two parameters'], 0, 'If variance is larger the negative binomial distribution is used.'],
      ['External loss data are used mainly for:', ['the tail of the severity distribution', 'the number of small losses', 'replacing internal data completely', 'calculating KPIs'], 0, 'A single bank has too few extreme losses. Data must be scaled and filtered.'],
      ['A bowtie shows:', ['causes, event, consequences and controls in one picture', 'the distribution of losses', 'the hierarchy of committees', 'the correlation matrix'], 0, 'On the left prevention, on the right damage limitation.'],
      ['The result of an LDA at 99.9% is unreliable mainly because:', ['it depends on very few observations and reacts strongly to parameters', 'Monte Carlo is wrong', 'losses are normally distributed', 'λ is unknown'], 0, 'This was a reason for abolishing internal models for regulatory capital.'],
      ['Several compensation claims resulting from the same wrong advice are:', ['recorded as one grouped event', 'separate events', 'not recorded', 'credit losses'], 0, 'They have a common cause.'],
    ],
    sum: {
      formulas: [['all controls fail', T`$\prod p_k$`, 'only if independent'], ['at least one', T`$1-\prod(1-p_k)$`, 'OR'], ['expected annual loss', T`$\lambda\cdot m\,e^{\sigma^2/2}$`, 'Poisson, lognormal'], ['Bayes', T`$P(A|B)=\tfrac{P(B|A)P(A)}{P(B)}$`, '']],
      mistakes: [['Likelihood per employee = for the firm.', 'Times exposures.'], ['Multiplying dependent controls.', 'Conditional probability.'], ['Heat map scores as quantities.', 'Ranking only.'], ['Discovery date = occurrence.', 'Four dates.']],
      terms: [['FAIR', 'factor analysis of information risk'], ['Panjer recursion', 'exact calculation of the sum distribution'], ['i.i.d.', 'independent and identically distributed'], ['gross loss', 'before recoveries'], ['5 whys', 'asking repeatedly for the cause']],
      goals: [['Loss data', '<a href="#me-dat">Part 1</a>, T1'], ['RCSA, heat map', '<a href="#me-rcs">Part 2</a>, T2'], ['KRI, KPI, KCI; factor models', '<a href="#me-ind">Part 3</a>, T3, T4, P1, P4, P5'], ['Capital models', '<a href="#me-cap">Part 4</a>, T5, P2, P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/identification">Risk Identification</a>. Next: <a href="#/frm2or/mitigation">Risk Mitigation</a>.',
    },
    defs: { S: ['Total loss of a year', ''], N: ['Number of events in a year', ''], X: ['Size of loss i', ''], p: ['Failure probability of control k', ''], l: ['Expected number of events a year', ''], sig: ['Standard deviation of the logarithm', ''] },
    symbols: [['S', 'S'], ['N', 'N'], ['X_i', 'X'], ['p_k', 'p'], [T`\lambda`, 'l'], [T`\sigma`, 'sig']],
    terms: [['general ledger', 'Main book of accounts.'], ['patch', 'Update that closes a security gap.'], ['Monte Carlo', 'Simulation with random numbers.']],
  });
})();
