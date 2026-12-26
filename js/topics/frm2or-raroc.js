/* FRM Part II · Operational Risk and Resilience · Risk Capital Attribution and RAROC
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizCap(root) {
    caseLab(root, 'Which capital is meant?', 'Risk, economic, regulatory or book capital?', [
      ['Cushion against unexpected losses over a year at the bank’s chosen confidence level', 0, 'Risk capital', 'Calculated by the bank itself.'],
      ['Risk capital plus strategic capital such as goodwill', 1, 'Economic capital', 'Strategic investments must earn a return as well.'],
      ['8% of risk-weighted assets', 2, 'Regulatory capital', 'Standard rule of the supervisor.'],
      ['Shareholders’ equity according to the balance sheet', 3, 'Book capital', 'What is available, not what is needed.'],
      ['Portfolio at 99.95% confidence because an AA rating is the aim', 0, 'Risk capital', 'The rating determines the confidence level.'],
    ], ['Risk capital', 'Economic capital', 'Regulatory capital', 'Book capital']);
  }

  function vizRar(root) {
    const f = frame(root, 'RAROC calculator', 'Loan portfolio, amounts in millions.');
    const r = slider(f.ctr, { label: 'Income (interest and fees)', min: 50, max: 150, step: 1, value: 96, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Funding costs', min: 0, max: 100, step: 1, value: 50, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Operating costs', min: 0, max: 50, step: 1, value: 15, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Expected loss', min: 0, max: 50, step: 1, value: 10, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Economic capital', min: 50, max: 400, step: 5, value: 150, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Risk-free rate on capital', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Beta of the activity', min: 0, max: 2.5, step: 0.1, value: 1.2, format: n1 }, upd);
    function upd() {
      const t = 0.25, z = k.value * i.value, g = r.value - u.value - c.value - e.value + z, x = g * (1 - t), q = x / k.value, h = i.value + b.value * 0.06, a = q - b.value * 0.06, m = Math.max(q, h, 0.01) * 1.15;
      f.plot.innerHTML = bars([{ label: 'RAROC', off: 0, w: Math.max(0, 100 * q / m), color: q > h ? C1 : C2, text: p1(q) }, { label: 'Required (CAPM)', off: 0, w: 100 * h / m, color: MUTED, text: p1(h) }]);
      f.out.innerHTML = `<span>RAROC <b>${p1(q)}</b>, adjusted <b>${p1(a)}</b> against risk-free ${p1(i.value)}</span><span>${a > i.value ? '<b>Creates value</b>' : '<b>Destroys value</b>'}</span>`;
      explain(f.calc, [['Tax rate 25%, market risk premium 6%:', T`\frac{(${r.value} - ${u.value} - ${c.value} - ${e.value} + ${F(z, 1)})\cdot 0.75}{${k.value}} = ${P(q, 2)}`], ['Adjusted for the risk of the activity:', T`${P(q, 2)} - ${F(b.value, 1)}\cdot 6\% = ${P(a, 2)}`], ['Expected loss is a cost, not a risk: it is in the numerator. Unexpected loss determines the denominator.', null]]);
    }
    upd();
  }

  function vizHur(root) {
    const f = frame(root, 'One hurdle for all, or adjusted for risk?', 'Projects with different betas. A single hurdle accepts wrong ones and rejects right ones.');
    const h = slider(f.ctr, { label: 'Single hurdle rate', min: 0.04, max: 0.18, step: 0.005, value: 0.1, format: p1 }, upd);
    const rf = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Market risk premium', min: 0.02, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    const D = [[0.4, 0.075], [0.7, 0.092], [0.9, 0.06], [1.2, 0.128], [1.5, 0.108], [1.8, 0.13], [2.1, 0.17]];
    function upd() {
      const q = D.map(d => [d[1] > h.value, d[1] > rf.value + d[0] * p.value]), w1 = q.filter(x => x[0] && !x[1]).length, w2 = q.filter(x => !x[0] && x[1]).length;
      draw(f.plot, { height: 210, x: { domain: [0, 2.4], label: 'Beta', format: n1 }, y: { domain: [0, 0.28], label: 'RAROC', format: p0 }, legend: [{ label: 'required by CAPM', color: C1 }, { label: 'single hurdle', color: C2 }], series: [{ type: 'line', data: [[0, rf.value], [2.4, rf.value + 2.4 * p.value]], color: C1, width: 3 }, { type: 'hline', value: h.value, color: C2 }, { type: 'points', data: D.filter((d, i) => q[i][0] === q[i][1]), color: MUTED, r: 6 }, { type: 'points', data: D.filter((d, i) => q[i][0] !== q[i][1]), color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Wrongly accepted: <b>${w1}</b></span><span>Wrongly rejected: <b>${w2}</b></span>`;
      explain(f.calc, [['Risk capital covers total risk up to a confidence level; shareholders are paid for systematic risk. So two activities with the same RAROC are not equally good. Required return for beta 1.5:', T`${P(rf.value, 1)} + 1.5\cdot ${P(p.value, 1)} = ${P(rf.value + 1.5 * p.value, 1)}`]]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'Trading risk over a year: core risk level', 'A trading position can be reduced. How much one-year capital does it need?');
    const v = slider(f.ctr, { label: 'Daily risk now (million)', min: 1, max: 20, step: 0.5, value: 10, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Core level: still necessary to stay in business', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Days needed for reduction', min: 1, max: 100, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const X = [], g = t => t >= d.value ? v.value * c.value : v.value * (1 - (1 - c.value) * t / d.value); let s = 0; for (let t = 0; t < 252; t++) { s += g(t) ** 2; X.push([t, g(t)]); } const K = Math.sqrt(s), A = v.value * Math.sqrt(252);
      draw(f.plot, { height: 160, x: { domain: [0, 252], label: 'Trading day', format: n0 }, y: { domain: [0, v.value * 1.1], label: 'Daily risk', format: n0 }, series: [{ type: 'area', data: X, color: C1 }, { type: 'line', data: X, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Capital: <b>${n0(K)} million</b></span><span>Without reduction: ${n0(A)}</span>`;
      explain(f.calc, [['Variances of the days are added:', T`\sqrt{\textstyle\sum_{t} v_t^2} = ${F(K, 0)} \;\lt\; ${F(v.value, 1)}\sqrt{252} = ${F(A, 0)}`], ['Credit risk is usually measured over a year. Taking ten days for trading but a year for loans would make trading look too attractive.', null]]);
    }
    upd();
  }

  function vizDiv(root) {
    const f = frame(root, 'Who receives the diversification benefit?', 'Two business units A and B.');
    const a = slider(f.ctr, { label: 'Capital of A alone', min: 10, max: 200, step: 5, value: 80, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Capital of B alone', min: 10, max: 200, step: 5, value: 60, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -0.5, max: 1, step: 0.05, value: 0.1, format: h2 }, upd);
    const p = slider(f.ctr, { label: 'Profit of A', min: 0, max: 40, step: 0.5, value: 9, format: n1 }, upd);
    function upd() {
      const K = Math.sqrt(a.value ** 2 + b.value ** 2 + 2 * r.value * a.value * b.value), S = a.value + b.value, ma = Math.max(0.5, K - b.value), mb = K - a.value, dA = K * a.value / S;
      f.plot.innerHTML = table(['', 'A', 'B', 'Sum', 'RAROC of A'], [['Stand-alone', n0(a.value), n0(b.value), n0(S), p1(p.value / a.value)], ['Fully diversified (pro rata)', n1(dA), n1(K - dA), n1(K), p1(p.value / dA)], ['Marginal', n1(K - b.value), n1(mb), n1(K - b.value + mb), K - b.value > 0 ? p1(p.value / ma) : 'capital is released']], [1]);
      f.out.innerHTML = `<span>Together: <b>${n1(K)}</b>, benefit <b>${p0(1 - K / S)}</b></span>`;
      explain(f.calc, [['Together:', T`\sqrt{${a.value}^2 + ${b.value}^2 + 2\cdot ${FP(r.value, 2)}\cdot ${a.value}\cdot ${b.value}} = ${F(K, 1)}`], ['Marginal capital of A = together − B alone:', T`${F(K, 1)} - ${b.value} = ${F(K - b.value, 1)}`], ['Limits: with correlation 1 the sum, with 0 the root of the squares. Pro rata adds up to the total: suitable for measuring performance. Marginal capital: suitable for decisions on entry and exit, since that much is actually released.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/raroc', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 18',
    title: 'Risk Capital Attribution and RAROC',
    lead: 'The trading department earned 40 million, the mortgage department 30. Who deserves the bigger bonus? The question cannot be answered until one knows how much capital each put at risk. RAROC divides profit by risk capital and thereby makes a loan and an option comparable. In its simplicity lie its success and its traps: almost everything depends on how the denominator is calculated.',
    tex: T`\text{RAROC} = \frac{\htmlClass{c-beta}{\text{income} - \text{costs} - EL + r_f\,EC}}{\htmlClass{c-prem}{EC}}`,
    legend: [['c-beta', 'expected risk-adjusted profit'], ['c-prem', 'economic capital']],
    story: [
      ['ra-cap', '<path d="M60 8 L98 20 V36 C98 50 78 58 60 62 C42 58 22 50 22 36 V20 Z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M46 34 L56 44 L76 24" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Risk capital', 'For the unexpected'],
      ['ra-rar', '<path d="M30 32 H90" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="15" r="8" fill="var(--hero-accent)"/><rect x="40" y="42" width="40" height="14" fill="currentColor"/>', 'RAROC', 'Profit per unit of risk'],
      ['ra-hur', '<path d="M16 56 V20 M104 56 V20 M16 28 H104" stroke="currentColor" stroke-width="6"/><path d="M36 54 C44 4 76 4 84 54" fill="none" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="7 5"/>', 'Hurdle rate', 'How high must one jump?'],
      ['ra-div', '<circle cx="46" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="74" cy="32" r="22" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Diversification', 'Who gets the benefit?'],
    ],
    secs: [
      ['ra-theory', '0. Theory', 'Profit needs a denominator', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Expected loss (EL)</b><p>Average loss: a cost of business, covered by price and provisions.</p></div>
<div><b>Unexpected loss</b><p>Deviation above the average, up to a confidence level: covered by capital.</p></div>
<div><b>Economic capital</b><p>Risk capital plus strategic risk capital. Often used as a synonym of risk capital.</p></div>
<div><b>Strategic capital</b><p>Goodwill and burned-out capital, that is initial investments in uncertain projects.</p></div>
<div><b>RAROC</b><p>Risk-adjusted return on capital.</p></div>
<div><b>Hurdle rate</b><p>Minimum return on capital.</p></div>
<div><b>EVA, NIACC</b><p>Economic value added; net income after capital charge: amounts instead of percentages.</p></div>
<div><b>Transfer price</b><p>Internal interest at which treasury lends to business units.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Bankers Trust in New York developed RAROC in the late 1970s to compare loans with trading. In the 1980s it helped the bank turn from a conventional lender into a trading house; its later scandals with derivatives showed that a good metric is no substitute for a good culture. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: capital is rented</h3>
<p>Business units borrow the bank’s capital and must earn its rent. Whoever takes twice as much risk needs twice as much capital and must earn twice as much.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Risk capital can be measured.</b> At 99.95% it is based on hardly any data.</p>
<p><b>2. One horizon for all.</b> Usually a year; trading risks must be converted.</p>
<p><b>3. Allocation is a convention.</b> There is no uniquely correct distribution of a joint benefit.</p>
</div>`],
      ['ra-cap', '1. Risk capital', 'For the unexpected', T`
<viz vizCap>
<h3>Why is economic capital particularly important to banks?</h3>
<ol><li>Capital absorbs shocks and maintains trust: customers are also creditors.</li><li>Banks are opaque: outsiders cannot judge risks, so a sign of strength is needed.</li><li>They work with high leverage; a small loss is a large proportion of equity.</li><li>Capital is expensive (taxes, agency costs), therefore neither too much nor in the wrong place.</li></ol>
<h3>What is it used for?</h3>
<p>Performance measurement and remuneration; entry and exit decisions; pricing of transactions; capital budgeting; communication with supervisors and rating agencies.</p>`],
      ['ra-rar', '2. RAROC', 'Profit per unit of risk', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">RAROC after tax</span>$$\frac{(\text{revenue}-\text{costs}-EL+r_f\cdot EC\pm\text{transfers})(1-t)}{EC}$$</div></div>
<viz vizRar>
<table class="t"><thead><tr><th>Component</th><th>Remark</th></tr></thead><tbody>
<tr><td>Revenue</td><td>expected, if RAROC is used for planning; realised for performance</td></tr>
<tr><td>Expected loss</td><td>smooths: an average instead of random actual defaults</td></tr>
<tr><td>Return on capital</td><td>economic capital is invested free of risk</td></tr>
<tr><td>Transfers</td><td>payments between units, for example for hedges; overhead</td></tr>
</tbody></table>
<h3>Relatives</h3>
<table class="t"><thead><tr><th>Measure</th><th>Definition</th></tr></thead><tbody>
<tr><td>ROC</td><td>after-tax profit / regulatory capital</td></tr>
<tr><td>RORAC, RAROC</td><td>adjustment in the denominator, or in both</td></tr>
<tr><td>RORAA, RAROA</td><td>with (risk-weighted) assets instead of capital</td></tr>
<tr><td>EVA, NIACC</td><td>profit after tax − capital × hurdle rate</td></tr>
<tr><td>Sharpe ratio</td><td>excess return / volatility</td></tr>
</tbody></table>
<h3>Three awkward choices</h3>
<viz vizTime>
<ul><li><b>Horizon:</b> one year; for illiquid positions longer.</li><li><b>Default probability:</b> point-in-time for pricing and short-term management, through the cycle for capital and long-term decisions, so that requirements do not fluctuate.</li><li><b>Confidence level:</b> consistent with the rating targeted: AA approximately 99.95 to 99.97%. For internal comparison a lower level is more reliable; the ranking may change with it, since option sellers appear harmless at 95%.</li></ul>`],
      ['ra-hur', '3. Hurdle rate', 'How high must one jump?', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Weighted cost of equity</span>$$h = \frac{CE\cdot r_{CE} + PE\cdot r_{PE}}{CE + PE}$$</div><div class="fcard"><span class="flabel">CAPM</span>$$r_{CE} = r_f + \beta_{CE}(R_M - r_f)$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Adjusted RAROC</span>$$RAROC - \beta_E(R_M - r_f) \gt r_f$$</div></div>
<viz vizHur>
<p>CE and PE are market values of common and preferred equity. If the aim is a positive net present value, the adjusted version is right: it corrects each activity for its own systematic risk.</p>`],
      ['ra-div', '4. Diversification', 'Who gets the benefit?', T`
<viz vizDiv>
<deal dealCap>
<table class="t"><thead><tr><th>Question</th><th>Suitable capital</th></tr></thead><tbody>
<tr><td>How good was this manager?</td><td>stand-alone, or fully diversified; the latter depends on what other units do</td></tr>
<tr><td>Shall we enter or leave this business?</td><td>marginal</td></tr>
<tr><td>What does this loan cost?</td><td>fully diversified, additionally marginal for large ones</td></tr>
</tbody></table>
<p>Marginal capital for all units adds up to less than the total: profits would look too good if used alone for performance.</p>
<h3>Introducing it</h3>
<ul><li>support and understanding by top management;</li><li>explanations and dialogue: units must recognise their own numbers;</li><li>integrity of data and process, reconciled with accounting;</li><li>combine with qualitative judgement: strategic value, quality of earnings;</li><li>use it: limits, bonuses and capital must actually follow the results.</li></ul>
<p>Previously: <a href="#/frm2or/ecframeworks">Economic capital frameworks</a>, <a href="#/frm1fd/transfer">Risk transfer</a>, <a href="#/frm2cr/portfolio">Credit portfolio</a>.</p>`],
      ['ra-prac', 'In practice', 'Annual review of business units', T`
<ol class="steps">
<li><b>Collect</b><span class="who">finance</span><p>Income of 12 units, reconciled with the accounts.</p></li>
<li><b>Transfer prices</b><span class="who">treasury</span><p>Each loan financed at matching maturity.</p></li>
<li><b>Capital</b><span class="who">risk</span><p>99.95%, one year; stand-alone 6.2 billion, together 4.1.</p></li>
<li><b>Allocate</b><span class="who">committee</span><p>Pro rata for performance.</p></li>
<li><b>Calculate</b><span class="who">controlling</span><p>RAROC from 3 to 24%, hurdle 10%.</p></li>
<li><b>Question</b><span class="who">committee</span><p>24%: option sellers in a calm year.</p></li>
<li><b>Decide</b><span class="who">board</span><p>Leasing 3%: marginal capital only 20 million; raise prices instead of leaving.</p></li>
<li><b>Remunerate</b><span class="who">HR</span><p>Bonus depends on adjusted profit; half deferred.</p></li>
</ol>`],
    ],
    deals: { dealCap: { w: 740, h: 270, aria: 'Allocation of capital to units', nodes: { S: { x: 105, y: 135, label: 'Shareholders', sub: 'expect 10%', kind: 'mkt', w: 150 }, B: { x: 370, y: 135, label: 'Bank', sub: 'capital 105', kind: 'bank', w: 140 }, X: { x: 635, y: 65, label: 'Unit A', sub: 'alone 80', kind: 'me', w: 140 }, Y: { x: 635, y: 210, label: 'Unit B', sub: 'alone 60', kind: 'me', w: 140 } }, edges: [{ from: 'S', to: 'B', label: '', color: 'c1' }, { from: 'B', to: 'X', label: '60', color: 'c1' }, { from: 'B', to: 'Y', label: '45', color: 'c1' }], caption: 'Alone the units would need 140, together 105. Allocated pro rata: 60 and 45. Marginal: 45 and 25, only 70 in total.' } },
    viz: { vizCap, vizRar, vizHur, vizTime, vizDiv },
    qa: [
      ['Distinguish risk capital, economic capital and regulatory capital.', 'Risk capital is the cushion against unexpected losses at a confidence level over a horizon, calculated by the bank. Economic capital adds strategic risk capital such as goodwill and burned-out capital; the terms are often used synonymously. Regulatory capital follows supervisory rules intended for an average bank. Banks hold the higher of them and allocate internally according to economic capital.', ['unexpected loss', 'strategic capital', 'standard rule']],
      ['How is RAROC calculated and used in capital budgeting?', 'Expected risk-adjusted net income, that is revenues less costs, expected loss and taxes plus the return on economic capital, is divided by economic capital. A project is accepted if RAROC exceeds the hurdle rate, the after-tax weighted average cost of equity. Because one hurdle ignores differences in systematic risk, adjusted RAROC subtracts beta times the market premium and is compared with the risk-free rate.', ['numerator', 'denominator', 'hurdle, adjusted']],
      ['Which problems arise from horizon, default probability and confidence level?', 'Credit risk is measured over a year, market risk over days; trading risk is converted using time to reduce to a core level. Point-in-time probabilities suit pricing, through-the-cycle suit capital and strategic decisions. The confidence level follows the desired rating; a different level can change the ranking of units with skewed risks, and at very high levels estimates are uncertain.', ['core risk level', 'PIT vs TTC', 'rating']],
      ['How should diversification benefits be allocated?', 'Stand-alone capital ignores benefits; fully diversified capital allocates the benefit, commonly pro rata, and adds up to the total; marginal capital is the additional capital required by a unit and in total understates the bank’s capital. Performance is measured with stand-alone or fully diversified, entry and exit decisions with marginal capital.', ['three concepts', 'adds up', 'purpose']],
      ['Which practices support implementation of RAROC?', 'Commitment of senior management, communication and education, continuous consultation with business units, integrity of data and calculations with agreement to accounting, combination with qualitative factors such as strategic importance and quality of earnings, and active capital management in which limits, budgets and bonuses follow the results.', ['commitment', 'integrity', 'qualitative factors', 'active use']],
    ],
    probs: [
      ['RAROC (4 points)', 'Income 96, funding 50, operating costs 15, expected loss 10, economic capital 150 invested at 3%, tax 25%. RAROC?', [
        ['Return on capital', T`$$4.5$$`],
        ['Before tax', T`$$96 - 50 - 15 - 10 + 4.5 = 25.5$$`],
        ['RAROC', T`$$25.5\cdot 0.75/150 = 12.75\%$$`]]],
      ['Adjusted RAROC (3 points)', 'Beta 1.2, market premium 6%, risk-free 3%. Accept?', [
        ['Adjusted', T`$$12.75 - 7.2 = 5.55\%$$`],
        ['Decision', T`$$5.55\% \gt 3\%:\ \text{accept}$$`]]],
      ['Hurdle rate (3 points)', 'Common equity 9 billion, beta 1.3, risk-free 3%, premium 6%; preferred 1 billion at 6%.', [
        ['Common', T`$$3 + 7.8 = 10.8\%$$`],
        ['Weighted', T`$$0.9\cdot 10.8 + 0.1\cdot 6 = 10.32\%$$`]]],
      ['Marginal capital (3 points)', 'A alone 80, B alone 60, together 105. A earns 5.4 after tax, hurdle 10%. Performance (pro rata) and exit decision?', [
        ['Pro rata', T`$$5.4/60 = 9\%:\ \text{below the hurdle}$$`],
        ['Marginal', T`$$5.4/45 = 12\%:\ \text{stay}$$`],
        ['Reason', 'Leaving releases only 45 but loses 5.4.']]],
      ['EVA (2 points)', 'Profit after tax 19.125, capital 150, hurdle 10.2%. Economic value added?', [
        ['Result', T`$$19.125 - 15.3 = 3.8$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Corvin has three units. Trading: after-tax profit 24, capital 120 (measured over ten days). Mortgages: 18, capital 150 (one year). Leasing: 6, stand-alone 90, marginal 40, pro rata 65. Single hurdle 10%. Trading sells options far out of the money; at a confidence level of 95% it needs 30, at 99.95% it needs 400. The board wants to close leasing and double trading.</p>',
    mcq: [
      ['Case: comparing trading and mortgages is misleading because:', ['their capital is based on different horizons', 'profits are after tax', 'mortgages have collateral', 'the hurdle is the same'], 0, 'Ten days against a year makes trading appear to use less capital.'],
      ['Case: closing leasing on economic grounds would be:', ['wrong, as 6 on marginal capital of 40 is 15%', 'right, as 6/90 is 6.7%', 'right, as 6/65 is 9.2%', 'irrelevant'], 0, 'For exit decisions only the released capital counts.'],
      ['Case: with annual capital of 400, trading has a RAROC of:', ['6%', '20%', '80%', '2.4%'], 0, '24 / 400: below the hurdle instead of far above.'],
      ['Case: the ranking changes with the confidence level because:', ['option sellers have rare but very large losses', 'mortgages have none', 'the hurdle depends on it', 'taxes vary'], 0, 'At 95% the tail is invisible.'],
      ['In RAROC, expected loss belongs to:', ['the numerator, as a cost', 'the denominator', 'both', 'neither'], 0, 'Capital covers only the unexpected.'],
      ['Which is part of strategic risk capital?', ['Goodwill and burned-out capital', 'Expected loss', 'Deposits', 'Loan loss reserves'], 0, 'Together with risk capital it forms economic capital in the broad sense.'],
      ['The use of a single hurdle rate for all activities leads to:', ['acceptance of high-beta projects with too low a return', 'always correct decisions', 'rejection of all risky projects', 'lower capital'], 0, 'And rejection of low-beta projects that create value.'],
      ['Through-the-cycle default probabilities are preferred for:', ['economic capital and strategic decisions', 'pricing short-term loans', 'daily monitoring', 'valuation of credit derivatives'], 0, 'Otherwise capital would jump with the business cycle.'],
      ['Sum of the marginal capital of all units compared with total capital is:', ['usually lower', 'always the same', 'always higher', 'zero'], 0, 'Benefits are counted several times.'],
      ['Which correlation gives total capital as the square root of the sum of squares?', ['0', '1', '−1', '0.5'], 0, 'With 1 it is the simple sum.'],
      ['A return on economic capital is added in the numerator because:', ['the capital is invested in safe assets', 'taxes are refunded', 'the regulator pays interest', 'it lowers risk'], 0, 'Economic capital does not fund the activity in this approach.'],
      ['Which adjustment avoids understating trading risk over a year?', ['Time to reduce to a core risk level', 'Omission of weekends', 'Lower confidence level', 'Deduction of expected loss twice'], 0, 'It takes account of active reduction, but not down to zero.'],
    ],
    sum: {
      formulas: [['RAROC', T`$\tfrac{(R-C-EL+r_fEC)(1-t)}{EC}$`, ''], ['adjusted', T`$RAROC-\beta_E(R_M-r_f)$`, 'against the risk-free rate'], ['EVA', T`$\text{profit}-h\cdot EC$`, ''], ['together', T`$\sqrt{A^2+B^2+2\rho AB}$`, 'two units']],
      mistakes: [['EL in capital.', 'In the numerator.'], ['Exit by pro rata capital.', 'Marginal.'], ['Marginal adds up.', 'Less than total.'], ['10 days = 1 year.', 'Common horizon.']],
      terms: [['RAPM', 'risk-adjusted performance measures'], ['burned-out capital', 'start-up investment with uncertain outcome'], ['core risk level', 'risk kept to stay in business'], ['PIT', 'point in time'], ['TTC', 'through the cycle']],
      goals: [['Capital concepts, uses', '<a href="#ra-cap">Part 1</a>, T1'], ['RAROC, horizon, PD, confidence', '<a href="#ra-rar">Part 2</a>, T2, T3, P1, P5'], ['Hurdle rate, adjusted RAROC', '<a href="#ra-hur">Part 3</a>, P2, P3'], ['Diversification, implementation', '<a href="#ra-div">Part 4</a>, T4, T5, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/bankstress">Stress Testing Banks</a>. Next: <a href="#/frm2or/ecframeworks">Range of Practices in Economic Capital Frameworks</a>.',
    },
    defs: { EC: ['Economic capital', ''], EL: ['Expected loss', ''], rf: ['Risk-free rate', ''], RM: ['Expected return of the market', ''], b: ['Beta of the activity’s equity', ''], h: ['Hurdle rate', ''], t: ['Tax rate', ''], CE: ['Market value of common equity', ''], PE: ['Market value of preferred equity', ''], rho: ['Correlation between units', ''] },
    symbols: [[T`\beta_{CE}`, 'b'], [T`\beta_E`, 'b'], ['r_f', 'rf'], ['R_M', 'RM'], ['EC', 'EC'], ['EL', 'EL'], ['CE', 'CE'], ['PE', 'PE'], [T`\rho`, 'rho'], ['h', 'h'], ['t', 't']],
    terms: [['goodwill', 'Purchase price above the value of net assets.'], ['agency costs', 'Costs from diverging interests of managers and owners.'], ['preferred', 'Shares with priority for dividends.']],
  });
})();
