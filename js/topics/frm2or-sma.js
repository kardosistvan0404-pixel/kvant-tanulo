/* FRM Part II · Operational Risk and Resilience · Basel III: The Operational Risk Standard
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const bicF = b => 0.12 * Math.min(b, 1) + 0.15 * Math.max(0, Math.min(b, 30) - 1) + 0.18 * Math.max(0, b - 30);
  const ilmF = r => Math.log(Math.E - 1 + r ** 0.8);

  function vizBi(root) {
    const f = frame(root, 'Business indicator', 'Amounts in billions, each already averaged over three years.');
    const n = slider(f.ctr, { label: 'Net interest income', min: 0, max: 20, step: 0.1, value: 6, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Interest-earning assets', min: 0, max: 800, step: 10, value: 200, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Fee income', min: 0, max: 15, step: 0.1, value: 3, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'Fee expenses', min: 0, max: 15, step: 0.1, value: 0.8, format: n1 }, upd);
    const t0 = slider(f.ctr, { label: 'Trading book result', min: -5, max: 5, step: 0.1, value: -1.2, format: s1 }, upd);
    const b = slider(f.ctr, { label: 'Banking book result (gains and losses)', min: -5, max: 5, step: 0.1, value: 0.4, format: s1 }, upd);
    function upd() {
      const I = Math.min(n.value, 0.0225 * a.value) + 0.1, S = Math.max(0.3, 0.5) + Math.max(g.value, e.value), F0 = Math.abs(t0.value) + Math.abs(b.value), B = I + S + F0, m = Math.max(I, S, F0);
      f.plot.innerHTML = bars([{ label: 'Interest, leases, dividends', off: 0, w: 100 * I / m, color: C1, text: n2(I) }, { label: 'Services', off: 0, w: 100 * S / m, color: C2, text: n2(S) }, { label: 'Financial', off: 0, w: 100 * F0 / m, color: C4, text: n2(F0) }]);
      f.out.innerHTML = `<span>Business indicator: <b>${n2(B)} billion</b></span>${n.value > 0.0225 * a.value ? '<span>Interest limited to 2.25% of assets</span>' : ''}`;
      explain(f.calc, [['Interest, with dividends of 0.1:', T`\min(${F(n.value, 1)},\ 2.25\%\cdot ${a.value}) + 0.1 = ${F(I, 2)}`], ['Services, with other operating income 0.3 and expenses 0.5:', T`\max(0.3,\,0.5) + \max(${F(g.value, 1)},\,${F(e.value, 1)}) = ${F(S, 2)}`], ['Financial: absolute values. A loss of 1.2 counts like a profit of 1.2, as it shows the same amount of activity.', T`|${F(t0.value, 1)}| + |${F(b.value, 1)}| = ${F(F0, 1)}`]]);
    }
    upd();
  }

  function vizBic(root) {
    const f = frame(root, 'Component by bucket', 'Marginal rates like income tax: 12, 15 and 18%.');
    const b = slider(f.ctr, { label: 'Business indicator (billion)', min: 0.1, max: 60, step: 0.1, value: 35, format: n1 }, upd);
    function upd() {
      const X = linspace(0, 60, 120), K = bicF(b.value);
      draw(f.plot, { height: 190, x: { domain: [0, 60], label: 'Business indicator (billion)', format: n0 }, y: { domain: [0, 10.5], label: 'Component (billion)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, bicF(x)]), color: C1, width: 3 }, { type: 'vline', value: 1, color: MUTED }, { type: 'vline', value: 30, color: MUTED }, { type: 'points', data: [[b.value, K]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Component <b>${n2(K)} billion</b></span><span>Average rate <b>${p1(K / b.value)}</b></span>`;
      explain(f.calc, [['', T`0.12\cdot ${F(Math.min(b.value, 1), 1)} + 0.15\cdot ${F(Math.max(0, Math.min(b.value, 30) - 1), 1)} + 0.18\cdot ${F(Math.max(0, b.value - 30), 1)} = ${F(K, 2)}`]]);
    }
    upd();
  }

  function vizIlm(root) {
    const f = frame(root, 'Internal loss multiplier', 'Bank with a component of 2 billion.');
    const l = slider(f.ctr, { label: 'Average annual losses over ten years (million)', min: 0, max: 600, step: 5, value: 200, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Business indicator component (billion)', min: 0.12, max: 6, step: 0.01, value: 2, format: n2 }, upd);
    function upd() {
      const L = 0.015 * l.value, r = L / c.value, i = c.value <= 0.12 ? 1 : ilmF(r), X = linspace(0, 5, 100);
      draw(f.plot, { height: 190, x: { domain: [0, 5], label: 'Loss component / business indicator component', format: n0 }, y: { domain: [0, 2], label: 'Multiplier', format: n1 }, series: [{ type: 'line', data: X.map(x => [x, ilmF(x)]), color: C1, width: 3 }, { type: 'hline', value: 1, color: MUTED }, { type: 'points', data: [[Math.min(5, r), ilmF(Math.min(5, r))]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Multiplier <b>${n3(i)}</b></span><span>Capital: <b>${n2(c.value * i)} billion</b> (without losses ${n2(c.value)})</span>`;
      explain(f.calc, [['Loss component = 15 times the average annual loss:', T`15\cdot ${F(l.value / 1000, 3)} = ${F(L, 2)}`], ['', T`\ln\!\left(e - 1 + \left(\frac{${F(L, 2)}}{${F(c.value, 2)}}\right)^{0.8}\right) = ${F(i, 3)}`], ['Lower limit without any losses: ln(e − 1) = 0.541. Many countries (EU, UK, US) set the multiplier to 1: then losses of the past do not affect capital.', null]]);
    }
    upd();
  }

  function vizLos(root) {
    caseLab(root, 'Does it belong in the loss data?', 'Gross loss for the loss component.', [
      ['Lawyers’ fees in connection with a fraud case', 0, 'Include', 'External expenses directly related to the event.'],
      ['Annual maintenance contract for servers', 1, 'Exclude', 'General maintenance costs.'],
      ['Improving the system after an outage', 1, 'Exclude', 'Upgrades and improvements of risk control are no loss.'],
      ['Provision for a pending lawsuit', 0, 'Include', 'Provisions with an effect on results count.'],
      ['Credit loss caused by a forged document, already in credit RWA', 1, 'Exclude', 'Otherwise it would be counted twice; losses linked to market risk, by contrast, belong here.'],
    ], ['Include', 'Exclude']);
  }

  function vizCmp(root) {
    const f = frame(root, 'Four approaches for the same bank', 'Universal bank; gross income and losses in millions.');
    const g = slider(f.ctr, { label: 'Gross income', min: 100, max: 20000, step: 100, value: 5000, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Share of retail banking (12% instead of 18%)', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Average annual losses', min: 0, max: 1000, step: 5, value: 50, format: n0 }, upd);
    function upd() {
      const B = 1.15 * g.value / 1000, c = bicF(B), i = B <= 1 ? 1 : ilmF(0.015 * l.value / c), D = [['Basic indicator', 0.15 * g.value], ['Standardised (Basel II)', g.value * (0.12 * r.value + 0.18 * (1 - r.value))], ['New, multiplier 1', 1000 * c], ['New, with own losses', 1000 * c * i]], m = Math.max(...D.map(d => d[1]));
      f.plot.innerHTML = bars(D.map((d, k) => ({ label: d[0], off: 0, w: 100 * d[1] / m, color: [MUTED, MUTED, C1, C2][k], text: n0(d[1]) })));
      f.out.innerHTML = `<span>Multiplier: <b>${n2(i)}</b></span><span>RWA with own losses: <b>${n0(12500 * c * i)}</b></span>`;
      explain(f.calc, [['Assumed: business indicator 15% above gross income, since it nets less.', T`BI = ${F(B, 2)};\quad BIC = ${F(c, 3)};\quad ILM = ${F(i, 2)}`], ['AMA is missing here because nobody outside could calculate it. That was precisely the criticism: two banks with identical losses had very different capital.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/sma', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 24',
    title: 'Basel III: The Operational Risk Standard',
    lead: 'For a decade the largest banks calculated their operational risk with models of their own that nobody could compare. In 2008 the capital turned out to be too small, and afterwards the losses from fines and lawsuits too large for any model. The solution of 2017 fits on one page: size of the bank, times a number derived from its own past. Some say elegant, others say a step backwards.',
    tex: T`ORC = \htmlClass{c-beta}{BIC}\times\htmlClass{c-prem}{ILM}`,
    legend: [['c-beta', 'how large the bank is'], ['c-prem', 'how much it has lost']],
    story: [
      ['sm-ind', '<rect x="16" y="36" width="22" height="20" fill="currentColor"/><rect x="49" y="24" width="22" height="32" fill="currentColor"/><rect x="82" y="10" width="22" height="46" fill="var(--hero-accent)"/>', 'Business indicator', 'Size from the income statement'],
      ['sm-los', '<path d="M12 14 L40 26 L62 22 L86 48 L108 54" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M12 8 V58 H110" fill="none" stroke="currentColor" stroke-width="5"/>', 'Loss component', 'Ten years of memory'],
      ['sm-dat', '<ellipse cx="60" cy="14" rx="34" ry="8" fill="none" stroke="currentColor" stroke-width="5"/><path d="M26 14 V50 C26 62 94 62 94 50 V14" fill="none" stroke="currentColor" stroke-width="5"/><path d="M26 32 C26 44 94 44 94 32" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Loss data', 'What counts, from when'],
      ['sm-cal', '<path d="M32 14 L52 50 M52 14 L32 50" stroke="currentColor" stroke-width="7"/><path d="M70 24 H104 M70 40 H104" stroke="var(--hero-accent)" stroke-width="7"/>', 'Calculation', 'One example, four steps'],
    ],
    secs: [
      ['sm-theory', '0. Theory', 'Simple instead of precise', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>ORC</b><p>Operational risk capital.</p></div>
<div><b>Business indicator (BI)</b><p>Measure of size from three components of the income statement, average of three years.</p></div>
<div><b>BIC</b><p>Business indicator component: BI with marginal coefficients.</p></div>
<div><b>Loss component (LC)</b><p>15 times average annual operational losses of ten years.</p></div>
<div><b>ILM</b><p>Internal loss multiplier: compares LC with BIC.</p></div>
<div><b>Gross loss</b><p>Loss before recoveries.</p></div>
<div><b>Net loss</b><p>After recoveries, such as insurance.</p></div>
<div><b>SMA</b><p>Standardised measurement approach: name of the proposal of 2016, now simply “standardised approach”.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The Committee analysed losses of many banks and found: losses increase more than proportionately with size, and whoever lost much in the past will probably do so in the future. Hence rising coefficients and the multiplier. The logarithm prevents one huge fine from making capital explode. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: size times history</h3>
<p>If one’s losses correspond to the average of banks of the same size, the multiplier is exactly 1. More losses raise it, fewer lower it, both at a decreasing rate.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Income measures operational risk.</b> A profitable bank is not necessarily a risky one.</p>
<p><b>2. Past losses predict future ones.</b> A business already sold off still counts for years, unless the supervisor agrees to exclusion.</p>
<p><b>3. All banks record losses alike.</b> Hence detailed rules on data.</p>
</div>`],
      ['sm-ind', '1. Business indicator', 'Size from the income statement', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Interest, leases and dividends (ILDC)</span>$$\min\big(|\overline{II - IE}|,\ 2.25\%\cdot\overline{IEA}\big) + \overline{DI}$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Services (SC)</span>$$\max(\overline{OOI},\overline{OOE}) + \max(\overline{FI},\overline{FE})$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Financial (FC)</span>$$|\overline{\text{net P\&L trading book}}| + |\overline{\text{net P\&L banking book}}|$$</div></div>
<viz vizBi>
<p>The bar means an average of three years; absolute values are formed for each year first. Not included: administrative and personnel expenses, provisions (except for operational losses), premiums and payments of insurance business, taxes, goodwill.</p>
<p>Why the limit of 2.25%? Banks in countries with high interest margins would otherwise need disproportionate capital.</p>
<viz vizBic>`],
      ['sm-los', '2. Loss component', 'Ten years of memory', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Internal loss multiplier</span>$$ILM = \ln\!\left(e - 1 + \left(\frac{LC}{BIC}\right)^{0.8}\right),\qquad LC = 15\cdot\overline{\text{annual losses}}$$</div></div>
<viz vizIlm>
<ul><li>BI up to 1 billion: multiplier always 1; capital = 12% of BI. The supervisor may allow own losses.</li><li>Larger banks: ten years of good data; at the beginning five are sufficient. Insufficient quality: at least 100% of the component, the supervisor can demand more than 1.</li><li>National option: 1 for all. EU, UK and US do this.</li></ul>`],
      ['sm-dat', '3. Loss data', 'What counts, from when', T`
<viz vizLos>
<h3>General criteria</h3>
<ul><li>ten-year observation period;</li><li>documented procedures, independent review;</li><li>assignment to event types of level 1 on request;</li><li>comprehensive: all material activities and locations; minimum threshold 20,000 euros (up to 100,000 for larger banks);</li><li>for each event date of occurrence, discovery and accounting, as well as recoveries and causes;</li><li>credit-related losses contained in credit RWA excluded, market-related ones included.</li></ul>
<h3>Specific criteria</h3>
<table class="t"><thead><tr><th>Included</th><th>Excluded</th></tr></thead><tbody>
<tr><td>direct charges, impairments, settlements; external costs of the event; provisions; pending losses in suspense accounts; material timing losses</td><td>maintenance contracts; improvements after the event; insurance premiums</td></tr>
</tbody></table>
<p>Decisive for capital is the <b>date of accounting</b>, for lawsuits at the latest that of the provision. Recoveries count only once money has arrived; receivables do not. Related losses are grouped as one event. Exclusions need approval: rare, no longer relevant, generally above 5% of average losses, after at least three years in the data (except for divested activities), published.</p>
<p>More: <a href="#/frm2or/identification">Identifying</a> and <a href="#/frm2or/measurement">measuring operational risk</a>.</p>`],
      ['sm-cal', '4. Calculation', 'One example, four steps', T`
<deal dealCalc>
<table class="t"><thead><tr><th>Step</th><th>Example (billions)</th></tr></thead><tbody>
<tr><td>BI</td><td>4.6 + 3.5 + 1.6 = 9.7</td></tr>
<tr><td>BIC</td><td>0.12·1 + 0.15·8.7 = 1.425</td></tr>
<tr><td>LC</td><td>15 · 0.140 = 2.1; LC/BIC = 1.474</td></tr>
<tr><td>ILM</td><td>ln(1.718 + 1.364) = 1.126</td></tr>
<tr><td>ORC</td><td>1.604; RWA = 20.1</td></tr>
</tbody></table>
<viz vizCmp>
<h3>Comparison with AMA</h3>
<table class="t"><thead><tr><th></th><th>AMA</th><th>New standardised approach</th></tr></thead><tbody>
<tr><td>Basis</td><td>own model: internal and external losses, scenarios, controls</td><td>income statement and internal losses</td></tr>
<tr><td>Strength</td><td>sensitive to risk, incentive for better management</td><td>comparable, simple, transparent</td></tr>
<tr><td>Weakness</td><td>complex, enormous variability, too little capital</td><td>looks back; ignores controls and scenarios</td></tr>
<tr><td>Four data sources</td><td>all in capital</td><td>still necessary for Pillar 2 and management</td></tr>
</tbody></table>`],
      ['sm-prac', 'In practice', 'Annual calculation', T`
<ol class="steps">
<li><b>Accounts</b><span class="who">finance</span><p>Three years by the prescribed items, reconciled.</p></li>
<li><b>Acquisitions</b><span class="who">finance</span><p>Leasing company bought in May: include its past three years.</p></li>
<li><b>Losses</b><span class="who">operational risk</span><p>2,140 events above 20,000 in ten years.</p></li>
<li><b>Group</b><span class="who">operational risk</span><p>340 claims from one mis-selling case become one event.</p></li>
<li><b>Check</b><span class="who">audit</span><p>Sample of 60: two with a wrong date.</p></li>
<li><b>Calculate</b><span class="who">regulatory reporting</span><p>Multiplier 1.13; in the EU 1.</p></li>
<li><b>Apply for exclusion</b><span class="who">CRO</span><p>Business sold in 2021.</p></li>
<li><b>Publish</b><span class="who">finance</span><p>Annual losses of ten years and BI components (Pillar 3).</p></li>
</ol>`],
    ],
    deals: { dealCalc: { w: 740, h: 270, aria: 'Calculation of operational risk capital', nodes: { A: { x: 105, y: 65, label: 'Income statement', sub: 'three years', kind: 'mkt', w: 160 }, L: { x: 105, y: 210, label: 'Loss database', sub: 'ten years', kind: 'me', w: 160 }, B: { x: 370, y: 65, label: 'BIC', sub: '12, 15, 18%', kind: 'bank', w: 140 }, I: { x: 370, y: 210, label: 'ILM', sub: 'logarithm', kind: 'bank', w: 140 }, K: { x: 630, y: 135, label: 'Capital', sub: 'BIC × ILM', kind: 'me', w: 140 } }, edges: [{ from: 'A', to: 'B', label: '', color: 'c1' }, { from: 'L', to: 'I', label: '', color: 'c2' }, { from: 'B', to: 'I', label: '', color: 'muted', dash: true }, { from: 'B', to: 'K', label: '', color: 'c1' }, { from: 'I', to: 'K', label: '', color: 'c2' }], caption: 'BIC is used twice: as a factor and as the yardstick for losses.' } },
    viz: { vizBi, vizBic, vizIlm, vizLos, vizCmp },
    qa: [
      ['Explain the elements of the standardised approach to operational risk.', 'The business indicator sums an interest, leases and dividend component, a services component and a financial component, each as a three-year average. Marginal coefficients of 12, 15 and 18% on buckets up to 1, 30 and above 30 billion euros yield the business indicator component. It is multiplied by the internal loss multiplier, a logarithmic function of the ratio of the loss component, 15 times average annual losses over ten years, to the component.', ['BI', 'coefficients', 'LC, ILM']],
      ['How does the internal loss multiplier work?', 'It equals 1 if the loss component equals the business indicator component, that is if losses correspond to the average of the industry. Higher losses raise it at a decreasing rate; without losses it falls to 0.541. In the first bucket it is always 1, and supervisors may set it to 1 for all banks or require more than 1 if data are of poor quality.', ['equality = 1', 'logarithm', 'exceptions']],
      ['Compare the new approach with earlier ones.', 'Basic indicator and old standardised approach used gross income with fixed percentages, insensitive to losses. AMA used internal models at 99.9% with four data elements, which led to complexity and lack of comparability. The new approach replaces all with one formula, combining size with internal losses, and removes modelling; it is simpler and comparable but less forward-looking.', ['gross income', 'AMA variability', 'single formula']],
      ['Which general criteria apply to loss data?', 'A ten-year observation period, documented and independently reviewed processes, comprehensive coverage of all material activities, a threshold of 20,000 euros, information on dates, gross amounts, recoveries and causes, and rules for boundary events: credit-related losses in credit RWA are excluded, market-risk-related ones are included.', ['10 years', 'threshold', 'boundary']],
      ['How are gross loss, recoveries and exclusions treated?', 'Gross loss includes direct charges, external expenses, provisions, pending losses and material timing losses; maintenance, improvements and insurance premiums are excluded. Losses net of recoveries may be used, but only when payment has been received. The accounting date counts. Exclusion of events needs supervisory approval, relevance must have ceased, a materiality threshold applies, and it must be disclosed.', ['inclusion list', 'received payments', 'approval']],
    ],
    probs: [
      ['Business indicator component (3 points)', 'BI 35 billion. Component and average rate?', [
        ['Component', T`$$0.12 + 0.15\cdot 29 + 0.18\cdot 5 = 5.37$$`],
        ['Average', T`$$15.3\%$$`]]],
      ['Complete calculation (5 points)', 'BI components 4.6, 3.5, 1.6 billion; average annual losses 140 million. ORC and RWA?', [
        ['BI', T`$$9.7$$`],
        ['BIC', T`$$0.12 + 0.15\cdot 8.7 = 1.425$$`],
        ['LC', T`$$2.1$$`],
        ['ILM', T`$$\ln(1.718 + 1.474^{0.8}) = \ln(3.082) = 1.126$$`],
        ['ORC, RWA', T`$$1.604;\quad 20.1$$`]]],
      ['Interest component (2 points)', 'Net interest income 9 billion, interest-earning assets 300 billion, dividends 0.2. Component?', [
        ['Limit', T`$$2.25\%\cdot 300 = 6.75$$`],
        ['Result', T`$$6.95$$`]]],
      ['Break-even losses (2 points)', 'At what average annual loss is the multiplier 1 for BIC 1.425 billion?', [
        ['Result', T`$$1.425/15 = 95\ \text{million}$$`]]],
      ['Effect of one big fine (3 points)', 'BIC 2 billion, usual losses 100 million a year. In one of ten years an additional fine of 1 billion. Multiplier before and after?', [
        ['Before', T`$$LC = 1.5;\ \ln(1.718 + 0.794) = 0.921$$`],
        ['After', T`$$LC = 3.0;\ \ln(1.718 + 1.383) = 1.132$$`],
        ['Reading', T`$$+0.42\ \text{billion for up to ten years}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Solenne: business indicator 0.9 billion euros until last year, now 1.4 billion after an acquisition. Average annual losses 20 million. Its database contains only seven years and only losses above 50,000. An external fraud of 12 million in the lending business has been recorded in credit RWA. For a lawsuit a provision of 8 million was made in 2025; it was paid in 2026. The trading book lost 0.1 billion.</p>',
    mcq: [
      ['Case: before the acquisition, capital was:', ['108 million, irrespective of losses', '135 million', '300 million', '20 million'], 0, '12% × 0.9 billion; multiplier 1 in the first bucket.'],
      ['Case: the business indicator component after the acquisition is:', ['180 million', '168 million', '210 million', '252 million'], 0, '0.12 × 1 + 0.15 × 0.4 billion.'],
      ['Case: the fraud of 12 million in lending:', ['is excluded from loss data, since it is included in credit RWA', 'is counted twice', 'is a market risk', 'raises the business indicator'], 0, 'Avoids double counting.'],
      ['Case: the lawsuit enters the loss data in:', ['2025, with the provision', '2026, with the payment', 'both years', 'neither year'], 0, 'The accounting date decides, at the latest the legal provision.'],
      ['The trading loss of 0.1 billion contributes to the business indicator:', ['+0.1 billion', '−0.1 billion', '0', '+0.2 billion'], 0, 'Absolute value, as an indicator of activity.'],
      ['The multiplier equals 1 if:', ['the loss component equals the business indicator component', 'there are no losses', 'losses are 15% of income', 'the bank is large'], 0, 'ln(e − 1 + 1) = 1.'],
      ['If the loss component doubles starting from equality, the multiplier rises to:', ['about 1.24', '2.0', '1.5', '1.02'], 0, 'ln(1.718 + 1.741): increase at a decreasing rate.'],
      ['Which weakness of AMA was the main reason for its abolition?', ['Complexity and lack of comparability', 'Excessive simplicity', 'Missing internal data', 'Too low costs'], 0, 'Banks with similar risks held very different capital.'],
      ['Which item is part of the gross loss?', ['External legal expenses of an event', 'Insurance premiums', 'Costs of a new control system', 'General maintenance'], 0, 'Direct relation to the event is decisive.'],
      ['Insurance recoveries may be deducted:', ['only when payment has been received', 'as soon as claimed', 'never', 'if probable'], 0, 'Receivables do not count as recoveries.'],
      ['Which rule is correct for banks with a business indicator above 1 billion?', ['Ten years of high-quality loss data required', 'No loss data required', 'Only external data', 'Three years are always sufficient'], 0, 'Five years are allowed during the transition.'],
      ['The coefficient 18% applies to:', ['only that part of the business indicator above 30 billion', 'the whole indicator of large banks', 'trading income', 'losses above 30 million'], 0, 'Marginal rates, no jump at the limit.'],
    ],
    sum: {
      formulas: [['capital', T`$ORC=BIC\cdot ILM$`, T`$RWA=12.5\,ORC$`], ['component', '12% to 1 bn, 15% to 30 bn, 18% above', 'marginal'], ['multiplier', T`$\ln(e-1+(LC/BIC)^{0.8})$`, 'minimum 0.541'], ['loss component', T`$LC=15\cdot\overline{L}$`, 'ten years']],
      mistakes: [['18% on everything.', 'Marginal.'], ['Trading loss negative.', 'Absolute value.'], ['Payment date.', 'Accounting date.'], ['Expected recovery deducted.', 'Received only.']],
      terms: [['ILDC, SC, FC', 'three parts of the indicator'], ['IEA', 'interest-earning assets'], ['timing loss', 'error affecting periods of accounts'], ['suspense account', 'temporary booking'], ['divested', 'sold off']],
      goals: [['Business indicator', '<a href="#sm-ind">Part 1</a>, T1, P1, P3'], ['Loss component, multiplier', '<a href="#sm-los">Part 2</a>, T2, P4, P5'], ['Loss data', '<a href="#sm-dat">Part 3</a>, T4, T5'], ['Calculation, comparison', '<a href="#sm-cal">Part 4</a>, T3, P2']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/reforms">Basel III: Finalising Post-Crisis Reforms</a>. Next: <a href="#/frm2lq/liquidity">Liquidity Risk</a>.',
    },
    defs: { O: ['Operational risk capital', ''], B: ['Business indicator component', ''], I: ['Internal loss multiplier', ''], L: ['Loss component: 15 times average annual losses', ''], ii: ['Interest income', ''], ie: ['Interest expenses', ''], iea: ['Interest-earning assets', ''], di: ['Dividend income', ''], oi: ['Other operating income', ''], oe: ['Other operating expenses', ''], fi: ['Fee income', ''], fe: ['Fee expenses', ''], bi: ['Business indicator', ''] },
    symbols: [['ORC', 'O'], ['BIC', 'B'], ['ILM', 'I'], ['LC', 'L'], ['IEA', 'iea'], ['II', 'ii'], ['IE', 'ie'], ['DI', 'di'], ['OOI', 'oi'], ['OOE', 'oe'], ['FI', 'fi'], ['FE', 'fe'], ['BI', 'bi']],
    terms: [['marginal coefficients', 'Rates applying only to the part within the bucket.'], ['mis-selling', 'Selling unsuitable products.'], ['provision', 'Amount set aside for an expected payment.']],
  });
})();
