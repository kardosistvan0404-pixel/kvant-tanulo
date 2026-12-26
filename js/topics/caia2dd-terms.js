/* CAIA Level II · Due Diligence, Manager Selection · Due Diligence of Terms and Business Activities (chapter 35)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  const vizDoc = root => caseLab(root, 'Which document?', 'Where would you look first?', [
    ['Which risks does the manager disclose, and who is liable for an honest mistake?', 0, '', 'The central legal document of the fund.'],
    ['What majority of investors can remove the general partner?', 1, '', ''],
    ['How much does this investor commit, and does it confirm that it is eligible?', 2, '', ''],
    ['One investor has been promised lower fees and monthly reports.', 3, '', 'An individual amendment.'],
    ['Did an independent third party confirm last year’s figures?', 4, '', ''],
    ['How is the life of the fund extended?', 1, '', ''],
  ], ['Offering memorandum', 'Partnership agreement', 'Subscription agreement', 'Side letter', 'Audited accounts']);

  function vizTax(root) {
    const f = frame(root, 'Why a master fund with two feeders?', 'Two investors, one domestic, one foreign. Yearly profit is taxed differently depending on the seat of the fund.');
    const a = slider(f.ctr, { label: 'Domestic investor (million)', min: 0, max: 50, step: 1, value: 10, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Foreign investor (million)', min: 1, max: 50, step: 1, value: 15, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Return before tax', min: 0, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Tax in the country of the fund on foreigners', min: 0, max: 0.35, step: 0.05, value: 0.3, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Tax rate at home, both investors', min: 0, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    function upd() {
      const gA = a.value * r.value, gB = b.value * r.value, nA = gA * (1 - h.value), nB1 = gB * (1 - w.value) * (1 - h.value), nB2 = gB * (1 - h.value);
      f.plot.innerHTML = table(['Yearly result (million)', 'Domestic investor', 'Foreign investor'], [['Before tax', n2(gA), n2(gB)], ['Fund only in the home country, no credit for foreign tax', n2(nA), n2(nB1)], ['Two feeders, neutral master fund', n2(nA), n2(nB2)]], [2]);
      f.out.innerHTML = `<span>Advantage for the foreign investor: <b>${n2(nB2 - nB1)}</b> million a year = ${p2((nB2 - nB1) / b.value)}</span>`;
      explain(f.calc, [
        ['Taxed twice:', T`${F(gB, 2)}\cdot(1 - ${F(w.value, 2)})\cdot(1 - ${F(h.value, 2)}) = ${F(nB1, 2)}`],
        ['Taxed once:', T`${F(gB, 2)}\cdot(1 - ${F(h.value, 2)}) = ${F(nB2, 2)}`],
        ['A strongly simplified model without tax treaties. The aim is tax neutrality: nobody pays less than at home, but nobody is taxed again merely because the fund sits in between. Both investors receive the same portfolio and the same trades.', null],
      ]);
    }
    upd();
  }

  function vizGate(root) {
    const f = frame(root, 'Behind the gate: how long until the money is back?', 'All redemption requests come at once; per quarter the fund pays at most a fixed share of its value, pro rata.');
    const q = slider(f.ctr, { label: 'Requests, share of the fund', min: 0.02, max: 0.9, step: 0.02, value: 0.4, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Gate: at most this share per quarter', min: 0.05, max: 0.5, step: 0.05, value: 0.1, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Own request (million)', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Return per quarter while waiting', min: -0.15, max: 0.05, step: 0.01, value: -0.03, format: h0 }, upd);
    function upd() {
      let N = 1, R = q.value, o = m.value, got = 0; const rows = [[0, 0]], X = []; let t = 0;
      while (o > 1e-6 && t < 40) { t++; if (t > 1) { N *= 1 + r.value; R *= 1 + r.value; o *= 1 + r.value; } const pay = Math.min(R, g.value * N), s = pay / R, z = o * s; got += z; o -= z; R -= pay; N -= pay; rows.push([t, got]); X.push(z); if (R < 1e-9) break; }
      const n = X.length;
      draw(f.plot, { height: 200, x: { domain: [0, Math.max(4, n)], label: 'Quarter', format: n0 }, y: { domain: [0, m.value * 1.08], label: 'Received, million', format: n0 }, legend: [{ label: 'received so far', color: C1 }], series: [{ type: 'hline', value: m.value, color: MUTED }, { type: 'line', data: rows, color: C1, width: 3 }, { type: 'points', data: rows.slice(1), color: C1, r: 4 }] });
      f.out.innerHTML = `<span>First payment: <b>${n2(X[0])}</b> million</span><span>Last payment after <b>${n}</b> quarter${n > 1 ? 's' : ''}</span><span>Received in total: <b>${n1(got)}</b> of ${n0(m.value)} million</span>`;
      explain(f.calc, [
        ['Share fulfilled in the first quarter:', T`\min\!\left(1, \frac{${P(g.value, 0)}}{${P(q.value, 0)}}\right) = ${P(Math.min(1, g.value / q.value), 1)}`],
        ['First payment:', T`${m.value}\cdot ${F(Math.min(1, g.value / q.value), 3)} = ${F(X[0], 2)}`],
        ['The gate protects those who stay from fire sales. But the knowledge that a gate exists invites everyone to register early and for more than they need. The waiting investor continues to bear the market risk.', null],
      ]);
    }
    upd();
  }

  function vizSoft(root) {
    const f = frame(root, 'Soft lock-up: pay the fee or wait?', 'An investor needs money before the period ends. Leave with a fee, or stay and borrow?');
    const a = slider(f.ctr, { label: 'Amount (million)', min: 1, max: 50, step: 1, value: 10, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Early redemption fee', min: 0, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Interest on a loan', min: 0.02, max: 0.15, step: 0.005, value: 0.07, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Expected return of the fund', min: -0.1, max: 0.15, step: 0.01, value: 0.0, format: h0 }, upd);
    const m = slider(f.ctr, { label: 'Months until the end of the period', min: 0, max: 24, step: 1, value: 8, format: n0 }, upd);
    function upd() {
      const w = x => a.value * (b.value - e.value) * x / 12, L = a.value * c.value, d = b.value - e.value, be = d > 0 ? c.value / d * 12 : null, X = linspace(0, 24, 48), Y = X.map(w);
      draw(f.plot, { height: 190, x: { domain: [0, 24], label: 'Months until the end of the period', format: n0 }, y: { domain: [Math.min(0, ...Y) * 1.05, Math.max(L, ...Y) * 1.12 + 0.05], label: 'Cost, million', format: n2 }, legend: [{ label: 'wait and borrow', color: C1 }, { label: 'leave now', color: C2 }], series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'hline', value: L, color: C2 }, { type: 'vline', value: m.value, color: MUTED }] });
      f.out.innerHTML = `<span>Leaving: <b>${n2(L)}</b> million</span><span>Waiting: <b>${n2(w(m.value))}</b> million</span><span><b>${w(m.value) > L ? 'Leave now' : 'Wait'}</b>${be !== null && be <= 24 ? `, equal at ${n1(be)} months` : ''}</span>`;
      explain(f.calc, [
        ['Waiting:', T`${a.value}\cdot(${P(b.value, 1)} - ${br(e.value, 0)})\cdot \tfrac{${m.value}}{12} = ${F(w(m.value), 2)}`],
        ['Leaving:', T`${a.value}\cdot ${P(c.value, 1)} = ${F(L, 2)}`],
        ['A soft lock-up is a price, a hard one a prohibition. The fee should flow into the fund, that is to those who stay, and not to the manager.', null],
      ]);
    }
    upd();
  }

  function vizPocket(root) {
    const f = frame(root, 'What happens without a side pocket?', 'A fund with 100 million, part of it in an investment that nobody can sell and whose true value is unclear.');
    const w = slider(f.ctr, { label: 'Share of the illiquid investment (book value)', min: 0.05, max: 0.6, step: 0.05, value: 0.2, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'True value in % of book value', min: 0, max: 1.5, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Investors leaving, share of the fund', min: 0, max: 0.7, step: 0.05, value: 0.5, format: p0 }, upd);
    function upd() {
      const I = 100 * w.value, L = 100 - I, pay = Math.min(100 * r.value, L), can = 100 * r.value <= L, stay = 100 - pay, sv = L - pay + I * v.value, fair = L + I * v.value, il = I / Math.max(1e-9, L - pay + I);
      f.plot.innerHTML = table(['Per 100 of book value', 'Leaving investor receives', 'Staying investor has in truth'], [['Without side pocket', '100.0', n1(100 * sv / stay)], ['With side pocket', `${n1(L)} at once + ${n1(I * v.value)} later`, `${n1(L)} + ${n1(I * v.value)}`]], [1]);
      f.out.innerHTML = `<span>Illiquid share after the payments: <b>${p0(Math.min(1, il))}</b></span>${can ? '' : '<span><b>Not all can be paid</b></span>'}<span>Shifted to those who stay: <b>${s1(-(stay * fair / 100 - sv))}</b> million</span>`;
      explain(f.calc, [
        ['Without a pocket the leaving investors take only liquid assets at book value. Left for the others:', T`${F(L - pay, 1)} + ${F(I, 1)}\cdot ${P(v.value, 0)} = ${F(sv, 1)}\ \text{of } ${F(stay, 1)}`],
        ['With a pocket everyone keeps a share of the illiquid investment until it is sold; nobody profits from the uncertain price, and newcomers do not take part in it. The danger: managers park failures there. Therefore side pockets must be included in the reported performance of the fund, be limited in size, and not carry fees on optimistic values.', null],
      ]);
    }
    upd();
  }

  function vizVote(root) {
    const f = frame(root, 'Removing the general partner', 'Which clause can investors use with this result?');
    const v = slider(f.ctr, { label: 'Share of committed capital voting in favour', min: 0.3, max: 1, step: 0.01, value: 0.68, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Majority required without cause', min: 0.6, max: 0.9, step: 0.05, value: 0.75, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Commitments (million)', min: 100, max: 2000, step: 100, value: 500, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Compensation in months of the fee', min: 0, max: 12, step: 1, value: 9, format: n0 }, upd);
    function upd() {
      const fee = c.value * 0.02 * m.value / 12, bad = v.value > 0.5, good = v.value >= p.value;
      f.plot.innerHTML = table(['Clause', 'Reason needed?', 'Majority', 'Reached?', 'Compensation'], [['Bad leaver (for cause)', 'yes, to be proven', 'over 50%', bad ? 'yes' : 'no', 'none'], ['Good leaver (without cause)', 'no', `at least ${p0(p.value)}`, good ? 'yes' : 'no', `${n1(fee)} million`]], good ? [1] : bad ? [0] : []);
      f.out.innerHTML = `<span>${good ? 'Separation possible without giving a reason' : bad ? 'Only possible if a serious breach can be proven' : 'No majority'}</span>`;
      explain(f.calc, [
        ['Compensation without cause (fee of 2%):', T`${c.value}\cdot 2\%\cdot\tfrac{${m.value}}{12} = ${F(fee, 1)}\ \text{million}`],
        ['“Cause” is often defined narrowly, for example as fraud confirmed by a court: this can take years. That is why the more expensive clause without cause is the more important one in practice. Usually its mere existence is enough to bring a manager to the negotiating table.', null],
      ]);
    }
    upd();
  }

  const vizExc = root => caseLab(root, 'Who bears the damage?', 'The memorandum excludes liability except in cases of fraud, gross negligence and wilful misconduct. Who pays?', [
    ['An employee enters a wrong date in spite of the usual checks; the fund pays a small penalty.', 0, '', 'An honest mistake in the ordinary course of business.'],
    ['The partners knew for months that the reconciliation did not work and did nothing.', 1, '', 'Obvious carelessness over a long period: gross negligence.'],
    ['A carefully examined investment becomes worthless.', 0, '', 'Investment risk.'],
    ['The manager pays private travel with fund money.', 1, '', 'Wilful misconduct.'],
    ['A former employee sues the fund and loses; lawyers cost 200,000.', 0, '', 'Indemnification: the fund generally bears the cost of defence.'],
  ], ['Fund, i.e. investors', 'Manager']);

  function vizFee(root) {
    const f = frame(root, 'What the fee clauses are worth', 'Commitments of 100 million, investment period of 5 years, then 5 years of selling.');
    const m = slider(f.ctr, { label: 'Fee rate', min: 0.01, max: 0.025, step: 0.0025, value: 0.02, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Fees collected from portfolio companies (million)', min: 0, max: 15, step: 1, value: 4, format: n0 }, upd);
    const o = slider(f.ctr, { label: 'Offset against the management fee', min: 0, max: 1, step: 0.1, value: 0.8, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.12, step: 0.01, value: 0.06, format: p0 }, upd);
    function upd() {
      const I = [20, 40, 60, 80, 90, 60, 45, 30, 15, 0], a = I.map(() => 100 * m.value), b = I.map((x, i) => (i < 5 ? 100 : x) * m.value), c = I.map(x => x * m.value), S = x => x.reduce((u, v) => u + v, 0), A = S(a), B = S(b), C = S(c), mx = Math.max(A, 0.1), adv = B * r.value / 4;
      f.plot.innerHTML = bars([{ label: 'Always on commitments', off: 0, w: 100 * A / mx, color: C2, text: n1(A) }, { label: 'After year 5 on invested capital', off: 0, w: 100 * B / mx, color: C1, text: n1(B) }, { label: 'Always on invested capital', off: 0, w: 100 * C / mx, color: C3, text: n1(C) }, { label: 'Second, after offset', off: 0, w: 100 * Math.max(0, B - s.value * o.value) / mx, color: C4, text: n1(Math.max(0, B - s.value * o.value)) }]);
      f.out.innerHTML = `<span>Reduction by switching the basis: <b>${n1(A - B)}</b> million</span><span>Offset: <b>${n1(s.value * o.value)}</b></span><span>Cost of paying a quarter in advance: <b>${n2(adv)}</b></span>`;
      explain(f.calc, [
        ['Commitments for five years, then invested capital:', T`5\cdot 100\cdot ${P(m.value, 2)} + (60 + 45 + 30 + 15)\cdot ${P(m.value, 2)} = ${F(B, 2)}`],
        ['Offset:', T`${F(o.value, 1)}\cdot ${s.value} = ${F(s.value * o.value, 1)}`],
        ['Quarterly in advance instead of in arrears: each payment comes a quarter earlier', T`${F(B, 1)}\cdot\frac{${P(r.value, 0)}}{4} = ${F(adv, 2)}`],
        ['A fee on invested capital from the very beginning is the cheapest, but tempts the manager to invest quickly and in quantity. The basis “commitments” during the investment period avoids that.', null],
      ]);
    }
    upd();
  }

  function vizIrr(root) {
    const f = frame(root, 'Sell early or hold? Rate of return against multiple', 'An investment of 10 million. What maximises whose result?');
    const a = slider(f.ctr, { label: 'Price after 1 year (million)', min: 10, max: 20, step: 0.5, value: 13, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth thereafter', min: 0, max: 0.35, step: 0.01, value: 0.18, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Return investors achieve elsewhere', min: 0, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Preferred return', min: 0, max: 0.12, step: 0.01, value: 0.08, format: p0 }, upd);
    function upd() {
      const Y = [1, 2, 3, 4, 5, 6, 7], V = t => a.value * (1 + g.value) ** (t - 1), irr = t => (V(t) / 10) ** (1 / t) - 1, car = t => (V(t) > 10 * (1 + h.value) ** t ? 0.2 * (V(t) - 10) : 0), fv = t => (V(t) - car(t)) * (1 + r.value) ** (7 - t), arg = k => Y.reduce((x, y) => (k(y) > k(x) + 1e-9 ? y : x), 1), i = arg(irr), w = arg(fv);
      f.plot.innerHTML = table(['Sale after year', 'Price', 'Multiple', 'Rate of return', 'Profit share (20%)', 'Investors’ wealth in year 7'], Y.map(t => [t, n1(V(t)), n2(V(t) / 10) + 'x', p1(irr(t)), n2(car(t)), n1(fv(t))]), [w - 1]);
      f.out.innerHTML = `<span>Highest rate of return: sale after year <b>${i}</b></span><span>Greatest wealth for investors: year <b>${w}</b></span>`;
      explain(f.calc, [
        ['Rate of return after five years:', T`\left(\frac{${F(V(5), 1)}}{10}\right)^{1/5} - 1 = ${P(irr(5), 1)}`],
        ['Wealth in year 7 with a sale after one year:', T`${F(V(1) - car(1), 2)}\cdot ${F(1 + r.value, 2)}^6 = ${F(fv(1), 1)}`],
        ['A quick sale adorns the rate of return and helps with raising the next fund. As long as the company grows faster than the investors’ alternative, holding on is better for them. Anyone who judges managers by rate of return alone rewards the wrong behaviour.', null],
      ]);
    }
    upd();
  }

  function vizHurt(root) {
    const f = frame(root, 'How much of their own money should managers contribute?', 'Commitment in relation to the fund, and to the manager’s wealth.');
    const S = slider(f.ctr, { label: 'Size of the fund (million)', min: 50, max: 3000, step: 50, value: 400, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Own contribution, share of the fund', min: 0, max: 0.1, step: 0.0025, value: 0.01, format: p2 }, upd);
    const W = slider(f.ctr, { label: 'Wealth of the manager team (million)', min: 2, max: 300, step: 2, value: 10, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Part of it through fee waiver instead of cash', min: 0, max: 1, step: 0.1, value: 0, format: p0 }, upd);
    function upd() {
      const c = S.value * g.value, cash = c * (1 - w.value), q = cash / W.value;
      f.plot.innerHTML = bars([{ label: 'Share of the fund', off: 0, w: Math.min(100, 100 * g.value), color: MUTED, text: p2(g.value) }, { label: 'Share of own wealth, in cash', off: 0, w: Math.min(100, 100 * q), color: q > 0.6 ? C2 : q < 0.1 ? C4 : C1, text: p0(q) }]);
      f.out.innerHTML = `<span>Contribution: <b>${n1(c)}</b> million, in cash <b>${n1(cash)}</b></span><span>${q < 0.1 ? 'Hardly hurts: weak alignment' : q > 1 ? 'Not affordable' : q > 0.6 ? 'So much that the manager may become too cautious' : 'Noticeable, but bearable'}</span>`;
      explain(f.calc, [
        ['Share of wealth at stake:', T`\frac{${S.value}\cdot ${P(g.value, 2)}\cdot(1 - ${F(w.value, 1)})}{${W.value}} = ${P(q, 0)}`],
        ['One percent is the customary figure, but the percentage of the fund says little. What counts is whether a loss would be felt. The limits of 10% and 60% used here are examples. A contribution from waived fees is worth less as a signal, since nothing leaves the manager’s own pocket.', null],
      ]);
    }
    upd();
  }

  function vizBcp(root) {
    const f = frame(root, 'What is an emergency plan worth?', 'An outage prevents trading and supervision of positions.');
    const p = slider(f.ctr, { label: 'Probability of a serious outage a year', min: 0.01, max: 0.2, step: 0.01, value: 0.04, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Damage per day (million)', min: 0.1, max: 10, step: 0.1, value: 2.4, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'Duration without plan (days)', min: 0.5, max: 15, step: 0.5, value: 3, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'Duration with plan (days)', min: 0, max: 5, step: 0.25, value: 0.5, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Yearly cost of plan and tests (million)', min: 0, max: 1, step: 0.05, value: 0.15, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'Probability that the plan works', min: 0.2, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      const a = p.value * c.value * d.value, dd = t.value * Math.min(e.value, d.value) + (1 - t.value) * d.value, b = p.value * c.value * dd, mx = Math.max(a, b + k.value, 0.001);
      f.plot.innerHTML = bars([{ label: 'Without plan', off: 0, w: 100 * a / mx, color: C2, text: n3(a) }, { label: 'With plan: damage', off: 0, w: 100 * b / mx, color: C1, text: n3(b) }, { label: 'With plan: damage and cost', off: 0, w: 100 * (b + k.value) / mx, color: C4, text: n3(b + k.value) }]);
      f.out.innerHTML = `<span>Expected yearly advantage: <b>${s0(1000 * (a - b - k.value))}</b> thousand</span><span>Worst case per event: <b>${n1(c.value * d.value)}</b> against <b>${n1(c.value * dd)}</b> million on average</span>`;
      explain(f.calc, [
        ['Without:', T`${P(p.value, 0)}\cdot ${F(c.value, 1)}\cdot ${F(d.value, 1)} = ${F(a, 3)}`],
        ['With:', T`${P(p.value, 0)}\cdot ${F(c.value, 1)}\cdot ${F(dd, 2)} + ${F(k.value, 2)} = ${F(b + k.value, 3)}`],
        ['The last slider is the most important one: a plan nobody has ever tested works perhaps half of the time. That is why examiners ask for the date and the result of the last test, not for the plan.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2dd/terms', level: 'C2',
    kicker: 'CAIA Level II · Due Diligence, Manager Selection · Chapter 35',
    title: 'Due Diligence of Terms and Business Activities',
    lead: 'When may you take your money out? Who decides if the founder leaves? Who pays for a mistake? In good times nobody asks, in bad times the answer is in a document of 120 pages that you signed years ago. This chapter reads it before signing.',
    tex: T`\text{paid} = \min\!\left(1,\ \dfrac{\htmlClass{c-beta}{\text{gate}}}{\htmlClass{c-prem}{\text{requests}}}\right)`,
    legend: [['c-beta', 'largest share paid per quarter'], ['c-prem', 'share of the fund requested']],
    story: [
      ['tm-gov', '<circle cx="60" cy="14" r="9" fill="var(--hero-accent)"/><circle cx="24" cy="48" r="9" fill="currentColor"/><circle cx="60" cy="48" r="9" fill="currentColor"/><circle cx="96" cy="48" r="9" fill="currentColor"/><path d="M60 23 V39 M54 21 L30 41 M66 21 L90 41" stroke="currentColor" stroke-width="4"/>', 'Governance', 'Committees, boards, structure'],
      ['tm-liq', '<rect x="14" y="10" width="8" height="46" fill="currentColor"/><rect x="98" y="10" width="8" height="46" fill="currentColor"/><path d="M22 18 H98 M22 32 H98 M22 46 H98 M44 10 V56 M60 10 V56 M76 10 V56" stroke="var(--hero-accent)" stroke-width="4"/>', 'Liquid and illiquid terms', 'Gates and majorities'],
      ['tm-doc', '<rect x="34" y="4" width="52" height="56" rx="4" fill="none" stroke="currentColor" stroke-width="5"/><path d="M44 18 H76 M44 29 H76 M44 40 H64" stroke="currentColor" stroke-width="4"/><path d="M60 52 L78 46" stroke="var(--hero-accent)" stroke-width="5"/>', 'Documents', 'What you sign'],
      ['tm-cont', '<path d="M66 4 L38 36 H58 L52 60 L84 26 H62 Z" fill="var(--hero-accent)"/><path d="M12 56 H40 M80 56 H108" stroke="currentColor" stroke-width="5"/>', 'Continuity', 'When the lights go out'],
    ],
    secs: [
      ['tm-theory', '0. Theory', 'Contracts for bad times', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>General partner (GP)</b><p>Manages the fund and is fully liable for its debts, usually through a company set up for the purpose.</p></div>
<div><b>Limited partner (LP)</b><p>An investor whose liability ends at the amount committed, provided it stays passive.</p></div>
<div><b>Offering memorandum</b><p>The central legal document (OM or PPM) with strategy, terms, risks and liability.</p></div>
<div><b>Partnership agreement</b><p>The contract between GP and LPs (LPA): rights, majorities, distribution, term.</p></div>
<div><b>Side letter</b><p>An individual agreement granting one investor special terms.</p></div>
<div><b>Lock-up</b><p>A period in which money cannot be withdrawn, or only for a fee.</p></div>
<div><b>Gate</b><p>An upper limit on what the fund pays out per date, even after the lock-up.</p></div>
<div><b>Governance</b><p>The system of controls that ensures supervision, independence and transparency.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In autumn 2008 many investors wanted their money back at the same time. Hundreds of hedge funds closed their gates, moved assets into side pockets or suspended payments, all entirely legally: it was in the documents. Institutions which believed they owned “quarterly liquidity” could not meet their own obligations and had to sell what could still be sold. Since then terms have been read differently: not as a formality for lawyers but as <b>options</b> that one side holds against the other. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: every clause is an option</h3>
<p>No contract can foresee everything. So it lays down <b>who decides</b> when the unforeseen happens. A gate is an option of the manager to delay payment. A key person clause is an option of the investors to stop. Options have value even when they are not exercised, and most when things become uncertain. The examiner therefore asks for each clause: Who holds the option? When will it be exercised? Whom does it harm?</p>
<table class="t"><thead><tr><th>Clause</th><th>Holder</th><th>Exercised when …</th></tr></thead><tbody>
<tr><td>gate, suspension</td><td>manager, board</td><td>many leave at once</td></tr>
<tr><td>side pocket</td><td>manager</td><td>something becomes unsaleable</td></tr>
<tr><td>extension of the term</td><td>LPs or their committee, on the GP’s proposal</td><td>the sale would be unfavourable</td></tr>
<tr><td>key person</td><td>investors</td><td>the decisive person leaves</td></tr>
<tr><td>removal without cause</td><td>investors</td><td>trust has gone</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Contracts are incomplete.</b> If everything could be regulated, only the text would matter. As it cannot, incentives, reputation and voting rights decide. We therefore assess how the parties will behave, not only what they may do.</p>
<p><b>2. Terms can be negotiated before signing only.</b> After committing capital, the investor has given away its strongest argument. This is why terms are examined before, not after, the decision.</p>
<p><b>3. The same terms affect investors differently.</b> A foundation without obligations tolerates a gate, an insurer with claims to pay does not. There are no good terms as such, only suitable ones.</p>
<p><b>4. Documents tell the truth, but not all of it.</b> We assume that what is written is valid. What is missing, for instance a key person clause, is not marked anywhere: one has to know what should be there.</p>
</div>`],
      ['tm-gov', '1. Governance', 'Collecting documents, supervision and structure', T`
<h3>Which documents?</h3>
<table class="t"><thead><tr><th>Legal</th><th>Financial</th><th>Technology and business</th></tr></thead><tbody>
<tr><td>offering memorandum, partnership and subscription agreement, side letters, certificate of incorporation, register entries, compliance manual, code of ethics, policy against money laundering</td><td>audited accounts of several years, valuation policy, recent investor reports, insurance certificates</td><td>emergency plan, IT and security policy, organisation chart, curricula vitae, presentations</td></tr>
</tbody></table>
<p>There are three sources: the <b>manager</b>, the <b>service providers</b> and <b>public registers</b>. Names of documents differ from house to house, so it is better to explain what one wants to learn than to insist on a title. If a manager does not let a document out of the house, there are two ways: <b>compromise documentation</b> (table of contents, excerpt, sample) or <b>reading on site</b>. The manager’s ready-made questionnaire (<b>DDQ</b>) is a good start, but it answers the questions the manager likes to be asked.</p>
<viz vizDoc>
<h3>Who supervises?</h3>
<deal gov>
<table class="t"><thead><tr><th>Body</th><th>Tasks</th><th>Critical question</th></tr></thead><tbody>
<tr><td><b>Internal committees</b> (operations, valuation, risk, investment, compliance)</td><td>supervision of the respective area, minutes</td><td>Do always the same three people sit in all of them?</td></tr>
<tr><td><b>Board of directors</b> of the fund</td><td>watches over gates, approves accounts, changes of documents and unusual measures, reviews valuations and service providers</td><td>Independent? On how many boards do the members sit?</td></tr>
<tr><td><b>Advisory committee of the LPs</b> (LPAC)</td><td>conflicts of interest, valuation methods, consents</td><td>Who is represented, only the largest?</td></tr>
</tbody></table>
<p>LPs should <b>not</b> sit on the investment committee. They would blur responsibility, and whoever takes an active part in management risks losing the limitation of liability. Reporting by standards such as those of the ILPA makes funds comparable.</p>
<h3>Legal structure: tax and liability</h3>
<deal master>
<p>Investors of different origin want different things: a domestic taxpayer often prefers a domestic partnership, a foreign or tax-exempt investor one in a neutral place. With a <b>master-feeder structure</b> each invests in a <b>feeder fund</b> of its own, and both feeders own shares in one <b>master fund</b> in which all trades take place. Nobody is preferred in the allocation, and every trade is made once only.</p>
<viz vizTax>
<h3>The manager’s company</h3>
<p>Who owns the company, and do they work there? Which registrations exist, since when, and are proceedings pending? The <b>chief financial officer</b> is the investor’s most important contact in the business area and needs experience in accounting for investments. For each key person one asks about compensation: individual or team performance, shares in the firm, and what makes them stay.</p>`],
      ['tm-liq', '2. Liquid and illiquid terms', 'How do you get out?', T`
<h3>Liquid funds: redemption</h3>
<p>Usual are quarterly or half-yearly redemptions with a <b>notice period</b> of 30 to 90 days. The most important check is simple: <b>do the terms fit the assets?</b> A fund with loans to insolvent companies that offers monthly redemption promises something it cannot keep. In a crisis either the first take the liquid assets, or the gate closes.</p>
<table class="t"><thead><tr><th>Term</th><th>Purpose</th><th>Danger</th></tr></thead><tbody>
<tr><td><b>Hard lock-up</b> (hedge funds 1 to 3 years)</td><td>time to build up the strategy, no fire sales</td><td>no reaction possible to bad news</td></tr>
<tr><td><b>Soft lock-up</b></td><td>exit against 1% to 5%</td><td>who receives the fee?</td></tr>
<tr><td><b>Gate</b></td><td>protects those who stay</td><td>exactly when one needs the money it is closed</td></tr>
<tr><td><b>Side pocket</b></td><td>fair treatment with unsaleable investments</td><td>storage place for failures</td></tr>
</tbody></table>
<p>A lock-up may start for each investor on entry (<b>rolling</b>) or be counted from the start of the fund.</p>
<viz vizGate>
<div class="fgrid"><div class="fcard"><span class="flabel">Share paid at the first date</span>$$\min\!\left(1, \frac{g}{q}\right)$$</div><div class="fcard"><span class="flabel">Cost of waiting with a loan</span>$$A\,(b - r)\,\frac{m}{12}$$</div></div>
<viz vizSoft>
<viz vizPocket>
<h3>Illiquid funds: term and majorities</h3>
<table class="t"><thead><tr><th>Subject</th><th>Usual arrangement</th></tr></thead><tbody>
<tr><td><b>Term</b></td><td>about 10 years, extension of up to 3 years, yearly with a simple majority or consent of the advisory committee</td></tr>
<tr><td><b>Distribution</b></td><td>as soon as possible after a sale; reinvestment only during the investment period and if agreed</td></tr>
<tr><td><b>Bad-leaver clause</b></td><td>removal for cause, simple majority, no compensation</td></tr>
<tr><td><b>Good-leaver clause</b></td><td>removal without cause, often more than 75%, compensation of 6 to 12 months of fees</td></tr>
<tr><td><b>Default of an LP</b></td><td>the others may be asked to cover the missing amount up to a limit</td></tr>
</tbody></table>
<viz vizVote>
<p>Both sides think of their reputation. In a small market in which the same people meet again and again, a removal is the last resort: the GP will hardly raise another fund, and LPs known for quick votes get fewer invitations. More in <a href="#/caia2dd/manager">holdup</a>.</p>`],
      ['tm-doc', '3. Documents', 'What you sign', T`
<h3>Fund or separate account?</h3>
<table class="t"><thead><tr><th></th><th>Limited partnership</th><th>Separate account</th></tr></thead><tbody>
<tr><td>Liability</td><td>limited to the commitment, if passive</td><td>possibly beyond the amount invested (margin, derivatives)</td></tr>
<tr><td>Transparency, control</td><td>by contract</td><td>complete</td></tr>
<tr><td>Exit</td><td>according to documents</td><td>any time, as far as assets are saleable</td></tr>
<tr><td>Others’ behaviour</td><td>affects everyone</td><td>no effect</td></tr>
</tbody></table>
<p><b>Minimum amounts</b> exist because many private funds may have only a limited number of investors. <b>Maximum amounts</b> prevent one investor’s exit from shaking the fund, and protect <a href="#/caia2dd/process">capacity</a>.</p>
<h3>Four functions of the offering memorandum</h3>
<ol>
<li><b>Inform</b>: strategy, manager, markets, earlier funds.</li>
<li><b>Disclose risks</b>, from illiquidity to loss of everything.</li>
<li><b>Assign risks</b>: who is liable for what?</li>
<li><b>Assign decisions</b>: who decides if the unexpected happens?</li>
</ol>
<p><b>Exculpation</b> frees someone from blame, <b>indemnification</b> obliges someone to compensate for damage. Usually the manager is liable only for fraud, gross negligence and wilful misconduct. If one of these words is missing, or if everything “except fraud” is excluded, the investor bears considerably more.</p>
<viz vizExc>
<h3>Lawyers and examiners read differently</h3>
<p>The lawyer looks for violations of law and of the investor’s own statutes. The operational examiner looks for <b>economic</b> consequences. A missing key person clause is perfectly legal, so the lawyer may pass it over; for the examiner it is a finding that has to be negotiated. Individual concessions are laid down in a <b>side letter</b>. It binds only the parties to it. One therefore asks what others have been promised: if the largest investor may leave monthly and everyone else half-yearly, the others pay for its exit. A <b>most-favoured-nation clause</b> gives the right to see and choose better terms granted to others.</p>
<h3>Conflicts of interest</h3>
<p>Typical are the allocation of opportunities among several funds of the manager, transactions between them, business activities outside, and services by related companies. They cannot always be avoided but must be disclosed and approved by an independent body.</p>
<h3>Fees</h3>
<viz vizFee>
<table class="t"><thead><tr><th>Question</th><th>Better for the investor</th></tr></thead><tbody>
<tr><td>Management fee in advance or in arrears?</td><td>in arrears</td></tr>
<tr><td>Offset of income from portfolio companies?</td><td>complete</td></tr>
<tr><td>Profit share by deal or for the fund as a whole?</td><td>fund as a whole, with clawback</td></tr>
<tr><td>Preferred return, and what comes after it?</td><td>see <a href="#/caia1pe/funds">structures of private equity funds</a></td></tr>
<tr><td>Who in the team shares in the profits, and when are they vested?</td><td>everyone who creates value, over several years</td></tr>
</tbody></table>
<p>A <b>preferred return</b> is intended to protect investors, but also works like the strike price of an option: a manager far below it has nothing to lose and may take excessive risks, or lose interest entirely. It also influences the timing of sales:</p>
<viz vizIrr>
<h3>Hurt money</h3>
<viz vizHurt>
<p>The contribution should be made in <b>cash</b> and with the same rank as the LPs’. Too small, it aligns nothing; too large in relation to wealth, it makes the manager more timid than diversified investors would like.</p>
<h3>Audited accounts</h3>
<table class="t"><thead><tr><th>Part</th><th>What to look for</th></tr></thead><tbody>
<tr><td><b>Audit opinion</b></td><td>unqualified? If qualified, why?</td></tr>
<tr><td><b>Assets and liabilities</b></td><td>leverage, large single items, Level 3</td></tr>
<tr><td><b>Income and expenses</b></td><td>costs charged to the fund that belong to the manager</td></tr>
<tr><td><b>Cash flows</b></td><td>profits without cash</td></tr>
<tr><td><b>Changes in partners’ capital</b></td><td>withdrawals by the manager</td></tr>
<tr><td><b>Notes</b></td><td>valuation principles, related parties, liabilities off the balance sheet, events after the closing date</td></tr>
</tbody></table>
<p>A first fund has no accounts of its own. Then one examines those of earlier funds of the same manager. The auditor’s identity and mandate are confirmed directly.</p>`],
      ['tm-cont', '4. Continuity', 'When something happens', T`
<h3>Emergency planning</h3>
<p><b>Business continuity planning</b> (BCP) comprises everything that keeps critical functions running after an unexpected interruption. <b>Disaster recovery</b> (DR) is a part of it: the concrete restoration of systems and data. The manager must be able to answer four questions: How do you supervise positions and risks if the office is inaccessible? How do you trade without the usual data and systems? How do you reach staff, brokers and investors? Who decides?</p>
<viz vizBcp>
<p>Questions about the <b>test</b>: Does it cover people or only technology? How are contact data kept up to date? How often is it carried out? Who reviews the result? When was the plan last changed? It is sometimes said that a private equity fund needs no such plan since it hardly trades. But a failure at the quarterly closing, or on the day a purchase contract must be signed, may be just as costly.</p>
<h3>Cyber security</h3>
<p>Firewalls, encryption, separate backups, multi-factor login, training against fake e-mails, and a plan for the hour after an attack. The question that reveals most: “Tell us about the last incident.” Whoever claims never to have had one has probably not noticed it. Service providers with access to data are included.</p>
<h3>Insurance</h3>
<table class="t"><thead><tr><th>Kind</th><th>Covers</th></tr></thead><tbody>
<tr><td><b>General</b></td><td>building, equipment, liability towards visitors, accidents of employees</td></tr>
<tr><td><b>Errors and omissions (E&amp;O)</b></td><td>damage from professional mistakes and negligence</td></tr>
<tr><td><b>Directors and officers (D&amp;O)</b></td><td>claims against managers and board members personally</td></tr>
<tr><td><b>Fidelity, crime</b></td><td>embezzlement by employees</td></tr>
<tr><td><b>Key person</b></td><td>financial consequences of the death or disability of a decisive person</td></tr>
<tr><td><b>Cyber</b></td><td>data loss, ransom, recovery</td></tr>
</tbody></table>
<p>One asks for the certificate, not only for a list: amount, insurer, term, deductible and exclusions. Cover of 5 million for a fund of 5 billion is decoration.</p>`],
      ['tm-prac', 'In practice', 'How terms are examined and negotiated', T`
<ol class="steps">
<li><b>Lay down your own needs</b><span class="who">institution</span><p>How much liquidity, what liability, what tax status, what reports? This list is written before reading.</p></li>
<li><b>Request documents</b><span class="who">analyst</span><p>One bundled list. Note what is refused and how it is justified.</p></li>
<li><b>Read twice</b><span class="who">lawyer and examiner</span><p>One for law and statutes, the other for economic consequences. Then compare notes.</p></li>
<li><b>Table of terms</b><span class="who">analyst</span><p>Each term next to market practice and to similar funds. Mark deviations, including missing clauses.</p></li>
<li><b>Play through three scenarios</b><span class="who">team</span><p>Founder leaves; 40% of investors want out; an error costs 10 million. Who decides, how fast, who pays?</p></li>
<li><b>Negotiate</b><span class="who">lawyer, head of investments</span><p>Two or three important points instead of twenty. Record the result in a side letter, with a most-favoured-nation clause.</p></li>
<li><b>Check the business</b><span class="who">on site</span><p>Emergency test, cyber incident, insurance certificates, ownership, compensation.</p></li>
<li><b>Keep watch</b><span class="who">yearly</span><p>Amendments of documents, new side letters, votes, changes on the board. Dates for notice in the calendar.</p></li>
</ol>`],
    ],
    deals: {
      gov: { w: 740, h: 270, aria: 'Supervision of a fund', nodes: { B: { x: 370, y: 65, label: 'Board', sub: 'independent members', kind: 'bank', w: 160 }, L: { x: 100, y: 65, label: 'Investors', sub: 'advisory committee', kind: 'me', w: 150 }, F: { x: 370, y: 205, label: 'Fund', kind: 'bank', w: 130 }, M: { x: 640, y: 205, label: 'Manager', sub: 'internal committees', kind: 'mkt', w: 150 } }, edges: [{ from: 'B', to: 'F', label: 'supervises', color: 'c1' }, { from: 'M', to: 'F', label: 'manages', color: 'c4' }, { from: 'L', to: 'F', label: 'capital, votes', color: 'c1' }, { from: 'M', to: 'B', label: 'reports', color: 'c2', dash: true }], caption: 'The manager reports to the board, not the other way round. If the manager appoints and dismisses the board at will, the supervision exists only on paper.' },
      master: { w: 740, h: 270, aria: 'Master-feeder structure', nodes: { D: { x: 100, y: 65, label: 'Domestic LPs', kind: 'me', w: 130 }, E: { x: 100, y: 205, label: 'Foreign LPs', kind: 'me', w: 130 }, X: { x: 340, y: 65, label: 'Onshore feeder', kind: 'bank', w: 150 }, Y: { x: 340, y: 205, label: 'Offshore feeder', kind: 'bank', w: 150 }, M: { x: 630, y: 135, label: 'Master fund', sub: 'all trades', kind: 'mkt', w: 150 } }, edges: [{ from: 'D', to: 'X', label: '10 million', color: 'c1' }, { from: 'E', to: 'Y', label: '15 million', color: 'c1' }, { from: 'X', to: 'M', label: '40%', color: 'c2' }, { from: 'Y', to: 'M', label: '60%', color: 'c2' }], caption: 'Both feeders own the same portfolio in proportion. Differences in return arise only from tax and costs at feeder level.' },
    },
    viz: { vizDoc, vizTax, vizGate, vizSoft, vizPocket, vizVote, vizExc, vizFee, vizIrr, vizHurt, vizBcp },
    qa: [
      ['Explain lock-up, notice period, gate and side pocket, and name whom each protects.', 'A lock-up prevents redemptions for a time after entry (hard) or makes them expensive (soft); it gives the manager time and protects other investors. The notice period lets the fund prepare for payments. A gate limits total payments per date and protects those staying from fire sales. A side pocket separates unsaleable investments so that neither leaving nor entering investors profit from a doubtful price. All of them limit the liquidity of the individual investor.', ['four terms', 'protects those who stay', 'cost: liquidity']],
      ['Compare the good-leaver and the bad-leaver clause.', 'The bad-leaver clause permits removal of the GP for cause, usually by simple majority and without compensation; but cause is difficult to define and to prove. The good-leaver clause permits removal without giving a reason, requires a qualified majority of often more than 75%, and usually provides compensation of 6 to 12 months of management fees. In practice it is clearer and faster, and often serves as leverage in negotiations.', ['cause or not', 'majority', 'compensation']],
      ['Name the four functions of an offering memorandum and explain exculpation and indemnification.', 'It informs investors, discloses risks, assigns risks and assigns decision rights. Exculpation frees a party from responsibility for certain acts; indemnification obliges a party to make good a loss. Typically the manager is exempt except in the case of fraud, gross negligence or wilful misconduct, so honest mistakes are borne by the fund.', ['four functions', 'free from blame', 'make good the loss']],
      ['Why is a preferred return a double-edged instrument?', 'It ensures that investors receive a minimum return before the manager shares in profits. But like the strike price of a call it can encourage a manager who is just below it to take more risk, and it can take away all motivation if it is far out of reach. In addition the return is measured per year, so that early sales with a high rate of return may be preferred to longer holding with a higher multiple.', ['protection', 'option', 'timing']],
      ['Why should emergency plans be examined for private equity funds as well?', 'They trade rarely but have work with fixed dates: closing of accounts, capital calls, signing of purchase contracts, offers in auctions. A failure at such a moment can cost a transaction or damage trust. Moreover they hold confidential data on companies and investors. The most important evidence is the result of the last test.', ['deadlines', 'data', 'tests']],
    ],
    probs: [
      ['Gate (5 points)', 'A fund pays at most 10% of its value per quarter. Requests for 40% of the fund arrive at once; your request is 20 million. Value constant apart from payments. First and second payment? When is everything paid?', [
        ['First', T`$$20\cdot\tfrac{10}{40} = 5.0\ \text{million}$$`],
        ['Second', T`$$\text{fund } 90,\ \text{gate } 9,\ \text{open } 30:\ 15\cdot\tfrac{9}{30} = 4.5$$`],
        ['Pattern', T`$$5\,(1 + 0.9 + 0.9^2 + \dots) = 50\,(1 - 0.9^n)$$`],
        ['Everything paid', T`$$0.9^n = 0.6\ \Rightarrow\ n = 4.85:\ \text{fifth quarter}$$`]]],
      ['Soft lock-up (3 points)', 'You need 10 million, 8 months before the end of a soft lock-up with a fee of 3%. A loan costs 7%, the fund is expected to yield nothing. What do you do?', [
        ['Leave', T`$$10\cdot 3\% = 0.30\ \text{million}$$`],
        ['Wait and borrow', T`$$10\cdot 7\%\cdot\tfrac{8}{12} = 0.47$$`],
        ['Result', 'Leave now. Below 5.1 months waiting would be cheaper.']]],
      ['Fees (5 points)', 'Commitments 100 million, fee 2%: five years on commitments, then on invested capital of 60, 45, 30, 15 and 0 million. The GP collects 4 million from portfolio companies, offset 80%. Total fee before and after offset? Yearly cost of paying quarterly in advance at 6% in the first years?', [
        ['First five years', T`$$5\cdot 2 = 10$$`],
        ['Afterwards', T`$$2\%\cdot 150 = 3$$`],
        ['After offset', T`$$13 - 0.8\cdot 4 = 9.8\ \text{million}$$`],
        ['In advance', T`$$4\cdot 0.5\cdot\tfrac{6\%}{4} = 0.03\ \text{million a year}$$`]]],
      ['Rate of return or multiple (5 points)', 'An investment of 10 million can be sold after one year for 13 million, or after five years for 25 million. Rates of return? What is better for investors who achieve 8% elsewhere (without profit share)?', [
        ['Rates of return', T`$$30\%\ \text{and } 2.5^{1/5} - 1 = 20.1\%$$`],
        ['Early sale, reinvested', T`$$13\cdot 1.08^4 = 17.7$$`],
        ['Comparison', T`$$17.7 \lt 25$$`],
        ['Interpretation', 'The lower rate of return brings 7 million more wealth. The rate of return assumes that the money can be reinvested at 30%.']]],
      ['Emergency plan (4 points)', 'A serious outage occurs with a probability of 4% a year and costs 2.4 million per day. Without a plan it lasts 3 days, with one half a day. Cost of the plan 150,000 a year. Worthwhile?', [
        ['Without', T`$$0.04\cdot 7.2 = 0.288\ \text{million}$$`],
        ['With', T`$$0.04\cdot 1.2 = 0.048$$`],
        ['Advantage', T`$$0.240 - 0.150 = 0.090\ \text{million a year}$$`],
        ['Caveat', 'If the plan works in only half of the cases, the saving is 0.120 and the plan does not pay.']]],
    ],
    vignette: '<p><b>Case.</b> The insurer Norvik Mutual considers 30 million for the <b>Halcyon Distressed Fund</b> (400 million), which buys loans of insolvent companies. Selling them takes nine months on average. Terms: redemption quarterly with notice of 45 days, gate of 10% of the fund per quarter, soft lock-up of one year with a fee of 4%, paid to the manager.</p><p>Side pockets make up 22% of the assets; the performance presented to investors is calculated “without side pockets”. The memorandum excludes any liability “except in the case of fraud”. There is no key person clause, although all decisions are made by founder Emeka Strand. The fee is payable quarterly in advance. The GP’s contribution is 0.3%, by waiving fees. By side letter the largest investor (25% of the fund) may leave monthly without a gate. The emergency plan dates from four years ago and has never been tested. The audit opinion for last year is qualified “with regard to the valuation of certain loans”.</p>',
    mcq: [
      ['The basic problem of the liquidity terms is:', ['redemption is faster than the assets can be sold', 'the notice period is too long', 'the lock-up is hard', 'the gate is too wide'], 0, 'Investors may leave every quarter, but a loan takes nine months to sell. If many leave, there is a fire sale.'],
      ['Requests for 35% of the fund arrive, including Norvik’s entire 30 million. The first quarterly payment:', ['8.6 million', '3.0 million', '10.5 million', '30 million'], 0, '30 · 10 / 35.'],
      ['The fee for leaving early should instead be paid to:', ['the fund, i.e. the remaining investors', 'the administrator', 'the board', 'the leaving investor'], 0, 'They bear the costs caused by the departure. If it goes to the manager, it earns from dissatisfaction.'],
      ['Good practice for the reported performance:', ['includes the side pockets', 'excludes them permanently', 'shows only the side pockets', 'excludes them if they lose'], 0, 'Otherwise 22% of the assets would disappear from the result, usually the worst ones.'],
      ['The liability clause lacks, compared with market practice:', ['gross negligence and wilful misconduct', 'fraud', 'market losses', 'acts of nature'], 0, 'Even severe carelessness would remain without consequences. Market losses, on the other hand, are nowhere borne by the manager.'],
      ['Because of this, damage through extreme carelessness would be borne by:', ['the fund and thus the investors', 'the GP', 'the auditor', 'the insurer of the building'], 0, 'Exculpation and indemnification mean that the partnership pays, and thus everyone who has invested in it.'],
      ['The missing key person clause is:', ['legal, but an economic risk to be negotiated', 'a violation of law', 'irrelevant for hedge funds', 'advantageous to Norvik'], 0, 'Nobody is obliged to agree on it. But if Strand leaves, investors remain bound to a fund without its decision-maker.'],
      ['The side letter of the largest investor harms the others mainly because:', ['it can withdraw the liquid assets before them', 'it pays higher fees', 'it cannot vote', 'side letters are prohibited'], 0, 'In a crisis a quarter of the capital leaves first with the liquid part. The others stay behind with loans that are difficult to sell.'],
      ['Which clause gives Norvik access to such terms?', ['most-favoured-nation clause', 'clawback', 'bad-leaver clause', 'exculpation'], 0, 'It gives the right to choose the better terms granted to others, often limited to investors of the same size.'],
      ['The GP’s contribution is a weak signal because it is:', ['small and not made in cash', 'too large', 'made too early', 'of the same rank as the LPs’'], 0, 'Whoever waives a fee does not feel a loss as strongly as with money already owned, and 0.3% is little in any case.'],
      ['The qualified audit opinion requires:', ['clarification with auditor and manager before any investment', 'no reaction', 'the immediate dismissal of the auditor by Norvik', 'a higher expected return'], 0, 'Precisely the most important figure, the value of the loans, was not confirmed. Before this is clarified, nobody knows what one is buying.'],
      ['What is the most important evidence about the emergency plan?', ['date and result of the last test', 'number of pages', 'the signature of the founder', 'the cost'], 0, 'A plan never tested is a hope. The test shows whether data can really be restored.'],
    ],
    sum: {
      formulas: [['gate', T`$\min(1, g/q)$`, 'g: limit, q: requests'], ['wait or leave', T`$A(b-r)\frac{m}{12}\ \text{vs}\ A\,c$`, 'soft lock-up'], ['fee after offset', 'fee − offset · portfolio income', ''], ['rate of return', T`$(V/I)^{1/t} - 1$`, 'against multiple V/I'], ['emergency plan', T`$p\,D\,(d_0 - d_1) - K$`, 'saving less cost']],
      mistakes: [['“Quarterly liquidity” = money after a quarter.', 'Notice, gate, side pocket.'], ['No violation of law, no problem.', 'Look for what is missing.'], ['1% own contribution is always enough.', 'Compare with the wealth.'], ['High rate of return = much money.', 'Also look at the multiple.']],
      terms: [['LPAC', 'advisory committee of the limited partners'], ['compromise documentation', 'excerpts instead of the full document'], ['feeder fund', 'vehicle through which investors take part in the master fund'], ['exculpation', 'release from blame'], ['indemnification', 'duty to make good a loss'], ['hurt money', 'own capital contribution of the GP'], ['E&O', 'errors and omissions insurance']],
      goals: [['Governance', '<a href="#tm-gov">Part 1</a>'], ['Liquid and illiquid terms', '<a href="#tm-liq">Part 2</a>, T1–T2, P1–P2'], ['Documents', '<a href="#tm-doc">Part 3</a>, T3–T4, P3–P4'], ['Continuity', '<a href="#tm-cont">Part 4</a>, T5, P5']],
      note: 'Previous: <a href="#/caia2dd/operations">Operational Due Diligence</a>. Next: <a href="#/caia2dd/standards">Operational Due Diligence and Standards</a>.',
    },
    defs: { g: ['Gate', 'largest share of the fund paid per date'], q: ['Requests', 'as a share of the fund'], A: ['Amount', ''], b: ['Interest on the loan', ''], r: ['Expected return of the fund', ''], m: ['Months until the end', ''], c: ['Early redemption fee', ''], V: ['Sale price', ''], I: ['Amount invested', ''], t: ['Years', ''], n: ['Number of quarters', ''], p: ['Probability of an outage', ''], D: ['Damage per day', ''], d0: ['Duration without plan', ''], d1: ['Duration with plan', ''], K: ['Yearly cost of the plan', ''] },
    symbols: [['g', 'g'], ['q', 'q'], ['A', 'A'], ['b', 'b'], ['r', 'r'], ['m', 'm'], ['c', 'c'], ['V', 'V'], ['I', 'I'], ['t', 't'], ['n', 'n'], ['p', 'p'], ['D', 'D'], ['d_0', 'd0'], ['d_1', 'd1'], ['K', 'K']],
    terms: [['clawback', 'Repayment of excess profit share.'], ['most-favoured-nation clause', 'Right to receive the better terms granted to others.'], ['gross negligence', 'Serious disregard of obvious care.'], ['wilful misconduct', 'Deliberate wrongdoing.'], ['fire sales', 'Forced sales at very low prices.'], ['key person', 'Someone on whom the success of the fund depends.'], ['multi-factor login', 'Signing in with a password and a second proof.'], ['vested', 'Finally earned, no longer lost on leaving.'], ['deductible', 'Part of the damage the insured bears.']],
  });
})();
