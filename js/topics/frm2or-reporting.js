/* FRM Part II · Operational Risk and Resilience · Risk Reporting
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizAud(root) {
    caseLab(root, 'Who needs to know this?', 'Monitor, act or decide?', [
      ['Number of failed log-ins today in the branch system', 0, 'Business line', '“Know to monitor”: detailed and frequent.'],
      ['Automation of reconciliation needs 300,000 from the shared budget', 1, 'Operational risk committee', '“Know to act”: measures across units.'],
      ['Cyber risk will exceed risk appetite next year', 2, 'Board risk committee', '“Know to decide”: strategy and appetite.'],
      ['Internal audit found the self-assessment process ineffective', 3, 'Audit committee', 'Assurance about the framework itself.'],
      ['List of all 412 minor cash differences', 0, 'Business line', 'Aggregated to one number further up.'],
      ['Near miss: a payment of 90 million was stopped at the last moment', 2, 'Board risk committee', 'Escalated unabridged in spite of zero loss.'],
    ], ['Business line', 'Operational risk committee', 'Board risk committee', 'Audit committee']);
  }

  function vizAvg(root) {
    const f = frame(root, 'What the average conceals', 'Waiting time at 60 branches (minutes).');
    const b = slider(f.ctr, { label: 'Number of problem branches', min: 0, max: 15, step: 1, value: 4, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Waiting time there', min: 5, max: 90, step: 5, value: 55, format: n0 }, upd);
    function upd() {
      const R = rng(4), X = Array.from({ length: 60 }, (_, i) => Math.max(0.5, i < b.value ? h.value + 4 * normal(R) : 6 + 1.6 * normal(R))), S = [...X].sort((x, y) => x - y), m = mean(X), md = (S[29] + S[30]) / 2, H = hist(X, 0, 100, 40);
      draw(f.plot, { height: 180, x: { domain: [0, 100], label: 'Minutes', format: n0 }, y: { domain: [0, H.max * 1.05], label: 'Branches', format: () => '' }, series: [{ type: 'area', data: H.pts, color: C1 }, { type: 'vline', value: m, color: C2 }, { type: 'vline', value: md, color: MUTED }] });
      f.out.innerHTML = `<span>Average <b>${n1(m)}</b>, median <b>${n1(md)}</b>, maximum <b>${n0(S[59])}</b></span><span>Branches above 20 minutes: <b>${X.filter(x => x > 20).length}</b></span>`;
      explain(f.calc, [['An average of a few minutes looks harmless and describes hardly any branch. Better: “56 of 60 branches under 10 minutes; four exceed 45: see list.”', null]]);
    }
    upd();
  }

  function vizCon(root) {
    const f = frame(root, 'Few events, most of the loss', 'Own portfolio of 1,000 events.');
    const D = [['20 to 100 thousand', 580, 0.045], ['100 thousand to 1 million', 350, 0.3], ['1 to 10 million', 65, 3], ['over 10 million', 5, 60]];
    const s = D.map((d, i) => slider(f.ctr, { label: `Events ${d[0]}`, min: 0, max: [1000, 600, 200, 20][i], step: [10, 10, 5, 1][i], value: d[1], format: n0 }, upd));
    let k = 0; button(f, 'By number', () => { k = 0; upd(); }); button(f, 'By amount', () => { k = 1; upd(); });
    function upd() {
      const X = D.map((d, i) => [s[i].value, s[i].value * d[2]]), T0 = [0, 1].map(j => Math.max(1e-9, X.reduce((a, x) => a + x[j], 0)));
      f.plot.innerHTML = bars(X.map((x, i) => ({ label: D[i][0], off: 0, w: 100 * x[k] / T0[k], color: k ? C2 : C1, text: p1(x[k] / T0[k]) })));
      f.out.innerHTML = `<span>Largest class: <b>${p1(X[3][0] / T0[0])}</b> of events, <b>${p0(X[3][1] / T0[1])}</b> of losses</span><span>Smallest: ${p0(X[0][0] / T0[0])} and ${p0(X[0][1] / T0[1])}</span>`;
      explain(f.calc, [['Report large events one by one with cause and measures. Report small ones in total, since they are a predictable cost of doing business.', T`5\cdot 60 = 300\ \text{million of}\ 626\quad(\text{starting values})`]]);
    }
    upd();
  }

  function vizAgg(root) {
    const f = frame(root, 'Aggregating ratings', 'Five suppliers with colours: 1 green, 2 yellow, 3 amber, 4 red.');
    const N = ['Cleaning', 'Printing', 'Cloud (critical)', 'Call centre', 'Archive'], w0 = [1, 1, 6, 2, 1], S = N.map((n, i) => slider(f.ctr, { label: n, min: 1, max: 4, step: 1, value: [1, 1, 4, 2, 1][i], format: v => ['', 'green', 'yellow', 'amber', 'red'][v] }, upd));
    function upd() {
      const v = S.map(s => s.value), avg = mean(v), wa = v.reduce((a, x, i) => a + x * w0[i], 0) / 11, mx = Math.max(...v), nm = x => ['', 'green', 'yellow', 'amber', 'red'][Math.round(x)];
      f.plot.innerHTML = table(['Method', 'Result', 'Message to the board'], [['Average', `${n1(avg)}`, `<b>${nm(avg)}</b>`], ['Weighted by importance', n1(wa), `<b>${nm(wa)}</b>`], ['Worst case', n0(mx), `<b>${nm(mx)}</b>`], ['Distribution', `${[1, 2, 3, 4].map(c => v.filter(x => x === c).length).join(' / ')}`, `${v.filter(x => x >= 3).length} need attention: ${v.map((x, i) => x >= 3 ? N[i] : '').filter(Boolean).join(', ') || 'none'}`]]);
      f.out.innerHTML = `<span>Average says <b>${nm(avg)}</b>, worst case <b>${nm(mx)}</b></span>`;
      explain(f.calc, [['Averages of colours are not even mathematically permitted: the distance between green and yellow is not that between amber and red. Worst case is cautious but turns everything red with many entries. The distribution with names is the most honest.', null]]);
    }
    upd();
  }

  function vizTre(root) {
    const f = frame(root, 'Alarm level or trend?', 'Overdue audit points over 12 months.');
    const s = slider(f.ctr, { label: 'Change per month', min: -1, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    const v = slider(f.ctr, { label: 'Random fluctuation', min: 0, max: 5, step: 0.5, value: 1.5, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Threshold', min: 5, max: 30, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const R = rng(8), X = Array.from({ length: 12 }, (_, i) => [i + 1, Math.max(0, 6 + s.value * i + v.value * normal(R))]), mx = 6.5, my = mean(X.map(x => x[1])), b = X.reduce((a, x) => a + (x[0] - mx) * (x[1] - my), 0) / 143, e = my + b * (12 - mx), k = b > 0 ? (t.value - e) / b : Infinity;
      draw(f.plot, { height: 180, x: { domain: [1, 18], label: 'Month', format: n0 }, y: { domain: [0, 45], label: 'Overdue points', format: n0 }, series: [{ type: 'line', data: [[1, my + b * (1 - mx)], [18, Math.max(0, my + b * (18 - mx))]], color: MUTED, dash: '5 5', width: 2 }, { type: 'line', data: X, color: C1, width: 3 }, { type: 'hline', value: t.value, color: C2 }] });
      f.out.innerHTML = `<span>Trend: <b>${n2(b)}</b> a month</span><span>${e >= t.value ? '<b>Threshold already reached</b>' : k < 12 ? `Threshold reached in about <b>${n1(k)} months</b>` : 'No breach in sight'}</span>`;
      explain(f.calc, [['Extrapolate the trend line:', T`\frac{${t.value} - ${F(e, 1)}}{${F(b, 2)}} ${b > 0.001 ? `= ${F(k, 1)}` : T`\ \text{(no rise)}`}`], ['Green with a rising trend deserves more attention than stable yellow.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/reporting', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 6',
    title: 'Risk Reporting',
    lead: 'A report of three hundred pages has one certain effect: nobody reads it. A page full of averages has another: everybody is reassured. Reporting is the art of leaving out the right things. The measure of a good report is not its completeness but the decision taken afterwards.',
    tex: T`\text{value of information} \gt \htmlClass{c-beta}{\text{cost}}\ \text{and}\ \text{it changes}\ \htmlClass{c-prem}{\text{decisions}}`,
    legend: [['c-beta', 'collecting, checking'], ['c-prem', 'or confirms them']],
    story: [
      ['rp-com', '<path d="M60 6 L104 56 H16 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M44 24 H76 M30 40 H90" stroke="currentColor" stroke-width="4"/><path d="M60 8 L73 23 H47 Z" fill="var(--hero-accent)"/>', 'Committees', 'The higher, the shorter'],
      ['rp-con', '<rect x="24" y="6" width="72" height="52" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="38" cy="20" r="5" fill="var(--hero-accent)"/><circle cx="38" cy="34" r="5" fill="currentColor"/><circle cx="38" cy="48" r="5" fill="currentColor"/><path d="M50 20 H86 M50 34 H86 M50 48 H86" stroke="currentColor" stroke-width="4"/>', 'Contents', 'Seven parts of a report'],
      ['rp-los', '<rect x="14" y="8" width="18" height="48" fill="currentColor"/><rect x="38" y="30" width="18" height="26" fill="currentColor"/><rect x="62" y="48" width="18" height="8" fill="currentColor"/><rect x="86" y="54" width="18" height="3" fill="currentColor"/><circle cx="95" cy="30" r="13" fill="var(--hero-accent)"/>', 'Loss data', 'Averages deceive'],
      ['rp-ext', '<rect x="10" y="20" width="40" height="34" fill="none" stroke="currentColor" stroke-width="5"/><path d="M56 37 H84 M76 28 L86 37 L76 46" stroke="var(--hero-accent)" stroke-width="6" fill="none"/><circle cx="102" cy="37" r="9" fill="currentColor"/>', 'External reports', 'Regulators and public'],
    ],
    secs: [
      ['rp-theory', '0. Theory', 'Saying the right thing briefly', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Monitoring</b><p>Continuous observation in the business.</p></div>
<div><b>Reporting</b><p>Selected information for recipients who decide.</p></div>
<div><b>Escalation</b><p>Passing on an item unabridged.</p></div>
<div><b>Aggregation</b><p>Summarising many items.</p></div>
<div><b>Top risks</b><p>Usually ten, with owner and outlook.</p></div>
<div><b>Risk outlook</b><p>Rising, stable, falling.</p></div>
<div><b>Outlier</b><p>Value far from the others; here usually the message.</p></div>
<div><b>So what?</b><p>Test question for every figure.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>On 27 January 1986 engineers warned against launching the space shuttle Challenger in the cold. Their thirteen slides showed the damage found earlier, but nowhere damage against temperature in one picture. The next day seven people died. The statistician Edward Tufte made it the most famous example of information that was available and did not arrive. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: monitor, act, decide</h3>
<p>Each level receives only what it needs for its task. Going upwards the volume shrinks and importance grows; major risks and near misses pass through without being smoothed.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Bad news travels upwards.</b> Every level softens a little: direct access of the risk function to the board is a remedy.</p>
<p><b>2. Data are comparable.</b> Common definitions and taxonomy are necessary.</p>
<p><b>3. Recipients read it.</b></p>
</div>`],
      ['rp-com', '1. Committees', 'The higher, the shorter', T`
<viz vizAud>
<table class="t"><thead><tr><th>Recipient</th><th>Receives</th><th>Frequency</th></tr></thead><tbody>
<tr><td>Business lines, risk champions</td><td>all indicators, events, open measures; comparison with other units</td><td>daily to monthly</td></tr>
<tr><td>Operational risk committee</td><td>deviations, measures, budgets</td><td>monthly to quarterly</td></tr>
<tr><td>Executive committee</td><td>execution of the framework, major events, status of measures</td><td>quarterly</td></tr>
<tr><td>Board risk committee</td><td>top risks against appetite, major events, outlook</td><td>quarterly</td></tr>
<tr><td>Audit committee</td><td>effectiveness of controls and framework</td><td>quarterly</td></tr>
</tbody></table>
<deal dealUp>`],
      ['rp-con', '2. Contents', 'Seven parts of a report', T`
<ol><li>Top risks and outlook, emerging risks.</li><li>Heat map or risk register.</li><li>Indicators for risk appetite.</li><li>Key risk indicators and open issues.</li><li>Events and near misses.</li><li>Measures and their progress.</li><li>Benchmarks: over time, between units, with peers.</li></ol>
<viz vizTre>
<viz vizAgg>
<h3>Three rules</h3>
<p>Information must be worth more than it costs; its use must be known beforehand; it must be able to influence a decision, even if that is “carry on”.</p>`],
      ['rp-los', '3. Loss data', 'Averages deceive', T`
<viz vizCon>
<p>Industry data 2014 to 2019: 0.4% of events (over 10 million euros) cause two thirds of the amount, 58% (up to 100,000) only about 4%.</p>
<viz vizAvg>
<h3>Remedies</h3>
<ul><li>remove outliers from the average and report them individually;</li><li>median, distribution, concentration instead of mean;</li><li>relative to gross income or budget, so that units can be compared;</li><li>tell the story: cause, reaction, lesson.</li></ul>`],
      ['rp-ext', '4. External reports', 'Regulators and public', T`
<table class="t"><thead><tr><th>Recipient</th><th>What?</th></tr></thead><tbody>
<tr><td>Supervisor</td><td>loss data, capital calculation, serious incidents within short deadlines</td></tr>
<tr><td>Public (Pillar 3)</td><td>governance, framework, historical losses, business indicator, capital requirement</td></tr>
<tr><td>Data consortia</td><td>anonymous losses in exchange for those of others</td></tr>
<tr><td>Customers and media</td><td>in an event: quickly, truthfully, with help</td></tr>
</tbody></table>
<h3>Good practice</h3>
<p>One data source for internal and external reports; consistency with accounting; review before publication; no surprises: talk to the supervisor before it reads the news. Basel’s disclosure tables ask for total annual losses and number of losses above the threshold for ten years, with and without exclusions.</p>
<p>Data quality in general: <a href="#/frm1fd/data">Principles for risk data</a>.</p>`],
      ['rp-prac', 'In practice', 'Making a one-page board report', T`
<ol class="steps">
<li><b>Ask about decisions</b><span class="who">CRO</span><p>What does the board decide on this quarter? Budget for cyber.</p></li>
<li><b>Collect</b><span class="who">second line</span><p>214 indicators, 380 events, 61 measures.</p></li>
<li><b>Filter</b><span class="who">second line</span><p>Outside tolerance: 9; rising trend: 5.</p></li>
<li><b>Name outliers</b><span class="who">analyst</span><p>Two events make up 71% of losses.</p></li>
<li><b>Write headlines</b><span class="who">CRO</span><p>“Patches at supplier B are 60 days late.”</p></li>
<li><b>Recommend</b><span class="who">CRO</span><p>1.2 million, or change the supplier.</p></li>
<li><b>Discuss</b><span class="who">board</span><p>20 minutes instead of 5.</p></li>
<li><b>Record</b><span class="who">secretary</span><p>Decision, person, date. Next report starts with this.</p></li>
</ol>`],
    ],
    deals: { dealUp: { w: 740, h: 180, aria: 'Reporting pyramid', nodes: { A: { x: 105, y: 80, label: 'Business lines', sub: 'know to monitor', kind: 'bank', w: 150 }, B: { x: 370, y: 80, label: 'Risk committee', sub: 'know to act', kind: 'me', w: 150 }, C: { x: 635, y: 80, label: 'Board', sub: 'know to decide', kind: 'mkt', w: 150 } }, edges: [{ from: 'A', to: 'B', label: '200 → 30', color: 'c1' }, { from: 'B', to: 'C', label: '30 → 10', color: 'c1' }], caption: 'Number of figures per stage. Large risks and near misses are escalated without being smoothed.' } },
    viz: { vizAud, vizAvg, vizCon, vizAgg, vizTre },
    qa: [
      ['How should reports differ between levels?', 'Business lines receive complete, frequent data for monitoring; the operational risk committee receives deviations and proposals requiring action; executives and the board receive a few top risks, major events, comparison with appetite and an outlook as a basis for decisions. Volume decreases upwards; significant risks, events and near misses are escalated unchanged. The audit committee receives assurance about controls and framework.', ['monitor', 'act', 'decide', 'escalate vs aggregate']],
      ['Name the components of an operational risk report.', 'Top risks with outlook, heat map or register, risk appetite metrics, key risk indicators and issues, events and near misses, action plans with status, and benchmarks. Emerging risks are often added. Contents depend on the audience, and each part should answer the question “so what?”.', ['top risks', 'indicators', 'events', 'actions']],
      ['Why are averages unsuitable for operational risk?', 'Losses are extremely skewed: a few events determine the total, so the average describes neither the usual nor the extreme case and fluctuates with single events. Clusters also disappear. Better are median, distribution, concentration and separate reporting of outliers; the average is only meaningful for the homogeneous body.', ['skewed', 'clusters hidden', 'median, outliers']],
      ['How can qualitative ratings be aggregated?', 'Averaging ordinal ratings is not legitimate, since distances are undefined, and it hides critical cases. Alternatives are worst-case reporting, which is cautious but may show red everywhere, and categorised reporting that shows how many units are in each category and names the critical ones. If numbers are used, weights must be justified.', ['ordinal', 'worst case', 'distribution']],
      ['What are best practices for reports to regulators and external parties?', 'Use the same reconciled data as internally, comply with definitions and deadlines, have figures reviewed independently, disclose governance, framework and losses according to Pillar 3, report serious incidents promptly and openly, and explain causes and measures. Consistency over time and with accounting creates credibility.', ['one data source', 'timely, open', 'Pillar 3']],
    ],
    probs: [
      ['Concentration (3 points)', '1,000 events: 580 averaging 45,000; 350 averaging 300,000; 65 averaging 3 million; 5 averaging 60 million. Total? Share of the five largest? Average?', [
        ['Total', T`$$26.1 + 105 + 195 + 300 = 626.1\ \text{million}$$`],
        ['Share', T`$$47.9\%\ \text{with}\ 0.5\%\ \text{of events}$$`],
        ['Average', T`$$626{,}100:\ \text{fits hardly any event}$$`]]],
      ['Trend (2 points)', 'Overdue audit points: 8 at the start, 14 six months later, threshold 20. When is it reached if the trend continues?', [
        ['Slope', T`$$1\ \text{a month}$$`],
        ['Time', T`$$6\ \text{months: report now}$$`]]],
      ['Relative losses (2 points)', 'Unit A: losses 6 million, gross income 400 million. Unit B: 2.5 million, 80 million. Which is worse?', [
        ['Shares', T`$$1.5\%;\quad 3.1\%$$`],
        ['Conclusion', 'B, though the absolute amount is smaller.']]],
      ['Average and median (3 points)', '56 branches wait 6 minutes, four 55. Average and median?', [
        ['Average', T`$$\frac{56\cdot 6 + 4\cdot 55}{60} = 9.3$$`],
        ['Median', T`$$6$$`],
        ['Report', '“Four branches at 55 minutes.”']]],
      ['Cost of reporting (2 points)', 'Collecting an indicator takes 40 employees 30 minutes a week (60 per hour, 46 weeks). Annual cost? When is it justified?', [
        ['Cost', T`$$40\cdot 0.5\cdot 46\cdot 60 = 55{,}200$$`],
        ['Justified', 'If it can change a decision worth more than this.']]],
    ],
    vignette: '<p><b>Case.</b> The quarterly operational risk report of bank Teodor has 240 pages. Page 187 mentions that a payment of 60 million was stopped seconds before release. The summary states: “Average rating of our 40 suppliers: green.” One supplier, which runs all payment systems, is rated red. Average loss per event rose from 90,000 to 1.4 million; without one lawsuit costing 65 million it would have been 85,000 (50 events in total).</p>',
    mcq: [
      ['Case: the stopped payment should have been:', ['escalated immediately to the top', 'omitted, since there was no loss', 'aggregated with small events', 'reported only to audit'], 0, 'A near miss of this size reveals a severe weakness.'],
      ['Case: the summary of suppliers is misleading because:', ['the average hides one critical red rating', '40 suppliers are too few', 'green is not a number', 'suppliers are not a risk'], 0, 'Show the distribution and name the critical supplier.'],
      ['Case: average losses are best reported as:', ['85,000 without the lawsuit, and the lawsuit separately', '1.4 million', '745,000', 'not at all'], 0, 'One is the usual, the other an extraordinary case.'],
      ['Case: the main fault of a 240-page report is:', ['the essential disappears', 'it costs too much paper', 'it is too short', 'it contains near misses'], 0, 'Selection for the recipient is missing.'],
      ['“All you need to know to decide” describes information for:', ['executives and the board', 'risk champions', 'the IT department', 'data consortia'], 0, 'Business lines monitor and the operational risk committee acts.'],
      ['Which information is best aggregated?', ['Many small cash differences', 'A major cyber incident', 'A severe near miss', 'A breach of risk appetite'], 0, 'It is a stable cost item; the others must be visible individually.'],
      ['In industry data the smallest class of losses accounts for:', ['most events and a small share of the amount', 'few events and most of the amount', 'half of both', 'no events'], 0, 'Roughly 58% and 4%.'],
      ['Risk outlook in a top-ten list indicates:', ['expected direction of the risk', 'its owner', 'past losses', 'the insured amount'], 0, 'Like the outlook of a credit rating.'],
      ['Losses are expressed as a share of gross income in order to:', ['compare units of different size', 'reduce capital', 'hide them', 'avoid thresholds'], 0, 'Absolute amounts favour small units.'],
      ['Worst-case aggregation has the disadvantage that:', ['with many entries almost everything appears red', 'critical cases are hidden', 'it requires averages', 'it cannot be explained'], 0, 'Caution becomes uninformative.'],
      ['A piece of information should be collected if:', ['its value exceeds its cost and it can influence a decision', 'it is available', 'other banks collect it', 'it can be averaged'], 0, 'Even a decision to carry on counts.'],
      ['Pillar 3 disclosure on operational risk includes:', ['historical losses and the business indicator', 'names of customers', 'passwords', 'all near misses'], 0, 'Market participants shall be able to judge the risk profile.'],
    ],
    sum: {
      formulas: [['concentration', 'loss of largest k / total', ''], ['time to threshold', '(threshold − now) / slope', ''], ['relative loss', 'loss / gross income', ''], ['three tiers', 'monitor, act, decide', '']],
      mistakes: [['Report everything.', 'Select.'], ['Average of colours.', 'Distribution.'], ['No loss, no report.', 'Near misses.'], ['Only the level.', 'Trend.']],
      terms: [['RAG', 'red, amber, green'], ['issue', 'known weakness that may cause an event'], ['ORX', 'operational risk data exchange'], ['BAU', 'business as usual'], ['dashboard', 'indicators at a glance']],
      goals: [['Roles of committees', '<a href="#rp-com">Part 1</a>, T1'], ['Components, best practice', '<a href="#rp-con">Part 2</a>, T2, T4, P2, P5'], ['Challenges of loss data', '<a href="#rp-los">Part 3</a>, T3, P1, P3, P4'], ['External reports', '<a href="#rp-ext">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/mitigation">Risk Mitigation</a>. Next: <a href="#/frm2or/integrated">Integrated Risk Management</a>.',
    },
    defs: {},
    symbols: [],
    terms: [['near misses', 'Errors without a loss.'], ['risk appetite', 'Risk consciously accepted.'], ['business indicator', 'Income-based measure of size used for capital.']],
  });
})();
