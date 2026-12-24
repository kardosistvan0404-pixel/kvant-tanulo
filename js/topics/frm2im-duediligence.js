/* FRM Part II · Risk Management and Investment Management · Performing Due Diligence on Managers and Funds
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTest(root) {
    caseLab(root, 'Investment, risk, operations or fraud?', 'To which part of the examination does the question belong?', [
      ['Who sets the price of the private loans in the portfolio?', 2, 'Operations', 'Valuation; if it is the manager alone, also a sign of fraud risk.'],
      ['What did you do in the week with the largest loss?', 0, 'Investment', 'Shows discipline, stop rules and honesty.'],
      ['How long would it take to sell everything, and how long may investors have to wait?', 1, 'Risk', 'Match between assets and redemption terms.'],
      ['Why was the auditor changed twice in three years?', 3, 'Fraud', 'A classic warning.'],
      ['Who may transfer money, and how many signatures are necessary?', 2, 'Operations', 'Separation of functions.'],
    ], ['Investment', 'Risk', 'Operations', 'Fraud']);
  }

  function vizBe(root) {
    const f = frame(root, 'Does the management company survive?', 'Fee income and costs (million a year). A firm that loses money is a risk for investors.');
    const a = slider(f.ctr, { label: 'Assets (million)', min: 10, max: 1000, step: 10, value: 120, format: n0 }, upd), m = slider(f.ctr, { label: 'Management fee', min: 0.005, max: 0.025, step: 0.0025, value: 0.015, format: p2 }, upd), c = slider(f.ctr, { label: 'Fixed costs', min: 0.5, max: 10, step: 0.5, value: 3, format: n1 }, upd), v = slider(f.ctr, { label: 'Variable costs (share of assets)', min: 0, max: 0.004, step: 0.0005, value: 0.001, format: p2 }, upd), g = slider(f.ctr, { label: 'Return after management fee', min: -0.2, max: 0.3, step: 0.01, value: 0.0, format: h0 }, upd);
    function upd() {
      const I = x => m.value * x + 0.2 * Math.max(0, g.value) * x, K = x => c.value + v.value * x, u = m.value - v.value, be = c.value / u, X = Math.max(400, Math.min(1000, be * 1.6), a.value * 1.1);
      draw(f.plot, { height: 190, x: { domain: [0, X], label: 'Assets (million)', format: n0 }, y: { domain: [0, Math.max(I(X), K(X)) * 1.05], label: 'Million', format: n0 }, legend: [{ label: 'fees', color: C1 }, { label: 'costs', color: C2 }], series: [{ type: 'line', data: [[0, 0], [X, I(X)]], color: C1, width: 3 }, { type: 'line', data: [[0, K(0)], [X, K(X)]], color: C2, width: 3 }, { type: 'vline', value: a.value, color: MUTED }] });
      f.out.innerHTML = `<span>Result <b>${s2(I(a.value) - K(a.value))}</b> million</span><span>Break-even with management fees only: <b>${n0(be)}</b> million</span>`;
      explain(f.calc, [['', T`AUM^* = \frac{${F(c.value, 1)}}{${P(m.value, 2)} - ${P(v.value, 2)}} = ${F(be, 0)}`], ['Below: does the manager pay from own pocket, save on controls, or take larger risks in the hope of performance fees?', null]]);
    }
    upd();
  }

  function vizLm(root) {
    const f = frame(root, 'Do assets fit the redemption terms?', 'Share of the fund that can be sold within a time and share investors may demand.');
    const a = slider(f.ctr, { label: 'Liquid assets (one week)', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd), h = slider(f.ctr, { label: 'Time to sell half of the rest (months)', min: 1, max: 36, step: 1, value: 9, format: n0 }, upd), n = slider(f.ctr, { label: 'Notice period (months)', min: 0, max: 12, step: 1, value: 1, format: n0 }, upd), q = slider(f.ctr, { label: 'Investors who want out', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const L = t => a.value * Math.min(1, t / 0.25) + (1 - a.value) * (1 - Math.pow(0.5, t / h.value)), g = L(n.value + 0.25), X = linspace(0, 24, 96).map(t => [t, L(t)]);
      let w = 0; while (w < 400 && L(w) < q.value) w += 0.25;
      draw(f.plot, { height: 190, x: { domain: [0, 24], label: 'Months', format: n0 }, y: { domain: [0, 1.02], label: 'Share of the fund', format: p0 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'line', data: [[0, 0], [n.value, 0], [n.value, q.value], [24, q.value]], color: C2, width: 2.5 }] });
      f.out.innerHTML = `<span>Available on the date: <b>${p0(g)}</b>, demanded ${p0(q.value)}</span><span>${g >= q.value ? 'Fits' : `<b>Gap of ${p0(q.value - g)}</b>: gate, suspension or forced sale`}</span><span>${w < 400 ? `Would be possible after ${n1(w)} months` : 'Practically never possible'}</span>`;
      explain(f.calc, [['Red: what is demanded. Blue: what can be sold without great losses.', T`${F(a.value, 2)} + ${F(1 - a.value, 2)}\,\bigl(1 - 0.5^{${F(n.value + 0.25, 2)}/${h.value}}\bigr) = ${P(g, 0)}`], ['Too generous terms are no favour: the last investors pay for them.', null]]);
    }
    upd();
  }

  function vizScore(root) {
    const f = frame(root, 'Veto instead of average', 'Score of 0 to 10 for three areas. Investment weighs half, the others a quarter each.');
    const I = slider(f.ctr, { label: 'Investment process', min: 0, max: 10, step: 0.5, value: 9, format: n1 }, upd), R = slider(f.ctr, { label: 'Risk management', min: 0, max: 10, step: 0.5, value: 7, format: n1 }, upd), O = slider(f.ctr, { label: 'Operations', min: 0, max: 10, step: 0.5, value: 3, format: n1 }, upd);
    function upd() {
      const s = 0.5 * I.value + 0.25 * R.value + 0.25 * O.value, m = Math.min(I.value, R.value, O.value);
      f.plot.innerHTML = bars([['Investment', I.value], ['Risk', R.value], ['Operations', O.value]].map(([l, v]) => ({ label: l, off: 0, w: 10 * v, color: v < 5 ? C2 : C1, text: n1(v) })));
      f.out.innerHTML = `<span>Average <b>${n2(s)}</b></span><span>By average: ${s >= 6 ? 'invest' : 'reject'}</span><span>With a veto below 5: <b>${m < 5 ? 'reject' : s >= 6 ? 'invest' : 'reject'}</b></span>`;
      explain(f.calc, [['', T`0.5\cdot ${F(I.value, 1)} + 0.25\cdot ${F(R.value, 1)} + 0.25\cdot ${F(O.value, 1)} = ${F(s, 2)}`], ['Good returns cannot compensate for missing segregation of assets. Operational risk has no reward: nobody is paid for it.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/duediligence', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · Chapter 10',
    title: 'Performing Due Diligence on Managers and Funds',
    lead: 'Somebody lends a stranger ten million because the stranger was right last year, has a nice office, and a friend has lent money too. Said like this it sounds mad. In fund investment it is called “allocation based on track record and references”. Due diligence consists of asking the questions one would ask with one’s own money, and of asking a second person who has no interest in the answer.',
    tex: T`AUM^* = \frac{\htmlClass{c-prem}{K}}{\htmlClass{c-beta}{m} - v}`,
    legend: [['c-prem', 'fixed costs of the management company'], ['c-beta', 'management fee; v: variable costs']],
    story: [
      ['du-fai', '<path d="M14 14 L44 30 L70 26 L84 56" fill="none" stroke="currentColor" stroke-width="6"/><path d="M96 14 L108 26 M108 14 L96 26" stroke="var(--hero-accent)" stroke-width="6"/>', 'Failures', 'Why funds die'],
      ['du-pro', '<circle cx="48" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="6"/><path d="M62 42 L84 58" stroke="var(--hero-accent)" stroke-width="8"/>', 'Process', 'Three skills'],
      ['du-ope', '<circle cx="42" cy="34" r="15" fill="none" stroke="currentColor" stroke-width="7" stroke-dasharray="7 5"/><circle cx="82" cy="26" r="11" fill="none" stroke="var(--hero-accent)" stroke-width="6" stroke-dasharray="6 4"/>', 'Operations', 'Who holds the money?'],
      ['du-que', '<path d="M26 8 H94 V58 H26 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M36 20 L41 25 L49 16 M36 36 L41 41 L49 32" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M58 22 H84 M58 38 H84 M58 50 H76" stroke="currentColor" stroke-width="4"/>', 'Questionnaire', 'What to ask'],
    ],
    secs: [
      ['du-theory', '0. Theory', 'Look before leaping', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Due diligence</b><p>Examination before investment and continuously afterwards.</p></div>
<div><b>Investment due diligence</b><p>Strategy, team, results.</p></div>
<div><b>Operational due diligence</b><p>Processes, controls, service providers.</p></div>
<div><b>Administrator</b><p>Independent firm that calculates fund value and maintains the register.</p></div>
<div><b>Custodian, prime broker</b><p>Holds the assets.</p></div>
<div><b>Lock-up, gate</b><p>Investors may not or only partly withdraw.</p></div>
<div><b>Track record</b><p>History of returns.</p></div>
<div><b>DDQ</b><p>Due diligence questionnaire.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The phrase comes from American securities law of 1933: dealers were not liable if they had investigated with “due diligence”. In hedge funds it became a profession only after 2008. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three different skills</h3>
<p>A fund needs ability to invest, to control risk and to run a business. Successful investors often have the first. Most sudden failures come from the third.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Statements can be checked.</b> Ask service providers directly, not through the manager.</p>
<p><b>2. Examination is not a one-off.</b> People, strategy and size change.</p>
<p><b>3. No size is too famous.</b> References by well-known investors replace nothing: they too relied on others.</p>
</div>`],
      ['du-fai', '1. Failures', 'Why funds die', T`
<table class="t"><thead><tr><th>Cause</th><th>Pattern</th></tr></thead><tbody>
<tr><td>Poor investment decisions</td><td>concentrated bet, no stop</td></tr>
<tr><td>Excess leverage and maturity mismatch</td><td>broker raises margin</td></tr>
<tr><td>Operational failures</td><td>errors in valuation, settlement, transfers</td></tr>
<tr><td>Fraud</td><td>invented returns, theft</td></tr>
<tr><td>Outflows</td><td>poor performance, one large investor leaves</td></tr>
<tr><td>Company too small</td><td>fees do not cover costs</td></tr>
</tbody></table>
<viz vizBe>
<p>Since 2008 costs of regulation and technology have risen: many small funds do not reach break-even on management fees. Ask: how many months can the firm live without performance fees?</p>`],
      ['du-pro', '2. Process', 'Three skills', T`
<viz vizTest>
<h3>Investment</h3>
<ul><li><b>Strategy:</b> which securities, why does the opportunity exist, how are ideas found, how many positions, when to sell? What if everybody does it?</li>
<li><b>Ownership:</b> who owns the firm, who is remunerated how, who can go? Is the manager’s own money inside?</li>
<li><b>Track record:</b> audited? by whom achieved? with what assets? worst month and reaction?</li>
<li><b>People:</b> references (also those not named by the manager), background check, court files, conflicts. A check costs from less than a thousand to several thousand dollars: nothing in comparison to an investment.</li></ul>
<h3>Risk management</h3>
<ul><li>Which risks are measured, how, with what limits, by whom? To whom does the risk officer report?</li><li>How are securities valued, which share by models?</li><li>Leverage, also through derivatives; history of leverage;</li><li>liquidity of assets against redemption terms and financing;</li><li>exposure to tail events; stress tests.</li></ul>
<viz vizLm>`],
      ['du-ope', '3. Operations', 'Who holds the money?', T`
<deal dealDd>
<table class="t"><thead><tr><th>Area</th><th>Check</th></tr></thead><tbody>
<tr><td>Internal controls</td><td>separation of trading, settlement, accounting; two signatures; procedures in writing</td></tr>
<tr><td>Documents</td><td>terms, conflicts of interest, limits of liability, who pays which costs; who appoints directors, and do they ever refuse?</td></tr>
<tr><td>Service providers</td><td>known, independent; how long; ask them personally</td></tr>
<tr><td>Annual accounts</td><td>opinion without reservations? footnotes; size of fees against the statement; level 3 assets</td></tr>
<tr><td>Business model</td><td>break-even, succession, insurance, emergency plan</td></tr>
</tbody></table>
<h3>Fraud risk: warning signals</h3>
<ul><li>related parties as brokers, administrators or auditors;</li><li>illiquid assets valued by the manager;</li><li>court cases, particularly concerning fraud;</li><li>returns too regular;</li><li>frequent change of auditors or an unknown one;</li><li>the manager is the dominant customer of the service provider;</li><li>pressure, secrecy, refusal of answers.</li></ul>
<p>A practical case: <a href="#/frm2im/madoff">Madoff</a>.</p>`],
      ['du-que', '4. Questionnaire', 'What to ask', T`
<viz vizScore>
<ol><li>General: ownership, registration, addresses, staff, changes.</li><li>Organisation: committees, responsibilities, compliance, code of conduct.</li><li>Performance: since inception, by month, audited, largest losses.</li><li>Portfolio: number, concentration, turnover, leverage, share of illiquid assets.</li><li>Risk: measures, limits, breaches, stress tests.</li><li>Terms: fees, high-water mark, lock-up, notice, gate, side letters.</li><li>Service providers: administrator, custodian, auditor, lawyers, with contact persons.</li><li>Operations: valuation, cash control, IT, backup, cyber security.</li><li>Legal: disputes, investigations, conflicts.</li></ol>
<p>The questionnaire is a beginning. Contradictions are examined on site: ask three people the same question.</p>
<p>Two teams, one for investment and one for operations, with a <b>veto</b> for the second, prevent enthusiasm from outweighing defects. CAIA treats the practice in detail: <a href="#/caia2dd/operations">Operational due diligence</a>, <a href="#/caia2dd/process">Investment process</a>, <a href="#/caia2dd/terms">Terms</a>.</p>`],
      ['du-prac', 'In practice', 'Two days on site', T`
<ol class="steps">
<li><b>Before</b><span class="who">analyst</span><p>Questionnaire, accounts of three years, register entries.</p></li>
<li><b>Independent</b><span class="who">operations team</span><p>Phone numbers of administrator and bank looked up oneself.</p></li>
<li><b>Morning</b><span class="who">manager</span><p>One trade from idea to sale, with documents.</p></li>
<li><b>Noon</b><span class="who">risk officer</span><p>“When did you last say no?” Example demanded.</p></li>
<li><b>Afternoon</b><span class="who">accountant</span><p>Show a transfer: who enters, who releases?</p></li>
<li><b>Second day</b><span class="who">administrator</span><p>Prices for 8% of assets come from the manager.</p></li>
<li><b>Report</b><span class="who">both teams</span><p>Investment: yes. Operations: only after independent valuation.</p></li>
<li><b>After</b><span class="who">analyst</span><p>Quarterly calls, yearly visit, triggers for a new examination.</p></li>
</ol>`],
    ],
    deals: { dealDd: { w: 740, h: 270, aria: 'Independent parties around a fund', nodes: { I: { x: 95, y: 60, label: 'Investors', sub: 'money', kind: 'mkt', w: 130 }, F: { x: 370, y: 60, label: 'Fund', sub: 'legal entity', kind: 'me', w: 130 }, C: { x: 645, y: 60, label: 'Custodian', sub: 'holds assets', kind: 'bank', w: 130 }, M: { x: 370, y: 210, label: 'Manager', sub: 'decides only', kind: 'me', w: 140 }, A: { x: 95, y: 210, label: 'Administrator', sub: 'calculates value', kind: 'bank', w: 140 }, U: { x: 645, y: 210, label: 'Auditor', sub: 'confirms', kind: 'bank', w: 130 } }, edges: [{ from: 'I', to: 'F', label: 'subscription', color: 'c1' }, { from: 'F', to: 'C', label: 'assets', color: 'c1' }, { from: 'M', to: 'F', label: '', color: 'c2' }, { from: 'A', to: 'I', label: '', color: 'c3' }, { from: 'U', to: 'C', label: '', color: 'c3' }], caption: 'The manager decides but touches neither money nor the calculation. If one firm occupies three of the boxes, stop.' } },
    viz: { vizTest, vizBe, vizLm, vizScore },
    qa: [
      ['Why do funds fail?', 'Because of poor investment decisions, excess leverage and maturity mismatch, operational failures, fraud, outflows after weak performance or withdrawal of a large investor, and management companies that do not cover their costs. Operational causes and fraud play a large part in sudden failures.', ['investment', 'leverage', 'operations and fraud', 'business']],
      ['What are the elements of the due diligence process?', 'Examination of the investment process (strategy, team, ownership, track record, references), of risk management (measures, limits, valuation, leverage, liquidity, tails), and of the operational environment (controls, documents, service providers, accounts), followed by assessment of business model and fraud risk, decision with veto, and monitoring.', ['three areas', 'business and fraud', 'monitoring']],
      ['By which criteria is a fund’s risk management judged?', 'Independence of the risk officer; appropriateness of measures and models for the strategy; limits and responses to breaches; valuation of securities; history and sources of leverage; match of asset liquidity with redemption and financing terms; tail risk and stress tests; and consistency between reported and actual risks.', ['independence', 'valuation, leverage', 'liquidity, tail']],
      ['What is examined in the operational environment?', 'Separation of duties and cash controls; written procedures; legal documents including liability, conflicts and governance by directors; quality and independence of administrator, custodian, prime broker and auditor; financial statements with footnotes and opinion; valuation; technology and continuity.', ['controls', 'documents', 'service providers']],
      ['How are business model risk and fraud risk evaluated?', 'Business model risk: relation of fee income and fixed costs, working capital, break-even assets, dependence on performance fees or single investors, succession, insurance. Fraud risk: related-party service providers, illiquid manager-valued assets, litigation, unusual returns, change of auditors and secrecy; plus background checks and independent confirmation of assets.', ['break-even', 'warning signals', 'confirmation']],
    ],
    probs: [
      ['Break-even (3 points)', 'Costs 3 million plus 0.1% of assets; fee 1.5%. Break-even? Result with 120 million without performance fee?', [
        ['Break-even', T`$$\frac{3}{0.014} = 214$$`],
        ['Result', T`$$1.8 - 3.12 = -1.32$$`]]],
      ['Performance fee needed (3 points)', 'The same fund, 20% performance fee. What return after management fee covers the loss?', [
        ['Amount', T`$$\frac{1.32}{0.2} = 6.6$$`],
        ['Return', T`$$\frac{6.6}{120} = 5.5\%$$`]]],
      ['Liquidity (3 points)', '30% liquid; of the rest half can be sold in nine months. Notice one month plus one week. Available? Demand 60%?', [
        ['Rest', T`$$1 - 0.5^{1.25/9} = 9.2\%$$`],
        ['Available', T`$$30 + 70\cdot 0.092 = 36.4\%$$`],
        ['Gap', T`$$23.6\%$$`]]],
      ['Score (2 points)', 'Investment 9, risk 7, operations 3; weights 50/25/25. Average? Decision with a veto below 5?', [
        ['Average', T`$$7.0$$`],
        ['Veto', 'Reject until operational defects are corrected.']]],
      ['Value of a check (3 points)', 'Investment 10 million, probability of fraud 1%, loss 80%. The check costs 15,000 and discovers half. Expected benefit?', [
        ['Expected loss', T`$$10\cdot 0.01\cdot 0.8 = 80{\small\text{k}}$$`],
        ['Avoided', T`$$40{\small\text{k}}$$`],
        ['Net', T`$$25{\small\text{k}}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Fund Marten: 140 million, credit strategy with 35% loans without market price, valued by the portfolio manager; monthly redemption with ten days’ notice; return 11% a year, only one negative month in six years. The administrator is owned by the manager’s sister-in-law. Auditor: a firm of two persons, third auditor in five years. Fixed costs 2.8 million, management fee 1%. A well-known foundation has invested.</p>',
    mcq: [
      ['Case: the most serious observation regarding independence is:', ['administrator owned by a relative together with manager-valued loans', 'fee of 1%', 'credit strategy', '140 million of assets'], 0, 'Nobody independent confirms value or existence.'],
      ['Case: break-even assets on the management fee:', ['280 million', '140 million', '28 million', '2.8 billion'], 0, '2.8/0.01: the firm depends on performance fees, that is on its own valuations.'],
      ['Case: monthly redemption with 35% illiquid loans is:', ['a mismatch at the expense of those who remain', 'an advantage without cost', 'typical and harmless', 'prohibited everywhere'], 0, 'Those who leave first receive the liquid part.'],
      ['Case: the investment of the well-known foundation is:', ['no substitute for own examination', 'proof of quality', 'a reason to skip operations', 'a guarantee of liquidity'], 0, 'It may have relied on others as well.'],
      ['Most sudden collapses of funds have to do with:', ['operational defects and fraud, often together with leverage', 'high management fees', 'too much diversification', 'too many staff'], 0, 'They cannot be seen from returns.'],
      ['Who should calculate net asset value?', ['An independent administrator', 'The portfolio manager', 'The largest investor', 'The sales department'], 0, 'Otherwise the manager determines his or her own fee.'],
      ['Which question belongs to risk management?', ['How has leverage developed over time?', 'Who pays travel expenses?', 'How many offices are there?', 'Which university did the analyst attend?'], 0, 'Leverage history shows discipline and dependence on financing.'],
      ['A veto for the operational team makes sense because:', ['operational risk is not rewarded and cannot be offset by return', 'it saves time', 'investment teams are superfluous', 'the law requires it'], 0, 'An average would conceal a fatal defect.'],
      ['References named by the manager should:', ['be supplemented by independently found ones', 'suffice', 'be ignored', 'replace the background check'], 0, 'Nobody names dissatisfied persons.'],
      ['Business model risk rises if:', ['fees barely cover fixed costs and one investor holds half the assets', 'there are many investors', 'assets grow slowly', 'the manager owns part of the fund'], 0, 'Loss of the investor would close the firm.'],
      ['When reading financial statements one should especially note:', ['footnotes on valuation, related parties, and any qualified opinion', 'the layout', 'the number of pages', 'only net income'], 0, 'The important facts are in the notes.'],
      ['After the investment due diligence:', ['continues with regular reviews and triggers', 'is over', 'is taken over by the manager', 'is done only in case of losses'], 0, 'Staff, size and strategy change.'],
    ],
    sum: {
      formulas: [['break-even', T`$AUM^*=\frac{K}{m-v}$`, ''], ['value of a check', T`$p\cdot L\cdot d-c$`, 'fraud probability, loss, detection rate, cost']],
      mistakes: [['Good returns suffice.', 'Three skills.'], ['Friends have invested.', 'Own examination.'], ['Average score.', 'Veto.'], ['Generous redemption is good.', 'Mismatch.']],
      terms: [['side letter', 'special conditions for one investor'], ['key person clause', 'rights if a person leaves'], ['qualified opinion', 'auditor’s reservation'], ['gross negligence', 'limit of a manager’s exclusion of liability'], ['level 3 assets', 'valued by models without market data']],
      goals: [['Failures, business model', '<a href="#du-fai">Part 1</a>, T1, T5, P1, P2'], ['Process, risk', '<a href="#du-pro">Part 2</a>, T2, T3, P3'], ['Operations, fraud', '<a href="#du-ope">Part 3</a>, T4, P5'], ['Questionnaire', '<a href="#du-que">Part 4</a>, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2im/hedgefunds">Hedge Funds</a>. Next: <a href="#/frm2im/fraud">Predicting Fraud by Investment Managers</a>.',
    },
    defs: { A: ['Assets at which fees cover costs', ''], K: ['Fixed costs a year', ''], m: ['Management fee', ''], v: ['Variable costs per unit of assets', ''], p: ['Probability of fraud', ''], L: ['Loss in case of fraud', ''], d: ['Share of frauds discovered by the check', ''], c: ['Cost of the check', ''] },
    symbols: [['AUM^*', 'A'], ['K', 'K'], ['m', 'm'], ['v', 'v'], ['p', 'p'], ['L', 'L'], ['d', 'd'], ['c', 'c']],
    terms: [['net asset value', 'Value of the fund after debts.'], ['prime broker', 'Bank that finances and settles for hedge funds.'], ['high-water mark', 'Performance fee only on new highs.']],
  });
})();
