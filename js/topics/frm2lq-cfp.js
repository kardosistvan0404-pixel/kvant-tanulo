/* FRM Part II · Liquidity and Treasury Risk · Contingency Funding Planning
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizDes(root) {
    caseLab(root, 'Which design principle is violated?', 'Contingency funding plans from practice.', [
      ['The plan of a credit card bank is copied from a mortgage bank.', 0, 'Alignment with business and risk profile', 'Different assets, different ways to money.'],
      ['The plan’s scenarios differ from those of the stress test; nobody knows why.', 1, 'Integration with other frameworks', 'Stress test, recovery plan and contingency plan should fit together.'],
      ['“In a crisis, suitable measures are taken.”', 2, 'Operational and flexible', 'Without amount, duration and responsible person it is not a plan.'],
      ['The IT department hears of its role on the day of the crisis.', 3, 'Inclusive of stakeholders', 'Everybody involved must have helped to write it and have practised.'],
      ['The press office says “all is well”, the call centre “no comment”.', 4, 'Supported by a communication plan', 'Contradictions accelerate a run.'],
    ], ['Alignment', 'Integration', 'Operational', 'Stakeholders', 'Communication']);
  }

  function vizEsc(root) {
    const f = frame(root, 'Early warning indicators and escalation', 'Six indicators; each gives 0 (green), 1 (amber) or 2 points (red). Own thresholds.');
    const D = [['Deposits, change in a week', -0.12, 0.02, 0.005, -0.01, -0.02, -0.05, p1, -1], ['CDS spread (bp)', 40, 900, 10, 80, 150, 350, n0, 1], ['Share price in a month', -0.7, 0.1, 0.01, -0.03, -0.15, -0.35, p0, -1], ['Days of survival in the stress test', 5, 120, 1, 75, 45, 30, n0, -1], ['Rating notches down', 0, 4, 1, 0, 1, 2, n0, 1], ['Mentions in social media, multiple of normal', 1, 30, 1, 2, 5, 12, n0, 1]];
    const S = D.map(d => slider(f.ctr, { label: d[0], min: d[1], max: d[2], step: d[3], value: d[4], format: d[7] }, upd));
    function upd() {
      const P0 = D.map((d, i) => { const v = S[i].value * d[8]; return v >= d[6] * d[8] ? 2 : v >= d[5] * d[8] ? 1 : 0; }), t0 = P0.reduce((a, b) => a + b, 0), k = t0 >= 7 || P0[0] === 2 && t0 >= 5 ? 3 : t0 >= 4 ? 2 : t0 >= 2 ? 1 : 0;
      f.plot.innerHTML = table(['Stage', 'Points', 'Who decides', 'What happens'], [['Normal', '0–1', 'treasury', 'weekly report'], ['Watch', '2–3', 'treasurer', 'daily report, lengthen funding'], ['Crisis stage 1', '4–6', 'crisis team', 'quiet measures: repo, slow down lending'], ['Crisis stage 2', '7+', 'CEO, board', 'visible measures: sale of assets, central bank']], [k]);
      f.out.innerHTML = `<span>Points: ${P0.join(' + ')} = <b>${t0}</b></span><span>Stage: <b>${['Normal', 'Watch', 'Crisis stage 1', 'Crisis stage 2'][k]}</b></span>`;
      explain(f.calc, [['Points help, but do not decide: if a team sees something that no indicator sees, it may activate the stage itself. Exception in this plan: with deposits in red, five points are enough for stage 2.', null]]);
    }
    upd();
  }

  function vizAct(root) {
    const f = frame(root, 'Ranking measures', 'Need: slider. Measures are used in the order chosen until the need is covered.');
    const A = [['Repo of government bonds', 8, 1, 0.1, 1], ['Reduce new lending', 3, 20, 0.6, 2], ['Raise deposit rates', 4, 7, 1.5, 3], ['Discount window', 9, 1, 0.5, 4], ['Sell corporate bonds', 5, 3, 4, 4], ['Securitise mortgages', 6, 60, 2, 1], ['Sell a subsidiary', 7, 150, 9, 5]];
    const n = slider(f.ctr, { label: 'Need (billion)', min: 1, max: 40, step: 1, value: 18, format: n0 }, upd);
    const t0 = slider(f.ctr, { label: 'Time available (days)', min: 1, max: 180, step: 1, value: 10, format: n0 }, upd);
    let k = 0; const N = ['By cost', 'By signal to the market', 'By speed']; N.forEach((x, i) => button(f, x, () => { k = i; upd(); }));
    function upd() {
      const O = A.map((a, i) => [...a, i]).sort((a, b) => a[[3, 4, 2][k]] - b[[3, 4, 2][k]]); let r = n.value, c = 0, sig = 0; const hot = [], R = O.map((a, i) => { const u = a[2] <= t0.value ? Math.min(r, a[1]) : 0; r -= u; c += u * a[3] / 100; if (u > 0) { hot.push(i); sig = Math.max(sig, a[4]); } return [a[0], n0(a[1]), n0(a[2]), `${n1(a[3])}%`, '●'.repeat(a[4]), u > 0 ? n1(u) : a[2] > t0.value ? 'too slow' : '–']; });
      f.plot.innerHTML = table(['Measure', 'Amount', 'Days', 'Cost', 'Signal', 'Used'], R, hot);
      f.out.innerHTML = `<span>Cost <b>${n2(c)}</b> billion</span><span>Strongest signal ${sig} of 5</span><span>${r > 0.01 ? `<b>${n1(r)} not covered</b>` : 'Covered'}</span>`;
      explain(f.calc, [['Amounts, days and costs are examples. One lesson remains the same: large amounts (securitisation, sale of parts of the company) need months. They have to be started before the crisis or do not exist.', null]]);
    }
    upd();
  }

  function vizTst(root) {
    const f = frame(root, 'How much is an untested source worth?', 'Planned 20 billion from five sources. Probability that each works on the first day.');
    const q = slider(f.ctr, { label: 'Untested: works with probability', min: 0.1, max: 1, step: 0.05, value: 0.55, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Tested: works with probability', min: 0.5, max: 1, step: 0.01, value: 0.97, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Sources tested in the last year', min: 0, max: 5, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const P0 = [1]; for (let i = 0; i < 5; i++) { const p = i < n.value ? v.value : q.value; for (let j = P0.length; j >= 0; j--) P0[j] = (P0[j] || 0) * (1 - p) + (j > 0 ? (P0[j - 1] || 0) * p : 0); }
      const E = 4 * (n.value * v.value + (5 - n.value) * q.value), m = Math.max(...P0.slice(0, 6));
      f.plot.innerHTML = bars(P0.slice(0, 6).map((p, i) => ({ label: `${4 * i} billion available`, off: 0, w: 100 * p / m, color: i >= 4 ? C1 : C2, text: p1(p) })));
      f.out.innerHTML = `<span>Expected: <b>${n1(E)}</b> of 20 billion</span><span>At least 16 billion: <b>${p0(P0[4] + P0[5])}</b></span>`;
      explain(f.calc, [['', T`4\cdot (${n.value}\cdot ${F(v.value, 2)} + ${5 - n.value}\cdot ${F(q.value, 2)}) = ${F(E, 1)}`], ['Assumption of independence flatters: often several sources fail for the same reason, such as missing documents at the central bank. SVB had not tested its discount window access in 2022 and could not move collateral in time.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/cfp', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 11',
    title: 'Contingency Funding Planning',
    lead: 'On the afternoon of 9 March 2023 Silicon Valley Bank needed 20 billion dollars. It had enough securities. But they were with the wrong custodian, the central bank’s last test had been long ago, and the time for transfers had passed. A contingency funding plan is not a document about money but about hours, telephone numbers and account numbers.',
    tex: T`\text{gap}_t = \htmlClass{c-prem}{\text{stress need}_t} - \text{buffer}_t \;\le\; \htmlClass{c-beta}{\text{contingent actions}_t}`,
    legend: [['c-prem', 'from the stress test'], ['c-beta', 'from the plan']],
    story: [
      ['cp-des', '<rect x="24" y="8" width="72" height="48" fill="none" stroke="currentColor" stroke-width="5"/><path d="M24 24 H96 M48 24 V56 M72 24 V56" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="40" r="7" fill="var(--hero-accent)"/>', 'Design', 'Five principles'],
      ['cp-gov', '<circle cx="60" cy="12" r="8" fill="var(--hero-accent)"/><path d="M60 20 V34 M24 48 V34 H96 V48 M60 34 V48" stroke="currentColor" stroke-width="5" fill="none"/><circle cx="24" cy="54" r="7" fill="currentColor"/><circle cx="60" cy="54" r="7" fill="currentColor"/><circle cx="96" cy="54" r="7" fill="currentColor"/>', 'Governance', 'Who may do what, and when'],
      ['cp-act', '<path d="M12 54 V44 H36 V34 H60 V24 H84 V14 H108 V54 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M84 14 H108 V54 H84 Z" fill="var(--hero-accent)"/>', 'Actions', 'From quiet to loud'],
      ['cp-tst', '<path d="M34 30 L54 50 L92 10" fill="none" stroke="var(--hero-accent)" stroke-width="8"/><rect x="16" y="6" width="88" height="54" rx="6" fill="none" stroke="currentColor" stroke-width="5"/>', 'Testing', 'Did it really work?'],
    ],
    secs: [
      ['cp-theory', '0. Theory', 'A fire drill for money', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Contingency funding plan (CFP)</b><p>Plan for covering a liquidity shortfall in an emergency.</p></div>
<div><b>Stress test</b><p>Finds how large the shortfall could be.</p></div>
<div><b>Early warning indicator</b><p>Sign that a crisis may be starting.</p></div>
<div><b>Escalation</b><p>Moving to the next stage, with more authority and measures.</p></div>
<div><b>Liquidity crisis team</b><p>Small group carrying out the plan.</p></div>
<div><b>Playbook</b><p>Instructions step by step.</p></div>
<div><b>Discount window</b><p>Lending facility of the US central bank against collateral.</p></div>
<div><b>Table-top exercise</b><p>Simulation of a crisis at a conference table.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Contingency plans existed before 2007, usually as an appendix. After the crisis the Basel Committee (principle 11) and US supervisors (2010) made them mandatory, and in July 2023, after three bank failures, an addendum reminded banks to test their access to the central bank in practice. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: stress test and plan are question and answer</h3>
<p>The stress test says: in this scenario 12 billion are missing on day nine. The contingency plan says: they come from here, by then, through this person. If one exists without the other, either the amount or the way is missing.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Normal sources are closed.</b> The plan must not rely on the very money whose disappearance caused the crisis.</p>
<p><b>2. Measures are visible.</b> Every sale tells the market something. Order is therefore part of the plan.</p>
<p><b>3. People are missing or overloaded.</b> Deputies, lists and short paths.</p>
</div>`],
      ['cp-des', '1. Design', 'Five principles', T`
<viz vizDes>
<table class="t"><thead><tr><th>Principle</th><th>What it means</th></tr></thead><tbody>
<tr><td>Aligned to business and risk profile</td><td>products, funding, customers, size, countries</td></tr>
<tr><td>Integrated</td><td>with stress tests, risk appetite, recovery and resolution plan, business continuity</td></tr>
<tr><td>Operational and actionable, but flexible</td><td>amounts, durations, telephone numbers; and a menu instead of a fixed order</td></tr>
<tr><td>Inclusive of stakeholders</td><td>business, treasury, risk, finance, operations, legal, communication, IT</td></tr>
<tr><td>Supported by a communication plan</td><td>who says what to employees, customers, rating agencies, supervisors, press</td></tr>
</tbody></table>
<deal dealCfp>
<table class="t"><thead><tr><th></th><th>Contingency funding plan</th><th>Recovery plan</th><th>Resolution plan</th></tr></thead><tbody>
<tr><td>Aim</td><td>restore liquidity</td><td>restore the bank as a whole</td><td>orderly failure</td></tr>
<tr><td>Who acts</td><td>treasury, crisis team</td><td>board</td><td>authority</td></tr>
</tbody></table>`],
      ['cp-gov', '2. Governance', 'Who may do what, and when', T`
<table class="t"><thead><tr><th>Who</th><th>Role</th></tr></thead><tbody>
<tr><td>Board</td><td>approves the plan annually; is informed at every activation</td></tr>
<tr><td>Management / crisis committee</td><td>activates stages, decides on visible measures</td></tr>
<tr><td>Liquidity crisis team</td><td>treasury, finance, risk, business; meets daily, carries out</td></tr>
<tr><td>Treasury</td><td>cash position, funding, collateral, central bank</td></tr>
<tr><td>Risk management</td><td>indicators, stress tests, independent view</td></tr>
<tr><td>Business</td><td>slow down lending, talk with customers</td></tr>
<tr><td>Legal, communication, operations</td><td>contracts, statements, settlement</td></tr>
</tbody></table>
<h3>Monitoring and escalation</h3>
<viz vizEsc>
<p>Two groups of indicators: <b>market and business</b> (share price, CDS, spreads, ratings, press, asset quality) and <b>liquidity health</b> (deposits, renewal rates, buffer, LCR, survival horizon).</p>`],
      ['cp-act', '3. Actions', 'From quiet to loud', T`
<viz vizAct>
<p>First a <b>gap analysis</b>: for each scenario and period, expected sources and uses, normal and stressed. For each measure the plan states:</p>
<ul><li>amount, under stress and not under normal conditions;</li><li>time until money is received;</li><li>cost and effect on capital and profit;</li><li>preconditions: documents, collateral, consent;</li><li>responsible person and deputy;</li><li>signal to the market.</li></ul>
<table class="t"><thead><tr><th>Group</th><th>Examples</th></tr></thead><tbody>
<tr><td>Assets</td><td>sale or repo of securities, loan sales, securitisation, curtailment of new loans</td></tr>
<tr><td>Liabilities</td><td>higher deposit rates, term funds, mortgage bank loans (FHLB), parent support</td></tr>
<tr><td>Central bank</td><td>discount window, standing repo facility, emergency facilities</td></tr>
<tr><td>Capital</td><td>dividend cancellation, issue, sale of parts of the company</td></tr>
</tbody></table>`],
      ['cp-tst', '4. Testing', 'Did it really work?', T`
<viz vizTst>
<table class="t"><thead><tr><th>Test</th><th>What is examined</th></tr></thead><tbody>
<tr><td>Small real transactions</td><td>repo with every counterparty; borrow at the central bank and repay; sell securities</td></tr>
<tr><td>Operational readiness</td><td>collateral transfer, signatories, cut-off times, systems</td></tr>
<tr><td>Table-top exercise</td><td>decisions, communication, cooperation</td></tr>
<tr><td>Alarm test</td><td>is the team complete within two hours?</td></tr>
</tbody></table>
<h3>Data and reporting</h3>
<p>In a crisis daily or even more frequent: cash position, large withdrawals, available collateral by place of custody, measures carried out, remaining capacity. See <a href="#/frm2lq/reporting">Reporting</a>.</p>
<p>US supervisors’ addendum of 28 July 2023: maintain several contingent sources, test regularly, do not hesitate to include the discount window. Reform of the discount window and requirements for pre-positioned collateral are discussed further.</p>`],
      ['cp-prac', 'In practice', 'The first 24 hours', T`
<ol class="steps">
<li><b>8:10</b><span class="who">treasury</span><p>Deposits −2.4% since yesterday. Indicator red.</p></li>
<li><b>8:30</b><span class="who">treasurer</span><p>Telephone conference of the crisis team; stage 1.</p></li>
<li><b>9:15</b><span class="who">risk</span><p>Combined scenario recalculated with actual outflows: gap of 6 billion on day four.</p></li>
<li><b>10:00</b><span class="who">treasury</span><p>Repo 3 billion with four counterparties; collateral to the central bank.</p></li>
<li><b>11:00</b><span class="who">communication</span><p>One text for branches, call centre, press.</p></li>
<li><b>12:00</b><span class="who">CEO</span><p>Call to supervisors, before they call.</p></li>
<li><b>15:00</b><span class="who">business</span><p>Calls to 50 largest depositors; new loans above 20 million need approval.</p></li>
<li><b>18:00</b><span class="who">crisis committee</span><p>Situation report; stage 2 is prepared for tomorrow.</p></li>
</ol>`],
    ],
    deals: { dealCfp: { w: 740, h: 180, aria: 'From stress test to contingency funding plan', nodes: { S: { x: 105, y: 80, label: 'Stress test', sub: 'how much is missing?', kind: 'me', w: 160 }, I: { x: 320, y: 80, label: 'Indicators', sub: 'is it starting?', kind: 'mkt', w: 140 }, P: { x: 505, y: 80, label: 'CFP', sub: 'who, what, when', kind: 'me', w: 130 }, R: { x: 660, y: 80, label: 'Recovery plan', sub: 'if that fails', kind: 'bank', w: 130 } }, edges: [{ from: 'S', to: 'I', label: '', color: 'c1' }, { from: 'I', to: 'P', label: '', color: 'c1' }, { from: 'P', to: 'R', label: '', color: 'c2' }], caption: 'All four should work with the same scenarios and the same data.' } },
    viz: { vizDes, vizEsc, vizAct, vizTst },
    qa: [
      ['How are contingency funding plan and liquidity stress testing related?', 'The stress test determines size, timing and causes of possible shortfalls; the contingency funding plan specifies how they are covered. Scenarios, indicators and data should be the same. Results of stress tests size the menu of measures and set triggers, and experience from testing the plan improves the assumptions of the stress test.', ['question and answer', 'same scenarios', 'feedback']],
      ['Which principles guide the design of a contingency funding plan?', 'It should be aligned to the business and risk profile, integrated into broader risk management, operational and actionable yet flexible, inclusive of relevant stakeholder groups and supported by a communication plan. This prevents generic documents that cannot be applied in an emergency.', ['five principles', 'example']],
      ['What are the key components?', 'Governance and oversight with roles; scenarios and liquidity gap analysis; contingent actions with amounts, timing and priority; monitoring and escalation through early warning indicators and stages; and data and reporting. Testing and annual review keep them current.', ['governance', 'gap analysis', 'actions', 'escalation', 'data']],
      ['How should measures be selected and ranked?', 'By stressed capacity, speed, cost, effect on capital, preconditions and the signal they give. Quiet measures such as repo come first, visible ones such as asset sales at a loss or central bank borrowing later, although one must not wait too long for fear of signals. Slow measures have to be prepared or begun early.', ['capacity, speed, cost', 'signal', 'prepare']],
      ['Why is testing essential, and what is tested?', 'Untested sources fail for trivial reasons such as missing documents, custody or cut-off times. Banks test through small transactions, transfers of collateral, communication exercises and simulations with management. Findings are documented and remedied. The 2023 failures showed that existing but immobile collateral is useless.', ['operational readiness', 'simulation', 'SVB']],
    ],
    probs: [
      ['Gap analysis (4 points)', 'Day 10: outflows deposits 14, wholesale 9, lines 3; inflows 5; buffer after haircut 12 (billion). Gap? Measures: repo 4, discount window 6, sale 3 (at a loss of 5%). Covered?', [
        ['Need', T`$$26 - 5 = 21$$`],
        ['Gap', T`$$9$$`],
        ['Measures', T`$$4 + 6 + 3 = 13 \ge 9:\ \text{repo and 5 from the window suffice}$$`]]],
      ['Expected capacity (3 points)', 'Five sources of 4 billion each. One tested (97%), four not (55%). Expected amount? Probability that all five work?', [
        ['Expected', T`$$4\,(0.97 + 2.2) = 12.7$$`],
        ['All', T`$$0.97\cdot 0.55^4 = 8.9\%$$`]]],
      ['Cost of a measure (3 points)', 'Sale of bonds of nominal value 5 billion with book value of 98% at a price of 91%. Cash? Effect on capital of 4 billion?', [
        ['Cash', T`$$4.55$$`],
        ['Loss', T`$$0.35 = 8.8\%\ \text{of capital}$$`]]],
      ['Higher deposit rates (3 points)', 'Paying 1.5 points more brings 4 billion new deposits, but is also paid on 10 of existing deposits. Cost per year? Per unit of new money?', [
        ['Cost', T`$$14\cdot 1.5\% = 0.21$$`],
        ['Per unit', T`$$5.25\%\ \text{on top of the old rate}$$`]]],
      ['Points (2 points)', 'Indicators: deposits 1, CDS 2, share 1, horizon 1, rating 0, media 2. Stage according to the table in part 2?', [
        ['Sum', T`$$7:\ \text{crisis stage 2}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Larch’s contingency funding plan has 90 pages. Largest measure: “unsecured borrowing from banks: 8 billion”. Second: securitisation of car loans, 5 billion “within some days” (last carried out six years ago). Third: central bank, 6 billion; the collateral agreement is unsigned. The head of the crisis team left in June. The communication section reads: “to be added”. The stress test shows a gap of 9 billion on day 12.</p>',
    mcq: [
      ['Case: unsecured borrowing from banks as the main measure is:', ['worthless in the very scenario for which the plan is meant', 'ideal because it is fast', 'required', 'the quietest measure'], 0, 'The interbank market closes first when doubts arise.'],
      ['Case: the securitisation within some days is:', ['unrealistic: it takes weeks to months and practice', 'normal', 'faster than repo', 'free'], 0, 'Data, rating, documents and investors are needed.'],
      ['Case: what should be done first about the central bank?', ['Sign agreements, deliver collateral, draw and repay a test amount', 'Cancel the source', 'Double the amount in the plan', 'Wait for the crisis'], 0, 'Operational readiness determines whether it can be used within a day.'],
      ['Case: with realistic values the plan covers:', ['nothing reliably of the 9 billion', '19 billion', '13 billion', '9 billion exactly'], 0, 'None of the three measures works at present.'],
      ['The stress test supplies the contingency plan with:', ['amount and timing of the possible shortfall', 'names of the press officers', 'share price targets', 'tax rates'], 0, 'The plan in turn shows how the gap is closed.'],
      ['“Operational and actionable yet flexible” means:', ['concrete measures with details, but choice according to the situation', 'one fixed sequence for all crises', 'no details', 'only the board may act'], 0, 'No crisis exactly follows the scenario.'],
      ['Which is a liquidity health indicator?', ['Renewal rate of wholesale funds', 'Share price of the bank', 'Rating of competitors', 'GDP growth'], 0, 'Share prices belong to the market indicators.'],
      ['Raising deposit rates sharply in a crisis has the disadvantage that:', ['it signals need and is also paid to existing customers', 'it takes a year', 'it reduces deposits', 'it is prohibited'], 0, 'The marginal cost of the new money is far above the rate.'],
      ['Who should activate stage 2 with visible measures?', ['Top management in accordance with the plan', 'A trader', 'The auditors', 'Largest depositor'], 0, 'Because of effects on reputation and capital.'],
      ['A contingency funding plan differs from a recovery plan in that it:', ['aims at restoring liquidity, whereas the recovery plan covers capital and the whole business', 'is written by the authority', 'only applies after insolvency', 'contains no measures'], 0, 'The resolution plan in turn serves orderly failure.'],
      ['The best test of a repo line is:', ['small actual transactions at intervals', 'a letter from the counterparty', 'its mention in the plan', 'a historical chart'], 0, 'Practice proves documents, settlement and willingness.'],
      ['A communication plan is needed primarily because:', ['contradictory or late statements accelerate withdrawals', 'customers like letters', 'it reduces funding costs directly', 'supervisors write it'], 0, 'On 8 March 2023 SVB’s announcement came without prepared explanation.'],
    ],
    sum: {
      formulas: [['gap', T`$\text{outflows}-\text{inflows}-\text{buffer}$`, 'by scenario and day'], ['capacity', T`$\sum_i q_i A_i$`, 'q: works'], ['cost of higher rates', T`$\Delta r\,(N+O)/N$`, 'per unit of new money']],
      mistakes: [['Plan = paper.', 'Practice.'], ['Bank loans as a source.', 'Closed in crisis.'], ['Normal amounts.', 'Stressed.'], ['Never the central bank.', 'Prepare it.']],
      terms: [['pre-positioned', 'collateral already at the central bank'], ['FHLB', 'Federal Home Loan Banks'], ['stakeholder', 'person or group concerned'], ['cut-off', 'latest time of the day'], ['LCT', 'liquidity crisis team']],
      goals: [['Stress test and plan', '<a href="#cp-theory">Theory</a>, T1, P1'], ['Design', '<a href="#cp-des">Part 1</a>, T2'], ['Components', '<a href="#cp-gov">Parts 2</a> and <a href="#cp-act">3</a>, T3, T4, P3–P5'], ['Testing', '<a href="#cp-tst">Part 4</a>, T5, P2']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/reporting">Liquidity Risk Reporting and Stress Testing</a>. Next: <a href="#/frm2lq/deposits">Managing and Pricing Deposit Services</a>.',
    },
    defs: { q: ['Probability that a source works', ''], A: ['Amount of a source', ''], N: ['New deposits', ''], O: ['Old deposits also receiving the higher rate', ''], d: ['Increase in the deposit rate', ''] },
    symbols: [['q_i', 'q'], ['A_i', 'A'], ['\\Delta r', 'd'], ['N', 'N'], ['O', 'O']],
    terms: [['CDS', 'Insurance against default of an issuer; its spread measures distrust.'], ['securitisation', 'Bundling loans into securities.'], ['custodian', 'Institution holding securities.']],
  });
})();
