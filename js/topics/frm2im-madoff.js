/* FRM Part II · Risk Management and Investment Management · Madoff: A Riot of Red Flags
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizCol(root) {
    const f = frame(root, 'What the claimed strategy can deliver', 'Share basket, sold call, bought put. Index 430 at the beginning of the month.');
    const a = slider(f.ctr, { label: 'Strike of the put', min: 350, max: 430, step: 5, value: 415, format: n0 }, upd), b = slider(f.ctr, { label: 'Strike of the call', min: 430, max: 510, step: 5, value: 445, format: n0 }, upd), n = slider(f.ctr, { label: 'Net option premium received', min: -5, max: 10, step: 0.5, value: 0, format: s1 }, upd), s = slider(f.ctr, { label: 'Index at the end', min: 350, max: 510, step: 5, value: 425, format: n0 }, upd);
    function upd() {
      const g = x => (Math.min(Math.max(x, a.value), b.value) + n.value) / 430 - 1;
      draw(f.plot, { height: 200, x: { domain: [350, 510], label: 'Index', format: n0 }, y: { domain: [-0.2, 0.2], label: 'Monthly return', format: p0 }, legend: [{ label: 'strategy', color: C1 }, { label: 'index', color: MUTED }], series: [{ type: 'line', data: linspace(350, 510, 160).map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'line', data: [[350, 350 / 430 - 1], [510, 510 / 430 - 1]], color: MUTED, width: 2 }, { type: 'hline', value: 0, color: MUTED }, { type: 'points', data: [[s.value, g(s.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Index ${h1(s.value / 430 - 1)}, strategy <b>${h1(g(s.value))}</b></span>`;
      explain(f.calc, [['', T`V_T = \min(\max(S_T, ${a.value}), ${b.value}) ${n.value < 0 ? '-' : '+'} ${F(Math.abs(n.value), 1)}`], ['Between the strikes it moves one to one with the index. A month with a moderate loss of the index must be a losing month. Madoff reported hardly any.', null]]);
    }
    upd();
  }

  function vizProb(root) {
    const f = frame(root, 'How likely is hardly any losing month?', 'Months independent; probability of a losing month per month.');
    const p = slider(f.ctr, { label: 'Probability of a loss per month', min: 0.02, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd), n = slider(f.ctr, { label: 'Months', min: 12, max: 240, step: 12, value: 180, format: n0 }, upd), k = slider(f.ctr, { label: 'Losing months reported', min: 0, max: 60, step: 1, value: 8, format: n0 }, upd);
    function upd() {
      let lp = n.value * Math.log(1 - p.value), s = 0; const pm = []; for (let i = 0; i <= n.value; i++) { const q = Math.exp(lp); pm.push([i, q]); if (i <= k.value) s += q; lp += Math.log((n.value - i) / (i + 1)) + Math.log(p.value / (1 - p.value)); }
      const m = Math.max(...pm.map(q => q[1])), e = s > 0 ? Math.floor(Math.log10(s)) : -99;
      draw(f.plot, { height: 180, x: { domain: [0, n.value], label: 'Losing months', format: n0 }, y: { domain: [0, m * 1.1], label: 'Probability', format: p0 }, series: [{ type: 'area', data: pm, color: C1 }, { type: 'vline', value: Math.min(k.value, n.value), color: C2 }] });
      f.out.innerHTML = `<span>Expected ${n0(p.value * n.value)} losing months</span><span>Probability of ${k.value} or fewer: <b>${s > 0.001 ? p1(Math.min(1, s)) : `about 10<sup>${String(e).replace('-', '−')}</sup>`}</b></span>`;
      explain(f.calc, [['', T`\sum_{i=0}^{${k.value}}\binom{${n.value}}{i}\,${F(p.value, 2)}^i\,${F(1 - p.value, 2)}^{${n.value}-i}`], ['Try 5%: only with this would the report be plausible. But a strategy exposed to shares loses in about a third of the months.', null]]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Capacity: was there enough market?', 'Options on the index, multiplier 100, index 430. Open interest of all market participants for comparison.');
    const a = slider(f.ctr, { label: 'Assets (billion)', min: 1, max: 65, step: 1, value: 11, format: n0 }, upd), o = slider(f.ctr, { label: 'Open contracts in the whole market (thousand)', min: 10, max: 300, step: 10, value: 60, format: n0 }, upd);
    function upd() {
      const c = a.value * 1e9 / 43000;
      f.plot.innerHTML = bars([{ label: 'Necessary per leg', off: 0, w: 100 * Math.min(1, c / Math.max(c, o.value * 1000)), color: C2, text: `${n0(c / 1000)} thousand` }, { label: 'Entire market', off: 0, w: 100 * o.value * 1000 / Math.max(c, o.value * 1000), color: C1, text: `${n0(o.value)} thousand` }]);
      f.out.innerHTML = `<span>Necessary: <b>${n1(c / o.value / 1000)}</b> times the whole market</span>`;
      explain(f.calc, [['', T`\frac{${a.value}\cdot 10^9}{430\cdot 100} = ${F(c, 0)}\ \text{contracts}`], ['A calculation for one evening with public data. Harry Markopolos made it in 1999 and informed the authorities several times.', null]]);
    }
    upd();
  }

  function vizPon(root) {
    const f = frame(root, 'How long does a Ponzi scheme live?', 'Start 20 billion; no investment, only new money. Withdrawals: share of the reported balance.');
    const g = slider(f.ctr, { label: 'Credited return', min: 0, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd), c = slider(f.ctr, { label: 'New money a year (billion)', min: 0, max: 15, step: 0.5, value: 5, format: n1 }, upd), w = slider(f.ctr, { label: 'Withdrawals (share of the reported balance)', min: 0, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd), y = slider(f.ctr, { label: 'Crisis: tripled withdrawals from year', min: 1, max: 25, step: 1, value: 25, format: v => v === 25 ? 'none' : n0(v) }, upd);
    function upd() {
      let R0 = 20, C = 20, t0 = null; const A = [[0, 20]], B = [[0, 20]];
      for (let t = 1; t <= 24; t++) { const k = Math.min(1, w.value * (t >= y.value ? 3 : 1)), z = R0 * (1 + g.value), out = k * z; R0 = z - out + c.value; C = C - out + c.value; A.push([t, R0]); B.push([t, C]); if (C < 0) { t0 = t; break; } }
      const L = A.length - 1, all = A.concat(B).map(q => q[1]);
      draw(f.plot, { height: 200, x: { domain: [0, 24], label: 'Year', format: n0 }, y: { domain: [Math.min(-3, ...all) * 1.05, Math.max(...all) * 1.08], label: 'Billion', format: n0 }, legend: [{ label: 'reported', color: C1 }, { label: 'money really there', color: C2 }], series: [{ type: 'line', data: A, color: C1, width: 3 }, { type: 'line', data: B, color: C2, width: 3 }, { type: 'hline', value: 0, color: MUTED }] });
      f.out.innerHTML = `<span>${t0 ? `<b>Collapses in year ${t0}</b>; reported then ${n0(A[L][1])}` : 'Still alive after 24 years'}</span>`;
      explain(f.calc, [['Reported and real:', T`R_{t+1} = R_t(1+g)(1-w)+c,\qquad C_{t+1} = C_t - wR_t(1+g) + c`], ['Until then every payment arrives punctually. Punctual payment proves nothing. It is not discovery that ends the scheme, but a wave of redemptions.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/madoff', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · New reading',
    title: 'Madoff: A Riot of Red Flags',
    lead: 'Bernard Madoff was not undetectable. Anyone who took his own explanation at its word and recalculated it for an evening had to notice that the options he claimed to trade did not exist in that number in the entire market. Several did, one wrote to the authorities for nine years. The interesting question is therefore not how he did it, but why hardly anyone wanted to calculate.',
    tex: T`V_T = \min\big(\max(S_T,\htmlClass{c-prem}{K_p}),\htmlClass{c-beta}{K_c}\big)`,
    legend: [['c-beta', 'strike of the sold call: ceiling'], ['c-prem', 'strike of the bought put: floor']],
    story: [
      ['ma-str', '<path d="M12 48 H40 L76 18 H108" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M12 60 L108 4" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/>', 'The strategy', 'Floor and ceiling'],
      ['ma-fla', '<path d="M22 58 V8 L54 18 L22 28" fill="var(--hero-accent)" stroke="currentColor" stroke-width="4"/><path d="M68 58 V20 L96 28 L68 38" fill="var(--hero-accent)" stroke="currentColor" stroke-width="4"/>', 'Red flags', 'All in one hand'],
      ['ma-sta', '<path d="M12 50 L108 12" stroke="var(--hero-accent)" stroke-width="7"/><path d="M12 54 L26 34 L38 48 L54 22 L66 44 L84 20 L108 30" fill="none" stroke="currentColor" stroke-width="4"/>', 'Statistics', 'Too smooth to be true'],
      ['ma-les', '<path d="M30 58 V16 Q30 8 38 8 H94 V50 H40 Q30 50 30 58 H94" fill="none" stroke="currentColor" stroke-width="5"/><path d="M46 22 H80 M46 34 H70" stroke="var(--hero-accent)" stroke-width="5"/>', 'Lessons', 'Veto without a custodian'],
    ],
    secs: [
      ['ma-theory', '0. Theory', 'The arithmetic of a Ponzi scheme', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Ponzi scheme</b><p>Payments to old investors come from new ones.</p></div>
<div><b>Feeder fund</b><p>Collects money and passes it on to another manager.</p></div>
<div><b>Split-strike conversion</b><p>Shares, sold call and bought put.</p></div>
<div><b>Collar</b><p>Payoff with floor and ceiling.</p></div>
<div><b>Custodian</b><p>Independent holder of securities.</p></div>
<div><b>Capacity</b><p>Amount that a strategy can invest.</p></div>
<div><b>Bias ratio</b><p>Compares small gains with small losses.</p></div>
<div><b>Front running</b><p>Prohibited trading ahead of customers’ orders.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The article “Madoff: a riot of red flags” was written by Gregoriou and Lhabitant only weeks after the arrest on 11 December 2008. Charles Ponzi, the namesake, promised 50% in 45 days in Boston in 1920. Madoff’s genius was to promise only 10% a year. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: recalculate and verify</h3>
<p>Two questions suffice. Quantitative: can the claimed strategy yield these returns? Operational: does somebody independent confirm that assets exist? Each alone would have been enough for a rejection.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. “Others have checked.”</b> Everybody assumed this about everybody else.</p>
<p><b>2. “Registration means control.”</b> Authorities examined several times and did not check trades with third parties.</p>
<p><b>3. “Suspicion is good for me.”</b> Some believed he was front running, and were satisfied.</p>
</div>`],
      ['ma-str', '1. The strategy', 'Floor and ceiling', T`
<p>Madoff’s well-known brokerage also managed money, mostly by way of feeder funds: 8 to 12% a year, over 17 years, with hardly a month of loss. In the end the fictitious balance was about 65 billion, actual lost deposits about 17 to 20 billion dollars.</p>
<viz vizCol>
<p>The strategy exists. Its properties can be derived from the payoff:</p>
<ol><li>clearly positive correlation with the index;</li><li>losses in every month with a moderate decline;</li><li>returns that depend on option premiums and the index, hence not constant.</li></ol>
<p>The reports contradicted all three.</p>`],
      ['ma-fla', '2. Red flags', 'All in one hand', T`
<deal dealMa>
<table class="t"><thead><tr><th>Operational</th><th>Investment</th></tr></thead><tbody>
<tr><td>manager, broker and custodian in one person</td><td>returns too smooth</td></tr>
<tr><td>auditor with three persons in a small office</td><td>no correlation with the strategy’s basis</td></tr>
<tr><td>family in key positions, including compliance</td><td>required options exceed the market</td></tr>
<tr><td>no management or performance fee, “only commissions”</td><td>holdings missing from compulsory reports; “we hold cash at quarter-ends”</td></tr>
<tr><td>confirmations by post, on paper, with a delay</td><td>traders knew of no counterparties</td></tr>
<tr><td>no visits, questions undesirable; feeders not to name him</td><td>nobody could replicate it</td></tr>
<tr><td>registered as an adviser only in 2006</td><td>exact market timing by an unknown process</td></tr>
</tbody></table>
<viz vizCap>`],
      ['ma-sta', '3. Statistics', 'Too smooth to be true', T`
<viz vizProb>
<table class="t"><thead><tr><th>Test</th><th>Question</th></tr></thead><tbody>
<tr><td>Sharpe ratio</td><td>2.5 and more over many years from shares?</td></tr>
<tr><td>Bias ratio</td><td>conspicuously few small losses compared with small gains?</td></tr>
<tr><td>Autocorrelation</td><td>why, with liquid securities?</td></tr>
<tr><td>Style regression</td><td>which factors explain returns? None?</td></tr>
<tr><td>Benford’s law</td><td>are first digits natural?</td></tr>
</tbody></table>
<p>None is proof; each justifies a question.</p>
<viz vizPon>`],
      ['ma-les', '4. Lessons', 'Veto without a custodian', T`
<ul>
<li><b>No investment without an independent custodian, administrator and auditor.</b> Confirmations directly from them.</li>
<li><b>Replicate:</b> what would the strategy have earned with public data?</li>
<li><b>Reputation is not an examination.</b> Nor are famous fellow investors.</li>
<li><b>Fees explain interests:</b> feeders earned 1 and 20 for asking no questions.</li>
<li><b>Veto for operations.</b></li>
<li><b>Limit</b> the size of an investment, even in the best fund.</li>
</ul>
<h3>Why did so many overlook it?</h3>
<p>Exclusiveness (“he does not accept everyone”), social proof, trust within communities, comfortable returns and the shame of being the one who asks. The supervisor had received detailed letters; its own inspector general later documented the omissions.</p>
<p>Consequences: custody rules with surprise audits, a new office for tips and rewards for whistleblowers. A trustee recovered a surprisingly large part of deposits, mainly from those who had withdrawn more than they had paid in.</p>
<p>Related: <a href="#/frm2im/duediligence">Due diligence</a>, <a href="#/frm2im/fraud">Predicting fraud</a>, <a href="#/cfa1eth/apply">CFA: ethics cases</a>.</p>`],
      ['ma-prac', 'In practice', 'One evening, one spreadsheet', T`
<ol class="steps">
<li><b>19:00</b><span class="who">analyst</span><p>Enter monthly returns; Sharpe 2.6.</p></li>
<li><b>19:15</b><span class="who">analyst</span><p>Regression on the index: beta 0.05. For a collar?</p></li>
<li><b>19:40</b><span class="who">analyst</span><p>Simulate the collar with index data: a third are losing months.</p></li>
<li><b>20:10</b><span class="who">analyst</span><p>Size/43,000 = 256,000 contracts; look up open interest.</p></li>
<li><b>20:30</b><span class="who">analyst</span><p>Compulsory reports: no shares.</p></li>
<li><b>Morning</b><span class="who">operations</span><p>Who is the custodian? “We ourselves.”</p></li>
<li><b>10:00</b><span class="who">operations</span><p>Auditor: one active accountant.</p></li>
<li><b>10:15</b><span class="who">both</span><p>Rejection. File closed.</p></li>
</ol>`],
    ],
    deals: { dealMa: { w: 740, h: 270, aria: 'Money flow in the Madoff case', nodes: { I: { x: 100, y: 60, label: 'Investors', sub: 'believe in the feeder', kind: 'mkt', w: 150 }, F: { x: 360, y: 60, label: 'Feeder fund', sub: 'earns fees', kind: 'bank', w: 140 }, M: { x: 630, y: 60, label: 'Madoff', sub: 'manager = custodian', kind: 'me', w: 170 }, B: { x: 630, y: 210, label: 'One bank account', sub: 'no securities', kind: 'bank', w: 170 }, O: { x: 100, y: 210, label: 'Older investors', sub: 'receive “returns”', kind: 'mkt', w: 150 } }, edges: [{ from: 'I', to: 'F', label: 'money', color: 'c1' }, { from: 'F', to: 'M', label: 'money', color: 'c1' }, { from: 'M', to: 'B', label: '', color: 'c1' }, { from: 'B', to: 'O', label: 'payments', color: 'c2' }], caption: 'No line leads to a market. The only document proving the opposite came from the manager himself.' } },
    viz: { vizCol, vizProb, vizCap, vizPon },
    qa: [
      ['Explain the split-strike conversion and why the reported returns did not fit.', 'One buys a basket correlated with the index, sells an out-of-the-money call and buys an out-of-the-money put. The payoff has a floor and a ceiling and moves with the index in between. Correlation should be clearly positive and months with moderate falls negative; reported were nearly no losses and hardly any correlation.', ['structure', 'expected properties', 'contradiction']],
      ['Which operational red flags existed?', 'Manager, broker and custodian identical; tiny unknown auditor; relatives in key positions; unusual fee structure; secrecy and refusal of visits; paper confirmations with a delay; feeders that concealed his role; late registration.', ['no independence', 'auditor', 'secrecy']],
      ['Which quantitative red flags existed?', 'Sharpe ratio above 2 for many years, hardly any losing months, no exposure to the basis of the strategy, option positions exceeding open interest, missing holdings in compulsory reports, and failure of replication.', ['smoothness', 'capacity', 'replication']],
      ['How does a Ponzi scheme work, and why does it collapse?', 'Payments to earlier investors are financed by new deposits. Reported assets grow geometrically, actual ones do not. It lives as long as inflows exceed outflows and collapses when many redeem at the same time, as in 2008, not necessarily through discovery.', ['mechanism', 'wave of redemption']],
      ['Which lessons follow for due diligence?', 'Insist on independent custodian, administrator and auditor and direct confirmation; replicate the strategy; do not rely on reputation, registration or other investors; give the operational team a veto; limit the size of positions; ask who earns from silence.', ['independence', 'replication', 'veto', 'limits']],
    ],
    probs: [
      ['Collar (3 points)', 'Index 430; strikes 415 and 445. Return with an index of 400, 425, 470?', [
        ['400', T`$$415/430 - 1 = -3.5\%$$`],
        ['425', T`$$-1.2\%$$`],
        ['470', T`$$+3.5\%$$`]]],
      ['Sharpe (2 points)', 'Return 10.5%, risk-free 4%, volatility 2.5%. Sharpe? In relation to shares (0.4)?', [
        ['Value', T`$$2.6$$`],
        ['Relation', T`$$6.5\ \text{times}$$`]]],
      ['Capacity (3 points)', '11 billion, index 430, multiplier 100. Contracts per leg? Share of the market with 60,000 open contracts?', [
        ['Contracts', T`$$\frac{11\cdot 10^9}{43{,}000} = 255{,}800$$`],
        ['Relation', T`$$4.3\ \text{times the market}$$`]]],
      ['Ponzi (4 points)', 'Start 20; 10% credited; 12% of the balance withdrawn; 5 new. Reported and real after years 1 and 2?', [
        ['Year 1', T`$$22 - 2.64 + 5 = 24.36;\quad 20 - 2.64 + 5 = 22.36$$`],
        ['Year 2', T`$$26.80 - 3.22 + 5 = 28.58;\quad 22.36 - 3.22 + 5 = 24.14$$`]]],
      ['Probability (3 points)', 'Probability of loss 30% a month. Probability of 12 months without loss? 24 months?', [
        ['12', T`$$0.7^{12} = 1.4\%$$`],
        ['24', T`$$0.019\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Fund Lynx reports 9% a year with volatility of 2% (risk-free 3%) for eight years, three losing months out of 96. Strategy: “shares of large companies with protective options”. Correlation with the share index 0.03. Assets of 6 billion are held with “Lynx Securities”, a sister company. The auditor also prepares the manager’s tax return. A feeder fund receives 1.5% for distribution and says: “All large family offices are in there.”</p>',
    mcq: [
      ['Case: the Sharpe ratio is:', ['3.0', '4.5', '0.4', '1.5'], 0, '(9 − 3)/2: implausible over eight years for a share strategy.'],
      ['Case: which observation alone suffices for rejection?', ['Assets are held by a sister company', 'Return of 9%', 'A feeder exists', 'Strategy uses options'], 0, 'Without independent custody nothing can be verified.'],
      ['Case: correlation of 0.03 contradicts the strategy because:', ['a protected share portfolio still moves with the index between the strikes', 'options eliminate all market risk', 'correlation is always 1', 'volatility is 2%'], 0, 'A collar has clearly positive exposure.'],
      ['Case: the feeder’s argument is:', ['social proof, not examination, with an interest in fees', 'an independent audit', 'proof of capacity', 'legal guarantee'], 0, 'It earns 1.5% as long as nobody asks.'],
      ['The payoff of the split-strike conversion corresponds to:', ['a collar', 'a straddle', 'a naked call', 'a bond'], 0, 'Long share, long put, short call.'],
      ['The capacity argument was that:', ['required options exceeded the number open in the whole market', 'too few investors existed', 'shares were too expensive', 'the exchange was closed'], 0, 'It could be calculated from public data.'],
      ['A Ponzi scheme usually ends through:', ['a wave of redemption requests', 'falling interest rates', 'the auditor', 'expiry of options'], 0, 'In December 2008 investors asked for about 7 billion.'],
      ['Punctual payment of redemptions proves:', ['nothing about the existence of returns', 'solvency', 'an independent custodian', 'legality'], 0, 'As long as inflows suffice, a fraudster pays punctually.'],
      ['Which fee arrangement was suspicious?', ['No management or performance fee although a hedge fund would earn hundreds of millions', '2 and 20', '1% and high-water mark', 'Hurdle rate'], 0, 'Why should somebody leave so much money to feeders?'],
      ['Conspicuously few small losses compared with many small gains indicate:', ['smoothing or manipulation of returns', 'high volatility', 'low fees', 'good diversification'], 0, 'This is measured by the bias ratio.'],
      ['Some investors suspected front running and stayed. This shows:', ['misuse of a warning: suspicion of illegality was seen as an advantage', 'careful due diligence', 'risk aversion', 'effective supervision'], 0, 'Any suspicion of illegality is a reason to leave.'],
      ['Registration with the authority meant:', ['disclosure, no confirmation of assets', 'state guarantee', 'a yearly count of securities', 'permission for the strategy'], 0, 'Even inspections had not contacted counterparties.'],
    ],
    sum: {
      formulas: [['collar', T`$\min(\max(S_T,K_p),K_c)$`, ''], ['contracts', T`$\frac{A}{S\cdot 100}$`, 'capacity'], ['Ponzi', T`$C_{t+1}=C_t-wR_t(1+g)+c$`, 'real money'], ['no losses', T`$(1-p)^n$`, '']],
      mistakes: [['Everyone is in there.', 'Nobody has checked.'], ['It always paid.', 'So does Ponzi.'], ['Registered.', 'Disclosure only.'], ['Low volatility.', 'First warning.']],
      terms: [['13F', 'quarterly US report of holdings'], ['open interest', 'number of open contracts'], ['whistleblower', 'person reporting misconduct'], ['net winner', 'withdrew more than paid in'], ['social proof', 'following others']],
      goals: [['Strategy', '<a href="#ma-str">Part 1</a>, T1, P1'], ['Red flags', '<a href="#ma-fla">Part 2</a>, T2, T3, P3'], ['Statistics, Ponzi', '<a href="#ma-sta">Part 3</a>, T4, P2, P4, P5'], ['Lessons', '<a href="#ma-les">Part 4</a>, T5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2im/distress">Distress: Symptoms and Remedies</a>. Next: <a href="#/frm2im/scenarios">Market-Driven Scenarios</a>.',
    },
    defs: { V: ['Value of the strategy at the end', ''], S: ['Index level', ''], p: ['Strike of the put; p: probability of a losing month', ''], c: ['Strike of the call; c: new money', ''], R: ['Reported balance', ''], C: ['Money really there', ''], g: ['Credited return', ''], w: ['Share withdrawn', ''], A: ['Assets', ''], n: ['Number of months', ''] },
    symbols: [['V_T', 'V'], ['S_T', 'S'], ['K_p', 'p'], ['K_c', 'c'], ['R_t', 'R'], ['C_t', 'C'], ['S', 'S'], ['p', 'p'], ['c', 'c'], ['g', 'g'], ['w', 'w'], ['A', 'A'], ['n', 'n']],
    terms: [['Sharpe ratio', 'Excess return divided by volatility.'], ['veto', 'Right to prevent a decision.'], ['replicate', 'Recreate returns with public data.']],
  });
})();
