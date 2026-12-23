/* FRM Part II · Credit Risk · Governance of Credit Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizLin(root) {
    caseLab(root, 'Which line of defence?', 'Who does this task?', [
      ['A relationship manager proposes a loan of 12 million and is responsible for its result.', 0, 'First line', 'The business unit creates and owns the risk.'],
      ['Independent analyst confirms or corrects the internal rating.', 1, 'Second line', 'Credit risk management challenges the business.'],
      ['It is checked whether approvals of the past year were granted by authorised persons.', 2, 'Third line', 'Internal audit examines whether the other two work.'],
      ['A new exposure limit for construction companies is calculated.', 1, 'Second line', 'Setting rules and monitoring limits.'],
      ['Lawyers examine the enforceability of a guarantee.', 1, 'Second line', 'Legal and compliance belong to it.'],
      ['The audit committee receives a report on deficiencies in the rating process.', 2, 'Third line', 'Direct reporting line to the board, outside management.'],
      ['The trader notices that the counterparty’s limit is exceeded and reports it.', 0, 'First line', 'Responsibility for risk begins with those who take it.'],
    ], ['First line: business', 'Second line: risk, compliance, legal', 'Third line: audit']);
  }

  function vizBon(root) {
    const f = frame(root, 'Why the business side cannot decide alone', 'A banker’s calculation: bonus today, loss in three years.');
    const v = slider(f.ctr, { label: 'Loan (million)', min: 1, max: 100, step: 1, value: 30, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'PD over the term', min: 0, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Income of the bank over the term', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Bonus (share of income)', min: 0, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Part of the bonus that can be reclaimed on default', min: 0, max: 1, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const I = v.value * m.value * 1000, bank = I * (1 - b.value) - v.value * 1000 * p.value * 0.6 + I * b.value * c.value * p.value, ban = I * b.value * (1 - c.value * p.value), w = Math.max(Math.abs(bank), ban, 1);
      f.plot.innerHTML = bars([['Banker', ban, C4], ['Bank', bank, bank < 0 ? C2 : C1]].map(x => ({ label: x[0], off: x[1] < 0 ? 50 + 50 * x[1] / w : 50, w: 50 * Math.abs(x[1]) / w, color: x[2], text: `${s0(x[1])} thousand` })));
      f.out.innerHTML = `<span>Expected: banker <b>${s0(ban)}</b>, bank <b>${s0(bank)}</b> thousand</span><span>${bank < 0 && ban > 0 ? '<b>Conflict of interest</b>' : 'Interests point in the same direction'}</span>`;
      explain(f.calc, [
        ['Bank: income − bonus − expected loss (LGD 60%):', T`${F(I, 0)}\cdot ${F(1 - b.value, 2)} - ${F(v.value * 1000, 0)}\cdot ${F(p.value, 2)}\cdot 0.6 ${c.value > 0 ? T`+\ \text{reclaimed}` : ''} = ${F(bank, 0)}`],
        ['Two gaps: the commission comes today, the loss later; and the banker shares in gains but not in losses. An independent second line and deferred, reclaimable bonuses close the gaps from two sides.', null],
      ]);
    }
    upd();
  }

  function vizLim(root) {
    const f = frame(root, 'From risk appetite to a limit', 'Highest exposure to one name.');
    const k = slider(f.ctr, { label: 'Capital of the bank (million)', min: 100, max: 5000, step: 50, value: 800, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Largest tolerable loss on one name (% of capital)', min: 0.0025, max: 0.1, step: 0.0025, value: 0.01, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'LGD', min: 0.05, max: 1, step: 0.05, value: 0.45, format: p0 }, upd);
    function upd() {
      const T0 = k.value * a.value, L = T0 / l.value, reg = 0.25 * k.value, R = [['A or better', 1], ['BBB', 0.7], ['BB', 0.4], ['B or worse', 0.15]], m = Math.max(L, reg);
      f.plot.innerHTML = bars([...R.map(r => ({ label: r[0], off: 0, w: 100 * L * r[1] / m, color: C1, text: `${n1(L * r[1])} million` })), { label: 'Regulatory maximum (25% of Tier 1)', off: 0, w: 100 * reg / m, color: MUTED, text: `${n0(reg)} million` }]);
      f.out.innerHTML = `<span>Limit: <b>${n1(L)} million</b></span>${L > reg ? '<span><b>Above the regulatory maximum</b>: that one applies</span>' : ''}`;
      explain(f.calc, [
        ['Limit = tolerable loss / loss given default:', T`\frac{${F(k.value, 0)}\cdot ${P(a.value, 2)}}{${F(l.value, 2)}} = \frac{${F(T0, 1)}}{${F(l.value, 2)}} = ${F(L, 1)}`],
        ['Graded by rating (own steps 100, 70, 40, 15%). Collateral frees up limit. Danger: whoever looks only at PD builds up the greatest concentration with the best names.', null],
      ]);
    }
    upd();
  }

  function vizHhi(root) {
    const f = frame(root, 'Measuring concentration', 'Portfolio of eight borrowers (weights are rescaled to 100%).');
    const S = [30, 20, 15, 10, 10, 5, 5, 5].map((v, i) => slider(f.ctr, { label: `Borrower ${i + 1}`, min: 0, max: 60, step: 1, value: v, format: n0 }, upd));
    function upd() {
      const T0 = Math.max(1e-9, S.reduce((a, s) => a + s.value, 0)), w = S.map(s => s.value / T0), H = w.reduce((a, x) => a + x * x, 0);
      f.plot.innerHTML = bars(w.map((x, i) => ({ label: `Borrower ${i + 1}`, off: 0, w: 100 * x, color: x > 0.25 ? C2 : C1, text: p0(x) })));
      f.out.innerHTML = `<span>HHI: <b>${n3(H)}</b></span><span>Effective number: <b>${H > 0 ? n1(1 / H) : '0'}</b> of ${w.filter(x => x > 0).length}</span>`;
      explain(f.calc, [['Herfindahl-Hirschman index:', T`\sum w_i^2 = ${F(H, 4)},\qquad 1/HHI = ${F(1 / Math.max(H, 1e-9), 1)}`], ['The portfolio behaves as if it contained only this many equal borrowers. Common dependence (industry, country) is still not included.', null]]);
    }
    upd();
  }

  function vizAut(root) {
    const f = frame(root, 'Who may decide?', 'Example of an authority matrix.');
    const e = slider(f.ctr, { label: 'Exposure (million)', min: 0.5, max: 60, step: 0.5, value: 12, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Rating', min: 0, max: 2, step: 1, value: 1, format: v => ['A or better', 'BBB to BB', 'B or worse'][v] }, upd);
    const t = slider(f.ctr, { label: 'Term (years)', min: 1, max: 20, step: 1, value: 3, format: n0 }, upd);
    const LV = ['regional manager', 'head of credit risk', 'credit committee', 'board of directors'], M = [[0, 0, 1], [0, 1, 2], [2, 2, 3]];
    function upd() {
      const i = e.value < 5 ? 0 : e.value <= 25 ? 1 : 2, b = M[i][r.value], l = Math.min(3, b + (t.value >= 7 ? 1 : 0));
      f.plot.innerHTML = table(['Exposure', 'A or better', 'BBB to BB', 'B or worse'], ['under 5 million', '5 to 25 million', 'over 25 million'].map((x, k) => [x, ...M[k].map((v, j) => (k === i && j === r.value ? `<b>${LV[v]}</b>` : LV[v]))]), [i]);
      f.out.innerHTML = `<span>Decided by: <b>${LV[l]}</b></span>`;
      explain(f.calc, [['Three parameters determine the level: amount, credit quality, term.', T`\text{table}: ${`\\text{${LV[b]}}`}${t.value >= 7 ? T`\ \rightarrow\ \text{one level higher from 7 years}` : ''}`], ['Authority is tied to a person and experience, not to a position; it is granted in writing and can be withdrawn.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/governance', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · New reading',
    title: 'Governance of Credit Risk',
    lead: 'Most large credit losses were not caused by a bad model. They were caused because somebody was allowed to decide on something they should not have, or because nobody said no. Governance settles who may decide on what amount, with what information, and who watches over them.',
    tex: T`\text{limit} = \frac{\htmlClass{c-beta}{\text{tolerable loss per name}}}{\htmlClass{c-prem}{LGD}}`,
    legend: [['c-beta', 'risk appetite of the board'], ['c-prem', 'collateral enlarges the limit']],
    story: [
      ['gv-pol', '<rect x="26" y="6" width="68" height="52" rx="4" fill="none" stroke="currentColor" stroke-width="5"/><path d="M38 20 H82 M38 32 H82 M38 44 H64" stroke="currentColor" stroke-width="4"/><circle cx="80" cy="46" r="8" fill="var(--hero-accent)"/>', 'Policy', 'Clear, short, accessible'],
      ['gv-lim', '<path d="M18 54 V40 M42 54 V28 M66 54 V20 M90 54 V34" stroke="currentColor" stroke-width="13"/><path d="M8 16 H112" stroke="var(--hero-accent)" stroke-width="5"/>', 'Limits', 'Up to here'],
      ['gv-ove', '<path d="M10 32 C28 10 92 10 110 32 C92 54 28 54 10 32 Z" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/>', 'Oversight', 'Independent eyes'],
      ['gv-dec', '<path d="M12 32 H44 M44 32 L66 14 H108 M44 32 L66 50 H108" stroke="currentColor" stroke-width="5" fill="none"/><circle cx="44" cy="32" r="8" fill="var(--hero-accent)"/>', 'Decision process', 'From proposal to yes or no'],
    ],
    secs: [
      ['gv-theory', '0. Theory', 'Who may say yes?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Risk appetite</b><p>Loss the board is willing to bear.</p></div>
<div><b>Three lines of defence</b><p>Business; risk management; audit.</p></div>
<div><b>CRO</b><p>Chief risk officer.</p></div>
<div><b>Delegated authority</b><p>Written right to approve up to a limit.</p></div>
<div><b>Credit committee</b><p>Highest body for approvals.</p></div>
<div><b>Concentration</b><p>Too much with one name, industry or country.</p></div>
<div><b>HHI</b><p>Sum of squared shares.</p></div>
<div><b>Active, passive breach</b><p>Limit exceeded by a new trade, or by market movements.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The three lines come from military language and entered bank supervision around 1999 via Great Britain. After 2008 investigators found the same thing in many failed banks: risk managers had warned, but reported to the people whose business they were supposed to limit. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: separate those who earn from those who judge</h3>
<p>Nobody is a good judge in their own case. Those who receive a bonus for volume will always find reasons for a loan, in all honesty.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Independence is real.</b> If the risk manager’s bonus comes from the business unit, the second line exists only on paper.</p>
<p><b>2. Contradiction is allowed.</b> A culture that punishes bad news receives none.</p>
<p><b>3. Limits are enforced.</b> A limit that is raised whenever it is reached is not one.</p>
</div>`],
      ['gv-pol', '1. Policy', 'Clear, short, accessible', T`
<viz vizLin>
<h3>Four principles</h3>
<table class="t"><thead><tr><th>Principle</th><th>Content</th></tr></thead><tbody>
<tr><td>Guidelines</td><td>understandable, concise, precise, accessible; written by the CRO’s area, approved by the board; revised after acquisitions, losses, for new markets</td></tr>
<tr><td>Skills</td><td>authority tied to experience, training</td></tr>
<tr><td>Limits</td><td>per name, industry, country</td></tr>
<tr><td>Oversight</td><td>independent, own access to the board, remuneration not linked to the business monitored</td></tr>
</tbody></table>`],
      ['gv-lim', '2. Limits', 'Up to here', T`
<viz vizLim>
<viz vizHhi>
<table class="t"><thead><tr><th>Breach</th><th>Cause</th><th>Consequence</th></tr></thead><tbody>
<tr><td>Active</td><td>new trade above the limit</td><td>violation of rules: report, sanction</td></tr>
<tr><td>Passive</td><td>value of a swap rose, borrower downgraded</td><td>report, plan for reduction or temporary exemption</td></tr>
</tbody></table>`],
      ['gv-ove', '3. Oversight', 'Independent eyes', T`
<viz vizBon>
<ul><li>CRO on the management board with a direct line to the supervisory board.</li><li>Risk managers paid independently of the business unit’s profit.</li><li>Right to escalate: a “no” may be overruled only at a higher level and in writing.</li><li>Internal audit examines files, authorities, ratings.</li></ul>`],
      ['gv-dec', '4. Decision process', 'From proposal to yes or no', T`
<viz vizAut>
<h3>Credit committee</h3>
<table class="t"><thead><tr><th>Works well if</th><th>Warning signs</th></tr></thead><tbody>
<tr><td>written charter, members from several fields</td><td>every proposal is approved</td></tr>
<tr><td>documents received in good time</td><td>papers arrive an hour before</td></tr>
<tr><td>all positions are heard</td><td>one person dominates</td></tr>
<tr><td>exact minutes including dissent</td><td>no dissent on record for years</td></tr>
</tbody></table>
<p>Three outcomes: approval, rejection, approval with conditions (shorter term, more collateral, covenants). General governance: <a href="#/frm1fd/governance">Governance of risk management (Part I)</a>.</p>`],
      ['gv-prac', 'In practice', 'Path of a loan proposal', T`
<ol class="steps">
<li><b>Propose</b><span class="who">relationship manager</span><p>12 million, BB, three years, for a cement works.</p></li>
<li><b>Analyse</b><span class="who">credit analyst (second line)</span><p>Corrects the rating from BB+ to BB.</p></li>
<li><b>Check limits</b><span class="who">credit risk</span><p>Name 12 of 14; construction industry 96% used.</p></li>
<li><b>Recommend in writing</b><span class="who">credit analyst</span><p>Yes, with a parent guarantee.</p></li>
<li><b>Decide</b><span class="who">head of credit risk</span><p>Within the authority of 25 million.</p></li>
<li><b>Record dissent</b><span class="who">secretary</span><p>Business side wanted no guarantee.</p></li>
<li><b>Pay out</b><span class="who">loan administration</span><p>Only after conditions are met.</p></li>
<li><b>Examine later</b><span class="who">internal audit</span><p>Sample of 40 files a year.</p></li>
</ol>`],
    ],
    viz: { vizLin, vizLim, vizHhi, vizBon, vizAut },
    qa: [
      ['Describe the three lines of defence in credit risk.', 'The first line is the business unit, which originates and owns the risk. The second consists of independent risk management, compliance and legal: it writes rules, analyses, monitors limits and challenges the business. The third is internal audit, supplemented by external auditors and the audit committee; it examines whether the first two actually work.', ['business', 'risk, compliance', 'audit']],
      ['Why should the business unit not pay the risk manager?', 'Their bonus would then depend on the very trade they are supposed to question. Independence consists of three things: a separate reporting line up to the CRO and board, remuneration independent of the monitored unit’s profit, and a right of veto or escalation. Without them the second line is a formality.', ['reporting line', 'remuneration', 'veto']],
      ['How are limits derived from risk appetite?', 'The board determines what loss may be borne, for example 1% of capital per name. Dividing it by loss given default gives the largest exposure. Better ratings and collateral allow higher limits. In addition there are industry and country limits, since individual limits do not show that borrowers depend on the same factor.', ['tolerable loss / LGD', 'rating, collateral', 'industry, country']],
      ['What are characteristics of an effective credit committee?', 'Written rules, members from different fields, documents distributed in time, discussion in which all views are expressed, and accurate minutes. It may approve, reject or set conditions. Warning signs are that everything is approved, one person dominates, documents arrive late and no dissent is recorded.', ['charter', 'diverse members', 'minutes, dissent']],
      ['Distinguish active and passive limit breaches.', 'An active breach results from a new transaction and is a violation of rules. A passive breach arises without action, for instance through market movements that raise the value of a derivative, or through a downgrade. Both have to be reported, but the consequences differ: sanction in the first case, plan for reduction or a temporary exemption in the second.', ['new trade', 'market movement', 'both reported']],
    ],
    probs: [
      ['Limit (2 points)', 'Capital 800 million, at most 1% loss per name, LGD 45%. Limit? With collateral (LGD 20%)?', [
        ['Limit', T`$$8/0.45 = 17.8\ \text{million}$$`],
        ['Collateral', T`$$8/0.20 = 40\ \text{million}$$`]]],
      ['Concentration (3 points)', 'Weights 30, 20, 15, 10, 10, 5, 5, 5%. HHI and effective number?', [
        ['HHI', T`$$0.09 + 0.04 + 0.0225 + 2\cdot 0.01 + 3\cdot 0.0025 = 0.18$$`],
        ['Number', T`$$5.6\ \text{instead of } 8$$`]]],
      ['Incentives (3 points)', 'Loan 30 million, PD 15%, LGD 60%, income 5% over the term, bonus 8% of income. Expected results of the bank and the banker?', [
        ['Banker', T`$$1{,}500{,}000\cdot 0.08 = 120{,}000$$`],
        ['Bank', T`$$1{,}380{,}000 - 2{,}700{,}000 = -1{,}320{,}000$$`]]],
      ['Authority (2 points)', 'According to the matrix (5 to 25 million, BB: head of credit risk; from seven years one level higher): who decides on 12 million for three years? For ten years?', [
        ['3 years', 'Head of credit risk.'],
        ['10 years', 'Credit committee.']]],
      ['Industry limit (3 points)', 'Six oil suppliers with 15 million each, within name limits of 17.8. LGD 60% in an oil crisis; four fail. Loss relative to capital of 800 million?', [
        ['Loss', T`$$4\cdot 15\cdot 0.6 = 36\ \text{million} = 4.5\%$$`],
        ['Lesson', 'Individual limits were respected, the common factor overlooked.']]],
    ],
    vignette: '<p><b>Case.</b> At Bank Ferro the credit risk manager reports to the head of corporate banking, who also determines the bonus. The credit committee has approved 214 of 215 proposals; papers arrive on the morning of the meeting. Capital is 500 million; the rule says at most 1% loss per name, LGD 50%. One shipping group received 18 million in four loans to four subsidiaries, each within the limit. A swap with a bank has risen above its limit through rate movements.</p>',
    mcq: [
      ['Case: the position of the risk manager violates:', ['the independence of the second line', 'the rule of professional secrecy', 'the limit rule', 'nothing'], 0, 'Reporting line and remuneration depend on the unit being monitored.'],
      ['Case: the limit per name is:', ['10 million', '5 million', '25 million', '18 million'], 0, '500 · 1% / 0.5.'],
      ['Case: the four loans to the shipping group:', ['breach the limit since connected companies count as one name', 'are in order', 'are a passive breach', 'reduce concentration'], 0, 'They would probably fail together.'],
      ['Case: the swap’s breach is:', ['passive: to be reported, but not a violation by the trader', 'active', 'irrelevant', 'to be hidden from the board'], 0, 'It arose from market movements. A plan for reduction is still required.'],
      ['Internal audit belongs to:', ['the third line of defence', 'the first line', 'the second line', 'the credit committee'], 0, 'It checks the functioning of the other two lines and reports to the board.'],
      ['A committee that approves everything:', ['does not fulfil its function', 'works efficiently', 'proves the high quality of proposals', 'replaces the second line'], 0, 'Its value lies in rejecting or changing bad proposals.'],
      ['Which three parameters primarily determine the approval level?', ['Amount, credit quality, term', 'Currency, colour, name', 'Bonus, volume, time', 'Rating agency, auditor, lawyer'], 0, 'The larger, weaker or longer the exposure, the higher the level.'],
      ['Deferred bonuses that can be reclaimed serve to:', ['align the time horizon of employees with that of the risk', 'save taxes', 'increase volume', 'replace limits'], 0, 'Losses often appear only years after the loan was granted.'],
      ['With HHI = 0.25 the effective number of borrowers is:', ['4', '25', '0.25', '2'], 0, '1/HHI.'],
      ['Industry limits are necessary in addition to name limits because:', ['borrowers in one industry may fail together', 'names are secret', 'they are easier to calculate', 'the LGD is zero'], 0, 'Individual limits do not recognise common dependence.'],
      ['Guidelines should be revised in particular:', ['after unexpected losses, acquisitions and entry into new markets', 'never', 'only at the request of customers', 'every day'], 0, 'Besides, a regular annual review is usual.'],
      ['If risk management advises against a loan and the authorised body still approves it:', ['the differing opinion must be recorded in writing', 'the loan is void', 'the analyst must resign', 'no documentation is necessary'], 0, 'Risk management advises, authorised persons decide and are accountable.'],
    ],
    sum: {
      formulas: [['limit', 'tolerable loss / LGD', ''], ['HHI', T`$\sum w_i^2$`, ''], ['effective number', '1 / HHI', ''], ['decision level', 'amount, quality, term', '']],
      mistakes: [['Subsidiaries as separate names.', 'Group of connected clients.'], ['Name limits are enough.', 'Industry, country.'], ['Audit = second line.', 'Third line.'], ['Everything approved = good proposals.', 'Warning sign.']],
      terms: [['charter', 'written rules of a committee'], ['escalation', 'passing on to a higher level'], ['connected clients', 'economically dependent on each other'], ['dissent', 'deviating opinion'], ['Tier 1', 'core capital']],
      goals: [['Lines of defence, guidelines', '<a href="#gv-pol">Part 1</a>, T1'], ['Limits, concentration', '<a href="#gv-lim">Part 2</a>, T3, T5, P1, P2, P5'], ['Independence, incentives', '<a href="#gv-ove">Part 3</a>, T2, P3'], ['Approval, committee', '<a href="#gv-dec">Part 4</a>, T4, P4']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2cr/fundamentals">Fundamentals of Credit Risk</a>. Next: <a href="#/frm2cr/management">Credit Risk Management in Banks</a>.',
    },
    defs: { LGD: ['Loss given default', ''], w: ['Weight of a borrower', ''], HHI: ['Herfindahl-Hirschman index', ''] },
    symbols: [['LGD', 'LGD'], ['HHI', 'HHI'], ['w_i', 'w']],
    terms: [['covenants', 'Conditions in a loan agreement.'], ['compliance', 'Department ensuring that laws and rules are observed.'], ['audit committee', 'Part of the board responsible for accounts and controls.']],
  });
})();
