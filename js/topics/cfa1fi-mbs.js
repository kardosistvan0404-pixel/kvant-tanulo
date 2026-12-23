/* CFA Level I · Fixed Income · Reading 65: Mortgage-Backed Security (MBS) Instrument and Market Features
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, table, linspace } = KT.tools;

  /* Pool of 100 with monthly payments for 30 years. cpr: yearly prepayment rate of the remaining balance. */
  function pool(w, cpr, n = 360) {
    const i = w / 12, s = 1 - (1 - cpr) ** (1 / 12), out = []; let b = 100;
    for (let t = 1; t <= n && b > 1e-9; t++) { const pay = b * i / (1 - (1 + i) ** -(n - t + 1)), it = b * i, sch = Math.min(b, pay - it), pre = (b - sch) * s; b -= sch + pre; out.push({ t, it, pr: sch + pre, b }); }
    return out;
  }
  const life = a => { let s = 0, w = 0; a.forEach(([t, x]) => { s += x * t / 12; w += x; }); return w ? s / w : 0; };

  function vizPrep(root) {
    const f = frame(root, 'Principal repaid year by year', 'Pool of 100, 30 years, loans at 5%. Compare what happens with what investors expected (8% a year).');
    const c = slider(f.ctr, { label: 'Yearly prepayment', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const Y = q => { const a = pool(0.05, q), y = Array(30).fill(0); a.forEach(x => { y[Math.floor((x.t - 1) / 12)] += x.pr; }); return y; }, A = Y(c.value), E = Y(0.08), L = life(pool(0.05, c.value).map(x => [x.t, x.pr])), L0 = life(pool(0.05, 0.08).map(x => [x.t, x.pr]));
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 30.5], label: 'Year', format: n0 }, y: { domain: [0, Math.max(...A, ...E) * 1.12], label: 'Principal repaid', format: n0 }, legend: [{ label: 'now', color: C1 }, { label: 'expected', color: C4 }], series: [...A.map((v, i) => ({ type: 'segment', from: [i + 1, 0], to: [i + 1, v], color: C1, width: 9 })), { type: 'line', data: E.map((v, i) => [i + 1, v]), color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Average life: <b>${n1(L)} years</b></span><span>Expected: <b>${n1(L0)} years</b></span><span>${L < L0 - 0.05 ? 'Contraction' : L > L0 + 0.05 ? 'Extension' : 'As expected'}</span>`;
      const i = 0.05 / 12, pay = 100 * i / (1 - (1 + i) ** -360), s = 1 - (1 - c.value) ** (1 / 12), sch = pay - 100 * i;
      explain(f.calc, [
        ['Scheduled monthly payment on 100:', T`100\cdot\frac{0.05/12}{1 - (1 + 0.05/12)^{-360}} = ${F(pay, 3)}`],
        ['Of this, interest and scheduled principal in the first month:', T`100\cdot\frac{0.05}{12} = ${F(100 * i, 3)},\qquad ${F(pay, 3)} - ${F(100 * i, 3)} = ${F(sch, 3)}`],
        ['Prepayment in one month, from the yearly rate:', T`1 - (1 - ${F(c.value)})^{1/12} = ${P(s, 2)}\ \Rightarrow\ ${F((100 - sch) * s, 3)}`],
        ['Average life: we weight the dates by the principal repaid.', T`${F(L, 1)}\ \text{years}`],
        [L < L0 - 0.05 ? 'The money comes back sooner. This happens typically when interest rates fall, so it can be reinvested only at lower rates.' : L > L0 + 0.05 ? 'The money comes back later. This happens typically when interest rates rise, so investors miss higher rates.' : 'Just as expected.', null],
      ]);
    }
    upd();
  }

  function vizLoan(root) {
    const f = frame(root, 'How risky is this mortgage?', 'Price of the house: 300 thousand. Term: 30 years. Other debt payments: 0.25 thousand a month.');
    const l = slider(f.ctr, { label: 'Loan (thousand)', min: 100, max: 295, step: 5, value: 240, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0.01, max: 0.1, step: 0.0025, value: 0.0525, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Gross monthly income (thousand)', min: 2, max: 12, step: 0.1, value: 5.2, format: n1 }, upd);
    const h = slider(f.ctr, { label: 'Change in house price', min: -0.4, max: 0.3, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const m = r.value / 12, pay = l.value * m / (1 - (1 + m) ** -360), V = 300 * (1 + h.value), ltv = l.value / V, dti = (pay + 0.25) / i.value;
      f.plot.innerHTML = bars([{ label: 'LTV', w: Math.min(88, 60 * ltv), color: ltv > 1 ? C2 : ltv > 0.8 ? C4 : C3, text: p0(ltv) }, { label: 'DTI', w: Math.min(88, 60 * dti), color: dti > 0.43 ? C2 : dti > 0.36 ? C4 : C3, text: p0(dti) }]);
      f.out.innerHTML = `<span>Equity of the owner: <b>${n0(V - l.value)}</b></span><span>${ltv > 1 ? 'Underwater: a strategic default may be tempting' : ltv <= 0.8 && dti <= 0.43 ? 'Like a prime loan' : 'Weaker loan'}</span>`;
      explain(f.calc, [
        ['Monthly payment:', T`${l.value}\cdot\frac{${F(r.value, 4)}/12}{1 - (1 + ${F(r.value, 4)}/12)^{-360}} = ${F(pay, 3)}`],
        ['Loan-to-value:', T`LTV = \frac{${l.value}}{300\cdot ${F(1 + h.value)}} = ${P(ltv, 1)}`],
        ['Debt-to-income:', T`DTI = \frac{${F(pay, 3)} + 0.25}{${F(i.value, 1)}} = ${P(dti, 1)}`],
        [ltv > 1 ? 'The loan is larger than the value of the house. If the loan is nonrecourse, the owner can hand over the key and owe nothing more.' : 'The more of their own money owners have in the house, the less they would like to lose it, and the more the lender recovers.', null],
      ]);
    }
    upd();
  }

  function vizSeq(root) {
    const f = frame(root, 'Sequential pay: one after the other', 'Pool of 100, loans at 5%. Principal goes to A until it has been repaid, then to B, finally to C.');
    const c = slider(f.ctr, { label: 'Yearly prepayment', min: 0, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Size of tranche A', min: 20, max: 60, step: 5, value: 40, format: n0 }, upd);
    function split(q) {
      const S = [a.value, 35, 65 - a.value], R = [[], [], []], left = S.slice(), B = [[], [], []];
      pool(0.05, q).forEach(x => { let p = x.pr; for (let k = 0; k < 3; k++) { const u = Math.min(left[k], p); left[k] -= u; p -= u; if (u > 0) R[k].push([x.t, u]); B[k].push([x.t / 12, left[k]]); } });
      return { R, B: B.map((b, k) => [[0, S[k]], ...b]), S };
    }
    function upd() {
      const X = split(c.value), lo = split(0.05), hi = split(0.3), nm = ['A', 'B', 'C'].filter((_, k) => X.S[k] > 0), col = [C3, C1, C2];
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 30], label: 'Year', format: n0 }, y: { domain: [0, 66], label: 'Principal still owed', format: n0 }, legend: nm.map((n, k) => ({ label: 'tranche ' + n, color: col[k] })), series: nm.map((_, k) => ({ type: 'line', data: X.B[k], color: col[k], width: 3 })) });
      f.out.innerHTML = nm.map((n, k) => `<span>Average life of ${n}: <b>${n1(life(X.R[k]))} years</b></span>`).join('');
      const z = pool(0.05, c.value), f12 = z.slice(0, 12).reduce((s, x) => s + x.pr, 0);
      explain(f.calc, [
        ['Principal received in the first year:', T`${F(f12, 1)}`],
        ['All of it goes to tranche A, B and C receive only interest:', T`${a.value} - ${F(Math.min(a.value, f12), 1)} = ${F(Math.max(0, a.value - f12), 1)}`],
        ['Average life if prepayment is 5%, and if it is 30%:', nm.map((n, k) => T`\text{${n}: } ${F(life(lo.R[k]), 1)} \to ${F(life(hi.R[k]), 1)}`).join(T`,\qquad `)],
        ['A is protected against extension: it is repaid first in any case. C is protected against contraction: it gets nothing until the others are repaid. The total risk has not changed.', null],
      ]);
    }
    upd();
  }

  function vizPac(root) {
    const f = frame(root, 'PAC and support tranche', 'The PAC gets what the pool surely repays between two speeds. The support tranche takes the surplus or the shortfall.');
    const c = slider(f.ctr, { label: 'Yearly prepayment', min: 0, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd);
    const lo = slider(f.ctr, { label: 'Lower limit', min: 0.02, max: 0.1, step: 0.01, value: 0.06, format: p0 }, upd);
    const hi = slider(f.ctr, { label: 'Upper limit', min: 0.15, max: 0.35, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const A = pool(0.05, lo.value), B = pool(0.05, hi.value), sch = A.map((x, i) => Math.min(x.pr, B[i] ? B[i].pr : 0)), tot = sch.reduce((a, b) => a + b, 0);
      const run = q => { let due = 0, p = tot, s = 100 - tot; const RP = [], RS = []; pool(0.05, q).forEach((x, i) => { due += sch[i] || 0; let u = Math.min(x.pr, p, Math.max(0, due)); const v = Math.min(s, x.pr - u); u = Math.min(p, x.pr - v); due -= u; p -= u; s -= v; RP.push([x.t, u]); RS.push([x.t, v]); }); return [life(RP), life(RS)]; };
      const X = linspace(0, 0.5, 26), R = X.map(run), z = run(c.value);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 0.5], label: 'Yearly prepayment', format: p0 }, y: { domain: [0, Math.max(...R.map(r => r[1])) + 2], label: 'Average life (years)', format: n0 }, legend: [{ label: 'PAC', color: C3 }, { label: 'support', color: C2 }, { label: 'limits', color: MUTED }], series: [{ type: 'vline', value: lo.value, color: MUTED }, { type: 'vline', value: hi.value, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, R[i][0]]), color: C3, width: 3 }, { type: 'line', data: X.map((x, i) => [x, R[i][1]]), color: C2, width: 3 }, { type: 'points', data: [[c.value, z[0]]], color: C3, r: 7 }, { type: 'points', data: [[c.value, z[1]]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>PAC: <b>${n1(z[0])} years</b></span><span>Support: <b>${n1(z[1])} years</b></span><span>Size of the PAC: <b>${n0(tot)}</b> of 100</span>`;
      explain(f.calc, [
        ['Schedule: in every month the smaller one of the principal repaid at the two limits. In the first month:', T`\min(${F(A[0].pr, 3)};\ ${F(B[0].pr, 3)}) = ${F(sch[0], 3)}`],
        ['Added up for 360 months this is the size of the PAC, the rest is the support tranche:', T`${F(tot, 1)}\quad\text{and}\quad ${F(100 - tot, 1)}`],
        [c.value > hi.value + 1e-9 ? 'Faster than the upper limit: the support tranche disappears early, and afterwards the PAC receives the surplus as well. Its life becomes shorter.' : c.value < lo.value - 1e-9 ? 'Slower than the lower limit: there is not enough principal even for the schedule, so the life of the PAC is extended.' : 'Within the limits: the life of the PAC does not change, all the uncertainty is with the support tranche.', null],
      ]);
    }
    upd();
  }

  function vizIo(root) {
    const f = frame(root, 'Interest only and principal only', 'Pool of 100 at 5%. If market rates fall, borrowers refinance and prepayment speeds up. Prices compared with rates of 5%.');
    const r = slider(f.ctr, { label: 'Market interest rate', min: 0.02, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    const cpr = y => 0.04 + 0.36 / (1 + Math.exp(180 * (y - 0.0425))), V = y => { let i = 0, p = 0; pool(0.05, cpr(y)).forEach(x => { const d = (1 + y / 12) ** -x.t; i += x.it * d; p += x.pr * d; }); return [i, p]; };
    function upd() {
      const X = linspace(0.02, 0.08, 40), R = X.map(V), b = V(0.05), z = V(r.value);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0.02, 0.08], label: 'Market interest rate', format: p0 }, y: { domain: [0, 120], label: 'Value', format: n0 }, legend: [{ label: 'IO', color: C4 }, { label: 'PO', color: C1 }, { label: 'together (pass-through)', color: C3 }], series: [{ type: 'line', data: X.map((x, i) => [x, R[i][0]]), color: C4, width: 3 }, { type: 'line', data: X.map((x, i) => [x, R[i][1]]), color: C1, width: 3 }, { type: 'line', data: X.map((x, i) => [x, R[i][0] + R[i][1]]), color: C3, width: 3 }, { type: 'points', data: [[r.value, z[0]]], color: C4, r: 7 }, { type: 'points', data: [[r.value, z[1]]], color: C1, r: 7 }, { type: 'points', data: [[r.value, z[0] + z[1]]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Prepayment: <b>${p0(cpr(r.value))}</b></span><span>IO: <b>${n1(z[0])}</b></span><span>PO: <b>${n1(z[1])}</b></span>`;
      explain(f.calc, [
        ['Change in the value of the IO, compared with 5%:', T`${F(z[0], 1)} - ${F(b[0], 1)} = ${F(z[0] - b[0], 1)}`],
        ['Of the PO:', T`${F(z[1], 1)} - ${F(b[1], 1)} = ${F(z[1] - b[1], 1)}`],
        ['The whole pool:', T`${F(z[0], 1)} + ${F(z[1], 1)} = ${F(z[0] + z[1], 1)}`],
        [r.value < 0.05 ? 'With lower rates principal comes back fast: good for the PO, bad for the IO, because there is less left to pay interest on.' : r.value > 0.05 ? 'With higher rates principal stays in longer. The PO loses. The IO typically gains, since it collects interest for longer: a rare fixed-income security whose price can rise with rates.' : 'Starting point.', null],
        ['Look at the green curve: with falling rates it flattens. This is negative convexity.', null],
      ]);
    }
    upd();
  }

  function vizCm(root) {
    const f = frame(root, 'Office building with a balloon', 'Loan of 60 (million), interest 5.5%, amortization over 25 years, but maturity in 10. Can it be refinanced?');
    const n = slider(f.ctr, { label: 'Net operating income', min: 2, max: 10, step: 0.1, value: 6.4, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Yield at which the building is valued', min: 0.04, max: 0.12, step: 0.0025, value: 0.07, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Largest LTV of the new lender', min: 0.4, max: 0.8, step: 0.05, value: 0.65, format: p0 }, upd);
    function upd() {
      const i = 0.055, D = 60 * i / (1 - (1 + i) ** -25), B = D * (1 - (1 + i) ** -15) / i, V = n.value / c.value, ds = n.value / D, N = V * m.value, k = 88 / Math.max(V, 60);
      f.plot.innerHTML = bars([{ label: 'Value of the building', w: V * k, color: C3, text: n1(V) }, { label: 'Balloon in year 10', w: B * k, color: C2, text: n1(B) }, { label: 'New loan available', w: N * k, color: C1, text: n1(N) }]);
      f.out.innerHTML = `<span>DSCR: <b>${n2(ds)}</b></span><span>LTV today: <b>${p0(60 / V)}</b></span><span>${N >= B ? 'Can be refinanced' : `Missing: <b>${n1(B - N)}</b>`}</span>`;
      explain(f.calc, [
        ['Yearly debt service (as if it were repaid over 25 years):', T`60\cdot\frac{0.055}{1 - 1.055^{-25}} = ${F(D)}`],
        ['Coverage:', T`DSCR = \frac{${F(n.value, 1)}}{${F(D)}} = ${F(ds)}`],
        ['What is still owed after 10 years: present value of the remaining 15 payments.', T`${F(D)}\cdot\frac{1 - 1.055^{-15}}{0.055} = ${F(B, 1)}`],
        ['Value of the building, and the new loan based on it:', T`\frac{${F(n.value, 1)}}{${P(c.value, 2)}} = ${F(V, 1)},\qquad ${P(m.value, 0)}\cdot ${F(V, 1)} = ${F(N, 1)}`],
        [N >= B ? 'The new loan is enough for the balloon.' : 'It is not enough. The owner pays the difference, or defaults. The lender often extends the loan: for investors this is extension risk.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fi/mbs',
    kicker: 'CFA Level I · Fixed Income · Reading 65',
    title: 'Mortgage-Backed Securities',
    lead: 'If you have a mortgage, you may repay it sooner whenever you like. For you this is freedom, for the owner of the loan a permanent uncertainty: when will the money arrive? It comes back sooner exactly when it can be reinvested only badly. Mortgage-backed securities are all about this question. This chapter shows how the risk can be divided among those who dislike early, and those who dislike late repayment.',
    story: [
      ['mb-prep', '<path d="M12 52 H110 M20 52 V20 M34 52 V28 M48 52 V34 M62 52 V40 M76 52 V44 M90 52 V47" stroke="currentColor" stroke-width="6"/><path d="M56 12 L34 12 M42 5 L33 12 L42 19" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Prepayment', 'Too soon, too late'],
      ['mb-loan', '<path d="M22 54 V30 L60 8 L98 30 V54 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M50 54 V38 H70 V54" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'The loan', 'LTV and DTI'],
      ['mb-cmo', '<path d="M12 12 H48 V26 H12 Z M42 28 H78 V42 H42 Z M72 44 H108 V58 H72 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 12 H48 V26 H12 Z" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'CMO', 'Who is repaid first?'],
      ['mb-cmbs', '<path d="M22 56 V14 H52 V56 M52 56 V26 H78 V56" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="96" cy="30" r="12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M96 42 V56" stroke="var(--hero-accent)" stroke-width="2"/>', 'CMBS', 'Office and balloon'],
    ],
    secs: [
      ['mb-theory', 'Theory', 'Theory: the right of the borrower', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Mortgage loan</b><p>Loan with real estate as collateral.</p></div>
<div><b>RMBS / CMBS</b><p>Security backed by residential / commercial mortgages.</p></div>
<div><b>Prepayment</b><p>Principal repaid above the schedule: moving, refinancing, inheritance.</p></div>
<div><b>Contraction risk</b><p>Money comes back sooner than expected.</p></div>
<div><b>Extension risk</b><p>Money comes back later than expected.</p></div>
<div><b>Pass-through</b><p>Every investor gets the same proportional slice of every payment.</p></div>
<div><b>CMO</b><p>Collateralized mortgage obligation: tranches made of pass-throughs.</p></div>
<div><b>Average life</b><p>In how many years, on average, is the principal repaid?</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1970 <b>Ginnie Mae</b>, a US government agency, guaranteed the first pass-through security. It sold well, but insurers and pension funds complained: they had bought a 30-year security, but nobody could tell them when the money would arrive, since any homeowner could repay whenever they liked. In 1983 <b>Freddie Mac</b> therefore issued the first CMO, with three tranches one after the other. Same loans, same cash flow, only a different order. Those who wanted short securities bought the first tranche, those who wanted long ones the last. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the investor has sold an option</h3>
<p>The borrower may repay at any time. So the investor has in effect a <b>callable bond</b>. If rates fall, the loan is “called”, so the price hardly rises. If they rise, borrowers keep their cheap loans, so the duration becomes longer just when this hurts. In both cases the result is worse than with an ordinary bond: <b>negative convexity</b>. In return, the security pays a higher yield.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Prepayments can be forecast.</b> From interest rates, the age of the loan, the season. The price contains a forecast, and the risk is the difference from this.</p>
<p><b>2. Borrowers act rationally, but slowly.</b> Many do not refinance even if it would be worth it. Therefore the call is not as sharp as with a company.</p>
<p><b>3. In an agency RMBS there is no credit risk.</b> The guarantee covers losses, so only timing is uncertain. This does not apply to non-agency ones.</p>
<p><b>4. Tranching does not create value from nothing.</b> The total prepayment risk stays the same. The benefit is that everybody gets the kind they can bear.</p>
</div>`],
      ['mb-prep', 'Prepayment', 'Prepayment risk and time tranching', T`
<viz prep>
<table class="t"><tr><th></th><th>Interest rates fall</th><th>Interest rates rise</th></tr>
<tr><td>What do borrowers do?</td><td>refinance at the lower rate</td><td>keep their cheap loans</td></tr>
<tr><td>Prepayment</td><td>faster</td><td>slower</td></tr>
<tr><td>Risk</td><td><b>contraction</b></td><td><b>extension</b></td></tr>
<tr><td>Why is it bad?</td><td>money has to be reinvested at low rates; the price rises little</td><td>money is stuck at a low rate; the later cash flow is discounted at a higher rate</td></tr></table>
<p>With <b>time tranching</b> classes with different maturities are made. The first ones are protected more against extension, the last ones against contraction. Do not mix it up with <b>credit tranching</b>, which divides losses. The two are often used together.</p>`],
      ['mb-loan', 'The loan', 'Residential mortgage loans', T`
<viz loan>
<div class="fgrid">
<div class="fcard"><span class="flabel">Loan-to-value</span>$$LTV = \frac{\text{loan}}{\text{value of the property}}$$</div>
<div class="fcard"><span class="flabel">Debt-to-income</span>$$DTI = \frac{\text{monthly debt payments}}{\text{monthly gross income}}$$</div>
</div>
<div class="compare">
<div><b>Prime</b><p>Good credit history, low LTV and DTI, first lien.</p></div>
<div><b>Subprime</b><p>Weaker borrower, higher LTV or DTI, or a claim lower in the order.</p></div>
</div>
<table class="t"><tr><th>Feature</th><th>What does it mean?</th></tr>
<tr><td><b>Prepayment penalty</b></td><td>the borrower compensates the lender for early repayment. Common in Europe, rare in the USA</td></tr>
<tr><td><b>Recourse loan</b></td><td>if the price of the house is not enough, the lender may claim the rest from other assets. Typical in Europe</td></tr>
<tr><td><b>Nonrecourse loan</b></td><td>only the house serves as collateral. If the house is worth less than the loan (underwater), a <b>strategic default</b> is tempting</td></tr>
<tr><td><b>Foreclosure</b></td><td>the lender takes over the property, and sells it</td></tr></table>`],
      ['mb-pass', 'Pass-through', 'Residential mortgage-backed securities', T`
<deal pass>
<div class="compare">
<div><b>Agency RMBS</b><p>Guaranteed by the government, or by a <b>government-sponsored enterprise</b> (GSE). The guarantee of a GSE is not the same as that of the state. Loans have to meet minimum standards.</p></div>
<div><b>Non-agency RMBS</b><p>Issued by private institutions without such a guarantee. Therefore it needs credit enhancement: tranches, insurance, letters of credit. Those made of subprime loans were at the centre of the 2007–2009 crisis.</p></div>
</div>
<h3>Mortgage pass-through security</h3>
<p>Investors receive the monthly payments of the pool in proportion to their share, minus fees. The <b>pass-through rate</b> (net coupon) is therefore lower than the average interest of the loans.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Weighted average maturity</span>$$WAM = \sum_i w_i\cdot \text{remaining term}_i$$</div>
<div class="fcard"><span class="flabel">Weighted average coupon</span>$$WAC = \sum_i w_i\cdot \text{interest rate}_i$$</div>
</div>
<p>The weights $w_i$ are based on the <b>current</b> balance, not on the original loan amount.</p>
<table class="t"><tr><th>Loan</th><th>Balance</th><th>Months left</th><th>Interest</th></tr>
<tr><td>1</td><td>150</td><td>240</td><td>4.5%</td></tr><tr><td>2</td><td>250</td><td>300</td><td>5.2%</td></tr><tr><td>3</td><td>100</td><td>120</td><td>3.9%</td></tr></table>
$$WAM = 0.3\cdot 240 + 0.5\cdot 300 + 0.2\cdot 120 = 246\ \text{months}$$
$$WAC = 0.3\cdot 4.5\% + 0.5\cdot 5.2\% + 0.2\cdot 3.9\% = 4.73\%$$`],
      ['mb-cmo', 'CMO', 'Collateralized mortgage obligations', T`
<viz seq>
<viz pac>
<table class="t"><tr><th>Tranche</th><th>What does it get?</th><th>For whom?</th></tr>
<tr><td><b>Sequential pay</b></td><td>principal in a given order</td><td>first: short investors; last: long ones</td></tr>
<tr><td><b>PAC</b> (planned amortization class)</td><td>principal according to a schedule, as long as speed stays within the limits</td><td>who wants predictability; lower yield</td></tr>
<tr><td><b>Support</b></td><td>whatever is above or missing from the schedule of the PAC</td><td>who bears uncertainty for a higher yield</td></tr>
<tr><td><b>Z-tranche</b> (accrual)</td><td>no interest for a time: it is added to principal; usually the last one</td><td>long-term investor without reinvestment risk</td></tr>
<tr><td><b>PO</b> (principal only)</td><td>only principal, bought at a discount</td><td>wins if rates fall, and prepayment accelerates</td></tr>
<tr><td><b>IO</b> (interest only)</td><td>only interest</td><td>loses if rates fall, and prepayment accelerates</td></tr>
<tr><td><b>Floater / inverse floater</b></td><td>coupon moves with / against the reference rate, often with a cap and a floor</td><td>banks / those who expect falling rates</td></tr>
<tr><td><b>Residual</b></td><td>what is left after all others</td><td>like an equity tranche</td></tr></table>
<viz io>`],
      ['mb-cmbs', 'CMBS', 'Commercial mortgage-backed securities', T`
<p>The pool consists of loans on income-producing property: apartment buildings, offices, warehouses, shopping centres, hotels. There are few loans, sometimes only one, so diversification is weaker. The loan is served by the tenants. Loans are usually nonrecourse, so we analyse <b>the property</b>, not the borrower.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Debt service coverage</span>$$DSCR = \frac{NOI}{\text{debt service}}$$<p>Higher is better.</p></div>
<div class="fcard"><span class="flabel">Loan-to-value</span>$$LTV = \frac{\text{loan}}{\text{current value}}$$<p>Lower is better.</p></div>
</div>
<p>NOI: rents minus cash operating costs, minus a replacement reserve for the wear of the building. The regular income from the collateral pool plays the role that WAC plays in an RMBS.</p>
<h3>Call protection</h3>
<table class="t"><tr><th>Level</th><th>Form</th></tr>
<tr><td rowspan="3">Loan</td><td><b>Lockout:</b> no prepayment is allowed for 2–5 years</td></tr>
<tr><td><b>Penalty points:</b> 1 point = 1% of the principal prepaid</td></tr>
<tr><td><b>Defeasance:</b> the borrower buys government securities that pay the remaining instalments; so the property becomes free, but the cash flow does not change</td></tr>
<tr><td>Structure</td><td>sequential tranches, as in a CMO</td></tr></table>
<h3>Balloon risk</h3>
<viz cm>`],
      ['mb-prac', 'In practice', 'How is it done in practice? An insurer chooses a tranche', T`
<p>An insurer has to pay annuities in 5 to 8 years. The manager would like more yield than government bonds offer, but no credit risk.</p>
<ol class="steps">
<li><b>Only agency RMBS</b><span class="who">rules</span><p>Credit risk is thus excluded, timing remains.</p></li>
<li><b>Pass-through?</b><span class="who">analyst</span><p>Average life 7.5 years at the expected speed, but 4 if rates fall by one point, and 10.5 if they rise by one. Too uncertain.</p></li>
<li><b>CMO</b><p>In the same pool there is a PAC with an average life of 6.4 years, protected between yearly speeds of 7% and 22%.</p></li>
<li><b>Price of certainty</b><p>The PAC yields 0.8 points above government bonds, the pass-through 1.2, the support tranche 1.9.</p></li>
<li><b>Stress</b><span class="who">risk manager</span><p>At 35% speed the support tranche would run out after three years, and the PAC would shorten to 4.6 years. They can live with this.</p></li>
<li><b>Purchase</b><p>PAC for 40 million. The support tranche is bought by a hedge fund.</p></li>
<li><b>Monitoring</b><p>Every month: actual speed, and how much is left of the support tranche. This is the “fuel gauge” of the protection.</p></li>
</ol>`],
    ],
    deals: {
      pass: { w: 720, h: 240, aria: 'Cash flow of a mortgage pass-through', nodes: { B: { x: 95, y: 70, label: 'Homeowners', sub: 'interest at WAC', kind: 'mkt', w: 140 }, P: { x: 365, y: 70, label: 'Pool (trust)', sub: 'servicer, guarantor', kind: 'me', w: 150 }, I: { x: 625, y: 70, label: 'Investors', sub: 'pass-through rate', kind: 'bank', w: 140 }, F: { x: 365, y: 190, label: 'Fees', sub: 'servicing, guarantee', kind: 'mkt', w: 150 } }, edges: [{ from: 'B', to: 'P', label: '5.2%', color: 'c3' }, { from: 'P', to: 'I', label: '4.7%', color: 'c1' }, { from: 'P', to: 'F', label: '0.5%', color: 'c4', dash: true }], caption: 'Interest, scheduled principal and prepayments all flow through. Fees explain why investors get less interest than homeowners pay.' },
    },
    viz: { prep: vizPrep, loan: vizLoan, seq: vizSeq, pac: vizPac, io: vizIo, cm: vizCm },
    qa: [
      ['What are contraction and extension risk, and why are both unfavourable?', 'Contraction risk is that prepayments are faster than expected. This happens when interest rates fall, so investors get their money back when it can be reinvested only at low rates, and the price rises less than that of an ordinary bond. Extension risk is that prepayments are slower, typically when rates rise. Then money is stuck in a low-coupon security, and later cash flows are discounted at a higher rate. Both come from the prepayment option of the borrower.', ['faster / slower', 'rates fall / rise', 'reinvestment', 'negative convexity']],
      ['How does sequential pay tranching distribute prepayment risk?', 'All tranches receive interest, but every principal payment, scheduled or prepaid, goes to the first tranche until it is fully repaid, then to the second, and so on. The first tranche has a short average life and relatively more protection against extension risk. The last tranche receives principal late and is protected more against contraction risk. The total prepayment risk of the pool does not change.', ['order of principal', 'short tranche: extension', 'long tranche: contraction', 'redistribution']],
      ['How does a PAC tranche work together with its support tranche?', 'A PAC receives principal according to a schedule as long as prepayment speeds stay within a predetermined range. If prepayments are faster, the support tranche takes the surplus. If they are slower, payments to the support tranche are held back, so that the schedule of the PAC can be met. Thus both contraction and extension risk of the PAC fall, while those of the support tranche rise. The protection is limited: outside the range, or after the support has been repaid, the PAC is affected too.', ['schedule', 'range', 'support absorbs both', 'limits']],
      ['How do falling interest rates affect PO and IO securities?', 'Falling rates speed up prepayments. The PO investor paid a discounted price for principal, and now gets it sooner, and it is even discounted at a lower rate, so the PO gains. The IO investor receives interest on the outstanding principal only, and this melts away faster, so the IO loses. When rates rise, the effects are the opposite.', ['faster prepayment', 'PO gains', 'IO loses', 'opposite with rising rates']],
      ['Why do we analyse the property and not the borrower with a CMBS, and by which ratios?', 'Commercial mortgages are usually nonrecourse and are repaid from the rents of the property. If these are not enough, the lender can turn only to the building. The debt service coverage ratio, NOI divided by debt service, shows whether the income is enough for the payments: higher is safer. Loan-to-value shows whether the price of the building covers the loan: lower is safer. Since there are few loans in the pool, each one matters.', ['nonrecourse', 'DSCR', 'LTV', 'concentration']],
      ['What is balloon risk, and what kind of risk is it for the investor?', 'Commercial mortgages are usually not fully amortized, so a large principal payment is due at maturity. The borrower normally refinances it. If this is not possible, because rents or property values have fallen or rates have risen, the borrower defaults. The lender often extends the loan in a workout period with modified terms. As the money arrives later, balloon risk is a form of extension risk.', ['not fully amortized', 'refinancing', 'workout period', 'extension risk']],
    ],
    probs: [
      ['LTV and DTI', 'Price of the house 420,000, loan 315,000, interest rate 6%, 30 years, monthly payments. Yearly gross income 84,000, no other debts. How much are LTV and DTI?', [
        ['LTV', T`$$\frac{315{,}000}{420{,}000} = 75\%$$`],
        ['Monthly payment', T`$$315{,}000\cdot\frac{0.005}{1 - 1.005^{-360}} = 1{,}888.58$$`],
        ['Monthly income', T`$$\frac{84{,}000}{12} = 7{,}000$$`],
        ['DTI', T`$$\frac{1{,}888.58}{7{,}000} = 27.0\%$$`]]],
      ['WAM and WAC', 'Loans: balance 80, 180 months, 6.0%; balance 200, 330 months, 5.0%; balance 120, 270 months, 5.5%. Fees are 0.6%. How much are WAM, WAC and the pass-through rate?', [
        ['Weights', T`$$\frac{80}{400} = 0.2,\quad \frac{200}{400} = 0.5,\quad \frac{120}{400} = 0.3$$`],
        ['WAM', T`$$0.2\cdot 180 + 0.5\cdot 330 + 0.3\cdot 270 = 282\ \text{months}$$`],
        ['WAC', T`$$0.2\cdot 6.0\% + 0.5\cdot 5.0\% + 0.3\cdot 5.5\% = 5.35\%$$`],
        ['Pass-through rate', T`$$5.35\% - 0.6\% = 4.75\%$$`]]],
      ['Sequential pay', 'Tranches: A 60 (coupon 3%), B 40 (coupon 4%). In year 1 the pool repays principal of 25, in year 2 45. How much principal and interest do A and B get in these years? (Yearly payments.)', [
        ['Year 1', T`$$A: 25 + 60\cdot 3\% = 26.8,\qquad B: 0 + 40\cdot 4\% = 1.6$$`],
        ['Principal left in A', T`$$60 - 25 = 35$$`],
        ['Year 2', T`$$A: 35 + 35\cdot 3\% = 36.05,\qquad B: (45 - 35) + 40\cdot 4\% = 11.6$$`],
        ['Left in B', T`$$40 - 10 = 30$$`]]],
      ['Commercial mortgage', 'A warehouse has rents of 9.0, cash operating costs of 2.6 and a replacement reserve of 0.4 (million). Its value is 80, the loan is 52, the yearly debt service 4.0. How much are DSCR and LTV? What NOI brings DSCR down to 1.25?', [
        ['NOI', T`$$9.0 - 2.6 - 0.4 = 6.0$$`],
        ['DSCR and LTV', T`$$\frac{6.0}{4.0} = 1.5,\qquad \frac{52}{80} = 65\%$$`],
        ['Limit', T`$$1.25\cdot 4.0 = 5.0$$ So NOI may fall by 16.7%.`]]],
      ['Z-tranche', 'A Z-tranche has a principal of 50 and a coupon of 4.5%. How much is owed after a 6-year accrual period (yearly compounding)?', [
        ['Principal grows with unpaid interest', T`$$50\cdot 1.045^6 = 65.11$$`],
        ['Interest from now on', T`$$65.11\cdot 4.5\% = 2.93\ \text{in the first year}$$`]]],
    ],
    mcq: [
      ['Interest rates fall. The owner of a pass-through faces mainly:', ['extension risk', 'contraction risk', 'credit risk'], 1, 'Borrowers refinance.'],
      ['The first tranche of a sequential CMO is protected relatively more against:', ['extension risk', 'contraction risk', 'both equally'], 0, 'It gets every principal payment first.'],
      ['Loan 260, value of the house 325. LTV:', ['65%', '80%', '125%'], 1, '260/325.'],
      ['With which loan is a strategic default more likely?', ['Recourse', 'Nonrecourse', 'Prime'], 1, 'The lender may claim only the house.'],
      ['The pass-through rate is:', ['higher than WAC', 'lower than WAC', 'equal to WAC'], 1, 'Fees are deducted.'],
      ['WAM and WAC are weighted by:', ['the original loan amount', 'the current balance', 'the number of loans'], 1, 'Outstanding principal.'],
      ['In a CMO the support tranche:', ['has less prepayment risk than the PAC', 'has more prepayment risk than the PAC', 'has no prepayment risk'], 1, 'It absorbs both directions.'],
      ['Which one gains if prepayments accelerate?', ['IO', 'PO', 'Neither'], 1, 'Discounted principal arrives sooner.'],
      ['A Z-tranche in the accrual period:', ['pays interest in cash', 'adds interest to principal', 'pays principal only'], 1, 'Its balance grows.'],
      ['Non-agency RMBS compared with agency RMBS:', ['have a government guarantee', 'need credit enhancement', 'must not have tranches'], 1, 'Because there is no guarantee.'],
      ['Buying government securities that cover the remaining payments of a commercial mortgage is:', ['lockout', 'defeasance', 'a balloon payment'], 1, 'The cash flow for investors is unchanged.'],
      ['Which change makes a commercial mortgage safer?', ['Higher DSCR and lower LTV', 'Lower DSCR and lower LTV', 'Higher DSCR and higher LTV'], 0, 'More income, more collateral.'],
    ],
    sum: {
      formulas: [
        ['loan-to-value', T`$LTV = \dfrac{\text{loan}}{\text{property value}}$`, 'lower is safer'],
        ['debt-to-income', T`$DTI = \dfrac{\text{monthly debt payments}}{\text{gross monthly income}}$`, 'lower is safer'],
        ['monthly payment', T`$PMT = PV\cdot\dfrac{r/12}{1 - (1 + r/12)^{-n}}$`, T`$n$ in months`],
        ['average maturity, coupon', T`$WAM = \sum w_i\, M_i,\quad WAC = \sum w_i\, c_i$`, 'weights: current balance'],
        ['net coupon', T`$WAC - \text{fees}$`, 'pass-through rate'],
        ['debt service coverage', T`$DSCR = \dfrac{NOI}{\text{debt service}}$`, 'higher is safer'],
      ],
      mistakes: [['Mixing up contraction and extension.', 'Rates down: contraction. Rates up: extension.'], ['Thinking a PAC is riskless.', 'It is protected only within the limits, and while the support tranche lasts.'], ['Mixing up time and credit tranching.', 'One divides timing, the other losses.'], ['Weighting WAC by the original balance.', 'By the current one.'], ['Thinking an IO behaves like an ordinary bond.', 'With falling rates it usually loses.']],
      terms: [['CMO', 'tranches made of mortgage pass-throughs'], ['PAC', 'planned amortization class'], ['GSE', 'government-sponsored enterprise'], ['underwater', 'loan larger than the value of the house'], ['defeasance', 'replacing the collateral with government securities'], ['balloon', 'large principal payment at maturity'], ['NOI', 'net operating income of a property']],
      goals: [['Prepayment risk and time tranching', '<a href="#mb-prep">Part 1</a>, T1'], ['Features of residential mortgage loans', '<a href="#mb-loan">Part 2</a>, P1'], ['Pass-throughs, CMOs, cash flows and risks', '<a href="#mb-pass">Part 3</a>, <a href="#mb-cmo">Part 4</a>, T2, T3, T4, P2, P3, P5'], ['CMBS characteristics and risks', '<a href="#mb-cmbs">Part 5</a>, T5, T6, P4']],
      note: '<b>Which year is your exam?</b> The Fixed Income readings are the same in 2026 and 2027.',
    },
    defs: { LTV: ['Loan-to-value ratio', 'Loan divided by the value of the property.'], DTI: ['Debt-to-income ratio', 'Monthly debt payments divided by gross monthly income.'], DSCR: ['Debt service coverage ratio', 'Net operating income divided by interest and principal due.'], NOI: ['Net operating income', 'Rents minus operating costs and replacement reserve, before debt service.'], WAM: ['Weighted average maturity', 'Weighted by the current balance.'], WAC: ['Weighted average coupon', 'Average interest of the loans in the pool.'], w: ['Weight', 'Current balance of the loan divided by that of the pool.'] },
    symbols: [['LTV', 'LTV'], ['DTI', 'DTI'], ['DSCR', 'DSCR'], ['NOI', 'NOI'], ['WAM', 'WAM'], ['WAC', 'WAC'], ['w_i', 'w']],
    terms: [['refinancing', 'A new loan repays the old one.'], ['refinance', 'Repay the old loan from a new, cheaper one.'], ['negative convexity', 'If rates fall, the price rises less and less.'], ['letters of credit', 'The bank promises to pay in place of someone else.'], ['strategic default', 'The borrower could pay, but does not want to.'], ['workout period', 'Time for renegotiating the loan.'], ['replacement reserve', 'Money set aside for the wear of the building.'], ['annuities', 'Regular payments to pensioners.'], ['first lien', 'First in the queue for the collateral.'], ['inverse floater', 'Its coupon rises if the reference rate falls.'], ['outstanding principal', 'Principal not yet repaid.']],
  });
})();
