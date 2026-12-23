/* FRM Part II · Credit Risk · An Introduction to Securitisation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const amort = (rate, n, cpr) => { let b = 100; const s = [b], q = 1 - (1 - 0) ** 1; const pp = []; for (let k = 1; k <= n; k++) { const i = b * rate / 12, pay = b * (rate / 12) / (1 - (1 + rate / 12) ** -(n - k + 1)), sch = Math.min(b, pay - i), smm = 1 - (1 - cpr(k)) ** (1 / 12), pre = (b - sch) * smm; b = Math.max(0, b - sch - pre); s.push(b); pp.push(sch + pre); } return [s, pp]; };
  const wal = pp => pp.reduce((a, p, i) => a + p * (i + 1) / 12, 0) / pp.reduce((a, p) => a + p, 0);
  function vizRoe(root) {
    const f = frame(root, 'What does the bank gain?', 'Mortgages of 1,000 million; the bank sells them and keeps the first-loss piece.');
    const y = slider(f.ctr, { label: 'Interest on the loans', min: 0.03, max: 0.09, step: 0.0025, value: 0.055, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Funding cost of the bank', min: 0.02, max: 0.07, step: 0.0025, value: 0.0425, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Average cost of the notes sold', min: 0.02, max: 0.07, step: 0.0025, value: 0.0375, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'First-loss piece kept', min: 0.01, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const w = slider(f.ctr, { label: 'Risk weight of the loans', min: 0.2, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Costs and losses', min: 0, max: 0.02, step: 0.001, value: 0.006, format: p1 }, upd);
    function upd() {
      const K = 1000 * w.value * 0.08, i1 = 1000 * y.value - (1000 - K) * b.value - 1000 * c.value, F0 = 1000 * e.value, i2 = 1000 * y.value - (1000 - F0) * s.value - 1000 * c.value;
      f.plot.innerHTML = table(['Million', 'On the balance sheet', 'Securitised'], [['Interest received', n1(1000 * y.value), n1(1000 * y.value)], ['Interest paid', n1((1000 - K) * b.value), n1((1000 - F0) * s.value)], ['Costs and losses', n1(1000 * c.value), n1(1000 * c.value)], ['Left over', s1(i1), s1(i2)], ['Capital tied up', n0(K), n0(F0)], ['Return on it', h1(i1 / K), h1(i2 / F0)]], [5]);
      f.out.innerHTML = `<span>Return: <b>${h1(i1 / K)}</b> → <b>${h1(i2 / F0)}</b></span><span>Funding obtained: <b>${n0(1000 - F0)} million</b></span>`;
      explain(f.calc, [
        ['Capital before:', T`1000\cdot ${P(w.value, 0)}\cdot 8\% = ${F(K, 0)}`],
        ['Afterwards the first-loss piece is deducted in full from capital:', T`1000\cdot ${P(e.value, 1)} = ${F(F0, 0)}`],
        ['Losses hit the first-loss piece alone. The bank has got rid of the extreme, not of the ordinary risk. The higher return is thus also riskier.', null],
      ]);
    }
    upd();
  }

  function vizStr(root) {
    const f = frame(root, 'Three structures', 'Outstanding amount of the notes over time.');
    let k = 0; ['Amortising', 'Revolving, soft bullet', 'Revolving, controlled amortisation', 'Master trust'].forEach((n, i) => button(f, n, () => { k = i; upd(); }));
    const r = slider(f.ctr, { label: 'Length of the revolving period (years)', min: 1, max: 7, step: 0.5, value: 3, format: n1 }, upd);
    function upd() {
      const X = linspace(0, 10, 200), am = X.map(t => [t, 100 * Math.max(0, 1 - t / 10) ** 1.7]), R = r.value, S = k === 0 ? [{ type: 'line', data: am, color: C1, width: 3 }] : k === 1 ? [{ type: 'line', data: [[0, 100], [R + 1, 100], [R + 1, 0], [10, 0]], color: C1, width: 3 }, { type: 'line', data: [[0, 0], [R, 0], [R + 1, 100], [R + 1, 0]], color: C4, width: 2 }] : k === 2 ? [{ type: 'line', data: [[0, 100], [R, 100], [R + 1, 0], [10, 0]], color: C1, width: 3 }] : [[0, C1], [1.2, C4], [2.4, C2]].map(([o, c]) => ({ type: 'line', data: [[o, 0], [o, 100], [Math.min(10, o + R + 1), 100], [Math.min(10, o + R + 1), o + R + 1 > 10 ? 100 : 0]], color: c, width: 3 }));
      draw(f.plot, { height: 190, x: { domain: [0, 10], label: 'Years', format: n0 }, y: { domain: [0, 110], label: 'Outstanding (%)', format: n0 }, legend: k === 1 ? [{ label: 'notes', color: C1 }, { label: 'money collected for repayment', color: C4 }] : k === 3 ? [{ label: 'series 1', color: C1 }, { label: 'series 2', color: C4 }, { label: 'series 3', color: C2 }] : undefined, series: S });
      f.out.innerHTML = `<span>${['Principal is passed on each month: mortgages, long loans', 'Repayments buy new claims; then money is collected and paid out at once', 'After the revolving period repayment in equal instalments', 'One pool, many series: cheaper for frequent issuers, above all credit cards'][k]}</span>`;
      explain(f.calc, [[['Life of the notes depends on prepayments: priced by weighted average life.', 'Suitable for short claims (cards, car loans): otherwise the notes would be repaid after a few months. If defaults rise strongly, early amortisation begins.', 'The investor knows the schedule, not a single payment date.', 'Each series has its own interest and maturity; new claims can be added.'][k], null]]);
    }
    upd();
  }

  function vizEnh(root) {
    const f = frame(root, 'Layers of protection for the senior notes', 'Pool of 100. In what order are losses absorbed?');
    const L = slider(f.ctr, { label: 'Losses over the term', min: 0, max: 40, step: 0.5, value: 9, format: n1 }, upd);
    const S = [['Excess spread (cumulative)', 0, 10, 4], ['Reserve account', 0, 5, 1], ['Overcollateralisation', 0, 10, 3], ['Subordinated class B', 0, 20, 8], ['Insurance (external)', 0, 10, 0]].map(([l, a, b, v]) => [slider(f.ctr, { label: l, min: a, max: b, step: 0.5, value: v, format: n1 }, upd), l]);
    function upd() {
      let r = L.value; const R = S.map(([s, l]) => { const u = Math.min(r, s.value); r -= u; return [l, s.value, u]; }), T0 = S.reduce((a, s) => a + s[0].value, 0), m = Math.max(...R.map(x => x[1]), r, 1);
      f.plot.innerHTML = bars([...R.flatMap((x, i) => [{ label: x[0], off: 0, w: 100 * x[1] / m, color: x[2] >= x[1] - 1e-9 && x[1] > 0 ? C2 : C1, text: `${n1(x[2])} of ${n1(x[1])} used` }]), { label: 'Loss for senior', off: 0, w: 100 * r / m, color: C2, text: n1(r) }]);
      f.out.innerHTML = `<span>Total protection: <b>${n1(T0)}</b></span><span>${r > 1e-9 ? `Senior loses <b>${n1(r)}</b>` : `Senior unharmed; reserve of <b>${n1(T0 - L.value)}</b>`}</span>`;
      explain(f.calc, [['Internal protection comes from the structure itself; external protection (insurance, guarantee, letter of credit) is only as good as the insurer. Monoline insurers were themselves downgraded in 2008.', null]]);
    }
    upd();
  }

  function vizPer(root) {
    const f = frame(root, 'Performance measures', 'Choose the type of pool.');
    let k = 'Credit cards'; ['Credit cards', 'Commercial mortgages', 'Car loans'].forEach(n => button(f, n, () => { k = n; build(); }));
    const box = document.createElement('div'); f.ctr.appendChild(box); let g = [];
    const D = { 'Credit cards': [['Outstanding balance (million)', 100, 2000, 10, 800], ['More than 90 days late', 0, 200, 1, 24], ['Written off in the month', 0, 50, 0.5, 5], ['Collections: interest and principal', 0, 400, 5, 140]], 'Commercial mortgages': [['Net operating income of the property (million)', 1, 50, 0.5, 13], ['Interest and repayment', 1, 50, 0.5, 10], ['Loan', 10, 400, 5, 130], ['Value of the property', 10, 500, 5, 200]], 'Car loans': [['Cumulative net losses (million)', 0, 50, 0.5, 9], ['Original pool', 100, 2000, 10, 600], ['Loans prepaid this month', 0, 40, 0.5, 9], ['Balance at the start of the month', 100, 2000, 10, 450]] };
    function build() { box.innerHTML = ''; g = D[k].map(([l, a, b, s, v]) => slider(box, { label: l, min: a, max: b, step: s, value: v, format: s < 1 ? n1 : n0 }, upd)); upd(); }
    function upd() {
      if (g.length < 4) return; const [a, b, c, d] = g.map(x => x.value), R = k === 'Credit cards' ? [['Delinquency ratio', p2(b / a), 'overdue > 90 days / balance'], ['Default ratio (month)', p2(c / a), 'written off / balance'], ['Monthly payment rate MPR', p1(d / a), 'all collections / balance']] : k === 'Commercial mortgages' ? [['Debt service coverage DSCR', n2(a / b), 'net operating income / debt service'], ['Loan to value LTV', p0(c / d), 'loan / value']] : [['Cumulative net loss', p2(a / b), 'losses / original pool'], ['Single monthly mortality or ABS speed', p2(c / d), 'prepaid / balance'], ['Annualised (CPR)', p1(1 - (1 - Math.min(1, c / d)) ** 12), '1 − (1 − SMM)¹²']];
      f.plot.innerHTML = table(['Measure', 'Value', 'Definition'], R, [0]);
      f.out.innerHTML = `<span>${k === 'Credit cards' ? `MPR <b>${d / a >= 0.1 ? 'sufficient' : 'too low'}</b> (agencies require at least 10%)` : k === 'Commercial mortgages' ? `<b>${a / b < 1 ? 'Income is not enough' : a / b < 1.25 ? 'Little reserve' : 'Solid'}</b>` : 'Curves of earlier vintages serve as a comparison'}</span>`;
      explain(f.calc, [[{ 'Credit cards': 'No fixed repayment plan: the MPR says how fast the pool could be repaid in an emergency.', 'Commercial mortgages': 'A few large loans: each property must earn its debt service.', 'Car loans': 'Losses occur mainly in the first two years, hence cumulative curves.' }[k], null]]);
    }
    build();
  }

  function vizCpr(root) {
    const f = frame(root, 'Prepayment: CPR and PSA', 'Mortgage pool, 30 years.');
    const r = slider(f.ctr, { label: 'Interest rate of the pool (WAC)', min: 0.02, max: 0.1, step: 0.0025, value: 0.055, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Speed (% PSA)', min: 0, max: 500, step: 10, value: 150, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Month', min: 1, max: 360, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const c = k => Math.min(0.95, 0.002 * Math.min(k, 30) * s.value / 100), [B, pp] = amort(r.value, 360, c), [B0, p0a] = amort(r.value, 360, () => 0), C = c(t.value), smm = 1 - (1 - C) ** (1 / 12);
      draw(f.plot, { height: 200, x: { domain: [0, 30], label: 'Years', format: n0 }, y: { domain: [0, 105], label: 'Outstanding (%)', format: n0 }, legend: [{ label: 'without prepayments', color: MUTED }, { label: `${s.value}% PSA`, color: C1 }], series: [{ type: 'line', data: B0.filter((_, i) => i % 6 === 0).map((b, i) => [i / 2, b]), color: MUTED, width: 2 }, { type: 'line', data: B.filter((_, i) => i % 6 === 0).map((b, i) => [i / 2, b]), color: C1, width: 3 }, { type: 'points', data: [[t.value / 12, B[t.value]]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Weighted average life: <b>${n1(wal(pp))} years</b> (without ${n1(wal(p0a))})</span><span>Month ${t.value}: CPR <b>${p2(C)}</b>, SMM <b>${p3(smm)}</b></span>`;
      explain(f.calc, [
        ['PSA benchmark: 0.2% CPR in month 1, 0.2 points more every month up to 6% from month 30:', T`CPR = ${F(s.value / 100, 1)}\cdot 0.2\%\cdot\min(${t.value}, 30) = ${P(C, 2)}`],
        ['Per month:', T`SMM = 1 - (1 - ${F(C, 4)})^{1/12} = ${P(smm, 3)}`],
        ['Weighted average life: average time until a unit of principal is repaid.', T`WAL = \frac{\sum t\cdot \text{principal}_t}{\sum\text{principal}_t} = ${F(wal(pp), 1)}`],
      ]);
    }
    const p3 = x => (100 * x).toFixed(3) + '%';
    upd();
  }

  function vizWac(root) {
    const f = frame(root, 'WAC and WAM of a pool', 'Three groups of loans.');
    const S = [[1, 300, 4.5, 280], [2, 500, 5.5, 330], [3, 200, 7, 180]].map(([i, a, b, c]) => [slider(f.ctr, { label: `Group ${i}: balance`, min: 0, max: 1000, step: 10, value: a, format: n0 }, upd), slider(f.ctr, { label: `Group ${i}: interest (%)`, min: 2, max: 12, step: 0.25, value: b, format: n2 }, upd), c]);
    function upd() {
      const w = S.map(s => s[0].value), T0 = Math.max(1e-9, w.reduce((a, b) => a + b, 0)), wac = S.reduce((a, s) => a + s[0].value * s[1].value, 0) / T0, wam = S.reduce((a, s) => a + s[0].value * s[2], 0) / T0;
      f.plot.innerHTML = table(['Group', 'Balance', 'Interest', 'Remaining months', 'Weight'], S.map((s, i) => [String(i + 1), n0(s[0].value), n2(s[1].value) + '%', String(s[2]), p0(s[0].value / T0)]));
      f.out.innerHTML = `<span>WAC: <b>${n2(wac)}%</b></span><span>WAM: <b>${n0(wam)} months</b></span>`;
      explain(f.calc, [['Weighted average coupon:', T`\frac{${S.map(s => `${F(s[0].value, 0)}\\cdot ${F(s[1].value, 2)}`).join('+')}}{${F(T0, 0)}} = ${F(wac, 2)}`], ['Excess spread = WAC − coupons of the notes − servicing fees. If expensive loans are repaid first, the WAC falls and with it protection.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/securitisation', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · Chapter 17',
    title: 'An Introduction to Securitisation',
    lead: 'A mortgage is an individual contract with one family: nobody can trade it. Ten thousand of them in a separate company, with rules about who gets which payment, become a security sold in seconds. This chapter shows the workshop: legal shells, protective layers, and the measuring instruments with which one checks whether the pool is still healthy.',
    tex: T`CPR = 1 - (1 - \htmlClass{c-beta}{SMM})^{12},\qquad \htmlClass{c-prem}{WAL} = \frac{\sum_t t\cdot PF(t)\cdot O}{O}`,
    legend: [['c-beta', 'prepaid in a month'], ['c-prem', 'average time until repayment']],
    story: [
      ['se-spv', '<rect x="8" y="20" width="30" height="24" fill="currentColor"/><rect x="46" y="12" width="30" height="40" rx="3" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><rect x="84" y="20" width="28" height="24" fill="currentColor"/><path d="M38 32 H46 M76 32 H84" stroke="currentColor" stroke-width="4"/>', 'SPV structures', 'A company without employees'],
      ['se-enh', '<path d="M60 6 L100 18 V34 C100 48 78 56 60 60 C42 56 20 48 20 34 V18 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 18 L84 25 V35 C84 43 70 48 60 50 C50 48 36 43 36 35 V25 Z" fill="var(--hero-accent)"/>', 'Credit enhancement', 'Layers of protection'],
      ['se-perf', '<path d="M22 50 A38 38 0 0 1 98 50" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 50 L82 26" stroke="var(--hero-accent)" stroke-width="6"/><circle cx="60" cy="50" r="5" fill="currentColor"/>', 'Performance measures', 'Checking the pulse'],
      ['se-pre', '<path d="M12 12 C40 16 80 30 108 54" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="7 4"/><path d="M12 12 C24 30 40 48 80 54" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Prepayment', 'Money comes too early'],
    ],
    secs: [
      ['se-theory', '0. Theory', 'From loans to securities', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Securitisation</b><p>Sale of a pool of claims to a separate company that issues securities against them.</p></div>
<div><b>Originator</b><p>Granted the loans and sells them.</p></div>
<div><b>SPV or trust</b><p>Legally independent, bankruptcy-remote owner of the pool.</p></div>
<div><b>Servicer</b><p>Collects payments, reminds, enforces.</p></div>
<div><b>First-loss (equity) piece</b><p>Lowest class, usually kept by the originator.</p></div>
<div><b>Cash waterfall</b><p>Order of payments.</p></div>
<div><b>Overcollateralisation</b><p>Pool larger than the notes.</p></div>
<div><b>ABS, MBS, CMBS</b><p>Backed by assets in general, residential mortgages, commercial mortgages.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1970 the US agency Ginnie Mae guaranteed the first mortgage pass-through. In 1985 a computer manufacturer securitised leasing claims for the first time; credit cards followed in 1987. In 1997 singer David Bowie sold bonds backed by his royalties. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: rate the pool, not the seller</h3>
<p>If the claims belong to a separate company, the seller’s bankruptcy no longer matters. Even a weak company can thus obtain cheap money if its customers pay reliably.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The sale is legally effective (true sale).</b> Otherwise the pool falls into the insolvency estate.</p>
<p><b>2. Past pools predict future ones.</b> Standards may have deteriorated since then.</p>
<p><b>3. Funding of the holders is secured.</b> Vehicles with long assets and thirty-day paper failed in August 2007, not because of losses but because nobody renewed.</p>
</div>`],
      ['se-spv', '1. SPV structures', 'A company without employees', T`
<deal dealSec>
<h3>Reasons</h3>
<table class="t"><thead><tr><th>For the bank</th><th>For investors</th></tr></thead><tbody>
<tr><td>new sources of funding, matching maturities</td><td>access to consumer loans and mortgages</td></tr>
<tr><td>less capital tied up</td><td>risk tailored to needs</td></tr>
<tr><td>risk transfer, also of bad loans</td><td>diversification over thousands of debtors</td></tr>
</tbody></table>
<viz vizRoe>
<viz vizStr>
<table class="t"><thead><tr><th></th><th>Trust (typical US, UK)</th><th>Company as SPV (Europe)</th></tr></thead><tbody>
<tr><td>Legal owner</td><td>trustee for the benefit of investors</td><td>the company itself</td></tr>
<tr><td>Issues</td><td>certificates or notes, master trust possible</td><td>notes; often one company per transaction</td></tr>
<tr><td>Location</td><td>by tax and insolvency law</td><td>Ireland, Luxembourg, Netherlands and others</td></tr>
</tbody></table>
<p>SPVs are also used to repackage securities, for example a bond with a currency swap, and for credit-linked notes.</p>`],
      ['se-enh', '2. Credit enhancement', 'Layers of protection', T`
<viz vizEnh>
<table class="t"><thead><tr><th>Method</th><th>How it works</th></tr></thead><tbody>
<tr><td>Overcollateralisation</td><td>100 of notes, 105 of loans</td></tr>
<tr><td>Subordination</td><td>class B is paid only after A</td></tr>
<tr><td>Excess spread</td><td>interest surplus covers losses or builds up a reserve</td></tr>
<tr><td>Margin step-up</td><td>coupon rises if the issuer does not call the notes: incentive to repay</td></tr>
<tr><td>Pool insurance, guarantees</td><td>external; rating of the insurer matters</td></tr>
</tbody></table>
<p>Coverage tests decide whether money may flow to lower classes: overcollateralisation test (loans / notes) and interest coverage test.</p>`],
      ['se-perf', '3. Performance measures', 'Checking the pulse', T`
<viz vizPer>
<table class="t"><thead><tr><th>Measure</th><th>Typical asset class</th></tr></thead><tbody>
<tr><td>Cumulative loss, ABS speed</td><td>car loans</td></tr>
<tr><td>Delinquency, default ratio, MPR</td><td>credit cards</td></tr>
<tr><td>DSCR, LTV</td><td>commercial mortgages</td></tr>
<tr><td>CPR, SMM, PSA</td><td>residential mortgages, home equity, student loans</td></tr>
<tr><td>WAC, WAM, WAL</td><td>all, above all mortgages</td></tr>
</tbody></table>
<viz vizWac>`],
      ['se-pre', '4. Prepayment', 'Money comes too early', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Single monthly mortality</span>$$SMM = \frac{\text{prepaid}}{\text{balance} - \text{scheduled}}$$</div><div class="fcard"><span class="flabel">PSA</span>$$PSA = \frac{CPR}{0.2\%\cdot\min(m,30)}\cdot 100$$</div></div>
<viz vizCpr>
<p>Borrowers repay early when rates fall: investors get their money back just when they can only invest it cheaply (contraction risk). When rates rise the opposite happens (extension risk). In depth: <a href="#/frm1fmp/mbs">Mortgages and MBS (Part I)</a> and <a href="#/cfa1fi/mbs">CFA</a>.</p>
<h3>Role in the crisis</h3>
<p>Overly complex products, excessive leverage in special vehicles (up to 40 times), reliance on ratings, short-term funding, and valuation at panic prices. The technique itself was not refuted, its misuse was.</p>`],
      ['se-prac', 'In practice', 'A car loan securitisation from A to Z', T`
<ol class="steps">
<li><b>Choose loans</b><span class="who">originator</span><p>42,000 contracts, 600 million, at most one day overdue.</p></li>
<li><b>Mandate a bank</b><span class="who">originator</span><p>Fee, experience, investors.</p></li>
<li><b>Check the data</b><span class="who">auditor</span><p>Sample of 450 files.</p></li>
<li><b>Set up the SPV</b><span class="who">lawyers</span><p>True sale opinion, tax-neutral location.</p></li>
<li><b>Talk to agencies</b><span class="who">arranger</span><p>Expected loss 1.5%, stressed five times for AAA: 7.5% protection.</p></li>
<li><b>Hedge interest</b><span class="who">arranger</span><p>Fixed loans, floating notes: swap.</p></li>
<li><b>Sell</b><span class="who">syndicate</span><p>Class A 555, class B 30, equity 15 million kept.</p></li>
<li><b>Report monthly</b><span class="who">servicer</span><p>Losses 0.3% after one year, triggers not reached.</p></li>
</ol>`],
    ],
    deals: { dealSec: { w: 740, h: 300, aria: 'Participants in a securitisation', nodes: { O: { x: 95, y: 70, label: 'Originator', sub: 'and servicer', kind: 'bank', w: 140 }, V: { x: 375, y: 70, label: 'SPV', sub: 'owns the pool', kind: 'me', w: 140 }, I: { x: 645, y: 70, label: 'Investors', sub: 'class A, B', kind: 'mkt', w: 140 }, S: { x: 375, y: 240, label: 'Swap bank', sub: 'fixed against floating', kind: 'bank', w: 150 }, T: { x: 645, y: 240, label: 'Trustee', sub: 'monitors the rules', kind: 'mkt', w: 140 } }, edges: [{ from: 'O', to: 'V', label: 'claims', color: 'c1', lane: 1 }, { from: 'V', to: 'O', label: 'purchase price', color: 'c4', lane: 1 }, { from: 'V', to: 'I', label: 'notes, interest', color: 'c1', lane: 1 }, { from: 'I', to: 'V', label: 'money', color: 'c4', lane: 1 }, { from: 'V', to: 'S', label: 'swap', color: 'c3' }, { from: 'T', to: 'I', label: 'protects', color: 'muted', dash: true }], caption: 'Money flows from right to left at the beginning, and from left to right afterwards. The SPV has no employees and no other business, so that nothing else can ruin it.' } },
    viz: { vizRoe, vizStr, vizEnh, vizPer, vizWac, vizCpr },
    qa: [
      ['Define securitisation and describe the process.', 'Illiquid claims such as mortgages are sold by the originator to a special purpose vehicle, which finances the purchase by issuing notes in several classes. Payments of the borrowers serve the notes in a fixed order. Participants are originator, arranger, SPV, rating agencies, trustee, servicer, swap bank and investors. The sale must be legally effective so that the pool is protected from the originator’s insolvency.', ['true sale', 'notes in classes', 'waterfall']],
      ['Distinguish the three main SPV structures.', 'Amortising structures pass on interest and principal continuously; they are typical of mortgages and priced by weighted average life. Revolving structures buy new claims with repayments during a revolving period, then amortise in instalments or as a soft bullet; they suit short claims such as cards. A master trust allows several series from one pool and is used by frequent issuers.', ['pass-through', 'revolving period', 'several series']],
      ['Why do banks securitise, and what do investors gain?', 'Banks obtain funding, often cheaper and with matching maturities, reduce capital tied up and transfer risk. Return on capital rises. Investors obtain access to asset classes otherwise closed to them, a choice of risk and return, and diversification. The benefits diminish if the originator retains the first-loss piece, which bears most of the expected loss.', ['funding, capital, risk', 'access, choice', 'first loss retained']],
      ['Name the types of credit enhancement.', 'Internal: overcollateralisation, subordination of junior classes, excess spread, reserve account, and coverage tests that divert cash. External: pool insurance, guarantees, letters of credit. Internal ones do not depend on third parties; external ones are worth only as much as the guarantor’s credit quality. The poorer the pool, the more protection the desired rating requires.', ['internal', 'external', 'depends on the pool']],
      ['Which measures are suited to which asset classes?', 'For credit cards the delinquency ratio, default ratio and monthly payment rate; the last must reach at least 10% for a rating. For commercial mortgages the debt service coverage ratio and loan to value. For car loans cumulative losses. For residential mortgages CPR and PSA for prepayments. WAC, WAM and WAL describe interest, remaining term and average life of a pool.', ['MPR for cards', 'DSCR for property', 'CPR, PSA for mortgages']],
    ],
    probs: [
      ['Prepayment (3 points)', 'Pool with a balance of 450 million, scheduled repayment 1.2 million, early repayments 3.0 million in the month. SMM and CPR?', [
        ['SMM', T`$$\frac{3.0}{450 - 1.2} = 0.668\%$$`],
        ['CPR', T`$$1 - (1 - 0.00668)^{12} = 7.7\%$$`]]],
      ['PSA (3 points)', 'Speed 150% PSA. CPR in month 20 and in month 100? SMM in month 100?', [
        ['Month 20', T`$$1.5\cdot 0.2\%\cdot 20 = 6\%$$`],
        ['Month 100', T`$$1.5\cdot 6\% = 9\%$$`],
        ['SMM', T`$$1 - 0.91^{1/12} = 0.783\%$$`]]],
      ['WAC, WAM (3 points)', 'Loans: 300 at 4.5% (280 months), 500 at 5.5% (330), 200 at 7% (180). WAC, WAM? Excess spread with an average coupon of 3.75% and fees of 0.5%?', [
        ['WAC', T`$$0.3\cdot 4.5 + 0.5\cdot 5.5 + 0.2\cdot 7 = 5.5\%$$`],
        ['WAM', T`$$84 + 165 + 36 = 285\ \text{months}$$`],
        ['Excess spread', T`$$5.5 - 3.75 - 0.5 = 1.25\%$$`]]],
      ['DSCR and MPR (2 points)', 'Office building: net operating income 13 million, debt service 10 million. Card pool: balance 800, collections 140 million. Ratios?', [
        ['DSCR', T`$$1.30$$`],
        ['MPR', T`$$17.5\%$$`]]],
      ['WAL (3 points)', 'A note of 100 repays 20 after one year, 30 after two, 50 after four years. WAL?', [
        ['WAL', T`$$\frac{20\cdot 1 + 30\cdot 2 + 50\cdot 4}{100} = 2.8\ \text{years}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Card company Zenda has a master trust with a balance of 2,000 million. Monthly collections 160 million, claims more than 90 days overdue 70 million, written off 11 million in the month. The interest of the pool brings 16% a year; notes cost 5%, servicing 2%, defaults 6.6% a year. Protection for class A: 3% reserve account and 9% subordination. Zenda itself has been downgraded to BB.</p>',
    mcq: [
      ['Case: the monthly payment rate is:', ['8%, below the minimum of 10% usually required', '16%', '3.5%', '0.55%'], 0, '160/2,000. The pool would take a long time to repay in an emergency.'],
      ['Case: annual excess spread after defaults is:', ['2.4%', '9%', '16%', '−2.4%'], 0, '16 − 5 − 2 − 6.6. If it turns negative, early amortisation usually begins.'],
      ['Case: Zenda’s downgrade affects class A:', ['only indirectly, since the pool belongs to the trust', 'directly: rating also BB', 'not at all, not even through servicing', 'by raising the coupon to 16%'], 0, 'The risk remains that servicing deteriorates or no new claims arise.'],
      ['Case: a credit card pool needs a revolving structure because:', ['the claims are repaid within a few months', 'cards have fixed terms of 30 years', 'there is no interest', 'the trust may not amortise'], 0, 'Without purchasing new claims the notes would be repaid almost immediately.'],
      ['CPR of 6% corresponds to an SMM of:', ['0.51%', '0.50%', '6%', '0.60%'], 0, '1 − 0.94^(1/12). Dividing by 12 is only an approximation.'],
      ['100% PSA in month 60 means a CPR of:', ['6%', '12%', '0.2%', '60%'], 0, 'From month 30 onwards the benchmark remains at 6%.'],
      ['Bankruptcy-remote means that:', ['insolvency of the originator does not affect the pool', 'the borrowers cannot default', 'the SPV is guaranteed by the state', 'the notes are risk-free'], 0, 'This requires a true sale and an SPV without other debts.'],
      ['The first-loss piece is usually held by:', ['the originator', 'the trustee', 'the rating agency', 'holders of class A'], 0, 'It is hard to sell and signals confidence in the pool’s quality.'],
      ['Which is an external credit enhancement?', ['Pool insurance', 'Subordination', 'Excess spread', 'Overcollateralisation'], 0, 'It depends on the credit quality of the insurer.'],
      ['The debt service coverage ratio is used mostly for:', ['commercial mortgages', 'credit cards', 'student loans', 'car loans'], 0, 'There the income from the property has to cover interest and repayment.'],
      ['If expensive loans are repaid first, the WAC of the pool:', ['falls and excess spread shrinks', 'rises', 'stays the same', 'becomes equal to the WAM'], 0, 'Protection decreases just when interest rates are low.'],
      ['Vehicles with thirty-day commercial paper failed in 2007 mainly because:', ['investors did not renew the paper', 'all mortgages defaulted', 'their pools were sold twice', 'rates rose to 20%'], 0, 'It was a run: long assets, short funding, high leverage.'],
    ],
    sum: {
      formulas: [['CPR', T`$1-(1-SMM)^{12}$`, ''], ['PSA benchmark', T`$0.2\%\cdot\min(m,30)$`, '100%'], ['WAL', 'Σ time · principal / Σ principal', ''], ['DSCR, MPR', 'income / debt service; collections / balance', '']],
      mistakes: [['CPR/12 = SMM.', 'Twelfth root.'], ['PSA continues to rise after month 30.', 'Constant.'], ['Originator’s rating limits the notes.', 'Pool counts.'], ['WAM = WAL.', 'WAL considers repayments.']],
      terms: [['pass-through', 'payments are passed on unchanged'], ['soft bullet', 'planned repayment at once, not guaranteed'], ['early amortisation', 'end of the revolving period on deterioration'], ['vintage', 'loans granted in the same period'], ['ABCP', 'asset-backed commercial paper']],
      goals: [['Process, participants, SPVs, motives', '<a href="#se-spv">Part 1</a>, T1, T2, T3'], ['Credit enhancement', '<a href="#se-enh">Part 2</a>, T4'], ['Performance measures', '<a href="#se-perf">Part 3</a>, T5, P3, P4'], ['CPR, PSA, WAL', '<a href="#se-pre">Part 4</a>, P1, P2, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2cr/transfer">The Credit Transfer Markets</a>. Next: <a href="#/frm2cr/subprime">Understanding the Securitisation of Subprime Credit</a>.',
    },
    defs: { CPR: ['Conditional prepayment rate', 'Annual.'], SMM: ['Single monthly mortality', 'Share prepaid in a month.'], WAL: ['Weighted average life', ''], PF: ['Share of principal repaid at time t', ''], O: ['Original amount', ''], PSA: ['Speed relative to the benchmark', ''], m: ['Month since origination', ''], t: ['Time', 'In years.'] },
    symbols: [['CPR', 'CPR'], ['SMM', 'SMM'], ['WAL', 'WAL'], ['PSA', 'PSA'], ['PF', 'PF'], ['O', 'O'], ['m', 'm']],
    terms: [['risk weight', 'Factor by which regulators multiply an asset.'], ['Overcollateralisation', 'Pool larger than the notes issued.'], ['triggers', 'Limits that change the order of payments.']],
  });
})();
