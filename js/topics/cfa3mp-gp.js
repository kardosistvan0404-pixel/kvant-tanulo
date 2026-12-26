/* CFA Level III pathway · Private Markets · General Partner and Investor Perspectives and the Investment Process
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), x2 = v => n2(v) + '×';
  const irr = cf => { let lo = -0.95, hi = 5; const f = r => cf.reduce((s, [t, c]) => s + c / (1 + r) ** t, 0); if (f(lo) * f(hi) > 0) return NaN; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; f(m) > 0 ? lo = m : hi = m; } return (lo + hi) / 2; };

  function vizFee(root) {
    const f = frame(root, 'Management fee year by year', 'Commitment of 300 million. Deployment lasts three years; from year 4 the cost of sold investments is deducted.');
    const e = slider(f.ctr, { label: 'Fee', min: 0, max: 0.03, step: 0.0025, value: 0.02, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Base in the first three years', min: 0, max: 1, step: 1, value: 0, format: v => v ? 'called capital' : 'commitment' }, upd);
    const x = slider(f.ctr, { label: 'Sold a year from year 4 (at cost)', min: 0, max: 100, step: 5, value: 60, format: v => n0(v) + ' million' }, upd);
    function upd() {
      const B = []; for (let t = 1; t <= 8; t++) B.push(t <= 3 ? (b.value ? 100 * t : 300) : Math.max(0, 300 - x.value * (t - 3))); const S = B.reduce((a, c) => a + c, 0) * e.value;
      f.plot.innerHTML = bars(B.map((v, i) => ({ label: `Year ${i + 1}: base ${n0(v)}`, off: 0, w: v / 3.2, color: i < 3 ? C1 : C4, text: n2(v * e.value) })));
      f.out.innerHTML = `<span>Fees in eight years: <b>${n1(S)} million</b></span><span>as a share of the commitment: <b>${p1(S / 300)}</b></span>`;
      explain(f.calc, [
        ['Year 1:', T`${P(e.value, 2)}\cdot ${B[0]} = ${F(B[0] * e.value, 2)}`],
        ['Year 5:', T`${P(e.value, 2)}\cdot\max(0;\ 300 - 2\cdot ${x.value}) = ${F(B[4] * e.value, 2)}`],
        ['Together:', T`${F(S, 2)}`],
        ['A base of commitments prevents the manager from investing in haste only for the fee; a base at cost removes the temptation to overvalue. But the investor also pays for money not yet working.', null],
      ]);
    }
    upd();
  }

  const carry = (pr, H, c, soft) => { const ex = Math.max(0, pr - H); if (!soft) return [c * ex, 0]; const cu = Math.min(ex, c / (1 - c) * H); return [cu + c * Math.max(0, ex - cu), cu]; };
  function vizCarry(root) {
    const f = frame(root, 'Waterfall: hard and soft hurdle', 'Invested: 200 million for six years; the hurdle is calculated without compounding.');
    const p = slider(f.ctr, { label: 'Profit of the fund, million', min: 0, max: 400, step: 5, value: 150, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Hurdle a year', min: 0, max: 0.12, step: 0.005, value: 0.08, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Carried interest', min: 0.05, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Kind of hurdle', min: 0, max: 1, step: 1, value: 1, format: v => v ? 'soft, 100% catch-up' : 'hard' }, upd);
    function upd() {
      const H = 200 * h.value * 6, [K, cu] = carry(p.value, H, c.value, s.value), X = linspace(0, 400, 100);
      draw(f.plot, { height: 220, x: { domain: [0, 400], label: 'Profit of the fund, million', format: n0 }, y: { domain: [0, 400 * c.value * 1.1], label: 'Carried interest, million', format: n0 }, legend: [{ label: 'soft hurdle', color: C1 }, { label: 'hard hurdle', color: C2 }], series: [{ type: 'vline', value: H, color: MUTED }, { type: 'line', data: X.map(x => [x, carry(x, H, c.value, 1)[0]]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, carry(x, H, c.value, 0)[0]]), color: C2, width: 2.5 }, { type: 'points', data: [[p.value, K]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Manager: <b>${n1(K)} million</b></span><span>Investors: <b>${n1(p.value - K)} million</b></span><span>Manager’s share of the profit: <b>${p.value ? p1(K / p.value) : p1(0)}</b></span>`;
      explain(f.calc, [
        ['Hurdle amount:', T`200\cdot ${P(h.value, 1)}\cdot 6 = ${F(H, 1)}`],
        ...(s.value ? [['End of the catch-up zone:', T`\frac{${F(H, 1)}}{1 - ${F(c.value, 2)}} = ${F(H / (1 - c.value), 1)}`], [p.value >= H / (1 - c.value) ? 'The catch-up is complete: carry is counted on the whole profit.' : p.value > H ? 'In the catch-up zone everything goes to the manager.' : 'Hurdle not reached.', T`${p.value >= H / (1 - c.value) ? T`${F(c.value, 2)}\cdot ${p.value}` : p.value > H ? T`${p.value} - ${F(H, 1)}` : '0'} = ${F(K, 1)}`]] : [['Carry only on the part above the hurdle:', T`${F(c.value, 2)}\cdot\max(0;\ ${p.value} - ${F(H, 1)}) = ${F(K, 1)}`]]),
        ['With a soft hurdle the investors’ protection disappears once the result is good enough.', null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'From gross to net IRR', 'Fund of 100: called 40, 35 and 25 at the start of years 1–3. Everything is sold at the end of year 7. Fee paid yearly by investors.');
    const g = slider(f.ctr, { label: 'Gross IRR of the investments', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Management fee', min: 0, max: 0.03, step: 0.0025, value: 0.02, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Carried interest', min: 0, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Hurdle (soft, full catch-up)', min: 0, max: 0.12, step: 0.01, value: 0.08, format: p0 }, upd);
    function upd() {
      const C = [40, 35, 25], V = C.reduce((s, x, t) => s + x * (1 + g.value) ** (7 - t), 0), fee = 100 * e.value, fees = 7 * fee, flows = C.map((x, t) => [t, -x]); for (let t = 0; t < 7; t++) flows.push([t, -fee]);
      const Hv = flows.reduce((s, [t, x]) => s - x * (1 + h.value) ** (7 - t), 0), pr = V - 100 - fees, Ha = Hv - 100 - fees, K = c.value ? carry(Math.max(0, pr), Ha, c.value, 1)[0] : 0, r1 = irr([...flows, [7, V]]), r2 = irr([...flows, [7, V - K]]);
      f.plot.innerHTML = bars([['Gross', g.value, C3], ['After management fee', r1, C4], ['Net, after carry', r2, C1]].map(([l, v, k]) => ({ label: l, off: 0, w: Math.max(0, v) * 230, color: k, text: p1(v) })));
      f.out.innerHTML = `<span>All costs: <b>${p1(g.value - r2)} a year</b></span><span>Net multiple: <b>${x2((V - K) / (100 + fees))}</b></span>`;
      explain(f.calc, [
        ['Exit value:', T`40\cdot ${F(1 + g.value, 2)}^7 + 35\cdot ${F(1 + g.value, 2)}^6 + 25\cdot ${F(1 + g.value, 2)}^5 = ${F(V, 1)}`],
        ['Fees in seven years:', T`7\cdot ${F(fee, 2)} = ${F(fees, 1)}`],
        ['Profit after fees, and carry:', T`${F(pr, 1)}\quad\text{and}\quad ${F(K, 1)}`],
        ['IRR with the investors’ real cash flows:', T`${P(r2, 1)}`],
        ['A gross number in a brochure therefore says little: compare only net with net.', null],
      ]);
    }
    upd();
  }

  function vizClaw(root) {
    const f = frame(root, 'Clawback: what if the good deal came first?', 'Three deals, 30 million each, sold one after another. Carry 20%, no hurdle for simplicity.');
    const D = ['First deal', 'Second deal', 'Third deal'], S = [30, 10, -25].map((v, i) => slider(f.ctr, { label: D[i] + ', profit', min: -30, max: 60, step: 5, value: v, format: sp(n0) }, upd));
    function upd() {
      let cum = 0, paid = 0; const R = S.map((s, i) => { cum += s.value; const due = 0.2 * Math.max(0, cum), pay = due - paid; paid = due; return [D[i], sp(n0)(s.value), sp(n0)(cum), n1(due), (pay < 0 ? 'back to investors ' : 'to the manager ') + n1(Math.abs(pay))]; }), dl = S.reduce((a, s) => a + 0.2 * Math.max(0, s.value), 0);
      f.plot.innerHTML = table(['', 'Profit', 'Cumulative', 'Carry due so far', 'Payment now'], R, [2]);
      f.out.innerHTML = `<span>Carry with clawback: <b>${n1(paid)}</b></span><span>Without it, deal by deal: <b>${n1(dl)}</b></span><span>Whole profit: <b>${sp(n0)(cum)}</b></span>`;
      explain(f.calc, [
        ['Deal by deal the manager never pays back:', T`0.2\cdot(${S.map(s => Math.max(0, s.value)).join(' + ')}) = ${F(dl, 1)}`],
        ['With clawback the whole counts:', T`0.2\cdot\max(0;\ ${F(cum, 0)}) = ${F(paid, 1)}`],
        ['Difference to be paid back:', T`${F(dl, 1)} - ${F(paid, 1)} = ${F(dl - paid, 1)}`],
        ['Clawback is worth as much as the manager’s ability to pay: therefore a part of the carry is often held in escrow. If carry is paid only after all capital was returned (European waterfall), it is rarely needed.', null],
      ]);
    }
    upd();
  }

  function vizSub(root) {
    const f = frame(root, 'Subscription line: higher IRR, less money', 'The fund buys for 100 today with a loan; investors are called only later. Sale after five years.');
    const m = slider(f.ctr, { label: 'Investors are called later by, months', min: 0, max: 24, step: 1, value: 9, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Multiple of the investment', min: 0.8, max: 3, step: 0.1, value: 1.8, format: v => n1(v) + '×' }, upd);
    const r = slider(f.ctr, { label: 'Interest of the line', min: 0, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    function upd() {
      const g = k => { const L = 100 * (1 + r.value * k / 12); return [(100 * x.value / L) ** (1 / (5 - k / 12)) - 1, 100 * x.value / L]; }, X = linspace(0, 24, 50), Y = X.map(k => g(k)[0]), a = g(0), b = g(m.value);
      draw(f.plot, { height: 200, x: { domain: [0, 24], label: 'Delay of the call, months', format: n0 }, y: { domain: [Math.min(0, ...Y) - 0.005, Math.max(0.02, ...Y) * 1.1], label: 'IRR of investors', format: p0 }, series: [{ type: 'line', data: X.map((k, i) => [k, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[m.value, b[0]]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>IRR: <b>${p1(a[0])} → ${p1(b[0])}</b></span><span>Multiple: <b>${x2(a[1])} → ${x2(b[1])}</b></span>`;
      explain(f.calc, [
        ['Loan to be repaid from the call:', T`100\cdot\left(1 + ${P(r.value, 1)}\cdot\frac{${m.value}}{12}\right) = ${F(100 * (1 + r.value * m.value / 12), 2)}`],
        ['IRR over the shorter time:', T`\left(\frac{${F(100 * x.value, 0)}}{${F(100 * (1 + r.value * m.value / 12), 2)}}\right)^{1/${F(5 - m.value / 12, 2)}} - 1 = ${P(b[0], 1)}`],
        [b[0] > a[0] ? 'The clock starts later, so the IRR rises, although investors receive less money. The hurdle may also be reached earlier.' : 'If the investment earns less than the loan costs, delay reduces the IRR, too.', null],
      ]);
    }
    upd();
  }

  function vizLp(root) {
    const f = frame(root, 'The investor’s own return, with waiting', 'Commitment is called only after some years; meanwhile the money is in public assets. Together ten years.');
    const d = slider(f.ctr, { label: 'Years of waiting', min: 0, max: 6, step: 0.5, value: 2, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'IRR of the fund', min: 0, max: 0.3, step: 0.01, value: 0.17, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Return while waiting', min: -0.1, max: 0.1, step: 0.005, value: 0.04, format: h1 }, upd);
    function upd() {
      const q = k => ((1 + l.value) ** k * (1 + g.value) ** (10 - k)) ** 0.1 - 1, X = linspace(0, 6, 40), Y = X.map(q);
      draw(f.plot, { height: 200, x: { domain: [0, 6], label: 'Years of waiting', format: n0 }, y: { domain: [Math.min(0, ...Y), Math.max(0.05, ...Y) * 1.1], label: 'Return on the money reserved', format: p0 }, series: [{ type: 'hline', value: g.value, color: MUTED }, { type: 'line', data: X.map((k, i) => [k, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[d.value, q(d.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Real yearly return: <b>${p1(q(d.value))}</b></span><span>Difference from the published: <b>${h1(q(d.value) - g.value)}</b></span>`;
      explain(f.calc, [
        ['Ten years together:', T`(${F(1 + l.value, 3)}^{${F(d.value, 1)}}\cdot ${F(1 + g.value, 2)}^{${F(10 - d.value, 1)}})^{1/10} - 1 = ${P(q(d.value), 1)}`],
        ['If the waiting money is in shares, a fall may come exactly before the call: safe assets earn less, but are there.', null],
      ]);
    }
    upd();
  }

  const vizAli = root => caseLab(root, 'Whom does this clause protect?', '', [
    ['Preferred return of 8% before the manager gets carry.', 0, ''],
    ['100% catch-up after the hurdle.', 1, ''],
    ['Clawback of carry paid earlier.', 0, ''],
    ['Management fee on commitments, not on called capital.', 1, '', 'Secure income, although it also reduces haste.'],
    ['The general partner invests 3% of the fund from own money.', 0, '', 'Common risk: interests are aligned.'],
    ['The fund company may charge consulting fees to portfolio companies, without offset.', 1, '', 'Conflict of interest; offset should be required.'],
    ['Investors may stop new investments if two named partners leave.', 0, '', 'Key person clause.'],
  ], ['Investors', 'Manager']);

  const vizDd = root => caseLab(root, 'Which part of due diligence reveals it?', '', [
    ['43% of revenue comes from one customer, whose contract expires next year.', 0, ''],
    ['Reported EBITDA contains a one-off sale of land.', 1, ''],
    ['Patents belong to the founder personally and not to the company.', 2, ''],
    ['The chief engineer has no non-compete clause.', 3, ''],
    ['A fine is expected because of waste water.', 4, ''],
    ['The prototype works only in the laboratory.', 5, '', 'For a start-up this comes first.'],
  ], ['Commercial', 'Financial', 'Legal', 'Management, staff', 'Compliance', 'Technical']);

  function vizExit(root) {
    const f = frame(root, 'Which way out is worth more?', 'Value of the company on the stock exchange today: 100.');
    const c = slider(f.ctr, { label: 'IPO: costs', min: 0, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'IPO: sold at once', min: 0.1, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Price change until the rest is sold (18 months)', min: -0.4, max: 0.6, step: 0.05, value: 0.1, format: h1 }, upd);
    const y = slider(f.ctr, { label: 'Strategic buyer: premium', min: -0.2, max: 0.4, step: 0.01, value: 0.08, format: h1 }, upd);
    const u = slider(f.ctr, { label: 'Financial buyer: price', min: 0.7, max: 1.2, step: 0.01, value: 0.97, format: p0 }, upd);
    function upd() {
      const r = 0.15, I = 100 * s.value * (1 - c.value) + 100 * (1 - s.value) * (1 + m.value) / (1 + r) ** 1.5, A = 100 * (1 + y.value) * 0.98, B = 100 * u.value * 0.98, v = [I, A, B], N = ['IPO', 'Strategic buyer', 'Financial buyer'], i = v.indexOf(Math.max(...v));
      f.plot.innerHTML = bars(v.map((x, k) => ({ label: N[k], off: 0, w: x * 0.65, color: k === i ? C3 : MUTED, text: n1(x) })));
      f.out.innerHTML = `<span>Best in today’s value: <b>${N[i]}</b></span>`;
      explain(f.calc, [
        ['IPO: part sold now, after costs:', T`100\cdot ${F(s.value, 2)}\cdot(1 - ${F(c.value, 3)}) = ${F(100 * s.value * (1 - c.value), 1)}`],
        ['The rest later, discounted at 15%:', T`\frac{100\cdot ${F(1 - s.value, 2)}\cdot ${F(1 + m.value, 2)}}{1.15^{1.5}} = ${F(I - 100 * s.value * (1 - c.value), 1)}`],
        ['Strategic buyer, 2% costs:', T`100\cdot ${F(1 + y.value, 2)}\cdot 0.98 = ${F(A, 1)}`],
        ['The strategic buyer pays for synergies, but may meet an antitrust authority. The IPO is good if the market is optimistic and the company can still grow.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3mp/gp', level: 'III',
    kicker: 'CFA Level III pathway · Private Markets',
    title: 'General Partner and Investor Perspectives and the Investment Process',
    lead: 'The manager works with other people’s money, and sees much more than they do. How can one write a contract which makes both of them glad for the same thing? And how does a company travel from the first look to the last signature?',
    tex: T`\text{carry} = \htmlClass{c-prem}{c}\cdot\max(0;\ \text{profit} - \htmlClass{c-beta}{H})`,
    legend: [['c-prem', 'manager’s share'], ['c-beta', 'hurdle: first the investors']],
    story: [
      ['gp-life', '<path d="M12 40 C30 62 44 60 56 40 S84 10 108 10" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="56" cy="40" r="7" fill="var(--hero-accent)"/>', 'Life of a fund', 'Tasks of the general partner'],
      ['gp-fee', '<path d="M30 8 H90 L76 24 H44 Z M44 28 H76 L68 42 H52 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M52 46 H68 V58 H52 Z" fill="var(--hero-accent)"/>', 'Fees and waterfall', 'Hurdle, catch-up, clawback'],
      ['gp-target', '<circle cx="50" cy="28" r="18" fill="none" stroke="currentColor" stroke-width="4"/><path d="M64 42 L86 58" stroke="var(--hero-accent)" stroke-width="7"/>', 'Targets, due diligence', 'Value creation, business plan'],
      ['gp-exit', '<path d="M20 8 H64 V56 H20 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M50 32 H104 M90 20 L106 32 L90 44" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Exit', 'IPO, buyer, continuation, risk'],
    ],
    secs: [
      ['gp-theory', 'Theory', 'Theory: two parties, one goal?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Management fee</b><p>Yearly fee for running the fund, 1–2%.</p></div>
<div><b>Carried interest</b><p>Manager’s share of the profit, often 20%.</p></div>
<div><b>Hurdle, preferred return</b><p>Return due to investors first, usually 7–8%.</p></div>
<div><b>Catch-up</b><p>Zone in which the manager makes up for the share missed.</p></div>
<div><b>Clawback</b><p>Return of carry paid too early.</p></div>
<div><b>High-water mark</b><p>No performance fee until earlier losses are made up.</p></div>
<div><b>Side letter</b><p>Special terms of one investor.</p></div>
<div><b>Data room</b><p>Place, today online, of the target’s confidential documents.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Traders of Genoa and Venice already used the <i>commenda</i> in the Middle Ages: one partner gave the money, the other sailed; the traveller got a quarter of the profit, but nothing after a loss. Whale hunting in America in the 19th century was financed in the same way. The “20%” of today is their descendant. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>This is a <b>principal–agent</b> problem: the general partner knows more and decides. The contract must make the manager richer only if investors have already become richer. Every clause is about this, and every one also has a side effect.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Money motivates.</b> For very large funds the management fee alone makes rich, so incentive weakens.</p>
<p><b>2. Value is measured honestly.</b> Interim NAV depends on the manager’s judgement.</p>
<p><b>3. Clauses can be enforced.</b> A clawback from partners who left is difficult.</p>
<p><b>4. Conditions remain.</b> Interest rates and the exit market may change in ten years.</p>
</div>`],
      ['gp-life', 'Life of a fund', 'Roles and responsibilities of the general partner', T`
<table class="t"><tr><th>Phase</th><th>What does the general partner do?</th></tr>
<tr><td>Fundraising</td><td>defines strategy, obtains commitments, signs the partnership agreement</td></tr>
<tr><td>Investment, years 1–5</td><td>due diligence, business plan, bids, financing, capital calls</td></tr>
<tr><td>Value creation</td><td>management, strategy, acquisitions, efficiency; valuation and reports</td></tr>
<tr><td>Harvest, years 5–10</td><td>exits, distributions, closing</td></tr></table>
<viz sub>
<viz lp>
<p><b>Secondary market:</b> the investor may sell the stake earlier to another one, usually at a discount, wider for venture funds than for buyouts. In a <b>GP-led</b> transaction the manager moves a good company into a continuation fund; the old investors may choose cash or remain. The price has to be verified independently, since the manager is on both sides.</p>`],
      ['gp-fee', 'Fees and waterfall', 'Alignment of interests: fees and the waterfall', T`
<viz fee>
<deal fall>
<viz carry>
<viz net>
<viz claw>
<table class="t"><tr><th>Waterfall</th><th>Carry is paid…</th><th>Good for</th></tr>
<tr><td>European (whole fund)</td><td>after all capital and the hurdle have been returned</td><td>investors</td></tr>
<tr><td>American (deal by deal)</td><td>after each successful exit</td><td>managers; clawback needed</td></tr></table>
<viz ali>
<p>Also watch: transaction and consulting fees from portfolio companies, taxation of carry (as capital gain or as income, by country), and that the hurdle is compounded on called capital in practice.</p>`],
      ['gp-target', 'Targets, due diligence', 'Good targets, due diligence and the business plan', T`
<table class="t"><tr><th>Stage</th><th>Fund</th><th>Source of value</th><th>Focus of due diligence</th></tr>
<tr><td>Start-up</td><td>venture</td><td>product, first customers, team</td><td>technology, market, regulation</td></tr>
<tr><td>Growth</td><td>growth equity</td><td>capacity, new markets, professional management</td><td>scalability, competition, cash need</td></tr>
<tr><td>Mature</td><td>buyout</td><td>efficiency, debt repayment, acquisitions</td><td>financial: cash flow, cost, debt capacity</td></tr>
<tr><td>Decline</td><td>distressed</td><td>restructuring, sale of assets</td><td>legal, liquidation value</td></tr></table>
<p><b>Real estate, infrastructure:</b> location, demand and supply, permits, finishing on time and within budget, occupancy, residual value; for a concession (build-operate-transfer) also side revenues, since the asset has to be handed over at the end.</p>
<p><b>Business plan in four steps:</b> where are we now? → where could we be in five years? → which steps and money close the gap? → what may go wrong, and what do we do then?</p>
<viz dd>`],
      ['gp-exit', 'Exit', 'Exit routes and risk management', T`
<viz ex>
<table class="t"><tr><th>Route</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td>IPO</td><td>staged sale, management remains, further capital</td><td>costs, dependence on the market, lock-up</td></tr>
<tr><td>Strategic buyer</td><td>pays for synergies, quick and complete exit</td><td>competition authority, resistance of management, secrets revealed</td></tr>
<tr><td>Financial buyer, management buyout</td><td>simple, less approval</td><td>no synergies: lower price</td></tr>
<tr><td>Continuation fund</td><td>good company may be kept</td><td>conflict of interest in price</td></tr>
<tr><td>Dividend recapitalisation</td><td>early cash, ownership remains</td><td>higher debt; not a true exit</td></tr>
<tr><td>Liquidation</td><td>end of a failure</td><td>low recovery</td></tr></table>
<p><b>Risk management.</b> The general partner deals with leverage, currency, interest rate, key persons and liquidity of each company, and with concentration in the fund. The investor deals with diversification over managers, strategies and vintages, with calls, and with checks of valuation and reports.</p>`],
      ['gp-prac', 'In practice', 'How is it done in practice? One company from call to exit', T`
<ol class="steps">
<li><b>Search</b><span class="who">general partner</span><p>From 220 companies 18 visited, 3 offers, 1 purchase: a producer of dental equipment.</p></li>
<li><b>Due diligence, 10 weeks</b><p>Two customers give 35% of sales; one-off income is removed: EBITDA 22 and not 25 million.</p></li>
<li><b>Business plan</b><p>Service contracts, a new factory, one acquisition; target EBITDA 36 in five years.</p></li>
<li><b>Financing</b><p>198 million price: 95 debt, 103 equity; first a subscription line, call after three months.</p></li>
<li><b>Ownership</b><span class="who">operating partner</span><p>New sales director, monthly report, 100-day plan.</p></li>
<li><b>Reports</b><p>Quarterly NAV: 9.0× EBITDA minus debt.</p></li>
<li><b>Exit, year 5</b><p>IPO and sale prepared in parallel; a strategic buyer pays 10.5×.</p></li>
<li><b>Distribution</b><span class="who">administrator</span><p>Capital, hurdle, catch-up, 80/20. Auditors check the waterfall.</p></li>
</ol>`],
    ],
    deals: {
      fall: { w: 740, h: 330, aria: 'Distribution waterfall of a private fund', nodes: { E: { x: 110, y: 165, label: 'Exit proceeds', kind: 'mkt', w: 140 }, A: { x: 400, y: 40, label: '1. Capital', sub: 'and fees back', kind: 'me', w: 150 }, B: { x: 400, y: 123, label: '2. Hurdle', sub: 'e.g. 8% a year', kind: 'me', w: 150 }, C: { x: 400, y: 206, label: '3. Catch-up', sub: 'e.g. 100%', kind: 'me', w: 150 }, D: { x: 400, y: 289, label: '4. The rest', sub: '80% / 20%', kind: 'me', w: 150 }, L: { x: 655, y: 80, label: 'Investors', kind: 'bank', w: 120 }, G: { x: 655, y: 245, label: 'Manager', kind: 'bank', w: 120 } }, edges: [{ from: 'E', to: 'A', color: 'c1' }, { from: 'E', to: 'B', color: 'c1' }, { from: 'E', to: 'C', color: 'c1' }, { from: 'E', to: 'D', color: 'c1' }, { from: 'A', to: 'L', color: 'c3' }, { from: 'B', to: 'L', color: 'c3' }, { from: 'C', to: 'G', color: 'c2' }, { from: 'D', to: 'G', label: '20%', color: 'c2' }], caption: 'A lower step receives money only when the one above is full. The remaining 80% of step 4 also belongs to the investors.' },
    },
    viz: { fee: vizFee, carry: vizCarry, net: vizNet, claw: vizClaw, sub: vizSub, lp: vizLp, ali: vizAli, dd: vizDd, ex: vizExit },
    qa: [
      ['How does the fee structure align the interests of the general partner and the investors?', 'The management fee covers operation, and because it is based on commitment or cost, it encourages neither hasty investment nor overvaluation. Carried interest gives a share of profit, but only above the hurdle. Clawback and the whole-fund waterfall prevent early luck from being rewarded finally. The manager’s own investment makes losses common, too.', ['fee base', 'hurdle and carry', 'clawback, own money']],
      ['What is the difference between a hard and a soft hurdle?', 'With a hard hurdle the carry is due only on the profit above the hurdle. With a soft one, after the hurdle there is a catch-up zone, at the end of which the manager has the full percentage of the whole profit. The soft one is thus more favourable for the manager if the return is good; below the hurdle nobody gets carry in either case.', ['only above', 'catch-up', 'whole profit']],
      ['Why does a subscription line increase the IRR?', 'Purchases are financed by a short loan secured on commitments, and investors pay later. Since the IRR is measured from the call, the time is shorter and the rate is higher. The money earned is smaller because of the interest. The hurdle may be reached earlier, so carry may also grow. Therefore multiples and an IRR without the line should be requested.', ['later call', 'lower multiple', 'earlier hurdle']],
      ['Compare an IPO with a sale to a strategic buyer.', 'An IPO brings a market price and possible further growth, management stays; but it is expensive, depends on market mood, and because of the lock-up the exit takes long. A strategic buyer pays at once and in full, often with a premium for synergies, but the authorities may object, and secrets are revealed to a competitor during due diligence.', ['price and timing', 'lock-up', 'synergy, approval']],
      ['How does due diligence differ for a start-up and for a mature company?', 'A start-up has no financial past: the product, the technology, the market, regulation and the founders are examined, and how much money is needed until break-even. For a mature company cash flows, one-off items, costs, contracts, debt capacity and legal obligations are most important, since value comes from efficiency and leverage.', ['technology versus finance', 'market launch', 'cash flow, debt capacity']],
    ],
    probs: [
      ['Management fee (4 points)', 'Commitment 150 million, fee 1.75% on net invested capital at year-end; fully called in two years, half each. In year 3 a write-off of 20, in years 4 and 5 sales with a cost of 45 and 60. Fees in years 1–5?', [
        ['Years 1, 2', T`$$75\cdot 1.75\% = 1.31;\quad 150\cdot 1.75\% = 2.63$$`],
        ['Year 3', T`$$130\cdot 1.75\% = 2.28$$`],
        ['Years 4, 5', T`$$85\cdot 1.75\% = 1.49;\quad 25\cdot 1.75\% = 0.44$$`]]],
      ['Hard against soft hurdle (5 points)', '500 million for five years, profit 320 million. Hurdle 8% without compounding. Carry A: 20% hard. B: 15% soft with full catch-up. Which costs the investors less?', [
        ['Hurdle', T`$$500\cdot 0.08\cdot 5 = 200$$`],
        ['A', T`$$0.20\cdot(320 - 200) = 24$$`],
        ['B: end of catch-up', T`$$200/0.85 = 235.3 \lt 320$$`],
        ['B', T`$$0.15\cdot 320 = 48$$`],
        ['Answer', 'A, although its percentage is higher.']]],
      ['Clawback (4 points)', 'Carry 20%, paid after each exit, no hurdle. Profits: +50, −10, −25 million. Payments and clawback?', [
        ['After the first', T`$$0.2\cdot 50 = 10\ \text{to the manager}$$`],
        ['After the second', T`$$0.2\cdot 40 = 8:\ 2\ \text{back}$$`],
        ['After the third', T`$$0.2\cdot 15 = 3:\ 5\ \text{more back}$$`]]],
      ['Effect of waiting (3 points)', 'A commitment will be called only after 2.5 years; until then 3.5% can be earned. Then 6 years at 19%. Yearly return on the reserved money?', [
        ['Final value', T`$$1.035^{2.5}\cdot 1.19^6 = 3.095$$`],
        ['Yearly', T`$$3.095^{1/8.5} - 1 = 14.2\%$$`]]],
      ['Evaluate an offer to investors (4 points)', 'A manager wants to sell the best company of an old fund to its own new continuation fund. What should the investors ask, and what are their choices?', [
        ['Price', 'Independent valuation (fairness opinion) or a real outside bidder setting the price.'],
        ['Reason', 'Why is it better than a sale to a third party? What happens to the carry: is it reinvested?'],
        ['Choices', 'Cash or transfer to the new fund, with sufficient time for decision.'],
        ['Conflict', 'The advisory committee has to approve it.']]],
    ],
    vignette: '<p><b>Case.</b> Kestrel Partners raised a fund of 250 million. Fee: 2% on net invested capital; the whole amount was called in two years. By the end of year 4 investments with a cost of 75 million had been sold.</p><p>The hurdle is 8% without compounding on 250 million; the life is six years; the total profit is 220 million; carry 20%. The two draft agreements differ in the hurdle: in draft X it is hard, in draft Y soft with a 100% catch-up.</p><p>One investor, Nadia Oduya, committed 40 million. She expects the call in two years; until then she earns 3%, then 16% for six years.</p><p>For the best company Kestrel considers an IPO, a competitor as a buyer, and its own new fund.</p>',
    mcq: [
      ['Management fee in year 4:', ['3.5 million', '5.0 million', '1.5 million'], 0, '2% of 175.'],
      ['Hurdle amount for six years:', ['120 million', '20 million', '147 million'], 0, '250 · 0.08 · 6.'],
      ['Carry under draft X:', ['20 million', '44 million', '24 million'], 0, '0.2 · 100.'],
      ['Carry under draft Y:', ['44 million', '20 million', '100 million'], 0, 'Catch-up ends at 150; 0.2 · 220.'],
      ['Up to what profit would carry be the same in both drafts?', ['120 million', '150 million', '220 million'], 0, 'Zero up to the hurdle.'],
      ['Oduya’s yearly return on the reserved money:', ['12.6%', '16.0%', '9.5%'], 0, '(1.03²·1.16⁶)^(1/8) − 1.'],
      ['If Oduya kept the reserve in shares, the main danger would be:', ['a fall just before the capital call', 'too low long-term return', 'a higher management fee'], 0, 'Capital calls often come when markets are weak. Money in shares may just then have lost value.'],
      ['Which clause protects her best against carry paid too early?', ['clawback', 'catch-up', 'subscription line'], 0, 'With clawback the manager must return carry if later losses show that too much was paid. Catch-up, by contrast, benefits the manager.'],
      ['The competitor is likely to pay more than a financial buyer because of:', ['synergies', 'lower due diligence costs', 'the lock-up'], 0, 'The competitor can cut costs or cross-sell and pay part of this value. A financial buyer has only the company itself.'],
      ['After an IPO Kestrel can probably:', ['sell its remaining shares only after the lock-up', 'sell everything on the first day', 'not influence the company any more'], 0, 'Usually about half a year must pass, so that the price is not depressed immediately after the offer.'],
      ['The sale to its own new fund raises mainly:', ['a conflict of interest about the price', 'a currency risk', 'an antitrust problem'], 0, 'Kestrel is on both sides: the old fund wants a high, the new fund a low price. An independent valuation and the consent of investors are therefore needed.'],
      ['A subscription line usually:', ['raises the IRR and lowers the multiple', 'raises both', 'lowers both'], 0, 'Investors’ money is called later, which shortens the holding period and raises the IRR. The interest on the credit line reduces the total gain.'],
    ],
    sum: {
      formulas: [['hurdle amount', T`$H = K\cdot h\cdot n$`, 'without compounding'], ['hard hurdle', T`$c\cdot\max(0;\ G - H)$`, ''], ['soft hurdle, after full catch-up', T`$c\cdot G$`, T`if $G \ge \frac{H}{1-c}$`], ['return with waiting', T`$[(1+r_l)^d(1+r_f)^{n-d}]^{1/n} - 1$`, ''], ['management fee', T`$e\cdot(\text{invested} - \text{cost of exits})$`, 'after the investment phase']],
      mistakes: [['Soft hurdle is better for investors.', 'It costs more after a good result.'], ['Carry of 15% is always cheaper than 20%.', 'Not with a catch-up.'], ['Higher IRR = more money.', 'Subscription line!'], ['Vintage: year of closing.', 'Year of the first drawdown.']],
      terms: [['European waterfall', 'carry only after the whole capital is back'], ['American waterfall', 'carry after each deal'], ['key person clause', 'investment stops if named partners leave'], ['lock-up', 'no sale for some months after an IPO'], ['continuation fund', 'new fund of the same manager buying from the old one'], ['build-operate-transfer', 'asset handed over at the end']],
      goals: [['Roles and responsibilities of the GP', '<a href="#gp-life">Part 1</a>, T3, P4'], ['Alignment, fees, carried interest, performance', '<a href="#gp-fee">Part 2</a>, T1–T2, P1–P3'], ['Targets, due diligence, business plan', '<a href="#gp-target">Part 3</a>, T5'], ['Exit routes, risk management', '<a href="#gp-exit">Part 4</a>, T4, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3mp/structures">Private Investments and Structures</a>. Next: <a href="#/cfa3mp/equity">Private Equity</a>.',
    },
    defs: { H: ['Hurdle amount', 'Minimum return of the investors in money.'], c: ['Carried interest rate', ''], K: ['Capital', ''], h: ['Hurdle rate a year', ''], n: ['Years together', ''], G: ['Total profit of the fund', ''], l: ['Return while waiting', ''], f: ['Return of the fund', ''], d: ['Years of waiting', ''], e: ['Fee rate', ''] },
    symbols: [['H', 'H'], ['c', 'c'], ['K', 'K'], ['h', 'h'], ['n', 'n'], ['G', 'G'], ['r_l', 'l'], ['r_f', 'f'], ['d', 'd'], ['e', 'e']],
    terms: [['IRR', 'Discount rate at which the net present value is zero.'], ['NAV', 'Estimated value of assets still held.'], ['Subscription line', 'Loan of the fund secured on investors’ commitments.'], ['EBITDA', 'Earnings before interest, taxes, depreciation and amortisation.'], ['principal–agent', 'One decides on behalf of another, with own interests.'], ['IPO', 'First sale of shares on the stock exchange.'], ['escrow', 'Money held by a third party as security.'], ['advisory committee', 'Committee of investors’ representatives.']],
  });
})();
