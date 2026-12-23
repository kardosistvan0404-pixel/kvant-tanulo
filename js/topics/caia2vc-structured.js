/* CAIA Level II · Volatility and Complexity · Complexity and Structured Products (chapter 38)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, normPdf, normInv, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  const vizRisk = root => caseLab(root, 'Risk or uncertainty?', 'Can probabilities be stated on a reasonable basis?', [
    ['A ball is drawn from a bag with 50 red and 50 black ones.', 0, '', 'Outcomes and probabilities are known.'],
    ['A ball is drawn from a bag about which nothing is known but that it contains coloured balls.', 1, '', 'Neither proportions nor even all colours are known.'],
    ['An option on a large stock index pays 100 if the index rises within a month.', 0, '', 'Plenty of data; probability can be estimated.'],
    ['An acquaintance offers a share in a “very promising algorithmic strategy”, without further information.', 1, '', 'Ambiguity through opacity.'],
    ['Investment in the first plant of a technology that nobody has ever operated.', 1, '', ''],
    ['The payments for car insurance of a million drivers next year.', 0, '', 'The law of large numbers applies.'],
  ], ['Risk', 'Knightian uncertainty (ambiguity)']);

  function vizAmb(root) {
    const f = frame(root, 'What does not knowing cost?', 'A bet pays 100 or nothing. In one bag the probability is known to be 50%, in the other only a range.');
    const w = slider(f.ctr, { label: 'Range around 50%: ±', min: 0, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Weight on the worst case', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Discount for ordinary risk', min: 0, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const lo = 0.5 - w.value, hi = 0.5 + w.value, q = a.value * lo + (1 - a.value) * hi, A = 50 * (1 - r.value), B = 100 * q * (1 - r.value);
      f.plot.innerHTML = bars([{ label: 'Known probability', off: 0, w: A, color: C1, text: n1(A) }, { label: 'Only a range known', off: 0, w: Math.max(0, B), color: C2, text: n1(B) }]);
      f.out.innerHTML = `<span>Expected return if the truth is 50%: known <b>${h1(50 / A - 1)}</b>, ambiguous <b>${B > 0.5 ? h1(50 / B - 1) : 'n/a'}</b></span><span>Premium for ambiguity: <b>${B > 0.5 ? h1(50 / B - 50 / A) : 'n/a'}</b></span>`;
      explain(f.calc, [
        ['Decision weight:', T`${F(a.value, 2)}\cdot ${P(lo, 0)} + ${F(1 - a.value, 2)}\cdot ${P(hi, 0)} = ${P(q, 0)}`],
        ['Price:', T`100\cdot ${F(q, 2)}\cdot(1 - ${F(r.value, 2)}) = ${F(B, 1)}`],
        ['Most people prefer the bag they know, although neither is better on average. An investment with unclear risks must therefore be cheaper. Whoever can shed light on it by diligent analysis buys at the price for the ignorant.', null],
      ]);
    }
    upd();
  }

  function vizStrip(root) {
    const f = frame(root, 'Zero-coupon bond: which percentage is quoted?', 'A dealer’s spread looks small in relation to face value, and large in relation to the price.');
    const n = slider(f.ctr, { label: 'Term (years)', min: 5, max: 30, step: 1, value: 25, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Fair yield', min: 0.01, max: 0.14, step: 0.0025, value: 0.0725, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Spread between bid and offer, % of face value', min: 0.1, max: 4, step: 0.1, value: 1.4, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'Fall in yields within a year (points)', min: -2, max: 3, step: 0.25, value: 0.25, format: s2 }, upd);
    function upd() {
      const m0 = 100 / (1 + y.value) ** n.value, ask = m0 + s.value / 2, bid0 = Math.max(0.01, m0 - s.value / 2), m1 = 100 / (1 + y.value - d.value / 100) ** (n.value - 1), bid = Math.max(0.01, m1 - s.value / 2), ya = (100 / ask) ** (1 / n.value) - 1;
      f.plot.innerHTML = table(['', 'Middle', 'Customer pays or receives'], [['Purchase today', n2(m0), n2(ask)], ['Sale in one year', n2(m1), n2(bid)], ['Return for the year', h1(m1 / m0 - 1), h1(bid / ask - 1)]], [2]);
      f.out.innerHTML = `<span>Spread: <b>${n1(s.value)}%</b> of face value = <b>${p1(s.value / m0)}</b> of the price</span><span>Yield if held to maturity: <b>${p2(ya)}</b> instead of ${p2(y.value)}</span>`;
      explain(f.calc, [
        ['Price:', T`\frac{100}{(1 + ${F(y.value, 4)})^{${n.value}}} = ${F(m0, 2)}`],
        ['Customer’s return:', T`\frac{${F(bid, 2)}}{${F(ask, 2)}} - 1 = ${P(bid / ask - 1, 1)}`],
        ['Whoever holds until maturity loses little yield. Whoever is persuaded to “roll” every year gives a large part of the income to the dealer. The product was good; the unfamiliar way of quoting concealed its price.', null],
      ]);
    }
    upd();
  }

  function vizExt(root) {
    const f = frame(root, 'A government-guaranteed security loses half its value', 'Tranche of a mortgage security whose life depends on interest rates.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0.03, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Longest life when rates rise (years)', min: 2, max: 28, step: 1, value: 22, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Market yield', min: 0.03, max: 0.12, step: 0.0025, value: 0.085, format: p2 }, upd);
    function upd() {
      const life = y => 0.6 + (e.value - 0.6) / (1 + Math.exp(-(y - c.value - 0.008) / 0.0035)), pv = (y, n) => (Math.abs(y) < 1e-9 ? 1 : 100 * (c.value / y * (1 - (1 + y) ** -n) + (1 + y) ** -n)), X = linspace(0.03, 0.12, 90), Y = X.map(y => pv(y, life(y))), Z = X.map(y => pv(y, life(c.value)));
      draw(f.plot, { height: 210, x: { domain: [0.03, 0.12], label: 'Market yield', format: p0 }, y: { domain: [Math.min(...Y, 60) * 0.95, Math.max(...Y, ...Z) * 1.03], label: 'Price', format: n0 }, legend: [{ label: 'actual price', color: C2 }, { label: 'if the life did not change', color: MUTED }], series: [{ type: 'line', data: X.map((x, i) => [x, Z[i]]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C2, width: 3 }, { type: 'points', data: [[r.value, pv(r.value, life(r.value))]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Expected life at the coupon rate: <b>${n1(life(c.value))}</b> years, now <b>${n1(life(r.value))}</b> years</span><span>Price: <b>${n1(pv(r.value, life(r.value)))}</b></span>`;
      explain(f.calc, [
        ['If rates rise, home owners no longer repay early. The tranche which bears this fluctuation is extended:', T`${F(life(c.value), 1)}\to ${F(life(r.value), 1)}\ \text{years}`],
        ['Present value:', T`\text{coupons } ${P(c.value, 1)}\ \text{over } ${F(life(r.value), 1)}\ \text{years at } ${P(r.value, 2)} = ${F(pv(r.value, life(r.value)), 1)}`],
        ['No debtor has failed, and every cent will be repaid, only much later at too low a coupon. In 1994 supposedly safe short-term papers thus lost up to 80%. The stress test over small rate changes had shown nothing, because extension only sets in beyond them.', null],
      ]);
    }
    upd();
  }

  function vizCor(root) {
    const f = frame(root, 'Small error in the assumption, large error in the rating', 'Probability that a senior tranche is touched, in the one-factor model for a large pool of loans.');
    const p = slider(f.ctr, { label: 'Probability of default', min: 0.01, max: 0.25, step: 0.01, value: 0.08, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Loss in the event of default', min: 0.2, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Protection beneath the senior tranche', min: 0.05, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation assumed', min: 0.01, max: 0.6, step: 0.01, value: 0.05, format: n2 }, upd);
    function upd() {
      const hit = (pp, rho) => { const x = a.value / g.value; if (x >= 1) return 0; return 1 - normCdf((Math.sqrt(1 - rho) * normInv(x) - normInv(pp)) / Math.sqrt(rho)); }, X = linspace(0.01, 0.6, 80), e = x => (x < 0.00005 ? '&lt; 0.01%' : p2(x)), hi = Math.max(...X.map(x => hit(Math.min(0.5, p.value * 1.5), x)), 0.01);
      draw(f.plot, { height: 200, x: { domain: [0, 0.6], label: 'Correlation between defaults', format: n1 }, y: { domain: [0, hi * 1.1], label: 'Probability of a loss', format: p0 }, legend: [{ label: 'default probability as assumed', color: C1 }, { label: '1.5 times as high', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, hit(p.value, x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, hit(Math.min(0.5, p.value * 1.5), x)]), color: C2, width: 2.4, dash: true }, { type: 'points', data: [[r.value, hit(p.value, r.value)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>As assumed: <b>${e(hit(p.value, r.value))}</b></span><span>With correlation 0.30: <b>${e(hit(p.value, 0.3))}</b></span><span>and with 1.5 times the default probability as well: <b>${e(hit(Math.min(0.5, p.value * 1.5), 0.3))}</b></span>`;
      explain(f.calc, [
        ['The senior tranche is hit when more than this share of loans defaults:', T`\frac{${P(a.value, 0)}}{${P(g.value, 0)}} = ${P(Math.min(1, a.value / g.value), 0)}`],
        ['Probability of this:', T`1 - \Phi\!\left(\frac{\sqrt{1 - \rho}\,\Phi^{-1}(x) - \Phi^{-1}(p)}{\sqrt\rho}\right)`],
        ['For the expected loss of the entire pool correlation is irrelevant, for the senior tranche it is everything. It was estimated from years in which house prices rose everywhere. Complexity here means that nobody could see how sensitive the result was.', null],
      ]);
    }
    upd();
  }

  function vizBase(root) {
    const f = frame(root, 'Borrowing base', 'How much may a wholesaler borrow? Values in millions.');
    const a = slider(f.ctr, { label: 'Receivables (of which 15% ineligible)', min: 0, max: 60, step: 1, value: 20, format: n0 }, upd);
    const ra = slider(f.ctr, { label: 'Advance rate on receivables', min: 0.5, max: 0.9, step: 0.05, value: 0.85, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Inventory, liquidation value net of costs', min: 0, max: 60, step: 1, value: 12, format: n0 }, upd);
    const rb = slider(f.ctr, { label: 'Advance rate on inventory', min: 0.3, max: 0.9, step: 0.05, value: 0.8, format: p0 }, upd);
    const o = slider(f.ctr, { label: 'Seasonal overadvance on inventory', min: 0, max: 0.2, step: 0.05, value: 0, format: h0 }, upd);
    const d = slider(f.ctr, { label: 'Loan drawn', min: 0, max: 60, step: 1, value: 18, format: n0 }, upd);
    function upd() {
      const x = 0.85 * a.value * ra.value, y = b.value * Math.min(1, rb.value + o.value), B = x + y, av = B - d.value, m = Math.max(B, d.value, a.value + b.value, 1), q = B > 0 ? av / B : -1;
      f.plot.innerHTML = bars([{ label: 'Collateral', off: 0, w: 100 * (a.value + b.value) / m, color: MUTED, text: n1(a.value + b.value) }, { label: 'Base from receivables', off: 0, w: 100 * x / m, color: C1, text: n1(x) }, { label: 'Base from inventory', off: 100 * x / m, w: 100 * y / m, color: C3, text: n1(y) }, { label: 'Drawn', off: 0, w: 100 * d.value / m, color: av < 0 ? C2 : C4, text: n1(d.value) }]);
      f.out.innerHTML = `<span>Borrowing base: <b>${n1(B)}</b></span><span>${av >= 0 ? 'Still available' : 'Must be repaid'}: <b>${n1(Math.abs(av))}</b></span><span>${av < 0 ? '<b>Overdrawn</b>' : q < 0.2 ? 'Below 20%: the covenant springs into effect' : 'Above 20%: no covenant test'}</span>`;
      explain(f.calc, [
        ['Receivables:', T`0.85\cdot ${a.value}\cdot ${P(ra.value, 0)} = ${F(x, 2)}`],
        ['Inventory:', T`${b.value}\cdot ${P(Math.min(1, rb.value + o.value), 0)} = ${F(y, 2)}`],
        ['The base breathes with the business: more sales create receivables and thus credit. It also shrinks automatically when customers stop paying. The seasonal overadvance helps retailers build up stock before the holidays and is repaid after them.', null],
      ]);
    }
    upd();
  }

  function vizCycle(root) {
    const f = frame(root, 'Two ways of lending, one recession', 'Credit available to the same company over eight years.');
    const e = slider(f.ctr, { label: 'Drop of earnings in the recession', min: 0, max: 0.8, step: 0.05, value: 0.45, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Multiple in good years', min: 2, max: 7, step: 0.5, value: 4, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Multiple in the recession', min: 1, max: 6, step: 0.5, value: 2.5, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Drop of asset values in the recession', min: 0, max: 0.6, step: 0.05, value: 0.15, format: p0 }, upd);
    function upd() {
      const s = [0, 0, 0.3, 1, 0.8, 0.4, 0.1, 0], C = s.map(x => 10 * (1 - e.value * x) * (m.value + (c.value - m.value) * x)), A = s.map(x => 40 * (1 - a.value * x)), g = Y => Y.map((y, i) => [i + 1, y]);
      draw(f.plot, { height: 200, x: { domain: [1, 8], label: 'Year', format: n0 }, y: { domain: [0, Math.max(...C, ...A) * 1.1], label: 'Credit available, million', format: n0 }, legend: [{ label: 'earnings times multiple', color: C2 }, { label: 'borrowing base', color: C1 }], series: [{ type: 'line', data: g(C), color: C2, width: 3 }, { type: 'line', data: g(A), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Lowest cash flow credit: <b>${n1(Math.min(...C))}</b></span><span>Lowest asset-based credit: <b>${n1(Math.min(...A))}</b></span>`;
      explain(f.calc, [
        ['Cash flow lender at the trough:', T`10\cdot(1 - ${F(e.value, 2)})\cdot ${F(c.value, 1)} = ${F(C[3], 1)}`],
        ['Asset-based lender at the trough:', T`40\cdot(1 - ${F(a.value, 2)}) = ${F(A[3], 1)}`],
        ['In a recession two things fall at once for the cash flow lender: earnings and the multiple. Asset values fluctuate less, so asset-based credit is more reliable, particularly for companies with much working capital and weak earnings.', null],
      ]);
    }
    upd();
  }

  function vizFccr(root) {
    const f = frame(root, 'Fixed charge coverage', 'Does the company earn its fixed obligations?');
    const e = slider(f.ctr, { label: 'EBIT (million)', min: -4, max: 30, step: 0.5, value: 9, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Fixed charges: rent, leases, insurance (million)', min: 0, max: 20, step: 0.5, value: 6, format: n1 }, upd);
    const i = slider(f.ctr, { label: 'Interest (million)', min: 0.5, max: 15, step: 0.5, value: 3, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Unused share of the facility', min: 0, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const r = (e.value + c.value) / (c.value + i.value), t = a.value < 0.2;
      f.plot.innerHTML = bars([{ label: 'Available for charges', off: 0, w: Math.max(0, 100 * (e.value + c.value) / 50), color: C1, text: n1(e.value + c.value) }, { label: 'Charges and interest', off: 0, w: 100 * (c.value + i.value) / 50, color: C2, text: n1(c.value + i.value) }]);
      f.out.innerHTML = `<span>Coverage: <b>${n2(r)}</b></span><span>Covenant test (at least 1.1): <b>${t ? (r >= 1.1 ? 'active, passed' : 'active, FAILED') : 'dormant, since more than 20% is unused'}</b></span>`;
      explain(f.calc, [
        ['Ratio:', T`\frac{\text{EBIT} + \text{fixed charges}}{\text{fixed charges} + \text{interest}} = \frac{${pr(e.value, 1)} + ${F(c.value, 1)}}{${F(c.value, 1)} + ${F(i.value, 1)}} = ${F(r, 2)}`],
        ['Fixed charges have already been deducted in EBIT; therefore they are added back in the numerator. A “springing” covenant is only tested when little of the facility is unused, that is precisely when things become critical.', null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'The lender takes the warehouse', 'What remains for the lender after a default, depending on time.');
    const L = slider(f.ctr, { label: 'Loan (million)', min: 5, max: 30, step: 1, value: 14, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Appraised value of the goods (million)', min: 5, max: 40, step: 1, value: 18, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Loss of value per month', min: 0, max: 0.2, step: 0.01, value: 0.06, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost: storage, lawyers, interest (million per month)', min: 0, max: 1, step: 0.05, value: 0.25, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'Months until sale', min: 0, max: 18, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const R = m => Math.max(0, v.value * (1 - d.value) ** m - c.value * m), X = linspace(0, 18, 60), be = X.find(m => R(m) < L.value), z = R(t.value);
      draw(f.plot, { height: 190, x: { domain: [0, 18], label: 'Months until sale', format: n0 }, y: { domain: [0, Math.max(v.value, L.value) * 1.08], label: 'Million', format: n0 }, legend: [{ label: 'net proceeds', color: C1 }, { label: 'loan', color: C2 }], series: [{ type: 'line', data: X.map(m => [m, R(m)]), color: C1, width: 3 }, { type: 'hline', value: L.value, color: C2 }, { type: 'points', data: [[t.value, z]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Net proceeds: <b>${n1(z)}</b></span><span>Lender’s loss: <b>${p0(Math.max(0, 1 - z / L.value))}</b></span><span>Covered until about month <b>${be === undefined ? 'more than 18' : n1(Math.max(0, be - 0.3))}</b></span>`;
      explain(f.calc, [
        ['Proceeds:', T`${v.value}\cdot(1 - ${F(d.value, 2)})^{${t.value}} - ${F(c.value, 2)}\cdot ${t.value} = ${F(z, 1)}`],
        ['A buffer of 20% to 30% is not generous but necessary: it buys time. Toys after Christmas, fashion after the season, or an incorrectly registered lien may use it up in a few weeks.', null],
      ]);
    }
    upd();
  }

  function vizAbs(root) {
    const f = frame(root, 'Waterfall of a car loan securitisation', 'Pool 100, tranches A 75, B 15, C 10. First-loss protection from excess spread, then C, then B.');
    const u = slider(f.ctr, { label: 'Yearly default rate', min: 0, max: 0.25, step: 0.005, value: 0.05, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Loss in the event of default', min: 0.2, max: 0.8, step: 0.05, value: 0.55, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Yearly prepayments (CPR)', min: 0, max: 0.4, step: 0.02, value: 0.14, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Interest on the loans', min: 0.04, max: 0.2, step: 0.005, value: 0.09, format: p1 }, upd);
    function upd() {
      let P0 = 100, A = 75, B = 15, C = 10, cumL = 0, cumX = 0, wal = 0; const N = 60, r = x.value / 12, d = 1 - (1 - u.value) ** (1 / 12), q = 1 - (1 - s.value) ** (1 / 12), a = [[0, A]], b = [[0, B]], c = [[0, C]], ls = [0, 0, 0];
      for (let t = 1; t <= N; t++) {
        const D = P0 * d, live = P0 - D, pay = r > 0 ? live * r / (1 - (1 + r) ** -(N - t + 1)) : live / (N - t + 1), sch = Math.min(live, pay - live * r), pre = (live - sch) * q, L = D * g.value, rec = D - L, int = live * r, cost = (A * 0.03 + B * 0.045 + C * 0.07 + P0 * 0.01) / 12; let ex = Math.max(0, int - cost); const cov = Math.min(ex, L); cumX += cov; cumL += L; let nl = L - cov, pr2 = sch + pre + rec + cov;
        let y = Math.min(C, nl); C -= y; ls[2] += y; nl -= y; y = Math.min(B, nl); B -= y; ls[1] += y; nl -= y; y = Math.min(A, nl); A -= y; ls[0] += y;
        y = Math.min(A, pr2); A -= y; wal += y * t / 12; pr2 -= y; y = Math.min(B, pr2); B -= y; pr2 -= y; y = Math.min(C, pr2); C -= y; P0 = live - sch - pre; a.push([t, A]); b.push([t, B]); c.push([t, C]);
      }
      draw(f.plot, { height: 210, x: { domain: [0, 60], label: 'Month', format: n0 }, y: { domain: [0, 80], label: 'Outstanding', format: n0 }, legend: [{ label: 'A', color: C1 }, { label: 'B', color: C4 }, { label: 'C', color: C2 }], series: [{ type: 'line', data: a, color: C1, width: 3 }, { type: 'line', data: b, color: C4, width: 3 }, { type: 'line', data: c, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Losses of the pool: <b>${n1(cumL)}</b>, of which covered by excess spread <b>${n1(cumX)}</b></span><span>Loss of tranche C: <b>${p0(ls[2] / 10)}</b>, B: <b>${p0(ls[1] / 15)}</b>, A: <b>${p0(ls[0] / 75)}</b></span><span>Average life of A: <b>${n1(wal / Math.max(1e-9, 75 - ls[0]))}</b> years</span>`;
      explain(f.calc, [
        ['Excess spread in the first year:', T`${P(x.value, 1)} - \text{interest on tranches} - \text{servicing } 1\% \approx ${P(Math.max(0, x.value - (0.75 * 0.03 + 0.15 * 0.045 + 0.1 * 0.07) - 0.01), 1)}`],
        ['Principal goes first to A until it is repaid, then to B, then to C (sequential). Hence A is short and safe, C long and risky.', null],
        ['Prepayments shorten the lives and reduce excess spread at the same time. For cars they depend less on interest rates than for houses: the loan is small and the car loses value quickly; sales, trade-ins and total losses dominate.', null],
      ]);
    }
    upd();
  }

  function vizCard(root) {
    const f = frame(root, 'Credit cards: a revolving pool', 'Cards are repaid within months, the security runs for years. How does this fit together?');
    const l = slider(f.ctr, { label: 'Revolving (lockout) period in months', min: 12, max: 96, step: 6, value: 48, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Share of balances repaid per month', min: 0.05, max: 0.35, step: 0.01, value: 0.18, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'Yield of the cards a year', min: 0.1, max: 0.25, step: 0.005, value: 0.18, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Charge-offs a year', min: 0.01, max: 0.2, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const ex = y.value - c.value - 0.05 - 0.02, early = ex < 0, st = early ? 12 : l.value, W = [[0, 100]]; let b = 100; for (let t = 1; t <= 120; t++) { if (t > st) b *= 1 - m.value; W.push([t, b]); }
      const end = W.find(w => w[1] < 1);
      draw(f.plot, { height: 190, x: { domain: [0, 120], label: 'Month', format: n0 }, y: { domain: [0, 110], label: 'Principal of the investors', format: n0 }, series: [{ type: 'line', data: W, color: early ? C2 : C1, width: 3 }, { type: 'vline', value: st, color: MUTED }] });
      f.out.innerHTML = `<span>Excess spread: <b>${h1(ex)}</b></span><span>${early ? '<b>Early amortisation</b> after month 12' : 'Repayment begins after month ' + st}</span><span>99% repaid in month <b>${end ? end[0] : '&gt; 120'}</b></span>`;
      explain(f.calc, [
        ['Excess spread:', T`${P(y.value, 1)} - ${P(c.value, 1)} - 5\%\ \text{(investors)} - 2\%\ \text{(servicing)} = ${P(ex, 1)}`],
        ['During the revolving period repayments by card holders buy new receivables, investors receive only interest. Afterwards principal is passed on. If the excess spread turns negative, repayment starts at once: protection for investors, but a loss of financing for the bank at the worst moment.', null],
      ]);
    }
    upd();
  }

  const vizEnh = root => caseLab(root, 'Internal or external protection?', 'Credit enhancement in card and car securitisations.', [
    ['A bank guarantees losses up to 5% by letter of credit.', 1, '', 'Depends on the creditworthiness of the third party.'],
    ['Class B bears losses before class A.', 0, '', 'Subordination.'],
    ['The pool contains receivables of 108 for securities of 100.', 0, '', 'Overcollateralisation.'],
    ['If excess spread falls below a threshold, it is saved in an account.', 0, '', 'Spread account.'],
    ['An account funded at issue covers shortfalls once excess spread turns negative.', 1, '', 'Cash collateral account, listed among the external forms.'],
    ['An investor privately acquires a subordinated interest in the trust.', 1, '', 'Collateral invested amount.'],
  ], ['Internal', 'External']);

  KT.chapter({
    id: 'caia2vc/structured', level: 'C2',
    kicker: 'CAIA Level II · Volatility and Complexity · Chapter 38',
    title: 'Complexity and Structured Products',
    lead: 'Financial engineering can turn a pile of car loans into a safe bond. It can also wrap a simple loss so skilfully that nobody notices until it is too late. This chapter asks when complexity serves the investor and when it serves the seller, and then takes apart two products: loans against goods and claims, and securities made of them.',
    tex: T`\text{return} = r_f + \text{risk} + \htmlClass{c-beta}{\text{illiquidity}} + \htmlClass{c-prem}{\text{complexity}\,?}`,
    legend: [['c-beta', 'well documented'], ['c-prem', 'disputed']],
    story: [
      ['cx-unc', '<rect x="14" y="12" width="36" height="42" rx="6" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="26" cy="42" r="5" fill="currentColor"/><circle cx="38" cy="42" r="5" fill="var(--hero-accent)"/><rect x="70" y="12" width="36" height="42" rx="6" fill="currentColor" opacity=".7"/><path d="M82 26 C82 18 96 18 94 28 C93 33 88 32 88 38" stroke="var(--hero-accent)" stroke-width="4" fill="none"/><circle cx="88" cy="46" r="3" fill="var(--hero-accent)"/>', 'Uncertainty', 'Known and unknown odds'],
      ['cx-prem', '<path d="M14 32 C24 10 40 54 52 32 S80 10 90 32 S104 44 108 32" fill="none" stroke="currentColor" stroke-width="4"/><path d="M14 50 H108" stroke="var(--hero-accent)" stroke-width="4"/>', 'Complexity premium', 'For whom does it pay?'],
      ['cx-case', '<path d="M10 18 H44 L56 50 L70 28 H110" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="56" cy="50" r="6" fill="var(--hero-accent)"/>', 'CMO and RMBS cases', 'Three lessons'],
      ['cx-abl', '<path d="M16 54 V26 L60 8 L104 26 V54 Z" fill="none" stroke="currentColor" stroke-width="4"/><rect x="34" y="34" width="16" height="16" fill="var(--hero-accent)"/><rect x="52" y="34" width="16" height="16" fill="currentColor" opacity=".7"/><rect x="70" y="34" width="16" height="16" fill="currentColor" opacity=".4"/>', 'Asset-based lending and ABS', 'Collateral instead of trust'],
    ],
    secs: [
      ['cx-theory', '0. Theory', 'Complicated for whose benefit?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Risk</b><p>The outcome is unknown, the probabilities are known or can be estimated.</p></div>
<div><b>Ambiguity</b><p>The probabilities themselves are unknown, also called Knightian uncertainty.</p></div>
<div><b>Opacity</b><p>The product does not let its properties be recognised. The opposite of transparency.</p></div>
<div><b>Complexity</b><p>So many interacting parts that estimating values and probabilities becomes difficult.</p></div>
<div><b>Completing the market</b><p>Creating payment patterns that were not available before.</p></div>
<div><b>Collateral</b><p>Asset the lender may realise if the borrower does not pay.</p></div>
<div><b>Special purpose vehicle (SPV)</b><p>Company whose sole purpose is to hold assets and issue securities on them.</p></div>
<div><b>Tranche</b><p>Slice of a securitisation with its own rank.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1921 the economist Frank Knight distinguished <b>risk</b>, which can be calculated and insured, from <b>uncertainty</b>, which cannot. Forty years later Daniel Ellsberg showed with coloured balls in urns that people avoid unknown probabilities, even at a cost to themselves. For a long time finance ignored the distinction, because its models need probabilities. The crisis of 2008 brought it back: overnight investors discovered that they were holding papers whose value they had never been able to calculate. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: complexity has two faces</h3>
<table class="t"><thead><tr><th>In the investor’s interest</th><th>Against the investor’s interest</th></tr></thead><tbody>
<tr><td>divides risks so that each goes to whoever can best bear it</td><td>conceals fees and margins</td></tr>
<tr><td>offers payments that did not exist before (completes the market)</td><td>makes comparison with simple products difficult</td></tr>
<tr><td>lowers the cost of financing for households and firms</td><td>passes familiar tests and fails in unfamiliar cases</td></tr>
</tbody></table>
<p>The economist Yuki Sato describes the unfriendly side as an equilibrium: managers prefer opaque investments since they are allowed to charge more for them; financial engineers supply them; and transparent products lose, although they would be better for investors. A sober reader therefore asks of every product: <b>What does the complexity do that a simple combination could not?</b></p>
<viz vizRisk>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Investors dislike ambiguity.</b> Only then must uncertain assets offer more. Surveys of professional managers support this: they associate risk with the possibility of loss and with not knowing rather than with volatility.</p>
<p><b>2. Analysis can turn uncertainty into risk.</b> If so, the premium is a wage for work. If something is unknowable in principle, no amount of analysis helps, and one can only limit the size.</p>
<p><b>3. Seller and buyer do not have the same information.</b> The constructor knows the weak points of the product. Anyone who does not find the disadvantage should assume that they have not found it, not that there is none.</p>
<p><b>4. Collateral has a value even without the borrower.</b> The entire logic of asset-based lending is based on this. Unfinished goods that only this borrower could complete are worth little.</p>
</div>`],
      ['cx-unc', '1. Uncertainty', 'What does not knowing cost?', T`
<h3>Two bags of balls</h3>
<p>A bag contains 50 red and 50 black balls: the outcome is uncertain, the odds are known. From the second bag one draws as well, but nobody says how many of each colour it contains. Most people pay less for the second bet, whichever colour they may choose. This is <b>aversion to ambiguity</b>.</p>
<viz vizAmb>
<h3>Consequences for investments</h3>
<ul>
<li>A discount for not knowing is not irrational: whoever knows less is more easily exploited (<a href="#/caia2dd/manager">adverse selection</a>).</li>
<li>In crises ambiguity rises abruptly. What had been regarded as risk turns out to be uncertainty; buyers disappear, although the price seems low.</li>
<li>Measures such as volatility or value at risk do not capture ambiguity, since they assume a known distribution.</li>
</ul>
<h3>Where does opacity come from?</h3>
<table class="t"><thead><tr><th>Source</th><th>Example</th><th>Judgement</th></tr></thead><tbody>
<tr><td>nature of the matter</td><td>catastrophe risks, new technologies</td><td>unavoidable</td></tr>
<tr><td>by-product of a useful structure</td><td>tranches with precise maturities</td><td>acceptable, if explained</td></tr>
<tr><td>protection of an advantage</td><td>trading model</td><td>acceptable, if the structure is disclosed</td></tr>
<tr><td>concealing costs, risks or lack of skill</td><td>“structured” certificate with hidden margin</td><td>keep away</td></tr>
</tbody></table>`],
      ['cx-prem', '2. Complexity premium', 'Is complexity rewarded?', T`
<h3>Complexity and active management belong together</h3>
<p>If everything were simple, analysis would bring nothing. If everyone invested passively, prices would no longer contain new information, and analysis would pay again. Between the two lies an <b>efficiently inefficient</b> market: just enough reward for research that someone does it. Complicated corners of the market are where this reward tends to be found.</p>
<h3>Three hypotheses on the premium</h3>
<table class="t"><thead><tr><th>Hypothesis</th><th>Sign of the premium</th><th>Reasoning</th></tr></thead><tbody>
<tr><td><b>Compensation</b></td><td>positive</td><td>buyers demand a reward for analysis and for losses in “complexity crashes”</td></tr>
<tr><td><b>Usefulness</b></td><td>zero or negative</td><td>the product fulfils a purpose otherwise unattainable, so buyers pay extra</td></tr>
<tr><td><b>Error</b></td><td>negative</td><td>buyers overestimate returns and overlook risks; the seller profits</td></tr>
</tbody></table>
<p>Data cannot decide the question clearly: there have been few crises, and complex products are usually illiquid and exposed to credit risk at the same time. What looks like a premium for complexity may be one for illiquidity.</p>
<h3>Factor or characteristic?</h3>
<p>Andrew Ang names four criteria for an economy-wide factor: academic justification; a premium in the past that can be expected to persist; a history in bad times; and practical implementation. Complexity meets the last two rather than the first two. It is therefore safer to call it a <b>characteristic</b>, like the probability of default: important for value, but not a factor in its own right.</p>
<p>For the individual investor the question is a different one anyway: <b>Do I understand this product better than the average buyer?</b> If so, the premium may be yours. If not, you are paying it.</p>`],
      ['cx-case', '3. CMO and RMBS cases', 'Three lessons from the bond market', T`
<h3>Case 1: stripped government bonds in the 1980s</h3>
<p>From a bond with 20 coupons and one repayment 21 <b>zero-coupon bonds</b> were made. For investors this was a genuine advance: whoever needed a certain amount in 2001 could buy exactly that. But a price of 18 for a face value of 100 was unfamiliar. Salespeople quoted their margin in percent of <b>face value</b>.</p>
<viz vizStrip>
<h3>Case 2: mortgage tranches in 1994</h3>
<p>The first <b>collateralised mortgage obligations</b> (CMOs) distributed repayments in sequence: easy to understand and useful. Later ones contained classes with guaranteed schedules, whose stability was paid for by <b>support tranches</b>. When American interest rates rose sharply in 1994, these were extended from a few months to decades.</p>
<viz vizExt>
<p>Portfolio managers who knew the simple earlier products believed they understood the new ones as well. The papers had been built so that they passed the usual interest rate tests. The structure is discussed in <a href="#/cfa1fi/mbs">Mortgage-Backed Securities</a>.</p>
<h3>Case 3: housing loans in 2007 and 2008</h3>
<p>This time it was not about interest rates but about <b>defaults</b>. Tranches with the highest rating were supposed to be practically safe. Investors relied on the rating agencies; these relied on models; the models relied on data from good years.</p>
<viz vizCor>
<h3>Five lessons</h3>
<ol>
<li>All three innovations brought and still bring great benefits, even for home owners.</li>
<li>Complexity is often the necessary price of a tailor-made solution.</li>
<li>It often causes opacity, sometimes intentionally.</li>
<li>Opacity can damage individuals and entire economies.</li>
<li>Complexity for its own sake follows from conflicts of interest: between manager and client, between issuer and buyer. The remedy lies with the investors: demand simpler products.</li>
</ol>`],
      ['cx-abl', '4. Asset-based lending and ABS', 'Collateral instead of trust', T`
<h3>Asset-based lending (ABL)</h3>
<deal abl>
<p>Typical borrowers are small and medium-sized firms with much <b>working capital</b>: retailers, wholesalers, manufacturers, needing 10 to 50 million. Their creditworthiness is usually below investment grade. The lender does not look at a rating but at what lies in the warehouse and who owes the borrower money. Besides banks, credit funds are active here, a part of the so-called shadow banking system.</p>
<table class="t"><thead><tr><th></th><th>Cash flow lending</th><th>Asset-based lending</th></tr></thead><tbody>
<tr><td>Basis</td><td>expected earnings (EBITDA times multiple)</td><td>realisable value of the collateral</td></tr>
<tr><td>Security</td><td>often none or general</td><td>specific, supervised daily to monthly</td></tr>
<tr><td>Main covenant</td><td>leverage</td><td>fixed charge coverage, often only “springing”</td></tr>
<tr><td>Negative covenants</td><td>many</td><td>fewer, more freedom</td></tr>
<tr><td>In a recession</td><td>shrinks twice</td><td>relatively stable</td></tr>
</tbody></table>
<viz vizCycle>
<h3>Borrowing base and advance rate</h3>
<viz vizBase>
<div class="fgrid"><div class="fcard"><span class="flabel">Borrowing base</span>$$B = \sum_i a_i\,V_i$$</div><div class="fcard"><span class="flabel">Fixed charge coverage</span>$$\frac{\text{EBIT} + \text{fixed charges}}{\text{fixed charges} + \text{interest}}$$</div></div>
<table class="t"><thead><tr><th>Collateral</th><th>Usual advance rate</th><th>What matters</th></tr></thead><tbody>
<tr><td><b>Receivables</b></td><td>70% to 85%</td><td>many customers, short terms, few returns; overdue ones do not count</td></tr>
<tr><td><b>Inventory</b></td><td>80% to 90% of the <b>liquidation value</b></td><td>raw materials better than fashion; appraiser required</td></tr>
<tr><td><b>Equipment, property</b></td><td>lower, by saleability</td><td>usually for the term loan</td></tr>
<tr><td><b>Brands, patents</b></td><td>case by case</td><td>special appraisal</td></tr>
</tbody></table>
<p>The facility usually consists of a <b>revolver</b>, which may be drawn and repaid at will, and a smaller <b>term loan</b> with a term of 3 to 5 years. An <b>overadvance</b> goes beyond the regular rate: seasonal before the holidays, or traditional for an acquisition, then repaid from surplus cash flow (cash sweep). A <b>lockbox</b> account ensures that customers’ payments reach the lender directly.</p>
<viz vizFccr>
<h3>Five risks of the lender</h3>
<table class="t"><thead><tr><th>Risk</th><th>Remedy</th></tr></thead><tbody>
<tr><td><b>Valuation</b>: collateral changes every day</td><td>frequent reports, inspections, external appraisers</td></tr>
<tr><td><b>Process and people</b></td><td>own systems, trained team, early warning signs such as longer collection periods</td></tr>
<tr><td><b>Hedging</b>: hardly possible, since borrowers are small and special</td><td>spreading; a hedge with bonds of large firms leaves basis risk</td></tr>
<tr><td><b>Law</b>: lien not validly created (<b>attachment</b>) or not effective against third parties (<b>perfection</b>)</td><td>specialised lawyers, registers in each country</td></tr>
<tr><td><b>Exit</b>: seizure takes time and value falls</td><td>buffer, choice of saleable goods</td></tr>
</tbody></table>
<viz vizLiq>
<h3>Asset-backed securities (ABS)</h3>
<deal abs>
<p>An originator sells loans to an <b>SPV</b>, which finances them by issuing tranches. As the assets no longer belong to the originator, its bankruptcy does not affect investors. Basics are in <a href="#/cfa1fi/abs">Asset-Backed Securities</a> and <a href="#/caia1sp/structuring">structuring</a>.</p>
<h3>Car loans</h3>
<viz vizAbs>
<p>Loans are divided into prime, near-prime and subprime by the borrower’s creditworthiness. There is no government guarantee, but usually the borrower is <b>personally</b> liable (recourse), so wages can be seized as well. The quality of the <b>servicer</b>, who collects payments for 0.5% to 2% a year, influences the rating. Prepayments are measured by the <b>CPR</b>.</p>
<h3>Credit cards</h3>
<viz vizCard>
<p>Since card balances have no fixed repayment schedule and are short-lived, one uses a <b>master trust</b>: a permanent, constantly renewed pool from which several series of securities are issued. The bank may add receivables and change terms, so quality can change over time, and rating agencies watch continuously.</p>
<viz vizEnh>
<table class="t"><thead><tr><th>External</th><th>Internal</th></tr></thead><tbody>
<tr><td>cash collateral account</td><td>subordination of junior classes</td></tr>
<tr><td>letter of credit from a third party</td><td>spread account</td></tr>
<tr><td>collateral invested amount (CIA)</td><td>excess finance charges (excess spread)</td></tr>
<tr><td></td><td>overcollateralisation</td></tr>
</tbody></table>`],
      ['cx-prac', 'In practice', 'How an asset-based loan is made', T`
<ol class="steps">
<li><b>Initial talk</b><span class="who">lender, chief financial officer</span><p>What is the money for? Are bookkeeping and IT reliable? Without daily figures there is no asset-based loan.</p></li>
<li><b>Field examination</b><span class="who">external examiners, 2 to 4 weeks</span><p>Samples from receivables and warehouse: do the goods exist, do customers confirm their debt?</p></li>
<li><b>Appraisal</b><span class="who">liquidation specialist</span><p>What would remain after costs in an orderly sale within 90 days?</p></li>
<li><b>Determine the base</b><span class="who">lender</span><p>Exclude overdue receivables, claims on related firms, slow-moving goods. Set advance rates and reserves.</p></li>
<li><b>Contract and lien</b><span class="who">lawyers</span><p>Attachment and perfection in every country concerned; lockbox account; springing covenant.</p></li>
<li><b>Payment and daily work</b><span class="who">monitoring team</span><p>Weekly or monthly borrowing base certificate, yearly field examination, twice as often in difficulties.</p></li>
<li><b>Early warning</b><span class="who">portfolio manager</span><p>Collection period rises from 41 to 55 days, stocks grow faster than sales, unused credit shrinks: speak to the borrower now.</p></li>
<li><b>Exit</b><span class="who">everyone</span><p>Repayment from a new loan, or in an emergency an orderly liquidation, before the season ends.</p></li>
</ol>`],
    ],
    deals: {
      abl: { w: 740, h: 270, aria: 'Asset-based loan with lockbox', nodes: { L: { x: 110, y: 65, label: 'Lender', sub: 'bank or fund', kind: 'me', w: 140 }, B: { x: 620, y: 65, label: 'Company', sub: 'goods, receivables', kind: 'mkt', w: 160 }, C: { x: 620, y: 205, label: 'Its customers', kind: 'mkt', w: 140 }, X: { x: 110, y: 205, label: 'Lockbox account', kind: 'bank', w: 150 } }, edges: [{ from: 'L', to: 'B', label: 'credit up to the borrowing base', color: 'c1', lane: 1 }, { from: 'B', to: 'L', label: 'lien, reports', color: 'c4', lane: 1 }, { from: 'B', to: 'C', label: 'goods', color: 'muted' }, { from: 'C', to: 'X', label: 'pay their invoices', color: 'c2' }, { from: 'X', to: 'L', label: 'repayment', color: 'c2' }], caption: 'The customers’ money does not pass through the company’s hands. This makes the lender faster than all other creditors.' },
      abs: { w: 740, h: 270, aria: 'Securitisation', nodes: { D: { x: 90, y: 65, label: 'Borrowers', sub: 'cars, cards', kind: 'mkt', w: 130 }, O: { x: 90, y: 205, label: 'Originator', sub: 'bank, car maker', kind: 'bank', w: 140 }, S: { x: 370, y: 135, label: 'SPV', sub: 'owns the loans', kind: 'bank', w: 130 }, I: { x: 640, y: 135, label: 'Investors', sub: 'A, B, C', kind: 'me', w: 130 } }, edges: [{ from: 'O', to: 'S', label: 'sells loans', color: 'c1' }, { from: 'D', to: 'S', label: 'interest, principal', color: 'c2' }, { from: 'I', to: 'S', label: 'price', color: 'c1', lane: 1 }, { from: 'S', to: 'I', label: 'payments by rank', color: 'c2', lane: 1 }], caption: 'The originator passes on the proceeds of the issue. It often continues to service the loans for a fee.' },
    },
    viz: { vizRisk, vizAmb, vizStrip, vizExt, vizCor, vizCycle, vizBase, vizFccr, vizLiq, vizAbs, vizCard, vizEnh },
    qa: [
      ['Distinguish risk, Knightian uncertainty and opacity.', 'With risk the possible outcomes and their probabilities are known or can be estimated on a reasonable basis. With Knightian uncertainty, or ambiguity, the investor cannot form reasonable estimates of outcomes or probabilities. Opacity is a property of the investment: it lacks clarity about its characteristics, so that a calculable risk may appear to the investor as uncertainty. Good analysis can reduce opacity, but not every uncertainty.', ['known odds', 'unknown odds', 'lack of clarity']],
      ['Present the arguments for a positive and for a negative complexity risk premium.', 'Positive: investors demand compensation for the cost of analysis and for heavy losses in crises, when complex products cannot be valued. Negative: the product completes the market and is useful enough to accept lower returns, or investors overestimate the product because sellers conceal costs and risks. Empirically the question is open, since crises are rare and complexity coincides with illiquidity and credit risk.', ['compensation', 'usefulness or error', 'hard to measure']],
      ['What do the cases of Treasury strips, CMOs and RMBS have in common?', 'All were useful innovations that completed the market, and in all the complexity concealed something: with strips the dealer’s margin, with CMOs the extension risk of support tranches, with RMBS the credit risk and its dependence on correlation. In each case sellers had an incentive for opacity, and buyers relied on familiar rules or on third parties.', ['useful', 'concealed margin, extension, default', 'conflicts of interest']],
      ['Compare asset-based with cash flow-based lending with regard to basis, covenants and behaviour in a recession.', 'Cash flow lending is based on EBITDA times a multiple, with a leverage covenant and negative covenants; in a recession both earnings and multiples fall. Asset-based lending is based on the liquidation value of specific collateral reduced by advance rates, with a fixed charge covenant that often applies only when little credit is unused. Its availability is more stable, but it requires constant monitoring.', ['basis', 'covenants', 'stability, effort']],
      ['Why do credit card securitisations have a revolving period, and what is early amortisation?', 'Card balances are repaid within months, whereas investors want terms of several years. During the revolving or lockout period repayments are used to buy new receivables, and investors receive only interest. If the excess spread turns negative or other triggers occur, early amortisation starts: principal goes to investors at once, which protects them from deterioration.', ['mismatch of terms', 'only interest', 'trigger']],
    ],
    probs: [
      ['Zero-coupon bond (4 points)', 'A 25-year strip is quoted at 17.00 bid and 18.40 offer. Spread in % of face value and in % of the offer price? Yield if bought and held? Return if it is sold after one year at a bid price of 19.20?', [
        ['Spread', T`$$1.40\%\ \text{of face value};\quad 1.40/18.40 = 7.6\%$$`],
        ['Yield to maturity', T`$$(100/18.40)^{1/25} - 1 = 7.0\%$$`],
        ['Return for one year', T`$$19.20/18.40 - 1 = 4.3\%$$`],
        ['Interpretation', 'Although yields fell, the customer earned far less than the promised yield.']]],
      ['Borrowing base (5 points)', 'Receivables 18 million, of which 3 million overdue (ineligible), advance rate 85%. Inventory with a liquidation value of 10 million at 85%. Equipment 6 million at 60%. 17 million drawn. Base, availability? A covenant is tested if less than 20% of the base is unused. What happens if a further 5 million of receivables become overdue?', [
        ['Base', T`$$15\cdot 0.85 + 10\cdot 0.85 + 6\cdot 0.60 = 24.85$$`],
        ['Available', T`$$24.85 - 17 = 7.85 = 31.6\%$$`],
        ['Afterwards', T`$$24.85 - 4.25 = 20.60;\quad 3.60/20.60 = 17.5\%$$`],
        ['Result', 'The covenant springs into effect although not a single euro more was borrowed.']]],
      ['Fixed charge coverage (3 points)', 'EBIT 9, fixed charges 6, interest 3 million. Ratio? And after a drop in EBIT to 2 million?', [
        ['Now', T`$$\frac{9 + 6}{6 + 3} = 1.67$$`],
        ['Afterwards', T`$$\frac{2 + 6}{6 + 3} = 0.89$$`],
        ['Interpretation', 'Below 1 the company does not earn its fixed obligations.']]],
      ['Tranches (4 points)', 'Pool of 100, tranches A 75, B 15, C 10. Excess spread covers a total of 5. Loss of each tranche with pool losses of 14 and of 28?', [
        ['Losses of 14', T`$$14 - 5 = 9:\ C\ \text{loses } 9\ (90\%),\ A, B\ \text{nothing}$$`],
        ['Losses of 28', T`$$28 - 5 = 23:\ C\ 10\ (100\%),\ B\ 13\ (87\%)$$`],
        ['Interpretation', 'Doubling losses turns B from untouched to almost worthless.']]],
      ['Ambiguity (4 points)', 'A bet pays 100. Known probability of 50%, discount for risk 10%: price? In the other case only a range from 30% to 70% is known; the investor weights the worst case with 60%. Price? Expected return of both if the truth is 50%?', [
        ['Known', T`$$50\cdot 0.9 = 45.0$$`],
        ['Decision weight', T`$$0.6\cdot 0.30 + 0.4\cdot 0.70 = 0.46$$`],
        ['Ambiguous', T`$$46\cdot 0.9 = 41.4$$`],
        ['Expected returns', T`$$50/45 - 1 = 11.1\%;\quad 50/41.4 - 1 = 20.8\%$$`],
        ['Interpretation', 'Almost 10 points of premium for not knowing.']]],
    ],
    vignette: '<p><b>Case.</b> The credit fund <b>Harrow Lane</b> lends to Brightwick Toys, a wholesaler. In September: receivables 24 million, of which 4 million overdue; inventory with a liquidation value of 20 million; advance rates 80% and 75%, with a seasonal overadvance of 10 points on inventory until December. 28 million are drawn. A fixed charge covenant (at least 1.1) is tested once less than 20% of the borrowing base is unused. Expected for the year: EBIT 5, fixed charges 7, interest 3 million.</p><p>At the same time a broker offers the fund a “triple-structured support note” made of mortgage securities: guaranteed by a government agency, expected life of 11 months, yield 2 points above government bonds. The brochure shows a price loss of only 0.8% if rates rise by 0.5 points. Analyst Zofia Kellermann asks about a rise of 2 points. Answer: “That is outside the model.”</p>',
    mcq: [
      ['The borrowing base in September, with the overadvance:', ['33.0 million', '31.0 million', '36.2 million', '44.0 million'], 0, '20 · 0.80 + 20 · 0.85.'],
      ['Is the covenant being tested?', ['Yes: only 15% of the base is unused', 'No: more than 20% is unused', 'Yes: the loan is overdrawn', 'No: it applies only in December'], 0, '(33 − 28) / 33 = 15.2%.'],
      ['The fixed charge coverage ratio is:', ['1.20', '0.50', '1.50', '1.67'], 0, '(5 + 7) / (7 + 3).'],
      ['After the end of the overadvance, with everything else unchanged, there would be available:', ['3.0 million', '5.0 million', '0', '1.0 million'], 0, '16 + 15 = 31 − 28.'],
      ['The most important danger for the collateral in January is:', ['toys lose much of their value after the season', 'rising interest rates', 'prepayments', 'overcollateralisation'], 0, 'What is a Christmas present in December is a discount item in January. The seasonal overadvance expires just then.'],
      ['To make sure customers’ payments reach Harrow Lane directly, it uses:', ['a lockbox', 'a master trust', 'a letter of credit', 'a side pocket'], 0, 'Customers pay into an account controlled by the lender, and the money first reduces the loan.'],
      ['The lien has effect against other creditors only after:', ['perfection', 'attachment alone', 'amortisation', 'the field examination'], 0, 'Only entry in the public register shows others that the assets are pledged. Attachment only has effect between lender and borrower.'],
      ['The main hidden risk of the support note is:', ['extension when interest rates rise', 'default of the home owners', 'currency risk', 'early amortisation'], 0, 'When interest rates rise, homeowners no longer repay early. Eleven months may turn into many years, with a correspondingly larger loss in price.'],
      ['The answer “outside the model” is an example of:', ['opacity, turning risk into ambiguity for the buyer', 'complete transparency', 'overcollateralisation', 'an efficient market'], 0, 'The seller knows that something is missing and does not say what. The buyer can thus no longer estimate the risk.'],
      ['The historical precedent closest to the note:', ['the CMO crisis of 1994', 'the sale of Treasury strips', 'car loan securities', 'the crash of 1987'], 0, 'At that time, too, mortgage securities with a guarantee and supposedly short life were sold, until rates rose and the average life lengthened.'],
      ['Which consideration speaks for a positive complexity premium?', ['buyers demand compensation for analysis and crisis losses', 'the product completes the market', 'buyers overlook risks', 'sellers hide margins'], 0, 'Few can examine such products, and in a crisis hardly anybody buys them. The other three explain why buyers are paid less rather than more.'],
      ['Kellermann’s best recommendation:', ['decline as long as large rate moves cannot be examined', 'buy because of the guarantee', 'buy because the test shows only 0.8%', 'buy half without questions'], 0, 'The guarantee covers default, not changes in interest rates. Whoever does not get an answer to the most important question should not buy.'],
    ],
    sum: {
      formulas: [['borrowing base', T`$\sum a_i V_i$`, 'only eligible collateral'], ['fixed charge coverage', T`$\dfrac{\text{EBIT}+FC}{FC+I}$`, 'add fixed charges back'], ['excess spread', 'yield − losses − coupon − servicing', 'negative: early amortisation'], ['zero-coupon price', T`$100/(1+y)^n$`, 'spread relative to the price'], ['loss of a tranche', T`$\min(\max(L - A, 0), D - A)$`, 'attachment A, detachment D']],
      mistakes: [['Guaranteed = no price risk.', 'Repaid for sure, but perhaps in 22 years.'], ['Complex = higher expected return.', 'Perhaps for the seller.'], ['Collateral of 100 = credit of 100.', 'Advance rate, ineligible items.'], ['Default probability suffices for a senior tranche.', 'Correlation decides.']],
      terms: [['ambiguity', 'unknown probabilities'], ['advance rate', 'credit per unit of collateral'], ['springing covenant', 'tested only below a liquidity threshold'], ['perfection', 'making a lien effective against third parties'], ['excess spread', 'interest income beyond all costs'], ['master trust', 'renewing pool with several series'], ['CPR', 'yearly prepayment rate']],
      goals: [['Uncertainty', '<a href="#cx-unc">Part 1</a>, T1, P5'], ['Complexity premium', '<a href="#cx-prem">Part 2</a>, T2'], ['CMO and RMBS cases', '<a href="#cx-case">Part 3</a>, T3, P1'], ['Asset-based lending and ABS', '<a href="#cx-abl">Part 4</a>, T4–T5, P2–P4']],
      note: 'According to public information, parts of this chapter may no longer be in the 2027 curriculum; it is kept here in full because the 4th edition contains it. Previous: <a href="#/caia2vc/products">Volatility, Correlation, Dispersion</a>. Next: <a href="#/caia2vc/insurance">Insurance-Linked and Hybrid Securities</a>.',
    },
    defs: { B: ['Borrowing base', ''], a: ['Advance rate', 'of asset i'], V: ['Value of the collateral', 'of asset i'], ph: ['Cumulative normal distribution', ''], r: ['Correlation', ''], x: ['Critical share of defaults', ''], p: ['Probability of default', ''], y: ['Yield', ''], n: ['Term in years', ''], L: ['Loss of the pool', ''], A: ['Attachment point', 'losses below do not affect the tranche'], D: ['Detachment point', ''], FC: ['Fixed charges', ''], I: ['Interest', ''], rf: ['Riskless rate', ''] },
    symbols: [['B', 'B'], ['a_i', 'a'], ['V_i', 'V'], [T`\Phi`, 'ph'], [T`\rho`, 'r'], ['x', 'x'], ['p', 'p'], ['y', 'y'], ['n', 'n'], ['L', 'L'], ['A', 'A'], ['D', 'D'], ['FC', 'FC'], ['I', 'I'], ['r_f', 'rf']],
    terms: [['working capital', 'Short-term assets less short-term liabilities.'], ['subprime', 'Borrowers with weak creditworthiness.'], ['covenant', 'Contractual obligation of a borrower.'], ['lien', 'Creditor’s right over an asset.'], ['recourse', 'The borrower is liable beyond the collateral.'], ['servicer', 'Company that collects payments on the loans.'], ['shadow banking system', 'Lending outside regulated banks.'], ['support tranches', 'Classes that absorb fluctuations in prepayments for others.'], ['basis risk', 'Hedge and position do not move in step.']],
  });
})();
