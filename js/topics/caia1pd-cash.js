/* CAIA Level I · Private Debt · Private Credit: Cash-Flow-Based Strategies (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, normCdf, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });
  const solve = (g, a, b) => { for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (g(m) > 0) a = m; else b = m; } return (a + b) / 2; };

  function vizOID(root) {
    const f = frame(root, 'Yield of a loan: base rate, spread, discount', 'Loan with a face value of 100, repaid in one amount. OID: less than 100 is paid out.');
    const b = slider(f.ctr, { label: 'Base rate', min: 0, max: 0.07, step: 0.0025, value: 0.035, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Spread', min: 0.02, max: 0.1, step: 0.0025, value: 0.06, format: p2 }, upd);
    const o = slider(f.ctr, { label: 'Amount paid out', min: 92, max: 100, step: 0.5, value: 98, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Actually repaid after (years)', min: 1, max: 7, step: 1, value: 3, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Prepayment fee', min: 0, max: 0.03, step: 0.005, value: 0, format: p1 }, upd);
    function upd() {
      const c = 100 * (b.value + s.value), Y = T0 => solve(r => { let v = -o.value; for (let k = 1; k <= T0; k++) v += c / (1 + r) ** k; return v + 100 * (1 + e.value) / (1 + r) ** T0; }, 0, 1), y = Y(t.value), ap = (c + (100 * (1 + e.value) - o.value) / t.value) / 100, D = [1, 2, 3, 4, 5, 6, 7].map(k => [k, Y(k)]), top = Math.max(...D.map(d => d[1])), lo = Math.min(...D.map(d => d[1]), c / 100);
      draw(f.plot, { height: 190, x: { domain: [1, 7], label: 'Years until repayment', format: n0 }, y: { domain: [lo - 0.004, top + 0.004], label: 'Yield of the lender', format: p1 }, series: [{ type: 'hline', value: c / 100, color: MUTED, dash: true }, { type: 'line', data: D, color: C1, width: 3 }, { type: 'points', data: [[t.value, y]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Coupon: <b>${p2(c / 100)}</b></span><span>Yield: <b>${p2(y)}</b></span><span>Approximation: ${p2(ap)}</span>`;
      explain(f.calc, [
        ['Interest a year:', T`100\cdot(${P(b.value, 2)} + ${P(s.value, 2)}) = ${F(c, 2)}`],
        ['Exact yield:', T`${F(o.value, 1)} = \sum_{t=1}^{${t.value}}\frac{${F(c, 2)}}{(1+y)^t} + \frac{${F(100 * (1 + e.value), 1)}}{(1+y)^{${t.value}}}\ \Rightarrow\ y = ${P(y, 2)}`],
        ['Approximation (per 100 of face value):', T`${F(c, 2)} + \frac{${F(100 * (1 + e.value), 1)} - ${F(o.value, 1)}}{${t.value}} = ${F(ap * 100, 2)}`],
        ['The sooner the loan is repaid, the more the discount adds to the yield, but the less money is earned in total. This is what the prepayment fee compensates for.', null],
      ]);
    }
    upd();
  }

  function vizUni(root) {
    const f = frame(root, 'Unitranche: one rate for the whole loan', 'EBITDA of the borrower 20 million. Senior or unitranche?');
    const L = slider(f.ctr, { label: 'Total debt / EBITDA', min: 3, max: 7, step: 0.5, value: 5.5, format: v => n1(v) + '×' }, upd);
    const S = slider(f.ctr, { label: 'First-out part / EBITDA', min: 1, max: 3, step: 0.5, value: 2.5, format: v => n1(v) + '×' }, upd);
    const u = slider(f.ctr, { label: 'Rate of the unitranche', min: 0.06, max: 0.14, step: 0.0025, value: 0.1, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Rate given to the first-out lender', min: 0.04, max: 0.1, step: 0.0025, value: 0.075, format: p2 }, upd);
    function upd() {
      const D = 20 * L.value, A = 20 * S.value, B = D - A, i = D * u.value, last = B > 0 ? (i - A * r.value) / B : NaN;
      f.plot.innerHTML = bars([['First-out', r.value, C3], ['Unitranche', u.value, C4], ['Last-out', last, C2]].map(([x, v, c]) => ({ label: x, off: 0, w: isNaN(v) ? 0 : Math.max(0, Math.min(100, 400 * v)), color: c, text: isNaN(v) ? '–' : p2(v) })));
      f.out.innerHTML = `<span>Rate of the last-out lender: <b>${isNaN(last) ? '–' : p2(last)}</b></span><span>It bears the loss after: <b>${n1(S.value)}×–${n1(L.value)}× EBITDA</b></span><span>Interest coverage: <b>${n2(20 / i)}×</b></span>`;
      explain(f.calc, [
        ['Interest paid by the borrower:', T`${F(D, 0)}\cdot ${P(u.value, 2)} = ${F(i, 2)}`],
        ['Of this to the first-out lender:', T`${F(A, 0)}\cdot ${P(r.value, 2)} = ${F(A * r.value, 2)}`],
        ['The rest belongs to the last-out lender:', B > 0 ? T`\frac{${F(i, 2)} - ${F(A * r.value, 2)}}{${F(B, 0)}} = ${P(last, 2)}` : null],
        ['The borrower sees one contract; the lenders divide the risk among themselves (agreement among lenders). Selling the first-out part is hidden leverage for the fund.', null],
      ]);
    }
    upd();
  }

  function vizCov(root) {
    const f = frame(root, 'Coverage under stress', 'Company with EBITDA of 40 million before the shock; investments 8 million, tax 25% of the profit after interest (depreciation 8).');
    const L = slider(f.ctr, { label: 'Debt / EBITDA', min: 2, max: 7, step: 0.25, value: 5, format: v => n2(v) + '×' }, upd);
    const b = slider(f.ctr, { label: 'Base rate', min: 0, max: 0.08, step: 0.005, value: 0.035, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Spread', min: 0.03, max: 0.09, step: 0.005, value: 0.055, format: p1 }, upd);
    const x = slider(f.ctr, { label: 'Fall in EBITDA', min: 0, max: 0.6, step: 0.05, value: 0.15, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Covenant: maximum debt / EBITDA', min: 4, max: 9, step: 0.5, value: 6.5, format: v => n1(v) + '×' }, upd);
    function upd() {
      const D = 40 * L.value, E = 40 * (1 - x.value), i = D * (b.value + s.value), tax = 0.25 * Math.max(0, E - 8 - i), fcf = E - 8 - tax, ic = E / i, fc = fcf / i, lev = D / E, X = linspace(0, 0.08, 20), g = q => E / (D * (q + s.value));
      draw(f.plot, { height: 190, x: { domain: [0, 0.08], label: 'Base rate', format: p0 }, y: { domain: [0, Math.max(2, g(0)) * 1.05], label: 'EBITDA / interest', format: n1 }, series: [{ type: 'hline', value: 1, color: C2, dash: true }, { type: 'line', data: X.map(q => [q, g(q)]), color: C1, width: 3 }, { type: 'points', data: [[b.value, ic]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Interest coverage: <b>${n2(ic)}×</b></span><span>Free cash flow / interest: <b>${n2(fc)}×</b></span><span>Leverage: <b>${n1(lev)}× ${lev > c.value ? '(covenant breached)' : '(within the covenant)'}</b></span>`;
      explain(f.calc, [
        ['Interest:', T`${F(D, 0)}\cdot(${P(b.value, 1)} + ${P(s.value, 1)}) = ${F(i, 1)}`],
        ['EBITDA after the shock:', T`40\cdot ${F(1 - x.value, 2)} = ${F(E, 1)}`],
        ['Interest coverage:', T`\frac{${F(E, 1)}}{${F(i, 1)}} = ${F(ic, 2)}`],
        ['Free cash flow before interest:', T`${F(E, 1)} - 8 - ${F(tax, 1)} = ${F(fcf, 1)};\qquad \frac{${F(fcf, 1)}}{${F(i, 1)}} = ${F(fc, 2)}`],
        ['Floating interest shifts interest rate risk onto the borrower, where it comes back to us as credit risk. Below 1 (red line) the interest cannot be paid even from EBITDA.', null],
      ]);
    }
    upd();
  }

  function vizMat(root) {
    const f = frame(root, 'The lender’s position is a sold put', 'Value of the company in five years against repayment of a loan of 100.');
    const V = slider(f.ctr, { label: 'Company value now', min: 80, max: 300, step: 5, value: 180, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the company value', min: 0.1, max: 0.6, step: 0.01, value: 0.28, format: p0 }, upd);
    const r = 0.04, t = 5, K = 100;
    function upd() {
      const go = (v, q) => { const d1 = (Math.log(v / K) + (r + q * q / 2) * t) / (q * Math.sqrt(t)), d2 = d1 - q * Math.sqrt(t), put = K * Math.exp(-r * t) * normCdf(-d2) - v * normCdf(-d1); return { put, d2, D: K * Math.exp(-r * t) - put }; };
      const g = go(V.value, s.value), y = -Math.log(g.D / K) / t, X = linspace(0.1, 0.6, 50), Y = X.map(q => -Math.log(go(V.value, q).D / K) / t - r);
      draw(f.plot, { height: 200, x: { domain: [0.1, 0.6], label: 'Volatility of the company value', format: p0 }, y: { domain: [0, Math.max(0.01, ...Y) * 1.08], label: 'Fair credit spread', format: p1 }, series: [{ type: 'line', data: X.map((q, i) => [q, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[s.value, y - r]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Loan / value: <b>${p0(K / V.value)}</b></span><span>Value of the put: <b>${n1(g.put)}</b></span><span>Fair spread: <b>${p2(y - r)}</b></span><span>Risk-neutral default probability: <b>${p0(normCdf(-g.d2))}</b></span>`;
      explain(f.calc, [
        ['Riskless value of the loan (4%, five years):', T`100\cdot e^{-0.04\cdot 5} = ${F(K * Math.exp(-r * t), 2)}`],
        ['Less the put on the company:', T`${F(K * Math.exp(-r * t), 2)} - ${F(g.put, 2)} = ${F(g.D, 2)}`],
        ['Yield and spread:', T`-\frac{\ln(${F(g.D, 2)}/100)}{5} = ${P(y, 2)},\quad \text{spread} = ${P(y - r, 2)}`],
        ['Greater volatility is good for owners, bad for the lender. Covenants exist to prevent owners from raising it after the loan has been granted.', null],
      ]);
    }
    upd();
  }

  function vizPik(root) {
    const f = frame(root, 'PIK interest: exposure grows while the borrower is weak', 'Loan of 100 million, five years. Part of the interest is not paid but added to the principal.');
    const c = slider(f.ctr, { label: 'Total interest rate', min: 0.06, max: 0.18, step: 0.01, value: 0.12, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'PIK part', min: 0, max: 1, step: 0.1, value: 0.5, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth of the company value', min: -0.1, max: 0.12, step: 0.01, value: 0.02, format: h0 }, upd);
    function upd() {
      const p = c.value * k.value, D = [0, 1, 2, 3, 4, 5].map(t => [t, 100 * (1 + p) ** t]), V = [0, 1, 2, 3, 4, 5].map(t => [t, 160 * (1 + g.value) ** t]), l = D[5][1] / V[5][1];
      draw(f.plot, { height: 200, x: { domain: [0, 5], label: 'Year', format: n0 }, y: { domain: [60, Math.max(D[5][1], V[5][1], 160) * 1.06], label: 'Million', format: n0 }, legend: [{ label: 'debt', color: C2 }, { label: 'value of the company', color: C3 }], series: [{ type: 'line', data: V, color: C3, width: 3 }, { type: 'line', data: D, color: C2, width: 3 }, { type: 'points', data: D, color: C2, r: 4 }] });
      f.out.innerHTML = `<span>Debt in year 5: <b>${n1(D[5][1])} million</b></span><span>Loan-to-value: <b>62.5% → ${p1(l)}</b></span><span>Cash interest in year 1: <b>${n1(100 * c.value * (1 - k.value))} million</b></span>`;
      explain(f.calc, [
        ['Growing principal:', T`100\cdot(1 + ${F(c.value, 2)}\cdot ${F(k.value, 1)})^5 = ${F(D[5][1], 1)}`],
        ['Loan-to-value ratio at the end:', T`\frac{${F(D[5][1], 1)}}{${F(V[5][1], 1)}} = ${P(l, 1)}`],
        ['The fund records PIK interest as income, and may take fees on it, although no money has arrived. A growing share of PIK is an early warning sign.', null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'What is left for the investor?', 'Direct lending fund: from the yield of the loans to the net return, with leverage of the fund.');
    const y = slider(f.ctr, { label: 'Yield of loans', min: 0.06, max: 0.15, step: 0.0025, value: 0.1, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Yearly loss (default rate · loss given default)', min: 0, max: 0.06, step: 0.0025, value: 0.0125, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Fund’s debt / equity', min: 0, max: 2, step: 0.25, value: 1, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Cost of the fund’s debt', min: 0.03, max: 0.1, step: 0.0025, value: 0.06, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Management fee (on assets)', min: 0, max: 0.02, step: 0.0025, value: 0.0125, format: p2 }, upd);
    function upd() {
      const a = y.value - l.value - m.value, g = a * (1 + v.value) - k.value * v.value, carry = g > 0.07 ? 0.1 * g : 0, n = g - carry, be = (v.value > 0 ? (a + l.value) - k.value * v.value / (1 + v.value) : a + l.value);
      f.plot.innerHTML = bars([['Yield', y.value * (1 + v.value), C3], ['Losses', -l.value * (1 + v.value), C2], ['Management fee', -m.value * (1 + v.value), C4], ['Interest of the fund', -k.value * v.value, C5], ['Carried interest', -carry, MUTED], ['Net return', n, C1]].map(([x, q, c]) => ({ label: x, ...mid(q, 110), color: c, text: h2(q) })));
      f.out.innerHTML = `<span>Net return: <b>${p2(n)}</b></span><span>Zero return at a loss rate of <b>${p1(Math.max(0, be))}</b></span>`;
      explain(f.calc, [
        ['Per unit of assets, after losses and fee:', T`${P(y.value, 2)} - ${P(l.value, 2)} - ${P(m.value, 2)} = ${P(a, 2)}`],
        ['On equity, with leverage:', T`${P(a, 2)}\cdot ${F(1 + v.value, 2)} - ${P(k.value, 2)}\cdot ${F(v.value, 2)} = ${P(g, 2)}`],
        ['Carried interest (10%, if the return is above 7%, full catch-up):', T`${P(carry, 2)}`],
        ['Leverage lowers the loss rate at which the investor earns nothing. This is why the fund’s own debt has to be added when calculating risk.', null],
      ]);
    }
    upd();
  }

  function vizVD(root) {
    const f = frame(root, 'Venture debt: less dilution, a longer runway', 'Start-up with cash of 6 million. Now it raises 5 million: equity or loan?');
    const b = slider(f.ctr, { label: 'Cash burned a month (million)', min: 0.2, max: 1.5, step: 0.05, value: 0.6, format: n2 }, upd);
    const p = slider(f.ctr, { label: 'Pre-money value now (million)', min: 10, max: 80, step: 5, value: 30, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Warrants of the lender', min: 0, max: 0.03, step: 0.0025, value: 0.0075, format: p2 }, upd);
    const i = slider(f.ctr, { label: 'Interest', min: 0.08, max: 0.16, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const q = 5 / (p.value + 5), r0 = 6 / b.value, r1 = 11 / b.value, r2 = 11 / (b.value + 5 * i.value / 12);
      f.plot.innerHTML = bars([['Runway: no new money', r0, MUTED], ['Runway: equity', r1, C3], ['Runway: loan', r2, C1]].map(([x, v, c]) => ({ label: x, off: 0, w: Math.min(100, 2 * v), color: c, text: n1(v) + ' months' }))) + bars([['Dilution: equity', q, C3], ['Dilution: loan', w.value, C1]].map(([x, v, c]) => ({ label: x, off: 0, w: Math.min(100, 250 * v), color: c, text: p1(v) })));
      f.out.innerHTML = `<span>Dilution saved: <b>${p1(q - w.value)}</b></span><span>Runway gained by the loan: <b>${n1(r2 - r0)} months</b></span>`;
      explain(f.calc, [
        ['Dilution through equity:', T`\frac{5}{${p.value} + 5} = ${P(q, 1)}`],
        ['Runway with the loan (interest only):', T`\frac{6 + 5}{${F(b.value, 2)} + 5\cdot ${F(i.value, 2)}/12} = ${F(r2, 1)}\text{ months}`],
        ['There is no profit to repay from: the lender relies on the next round and on the venture capital fund standing behind the company. If the round is cancelled, the loan is lost or intellectual property is taken as collateral.', null],
      ]);
    }
    upd();
  }

  const vizSig = root => caseLab(root, 'Healthy or alarming?', 'Reports of a direct lending fund.', [
    ['The share of PIK interest rose from 3% to 14% in a year.', 1, '', 'Borrowers cannot pay in cash.'],
    ['Average interest coverage fell from 2.6× to 1.3×.', 1, '', 'A little more trouble and interest cannot be paid.'],
    ['Net asset value has never moved by more than 0.5% in a quarter.', 2, '', 'It proves nothing: valuation is smoothed by a model.'],
    ['A covenant breach was remedied: the owner paid in 8 million of new equity.', 0, '', 'The covenant worked: early negotiation, new money.'],
    ['Maturities of 12% of loans were extended this year.', 1, '', '“Amend and extend”: a deferred problem.'],
    ['Loans are valued quarterly by an external appraiser.', 0, '', 'Independent valuation is good practice.'],
  ], ['Healthy sign', 'Warning', 'Says little']);

  KT.chapter({
    id: 'caia1pd/cash', level: 'C1',
    kicker: 'CAIA Level I · Private Debt · New chapter',
    title: 'Private Credit: Cash-Flow-Based Strategies',
    lead: 'Here the borrower’s future cash flow is the collateral. We calculate the true yield of a loan from spread, discount and prepayment, look at what happens to coverage when rates and earnings turn against us, and what is left to investors after losses, fees and leverage.',
    tex: T`\text{spread} \approx \htmlClass{c-beta}{PD\cdot LGD} + \htmlClass{c-prem}{\text{premium}}`,
    legend: [['c-beta', 'expected loss'], ['c-prem', 'reward for illiquidity and risk']],
    story: [
      ['cs-uni', '<rect x="14" y="8" width="92" height="22" fill="var(--hero-accent)"/><rect x="14" y="34" width="92" height="22" fill="currentColor"/>', 'Senior and unitranche', 'One loan, two risks'],
      ['cs-cov', '<path d="M8 14 L46 26 L78 36 L112 52" fill="none" stroke="currentColor" stroke-width="5"/><path d="M8 40 H112" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="7 5"/>', 'Covenants', 'The early warning system'],
      ['cs-yield', '<path d="M12 56 V32 H32 V56 Z M44 56 V20 H64 V56 Z" fill="currentColor"/><path d="M76 56 V8 H96 V56 Z" fill="var(--hero-accent)"/>', 'Yield and leverage', 'OID, PIK, venture debt'],
      ['cs-loss', '<path d="M10 8 V56 H112" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 14 H70 L108 50" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Loss', 'Sold put, net return'],
    ],
    secs: [
      ['cs-theory', 'Theory', 'Theory: a loan on a company’s future', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Cash-flow loan</b><p>Repaid from operating cash flow, not from the sale of collateral.</p></div>
<div><b>Base rate + spread</b><p>Floating interest, e.g. SOFR or EURIBOR + 6%.</p></div>
<div><b>OID</b><p>Original issue discount: less than 100 is paid out.</p></div>
<div><b>Unitranche</b><p>Senior and junior debt in a single contract.</p></div>
<div><b>First-out, last-out</b><p>Order of payment among unitranche lenders.</p></div>
<div><b>Interest coverage</b><p>EBITDA / interest.</p></div>
<div><b>PIK</b><p>Interest added to the principal.</p></div>
<div><b>LGD</b><p>Loss given default = 1 − recovery.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>For long banks lent only against things: land, goods, bills. In the 1930s American banks began to grant the <i>term loan</i>, in which repayment came from the profits of several years. In the 1980s buyout firms turned this into an industry: EBITDA multiples became the measure of debt capacity. After 2008 banks withdrew, and funds with locked-up money took over the business. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Why does anybody pay 10% to a fund if banks ask for 7%? Because the fund decides quickly, keeps the terms confidential, does not mind an unusual structure, and lends more. For the investor this gives three types of reward: for <b>expected loss</b> (this is not profit), for <b>unexpected loss</b>, and for <b>illiquidity and work</b>. The quality of a manager is shown not in good years but in how much they recover in bad ones.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. EBITDA is a good approximation of cash flow.</b> It leaves out investments, taxes, working capital, and it is often “adjusted”.</p>
<p><b>2. PD and LGD are independent.</b> In a recession both rise, so real losses exceed the product of the averages.</p>
<p><b>3. The loan lives as long as expected.</b> Early repayment raises the yearly yield but lowers the total profit.</p>
<p><b>4. The borrower can bear higher rates.</b> With floating rates and high leverage this is the first thing to be tested.</p>
</div>`],
      ['cs-uni', 'Senior, unitranche', 'Strategies: from senior to venture debt', T`
<table class="t"><tr><th>Strategy</th><th>Rank</th><th>Source of return</th><th>What to watch</th></tr>
<tr><td>Leveraged loan</td><td>senior, secured</td><td>base rate + spread</td><td>loosening covenants</td></tr>
<tr><td>Direct lending</td><td>senior or unitranche</td><td>spread, fees, illiquidity</td><td>workout ability of the manager</td></tr>
<tr><td>Mezzanine</td><td>subordinated</td><td>coupon, PIK, warrants</td><td>equity-like loss</td></tr>
<tr><td>Venture debt</td><td>senior, company burning cash</td><td>interest, warrants</td><td>failure of the next round</td></tr>
<tr><td>Distressed</td><td>varied</td><td>undervalued claim</td><td>time, law</td></tr></table>
<deal uni>
<viz uni>
<p>Unitranche for the borrower: one contract, faster closing, one negotiating partner. For the lender: a higher rate, but a part of its risk is junior even though the loan is called senior. Bankruptcy, distressed debt and mezzanine in detail: <a href="#/caia1pd/credit">previous chapter</a>.</p>
<viz vd>`],
      ['cs-cov', 'Covenants', 'Credit analysis and covenants', T`
<viz cov>
<div class="fgrid"><div class="fcard"><span class="flabel">Interest coverage</span>$$\frac{EBITDA}{\text{interest}}$$</div><div class="fcard"><span class="flabel">Fixed charge coverage</span>$$\frac{EBITDA - \text{capex} - \text{tax}}{\text{interest} + \text{repayment}}$$</div></div>
<p><b>What does the analyst examine?</b> Stability of revenue (contracts, concentration of customers) · margin and pricing power · conversion of EBITDA into cash · value of the company and thus the cushion beneath the loan (LTV) · quality of the owner · documentation.</p>
<p><b>Five benefits of covenants:</b> they limit new debt, dividends and asset sales, prescribe ratios, and force the parties to the table early. A breach usually does not lead to bankruptcy: the price of the waiver is a fee, a higher spread, or fresh equity (<b>equity cure</b>).</p>`],
      ['cs-yield', 'Yield', 'Yield: discount, prepayment, PIK', T`
<viz oid>
<viz pik>
<p><b>Call protection:</b> 102, 101 in the first and second years: fee for early repayment. In a falling market good borrowers refinance, bad ones stay: this is adverse selection for the lender (negative convexity).</p>`],
      ['cs-loss', 'Loss', 'Loss: the sold put, and what is left for the investor', T`
<viz mat>
<div class="fgrid"><div class="fcard"><span class="flabel">Expected loss</span>$$EL = PD\cdot LGD$$</div><div class="fcard"><span class="flabel">Loan as options</span>$$B - \text{put}(V, D)$$</div></div>
<viz net>
<viz sig>
<h3>Low volatility, low risk?</h3>
<p>Private loans are valued quarterly with models, so volatility is smoothed. Losses do not vanish, they appear later. Measures that say more than the standard deviation of net asset value: interest coverage, share of PIK, covenant breaches, extensions, realised losses, vintage by vintage.</p>`],
      ['cs-prac', 'In practice', 'How is it done in practice? A unitranche loan from request to repayment', T`
<ol class="steps">
<li><b>Request</b><span class="who">private equity sponsor</span><p>70 million for the purchase of a laboratory chain; EBITDA of 14 million (5×); answer needed in a week.</p></li>
<li><b>Analysis</b><span class="who">credit team</span><p>“Adjusted” EBITDA contains 2.1 million of expected savings: only half accepted, so leverage is 5.4×.</p></li>
<li><b>Stress test</b><p>EBITDA −25%, base rate +2 points: coverage 1.2×. Acceptable, with a hedge on half of the interest.</p></li>
<li><b>Terms</b><p>Base + 6%, 98 paid out, maximum leverage of 7× tested quarterly, 102/101 call protection.</p></li>
<li><b>Investment committee</b><p>Limit: 4% of the fund per borrower. Approved.</p></li>
<li><b>Monitoring</b><span class="who">portfolio manager</span><p>Monthly figures. In month 14 leverage is 6.8×: call to the owner.</p></li>
<li><b>Breach</b><p>7.3×. Waiver in return for 5 million of new equity and +0.5% spread.</p></li>
<li><b>Repayment</b><p>In year 4 the chain is sold; the loan is repaid at par. Yield 10.9%.</p></li>
</ol>`],
    ],
    deals: {
      uni: { w: 740, h: 270, aria: 'Unitranche loan', nodes: { B: { x: 95, y: 130, label: 'Borrower', sub: 'one contract', kind: 'mkt', w: 150 }, F: { x: 380, y: 130, label: 'Unitranche', sub: 'blended rate', kind: 'me', w: 150 }, A: { x: 645, y: 60, label: 'First-out', sub: 'bank', kind: 'bank', w: 150 }, L: { x: 645, y: 200, label: 'Last-out', sub: 'credit fund', kind: 'bank', w: 150 } }, edges: [{ from: 'B', to: 'F', label: '10%', color: 'c3' }, { from: 'F', to: 'A', label: '7.5%', color: 'c1' }, { from: 'F', to: 'L', label: 'the rest', color: 'c4' }], caption: 'The borrower does not even need to know how the lenders divide interest and losses among themselves.' },
    },
    viz: { oid: vizOID, uni: vizUni, cov: vizCov, mat: vizMat, pik: vizPik, net: vizNet, vd: vizVD, sig: vizSig },
    qa: [
      ['Why does private credit exist alongside banks and the bond market?', 'Banks must hold high capital against risky corporate loans, so they retreated from them. The fixed cost of a bond issue is too high for medium-sized companies. Funds with locked-up capital offer speed, confidentiality, flexible structure and higher leverage, and receive an illiquidity and complexity premium in return.', ['capital rules', 'fixed cost of issues', 'speed, flexibility']],
      ['Why is PIK interest tempting and dangerous?', 'It gives the borrower time and the lender a higher nominal rate. But exposure grows exactly when the company is weak; the income is recorded without cash; and the fund may charge fees on it. An increasing share of PIK is therefore an early warning sign.', ['time for the borrower', 'growing exposure', 'income without cash']],
      ['Why is private credit not necessarily less risky, although its reported volatility is low?', 'Values are estimated quarterly with models, so fluctuations are smoothed. Defaults and losses remain but become visible later, and the fund’s leverage adds to them. Risk should be measured by coverage, share of PIK, breaches and expected loss, not by the volatility of net asset value.', ['smoothed valuation', 'delayed losses', 'better measures']],
      ['Explain why floating rates do not eliminate the lender’s interest rate risk entirely.', 'The value of the loan hardly changes with rates, since its coupon is reset. But the borrower’s interest burden rises, coverage falls, and the probability of default increases: interest rate risk turns into credit risk. When rates fall, good borrowers refinance.', ['low duration', 'coverage deteriorates', 'refinancing']],
      ['What does a venture lender rely on for repayment?', 'Not on cash flow, because the company burns cash, but on the next equity round and the support of the venture capital investors. Protection: seniority, short amortisation, pledge on intellectual property, and warrants for the upside. The founders get a longer runway with less dilution.', ['next round, sponsor', 'seniority, IP', 'warrants']],
    ],
    probs: [
      ['Yield with OID', 'Loan with an 11% coupon, 97 paid out, repaid at 100 after 2 years. Approximate and exact yield?', [
        ['Approximation', T`$$11 + 3/2 = 12.5\ \text{(per 100 of face value)}$$`],
        ['Exact', T`$$97 = \frac{11}{1+y} + \frac{111}{(1+y)^2}\ \Rightarrow\ y = 12.8\%$$`]]],
      ['Unitranche', 'Total debt of 90 million at 9.5%. A bank takes the first-out 40 million at 7%. Yield of the last-out lender?', [
        ['Interest', T`$$90\cdot 9.5\% = 8.55;\quad 40\cdot 7\% = 2.8$$`],
        ['Last-out', T`$$5.75/50 = 11.5\%$$`]]],
      ['Expected loss', 'Spread 6%, PD 3%, recovery 55%. Expected loss and premium? And if in a crisis PD is 9% and recovery 40%?', [
        ['Normal', T`$$3\%\cdot 45\% = 1.35\%;\quad 6 - 1.35 = 4.65\%$$`],
        ['Crisis', T`$$9\%\cdot 60\% = 5.4\%;\quad 0.6\%$$`]]],
      ['Coverage', 'EBITDA 25 million, debt 120 million, base rate 2% + 6%. Interest coverage? What if the base rate rises to 5% and EBITDA falls by 10%?', [
        ['Now', T`$$120\cdot 8\% = 9.6;\quad 25/9.6 = 2.60$$`],
        ['Then', T`$$120\cdot 11\% = 13.2;\quad 22.5/13.2 = 1.70$$`]]],
      ['Leverage of the fund', 'Loans yield 9.5%, losses 1%, fee 1%; the fund’s debt/equity is 1 at a cost of 6%. Return on equity? And if losses are 4%?', [
        ['Normal', T`$$2\cdot 7.5\% - 6\% = 9.0\%$$`],
        ['Bad year', T`$$2\cdot 4.5\% - 6\% = 3.0\%$$`],
        ['Without leverage', T`$$7.5\%\ \text{and}\ 4.5\%$$`]]],
    ],
    mcq: [
      ['The primary source of repayment of a cash-flow loan is:', ['operating cash flow', 'sale of inventory', 'deposit insurance', 'proceeds of an IPO only'], 0, 'The loan is granted on expected earnings, so its safety lies in the business itself. The sale of assets is only the second way.'],
      ['OID means that:', ['less than the face value is paid out', 'interest is added to principal', 'the loan has no maturity', 'the borrower pays in shares'], 0, 'The discount raises the yield: interest is paid on the full amount although less was received.'],
      ['PD 4%, recovery 55%. Expected loss:', ['1.8%', '2.2%', '4%', '0.55%'], 0, '4% · 45%.'],
      ['If a loan granted with OID is repaid early, its yearly yield:', ['rises', 'falls', 'does not change', 'becomes zero'], 0, 'The discount is spread over a shorter time.'],
      ['In a unitranche the last-out lender receives:', ['a higher rate for the junior part of the risk', 'the lowest rate', 'the same as first-out', 'only warrants'], 0, 'First-out is served first and earns less, last-out bears the losses first and is compensated accordingly.'],
      ['An “equity cure” is:', ['new equity paid in by the owner to remedy a breach', 'conversion of the loan by the lender', 'cancellation of the loan', 'a stock split'], 0, 'The owner contributes money so that the ratios are met again and lenders do not terminate the loan.'],
      ['Which sign is the most alarming?', ['growing share of PIK', 'independent valuation', 'shorter maturity', 'higher coverage'], 0, 'Payment in kind may mean that the borrower can no longer pay interest from its cash flow.'],
      ['Greater volatility of a company’s value (Merton):', ['lowers the value of its debt', 'raises the value of its debt', 'has no effect on debt', 'raises recovery'], 0, 'The lender has effectively sold a put. Greater volatility makes this put dearer and debt cheaper.'],
      ['EBITDA 30, debt 150, rate 10%. Interest coverage:', ['2.0×', '5.0×', '0.5×', '3.0×'], 0, '30/15.'],
      ['Venture debt usually includes:', ['warrants', 'full mortgage on housing', 'a government guarantee', 'monthly redemption'], 0, 'Young companies have little cash flow and collateral. A share in the success compensates for the high risk of default.'],
      ['Call protection compensates the lender for:', ['early repayment', 'default', 'currency risk', 'taxes'], 0, 'If the loan is repaid soon, the lender loses the expected interest, usually when interest rates have fallen.'],
      ['When PD and LGD rise together, expected loss calculated from their averages is:', ['too low', 'too high', 'exact', 'negative'], 0, 'In bad years both are high, and their product is then especially large. The product of averages misses this effect.'],
    ],
    sum: {
      formulas: [['yield, approximation', T`$c + (100 - P_0)/T$`, 'per 100 of face value'], ['expected loss', T`$EL = PD\cdot LGD$`, ''], ['last-out rate', T`$\frac{D\,u - A\,r}{D - A}$`, 'unitranche'], ['levered fund', T`$a(1+L) - kL$`, 'a: asset return after losses and fees'], ['PIK', T`$D_0(1+p)^T$`, '']],
      mistakes: [['Spread = profit.', 'Part of it is expected loss.'], ['Senior name = senior risk.', 'A 6× unitranche is partly junior.'], ['EBITDA = cash.', 'Capex, tax, working capital.'], ['Calm net asset value = safety.', 'Smoothing.']],
      terms: [['call protection', 'fee for early repayment'], ['equity cure', 'capital injection to remedy a breach'], ['amend and extend', 'changing terms and postponing maturity'], ['sponsor', 'private equity owner of the borrower'], ['workout', 'negotiated handling of a problem loan'], ['waiver', 'lender’s one-time permission in the case of a breach']],
      goals: [['Strategies, unitranche', '<a href="#cs-uni">Part 1</a>, T1, T5, P2'], ['Coverage, covenants', '<a href="#cs-cov">Part 2</a>, T4, P4'], ['Yield', '<a href="#cs-yield">Part 3</a>, T2, P1'], ['Losses, net return', '<a href="#cs-loss">Part 4</a>, T3, P3, P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia1pd/credit">Private Credit and Distressed Debt</a>. Next: <a href="#/caia1pd/asset">Private Credit: Asset-Based Strategies</a>.',
    },
    defs: { PD: ['Probability of default', ''], LGD: ['Loss given default', '1 − recovery rate.'], EL: ['Expected loss', ''], y: ['Yield', ''], t: ['Year', ''], c: ['Coupon', ''], P0: ['Amount paid out', ''], T: ['Years', ''], D: ['Debt', ''], u: ['Rate of the unitranche', ''], A: ['First-out part', ''], r: ['Rate of the first-out part', ''], a: ['Return on assets after losses and fees', ''], L: ['Leverage of the fund', 'Debt / equity.'], k: ['Cost of the fund’s debt', ''], p: ['PIK rate', ''], B: ['Riskless bond', ''], V: ['Company value', ''], eb: ['EBITDA', ''] },
    symbols: [['PD', 'PD'], ['LGD', 'LGD'], ['EL', 'EL'], ['y', 'y'], ['t', 't'], ['c', 'c'], ['P_0', 'P0'], ['T', 'T'], ['D_0', 'D'], ['D', 'D'], ['u', 'u'], ['A', 'A'], ['r', 'r'], ['a', 'a'], ['L', 'L'], ['k', 'k'], ['p', 'p'], ['B', 'B'], ['V', 'V'], ['EBITDA', 'eb']],
    terms: [['adverse selection', 'The worse ones remain.'], ['warrants', 'Rights to buy shares at a fixed price.'], ['LTV', 'Loan-to-value ratio.'], ['runway', 'Months until the money runs out.'], ['capex', 'Investment in fixed assets.'], ['negative convexity', 'Gains are limited when rates fall, losses are not when they rise.']],
  });
})();
