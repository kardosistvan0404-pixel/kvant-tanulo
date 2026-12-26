/* CAIA Level II · Accessing Alternatives · Access to Real Estate and Commodities (chapter 28)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizQueue(root) {
    const f = frame(root, 'Queue at the exit of an open-end property fund', 'Fund of 1,000. Redemptions are paid pro rata out of what is available in the quarter.');
    const c = slider(f.ctr, { label: 'Cash reserve at the start', min: 0, max: 100, step: 5, value: 20, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Free income per quarter', min: 0, max: 20, step: 1, value: 10, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Requests in the first quarter', min: 0, max: 400, step: 10, value: 150, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Property sales per quarter (from the third)', min: 0, max: 60, step: 5, value: 25, format: n0 }, upd);
    function upd() {
      const Q = [[0, r.value]], pay = []; let q = r.value; for (let t = 1; t <= 12; t++) { const a = (t === 1 ? c.value : 0) + i.value + (t >= 3 ? s.value : 0), p = Math.min(q, a); pay.push(p); q -= p; Q.push([t, q]); } const e = Q.findIndex(x => x[1] < 0.001);
      draw(f.plot, { height: 190, x: { domain: [0, 12], label: 'Quarter', format: n0 }, y: { domain: [0, Math.max(10, r.value) * 1.06], label: 'Unpaid requests', format: n0 }, series: [{ type: 'area', data: Q, base: 0, color: C2 }, { type: 'line', data: Q, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>First quarter: <b>${r.value > 0 ? p0(pay[0] / r.value) : '–'}</b> of the request is paid</span><span>Everyone paid: <b>${e < 0 ? 'not within three years' : e === 0 ? 'no requests' : 'quarter ' + e}</b></span>`;
      explain(f.calc, [
        ['Payout ratio in the first quarter:', r.value > 0 ? T`\frac{${c.value} + ${i.value}}{${r.value}} = ${P((c.value + i.value) / r.value, 0)}\ ${(c.value + i.value) > r.value ? T`\ (\text{at most } 100\%)` : ''}` : null],
        ['“Open-end” means: redemption is possible, not: immediate. In ordinary times nobody notices the queue. In a crisis requests arrive exactly when properties sell slowly; those who anticipate this ask for more than they need, making the queue longer.', null],
      ]);
    }
    upd();
  }

  function vizDrag(root) {
    const f = frame(root, 'Committed is not invested', 'Closed-end fund, 100 committed, drawn in equal yearly parts; undrawn money lies in bills at 2%. Seven years.');
    const y = slider(f.ctr, { label: 'Years until fully drawn', min: 1, max: 5, step: 1, value: 3, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Return of the properties without debt', min: 0, max: 0.12, step: 0.005, value: 0.065, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Debt / property value', min: 0, max: 0.7, step: 0.05, value: 0.4, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Yearly fee (on commitments)', min: 0, max: 0.02, step: 0.0025, value: 0.0125, format: p2 }, upd);
    function upd() {
      const re = (r.value - l.value * 0.045) / (1 - l.value); let cash = 100, inv = 0; const A = [[0, 100]], L = [[0, 100]]; let li = 100; for (let t = 1; t <= 7; t++) { if (t <= y.value) { cash -= 100 / y.value; inv += 100 / y.value * 0.95; } const fe = 100 * k.value; cash *= 1.02; if (t <= y.value && cash < 0) cash = 0; inv = Math.max(0, inv * (1 + re) - fe); li *= 1 + (r.value - 0.35 * 0.045) / 0.65 - 0.005; A.push([t, cash + inv]); L.push([t, li]); } const g = (A[7][1] / 100) ** (1 / 7) - 1, all = A.concat(L).map(q => q[1]);
      draw(f.plot, { height: 200, x: { domain: [0, 7], label: 'Year', format: n0 }, y: { domain: [Math.min(...all) - 5, Math.max(...all) + 5], label: 'Wealth', format: n0 }, legend: [{ label: 'unlisted fund incl. waiting money', color: C1 }, { label: 'fully invested listed vehicle (35% debt)', color: C3 }], series: [{ type: 'line', data: A, color: C1, width: 3 }, { type: 'line', data: L, color: C3, width: 2.4, dash: true }] });
      f.out.innerHTML = `<span>Return on equity of the properties: <b>${p1(re)}</b></span><span>Investor’s return on the whole commitment: <b>${h1(g)}</b> a year</span>`;
      explain(f.calc, [
        ['Leverage at 4.5% interest:', T`\frac{${P(r.value, 1)} - ${P(l.value, 0)}\cdot 4.5\%}{1 - ${P(l.value, 0)}} = ${P(re, 1)}`],
        ['Three brakes: waiting money, acquisition costs (here 5%, visible as the initial dip of the J-curve), fees on commitments. The fund must beat the direct market to make up for them, and is tempted to do so with more debt. If property returns fall below the interest rate, debt has the opposite effect.', null],
      ]);
    }
    upd();
  }

  function vizNtr(root) {
    const f = frame(root, 'Nontraded REIT: who pays the distribution?', '100 paid in. Fees are deducted at the start; the promised distribution refers to 100.');
    const k = slider(f.ctr, { label: 'Front-end fees', min: 0, max: 0.16, step: 0.01, value: 0.13, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Income of the properties on invested capital', min: 0.02, max: 0.1, step: 0.0025, value: 0.055, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Promised distribution', min: 0.02, max: 0.1, step: 0.0025, value: 0.0625, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Growth of property prices', min: -0.04, max: 0.06, step: 0.005, value: 0.02, format: h1 }, upd);
    function upd() {
      const V = [[0, 100 * (1 - k.value)]]; let v = 100 * (1 - k.value); for (let t = 1; t <= 9; t++) { v = Math.max(0, v * (1 + g.value + e.value) - 100 * d.value); V.push([t, v]); } const inc = (1 - k.value) * e.value * 100, m = V[9][1] / 100, irr = (() => { let a = -0.5, b = 0.5; for (let i = 0; i < 60; i++) { const r = (a + b) / 2; let s = -1; for (let t = 1; t <= 9; t++) s += (V[t - 1][1] > 0 ? d.value : 0) / (1 + r) ** t; s += m / (1 + r) ** 9; if (s > 0) a = r; else b = r; } return (a + b) / 2; })();
      draw(f.plot, { height: 190, x: { domain: [0, 9], label: 'Year', format: n0 }, y: { domain: [0, Math.max(110, ...V.map(q => q[1] + 6))], label: 'Net asset value', format: n0 }, legend: [{ label: 'true value', color: C1 }, { label: 'value on the statement', color: MUTED }], series: [{ type: 'line', data: [[0, 100], [9, 100]], color: MUTED, dash: true, width: 2 }, { type: 'line', data: V, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Earned in year 1: <b>${n2(inc)}</b>, distributed <b>${n2(100 * d.value)}</b></span><span>${100 * d.value > inc ? `From capital or new debt: <b>${n2(100 * d.value - inc)}</b>` : 'Covered by income'}</span><span>Investor’s return over 9 years: <b>${h1(irr)}</b></span>`;
      explain(f.calc, [
        ['Income on what is left after fees:', T`(1 - ${P(k.value, 0)})\cdot ${P(e.value, 2)}\cdot 100 = ${F(inc, 2)}`],
        ['A high distribution proves nothing: it may be the investor’s own money or that of later investors. And a value that does not move on the statement for 18 months is not a stable value, but an unmeasured one.', null],
      ]);
    }
    upd();
  }

  function vizNav(root) {
    const f = frame(root, 'Return of a listed REIT: property plus mood', 'Net asset value 50 per share at the start, dividend 2.');
    const a = slider(f.ctr, { label: 'Premium / discount at the start', min: -0.4, max: 0.2, step: 0.01, value: -0.1, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Premium / discount after one year', min: -0.4, max: 0.2, step: 0.01, value: -0.2, format: h0 }, upd);
    const g = slider(f.ctr, { label: 'Change of the net asset value', min: -0.15, max: 0.15, step: 0.01, value: 0.04, format: h0 }, upd);
    function upd() {
      const p = 50 * (1 + a.value), q = 50 * (1 + g.value) * (1 + b.value), r = (q + 2) / p - 1, r0 = (50 * (1 + g.value) * (1 + a.value) + 2) / p - 1;
      f.plot.innerHTML = table(['', 'Start', 'End'], [['Net asset value', '50.00', n2(50 * (1 + g.value))], ['Premium / discount', h0(a.value), h0(b.value)], ['Share price', n2(p), n2(q)]], [2]);
      f.out.innerHTML = `<span>Total return: <b>${h1(r)}</b></span><span>With unchanged discount: <b>${h1(r0)}</b></span><span>Mood: <b>${h1(r - r0)}</b></span>`;
      explain(f.calc, [
        ['Return:', T`\frac{${F(q, 2)} + 2}{${F(p, 2)}} - 1 = ${P(r, 1)}`],
        ['Between 1990 and 2010 discounts of 40% and premiums of 20% were seen in the US. One reading: the exchange exaggerates. The other: the exchange is right and appraisals lag behind. Over long periods the property return dominates, over months the mood.', null],
      ]);
    }
    upd();
  }

  function vizProd(root) {
    const f = frame(root, 'How much commodity is in a producer’s share?', 'Oil producer: revenue 100 at the present price, costs 70, both in one year. Fair multiple constant.');
    const x = slider(f.ctr, { label: 'Oil price change', min: -0.5, max: 0.5, step: 0.01, value: 0.2, format: h0 }, upd);
    const h = slider(f.ctr, { label: 'Share of output sold forward', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Costs (per 100 of revenue)', min: 20, max: 90, step: 5, value: 70, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Share market as a whole', min: -0.4, max: 0.3, step: 0.01, value: -0.15, format: h0 }, upd);
    function upd() {
      const k = (1 - h.value) * 100 / (100 - c.value), own = 0.35 * k * x.value, mk = 0.8 * m.value, r = own + mk;
      f.plot.innerHTML = bars([['Oil itself', x.value, C2], ['Share: through oil', own, C1], ['Share: through the market', mk, C4], ['Share in total', r, C3]].map(([l, v, col]) => ({ label: l, off: 50 + Math.min(0, Math.max(-1, v)) * 50, w: Math.min(50, Math.abs(v) * 50), color: col, text: h1(v) })));
      f.out.innerHTML = `<span>Leverage of profit on oil: <b>${n2(k)}</b></span><span>Of 1% oil change the share follows with <b>${p2(0.35 * k * 0.01)}</b></span>`;
      explain(f.calc, [
        ['Operating leverage after hedging:', T`\frac{(1 - ${F(h.value, 2)})\cdot 100}{100 - ${c.value}} = ${F(k, 2)}`],
        ['Only part of a price change is considered lasting (assumed here: 35%), hence:', T`0.35\cdot ${F(k, 2)}\cdot ${pr(x.value, 2)} + 0.8\cdot ${pr(m.value, 2)} = ${P(r, 1)}`],
        ['Empirically natural resources shares follow a commodity index with a slope of about 0.65 and an R² of about 45%: more than half of the fluctuation has other causes. Hedging, costs, reserves, politics, and above all the share market stand in between.', null],
      ]);
    }
    upd();
  }

  function vizSwap(root) {
    const f = frame(root, 'Commodity index swap over a quarter', 'Notional 50 million. The investor keeps the cash and invests it as collateral.');
    const i = slider(f.ctr, { label: 'Total return of the index in the quarter', min: -0.2, max: 0.2, step: 0.005, value: 0.042, format: h1 }, upd);
    const b = slider(f.ctr, { label: 'Treasury bills in the quarter', min: 0, max: 0.02, step: 0.001, value: 0.01, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Return on the investor’s own collateral', min: -0.02, max: 0.04, step: 0.001, value: 0.013, format: h1 }, upd);
    const k = slider(f.ctr, { label: 'Yearly fee of the dealer', min: 0, max: 0.01, step: 0.0005, value: 0.0025, format: p2 }, upd);
    function upd() {
      const s_ = i.value - b.value - k.value / 4, t = s_ + c.value;
      f.plot.innerHTML = table(['Flow', 'In %', 'Million'], [['Receives: total return of the index', h2(i.value), s2(50 * i.value)], ['Pays: bills and fee', h2(-b.value - k.value / 4), s2(-50 * (b.value + k.value / 4))], ['Swap settlement', h2(s_), s2(50 * s_)], ['Return on collateral', h2(c.value), s2(50 * c.value)], ['Total', h2(t), s2(50 * t)]], [4]);
      f.out.innerHTML = `<span>${s_ >= 0 ? 'The dealer pays' : 'The investor pays'} <b>${n2(Math.abs(50 * s_))}</b> million</span><span>Against the index: <b>${h2(t - i.value)}</b></span>`;
      explain(f.calc, [
        ['Settlement:', T`50\cdot(${P(i.value, 1)} - ${P(b.value, 1)} - ${P(k.value / 4, 3)}) = ${F(50 * s_, 2)}`],
        ['Why a swap instead of futures? It provides the index with all its rolls in one contract, no team is needed, and the cash remains free for a slightly better return than bills. In exchange there is counterparty risk, reduced by collateral.', null],
      ]);
    }
    upd();
  }

  function vizFin(root) {
    const f = frame(root, 'Lending against copper', 'Trade finance fund: a loan against a shipment in a bonded warehouse, six months.');
    const l = slider(f.ctr, { label: 'Loan / value of the goods', min: 0.4, max: 1, step: 0.05, value: 0.75, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Yearly interest', min: 0.03, max: 0.2, step: 0.005, value: 0.11, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Price fall of copper by the time of default', min: 0, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Probability of default in six months', min: 0, max: 0.2, step: 0.005, value: 0.02, format: p1 }, upd);
    const w = slider(f.ctr, { label: 'Share of goods missing or blocked', min: 0, max: 1, step: 0.05, value: 0.05, format: p0 }, upd);
    function upd() {
      const L = 100 * l.value, due = L * (1 + r.value / 2), V = 100 * (1 - d.value) * (1 - w.value) * 0.96, rec = Math.min(due, V), ex = ((1 - q.value) * due + q.value * rec) / L - 1;
      f.plot.innerHTML = bars([['Loan with interest', due, C1], ['Proceeds from the goods after default', V, C2], ['Received by the fund after default', rec, C3]].map(([a, v, c]) => ({ label: a, off: 0, w: v / 1.15, color: c, text: n1(v) })));
      f.out.innerHTML = `<span>Loss given default: <b>${p0(1 - rec / due)}</b></span><span>Expected return in six months: <b>${h2(ex)}</b></span><span>Price fall that is still covered: <b>${p0(Math.max(0, 1 - due / (100 * (1 - w.value) * 0.96)))}</b></span>`;
      explain(f.calc, [
        ['Proceeds (4% costs of sale):', T`100\cdot(1 - ${F(d.value, 2)})\cdot(1 - ${F(w.value, 2)})\cdot 0.96 = ${F(V, 1)}`],
        ['The price risk can be covered by a margin of safety or by futures. The real danger is the last slider: the same goods pledged twice, a forged warehouse receipt, an export ban. In 2014 this occurred with metals in the port of Qingdao.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Leveraged and inverse products over one year', 'Index without trend; the product resets its exposure daily.');
    const L = slider(f.ctr, { label: 'Leverage of the product', min: -3, max: 3, step: 1, value: 3, format: v => `${v}×` }, upd);
    const s = slider(f.ctr, { label: 'Yearly volatility of the index', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly trend', min: -0.4, max: 0.4, step: 0.05, value: 0, format: h0 }, upd);
    const z = slider(f.ctr, { label: 'Path number', min: 1, max: 40, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const R = rng(140 + z.value), e = Array.from({ length: 250 }, () => normal(R)), A = [[0, 100]], B = [[0, 100]]; let a = 100, b = 100; e.forEach((x, i) => { const r = g.value / 250 + s.value / Math.sqrt(250) * x; a *= 1 + r; b *= Math.max(0, 1 + L.value * r); A.push([i + 1, a]); B.push([i + 1, b]); }); const al = A.concat(B).map(q => q[1]), dr = -0.5 * (L.value ** 2 - L.value) * s.value ** 2;
      draw(f.plot, { height: 210, x: { domain: [0, 250], label: 'Day', format: n0 }, y: { domain: [Math.max(0, Math.min(...al) - 8), Math.max(...al) + 8], label: 'Value', format: n0 }, legend: [{ label: 'index', color: C1 }, { label: 'product', color: C2 }], series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: A, color: C1, width: 2.4 }, { type: 'line', data: B, color: C2, width: 2.6 }] });
      f.out.innerHTML = `<span>Index: <b>${h1(a / 100 - 1)}</b></span><span>${L.value}× index: ${h1(L.value * (a / 100 - 1))}</span><span>Product: <b>${h1(b / 100 - 1)}</b></span><span>Median drag: ${h1(Math.exp(dr) - 1)}</span>`;
      explain(f.calc, [
        ['Approximation for a daily reset (without interest and costs):', T`\frac{V_T}{V_0}\approx\left(\frac{S_T}{S_0}\right)^{L} e^{-\frac12(L^2 - L)\sigma^2T},\qquad -\tfrac12\cdot ${(L.value ** 2 - L.value)}\cdot ${F(s.value, 2)}^2 = ${F(dr, 3)}`],
        ['Does leverage destroy wealth? No: without a trend the expected value stays at 100, in each case. A few paths rise a lot (try different numbers or a clear trend), most fall. The typical investor loses, the average one does not. Only costs, expensive financing, or prices tending to reverse destroy value.', null],
      ]);
    }
    upd();
  }

  function vizCppi(root) {
    const f = frame(root, 'Guaranteed principal by dynamic insurance (CPPI)', '100 invested for five years, guaranteed at the end. Commodity share = multiplier · cushion.');
    const r = slider(f.ctr, { label: 'Interest rate', min: 0.005, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Multiplier', min: 1, max: 8, step: 0.5, value: 4, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of commodities', min: 0.05, max: 0.5, step: 0.05, value: 0.25, format: p0 }, upd);
    const z = slider(f.ctr, { label: 'Path number', min: 1, max: 40, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const R = rng(220 + z.value), Fl = t => 100 / (1 + r.value) ** (5 - t), V = [[0, 100]], G = [[0, Fl(0)]], C = [[0, 100]], X = []; let v = 100, c = 100, gap = false; for (let i = 0; i < 60; i++) { const x = Math.min(v, Math.max(0, m.value * (v - Fl(i / 12)))), q = 0.05 / 12 + s.value / Math.sqrt(12) * normal(R); X.push([i / 12, x]); v = x * (1 + q) + (v - x) * (1 + r.value) ** (1 / 12); c *= 1 + q; if (v < Fl((i + 1) / 12) - 0.05) gap = true; V.push([(i + 1) / 12, v]); G.push([(i + 1) / 12, Fl((i + 1) / 12)]); C.push([(i + 1) / 12, c]); } const al = V.concat(G, C, X).map(q => q[1]);
      draw(f.plot, { height: 220, x: { domain: [0, 5], label: 'Year', format: n0 }, y: { domain: [0, Math.max(...al) * 1.05], label: 'Value', format: n0 }, legend: [{ label: 'portfolio', color: C1 }, { label: 'floor', color: C2 }, { label: 'held in commodities', color: C4 }, { label: 'commodities alone', color: MUTED }], series: [{ type: 'line', data: C, color: MUTED, width: 1.6, dash: true }, { type: 'area', data: X, base: 0, color: C4 }, { type: 'line', data: G, color: C2, width: 2.4 }, { type: 'line', data: V, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>End: <b>${n1(v)}</b></span><span>Commodities alone: ${n1(c)}</span><span>${gap ? 'Floor broken: the monthly move was too big for the multiplier' : 'Guarantee kept'}</span>`;
      explain(f.calc, [
        ['At the start:', T`100 - \frac{100}{${F(1 + r.value, 3)}^5} = ${F(100 - Fl(0), 2)};\quad ${F(m.value, 1)}\cdot ${F(100 - Fl(0), 2)} = ${F(m.value * (100 - Fl(0)), 1)}${m.value * (100 - Fl(0)) > 100 ? T`\ \to 100` : ''}`],
        [`Buying after rises, selling after falls. Between two adjustments a fall by more than 1/${n1(m.value)} = ${p0(1 / m.value)} would break the floor. After a strong fall the portfolio sits in bonds and misses the recovery: the note is dead, though the guarantee holds. The alternative is static: buy a zero-coupon bond, and calls with the rest.`, null],
      ]);
    }
    upd();
  }

  const vizVeh = root => caseLab(root, 'Which vehicle is meant?', 'Assign the description.', [
    ['Trades on an exchange, is an unsecured debt of the issuing bank, promises the index return less a fee.', 1, '', 'Little tracking error, full credit risk.'],
    ['Partnership with pipelines, distributes most of its cash flow, taxed at the level of the owners.', 2, '', 'At least 90% qualifying income.'],
    ['Sold by advisers, no exchange, front-end fees of more than 10%, liquidity event after 7 to 10 years.', 3, '', ''],
    ['Holds gold bars; shares are created and redeemed at net asset value.', 0, '', 'Physical holding, minimal deviation.'],
    ['Company with buildings which retains its profits to develop new ones.', 4, '', 'Pays corporate tax, unlike a REIT.'],
    ['Exchange of index return for bills plus a fee, with daily collateral.', 5, '', 'Preferred by institutions.'],
  ], ['Exchange-traded fund', 'Exchange-traded note', 'Master limited partnership', 'Nontraded REIT', 'Real estate operating company', 'Index swap']);

  KT.chapter({
    id: 'caia2ac/recom', level: 'C2',
    kicker: 'CAIA Level II · Accessing Alternatives · Chapter 28',
    title: 'Access to Real Estate and Commodities',
    lead: 'The same office tower can be held through an open-end fund, a partnership, a listed trust or an index fund, and each time the investor owns something different. The same is true of a barrel of oil. The wrapper decides on liquidity, fees, risk, and sometimes on whether you get the asset at all.',
    tex: T`R_{\text{investor}} = \htmlClass{c-beta}{R_{\text{asset}}} - \htmlClass{c-prem}{\text{fees} - \text{drag} \pm \Delta\text{premium}}`,
    legend: [['c-beta', 'building or barrel'], ['c-prem', 'effect of the wrapper']],
    story: [
      ['rc-unl', '<path d="M20 56 V22 L44 10 L68 22 V56 Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="92" cy="34" r="14" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M92 26 V34 L98 38" stroke="var(--hero-accent)" stroke-width="3" fill="none"/>', 'Unlisted property funds', 'Queues and calls'],
      ['rc-lis', '<rect x="12" y="24" width="30" height="32" fill="currentColor"/><path d="M52 46 L68 30 L82 40 L108 12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Listed real estate', 'Property plus mood'],
      ['rc-com', '<ellipse cx="34" cy="18" rx="18" ry="6" fill="currentColor"/><path d="M16 18 V48 C16 57 52 57 52 48 V18" fill="none" stroke="currentColor" stroke-width="4"/><path d="M62 34 H78 M72 27 L79 34 L72 41" stroke="currentColor" stroke-width="3" fill="none"/><rect x="84" y="16" width="26" height="36" rx="3" fill="var(--hero-accent)"/>', 'Commodities and finance', 'From bar to swap'],
      ['rc-lev', '<path d="M10 42 L30 34 L50 40 L70 28 L90 34 L110 26" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M10 42 L30 18 L50 38 L70 8 L90 34 L110 20" fill="none" stroke="var(--hero-accent)" stroke-width="3.5"/>', 'Leveraged and option products', 'Twice, thrice, insured'],
    ],
    secs: [
      ['rc-theory', 'Theory', 'Theory: the wrapper and its content', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Open-end fund</b><p>Units are issued and redeemed at net asset value; unlimited life.</p></div>
<div><b>Closed-end fund</b><p>Fixed capital, fixed term, no redemption.</p></div>
<div><b>REIT</b><p>Property company free of corporate tax if it distributes at least 90% of its income.</p></div>
<div><b>Net asset value</b><p>Value of the holdings less debt.</p></div>
<div><b>Commodity beta</b><p>Return from a passive long commodity position.</p></div>
<div><b>Total return swap</b><p>Exchange of an index return for interest.</p></div>
<div><b>Cash drag</b><p>Return lost by uninvested money.</p></div>
<div><b>Daily reset</b><p>Leverage is restored each evening.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1960 US President Eisenhower signed a law allowing small savers to participate in large buildings, taxed as if they owned them directly: the REIT was born. The idea was copied: the Netherlands in 1969, Australia in 1971, and today more than thirty countries. Gold followed much later: in 2004 the first US exchange-traded gold fund attracted a billion dollars within three days. Until then many investors who wanted gold had to buy mine shares, hence managers, wages and strikes. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: illiquid assets do not become liquid, only their price becomes visible</h3>
<p>A wrapper can do three things with the illiquidity of a building: <b>ration</b> exits (unlisted fund), <b>transfer</b> the units to another investor at a fluctuating price (listed trust), or <b>avoid the asset</b> and copy its price (derivative). There is no fourth.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Net asset value is approximately correct.</b> Appraisals lag; then the leaving and the staying investors are treated unequally.</p>
<p><b>2. The wrapper contains the desired risk.</b> Producer shares are largely share market risk.</p>
<p><b>3. The issuer remains solvent.</b> Notes are only a promise.</p>
<p><b>4. Prices of derivatives are fair.</b> Then structuring neither creates nor destroys wealth, apart from costs.</p>
</div>`],
      ['rc-unl', 'Unlisted funds', 'Unlisted real estate funds', T`
<table class="t"><tr><th></th><th>Open-end</th><th>Closed-end</th></tr>
<tr><td>Life</td><td>unlimited</td><td>e.g. 3 years investing, then 4 to 6 years until termination, extensions possible</td></tr>
<tr><td>Exit</td><td>redemption, usually quarterly, out of available income; queue</td><td>at the end, or secondary market</td></tr>
<tr><td>Style</td><td>core</td><td>value-added, opportunistic</td></tr>
<tr><td>Price</td><td>appraised net asset value</td><td>sale of the properties at the end</td></tr>
<tr><td>Form</td><td>US funds, UK property unit trusts</td><td>limited partnership: tax-neutral</td></tr>
<tr><td>Fees</td><td colspan="2">about 0.5–2% (US), 0.2–1.5% (UK) a year, plus performance fee</td></tr></table>
<viz queue>
<p>An open-end fund redeeming at <b>stale appraisals</b> redistributes wealth: in a falling market those leaving early receive too much, at the expense of those who stay (shown in detail in <a href="#/caia1ra/property">Real Estate Equity</a>).</p>
<p><b>British variants:</b> unauthorised unit trusts only for institutions, tax-exempt investors suffer no tax cost; authorised ones for private savers, with a tax cost that makes them unattractive for pension funds; offshore trusts efficient for foreign investors; property authorised investment funds with daily valuation. <b>Funds of funds</b> diversify further, with double fees. <b>Listed closed-end funds</b> holding REITs belong to listed vehicles.</p>
<viz drag>
<table class="t"><tr><th>Four advantages</th><th>Three disadvantages</th></tr>
<tr><td>diversifying specific property risk: a single investor would need hundreds of millions</td><td>cash drag while money waits</td></tr>
<tr><td>access to specialised managers</td><td>higher fees than listed vehicles</td></tr>
<tr><td>targeted exposure to a sector or region</td><td>initial costs (J-curve) and temptation to use leverage</td></tr>
<tr><td>tax advantages for taxable investors</td><td></td></tr></table>
<h4>Nontraded REITs</h4>
<p>Registered for sale to the public, but not listed. <b>Four phases:</b> raising capital, buying properties, managing them, and the liquidity event after about 7 to 10 years (sale, merger or listing). Front-end fees typically amounted to 12–15%. Newer versions charge less and offer limited monthly redemptions.</p>
<viz ntr>
<p><b>Three criticisms:</b> the constant value on paper suggests low risk; high fees and conflicts of interest between adviser and trust; distributions exceeding income, i.e. paid from capital or debt.</p>`],
      ['rc-lis', 'Listed real estate', 'Listed real estate', T`
<table class="t"><tr><th>Vehicle</th><th>Characteristics</th></tr>
<tr><td>REIT</td><td>distributes at least 90% of taxable income, no corporate tax; actively managed, often vertically integrated: acquisition, development, ownership, management</td></tr>
<tr><td>Real estate operating company</td><td>retains earnings for growth, therefore pays corporate tax; more freedom</td></tr>
<tr><td>Exchange-traded fund</td><td>world, region, country, sector, mortgage REITs; also leveraged and inverse; two layers of fees</td></tr>
<tr><td>Global REITs</td><td>rules differ by country: minimum distribution, debt ceiling, internal or external management</td></tr></table>
<viz nav>
<table class="t"><tr><th>Four advantages</th><th>Two disadvantages</th></tr>
<tr><td>diversification with small amounts</td><td>price deviates from net asset value and fluctuates more</td></tr>
<tr><td>liquidity and divisibility</td><td>high correlation with shares, in the short term</td></tr>
<tr><td>immediate and constant exposure, no waiting money</td><td></td></tr>
<tr><td>much and timely information</td><td></td></tr></table>
<p>Which of the two gives the better return is examined in <a href="#/caia2ac/listed">Private versus Listed Assets</a>; currency and tax questions of foreign property in <a href="#/caia2vc/crossborder">Cross-Border Real Estate</a>.</p>`],
      ['rc-com', 'Commodity finance', 'Commodities: ten ways in, and financing', T`
<table class="t"><tr><th>Way</th><th>What do you really get?</th><th>Main catch</th></tr>
<tr><td>Physical</td><td>the spot price</td><td>storage, spoilage; practical only for precious metals</td></tr>
<tr><td>Index swap</td><td>index with rolls, own collateral return</td><td>counterparty</td></tr>
<tr><td>Producer shares</td><td>share with commodity flavour</td><td>market, hedges, management</td></tr>
<tr><td>Bonds of producers</td><td>mainly credit risk</td><td>hardly any upside</td></tr>
<tr><td>Mutual and exchange-traded funds</td><td>physical, futures, swaps or shares</td><td>look at the method; roll costs</td></tr>
<tr><td>Private partnerships</td><td>mines, fields, storage, land</td><td>illiquid, operational</td></tr>
<tr><td>Master limited partnerships</td><td>tolls of pipelines</td><td>volume, interest rates, taxation</td></tr>
<tr><td>Index-linked notes</td><td>index return in the form of a bond</td><td>issuer</td></tr>
<tr><td>Exchange-traded notes</td><td>index less fee, no tracking error</td><td>unsecured claim on the bank</td></tr>
<tr><td>Commodity hedge funds</td><td>long-only selection, relative value, or discretion</td><td>skill; hardly any commodity beta</td></tr></table>
<viz prod>
<viz swap>
<p><b>An exchange-traded note is economically a prepaid forward contract:</b> full payment today, delivery of the index value later. Long-maturity index futures with 100% margin offer the same without the bank’s credit risk. For private savers they are hardly accessible.</p>
<viz veh>
<h4>Commodity trade finance</h4>
<deal fin>
<viz fin>
<p>Formerly the domain of merchant banks; since banks have to hold more capital, funds have moved in. They finance extraction, transport and storage, often in countries with political risk, short-term and with high margins. Risks: default, fraud, expropriation, export bans, operations. Insurance and buying forward from producers abroad with delivery in safe ports reduce them.</p>`],
      ['rc-lev', 'Leveraged and option products', 'Leveraged, inverse and insured products; what drives prices?', T`
<viz lev>
<div class="fcard"><span class="flabel">What a daily product really delivers</span>$$\prod_t (1 + L\,r_t)\ \ne\ 1 + L\left[\prod_t (1 + r_t) - 1\right]\ \ne\ \Big[\prod_t (1 + r_t)\Big]^L$$</div>
<p><b>Two misunderstandings.</b> (1) “Volatility destroys wealth in leveraged products.” The compound return is lower, but so it is with any volatile asset; in an efficient market the expected excess return remains L times that of the index. (2) “History proves it.” Poor results came from reversing prices, costs, and, with inverse products, from the premium that the underlying pays: whoever has a negative beta must expect a negative excess return.</p>
<p><b>Leveraged notes</b> (e.g. 3×) lose everything if the index falls by more than a third in one day; the investor loses no more than the stake. So the note contains an option, for which the investor pays.</p>
<viz cppi>
<p>The static alternative (bond plus call) is shown in <a href="#/caia1ra/commodities">Commodities</a>. Static: path does not matter, participation is known, option price is high when volatility is high. Dynamic: no option price, but dependent on the path and exposed to gaps.</p>
<h4>What drives commodity returns?</h4>
<table class="t"><tr><th>Driver</th><th>Effect</th></tr>
<tr><td>Shape of the curve</td><td>With an unchanged curve backwardation gives positive, contango negative roll return. This is not free money: curves move. Commodities hard to store or with threatened supply are more often in backwardation; their low stocks make them volatile, and concentrating on them reduces diversification</td></tr>
<tr><td>Business cycle</td><td>Industrial metals and energy follow it, agricultural products each in their own way</td></tr>
<tr><td>Supercycles</td><td>Four since 1865, each lasting 30 to 40 years, driven by industrialisation of large economies; upswing of 10 to 35 years; they include most commodities</td></tr>
<tr><td>Real interest rates</td><td>High rates lower prices: extracting today pays more, storing costs more, bonds attract capital</td></tr>
<tr><td>Central bank</td><td>Commodities did best in phases of tightening, since these coincide with inflation; the tightening itself eventually dampens demand</td></tr>
<tr><td>Exchange rate</td><td>A weaker dollar makes commodities cheaper for others and raises dollar prices</td></tr></table>`],
      ['rc-prac', 'In practice', 'How is it done in practice? Choosing the wrapper first', T`
<ol class="steps">
<li><b>Purpose</b><span class="who">insurer, 4 billion</span><p>5% property for income, 2% commodities against inflation.</p></li>
<li><b>Liquidity</b><p>Property money will not be needed for ten years; commodities must be saleable within days.</p></li>
<li><b>Property</b><span class="who">property team</span><p>60% two open-end core funds, 25% closed-end fund with logistics, 15% REIT index fund as a place for waiting money.</p></li>
<li><b>Check of the terms</b><p>Redemption queue of the larger fund in the last crisis: seven quarters. Accepted, but with a limit of 1.5% of assets.</p></li>
<li><b>Commodities</b><p>Shares of producers rejected: slope 0.6 on the index, but 0.9 on the share market.</p></li>
<li><b>Swap</b><span class="who">treasury</span><p>Three banks, 27 million each, fee 0.21%, daily collateral. Cash in short covered bonds.</p></li>
<li><b>Rejected</b><p>A 2× note “for tactical purposes”: the same exposure is available with less money and without daily reset.</p></li>
<li><b>Yearly review</b><p>Return of each wrapper against its asset: costs of 0.8 points in property, 0.3 in commodities.</p></li>
</ol>`],
    ],
    deals: {
      fin: { w: 740, h: 270, aria: 'Commodity trade finance', nodes: { F: { x: 370, y: 65, label: 'Finance fund', sub: 'lender', kind: 'me', w: 140 }, P: { x: 95, y: 65, label: 'Producer', sub: 'mine', kind: 'mkt', w: 120 }, B: { x: 645, y: 65, label: 'Buyer', sub: 'smelter', kind: 'mkt', w: 120 }, W: { x: 370, y: 205, label: 'Warehouse', sub: 'independent', kind: 'bank', w: 140 } }, edges: [{ from: 'F', to: 'P', label: '1. loan', color: 'c1' }, { from: 'P', to: 'W', label: '2. goods', color: 'c2' }, { from: 'W', to: 'F', label: '3. receipt', sub: 'pledge', color: 'c4' }, { from: 'B', to: 'F', label: '4. payment', color: 'c3' }], caption: 'The fund releases the goods only after the buyer has paid; the producer receives what remains after loan and interest.' },
    },
    viz: { queue: vizQueue, drag: vizDrag, ntr: vizNtr, nav: vizNav, prod: vizProd, swap: vizSwap, fin: vizFin, lev: vizLev, cppi: vizCppi, veh: vizVeh },
    qa: [
      ['Compare open-end and closed-end unlisted real estate funds.', 'Open-end funds have unlimited life and issue and redeem units at appraised net asset value; redemption depends on available income and may lead to queues, and stale prices redistribute wealth. They hold mostly core properties. Closed-end funds have fixed capital and term, mostly as limited partnerships, call capital when needed, use more leverage and riskier styles, and pay out on termination.', ['life and exit', 'price', 'style']],
      ['Name three criticisms of nontraded REITs.', 'First, illiquidity and constant reported values give a misleading impression of low volatility. Second, high front-end fees, typically 12–15%, and conflicts of interest between adviser and trust. Third, distributions can exceed the income earned and are then paid out of capital or debt.', ['apparent stability', 'fees, conflicts', 'distributions from capital']],
      ['Why do institutions prefer index swaps to a portfolio of futures?', 'The swap delivers the complete index including rolls in a single contract, so no trading team is required. The investor keeps the cash and can invest it as collateral above Treasury bills. Competition among dealers keeps fees low. The drawback is counterparty risk, reduced by posting collateral.', ['one contract', 'own collateral', 'counterparty']],
      ['Are shares of commodity producers a good substitute for commodities?', 'Only partly. Empirically the slope on a commodity index is about 0.65 and R² under one half. Producers hedge, have costs, debt, management and political risk, and share the risk of the share market as a whole, particularly in crises, when diversification is needed. Long-run returns were similar, volatility higher.', ['slope and R²', 'hedges, costs', 'market risk']],
      ['Do leveraged exchange-traded products destroy wealth through volatility?', 'Not in expectation. In an efficient market and without costs the expected excess return is L times that of the index. The compound (typical) return falls because of variance, as with any asset, only more strongly. Realised losses result from costs, expensive financing, reversing prices, and with inverse products the negative risk premium.', ['expected vs typical', 'daily reset', 'causes of losses']],
    ],
    probs: [
      ['Redemption queue (3 points)', 'Open-end fund of 800 million, 24 million available per quarter. Requests of 96 million arrive. What share is paid? What does an investor with a request of 10 million receive, and when is everybody paid if nothing else happens?', [
        ['Share', T`$$24/96 = 25\%$$`],
        ['Investor', T`$$0.25\cdot 10 = 2.5\ \text{million}$$`],
        ['Duration', T`$$96/24 = 4\ \text{quarters}$$`]]],
      ['Nontraded REIT (4 points)', '100 paid in, 12% fees; properties earn 6% on invested capital; distribution 6.5 a year. Gap? What growth of property prices is needed for the invested capital to be worth 100 after 8 years, if the gap is ignored?', [
        ['Income', T`$$0.06\cdot 88 = 5.28$$`],
        ['Gap', T`$$6.50 - 5.28 = 1.22\ \text{a year}$$`],
        ['Growth', T`$$(100/88)^{1/8} - 1 = 1.61\%$$`]]],
      ['Discount (4 points)', 'REIT: price 45, net asset value 50. After one year: net asset value 52, dividend 2, discount 4%. Return? Return with an unchanged discount?', [
        ['Price', T`$$0.96\cdot 52 = 49.92$$`],
        ['Return', T`$$(49.92 + 2)/45 - 1 = 15.4\%$$`],
        ['Unchanged (10%)', T`$$(46.80 + 2)/45 - 1 = 8.4\%$$`],
        ['Mood', '7.0 points']]],
      ['Index swap (4 points)', 'Notional 50 million, total return of the index 4.2% in the quarter, bills 1.0%, fee 0.25% a year, own collateral return 1.3%. Settlement and total result?', [
        ['Settlement', T`$$50\cdot(4.2\% - 1.0\% - 0.0625\%) = 1.569\ \text{million}$$`],
        ['Collateral', T`$$50\cdot 1.3\% = 0.650$$`],
        ['Total', T`$$2.219\ \text{million} = 4.44\%$$`]]],
      ['Leveraged product (4 points)', 'An index moves by +10%, then −10%. Value of 100 in the index, in a 2× and in a −2× product? The same for +5%, +5%. Interpretation?', [
        ['+10, −10', T`$$99;\quad 1.2\cdot 0.8 = 96;\quad 0.8\cdot 1.2 = 96$$`],
        ['+5, +5', T`$$110.25;\quad 1.1^2 = 121;\quad 0.9^2 = 81$$`],
        ['Interpretation', 'Reversals hurt both products; with a trend 2× gains more than double (21 against 20.5), −2× loses less than double.']]],
    ],
    vignette: '<p><b>Case.</b> Tamsin Oyelaran reviews real assets for the Marlow Pension Plan. <b>Property:</b> an open-end fund (2,000 million) has 60 million available this quarter and requests of 240 million; Marlow has asked for 20 million. A listed REIT trades at 36 with a net asset value of 45. An adviser recommends a nontraded REIT: front-end fees 14%, distribution 6%, income of the properties 5.5% of invested capital, “no volatility in seven years”.</p><p><b>Commodities:</b> the plan compares an exchange-traded note of a bank, an index swap, and mining shares. A trustee suggests a 3× product with daily reset for a five-year holding. A bank offers a principal-guaranteed note for 100: five years, interest 4%, managed by CPPI with multiplier 4.</p>',
    mcq: [
      ['How much will Marlow receive this quarter from the open-end fund?', ['5 million', '20 million', '0', '10 million'], 0, '25% of 20.'],
      ['The REIT trades at:', ['a discount of 20%', 'a discount of 25%', 'a premium of 20%', 'net asset value'], 0, '36 / 45 − 1.'],
      ['Income of the nontraded REIT per 100 paid in:', ['4.73', '5.50', '6.00', '8.60'], 0, '0.055 · 86.'],
      ['The difference to the distribution comes from:', ['capital or debt', 'the exchange', 'lower fees', 'tax refunds'], 0, 'The properties earn 5.5% on what was invested, and only 86 of 100 was invested. Whoever is paid 6% partly receives their own money back.'],
      ['“No volatility in seven years” means that:', ['the value was not measured by a market', 'the properties are riskless', 'the REIT is hedged', 'leverage is zero'], 0, 'Without trading, the stated price remains the same. The building underneath fluctuates like others.'],
      ['The main additional risk of the exchange-traded note:', ['credit risk of the bank', 'large tracking error', 'storage costs', 'missing exchange trading'], 0, 'The note is a promise of the bank. It follows the index precisely, but if the bank fails, one is an ordinary creditor.'],
      ['Advantage of the swap for Marlow:', ['the plan keeps its cash and invests it itself', 'no counterparty', 'no index risk', 'guaranteed gain'], 0, 'No capital is tied up in the swap itself, so the plan can earn the collateral yield on its own terms. Counterparty risk exists.'],
      ['Mining shares are less suitable, as they:', ['carry considerable share market risk', 'are not traded', 'have no relation to metals', 'are taxed as notes'], 0, 'Their price also follows the stock market, management and costs. Whoever wants metal gets something else in addition.'],
      ['The 3× product after five years will in general:', ['not deliver three times the index return', 'deliver exactly three times', 'be riskless', 'always lose'], 0, 'Daily reset, path dependence.'],
      ['Without costs in an efficient market the expected excess return of the 3× product is:', ['three times that of the index', 'zero', 'negative', 'equal to that of the index'], 0, 'Each day the excess return is tripled in expectation. Costs and the fluctuation of compounding are what make long holding problematic.'],
      ['Initial commodity position of the CPPI note:', ['71.2', '17.8', '82.2', '100'], 0, 'Floor 82.19, cushion 17.81, times 4.'],
      ['The CPPI floor breaks if between two adjustments commodities fall by more than:', ['25%', '17.8%', '4%', '50%'], 0, '1/4.'],
    ],
    sum: {
      formulas: [['pro rata payout', 'available funds / requests', ''], ['listed return', '(NAV · (1 + premium) + dividend) / price − 1', ''], ['swap settlement', 'N · (index − bills − fee)', ''], ['daily leverage', T`$\prod(1 + L\,r_t)$`, ''], ['approximation', T`$(S_T/S_0)^L e^{-\frac12(L^2-L)\sigma^2T}$`, 'typical drag'], ['CPPI', 'm · (V − floor)', '']],
      mistakes: [['Open-end = always liquid.', 'Queue.'], ['High distribution = high return.', 'Possibly own capital.'], ['Leveraged products lose in expectation.', 'Only typically; plus costs.'], ['Note = fund.', 'Note: claim on the bank.']],
      terms: [['liquidity event', 'sale, merger or listing at the end'], ['tax-neutral', 'taxed only at the investor'], ['midstream', 'transport and storage of energy'], ['warehouse receipt', 'document of ownership of stored goods'], ['prepaid forward', 'paid today, delivered later'], ['supercycle', 'price wave lasting decades']],
      goals: [['Unlisted funds', '<a href="#rc-unl">Part 1</a>, T1–T2, P1–P2'], ['Listed real estate', '<a href="#rc-lis">Part 2</a>, P3'], ['Commodity finance', '<a href="#rc-com">Part 3</a>, T3–T4, P4'], ['Leveraged and option products', '<a href="#rc-lev">Part 4</a>, T5, P5']],
      note: 'Previous: <a href="#/caia2ac/diversified">Diversified Access to Hedge Funds</a>. Next: <a href="#/caia2ac/private">Access through Private Structures</a>. Basics: <a href="#/caia1ra/property">Real Estate Equity</a>, <a href="#/caia1ra/commodities">Commodities</a>.',
    },
    defs: { L: ['Leverage factor', 'negative for inverse products'], r: ['Return on day t', ''], V: ['Value of the product', ''], V0: ['Initial value', ''], ST: ['Index at the end', ''], S0: ['Index at the start', ''], sg: ['Yearly volatility', ''], T: ['Time in years', ''], dp: ['Change of premium or discount', ''] },
    symbols: [['L', 'L'], ['r_t', 'r'], ['V_T', 'V'], ['V_0', 'V0'], ['S_T', 'ST'], ['S_0', 'S0'], [T`\sigma`, 'sg'], ['T', 'T']],
    terms: [['contango', 'Distant futures are more expensive than near ones.'], ['backwardation', 'Near futures are more expensive than distant ones.'], ['J-curve', 'Initially negative, later positive value development.'], ['counterparty risk', 'The other side of a contract does not pay.'], ['tracking error', 'Deviation of a product from its index.'], ['secondary market', 'Market for already issued interests.'], ['core properties', 'Fully let, high-quality buildings with little debt.']],
  });
})();
