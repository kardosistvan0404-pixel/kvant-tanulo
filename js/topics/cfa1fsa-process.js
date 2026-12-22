/* CFA Level I · Financial Statement Analysis · Reading 27: Introduction to Financial Statement Analysis
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { slider, frame, explain, F, P, p0, p1, n0, C1, C2, C3, C4, C5, MUTED, bars, table } = KT.tools;

  function vizSeg(root) {
    const f = frame(root, 'What is behind the company average?', 'A food company has two segments. Coffee: revenue 300, margin 20%. Frozen food: revenue 700, margin 6%. Set how fast each of them grows.');
    const a = slider(f.ctr, { label: 'Yearly growth of coffee', min: -0.1, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Yearly growth of frozen food', min: -0.1, max: 0.3, step: 0.01, value: 0.02, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 0, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const A = 300 * (1 + a.value) ** n.value, B = 700 * (1 + b.value) ** n.value, op = 0.2 * A + 0.06 * B, m = op / (A + B), k = 60 / Math.max(A + B, 1000);
      f.plot.innerHTML = bars([{ label: 'Coffee, revenue', w: A * k, color: C1, text: n0(A) }, { label: 'Frozen food, revenue', off: A * k, w: B * k, color: C4, text: n0(B) }, { label: 'Coffee, profit', w: 0.2 * A * k * 3, color: C1, text: n0(0.2 * A) }, { label: 'Frozen food, profit', off: 0.2 * A * k * 3, w: 0.06 * B * k * 3, color: C4, text: n0(0.06 * B) }]);
      f.out.innerHTML = `<span>Company margin: <b>${p1(m)}</b></span><span>At the start: <b>10.2%</b></span>`;
      explain(f.calc, [
        ['Revenue of the two segments:', T`300\cdot ${F(1 + a.value)}^{${n.value}} = ${F(A, 0)},\qquad 700\cdot ${F(1 + b.value)}^{${n.value}} = ${F(B, 0)}`],
        ['Operating profit:', T`20\%\cdot ${F(A, 0)} + 6\%\cdot ${F(B, 0)} = ${F(op, 1)}`],
        ['Company margin:', T`\frac{${F(op, 1)}}{${F(A + B, 0)}} = ${P(m, 1)}`],
        ['The margin of neither segment has changed. Only the proportions did. Whoever looks only at the company total does not see where the change comes from. The profit bars are drawn three times larger.', null],
      ]);
    }
    upd();
  }

  function vizRule(root) {
    const f = frame(root, 'Does this segment have to be reported?', 'The company: revenue 1,000, assets 800, profit 100. It is enough to reach 10% in one of the three.');
    const r = slider(f.ctr, { label: 'Revenue of the segment', min: 0, max: 300, step: 10, value: 70, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Assets of the segment', min: 0, max: 240, step: 10, value: 110, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Profit of the segment', min: 0, max: 40, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const s = [r.value / 1000, a.value / 800, p.value / 100], ok = s.map(x => x > 0.1), any = ok.some(Boolean), N = ['Revenue', 'Assets', 'Profit'];
      f.plot.innerHTML = bars([...s.map((x, i) => ({ label: N[i], w: Math.min(100, x * 200), color: ok[i] ? C3 : MUTED, text: p1(x) })), { label: 'Threshold', w: 20, color: C4, text: '10%' }]);
      f.out.innerHTML = `<span>Decision: <b>${any ? 'reportable segment' : 'does not have to be reported separately'}</b></span>`;
      explain(f.calc, [
        ['The three proportions:', T`\frac{${r.value}}{1000} = ${P(s[0], 1)},\quad \frac{${a.value}}{800} = ${P(s[1], 1)},\quad \frac{${p.value}}{100} = ${P(s[2], 1)}`],
        [any ? `Above 10%: ${N.filter((x, i) => ok[i]).join(', ').toLowerCase()}. One is enough.` : 'None of them is above 10%.', null],
        ['In addition, the reported segments together must cover at least 75% of external revenue. If they do not, further ones have to be named.', null],
      ]);
    }
    upd();
  }

  function vizAudit(root) {
    const f = frame(root, 'Which opinion will the auditor give?', 'Set what the auditor has found.');
    const a = slider(f.ctr, { label: 'Access to evidence', min: 0, max: 1, step: 1, value: 1, format: q => ['refused', 'full'][q] }, upd);
    const b = slider(f.ctr, { label: 'Error', min: 0, max: 2, step: 1, value: 0, format: q => ['none or tiny', 'material, one item', 'material, everywhere'][q] }, upd);
    function upd() {
      const k = a.value === 0 ? 3 : b.value, N = ['Unqualified (clean) opinion', 'Qualified opinion', 'Adverse opinion', 'Disclaimer of opinion'];
      const W = ['The statements are fair in every material respect.', 'Fair, except for the item named.', 'The statements are not fairly presented.', 'The auditor cannot form an opinion.'];
      const D = ['We may build on the numbers, but the business itself can still be bad.', 'We read the exception, correct the item ourselves, and ask what else is there.', 'We do not calculate ratios from these numbers.', 'We treat the numbers as unaudited.'];
      f.plot.innerHTML = table(['Opinion', 'What it says', 'What the analyst does'], N.map((x, i) => [x, W[i], D[i]]), [k]);
      f.out.innerHTML = `<span>Result: <b>${N[k]}</b></span>`;
      explain(f.calc, [
        [a.value ? 'First question: could the auditor examine everything? Yes, so there will be an opinion.' : 'First question: could the auditor examine everything? No, so there can be no opinion at all. The second question does not even arise.', null],
        [a.value ? ['Second question: is there a material error? No.', 'Second question: is there a material error? Yes, but it can be separated from the rest.', 'Second question: is there a material error? Yes, and it pervades the whole statement.'][b.value] : 'This in itself is a serious warning sign.', null],
        ['Every opinion other than the first one is called a modified opinion.', null],
      ]);
    }
    upd();
  }

  function vizGaap(root) {
    const f = frame(root, 'The same company under two sets of rules', 'Revenue is 1,000, other costs are 800. The company spends on developing a new product, and writes off capitalized development costs over five years. This is the first year, and the first amortization is charged at once.');
    const d = slider(f.ctr, { label: 'Development spending', min: 0, max: 200, step: 10, value: 100, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Share that may be capitalized under IFRS', min: 0, max: 1, step: 0.05, value: 0.8, format: p0 }, upd);
    function upd() {
      const us = 200 - d.value, cap = d.value * s.value, am = cap / 5, ifrs = 200 - (d.value - cap) - am;
      f.plot.innerHTML = bars([{ label: 'Profit, US GAAP', w: us / 2.2, color: C4, text: n0(us) }, { label: 'Profit, IFRS', w: ifrs / 2.2, color: C1, text: n0(ifrs) }, { label: 'New asset, US GAAP', w: 0, color: C4, text: '0' }, { label: 'New asset, IFRS', w: (cap - am) / 2.2, color: C5, text: n0(cap - am) }]);
      f.out.innerHTML = `<span>Difference in profit: <b>${n0(ifrs - us)}</b></span><span>Difference in cash: <b>0</b></span>`;
      explain(f.calc, [
        ['US GAAP: the whole spending is a cost now:', T`1000 - 800 - ${d.value} = ${F(us, 0)}`],
        ['IFRS: part of it becomes an asset, and a fifth of this is written off:', T`${F(s.value)}\cdot ${d.value} = ${F(cap, 0)},\qquad \frac{${F(cap, 0)}}{5} = ${F(am, 1)}`],
        ['Profit under IFRS:', T`200 - ${F(d.value - cap, 0)} - ${F(am, 1)} = ${F(ifrs, 1)}`],
        ['The same quantity of money has left the company in both cases. Only the picture is different, so companies must be brought to a common denominator before comparison.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fsa/process',
    kicker: 'CFA Level I · Financial Statement Analysis · Reading 27',
    title: 'Introduction to Financial Statement Analysis',
    lead: 'An annual report is written by the very people whose work it describes. This is why accounting rules, auditors and authorities exist, and this is why the analyst does not start at the profit figure but with a question: what do I want to decide? This chapter shows the six steps of the work, and where to look for the truth in a report of two hundred pages.',
    tex: T`\text{question} \to \text{data} \to \htmlClass{c-beta}{\text{adjustment}} \to \htmlClass{c-prem}{\text{judgement}}`,
    legend: [['c-beta', 'bringing to a common denominator'], ['c-prem', 'this is what the reader pays for']],
    story: [
      ['fs-frame', '<path d="M12 50 H30 V40 H48 V30 H66 V20 H84 V10 H106" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="96" cy="10" r="6" fill="var(--hero-accent)"/>', 'The six steps', 'From question to report'],
      ['fs-reg', '<path d="M60 8 L100 22 H20 Z M28 26 V50 M50 26 V50 M70 26 V50 M92 26 V50 M18 54 H102" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="17" r="3" fill="var(--hero-accent)"/>', 'Rules', 'Who makes them, who enforces them'],
      ['fs-rep', '<rect x="30" y="6" width="60" height="52" fill="none" stroke="currentColor" stroke-width="3"/><path d="M38 18 H82 M38 28 H82" stroke="currentColor" stroke-width="2"/><path d="M38 40 H82 M38 48 H70" stroke="var(--hero-accent)" stroke-width="3"/>', 'The report', 'The truth is in the notes'],
      ['fs-aud', '<circle cx="54" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M67 41 L86 58" stroke="currentColor" stroke-width="5"/><path d="M46 28 L52 34 L63 22" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'The audit', 'Four kinds of opinion'],
    ],
    secs: [
      ['fs-theory', 'Theory', 'Theory: why can we believe the numbers?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Income statement</b><p>Revenue minus costs in a period. A film.</p></div>
<div><b>Balance sheet</b><p>What the company owns and what it owes on one day. A photograph.</p></div>
<div><b>Statement of cash flows</b><p>Where money came from and where it went.</p></div>
<div><b>Accrual accounting</b><p>We record an event when it happens, not when the money is paid.</p></div>
<div><b>IFRS</b><p>International standards, made by the IASB.</p></div>
<div><b>US GAAP</b><p>The American standards, made by the FASB.</p></div>
<div><b>Material</b><p>So large that it could change the decision of a reader.</p></div>
<div><b>Internal controls</b><p>The company’s own procedures that prevent mistakes and fraud.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Double-entry bookkeeping was described in print by <b>Luca Pacioli</b>, a Franciscan friar and mathematician, in 1494. The rule that somebody <i>independent</i> has to look at the books is much younger. In the United States it was made compulsory for listed companies after the crash of 1929, and tightened by the <b>Sarbanes–Oxley Act</b> of 2002 after the collapse of Enron. <span class="small">(The history before 2002 is extra background, not exam material.)</span></p>
<h3>The key idea: reporting and analysis are two different jobs</h3>
<div class="compare">
<div><b>Financial reporting</b><p>The task of <b>management</b>: presents the performance and position of the company to investors, lenders and others.</p></div>
<div><b>Financial statement analysis</b><p>The task of the <b>analyst</b>: uses the reports and other information for an economic decision: buy, lend, rate or advise.</p></div>
</div>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The company will continue to operate (going concern).</b> A machine is worth its book value only if it will be used. If the company goes into liquidation, only the scrap price counts.</p>
<p><b>2. Statements contain estimates.</b> How long will the machine last, how many customers will not pay? These are judgements, not measurements, so two honest accountants can obtain two different profits.</p>
<p><b>3. The rules are applied consistently.</b> If a company changes its method, this year and last year are not comparable until we have corrected them.</p>
<p><b>4. An audit gives reasonable, not complete, assurance.</b> The auditor works with samples. Clever fraud can remain hidden even after a clean opinion.</p>
</div>`],
      ['fs-frame', 'The six steps', 'The framework of the analysis', T`
<ol class="steps">
<li><b>State the objective and context</b><span class="who">what do we want to decide?</span><p>What is the question, who will read the answer, in what form, and how much time and money do we have?</p></li>
<li><b>Gather data</b><span class="who">what do we need?</span><p>Statements, industry and economic data. Questions to management, suppliers and customers, visits to sites.</p></li>
<li><b>Process the data</b><span class="who">common denominator</span><p>Adjustments to statements, ratios, common-size tables, charts.</p></li>
<li><b>Analyze and interpret</b><span class="who">what does it mean?</span><p>Answer to the question of step one. What do the data support, and what do they not?</p></li>
<li><b>Report conclusions or recommendations</b><span class="who">communication</span><p>In a form suitable for the reader, in accordance with the Code and Standards.</p></li>
<li><b>Update the analysis</b><span class="who">follow-up</span><p>Repeat it from time to time, and change the opinion if the facts have changed.</p></li>
</ol>
<div class="box warn"><p><b>Typical mistake:</b> starting with step 3. Whoever calculates forty ratios without a question gets forty numbers and no answer. A lender and a shareholder need different ratios from the same report.</p></div>
<table class="t"><tr><th>Who asks?</th><th>Question</th><th>What is most important?</th></tr>
<tr><td>Shareholder</td><td>How much will profit grow?</td><td>margins, growth, return on equity</td></tr>
<tr><td>Bank</td><td>Will it repay the loan?</td><td>cash flow, debt, collateral</td></tr>
<tr><td>Supplier</td><td>Will it pay in 60 days?</td><td>liquidity</td></tr>
<tr><td>Rating agency</td><td>How probable is default over the years?</td><td>stability, coverage of interest</td></tr></table>`],
      ['fs-reg', 'Rules and authorities', 'Who makes the rules and who enforces them?', T`
<deal reg>
<div class="compare">
<div><b>Standard-setting bodies</b><p>Professional organizations. They <b>write</b> the rules. IASB (IFRS) and FASB (US GAAP).</p></div>
<div><b>Regulatory authorities</b><p>Government bodies. They <b>enforce</b> the rules. SEC in the United States, FCA in the United Kingdom.</p></div>
</div>
<p><b>IOSCO</b> is the international organization of regulators. Its members supervise more than 95% of the world’s markets. It is <b>not</b> itself an authority, but it helps cooperation. Its three objectives: protecting investors; fair, efficient and transparent markets; reducing systemic risk.</p>
<h3>Important documents in the United States</h3>
<table class="t"><tr><th>Document</th><th>What is in it?</th></tr>
<tr><td><b>Form 10-K</b></td><td>annual report with audited statements</td></tr>
<tr><td><b>Form 10-Q</b></td><td>quarterly report, not audited</td></tr>
<tr><td><b>Form 8-K</b></td><td>important events: acquisition, sale of a large asset, change of management</td></tr>
<tr><td><b>Proxy statement (DEF 14A)</b></td><td>matters to be voted on: election of the board, management pay, options</td></tr>
<tr><td><b>Form S-1</b></td><td>registration before new securities are sold</td></tr>
<tr><td><b>Forms 3, 4, 5, 144</b></td><td>share transactions of insiders</td></tr></table>
<p>Under the <b>Sarbanes–Oxley Act</b> management must personally certify the statements, report on internal controls, and the auditor also has to give an opinion on them. The auditor may not provide certain other paid services to the same company.</p>
<h3>IFRS and US GAAP: why does it matter?</h3>
<viz gaap>
<table class="t"><tr><th>Question</th><th>IFRS</th><th>US GAAP</th></tr>
<tr><td>Development costs</td><td>may be capitalized under conditions</td><td>usually expensed</td></tr>
<tr><td>LIFO inventory method</td><td>prohibited</td><td>allowed</td></tr>
<tr><td>Upward revaluation of machinery and buildings</td><td>allowed</td><td>not allowed</td></tr>
<tr><td>Reversal of an inventory write-down</td><td>allowed</td><td>usually not</td></tr>
<tr><td>Interest paid in the cash flow statement</td><td>operating or financing</td><td>operating</td></tr></table>
<p>Standards also change, and new financial products appear for which there is no rule yet. An analyst therefore follows the websites of the IASB and FASB and the notes on accounting policies.</p>`],
      ['fs-rep', 'What is in the report?', 'Notes, segments and management commentary', T`
<h3>Financial statement notes (footnotes)</h3>
<p>The statements show the numbers, the notes show <b>how they were made</b>. They are <b>audited</b>. They contain:</p>
<ul><li>basis of presentation: period, IFRS or US GAAP, which companies are included,</li><li>accounting methods, assumptions and estimates,</li><li>details: acquisitions, lawsuits, pension plans, contingencies and commitments, important customers, related party transactions, segments, events after the balance sheet date.</li></ul>
<h3>Segment reporting</h3>
<viz rule>
<viz seg>
<p>For each segment the following have to be disclosed: revenue (external and internal), profit, assets and liabilities, interest, acquisitions of assets, depreciation, other non-cash costs, tax, and results of associates. <b>Cost of goods sold is not compulsory.</b></p>
<h3>Management commentary (MD&amp;A)</h3>
<p>Management explains the year in its own words: nature of the business, objectives, performance, resources, risks, relationships. In the United States it must also cover trends, liquidity, capital resources, inflation, off-balance-sheet obligations and critical estimates.</p>
<div class="box warn"><p><b>Attention:</b> part of the commentary is <b>not audited</b>. It is valuable, but it is the voice of an interested party.</p></div>`],
      ['fs-aud', 'The audit report', 'What does the auditor guarantee?', T`
<p>The board appoints an independent accounting firm. The standard opinion says three things: (1) the statements are the responsibility of management, the auditor’s work was an independent review; (2) auditing standards were followed, so there is <b>reasonable assurance</b> that there is no material error; (3) the accounting principles and estimates are acceptable.</p>
<viz audit>
<ul><li><b>Key audit matters</b> (in the USA: critical audit matters): the choices that required the most judgement. Often the most interesting page of the report.</li>
<li><b>Going concern paragraph:</b> the auditor doubts that the company will survive. A strong warning sign.</li>
<li><b>Internal controls:</b> responsibility of management. For US listed companies the auditor also gives an opinion on them.</li></ul>
<div class="box key"><p><b>A clean opinion is not a recommendation to buy.</b> It says that a loss is truly a loss, not that the company is good.</p></div>
<h3>Other sources of information</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">From the issuer</span><p>Earnings calls, presentations, press releases, conversations with investor relations. Not audited.</p></div>
<div class="fcard"><span class="flabel">Public third party</span><p>Free industry reports, trade journals, government statistics, news, social media.</p></div>
<div class="fcard"><span class="flabel">Proprietary third party</span><p>Analyst reports, data platforms, consultancies. For payment.</p></div>
<div class="fcard"><span class="flabel">Proprietary primary research</span><p>Our own survey, trying out the product, an expert we have hired.</p></div>
</div>`],
      ['fs-prac', 'In practice', 'The first day with an unknown company', T`
<p>A fund manager asks: “Shall we buy bonds of this furniture maker? I need an answer by Thursday.”</p>
<ol class="steps">
<li><b>Pin down the question</b><span class="who">analyst</span><p>Five-year bond, so the question is not growth but whether it can pay interest and repay in bad years too.</p></li>
<li><b>Auditor’s report first</b><span class="who">15 minutes</span><p>Clean opinion. Key audit matter: value of inventories. She makes a note of this.</p></li>
<li><b>Notes</b><span class="who">2 hours</span><p>Accounting policies, debt maturities, lawsuits. She finds that 40% of the debt falls due in the same year.</p></li>
<li><b>Statements for five years</b><span class="who">spreadsheet</span><p>Common-size tables, ratios. Inventory grows twice as fast as sales. This confirms the auditor’s concern.</p></li>
<li><b>Commentary and earnings call</b><span class="who">what do they say about it?</span><p>Management mentions “stock-building for a new product line”. She checks with two retailers: the line is selling slowly.</p></li>
<li><b>One page</b><span class="who">report</span><p>Conclusion on top: only at a yield one point higher. Reasons, numbers, risks. Next review: after the half-year report.</p></li>
</ol>`],
    ],
    deals: {
      reg: { w: 720, h: 285, aria: 'Connections among standard setters, regulator, company, auditor and analyst', nodes: { S: { x: 115, y: 50, label: 'IASB, FASB', sub: 'write the standards', kind: 'mkt', w: 165 }, R: { x: 605, y: 50, label: 'SEC, FCA', sub: 'enforce them', kind: 'bank', w: 150 }, C: { x: 360, y: 135, label: 'Company', sub: 'prepares the statements', kind: 'me', w: 185 }, A: { x: 115, y: 230, label: 'Auditor', sub: 'gives an opinion', w: 150 }, I: { x: 605, y: 230, label: 'Analyst', sub: 'uses them for a decision', w: 180 } },
        edges: [{ from: 'S', to: 'C', label: 'rules', color: 'c2' }, { from: 'R', to: 'C', label: 'supervision', color: 'c5' }, { from: 'A', to: 'C', label: 'examines', color: 'c4' }, { from: 'C', to: 'I', label: 'annual report', color: 'c1' }],
        caption: 'Four actors stand between management and the reader’s trust. If any of them does not do its job, the reader learns of it too late.' },
    },
    viz: { gaap: vizGaap, rule: vizRule, seg: vizSeg, audit: vizAudit },
    qa: [
      ['Describe the six steps of the financial statement analysis framework.', '(1) Stating the objective and context: question, reader, form, time. (2) Gathering data: statements, industry and economic data, conversations. (3) Processing: adjustments, ratios, common-size tables, charts. (4) Analysis and interpretation: answering the original question. (5) Reporting the conclusion in an appropriate form. (6) Updating periodically. The first step determines all the others, because a lender and a shareholder need different things from the same data.', ['six steps in order', 'question first', 'processing before interpretation', 'update']],
      ['Why are the notes and management commentary important, and how do they differ?', 'The notes contain accounting methods, estimates, segment data, contingencies and events after the balance sheet date. Without them we do not know how the main figures came about. They are audited. Management commentary explains results, trends, risks and plans in the words of management. It gives context, but parts of it are not audited, and its authors have an interest in a favourable picture. So a statement in the commentary has to be checked against the notes and the numbers.', ['methods and estimates', 'audited notes', 'context', 'commentary partly unaudited']],
      ['What types of audit opinion are there?', 'An <b>unqualified</b> opinion says that the statements are fair in all material respects. A <b>qualified</b> opinion contains an exception to the accounting principles, which the report explains. An <b>adverse</b> opinion says that the statements are not fairly presented. A <b>disclaimer</b> means that the auditor could not form an opinion, for example because access was restricted. The last three are modified opinions. Doubt about going concern also deserves special attention.', ['unqualified', 'qualified', 'adverse', 'disclaimer']],
      ['What is the difference between standard-setting bodies and regulatory authorities?', 'Standard setters are professional organizations that write the accounting rules: the IASB issues IFRS, the FASB issues US GAAP. Regulatory authorities are government agencies with legal power to enforce compliance: the SEC in the United States, the FCA in the United Kingdom. IOSCO unites regulators but has no power of enforcement itself. Its aims are investor protection, fair and transparent markets, and the reduction of systemic risk.', ['write the rules', 'enforce the rules', 'IASB, FASB', 'IOSCO']],
      ['Why should an analyst follow the differences between IFRS and US GAAP?', 'Because the same economic event can lead to different profit, assets and ratios. If a European firm capitalizes development costs while an American competitor expenses them, the first looks more profitable, although the same amount of cash was spent. Before comparing, the figures must be adjusted. Standards also change with time and new transactions appear, which may break the comparability of the company’s own time series.', ['same event, different numbers', 'example', 'adjust before comparing', 'standards change']],
    ],
    probs: [
      ['Reportable segments', 'A company’s total revenue is 2,000, assets 1,500, profit 250. Segments (revenue/assets/profit): A 1,100/700/130; B 500/500/80; C 180/170/10; D 220/130/30. Which have to be reported?', [
        ['A', T`$$55\%,\ 46.7\%,\ 52\%$$ Yes.`],
        ['B', T`$$25\%,\ 33.3\%,\ 32\%$$ Yes.`],
        ['C', T`$$9\%,\ 11.3\%,\ 4\%$$ Yes, because of its assets.`],
        ['D', T`$$11\%,\ 8.7\%,\ 12\%$$ Yes.`],
        ['75% test', 'All four are reported, so 100% of external revenue is covered.']]],
      ['Segment margin', 'Last year: segment X had revenue 400, profit 60; Y had 600 and 30. This year: X 400 and 60; Y 900 and 45. What happened to the margin, and why?', [
        ['Last year', T`$$\frac{60 + 30}{1000} = 9\%$$`],
        ['This year', T`$$\frac{60 + 45}{1300} = 8.1\%$$`],
        ['Segments', T`$$X: 15\%\ \text{in both years},\qquad Y: 5\%\ \text{in both years}$$`],
        ['Interpretation', 'Neither business has deteriorated. The low-margin one has grown. Total profit rose by 17%.']]],
      ['Two sets of standards', 'Company E (IFRS) reports profit of 90, of which 40 of development cost was capitalized this year, and amortization of earlier capitalized costs was 12. Company U (US GAAP) reports 70. Compare them before tax.', [
        ['Adjustment of E', 'As if it had expensed everything: subtract this year’s development cost, add back the amortization.'],
        ['Calculation', T`$$90 - 40 + 12 = 62$$`],
        ['Interpretation', 'On a common basis E earned less than U (62 against 70), although at first glance it looked better.']]],
      ['Which source?', 'Where would you look for: (a) the pay of managers, (b) the depreciation method, (c) the reasons for falling margins, (d) quarterly revenue in the USA, (e) customers’ opinion of a product?', [
        ['(a)', 'Proxy statement.'], ['(b)', 'Notes on accounting policies.'], ['(c)', 'Management commentary, then verification with the segment note.'], ['(d)', 'Form 10-Q.'], ['(e)', 'Own survey: proprietary primary research.']]],
    ],
    mcq: [
      ['The first step of the analysis framework is:', ['gathering data', 'stating the objective and context', 'calculating ratios'], 1, 'The question determines which data are needed.'],
      ['Adjusting statements and calculating ratios belongs to:', ['processing data', 'analyzing and interpreting', 'reporting conclusions'], 0, 'Step three. Interpretation is step four.'],
      ['Who issues IFRS?', ['The FASB', 'The IASB', 'IOSCO'], 1, 'The FASB issues US GAAP, IOSCO is an organization of regulators.'],
      ['Which body has power to enforce compliance with rules?', ['The SEC', 'The IASB', 'The FASB'], 0, 'It is a government authority.'],
      ['The useful life assumed for machines is found in:', ['the auditor’s report', 'the notes', 'the proxy statement'], 1, 'Methods and estimates are described in the notes.'],
      ['An auditor finds the statements fair except for the valuation of one item. The opinion will be:', ['adverse', 'qualified', 'a disclaimer'], 1, 'An exception that can be separated.'],
      ['The company does not let the auditor see the contracts of a subsidiary, so no opinion can be formed. This is:', ['a disclaimer of opinion', 'an adverse opinion', 'an unqualified opinion'], 0, 'The scope of the audit was restricted.'],
      ['Which is most likely unaudited?', ['The notes on debt', 'Part of management commentary', 'The balance sheet'], 1, 'Notes belong to the audited statements.'],
      ['A segment has 8% of revenue, 7% of profit and 12% of assets. It:', ['has to be reported', 'does not have to be reported', 'has to be reported only under IFRS'], 0, 'It is enough for one of the three to exceed 10%.'],
      ['Which does not have to be disclosed about a segment?', ['Profit', 'Cost of goods sold', 'Depreciation'], 1, 'It is not on the compulsory list.'],
      ['Information about candidates for the board is found in:', ['Form 10-Q', 'the proxy statement', 'the auditor’s report'], 1, 'It contains matters shareholders vote on.'],
      ['A report bought from a data platform is:', ['a public third-party source', 'a proprietary third-party source', 'proprietary primary research'], 1, 'It was made by others, and it is not freely available.'],
    ],
    sum: {
      formTitle: 'Rules worth remembering', formHead: ['Topic', 'Rule', 'What to watch out for'],
      formulas: [
        ['reportable segment', 'more than 10% of revenue, assets <i>or</i> profit', 'one is enough'],
        ['coverage of segments', 'at least 75% of external revenue', 'otherwise further segments'],
        ['clean opinion', 'reasonable assurance, no material error', 'not a guarantee'],
        ['modified opinion', 'qualified, adverse, disclaimer', 'disclaimer: no opinion at all'],
        ['audited', 'statements and notes', 'commentary only partly'],
      ],
      mistakes: [['“The auditor prepares the statements.”', 'Management prepares them, the auditor gives an opinion.'], ['“A clean opinion means a healthy company.”', 'Only that the picture is fair, even if the picture is bad.'], ['“IOSCO is the world authority.”', 'It is an organization of authorities, without power of enforcement.'], ['Comparing an IFRS and a US GAAP company without adjustment.', 'First bring them to a common denominator.'], ['Mixing up adverse opinion and disclaimer.', 'In the first the auditor knows that it is wrong, in the second does not know.']],
      terms: [['accrual accounting', 'recording events when they happen'], ['footnotes', 'the audited explanation of the statements'], ['MD&A', 'management’s commentary'], ['proxy statement', 'document about matters to be voted on'], ['going concern', 'the company will continue to operate'], ['key audit matters', 'choices that required the most judgement'], ['segment', 'part of the company with its own risk and return'], ['internal controls', 'procedures against mistakes and fraud'], ['materiality', 'large enough to influence a decision']],
      goals: [['Describe the steps of the framework', '<a href="#fs-frame">Part 1</a>, T1'], ['Describe the roles of financial statement analysis', '<a href="#fs-theory">Theory</a>'], ['Importance of filings, notes, commentary and audit reports', '<a href="#fs-reg">Part 2</a>, <a href="#fs-rep">Part 3</a>, <a href="#fs-aud">Part 4</a>, T2, T3, P1'], ['Implications of alternative reporting systems and following changes in standards', '<a href="#fs-reg">Part 2</a>, T5, P3'], ['Describe other information sources', '<a href="#fs-aud">Part 4</a>, P4']],
      note: '<b>Which year is your exam?</b> The Financial Statement Analysis readings are the same in 2026 and 2027.',
    },
    defs: {},
    symbols: [],
    terms: [['management commentary', 'Management’s own explanation of results, risks and plans.'], ['going concern', 'The assumption that the company will continue to operate.'], ['systemic risk', 'The danger that the failure of one institution brings down the others.'], ['common-size', 'Every item expressed as a percentage, so size does not disturb the comparison.'], ['capitalized', 'Recorded as an asset and written off gradually.'], ['expensed', 'Charged against this year’s profit.'], ['related party transactions', 'Business with owners, managers or their families.'], ['contingencies', 'Obligations that depend on an uncertain event, such as a lawsuit.'], ['off-balance-sheet obligations', 'Commitments that do not appear in the balance sheet.'], ['associates', 'Companies in which we have significant influence but no control.'], ['key audit matter', 'A choice that required much judgement.']],
  });
})();
