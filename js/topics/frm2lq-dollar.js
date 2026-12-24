/* FRM Part II · Liquidity and Treasury Risk · The US Dollar Shortage in Global Banking
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizFund(root) {
    const f = frame(root, 'European bank buys US assets', 'Three ways of financing 100 billion dollars.');
    let k = 1; const N = ['Convert euros', 'Borrow dollars', 'FX swap with euros']; N.forEach((x, i) => button(f, x, () => { k = i; upd(); }));
    const e = slider(f.ctr, { label: 'Change of the dollar against the euro', min: -0.3, max: 0.3, step: 0.01, value: -0.1, format: h0 }, upd);
    const r = slider(f.ctr, { label: 'Dollar funding due within three months', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const D = [[100 * e.value, 0], [0, 100 * r.value], [0, 100 * Math.max(r.value, 0.75)]];
      f.plot.innerHTML = table(['Way', 'Currency profit or loss', 'To be renewed within 3 months', 'Main risk'], N.map((x, i) => [x, s0(D[i][0]), n0(D[i][1]), ['exchange rate', 'renewal in dollars', 'renewal of the swap, counterparty'][i]]), [k]);
      f.out.innerHTML = `<span><b>${N[k]}</b>: ${['no dollar need, but full exchange rate risk', 'no exchange rate risk, but a dollar gap', 'both parts on the forward date: the balance sheet does not show the dollar need'][k]}</span>`;
      explain(f.calc, [['Banks avoid exchange rate risk and so choose the second or third way. Thus risk is exchanged for risk: dollars must be found again every few weeks, in a currency for which one’s own central bank has no printing press. Swaps assumed to be at least 75% short-term.', null]]);
    }
    upd();
  }

  function vizGapD(root) {
    const f = frame(root, 'Estimating the dollar funding gap', 'Billion dollars, simplified structure of European banks in mid-2007 (rounded, partly assumed).');
    const a = slider(f.ctr, { label: 'Net claims on non-banks (long-term)', min: 200, max: 3000, step: 50, value: 1100, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Borrowed from banks (net)', min: 0, max: 1500, step: 10, value: 400, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'From central banks (reserves)', min: 0, max: 800, step: 10, value: 380, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'From money market funds (contained in non-banks)', min: 0, max: 1500, step: 50, value: 1000, format: n0 }, upd);
    function upd() {
      const sw = Math.max(0, a.value - b.value - c.value), L = a.value, U = a.value + m.value, w = Math.max(U, b.value + c.value + sw + m.value);
      f.plot.innerHTML = bars([{ label: 'Banks', off: 0, w: 100 * b.value / w, color: C1, text: n0(b.value) }, { label: 'Central banks', off: 100 * b.value / w, w: 100 * c.value / w, color: C4, text: n0(c.value) }, { label: 'FX swaps (residual)', off: 100 * (b.value + c.value) / w, w: 100 * sw / w, color: C2, text: n0(sw) }, { label: 'Money market funds', off: 100 * L / w, w: 100 * m.value / w, color: MUTED, text: n0(m.value) }]);
      f.out.innerHTML = `<span>Lower bound of the gap: <b>${n0(L)}</b></span><span>With money market funds: <b>${n0(U)}</b></span>`;
      explain(f.calc, [['', T`${b.value} + ${c.value} + ${n0(sw)} = ${n0(b.value + c.value + sw)};\qquad ${L} + ${m.value} = ${U}`], ['Assumption: claims on non-banks are long-term, liabilities to banks and central banks short-term. If all liabilities to non-banks were short-term, it would be 6.5 trillion.', null]]);
    }
    upd();
  }

  function vizCons(root) {
    const f = frame(root, 'Why look at the consolidated balance sheet?', 'A bank with three offices. Millions of dollars: + long, − short.');
    const a = slider(f.ctr, { label: 'Home office', min: -200, max: 200, step: 10, value: 80, format: s0 }, upd);
    const b = slider(f.ctr, { label: 'London', min: -200, max: 200, step: 10, value: 60, format: s0 }, upd);
    const c = slider(f.ctr, { label: 'New York', min: -200, max: 200, step: 10, value: -90, format: s0 }, upd);
    function upd() {
      const s = a.value + b.value + c.value, m = Math.max(Math.abs(a.value), Math.abs(b.value), Math.abs(c.value), Math.abs(s), 10), B = [['Home', a.value], ['London', b.value], ['New York', c.value], ['Group', s]];
      f.plot.innerHTML = bars(B.map(x => ({ label: x[0], off: x[1] >= 0 ? 50 : 50 - 50 * Math.abs(x[1]) / m, w: 50 * Math.abs(x[1]) / m, color: x[0] === 'Group' ? C2 : C1, text: s0(x[1]) })));
      f.out.innerHTML = `<span>Group position in dollars: <b>${s0(s)}</b></span>`;
      explain(f.calc, [['', T`${FP(a.value, 0)} + ${FP(b.value, 0)} + ${FP(c.value, 0)} = ${F(s, 0)}`], ['Residence-based statistics (balance of payments) see the three offices as three countries. The US looked like the borrower of foreign savings; in fact European banks borrowed dollars in the US and lent them back: gross flows without a current account deficit.', null]]);
    }
    upd();
  }

  function vizTim(root) {
    const f = frame(root, 'Squeeze from both sides', 'Dollar assets become longer, funding shorter. Billion; own model of twelve months from August 2007.');
    const r = slider(f.ctr, { label: 'Funding lost a month', min: 0, max: 0.2, step: 0.01, value: 0.06, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Assets that can be sold a month', min: 0, max: 0.1, step: 0.005, value: 0.01, format: p1 }, upd);
    const v = slider(f.ctr, { label: 'Vehicles taken onto the balance sheet', min: 0, max: 400, step: 10, value: 150, format: n0 }, upd);
    function upd() {
      let A = 1100, F0 = 1100; const X = [[0, 0]]; for (let t = 1; t <= 12; t++) { if (t <= 6) A += v.value / 6; A *= 1 - s.value; F0 *= 1 - r.value; X.push([t, A - F0]); }
      draw(f.plot, { height: 180, x: { domain: [0, 12], label: 'Month', format: n0 }, y: { domain: [Math.min(0, ...X.map(x => x[1])) - 5, Math.max(100, ...X.map(x => x[1])) * 1.1], label: 'Dollars missing', format: n0 }, series: [{ type: 'line', data: X, color: C2, width: 3 }, { type: 'hline', value: 583, color: C1 }] });
      f.out.innerHTML = `<span>Missing after a year: <b>${n0(X[12][1])}</b></span><span>Line: peak of swap lines, 583 (December 2008)</span>`;
      explain(f.calc, [['After a year:', T`${F(A, 0)} - ${F(F0, 0)} = ${F(A - F0, 0)}`], ['Assets could hardly be sold without losses, and guarantees for vehicles even enlarged them.', null]]);
    }
    upd();
  }

  function vizLine(root) {
    const f = frame(root, 'How does a swap line work?', 'Fed and ECB: exchange today, return at the same rate.');
    const N = slider(f.ctr, { label: 'Dollars (billion)', min: 1, max: 200, step: 1, value: 50, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Exchange rate today (dollars per euro)', min: 0.9, max: 1.6, step: 0.01, value: 1.25, format: n2 }, upd);
    const x = slider(f.ctr, { label: 'Exchange rate at the end', min: 0.9, max: 1.6, step: 0.01, value: 1.4, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate (OIS + spread)', min: 0, max: 0.06, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      const E = N.value / e.value, I = N.value * r.value * 84 / 360;
      f.plot.innerHTML = table(['', 'Fed', 'ECB', 'Commercial bank'], [['Today', `gives ${n0(N.value)} USD, holds ${n1(E)} EUR`, `passes on ${n0(N.value)} USD against collateral`, `receives ${n0(N.value)} USD`], ['After 84 days', `receives ${n2(N.value + I)} USD, returns ${n1(E)} EUR`, `returns ${n2(N.value + I)} USD`, `pays ${n2(N.value + I)} USD`]], []);
      f.out.innerHTML = `<span>Interest <b>${n2(I)}</b> billion</span><span>Exchange rate at the end is irrelevant: ${n1(E)} EUR are returned, now worth ${n1(E * x.value)} USD</span>`;
      explain(f.calc, [['', T`${N.value} / ${F(e.value, 2)} = ${F(E, 1)}\ \text{EUR};\qquad ${N.value}\cdot ${P(r.value, 2)}\cdot\tfrac{84}{360} = ${F(I, 2)}`], ['The Fed bears no exchange rate risk and no credit risk of commercial banks: the foreign central bank does, which knows and supervises them.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2lq/dollar', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 16',
    title: 'The US Dollar Shortage in Global Banking',
    lead: 'In September 2008 a bank in Düsseldorf had enough euros but no dollars. Its own central bank could create any amount of euros, and that did not help at all. The crisis revealed something that had never appeared in any statistics: European banks had built up a second American banking system, financed with borrowed dollars from week to week.',
    tex: T`\text{gap} = \htmlClass{c-beta}{\text{long-term dollar assets}} - \htmlClass{c-prem}{\text{long-term dollar funding}}`,
    legend: [['c-beta', 'loans, mortgage bonds'], ['c-prem', 'retail deposits, bonds']],
    story: [
      ['us-gap', '<rect x="16" y="10" width="36" height="46" fill="currentColor"/><rect x="66" y="34" width="36" height="22" fill="none" stroke="currentColor" stroke-width="5"/><path d="M66 12 H102 V28 H66 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="6 4"/>', 'Funding gap', 'Dollar assets, short-term dollars'],
      ['us-ccy', '<circle cx="34" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="86" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M50 22 H70 M70 42 H50" stroke="currentColor" stroke-width="5"/>', 'Cross-currency', 'Dollars out of euros'],
      ['us-cri', '<path d="M10 32 H44 M32 20 L46 32 L32 44 M110 32 H76 M88 20 L74 32 L88 44" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 10 V54" stroke="var(--hero-accent)" stroke-width="7"/>', 'Crisis', 'Squeezed from both sides'],
      ['us-swl', '<path d="M22 44 C22 10 98 10 98 44" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><rect x="8" y="42" width="28" height="16" fill="currentColor"/><rect x="84" y="42" width="28" height="16" fill="currentColor"/>', 'Swap lines', 'Central banks help each other'],
    ],
    secs: [
      ['us-theory', '0. Theory', 'Banks without borders, central banks with', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Funding gap</b><p>Assets not financed for as long as they last, in one currency.</p></div>
<div><b>Foreign claims</b><p>Claims on customers outside the home country.</p></div>
<div><b>FX swap</b><p>Exchange of two currencies today and back later at an agreed rate.</p></div>
<div><b>Consolidated position</b><p>All offices of a bank worldwide taken together.</p></div>
<div><b>Lender of last resort</b><p>Central bank lending in an emergency, in its own currency.</p></div>
<div><b>Swap line</b><p>Agreement between central banks to exchange currencies.</p></div>
<div><b>Full allotment</b><p>Every bid at a fixed rate is satisfied.</p></div>
<div><b>Effective maturity</b><p>Time until an item can really be ended.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Two economists at the BIS, McGuire and von Peter, in 2009 put together data that had always been collected separately: by location and by nationality of the bank. Only then did the dollar gap become visible. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: exchange rate risk was exchanged for liquidity risk</h3>
<p>Supervisors asked about open currency positions. There were none: dollar assets were matched by dollar liabilities, on the balance sheet or by swap. What was not asked: for how long?</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The kind of counterparty indicates maturity.</b> Interbank = short, non-banks = long. An approximation because maturities are not published.</p>
<p><b>2. The missing part was covered by swaps.</b> Calculated as a residual.</p>
<p><b>3. The bank manages dollars globally.</b> Then office-by-office views mislead; if liquidity is trapped locally, the gap is even greater.</p>
</div>`],
      ['us-gap', '1. Funding gap', 'Dollar assets, short-term dollars', T`
<p>Foreign claims of all banks rose from 10 trillion dollars (2000) to 34 (end of 2007), far faster than the world economy. European banks, above all Swiss, German, Dutch and British, bought dollar assets: mortgage securities, loans to companies and hedge funds. By mid-2007 their net dollar position was several hundred billion; Swiss banks alone held some 2 trillion gross.</p>
<viz vizGapD>
<viz vizCons>`],
      ['us-ccy', '2. Cross-currency', 'Dollars out of euros', T`
<viz vizFund>
<deal dealUsd>
<p>FX swaps hide the need: they are off the balance sheet, and usually have terms below one year, whereas the assets last for years. Swap markets rely on others wanting the opposite. The mechanism in detail: <a href="#/frm2lq/cip">Covered interest parity lost</a>.</p>`],
      ['us-cri', '3. Crisis', 'Squeezed from both sides', T`
<viz vizTim>
<ol><li><b>Interbank market:</b> from August 2007 banks hoard dollars.</li><li><b>FX swaps:</b> costs rise, terms shorten: all Europeans want the same side.</li><li><b>Money market funds:</b> after the Lehman failure and the losses of the Reserve Primary Fund (16 September 2008) a run on funds that financed European banks with about a trillion.</li><li><b>Central banks:</b> some withdrew dollar reserves from commercial banks.</li><li><b>Assets:</b> illiquid, their effective maturity rises; vehicles return to the balance sheet, credit lines are drawn.</li></ol>
<p>Reducing the gap by sale would have meant fire-sale losses. By early 2009 European banks’ dollar claims had declined by about 1.5 trillion, partly through write-downs.</p>`],
      ['us-swl', '4. Swap lines', 'Central banks help each other', T`
<viz vizLine>
<p>Course: December 2007 lines with the ECB (20 billion) and the Swiss National Bank (4); expanded in steps; from 13 October 2008 <b>unlimited</b> for ECB, Bank of England, SNB, later Bank of Japan; limited for ten others. Peak in December 2008: 583 billion dollars.</p>
<table class="t"><thead><tr><th>Problem of an international lender of last resort</th><th>How swap lines solve it</th></tr></thead><tbody>
<tr><td>No institution can create dollars for the world, except the Fed</td><td>the Fed lends to central banks</td></tr>
<tr><td>Limited funds invite a run on the remaining part</td><td>unlimited amount</td></tr>
<tr><td>The Fed cannot judge the soundness of foreign banks</td><td>home central bank chooses, takes collateral and bears the loss</td></tr>
<tr><td>Effect on money supply</td><td>absorbed by interest on reserves and Treasury programmes</td></tr>
<tr><td>Moral hazard</td><td>remains: whoever knows the line exists may build up a gap again; therefore penalty rate and rules for foreign currency liquidity</td></tr>
</tbody></table>
<p>Afterwards: permanent lines among six central banks since 2013; used again in March 2020 (peak about 450 billion) and briefly in March 2023. Currency-specific LCR monitoring, US rules on intermediate holding companies for foreign banks.</p>`],
      ['us-prac', 'In practice', 'Dollar control in a European bank', T`
<ol class="steps">
<li><b>Collect</b><span class="who">treasury</span><p>Dollar cash flows of all offices, including swaps.</p></li>
<li><b>Ladder</b><span class="who">risk</span><p>Maturity ladder in dollars, contractual and behavioural.</p></li>
<li><b>Swap share</b><span class="who">risk</span><p>31% of dollar assets are financed by swaps; limit 35%.</p></li>
<li><b>Stress</b><span class="who">risk</span><p>No swaps for 30 days, half of the money funds leave.</p></li>
<li><b>Buffer</b><span class="who">treasury</span><p>US Treasuries of 22 billion, held in New York.</p></li>
<li><b>Lengthen</b><span class="who">treasury</span><p>Dollar bonds with three- and five-year terms.</p></li>
<li><b>Access</b><span class="who">treasury</span><p>Collateral ready for dollar tenders of the home central bank.</p></li>
<li><b>Report</b><span class="who">ALCO</span><p>LCR in dollars 108%, monthly.</p></li>
</ol>`],
    ],
    deals: { dealUsd: { w: 740, h: 270, aria: 'Dollar funding of a European bank', nodes: { E: { x: 105, y: 60, label: 'Savers, home', sub: 'euros', kind: 'mkt', w: 140 }, B: { x: 370, y: 60, label: 'European bank', sub: 'euros in, dollars out', kind: 'me', w: 170 }, A: { x: 635, y: 60, label: 'US assets', sub: 'for years', kind: 'mkt', w: 140 }, S: { x: 230, y: 210, label: 'Swap partner', sub: '3 months', kind: 'bank', w: 150 }, M: { x: 515, y: 210, label: 'US money funds', sub: 'overnight to 3 months', kind: 'mkt', w: 180 } }, edges: [{ from: 'E', to: 'B', label: 'deposits', color: 'c1' }, { from: 'B', to: 'A', label: 'dollars', color: 'c1' }, { from: 'S', to: 'B', label: '', color: 'c2', both: true }, { from: 'M', to: 'B', label: '', color: 'c2' }], caption: 'The two red sources must be renewed several times a year. The assets remain.' } },
    viz: { vizFund, vizGapD, vizCons, vizTim, vizLine },
    qa: [
      ['What caused the US dollar shortage?', 'Non-US banks, especially European ones, strongly expanded long-term dollar assets after 2000 and financed them short-term: through interbank loans, central bank deposits, money market funds and FX swaps against their home currency. When these sources dried up from August 2007 and assets became illiquid, they had to renew at least 1.0 to 1.2 trillion dollars without a dollar lender of last resort.', ['expansion', 'short funding', 'assets illiquid']],
      ['Why should currency and maturity mismatches be assessed on a consolidated basis?', 'Banks manage liquidity across offices worldwide. One office’s surplus finances another, so individual or residence-based data hide the group’s position. Only a consolidated balance sheet by currency, counterparty and maturity, including off-balance-sheet swaps, shows the funding gap and hence vulnerability.', ['offices', 'residence vs nationality', 'swaps']],
      ['How did the funding gap differ between lower and upper estimates?', 'The lower estimate assumes liabilities to non-banks to be long-term, and measures net claims on non-banks: 1.0 to 1.2 trillion. If money market fund money of around one trillion is treated as short-term, it doubles; if all liabilities to non-banks are short-term, it reaches 6.5 trillion. The difference shows the importance of maturity data.', ['1.0–1.2', 'about 2', '6.5']],
      ['How do central bank swap lines work?', 'The Fed sells dollars to another central bank for its currency at the spot rate, with return at the same rate later. The foreign central bank lends the dollars to its banks against collateral and bears the credit risk; the Fed receives interest and bears no exchange rate risk. From October 2008 amounts were unlimited for the main partners.', ['same rate', 'who bears credit risk', 'unlimited']],
      ['Which problems of an international lender of last resort did swap lines solve?', 'They provided unlimited dollars where national central banks cannot create them, used local supervisors’ knowledge of banks’ solvency and collateral, and involved an institution able to issue the currency. The IMF or reserves would have been too small. Moral hazard remains and requires regulation of foreign currency liquidity.', ['issuer of the currency', 'local information', 'moral hazard']],
    ],
    probs: [
      ['Funding gap (3 points)', 'Net claims on non-banks 1,100; interbank 400; central banks 380; remaining part by swaps. Swaps? Gap if 1,000 from money market funds is also short-term (billion)?', [
        ['Swaps', T`$$320$$`],
        ['Gap', T`$$2{,}100$$`]]],
      ['Consolidation (2 points)', 'Dollar positions: home +80, London +60, New York −90. Group? Sum of absolute values?', [
        ['Group', T`$$+50$$`],
        ['Absolute', T`$$230$$`]]],
      ['Swap line (3 points)', '50 billion dollars at 1.25 dollars per euro, 84 days, 2%. Euros? Interest? Loss of the Fed if the euro falls to 1.10?', [
        ['Euros', T`$$40\ \text{billion}$$`],
        ['Interest', T`$$0.233\ \text{billion}$$`],
        ['Loss', 'None, as the return exchange is at 1.25; only if the ECB did not perform.']]],
      ['Shrinking (3 points)', 'Dollar funding 1,100 falls by 6% a month; assets 1,100 can be reduced by 1% a month. Missing after six months (without vehicles)?', [
        ['Assets', T`$$1100\cdot 0.99^6 = 1035.6$$`],
        ['Funding', T`$$1100\cdot 0.94^6 = 758.8$$`],
        ['Missing', T`$$277$$`]]],
      ['Cost (2 points)', 'A bank pays 1.5% above the dollar rate through FX swaps for 20 billion over three months. Additional cost?', [
        ['Result', T`$$20\cdot 1.5\%/4 = 75\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Rheinbank has dollar assets of 90 billion with an average remaining term of six years. Funding: 15 billion dollar bonds (four years), 25 billion from US money funds (average 35 days), 50 billion through three-month FX swaps against euros. Its currency risk report says: “Dollar position closed, risk zero.” The New York branch reports a dollar surplus of 5 billion, the home office a deficit.</p>',
    mcq: [
      ['Case: the statement “risk zero” is:', ['correct only for the exchange rate; liquidity risk is large', 'entirely correct', 'wrong because of the exchange rate', 'correct because swaps are off the balance sheet'], 0, '75 billion must be renewed within about three months.'],
      ['Case: dollar funding to be renewed within a quarter:', ['75 billion', '25 billion', '50 billion', '90 billion'], 0, 'Money funds and FX swaps.'],
      ['Case: which figure is decisive?', ['Consolidated position including swaps by maturity', 'Surplus of the New York branch', 'Home office deficit alone', 'Total assets in euros'], 0, 'The offices finance each other.'],
      ['Case: a suitable measure is:', ['more long-term dollar bonds and a buffer of US Treasuries', 'more three-month swaps', 'closing the currency report', 'selling euros spot without hedge'], 0, 'It shortens the gap between the terms of assets and funding.'],
      ['The lower estimate of European banks’ dollar gap in mid-2007 was about:', ['1.0 to 1.2 trillion', '100 billion', '6.5 trillion', '20 billion'], 0, 'The upper bound was 6.5 trillion.'],
      ['Which source suffered a run after the Lehman bankruptcy?', ['Money market funds', 'Retail deposits in Europe', 'Pension funds', 'Swap lines'], 0, 'The Reserve Primary Fund fell below one dollar per share.'],
      ['Who bears the credit risk of commercial banks in swap lines?', ['The central bank receiving dollars', 'The Fed', 'The IMF', 'US taxpayers directly'], 0, 'The Fed’s counterparty is the foreign central bank only.'],
      ['The exchange rate for the return exchange of a swap line is:', ['the same as at the start', 'the market rate at maturity', 'the average', 'set by the IMF'], 0, 'This removes exchange rate risk.'],
      ['Why was it unhelpful that the ECB could create any amount of euros?', ['The obligations were in dollars', 'Euros were prohibited', 'Inflation was too high', 'Banks had no collateral'], 0, 'Exchanging euros for dollars was just the market that had seized up.'],
      ['Why did effective maturity of dollar assets lengthen?', ['They could no longer be sold in illiquid markets', 'Contracts were amended', 'Interest rates rose', 'Borrowers repaid early'], 0, 'At the same time funding became shorter.'],
      ['Unlimited swap lines are more effective than limited ones because:', ['nobody has to fear that the last one gets nothing', 'they are free of charge', 'they lower the exchange rate', 'they need no collateral'], 0, 'A limited amount encourages rushing.'],
      ['Residence-based statistics are misleading because:', ['they assign offices to countries rather than to the bank making decisions', 'they are in dollars', 'they are published daily', 'they contain swaps'], 0, 'Nationality-based data show who has the mismatch.'],
    ],
    sum: {
      formulas: [['lower bound', 'net claims on non-banks', '1.0–1.2 trillion'], ['swaps', T`$\text{net claims}-\text{banks}-\text{central banks}$`, 'residual'], ['swap line interest', T`$N\,r\,d/360$`, ''], ['peak', '583 billion (December 2008)', '']],
      mistakes: [['Closed position = no risk.', 'Maturity.'], ['The Fed bears bank risk.', 'The other central bank.'], ['The US consumed foreign savings only.', 'Round trips by banks.'], ['Reserves suffice.', 'Too small.']],
      terms: [['OIS', 'overnight index swap'], ['tender', 'auction of central bank money'], ['SIV, conduit', 'vehicles off the balance sheet'], ['write-down', 'lowering of the book value'], ['gross flows', 'inflows and outflows separately']],
      goals: [['Causes', '<a href="#us-gap">Parts 1</a> to <a href="#us-cri">3</a>, T1, T3, P1, P4'], ['Mismatch on consolidated basis', '<a href="#us-gap">Part 1</a>, T2, P2'], ['Swap lines', '<a href="#us-swl">Part 4</a>, T4, T5, P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/ltp">Liquidity Transfer Pricing</a>. Next: <a href="#/frm2lq/cip">Covered Interest Parity Lost</a>.',
    },
    defs: { N: ['Amount in dollars', ''], r: ['Interest rate', ''], d: ['Days', ''] },
    symbols: [['N', 'N'], ['r', 'r'], ['d', 'd']],
    terms: [['interbank', 'Between banks.'], ['money market funds', 'Funds investing cash for a short time.'], ['current account', 'Balance of trade, services and income with other countries.']],
  });
})();
