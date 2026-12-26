/* FRM Part II · Credit Risk · Central Clearing
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizNov(root) {
    const f = frame(root, 'Three banks in a circle', 'A owes B, B owes C, C owes A (million).');
    const S = [['A owes B', 60], ['B owes C', 45], ['C owes A', 35]].map(([l, v]) => slider(f.ctr, { label: l, min: 0, max: 100, step: 1, value: v, format: n0 }, upd));
    function upd() {
      const [a, b, c] = S.map(s => s.value), N0 = [['A', c - a], ['B', a - b], ['C', b - c]], g = a + b + c, pay = N0.reduce((s, x) => s + Math.max(0, -x[1]), 0), m = Math.max(...N0.map(x => Math.abs(x[1])), 1);
      f.plot.innerHTML = bars(N0.map(x => ({ label: `${x[0]} against the CCP`, off: x[1] < 0 ? 50 + 50 * x[1] / m : 50, w: 50 * Math.abs(x[1]) / m, color: x[1] < 0 ? C2 : C1, text: x[1] < 0 ? `pays ${n0(-x[1])}` : `receives ${n0(x[1])}` })));
      f.out.innerHTML = `<span>Payments before: <b>${n0(g)}</b>, after: <b>${n0(pay)}</b></span><span>Reduction: <b>${g ? p0(1 - pay / g) : '0%'}</b></span>`;
      explain(f.calc, [
        ['Each bank only has its balance with the clearing house:', T`A: ${F(c, 0)} - ${F(a, 0)},\quad B: ${F(a, 0)} - ${F(b, 0)},\quad C: ${F(b, 0)} - ${F(c, 0)}`],
        ['The sum is zero: the clearing house itself has no market risk as long as everybody pays. Netting does not delete contracts; compression does.', null],
      ]);
    }
    upd();
  }

  function vizMar(root) {
    const f = frame(root, 'Initial margin and its rise in a crisis', 'Portfolio of a clearing member.');
    const s = slider(f.ctr, { label: 'Daily standard deviation (million)', min: 1, max: 40, step: 1, value: 9, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Days for closing out', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Confidence', min: 0.95, max: 0.999, step: 0.001, value: 0.99, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Volatility in the crisis: multiple', min: 1, max: 5, step: 0.25, value: 2, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Buffer demanded in calm times', min: 0, max: 1, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      let lo = 0, hi = 6; for (let i = 0; i < 50; i++) { const q = (lo + hi) / 2; if (normCdf(q) < c.value) lo = q; else hi = q; } const M = lo * s.value * Math.sqrt(d.value), A = M * (1 + b.value), Z = Math.max(M * k.value, A), m = Math.max(A, Z);
      f.plot.innerHTML = bars([{ label: 'Margin today', off: 0, w: 100 * A / m, color: C1, text: `${n1(A)} million` }, { label: 'Margin in the crisis', off: 0, w: 100 * Z / m, color: C2, text: `${n1(Z)} million` }]);
      f.out.innerHTML = `<span>Additional demand within days: <b>${n1(Z - A)} million</b></span>`;
      explain(f.calc, [
        ['Quantile · volatility · root of days:', T`IM = ${F(lo, 3)}\cdot ${F(s.value, 0)}\cdot\sqrt{${d.value}} = ${F(M, 1)}`],
        ['Procyclical: the demand comes when money is scarcest. Remedies: buffer in good times, floor, inclusion of a stress period in the estimate.', null],
      ]);
    }
    upd();
  }

  function vizWat(root) {
    const f = frame(root, 'Default waterfall', 'A member fails. Who pays (million)?');
    const L = slider(f.ctr, { label: 'Loss on closing out', min: 0, max: 700, step: 5, value: 300, format: n0 }, upd);
    const D = [['Initial margin of the defaulter', 200, 78], ['Default fund share of the defaulter', 100, 25], ['Own capital of the CCP', 100, 12], ['Default fund of the survivors', 400, 150], ['Additional assessments (cap)', 400, 150]].map(([l, m, v]) => [slider(f.ctr, { label: l, min: 0, max: m, step: 1, value: v, format: n0 }, upd), l]);
    function upd() {
      let r = L.value; const R = D.map(([s, l]) => { const u = Math.min(r, s.value); r -= u; return [l, s.value, u]; }), sur = R[3][2] + R[4][2], m = Math.max(...R.map(x => x[1]), r, 1);
      f.plot.innerHTML = bars([...R.map((x, i) => ({ label: `${i + 1}. ${x[0]}`, off: 0, w: 100 * x[1] / m, color: x[2] >= x[1] && x[1] > 0 ? C2 : x[2] > 0 ? C4 : C1, text: `${n0(x[2])} of ${n0(x[1])}` })), { label: '6. Recovery tools', off: 0, w: 100 * r / m, color: C2, text: n0(r) }]);
      f.out.innerHTML = `<span>Survivors pay <b>${n0(sur)} million</b></span><span>${r > 0 ? `<b>${n0(r)} million uncovered</b>: gains are cut, contracts torn up` : 'Loss covered'}</span>`;
      explain(f.calc, [
        ['Survivors:', T`${F(L.value, 0)} - ${R.slice(0, 3).map(x => F(x[2], 0)).join(' - ')} = ${F(L.value - R[0][2] - R[1][2] - R[2][2], 0)}`],
        ['The initial margin of the survivors is never touched: it secures their own default. Otherwise everybody would flee at the first rumour.', null],
      ]);
    }
    upd();
  }

  function vizDuf(root) {
    const f = frame(root, 'Does clearing really reduce exposure?', 'N dealers, K equal and independent product classes. One class is moved to a clearing house.');
    const N0 = slider(f.ctr, { label: 'Number of dealers N', min: 2, max: 50, step: 1, value: 12, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Product classes K', min: 1, max: 12, step: 1, value: 3, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Separate clearing houses for this class', min: 1, max: 5, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const B = n => (n - 1) * Math.sqrt(K.value), C = n => (n - 1) * Math.sqrt(K.value - 1) + Math.sqrt(g.value * (n - 1)), X = linspace(2, 50, 48), n = N0.value; let th = null; for (let i = 2; i <= 400; i++) if (C(i) < B(i) - 1e-9) { th = i; break; }
      draw(f.plot, { height: 200, x: { domain: [2, 50], label: 'Dealers', format: n0 }, y: { domain: [0, B(50) * 1.05], label: 'Exposure per dealer (relative)', format: n0 }, legend: [{ label: 'bilateral', color: C1 }, { label: 'with clearing house', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, B(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, C(x)]), color: C2, width: 3 }, { type: 'vline', value: n, color: MUTED }] });
      f.out.innerHTML = `<span>Bilateral <b>${n2(B(n))}</b>, with clearing house <b>${n2(C(n))}</b></span><span>Advantageous from <b>${th ?? 'more than 400'} dealers</b></span>`;
      explain(f.calc, [
        ['Bilateral: net across all classes with each partner:', T`(N-1)\sqrt K = ${F(n - 1, 0)}\cdot\sqrt{${K.value}} = ${F(B(n), 2)}`],
        ['With a clearing house: one class leaves bilateral netting, but there one nets with all:', T`(N-1)\sqrt{K-1} + \sqrt{${g.value > 1 ? `${g.value}\\cdot` : ''}(N-1)} = ${F(C(n), 2)}`],
        ['Splitting the class over several clearing houses destroys part of the advantage.', null],
      ]);
    }
    upd();
  }

  function vizAuc(root) {
    const f = frame(root, 'Auction of the defaulter’s portfolio', 'Six members bid. The price decides how much of the default fund is lost.');
    const v = slider(f.ctr, { label: 'Fair value of the portfolio (million, negative)', min: -300, max: -20, step: 10, value: -120, format: s0 }, upd);
    const s = slider(f.ctr, { label: 'Safety discount in the stressed market', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Share hedged before the auction', min: 0, max: 1, step: 0.05, value: 0.8, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Members willing to bid', min: 1, max: 6, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const e = [1, 0.62, 0.85, 0.7, 1.15, 0.9], B = e.slice(0, m.value).map(x => v.value - Math.abs(v.value) * s.value * (1 - 0.7 * h.value) * x), b = Math.max(...B), w = Math.max(...B.map(Math.abs));
      f.plot.innerHTML = bars(B.map((x, i) => ({ label: `Bid of member ${i + 1}`, off: 0, w: 100 * Math.abs(x) / w, color: x === b ? C1 : MUTED, text: `demands ${n0(Math.abs(x))}` })));
      f.out.innerHTML = `<span>Winner receives <b>${n0(Math.abs(b))} million</b> for taking over</span><span>Costs above fair value: <b>${n1(Math.abs(b) - Math.abs(v.value))} million</b></span>`;
      explain(f.calc, [['Order of steps: move customer positions to other members (porting), hedge the largest risks at once, then auction by currency or product. Whoever bids badly has their own default fund share used first (juniorisation): thus the clearing house gives an incentive for serious bids.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/ccp', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · New reading',
    title: 'Central Clearing',
    lead: 'A clearing house steps into every trade: buyer to every seller, seller to every buyer. Nobody has to know their partner any more. But risk has not vanished. It has become margin that must be paid at once, a common fund that everybody is liable for, and a single institution that must never fail.',
    tex: T`IM\approx \htmlClass{c-beta}{z_\alpha}\,\sigma_{\text{day}}\sqrt{\htmlClass{c-prem}{MPoR}}`,
    legend: [['c-beta', 'confidence, usually 99% or more'], ['c-prem', 'days until the portfolio is closed out']],
    story: [
      ['cc-nov', '<circle cx="60" cy="32" r="13" fill="var(--hero-accent)"/><g fill="currentColor"><circle cx="16" cy="12" r="7"/><circle cx="16" cy="52" r="7"/><circle cx="104" cy="12" r="7"/><circle cx="104" cy="52" r="7"/></g><path d="M22 16 L48 27 M22 48 L48 37 M98 16 L72 27 M98 48 L72 37" stroke="currentColor" stroke-width="4"/>', 'Novation', 'One trade becomes two'],
      ['cc-wat', '<path d="M10 10 H34 V22 H58 V34 H82 V46 H110" fill="none" stroke="currentColor" stroke-width="5"/><path d="M34 26 V44 M58 38 V50 M82 50 V58" stroke="var(--hero-accent)" stroke-width="6"/>', 'Default waterfall', 'Who pays, in what order?'],
      ['cc-auc', '<path d="M36 40 L72 14 L82 28 L46 54 Z" fill="currentColor"/><path d="M58 36 L104 56" stroke="var(--hero-accent)" stroke-width="7"/>', 'Auctions', 'Closing out quickly'],
      ['cc-ris', '<rect x="46" y="12" width="28" height="42" fill="var(--hero-accent)"/><path d="M8 54 H112 M12 54 V44 H24 V54 M94 54 V44 H106 V54" stroke="currentColor" stroke-width="5" fill="none"/>', 'Risks', 'Too important to fail'],
    ],
    secs: [
      ['cc-theory', '0. Theory', 'The partner of all', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>CCP</b><p>Central counterparty, clearing house.</p></div>
<div><b>Novation</b><p>The original contract is replaced by two with the CCP.</p></div>
<div><b>Clearing member</b><p>Trades directly with the CCP; others are customers of a member.</p></div>
<div><b>Multilateral netting</b><p>Offsetting across all partners.</p></div>
<div><b>Compression</b><p>Deleting contracts that offset each other.</p></div>
<div><b>Default fund</b><p>Common money for losses beyond margin.</p></div>
<div><b>Skin in the game</b><p>Capital of the CCP that is liable before the survivors.</p></div>
<div><b>Cover 2</b><p>Fund suffices for the simultaneous failure of the two largest members.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Coffee traders in Le Havre founded the first modern clearing house in 1882. There have been failures too: Paris 1974 (sugar), Kuala Lumpur 1983 (palm oil), Hong Kong 1987 (share index futures). LCH, on the other hand, wound up Lehman’s swaps with a notional of 9 trillion dollars in 2008 using only about a third of its margin. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a balanced book until someone fails</h3>
<p>For each long position there is a short one. As long as everybody pays, the CCP does not care about prices. If a member fails, half of its trades are suddenly missing: now it has market risk, and it must close it as quickly as possible.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Products are liquid and easy to value.</b> Otherwise margin cannot be calculated nor a portfolio auctioned.</p>
<p><b>2. Members’ defaults are independent.</b> In a system-wide crisis several fail together.</p>
<p><b>3. Survivors stay.</b> They could leave when assessments loom.</p>
</div>`],
      ['cc-nov', '1. Novation', 'One trade becomes two', T`
<deal dealNov>
<viz vizNov>
<h3>What can be cleared?</h3>
<p>Standardised, liquid, simply valued products with sufficient volume and without strong wrong-way risk: interest rate swaps, index CDS, some currency forwards. Not: individual exotic options.</p>
<viz vizDuf>`],
      ['cc-wat', '2. Default waterfall', 'Who pays, in what order?', T`
<viz vizWat>
<table class="t"><thead><tr><th>Level</th><th>Incentive</th></tr></thead><tbody>
<tr><td>Money of the defaulter first</td><td>members keep their risk low</td></tr>
<tr><td>CCP’s capital before the survivors</td><td>CCP does not set margin too low to win business</td></tr>
<tr><td>Fund of the survivors</td><td>they watch each other and bid seriously</td></tr>
<tr><td>Assessments with a cap</td><td>limited liability, otherwise nobody would join</td></tr>
<tr><td>Cutting gains (VMGH), tearing up contracts, forced allocation</td><td>last resort before resolution</td></tr>
</tbody></table>
<viz vizMar>
<h3>Margin or default fund?</h3>
<p>High margin: the risk-taker pays, but it is expensive. Large fund: cheaper as shared, but it weakens discipline (moral hazard).</p>`],
      ['cc-auc', '3. Auctions', 'Closing out quickly', T`
<viz vizAuc>`],
      ['cc-ris', '4. Risks', 'Too important to fail', T`
<table class="t"><thead><tr><th>Advantages</th><th>Disadvantages</th></tr></thead><tbody>
<tr><td>multilateral netting</td><td>netting sets are split</td></tr>
<tr><td>transparency, uniform margin</td><td>procyclical margin</td></tr>
<tr><td>loss sharing</td><td>moral hazard: nobody examines the partner</td></tr>
<tr><td>orderly close-out</td><td>adverse selection: badly priced risks come to the CCP</td></tr>
<tr><td>easier exit from trades</td><td>concentration on one institution</td></tr>
</tbody></table>
<p>Other risks of a CCP: wrong models, operational failures, investment of collateral, legal, liquidity (it must pay on time even if a member does not).</p>
<p>Clearing turns counterparty risk into liquidity and systemic risk. Basics: <a href="#/frm1fmp/clearing">Central clearing (Part I)</a>, <a href="#/frm2cr/margin">Margin</a>.</p>`],
      ['cc-prac', 'In practice', 'A clearing house winds up a member', T`
<ol class="steps">
<li><b>Declare default</b><span class="who">CCP, risk committee</span><p>Margin call of 60 million unpaid by 10 o’clock.</p></li>
<li><b>Call the default group</b><span class="who">traders seconded by members</span><p>On site within two hours.</p></li>
<li><b>Move customers</b><span class="who">CCP operations</span><p>41 of 44 accounts ported to two members.</p></li>
<li><b>Hedge</b><span class="who">default group</span><p>90% of rate risk within a day.</p></li>
<li><b>Divide</b><span class="who">default group</span><p>Four portfolios by currency.</p></li>
<li><b>Auction</b><span class="who">CCP</span><p>Obligation to bid for all members.</p></li>
<li><b>Settle</b><span class="who">CCP</span><p>Loss 71 million, margin 90: 19 returned to the estate.</p></li>
<li><b>Learn</b><span class="who">risk committee</span><p>Higher surcharges for concentrated positions.</p></li>
</ol>`],
    ],
    deals: { dealNov: { w: 740, h: 270, aria: 'Bilateral trades and trades through a clearing house', nodes: { A: { x: 110, y: 65, label: 'Bank A', sub: 'pays 25', kind: 'bank', w: 130 }, B: { x: 630, y: 65, label: 'Bank B', sub: 'receives 15', kind: 'bank', w: 130 }, C: { x: 630, y: 210, label: 'Bank C', sub: 'receives 10', kind: 'bank', w: 130 }, X: { x: 370, y: 135, label: 'Clearing house', sub: 'balance zero', kind: 'me', w: 160 } }, edges: [{ from: 'A', to: 'X', label: '25', color: 'c2' }, { from: 'X', to: 'B', label: '15', color: 'c1' }, { from: 'X', to: 'C', label: '10', color: 'c1' }], caption: 'Before novation 60, 45 and 35 million went round in a circle; now only 25 million is moved.' } },
    viz: { vizNov, vizDuf, vizWat, vizMar, vizAuc },
    qa: [
      ['Describe novation and explain why a CCP has no market risk in normal times.', 'On acceptance of a trade the contract between two parties is replaced by two contracts, each with the CCP. Each position thus has an exact opposite. Gains and losses cancel out while all members perform. Only on a member’s default does the CCP have an unbalanced book, which it has to close.', ['two contracts', 'matched book', 'only on default']],
      ['Name the order in the default waterfall and its rationale.', 'Defaulter’s initial margin, defaulter’s default fund share, own capital of the CCP, default fund of survivors, additional capped assessments, and finally recovery tools such as reducing gains or terminating contracts. The order gives incentives: the originator pays first, the CCP is interested in adequate margin, and survivors monitor and bid seriously. The survivors’ initial margin remains untouched.', ['defaulter pays', 'skin in the game', 'survivors', 'recovery tools']],
      ['When does central clearing increase rather than reduce exposure?', 'When a product class is taken out of bilateral netting with other classes and the benefit of multilateral netting in this class is smaller. This is the case with few dealers and many product classes, or if a class is divided among several CCPs. In the simple model of Duffie and Zhu clearing one of three classes pays off only from eleven dealers.', ['split netting sets', 'N against K', 'several CCPs']],
      ['Explain the procyclicality of margin and possible remedies.', 'Initial margin is proportional to volatility. In a crisis volatility jumps, so margin rises within days when cash is scarce; members sell assets and increase volatility further. Remedies are floors, buffers built up in calm times, inclusion of a stress period and gradual adjustment. The price is higher margin in normal times.', ['volatility', 'fire sales', 'floor, buffer, stress period']],
      ['Does a CCP eliminate risk?', 'No. It transforms bilateral credit risk into liquidity risk, because margin is due immediately, and into systemic risk, because much depends on a single institution. Besides, moral hazard and adverse selection arise. On balance advantages predominate for standardised liquid products; for illiquid ones clearing would be dangerous.', ['transformation', 'liquidity', 'systemic', 'only liquid products']],
    ],
    probs: [
      ['Netting (2 points)', 'A owes B 60, B owes C 45, C owes A 35 million. Payments with a CCP and reduction?', [
        ['Balances', T`$$A: -25,\quad B: +15,\quad C: +10$$`],
        ['Reduction', T`$$1 - 25/140 = 82\%$$`]]],
      ['Initial margin (3 points)', 'Daily standard deviation 9 million, 99%, five days. Margin? If volatility doubles? With ten days?', [
        ['Margin', T`$$2.326\cdot 9\cdot\sqrt 5 = 46.8$$`],
        ['Crisis', T`$$93.6:\ \text{46.8 more within days}$$`],
        ['Ten days', T`$$66.2$$`]]],
      ['Waterfall (3 points)', 'Loss 300, defaulter’s margin 78, fund share 25, CCP capital 12, survivors’ fund 150 million. What do the survivors pay?', [
        ['Before them', T`$$78 + 25 + 12 = 115$$`],
        ['Survivors', T`$$185:\ 150\ \text{from the fund},\ 35\ \text{assessment}$$`]]],
      ['Netting efficiency (3 points)', 'Three product classes; compare bilateral and clearing one class with 8 and 12 dealers.', [
        ['8', T`$$7\sqrt 3 = 12.12;\quad 7\sqrt 2 + \sqrt 7 = 12.55$$`],
        ['12', T`$$11\sqrt 3 = 19.05;\quad 11\sqrt 2 + \sqrt{11} = 18.87$$`],
        ['Conclusion', 'Clearing helps with 12 dealers, not with 8.']]],
      ['Default fund (2 points)', 'Stress losses above margin: 210, 160, 90, 40 million for the four largest members. Size of the fund under Cover 2? Share of a member with 6% of the risk?', [
        ['Fund', T`$$370$$`],
        ['Share', T`$$22.2\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Clearing house Nordclear has 15 members and wants to win market share: it lowers initial margin from 99.5 to 97% confidence and wants to clear illiquid options too. Own capital in the waterfall 5 million, default fund 200 million. Member Tarn fails: loss 160, margin 95, fund share 12 million. At the same time volatility doubles.</p>',
    mcq: [
      ['Case: the surviving members’ fund has to contribute:', ['48 million', '53 million', '65 million', '160 million'], 0, '160 − 95 − 12 − 5.'],
      ['Case: the margin cut to win customers illustrates:', ['why the CCP’s own capital in the waterfall should be significant', 'procyclicality', 'multilateral netting', 'compression'], 0, 'With only 5 million at stake the CCP bears hardly any consequences.'],
      ['Case: clearing illiquid options is risky since:', ['they can be neither valued daily nor auctioned quickly', 'they have no volatility', 'they need no margin', 'there are too many buyers'], 0, 'The margin period would have to be much longer.'],
      ['Case: doubled volatility means for all members:', ['about twice the initial margin at short notice', 'half the margin', 'unchanged margin', 'refunds from the fund'], 0, 'Margin is proportional to volatility: a liquidity burden in the middle of the crisis.'],
      ['Through novation:', ['one contract becomes two with the CCP', 'the contract is cancelled', 'margin is abolished', 'the notional is halved'], 0, 'The original parties no longer have claims on each other.'],
      ['Which money is NOT used to cover another member’s default?', ['Initial margin of the survivors', 'Default fund of the survivors', 'Capital of the CCP', 'Initial margin of the defaulter'], 0, 'It only secures the respective member’s own obligations.'],
      ['Cover 2 means that:', ['the fund covers the default of the two largest members under stress', 'two CCPs are liable', 'margin is doubled', 'two days suffice for closing out'], 0, 'It is the usual minimum standard for large CCPs.'],
      ['Multilateral netting compared with bilateral netting:', ['offsets positions across all partners', 'only applies to one partner', 'requires no CCP', 'deletes all contracts'], 0, 'The deletion of contracts is called compression.'],
      ['Dividing a product among several CCPs:', ['reduces netting benefits', 'increases them', 'has no influence', 'removes margin'], 0, 'Opposite positions at different CCPs do not cancel.'],
      ['Members that bid poorly in the default auction:', ['may have their fund share used first', 'are rewarded', 'leave the CCP', 'receive the portfolio'], 0, 'This juniorisation provides an incentive for realistic bids.'],
      ['Variation margin gains haircutting means:', ['winners receive only part of their gains so that the CCP can cover losses', 'haircut on collateral', 'cutting initial margin', 'losers pay less'], 0, 'It is a recovery tool when all prefunded resources are exhausted.'],
      ['The most accurate statement on central clearing:', ['it transforms counterparty risk into liquidity and systemic risk', 'it abolishes risk', 'it is always better than bilateral netting', 'it makes margin superfluous'], 0, 'The advantages have a price that has to be managed.'],
    ],
    sum: {
      formulas: [['initial margin', T`$z_\alpha\sigma\sqrt{MPoR}$`, ''], ['bilateral', T`$(N-1)\sqrt K$`, 'relative exposure'], ['with CCP', T`$(N-1)\sqrt{K-1}+\sqrt{N-1}$`, ''], ['CCP better', T`$K\lt\tfrac{N^2}{4(N-1)}$`, '']],
      mistakes: [['CCP eliminates risk.', 'Transforms it.'], ['Survivors’ margin is used.', 'Only their fund share.'], ['Clearing always nets better.', 'Few dealers, many classes.'], ['Netting = compression.', 'Contracts remain or are deleted.']],
      terms: [['porting', 'moving customer positions to another member'], ['VMGH', 'variation margin gains haircutting'], ['tear-up', 'forced termination of contracts'], ['assessment', 'additional payment by survivors'], ['interoperability', 'link between CCPs']],
      goals: [['Novation, netting', '<a href="#cc-nov">Part 1</a>, T1, T3, P1, P4'], ['Margin, waterfall', '<a href="#cc-wat">Part 2</a>, T2, T4, P2, P3, P5'], ['Default management', '<a href="#cc-auc">Part 3</a>'], ['Advantages, risks', '<a href="#cc-ris">Part 4</a>, T5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2cr/derivatives2">Derivatives and Counterparty Risk</a>. Next: <a href="#/frm2or/intro">Introduction to Operational Risk and Resilience</a>.',
    },
    defs: { IM: ['Initial margin', ''], z: ['Normal quantile', ''], sig: ['Daily volatility', ''], M: ['Margin period of risk', 'In days.'], N: ['Number of dealers', ''], K: ['Number of product classes', ''] },
    symbols: [['IM', 'IM'], [T`z_\alpha`, 'z'], ['MPoR', 'M'], ['N', 'N'], ['K', 'K']],
    terms: [['moral hazard', 'Carelessness because others bear the consequences.'], ['adverse selection', 'The better informed bring the worse risks.'], ['Margin call', 'Demand for additional collateral.']],
  });
})();
