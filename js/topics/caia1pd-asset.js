/* CAIA Level I · Private Debt · Private Credit: Asset-Based Strategies (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  function vizBB(root) {
    const f = frame(root, 'Borrowing base', 'Trading company with a drawn loan of 18 million. How much may it owe?');
    const r = slider(f.ctr, { label: 'Receivables (million)', min: 0, max: 40, step: 1, value: 18, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Ineligible (over 90 days etc.)', min: 0, max: 0.6, step: 0.05, value: 0.15, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Inventory (million)', min: 0, max: 40, step: 1, value: 14, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Advance rate: receivables', min: 0.5, max: 0.95, step: 0.05, value: 0.85, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Advance rate: inventory', min: 0.1, max: 0.8, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const R = r.value * (1 - x.value), A = a.value * R, B = b.value * i.value, S = A + B, M = Math.max(S, 18, 1);
      f.plot.innerHTML = bars([['Receivables', A, C1], ['Inventory', B, C4], ['Borrowing base', S, C3], ['Drawn loan', 18, S < 18 ? C2 : MUTED]].map(([l, v, c]) => ({ label: l, off: 0, w: 92 * v / M, color: c, text: n1(v) })));
      f.out.innerHTML = `<span>Borrowing base: <b>${n2(S)} million</b></span><span>${S >= 18 ? 'Can still be drawn' : '<b>To be repaid at once</b>'}: <b>${n2(Math.abs(S - 18))} million</b></span>`;
      explain(f.calc, [
        ['Eligible receivables:', T`${r.value}\cdot(1 - ${F(x.value, 2)}) = ${F(R, 2)}`],
        ['Borrowing base:', T`${F(a.value, 2)}\cdot ${F(R, 2)} + ${F(b.value, 2)}\cdot ${i.value} = ${F(S, 2)}\text{ million}`],
        ['Compared with the drawn 18 million:', T`${F(S, 2)} - 18 = ${F(S - 18, 2)}`],
        ['The loan shrinks by itself with the collateral. This protects the lender, but takes money from the company exactly when it has the least.', null],
      ]);
    }
    upd();
  }

  function vizAdv(root) {
    const f = frame(root, 'Where does the advance rate come from?', 'Collateral of 100 is sold in a liquidation. How much may be lent against it?');
    const h = slider(f.ctr, { label: 'Fall in value in a liquidation', min: 0, max: 0.7, step: 0.01, value: 0.25, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost of selling and law', min: 0, max: 0.2, step: 0.01, value: 0.07, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Months until sold', min: 0, max: 18, step: 1, value: 6, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Safety margin', min: 0, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Loan granted', min: 0, max: 100, step: 1, value: 70, format: n0 }, upd);
    function upd() {
      const net = 100 * Math.max(0, 1 - h.value - c.value), it = 0.09 * t.value / 12, A = Math.max(0, (net - 100 * s.value) / (1 + it)), rec = l.value > 0 ? Math.min(1, net / (l.value * (1 + it))) : 1;
      f.plot.innerHTML = bars([['Collateral', 100, MUTED], ['Net proceeds', net, C4], ['Safe advance', A, C3], ['Loan granted', l.value, l.value <= A ? C1 : C2]].map(([x, v, cc]) => ({ label: x, off: 0, w: v * 0.95, color: cc, text: n0(v) })));
      f.out.innerHTML = `<span>Safe advance rate: <b>${p0(A / 100)}</b></span><span>Recovery of the loan granted: <b>${p0(rec)}</b></span>`;
      explain(f.calc, [
        ['Net proceeds:', T`100\cdot(1 - ${F(h.value, 2)} - ${F(c.value, 2)}) = ${F(net, 0)}`],
        ['Interest during the sale (9% a year):', T`0.09\cdot ${t.value}/12 = ${P(it, 1)}`],
        ['Safe advance:', T`\frac{${F(net, 0)} - ${F(100 * s.value, 0)}}{1 + ${F(it, 3)}} = ${F(A, 1)}`],
        ['Receivables from good customers fall little in value (85%), finished goods more (50%), half-finished products are often worth nothing.', null],
      ]);
    }
    upd();
  }

  function vizCycle(root) {
    const f = frame(root, 'Falling sales: the credit line shrinks', 'Twelve months. Receivables are 2 months’ sales, inventory 3 months’ purchases (60% of sales) and adjusts slowly.');
    const d = slider(f.ctr, { label: 'Fall in sales', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Inventory revalued by', min: -0.4, max: 0, step: 0.05, value: -0.1, format: h0 }, upd);
    function upd() {
      const S = m => 10 * (m < 3 ? 1 : 1 - d.value * Math.min(1, (m - 2) / 3)); let inv = 18; const B = [];
      for (let m = 0; m <= 12; m++) { const tgt = 3 * 0.6 * S(m); inv += 0.35 * (tgt - inv); const v = inv * (m >= 6 ? 1 + q.value : 1); B.push([m, 0.85 * 2 * S(m) * (m >= 4 ? 0.95 : 1) + 0.5 * v]); }
      const lo = Math.min(...B.map(b => b[1]));
      draw(f.plot, { height: 200, x: { domain: [0, 12], label: 'Month', format: n0 }, y: { domain: [Math.min(8, lo) * 0.9, 30], label: 'Borrowing base (million)', format: n0 }, legend: [{ label: 'borrowing base', color: C1 }, { label: 'need: fixed costs and suppliers', color: C2 }], series: [{ type: 'hline', value: 22, color: C2, dash: true }, { type: 'line', data: B, color: C1, width: 3 }, { type: 'points', data: B, color: C1, r: 3 }] });
      f.out.innerHTML = `<span>Lowest base: <b>${n1(lo)} million</b></span><span>Missing financing: <b>${n1(Math.max(0, 22 - lo))} million</b></span>`;
      explain(f.calc, [
        ['At the start:', T`0.85\cdot 20 + 0.5\cdot 18 = 26.0`],
        ['In month 12:', T`0.85\cdot ${F(2 * S(12) * 0.95, 1)} + 0.5\cdot ${F((B[12][1] - 0.85 * 2 * S(12) * 0.95) / 0.5, 1)} = ${F(B[12][1], 1)}`],
        ['The lender is safe; the company may still go bankrupt from a lack of cash. This is why it needs reserves beyond the line.', null],
      ]);
    }
    upd();
  }

  function vizLease(root) {
    const f = frame(root, 'Equipment leasing: rent plus residual value', 'A machine bought for 100 and leased out, rent at the end of each year.');
    const n = slider(f.ctr, { label: 'Years', min: 2, max: 10, step: 1, value: 5, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Yearly rent', min: 8, max: 40, step: 0.5, value: 20, format: n1 }, upd);
    const v = slider(f.ctr, { label: 'Residual value', min: 0, max: 70, step: 1, value: 30, format: n0 }, upd);
    const irr = (R, V) => { let a = -0.9, b = 2; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; let x = -100; for (let t = 1; t <= n.value; t++) x += R / (1 + m) ** t; x += V / (1 + m) ** n.value; if (x > 0) a = m; else b = m; } return (a + b) / 2; };
    function upd() {
      const y = irr(r.value, v.value), y0 = irr(r.value, 0), X = linspace(0, 70, 35).map(z => [z, irr(r.value, z)]);
      draw(f.plot, { height: 190, x: { domain: [0, 70], label: 'Residual value', format: n0 }, y: { domain: [Math.min(0, X[0][1]) - 0.02, X[X.length - 1][1] + 0.02], label: 'Yearly return', format: h0 }, series: [{ type: 'hline', value: 0, color: MUTED, dash: true }, { type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: [[v.value, y]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Return: <b>${h1(y)}</b></span><span>Without residual value: <b>${h1(y0)}</b></span>`;
      explain(f.calc, [
        ['Equation:', T`100 = \sum_{t=1}^{${n.value}}\frac{${F(r.value, 1)}}{(1+y)^t} + \frac{${v.value}}{(1+y)^{${n.value}}}\ \Rightarrow\ y = ${P(y, 1)}`],
        ['Rents alone return:', T`${n.value}\cdot ${F(r.value, 1)} = ${F(n.value * r.value, 0)}`],
        ['If the rents alone do not return the price, the investor is betting on the residual value: this is a risk of the asset’s market, not of credit.', null],
      ]);
    }
    upd();
  }

  function vizFact(root) {
    const f = frame(root, 'Factoring and trade finance: a small discount, a high yearly rate', 'Purchase of an invoice of 100, paid later by the customer.');
    const d = slider(f.ctr, { label: 'Discount', min: 0.005, max: 0.06, step: 0.0025, value: 0.02, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Days until payment', min: 15, max: 150, step: 5, value: 60, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Invoices not paid', min: 0, max: 0.03, step: 0.001, value: 0.003, format: p1 }, upd);
    const i = slider(f.ctr, { label: 'Days money lies idle between purchases', min: 0, max: 60, step: 5, value: 10, format: n0 }, upd);
    function upd() {
      const g = (1 - l.value) / (1 - d.value), one = (1 / (1 - d.value)) ** (365 / t.value) - 1, y = g ** (365 / (t.value + i.value)) - 1, X = linspace(15, 150, 60), Y = X.map(x => (1 / (1 - d.value)) ** (365 / x) - 1), top = Math.min(1, Math.max(...Y));
      draw(f.plot, { height: 190, x: { domain: [15, 150], label: 'Days until payment', format: n0 }, y: { domain: [0, top * 1.05], label: 'Yearly rate paid by the seller', format: p0 }, series: [{ type: 'line', data: X.map((x, k) => [x, Math.min(top, Y[k])]), color: C1, width: 3 }, { type: 'points', data: [[t.value, Math.min(top, one)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Yearly rate for the seller: <b>${p1(one)}</b></span><span>Return of the investor: <b>${h1(y)}</b></span>`;
      explain(f.calc, [
        ['Rate of the seller:', T`\left(\frac{1}{1 - ${F(d.value, 4)}}\right)^{365/${t.value}} - 1 = ${P(one, 1)}`],
        ['Investor: with losses and idle time:', T`\left(\frac{1 - ${F(l.value, 3)}}{1 - ${F(d.value, 4)}}\right)^{365/${t.value + i.value}} - 1 = ${P(y, 1)}`],
        ['The credit risk is that of the customer who pays, not of the seller. The largest losses come from forged or twice-sold invoices.', null],
      ]);
    }
    upd();
  }

  function vizTr(root) {
    const f = frame(root, 'Securitisation: who bears the loss?', 'Pool of 100 million car loans. Sizes of tranches are adjustable, the rest is the senior tranche.');
    const L = slider(f.ctr, { label: 'Loss of the pool', min: 0, max: 0.4, step: 0.005, value: 0.08, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'First-loss piece', min: 0.01, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Mezzanine tranche', min: 0.02, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const x = Math.min(L.value, e.value), y = Math.min(Math.max(L.value - e.value, 0), m.value), z = Math.max(0, L.value - e.value - m.value), S = 1 - e.value - m.value;
      const X = linspace(0, 0.4, 80);
      draw(f.plot, { height: 200, x: { domain: [0, 0.4], label: 'Loss of the pool', format: p0 }, y: { domain: [0, 1.03], label: 'Loss of the tranche', format: p0 }, legend: [{ label: 'first loss', color: C2 }, { label: 'mezzanine', color: C4 }, { label: 'senior', color: C1 }], series: [{ type: 'line', data: X.map(q => [q, Math.min(1, q / e.value)]), color: C2, width: 2 }, { type: 'line', data: X.map(q => [q, Math.min(1, Math.max(0, q - e.value) / m.value)]), color: C4, width: 3 }, { type: 'line', data: X.map(q => [q, Math.max(0, q - e.value - m.value) / S]), color: C1, width: 3 }, { type: 'vline', value: L.value, color: MUTED, dash: true }] });
      f.out.innerHTML = `<span>First loss: <b>${p0(x / e.value)}</b></span><span>Mezzanine: <b>${p0(y / m.value)}</b></span><span>Senior: <b>${p1(z / S)}</b></span>`;
      explain(f.calc, [
        ['First-loss piece:', T`\frac{\min(${P(L.value, 1)};\ ${P(e.value, 0)})}{${P(e.value, 0)}} = ${P(x / e.value, 0)}`],
        ['Mezzanine:', T`\frac{${P(y, 1)}}{${P(m.value, 0)}} = ${P(y / m.value, 0)}`],
        ['Senior is affected only above a loss of:', T`${P(e.value, 0)} + ${P(m.value, 0)} = ${P(e.value + m.value, 0)}`],
        ['The total loss is the same, only its distribution changes.', null],
      ]);
    }
    upd();
  }

  function vizAbs(root) {
    const f = frame(root, 'Prepayment and amortisation of a pool', 'Car loans of 100 million, 60 months, 8% yearly interest, equal instalments.');
    const c = slider(f.ctr, { label: 'CPR (yearly prepayment)', min: 0, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Yearly default rate', min: 0, max: 0.1, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const s = 1 - (1 - c.value) ** (1 / 12), k = 1 - (1 - d.value) ** (1 / 12), i = 0.08 / 12, run = (S, K) => { let b = 100, w = 0, tot = 0; const D = [[0, 100]]; for (let t = 1; t <= 60; t++) { const n = 61 - t, pmt = b * i / (1 - (1 + i) ** -n), sch = pmt - b * i, df = b * K, pre = (b - sch - df) * S; w += t * (sch + pre); tot += sch + pre; b = Math.max(0, b - sch - df - pre); D.push([t, b]); } return { D, wal: w / tot / 12 }; };
      const A = run(s, k), Z = run(0, 0);
      draw(f.plot, { height: 200, x: { domain: [0, 60], label: 'Month', format: n0 }, y: { domain: [0, 104], label: 'Outstanding (million)', format: n0 }, legend: [{ label: 'with prepayment', color: C1 }, { label: 'scheduled', color: MUTED }], series: [{ type: 'line', data: Z.D, color: MUTED, dash: true, width: 2 }, { type: 'line', data: A.D, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Monthly rate (SMM): <b>${p2(s)}</b></span><span>Average life: <b>${n2(A.wal)} years</b> (scheduled ${n2(Z.wal)})</span>`;
      explain(f.calc, [
        ['Monthly prepayment rate:', T`1 - (1 - ${F(c.value, 2)})^{1/12} = ${P(s, 3)}`],
        ['Monthly default rate in the same way:', T`1 - (1 - ${F(d.value, 3)})^{1/12} = ${P(k, 3)}`],
        ['Average life: average time weighted by the principal repaid:', T`\frac{\sum t\cdot \text{principal}_t}{12\cdot\sum\text{principal}_t} = ${F(A.wal, 2)}\text{ years}`],
        ['Car loans are refinanced less often when rates fall than mortgages are, so prepayment is more stable.', null],
      ]);
    }
    upd();
  }

  function vizRoy(root) {
    const f = frame(root, 'Royalties: buying a share of revenue', 'An investor pays 100 million for a share of the revenue of a medicine; sales grow until the peak, then the patent expires.');
    const p = slider(f.ctr, { label: 'Peak yearly sales (million)', min: 100, max: 1000, step: 25, value: 400, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Royalty rate', min: 0.01, max: 0.12, step: 0.005, value: 0.055, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years until patent expiry', min: 5, max: 14, step: 1, value: 10, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.05, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const cf = Array.from({ length: 15 }, (_, t) => t === 0 ? 0 : t <= n.value ? s.value * p.value * Math.min(1, 0.4 + 0.15 * t) : s.value * p.value * 0.1), pv = cf.reduce((a, x, t) => a + x / (1 + r.value) ** t, 0), tot = cf.reduce((a, x) => a + x, 0);
      draw(f.plot, { height: 180, x: { domain: [0, 14], label: 'Year', format: n0 }, y: { domain: [0, s.value * p.value * 1.12], label: 'Royalty income (million)', format: n1 }, series: [{ type: 'line', data: cf.map((x, t) => [t, x]).slice(1), color: C1, width: 3 }, { type: 'points', data: cf.map((x, t) => [t, x]).slice(1), color: C1, r: 4 }] });
      f.out.innerHTML = `<span>Total income: <b>${n0(tot)} million</b></span><span>Present value: <b>${n1(pv)} million</b></span><span>Against the price of 100: <b>${s1(pv - 100)}</b></span>`;
      explain(f.calc, [
        ['At the peak:', T`${P(s.value, 1)}\cdot ${p.value} = ${F(s.value * p.value, 1)}\text{ million a year}`],
        ['Present value:', T`\sum_{t=1}^{14}\frac{\text{royalty}_t}{${F(1 + r.value, 2)}^t} = ${F(pv, 1)}`],
        ['The risk is specific (competitor, side effect, patent dispute) and has little to do with the economy: this is why it is attractive in a portfolio.', null],
      ]);
    }
    upd();
  }

  const vizRisk = root => caseLab(root, 'Which risk is it?', '', [
    ['A trader pledged the same nickel in the same warehouse to three banks.', 1, '', 'Fraud: on-site checks, control of the warehouse.'],
    ['The registration of the lien expired, so another creditor overtakes the lender.', 2, '', 'Legal risk: perfection of the security interest.'],
    ['Winter coats must be sold in March.', 0, '', 'Collateral value: seasonal goods.'],
    ['When rates fall, borrowers refinance their loans.', 3, '', 'Prepayment.'],
    ['Half of the receivables are owed by a single department store.', 0, '', 'Concentration: usually a limit per customer.'],
    ['The servicer collecting the instalments goes bankrupt.', 1, '', 'Operational risk: backup servicer.'],
  ], ['Value of collateral', 'Operational, fraud', 'Legal', 'Prepayment']);

  KT.chapter({
    id: 'caia1pd/asset', level: 'C1',
    kicker: 'CAIA Level I · Private Debt · New chapter',
    title: 'Private Credit: Asset-Based Strategies',
    lead: 'Not “will the company survive?” but “how much do we get if it does not?” We lend against invoices, stocks, machines, car loans, and even medicines, calculate how much can be advanced safely, and see why fraud is a greater danger than falling prices.',
    tex: T`\text{base} = \sum_i \htmlClass{c-prem}{a_i}\,(C_i - \htmlClass{c-beta}{N_i})`,
    legend: [['c-prem', 'advance rate'], ['c-beta', 'ineligible collateral']],
    story: [
      ['as-base', '<path d="M12 56 V30 H36 V56 Z M46 56 V20 H70 V56 Z" fill="currentColor"/><path d="M80 56 V8 H104 V56" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Borrowing base', 'Loan follows the collateral'],
      ['as-coll', '<rect x="10" y="30" width="28" height="26" fill="currentColor"/><rect x="44" y="18" width="28" height="38" fill="var(--hero-accent)"/><circle cx="94" cy="38" r="17" fill="none" stroke="currentColor" stroke-width="5"/>', 'Types of collateral', 'Receivables, machines, pools'],
      ['as-spec', '<path d="M10 54 C34 50 40 12 66 12 S90 46 112 50" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Speciality finance', 'Leasing, factoring, royalties'],
      ['as-risk', '<path d="M60 6 L110 58 H10 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 24 V42 M60 48 V52" stroke="var(--hero-accent)" stroke-width="6"/>', 'Risks', 'Fraud, law, prepayment'],
    ],
    secs: [
      ['as-theory', 'Theory', 'Theory: the loan is as good as its collateral', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Asset-based lending (ABL)</b><p>Loan whose size depends on the value of the pledged assets.</p></div>
<div><b>Advance rate</b><p>Part of the collateral’s value that can be lent.</p></div>
<div><b>Borrowing base</b><p>Highest loan available at a given moment.</p></div>
<div><b>Eligible collateral</b><p>Collateral meeting the conditions (e.g. not overdue).</p></div>
<div><b>Lien</b><p>Lender’s right to the asset.</p></div>
<div><b>SPV</b><p>Bankruptcy-remote company that owns the assets.</p></div>
<div><b>ABS</b><p>Asset-backed security.</p></div>
<div><b>Speciality finance</b><p>Lending against unusual assets.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Lending against collateral is much older than the analysis of balance sheets. In Mesopotamia people lent against barley and silver; the <i>monti di pietà</i> of Italian towns in the 15th century were pawnshops for the poor. Factors of the cloth trade in London and New York bought the invoices of weavers, and became bankers. The pawnbroker’s question is still valid: not “who are you?”, but “what have you brought, and what will I sell it for?” <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>For a cash-flow loan the company’s survival is the question; for an asset-based one, the value of the collateral in the worst moment. So a loss-making trading company may get a safe loan, while a profitable software company may not. The lender’s protection is <b>mechanical</b>: the credit line is recalculated monthly or weekly from the reports. In return, administration is heavy, and everything depends on whether the collateral <b>exists</b>, is <b>ours</b>, and can be <b>sold</b>.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The collateral exists and the lien is valid.</b> The largest losses come from fraud and faulty registration, not from price changes.</p>
<p><b>2. It can be sold at about the estimated value.</b> If many sell at once, it cannot.</p>
<p><b>3. The sale to the SPV is a “true sale”.</b> If a court considers it a loan, the protection is lost.</p>
<p><b>4. Past prepayment and default continue.</b> CPR is only a unit of measure, not a forecast.</p>
</div>`],
      ['as-base', 'Borrowing base', 'The borrowing base', T`
<viz bb>
<div class="fgrid"><div class="fcard"><span class="flabel">Borrowing base</span>$$\sum_i a_i(C_i - N_i)$$</div><div class="fcard"><span class="flabel">Safe advance rate</span>$$a \le 1 - h - k - s$$</div></div>
<viz adv>
<viz cyc>
<p>For inventory the relevant value is not the book value but the <b>net orderly liquidation value</b> set by an appraiser. Customers’ payments often arrive in a <b>lockbox</b> controlled by the lender.</p>
<table class="t"><tr><th></th><th>Cash-flow loan</th><th>Asset-based loan</th></tr>
<tr><td>Source of repayment</td><td>EBITDA of the future</td><td>sale of collateral</td></tr>
<tr><td>Limit</td><td>multiple of EBITDA</td><td>borrowing base</td></tr>
<tr><td>Main covenant</td><td>leverage, coverage</td><td>reports, base, minimum liquidity</td></tr>
<tr><td>Typical borrower</td><td>stable profit, few assets</td><td>trade, manufacturing, volatile profit</td></tr>
<tr><td>Recovery</td><td>middle</td><td>high</td></tr></table>`],
      ['as-coll', 'Collateral', 'Types of collateral and securitisation', T`
<table class="t"><tr><th>Collateral</th><th>Usual advance</th><th>Peculiarity</th></tr>
<tr><td>Receivables</td><td>80–90%</td><td>quality of the customers, concentration, disputes</td></tr>
<tr><td>Finished goods</td><td>40–65%</td><td>fashion, season, brand</td></tr>
<tr><td>Raw materials</td><td>50–80%</td><td>exchange price, can be hedged</td></tr>
<tr><td>Machines, aircraft, ships</td><td>50–80%</td><td>secondary market, maintenance</td></tr>
<tr><td>Real estate</td><td>50–75%</td><td>slow sale</td></tr>
<tr><td>Consumer loan pools</td><td>70–95%</td><td>many small debtors: statistics</td></tr>
<tr><td>Fund stakes (NAV loan)</td><td>5–30%</td><td>valuation by the manager</td></tr></table>
<deal spv>
<viz tr>
<p><b>Credit enhancement:</b> subordination, overcollateralisation, reserve account, excess spread. <b>Two basic patterns:</b> amortising pools (car loans) repay continuously; <i>revolving</i> ones (credit cards) first buy new receivables, and then amortise, or early if quality deteriorates.</p>
<viz abs>
<p>For housing loans prepayment is the main question, for commercial mortgages default and refinancing at maturity: <a href="#/caia1ra/mortgages">Mortgages</a>, <a href="#/cfa1fi/abs">ABS (CFA)</a>.</p>`],
      ['as-spec', 'Speciality finance', 'Speciality finance', T`
<viz lease>
<viz fact>
<viz roy>
<table class="t"><tr><th>Area</th><th>Collateral</th><th>Main risk</th></tr>
<tr><td>Equipment and aircraft leasing</td><td>the asset itself</td><td>residual value, return of the asset</td></tr>
<tr><td>Factoring, trade finance</td><td>invoice, goods on the way</td><td>fraud, disputes</td></tr>
<tr><td>Royalties (medicine, music)</td><td>share of revenue</td><td>demand, patent, competitor</td></tr>
<tr><td>Litigation finance</td><td>share of a future award</td><td>all or nothing, long duration</td></tr>
<tr><td>Life settlements</td><td>death benefit of a policy</td><td>longevity, ethics</td></tr>
<tr><td>Consumer and platform lending</td><td>many small loans</td><td>economic cycle, regulation</td></tr></table>`],
      ['as-risk', 'Risks', 'Risks and protection', T`
<viz risk>
<table class="t"><tr><th>Risk</th><th>What does it mean?</th><th>Protection</th></tr>
<tr><td>Value of collateral</td><td>rapid fall in value</td><td>frequent appraisal, low advance rate, hedge</td></tr>
<tr><td>Operational, human</td><td>false invoices, double pledging</td><td>field examinations, lockbox, confirmation by customers</td></tr>
<tr><td>Legal</td><td>invalid or lower-ranking lien</td><td>registration, checking of rank, legal opinion</td></tr>
<tr><td>Concentration</td><td>one customer, one industry</td><td>limits in the base</td></tr>
<tr><td>Liquidation time</td><td>sale in a bad market</td><td>short maturity, margin</td></tr>
<tr><td>Prepayment</td><td>reinvestment at a lower rate</td><td>fee, tranching</td></tr></table>
<p><b>What does an investor ask the manager?</b> How often do you visit the collateral? Who appraises it? How many times has collateral been sold, and at what percentage of the estimate? What share of the team is legal and field staff?</p>`],
      ['as-prac', 'In practice', 'How is it done in practice? A loan to a sporting goods chain', T`
<ol class="steps">
<li><b>Request</b><p>Profit is around zero, inventory 60 million, receivables 8 million; the bank has terminated its line.</p></li>
<li><b>Field examination</b><span class="who">two examiners, one week</span><p>Random count in six shops: 97% of goods found; 9% older than a year.</p></li>
<li><b>Appraisal</b><span class="who">liquidation specialist</span><p>Net orderly liquidation value: 58% of the book value.</p></li>
<li><b>Terms</b><p>Advance: 85% of receivables, 85% of the liquidation value of inventory; reserve for rent owed. Base: 34 million.</p></li>
<li><b>Law</b><p>Registration of the lien; first rank before suppliers; lockbox agreement with the bank.</p></li>
<li><b>Weekly report</b><span class="who">analyst</span><p>Sales, inventory, base. In January the line shrinks by 6 million, as planned.</p></li>
<li><b>Trouble</b><p>Weak winter: base below the drawn loan; closing sale in 14 shops, the lender appoints an observer.</p></li>
<li><b>End</b><p>The chain is liquidated in eleven weeks: the lender receives 100%, bondholders 12%.</p></li>
</ol>`],
    ],
    deals: {
      spv: { w: 740, h: 270, aria: 'Securitisation through an SPV', nodes: { O: { x: 95, y: 130, label: 'Originator', sub: 'granted the loans', kind: 'mkt', w: 150 }, S: { x: 370, y: 130, label: 'SPV', sub: 'owns the loans', kind: 'me', w: 150 }, A: { x: 645, y: 60, label: 'Senior', sub: 'low coupon', kind: 'bank', w: 150 }, B: { x: 645, y: 200, label: 'Junior', sub: 'first loss', kind: 'bank', w: 150 } }, edges: [{ from: 'O', to: 'S', label: 'loans (sale)', color: 'c1', lane: 1 }, { from: 'S', to: 'O', label: 'price', color: 'c3', lane: 1 }, { from: 'S', to: 'A', label: 'first', color: 'c3' }, { from: 'S', to: 'B', label: 'last', color: 'c4' }], caption: 'If the originator goes bankrupt, its creditors cannot touch the loans of the SPV, provided that it was a real sale.' },
    },
    viz: { bb: vizBB, adv: vizAdv, cyc: vizCycle, tr: vizTr, abs: vizAbs, lease: vizLease, fact: vizFact, roy: vizRoy, risk: vizRisk },
    qa: [
      ['Why can a loan to a loss-making retailer be safer than one to a profitable software company?', 'The former is backed by marketable inventory and receivables, with a borrowing base that is recalculated frequently and shrinks with the collateral. The value of the software company is its future cash flow; in bankruptcy few saleable assets remain. In the first case the real questions are the genuineness of the collateral and the speed of sale.', ['marketable collateral', 'self-adjusting line', 'authenticity, speed']],
      ['How is an advance rate determined?', 'We start from the value in an orderly liquidation, deduct selling and legal costs, interest until the sale, and a safety margin. The more uncertain the value and the slower the sale, the lower the rate: for receivables from good customers around 85%, for inventory around 50%, for half-finished goods often zero.', ['liquidation value', 'costs, time, margin', 'differs by asset']],
      ['What is the role of a bankruptcy-remote SPV?', 'It separates the assets from their original owner. If the originator fails, its creditors have no access to them, so investors bear only the risk of the assets. This requires a true sale and independent governance; if a court requalifies the transaction as a loan, the protection is lost.', ['separation', 'risk of the assets only', 'true sale']],
      ['Which risks are peculiar to asset-based lending, and how are they mitigated?', 'Fraud (non-existent or doubly pledged collateral): field examinations, confirmations, lockbox. Legal risk: registration and rank of the lien. Decline in value: frequent appraisal, low advance rate, hedging. Concentration: limits. Liquidation time: margin and short maturity.', ['fraud', 'legal', 'value, concentration']],
      ['What does speciality finance offer a portfolio?', 'Returns that depend on specific events (patent, lawsuit, residual value of an aircraft) rather than on the economic cycle, hence low correlation; short duration in the case of factoring. In return: small, illiquid markets, demanding expertise, and possibly total losses in individual cases, so it needs diversification.', ['specific risk', 'low correlation', 'expertise, diversification']],
    ],
    probs: [
      ['Borrowing base', 'Receivables 24 million, of which 4 million are ineligible, advance rate 85%; inventory 10 million, 55%. A loan of 21 million is drawn. Free line? And if a further 5 million of receivables become overdue?', [
        ['Base', T`$$0.85\cdot 20 + 0.55\cdot 10 = 22.5$$`],
        ['Free', T`$$22.5 - 21 = 1.5\text{ million}$$`],
        ['After the overdue payments', T`$$0.85\cdot 15 + 5.5 = 18.25;\quad 2.75\text{ million to be repaid}$$`]]],
      ['Factoring', 'An invoice of 400,000 is bought at a 1.8% discount, paid in 45 days. Yearly rate?', [
        ['Per period', T`$$1/0.982 - 1 = 1.833\%$$`],
        ['Yearly', T`$$1.01833^{365/45} - 1 = 15.9\%$$`]]],
      ['Leasing', 'Aircraft engine: price 10 million, rent 1.6 million a year for 6 years, sold for 4 million at the end. Return? What if only 1 million is received?', [
        ['4 million', T`$$10 = \sum_{t=1}^{6}\frac{1.6}{(1+y)^t} + \frac{4}{(1+y)^6}\ \Rightarrow\ y = 7.8\%$$`],
        ['1 million', T`$$y = 1.6\%$$`]]],
      ['Monthly prepayment rate', 'CPR 18%. SMM? How much is prepaid from 250 million in a month (scheduled repayment 3 million)?', [
        ['SMM', T`$$1 - 0.82^{1/12} = 1.64\%$$`],
        ['Amount', T`$$1.64\%\cdot(250 - 3) = 4.05\text{ million}$$`]]],
      ['Tranches', 'Pool of 200 million: 160 senior, 30 mezzanine, 10 first loss. Losses 22 million. Loss of each tranche?', [
        ['First loss', T`$$10/10 = 100\%$$`],
        ['Mezzanine', T`$$12/30 = 40\%$$`],
        ['Senior', T`$$0$$`]]],
    ],
    mcq: [
      ['The limit of an asset-based loan is set by:', ['the borrowing base', 'an EBITDA multiple', 'the share price', 'the credit rating only'], 0, 'It is calculated from the eligible collateral times advance rates. Earnings would be decisive for a cash-flow loan.'],
      ['Receivables 10 million, 2 million ineligible, advance rate 80%. Available:', ['6.4 million', '8.0 million', '7.2 million', '10 million'], 0, '0.8 · 8.'],
      ['Which usually has the highest advance rate?', ['receivables from good customers', 'half-finished goods', 'fashion clothes', 'stakes in private equity funds'], 0, 'They soon turn into cash without further work. Fashion and half-finished goods can hardly be sold in an emergency.'],
      ['Why may the credit line shrink in a recession?', ['collateral decreases', 'the lender’s rating falls', 'interest is fixed', 'the SPV is dissolved'], 0, 'Sales fall, and so do receivables and stocks from which the limit is calculated, just when money is needed.'],
      ['A lockbox is:', ['an account controlled by the lender into which customers pay', 'a safe for gold', 'a covenant on leverage', 'a type of tranche'], 0, 'Payments first reduce the loan, and the borrower cannot divert them.'],
      ['CPR 12%. SMM is about:', ['1.06%', '1.00%', '12%', '0.12%'], 0, '1 − 0.88^(1/12).'],
      ['In factoring the credit risk is mainly that of:', ['the customer who owes the invoice', 'the seller’s shareholders', 'the state', 'the bank of the seller'], 0, 'The invoice has been sold, so what counts is whether the customer pays. The seller may itself be weak.'],
      ['The purpose of a true sale is:', ['isolation from the bankruptcy of the originator', 'higher interest', 'avoiding all taxes', 'a listing on the exchange'], 0, 'The assets then no longer belong to the bankruptcy estate, so the investors do not depend on the originator.'],
      ['Which is not credit enhancement?', ['higher prepayment', 'overcollateralisation', 'reserve account', 'subordination'], 0, 'Early repayment changes only the time of the cash flows. The other three absorb losses.'],
      ['In a leasing deal where rents do not cover the price, the decisive factor is:', ['residual value', 'the dividend', 'the base rate', 'currency'], 0, 'Part of the capital has to be recovered from the used asset at the end of the lease.'],
      ['The return of royalties on a medicine depends mostly on:', ['sales, patent, competitors', 'the stock index', 'the yield curve', 'property prices'], 0, 'Medicines are used regardless of the stock market. Competitors or loss of the patent, on the other hand, hit immediately.'],
      ['Most of the large losses of asset-based lenders arise from:', ['fraud and faulty liens', 'rising interest rates', 'early repayment', 'inflation'], 0, 'Typical cases are invented invoices or collateral pledged twice. This is why regular field examinations are necessary.'],
    ],
    sum: {
      formulas: [['borrowing base', T`$\sum a_i(C_i - N_i)$`, ''], ['advance rate', T`$1 - h - k - s$`, 'h: fall in value, k: costs, s: margin'], ['factoring', T`$(1-d)^{-365/n} - 1$`, 'n: days'], ['monthly prepayment', T`$SMM = 1-(1-CPR)^{1/12}$`, '']],
      mistakes: [['Book value = collateral.', 'What counts is the liquidation value.'], ['Collateral makes the borrower irrelevant.', 'Its honesty matters even more.'], ['A small discount is cheap money.', 'Calculate it for a year.'], ['Tranching reduces risk.', 'It only redistributes it.']],
      terms: [['field examination', 'on-site check of collateral and accounts'], ['net orderly liquidation value', 'net proceeds of an orderly sale'], ['originator', 'the one who granted the loans'], ['servicer', 'collects payments and handles arrears'], ['excess spread', 'interest of the pool above the coupons and costs'], ['NAV loan', 'loan against the portfolio of a private equity fund']],
      goals: [['Borrowing base', '<a href="#as-base">Part 1</a>, T1–T2, P1'], ['Collateral, securitisation', '<a href="#as-coll">Part 2</a>, T3, P4–P5'], ['Speciality finance', '<a href="#as-spec">Part 3</a>, T5, P2–P3'], ['Risks', '<a href="#as-risk">Part 4</a>, T4']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia1pd/cash">Cash-Flow-Based Strategies</a>. Next: <a href="#/caia1sp/structuring">Introduction to Structuring</a>.',
    },
    defs: { a: ['Advance rate', ''], C: ['Value of the collateral', ''], N: ['Ineligible part', 'For example receivables overdue for more than 90 days.'], h: ['Fall in value in a liquidation', ''], k: ['Costs of sale', ''], s: ['Safety margin', ''], d: ['Discount', ''], n: ['Days', ''], SMM: ['Single monthly mortality', 'Monthly prepayment rate.'], CPR: ['Conditional prepayment rate', 'Yearly prepayment rate.'], y: ['Yearly return', ''], t: ['Year', ''] },
    symbols: [['a_i', 'a'], ['a', 'a'], ['C_i', 'C'], ['N_i', 'N'], ['h', 'h'], ['k', 'k'], ['s', 's'], ['d', 'd'], ['n', 'n'], ['SMM', 'SMM'], ['CPR', 'CPR'], ['y', 'y'], ['t', 't']],
    terms: [['overcollateralisation', 'More assets than securities issued.'], ['reserve account', 'Cash set aside against losses.'], ['residual value', 'Value of the asset at the end of the lease.'], ['perfection', 'Registration that makes a lien effective against others.'], ['tranching', 'Division into slices of different rank.'], ['factoring', 'Purchase of invoices before they are due.']],
  });
})();
