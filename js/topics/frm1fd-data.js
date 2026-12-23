/* FRM Part I · Foundations of Risk Management · Risk Data Aggregation and Reporting
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizName(root) {
    const f = frame(root, 'One customer, five names', 'A group is recorded in five systems. Limit for the whole group: 300 million.');
    const A = [['Corporate loans “Norda Shipping plc”', 140], ['Derivatives “NORDA SHIP.”', 60], ['Leasing “Norda Leasing GmbH”', 55], ['Trade finance “N. Shipping Asia”', 45], ['Bonds, ISIN only', 50]];
    const k = slider(f.ctr, { label: 'Systems recognised as the same customer', min: 1, max: 5, step: 1, value: 2, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Growth of all exposures', min: 0.5, max: 2, step: 0.05, value: 1, format: n2 }, upd);
    function upd() {
      const X = A.map(a => a[1] * g.value), T0 = X.reduce((u, x) => u + x, 0), S = X.slice(0, k.value).reduce((u, x) => u + x, 0), m = Math.max(T0, 300);
      f.plot.innerHTML = bars(A.map((a, i) => ({ label: a[0], w: 100 * X[i] / m, color: i < k.value ? C1 : MUTED, text: n0(X[i]) })).concat([{ label: 'Reported', w: 100 * S / m, color: S > 300 ? C2 : C4, text: n0(S) }, { label: 'Actual', w: 100 * T0 / m, color: T0 > 300 ? C2 : C5, text: n0(T0) }]));
      f.out.innerHTML = `<span>Reported use of the limit: <b>${p0(S / 300)}</b></span><span>Actual: <b>${p0(T0 / 300)}</b></span><span>${T0 > 300 && S <= 300 ? '<b>Breach that nobody sees</b>' : ''}</span>`;
      explain(f.calc, [
        ['Reported:', T`${X.slice(0, k.value).map(x => F(x, 0)).join(' + ')} = ${F(S, 0)}`],
        ['Actual:', T`${F(T0, 0)}\ \Rightarrow\ \frac{${F(T0, 0)}}{300} = ${P(T0 / 300, 0)}`],
        ['No model can repair this. What helps is a single customer key, for example the 20-character legal entity identifier (LEI), and a file showing who belongs to which group.', null],
      ]);
    }
    upd();
  }

  function vizMan(root) {
    const f = frame(root, 'How many steps by hand?', 'A report passes through several manual steps (copying, converting, pasting).');
    const n = slider(f.ctr, { label: 'Manual steps', min: 1, max: 100, step: 1, value: 40, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of an error per step', min: 0.001, max: 0.05, step: 0.001, value: 0.01, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Share of errors found by checks', min: 0, max: 0.98, step: 0.02, value: 0.6, format: p0 }, upd);
    function upd() {
      const q = p.value * (1 - c.value), G = x => 1 - (1 - q) ** x, H = x => 1 - (1 - p.value) ** x, X = linspace(1, 100, 50);
      draw(f.plot, { height: 200, x: { domain: [1, 100], label: 'Manual steps', format: n0 }, y: { domain: [0, 1.02], label: 'Report contains an error', format: p0 }, legend: [{ label: 'without checks', color: MUTED }, { label: 'with checks', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, H(x)]), color: MUTED, dash: true, width: 2.4 }, { type: 'line', data: X.map(x => [x, G(x)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, G(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Probability of at least one undetected error: <b>${p0(G(n.value))}</b></span>`;
      explain(f.calc, [
        ['Undetected errors per step:', T`${P(p.value, 1)}\cdot(1 - ${P(c.value, 0)}) = ${P(q, 2)}`],
        ['At least one in the report:', T`1 - (1 - ${F(q, 4)})^{${n.value}} = ${P(G(n.value), 1)}`],
        ['For this reason the Basel Committee asks for “largely automated” aggregation. Manual work is allowed where judgement is needed, but then it must be documented.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'What a late report is worth', 'Trading book with a daily standard deviation of 4 million. The report shows the state several days ago.');
    const d = slider(f.ctr, { label: 'Delay of the report (days)', min: 0, max: 30, step: 1, value: 5, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Volatility in a crisis: times', min: 1, max: 6, step: 0.5, value: 3, format: n1 }, upd);
    const L = slider(f.ctr, { label: 'Loss limit (million)', min: 10, max: 60, step: 5, value: 30, format: n0 }, upd);
    function upd() {
      const X = linspace(0, 30, 60), a = x => 1.645 * 4 * Math.sqrt(x), b = x => a(x) * k.value, day = (L.value / (1.645 * 4 * k.value)) ** 2;
      draw(f.plot, { height: 200, x: { domain: [0, 30], label: 'Delay in days', format: n0 }, y: { domain: [0, Math.max(b(30), L.value) * 1.05], label: 'Possible loss (95%, million)', format: n0 }, legend: [{ label: 'normal times', color: C1 }, { label: 'crisis', color: C2 }, { label: 'limit', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, a(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, b(x)]), color: C2, width: 3 }, { type: 'hline', value: L.value, color: MUTED }, { type: 'vline', value: d.value, color: C4 }] });
      f.out.innerHTML = `<span>Unknown in normal times: <b>${n1(a(d.value))}</b></span><span>In a crisis: <b>${n1(b(d.value))}</b> million</span><span>Report must arrive within <b>${n1(day)}</b> days</span>`;
      explain(f.calc, [
        ['In a crisis after the delay:', T`1.645\cdot 4\cdot ${F(k.value, 1)}\cdot\sqrt{${d.value}} = ${F(b(d.value), 1)}`],
        ['Longest tolerable delay:', T`\left(\frac{${L.value}}{1.645\cdot 4\cdot ${F(k.value, 1)}}\right)^2 = ${F(day, 1)}\ \text{days}`],
        ['The right frequency follows from the speed of the risk: trading positions daily or within the day, a loan portfolio monthly, and everything faster in a crisis. That is why capability in a crisis must be rehearsed beforehand.', null],
      ]);
    }
    upd();
  }

  function vizRec(root) {
    const f = frame(root, 'Reconciliation: risk system against general ledger', 'Loan volume (million) in three business lines. Differences above the materiality threshold must be explained.');
    const a = slider(f.ctr, { label: 'Not yet booked in the ledger', min: 0, max: 100, step: 5, value: 30, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Missing in the risk system', min: 0, max: 200, step: 5, value: 85, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Wrong currency conversion', min: 0, max: 100, step: 5, value: 20, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Threshold (% of the volume)', min: 0.001, max: 0.03, step: 0.001, value: 0.01, format: p1 }, upd);
    function upd() {
      const G = [4200, 2600, 1800], Rk = [4200 + a.value, 2600 - b.value, 1800 + c.value], N = ['Corporate customers', 'Mortgages', 'Foreign branches'], hot = [], rows = G.map((g, i) => { const d = Rk[i] - g; if (Math.abs(d) / g > m.value) hot.push(i); return [N[i], n0(g), n0(Rk[i]), s0(d), h2(d / g), Math.abs(d) / g > m.value ? 'explain' : 'fine']; }), net = Rk.reduce((u, x) => u + x, 0) - 8600, gr = a.value + b.value + c.value;
      f.plot.innerHTML = table(['Line', 'Ledger', 'Risk system', 'Difference', '%', ''], rows.concat([['Total', '8,600', n0(8600 + net), s0(net), h2(net / 8600), Math.abs(net) / 8600 > m.value ? 'explain' : 'fine']]), hot);
      f.out.innerHTML = `<span>Net difference: <b>${s0(net)}</b></span><span>Sum of absolute differences: <b>${n0(gr)}</b></span>`;
      explain(f.calc, [
        ['Net:', T`${a.value} - ${b.value} + ${c.value} = ${net}`],
        ['Look only at the total and errors cancel out. Reconciliation must therefore take place on the lowest level on which decisions are made.', null],
        ['A difference is not necessarily an error: ledger and risk system may use different cut-off times. It must, however, be explainable.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'What a missing field costs', 'Mortgages of 5,000 million. If the value of the property is recorded reliably, risk weight 35%; otherwise 100%. Capital requirement 10.5%.');
    const m = slider(f.ctr, { label: 'Loans without usable property data', min: 0, max: 0.5, step: 0.01, value: 0.12, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Cost of equity', min: 0.05, max: 0.18, step: 0.01, value: 0.1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost of a clean-up (million, once)', min: 1, max: 40, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const R = x => 5000 * ((1 - x) * 0.35 + x), ex = (R(m.value) - R(0)) * 0.105, y = ex * k.value, X = linspace(0, 0.5, 30);
      draw(f.plot, { height: 190, x: { domain: [0, 0.5], label: 'Share without data', format: p0 }, y: { domain: [0, 540], label: 'Capital (million)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, R(x) * 0.105]), color: C1, width: 3 }, { type: 'hline', value: R(0) * 0.105, color: C4 }, { type: 'points', data: [[m.value, R(m.value) * 0.105]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Unnecessary capital: <b>${n1(ex)}</b> million</span><span>Cost a year: <b>${n1(y)}</b></span><span>${y > 0 ? `Clean-up repaid in <b>${n1(c.value / y)}</b> years` : 'Nothing to gain'}</span>`;
      explain(f.calc, [
        ['Additional risk-weighted assets:', T`5{,}000\cdot ${P(m.value, 0)}\cdot(100\% - 35\%) = ${F(R(m.value) - R(0), 0)}`],
        ['Capital and its cost:', T`${F(R(m.value) - R(0), 0)}\cdot 10.5\% = ${F(ex, 1)};\quad ${F(ex, 1)}\cdot ${P(k.value, 0)} = ${F(y, 1)}\ \text{a year}`],
        ['Good data are thus not only an obligation. They save capital, avoid double work and permit faster decisions.', null],
      ]);
    }
    upd();
  }

  const vizPrin = root => caseLab(root, 'Which principle has been violated?', 'Name the principle that fits best.', [
    ['A foreign subsidiary has been missing from the group report for months.', 1, 'Part 3', ''],
    ['The figure is right, but arrived three weeks after the market crash.', 2, 'Part 3', ''],
    ['The supervisor asks for exposure to a certain country by tomorrow; the bank needs a month because the report cannot be regrouped.', 3, 'Part 3', ''],
    ['An analyst types volumes from a PDF file into a spreadsheet and slips by a digit.', 0, 'Part 3', ''],
    ['Off-balance-sheet credit lines are not in the credit report.', 1, 'Part 3', ''],
    ['After a merger customers cannot be broken down by the new industry classification.', 3, 'Part 3', ''],
    ['Risk report and accounting differ by 4%, nobody knows why.', 0, 'Part 3', 'Reconciliation belongs to accuracy.'],
  ], ['Accuracy and integrity', 'Completeness', 'Timeliness', 'Adaptability']);

  const vizRep = root => caseLab(root, 'A good risk report?', 'Judge excerpts from reports to the board.', [
    ['“Attachment 1: 240 pages of tables, please see for yourselves.”', 1, 'Part 4', 'Clarity: weigh up and interpret.'],
    ['“Exposure to offices rose from 60 to 85% of the limit. Cause: three loans. Proposal: no new business until June.”', 0, 'Part 4', 'Change, cause, proposal.'],
    ['“VaR is 41,283,517.22 euros.”', 1, 'Part 4', 'Spurious precision.'],
    ['“Market, credit and operational risk are green.” Liquidity risk is not mentioned.', 2, 'Part 4', 'Comprehensiveness.'],
    ['“The estimate is uncertain by about ±15% because 8% of the prices come from models.”', 0, 'Part 4', 'Honesty about limits.'],
    ['The report on the loan portfolio is also sent to all branches, with customers’ names.', 3, 'Part 4', 'Distribution: only those who need it, confidentially.'],
    ['“Same report as last quarter, although trading volumes have tripled since.”', 2, 'Part 4', 'Content must follow the risk profile.'],
  ], ['Good', 'Unclear', 'Incomplete', 'Wrong distribution']);

  KT.chapter({
    id: 'frm1fd/data', level: 'F1',
    kicker: 'FRM Part I · Foundations of Risk Management · Chapter 7',
    title: 'Risk Data Aggregation and Reporting',
    lead: 'On the weekend before the collapse of Lehman Brothers many banks asked themselves a question that sounds simple: how much money does Lehman owe us altogether? Some needed days, some weeks. The answer lay in dozens of systems, under different names. Fourteen principles were meant to ensure that this never happens again.',
    tex: T`\htmlClass{c-beta}{\text{exposure}} = \sum_{\text{systems}}\htmlClass{c-prem}{\text{the same customer}}`,
    legend: [['c-beta', 'the number we need'], ['c-prem', 'the part that goes wrong']],
    story: [
      ['da-why', '<ellipse cx="60" cy="14" rx="30" ry="8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M30 14 V48 C30 60 90 60 90 48 V14 M30 31 C30 43 90 43 90 31" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="46" r="6" fill="var(--hero-accent)"/>', 'Why data?', 'One question, forty systems'],
      ['da-gov', '<rect x="44" y="6" width="32" height="14" rx="3" fill="var(--hero-accent)"/><path d="M60 20 V32 M20 46 V32 H100 V46" stroke="currentColor" stroke-width="4" fill="none"/><rect x="6" y="44" width="28" height="14" rx="3" fill="currentColor"/><rect x="46" y="44" width="28" height="14" rx="3" fill="currentColor"/><rect x="86" y="44" width="28" height="14" rx="3" fill="currentColor"/>', 'Governance and IT', 'Who is responsible?'],
      ['da-agg', '<path d="M12 12 L52 32 M12 32 H52 M12 52 L52 32" stroke="currentColor" stroke-width="5"/><circle cx="62" cy="32" r="12" fill="var(--hero-accent)"/><path d="M76 32 H108" stroke="currentColor" stroke-width="5"/>', 'Aggregation', 'Correct, complete, timely, flexible'],
      ['da-rep', '<rect x="30" y="6" width="60" height="52" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M40 18 H80 M40 28 H70" stroke="currentColor" stroke-width="4"/><path d="M42 48 L54 40 L64 45 L78 34" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'Reports', 'For decisions, not for the archive'],
    ],
    secs: [
      ['da-theory', '0. Theory', 'One question, forty systems', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Risk data aggregation</b><p>Defining, collecting and processing risk data so that the bank can measure its performance against its risk appetite.</p></div>
<div><b>BCBS 239</b><p>Basel Committee’s 14 principles of January 2013 on data and reports.</p></div>
<div><b>Data architecture</b><p>Plan: which data exist, where, how they relate.</p></div>
<div><b>IT infrastructure</b><p>The actual hardware and software.</p></div>
<div><b>Metadata</b><p>Data about data: definition, source, owner, date.</p></div>
<div><b>Taxonomy</b><p>Common classification, for example of products and industries.</p></div>
<div><b>Data owner</b><p>Person responsible for the quality of a set of data.</p></div>
<div><b>Reconciliation</b><p>Comparing two sources that ought to agree.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Banks have grown by mergers and by products. Each brought its own system: punched cards in the 1960s, magnetic tapes, mainframes, then thousands of spreadsheets. After the crisis a committee of supervisors stated in 2013 that many banks had not been able to add up their risks quickly and correctly. The principles were to apply to global systemically important banks from 2016. Assessments since then have repeatedly concluded that hardly any bank fulfils them completely. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a chain is as strong as its first link</h3>
<deal dg>
<p>Whoever enters a wrong industry code for a borrower does not notice any damage. The damage appears five steps later in the industry limit, in the stress test, in the capital requirement. Quality must therefore be ensured <b>at the source</b>, by those who enter data, although others profit from it. This is an organisational problem before it is a technical one.</p>
<h3>Model risk begins with data</h3>
<table class="t"><thead><tr><th>Component of model risk</th><th>Question</th></tr></thead><tbody>
<tr><td><b>Input risk</b></td><td>Are the data correct, complete and representative?</td></tr>
<tr><td><b>Estimation risk</b></td><td>How uncertain are the parameters?</td></tr>
<tr><td><b>Valuation risk</b></td><td>Does the model give the right price?</td></tr>
<tr><td><b>Hedging risk</b></td><td>Does the hedge derived from it work?</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Terms mean the same everywhere.</b> If “default” is 90 days in one country and 180 in another, the sum is meaningless.</p>
<p><b>2. Somebody is responsible.</b> Data without an owner decay.</p>
<p><b>3. The system also works under pressure.</b> The principles demand expressly that it function in crises, when questions are new and time is short.</p>
<p><b>4. Management wants to know.</b> The best report is useless if bad news is unwelcome.</p>
</div>`],
      ['da-why', '1. Why data?', 'Benefits and costs', T`
<viz vizName>
<table class="t"><thead><tr><th>Benefit of good data</th><th>Example</th></tr></thead><tbody>
<tr><td>Problems are seen earlier</td><td>concentration in an industry across all business lines</td></tr>
<tr><td>Ways out are recognised</td><td>which positions can be sold today?</td></tr>
<tr><td>Orderly resolution of a bank in distress</td><td>a buyer can examine the figures over a weekend</td></tr>
<tr><td>Better strategic decisions</td><td>profit after the cost of risk by customer</td></tr>
<tr><td>Lower costs</td><td>less duplicated work, less capital</td></tr>
</tbody></table>
<viz vizCap>`],
      ['da-gov', '2. Governance and IT', 'Principles 1 and 2: who is responsible?', T`
<ul>
<li>The board approves the framework for data and reports, provides money, and knows its limits: what is missing, what is uncertain?</li>
<li>Independent validation examines whether aggregation works.</li>
<li>Data questions are considered <b>before</b> mergers, new products and IT changes.</li>
<li>A chief data officer sets standards; business owners answer for content.</li>
</ul>
<table class="t"><thead><tr><th>Layer of the data model</th><th>Question</th><th>Example</th></tr></thead><tbody>
<tr><td><b>Semantic</b></td><td>What does the term mean?</td><td>“exposure = drawn amount + expected use of the credit line”</td></tr>
<tr><td><b>Conceptual</b></td><td>Which objects, which relations?</td><td>customer – contract – collateral</td></tr>
<tr><td><b>Logical</b></td><td>Which fields and keys?</td><td>customer number is unique, date mandatory</td></tr>
<tr><td><b>Physical</b></td><td>How is it stored?</td><td>tables in a certain database</td></tr>
</tbody></table>
<p>Usually data flow from trading and loan systems through a process of extraction, transformation and loading into a central store, from which risk systems draw. There is no blueprint for everyone: whether one big store or several connected ones, the decisive factor is that the same question receives the same answer everywhere. Industry standards such as the legal entity identifier for companies or a common markup language for derivatives make this easier.</p>`],
      ['da-agg', '3. Aggregation', 'Principles 3 to 6: correct, complete, timely, flexible', T`
<table class="t"><thead><tr><th>Principle</th><th>Requirement</th></tr></thead><tbody>
<tr><td><b>3. Accuracy and integrity</b></td><td>largely automated, reconciled with accounting, manual steps documented</td></tr>
<tr><td><b>4. Completeness</b></td><td>all material risks, including off the balance sheet, by business line, legal entity, region, industry</td></tr>
<tr><td><b>5. Timeliness</b></td><td>as fast as the risk moves; critical risks almost in real time during crises</td></tr>
<tr><td><b>6. Adaptability</b></td><td>new questions can be answered without a new IT project</td></tr>
</tbody></table>
<viz vizMan>
<viz vizRec>
<viz vizTime>
<viz vizPrin>
<p>The principles may conflict: fast figures are less accurate. In a crisis an estimate with a stated margin of error is worth more today than the exact figure next week. Anyone who makes this choice must state it.</p>`],
      ['da-rep', '4. Reports', 'Principles 7 to 11, and the supervisor', T`
<table class="t"><thead><tr><th>Principle</th><th>Requirement</th></tr></thead><tbody>
<tr><td><b>7. Accuracy</b></td><td>reconciled, validated, with appropriate precision</td></tr>
<tr><td><b>8. Comprehensiveness</b></td><td>all material types of risk, position relative to limits and appetite, outlook and stress</td></tr>
<tr><td><b>9. Clarity and usefulness</b></td><td>tailored to recipients; balance of figures, analysis and explanation</td></tr>
<tr><td><b>10. Frequency</b></td><td>depends on the risk, more often in crises, tested regularly</td></tr>
<tr><td><b>11. Distribution</b></td><td>to the right people, confidentially</td></tr>
</tbody></table>
<viz vizRep>
<p>The higher the recipient, the more interpretation and the fewer figures: the board needs “is it within appetite, what has changed, what must we decide?”, the desk needs every sensitivity.</p>
<h3>Principles 12 to 14: supervisors</h3>
<p>They examine compliance regularly (12), demand corrections and may impose measures such as higher capital requirements or limits on growth (13), and cooperate with supervisors of other countries (14).</p>
<h3>Why is it so difficult?</h3>
<ul>
<li>old systems that nobody dares to switch off;</li>
<li>the benefit arises elsewhere than the cost;</li>
<li>projects take longer than the terms of office of those who start them;</li>
<li>new tasks: machine learning and unstructured data need the same discipline, only more so.</li>
</ul>`],
      ['da-prac', 'In practice', 'Friday evening: how much does bank X owe us?', T`
<ol class="steps">
<li><b>18:00: Question</b><span class="who">chief executive</span><p>A large counterparty is wobbling. Total exposure by Sunday noon.</p></li>
<li><b>18:30: Scope</b><span class="who">risk control</span><p>List of all legal entities of the group by LEI: 140 names.</p></li>
<li><b>20:00: Extracts</b><span class="who">data team</span><p>Loans, bonds, derivatives after netting, repo, payments under way, guarantees.</p></li>
<li><b>Saturday: Reconcile</b><span class="who">finance</span><p>Compare with the ledger; one difference of 45 million: a guarantee recorded twice.</p></li>
<li><b>Saturday evening: Indirect exposure</b><span class="who">risk</span><p>Funds and collateral containing securities of bank X.</p></li>
<li><b>Sunday: Scenarios</b><span class="who">risk, legal</span><p>Default on Monday: which contracts can be terminated, which payments stopped?</p></li>
<li><b>Sunday noon: Report</b><span class="who">CRO</span><p>One page: 620 million, ±5%, three decisions required.</p></li>
<li><b>Afterwards: Lesson</b><span class="who">audit</span><p>Eleven manual steps. Which of them can be automated before the next time?</p></li>
</ol>`],
    ],
    deals: {
      dg: { w: 740, h: 170, aria: 'From entry to decision', nodes: { E: { x: 80, y: 70, label: 'Entry', sub: 'branch, trading', kind: 'mkt', w: 115 }, S: { x: 270, y: 70, label: 'Data store', sub: 'cleaned, unified', kind: 'bank', w: 125 }, M: { x: 465, y: 70, label: 'Risk models', sub: 'aggregate', kind: 'bank', w: 120 }, R: { x: 655, y: 70, label: 'Report', sub: 'decision', kind: 'me', w: 115 } }, edges: [{ from: 'E', to: 'S', label: '', color: 'c1' }, { from: 'S', to: 'M', label: '', color: 'c1' }, { from: 'M', to: 'R', label: '', color: 'c1' }], caption: 'An error on the left becomes visible only on the right, and then nobody knows where it comes from.' },
    },
    viz: { vizName, vizCap, vizMan, vizRec, vizTime, vizPrin, vizRep },
    qa: [
      ['What benefits does a bank derive from effective risk data aggregation and reporting?', 'Problems and concentrations become visible earlier and across business lines. In a crisis the bank can say quickly what it stands to lose and which ways out exist; resolution of a failing bank also becomes easier. Strategic decisions rest on a sound basis. Finally costs fall: less duplicated work, fewer errors and often lower capital requirements because collateral and customers are recognised correctly.', ['early warning', 'crisis and resolution', 'better decisions, lower costs']],
      ['Explain the four principles of risk data aggregation, with an example of a possible conflict.', 'Accuracy: data are correct, largely generated automatically and reconciled with accounting. Completeness: all material risks of the whole group, including off-balance-sheet items. Timeliness: available as fast as the risk requires. Adaptability: new questions can be answered. In a crisis speed may conflict with accuracy; then an estimate with a stated margin of error is to be preferred.', ['accuracy', 'completeness', 'timeliness, adaptability', 'conflict']],
      ['Which responsibilities does the board have under the principles?', 'It approves the framework for risk data and reporting, ensures sufficient resources and staff, and must know the limitations of its own reports, for example missing entities or manual processes. It ensures that data aspects are considered in mergers and new products, and that independent validation takes place. It decides on the frequency and content of the reports it needs.', ['approve and finance', 'know the limits', 'validation']],
      ['How does poor data quality affect models? Use the term input risk.', 'Models estimate parameters from data and apply them to positions. If the data are wrong, incomplete or not representative, results are wrong even if the model is mathematically correct: this is input risk. In American mortgages before 2007 incomes were frequently invented and good years over-represented; default models therefore produced probabilities that were far too low.', ['garbage in, garbage out', 'representative', 'example of mortgages']],
      ['What distinguishes a good report for the board from one for a trading desk?', 'The board needs an overview of all material risks against appetite and limits, changes, causes, outlook and proposals for decisions, in plain language. The desk needs detailed sensitivities at short intervals, often intraday. Both must rest on the same data, so that the figures agree if one goes into detail.', ['recipient and purpose', 'frequency and detail', 'the same data basis']],
    ],
    probs: [
      ['Hidden concentration (2 points)', 'Exposures to one group in five systems: 140, 60, 55, 45 and 50 million; limit 300. Two systems are linked. Reported and actual use of the limit?', [
        ['Reported', T`$$200/300 = 67\%$$`],
        ['Actual', T`$$350/300 = 117\%$$`]]],
      ['Manual steps (2 points)', '40 manual steps with an error probability of 1% each; checks find 60% of errors. Probability of a faulty report?', [
        ['Per step', T`$$1\%\cdot 0.4 = 0.4\%$$`],
        ['Report', T`$$1 - 0.996^{40} = 14.8\%$$`]]],
      ['Delay (3 points)', 'Daily standard deviation 4 million, in a crisis three times as high. Which loss (95%) may have arisen unnoticed in 5 days? By when must the report arrive if 30 million is the maximum?', [
        ['Five days', T`$$1.645\cdot 12\cdot\sqrt 5 = 44.1\ \text{million}$$`],
        ['Maximum delay', T`$$(30/19.74)^2 = 2.3\ \text{days}$$`]]],
      ['Cost of missing data (3 points)', 'Mortgages of 5,000 million, 12% without property data: risk weight 100% instead of 35%. Capital 10.5%, cost of equity 10%. Annual cost?', [
        ['Risk-weighted assets', T`$$5{,}000\cdot 0.12\cdot 0.65 = 390$$`],
        ['Capital', T`$$390\cdot 10.5\% = 41.0$$`],
        ['Cost', T`$$4.1\ \text{million a year}$$`]]],
      ['Reconciliation (2 points)', 'Differences between risk system and ledger: +30, −85, +20 million with volumes of 4,200, 2,600 and 1,800. Threshold 1%. What is the danger of looking only at the total?', [
        ['Total', T`$$-35/8{,}600 = -0.4\%:\ \text{fine}$$`],
        ['Mortgages', T`$$-85/2{,}600 = -3.3\%:\ \text{must be explained}$$`],
        ['Danger', 'Errors with opposite signs cancel out.']]],
    ],
    mcq: [
      ['BCBS 239 primarily concerns:', ['aggregation of risk data and risk reporting', 'minimum capital for market risk', 'liquidity ratios', 'accounting for derivatives'], 0, 'The Basel Committee published the principles in 2013 because many banks had not been able to add up their exposures in 2008.'],
      ['A bank can deliver a figure quickly in normal times but not under stress. It violates the principles because:', ['capabilities must exist in stress and crisis too', 'reports must always be exact to the cent', 'reports may be prepared only monthly', 'stress reports are the supervisor’s task'], 0, 'The figures are needed most urgently in a crisis. Accuracy may then be somewhat lower, but the ability must exist.'],
      ['Which principle requires that new ad hoc questions can be answered?', ['adaptability', 'completeness', 'integrity', 'distribution'], 0, 'Supervisors and board suddenly want to know, for example, the exposure to one country. Fixed reports do not answer this.'],
      ['Input risk belongs to:', ['model risk', 'settlement risk', 'strategic risk', 'interest rate risk'], 0, 'Wrong input leads to wrong output, however good the formula is.'],
      ['Responsibility for the content of a data field should lie with:', ['the business unit that generates it', 'the external auditor', 'the recipient of the report', 'nobody in particular'], 0, 'Whoever creates the data knows their meaning and can correct errors at the source.'],
      ['Agreement about what “default” means belongs to:', ['the semantic data model', 'the physical data model', 'the hardware', 'the distribution list'], 0, 'Semantics is concerned with meaning. The physical model describes tables and fields.'],
      ['20 manual steps, each with a 2% probability of an undetected error. The report is free of errors with a probability of about:', ['67%', '98%', '60%', '33%'], 0, '0.98^20.'],
      ['Which report to the board is best?', ['summary of changes, causes and decisions required', 'complete list of all transactions', 'only a VaR figure with eight digits', 'only a traffic light without explanation'], 0, 'The board must decide, not search. Details belong in the appendix.'],
      ['Reconciling risk data with accounting serves mainly:', ['accuracy', 'distribution', 'adaptability', 'home/host cooperation'], 0, 'If both sources disagree, at least one is wrong. Comparing them reveals errors.'],
      ['The most common obstacle to implementation:', ['fragmented old IT systems and unclear responsibility', 'lack of data in total', 'prohibition by supervisors', 'too few risk types'], 0, 'After mergers dozens of systems exist side by side. Data are there, but do not fit together.'],
      ['Exposure to a customer is recorded under several names. The most effective remedy is:', ['a unique identifier for every legal entity and group', 'a higher confidence level of VaR', 'a more frequent report', 'a larger sample'], 0, 'Only with one number per company (for example the LEI) can all claims be added up.'],
      ['In a crisis, with little time available, a bank should:', ['give an approximate figure and state its uncertainty', 'wait until all figures are exact', 'withhold the figure', 'use the last quarterly report'], 0, 'A rough figure today is worth more than an exact one next week. The recipient must know how rough it is.'],
    ],
    sum: {
      formulas: [['faulty report', T`$1 - (1 - q)^n$`, 'q: undetected error per step'], ['unknown loss', T`$1.645\,\sigma\sqrt{d}$`, 'delay d in days'], ['unnecessary capital', T`$\Delta RWA\cdot k$`, 'because of missing data'], ['14 principles', '2 + 4 + 5 + 3', 'governance, aggregation, reports, supervisors']],
      mistakes: [['Data are a matter for the IT department.', 'The business owns the content.'], ['The total is right, so everything is right.', 'Errors cancel out.'], ['More pages, better report.', 'Clarity counts.'], ['Spreadsheets are forbidden.', 'They must be controlled and documented.']],
      terms: [['BCBS 239', 'principles for risk data and reports'], ['LEI', 'legal entity identifier'], ['metadata', 'data about data'], ['golden source', 'the one authoritative source'], ['ETL', 'extract, transform, load'], ['CDO', 'here: chief data officer']],
      goals: [['Benefits of effective aggregation and reporting', '<a href="#da-why">Part 1</a>, T1, P1, P4'], ['Principles of governance', '<a href="#da-gov">Part 2</a>, T3'], ['Challenges, consequences of poor data', 'Parts 0 and 4, T4, P2'], ['Architecture, IT and reporting practice', 'Parts 2 to 4, T2, T5, P3, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fd/apt">Arbitrage Pricing Theory and Multifactor Models</a>. Next: <a href="#/frm1fd/erm">Enterprise Risk Management</a>.',
    },
    defs: { q: ['Undetected error per step', 'probability'], n: ['Number of steps', ''], s: ['Daily standard deviation', ''], d: ['Delay in days', ''], RWA: ['Risk-weighted assets', ''], k: ['Capital requirement', 'as a share of risk-weighted assets'] },
    symbols: [['q', 'q'], ['n', 'n'], [T`\sigma`, 's'], ['d', 'd'], [T`\Delta RWA`, 'RWA'], ['k', 'k']],
    terms: [['off the balance sheet', 'Obligations such as credit lines or guarantees that do not appear as assets.'], ['repo', 'Sale of securities with an agreement to repurchase them.'], ['general ledger', 'Main book of accounting.'], ['materiality threshold', 'Limit above which a difference must be examined.'], ['machine learning', 'Procedures that learn patterns from data.']],
  });
})();
