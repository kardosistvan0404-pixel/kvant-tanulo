/* CAIA Level I · Structured Products · Introduction to Structuring
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, normCdf, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1), s2 = sp(n2);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  function vizState(root) {
    const f = frame(root, 'Completing the market', 'Three states of the world: crisis, normal, boom. We have a bond (100 in each) and a share (60, 100, 140). What payoff would you like?');
    const a = slider(f.ctr, { label: 'Crisis', min: 40, max: 160, step: 5, value: 95, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Normal', min: 40, max: 160, step: 5, value: 100, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Boom', min: 40, max: 160, step: 5, value: 125, format: n0 }, upd);
    function upd() {
      const y = [a.value, b.value, c.value], beta = (c.value - a.value) / 80, al = (y[0] + y[1] + y[2]) / 3, fit = [al - 40 * beta, al, al + 40 * beta], e = y.map((v, i) => v - fit[i]), opt = (c.value - 2 * b.value + a.value) / 40, sh = (b.value - a.value) / 40, bo = b.value - 100 * sh;
      f.plot.innerHTML = table(['State', 'Desired', 'Best with bond + share', 'Error'], ['Crisis', 'Normal', 'Boom'].map((s, i) => [s, n0(y[i]), n1(fit[i]), s1(e[i])]), []);
      f.out.innerHTML = `<span>Without an option: <b>${Math.max(...e.map(Math.abs)) < 0.05 ? 'exactly possible' : 'not possible'}</b></span><span>With a call (strike 100): <b>always exactly possible</b></span>`;
      explain(f.calc, [
        ['Number of shares (slope below 100):', T`\frac{${b.value} - ${a.value}}{40} = ${F(sh, 3)}`],
        ['Number of calls (extra slope above 100):', T`\frac{${c.value} - ${b.value}}{40} - ${sh < 0 ? '(' + F(sh, 3) + ')' : F(sh, 3)} = ${F(opt, 3)}`],
        ['Money in bonds:', T`${b.value} - 100\cdot ${sh < 0 ? '(' + F(sh, 3) + ')' : F(sh, 3)} = ${F(bo, 1)}`],
        ['Three states need three different securities. A structured product packs the three positions into a single security.', null],
      ]);
    }
    upd();
  }

  const pool = (S, B0, wac, N) => { const i = wac / 12; let b = B0; const R = []; for (let t = 1; t <= N; t++) { const n = N + 1 - t, pm = b * i / (1 - (1 + i) ** -n), sch = pm - b * i, pre = (b - sch) * S(t); R.push({ int: b * i, pr: sch + pre }); b = Math.max(0, b - sch - pre); } return R; };
  function vizSeq(root) {
    const f = frame(root, 'Sequential-pay CMO', 'Pool of 200 million housing loans, 30 years, 7%. Tranches A 90, B 60, C 50 million: principal goes first only to A, then to B, then to C.');
    const c = slider(f.ctr, { label: 'CPR (yearly prepayment)', min: 0, max: 0.5, step: 0.01, value: 0.08, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'Look at year', min: 1, max: 30, step: 1, value: 6, format: n0 }, upd);
    function run(cp) { const s = 1 - (1 - cp) ** (1 / 12), R = pool(() => s, 200, 0.07, 360), b = [90, 60, 50], w = [0, 0, 0], D = [[[0, 90]], [[0, 60]], [[0, 50]]], end = [0, 0, 0]; R.forEach((r, k) => { let x = r.pr; for (let j = 0; j < 3; j++) { const q = Math.min(b[j], x); b[j] -= q; x -= q; w[j] += q * (k + 1) / 12; if (q > 1e-9) end[j] = (k + 1) / 12; if ((k + 1) % 6 === 0) D[j].push([(k + 1) / 12, b[j]]); } }); return { D, wal: [w[0] / 90, w[1] / 60, w[2] / 50], end }; }
    function upd() {
      const r = run(c.value), m = r.D.map(d => (d.find(q => q[0] >= y.value) || d[d.length - 1])[1]);
      draw(f.plot, { height: 210, x: { domain: [0, 30], label: 'Year', format: n0 }, y: { domain: [0, 95], label: 'Outstanding principal (million)', format: n0 }, legend: [{ label: 'A', color: C1 }, { label: 'B', color: C4 }, { label: 'C', color: C2 }], series: [{ type: 'line', data: r.D[0], color: C1, width: 3 }, { type: 'line', data: r.D[1], color: C4, width: 3 }, { type: 'line', data: r.D[2], color: C2, width: 3 }, { type: 'vline', value: y.value, color: MUTED, dash: true }] });
      f.out.innerHTML = `<span>Average life: A <b>${n1(r.wal[0])}</b>, B <b>${n1(r.wal[1])}</b>, C <b>${n1(r.wal[2])} years</b></span><span>Outstanding in year ${y.value}: ${n0(m[0])} / ${n0(m[1])} / ${n0(m[2])}</span>`;
      explain(f.calc, [
        ['Interest in the first month (each tranche on its own balance, here at 7%):', T`90\cdot\tfrac{7\%}{12} = 0.525,\quad 60\cdot\tfrac{7\%}{12} = 0.350,\quad 50\cdot\tfrac{7\%}{12} = 0.292`],
        ['Principal: until A has been repaid, only A receives any. Average life:', T`\frac{\sum t\cdot\text{principal}_t}{\sum\text{principal}_t}`],
        ['When rates rise and prepayment falls, A is prolonged a little, B and C considerably: the uncertainty of timing has been moved to the junior tranches.', null],
      ]);
    }
    upd();
  }

  function vizIO(root) {
    const f = frame(root, 'IO and PO: two halves of the same loan', 'Pool of 100 million, 6.5% interest, 30 years. Prepayment speeds up when market rates fall below the loans’ interest.');
    const y = slider(f.ctr, { label: 'Market rate', min: 0.02, max: 0.11, step: 0.0025, value: 0.065, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Sensitivity of prepayment', min: 0, max: 2, step: 0.25, value: 1, format: n2 }, upd);
    const cpr = r => 0.06 + k.value * 0.34 / (1 + Math.exp(-(0.065 - r - 0.01) * 250)), val = r => { const s = 1 - (1 - Math.min(0.9, cpr(r))) ** (1 / 12), R = pool(() => s, 100, 0.065, 360); let a = 0, b = 0; R.forEach((q, i) => { const d = (1 + r / 12) ** -(i + 1); a += q.int * d; b += q.pr * d; }); return [a, b]; };
    function upd() {
      const X = linspace(0.02, 0.11, 36), V = X.map(val), v = val(y.value), top = Math.max(...V.map(q => q[0] + q[1]));
      draw(f.plot, { height: 220, x: { domain: [0.02, 0.11], label: 'Market rate', format: p0 }, y: { domain: [0, top * 1.05], label: 'Value (million)', format: n0 }, legend: [{ label: 'IO', color: C2 }, { label: 'PO', color: C3 }, { label: 'whole pool', color: MUTED }], series: [{ type: 'line', data: X.map((x, i) => [x, V[i][0] + V[i][1]]), color: MUTED, width: 2 }, { type: 'line', data: X.map((x, i) => [x, V[i][0]]), color: C2, width: 3 }, { type: 'line', data: X.map((x, i) => [x, V[i][1]]), color: C3, width: 3 }, { type: 'vline', value: y.value, color: C1, dash: true }] });
      f.out.innerHTML = `<span>IO: <b>${n1(v[0])}</b></span><span>PO: <b>${n1(v[1])}</b></span><span>Together: ${n1(v[0] + v[1])}</span><span>CPR: ${p0(cpr(y.value))}</span>`;
      explain(f.calc, [
        ['Both are discounted with the market rate:', T`IO = \sum_t\frac{\text{interest}_t}{(1+y/12)^t},\qquad PO = \sum_t\frac{\text{principal}_t}{(1+y/12)^t}`],
        ['Sum:', T`${F(v[0], 1)} + ${F(v[1], 1)} = ${F(v[0] + v[1], 1)}`],
        ['When rates fall, principal arrives earlier: good for PO. The balance bearing interest vanishes: bad for IO. The IO is one of the few bonds whose value rises with rates, so it can serve as a hedge.', null],
      ]);
    }
    upd();
  }

  const vizCmo = root => caseLab(root, 'Which CMO tranche?', '', [
    ['Receives principal according to a schedule while prepayment stays within a band.', 0, '', 'PAC.'],
    ['Absorbs what the scheduled tranche does not take up, so its life fluctuates strongly.', 1, '', 'Support (companion) tranche.'],
    ['Receives only interest; loses when borrowers prepay.', 2, '', 'IO: exposed to contraction.'],
    ['Bought at 62% of face value, receives only principal.', 3, '', 'PO: exposed to extension.'],
    ['Gets no interest for years; it accrues, and receives cash only at the end.', 4, '', 'Z-bond, accrual tranche.'],
    ['Protects from faster, but not from slower prepayment than planned.', 5, '', 'TAC: narrower protection, tied to one speed.'],
  ], ['PAC', 'Support', 'IO', 'PO', 'Z-bond', 'TAC']);

  const bs = (A, K, r, s, t) => { const d1 = (Math.log(A / K) + (r + s * s / 2) * t) / (s * Math.sqrt(t)), d2 = d1 - s * Math.sqrt(t); return { c: A * normCdf(d1) - K * Math.exp(-r * t) * normCdf(d2), p: K * Math.exp(-r * t) * normCdf(-d2) - A * normCdf(-d1), d2 }; };
  function vizMer(root) {
    const f = frame(root, 'Merton: equity is a call, risky debt is a bond minus a put', 'Company assets 120 million; zero-coupon debt due in two years; riskless rate 4%.');
    const K = slider(f.ctr, { label: 'Face value of debt', min: 40, max: 160, step: 5, value: 90, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of assets', min: 0.05, max: 0.7, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const o = q => bs(120, K.value, 0.04, q, 2), v = o(s.value), B = K.value * Math.exp(-0.08), D = B - v.p, X = linspace(0.05, 0.7, 50), y = -Math.log(D / K.value) / 2;
      draw(f.plot, { height: 210, x: { domain: [0.05, 0.7], label: 'Volatility of assets', format: p0 }, y: { domain: [0, 125], label: 'Value (million)', format: n0 }, legend: [{ label: 'equity', color: C1 }, { label: 'risky debt', color: C2 }], series: [{ type: 'hline', value: B, color: MUTED, dash: true }, { type: 'line', data: X.map(q => [q, o(q).c]), color: C1, width: 3 }, { type: 'line', data: X.map(q => [q, B - o(q).p]), color: C2, width: 3 }, { type: 'points', data: [[s.value, v.c]], color: C1, r: 7 }, { type: 'points', data: [[s.value, D]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Equity: <b>${n1(v.c)}</b></span><span>Debt: <b>${n1(D)}</b></span><span>Put: <b>${n2(v.p)}</b></span><span>Credit spread: <b>${p2(y - 0.04)}</b></span>`;
      explain(f.calc, [
        ['Riskless bond:', T`${K.value}\cdot e^{-0.04\cdot 2} = ${F(B, 2)}`],
        ['Risky debt:', T`${F(B, 2)} - ${F(v.p, 2)} = ${F(D, 2)}`],
        ['Check:', T`${F(v.c, 2)} + ${F(D, 2)} = 120`],
        ['Yield:', T`-\tfrac{1}{2}\ln\frac{${F(D, 2)}}{${K.value}} = ${P(y, 2)}`],
        ['Raise the volatility: exactly as much passes from creditors to owners as the call gains. This is the conflict of interest between them.', null],
      ]);
    }
    upd();
  }

  function vizUnl(root) {
    const f = frame(root, 'From the volatility of shares to that of assets', 'Approximation, as if the debt were riskless.');
    const e = slider(f.ctr, { label: 'Volatility of shares', min: 0.1, max: 1, step: 0.01, value: 0.42, format: p0 }, upd);
    const E = slider(f.ctr, { label: 'Value of equity (million)', min: 5, max: 95, step: 1, value: 55, format: n0 }, upd);
    function upd() {
      const a = e.value * E.value / 100;
      f.plot.innerHTML = bars([['Shares', e.value, C1], ['Assets', a, C3]].map(([x, v, c]) => ({ label: x, off: 0, w: 95 * v, color: c, text: p1(v) })));
      f.out.innerHTML = `<span>Volatility of assets: <b>${p1(a)}</b></span><span>Leverage (assets / equity): <b>${n2(100 / E.value)}×</b></span>`;
      explain(f.calc, [
        ['Value of assets is 100 million:', T`\sigma_A\approx\sigma_E\cdot\frac{E}{A} = ${P(e.value, 0)}\cdot\frac{${E.value}}{100} = ${P(a, 1)}`],
        ['Then the option formula gives equity and debt. The weaker the company, the less accurate the approximation, since its debt also fluctuates.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Interest rate cap and floor', 'Quarterly settlement, notional 20 million. The payment depends only on the reference rate on the given date.');
    const r = slider(f.ctr, { label: 'Reference rate', min: 0, max: 0.1, step: 0.0025, value: 0.06, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Cap rate', min: 0.01, max: 0.09, step: 0.0025, value: 0.045, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Floor rate', min: 0, max: 0.08, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      const pc = q => 5000 * Math.max(q - c.value, 0), pf = q => 5000 * Math.max(g.value - q, 0), X = linspace(0, 0.1, 80);
      draw(f.plot, { height: 200, x: { domain: [0, 0.1], label: 'Reference rate', format: p0 }, y: { domain: [0, 460], label: 'Quarterly payment (thousand)', format: n0 }, legend: [{ label: 'cap', color: C1 }, { label: 'floor', color: C4 }], series: [{ type: 'line', data: X.map(q => [q, pc(q)]), color: C1, width: 3 }, { type: 'line', data: X.map(q => [q, pf(q)]), color: C4, width: 3 }, { type: 'vline', value: r.value, color: C3, dash: true }] });
      f.out.innerHTML = `<span>Cap pays: <b>${n1(pc(r.value))} thousand</b></span><span>Floor pays: <b>${n1(pf(r.value))} thousand</b></span>`;
      explain(f.calc, [
        ['Caplet:', T`\max(${P(r.value, 2)} - ${P(c.value, 2)};\ 0)\cdot\frac{20{,}000}{4} = ${F(pc(r.value), 1)}`],
        ['Floorlet:', T`\max(${P(g.value, 2)} - ${P(r.value, 2)};\ 0)\cdot\frac{20{,}000}{4} = ${F(pf(r.value), 1)}`],
        ['A borrower with a floating rate buys a cap; a lender buys a floor. Selling the floor to finance the cap: a collar. Only the buyer bears counterparty risk, as the seller has received the premium in advance.', null],
      ]);
    }
    upd();
  }

  function vizCdo(root) {
    const f = frame(root, 'CDO: income from the top down, losses from the bottom up', 'Pool of 200 million, 8% yield. Senior 150 at 4%, mezzanine 34 at 7%, equity 16 (million).');
    const d = slider(f.ctr, { label: 'Defaulted assets (million)', min: 0, max: 120, step: 2, value: 30, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const L = d.value * (1 - r.value), e = Math.max(0, 16 - L), m = Math.min(34, Math.max(0, 50 - L)), s = Math.min(150, 200 - L), good = 200 - d.value, inc = good * 0.08, is = Math.min(inc, s * 0.04), im = Math.min(inc - is, m * 0.07), ie = inc - is - im;
      f.plot.innerHTML = table(['Tranche', 'Before', 'After losses', 'Income a year'], [['Senior', '150.0', n1(s), n2(is)], ['Mezzanine', '34.0', n1(m), n2(im)], ['Equity', '16.0', n1(e), n2(ie)]], []) + bars([['Senior', s / 150, C1], ['Mezzanine', m / 34, C4], ['Equity', e / 16, C2]].map(([x, v, c]) => ({ label: x, off: 0, w: 100 * v, color: c, text: p0(v) })));
      f.out.innerHTML = `<span>Loss: <b>${n1(L)} million</b></span><span>Income of the pool: <b>${n2(inc)} million</b></span>`;
      explain(f.calc, [
        ['Loss:', T`${d.value}\cdot(1 - ${F(r.value, 2)}) = ${F(L, 1)}`],
        ['Equity:', T`\max(16 - ${F(L, 1)};\ 0) = ${F(e, 1)}`],
        ['Mezzanine (from the 16th to the 50th million):', T`\min(34;\ \max(50 - ${F(L, 1)};\ 0)) = ${F(m, 1)}`],
        ['Income: senior first, then mezzanine, the rest to equity:', T`${F(inc, 2)} - ${F(is, 2)} - ${F(im, 2)} = ${F(ie, 2)}`],
        ['(Simplified: recovered amounts reduce the senior tranche in reality, and equity only receives income if the tests are met.)', null],
      ]);
    }
    upd();
  }

  function vizTr(root) {
    const f = frame(root, 'Tranche as an option spread', 'Value of the pool’s assets at maturity (face value 100). Attachment and detachment points in terms of losses.');
    const a = slider(f.ctr, { label: 'Attachment point', min: 0, max: 0.4, step: 0.01, value: 0.08, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Width of the tranche', min: 0.02, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    const V = slider(f.ctr, { label: 'Value of the pool at maturity', min: 40, max: 100, step: 1, value: 86, format: n0 }, upd);
    function upd() {
      const lo = 100 * (1 - a.value - w.value), hi = 100 * (1 - a.value), g = v => Math.max(v - lo, 0) - Math.max(v - hi, 0), X = linspace(40, 100, 120), c = g(V.value);
      draw(f.plot, { height: 200, x: { domain: [40, 100], label: 'Value of the pool at maturity', format: n0 }, y: { domain: [0, 100 * w.value * 1.1], label: 'Paid to the tranche', format: n0 }, series: [{ type: 'line', data: X.map(v => [v, g(v)]), color: C1, width: 3 }, { type: 'points', data: [[V.value, c]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Detachment point: <b>${p0(a.value + w.value)}</b></span><span>Tranche receives: <b>${n1(c)} of ${n0(100 * w.value)}</b></span>`;
      explain(f.calc, [
        ['Lower strike:', T`100\cdot(1 - ${F(a.value + w.value, 2)}) = ${F(lo, 0)}`],
        ['Upper strike:', T`100\cdot(1 - ${F(a.value, 2)}) = ${F(hi, 0)}`],
        ['Long call at the lower, short call at the upper strike:', T`\max(${V.value} - ${F(lo, 0)};0) - \max(${V.value} - ${F(hi, 0)};0) = ${F(c, 1)}`],
        ['Equity tranche: a call. Senior tranche: bond minus a put. Everything between them is a bull spread: a narrow tranche is either unharmed or lost entirely.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1sp/structuring', level: 'C1',
    kicker: 'CAIA Level I · Structured Products',
    title: 'Introduction to Structuring',
    lead: 'From one risk we make several, and sell each to the person who wants that one. We start with the oldest structure, the company itself, go on to slices of housing loans, and arrive at CDOs, with options as the common language.',
    tex: T`A = \underbrace{\htmlClass{c-beta}{\text{call}}}_{\text{equity}} + \underbrace{\text{bond} - \htmlClass{c-prem}{\text{put}}}_{\text{risky debt}}`,
    legend: [['c-beta', 'owners’ option'], ['c-prem', 'price of credit risk']],
    story: [
      ['st-why', '<path d="M14 10 H54 V54 H14 Z" fill="currentColor"/><path d="M66 10 H106 V20 H66 Z M66 25 H106 V37 H66 Z M66 42 H106 V54 H66 Z" fill="var(--hero-accent)"/>', 'Why structure?', 'Complete markets, tailored risk'],
      ['st-cmo', '<path d="M8 10 L36 56 H8 Z" fill="currentColor"/><path d="M12 10 H50 L78 56 H40 Z" fill="var(--hero-accent)" opacity=".8"/><path d="M56 10 H92 L112 56 H84 Z" fill="currentColor" opacity=".5"/>', 'CMO tranches', 'Who is repaid when?'],
      ['st-mer', '<path d="M8 52 H60 L112 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 52 L60 22 H112" fill="none" stroke="currentColor" stroke-width="5"/>', 'Structural credit model', 'Merton, caps and floors'],
      ['st-cdo', '<rect x="14" y="8" width="92" height="28" fill="currentColor"/><rect x="14" y="39" width="92" height="10" fill="currentColor" opacity=".55"/><rect x="14" y="52" width="92" height="6" fill="var(--hero-accent)"/>', 'CDO overview', 'Waterfall, attachment points'],
    ],
    secs: [
      ['st-theory', 'Theory', 'Theory: cutting up cash flows', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Structuring</b><p>Making claims of different risk from the same assets.</p></div>
<div><b>Structured product</b><p>Security with a tailored payoff, risk or taxation.</p></div>
<div><b>Tranche</b><p>Slice: claim with its own rank and terms.</p></div>
<div><b>State of the world</b><p>Complete description of an outcome of the economy.</p></div>
<div><b>Complete market</b><p>For every state a payoff can be put together.</p></div>
<div><b>CMO</b><p>Collateralised mortgage obligation: tranched housing loans.</p></div>
<div><b>CDO</b><p>Collateralised debt obligation: tranched debt portfolio.</p></div>
<div><b>Extension and contraction risk</b><p>Money comes later or earlier than expected.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Kenneth Arrow in 1953 imagined securities that each pay 1 in a single state of the world and nothing in any other. If there is one for every state, any risk can be shared perfectly. In reality there are far fewer securities, so inventing a new one can be useful in itself. The first CMO was issued in 1983: the first slice was bought by banks, the last by pension funds, and together they paid more for the parts than the whole had been worth. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Structuring <b>does not create or destroy risk, it only rearranges it</b> (in a perfect market it would not even be worth doing). It creates value if (1) it completes the market, giving someone something they could not obtain before; (2) it saves tax, regulation or transaction costs; (3) it reduces information problems. And it is dangerous when complexity serves only to hide the risk and the fee.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The rules of the waterfall are followed.</b> Everything depends on the documents.</p>
<p><b>2. Prepayments and defaults can be modelled.</b> For tranches errors are magnified.</p>
<p><b>3. Merton: lognormal asset value, one zero-coupon debt, known volatility.</b> None is true of a real company.</p>
<p><b>4. There is a buyer for every slice.</b> In 1994 and 2008 there was none.</p>
</div>`],
      ['st-why', 'Why structure?', 'Why do we structure?', T`
<p>The oldest structured product is the <b>company itself</b>: the same assets are divided into senior debt, junior debt and shares, i.e. low, middle and high risk. A structure may serve other preferences, too: liquidity (short and long claims), taxation, currency.</p>
<viz state>
<table class="t"><tr><th></th><th>Motives of the investor</th><th>Motives of the issuer</th></tr>
<tr><td>Risk</td><td>protection in states where they would be poor anyway; matching liabilities</td><td>transfer of unwanted risk</td></tr>
<tr><td>Return</td><td>expressing a view (rates, prepayment)</td><td>fees, visible and hidden; cheaper funding</td></tr>
<tr><td>Other</td><td>tax, regulation, access to a market</td><td>balance sheet, capital requirement</td></tr></table>
<p><b>Why can’t the market be complete?</b> There are infinitely many states, and some cannot be insured because of <i>moral hazard</i>: nobody sells full insurance against losing our job, because then we would not make an effort.</p>`],
      ['st-cmo', 'CMO tranches', 'CMO: slicing time', T`
<p>In insured housing loans nobody loses principal; the question is <b>when</b> it is repaid. The borrower may prepay at any time, mostly when rates fall. The CMO redistributes this uncertainty.</p>
<viz seq>
<viz io>
<table class="t"><tr><th>Tranche</th><th>What does it receive?</th><th>Main exposure</th></tr>
<tr><td>Sequential</td><td>principal in order</td><td>later ones: extension</td></tr>
<tr><td>PAC (planned)</td><td>scheduled principal within a band of speeds</td><td>small, until the support is used up</td></tr>
<tr><td>TAC (targeted)</td><td>as above, but tied to one speed</td><td>extension</td></tr>
<tr><td>Support</td><td>the rest</td><td>both, magnified</td></tr>
<tr><td>IO / PO</td><td>only interest / only principal</td><td>contraction / extension</td></tr>
<tr><td>Z-bond (accrual)</td><td>accrued interest and principal at the end</td><td>long duration</td></tr>
<tr><td>Floater, inverse floater</td><td>interest with / against the reference rate</td><td>inverse: very high sensitivity to rates</td></tr></table>
<viz cmo>
<p><b>1994:</b> rates rose abruptly, prepayments stopped, tranches thought to be a few months long became ten or twenty years long. Some inverse floaters fell to a fifth of face value even though no principal was ever in danger. Lesson: a guaranteed principal is not a guaranteed price. <b>2007–2008:</b> in subprime loans it was <i>default</i> that structures redistributed and concentrated. In spite of this, structuring lowered the interest on mortgages permanently.</p>`],
      ['st-mer', 'Structural model', 'The structural credit model, caps and floors', T`
<viz mer>
<div class="fgrid"><div class="fcard"><span class="flabel">Company = call + bond − put</span>$$A = c + (B - p)$$</div><div class="fcard"><span class="flabel">Volatility of assets</span>$$\sigma_A\approx\sigma_E\cdot\frac{E}{A}$$</div></div>
<p><b>Four steps:</b> (1) estimate the volatility of shares; (2) unlever it; (3) calculate the call and the put; (4) debt = riskless bond − put. For complicated securities a binomial tree is used instead of the formula.</p>
<viz unl>
<table class="t"><tr><th>Advantages</th><th>Drawbacks</th></tr>
<tr><td>uses the data of the more liquid share market; prices all securities of the same company consistently</td><td>useless with unreliable share prices; data on debt may be outdated (and for states missing); unrealistic for very short, very good debt, or close to default</td></tr></table>
<h3>Interest rate caps and floors</h3>
<viz cap>
<p>A <b>cap</b> is a series of caplets, one for each date (calls on the interest rate); a <b>floor</b> is a series of floorlets (puts). Their price is the sum of the prices of the parts. The other family of credit models, the <i>reduced form</i>, is in the <a href="#/caia1sp/credit">next chapter</a>.</p>`],
      ['st-cdo', 'CDO overview', 'CDO: slicing default', T`
<viz cdo>
<p><b>Attachment point:</b> the loss at which a tranche begins to lose; <b>detachment point:</b> where it is lost entirely. The tranche between 8% and 23% has a width of 15%.</p>
<viz tr>
<p>So if the volatility or <i>correlation</i> of the pool increases, the equity tranche gains and the senior loses, as with shareholders and creditors of a company. Details: <a href="#/caia1sp/cdo">CDO Structuring of Credit Risk</a>.</p>`],
      ['st-prac', 'In practice', 'How is it done in practice? Issue of a CMO', T`
<ol class="steps">
<li><b>Survey of demand</b><span class="who">structuring desk</span><p>Banks look for 2–4 years, insurers for 7–12, a hedge fund for IO.</p></li>
<li><b>Pool</b><p>500 million of insured 30-year loans, average interest of 6.4%.</p></li>
<li><b>Model</b><span class="who">quant</span><p>Cash flows for prepayment speeds between 50 and 600 PSA, on 1,000 interest rate paths.</p></li>
<li><b>Tranches</b><p>PAC 260, support 140, Z-bond 80, floater 20; IO strip from the excess interest.</p></li>
<li><b>Pricing</b><p>Sum of the parts: 101.3; purchase price of the pool: 100.6. The difference covers costs and the fee.</p></li>
<li><b>Documentation</b><span class="who">lawyer, trustee</span><p>Waterfall in words and in code; the two must give the same result.</p></li>
<li><b>Monthly payment</b><span class="who">trustee</span><p>Interest, scheduled and unscheduled principal, distributed according to the rules.</p></li>
<li><b>Investor’s check</b><p>Before buying: average life at −200 and +200 basis points. PAC: 5.1–5.6 years; support: 1.4–19 years.</p></li>
</ol>`],
    ],
    viz: { state: vizState, seq: vizSeq, io: vizIO, cmo: vizCmo, mer: vizMer, unl: vizUnl, cap: vizCap, cdo: vizCdo, tr: vizTr },
    qa: [
      ['What does it mean that structured products complete the market?', 'In a complete market investors could put together any payoff in any state of the world. In reality there are fewer securities than states. A structured product offers a payoff that has not been available so far, or only expensively, e.g. protection in bad states and participation in good ones. This is the primary economic role of structuring.', ['states of the world', 'missing payoffs', 'primary role']],
      ['Explain extension and contraction risk in a sequential-pay CMO.', 'If rates rise, prepayments slow down and the tranches last longer: extension; money is locked in at a low coupon. If rates fall, repayment accelerates: contraction; money has to be reinvested at lower rates. The senior tranche matures quickly in any case, so uncertainty is concentrated in the junior ones.', ['rates up: longer', 'rates down: shorter', 'junior tranches']],
      ['Why do IO and PO tranches react in opposite ways to falling rates?', 'Falling rates accelerate prepayment. The PO holder receives the principal, bought at a discount, sooner, so its value rises. The IO holder receives interest only on the outstanding balance, which melts away, so its value falls. The IO thus behaves as an instrument of negative duration.', ['faster prepayment', 'PO gains', 'IO loses']],
      ['How does Merton’s model describe the conflict between shareholders and creditors?', 'Equity is a call on the company’s assets with the face value of debt as the strike; risky debt is a riskless bond less a put. If the volatility of assets increases while their value remains the same, the call becomes more valuable, and the debt loses exactly the same amount. Shareholders therefore have an interest in risk-taking.', ['equity = call', 'debt = bond − put', 'volatility transfers value']],
      ['State the advantages and drawbacks of structural models.', 'They use liquid share market data and value all securities of a company consistently. But they depend on the reliability of share prices and of data on debt, their assumptions are unrealistic (one zero-coupon debt, lognormal assets), and they give implausible values for short, high-quality debt, and near default.', ['share market data', 'consistent', 'unrealistic assumptions']],
    ],
    probs: [
      ['Put from the balance sheet', 'Assets 80 million, equity 38 million, one-year zero-coupon debt with a face value of 46 million; price of a riskless zero-coupon bond is 95%. Value of the debt and the put?', [
        ['Debt', T`$$80 - 38 = 42$$`],
        ['Riskless', T`$$0.95\cdot 46 = 43.7$$`],
        ['Put', T`$$43.7 - 42 = 1.7\text{ million}$$`]]],
      ['Volatility of assets', 'Volatility of shares 45%, equity 30, assets 90 million. Volatility of assets? And of shares, if that of assets doubles?', [
        ['Assets', T`$$45\%\cdot 30/90 = 15\%$$`],
        ['Doubled', '30% for the assets; the value of equity has to be calculated again with the option formula, it rises, so leverage falls: share volatility rises to less than 90%.']]],
      ['CMO in the first month', 'Pool pays 1.2 million interest and 0.5 million principal. Tranche A: 120 million at 6%, B: 80 million at 7%. Who gets what?', [
        ['Interest', T`$$A: 120\cdot 6\%/12 = 0.600;\quad B: 80\cdot 7\%/12 = 0.467$$`],
        ['Principal', T`$$A: 0.5;\quad B: 0$$`],
        ['Remains', T`$$1.2 - 1.067 = 0.133\ \text{(excess interest)}$$`],
        ['A in the 2nd month', T`$$119.5\cdot 6\%/12 = 0.5975$$`]]],
      ['Cap', 'Notional 40 million, cap rate 4%, half-yearly settlement. Reference rates: 3.5%, 4.6%, 5.2%. Payments?', [
        ['1st', T`$$0$$`],
        ['2nd', T`$$0.6\%\cdot 40/2 = 0.12\text{ million}$$`],
        ['3rd', T`$$1.2\%\cdot 40/2 = 0.24\text{ million}$$`]]],
      ['CDO', 'Pool of 100: senior 75, mezzanine 17, equity 8. Defaults of 40 with a recovery of 45%. Losses by tranche?', [
        ['Loss', T`$$40\cdot 0.55 = 22$$`],
        ['Equity', T`$$8\ (100\%)$$`],
        ['Mezzanine', T`$$22 - 8 = 14\ (82\%)$$`],
        ['Senior', T`$$0$$`]]],
    ],
    mcq: [
      ['The primary economic role of structured products is:', ['completing the market', 'eliminating all risk', 'raising interest rates', 'replacing derivatives'], 0, 'They offer payoffs that cannot otherwise be bought. Risk is redistributed, not eliminated.'],
      ['In a sequential-pay CMO principal goes first:', ['entirely to the first tranche until it is repaid', 'equally to all tranches', 'to the Z-bond', 'to the equity holder'], 0, 'The next tranche waits until the previous one has been repaid. This creates short and long maturities from one pool.'],
      ['When interest rates fall, the value of an IO usually:', ['falls', 'rises', 'does not change', 'becomes equal to the PO'], 0, 'Mortgages are repaid early and interest stops flowing. The PO, by contrast, gains.'],
      ['Which tranche has the most uncertain average life?', ['support tranche', 'PAC', 'first sequential tranche', 'floater with a cap'], 0, 'It absorbs the fluctuations of prepayments so that the PAC can keep to its schedule.'],
      ['In Merton’s model risky debt equals:', ['riskless bond − put', 'riskless bond + put', 'a call on assets', 'assets + call'], 0, 'If the company is worth less than its debt, the creditor receives only the assets. The put describes this shortfall.'],
      ['Assets 100, equity 40, share volatility 50%. Asset volatility:', ['20%', '50%', '30%', '125%'], 0, '50% · 0.4.'],
      ['An increase in asset volatility (unchanged asset value):', ['transfers value from creditors to shareholders', 'transfers value from shareholders to creditors', 'has no effect', 'raises the value of both'], 0, 'Shareholders hold a call and gain from volatility, creditors have sold a put and lose the same amount.'],
      ['Cap rate 5%, reference rate 6.5%, notional 10 million, quarterly. Payment:', ['37,500', '150,000', '0', '12,500'], 0, '1.5% · 10 million / 4.'],
      ['A floor is worth buying for:', ['a lender with a floating rate', 'a borrower with a floating rate', 'a borrower with a fixed rate', 'an equity investor'], 0, 'It compensates them for falling interest income. A borrower with a floating rate would buy a cap.'],
      ['Attachment point 10%, detachment 25%, loss of the pool 16%. Loss of the tranche:', ['40%', '16%', '60%', '6%'], 0, '6/15.'],
      ['The mezzanine tranche in option terms is:', ['a spread of two options', 'a riskless bond', 'a long put', 'a forward'], 0, 'It begins to lose at the attachment point and has lost everything at the detachment point. These are two strike prices.'],
      ['The crisis of 1994 in CMOs was caused by:', ['extension due to rising rates', 'defaults of homeowners', 'a fall in share prices', 'the failure of an exchange'], 0, 'Homeowners no longer repaid early, the average life lengthened, and long securities lost most just when rates were rising.'],
    ],
    sum: {
      formulas: [['company', T`$A = c + (B - p)$`, ''], ['asset volatility', T`$\sigma_A\approx\sigma_E E/A$`, ''], ['caplet', T`$\max(r - K, 0)\cdot N/m$`, ''], ['floorlet', T`$\max(K - r, 0)\cdot N/m$`, ''], ['loss of a tranche', T`$\frac{\min(\max(L-a,0),\,d-a)}{d-a}$`, '']],
      mistakes: [['Structuring reduces total risk.', 'It redistributes it.'], ['Guaranteed principal = safe price.', '1994: down to one fifth.'], ['PAC is always safe.', 'Only until the support tranches run out.'], ['The seller of a cap bears counterparty risk.', 'It has already received the premium.']],
      terms: [['collateral pool', 'assets behind the securities'], ['residual', 'what remains after all other claims'], ['companion tranche', 'another name for support tranche'], ['collar', 'bought cap and sold floor'], ['normative', 'showing what a value should be'], ['PSA', 'standard scale of prepayment speed']],
      goals: [['Role of structuring', '<a href="#st-why">Part 1</a>, T1'], ['CMO', '<a href="#st-cmo">Part 2</a>, T2–T3, P3'], ['Structural model, caps', '<a href="#st-mer">Part 3</a>, T4–T5, P1–P2, P4'], ['CDO basics', '<a href="#st-cdo">Part 4</a>, P5']],
      note: 'Previous: <a href="#/caia1pd/asset">Asset-Based Strategies</a>. Next: <a href="#/caia1sp/credit">Credit Risk and Credit Derivatives</a>.',
    },
    defs: { A: ['Value of the company’s assets', ''], c: ['Call option', 'Equity.'], B: ['Riskless bond', 'With the same face value as the debt.'], p: ['Put option', 'Price of credit risk.'], sA: ['Volatility of assets', ''], sE: ['Volatility of shares', ''], E: ['Value of equity', ''], r: ['Reference rate', ''], K: ['Cap or floor rate', ''], N: ['Notional', ''], m: ['Settlements a year', ''], L: ['Loss of the pool', ''], a: ['Attachment point', ''], d: ['Detachment point', ''], y: ['Yield', ''], t: ['Month', ''] },
    symbols: [['A', 'A'], ['c', 'c'], ['B', 'B'], ['p', 'p'], [T`\sigma_A`, 'sA'], [T`\sigma_E`, 'sE'], ['E', 'E'], ['r', 'r'], ['K', 'K'], ['N', 'N'], ['m', 'm'], ['L', 'L'], ['a', 'a'], ['d', 'd'], ['y', 'y'], ['t', 't']],
    terms: [['moral hazard', 'The insured takes less care.'], ['inverse floater', 'Bond whose coupon falls when the reference rate rises.'], ['subprime', 'Loan to a borrower with a poor credit history.'], ['trustee', 'Independent party that administers payments.'], ['average life', 'Average time until principal is repaid.'], ['binomial tree', 'Model with two possible moves in each step.']],
  });
})();
