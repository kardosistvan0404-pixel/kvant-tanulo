/* CAIA Level II · Due Diligence, Manager Selection · Operational Due Diligence (chapter 34)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizDiv(root) {
    const f = frame(root, 'Spreading operational risk over many funds', 'Each fund may collapse for operational reasons, independently of the others.');
    const n = slider(f.ctr, { label: 'Number of equally large funds', min: 1, max: 80, step: 1, value: 10, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Probability of collapse in the period', min: 0.005, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Loss in the event of a collapse', min: 0.2, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    function upd() {
      const N = n.value, B = []; let q = (1 - p.value) ** N; for (let k = 0; k <= Math.min(N, 12); k++) { B.push(q); q *= (N - k) / (k + 1) * p.value / (1 - p.value); }
      let c = 0, w = 0; for (; w < B.length - 1; w++) { c += B[w]; if (c >= 0.99) break; }
      const sd = Math.sqrt(p.value * (1 - p.value) / N) * l.value, X = Array.from({ length: 80 }, (_, i) => i + 1);
      draw(f.plot, { height: 200, x: { domain: [1, 80], label: 'Number of funds', format: n0 }, y: { domain: [0, Math.sqrt(p.value * (1 - p.value)) * l.value * 1.05], label: 'Volatility from collapses', format: p1 }, series: [{ type: 'line', data: X.map(x => [x, Math.sqrt(p.value * (1 - p.value) / x) * l.value]), color: C1, width: 3 }, { type: 'points', data: [[N, sd]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Expected loss: <b>${p1(p.value * l.value)}</b>, whatever the number</span><span>No collapse at all: <b>${p0(B[0])}</b></span><span>Loss not exceeded with 99% probability: <b>${p1(w * l.value / N)}</b></span>`;
      explain(f.calc, [
        ['Probability of being spared:', T`(1 - ${F(p.value, 3)})^{${N}} = ${P(B[0], 0)}`],
        ['A single collapse costs the portfolio', T`${P(l.value, 0)}/${N} = ${P(l.value / N, 1)}`],
        ['Diversification makes the loss bearable and predictable, but it does not remove it: the expected loss remains, and no premium is paid for it. Only a good examination lowers the average. Someone who doubles the number of funds and examines each half as well may be worse off.', null],
      ]);
    }
    upd();
  }

  const vizSrc = root => caseLab(root, 'Error, conflict or fraud?', 'Assign the source of operational risk.', [
    ['A price rise pushes a position over the 10% limit without any trade.', 0, '', 'A passive breach: unintended.'],
    ['Limits are tested at month end, so the trader exceeds them only in between.', 1, '', 'Gaming: observing the letter of the rule and circumventing its purpose.'],
    ['Investors receive statements on assets that do not exist.', 2, '', ''],
    ['An order to buy is entered as an order to sell.', 0, '', ''],
    ['The manager assigns costs of his own company to the fund, supported by a generous reading of the contract.', 1, '', 'Self-interest at the expense of the investors; with deliberate deception it would be fraud.'],
    ['An employee transfers fund money to a fictitious supplier.', 2, '', ''],
  ], ['Operational error', 'Agency conflict', 'Fraud']);

  function vizAlloc(root) {
    const f = frame(root, 'Who gets the winning trades?', 'A manager runs fund A with a performance fee and account B with a fixed fee. Both take part in the same block trades.');
    const w = slider(f.ctr, { label: 'Share of assets in fund A', min: 0.1, max: 0.9, step: 0.05, value: 0.6, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Extra share of winners shifted to A', min: 0, max: 0.4, step: 0.02, value: 0.2, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Total yearly gain of winning trades (% of all assets)', min: 0.02, max: 0.2, step: 0.01, value: 0.12, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Total yearly loss of losing trades', min: 0, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const a = w.value, sg = Math.min(1, a + t.value), sl = Math.max(0, a - t.value), rA = (sg * g.value - sl * l.value) / a, rB = ((1 - sg) * g.value - (1 - sl) * l.value) / (1 - a), r = g.value - l.value;
      f.plot.innerHTML = table(['', 'Fund A', 'Account B', 'Together'], [['Share of winners', p0(sg), p0(1 - sg), '100%'], ['Share of losers', p0(sl), p0(1 - sl), '100%'], ['Return with fair allocation', h1(r), h1(r), h1(r)], ['Return with shifting', h1(rA), h1(rB), h1(r)]], [3]);
      const extra = 0.2 * (Math.max(0, rA) - Math.max(0, r)) * a;
      f.out.innerHTML = `<span>Difference between A and B: <b>${h1(rA - rB)}</b></span><span>Extra performance fee (20%): <b>${p2(extra)}</b> of all assets</span>`;
      explain(f.calc, [
        ['Fund A:', T`\frac{${F(sg, 2)}\cdot ${P(g.value, 0)} - ${F(sl, 2)}\cdot ${P(l.value, 0)}}{${F(a, 2)}} = ${P(rA, 1)}`],
        ['Account B:', T`\frac{${F(1 - sg, 2)}\cdot ${P(g.value, 0)} - ${F(1 - sl, 2)}\cdot ${P(l.value, 0)}}{${F(1 - a, 2)}} = ${P(rB, 1)}`],
        ['The total remains the same; only the distribution changes. This is why the split must be fixed before the trade, normally in proportion to size, and why one compares the returns of similar accounts of one manager.', null],
      ]);
    }
    upd();
  }

  function vizRecon(root) {
    const f = frame(root, 'Find the difference: two or three sources', 'Records of the fund, the prime broker and the administrator. Some entries are wrong.');
    const k = slider(f.ctr, { label: 'Number of sources compared', min: 2, max: 3, step: 1, value: 2, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Probability of an error per entry', min: 0, max: 0.3, step: 0.02, value: 0.14, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Day', min: 1, max: 30, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const R = rng(40 + s.value), N = ['Share Alfa', 'Share Beta', 'Bond Gamma', 'Swap Delta', 'Loan Epsilon', 'Future Zeta'], rows = [], hot = []; let found = 0, solved = 0;
      N.forEach((x, i) => { const q = 100 * Math.round(20 + 180 * R()), v = [0, 1, 2].map(() => { const u = R(), z = R(); return u < e.value ? Math.round(q * (z < 0.4 ? 10 : z < 0.7 ? 0 : 1.1)) : q; }), u = v.slice(0, k.value), d = new Set(u).size; let t = 'agrees'; if (d > 1) { hot.push(i); found++; if (k.value === 3 && d === 2) { const o = [0, 1, 2].find(j => u.filter(y => y === u[j]).length === 1); t = 'odd one out: ' + ['fund', 'prime broker', 'administrator'][o]; solved++; } else t = 'break: who is right?'; } rows.push([x, n0(v[0]), n0(v[1]), k.value === 3 ? n0(v[2]) : 'not asked', t]); });
      f.plot.innerHTML = table(['Position', 'Fund', 'Prime broker', 'Administrator', 'Result'], rows, hot);
      f.out.innerHTML = `<span>Breaks: <b>${found}</b></span><span>With an immediate indication of the source: <b>${solved}</b></span>`;
      explain(f.calc, [
        ['Probability that all entries of a position are correct:', T`(1 - ${F(e.value, 2)})^{${k.value}} = ${P((1 - e.value) ** k.value, 0)}`],
        ['With two sources one knows only that someone is wrong. With a third, independent one there is usually a majority, and the fund can no longer be mistaken together with a single partner. Therefore the triangular comparison is regarded as the better practice.', null],
      ]);
    }
    upd();
  }

  function vizSweep(root) {
    const f = frame(root, 'How often should idle cash be collected?', 'Profits from trades accumulate at the counterparty until the fund withdraws them.');
    const a = slider(f.ctr, { label: 'Inflow per trading day (million)', min: 0.1, max: 5, step: 0.1, value: 2, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Interest on own account', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Yearly probability of failure of the counterparty', min: 0, max: 0.05, step: 0.0025, value: 0.01, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Cost per transfer', min: 100, max: 5000, step: 100, value: 500, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Days between transfers', min: 1, max: 60, step: 1, value: 21, format: n0 }, upd);
    function upd() {
      const it = x => a.value * x / 2 * r.value, de = x => a.value * x / 2 * q.value * 0.6, co = x => 250 / x * c.value / 1e6, tot = x => it(x) + de(x) + co(x), X = Array.from({ length: 60 }, (_, i) => i + 1), Y = X.map(tot), o = X[Y.indexOf(Math.min(...Y))];
      draw(f.plot, { height: 200, x: { domain: [1, 60], label: 'Days between transfers', format: n0 }, y: { domain: [0, Math.max(...Y) * 1.08], label: 'Yearly cost, million', format: n2 }, legend: [{ label: 'total', color: C1 }, { label: 'transfers only', color: MUTED }], series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, co(x)]), color: MUTED, width: 2, dash: true }, { type: 'points', data: [[d.value, tot(d.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Average balance: <b>${n1(a.value * d.value / 2)}</b> million, at most ${n1(a.value * d.value)}</span><span>Yearly cost: <b>${n0(tot(d.value) * 1000)}</b> thousand</span><span>Cheapest: every <b>${o}</b> day${o > 1 ? 's' : ''}</span>`;
      explain(f.calc, [
        ['Interest forgone:', T`${F(a.value * d.value / 2, 1)}\cdot ${P(r.value, 1)} = ${F(it(d.value), 3)}\ \text{million}`],
        ['Expected loss, if 60% is lost on failure:', T`${F(a.value * d.value / 2, 1)}\cdot ${P(q.value, 2)}\cdot 0.6 = ${F(de(d.value), 3)}`],
        ['Transfers:', T`${n0(250 / d.value)}\cdot ${c.value} = ${F(co(d.value), 3)}\ \text{million}`],
        ['Collecting frequently almost always pays, or automatically as soon as a threshold is reached. The investor asks for the rule and for the last month in which it was not kept.', null],
      ]);
    }
    upd();
  }

  function vizNav(root) {
    const f = frame(root, 'What does a wrong net asset value do?', 'A new investor enters at a wrong unit price. Later the error is corrected.');
    const e = slider(f.ctr, { label: 'Error in the reported value', min: -0.2, max: 0.2, step: 0.01, value: 0.03, format: h0 }, upd);
    const s = slider(f.ctr, { label: 'New money (million)', min: 0, max: 200, step: 5, value: 20, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Redemptions at the same time (million)', min: 0, max: 100, step: 5, value: 0, format: n0 }, upd);
    function upd() {
      const N0 = 200, U0 = 2, p = 100 * (1 + e.value), uS = s.value / p, uR = r.value / p, U = U0 + uS - uR, A = N0 + s.value - r.value, q = A / U, dS = uS * q - s.value, dR = r.value - uR * 100, dO = (U0 - uR) * (q - 100);
      f.plot.innerHTML = table(['Group', 'Paid or due', 'After correction', 'Gain or loss (million)'], [['New investors', n1(s.value), n2(uS * q), s2(dS)], ['Investors leaving', n2(uR * 100), n1(r.value), s2(dR)], ['Investors staying', n1((U0 - uR) * 100), n2((U0 - uR) * q), s2(dO)]], [0]);
      f.out.innerHTML = `<span>Unit price reported: <b>${n2(p)}</b>, true: 100.00, after correction: <b>${n2(q)}</b></span>${s.value > 0 ? `<span>New investors: <b>${h2(dS / s.value)}</b></span>` : ''}`;
      explain(f.calc, [
        ['Units for the new money (million units):', T`${s.value}/${F(p, 2)} = ${F(uS, 4)}`],
        ['Unit price after correction:', T`\frac{200 + ${s.value} - ${r.value}}{2 + ${F(uS, 4)} - ${F(uR, 4)}} = ${F(q, 2)}`],
        ['The error creates no money, it redistributes it. Too high a value harms those who enter and favours those who leave; those who stay gain from the entries and pay for the exits. With too low a value everything is reversed. This is why the administrator, not the manager, should calculate the value.', null],
      ]);
    }
    upd();
  }

  function vizCheck(root) {
    const f = frame(root, 'Whom should one investigate?', 'Three models of choosing people for background checks, applied to one fund.');
    const m = slider(f.ctr, { label: 'Model: 1 ownership, 2 investment authority, 3 risk control', min: 1, max: 3, step: 1, value: 1, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cost per investigation', min: 500, max: 8000, step: 250, value: 2500, format: n0 }, upd);
    function upd() {
      const D = [['Founder, chief investment officer', 1, 1, 1], ['Silent partner', 1, 0, 0], ['Portfolio manager, not a partner', 0, 1, 1], ['Senior trader', 0, 1, 1], ['Chief operating officer', 0, 0, 1], ['Head of finance (signs transfers)', 0, 0, 1], ['Head of compliance', 0, 0, 1], ['Junior analyst', 0, 0, 0]], j = m.value, k = D.filter(x => x[j]).length;
      f.plot.innerHTML = table(['Person', 'Ownership', 'Investment authority', 'Controls risk', 'Investigated?'], D.map(x => [x[0], x[1] ? 'yes' : '', x[2] ? 'yes' : '', x[3] ? 'yes' : '', x[j] ? 'yes' : '']), D.map((x, i) => (x[j] ? i : -1)).filter(i => i >= 0));
      f.out.innerHTML = `<span>Investigations: <b>${k}</b></span><span>Cost: <b>${n0(k * c.value)}</b></span><span>People with access to risk not covered: <b>${D.filter(x => x[3] && !x[j]).length}</b></span>`;
      explain(f.calc, [
        [['Ownership: clear and cheap, but employees who move money without being partners remain unexamined.', 'Investment authority: captures everyone who can lose money by trading, not those who can transfer it.', 'Risk control: the most comprehensive and most expensive. A silent partner may be added in individual cases.'][m.value - 1], null],
        ['Titles are not decisive. If it emerges during the visit that an assistant with an inconspicuous title releases every payment, this person belongs on the list.', null],
      ]);
    }
    upd();
  }

  function vizEyes(root) {
    const f = frame(root, 'Two signatures: how independent are they?', 'Probability that a wrong or fraudulent payment slips through.');
    const n = slider(f.ctr, { label: 'Number of checks', min: 1, max: 5, step: 1, value: 2, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Share of wrong payments one check catches', min: 0.5, max: 0.99, step: 0.01, value: 0.9, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Probability that all checks are blind together', min: 0, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const q = k => g.value + (1 - g.value) * (1 - d.value) ** k;
      f.plot.innerHTML = bars([1, 2, 3, 4, 5].map(k => ({ label: `${k} check${k > 1 ? 's' : ''}`, off: 0, w: 100 * q(k) / q(1), color: k === n.value ? C1 : MUTED, text: p2(q(k)) })));
      f.out.innerHTML = `<span>Slips through: <b>${p2(q(n.value))}</b></span><span>If the checks were truly independent: <b>${p2((1 - d.value) ** n.value)}</b></span>`;
      explain(f.calc, [
        ['Together:', T`${F(g.value, 2)} + ${F(1 - g.value, 2)}\cdot(1 - ${F(d.value, 2)})^{${n.value}} = ${P(q(n.value), 2)}`],
        ['A joint blind spot arises if both signatories are dependent on the same boss, are related, or if the second merely relies on the first. More signatures then hardly help. What helps is a check from outside: the administrator who releases the payment.', null],
      ]);
    }
    upd();
  }

  const vizPers = root => caseLab(root, 'Which rule applies?', 'Private trading by employees.', [
    ['An employee asks compliance before buying a share for his own account.', 0, '', ''],
    ['Nobody may trade a share because the firm holds confidential information about the company.', 1, '', ''],
    ['For five days before and after a trade of the fund the same share is prohibited.', 2, '', ''],
    ['Whoever buys must hold for at least 60 days.', 3, '', 'Prevents short-term trading.'],
    ['An exception is granted to an employee who urgently needs money for hospital costs and sells at a loss.', 4, '', ''],
    ['Compliance compares the broker statements with the requests.', 5, '', ''],
  ], ['Pre-clearance', 'Restricted list', 'Blackout period', 'Minimum holding period', 'Hardship exemption', 'Post-clearance']);

  function vizScore(root) {
    const f = frame(root, 'From findings to the decision', 'Scores from 1 (poor) to 5 (very good), weighted.');
    const N = ['Valuation', 'Cash control', 'Third parties', 'Compliance', 'Technology'], W = [0.3, 0.25, 0.2, 0.15, 0.1], D = [2, 4, 5, 4, 3];
    const S = N.map((x, i) => slider(f.ctr, { label: `${x} (weight ${p0(W[i])})`, min: 1, max: 5, step: 1, value: D[i], format: n0 }, upd));
    const k = slider(f.ctr, { label: 'Minimum in every area', min: 1, max: 4, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      if (!k) return; const a = S.reduce((x, y, i) => x + y.value * W[i], 0), lo = Math.min(...S.map(x => x.value)), v = lo < k.value ? 0 : a < 2.5 ? 0 : a < 3.75 ? 1 : 2;
      f.plot.innerHTML = bars(N.map((x, i) => ({ label: x, off: 0, w: S[i].value * 20, color: S[i].value < k.value ? C2 : C1, text: n0(S[i].value) })));
      f.out.innerHTML = `<span>Weighted average: <b>${n2(a)}</b></span><span>Decision: <b>${['no investment', 'reduced investment, conditions', 'investment as planned'][v]}</b></span>${lo < k.value ? '<span>Minimum not reached in one area</span>' : ''}`;
      explain(f.calc, [
        ['Average:', T`${S.map((x, i) => T`${F(W[i], 2)}\cdot ${x.value}`).join(' + ')} = ${F(a, 2)}`],
        ['The limits (2.5 and 3.75) are examples. An average can hide a fatal weakness: very good computers do not compensate for the manager pricing his own positions. Hence the additional minimum in each area.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2dd/operations', level: 'C2',
    kicker: 'CAIA Level II · Due Diligence, Manager Selection · Chapter 34',
    title: 'Operational Due Diligence',
    lead: 'About half of all failed hedge funds in one well-known study did not fail because of bad investments but because of processes: missing controls, invented prices, stolen money. Operational due diligence looks where no presentation leads: into the bookkeeping, the bank account and the server room.',
    tex: T`\text{fund} = \htmlClass{c-beta}{\text{broker}} = \htmlClass{c-prem}{\text{administrator}}\ ?`,
    legend: [['c-beta', 'second source'], ['c-prem', 'third, independent source']],
    story: [
      ['op-four', '<rect x="8" y="24" width="22" height="16" fill="currentColor"/><rect x="36" y="24" width="22" height="16" fill="currentColor" opacity=".7"/><rect x="64" y="24" width="22" height="16" fill="currentColor" opacity=".5"/><rect x="92" y="24" width="20" height="16" fill="var(--hero-accent)"/><path d="M8 50 H112" stroke="currentColor" stroke-width="3"/>', 'Four areas', 'The life of a trade'],
      ['op-cash', '<circle cx="42" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="72" cy="32" r="18" fill="var(--hero-accent)" opacity=".8"/>', 'Cash and valuation', 'Who can move money?'],
      ['op-third', '<path d="M60 8 L104 54 H16 Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="10" r="8" fill="var(--hero-accent)"/><circle cx="18" cy="54" r="8" fill="currentColor"/><circle cx="102" cy="54" r="8" fill="currentColor"/>', 'Third parties', 'Independent eyes'],
      ['op-tech', '<rect x="26" y="8" width="68" height="40" rx="4" fill="none" stroke="currentColor" stroke-width="5"/><path d="M46 58 H74" stroke="currentColor" stroke-width="5"/><path d="M42 28 L54 38 L78 18" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Technology', 'Compliance, visit, decision'],
    ],
    secs: [
      ['op-theory', '0. Theory', 'A risk nobody is paid for', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Operational risk</b><p>Losses that do not come from the investment decision but from processes, people and systems.</p></div>
<div><b>Middle and back office</b><p>The people who support, record, reconcile and pay after the front office has decided.</p></div>
<div><b>Segregation of duties</b><p>No person controls a transaction from beginning to end.</p></div>
<div><b>Reconciliation</b><p>Comparison of one’s own records with those of others.</p></div>
<div><b>Administrator</b><p>An independent company that keeps the fund’s books, processes subscriptions and calculates the value.</p></div>
<div><b>Prime broker</b><p>A bank that finances the trades of a fund, lends securities and holds assets.</p></div>
<div><b>Net asset value</b><p>Value of the assets less liabilities; the basis for entries, exits and fees.</p></div>
<div><b>Compliance</b><p>Observance of laws and of one’s own rules, and the department that ensures it.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 2003 Feffer and Kundro examined more than a hundred failed hedge funds from two decades. The result attracted attention: <b>half</b> of the failures were due to operational weaknesses alone, such as invented values or stolen money. Five years later Bernard Madoff’s fraud came to light. He had been trader, custodian and record keeper in one person, and a tiny unknown auditor signed the accounts. Many professional investors had seen the splendid returns and never asked about the operation. Since then operational due diligence has been a profession of its own, often with a <b>right of veto</b>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: avoid, do not weigh</h3>
<p>Whoever bears market risk is paid for it on average, because somebody must bear it. Operational risk is different: it concerns only this one fund, and whoever invests elsewhere avoids it without giving up anything. <b>So there is no premium for it.</b> It follows that operational defects are not weighed against expected returns like a higher volatility. They are remedied, or one stays away.</p>
<viz vizDiv>
<p>Christory, Daul and Giraud concluded that about <b>40 funds</b> diversify operational risk reasonably well, that the examination should follow the most important risk factors, and that good estimates of operational risk improve the picture of risk and return. Brown and co-authors found that operational and investment risk <b>reinforce each other</b>: a fund with poor controls fails more often through excessive investment risks. This fits the picture of the trader whom nobody stops.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Operational failures are largely independent of the market and of each other.</b> Only then does spreading help. In a crisis they accumulate, because falling prices bring to light what was hidden before.</p>
<p><b>2. What is written is not necessarily what is done.</b> A manual proves nothing. Only the visit and the tracing of actual trades show whether it is followed, so an examination based on documents alone rests on an untested assumption.</p>
<p><b>3. Third parties are truly independent.</b> The entire system of cross-checks rests on this. An administrator who belongs to the manager’s brother-in-law is no second source.</p>
<p><b>4. The past is an incomplete guide.</b> Most frauds began in firms that had been honest for years. A one-off examination is therefore only a snapshot and must be repeated.</p>
</div>`],
      ['op-four', '1. Four areas', 'The life of a trade', T`
<h3>Three sources of operational risk</h3>
<viz vizSrc>
<p>Limit breaches are divided into <b>passive</b> ones (prices moved) and <b>active</b> ones (someone traded). <b>Gaming</b> means observing the letter of a rule and undermining its purpose. Fraud needs an opportunity, and only this can be influenced from outside: through separation of duties and independent checks.</p>
<h3>Prevention, detection, mitigation</h3>
<table class="t"><thead><tr><th>Step</th><th>At the manager</th><th>At the investor</th></tr></thead><tbody>
<tr><td><b>Prevent</b></td><td>procedures, training, selection of staff</td><td>examination before investing</td></tr>
<tr><td><b>Detect</b></td><td>reconciliation, limits, alarms</td><td>regular confirmation from third parties</td></tr>
<tr><td><b>Mitigate</b></td><td>rapid correction, reserves, insurance</td><td>spreading, limited position, right of exit</td></tr>
</tbody></table>
<h3>The four functions after the investment decision</h3>
<deal life>
<table class="t"><thead><tr><th>Function</th><th>Meaning</th><th>What the examiner asks</th></tr></thead><tbody>
<tr><td><b>Execution</b></td><td>the decision becomes a completed trade, by telephone or an order management system</td><td>Who may place orders? Are the systems connected or is data typed by hand? Are calls recorded?</td></tr>
<tr><td><b>Posting and settlement</b></td><td>entry in one’s own books, first comparison with the confirmation</td><td>Does someone else enter it than the trader?</td></tr>
<tr><td><b>Allocation</b></td><td>division among funds and accounts by a rule laid down beforehand</td><td>Proportional? Who may deviate, and is this documented?</td></tr>
<tr><td><b>Reconciliation</b></td><td>own records against prime broker, administrator, counterparty</td><td>How often? Who resolves differences? What is the oldest open one?</td></tr>
</tbody></table>
<viz vizAlloc>
<h3>Reconciliation: better with three</h3>
<viz vizRecon>
<p>For liquid securities reconciliation takes place on the business day after the trade (<b>T+1</b>), for bank loans it may take weeks. Best practice is daily. Funds with few trades sometimes do it less often to save work: understandable, but an error then goes unnoticed for longer.</p>`],
      ['op-cash', '2. Cash and valuation', 'Who can move money, and who says what things are worth?', T`
<h3>Four kinds of cash</h3>
<table class="t"><thead><tr><th>Cash for …</th><th>Danger</th><th>Good practice</th></tr></thead><tbody>
<tr><td><b>expenses of the fund</b></td><td>invented invoices, private costs</td><td>the person who logs an invoice does not approve it; two signatures, at least one from the senior list; higher amounts, higher approval</td></tr>
<tr><td><b>trading</b></td><td>idle balances at a counterparty that may fail</td><td>collect regularly or above a threshold (cash sweep)</td></tr>
<tr><td><b>investors</b> (subscriptions, redemptions)</td><td>payment to wrong persons, money laundering, late entry at an old price</td><td>processing by the administrator, confirmed payment instructions</td></tr>
<tr><td><b>reserves</b> (unencumbered cash)</td><td>risky “parking” for a little more interest</td><td>money market funds, treasury bills, several banks</td></tr>
</tbody></table>
<deal cash>
<viz vizEyes>
<viz vizSweep>
<p>The money that flows between fund and investors is examined for four reasons: does it reach the right fund, do redemptions go to the right person in the right amount, are deadlines observed, and are the rules against money laundering and on eligible investors followed? A changed bank account in an e-mail is confirmed by calling a known number. That simple rule prevents a very common type of fraud.</p>
<h3>Valuation by liquidity</h3>
<table class="t"><thead><tr><th>Position</th><th>Good practice</th></tr></thead><tbody>
<tr><td><b>liquid</b></td><td>the administrator obtains prices from sources of its own</td></tr>
<tr><td><b>moderately liquid</b></td><td>several quotes from dealers, sent directly to the administrator, not through the fund</td></tr>
<tr><td><b>illiquid</b></td><td>minutes of the valuation committee and all documents go to the administrator; external appraiser</td></tr>
</tbody></table>
<viz vizNav>
<p>When both sides agree, the value is struck (<b>cutting the NAV</b>) and the administrator sends statements to the investors. Repeated <b>delays</b> are a warning sign: either records do not match or there is a dispute over prices.</p>`],
      ['op-third', '3. Third parties', 'Independent eyes', T`
<h3>The triangle of control</h3>
<deal triangle>
<p>With the <b>prime broker</b> the examiner is interested in solvency, the number of brokers, the terms of financing and the process of daily cooperation. With the <b>administrator</b>: qualifications, staff turnover, and above all what it <b>really</b> does. An administrator checks values but does not necessarily value independently what has no market price. The term “full service” in a presentation says nothing; the contract does.</p>
<p>Private equity and property funds often do without an external administrator. Then there must be at least an internal separation between those who invest and those who keep the books and value.</p>
<h3>Verification of assets and positions</h3>
<table class="t"><thead><tr><th></th><th>Question</th><th>Source</th></tr></thead><tbody>
<tr><td><b>Verification of assets</b></td><td>Is the total amount right?</td><td>administrator, prime broker, bank, auditor</td></tr>
<tr><td><b>Verification of positions</b></td><td>Do the individual holdings exist?</td><td>custodian, prime broker</td></tr>
</tbody></table>
<p>The contact details for this are looked up by the investor, not taken from the manager. References from existing investors are useful but biased, for the manager picks them. More informative are <b>former</b> investors. Four questions: Did the manager answer openly? Were promises kept? What worries you? Would you invest more?</p>
<h3>Background checks</h3>
<viz vizCheck>
<table class="t"><thead><tr><th>Area</th><th>Examples</th></tr></thead><tbody>
<tr><td><b>Criminal</b></td><td>arrests, convictions</td></tr>
<tr><td><b>Civil</b></td><td>lawsuits, insolvencies, tax disputes, liens</td></tr>
<tr><td><b>Regulatory</b></td><td>filings, sanctions by supervisory authorities</td></tr>
<tr><td><b>Media</b></td><td>press, industry journals, social media</td></tr>
<tr><td><b>Facts</b></td><td>education, previous jobs, property, other businesses, references</td></tr>
</tbody></table>
<p>How much one finds depends on the country and its data protection. Weighing the findings requires judgement: a conviction for investment fraud ends the examination, a divorce or an old dispute with a neighbour does not. The most telling is often not the event but the <b>concealment</b>: did the person mention it unasked? Checks are repeated, since lawsuits and debts may arise later.</p>`],
      ['op-tech', '4. Technology', 'Compliance, technology, visit and decision', T`
<h3>Compliance</h3>
<p>The compliance department trains staff, tests observance of the rules, updates the manual and the code of ethics, and reports to the authorities. Small funds outsource part of this. An external consultant complements the internal function; it does not replace responsibility.</p>
<viz vizPers>
<p><b>Front running</b>, buying for one’s own account before a large order of the fund, puts employees ahead of investors. The rules cover family members as well.</p>
<h3>Confidential information</h3>
<p><b>Material nonpublic information (MNPI)</b> would move the price if it became known. To trade on it is prohibited in most countries, and for CFA and CAIA charterholders everywhere. <b>Expert networks</b> arrange paid conversations with specialists. They are not suspicious in themselves but need controls:</p>
<ul><li>approval before each conversation, and a script read at the beginning,</li><li>compliance listens in, at least on samples,</li><li>a waiting period after the expert’s employment at a listed company or authority,</li><li>a maximum number of conversations with the same expert,</li><li>comparison of trades with the times of conversations.</li></ul>
<p>Messages are archived and examined by <b>keywords</b> and by <b>random samples</b>.</p>
<h3>Technology</h3>
<table class="t"><thead><tr><th>Question</th><th>Why</th></tr></thead><tbody>
<tr><td>How is the IT function organised?</td><td>one person who knows everything is a risk</td></tr>
<tr><td>How are new versions introduced?</td><td>untested programs trade wrongly</td></tr>
<tr><td>How are data protected and access rights updated?</td><td>former employees with valid passwords</td></tr>
<tr><td>Who is informed when something fails, and in what order?</td><td>minutes count in trading</td></tr>
<tr><td>Who maintains hardware and software in all offices?</td><td>branches are easily forgotten</td></tr>
</tbody></table>
<p><b>Scalability</b> asks whether systems and staff can grow with the fund. If assets triple and the bookkeeping remains one person with a spreadsheet, the next failure is foreseeable. Everything about emergency plans and cyber security follows in <a href="#/caia2dd/terms">chapter 35</a>.</p>
<h3>Desk or visit?</h3>
<table class="t"><thead><tr><th>For a desk review</th><th>For a visit on site</th></tr></thead><tbody>
<tr><td>cheaper</td><td>shows whether employees know and follow the written procedures</td></tr>
<tr><td>faster</td><td>conversations with many people; is there a dominant person?</td></tr>
<tr><td>supposedly the same information</td><td>demonstration of the systems</td></tr>
<tr><td></td><td>access to documents that are never sent out: valuation manual, letters from the authority</td></tr>
</tbody></table>
<p>The third argument for the desk is wrong, as the right column shows. A pure desk review is not good practice. The visit takes place where the operation is, not necessarily where the marketing sits.</p>
<h3>Meta risks</h3>
<p>Behind the categories remains a rest that no list captures: a boss whom nobody contradicts, lavish offices, evasive answers, blind trust in models. These <b>meta risks</b> are assessed subjectively, but often they were what an experienced examiner first noticed.</p>
<h3>Organisation of the examination</h3>
<table class="t"><thead><tr><th>Model</th><th>Who does it?</th><th>Weakness</th></tr></thead><tbody>
<tr><td><b>Dedicated</b></td><td>at least one person full-time</td><td>cost</td></tr>
<tr><td><b>Shared</b></td><td>the investment analysts do it as well</td><td>less depth; someone who loves the fund examines it</td></tr>
<tr><td><b>Modular</b></td><td>lawyer, accountant, IT specialist, each for their field; one generalist brings it together</td><td>coordination</td></tr>
<tr><td><b>Hybrid</b></td><td>mixture, for instance one full-time person plus specialists</td><td>responsibility must be clear</td></tr>
</tbody></table>
<h3>From the report to the decision</h3>
<viz vizScore>
<table class="t"><thead><tr><th>Operational risk</th><th>Decision</th></tr></thead><tbody>
<tr><td><b>high</b>, unacceptable</td><td>no investment; new examination after improvements</td></tr>
<tr><td><b>medium</b>, acceptable with concerns</td><td>smaller amount, conditions, closer supervision</td></tr>
<tr><td><b>low</b></td><td>investment as planned</td></tr>
</tbody></table>
<p><b>Factor weighting</b> assigns different importance to different areas. <b>Operational benchmarking</b> compares the fund with market practice. Some points are <b>threshold issues</b>: a hedge fund that administers itself fails with most institutions, whatever the rest looks like. In all three cases it is worth telling the fund the findings; many improve in order to win the investor.</p>`],
      ['op-prac', 'In practice', 'An operational examination in eight steps', T`
<ol class="steps">
<li><b>Request documents</b><span class="who">ODD analyst</span><p>Offering memorandum, partnership agreement, audited accounts, manuals, service contracts. One bundled list, not twenty e-mails: the manager’s time is limited as well.</p></li>
<li><b>Analyse documents</b><span class="who">analyst, lawyer</span><p>Read the notes to the accounts first: related parties, valuation methods, changes of auditor.</p></li>
<li><b>Visit</b><span class="who">two people</span><p>Speak separately with finance, compliance and IT. Follow one trade and one payment on the screen from beginning to end.</p></li>
<li><b>Contact service providers</b><span class="who">directly</span><p>Administrator, prime broker, auditor, bank confirm that they work for the fund, since when, and the amounts.</p></li>
<li><b>Background checks</b><span class="who">specialised firm</span><p>Better started early and integrated with the rest of the examination, so that findings lead to questions during the visit.</p></li>
<li><b>Write the report</b><span class="who">analyst</span><p>Summary with strengths and weaknesses, then every area. Whoever documents consistently also examines consistently.</p></li>
<li><b>Decide</b><span class="who">committee, right of veto</span><p>The operational team decides independently of those who found the fund. It is also paid independently of whether investments come about.</p></li>
<li><b>Supervise</b><span class="who">yearly and on events</span><p>Triggers for a new examination: change of auditor or administrator, departure of the head of finance, late NAV, rapid growth, news in the press.</p></li>
</ol>
<h3>Nine warning signs</h3>
<ol><li>no qualified external administrator</li><li>unknown or unqualified auditor</li><li>several changes of service providers</li><li>concerns in the audited accounts, such as business with related parties</li><li>unfavourable results of background checks</li><li>undisclosed conflicts of interest</li><li>insufficient staff, systems or controls for the size</li><li>missing or outdated written procedures</li><li>no independent valuation process</li></ol>
<p><span class="small">The list condenses points regularly raised by supervisors and examiners; standards and questionnaires follow in <a href="#/caia2dd/standards">Operational Due Diligence and Standards</a>.</span></p>`],
    ],
    deals: {
      life: { w: 740, h: 170, aria: 'Four functions of a trade', nodes: { E: { x: 80, y: 70, label: 'Execution', sub: 'trading desk', kind: 'me', w: 115 }, P: { x: 275, y: 70, label: 'Posting', sub: 'settlement', kind: 'bank', w: 115 }, A: { x: 470, y: 70, label: 'Allocation', sub: 'funds, accounts', kind: 'bank', w: 115 }, R: { x: 660, y: 70, label: 'Reconciliation', sub: 'with third parties', kind: 'mkt', w: 130 } }, edges: [{ from: 'E', to: 'P', label: 'ticket', color: 'c1' }, { from: 'P', to: 'A', label: 'rule', color: 'c1' }, { from: 'A', to: 'R', label: 'T+1', color: 'c2' }], caption: 'The allocation rule must be fixed before the trade, although the entry follows afterwards. Every box should have a different person responsible.' },
      cash: { w: 740, h: 270, aria: 'Payment of an invoice', nodes: { V: { x: 90, y: 65, label: 'Supplier', kind: 'mkt', w: 120 }, L: { x: 350, y: 65, label: 'Bookkeeping', sub: 'logs the invoice', kind: 'bank', w: 150 }, S: { x: 630, y: 65, label: 'Two signatories', sub: 'at least one senior', kind: 'me', w: 160 }, A: { x: 630, y: 205, label: 'Administrator', sub: 'checks and releases', kind: 'bank', w: 160 }, B: { x: 350, y: 205, label: 'Bank', sub: 'transfers', kind: 'bank', w: 150 } }, edges: [{ from: 'V', to: 'L', label: 'invoice', color: 'c4' }, { from: 'L', to: 'S', label: 'for approval', color: 'c1' }, { from: 'S', to: 'A', label: 'approval', color: 'c1' }, { from: 'A', to: 'B', label: 'release', color: 'c1' }, { from: 'B', to: 'V', label: 'money', color: 'c2' }], caption: 'Four different hands. Nobody can both invent a supplier and pay it.' },
      triangle: { w: 740, h: 270, aria: 'Fund, prime broker and administrator', nodes: { F: { x: 370, y: 65, label: 'Fund', sub: 'own records', kind: 'me', w: 150 }, P: { x: 120, y: 205, label: 'Prime broker', sub: 'holds, finances', kind: 'bank', w: 150 }, A: { x: 620, y: 205, label: 'Administrator', sub: 'books, NAV', kind: 'bank', w: 150 } }, edges: [{ from: 'F', to: 'P', label: 'compare', color: 'c1', both: true }, { from: 'F', to: 'A', label: 'compare', color: 'c1', both: true }, { from: 'P', to: 'A', label: 'direct comparison, without the fund', color: 'c2', both: true }], caption: 'The lower side is decisive: broker and administrator speak with each other without the fund in between.' },
    },
    viz: { vizDiv, vizSrc, vizAlloc, vizRecon, vizEyes, vizSweep, vizNav, vizCheck, vizPers, vizScore },
    qa: [
      ['Name the three sources of operational risk with an example each, and explain the difference between active and passive breaches.', 'Operational errors, for example an order in the wrong direction; agency conflicts, for example favouring one’s own fund in the allocation; and fraud, for example invented assets. A passive breach of a limit arises through market movement without a trade, an active one through a transaction. Both must be reported and remedied, but only the active one points to a failure of control before the trade.', ['errors, conflicts, fraud', 'passive: market', 'active: trade']],
      ['Describe the four operational functions after the investment decision.', 'Execution completes the trade with a counterparty. Posting and settlement record it in the books and compare it with the confirmation. Allocation divides it among funds and accounts by a rule laid down in advance. Reconciliation compares internal records with those of prime broker, administrator and counterparty, preferably daily and among three parties.', ['execution', 'posting', 'allocation', 'reconciliation']],
      ['Why should an operational due diligence team have a right of veto?', 'Operational risk bears no premium, so it cannot be offset by a higher expected return. In addition the investment team is in favour of the fund it found and may play down defects; and its assessment is based on figures whose reliability is precisely the question. An independent veto prevents a compromise between incomparable things.', ['no premium', 'independence', 'reliability of figures']],
      ['Compare the three models for selecting people for background investigations.', 'The ownership model examines everyone with an equity stake in the management company: simple, but it misses employees with power. The model of investment authority examines those who can decide on trades. The risk control model examines all who control risk, including operations, finance and compliance; it is the most comprehensive and most expensive.', ['ownership', 'investment authority', 'risk control']],
      ['Give four reasons why a desk review is not enough.', 'Only on site does one see whether employees know and follow the written procedures; one can speak with many people and assess competence and possible dominance; systems can be demonstrated; and some documents, such as valuation manuals or letters from the supervisory authority, are shown only at the office.', ['practice vs paper', 'people', 'systems', 'documents']],
    ],
    probs: [
      ['Spreading (4 points)', 'Each fund collapses within a period with a probability of 1%, losing 70%. Compare 5 and 40 equally large funds: probability of no collapse, loss from one collapse, expected loss.', [
        ['No collapse', T`$$0.99^5 = 95.1\%;\quad 0.99^{40} = 66.9\%$$`],
        ['One collapse costs', T`$$70\%/5 = 14\%;\quad 70\%/40 = 1.75\%$$`],
        ['Expected loss', T`$$0.01\cdot 70\% = 0.70\%\ \text{in both cases}$$`],
        ['Interpretation', 'More frequent, but bearable events; the average remains.']]],
      ['Allocation (4 points)', 'A new issue: 100,000 shares at 20, on the same day 24. Fund A has 300 million and a performance fee of 20%, account B 100 million with a fixed fee. Fair division? Consequence if everything goes to A, and if this happens 20 times a year?', [
        ['Total gain', T`$$100{,}000\cdot 4 = 400{,}000$$`],
        ['Fair', T`$$A:\ 300{,}000;\quad B:\ 100{,}000$$`],
        ['Additional fee of the manager', T`$$20\%\cdot 100{,}000 = 20{,}000$$`],
        ['Loss for B in a year', T`$$20\cdot 100{,}000/100\ \text{million} = 2.0\%$$`]]],
      ['Collecting cash (4 points)', 'Every trading day 2 million accumulate at a counterparty. Interest 4%, cost per transfer 500, 250 trading days. Compare transfers every 25 and every 5 days.', [
        ['Average balance', T`$$25\ \text{and } 5\ \text{million}$$`],
        ['Interest forgone', T`$$1{,}000{,}000\ \text{and } 200{,}000$$`],
        ['Transfers', T`$$10\cdot 500 = 5{,}000;\quad 50\cdot 500 = 25{,}000$$`],
        ['Advantage of the weekly rhythm', T`$$1{,}005{,}000 - 225{,}000 = 780{,}000$$`],
        ['In addition', 'Greatest claim on the counterparty 10 instead of 50 million.']]],
      ['Wrong net asset value (5 points)', 'True value 200 million, 2 million units; 206 million is reported. A new investor pays in 20.6 million. Then the error is corrected. Gain or loss of both groups?', [
        ['Units', T`$$20.6/103 = 0.2\ \text{million}$$`],
        ['Corrected unit price', T`$$220.6/2.2 = 100.27$$`],
        ['New investor', T`$$0.2\cdot 100.27 - 20.6 = -0.545\ \text{million}\ (-2.6\%)$$`],
        ['Previous investors', T`$$+0.545\ \text{million}$$`],
        ['Interpretation', 'Redistribution without any market movement.']]],
      ['Score (3 points)', 'Weights: valuation 30%, cash 25%, third parties 20%, compliance 15%, technology 10%. Scores (5 best): 2, 4, 5, 4, 3. Average? Rule: from 3.4 as planned, but any area with 2 or less requires conditions. Decision?', [
        ['Average', T`$$0.6 + 1.0 + 1.0 + 0.6 + 0.3 = 3.5$$`],
        ['Minimum', 'Valuation at 2 triggers conditions.'],
        ['Decision', 'Reduced investment at most, and only with independent valuation.']]],
    ],
    vignette: '<p><b>Case.</b> Beatriz Lindqvist leads the operational examination of the <b>Kestrel Credit Fund</b> (600 million, partly in illiquid loans) for a pension fund. Her investment colleagues are enthusiastic. She establishes the following:</p><p>Kestrel administered itself until four months ago; then a small administrator was appointed. There have been three auditors in four years. The net asset value has been published six weeks late three times. The portfolio manager places orders and also records them; reconciliation is monthly with the prime broker only. The chief operating officer, Rasmus Thorne, owns no share in the firm and can transfer up to 5 million alone. Loans are valued by a committee chaired by the portfolio manager; the administrator receives a list of prices without documents. On average 30 million of idle cash lies with one swap counterparty. An analyst spoke eleven times in one quarter with the same external expert, a recently departed employee of a listed borrower.</p><p>Kestrel suggests a video conference instead of a visit: “All documents are on the portal.”</p>',
    mcq: [
      ['That the portfolio manager records his own trades violates above all:', ['segregation of duties', 'the T+1 rule', 'the blackout period', 'scalability'], 0, 'Whoever trades and records can hide errors or losses, like Nick Leeson. The two tasks belong in different hands.'],
      ['The reconciliation should be:', ['daily and among three parties', 'yearly by the auditor', 'monthly among two parties', 'left to the portfolio manager'], 0, 'Fund, administrator and prime broker compare their books every day, so that differences are noticed immediately.'],
      ['Which model of background checks would miss Thorne?', ['ownership and investment authority', 'only risk control', 'all three', 'none'], 0, 'He neither owns shares nor invests, but controls cash.'],
      ['The most serious point about cash is that:', ['one person alone can transfer up to 5 million', 'cash earns interest', 'there is a swap counterparty', 'expenses are logged'], 0, 'With an error or fraud, the money may be gone the same day. Two signatures are the simplest protection.'],
      ['Interest of 4% on own account would yield on the idle balance:', ['1.2 million a year', '0.12 million', '12 million', '4 million'], 0, '30 · 4%.'],
      ['Collecting this balance would also reduce:', ['counterparty risk', 'market risk of the loans', 'the management fee', 'the number of auditors'], 0, 'The 30 million would be lost if the counterparty fails. If it lies in the fund’s own custody or in short government paper, this no longer applies.'],
      ['For the illiquid loans the administrator should receive:', ['minutes of the valuation committee and supporting documents', 'only the total amount', 'nothing, because there is no market price', 'the source code of the trading system'], 0, 'Only with documents can the administrator check independently. A mere list of prices makes it a calculator.'],
      ['Repeated late publication of the net asset value indicates:', ['unresolved differences between fund and administrator', 'high liquidity', 'a conservative strategy', 'low fees'], 0, 'If positions and prices were agreed, the calculation would be finished on time. Three delays are no coincidence.'],
      ['Which control concerning the expert was clearly missing?', ['a waiting period and a maximum number of conversations', 'a hardship exemption', 'a cash sweep', 'a triangular reconciliation'], 0, 'Former employees may still have inside information. Rules on waiting periods and the number of conversations limit the danger.'],
      ['The proposal of a video conference should be:', ['rejected, because procedures, people and systems must be seen on site', 'accepted, because it provides the same information', 'accepted, if it lasts longer', 'rejected, because portals are prohibited'], 0, 'Documents say what should be. Whether it is lived is seen by looking over people’s shoulders and asking questions.'],
      ['The investment team argues that 3% alpha compensates for the defects. The best answer:', ['operational risk bears no premium and can be avoided', 'alpha is always zero', 'the defects would cost exactly 3%', 'the alpha should be doubled'], 0, 'Alpha is an uncertain estimate, whereas fraud may cost everything. One is not rewarded for bearing this risk.'],
      ['The appropriate decision with this information is:', ['no investment for now, feedback on the defects, later re-examination', 'the planned amount', 'double the amount for diversification', 'investment without notifying the fund'], 0, 'Some defects are critical, but can be remedied. A smaller amount would not remove them.'],
    ],
    sum: {
      formulas: [['no collapse', T`$(1-p)^n$`, 'n independent funds'], ['loss from one', T`$\ell/n$`, ''], ['average idle cash', T`$a\,d/2$`, 'a per day, transfer every d days'], ['wrong payment slips through', T`$g + (1-g)(1-c)^{k}$`, 'g: common blind spot'], ['corrected unit price', 'assets after flows / units', '']],
      mistakes: [['High alpha compensates for poor controls.', 'No premium, no compensation.'], ['Administrator = independent valuation.', 'Read the contract.'], ['Two signatures = two checks.', 'Only if independent.'], ['Portal instead of visit.', 'Paper is not practice.']],
      terms: [['T+1', 'one business day after the trade'], ['cash sweep', 'collecting idle balances'], ['MNPI', 'material nonpublic information'], ['front running', 'own trade before the client’s order'], ['meta risks', 'qualitative risks beyond all categories'], ['threshold issue', 'defect that alone leads to rejection']],
      goals: [['Four areas', '<a href="#op-four">Part 1</a>, T1–T2, P2'], ['Cash and valuation', '<a href="#op-cash">Part 2</a>, P3–P4'], ['Third parties', '<a href="#op-third">Part 3</a>, T4'], ['Technology, visit, decision', '<a href="#op-tech">Part 4</a>, T3, T5, P5']],
      note: 'Previous: <a href="#/caia2dd/process">Investment Process Due Diligence</a>. Next: <a href="#/caia2dd/terms">Due Diligence of Terms and Business</a>.',
    },
    defs: { p: ['Probability of collapse', ''], n: ['Number of funds', ''], l: ['Loss in the event of a collapse', ''], a: ['Inflow of cash per day', ''], d: ['Days between transfers', ''], g: ['Probability of a joint blind spot', ''], c: ['Detection rate of one check', ''], k: ['Number of checks', ''] },
    symbols: [['p', 'p'], ['n', 'n'], [T`\ell`, 'l'], ['a', 'a'], ['d', 'd'], ['g', 'g'], ['c', 'c'], ['k', 'k']],
    terms: [['money laundering', 'Disguising the criminal origin of money.'], ['code of ethics', 'Written rules of conduct of a firm.'], ['related parties', 'Persons or companies closely connected with the manager.'], ['lien', 'Creditor’s right over an asset.'], ['swap counterparty', 'The other party to a swap contract.'], ['offering memorandum', 'Document describing a private fund, its terms and risks.'], ['money market funds', 'Funds with very short-term, safe securities.']],
  });
})();
