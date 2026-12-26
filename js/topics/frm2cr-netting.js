/* FRM Part II · Credit Risk · Netting, Close-Out and Related Aspects
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizNet(root) {
    const f = frame(root, 'Exposure with and without netting', 'Four contracts with the same counterparty. Values for us in million.');
    const S = [['Interest rate swap', 12], ['FX forward', -9], ['Commodity swap', 5], ['Option', -4]].map(([l, v]) => [slider(f.ctr, { label: l, min: -20, max: 20, step: 1, value: v, format: s0 }, upd), l]);
    function upd() {
      const v = S.map(s => s[0].value), g = v.reduce((a, x) => a + Math.max(0, x), 0), neg = v.reduce((a, x) => a + Math.max(0, -x), 0), n = v.reduce((a, x) => a + x, 0), N0 = Math.max(0, n), m = Math.max(g, neg, 1), R = 0.4;
      f.plot.innerHTML = bars([...S.map(([, l], i) => ({ label: l, off: v[i] < 0 ? 50 + 50 * v[i] / m : 50, w: 50 * Math.abs(v[i]) / m, color: v[i] < 0 ? C2 : C1, text: s0(v[i]) })), { label: 'Without netting', off: 50, w: 50 * g / m, color: C4, text: `exposure ${n0(g)}` }, { label: 'With netting', off: 50, w: 50 * N0 / m, color: C1, text: `exposure ${n0(N0)}` }]);
      f.out.innerHTML = `<span>Netting saves <b>${g > 0 ? p0(1 - N0 / g) : '0%'}</b></span><span>Loss on default (recovery 40%): <b>${n1(g * (1 - R))}</b> or <b>${n1(N0 * (1 - R))}</b> million</span>`;
      explain(f.calc, [
        ['Without netting only claims count, debts must be paid nevertheless:', T`\sum\max(V_i, 0) = ${F(g, 0)}`],
        ['With netting the sum counts:', T`\max\left(\sum V_i,\,0\right) = \max(${F(n, 0)}, 0) = ${F(N0, 0)}`],
        ['Netting never increases exposure. The benefit is paid for by the counterparty’s other creditors, who receive less.', null],
      ]);
    }
    upd();
  }

  function vizFac(root) {
    const f = frame(root, 'How much does netting achieve?', 'n equal contracts with normally distributed values, mean 0.');
    const n = slider(f.ctr, { label: 'Number of contracts', min: 1, max: 100, step: 1, value: 10, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Average correlation of values', min: 0, max: 1, step: 0.05, value: 0, format: n2 }, upd);
    function upd() {
      const g = (k, c) => Math.sqrt(k + k * (k - 1) * c) / k, X = linspace(1, 100, 99), q = g(n.value, r.value);
      draw(f.plot, { height: 190, x: { domain: [1, 100], label: 'Number of contracts', format: n0 }, y: { domain: [0, 1.05], label: 'Netted / gross exposure', format: p0 }, series: [{ type: 'line', data: X.map(k => [k, g(k, r.value)]), color: C1, width: 3 }, { type: 'hline', value: Math.sqrt(r.value), color: MUTED }, { type: 'points', data: [[n.value, q]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Netting factor: <b>${p1(q)}</b></span><span>Lowest achievable with many contracts: <b>${p0(Math.sqrt(r.value))}</b></span>`;
      explain(f.calc, [
        ['Netting factor:', T`\frac{\sqrt{n + n(n-1)\bar\rho}}{n} = \frac{\sqrt{${n.value} + ${n.value * (n.value - 1)}\cdot ${F(r.value, 2)}}}{${n.value}} = ${F(q, 3)}`],
        ['Independent: the factor is 1/√n. A customer who always hedges in the same direction (correlation near 1) profits hardly at all.', null],
      ]);
    }
    upd();
  }

  function vizCond(root) {
    const f = frame(root, 'When does a new contract help?', 'Existing portfolio and new contract, both normally distributed at a future date.');
    const a = slider(f.ctr, { label: 'Expected value of the existing portfolio', min: -20, max: 20, step: 1, value: 0, format: s0 }, upd);
    const c = slider(f.ctr, { label: 'Correlation with the new contract', min: -1, max: 1, step: 0.05, value: -0.3, format: s2 }, upd);
    function upd() {
      const EE = (m, s) => m * normCdf(m / s) + s * Math.exp(-m * m / s / s / 2) / Math.sqrt(2 * Math.PI), A = EE(a.value, 10), B = EE(0, 6), s = Math.sqrt(Math.max(1e-6, 136 + 120 * c.value)), P0 = EE(a.value, s), inc = P0 - A, m = Math.max(A + B, P0);
      f.plot.innerHTML = bars([{ label: 'Existing', off: 0, w: 100 * A / m, color: MUTED, text: n2(A) }, { label: 'New alone', off: 0, w: 100 * B / m, color: C4, text: n2(B) }, { label: 'Without netting', off: 0, w: 100 * (A + B) / m, color: C2, text: n2(A + B) }, { label: 'With netting', off: 0, w: 100 * P0 / m, color: C1, text: n2(P0) }]);
      f.out.innerHTML = `<span>Increase in expected exposure due to the new contract: <b>${s2(inc)}</b> instead of +${n2(B)}</span>`;
      explain(f.calc, [
        ['Standard deviation of the sum (10 and 6):', T`\sqrt{10^2 + 6^2 + 2\cdot ${F(c.value, 2)}\cdot 60} = ${F(s, 2)}`],
        ['Expected exposure of a normal variable:', T`\mu N(\mu/\sigma) + \sigma\varphi(\mu/\sigma)`],
        ['Netting also helps with a portfolio of strongly negative value: a positive value of the new contract first has to use up our debt. With a highly positive one there is no buffer.', null],
      ]);
    }
    upd();
  }

  function vizComp(root) {
    const f = frame(root, 'Trade compression', 'CDS on the same reference, same maturity, with three partners (notional in million; + bought, − sold protection).');
    const S = [['Bank A, premium 100 bp', 40, 100], ['Bank B, premium 80 bp', -25, 80], ['Bank A, premium 120 bp', -30, 120], ['Bank C, premium 90 bp', 25, 90]].map(([l, v, c]) => [slider(f.ctr, { label: l, min: -50, max: 50, step: 5, value: v, format: s0 }, upd), l, c]);
    function upd() {
      const v = S.map(s => s[0].value), gross = v.reduce((a, x) => a + Math.abs(x), 0), net = v.reduce((a, x) => a + x, 0), cash = v.reduce((a, x, i) => a + x * S[i][2], 0) / 100, A = v[0] + v[2], c = net ? cash / net * 100 : null;
      f.plot.innerHTML = table(['Contract', 'Notional', 'Annual premium (thousand)'], [...S.map(([, l, p], i) => [l, s0(v[i]), s0(-v[i] * p / 10)]), ['Bilaterally with Bank A', s0(A), ''], ['Net position', s0(net), s0(-cash * 10)]], [5]);
      f.out.innerHTML = `<span>Gross notional: <b>${n0(gross)}</b>, net <b>${n0(Math.abs(net))}</b> million (${net > 0 ? 'net buyer' : net < 0 ? 'net seller' : 'closed'})</span><span>${net ? `One contract instead of four: premium <b>${(c < 0 ? '−' : '') + n0(Math.abs(c))} bp</b>` : 'No contract necessary; only the premium difference remains'}</span>`;
      explain(f.calc, [
        ['Net notional:', T`${v.map(x => FP(x, 0)).join('+')} = ${F(net, 0)}`],
        net ? ['Weighted premium so that cash flows remain equal:', T`\frac{${v.map((x, i) => `${FP(x, 0)}\\cdot ${S[i][2]}`).join('+')}}{${F(net, 0)}} = ${F(c, 0)}\ \text{bp}`] : ['Cash flows of the difference are paid once.', null],
        ['Market risk stays the same, number of contracts, capital and operational effort fall. Prerequisite: standard contracts and mutual consent; between several banks a service provider proposes the cycle.', null],
      ]);
    }
    upd();
  }

  function vizAte(root) {
    const f = frame(root, 'Break clause: does it help?', '20-year swap without margin, expected exposure in million.');
    const b = slider(f.ctr, { label: 'First possible termination after years', min: 1, max: 20, step: 1, value: 7, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Probability that the right is really exercised', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      const g = t => 1.1 * Math.sqrt(t) * (20 - t) / 10, X = linspace(0, 20, 80), h = t => g(t) * (t > b.value ? 1 - u.value : 1), a = mean(X.map(g)), c = mean(X.map(h));
      draw(f.plot, { height: 190, x: { domain: [0, 20], label: 'Years', format: n0 }, y: { domain: [0, 4.4], label: 'Expected exposure', format: n1 }, legend: [{ label: 'without clause', color: MUTED }, { label: 'with clause', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, g(t)]), color: MUTED, width: 2 }, { type: 'area', data: X.map(t => [t, h(t)]), color: C1 }] });
      f.out.innerHTML = `<span>Average exposure: <b>${n2(a)}</b> → <b>${n2(c)}</b> million (${p0(1 - c / a)} less)</span>`;
      explain(f.calc, [['A mandatory break ends the contract in any case, an optional one only if someone exercises it. In practice banks often do not dare to because of the customer relationship.', null], ['Clauses triggered by a downgrade act exactly when the counterparty has no money, and may then finish it off.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/netting', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 10',
    title: 'Netting, Close-Out and Related Aspects',
    lead: 'You owe your neighbour 90, and your neighbour owes you 100. Obviously only 10 are at stake? Only if a court sees it the same way. Otherwise you pay your 90 in full and queue as an ordinary creditor for your 100. The most important contract of the derivatives market is there to prevent this.',
    tex: T`\htmlClass{c-beta}{\max\Big(\sum_i V_i,\,0\Big)}\ \le\ \htmlClass{c-prem}{\sum_i\max(V_i,\,0)}`,
    legend: [['c-beta', 'with netting'], ['c-prem', 'without netting']],
    story: [
      ['nt-isda', '<rect x="30" y="6" width="60" height="52" rx="4" fill="none" stroke="currentColor" stroke-width="5"/><path d="M42 20 H78 M42 30 H78 M42 40 H64" stroke="currentColor" stroke-width="4"/><path d="M66 50 C72 42 78 56 86 46" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'ISDA', 'One contract for everything'],
      ['nt-close', '<path d="M12 18 H56 M50 12 L58 18 L50 24" stroke="currentColor" stroke-width="5" fill="none"/><path d="M56 34 H12 M18 28 L10 34 L18 40" stroke="currentColor" stroke-width="5" fill="none"/><path d="M72 26 H104 M98 20 L106 26 L98 32" stroke="var(--hero-accent)" stroke-width="7" fill="none"/>', 'Close-out netting', 'Only the balance counts'],
      ['nt-comp', '<path d="M12 12 H48 M12 24 H48 M12 36 H48 M12 48 H48" stroke="currentColor" stroke-width="6"/><path d="M54 30 H70 M64 24 L72 30 L64 36" stroke="currentColor" stroke-width="4" fill="none"/><path d="M78 30 H110" stroke="var(--hero-accent)" stroke-width="9"/>', 'Compression', 'Fewer contracts, same risk'],
      ['nt-term', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 32 V16 M60 32 L74 40" stroke="var(--hero-accent)" stroke-width="5"/>', 'Termination events', 'Leaving early'],
    ],
    secs: [
      ['nt-theory', '0. Theory', 'Offsetting claims', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Payment netting</b><p>Payments due on the same day in the same currency are offset.</p></div>
<div><b>Close-out</b><p>All contracts end on default.</p></div>
<div><b>Close-out netting</b><p>Their values are added to one amount.</p></div>
<div><b>Bilateral, multilateral</b><p>Between two or among several parties.</p></div>
<div><b>Netting set</b><p>Contracts that may be offset legally.</p></div>
<div><b>Novation</b><p>Replacement of a contract by a new one, for example with another party.</p></div>
<div><b>Cherry picking</b><p>The insolvency administrator insists on favourable contracts and rejects others.</p></div>
<div><b>Walkaway clause</b><p>Allows a party to refuse payment to a defaulter; now avoided.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The International Swaps and Derivatives Association was founded in 1985, and its first master agreement dates from 1987. When Lehman failed in 2008, it had about 900,000 derivatives; the claims of most counterparties were settled as one amount each, but disputes about valuations lasted more than ten years. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a single agreement</h3>
<p>All contracts are, legally, parts of <em>one</em> agreement. An administrator can therefore only accept or reject everything together.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Netting is enforceable in the country of the counterparty.</b> ISDA has legal opinions for more than 80 countries; in some it is doubtful.</p>
<p><b>2. Contracts can be valued after default.</b> With complex products and disorderly markets quotations differ greatly.</p>
<p><b>3. Default is recognised in time.</b> Cross-default and grace periods lead to delays.</p>
</div>`],
      ['nt-isda', '1. ISDA', 'One contract for everything', T`
<table class="t"><thead><tr><th>Document</th><th>Content</th></tr></thead><tbody>
<tr><td>Master agreement</td><td>standard text: representations, events of default, netting</td></tr>
<tr><td>Schedule</td><td>individual changes and choices</td></tr>
<tr><td>Credit support annex</td><td>margin: threshold, haircuts</td></tr>
<tr><td>Confirmation</td><td>economic terms of every trade</td></tr>
</tbody></table>
<h3>Events of default</h3>
<p>Failure to pay or deliver, breach of agreement, credit support default, misrepresentation, default under specified transaction, cross-default, bankruptcy, merger without assumption of obligations.</p>`],
      ['nt-close', '2. Close-out netting', 'Only the balance counts', T`
<deal dealNet>
<viz vizNet>
<viz vizFac>
<viz vizCond>
<table class="t"><thead><tr><th>Advantage</th><th>Disadvantage</th></tr></thead><tbody>
<tr><td>less exposure, capital and margin</td><td>other creditors are worse off</td></tr>
<tr><td>positions can be offset with the same partner</td><td>exposure may change quickly: small net amount, large gross ones</td></tr>
<tr><td>less reason to run from a weak partner</td><td>legal uncertainty in some countries</td></tr>
</tbody></table>
<h3>How is the close-out amount determined?</h3>
<p>1992 agreement: market quotation (average of dealers’ quotations) or loss. 2002 agreement: close-out amount, determined in a commercially reasonable manner, including quotations, models and hedging costs.</p>`],
      ['nt-comp', '3. Compression', 'Fewer contracts, same risk', T`
<viz vizComp>
<p>Multilateral netting requires either compression cycles or a <a href="#/frm2cr/ccp">central counterparty</a>. Without them the claim against A cannot be offset with the debt to B.</p>`],
      ['nt-term', '4. Termination events', 'Leaving early', T`
<table class="t"><thead><tr><th>Type</th><th>Trigger</th></tr></thead><tbody>
<tr><td>Termination event</td><td>no fault of the parties: change of law, tax event</td></tr>
<tr><td>Additional termination event (ATE)</td><td>agreed: downgrade below a rating, fall in net asset value</td></tr>
<tr><td>Break clause, mutual put</td><td>optional or mandatory, on fixed dates, for instance after 10 and 15 years</td></tr>
<tr><td>Reset</td><td>value is paid out regularly and the contract reset to zero (for example cross-currency swaps)</td></tr>
</tbody></table>
<viz vizAte>`],
      ['nt-prac', 'In practice', 'A counterparty fails on Monday', T`
<ol class="steps">
<li><b>Establish the event</b><span class="who">legal department</span><p>Application for insolvency: event of default.</p></li>
<li><b>Send notice</b><span class="who">legal department</span><p>Early termination date: today.</p></li>
<li><b>Stop payments</b><span class="who">operations</span><p>Nothing more is paid under any contract.</p></li>
<li><b>Hedge again</b><span class="who">traders</span><p>312 contracts; first the interest rate risk as a whole.</p></li>
<li><b>Value</b><span class="who">risk control</span><p>Quotations from three dealers.</p></li>
<li><b>Net</b><span class="who">operations</span><p>+64 and −51 million: claim of 13 million.</p></li>
<li><b>Use margin</b><span class="who">operations</span><p>11 million realised.</p></li>
<li><b>File the claim</b><span class="who">legal department</span><p>2 million plus costs as ordinary creditor.</p></li>
</ol>`],
    ],
    deals: { dealNet: { w: 740, h: 230, aria: 'Two contracts with opposite values', nodes: { A: { x: 110, y: 95, label: 'We', sub: 'survive', kind: 'me', w: 140 }, B: { x: 625, y: 95, label: 'Counterparty', sub: 'insolvent', kind: 'mkt', w: 150 } }, edges: [{ from: 'B', to: 'A', label: 'contract 1: owes 100', color: 'c1', lane: 1 }, { from: 'A', to: 'B', label: 'contract 2: we owe 90', color: 'c2', lane: 1 }], caption: 'Without netting we pay 90 and receive, with a recovery of 40%, 40: loss 60. With netting only 10 are outstanding: loss 6.' } },
    viz: { vizNet, vizFac, vizCond, vizComp, vizAte },
    qa: [
      ['What is the purpose of the ISDA master agreement?', 'It is a standardised framework contract for OTC derivatives that contains general terms such as events of default, termination and netting. A schedule adapts it, confirmations contain the terms of single trades. As all trades form a single agreement, they can be netted on default. It reduces legal uncertainty and negotiation time.', ['framework', 'single agreement', 'schedule, CSA, confirmations']],
      ['Distinguish payment netting and close-out netting.', 'Payment netting offsets payments due on the same day and in the same currency; it reduces settlement risk. Close-out netting applies on default: all contracts are terminated, valued and added to a single amount payable by one party. It reduces counterparty risk and prevents the administrator from cherry picking.', ['same day, currency', 'on default all contracts', 'no cherry picking']],
      ['On what does the benefit of netting depend?', 'On the number of contracts, on the correlation of their values and on the current value of the portfolio. With n uncorrelated contracts exposure falls to 1/√n; with correlation of one there is no benefit. With negative correlation it is the greatest. A portfolio with strongly negative value offers a buffer for new contracts. Netting cannot increase exposure.', ['√n', 'correlation', 'present value']],
      ['What is trade compression?', 'Redundant contracts are replaced by fewer ones with the same net market risk. This lowers gross notional, number of contracts, operational risk and capital requirements. It may be bilateral or multilateral through a service provider. Disadvantages: only standardised contracts are suited, all participants must agree, and small residual changes in value and cash flows must be accepted.', ['same market risk', 'gross notional falls', 'standardised contracts']],
      ['Assess additional termination events.', 'They allow a contract to be ended before default, for instance on a downgrade, and so reduce exposure over a long term. Weaknesses: ratings react late, the termination requires a payment the weakened party may not be able to make, and many simultaneous terminations may trigger its default. Optional rights are often not exercised for the sake of the relationship.', ['before default', 'cliff effect', 'often not used']],
    ],
    probs: [
      ['Netting (3 points)', 'Values for us: +12, −9, +5, −4 million. Exposure without and with netting? Loss with recovery of 40%?', [
        ['Without', T`$$17:\ \text{loss } 10.2$$`],
        ['With', T`$$4:\ \text{loss } 2.4$$`],
        ['Saved', T`$$76\%$$`]]],
      ['Netting factor (2 points)', '16 equal contracts, correlation 0 and 0.25. Netting factor?', [
        ['0', T`$$1/4 = 25\%$$`],
        ['0.25', T`$$\frac{\sqrt{16 + 240\cdot 0.25}}{16} = 54.5\%$$`]]],
      ['Compression (3 points)', 'CDS on the same name: bought 40 at 100 bp, sold 25 at 80 bp, sold 30 at 120 bp, bought 25 at 90 bp. Net position? Premium of a single replacement contract?', [
        ['Net', T`$$40 - 25 - 30 + 25 = +10\ (\text{buyer})$$`],
        ['Premium', T`$$\frac{4000 - 2000 - 3600 + 2250}{10} = 65\ \text{bp}$$`],
        ['Gross', T`$$120 \to 10$$`]]],
      ['Bilateral or multilateral (3 points)', 'A owes B 50, B owes C 45, C owes A 40. Exposures with bilateral netting (sum)? With multilateral netting?', [
        ['Bilateral', T`$$50 + 45 + 40 = 135$$`],
        ['Multilateral', T`$$A: -10,\ B: +5,\ C: +5$$`],
        ['Remaining', 'A pays 5 each to B and C: exposure 10.']]],
      ['Effect of a new contract (2 points)', 'Portfolio standard deviation 10, new contract 6, correlation −0.3, all means 0 (EE = 0.399σ). Increase in expected exposure?', [
        ['σ', T`$$\sqrt{136 - 36} = 10$$`],
        ['Increase', T`$$0:\ \text{instead of } 2.39$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Ostrava trades with Fund Pelago under an ISDA agreement. Values for the bank: swaps +30, currency forwards −22, options −5 million; and, under a separate contract without netting, a commodity swap of +4 million. An additional termination event entitles the bank to terminate if Pelago’s net assets fall by 30%. They have fallen by 34%. Pelago says it could not pay the balance at present.</p>',
    mcq: [
      ['Case: total exposure of the bank is:', ['7 million', '3 million', '34 million', '11 million'], 0, 'Netting set: max(30 − 22 − 5, 0) = 3, plus 4 separately.'],
      ['Case: if the commodity swap were included in the ISDA agreement, exposure would be:', ['7 million', '3 million', '0', '34 million'], 0, 'With a positive net value a further positive contract is simply added; netting offers no benefit here at the moment.'],
      ['Case: exercising the termination right might:', ['trigger Pelago’s default and thus the loss it was meant to avoid', 'increase the exposure to 34 million', 'be illegal in any case', 'raise the net assets'], 0, 'Termination makes the balance payable immediately.'],
      ['Case: without netting, exposure to Pelago would be:', ['34 million', '30 million', '57 million', '7 million'], 0, 'All positive values: 30 + 4.'],
      ['Close-out netting prevents:', ['cherry picking by the insolvency administrator', 'default', 'market risk', 'compression'], 0, 'The administrator cannot insist on contracts favourable to the estate and reject the others.'],
      ['With payment netting:', ['payments on the same day and in the same currency are offset', 'all contracts are terminated', 'the parties exchange margin', 'values of all future payments are added'], 0, 'It reduces settlement risk, but not counterparty risk over the term.'],
      ['Netting benefits are highest when the values of contracts are:', ['negatively correlated', 'perfectly positively correlated', 'all positive', 'equal'], 0, 'Then gains and losses offset each other.'],
      ['A corporate customer with only payer swaps in the same currency has:', ['hardly any netting benefit', 'the maximum benefit', 'negative exposure', 'no counterparty risk'], 0, 'All swaps gain or lose value together.'],
      ['Trade compression leaves unchanged:', ['net market risk', 'the gross notional', 'the number of contracts', 'operational risk'], 0, 'That is the condition under which contracts are combined.'],
      ['Multilateral netting requires:', ['a central counterparty or a compression service', 'only an ISDA agreement between two banks', 'no legal basis', 'margin in cash'], 0, 'Bilateral agreements cannot offset claims against third parties.'],
      ['Netting has a disadvantage for:', ['the defaulter’s other creditors', 'the surviving party', 'both parties to the contract', 'the regulator'], 0, 'Assets used to offset are no longer available to them.'],
      ['The difference between the 1992 and the 2002 agreement concerns mainly:', ['the method for determining the close-out amount', 'the existence of netting', 'the currency', 'margin in shares'], 0, 'The later version combined market quotation and loss in a more flexible definition.'],
    ],
    sum: {
      formulas: [['without netting', T`$\sum\max(V_i,0)$`, ''], ['with netting', T`$\max(\sum V_i,0)$`, ''], ['netting factor', T`$\tfrac{\sqrt{n+n(n-1)\bar\rho}}{n}$`, 'means zero'], ['compression', 'net notional, weighted premium', '']],
      mistakes: [['Netting always helps.', 'Never harms, but may bring nothing.'], ['Payment netting covers default.', 'Only close-out netting.'], ['Claim against A offset with debt to B.', 'Needs multilateral netting.'], ['Termination on downgrade removes risk.', 'Cliff effect.']],
      terms: [['cross-default', 'default on another obligation counts as well'], ['schedule', 'annex with individual terms'], ['estate', 'assets of the insolvent party'], ['mutual put', 'termination right of both sides'], ['grace period', 'time allowed to remedy a default']],
      goals: [['ISDA master agreement', '<a href="#nt-isda">Part 1</a>, T1'], ['Netting, close-out, effectiveness', '<a href="#nt-close">Part 2</a>, T2, T3, P1, P2, P4, P5'], ['Compression', '<a href="#nt-comp">Part 3</a>, T4, P3'], ['Termination', '<a href="#nt-term">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/counterparty">Counterparty Risk and Beyond</a>. Next: <a href="#/frm2cr/margin">Margin and Settlement</a>.',
    },
    defs: { V: ['Value of a contract for us', ''], n: ['Number of contracts', ''], r: ['Average correlation', ''], mu: ['Expected value', ''], s: ['Standard deviation', ''], N: ['Standard normal distribution function', ''], phi: ['Standard normal density', ''] },
    symbols: [['V_i', 'V'], ['n', 'n'], [T`\bar\rho`, 'r'], [T`\mu`, 'mu'], [T`\sigma`, 's'], ['N', 'N'], [T`\varphi`, 'phi']],
    terms: [['netting set', 'Contracts that may be offset legally.'], ['notional', 'Amount on which payments are based.'], ['net asset value', 'Assets minus debts, of a fund.']],
  });
})();
