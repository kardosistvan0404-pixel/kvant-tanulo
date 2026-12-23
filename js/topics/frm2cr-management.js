/* FRM Part II · Credit Risk · Credit Risk Management in Banks
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizGrp(root) {
    const f = frame(root, 'Large exposure limit', 'A group consisting of parent and subsidiary, amounts in million.');
    const S = [['Loan to the parent', 0, 400, 140], ['Loan to the subsidiary', 0, 400, 90], ['Guarantee given for the subsidiary', 0, 200, 50], ['Undrawn credit line (counted at 40%)', 0, 400, 80]].map(([l, a, b, v]) => slider(f.ctr, { label: l, min: a, max: b, step: 5, value: v, format: n0 }, upd));
    const K = slider(f.ctr, { label: 'Tier 1 capital', min: 200, max: 5000, step: 50, value: 1200, format: n0 }, upd);
    function upd() {
      const v = S.map((s, i) => s.value * (i === 3 ? 0.4 : 1)), G = v.reduce((a, b) => a + b, 0), L = 0.25 * K.value, m = Math.max(G, L); let o = 0;
      f.plot.innerHTML = bars([...['Parent', 'Subsidiary', 'Guarantee', 'Credit line'].map((l, i) => { const r = { label: l, off: 100 * o / m, w: 100 * v[i] / m, color: C1, text: n0(v[i]) }; o += v[i]; return r; }), { label: 'Limit (25%)', off: 0, w: 100 * L / m, color: C4, text: n0(L) }]);
      f.out.innerHTML = `<span>Group: <b>${n0(G)} million = ${p1(G / K.value)}</b> of Tier 1</span><span>${G > L ? '<b>Limit exceeded</b>' : 'Within the limit'}</span>`;
      explain(f.calc, [
        ['Sum of the group:', T`${v.map(x => F(x, 0)).join('+')} = ${F(G, 0)}`],
        ['Relative to capital:', T`${F(G, 0)}/${F(K.value, 0)} = ${P(G / K.value, 1)}`],
        ['No single item looks large. Between two global systemically important banks the limit is only 15%.', null],
      ]);
    }
    upd();
  }

  function vizCls(root) {
    caseLab(root, 'Classify the loan', 'Typical supervisory classes. Not only days in arrears count.', [
      ['Payments on time, rising profits, comfortable coverage.', 0, 'Standard', 'Repayment is not in doubt.'],
      ['45 days in arrears; the largest customer has been lost, but reserves exist.', 1, 'Watch (special mention)', 'Potential weakness that needs attention.'],
      ['120 days overdue; repayment is only possible by selling the warehouse.', 2, 'Substandard', 'Clear weakness: the primary source of repayment is insufficient.'],
      ['Seven months overdue, collateral covers a third, negotiations about a haircut.', 3, 'Doubtful', 'Full recovery is improbable; the amount is still uncertain.'],
      ['Company liquidated, nothing left, only an uncertain lawsuit.', 4, 'Loss', 'Practically uncollectable: write off.'],
      ['Pays punctually, but only because the bank grants a new loan for each interest payment.', 2, 'Substandard', 'Evergreening: without new money it would be overdue.'],
    ], ['Standard', 'Watch', 'Substandard', 'Doubtful', 'Loss']);
  }

  function vizEcl(root) {
    const f = frame(root, 'Expected credit loss under IFRS 9', 'Loan of 10 million, repaid at the end.');
    const n = slider(f.ctr, { label: 'Remaining years', min: 1, max: 10, step: 1, value: 3, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'PD per year (given survival)', min: 0.0025, max: 0.3, step: 0.0025, value: 0.03, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'LGD', min: 0.05, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Effective interest rate', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    let st = 1; ['Stage 1', 'Stage 2', 'Stage 3'].forEach((s, i) => button(f, s, () => { st = i + 1; upd(); }));
    function upd() {
      let q = 1, E = 0; const R = []; for (let t = 1; t <= n.value; t++) { const m = q * p.value, x = m * l.value * 1e4 / (1 + r.value) ** t; q -= m; E += x; R.push([String(t), p2(m), n4(1 / (1 + r.value) ** t), n1(x)]); } const e1 = p.value * l.value * 1e4 / (1 + r.value), e3 = l.value * 1e4, A = st === 1 ? e1 : st === 2 ? E : e3;
      f.plot.innerHTML = table(['Year', 'Marginal PD', 'Discount factor', 'Loss (thousand)'], st === 1 ? R.slice(0, 1) : R);
      f.out.innerHTML = `<span>Allowance in stage ${st}: <b>${n1(A)} thousand</b></span><span>Interest is calculated on the <b>${st === 3 ? 'net' : 'gross'}</b> amount</span><span>Stage 2 / stage 1: ${n1(E / e1)} times</span>`;
      explain(f.calc, [
        st === 3 ? ['Default has occurred: PD = 100%, loss remains', T`10{,}000\cdot ${F(l.value, 2)} = ${F(e3, 0)}`] : ['Marginal PD × LGD × exposure, discounted:', T`ECL = ${st === 1 ? F(R[0] ? e1 : 0, 1) : F(E, 1)}`],
        ['Stage 2 if credit risk has risen significantly since origination (30 days overdue: rebuttable presumption). Stage 3 with 90 days.', null],
        ['The jump from stage 1 to stage 2 happens without any missed payment: it is the most disputed number in bank accounts.', null],
      ]);
    }
    upd();
  }

  function vizRat(root) {
    const f = frame(root, 'Asset quality ratios', 'Amounts in million.');
    const L = slider(f.ctr, { label: 'Loans', min: 500, max: 5000, step: 50, value: 2000, format: n0 }, upd);
    const N0 = slider(f.ctr, { label: 'Non-performing loans', min: 0, max: 400, step: 5, value: 90, format: n0 }, upd);
    const A = slider(f.ctr, { label: 'Allowance at the end', min: 0, max: 300, step: 1, value: 54, format: n0 }, upd);
    const A0 = slider(f.ctr, { label: 'Allowance at the beginning', min: 0, max: 300, step: 1, value: 46, format: n0 }, upd);
    const W = slider(f.ctr, { label: 'Written off during the year', min: 0, max: 100, step: 1, value: 6, format: n0 }, upd);
    const E = slider(f.ctr, { label: 'Equity', min: 50, max: 600, step: 10, value: 240, format: n0 }, upd);
    function upd() {
      const pr = A.value - A0.value + W.value;
      f.plot.innerHTML = table(['Ratio', 'Value', 'What it shows'], [['NPL ratio', p1(N0.value / L.value), 'lending mistakes of the past'], ['Coverage', N0.value ? p0(A.value / N0.value) : 'none', 'how much has been admitted'], ['Net NPL / equity', p0((N0.value - A.value) / E.value), 'hidden threat to capital'], ['Cost of risk', p2(pr / L.value), 'speed of deterioration']]);
      f.out.innerHTML = `<span>Provision expense of the year: <b>${n0(Math.abs(pr))} million${pr < 0 ? ' (released)' : ''}</b></span>`;
      explain(f.calc, [
        ['Movement of the allowance: opening + expense − write-offs = closing.', T`\text{expense} = ${F(A.value, 0)} - ${F(A0.value, 0)} + ${F(W.value, 0)} = ${F(pr, 0)}`],
        ['Trap: the NPL ratio also falls when the loan book grows quickly, because new loans have not had time to go bad.', null],
      ]);
    }
    upd();
  }

  function vizGro(root) {
    const f = frame(root, 'Growth beautifies the ratio', 'Loans go bad mainly in the third year. Growth as chosen.');
    const g = slider(f.ctr, { label: 'Annual growth of new loans', min: -0.3, max: 0.6, step: 0.05, value: 0.35, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Share of each vintage that eventually goes bad', min: 0.01, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const cur = [0.05, 0.3, 0.65, 0.9, 1], R = gr => { const o = []; for (let T1 = 1; T1 <= 10; T1++) { let L = 0, B = 0; for (let v = Math.max(1, T1 - 4); v <= T1; v++) { const x = (1 + gr) ** (v - 1); L += x; B += x * b.value * cur[T1 - v]; } o.push([T1, B / L]); } return o; }, A = R(g.value), Z = R(0);
      draw(f.plot, { height: 180, x: { domain: [1, 10], label: 'Year', format: n0 }, y: { domain: [0, b.value * 1.05], label: 'NPL ratio', format: p1 }, legend: [{ label: 'with growth', color: C2 }, { label: 'without growth', color: MUTED }], series: [{ type: 'line', data: Z, color: MUTED, width: 2 }, { type: 'line', data: A, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>NPL ratio in year 10: <b>${p1(A[9][1])}</b>, without growth ${p1(Z[9][1])}</span><span>True quality of the loans: ${p1(b.value)}</span>`;
      explain(f.calc, [['The same loans, the same quality: only the average age differs. Therefore look at vintages, not only at the ratio.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/management', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · New reading',
    title: 'Credit Risk Management in Banks',
    lead: 'A supervisor enters a bank and asks four questions. Is there a written credit policy? Is risk spread? Are deteriorating loans recognised in time? And has enough been set aside for them? Whoever can answer these four questions with figures knows whether the bank is healthy.',
    tex: T`ECL = \sum_t \frac{\htmlClass{c-beta}{PD^{\text{marg}}_t}\cdot LGD_t\cdot EAD_t}{(1+\htmlClass{c-prem}{EIR})^t}`,
    legend: [['c-beta', '12 months or lifetime: depends on the stage'], ['c-prem', 'effective interest rate']],
    story: [
      ['ma-con', '<circle cx="46" cy="32" r="22" fill="var(--hero-accent)"/><circle cx="86" cy="16" r="7" fill="currentColor"/><circle cx="96" cy="36" r="7" fill="currentColor"/><circle cx="82" cy="52" r="7" fill="currentColor"/>', 'Concentration', 'Everything on one name'],
      ['ma-cls', '<rect x="12" y="10" width="16" height="44" fill="currentColor" opacity=".25"/><rect x="32" y="10" width="16" height="44" fill="currentColor" opacity=".45"/><rect x="52" y="10" width="16" height="44" fill="currentColor" opacity=".65"/><rect x="72" y="10" width="16" height="44" fill="currentColor" opacity=".85"/><rect x="92" y="10" width="16" height="44" fill="var(--hero-accent)"/>', 'Asset classification', 'From standard to loss'],
      ['ma-pro', '<path d="M14 52 H46 V38 H76 V16 H108" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M14 56 H108" stroke="currentColor" stroke-width="4"/>', 'Provisions', 'Three stages'],
      ['ma-sup', '<circle cx="52" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="6"/><path d="M66 42 L88 58" stroke="currentColor" stroke-width="8"/><path d="M44 34 V28 M52 34 V20 M60 34 V25" stroke="var(--hero-accent)" stroke-width="5"/>', 'Supervision', 'What ratios reveal'],
    ],
    secs: [
      ['ma-theory', '0. Theory', 'Admitting losses in time', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Credit policy</b><p>Written rules: for what, to whom, at what price, with what security, who decides.</p></div>
<div><b>Connected clients</b><p>One controls the other, or one would drag down the other.</p></div>
<div><b>Non-performing loan (NPL)</b><p>More than 90 days overdue or repayment unlikely.</p></div>
<div><b>Provision expense</b><p>Cost in the income statement of the period.</p></div>
<div><b>Allowance</b><p>Accumulated balance deducted from loans.</p></div>
<div><b>Specific, general</b><p>For an identified bad loan; for losses not yet identified.</p></div>
<div><b>Write-off</b><p>The loan leaves the books; the claim remains legally.</p></div>
<div><b>ECL</b><p>Expected credit loss under IFRS 9.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Before 2018 accounting allowed only losses that had already “occurred”. In 2007 banks thus reported record profits with hardly any provisions, and one year later everything at once. The G20 demanded a forward-looking rule: IFRS 9, in the US CECL. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a loan loss occurs gradually</h3>
<p>Loans do not go bad on the day when payment is missed. They have been deteriorating for months. Good management consists in admitting this before the borrower does.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Classification is honest.</b> Evergreening conceals losses: new loan to pay the old one.</p>
<p><b>2. The PD forecast includes the economy.</b> Models react late or excessively.</p>
<p><b>3. Collateral values are realistic.</b> Old appraisals are the most frequent reason for insufficient allowances.</p>
</div>`],
      ['ma-con', '1. Concentration', 'Everything on one name', T`
<viz vizGrp>
<h3>Difficulties of measuring</h3>
<ul><li>Who belongs together? A supplier with a single customer is legally independent but will fail together with it.</li><li>Guarantees, letters of credit and undrawn lines must be converted.</li><li>Industries and regions: no fixed limit, but supervisors ask.</li></ul>`],
      ['ma-cls', '2. Asset classification', 'From standard to loss', T`
<table class="t"><thead><tr><th>Class</th><th>Content</th><th>Typical arrears</th></tr></thead><tbody>
<tr><td>Standard</td><td>repayment not in doubt</td><td>none</td></tr>
<tr><td>Watch</td><td>potential weakness</td><td>under 90 days</td></tr>
<tr><td>Substandard</td><td>clear weakness, reliance on collateral</td><td>over 90 days</td></tr>
<tr><td>Doubtful</td><td>full recovery improbable</td><td>over 180 days</td></tr>
<tr><td>Loss</td><td>practically uncollectable</td><td>about one year</td></tr>
</tbody></table>
<viz vizCls>
<h3>Signs of evergreening</h3>
<p>Repeated extension, growing accrued interest, interest added to principal, rating improving without payments. It keeps bad companies alive and takes credit from good ones.</p>`],
      ['ma-pro', '3. Provisions', 'Three stages', T`
<table class="t"><thead><tr><th>Stage</th><th>Condition</th><th>Allowance</th><th>Interest on</th></tr></thead><tbody>
<tr><td>1</td><td>no significant deterioration</td><td>12-month ECL</td><td>gross amount</td></tr>
<tr><td>2</td><td>credit risk significantly increased</td><td>lifetime ECL</td><td>gross amount</td></tr>
<tr><td>3</td><td>impaired</td><td>lifetime ECL</td><td>net amount</td></tr>
</tbody></table>
<viz vizEcl>
<p>CECL (US) demands lifetime losses from the first day: no jump, but each new loan costs more at once.</p>
<p>In regulatory capital (Tier 2) only general allowances count: up to 1.25% of credit risk-weighted assets in the standardised approach; in the internal ratings approach the excess over expected loss, up to 0.6%. Specific allowances are already tied to identified losses.</p>`],
      ['ma-sup', '4. Supervision', 'What ratios reveal', T`
<viz vizRat>
<viz vizGro>
<h3>Working out problem loans</h3>
<p>More equity or collateral, rescheduling, new investor, sale of collateral, foreclosure. British tradition keeps loans that are fully provided for on the books, the American one writes them off quickly: net loans are equal, coverage ratios not comparable.</p>
<h3>Questions the board should ask</h3>
<p>Does the price cover the risk? How great is concentration? How accurate were ratings? What happens under stress? Are breaches of limits reported?</p>
<p>See also: <a href="#/cfa2fsa/banks">Analysis of banks (CFA)</a>, <a href="#/frm2cr/governance">Governance</a>.</p>`],
      ['ma-prac', 'In practice', 'Quarterly review of the loan book', T`
<ol class="steps">
<li><b>List arrears</b><span class="who">loan administration</span><p>Over 30, 60, 90 days.</p></li>
<li><b>Check early warnings</b><span class="who">credit analyst</span><p>Overdrawn accounts, late annual reports.</p></li>
<li><b>Classify</b><span class="who">credit risk</span><p>14 loans from standard to watch.</p></li>
<li><b>Assign stages</b><span class="who">accounting</span><p>100 million moved to stage 2.</p></li>
<li><b>Calculate</b><span class="who">system</span><p>Allowance from 6.0 to 9.0 million.</p></li>
<li><b>Adjust</b><span class="who">model committee</span><p>Surcharge for energy-intensive companies.</p></li>
<li><b>Pass on</b><span class="who">workout department</span><p>Loans over 90 days leave the relationship manager.</p></li>
<li><b>Report</b><span class="who">CRO to the board</span><p>NPL 4.5%, coverage 60%, by vintage.</p></li>
</ol>`],
    ],
    viz: { vizGrp, vizCls, vizEcl, vizRat, vizGro },
    qa: [
      ['What belongs in a credit policy?', 'Target markets and types of loans, limits per name, industry and country, approval authorities, pricing, requirements on collateral and documentation, rules for classification, provisions and handling of problem loans, as well as exceptions and their approval. It is in writing, linked to the strategy, approved by the board and reviewed regularly.', ['limits', 'classification', 'provisions', 'exceptions']],
      ['Explain the three stages of IFRS 9.', 'Stage 1: no significant deterioration since origination, allowance for the expected loss of twelve months. Stage 2: significant increase in credit risk, presumed at 30 days overdue, lifetime expected loss. Stage 3: impaired, presumed at 90 days, lifetime loss and interest only on the net amount. The transition to stage 2 causes a jump although no payment has been missed.', ['12 months', 'lifetime', 'net interest']],
      ['Distinguish provision, allowance and write-off.', 'A provision is an expense of the period. The allowance is the accumulated balance that reduces the book value of loans. With a write-off the loan is removed from the books against the allowance, without a new expense, while the legal claim persists. Closing allowance equals opening allowance plus provisions minus write-offs.', ['expense', 'balance', 'removal']],
      ['Why may only general allowances count as Tier 2 capital?', 'Specific allowances are assigned to losses already identified and thus no longer available. General allowances cover losses not yet identified and can absorb future ones freely. Even so they are limited to 1.25% of credit risk-weighted assets in the standardised approach because their real availability is uncertain.', ['freely available', '1.25% of RWA']],
      ['Which asset quality ratios does a supervisor use and what are their pitfalls?', 'NPL ratio, coverage by allowances, net NPL to equity and cost of risk. The NPL ratio looks backwards, falls through growth or write-offs and depends on honest classification. Coverage is not comparable internationally because of different write-off practices and collateral. Therefore analysis by vintage and migration between classes is needed.', ['four ratios', 'growth', 'write-off practice']],
    ],
    probs: [
      ['Group limit (3 points)', 'Tier 1 capital 1,200 million. Parent 140, subsidiary 90, guarantee 50, undrawn line 80 (40%). Exposure relative to capital? Permitted?', [
        ['Group', T`$$140 + 90 + 50 + 32 = 312$$`],
        ['Ratio', T`$$26\% \gt 25\%:\ \text{not permitted}$$`]]],
      ['Expected credit loss (4 points)', '10 million, three years, EIR 5%, LGD 40%, conditional PD 3% a year. Stage 1 and stage 2?', [
        ['Stage 1', T`$$\frac{0.03\cdot 0.4\cdot 10\text{m}}{1.05} = 114{,}286$$`],
        ['Marginal PDs', T`$$3\%,\ 2.91\%,\ 2.823\%$$`],
        ['Stage 2', T`$$114{,}286 + 105{,}578 + 97{,}534 = 317{,}398$$`]]],
      ['Allowance movement (2 points)', 'Opening 46, closing 54, written off 6 million; loans 2,000. Expense and cost of risk?', [
        ['Expense', T`$$54 - 46 + 6 = 14\ \text{million}$$`],
        ['Cost of risk', T`$$0.70\%$$`]]],
      ['Ratios (2 points)', 'NPL 90, allowance 54, equity 240, loans 2,000 million. NPL ratio, coverage, net NPL / equity?', [
        ['Ratios', T`$$4.5\%,\quad 60\%,\quad \frac{36}{240} = 15\%$$`]]],
      ['Stage transfer (3 points)', '1,000 million of loans, 12-month PD 1.5%, LGD 40%. 100 million move to stage 2 (lifetime PD 9%). Allowance before and after (undiscounted)?', [
        ['Before', T`$$6.0\ \text{million}$$`],
        ['After', T`$$900\cdot 0.006 + 100\cdot 0.036 = 9.0\ \text{million}$$`],
        ['Reading', 'A tenth of the loans moves, the allowance rises by half.']]],
    ],
    vignette: '<p><b>Case.</b> Bank Delvar grew by 40% a year; its NPL ratio fell from 4 to 2.5%. Tier 1 capital 600 million. Exposure to a construction group: loans 95 million to three companies, guarantees 35, undrawn lines 60 (40%). A hotel chain has received three extensions, and interest is added to the loan; the bank lists it as “standard”. Allowance 30, NPL 75, equity 640 million.</p>',
    mcq: [
      ['Case: the falling NPL ratio shows:', ['possibly only the young age of the loan book', 'certainly better quality', 'lower growth', 'higher allowances'], 0, 'The denominator grew faster than loans can go bad. An analysis by vintage is necessary.'],
      ['Case: exposure to the construction group relative to Tier 1 is:', ['25.7%, above the limit', '15.8%', '21.7%', '31.7%'], 0, '95 + 35 + 24 = 154; 154/600.'],
      ['Case: the hotel loan should be classified:', ['at least as substandard', 'as standard', 'as watch only if 90 days overdue', 'as written off'], 0, 'Repeated extension and capitalised interest are typical of evergreening.'],
      ['Case: coverage and net NPL to equity are:', ['40% and 7.0%', '30% and 11.7%', '40% and 11.7%', '250% and 4.7%'], 0, '30/75; 45/640.'],
      ['In stage 1 of IFRS 9 the allowance is:', ['expected loss from defaults within the next twelve months', 'lifetime expected loss', 'zero', 'the whole loan'], 0, 'Lifetime losses are only recognised after a significant increase in risk.'],
      ['Interest income in stage 3 is calculated on:', ['the net amount after allowance', 'the gross amount', 'the collateral', 'nothing'], 0, 'This prevents income being shown that will probably never arrive.'],
      ['Which allowance may count towards Tier 2 capital?', ['The general one, within limits', 'The specific one', 'Both without limit', 'Neither'], 0, 'Only it is still freely available for losses.'],
      ['The Basel large exposure limit between two G-SIBs is:', ['15% of Tier 1 capital', '25%', '10%', '800%'], 0, 'For others 25% applies.'],
      ['A loan is written off. The immediate effect on net loans, if fully provided for:', ['none', 'they fall by the amount', 'they rise', 'equity falls'], 0, 'Loan and allowance disappear by the same amount.'],
      ['Compared with IFRS 9, CECL:', ['recognises lifetime losses from the first day', 'has four stages', 'recognises only losses that have occurred', 'applies to shares'], 0, 'The jump between stage 1 and 2 is thus avoided.'],
      ['Two independent companies count as connected clients if:', ['the failure of one would probably cause the failure of the other', 'they use the same bank', 'they are in the same city', 'they have equal ratings'], 0, 'Economic dependence is sufficient; control is not necessary.'],
      ['Evergreening is harmful to the economy because:', ['it ties up credit in companies that are not viable', 'it lowers interest rates', 'it raises capital', 'it speeds up bankruptcy'], 0, 'Losses are postponed and usually grow.'],
    ],
    sum: {
      formulas: [['ECL', T`$\sum\tfrac{PD^{marg}LGD\,EAD}{(1+EIR)^t}$`, ''], ['expense', 'closing − opening + write-offs', ''], ['large exposure', 'group / Tier 1 ≤ 25%', 'G-SIBs 15%'], ['net NPL / equity', T`$(NPL-A)/E$`, '']],
      mistakes: [['Change in allowance = expense.', 'Add write-offs.'], ['Stage 2 means default.', 'Only increased risk.'], ['Low NPL = good loans.', 'Growth, write-offs.'], ['Undrawn lines ignored.', 'Conversion factor.']],
      terms: [['EIR', 'effective interest rate'], ['vintage', 'loans of the same year of origination'], ['G-SIB', 'global systemically important bank'], ['workout', 'department for problem loans'], ['rebuttable presumption', 'applies unless the contrary is shown']],
      goals: [['Policy, limits, concentration', '<a href="#ma-con">Part 1</a>, T1, P1'], ['Classification', '<a href="#ma-cls">Part 2</a>'], ['Provisions, IFRS 9', '<a href="#ma-pro">Part 3</a>, T2, T3, T4, P2, P5'], ['Ratios, problem loans', '<a href="#ma-sup">Part 4</a>, T5, P3, P4']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2cr/governance">Governance of Credit Risk</a>. Next: <a href="#/frm2cr/modelling">Introduction to Credit Risk Modelling</a>.',
    },
    defs: { ECL: ['Expected credit loss', ''], PD: ['Marginal default probability in year t', ''], LGD: ['Loss given default', ''], EAD: ['Exposure at default', ''], EIR: ['Effective interest rate', 'Discount rate for the ECL.'], t: ['Year', ''] },
    symbols: [['ECL', 'ECL'], ['LGD_t', 'LGD'], ['EAD_t', 'EAD'], ['EIR', 'EIR'], ['t', 't']],
    terms: [['Tier 1', 'Core capital of a bank.'], ['Evergreening', 'New loans to pay old ones and hide losses.'], ['letters of credit', 'Bank’s promise to pay for its customer.']],
  });
})();
