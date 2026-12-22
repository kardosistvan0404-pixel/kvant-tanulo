/* CFA Level I · Quantitative Methods · Reading 2: Time Value of Money in Finance
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, an, ap, sp, big, bigTex, linspace, root, bars, table } = KT.tools;
  const bond = (c, n, y, f = 1000) => { let s = f / Math.pow(1 + y, n); for (let t = 1; t <= n; t++) s += c / Math.pow(1 + y, t); return s; };

  // ---------- 1. Bond price as a stack of present values ----------
  function vizBond(root_) {
    const f = frame(root_, 'A bond is a bundle of single payments', 'Face value 1000 euros, one coupon a year. Each bar shows what one payment is worth today.');
    const c = slider(f.ctr, { label: 'Coupon rate', min: 0, max: 0.1, step: 0.005, value: 0.045, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Yield to maturity', min: -0.01, max: 0.14, step: 0.005, value: 0.06, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years to maturity', min: 1, max: 10, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const N = n.value, C = c.value * 1000, Y = y.value, pv = [], cf = [];
      for (let t = 1; t <= N; t++) { cf.push(C + (t === N ? 1000 : 0)); pv.push(cf[t - 1] / Math.pow(1 + Y, t)); }
      const mx = Math.max(...cf, ...pv, 1), PV = pv.reduce((a, b) => a + b, 0);
      f.plot.innerHTML = bars(cf.map((v, i) => ({ label: `Year ${i + 1}: ${n0(v)}`, w: pv[i] / mx * 100, color: i === N - 1 ? C1 : C3, text: n1(pv[i]) })));
      const xs = linspace(-0.01, 0.14, 60), box = document.createElement('div'); f.plot.appendChild(box);
      draw(box, { height: 300, x: { domain: [-0.01, 0.14], label: 'Yield to maturity', format: ap, ticks: 8 }, y: { domain: [Math.min(...xs.map(x => bond(C, N, x))) * 0.95, bond(C, N, -0.01) * 1.03], label: 'Price (euros)', format: an },
        legend: [{ label: 'Price of this bond', color: C1 }, { label: 'Face value', color: MUTED }],
        series: [{ type: 'hline', value: 1000 }, { type: 'line', data: xs.map(x => [x, bond(C, N, x)]), color: C1, width: 3, name: 'Price' }, { type: 'points', data: [[Y, PV]], color: C2, r: 7, name: 'Chosen yield' }] });
      f.out.innerHTML = `<span>Price: <b>${n2(PV)}</b></span><span>${Math.abs(PV - 1000) < 0.005 ? 'at par' : PV < 1000 ? 'below face value (discount)' : 'above face value (premium)'}</span><span>Share of the last payment: <b>${p0(pv[N - 1] / PV)}</b></span>`;
      const ann = Y === 0 ? N : (1 - Math.pow(1 + Y, -N)) / Y;
      explain(f.calc, [
        ['The coupons are an annuity:', Y === 0 ? T`${F(C, 0)}\cdot ${N} = ${F(C * N)}` : T`${F(C, 0)}\cdot \frac{1 - ${F(1 + Y, 3)}^{-${N}}}{${F(Y, 3)}} = ${F(C * ann)}`],
        ['The face value is a single payment:', T`\frac{1000}{${F(1 + Y, 3)}^{${N}}} = ${F(1000 / Math.pow(1 + Y, N))}`],
        ['The price is the sum of the two parts:', T`${F(C * ann)} + ${F(1000 / Math.pow(1 + Y, N))} = ${F(PV)}`],
        [Math.abs(c.value - Y) < 1e-9 ? 'The coupon rate equals the yield, so the price is exactly the face value.' : c.value < Y ? 'The coupon rate is below the yield investors require. They accept the bond only at a price below 1000.' : 'The coupon rate is above the yield investors require, so they are willing to pay more than 1000.', null],
      ]);
    }
    upd();
  }

  // ---------- 2. Loan repayment ----------
  function vizLoan(root_) {
    const f = frame(root_, 'Where does a loan payment go?', 'A loan repaid in equal yearly amounts. The payment never changes, but its split between interest and principal does.');
    const L = slider(f.ctr, { label: 'Loan (thousand euros)', min: 5, max: 100, step: 1, value: 24, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0.01, max: 0.15, step: 0.005, value: 0.07, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 2, max: 12, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const PV = L.value * 1000, R = r.value, N = n.value, A = PV * R / (1 - Math.pow(1 + R, -N)), rows = []; let b = PV, I = 0;
      for (let t = 1; t <= N; t++) { const i = b * R; I += i; rows.push([t, b, i, A - i, Math.max(0, b - (A - i))]); b -= A - i; }
      f.plot.innerHTML = `<div class="legend"><span><i style="background:${C2}"></i>Interest</span><span><i style="background:${C1}"></i>Principal repaid</span></div>` +
        `<div class="hbars">${rows.map(x => `<div class="hbar"><span>Year ${x[0]}</span><div class="hb-t" style="display:flex"><i style="width:${x[2] / A * 100}%;background:${C2};border-radius:0"></i><i style="width:${x[3] / A * 100}%;background:${C1};border-radius:0"></i></div><span class="hb-v">${p0(x[2] / A)}</span></div>`).join('')}</div>` +
        table(['Year', 'Opening debt', 'Interest', 'Principal', 'Closing debt'], rows.map(x => [x[0], big(x[1]), big(x[2]), big(x[3]), big(x[4])]));
      f.out.innerHTML = `<span>Yearly payment: <b>${big(A, 2)}</b></span><span>Total interest: <b>${big(I)}</b></span><span>The right-hand percentage is the interest share of the payment.</span>`;
      explain(f.calc, [
        ['The loan is the present value of the payments, so we solve the annuity formula for the payment:', T`A = \frac{${F(R, 3)}\cdot ${bigTex(PV)}}{1 - ${F(1 + R, 3)}^{-${N}}} = ${bigTex(A, 2)}`],
        ['In year 1 interest is charged on the whole debt:', T`${F(R, 3)}\cdot ${bigTex(PV)} = ${bigTex(PV * R, 2)}`],
        ['The rest of the payment reduces the debt:', T`${bigTex(A, 2)} - ${bigTex(PV * R, 2)} = ${bigTex(A - PV * R, 2)}`],
        ['Next year interest is charged on a smaller debt, so more of the same payment goes to principal. After the last payment nothing is owed.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Two-stage dividend growth ----------
  function vizDdm(root_) {
    const f = frame(root_, 'How much of the share price comes from the distant future?', 'Dividends grow fast for three years, then at a constant rate forever. The last dividend paid was 1.50 euros.');
    const g1 = slider(f.ctr, { label: 'Growth in years 1 to 3', min: -0.1, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const g2 = slider(f.ctr, { label: 'Growth afterwards', min: 0, max: 0.06, step: 0.005, value: 0.04, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Required return', min: 0.07, max: 0.15, step: 0.005, value: 0.1, format: p1 }, upd);
    function upd() {
      const val = (K) => { const D = [1, 2, 3].map(t => 1.5 * Math.pow(1 + g1.value, t)), P3 = D[2] * (1 + g2.value) / (K - g2.value); return { D, P3, pv: D.map((d, i) => d / Math.pow(1 + K, i + 1)).concat(P3 / Math.pow(1 + K, 3)) }; };
      const v = val(k.value), S = v.pv.reduce((a, b) => a + b, 0), xs = linspace(0.07, 0.15, 60), ys = xs.map(x => val(x).pv.reduce((a, b) => a + b, 0));
      draw(f.plot, { height: 330, x: { domain: [0.07, 0.15], label: 'Required return', format: ap, ticks: 8 }, y: { domain: [0, Math.max(...ys) * 1.05], label: 'Value of the share (euros)', format: an },
        legend: [{ label: 'Total value', color: C1 }, { label: 'Part from the first three dividends', color: C3 }],
        series: [{ type: 'line', data: xs.map((x, i) => [x, ys[i]]), color: C1, width: 3, name: 'Total value' }, { type: 'line', data: xs.map(x => [x, val(x).pv.slice(0, 3).reduce((a, b) => a + b, 0)]), color: C3, width: 2.5, name: 'First three dividends' }, { type: 'points', data: [[k.value, S]], color: C2, r: 7, name: 'Chosen required return' }] });
      f.out.innerHTML = `<span>Value today: <b>${n2(S)}</b></span><span>Terminal value as a share of it: <b>${p0(v.pv[3] / S)}</b></span>`;
      explain(f.calc, [
        ['The three dividends of the first stage:', v.D.map((d, i) => T`D_${i + 1} = ${F(d, 3)}`).join(T`,\quad `)],
        ['The value at the end of year 3 of everything that comes later. It uses the dividend of year 4:', T`P_3 = \frac{${F(v.D[2], 3)}\cdot ${F(1 + g2.value, 3)}}{${F(k.value, 3)} - ${F(g2.value, 3)}} = ${F(v.P3)}`],
        ['All four amounts are discounted to today:', T`${v.D.map((d, i) => T`\frac{${F(d, 3)}}{${F(1 + k.value, 3)}^${i + 1}}`).join(' + ')} + \frac{${F(v.P3)}}{${F(1 + k.value, 3)}^3} = ${F(S)}`],
        [`${p0(v.pv[3] / S)} of the value rests on the assumption about growth after year 3. Move that slider by one step and see how much more the price reacts than to the first slider.`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. What does the price assume? ----------
  function vizImpl(root_) {
    const f = frame(root_, 'What growth is hidden in the share price?', 'Read the chart backwards: find the market price on the vertical axis, and the curve shows the growth rate that justifies it.');
    const p = slider(f.ctr, { label: 'Market price', min: 20, max: 150, step: 1, value: 64, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Next dividend D₁', min: 1, max: 5, step: 0.02, value: 2.24, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Required return', min: 0.06, max: 0.14, step: 0.005, value: 0.085, format: p1 }, upd);
    function upd() {
      const K = k.value, g = K - d.value / p.value, gmax = K - d.value / 170, lo = Math.min(-0.02, g - 0.01), xs = linspace(lo, gmax, 90), hi = K - d.value / 170;
      draw(f.plot, { height: 330, autoFit: false, x: { domain: [lo, Math.ceil(hi * 100) / 100], label: 'Constant growth rate of dividends', format: ap, ticks: 8 }, y: { domain: [0, 170], label: 'Value of the share (euros)', format: an },
        legend: [{ label: 'Value for each growth rate', color: C1 }, { label: 'Market price', color: C2, point: true }],
        series: [{ type: 'hline', value: p.value }, { type: 'vline', value: g }, { type: 'line', data: xs.map(x => [x, d.value / (K - x)]), color: C1, width: 3, name: 'Value' }, { type: 'points', data: [[g, p.value]], color: C2, r: 7, name: 'Market price' }] });
      f.out.innerHTML = `<span>Dividend yield: <b>${p2(d.value / p.value)}</b></span><span>Implied growth: <b>${p2(g)}</b></span>`;
      explain(f.calc, [
        ['The dividend yield uses the next dividend:', T`\frac{D_1}{P_0} = \frac{${F(d.value)}}{${F(p.value, 0)}} = ${P(d.value / p.value)}`],
        ['The required return is the dividend yield plus growth, so growth is what is left:', T`g = ${P(K)} - ${P(d.value / p.value)} = ${P(g)}`],
        [g > 0.05 ? 'The market assumes growth above 5% forever. Few economies grow that fast in the long run, so either the growth will slow down later (use a multistage model), or the required return is really lower.' : g < 0 ? 'The price is so low that the market seems to expect shrinking dividends.' : 'A long-run rate of this size is compatible with normal growth of the economy including inflation.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Spot and forward rates ----------
  function vizFwd(root_) {
    const f = frame(root_, 'Two roads to the same date', 'Set the spot rates for one, two and three years. The forward rates are the ones that make both roads end with the same amount.');
    const s = [0.03, 0.038, 0.042].map((v, i) => slider(f.ctr, { label: `${i + 1}-year spot rate`, min: 0, max: 0.09, step: 0.001, value: v, format: p1 }, () => upd()));
    function upd() {
      const [a, b, c] = s.map(x => x.value), f1 = (1 + b) ** 2 / (1 + a) - 1, f2 = (1 + c) ** 3 / (1 + b) ** 2 - 1, step = (v, i) => [[i, v], [i + 1, v]], lo = Math.min(a, b, c, f1, f2, 0), hi = Math.max(a, b, c, f1, f2, 0.01);
      draw(f.plot, { height: 330, x: { domain: [0, 3], label: 'Years from today', format: an, ticks: 6 }, y: { domain: [lo - 0.003, hi + 0.012], label: 'Rate per year', format: ap },
        legend: [{ label: 'Rate for that single year', color: C2 }, { label: 'Spot rate to that date', color: C1, point: true }],
        series: [{ type: 'line', data: step(a, 0), color: C2, width: 4, name: 'Year 1 (spot)' }, { type: 'line', data: step(f1, 1), color: C2, width: 4, name: '1y1y forward' }, { type: 'line', data: step(f2, 2), color: C2, width: 4, name: '2y1y forward' }, { type: 'points', data: [[1, a], [2, b], [3, c]], color: C1, r: 6, name: 'Spot rate' }] });
      f.out.innerHTML = `<span>1y1y: <b>${p2(f1)}</b></span><span>2y1y: <b>${p2(f2)}</b></span><span>1y2y (two years, starting in one): <b>${p2(Math.sqrt((1 + c) ** 3 / (1 + a)) - 1)}</b></span>`;
      explain(f.calc, [
        ['Two years at the two-year rate must equal one year at the one-year rate, then one more year:', T`1y1y = \frac{${F(1 + b, 3)}^2}{${F(1 + a, 3)}} - 1 = ${P(f1)}`],
        ['The third year in the same way:', T`2y1y = \frac{${F(1 + c, 3)}^3}{${F(1 + b, 3)}^2} - 1 = ${P(f2)}`],
        ['Check by linking the three single years:', T`${F(1 + a, 4)}\cdot ${F(1 + f1, 4)}\cdot ${F(1 + f2, 4)} = ${F((1 + c) ** 3, 4)} = ${F(1 + c, 3)}^3`],
        [b > a ? 'The two-year rate is an average of the first year and the forward year. The average is above the first year, so the forward must be even higher.' : b < a ? 'The two-year rate is below the one-year rate, so the second year must earn less than both: the forward is the lowest.' : 'With equal spot rates the forward is the same rate too.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Forward exchange rate ----------
  function vizFx(root_) {
    const f = frame(root_, 'Which forward rate leaves no free profit?', 'The exchange rate is quoted in dollars per euro (USD/EUR). We start with no money of our own and borrow 1 million dollars for one year.');
    const S = slider(f.ctr, { label: 'Spot rate', min: 0.9, max: 1.4, step: 0.01, value: 1.1, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Dollar interest rate', min: 0, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Euro interest rate', min: 0, max: 0.1, step: 0.0025, value: 0.025, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Quoted forward rate, relative to fair', min: -0.03, max: 0.03, step: 0.001, value: 0.015, format: sp(p1) }, upd);
    function upd() {
      const Fw = S.value * (1 + a.value) / (1 + b.value), Q = Fw * (1 + q.value), eur = 1e6 / S.value, end = eur * (1 + b.value), usd = end * Q, debt = 1e6 * (1 + a.value), pr = usd - debt;
      const mx = Math.max(usd, debt);
      f.plot.innerHTML = bars([{ label: 'Dollars received', w: usd / mx * 100, color: C3, text: big(usd / 1000) + 'k' }, { label: 'Dollar debt due', w: debt / mx * 100, color: C2, text: big(debt / 1000) + 'k' }]);
      f.out.innerHTML = `<span>Fair forward: <b>${n4(Fw)}</b></span><span>Quoted forward: <b>${n4(Q)}</b></span><span>${Math.abs(pr) < 1 ? 'No arbitrage' : pr > 0 ? `Riskless profit: <b>${big(pr)} dollars</b>` : `This direction loses ${big(-pr)} dollars. Do the reverse: borrow euros.`}</span>`;
      explain(f.calc, [
        ['The fair forward rate comes from the two interest rates. The price currency (dollar) goes on top:', T`F = ${F(S.value)}\cdot \frac{${F(1 + a.value, 4)}}{${F(1 + b.value, 4)}} = ${F(Fw, 4)}`],
        ['Today: borrow dollars, change them to euros at the spot rate, and deposit them:', T`\frac{1{,}000{,}000}{${F(S.value)}}\cdot ${F(1 + b.value, 4)} = ${bigTex(end)}\ \text{euros in one year}`],
        ['The euros were sold forward today at the quoted rate:', T`${bigTex(end)}\cdot ${F(Q, 4)} = ${bigTex(usd)}\ \text{dollars}`],
        ['Repay the dollar loan with interest:', T`${bigTex(usd)} - ${bigTex(debt)} = ${bigTex(pr)}\ \text{dollars}`],
        [Math.abs(pr) < 1 ? 'At the fair forward rate the two roads end with the same amount.' : 'Such profits attract traders. Their own buying and selling pushes the forward rate back to the fair value.', null],
      ]);
    }
    upd();
  }

  // ---------- 7. One-period option ----------
  function vizOpt(root_) {
    const f = frame(root_, 'Make a riskless portfolio, then read off the option price', 'We buy h shares and write one call option. The right h makes the portfolio worth the same in both states.');
    const X = slider(f.ctr, { label: 'Exercise price', min: 64, max: 100, step: 1, value: 84, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Share price after a rise', min: 82, max: 120, step: 1, value: 96, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Share price after a fall', min: 50, max: 78, step: 1, value: 68, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.02, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const cu = Math.max(u.value - X.value, 0), cd = Math.max(d.value - X.value, 0), h = (cu - cd) / (u.value - d.value), V1 = h * d.value - cd, V0 = V1 / (1 + r.value), c0 = h * 80 - V0;
      f.plot.innerHTML = table(['', 'Today', 'Price rises', 'Price falls'], [['Share', '80.00', n2(u.value), n2(d.value)], ['Call option', n2(c0), n2(cu), n2(cd)], [`${n3(h)} shares bought`, n2(h * 80), n2(h * u.value), n2(h * d.value)], ['One call written', n2(-c0), n2(-cu), n2(-cd)], ['Portfolio', n2(V0), n2(h * u.value - cu), n2(V1)]], [4]);
      f.out.innerHTML = `<span>Hedge ratio: <b>${n3(h)}</b></span><span>Call price: <b>${n2(c0)}</b></span>`;
      explain(f.calc, [
        ['The hedge ratio is the range of option values divided by the range of share prices:', T`h = \frac{${F(cu, 0)} - ${F(cd, 0)}}{${F(u.value, 0)} - ${F(d.value, 0)}} = ${F(h, 4)}`],
        ['The portfolio is then worth the same in both states:', T`${F(h, 4)}\cdot ${F(u.value, 0)} - ${F(cu, 0)} = ${F(h, 4)}\cdot ${F(d.value, 0)} - ${F(cd, 0)} = ${F(V1)}`],
        ['A certain amount is discounted at the risk-free rate:', T`V_0 = \frac{${F(V1)}}{${F(1 + r.value, 3)}} = ${F(V0)}`],
        ['The portfolio cost h shares less the option premium received:', T`c_0 = ${F(h, 4)}\cdot 80 - ${F(V0)} = ${F(c0)}`],
        [cu === 0 ? 'The option never pays, so it is worth nothing.' : 'Nowhere did we ask how likely the rise is. Raise the upper price and the option becomes more valuable, because the range of outcomes is wider.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1/tvm',
    kicker: 'CFA Level I · Quantitative Methods · Reading 2',
    title: 'Time Value of Money in Finance',
    lead: 'One idea prices almost everything in finance: a future payment is worth what it costs to reproduce it today. This chapter uses that idea on bonds and shares, turns it around to ask what a market price assumes, and ends with forward rates, exchange rates and a first option price.',
    tex: T`PV = \sum_{t=1}^{n}\frac{\htmlClass{c-beta}{CF_t}}{\htmlClass{c-prem}{(1+r)^t}}`,
    legend: [['c-beta', 'what will be paid'], ['c-prem', 'price of waiting and risk']],
    story: [
      ['tv-bond', '<rect x="14" y="34" width="12" height="22" rx="2" fill="currentColor"/><rect x="36" y="36" width="12" height="20" rx="2" fill="currentColor" opacity=".8"/><rect x="58" y="38" width="12" height="18" rx="2" fill="currentColor" opacity=".6"/><rect x="80" y="8" width="16" height="48" rx="2" fill="var(--hero-accent)"/>', 'Bonds', 'Known payments'],
      ['tv-eq', '<path d="M10 54 C40 50 70 40 110 8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 54 H110" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="6 4"/>', 'Shares', 'Payments that grow'],
      ['tv-impl', '<path d="M100 18 H30 V50" fill="none" stroke="currentColor" stroke-width="3"/><path d="M22 42 L30 52 L38 42" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="100" cy="18" r="7" fill="var(--hero-accent)"/>', 'Backwards', 'What does the price assume?'],
      ['tv-add', '<path d="M12 32 Q60 -8 108 32" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 32 Q36 56 60 32 Q84 56 108 32" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Two roads', 'No arbitrage'],
    ],
    secs: [
      ['tv-theory', 'Theory', 'Theory: why is later money worth less?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Present value and future value</b><i>PV, FV</i><p>The same money at two dates. Moving forward in time multiplies by $(1+r)$ for every period, moving back divides by it.</p></div>
  <div><b>Discount rate</b><p>The return available elsewhere at the same risk and maturity. If money can earn 5%, nobody pays 100 today for 100 next year.</p></div>
  <div><b>Bond</b><p>A tradable loan. The issuer promises fixed payments. The <b>face value</b> (par) is repaid at the end, and the <b>coupon</b> is the regular interest.</p></div>
  <div><b>Yield to maturity</b><i>YTM</i><p>The single discount rate at which the present value of a bond’s promised payments equals its price. It is an internal rate of return.</p></div>
  <div><b>Annuity and perpetuity</b><p>An annuity is a series of equal payments at equal intervals. A perpetuity is an annuity that never ends.</p></div>
  <div><b>Dividend</b><p>The part of profit a company pays to shareholders. It is not promised: management decides each time.</p></div>
  <div><b>Arbitrage</b><p>A certain profit with no risk and no money of one’s own. In a working market it disappears within moments, because everyone wants it.</p></div>
  <div><b>Replication</b><p>Building the payments of one security from others. If the payments match in every situation, the prices must match too.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Merchants were calculating compound interest long before modern finance. <b>Fibonacci</b>’s <i>Liber Abaci</i> (1202) already compared payment streams by bringing them to one date. In 1938 <b>John Burr Williams</b> argued that a share is worth the present value of its future dividends. <b>Myron Gordon</b> made the version with constant growth popular around 1960, and it still carries his name. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: only money at the same date can be added</h3>
<p>One hundred euros today and one hundred euros in three years are as different as euros and dollars. Before adding them we must convert them, and the exchange rate between dates is $(1+r)^t$. Every formula in this chapter is this conversion, repeated and then simplified.</p>
$$FV = PV(1+r)^t \quad\Longleftrightarrow\quad PV = \frac{FV}{(1+r)^t}$$
<p>With continuous compounding interest is added at every instant, and the factor becomes an exponential: $PV = FV\,e^{-rt}$.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. One rate for all dates.</b> We discount every payment with the same $r$. In reality one-year and ten-year money have different prices. This is acceptable for a summary number such as the yield to maturity, and it is relaxed later with spot rates.</p>
<p><b>2. Coupons are reinvested at the yield.</b> Buying at a 6% yield earns exactly 6% a year only if the bond is held to maturity, the issuer pays, and each coupon is reinvested at 6%.</p>
<p><b>3. Growth stays below the required return.</b> The constant growth formula only works if $k_e \gt g_c$. Otherwise each dividend would be worth more than the one before it, and the sum would never settle.</p>
<p><b>4. Payments come at the end of the period.</b> If the first payment is made today, the annuity is worth more, by one factor of $(1+r)$.</p>
<p><b>5. No trading costs and one rate for borrowing and lending.</b> The no-arbitrage argument needs both. In real markets there is therefore not one fair forward price but a narrow band around it.</p>
</div>`],
      ['tv-bond', 'Bonds and loans', 'Bonds: known payments, unknown price', T`
<h3>Zero-coupon bond: one payment</h3>
<p>The simplest case. The investor pays less than the face value and receives the face value at maturity. The difference is the interest.</p>
$$P = \frac{FV}{(1+r)^n} = \frac{1000}{1.035^8} = 759.41$$
<p>The bond matures in 8 years and yields 3.5%. The buyer pays 759.41 and earns 240.59 of interest, all of it on the last day.</p>
<div class="box warn"><p><b>The yield can be negative.</b> At −0.4% the same bond costs $1000/0.996^8 = 1032.58$, more than it will ever pay back. Between 2014 and 2022 this really happened with several European government bonds. Large investors accepted it because storing huge amounts of cash safely also costs money.</p></div>
<h3>Coupon bond: an annuity plus one payment</h3>
<p>Take a six-year bond with a face value of 1000 and a yearly coupon of 4.5%. The coupon rate is used for one thing only, to find the size of the coupon: 45 euros. The yield is used for one thing only, to discount. At a yield of 6%:</p>
<deal bond>
$$P = \sum_{t=1}^{6}\frac{45}{1.06^t} + \frac{1000}{1.06^6} = 926.24$$
<div class="fcard wide"><span class="flabel">Coupon rate against yield</span><p>coupon rate &lt; yield → price below par (<b>discount</b>)<br>coupon rate = yield → price at par<br>coupon rate &gt; yield → price above par (<b>premium</b>)</p></div>
<viz bond>
<div class="box key"><p><b>Price and yield always move in opposite directions.</b> The payments are fixed. If investors want a higher return on fixed payments, the only thing that can change is what they pay for them.</p></div>
<h3>Perpetual bond</h3>
<p>Some bonds never mature. If a perpetual bond pays 40 euros a year and investors require 5%, its value is $40/0.05 = 800$. You can check it the other way round: 800 euros invested at 5% pay exactly 40 euros a year without ever touching the capital.</p>
$$PV = \frac{PMT}{r}$$
<details class="derive"><summary>Derivation: perpetuity and annuity</summary>
<p>Write the perpetuity, multiply it by $(1+r)$, and compare the two lines:</p>
$$PV = \frac{A}{1+r} + \frac{A}{(1+r)^2} + \cdots$$
$$(1+r)PV = A + \frac{A}{1+r} + \frac{A}{(1+r)^2} + \cdots$$
<p>The second line is the first one plus $A$. Subtracting leaves $r\cdot PV = A$, so $PV = A/r$.</p>
<p>An annuity of $n$ payments is a perpetuity starting now, minus a perpetuity that starts after year $n$. The second is worth $A/r$ at year $n$, so it is discounted by $n$ years:</p>
$$PV = \frac{A}{r} - \frac{A}{r}\cdot\frac{1}{(1+r)^n} = A\cdot\frac{1 - (1+r)^{-n}}{r}$$
<p>This is already cash flow additivity, the subject of the last part of the chapter.</p></details>
<h3>Amortizing loan: the annuity in reverse</h3>
<p>With an ordinary bond the whole principal is repaid at the end. An <b>amortizing</b> loan, such as a mortgage, has equal payments that contain both interest and a piece of the principal. The present value is known (the loan), and we look for the payment:</p>
$$A = \frac{r\cdot PV}{1 - (1+r)^{-n}} = \frac{0.07\cdot 24{,}000}{1 - 1.07^{-5}} = 5853.38$$
<viz loan>`],
      ['tv-eq', 'Shares', 'Shares: payments that never end and may grow', T`
<p>A share differs from a bond in two ways: it does not mature, and its payments are not promised. We still discount the expected payments, but the rate is now the <b>required return on equity</b> $k_e$, which includes a reward for the uncertainty.</p>
<h3>Preferred shares</h3>
<p>A preferred share pays a fixed dividend, given as a percentage of its par value. It is valued like a perpetuity. A share with a par value of 100 pays 6.50 a year. At a required return of 8%:</p>
$$V_0 = \frac{D_p}{k_p} = \frac{6.50}{0.08} = 81.25$$
<p>Notice the same split as with bonds: the 6.5% on the certificate sets the payment, the 8% sets the value.</p>
<h3>Common shares: three assumptions about growth</h3>
<div class="tiles">
  <div class="tile t1"><b>No growth</b><p>The dividend stays the same forever. Same formula as for a preferred share: $V_0 = D/k_e$.</p></div>
  <div class="tile t2"><b>Constant growth</b><p>The dividend grows by the same percentage every year. This is the Gordon growth model.</p></div>
  <div class="tile t3"><b>Changing growth</b><p>A fast (or weak) period first, then constant growth. This is a multistage dividend discount model.</p></div>
</div>
<div class="fcard wide"><span class="flabel">Gordon growth model</span>$$V_0 = \frac{D_1}{k_e - g_c}$$<p class="small">$D_1$ is the <b>next</b> dividend, not the last one. If only $D_0$ is given, then $D_1 = D_0(1+g_c)$.</p></div>
<p>If the next dividend is 2.10, growth is 4% and the required return is 9%, the value is $2.10/(0.09 - 0.04) = 42$ euros.</p>
<details class="derive"><summary>Derivation: why does the growth rate appear with a minus sign?</summary>
<p>Dividends grow by the factor $1 + g_c$ and are discounted by $1 + k_e$, so each present value is the previous one times the same ratio $q = \frac{1+g_c}{1+k_e}$. The sum is a geometric series:</p>
$$V_0 = \frac{D_1}{1+k_e}\big(1 + q + q^2 + \cdots\big) = \frac{D_1}{1+k_e}\cdot\frac{1}{1 - q}$$
<p>Since $1 - q = \frac{k_e - g_c}{1 + k_e}$, the factor $1 + k_e$ cancels and $D_1/(k_e - g_c)$ remains. The series only has a finite sum if $q \lt 1$, that is, if $g_c \lt k_e$.</p>
<p><b>In plain words:</b> growth partly undoes discounting. It is as if we valued a constant dividend at the lower rate $k_e - g_c$.</p></details>
<h3>Multistage model in four steps</h3>
<p>The last dividend was 1.50. It is expected to grow by 12% a year for three years and by 4% after that. The required return is 10%.</p>
<deal ms>
<ol class="steps">
<li><b>Dividends of the first stage</b>$$D_1 = 1.680$$$$D_2 = 1.882$$$$D_3 = 2.107$$</li>
<li><b>First dividend of the constant stage</b>$$D_4 = 2.107\cdot 1.04 = 2.192$$</li>
<li><b>Terminal value</b><p>The Gordon formula always gives a value <b>one period before</b> the dividend used in it. With $D_4$ on top we get the value at year 3.</p>$$P_3 = \frac{2.192}{0.10 - 0.04} = 36.53$$</li>
<li><b>Discount everything to today</b>$$V_0 = \frac{1.680}{1.1} + \frac{1.882}{1.1^2} + \frac{2.107 + 36.53}{1.1^3} = 32.11$$</li>
</ol>
<viz ddm>
<div class="box warn"><p><b>The classic mistake</b> is to discount $P_3$ by four years because it contains $D_4$. It is a value at the end of year 3, so it is discounted by three.</p></div>`],
      ['tv-impl', 'Implied return and growth', 'Backwards: what does the price assume?', T`
<p>So far we knew the rate and looked for the price. On a market it is usually the other way round: the price is on the screen, and we ask what return it offers.</p>
<h3>Implied return of a bond</h3>
<p><b>Zero-coupon bond.</b> There is one unknown and a simple root. A bond that pays 1000 in nine years costs 720:</p>
$$r = \left(\frac{FV}{PV}\right)^{1/n} - 1 = \left(\frac{1000}{720}\right)^{1/9} - 1 = 3.72\%$$
<p><b>Coupon bond.</b> Here the unknown appears in every term, and there is no formula. The calculator searches for it. If the price of our six-year 4.5% bond falls from 926.24 to 900, its yield rises from 6% to 6.57%.</p>
<table class="t"><tr><th>Keys (TI BA II Plus)</th><th>What it does</th></tr>
<tr><td><code>2ND</code> <code>P/Y</code> <code>1</code> <code>ENTER</code> <code>2ND</code> <code>QUIT</code></td><td>one period per year, check it before the exam</td></tr>
<tr><td><code>2ND</code> <code>CLR TVM</code></td><td>clear old data</td></tr>
<tr><td><code>6</code> <code>N</code></td><td>number of payments</td></tr>
<tr><td><code>900</code> <code>+/−</code> <code>PV</code></td><td>the price is an outflow, so negative</td></tr>
<tr><td><code>45</code> <code>PMT</code>, <code>1000</code> <code>FV</code></td><td>coupons and face value are inflows</td></tr>
<tr><td><code>CPT</code> <code>I/Y</code></td><td>6.57</td></tr></table>
<p class="small">The calculator reports an error if the price and the payments have the same sign: nobody would be paying for what is received.</p>
<h3>Implied return and growth of a share</h3>
<p>We rearrange the Gordon model. This gives two useful readings of the same equation:</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Implied required return</span>$$k_e = \frac{D_1}{V_0} + g_c$$<p class="small">Dividend yield plus growth.</p></div>
<div class="fcard"><span class="flabel">Implied growth</span>$$g_c = k_e - \frac{D_1}{V_0}$$<p class="small">Required return less dividend yield.</p></div>
</div>
<p>A share costs 64, and the next dividend is expected to be 2.24. If growth is 5%, the implied return is $2.24/64 + 0.05 = 8.5\%$. If instead we are sure of a required return of 8.5%, the price implies 5% growth forever.</p>
<viz impl>
<h3>How is this used in practice?</h3>
<ol class="steps">
<li><b>Take the price as given</b><span class="who">analyst</span><p>The analyst does not start by claiming that the market is wrong.</p></li>
<li><b>Work out what it assumes</b><span class="who">analyst</span><p>Usually the implied growth rate, because the required return is easier to estimate from other shares.</p></li>
<li><b>Compare it with something real</b><span class="who">analyst</span><p>Long-run growth of the economy, the industry, the company’s own past. Growth above the growth of the whole economy cannot last forever, because the company would become larger than the economy.</p></li>
<li><b>Decide</b><span class="who">portfolio manager</span><p>If the assumption looks too optimistic, the share is expensive. If it looks too gloomy, it may be a chance to buy.</p></li>
</ol>`],
      ['tv-add', 'Additivity and no arbitrage', 'Cash flow additivity: cut, move, add', T`
<div class="fcard wide"><span class="flabel">Cash flow additivity principle</span><p>The present value of a series of payments equals the sum of the present values of its parts, however we cut it up.</p></div>
<p>A security pays 200, 200, 500 and 200 at the end of the next four years, and the discount rate is 6%. Discounting four payments one by one works. It is quicker to see an annuity of 200 plus a single extra 300 in year 3:</p>
<deal add>
$$\underbrace{200\cdot\frac{1 - 1.06^{-4}}{0.06}}_{693.02} + \underbrace{\frac{300}{1.06^3}}_{251.89} = 944.91$$
<p>This looks like a calculation trick, but it is more than that. If someone sold the package for 930 while its parts trade for 944.91, we could buy the package, sell the parts, and keep the difference without any risk. Everyone would do it, and the two prices would meet. This is the <b>no-arbitrage condition</b>, or the <b>law of one price</b>: two securities with identical future payments in every situation must have the same price today.</p>
<div class="box key"><p><b>Why is this so powerful?</b> Because we can price something new without any forecast. It is enough to build the same payments from things whose price is already known. The next three parts do exactly this.</p></div>`],
      ['tv-fwd', 'Forward interest rates', 'First use: forward interest rates', T`
<p>A <b>spot rate</b> $S_n$ is the yearly rate for money lent today for $n$ years. A <b>forward rate</b> is fixed today for a loan that starts later. The notation tells us when it starts and how long it lasts: <b>2y1y</b> starts in two years and lasts one, <b>3y2y</b> starts in three years and lasts two.</p>
<p>There are two ways to invest until the end of year 2: buy a two-year bond, or buy a one-year bond and fix today the rate for the second year. Neither carries any risk and both end on the same day, so they must pay the same:</p>
<deal fwd>
$$(1 + S_2)^2 = (1 + S_1)(1 + 1y1y)$$
<p>With $S_1 = 3\%$ and $S_2 = 3.8\%$:</p>
$$1y1y = \frac{1.038^2}{1.03} - 1 = 4.61\%$$
<p>A quick check by thinking: the two-year rate is roughly the average of the two single years. If the average is 3.8 and the first is 3, the second must be about 4.6.</p>
<viz fwd>
<div class="box warn"><p><b>A forward rate is not a forecast.</b> It is a rate at which we can really lock in a loan today. It equals the market’s expectation only if investors ask for no premium for tying up money longer.</p></div>`],
      ['tv-fx', 'Forward exchange rates', 'Second use: forward exchange rates', T`
<p>An exchange rate of 1.10 USD/EUR means that one euro costs 1.10 dollars. The currency on top (dollar) is the <b>price currency</b>, the one below (euro) is the <b>base currency</b>. A <b>forward exchange rate</b> is agreed today for an exchange on a later date.</p>
<p>Again there are two roads. Someone with dollars can deposit them at home for a year. Or they can change them to euros, deposit the euros, and sell the final euro amount forward today. Both are free of exchange rate risk, so both must end with the same number of dollars:</p>
<deal fx>
<div class="fcard wide"><span class="flabel">No-arbitrage forward rate (price / base)</span>$$\frac{F}{S} = \frac{1 + r_{\text{price}}}{1 + r_{\text{base}}}$$</div>
<p>If the dollar rate is 4.5% and the euro rate 2.5%:</p>
$$F = 1.10\cdot\frac{1.045}{1.025} = 1.1215$$
<p>The euro is 1.95% more expensive forward than spot, close to the 2% interest difference. <b>The currency with the lower interest rate is worth more forward.</b> This makes up for its lower interest, so nobody gains simply by moving money to where rates are higher.</p>
<viz fx>`],
      ['tv-opt', 'A first option price', 'Third use: a first option price', T`
<p>A <b>call option</b> gives its owner the right, but not the duty, to buy an asset later at a fixed <b>exercise price</b>. A <b>put option</b> is the right to sell. The owner uses the right only if it pays, so the value at expiry cannot be negative. An option that would pay if exercised now is <b>in the money</b>, otherwise it is <b>out of the money</b>.</p>
<p>Can we discount the expected payment? There are two problems: we do not know the probabilities, and we do not know the right discount rate for such a risky payment. Replication avoids both.</p>
<deal tree>
<ol class="steps">
<li><b>Set up the two states</b><p>The share is at 80 and will be either 96 or 68 in one period. The call has an exercise price of 84, so it will be worth $c_1^u = 12$ or $c_1^d = 0$. The risk-free rate is 2% per period.</p></li>
<li><b>Find the hedge ratio</b><p>We buy $h$ shares and write one call. We want the same value in both states: $96h - 12 = 68h - 0$.</p>$$h = \frac{c_1^u - c_1^d}{S_1^u - S_1^d} = \frac{12}{28} = 0.4286$$</li>
<li><b>Discount the certain value</b><p>The portfolio will be worth $0.4286\cdot 68 = 29.14$ whatever happens. A certain payment earns the risk-free rate.</p>$$V_0 = \frac{29.14}{1.02} = 28.57$$</li>
<li><b>Read off the option price</b><p>We paid for the shares and received the premium, so $V_0 = hS_0 - c_0$.</p>$$c_0 = 0.4286\cdot 80 - 28.57 = 5.71$$</li>
</ol>
<viz opt>
<div class="box key"><p><b>The probability of a rise is not needed.</b> If more people expected the share to rise, its price today would already be higher than 80. The probability is hidden in the share price, and given that price the option follows from arbitrage alone.</p></div>`],
    ],
    deals: {
      bond: { type: 'cf', n: 6, rowH: 150, ticks: ['today', '1', '2', '3', '4', '5', '6'], right: 80, aria: 'Cash flows of a coupon bond', rows: [{ name: 'Bond investor', sub: '6-year, 4.5%', flows: [{ t: 0, v: -926.24, text: '−926.24 price' }, ...[1, 2, 3, 4, 5].map(t => ({ t, v: 45, text: '+45' })), { t: 6, v: 1045, text: '+1045' }] }],
        caption: 'Down is money paid, up is money received. The price is the amount at which the present values of the six arrows add up to exactly the arrow pointing down.' },
      ms: { type: 'cf', n: 5, rowH: 150, ticks: ['today', '1', '2', '3', '4', '5 …'], right: 90, aria: 'Timeline of the multistage model', rows: [{ name: 'Dividends', sub: 'not to scale', flows: [{ t: 1, v: 14, text: '1.680' }, { t: 2, v: 18, text: '1.882' }, { t: 3, v: 24, text: '2.107' }, { t: 4, v: 26, text: '2.192', color: 'c1' }, { t: 5, v: 28, text: '2.279 …', color: 'c1' }, { t: 3, v: -30, text: 'P₃ = 36.53 stands for everything after year 3', color: 'c1' }] }],
        caption: 'Green: fast growth, valued one by one. Blue: constant growth, collected into a single value at year 3 (shown below the line only to keep it apart from the dividend).' },
      add: { type: 'cf', n: 4, rowH: 105, ticks: ['today', '1', '2', '3', '4'], right: 70, aria: 'Splitting a cash flow series', rows: [{ name: 'Original', flows: [200, 200, 500, 200].map((v, i) => ({ t: i + 1, v, text: '' + v })) }, { name: 'Annuity', flows: [200, 200, 200, 200].map((v, i) => ({ t: i + 1, v, text: '' + v, color: 'c1' })) }, { name: 'Single extra', flows: [{ t: 3, v: 300, text: '300', color: 'c4' }] }],
        caption: 'The second and third rows add up to the first at every date, so their present values must also add up to the present value of the first.' },
      fwd: { type: 'cf', n: 2, rowH: 120, ticks: ['today', 'end of year 1', 'end of year 2'], right: 100, aria: 'Two ways to invest for two years', rows: [{ name: 'Road A', sub: '2-year bond', flows: [{ t: 0, v: -100, text: '−100' }, { t: 2, v: 107.74, text: '+107.74' }] }, { name: 'Road B', sub: '1 year + forward', flows: [{ t: 0, v: -100, text: '−100' }, { t: 1, v: 60, text: '103 rolled over', color: 'muted' }, { t: 2, v: 107.74, text: '+107.74' }] }],
        caption: 'On road B the 103 euros are lent again at once at 4.61%, a rate already agreed today: 103 · 1.0461 = 107.74.' },
      fx: { w: 720, h: 270, aria: 'Two ways to hold dollars for a year', nodes: { A: { x: 130, y: 55, label: 'Dollars today', sub: '1.00 USD', kind: 'me', w: 170 }, B: { x: 590, y: 55, label: 'Dollars in one year', sub: '1.045 USD', kind: 'me', w: 180 }, C: { x: 130, y: 215, label: 'Euros today', sub: '0.9091 EUR', kind: 'bank', w: 170 }, D: { x: 590, y: 215, label: 'Euros in one year', sub: '0.9318 EUR', kind: 'bank', w: 180 } },
        edges: [{ from: 'A', to: 'B', label: 'deposit at 4.5%', color: 'c1' }, { from: 'A', to: 'C', label: 'spot 1.10', color: 'c3' }, { from: 'C', to: 'D', label: 'deposit at 2.5%', color: 'c3', side: -1 }, { from: 'D', to: 'B', label: 'forward 1.1215', color: 'c3', side: -1 }],
        caption: 'The blue road stays in dollars. The green road goes through euros. The forward rate is the only number that can adjust, so it takes the value at which both roads arrive at 1.045 dollars.' },
      tree: { w: 720, h: 235, aria: 'One-period binomial tree', nodes: { O: { x: 130, y: 118, label: 'Today', sub: 'share 80, call ?', w: 170 }, U: { x: 560, y: 50, label: 'Rise', sub: 'share 96, call 12', kind: 'me', w: 190 }, D: { x: 560, y: 186, label: 'Fall', sub: 'share 68, call 0', kind: 'mkt', w: 190 } },
        edges: [{ from: 'O', to: 'U', label: '+20%', color: 'c3', side: -1 }, { from: 'O', to: 'D', label: '−15%', color: 'c2', side: 1 }],
        caption: 'The binomial model allows only two outcomes. This is a strong simplification for one step, but many small steps come close to real price movements.' },
    },
    viz: { bond: vizBond, loan: vizLoan, ddm: vizDdm, impl: vizImpl, fwd: vizFwd, fx: vizFx, opt: vizOpt },
    qa: [
      ['Why does the price of a bond fall when its yield rises?', T`Because the promised payments are fixed. The yield is the rate at which they are discounted, so a higher yield makes every present value smaller, and the price is their sum. In economic terms: if new bonds offer 6% and an old one pays coupons of only 4.5%, nobody buys the old one at par. Its price must fall until the buyer also earns 6%. Example: our six-year 4.5% bond is worth 1000 at a yield of 4.5%, but only 926 at 6%. The relationship is certain for ordinary fixed-rate bonds. It is weaker for floating-rate bonds, whose coupons adjust.`, ['fixed payments', 'present value of each payment falls', 'numerical example', 'not for floating coupons']],
      ['Explain the difference between coupon rate and yield to maturity.', T`The <b>coupon rate</b> is written in the bond contract and sets the size of the payments in money. It normally never changes. The <b>yield to maturity</b> is set by the market through the price: it is the single discount rate at which the present value of the promised payments equals the price. When a bond is issued the two are usually close, so the bond sells near par. Later the yield moves with market rates and with the issuer’s credit quality, and the price moves away from par. The yield is the investor’s real return only if the bond is held to maturity, does not default, and the coupons are reinvested at the same rate.`, ['contract against market', 'payments against discounting', 'par, discount, premium', 'conditions for earning the yield']],
      ['Why must the growth rate in the Gordon model be lower than the required return?', T`Mathematically, each dividend’s present value is the previous one times $(1+g_c)/(1+k_e)$. If growth is not below the required return, this ratio is at least one, the terms do not shrink, and the infinite sum has no finite value. The formula would then give a negative or undefined number. Economically, a company growing faster than the required return forever would soon be larger than the whole economy. High growth is possible for a few years, and the multistage model exists for exactly this case: value the fast years one by one, and use constant growth only for the mature period.`, ['ratio below one', 'finite sum', 'economic limit', 'multistage as the solution']],
      ['A share looks expensive. How can the dividend discount model help without forecasting growth yourself?', T`Turn the model around. Take the market price as given, estimate the required return, and calculate the implied growth, $g_c = k_e - D_1/V_0$. Then ask whether this growth is believable. If a price of 64 and a dividend of 2.24 imply 5% a year forever, while the industry has grown at 2%, the price rests on an optimistic assumption. The method does not prove that the share is overpriced. The required return is also an estimate, and a mistake of one percentage point in it moves the implied growth by exactly one percentage point.`, ['price as an input', 'implied growth', 'comparison with a real benchmark', 'sensitivity to the required return']],
      ['What is the cash flow additivity principle, and how does it lead to the no-arbitrage condition?', T`Present values at the same date can be added, so the value of a series equals the sum of the values of its parts. It follows that two portfolios with identical payments in every situation have identical present values. If their market prices differed, one could buy the cheaper and sell the dearer. The future payments would cancel, and the price difference would be a riskless profit today. Traders doing this push the two prices together. The conclusion needs the payments to match in <b>all</b> states, not only on average, and it assumes low trading costs.`, ['value of the parts', 'identical payments in all states', 'buy cheap, sell dear', 'trading costs']],
      ['Is the forward interest rate the market’s forecast of the future spot rate?', T`Not necessarily. The forward rate follows from today’s spot rates by arbitrage: $(1+S_2)^2 = (1+S_1)(1+1y1y)$. It is the rate that can be locked in now, whatever anybody expects. It would equal the expected future rate only if investors were indifferent between short and long bonds. If they ask for a maturity premium, long rates are higher and the forward rate is above the expected spot rate. The forward rate is therefore a break-even point: whoever expects a higher rate than the forward should keep their money short.`, ['follows from arbitrage', 'can be locked in', 'maturity premium', 'break-even interpretation']],
      ['Dollar interest rates are higher than euro rates. Should investors move their money to dollars?', T`Not for that reason alone, if the exchange rate risk is hedged. The forward exchange rate is set so that the higher interest is exactly lost on the exchange: the dollar is cheaper forward than spot. A euro investor who buys dollars, deposits them and sells them forward ends up with the euro interest rate. Without the hedge there can be a gain, but then it comes from taking currency risk, not from the interest difference itself. If the forward rate did not reflect the interest difference, there would be an arbitrage opportunity, which banks would remove quickly.`, ['forward discount of the high-rate currency', 'hedged return is the same', 'unhedged is a risky position', 'arbitrage enforces the relation']],
      ['Why can we discount the hedged option portfolio at the risk-free rate, although shares are risky?', T`Because the combination is not risky. The number of shares is chosen so that the gain on the shares and the loss on the written option cancel, and the portfolio has the same value after a rise and after a fall. A certain payment must earn the risk-free rate, otherwise borrowing against it (or lending through it) would give a riskless profit. This is why neither the probability of a rise nor the investor’s attitude to risk appears in the price. In reality there are more than two outcomes, so the hedge has to be adjusted again and again, which is possible only approximately.`, ['hedge ratio removes the risk', 'certain payment, risk-free rate', 'no probability needed', 'continuous adjustment in reality']],
    ],
    probs: [
      ['Coupon bond', 'A seven-year bond with a face value of 1000 pays a yearly coupon of 3.5%. Investors require 4.8%. What is it worth?', [
        ['Payments', 'Seven coupons of 35, and 1000 at the end. The coupon rate is below the yield, so we expect a price below 1000.'],
        ['Coupons', T`$$35\cdot\frac{1 - 1.048^{-7}}{0.048} = 204.00$$`],
        ['Face value', T`$$\frac{1000}{1.048^7} = 720.23$$`],
        ['Sum and interpretation', T`$$204.00 + 720.23 = 924.23$$<p>The missing 75.77 makes up for coupons that are too small. Keys: N = 7, I/Y = 4.8, PMT = 35, FV = 1000, CPT PV = −924.23.</p>`]]],
      ['Mortgage', 'A loan of 180,000 euros is repaid in equal monthly amounts over 25 years. The rate is 0.6% per month. Find the payment, its split in the first month, and the total interest.', [
        ['Same units', 'The rate is monthly, so time must be in months too: 25 · 12 = 300 payments.'],
        ['Payment', T`$$A = \frac{0.006\cdot 180{,}000}{1 - 1.006^{-300}} = 1295.26$$`],
        ['First month', T`$$\text{interest} = 0.006\cdot 180{,}000 = 1080$$$$\text{principal} = 1295.26 - 1080 = 215.26$$`],
        ['Total interest', T`$$300\cdot 1295.26 - 180{,}000 = 208{,}578$$<p>Over 25 years the borrower pays more interest than the amount borrowed. At the start 83% of each payment is interest.</p>`]]],
      ['Multistage growth', 'A company has just paid a dividend of 2.00. It is expected to grow by 18% a year for two years, then by 5%. The required return is 11.5%. What is the share worth?', [
        ['Dividends', T`$$D_1 = 2.00\cdot 1.18 = 2.360$$$$D_2 = 2.360\cdot 1.18 = 2.785$$$$D_3 = 2.785\cdot 1.05 = 2.924$$`],
        ['Terminal value at year 2', T`$$P_2 = \frac{2.924}{0.115 - 0.05} = 44.99$$`],
        ['Present value', T`$$V_0 = \frac{2.360}{1.115} + \frac{2.785 + 44.99}{1.115^2} = 40.54$$`],
        ['Interpretation', T`<p>The terminal value is worth $44.99/1.115^2 = 36.18$ today, 89% of the total. The result depends mostly on the last two assumptions, 5% growth and an 11.5% required return.</p>`]]],
      ['Implied return and growth', 'A share costs 54.93. It has just paid 3.20. a) What is the required return if dividends grow by 3% a year? b) What growth is implied if investors require 9.5%, still with a next dividend of 3.296?', [
        ['Next dividend', T`$$D_1 = 3.20\cdot 1.03 = 3.296$$`],
        ['a) Implied return', T`$$k_e = \frac{3.296}{54.93} + 0.03 = 6.00\% + 3\% = 9.00\%$$`],
        ['b) Implied growth', T`$$g_c = 9.5\% - 6.00\% = 3.50\%$$`],
        ['Interpretation', 'If investors demand half a percentage point more but the price has not fallen, the market must be counting on half a percentage point more growth.']]],
      ['Forward rate', 'The two-year spot rate is 2.5%, the three-year rate is 3.1%. What is the 2y1y forward rate? What should you do if a bank offers to borrow from you at 5% for that year?', [
        ['Two roads to year 3', T`$$(1.031)^3 = (1.025)^2\,(1 + 2y1y)$$`],
        ['Solve', T`$$2y1y = \frac{1.0959}{1.0506} - 1 = 4.31\%$$`],
        ['The offer', 'The bank pays 5% while the fair rate is 4.31%. Borrow for three years at 3.1%, lend for two years at 2.5%, and agree now to lend for the third year at 5%.'],
        ['Profit per 100 borrowed', T`$$100\cdot 1.0506\cdot 1.05 - 100\cdot 1.0959 = 0.72$$<p>A certain profit at the end of year 3 with no money of our own, if we can really borrow and lend at the spot rates.</p>`]]],
      ['Forward exchange rate', 'One dollar costs 150 yen. The one-year yen rate is 0.5%, the dollar rate 4.5%. What is the fair forward rate, and which currency is cheaper forward?', [
        ['Which is on top?', '150 JPY/USD: the yen is the price currency, the dollar the base currency.'],
        ['Substitute', T`$$F = 150\cdot\frac{1.005}{1.045} = 144.26$$`],
        ['Interpretation', T`<p>The dollar buys fewer yen forward, so it trades at a <b>forward discount</b> of 3.8%. This is close to the 4 percentage point interest difference: what a yen investor gains on dollar interest is lost on the exchange.</p>`]]],
      ['Option by hedging', 'A share is at 100 and will be 130 or 85 in one year. The risk-free rate is 4%. What is a call with an exercise price of 100 worth?', [
        ['Payments of the call', T`$$c_1^u = 130 - 100 = 30, \qquad c_1^d = 0$$`],
        ['Hedge ratio', T`$$h = \frac{30 - 0}{130 - 85} = 0.6667$$`],
        ['Certain value and its present value', T`$$0.6667\cdot 85 = 56.67$$$$V_0 = \frac{56.67}{1.04} = 54.49$$`],
        ['Option price', T`$$c_0 = 0.6667\cdot 100 - 54.49 = 12.18$$`],
        ['Check with the other state', T`$$0.6667\cdot 130 - 30 = 56.67$$<p>The two states match, so the hedge ratio is right.</p>`]]],
      ['Additivity', 'An investment pays 300, 300, 800 and 300 at the end of the next four years. The rate is 5%. Find its present value in two ways. What would you do if it sold for 1450?', [
        ['One by one', T`$$\frac{300}{1.05} + \frac{300}{1.05^2} + \frac{800}{1.05^3} + \frac{300}{1.05^4} = 1495.70$$`],
        ['Annuity plus a single payment', T`$$300\cdot\frac{1 - 1.05^{-4}}{0.05} + \frac{500}{1.05^3}$$$$1063.79 + 431.92 = 1495.70$$`],
        ['At a price of 1450', 'Buy the investment and sell (issue) a four-year annuity of 300 and a three-year zero-coupon bond of 500. All future payments cancel, and 45.70 remains today.'],
        ['Interpretation', 'The small difference in the last digit of the sum is only rounding. The profit exists only if the parts can really be sold at 5%.']]],
    ],
    mcq: [
      ['A 12-year zero-coupon bond with a face value of 1000 yields 6%. Its price is closest to:', ['497', '558', '581'], 0, T`$1000/1.06^{12} = 496.97$. The 558 comes from discounting over ten years only, the 581 from simple interest: $1000/1.72$.`],
      ['A bond’s coupon rate is 5% and its yield is 4%. The bond most likely trades:', ['below par', 'at par', 'above par'], 2, 'The coupons are higher than the market requires, so investors pay more than the face value.'],
      ['If a zero-coupon bond has a negative yield, its price is:', ['negative', 'below face value', 'above face value'], 2, 'Dividing by a factor smaller than one makes the price larger than the face value.'],
      ['A preferred share pays 5.40 a year. At a required return of 7.5% it is worth:', ['40.50', '72.00', '77.40'], 1, T`$5.40/0.075 = 72$. No growth is added: the dividend is fixed.`],
      ['The next dividend is 1.80, growth is 4%, and the required return is 10%. The value of the share is:', ['18.00', '30.00', '31.20'], 1, T`$1.80/(0.10 - 0.04) = 30$. The 31.20 multiplies the dividend by 1.04 once more, although 1.80 is already the <i>next</i> dividend.`],
      ['In a multistage model constant growth starts with the dividend of year 5. The Gordon formula with $D_5$ gives a value that must be discounted by:', ['4 years', '5 years', '6 years'], 0, 'The formula gives the value one period before the dividend in the numerator, so at year 4.'],
      ['In equal loan payments, over time the interest part:', ['rises', 'stays the same', 'falls'], 2, 'Interest is charged on the remaining debt, and the debt gets smaller.'],
      ['The one-year spot rate is 4%, the two-year rate 5%. The 1y1y forward rate is closest to:', ['4.5%', '6.0%', '9.0%'], 1, T`$1.05^2/1.04 - 1 = 6.01\%$. Quick check: the average of 4 and 6 is 5.`],
      ['The price of a five-year zero-coupon bond is 80 per 100 of face value. Its implied annual return is closest to:', ['4.0%', '4.6%', '5.0%'], 1, T`$(100/80)^{1/5} - 1 = 4.56\%$. The 5% is 25% divided by five, without compounding.`],
      ['The spot rate is 1.25 USD/GBP. The dollar rate is 3%, the pound rate 6%. The no-arbitrage one-year forward rate is closest to:', ['1.215', '1.250', '1.286'], 0, T`$1.25\cdot 1.03/1.06 = 1.2146$. The pound has the higher interest rate, so it is worth less forward.`],
      ['The price of a share rises while the next dividend and the required return stay the same. The implied growth rate:', ['falls', 'does not change', 'rises'], 2, 'A higher price means a lower dividend yield. The required return is the same, so growth must make up the difference.'],
      ['When a call option is priced with a one-period binomial model, which input is <b>not</b> needed?', ['the risk-free rate', 'the probability of a rise', 'the size of the possible fall'], 1, 'The hedged portfolio has the same value in both states, so the probabilities do not matter.'],
    ],
    sum: {
      formulas: [
        ['one future payment, zero-coupon bond', T`$FV/(1+r)^n$`, 'rate and time in the same unit'],
        ['equal payments, coupons', T`$A\cdot\frac{1-(1+r)^{-n}}{r}$`, 'the first payment is one period from now'],
        ['loan payment', T`$\frac{r\cdot PV}{1-(1+r)^{-n}}$`, 'monthly payment needs a monthly rate'],
        ['fixed payment forever, preferred share', T`$A/r$`, 'par value matters only for the size of the dividend'],
        ['dividend with constant growth', T`$D_1/(k_e - g_c)$`, T`next dividend, and $k_e \gt g_c$`],
        ['“implied required return”', T`$D_1/V_0 + g_c$`, 'dividend yield plus growth'],
        ['forward interest rate', T`$\frac{(1+S_n)^n}{(1+S_m)^m}$, then the root by $n-m$`, 'the longer period goes on top'],
        ['forward exchange rate', T`$S\cdot\frac{1+r_{\text{price}}}{1+r_{\text{base}}}$`, 'the currency on top of the quote goes on top'],
        ['one-period option', T`$h = \frac{c_1^u - c_1^d}{S_1^u - S_1^d}$`, 'discount the hedged portfolio at the risk-free rate'],
      ],
      mistakes: [
        ['“The coupon rate is used for discounting.”', 'It only sets the coupon. Discount with the yield.'],
        ['“D₀ goes into the Gordon formula.”', 'The next dividend does: D₁ = D₀(1 + g).'],
        ['“The terminal value is discounted like the dividend in it.”', 'One year less: the formula gives a value one period earlier.'],
        ['“The high-interest currency gets stronger forward.”', 'It is weaker forward, which cancels the interest advantage.'],
      ],
      terms: [['yield to maturity', 'the one discount rate that gives back the bond’s price'], ['premium / discount bond', 'price above / below the face value'], ['amortizing loan', 'equal payments containing both interest and principal'], ['perpetuity', 'equal payments without end'], ['terminal value', 'one number that stands for all payments after a given date'], ['implied growth', 'the growth rate that justifies the market price'], ['cash flow additivity', 'the value of a package is the sum of the values of its parts'], ['law of one price', 'identical payments have identical prices'], ['spot / forward rate', 'rate for a loan starting now / later, both agreed today'], ['price / base currency', 'the currency on top / below in the quote'], ['hedge ratio', 'number of shares per written option that removes the risk']],
      goals: [
        ['Calculate and interpret the present value of bonds and shares from expected cash flows', '<a href="#tv-bond">Part 1</a>, <a href="#tv-eq">Part 2</a>, T1 to T3, P1 to P3'],
        ['Calculate the implied return of bonds and the implied return and growth of shares', '<a href="#tv-impl">Part 3</a>, T4, P4'],
        ['Explain cash flow additivity and the no-arbitrage condition', '<a href="#tv-add">Part 4</a>, T5, P8'],
        ['Use it for forward interest rates, forward exchange rates and option values', '<a href="#tv-fwd">Part 5</a>, <a href="#tv-fx">Part 6</a>, <a href="#tv-opt">Part 7</a>, T6 to T8, P5 to P7'],
      ],
      note: '<b>Which year is your exam?</b> The objectives of this reading are the same in the 2026 and 2027 lists. In 2027 it is module 4 of Quantitative Methods, under the same title.',
    },
    defs: {
      PV: ['Present value', 'The value today of later payments.'], FV: ['Future value / face value', 'The amount at the later date. For a bond: the face value repaid at maturity.'],
      CF: ['Cash flow at time t', 'Money paid or received at the date shown in the subscript.'], A: ['Annuity payment (A)', 'The equal amount paid every period.'], PMT: ['Payment (PMT)', 'The regular equal payment.'],
      D1: ['Next dividend (D₁)', 'The dividend expected one period from now.'], D0: ['Last dividend (D₀)', 'The dividend that has just been paid.'], Dt: ['Dividend', 'The dividend expected in the year shown in the subscript.'], Dp: ['Preferred dividend', 'The fixed yearly dividend of a preferred share.'],
      ke: ['Required return on equity (kₑ)', 'The least return shareholders accept for the risk of this share.'], kp: ['Required return on preferred shares', 'The discount rate for the fixed preferred dividend.'], gc: ['Constant growth rate (g_c)', 'The yearly growth of dividends, assumed to continue forever.'],
      V0: ['Value today (V₀)', 'The present value of all expected payments. For the option: today’s value of the hedged portfolio.'], P3: ['Terminal value', 'The value, at the date in the subscript, of all later dividends.'], P0: ['Price today', 'The current market price.'],
      Sn: ['Spot rate', 'The yearly rate for money lent today for the number of years in the subscript.'], f11: ['1y1y forward rate', 'Agreed today for a one-year loan that starts in one year.'], f21: ['2y1y forward rate', 'Agreed today for a one-year loan that starts in two years.'],
      rp: ['Interest rate of the price currency', 'The currency on top of the quote.'], rb: ['Interest rate of the base currency', 'The currency below in the quote, whose price is quoted.'],
      cu: ['Call value after a rise', 'What the option pays if the share price goes up.'], cd: ['Call value after a fall', 'What the option pays if the share price goes down.'], c0: ['Call price today', 'What the option is worth now.'], Su: ['Share price after a rise', 'The higher of the two possible prices.'], Sd: ['Share price after a fall', 'The lower of the two possible prices.'],
    },
    symbols: [['CF_t', 'CF'], ['PMT', 'PMT'], ['PV', 'PV'], ['FV', 'FV'], ['D_1', 'D1'], ['D_0', 'D0'], [/(?<![A-Za-z\\])D_[2345]/, 'Dt'], ['D_p', 'Dp'], ['k_e', 'ke'], ['k_p', 'kp'], ['g_c', 'gc'], ['V_0', 'V0'], ['P_0', 'P0'], [/(?<![A-Za-z\\])P_[23]/, 'P3'], [/(?<![A-Za-z\\])S_[123nm]/, 'Sn'], ['1y1y', 'f11'], ['2y1y', 'f21'], [T`r_{\text{price}}`, 'rp'], [T`r_{\text{base}}`, 'rb'], ['c_1^u', 'cu'], ['c_1^d', 'cd'], ['c_0', 'c0'], ['S_1^u', 'Su'], ['S_1^d', 'Sd']],
    terms: [
      ['yield to maturity', 'The single discount rate at which the present value of a bond’s promised payments equals its price.'], ['face value', 'The amount the issuer repays at maturity, also called par value.'], ['terminal value', 'One number that stands for the value of all payments after a given date.'],
      ['no-arbitrage', 'No-arbitrage condition', 'Two securities with identical future payments must have the same price, otherwise a riskless profit would exist.'], ['arbitrage', 'A certain profit without risk and without one’s own money.'], ['dividend yield', 'The next yearly dividend divided by the share price.'], ['annuity', 'Equal payments at equal intervals for a fixed number of periods.'], ['perpetuity', 'Equal payments that never end.'], ['preferred share', 'A share with a fixed dividend that is paid before any dividend on common shares.'], ['maturity premium', 'Extra yield investors ask for tying up money for longer.'], ['premium received', 'Option premium', 'The price the buyer pays to the seller (writer) of an option.'], ['hedge ratio', 'The number of shares per written option that makes the portfolio riskless.'], ['forward rate', 'A rate agreed today for a loan or an exchange that takes place later.'], ['spot rate', 'The rate for a transaction starting today.'], ['exercise price', 'The fixed price at which the option owner may buy or sell.'], ['write one call', 'Writing an option', 'Selling an option: receiving the premium and taking on the obligation.'], ['required return', 'The least return investors accept for the risk they take.'],
    ],
  });
})();
