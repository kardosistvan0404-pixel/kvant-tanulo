/* FRM Part I · Financial Markets and Products · Exchanges and OTC Markets
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizNet(root) {
    const f = frame(root, 'Netting between two parties', 'Values of four contracts between A and B from A’s point of view (million). B becomes insolvent.');
    const V = [20, -14, 9, -6].map((v, i) => slider(f.ctr, { label: `Contract ${i + 1}`, min: -30, max: 30, step: 1, value: v, format: s0 }, upd));
    const c = slider(f.ctr, { label: 'Collateral held by A', min: 0, max: 30, step: 1, value: 0, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Recovery rate in the insolvency', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const v = V.map(s => s.value), g = v.reduce((u, x) => u + Math.max(0, x), 0), n = Math.max(0, v.reduce((u, x) => u + x, 0)), a = Math.max(0, n - c.value), m = Math.max(g, 1);
      f.plot.innerHTML = bars([{ label: 'Claims without netting', w: 100 * g / m, color: C2, text: n0(g) }, { label: 'With netting', w: 100 * n / m, color: C1, text: n0(n) }, { label: 'After collateral', w: 100 * a / m, color: C4, text: n0(a) }]);
      f.out.innerHTML = `<span>Loss without netting: <b>${n1(g * (1 - r.value))}</b></span><span>With netting: <b>${n1(n * (1 - r.value))}</b></span><span>With collateral: <b>${n1(a * (1 - r.value))}</b></span>`;
      explain(f.calc, [
        ['Without netting only the positive values count; the negative ones must be paid in full to the insolvency administrator:', T`${v.map(x => F(Math.max(0, x), 0)).join(' + ')} = ${F(g, 0)}`],
        ['With netting:', T`\max(${v.map(x => FP(x, 0)).join(' + ')},\,0) = ${F(n, 0)}`],
        ['The law must recognise netting: this is why almost all OTC trades take place under the ISDA master agreement.', null],
      ]);
    }
    upd();
  }

  function vizMargin(root) {
    const f = frame(root, 'Margin account of a futures contract', 'Long 2 contracts of 100 ounces of gold at 2,000. Ten trading days.');
    const i = slider(f.ctr, { label: 'Initial margin per contract', min: 4000, max: 16000, step: 500, value: 8000, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Maintenance margin (share)', min: 0.5, max: 1, step: 0.05, value: 0.75, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Daily volatility of the gold price', min: 0.002, max: 0.03, step: 0.001, value: 0.011, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Price path', min: 1, max: 12, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const R = rng(d.value * 37), IM = 2 * i.value, MM = IM * m.value; let P0 = 2000, bal = IM, tot = 0, calls = 0; const rows = [['0', n0(P0), '', n0(bal), '']], L = [[0, bal]]; for (let t = 1; t <= 10; t++) { const q = P0 * (1 + s.value * normal(R)), g = 200 * (Math.round(q) - Math.round(P0)); P0 = q; bal += g; tot += g; let c = 0; L.push([t, bal]); if (bal < MM) { c = IM - bal; bal = IM; calls++; } if (t < 7) rows.push([String(t), n0(P0), s0(g), n0(bal - c), c ? n0(c) : '']); }
      const a = Math.min(...L.map(l => l[1]), 0), b = Math.max(...L.map(l => l[1]), IM);
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>'; draw(f.plot.querySelector('.a'), { height: 190, x: { domain: [0, 10], label: 'Day', format: n0 }, y: { domain: [a - 1000, b + 2000], label: 'Account before top-up', format: n0 }, legend: [{ label: 'initial', color: C4 }, { label: 'maintenance', color: C2 }], series: [{ type: 'line', data: L, color: C1, width: 3 }, { type: 'points', data: L, color: C1, r: 4 }, { type: 'hline', value: IM, color: C4 }, { type: 'hline', value: MM, color: C2 }] });
      f.plot.querySelector('.b').innerHTML = table(['Day', 'Price', 'Gain', 'Balance', 'Margin call'], rows, rows.map((r, j) => (r[4] ? j : -1)).filter(j => j >= 0));
      f.out.innerHTML = `<span>Total gain: <b>${s0(tot)}</b></span><span>Margin calls: <b>${calls}</b></span>`;
      explain(f.calc, [
        ['Daily gain:', T`2\cdot 100\cdot(P_t - P_{t-1})`],
        ['Limits:', T`2\cdot ${n0(i.value).replace(',', '{,}')} = ${F(IM, 0)},\quad ${P(m.value, 0)}\ \text{of it} = ${F(MM, 0)}`],
        ['If the balance falls below the maintenance margin, it must be topped up to the initial margin (not only to the maintenance margin) by the next day, otherwise the position is closed.', null],
      ]);
    }
    upd();
  }

  function vizStock(root) {
    const f = frame(root, 'Buying shares on margin', '1,000 shares at 60, partly with money borrowed from the broker.');
    const i = slider(f.ctr, { label: 'Initial margin', min: 0.3, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Maintenance margin', min: 0.1, max: 0.4, step: 0.05, value: 0.25, format: p0 }, upd);
    const S = slider(f.ctr, { label: 'Share price now', min: 20, max: 100, step: 1, value: 42, format: n0 }, upd);
    function upd() {
      const L = 60000 * (1 - i.value), e = x => (1000 * x - L) / (1000 * x), X = linspace(20, 100, 80), call = L / 1000 / (1 - m.value), q = e(S.value), pc = q < m.value ? L - (1 - m.value) * 1000 * S.value : 0;
      draw(f.plot, { height: 200, x: { domain: [20, 100], label: 'Share price', format: n0 }, y: { domain: [-1, 1], label: 'Own share of the value', format: p0 }, legend: [{ label: 'maintenance', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, Math.max(-1, e(x))]), color: C1, width: 3 }, { type: 'hline', value: m.value, color: C2 }, { type: 'points', data: [[S.value, Math.max(-1, q)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Own share: <b>${p1(q)}</b></span><span>Margin call below a price of <b>${n2(call)}</b></span><span>${pc ? `To be paid in: <b>${n0(pc)}</b>` : 'No margin call'}</span>`;
      explain(f.calc, [
        ['Loan:', T`60{,}000\cdot(1 - ${F(i.value, 2)}) = ${F(L, 0)}`],
        ['Own share:', T`\frac{${F(1000 * S.value, 0)} - ${F(L, 0)}}{${F(1000 * S.value, 0)}} = ${P(q, 1)}`],
        ['Critical price:', T`\frac{\text{loan per share}}{1 - \text{maintenance}} = \frac{${F(L / 1000, 1)}}{${F(1 - m.value, 2)}} = ${F(call, 2)}`],
        ['Here interest is neglected. Unlike with futures, the balance is brought back only to the maintenance margin.', null],
      ]);
    }
    upd();
  }

  function vizShort(root) {
    const f = frame(root, 'Short sale: margin above 100%', '500 shares sold short at 40.');
    const i = slider(f.ctr, { label: 'Initial margin (incl. proceeds)', min: 1, max: 2, step: 0.05, value: 1.5, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Maintenance margin', min: 1, max: 1.5, step: 0.05, value: 1.25, format: p0 }, upd);
    const S = slider(f.ctr, { label: 'Price now', min: 20, max: 80, step: 1, value: 50, format: n0 }, upd);
    function upd() {
      const A = 20000 * i.value, nd = 500 * S.value * m.value, g = 500 * (40 - S.value);
      f.plot.innerHTML = bars([{ label: 'On the account (incl. proceeds 20,000)', w: A / 600, color: C1, text: n0(A) }, { label: 'Required now', w: Math.min(100, nd / 600), color: nd > A ? C2 : C4, text: n0(nd) }, { label: 'Buying back costs', w: Math.min(100, 500 * S.value / 600), color: MUTED, text: n0(500 * S.value) }]);
      f.out.innerHTML = `<span>Gain or loss: <b>${s0(g)}</b></span><span>${nd > A ? `Margin call: <b>${n0(nd - A)}</b>` : 'No margin call'}</span><span>Margin call from a price of <b>${n2(A / 500 / m.value)}</b></span>`;
      explain(f.calc, [
        ['Deposited:', T`${P(i.value, 0)}\cdot 20{,}000 = ${F(A, 0)}`],
        ['Required:', T`${P(m.value, 0)}\cdot 500\cdot ${F(S.value, 0)} = ${F(nd, 0)}`],
        ['The loss of a short seller is unlimited; that is why more than 100% has to be deposited.', null],
      ]);
    }
    upd();
  }

  function vizCsa(root) {
    const f = frame(root, 'Collateral under a CSA', 'Bilateral agreement with threshold and minimum transfer amount.');
    const v = slider(f.ctr, { label: 'Value of the contracts for A (million)', min: 0, max: 60, step: 0.5, value: 28, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Threshold', min: 0, max: 30, step: 1, value: 10, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Minimum transfer amount', min: 0, max: 5, step: 0.5, value: 1, format: n1 }, upd);
    const h = slider(f.ctr, { label: 'Already held', min: 0, max: 60, step: 0.5, value: 12, format: n1 }, upd);
    function upd() {
      const nd = Math.max(0, v.value - t.value), d = nd - h.value, x = Math.abs(d) >= m.value ? d : 0;
      f.plot.innerHTML = bars([{ label: 'Value for A', w: v.value / 0.6, color: C1, text: n1(v.value) }, { label: 'Collateral due', w: nd / 0.6, color: C4, text: n1(nd) }, { label: 'Held after transfer', w: (h.value + x) / 0.6, color: C1, text: n1(h.value + x) }, { label: 'Uncovered claim', w: Math.max(0, v.value - h.value - x) / 0.6, color: C2, text: n1(Math.max(0, v.value - h.value - x)) }]);
      f.out.innerHTML = `<span><b>${x > 0 ? `B transfers ${n1(x)}` : x < 0 ? `A returns ${n1(-x)}` : 'No transfer today'}</b></span>`;
      explain(f.calc, [
        ['Due:', T`\max(${F(v.value, 1)} - ${F(t.value, 0)},\,0) = ${F(nd, 1)}`],
        ['Difference from the amount held:', T`${F(nd, 1)} - ${F(h.value, 1)} = ${F(d, 1)}`],
        ['Since 2016 large market participants have to exchange variation margin without threshold and initial margin (ten days, 99%), held by a third party.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1fmp/otc', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 5',
    title: 'Exchanges and OTC Markets',
    lead: 'A derivative is a promise. On an exchange a clearing house stands behind it; over the counter only the partner. This chapter shows the tools with which markets protect themselves from broken promises: netting, margins, collateral, and structures outside the balance sheet, some of which did not hold in 2008.',
    tex: T`\text{exposure} = \max\Big(\htmlClass{c-beta}{\sum V_i} - \htmlClass{c-prem}{C},\,0\Big)`,
    legend: [['c-beta', 'contracts netted'], ['c-prem', 'collateral held']],
    story: [
      ['oc-net', '<path d="M22 18 H98 M86 8 L100 18 L86 28 M98 46 H22 M34 36 L20 46 L34 56" stroke="currentColor" stroke-width="4" fill="none"/><path d="M50 32 H70" stroke="var(--hero-accent)" stroke-width="7"/>', 'Netting', 'Only the balance counts'],
      ['oc-mar', '<path d="M10 16 L26 22 L40 34 L54 48 V16 L70 24 L86 18 L104 26" fill="none" stroke="currentColor" stroke-width="5"/><path d="M8 44 H112" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="6 5"/>', 'Margin', 'Cash as a guarantee'],
      ['oc-spv', '<rect x="12" y="16" width="40" height="34" fill="none" stroke="currentColor" stroke-width="5"/><rect x="72" y="22" width="34" height="26" fill="none" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="7 5"/>', 'Special purpose vehicles', 'Separate legal bodies'],
      ['oc-sys', '<g fill="currentColor"><rect x="16" y="12" width="8" height="40"/><rect x="34" y="12" width="8" height="40" transform="rotate(14 38 32)"/><rect x="56" y="12" width="8" height="40" transform="rotate(30 60 32)"/></g><rect x="84" y="24" width="8" height="40" transform="rotate(58 88 44)" fill="var(--hero-accent)"/>', 'Systemic risk', 'Dominoes'],
    ],
    secs: [
      ['oc-theory', '0. Theory', 'Who guarantees the promise?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Counterparty risk</b><p>The partner fails before the contract is fulfilled.</p></div>
<div><b>Netting</b><p>Offsetting claims and liabilities.</p></div>
<div><b>Initial margin</b><p>Security at the beginning against future price moves.</p></div>
<div><b>Variation margin</b><p>Daily settlement of gains and losses.</p></div>
<div><b>Maintenance margin</b><p>Lower limit that triggers a call.</p></div>
<div><b>ISDA master agreement</b><p>Standard contract for OTC derivatives.</p></div>
<div><b>CSA</b><p>Annex that regulates collateral.</p></div>
<div><b>SPV</b><p>Special purpose vehicle: company for a single purpose.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the pits of Chicago grain traders met in “rings” in the 19th century in order to offset their mutual obligations. From this arose the clearing house, which has stood between all parties since 1925. The OTC market grew from the 1980s; its association ISDA provided a standard contract in 1987. When Lehman Brothers failed in 2008, it had about 900,000 derivatives contracts with some 8,000 counterparties. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three lines of defence</h3>
<ol>
<li><b>Reduce the claim:</b> netting.</li>
<li><b>Secure it:</b> margin and collateral.</li>
<li><b>Replace the partner:</b> a central counterparty; see <a href="#/frm1fmp/clearing">Central Clearing</a>.</li>
</ol>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Netting is enforceable.</b> Depends on the insolvency law of the country.</p>
<p><b>2. Prices move little between two margin calls.</b> A gap overnight may exceed the margin.</p>
<p><b>3. Collateral keeps its value.</b> Hence haircuts on securities.</p>
<p><b>4. Payment demands can be met.</b> Margins convert credit risk into liquidity risk.</p>
</div>`],
      ['oc-net', '1. Netting', 'Only the balance counts', T`
<viz vizNet>
<p>On the exchange netting is automatic: whoever buys five contracts and later sells three has two. In the OTC market the master agreement treats all contracts between two parties as a single one; this is called close-out netting.</p>`],
      ['oc-mar', '2. Margin', 'Cash as a guarantee', T`
<viz vizMargin>
<table class="t"><thead><tr><th></th><th>Options on exchanges</th></tr></thead><tbody>
<tr><td>Buyer</td><td>pays the premium immediately, no margin</td></tr>
<tr><td>Seller</td><td>margin, which rises with the possible loss; with a covered call (share held) none</td></tr>
</tbody></table>
<viz vizStock>
<viz vizShort>
<h3>Collateral in the OTC market</h3>
<viz vizCsa>`],
      ['oc-spv', '3. Special purpose vehicles', 'Separate legal bodies', T`
<deal dspv>
<p>Four structures were used in order to make OTC credit exposure safer. They are instructive because each failed somewhere:</p>
<table class="t"><thead><tr><th>Structure</th><th>Idea</th><th>Weakness</th></tr></thead><tbody>
<tr><td>SPV</td><td>assets outside the balance sheet of the sponsor; survive its insolvency</td><td>courts may see it differently</td></tr>
<tr><td>Derivatives product company (DPC)</td><td>separately capitalised subsidiary of a bank with AAA rating as counterparty</td><td>in 2008 the markets did not believe in its independence</td></tr>
<tr><td>Monoline insurers</td><td>insurance companies that guarantee bonds and later sold CDS</td><td>no collateral as long as AAA; collapse after downgrades</td></tr>
<tr><td>Credit derivatives product company</td><td>specialised seller of credit protection</td><td>same direction, great leverage</td></tr>
</tbody></table>`],
      ['oc-sys', '4. Systemic risk', 'Dominoes', T`
<p>If a large dealer fails, its partners lose claims, sell in haste and depress prices, which burdens the next one. In 2008 AIG had to be rescued: it had sold credit protection and suddenly had to provide collateral. The G20 decided in 2009:</p>
<ul>
<li>standardised OTC contracts must be centrally cleared,</li>
<li>and where possible traded on electronic platforms,</li>
<li>all transactions are reported to trade repositories,</li>
<li>contracts not cleared centrally need margins and more capital.</li>
</ul>
<table class="t"><thead><tr><th>Mitigation in the OTC market</th><th>Effect</th></tr></thead><tbody>
<tr><td>Limits per counterparty</td><td>spread</td></tr>
<tr><td>Netting, collateral</td><td>smaller and secured claims</td></tr>
<tr><td>Compression</td><td>offsetting contracts are cancelled</td></tr>
<tr><td>Break clauses, resetting</td><td>shorten the period of risk</td></tr>
</tbody></table>`],
      ['oc-prac', 'In practice', 'A new OTC counterparty', T`
<ol class="steps">
<li><b>Check creditworthiness</b><span class="who">credit risk</span><p>Rating, accounts, legal form, country.</p></li>
<li><b>Netting opinion</b><span class="who">legal</span><p>Does a legal opinion for this country exist?</p></li>
<li><b>Master agreement</b><span class="who">legal</span><p>Events of default, termination, governing law.</p></li>
<li><b>CSA</b><span class="who">legal, collateral team</span><p>Threshold, minimum amount, permitted securities, haircuts.</p></li>
<li><b>Set the limit</b><span class="who">credit risk</span><p>For the potential claim, not today’s.</p></li>
<li><b>Trade</b><span class="who">front office</span><p>Price includes the costs of credit risk and funding.</p></li>
<li><b>Daily call</b><span class="who">collateral team</span><p>Value, request, check receipt; dispute differences immediately.</p></li>
<li><b>Emergency plan</b><span class="who">risk</span><p>Who sends the termination notice, and how do we replace the hedges?</p></li>
</ol>`],
    ],
    deals: {
      dspv: { w: 740, h: 170, aria: 'Special purpose vehicle', nodes: { B: { x: 95, y: 70, label: 'Bank (sponsor)', sub: 'sells loans', kind: 'me', w: 135 }, S: { x: 370, y: 70, label: 'SPV', sub: 'owns the loans', kind: 'bank', w: 130 }, I: { x: 645, y: 70, label: 'Investors', sub: 'own the notes', kind: 'mkt', w: 130 } }, edges: [{ from: 'B', to: 'S', label: 'loans', color: 'c1', lane: 1 }, { from: 'S', to: 'B', label: 'money', color: 'c2', lane: 1 }, { from: 'S', to: 'I', label: 'interest', color: 'c1', lane: 1 }, { from: 'I', to: 'S', label: 'money', color: 'c2', lane: 1 }], caption: 'If the bank fails, its creditors have no access to the assets of the vehicle: “bankruptcy-remote”.' },
    },
    viz: { vizNet, vizMargin, vizStock, vizShort, vizCsa },
    qa: [
      ['How does netting work and why is it so valuable?', 'All contracts between two parties are combined into one net claim. Without netting, in the insolvency of the partner one would have to pay negative values in full and would receive only a quota of positive ones. With netting the claim is the maximum of the sum and zero. It requires a contract such as the ISDA master agreement and legal recognition in the country concerned.', ['one net claim', 'no cherry-picking', 'legal basis']],
      ['Describe the margin system of futures.', 'Upon conclusion each party deposits an initial margin, which covers a probable price move over a day or two. Gains and losses are settled daily (variation margin). If the balance falls below the maintenance margin, the account must be topped up to the initial level at once; otherwise the position is closed out. Members make payments to the clearing house, customers to their members.', ['initial margin', 'daily settlement', 'top up to the initial level']],
      ['How does margin work with shares bought on credit and with short sales?', 'On purchase the investor pays a share, usually at least 50%, and borrows the rest from the broker. If the own share falls below the maintenance margin, typically 25%, additional money is due up to that level. In a short sale the proceeds remain with the broker and additional security is demanded, for example 150% in total, because losses are unlimited.', ['50%, 25%', 'top-up to maintenance level', 'short sale over 100%']],
      ['Which methods reduce counterparty risk in the OTC market?', 'Netting under a master agreement; collateral under a CSA with daily valuation, thresholds and haircuts; limits and diversification; compression of offsetting trades; termination clauses; central clearing of standardised contracts. Since the crisis, exchanges of initial and variation margin have been mandatory for contracts between large parties not cleared centrally.', ['netting, CSA', 'limits, compression', 'central clearing, rules']],
      ['What were DPCs and monolines, and why did they fail?', 'Derivatives product companies were separately capitalised subsidiaries of banks, which were to have a better rating than the parent. Monolines were insurers that guaranteed bonds and structured products with an AAA rating and provided no collateral. Both rested on ratings instead of security; when the ratings fell in 2008, credibility, business and protection disappeared simultaneously.', ['subsidiary with AAA', 'guarantee without collateral', 'trust in ratings']],
    ],
    probs: [
      ['Netting (3 points)', 'Contract values for A: +20, −14, +9, −6. Recovery 40%. Loss if B fails, without and with netting? With 5 of collateral?', [
        ['Without', T`$$29\cdot 0.6 = 17.4$$`],
        ['With', T`$$9\cdot 0.6 = 5.4$$`],
        ['Collateral', T`$$4\cdot 0.6 = 2.4$$`]]],
      ['Futures margin (4 points)', 'Long 5 contracts of 5,000 bushels at 6.00. Initial margin 1,500 per contract, maintenance 1,100. Price 5.92, then 5.90. Balances, call? From what price does the first call occur?', [
        ['Day 1', T`$$7500 - 25{,}000\cdot 0.08 = 5500:\ \text{exactly the limit of 5,500, no call}$$`],
        ['Day 2', T`$$5500 - 500 = 5000 \lt 5500:\ \text{pay in } 2500$$`],
        ['Limit', T`$$6.00 - 2000/25{,}000 = 5.92$$`]]],
      ['Shares on margin (3 points)', '1,000 shares at 60, initial margin 50%, maintenance 25%. Price for a call? Amount due at 36?', [
        ['Price', T`$$30/0.75 = 40$$`],
        ['At 36', T`$$36{,}000 - 30{,}000 = 6{,}000;\quad 25\% = 9{,}000:\ \text{pay in } 3{,}000$$`]]],
      ['Short sale (2 points)', '500 shares short at 40; margin 150%, maintenance 125%. Call at 50?', [
        ['Available', T`$$30{,}000$$`],
        ['Required', T`$$1.25\cdot 25{,}000 = 31{,}250:\ \text{pay in } 1{,}250$$`]]],
      ['CSA (2 points)', 'Value for A 28 million, threshold 10, minimum transfer 1, already held 12. Transfer? And if the value falls to 21.5?', [
        ['At 28', T`$$18 - 12 = 6\ \text{from B}$$`],
        ['At 21.5', T`$$11.5 - 12 = -0.5:\ \text{below the minimum, none}$$`]]],
    ],
    mcq: [
      ['Values +12, −7, +3 with netting. The claim is:', ['8', '15', '22', '0'], 0, '12 − 7 + 3 = 8. Without netting, 15 would be owed by the failed partner while one would have to pay 7 in full.'],
      ['After a margin call in futures the account must be raised to:', ['the initial margin', 'the maintenance margin', 'zero', 'the notional'], 0, 'The maintenance margin is only the threshold. If it is breached, the account is filled right up again.'],
      ['Who posts margin for exchange-traded options?', ['the seller', 'the buyer', 'both', 'nobody'], 0, 'Only the seller can still owe something. The buyer has paid the premium and thus everything.'],
      ['Shares bought at 80 with 50% margin; maintenance 25%. A call occurs below:', ['53.33', '40.00', '60.00', '64.00'], 0, '40/0.75.'],
      ['The document governing collateral in OTC trades is:', ['the credit support annex', 'the prospectus', 'the indenture', 'the order book'], 0, 'It is an annex to the ISDA master agreement and determines thresholds, eligible collateral and haircuts.'],
      ['An SPV is characterised by:', ['legal separation from its sponsor', 'unlimited liability of the sponsor', 'a banking licence', 'its own exchange'], 0, 'If one fails, the other is not drawn in. This only works if the separation is genuine.'],
      ['Margin turns counterparty risk partly into:', ['liquidity risk', 'legal risk', 'currency risk', 'inflation risk'], 0, 'Whoever has to deliver cash every day is less threatened by the partner’s default but by a lack of money.'],
      ['Monolines failed in 2008 mainly because of:', ['guarantees for structured mortgage products', 'losses in fire insurance', 'too much collateral', 'currency trading'], 0, 'They had insured municipal bonds safely for decades and then guaranteed mortgage tranches with little capital.'],
      ['Which measure was part of the G20 agreement of 2009?', ['central clearing of standardised OTC derivatives', 'ban on all derivatives', 'abolition of netting', 'transfer of all contracts to central banks'], 0, 'The derivatives were not to disappear but become more transparent and safer.'],
      ['Variation margin serves to:', ['settle the current change in value', 'cover future losses after a default', 'pay the broker', 'replace the premium'], 0, 'It is exchanged after every change in value. Possible losses after a default are covered by initial margin.'],
      ['A short sale requires margin of more than 100% because:', ['the loss can exceed the proceeds', 'interest is negative', 'dividends are taxed', 'the lender is unknown'], 0, 'The proceeds remain in the account, and in addition a buffer is needed in case the share rises.'],
      ['Compression means:', ['cancelling offsetting contracts among market participants', 'lowering margins', 'merging two exchanges', 'shortening the trading day'], 0, 'Net positions remain, but the number and notional of contracts fall. This makes a default easier to manage.'],
    ],
    sum: {
      formulas: [['netting', T`$\max(\sum V_i, 0)$`, 'instead of Σ max(V_i, 0)'], ['critical price (margin purchase)', T`$\frac{\text{loan}}{1-m}$`, 'per share'], ['collateral due', T`$\max(V - \text{threshold}, 0)$`, 'above the minimum amount'], ['futures account', T`$\text{balance} + N(P_t - P_{t-1})$`, 'daily']],
      mistakes: [['Top up futures to the maintenance margin.', 'To the initial margin.'], ['Initial margin = down payment.', 'It is a security deposit.'], ['Collateral removes all risk.', 'Gap risk, disputes, liquidity remain.'], ['An SPV can never be reached.', 'Depends on contract and court.']],
      terms: [['close-out netting', 'offsetting at default'], ['haircut', 'deduction from collateral value'], ['threshold', 'claim that remains unsecured'], ['DPC', 'separately capitalised subsidiary'], ['trade repository', 'register of derivatives']],
      goals: [['Exchange against OTC, risk mitigation', 'Part 0, <a href="#oc-sys">Part 4</a>, T4'], ['Netting', '<a href="#oc-net">Part 1</a>, T1, P1'], ['Margining, shares on margin', '<a href="#oc-mar">Part 2</a>, T2, T3, P2, P3, P4'], ['Collateral in OTC markets', 'Part 2, P5'], ['SPV, DPC, monolines', '<a href="#oc-spv">Part 3</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/derivatives">Introduction to Derivatives</a>. Next: <a href="#/frm1fmp/clearing">Central Clearing</a>.',
    },
    defs: { V: ['Value of a contract', 'from the point of view of the party concerned'], C: ['Collateral held', ''], m: ['Maintenance margin', ''], N: ['Quantity (contracts · size)', ''], P: ['Futures price on day t', ''] },
    symbols: [['V_i', 'V'], ['C', 'C'], ['m', 'm'], ['N', 'N'], ['P_t', 'P']],
    terms: [['closed out', 'Ended by an opposite trade.'], ['covered call', 'Sold call whose underlying is owned.'], ['CDS', 'Credit default swap: insurance against a default.'], ['cherry-picking', 'An administrator demands profitable contracts and rejects the others.']],
  });
})();
