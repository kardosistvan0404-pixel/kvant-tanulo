/* CFA Level III pathway · Private Markets · Private Investments and Structures
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, normCdf, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h2 = sp(p2), x2 = v => n2(v) + '×';
  const irr = cf => { let lo = -0.99, hi = 5; const f = r => cf.reduce((s, c, t) => s + c / (1 + r) ** t, 0); if (f(lo) * f(hi) > 0) return NaN; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; f(m) > 0 ? lo = m : hi = m; } return (lo + hi) / 2; };

  function vizJ(root) {
    const f = frame(root, 'The J-curve of a private fund', 'Commitment 100; 25% called in each of the first four years; fee of 2% on commitment; investments are carried at cost for two years; value paid back from year 5 on.');
    const g = slider(f.ctr, { label: 'Gross growth of the investments from year 3', min: 0, max: 0.35, step: 0.01, value: 0.22, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Yearly fee on commitment', min: 0, max: 0.03, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      const N = 10; let nav = 0, cum = 0; const C = [], V = [], cf = [0], I = [];
      for (let t = 1; t <= N; t++) { const call = t <= 4 ? 25 : 0, fee = 100 * e.value * (t <= 5 ? 1 : 0.5), start = nav + call - (t <= 4 ? fee : 0); let d = 0; nav = start * (1 + (t > 2 ? g.value : 0)); if (t > 4) { nav -= fee; d = nav / (N - t + 1); nav -= d; } cum += d - call; C.push([t, cum]); V.push(nav); cf[t - 1] = (cf[t - 1] || 0) - call; cf[t] = d; const k = cf.slice(); k[t] += nav; I.push([t, irr(k)]); }
      draw(f.plot, { height: 220, x: { domain: [0, N], label: 'Year', format: n0 }, y: { domain: [-105, Math.max(40, C[N - 1][1], ...C.map((c, i) => c[1] + V[i])) * 1.1], label: 'Cumulative net cash flow', format: n0 }, legend: [{ label: 'cash paid back minus paid in', color: C1 }, { label: 'together with remaining value', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: [[0, 0], ...C], color: C1, width: 3 }, { type: 'line', data: [[0, 0], ...C.map((c, i) => [c[0], c[1] + V[i]])], color: C4, width: 2, dash: '5 4' }] });
      const last = I[N - 1][1], be = C.find((c, i) => i > 3 && c[1] >= 0);
      f.out.innerHTML = `<span>IRR shown after year 1: <b>${h1(I[0][1])}</b></span><span>at the end: <b>${h1(last)}</b></span><span>Cash recovered: <b>${be ? 'year ' + be[0] : 'never'}</b></span>`;
      explain(f.calc, [
        ['End of year 1: 25 called, fee deducted, the rest carried at cost.', T`25 - ${F(100 * e.value, 2)} = ${F(25 - 100 * e.value, 2)}`],
        ['IRR of the first year:', T`\frac{${F(25 - 100 * e.value, 2)}}{25} - 1 = ${P(I[0][1], 1)}`],
        ['An IRR says little in the first years. It approaches the true result only when most of the investments have been sold.', null],
      ]);
    }
    upd();
  }

  function vizMult(root) {
    const f = frame(root, 'PIC, DPI, RVPI, TVPI', 'Commitment of investors: 100 million.');
    const c = slider(f.ctr, { label: 'Called so far', min: 5, max: 100, step: 1, value: 75, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Distributed so far', min: 0, max: 250, step: 5, value: 45, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Net asset value', min: 0, max: 250, step: 5, value: 70, format: n0 }, upd);
    function upd() {
      const D = d.value / c.value, R = v.value / c.value, S = D + R, m = Math.max(3, S);
      f.plot.innerHTML = bars([{ label: 'PIC', off: 0, w: c.value, color: MUTED, text: p0(c.value / 100) }, { label: 'DPI: in the pocket', off: 0, w: D / m * 95, color: C3, text: x2(D) }, { label: 'RVPI: on paper', off: D / m * 95, w: R / m * 95, color: C4, text: x2(R) }, { label: 'TVPI: together', off: 0, w: S / m * 95, color: C1, text: x2(S) }]);
      f.out.innerHTML = `<span>Still to be called: <b>${n0(100 - c.value)} million</b></span><span>Certain part of the value: <b>${S > 0 ? p0(D / S) : 'none'}</b></span>`;
      explain(f.calc, [
        ['Paid-in capital:', T`PIC = \frac{${c.value}}{100} = ${P(c.value / 100, 0)}`],
        ['Distributed and residual value to paid-in:', T`DPI = \frac{${d.value}}{${c.value}} = ${F(D, 2)},\qquad RVPI = \frac{${v.value}}{${c.value}} = ${F(R, 2)}`],
        ['Total value to paid-in:', T`${F(D, 2)} + ${F(R, 2)} = ${F(S, 2)}`],
        ['DPI is money, RVPI is an estimate of the manager. With age the first grows, the second falls to zero.', null],
      ]);
    }
    upd();
  }

  function vizRoi(root) {
    const f = frame(root, 'Multiple or IRR?', 'One payment at the start, one at the end.');
    const m = slider(f.ctr, { label: 'Multiple', min: 0.5, max: 5, step: 0.1, value: 2, format: v => n1(v) + '×' }, upd);
    const t = slider(f.ctr, { label: 'Years', min: 1, max: 12, step: 0.5, value: 5, format: n1 }, upd);
    const h = slider(f.ctr, { label: 'Required return', min: 0, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const g = x => m.value ** (1 / x) - 1, X = linspace(1, 12, 60), Y = X.map(g), r = g(t.value);
      draw(f.plot, { height: 200, x: { domain: [0, 12], label: 'Years', format: n0 }, y: { domain: [Math.min(0, ...Y), Math.max(0.3, Math.min(2, ...[Math.max(...Y)]))], label: 'IRR', format: p0 }, series: [{ type: 'hline', value: h.value, color: C2 }, { type: 'line', data: X.map((x, i) => [x, Y[i]]).filter(q => q[1] <= 2), color: C1, width: 3 }, { type: 'points', data: [[t.value, Math.min(2, r)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>ROI: <b>${sp(p0)(m.value - 1)}</b></span><span>IRR: <b>${p1(r)}</b></span><span><b>${r >= h.value ? 'accepted' : 'rejected'}</b></span>`;
      explain(f.calc, [
        ['Return on investment ignores time:', T`ROI = ${F(m.value, 1)} - 1 = ${P(m.value - 1, 0)}`],
        ['IRR takes it into account:', T`(1 + ROI)^{1/n} - 1 = ${F(m.value, 1)}^{1/${F(t.value, 1)}} - 1 = ${P(r, 1)}`],
        m.value > 1 && h.value > 0 ? ['The latest exit still giving the required return:', T`\frac{\ln ${F(m.value, 1)}}{\ln ${F(1 + h.value, 2)}} = ${F(Math.log(m.value) / Math.log(1 + h.value), 1)}\ \text{years}`] : ['There is no gain which time could reduce.', null],
        ['An early sale beautifies the IRR, although it earns little money. So look at both.', null],
      ]);
    }
    upd();
  }

  function vizPme(root) {
    const f = frame(root, 'Public market equivalent', 'Fund flows of investors: −30, −20, −10, +15, +25, and the final value. What would the same payments have earned in an index?');
    const e = slider(f.ctr, { label: 'Final value of the fund, year 5', min: 0, max: 100, step: 1, value: 52, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Index return, years 1–2', min: -0.3, max: 0.3, step: 0.01, value: 0.12, format: h1 }, upd);
    const b = slider(f.ctr, { label: 'Index return, years 3–5', min: -0.3, max: 0.3, step: 0.01, value: 0.05, format: h1 }, upd);
    function upd() {
      const R = [a.value, a.value, b.value, b.value, b.value], c = [-30, -20, -10, 15, 25]; let v = 0; const S = []; c.forEach((x, t) => { v -= x; S.push(v); v *= 1 + R[t]; });
      const iF = irr([...c, e.value]), iP = irr([...c, v]);
      const lv = [1]; R.forEach(r => lv.push(lv[lv.length - 1] * (1 + r))); const ks = (15 / lv[3] + 25 / lv[4] + e.value / lv[5]) / (30 + 20 / lv[1] + 10 / lv[2]);
      f.plot.innerHTML = table(['Year', 'Fund cash flow', 'Money in the index after it'], [...c.map((x, t) => [String(t), sp(n0)(x), n1(S[t])]), ['5', '+' + n0(e.value) + ' (value)', n1(v)]], [5]);
      f.out.innerHTML = `<span>IRR of the fund: <b>${isNaN(iF) ? 'below −99%' : h1(iF)}</b></span><span>IRR of the index portfolio: <b>${isNaN(iP) ? 'not defined' : h1(iP)}</b></span><span>PME ratio: <b>${n2(ks)}</b></span>`;
      explain(f.calc, [
        ['Year 1: the first 30 grew with the index, 20 more was paid in.', T`30\cdot ${F(1 + a.value, 2)} + 20 = ${F(S[1], 1)}`],
        ['Year 3: distributions are taken out of the index.', T`${F(S[2], 1)}\cdot ${F(1 + b.value, 2)} - 15 = ${F(S[3], 1)}`],
        ['At the end in the index and in the fund:', T`${F(v, 1)}\ \text{and}\ ${e.value}`],
        [e.value > v ? 'The fund has beaten the public market with the same timing of cash flows.' : 'The public market would have been better, with the same timing.', null],
        ['The ratio version discounts by the index: above 1 the fund wins. A fund IRR must not be compared with the index’s simple yearly return.', null],
      ]);
    }
    upd();
  }

  function vizDisp(root) {
    const f = frame(root, 'Why does manager selection matter so much here?', 'Distribution of net IRRs of funds (normal approximation).');
    const m = slider(f.ctr, { label: 'Median fund', min: 0, max: 0.25, step: 0.005, value: 0.15, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Difference of upper and lower quartile', min: 0.02, max: 0.3, step: 0.01, value: 0.18, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Public market', min: 0, max: 0.2, step: 0.005, value: 0.11, format: p1 }, upd);
    function upd() {
      const s = q.value / 1.349, pd = x => Math.exp(-((x - m.value) ** 2) / (2 * s * s)), X = linspace(-0.4, 0.7, 120), pr = 1 - normCdf((i.value - m.value) / s);
      draw(f.plot, { height: 200, x: { domain: [-0.4, 0.7], label: 'Net IRR', format: p0 }, y: { domain: [0, 1.1], label: 'Relative frequency', format: n1 }, series: [{ type: 'area', data: X.filter(x => x >= i.value).map(x => [x, pd(x)]), color: C3 }, { type: 'line', data: X.map(x => [x, pd(x)]), color: C1, width: 3 }, { type: 'vline', value: i.value, color: C2 }] });
      f.out.innerHTML = `<span>Funds better than the public market: <b>${p0(pr)}</b></span><span>Lower quartile: <b>${p1(m.value - q.value / 2)}</b></span><span>Upper: <b>${p1(m.value + q.value / 2)}</b></span>`;
      explain(f.calc, [
        ['Standard deviation from the quartiles:', T`\frac{${P(q.value, 0)}}{1.349} = ${P(s, 1)}`],
        ['Share of better funds:', T`1 - N\left(\frac{${P(i.value, 1)} - ${P(m.value, 1)}}{${P(s, 1)}}\right) = ${P(pr, 0)}`],
        ['For public share funds the difference of quartiles is only 1–2 points. There the average can be bought; here it cannot.', null],
      ]);
    }
    upd();
  }

  function vizDrag(root) {
    const f = frame(root, 'What did all the reserved money earn?', 'Uncalled commitment waits in liquid assets.');
    const w = slider(f.ctr, { label: 'Part working in the fund, on average', min: 0.1, max: 1, step: 0.05, value: 0.55, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Net return of the fund', min: 0, max: 0.3, step: 0.01, value: 0.18, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Return of the liquid reserve', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const T0 = w.value * r.value + (1 - w.value) * c.value;
      f.plot.innerHTML = bars([{ label: 'Fund', off: 0, w: r.value * 300, color: C3, text: p1(r.value) }, { label: 'Reserve', off: 0, w: c.value * 300, color: MUTED, text: p1(c.value) }, { label: 'All reserved money', off: 0, w: T0 * 300, color: C1, text: p1(T0) }]);
      f.out.innerHTML = `<span>The published return shrinks to <b>${p1(T0)}</b></span>`;
      explain(f.calc, [
        ['Weighted average:', T`${F(w.value, 2)}\cdot ${P(r.value, 0)} + ${F(1 - w.value, 2)}\cdot ${P(c.value, 1)} = ${P(T0, 1)}`],
        ['Investors therefore commit more than they want to have invested, or keep the reserve in shares; both increase liquidity risk.', null],
      ]);
    }
    upd();
  }

  const vizForm = root => caseLab(root, 'Which form of investment is it?', '', [
    ['A pension fund buys 60% of a warehouse company itself, and appoints its management.', 0, ''],
    ['The investor pays into a pool; a general partner chooses 12 companies.', 1, ''],
    ['The general partner offers its largest investors an additional 40 million stake in one deal, with a lower fee.', 2, ''],
    ['Three pension funds together buy a port, without a fund manager.', 3, ''],
    ['A toll road is built by a separate company, whose only asset is the concession.', 4, ''],
    ['An experienced founder gives 80,000 from own money to a start-up.', 0, '', 'An angel investor invests directly.'],
  ], ['Direct investment', 'Fund (limited partnership)', 'Limited partner co-investment', 'Direct co-investment', 'Special purpose entity']);

  const vizPub = root => caseLab(root, 'Public or private?', '', [
    ['Price known every second; mature firm; the investor can only vote.', 0, ''],
    ['Contract negotiated individually, seat on the board, exit in 5–7 years.', 1, ''],
    ['REIT with rented offices.', 0, '', 'Listed, stable income.'],
    ['Greenfield wind farm before permits.', 1, ''],
    ['Return comes mostly from the difference of purchase and sale price, and depends on the timing of the exit.', 1, ''],
    ['Senior loan directly from a non-bank lender to a medium-sized firm.', 1, '', 'Direct lending.'],
  ], ['Public', 'Private']);

  KT.chapter({
    id: 'cfa3mp/structures', level: 'III',
    kicker: 'CFA Level III pathway · Private Markets',
    title: 'Private Investments and Structures',
    lead: 'Most companies in the world are not listed on any stock exchange. Whoever wants to invest in them has to be patient, sign long contracts, and measure success with other numbers than share prices. This chapter is the door to private markets.',
    tex: T`TVPI = \htmlClass{c-beta}{DPI} + \htmlClass{c-prem}{RVPI}`,
    legend: [['c-beta', 'already paid out'], ['c-prem', 'still only on paper']],
    story: [
      ['st-diff', '<rect x="12" y="14" width="42" height="40" fill="none" stroke="currentColor" stroke-width="4"/><path d="M18 42 L28 30 L36 36 L48 20" fill="none" stroke="currentColor" stroke-width="4"/><rect x="68" y="26" width="38" height="28" fill="var(--hero-accent)"/><path d="M76 26 V18 A11 11 0 0 1 98 18 V26" fill="none" stroke="currentColor" stroke-width="4"/>', 'Public or private', 'Differences, J-curve'],
      ['st-form', '<circle cx="60" cy="14" r="9" fill="var(--hero-accent)"/><path d="M60 24 V36 M22 36 H98 M22 36 V46 M60 36 V46 M98 36 V46" stroke="currentColor" stroke-width="4"/><circle cx="22" cy="52" r="6" fill="currentColor"/><circle cx="60" cy="52" r="6" fill="currentColor"/><circle cx="98" cy="52" r="6" fill="currentColor"/>', 'Structures', 'GP and LP, co-investment, SPE'],
      ['st-perf', '<rect x="18" y="30" width="26" height="26" fill="var(--hero-accent)"/><rect x="18" y="10" width="26" height="20" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 50 C68 60 76 58 84 40 S100 14 108 10" fill="none" stroke="currentColor" stroke-width="4"/>', 'Measuring', 'IRR, multiples, PME'],
      ['st-role', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 32 V8 A24 24 0 0 1 84 32 Z" fill="var(--hero-accent)"/>', 'In the portfolio', 'Return, risk, planning'],
    ],
    secs: [
      ['st-theory', 'Theory', 'Theory: patience as an asset', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Limited partner (LP)</b><p>Investor: gives money, has limited liability, does not manage.</p></div>
<div><b>General partner (GP)</b><p>Manager of the fund, with full responsibility.</p></div>
<div><b>Commitment</b><p>Amount promised, paid only when called.</p></div>
<div><b>Capital call (drawdown)</b><p>Part of the commitment demanded now.</p></div>
<div><b>Distribution</b><p>Money returned to investors.</p></div>
<div><b>Vintage year</b><p>Year in which the fund first invests.</p></div>
<div><b>NAV</b><p>Estimated value of what has not been sold yet.</p></div>
<div><b>Exit</b><p>Sale of the investment: listing, strategic buyer, other fund.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1946 <b>Georges Doriot</b> founded American Research and Development Corporation in Boston, to give capital to companies which banks refused. Its investment of 70,000 dollars in Digital Equipment became worth several hundred million in little more than ten years. The limited partnership form used today spread from the end of the 1950s. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>In public markets we buy a finished product at a known price. In private markets we also buy <b>work</b>: selection, negotiation, control, transformation and sale. The result therefore depends much more on the manager, and becomes visible only at the end.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. NAV is a fair estimate.</b> It is prepared by the manager, quarterly, with delay.</p>
<p><b>2. Interim money can be reinvested at the IRR.</b> This is built into the IRR and is rarely true.</p>
<p><b>3. The chosen index is comparable.</b> For PME it should be similar in size, sector and leverage.</p>
<p><b>4. The investor can wait.</b> Leaving early costs dearly on the secondary market.</p>
</div>`],
      ['st-diff', 'Public or private', 'How do private investments differ?', T`
<table class="t"><tr><th></th><th>Public</th><th>Private</th></tr>
<tr><td>Trading</td><td>quick, cheap, transparent</td><td>rare, negotiated, costly</td></tr>
<tr><td>Influence</td><td>voting</td><td>board seat, control, contract terms</td></tr>
<tr><td>Price</td><td>continuous</td><td>estimated: DCF, multiples, transactions</td></tr>
<tr><td>Cash flows</td><td>one outflow, regular income</td><td>several calls and distributions, uncertain dates</td></tr>
<tr><td>Company</td><td>mature, stable</td><td>any stage, from start-up to restructuring</td></tr>
<tr><td>Form</td><td>open-ended, standard</td><td>closed-ended, tailored, incentive fee</td></tr></table>
<p><b>Three phases:</b> commitment (strategy, collecting investors) → deployment (calls, creating value) → distribution (repaying debt, exit).</p>
<viz jc>
<viz pub>`],
      ['st-form', 'Structures', 'Forms of investment and legal structures', T`
<deal fund>
<viz form>
<table class="t"><tr><th>Form</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td>Direct</td><td>control, no fund fee</td><td>own team, large amount, concentration</td></tr>
<tr><td>Fund</td><td>expertise, diversification</td><td>fee, blind pool, long lock-up</td></tr>
<tr><td>Co-investment</td><td>lower fee, larger stake in good deals</td><td>quick decision, adverse selection, concentration</td></tr></table>
<p><b>Take-private and leveraged buyout.</b> A listed company is bought, usually with a lot of debt. Existing debt has to be refinanced because of change-of-control clauses; first a bridge loan is used, then long-term financing.</p>
<deal lbo>
<table class="t"><tr><th></th><th>Leveraged loan</th><th>Mezzanine</th></tr>
<tr><td>Rank</td><td>senior, secured</td><td>below senior debt, above shares</td></tr>
<tr><td>Interest</td><td>floating</td><td>fixed, higher; often with share options</td></tr>
<tr><td>Repayment</td><td>any time earlier</td><td>longer, usually at the end</td></tr></table>
<p><b>Special purpose entity (SPE):</b> separate company for one property or infrastructure project, so lenders look only at this project’s cash flow. In a <b>concession</b> an operator builds, finances and runs public infrastructure for a given time.</p>`],
      ['st-perf', 'Measuring', 'Measuring performance: IRR, multiples, PME', T`
<viz roi>
<viz mult>
<div class="fgrid">
<div class="fcard"><span class="flabel">Paid-in capital</span>$$\footnotesize PIC = \frac{\text{called}}{\text{committed}}$$</div>
<div class="fcard"><span class="flabel">Realised</span>$$\footnotesize DPI = \frac{\text{distributed}}{\text{called}}$$</div>
<div class="fcard"><span class="flabel">Unrealised</span>$$\footnotesize RVPI = \frac{NAV}{\text{called}}$$</div>
</div>
<p>Before fees TVPI is also called <b>MOIC</b> or multiple of money. IRR and multiples should always be compared with funds of the <b>same vintage year</b> and strategy.</p>
<viz pme>`],
      ['st-role', 'In the portfolio', 'Role in the portfolio', T`
<table class="t"><tr><th>Class</th><th>Public form</th><th>Private form</th></tr>
<tr><td>Equity</td><td>mature listed companies</td><td>venture, growth, buyout</td></tr>
<tr><td>Debt</td><td>government and corporate bonds</td><td>direct lending, venture debt, mezzanine, distressed</td></tr>
<tr><td>Real estate</td><td>REIT, rented buildings</td><td>development, renovation</td></tr>
<tr><td>Infrastructure</td><td>listed operators</td><td>greenfield, concession</td></tr></table>
<viz disp>
<viz drag>
<p><b>What drives the return?</b> Uncalled money (earns little), working money (at first negative because of fees and slow start), and the timing of exits. <b>Diversification:</b> other stages of life and other sources of value; but a part of the low correlation comes only from rare, smoothed valuation.</p>
<p><b>Planning:</b> liquidity for calls, several vintage years, delayed reports, and a good relationship with the best managers, who choose their investors as well.</p>`],
      ['st-prac', 'In practice', 'How is it done in practice? The first private programme', T`
<ol class="steps">
<li><b>Goal</b><span class="who">pension fund</span><p>10% private assets in seven years, from a portfolio of 2 billion.</p></li>
<li><b>Form</b><p>A team of three is small: funds at first, co-investment later.</p></li>
<li><b>Plan</b><p>45 million a year to three managers; calls are financed from bonds.</p></li>
<li><b>Contracts</b><span class="who">lawyer</span><p>Fee, waterfall, key persons, reporting, side letter.</p></li>
<li><b>Years 1–3</b><p>IRR −12%, −4%, +3%: the committee was prepared for the J-curve.</p></li>
<li><b>Year 5</b><p>DPI 0.35, RVPI 1.05: a lot is still on paper.</p></li>
<li><b>Comparison</b><span class="who">analyst</span><p>Same vintage: second quartile; PME 1.12.</p></li>
<li><b>Decision</b><p>One manager gets a new commitment, two are replaced.</p></li>
</ol>`],
    ],
    deals: {
      fund: { w: 740, h: 270, aria: 'Structure of a limited partnership', nodes: { L: { x: 110, y: 55, label: 'Investors (LP)', sub: 'limited liability', kind: 'bank', w: 150 }, G: { x: 110, y: 205, label: 'Manager (GP)', sub: 'runs the fund', kind: 'me', w: 150 }, F: { x: 390, y: 125, label: 'Fund', sub: 'limited partnership', kind: 'me', w: 150 }, C: { x: 650, y: 125, label: 'Companies', sub: '10–15 investments', kind: 'mkt', w: 140 } }, edges: [{ from: 'L', to: 'F', label: 'capital calls', color: 'c1', lane: 1 }, { from: 'F', to: 'L', label: 'distributions', color: 'c3', lane: 1 }, { from: 'F', to: 'G', label: 'fee, carry', color: 'c2' }, { from: 'F', to: 'C', label: 'equity', color: 'c1', lane: 1 }, { from: 'C', to: 'F', label: 'exit', color: 'c3', lane: 1 }], caption: 'Closed-ended, usually for ten years with possible extensions. The commitment is called in parts.' },
      lbo: { w: 740, h: 250, aria: 'Take-private transaction financed with debt', nodes: { S: { x: 110, y: 55, label: 'Buyout fund', sub: 'equity 40%', kind: 'me', w: 150 }, B: { x: 110, y: 190, label: 'Lenders', sub: 'debt 60%', kind: 'bank', w: 150 }, N: { x: 390, y: 122, label: 'New company', sub: 'buys the target', kind: 'me', w: 150 }, O: { x: 640, y: 55, label: 'Old shareholders', kind: 'mkt', w: 150 }, D: { x: 640, y: 190, label: 'Old bondholders', kind: 'mkt', w: 150 } }, edges: [{ from: 'S', to: 'N', label: 'capital', color: 'c1' }, { from: 'B', to: 'N', label: 'loan', color: 'c4' }, { from: 'N', to: 'O', label: 'price', color: 'c2' }, { from: 'N', to: 'D', label: 'repayment', color: 'c2' }], caption: 'Afterwards the company itself repays the new debt from its own cash flow; the bridge loan is replaced by long-term loans and bonds.' },
    },
    viz: { jc: vizJ, mult: vizMult, roi: vizRoi, pme: vizPme, disp: vizDisp, drag: vizDrag, form: vizForm, pub: vizPub },
    qa: [
      ['Explain the J-curve.', 'At first investors only pay: capital calls, and fees on the whole commitment, while investments are carried at cost and mistakes appear early. Cash flow and IRR are therefore negative. Later value growth becomes visible, exits bring distributions, and the curve rises above zero. That is why a young fund’s IRR should not be judged.', ['fees and calls first', 'late exits', 'young fund’s IRR']],
      ['Compare a fund, a co-investment and a direct investment.', 'In a fund the general partner selects and manages; the investor gets diversification, but pays fees and does not know the assets beforehand. In a co-investment the limited partner takes an additional share in one deal beside the fund, with a lower fee but quick decision and concentration. A direct investment has no intermediary: full control and responsibility, a large sum and own expertise.', ['who decides?', 'fee', 'expertise, concentration']],
      ['Why is one measure not enough for the performance of a private fund?', 'IRR depends on the timing of flows, can be raised by early exits or by borrowing against commitments, and assumes reinvestment at the same rate. A multiple shows how much money was earned, but ignores time. DPI shows real, RVPI only estimated value. PME compares with the public market. Together they give a picture, within the same vintage.', ['IRR and time', 'DPI versus RVPI', 'PME, vintage']],
      ['What does the public market equivalent method do?', 'It invests the fund’s calls in a public index on the same days, and takes out amounts equal to the distributions. The final value, or the IRR calculated with it, shows what the same money with the same timing would have earned publicly. Difficulties: choice of the index (sector, size, leverage) and the uncertain NAV.', ['same dates', 'index portfolio', 'choice of the index']],
      ['What are the diversification benefits of private markets, and why are they overestimated?', 'Private companies are in other stages of life, and value comes from transformation, restructuring or building, not only from the market. But since valuation is rare and smoothed, measured volatility and correlation are lower than in reality. In a crisis the underlying economic risks are common.', ['other sources of return', 'smoothed valuation', 'common risks']],
    ],
    probs: [
      ['Calculate and interpret multiples (4 points)', 'Commitment 200 million, called 160, distributed 208, NAV 48. PIC, DPI, RVPI, TVPI? What stage is the fund in?', [
        ['PIC', T`$$160/200 = 80\%$$`],
        ['DPI, RVPI', T`$$208/160 = 1.30;\quad 48/160 = 0.30$$`],
        ['TVPI', T`$$1.60$$`],
        ['Stage', 'Harvesting: more than the paid-in capital has been returned, 81% of the value is certain.']]],
      ['ROI and IRR (3 points)', 'Two projects: A gives 1.8× in 3 years, B 2.6× in 7 years. IRR? Which one would you choose?', [
        ['A', T`$$1.8^{1/3} - 1 = 21.6\%$$`],
        ['B', T`$$2.6^{1/7} - 1 = 14.6\%$$`],
        ['Choice', 'By IRR A, by money B. If the money from A can be reinvested above 9.6% for the remaining four years, A is better.']]],
      ['PME (5 points)', 'Fund: −50 today, +20 after a year, +48 after two years. Index: −10%, then +25%. Did the fund beat it?', [
        ['After a year', T`$$50\cdot 0.90 - 20 = 25$$`],
        ['After two', T`$$25\cdot 1.25 = 31.25$$`],
        ['Compare', T`$$48 \gt 31.25:\ \text{yes}$$`],
        ['IRR', T`$$\text{fund: } 20.0\%;\quad \text{index: } 1.6\%$$`]]],
      ['Return on all reserved money (3 points)', 'A fund reports 20% IRR. On average 45% of the commitment worked, the rest was in government bonds at 3%. Total? What may the investor do?', [
        ['Total', T`$$0.45\cdot 20 + 0.55\cdot 3 = 10.7\%$$`],
        ['Steps', 'Moderate overcommitment, several vintages, a reserve partly in shares: all with higher liquidity risk.']]],
      ['Recommend a form (4 points)', 'A foundation of 300 million with two employees wants 15% in private equity; the board would like “direct investments, because they are cheaper”. What do you recommend, and why?', [
        ['Problem', '45 million is only 2–3 direct deals: concentration, no due diligence team, no value creation capacity.'],
        ['Recommendation', 'Funds or funds of funds over several vintages; after good relations co-investments.'],
        ['Cost', 'Higher fees are the price of expertise and diversification.']]],
    ],
    vignette: '<p><b>Case.</b> Astrid Halloran analyses private funds. <b>Fund L</b>: commitment 120 million, called 90, distributed 54, NAV 81.</p><p><b>Project M</b>: 8 million has to be paid today, 14 million is expected after five years; the required return is 12%.</p><p><b>Fund N</b>, investors’ cash flows: −40 today, +10 after one year, +42 after two years. The public index returned +10%, then −5%.</p><p>The general partner of Fund L offers Halloran’s pension fund an additional 15 million in one company with half the usual fee. The deal has to be decided within ten days.</p>',
    mcq: [
      ['Fund L’s PIC:', ['75%', '60%', '90%'], 0, '90/120.'],
      ['Fund L’s DPI and RVPI:', ['0.60 and 0.90', '0.45 and 0.68', '0.90 and 0.60'], 0, '54/90 and 81/90.'],
      ['Fund L’s TVPI:', ['1.50', '1.13', '1.35'], 0, '(54 distributed + 81 NAV)/90 called = 1.50. The commitment of 120 does not belong in the denominator.'],
      ['Which part of this value is certain?', ['40%', '60%', '100%'], 0, '0.6/1.5.'],
      ['Project M’s IRR is:', ['11.8%, so it is rejected', '15.0%, so it is accepted', '75%, so it is accepted'], 0, '(14/8)^(1/5) − 1.'],
      ['Final value of the public equivalent of Fund N:', ['32.3 million', '41.8 million', '36.1 million'], 0, '(40·1.1 − 10)·0.95.'],
      ['Compared with it, Fund N:', ['outperformed', 'underperformed', 'performed equally'], 0, '42 > 32.3.'],
      ['The 15 million offer is:', ['a limited partner co-investment', 'a direct investment', 'a special purpose entity'], 0, 'Limited partners are invited to invest directly alongside the fund, usually at reduced fees.'],
      ['Its main advantage and danger:', ['lower fee; concentration and little time', 'control; unlimited liability', 'liquidity; low return'], 0, 'Fees are saved, but the money lies in a single company, and ten days hardly allow a proper examination.'],
      ['Limited partners:', ['have limited liability and do not manage', 'manage the fund’s companies', 'bear unlimited liability'], 0, 'Their loss is limited to what they have committed. If they took part in management, they might lose this protection.'],
      ['A negative IRR in the second year of a fund is:', ['usual: the J-curve', 'proof of a bad manager', 'a calculation error'], 0, 'At the beginning, fees and costs are due, while companies still stand at cost. Gains only appear when they are sold.'],
      ['A fund’s result should be compared with funds of:', ['the same vintage year and strategy', 'the same size only', 'any age'], 0, 'Funds of the same year experienced the same purchase prices and exit markets. Otherwise one would measure the cycle instead of the skill.'],
    ],
    sum: {
      formulas: [['paid-in capital', T`$PIC = \frac{\text{called}}{\text{committed}}$`, ''], ['realised multiple', T`$DPI = \frac{\text{distributed}}{\text{called}}$`, ''], ['unrealised multiple', T`$RVPI = \frac{NAV}{\text{called}}$`, ''], ['total multiple', T`$TVPI = DPI + RVPI$`, ''], ['one inflow, one outflow', T`$IRR = (1 + ROI)^{1/n} - 1$`, '']],
      mistakes: [['DPI is divided by commitment.', 'By called capital.'], ['High RVPI = good result.', 'It is an estimate.'], ['Fund IRR against yearly index return.', 'Use PME.'], ['Co-investment = no manager.', 'The GP leads the deal.']],
      terms: [['closed-ended', 'fixed number of units, no redemption'], ['MOIC', 'multiple of invested capital, before fees'], ['angel investor', 'wealthy person financing a start-up'], ['bridge loan', 'short financing until the final one'], ['greenfield', 'project still to be built'], ['blind pool', 'investments unknown at commitment']],
      goals: [['Features of private and public investments', '<a href="#st-diff">Part 1</a>, T1'], ['Structures and forms', '<a href="#st-form">Part 2</a>, T2, P5'], ['Performance measures', '<a href="#st-perf">Part 3</a>, T3–T4, P1–P3'], ['Role in the portfolio', '<a href="#st-role">Part 4</a>, T5, P4']],
      note: 'The same in 2026 and in 2027. First chapter of the Private Markets pathway. Next: <a href="#/cfa3mp/gp">General Partner and Investor Perspectives and the Investment Process</a>.',
    },
    defs: { T: ['Total value to paid-in', 'Everything earned or valued, per unit called.'], D: ['Distributed to paid-in', 'Realised multiple.'], R: ['Residual value to paid-in', 'Unrealised multiple.'], P: ['Paid-in capital', 'Called part of the commitment.'], N: ['Net asset value', 'Estimated value of what is still held.'], I: ['Internal rate of return', 'Discount rate at which the net present value is zero.'], O: ['Return on investment', 'Gain over the amount invested.'], n: ['Holding period in years', ''] },
    symbols: [['TVPI', 'T'], ['DPI', 'D'], ['RVPI', 'R'], ['PIC', 'P'], ['NAV', 'N'], ['IRR', 'I'], ['ROI', 'O'], ['n', 'n']],
    terms: [['carry', 'Manager’s share of the profit.'], ['waterfall', 'Order in which money is distributed.'], ['side letter', 'Separate agreement with one investor.'], ['REIT', 'Listed real estate company.'], ['secondary market', 'Sale of an existing fund stake to another investor.'], ['DCF', 'Discounted cash flow valuation.'], ['adverse selection', 'Perhaps the weaker deals are offered.']],
  });
})();
