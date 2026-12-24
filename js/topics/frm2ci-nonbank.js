/* FRM Part II · Current Issues · Private Credit and Non-Bank Intermediaries
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizDrv(root) {
    const f = frame(root, 'What makes private credit grow?', 'BIS (45 countries, 2010 to 2019): effect of one standard deviation on the volume of private credit.');
    const S = [['Lower policy rate', 0.12], ['Less efficient banking system', 0.33], ['Stricter bank regulation', 0.07], ['Higher corporate leverage', 0.07]], C = S.map(x => slider(f.ctr, { label: `${x[0]} (standard deviations)`, min: -1, max: 2, step: 0.5, value: 1, format: s1 }, upd));
    function upd() {
      const v = S.map((x, i) => x[1] * C[i].value), t0 = v.reduce((p, q) => p + q, 0);
      f.plot.innerHTML = bars(S.map((x, i) => ({ label: x[0], off: 0, w: Math.min(100, 100 * Math.abs(v[i]) / 0.66), color: v[i] < 0 ? C2 : C1, text: h0(v[i]) })));
      f.out.innerHTML = `<span>Together (simply added): <b>${h0(t0)}</b></span>`;
      explain(f.calc, [['', T`${v.map((x, i) => (i ? ' + ' : '') + `(${P(x, 0)})`).join('')} = ${P(t0, 0)}`], ['Regulation is one reason, but not the largest: weakness of banks explains most. Correlations over countries, not proof of cause.', null]]);
    }
    upd();
  }

  function vizMar(root) {
    const f = frame(root, 'Two margin calls at once', 'Fund with assets of 500, initial margin with the prime broker.');
    const l = slider(f.ctr, { label: 'Price fall', min: 0, max: 0.2, step: 0.005, value: 0.06, format: p1 }, upd), a = slider(f.ctr, { label: 'Margin before', min: 0.05, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd), b = slider(f.ctr, { label: 'Margin after (volatility up)', min: 0.05, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd), c = slider(f.ctr, { label: 'Free cash of the fund', min: 0, max: 60, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const L = 500 * l.value, A = 500 - L, m = b.value * A - a.value * 500, t0 = Math.max(0, L + m), g = Math.max(0, t0 - c.value), E = 500 * a.value + c.value - L, sell = E <= 0 ? A : Math.max(0, A - E / b.value), M = Math.max(t0, 1);
      f.plot.innerHTML = bars([{ label: 'Loss (variation margin)', off: 0, w: 100 * L / M, color: C1, text: n1(L) }, { label: 'Higher initial margin', off: Math.max(0, 100 * Math.min(L, t0) / M - (m < 0 ? 0 : 0)), w: Math.max(0, 100 * Math.max(0, m) / M), color: C2, text: s1(m) }, { label: 'Demanded today', off: 0, w: 100 * t0 / M, color: MUTED, text: n1(t0) }]);
      f.out.innerHTML = `<span>Shortfall <b>${n1(g)}</b></span><span>${g > 0 ? (E <= 0 ? '<b>Equity gone</b>: the bank bears the rest' : `Must sell <b>${n0(sell)}</b> (${p0(sell / A)} of assets)`) : 'Cash suffices'}</span>`;
      explain(f.calc, [['', T`${F(L, 0)} + (${P(b.value, 0)}\cdot ${F(A, 0)} - ${P(a.value, 0)}\cdot 500) = ${F(L + m, 1)}`], ['Equity left (margin posted plus cash minus loss) divided by the new margin rate gives the assets that can still be held.', null]]);
    }
    upd();
  }

  function vizTwo(root) {
    const f = frame(root, 'Direct and indirect exposure of a bank', 'The bank lends to a fund, which lends to companies. Capital of the bank: 100.');
    const x = slider(f.ctr, { label: 'Loans of the bank to funds', min: 0, max: 600, step: 20, value: 200, format: n0 }, upd), e = slider(f.ctr, { label: 'Equity of the funds (share of their assets)', min: 0.05, max: 0.6, step: 0.05, value: 0.45, format: p0 }, upd), y = slider(f.ctr, { label: 'Own loans to the same companies', min: 0, max: 600, step: 20, value: 300, format: n0 }, upd), u = slider(f.ctr, { label: 'Undrawn credit lines of the funds', min: 0, max: 300, step: 10, value: 100, format: n0 }, upd), l = slider(f.ctr, { label: 'Loss rate on company loans', min: 0, max: 0.7, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const X = x.value + u.value, a = X * Math.max(0, l.value - e.value) / (1 - e.value), b = y.value * l.value, M = Math.max(a, b, 20);
      f.plot.innerHTML = bars([{ label: 'By way of the funds', off: 0, w: 100 * a / M, color: C2, text: n1(a) }, { label: 'Own loans to companies', off: 0, w: 100 * b / M, color: C1, text: n1(b) }]);
      f.out.innerHTML = `<span>Exposure to funds after drawing: ${n0(X)}</span><span>Loss <b>${p0((a + b) / 100)}</b> of bank capital</span><span>${l.value <= e.value ? `Fund equity absorbs losses up to ${p0(e.value)}` : 'Fund equity is exhausted'}</span>`;
      explain(f.calc, [['', T`${n0(X)}\cdot\frac{\max(0, ${P(l.value, 0)} - ${P(e.value, 0)})}{1-${F(e.value, 2)}} + ${y.value}\cdot ${P(l.value, 0)} = ${F(a + b, 1)}`], ['Direct exposure looks safe thanks to fund equity. Dangerous are the drawing of lines in crisis and the same companies on both sides.', null]]);
    }
    upd();
  }

  function vizCh(root) {
    caseLab(root, 'Through which channel does stress reach the bank?', 'Basel Committee, July 2025: four channels.', [
      ['Archegos cannot meet margin calls; banks sell shares and lose over 10 billion.', 0, 'Margin calls and forced sales', 'March 2021.'],
      ['Investors flee funds of H2O; the parent bank Natixis loses a third of its market value in days.', 1, 'Step-in and reputation', 'Bank affected by an affiliated fund, 2019.'],
      ['AIG can no longer honour credit default swaps; banks lose their protection.', 2, 'Risk transfer disappears', '2008.'],
      ['Money market funds stop buying banks’ commercial paper.', 3, 'Withdrawal of funding', 'March 2020.'],
      ['A real estate fund sponsored by a bank receives support although it is not legally necessary.', 1, 'Step-in and reputation', 'Step-in risk.'],
    ], ['Forced sales', 'Affiliate, step-in', 'Protection fails', 'Funding']);
  }

  function vizArb(root) {
    const f = frame(root, 'Why does the loan migrate?', 'Costs of a loan of 100 at a bank and at a fund.');
    const w = slider(f.ctr, { label: 'Capital requirement of the bank for the company loan', min: 0.04, max: 0.2, step: 0.005, value: 0.12, format: p1 }, upd), v = slider(f.ctr, { label: 'Capital for the loan to the fund', min: 0.01, max: 0.12, step: 0.002, value: 0.024, format: p1 }, upd), r = slider(f.ctr, { label: 'Cost of equity of the bank', min: 0.06, max: 0.18, step: 0.005, value: 0.12, format: p1 }, upd), k = slider(f.ctr, { label: 'Return expected by the fund’s investors', min: 0.06, max: 0.18, step: 0.005, value: 0.11, format: p1 }, upd);
    function upd() {
      const d = 0.045, B = w.value * r.value + (1 - w.value) * d + 0.012, bl = v.value * r.value + (1 - v.value) * d + 0.005, FU = 0.5 * k.value + 0.5 * bl + 0.006, M = Math.max(B, FU, 0.12);
      f.plot.innerHTML = bars([{ label: 'Bank lends directly', off: 0, w: 100 * B / M, color: C1, text: p2(B) }, { label: 'Fund, half financed by the bank', off: 0, w: 100 * FU / M, color: C2, text: p2(FU) }, { label: 'Bank earns from the fund loan', off: 0, w: 100 * bl / M, color: MUTED, text: p2(bl) }]);
      f.out.innerHTML = `<span>Fund ${FU > B ? 'is dearer by' : 'is cheaper by'} <b>${n0(1e4 * Math.abs(FU - B))} bp</b></span><span>Return on capital in the bank: same, but only ${p0(0.5 * v.value / w.value)} of the capital is needed</span>`;
      explain(f.calc, [['', T`${P(w.value, 1)}\cdot ${P(r.value, 1)} + ${P(1 - w.value, 1)}\cdot 4.5\% + 1.2\% = ${P(B, 2)}`], ['Company pays more at the fund, for speed and higher leverage. The bank needs less capital: “one floor further away”. Refinancing 4.5% and costs are assumptions.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2ci/nonbank', level: 'F2',
    kicker: 'FRM Part II · Current Issues · New reading',
    title: 'Private Credit and Non-Bank Intermediaries',
    lead: 'After 2008 the bank was put on a diet: more capital, fewer risks. Part of the risk moved out. Today it lives next door with the credit fund, insurer or hedge fund, and the bank has the key, because it finances the rent. The question of this chapter: has the risk disappeared, or does it just take a longer way back?',
    tex: T`L = \htmlClass{c-beta}{X}\cdot\frac{\max(0,\ \ell-\htmlClass{c-prem}{e})}{1-e}`,
    legend: [['c-beta', 'bank loans to the fund'], ['c-prem', 'equity of the fund, bears losses first; ℓ: loss rate']],
    story: [
      ['nb-gro', '<rect x="14" y="30" width="30" height="26" fill="currentColor"/><rect x="58" y="10" width="48" height="46" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M44 42 H58" stroke="currentColor" stroke-width="5"/>', 'Growth', 'The waterbed'],
      ['nb-lin', '<circle cx="28" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="92" cy="32" r="16" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M44 26 H76 M76 38 H44" stroke="currentColor" stroke-width="5"/>', 'Links to banks', 'In both directions'],
      ['nb-fra', '<path d="M10 32 H42 L52 14 L62 52 L72 32 H110" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Fragility', 'Margin, sale, drawing'],
      ['nb-pol', '<circle cx="50" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="6"/><path d="M64 42 L88 58" stroke="var(--hero-accent)" stroke-width="8"/>', 'Policy', 'Data first'],
    ],
    secs: [
      ['nb-theory', '0. Theory', 'Push down here, it rises there', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>NBFI</b><p>Non-bank financial intermediation: funds, insurers, dealers, financing companies. About half of global financial assets.</p></div>
<div><b>Regulatory arbitrage</b><p>Activity goes where rules are lighter.</p></div>
<div><b>Prime brokerage</b><p>Banks finance and settle for hedge funds.</p></div>
<div><b>Variation margin</b><p>Daily payment of losses.</p></div>
<div><b>Initial margin</b><p>Collateral for future losses.</p></div>
<div><b>Step-in risk</b><p>Bank supports an entity without being obliged.</p></div>
<div><b>Wrong-way risk</b><p>Exposure rises when quality falls.</p></div>
<div><b>BDC</b><p>US fund that lends to medium-sized companies.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Two sources: a BIS study of March 2025 about the drivers of private credit in 45 countries, and a report of the Basel Committee of July 2025 on links between banks and non-banks. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: one layer further away</h3>
<p>If one presses on a waterbed, water moves aside. The bank no longer lends to the company, but to the fund that lends to it. Direct loss becomes smaller, view of the risk poorer.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Fund equity absorbs losses.</b> True for moderate, diversified losses; all funds depend on the same business cycle.</p>
<p><b>2. Collateral can be sold.</b> Not if everybody sells the same.</p>
<p><b>3. Banks know the total exposure.</b> Archegos: nobody did.</p>
</div>`],
      ['nb-gro', '1. Growth', 'The waterbed', T`
<p>Outstanding private credit grew from about 100 billion dollars (2010) to over 1.2 trillion; including uninvested money funds manage over 2.5 trillion; 87% in the USA.</p>
<viz vizDrv>
<viz vizArb>
<p>BDCs formerly had clearly higher capital costs than banks. The gap has almost disappeared: their own equity became cheaper, their leverage rose, and bank funding is favourable.</p>
<p>Investors: a premium of around 6 percentage points over base rates looks attractive; the research quoted found no extraordinary return after risk and fees.</p>`],
      ['nb-lin', '2. Links to banks', 'In both directions', T`
<deal dealNb>
<table class="t"><thead><tr><th>Bank gives</th><th>Bank receives</th></tr></thead><tbody>
<tr><td>loans, credit lines, NAV loans</td><td>deposits, short-term funding (repo, commercial paper)</td></tr>
<tr><td>leverage by prime brokerage and derivatives</td><td>protection (credit insurance, synthetic securitisation)</td></tr>
<tr><td>clearing and market making</td><td>fees</td></tr>
<tr><td>ownership of asset managers</td><td>distribution</td></tr>
</tbody></table>
<p>Concentrated: in the euro area ten banks hold about 70% of claims on non-banks. Loans to funds are senior, overcollateralised and diversified: low capital requirement justified in normal times.</p>
<viz vizTwo>`],
      ['nb-fra', '3. Fragility', 'Margin, sale, drawing', T`
<viz vizCh>
<viz vizMar>
<h3>Three amplifiers</h3>
<ul>
<li><b>Margin:</b> loss and higher margin rate are called on the same day. Non-banks have no access to the central bank; what remains is selling.</li>
<li><b>Drawing of credit lines:</b> exposure of the bank rises at the worst moment.</li>
<li><b>Semi-liquid funds:</b> growing share of private investors with quarterly redemption.</li>
</ul>
<p>Private credit at its present size has not yet lived through a full credit cycle.</p>`],
      ['nb-pol', '4. Policy', 'Data first', T`
<ul>
<li><b>Data:</b> granular, timely, across borders. Without them layered leverage remains invisible.</li>
<li><b>Banks:</b> total view of counterparties; demand disclosure of positions elsewhere; margin that rises early, not only in crisis (Basel guidelines on counterparty risk, December 2024).</li>
<li><b>Funds:</b> liquidity of assets and redemption terms; minimum haircuts.</li>
<li><b>Congruent rules:</b> same activity, same risk, same regulation.</li>
<li><b>Stress tests</b> of the entire system: Bank of England 2024 with over 50 firms.</li>
<li><b>Central banks:</b> prepare instruments for non-banks without creating moral hazard.</li>
</ul>
<p>Related: <a href="#/frm2im/privatecredit">Private credit</a>, <a href="#/frm2cr/counterparty">Counterparty risk</a>, <a href="#/frm2im/fundliquidity">Liquidity of funds</a>, <a href="#/frm2lq/dealer">Failure of a dealer bank</a>.</p>`],
      ['nb-prac', 'In practice', 'A bank’s limit for a family office', T`
<ol class="steps">
<li><b>Request</b><span class="who">sales</span><p>Total return swaps on shares, 3 billion; fees of 20 million.</p></li>
<li><b>Question</b><span class="who">credit risk</span><p>Positions with other banks? “Confidential.”</p></li>
<li><b>Consequence</b><span class="who">credit risk</span><p>No answer = assumption: five times as much.</p></li>
<li><b>Concentration</b><span class="who">market risk</span><p>Two shares account for 60%; 20 days to sell.</p></li>
<li><b>Margin</b><span class="who">credit risk</span><p>Not 7.5%, but 30%, rising with concentration.</p></li>
<li><b>Dispute</b><span class="who">sales</span><p>“Competitors demand less.”</p></li>
<li><b>Decision</b><span class="who">chief risk officer</span><p>1 billion, 30%, right to change with three days’ notice.</p></li>
<li><b>Afterwards</b><span class="who">board</span><p>Quarterly: ten largest non-bank customers in the stress test.</p></li>
</ol>`],
    ],
    deals: { dealNb: { w: 740, h: 270, aria: 'Bank, fund and company', nodes: { B: { x: 100, y: 130, label: 'Bank', sub: 'capital rules', kind: 'bank', w: 130 }, F: { x: 370, y: 55, label: 'Credit fund', sub: 'lighter rules', kind: 'me', w: 140 }, C: { x: 640, y: 130, label: 'Company', sub: 'one debtor', kind: 'mkt', w: 130 }, I: { x: 370, y: 220, label: 'Insurer', sub: 'invests in both', kind: 'mkt', w: 150 } }, edges: [{ from: 'B', to: 'F', label: 'senior loan', color: 'c1' }, { from: 'F', to: 'C', label: 'loan', color: 'c1' }, { from: 'B', to: 'C', label: 'credit line', color: 'c2' }, { from: 'I', to: 'F', label: '', color: 'c3' }, { from: 'I', to: 'B', label: '', color: 'c3' }], caption: 'Two ways lead from the bank to the same company. In the reports they are under different headings.' } },
    viz: { vizDrv, vizArb, vizTwo, vizCh, vizMar },
    qa: [
      ['What explains the growth of private credit according to the BIS?', 'Lower policy rates, less efficient banking systems, stricter bank regulation and higher corporate leverage; the weakness of banks has the greatest explanatory power. In addition capital costs of BDCs approached those of banks through cheaper equity and higher leverage.', ['four drivers', 'cost of capital']],
      ['Which four channels transmit non-bank stress to banks?', 'Margin calls and forced sales with losses of prime brokers; problems of subsidiaries or affiliated funds including reputation and step-in; failure of protection sellers; and withdrawal of short-term funding by non-banks.', ['four channels', 'examples']],
      ['Why is low direct exposure of banks not reassuring?', 'The same companies also receive bank loans, the same insurers finance both, credit lines are drawn in crisis, and common asset prices connect all. Moreover banks may not see total leverage.', ['common debtors', 'drawing', 'opacity']],
      ['Explain the waterbed effect.', 'If capital is required for an activity in banks but not outside, it migrates. The bank finances those who have taken it over, with a lower capital requirement. Risk is one layer further away: smaller direct loss, poorer visibility.', ['migration', 'financing', 'visibility']],
      ['What does the Basel Committee regard as the greatest gap, and what follows?', 'Lack of granular, timely and cross-border data on connections. Supervisors and banks must aggregate exposures by group and across products, demand disclosure from counterparties, and conduct system-wide stress tests; only then targeted rules are possible.', ['data', 'aggregation']],
    ],
    probs: [
      ['Forced sale (3 points)', 'Assets 500, equity 50; −6%. Leverage? Sale to reach 10 again?', [
        ['Afterwards', T`$$470/20 = 23.5$$`],
        ['Sale', T`$$470 - 200 = 270\ (57\%)$$`]]],
      ['Double margin call (3 points)', 'Initial margin from 10% to 15%, same price fall. Total call? Share due to the rate?', [
        ['Increase', T`$$70.5 - 50 = 20.5$$`],
        ['Total', T`$$30 + 20.5 = 50.5\ (41\%)$$`]]],
      ['Bank loss (3 points)', 'Loans to funds 200, equity of funds 45%, loss rate of companies 20% and 60%. Loss?', [
        ['20%', T`$$0$$`],
        ['60%', T`$$200\cdot\frac{0.15}{0.55} = 54.5$$`]]],
      ['Total exposure (3 points)', 'Additionally lines of 100 and own loans of 300 to the same companies. Loss at 20%? Relative to capital of 100?', [
        ['Funds', T`$$0$$`],
        ['Own', T`$$60 = 60\%$$`],
        ['Lesson', 'The danger lies in the shared debtors.']]],
      ['Simple estimate (2 points)', 'Banking sector: exposure of 200 billion, default 5%, loss 20%. Direct loss? Why is this not the end of the analysis?', [
        ['Loss', T`$$2\ \text{billion}$$`],
        ['Indirect', 'Margin calls, prices, drawing of lines and withdrawal of funding are missing.']]],
    ],
    vignette: '<p><b>Case.</b> Bank Kestrel (capital 8 billion) reports: loans to credit funds 12 billion (funds with 40% equity), undrawn lines 5 billion, swaps with a family office 4 billion (margin 8%), and an own real estate fund for private customers with 3 billion. A third of its short-term funding comes from money market funds. The board concludes: “Our losses on non-banks were 0.0% for ten years.”</p>',
    mcq: [
      ['Case: the weakness of the board’s argument is that:', ['ten years contain no severe crisis of this market', 'losses are always reported late by law', 'non-banks cannot fail', 'capital is too high'], 0, 'Absence of losses in good times proves little.'],
      ['Case: in stress exposure to credit funds rises to about:', ['17 billion', '12 billion', '7 billion', '24 billion'], 0, 'Lines are drawn just then.'],
      ['Case: if shares behind the swaps fall by 30% before sale, the bank loses about:', ['0.9 billion', '0.32 billion', '1.2 billion', '4 billion'], 0, '4 × (30% − 8%) = 0.88.'],
      ['Case: the own real estate fund creates:', ['step-in risk', 'no risk, as it is legally separate', 'funding', 'capital'], 0, 'To protect its name the bank might support it.'],
      ['Case: the withdrawal of money market funds would be an example of:', ['the funding channel', 'forced sales', 'loss of protection', 'step-in risk'], 0, 'As in March 2020.'],
      ['According to the BIS the largest effect on private credit came from:', ['less efficient banking systems', 'stricter regulation', 'higher corporate leverage', 'share prices'], 0, '+33% per standard deviation, against 7% for regulation.'],
      ['Why does a bank need less capital for a loan to a fund than to a company?', ['It is senior, collateralised and diversified', 'Funds are state-guaranteed', 'It has no maturity', 'Regulators forgot it'], 0, 'The fund’s equity bears losses first.'],
      ['Non-banks react to margin calls with sales because:', ['they have no access to central bank credit', 'they are obliged to by law', 'sales are free of tax', 'their assets rise'], 0, 'Liquidity comes only from banks or markets.'],
      ['Archegos showed that:', ['banks did not know the total exposure of the client', 'swaps are safe', 'margins were too high', 'only one bank was involved'], 0, 'Each saw only its part.'],
      ['Which condition makes undrawn credit lines dangerous?', ['They are used just when the borrower’s quality declines', 'They earn fees', 'They are short', 'They are reported'], 0, 'This is wrong-way liquidity risk.'],
      ['“Same activity, same risk, same regulation” is directed against:', ['regulatory arbitrage', 'competition', 'diversification', 'deposit insurance'], 0, 'Activities should not migrate because of differing rules.'],
      ['The most frequent recommendation in the reports is:', ['better data', 'abolition of private credit', 'lower bank capital', 'nationalisation'], 0, 'Targeted rules presuppose visibility.'],
    ],
    sum: {
      formulas: [['loss of the bank', T`$X\frac{\max(0,\ell-e)}{1-e}$`, ''], ['margin call', T`$\Delta V+(m_1V_1-m_0V_0)$`, 'loss plus increase'], ['forced sale', T`$A-L\cdot E$`, '']],
      mistakes: [['Risk has left banks.', 'One layer further.'], ['Direct exposure small.', 'Shared debtors.'], ['Regulation is the main driver.', 'Weak banks more.'], ['Margin rises in crisis: prudent.', 'Procyclical.']],
      terms: [['commercial paper', 'short-term debt security'], ['synthetic securitisation', 'transfer of credit risk without sale'], ['haircut', 'deduction from collateral value'], ['dry powder', 'uninvested commitments'], ['system-wide exercise', 'stress test of banks and non-banks together']],
      goals: [['Drivers', '<a href="#nb-gro">Part 1</a>, T1, T4'], ['Links', '<a href="#nb-lin">Part 2</a>, T3, P3, P4'], ['Channels', '<a href="#nb-fra">Part 3</a>, T2, P1, P2, P5'], ['Policy', '<a href="#nb-pol">Part 4</a>, T5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2ci/ai">Artificial Intelligence in Financial Markets</a>. Next: <a href="#/frm2ci/geopolitical">Geopolitical Risk</a>.',
    },
    defs: { L: ['Loss of the bank; L: permitted leverage', ''], X: ['Bank loans to the fund', ''], l: ['Loss rate on the fund’s assets', ''], e: ['Equity share of the fund', ''], V: ['Position value (0 before, 1 after)', ''], m: ['Initial margin rate (0 before, 1 after)', ''], A: ['Assets', ''], E: ['Equity', ''] },
    symbols: [['\\Delta V', 'V'], ['V_1', 'V'], ['V_0', 'V'], ['m_1', 'm'], ['m_0', 'm'], ['\\ell', 'l'], ['L', 'L'], ['X', 'X'], ['e', 'e'], ['A', 'A'], ['E', 'E']],
    terms: [['repo', 'Loan against securities.'], ['NAV loans', 'Loans secured by a fund’s holdings.'], ['moral hazard', 'More risk because others bear the damage.']],
  });
})();
