/* FRM Part II · Liquidity and Treasury Risk · Liquidity Stress Testing
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTyp(root) {
    caseLab(root, 'Which type of liquidity?', 'Four purposes, four pots.', [
      ['Cash for salaries and invoices of next week', 0, 'Operational', 'Covers day-to-day payments.'],
      ['Balance pledged at a clearing house', 1, 'Restricted', 'Has a fixed purpose and is not freely available.'],
      ['Government bonds held for a run on deposits', 2, 'Contingent', 'Liquid asset buffer.'],
      ['3 billion for a planned acquisition', 3, 'Strategic', 'For future business opportunities.'],
      ['Account blocked under a securitisation contract', 1, 'Restricted', 'Cannot be used for other purposes.'],
    ], ['Operational', 'Restricted', 'Contingent', 'Strategic']);
  }

  function vizRoll(root) {
    const f = frame(root, 'Outflows by type of funding', 'Bank with funding of 100 billion. Outflow within 30 days, own assumptions by severity.');
    const s = slider(f.ctr, { label: 'Severity of the scenario', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Insured retail deposits', min: 0, max: 60, step: 1, value: 45, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Uninsured retail and small companies', min: 0, max: 40, step: 1, value: 20, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Large companies', min: 0, max: 40, step: 1, value: 15, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Banks and funds, due within 30 days', min: 0, max: 30, step: 1, value: 8, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Undrawn credit lines', min: 0, max: 40, step: 1, value: 15, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Liquid asset buffer (market value)', min: 0, max: 50, step: 0.5, value: 20, format: n1 }, upd);
    function upd() {
      const D = [['Insured', r.value, 0.02, 0.08], ['Uninsured', u.value, 0.05, 0.3], ['Large companies', c.value, 0.1, 0.55], ['Wholesale', w.value, 0.3, 1], ['Credit lines', l.value, 0.03, 0.3]].map(d => [d[0], d[1] * (d[2] + (d[3] - d[2]) * s.value), d[2] + (d[3] - d[2]) * s.value]), O = D.reduce((a, d) => a + d[1], 0), B = b.value * (1 - 0.02 - 0.08 * s.value), m = Math.max(...D.map(d => d[1]), 0.1);
      f.plot.innerHTML = bars(D.map(d => ({ label: d[0], off: 0, w: 100 * d[1] / m, color: C2, text: `${n1(d[1])} (${p0(d[2])})` })));
      f.out.innerHTML = `<span>Outflow <b>${n1(O)}</b></span><span>Buffer after haircut <b>${n1(B)}</b></span><span>${B >= O ? `Surplus <b>${n1(B - O)}</b>` : `<b>Shortfall ${n1(O - B)}</b>`}</span>`;
      explain(f.calc, [['Stressed buffer:', T`${F(b.value, 1)}\cdot (1 - ${F(0.02 + 0.08 * s.value, 3)}) - ${F(O, 1)} = ${F(B - O, 1)}`], ['Washington Mutual lost 9% of its deposits in ten days in 2008, Silicon Valley Bank 25% in one day in 2023.', null]]);
    }
    upd();
  }

  function vizHor(root) {
    const f = frame(root, 'Survival horizon under three scenarios', 'Buffer 20 billion; withdrawals start quickly and slow down. Countermeasures take effect from day 15.');
    const b = slider(f.ctr, { label: 'Buffer', min: 5, max: 50, step: 1, value: 20, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Countermeasures per day from day 15', min: 0, max: 0.6, step: 0.02, value: 0.14, format: n2 }, upd);
    function upd() {
      const S = [['idiosyncratic', 17, 14, C1], ['systemic', 14, 30, C4], ['combined', 32, 20, C2]], g = (A, k, t) => b.value - A * (1 - Math.exp(-t / k)) + Math.max(0, t - 15) * m.value, H = S.map(s => { for (let t = 0; t <= 90; t++) if (g(s[1], s[2], t) < 0) return t; return null; });
      draw(f.plot, { height: 200, x: { domain: [0, 90], label: 'Day', format: n0 }, y: { domain: [Math.min(-5, ...S.map(s => Math.min(...linspace(0, 90, 30).map(t => g(s[1], s[2], t))))), Math.max(b.value, ...S.map(s => g(s[1], s[2], 90))) + 3], label: 'Remaining liquidity', format: n0 }, legend: S.map(s => ({ label: s[0], color: s[3] })), series: [{ type: 'hline', value: 0, color: MUTED }].concat(S.map(s => ({ type: 'line', data: linspace(0, 90, 90).map(t => [t, g(s[1], s[2], t)]), color: s[3], width: 3 }))) });
      f.out.innerHTML = S.map((s, i) => `<span>${s[0]}: <b>${H[i] === null ? 'over 90 days' : H[i] + ' days'}</b></span>`).join('');
      explain(f.calc, [['Combined scenario on day 30 (own curve):', T`${b.value} - 32\,(1 - e^{-30/20}) + 15\cdot ${F(m.value, 2)} = ${F(g(32, 20, 30), 1)}`], ['Combined is not the sum of the two others: the same depositor can only leave once.', null]]);
    }
    upd();
  }

  function vizLeg(root) {
    const f = frame(root, 'Trapped liquidity', 'Group with parent, subsidiary A and foreign subsidiary B. Is the surplus transferable?');
    const p = slider(f.ctr, { label: 'Position of the parent', min: -20, max: 20, step: 1, value: -6, format: s0 }, upd);
    const a = slider(f.ctr, { label: 'Position of subsidiary A', min: -20, max: 20, step: 1, value: 4, format: s0 }, upd);
    const b = slider(f.ctr, { label: 'Position of foreign subsidiary B', min: -20, max: 20, step: 1, value: 9, format: s0 }, upd);
    const t0 = slider(f.ctr, { label: 'Transferable share from B', min: 0, max: 1, step: 0.05, value: 0.1, format: p0 }, upd);
    function upd() {
      const c = p.value + a.value + b.value, r = p.value + a.value + (b.value > 0 ? t0.value * b.value : b.value);
      f.plot.innerHTML = table(['', 'Parent', 'A', 'B', 'Sum'], [['Consolidated', s0(p.value), s0(a.value), s0(b.value), s0(c)], ['Actually usable', s0(p.value), s0(a.value), s1(b.value > 0 ? t0.value * b.value : b.value), s1(r)]], [1]);
      f.out.innerHTML = `<span>${c >= 0 && r < 0 ? '<b>On paper sufficient, in reality not</b>' : r >= 0 ? 'Sufficient' : 'Insufficient in both cases'}</span>`;
      explain(f.calc, [['', T`${p.value} + ${FP(a.value, 0)} + ${F(b.value > 0 ? t0.value : 1, 2)}\cdot ${FP(b.value, 0)} = ${F(r, 1)}`], ['Supervisors abroad “ring-fence” in a crisis. Therefore test by legal entity and currency as well.', null]]);
    }
    upd();
  }

  function vizRev(root) {
    const f = frame(root, 'Reverse stress test', 'What has to happen for the bank to run out of money within 30 days? Buffer 20 billion.');
    const w = slider(f.ctr, { label: 'Outflow of wholesale funds (of 12)', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Use of credit lines (of 25)', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Loss in value of the buffer', min: 0, max: 0.4, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const L = 20 * (1 - h.value) - 12 * w.value - 25 * l.value, x = Math.max(0, L) / 60, X = linspace(0, 1, 40).map(q => [q, Math.max(0, 20 * (1 - h.value) - 12 * q - 25 * l.value) / 60]);
      draw(f.plot, { height: 180, x: { domain: [0, 1], label: 'Outflow of wholesale funds', format: p0 }, y: { domain: [0, 0.36], label: 'Critical outflow of deposits (of 60)', format: p0 }, series: [{ type: 'line', data: X, color: C2, width: 3 }, { type: 'points', data: [[w.value, x]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>With these assumptions a deposit outflow of <b>${p1(x)}</b> is enough</span>`;
      explain(f.calc, [['', T`\frac{20\cdot ${F(1 - h.value, 2)} - 12\cdot ${F(w.value, 2)} - 25\cdot ${F(l.value, 2)}}{60} = ${P(x, 1)}`], ['Then ask: how probable is this? What triggers it? What helps? Above the line the bank fails.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/stresstest', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 9',
    title: 'Liquidity Stress Testing',
    lead: 'In September 2008 customers withdrew 16.7 billion dollars from Washington Mutual within ten days. According to the capital rules the bank was well capitalised. It had simply never seriously asked itself what would happen if. Liquidity stress testing is this question, asked in good time, with numbers for each kind of customer and a buffer as an answer.',
    tex: T`\text{stressed buffer} = \htmlClass{c-beta}{LAB}\,(1-h) - \htmlClass{c-prem}{\text{outflows}} + \text{inflows}`,
    legend: [['c-beta', 'liquid asset buffer'], ['c-prem', 'stressed outflows']],
    story: [
      ['st-typ', '<rect x="12" y="24" width="20" height="32" fill="none" stroke="currentColor" stroke-width="5"/><rect x="38" y="24" width="20" height="32" fill="none" stroke="currentColor" stroke-width="5"/><rect x="64" y="12" width="20" height="44" fill="var(--hero-accent)"/><rect x="90" y="24" width="20" height="32" fill="none" stroke="currentColor" stroke-width="5"/>', 'Types', 'Four pots'],
      ['st-sce', '<path d="M12 18 C40 18 60 24 108 28 M12 18 C40 20 56 40 108 44 M12 18 C30 24 44 54 108 58" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="108" cy="58" r="6" fill="var(--hero-accent)"/>', 'Scenarios', 'Own, market, both'],
      ['st-out', '<path d="M30 10 H90 L82 40 H38 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M48 46 V60 M60 46 V60 M72 46 V60" stroke="var(--hero-accent)" stroke-width="6"/>', 'Outflows', 'Who leaves, how fast'],
      ['st-buf', '<path d="M60 8 L98 20 V36 C98 50 78 58 60 62 C42 58 22 50 22 36 V20 Z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M44 34 H76 M60 20 V48" stroke="var(--hero-accent)" stroke-width="7"/>', 'Buffer', 'Large enough, really usable'],
    ],
    secs: [
      ['st-theory', '0. Theory', 'Two views of one bank', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Operational liquidity</b><p>For daily payments.</p></div>
<div><b>Restricted liquidity</b><p>Reserved for specific purposes, such as collateral.</p></div>
<div><b>Contingent liquidity</b><p>For stress; held as a liquid asset buffer (LAB).</p></div>
<div><b>Strategic liquidity</b><p>For future business.</p></div>
<div><b>Run-off rate</b><p>Share of a type of funding withdrawn within the horizon.</p></div>
<div><b>Idiosyncratic</b><p>Affects only this bank.</p></div>
<div><b>Systemic</b><p>Affects everybody.</p></div>
<div><b>Reverse stress test</b><p>Starts with failure and searches for its cause.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Before 2007 capital stress tests were common, liquidity stress tests rare: at the end of 2007 many banks calculated with a disruption of a few weeks at one bank. What came was one of 18 months for all. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: funding liquidity as a result, not as an attribute</h3>
<p>No asset is liquid by itself and no deposit is stable by itself. It depends on the situation. A stress test defines the situation and derives which is which.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Run-off rates.</b> The most influential and least certain ones: there are hardly any data, because banks with runs no longer exist.</p>
<p><b>2. The franchise is to survive.</b> In mild scenarios the bank continues to serve customers, even without contractual obligation; whoever stops lending signals distress.</p>
<p><b>3. The buffer is usable.</b> Legally, operationally and psychologically.</p>
</div>`],
      ['st-typ', '1. Types', 'Four pots', T`
<viz vizTyp>
<p>Only the contingent pot counts as a buffer. Whoever counts the operational or restricted ones as well has a buffer on paper only.</p>
<h3>Scope</h3>
<viz vizLeg>
<p>The group as a whole is the basis; in addition material subsidiaries, branches abroad, currencies. Parent company separately: it lives on dividends from subsidiaries that stop in a crisis.</p>`],
      ['st-sce', '2. Scenarios', 'Own, market, both', T`
<viz vizHor>
<table class="t"><thead><tr><th>Decision</th><th>Options</th></tr></thead><tbody>
<tr><td>Origin</td><td>historical (Northern Rock, WaMu, 2020, SVB) or hypothetical</td></tr>
<tr><td>Kind</td><td>idiosyncratic, systemic, combined; baseline for comparison</td></tr>
<tr><td>Horizon</td><td>overnight, 14 and 30 days, 90 days, one year</td></tr>
<tr><td>Severity</td><td>moderate to severe, for example downgrade by one or three notches</td></tr>
<tr><td>Method</td><td>deterministic models (usual), historical statistics, simulation (little data)</td></tr>
</tbody></table>
<viz vizRev>
<p>US rules: Fed SR 12-7 recommends reverse stress tests; Regulation YY requires monthly liquidity stress tests with horizons overnight, 30, 90 days and one year for large banks.</p>`],
      ['st-out', '3. Outflows', 'Who leaves, how fast', T`
<viz vizRoll>
<h3>Four steps to assumptions</h3>
<ol><li>assess behaviour of each cash flow qualitatively: insured or not, relationship, channel, rate sensitivity;</li><li>collect own history and peers;</li><li>compare with regulatory rates (LCR);</li><li>set matrices by type, scenario and time, document and review.</li></ol>
<table class="t"><thead><tr><th>Area</th><th>What to consider</th></tr></thead><tbody>
<tr><td>Deposits</td><td>loss of confidence first among uninsured, internet and large customers</td></tr>
<tr><td>Wholesale</td><td>no renewal; repo depends on collateral</td></tr>
<tr><td>Collateral</td><td>rating triggers, changes in market value</td></tr>
<tr><td>Off balance sheet</td><td>drawing on lines, support for vehicles</td></tr>
<tr><td>Non-contractual</td><td>buying back own bonds, supporting funds for the sake of reputation</td></tr>
<tr><td>Dial-back of business</td><td>fewer new loans: only realistic amounts and delays</td></tr>
</tbody></table>
<p>LCR rates: stable retail 5% (3% in part), less stable 10%, companies 20 or 40%, financial institutions 100%, credit lines 5 to 100%.</p>`],
      ['st-buf', '4. Buffer', 'Large enough, really usable', T`
<deal dealBuf>
<p>The buffer contains unencumbered, high-quality assets under treasury’s control, tested by actual sales. If the stressed buffer is negative within the horizon: lengthen funding, enlarge the buffer or reduce commitments.</p>
<h3>Output</h3>
<p>For the board: surplus by scenario and horizon against the limit. For treasury: which day, which currency, which company. In addition ratios, capital and profit effects (fire sales reduce capital).</p>
<h3>Governance</h3>
<table class="t"><thead><tr><th>Who</th><th>Task</th></tr></thead><tbody>
<tr><td>Board, ALCO</td><td>approve tolerance, policy, scenarios</td></tr>
<tr><td>Treasury (first line)</td><td>carries out, uses results for funding</td></tr>
<tr><td>Risk (second line)</td><td>methods, assumptions, independent challenge</td></tr>
<tr><td>Audit (third line)</td><td>examines the process</td></tr>
</tbody></table>
<h3>Integration</h3>
<p>Same scenarios as capital stress tests (losses trigger outflows); shared data with <a href="#/frm2lq/ltp">transfer pricing</a>; results trigger the <a href="#/frm2lq/cfp">contingency funding plan</a>.</p>`],
      ['st-prac', 'In practice', 'Monthly stress test', T`
<ol class="steps">
<li><b>Data</b><span class="who">finance</span><p>Balance by contract as of the last day of the month, reconciled.</p></li>
<li><b>Baseline</b><span class="who">treasury</span><p>Normal plan for 12 months.</p></li>
<li><b>Scenarios</b><span class="who">risk</span><p>Downgrade by three notches; market closed; both.</p></li>
<li><b>Run-off</b><span class="who">models</span><p>62 categories; internet savings now 25 instead of 10%.</p></li>
<li><b>Calculate</b><span class="who">IT</span><p>By company, currency, day.</p></li>
<li><b>Result</b><span class="who">treasury</span><p>Combined, 30 days: +2.1 billion; dollars −0.8.</p></li>
<li><b>Act</b><span class="who">ALCO</span><p>Dollar bond of 1.5 billion for three years.</p></li>
<li><b>Review</b><span class="who">risk</span><p>Actual outflows in March compared with assumptions.</p></li>
</ol>`],
    ],
    deals: { dealBuf: { w: 740, h: 180, aria: 'Calculation of the stressed buffer', nodes: { B: { x: 95, y: 80, label: 'Buffer', sub: '20.0', kind: 'me', w: 115 }, H: { x: 275, y: 80, label: 'Haircut', sub: '−1.4', kind: 'mkt', w: 115 }, O: { x: 455, y: 80, label: 'Outflows', sub: '−21.6 (net)', kind: 'mkt', w: 125 }, R: { x: 640, y: 80, label: 'Stressed buffer', sub: '−3.0: too small', kind: 'bank', w: 150 } }, edges: [{ from: 'B', to: 'H', label: '', color: 'c1' }, { from: 'H', to: 'O', label: '', color: 'c1' }, { from: 'O', to: 'R', label: '', color: 'c2' }], caption: 'Three quantities, three sources of error: is the buffer really free, is it worth that much, and will no more than that be withdrawn?' } },
    viz: { vizTyp, vizRoll, vizHor, vizLeg, vizRev },
    qa: [
      ['Differentiate the types of liquidity.', 'Operational liquidity covers daily cash needs; restricted liquidity is reserved for specified purposes such as collateral or contractual obligations; contingent liquidity is available for stress in the liquid asset buffer; strategic liquidity is held for future business needs. Only contingent liquidity may be counted against stressed outflows. Funding liquidity is the ability to meet obligations as a whole.', ['four types', 'purpose', 'buffer']],
      ['Which design decisions does a liquidity stress test involve?', 'Scope by group, legal entity and currency with transferability; scenarios (historical or hypothetical, idiosyncratic, systemic, combined) with severity and horizons; assumptions about cash flows; outputs and limits; governance; integration with capital stress tests, transfer pricing and contingency planning. Reverse stress tests complement them.', ['scope', 'scenario', 'assumptions', 'governance']],
      ['How are run-off assumptions developed?', 'Cash flows are segmented by behaviour, such as insurance, relationship, channel and maturity, assessed qualitatively, compared with historical and peer data and regulatory rates, and set in matrices by scenario and time. Data are scarce, since failed banks seldom publish them, so judgement must be documented and reviewed. Off-balance-sheet, collateral and non-contractual outflows must be included.', ['segments', 'four steps', 'scarce data']],
      ['How does one determine whether the liquid asset buffer is sufficient?', 'The market value of eligible, unencumbered assets less stressed haircuts is compared with net stressed outflows over each horizon. If the difference is non-negative for all relevant scenarios, the buffer suffices; otherwise funding is lengthened or the buffer raised. Assets must be operationally and legally available, which is verified by regular test sales.', ['formula', 'every horizon', 'usable']],
      ['What is a reverse liquidity stress test?', 'It assumes that the bank fails and determines which combination of outflows, market closure and losses would lead there. It reveals vulnerabilities and dependencies not contained in standard scenarios, and leads to questions about probability and countermeasures. Difficulties are the lack of data and the many possible combinations.', ['starts from failure', 'vulnerabilities', 'difficult']],
    ],
    probs: [
      ['Stressed buffer (4 points)', 'Buffer 20, haircut 7%. Outflows: insured 45 × 5%, uninsured 20 × 20%, companies 15 × 40%, wholesale 8 × 80%, lines 15 × 20%. Result?', [
        ['Outflows', T`$$2.25 + 4 + 6 + 6.4 + 3 = 21.65$$`],
        ['Buffer', T`$$18.6$$`],
        ['Result', T`$$-3.05$$`]]],
      ['Reverse (3 points)', 'Buffer 20 falling by 5%; wholesale funds of 12 leave completely; lines of 25 used to 20%. From what outflow of deposits (60) does the bank fail?', [
        ['Remaining', T`$$19 - 12 - 5 = 2$$`],
        ['Share', T`$$3.3\%$$`]]],
      ['Group (2 points)', 'Parent −6, A +4, B +9, of which 10% is transferable. Consolidated and usable?', [
        ['Consolidated', T`$$+7$$`],
        ['Usable', T`$$-6 + 4 + 0.9 = -1.1$$`]]],
      ['Speed (3 points)', 'WaMu: deposits 188 billion, 16.7 billion within ten days. Daily rate? SVB: 42 of 173 billion in one day. How many times faster?', [
        ['WaMu', T`$$0.89\%\ \text{a day}$$`],
        ['SVB', T`$$24.3\%$$`],
        ['Ratio', T`$$27$$`]]],
      ['Rating trigger (2 points)', 'Collateral of 1.2 billion for each notch of downgrade, plus one-time 0.8 billion if below A. Bank at A+, scenario three notches down (BBB+). Outflow?', [
        ['Result', T`$$3.6 + 0.8 = 4.4\ \text{billion}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Halcyon states a buffer of 30 billion: 14 government bonds, 6 pledged at clearing houses, 4 cash for daily payments, 6 own covered bonds. Its stress test covers only the group, only 30 days, only the idiosyncratic case. For internet deposits (25 billion, offered through comparison portals) it uses 3%, “as for all insured ones”. Its Asian subsidiary holds 8 of the 14 billion government bonds.</p>',
    mcq: [
      ['Case: contingent liquidity is really at most:', ['14 billion', '30 billion', '24 billion', '18 billion'], 0, 'Pledged and operational amounts do not count; own bonds are no source in one’s own crisis.'],
      ['Case: in addition one should examine:', ['whether the 8 billion in Asia are transferable', 'whether bonds pay coupons', 'the share price', 'the colour of the report'], 0, 'Local supervisors might block transfers.'],
      ['Case: 3% for internet deposits is:', ['too optimistic: rate-sensitive customers without a relationship', 'conservative', 'required by Basel for all', 'irrelevant'], 0, 'Such deposits came through a portal and leave through one.'],
      ['Case: which scenario is missing most urgently?', ['Combined idiosyncratic and systemic stress', 'Rising profits', 'Only the baseline', 'A strike'], 0, 'In 2008 both occurred together.'],
      ['Cash pledged as collateral at a clearing house is:', ['restricted liquidity', 'contingent liquidity', 'strategic liquidity', 'part of the buffer'], 0, 'It has a fixed purpose.'],
      ['Why is data for run-off rates so scarce?', ['Banks that suffered runs mostly no longer exist, and details were not published', 'Runs are secret by law', 'All customers behave the same', 'Deposits are not recorded'], 0, 'Therefore proxies, peers and judgement are necessary.'],
      ['A combined scenario normally has outflows that are:', ['higher than each single one, but lower than their sum', 'equal to the sum', 'equal to the lower one', 'zero'], 0, 'The same money can only flow out once.'],
      ['Which statement on non-contractual outflows is correct?', ['They should be included if the bank would pay to protect its reputation', 'They never occur', 'They are inflows', 'They are part of capital'], 0, 'For example repurchase of own bonds.'],
      ['The most common method for liquidity stress tests is:', ['deterministic scenario model', 'Monte Carlo simulation', 'regression with 100 years of data', 'neural network'], 0, 'Data for statistical methods are insufficient.'],
      ['Inflows in the LCR are capped at:', ['75% of outflows', '50% of outflows', '100% of the buffer', '40% of assets'], 0, 'So at least a quarter of the outflows must be covered by assets.'],
      ['Who as the second line challenges assumptions?', ['Independent risk management', 'Treasury', 'Audit', 'Customers'], 0, 'Treasury performs the test, audit examines the process.'],
      ['Liquidity and capital stress tests should be integrated because:', ['losses trigger outflows, and emergency sales cause losses', 'both use the same ratio', 'the law requires a joint report only', 'capital is liquid'], 0, 'In 2023 an announced capital increase set off the run on SVB.'],
    ],
    sum: {
      formulas: [['stressed buffer', T`$LAB(1-h)-\text{out}+\text{in}$`, 'every horizon'], ['outflow', T`$\sum_i D_i\,r_i$`, 'by category'], ['reverse', T`$r^*=\tfrac{LAB(1-h)-\text{others}}{D}$`, '']],
      mistakes: [['All cash = buffer.', 'Only free.'], ['Group = transferable.', 'Ring-fencing.'], ['Own bonds as a buffer.', 'Worthless in own crisis.'], ['One horizon.', 'Several.']],
      terms: [['ALCO', 'asset liability committee'], ['notch', 'step of a rating'], ['proxy', 'substitute data'], ['dial-back', 'reducing business'], ['baseline', 'normal plan']],
      goals: [['Types of liquidity', '<a href="#st-typ">Part 1</a>, T1, P3'], ['Scenarios, scope', '<a href="#st-sce">Part 2</a>, T2, T5, P2'], ['Assumptions', '<a href="#st-out">Part 3</a>, T3, P4, P5'], ['Buffer, governance', '<a href="#st-buf">Part 4</a>, T4, P1']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/dealer">The Failure Mechanics of Dealer Banks</a>. Next: <a href="#/frm2lq/reporting">Liquidity Risk Reporting and Stress Testing</a>.',
    },
    defs: { L: ['Liquid asset buffer at market value', ''], h: ['Haircut under stress', ''], D: ['Funding of a category', ''], r: ['Run-off rate', ''] },
    symbols: [['LAB', 'L'], ['D_i', 'D'], ['r_i', 'r'], ['r^*', 'r'], ['D', 'D'], ['h', 'h']],
    terms: [['covered bonds', 'Bank bonds secured by mortgages.'], ['securitisation', 'Bundling loans into securities.'], ['clearing houses', 'Central counterparties.']],
  });
})();
