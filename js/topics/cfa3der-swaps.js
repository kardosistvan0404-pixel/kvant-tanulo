/* CFA Level III · Derivatives · Swaps, Forwards, and Futures Strategies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, FP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(n1), h2 = sp(n2), h0 = sp(n0);
  const neg = (x, d) => x < 0 ? `(${F(x, d)})` : F(x, d);

  function vizDur(root) {
    const f = frame(root, 'Duration of the portfolio with a swap or futures', 'Bond portfolio of 200 million. Bond futures: contract of 100 thousand, cheapest-to-deliver bond.');
    const p = slider(f.ctr, { label: 'Duration now', min: 1, max: 12, step: 0.1, value: 6.2, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Target duration', min: 0, max: 12, step: 0.1, value: 4, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Duration of the swap (absolute value)', min: 1, max: 9, step: 0.1, value: 4.4, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Basis point value of the cheapest-to-deliver', min: 40, max: 180, step: 1, value: 92, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Conversion factor', min: 0.6, max: 1.2, step: 0.01, value: 0.85, format: n2 }, upd);
    const y = slider(f.ctr, { label: 'Yields change by', min: -0.02, max: 0.02, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const d = t.value - p.value, N = d / s.value * 200, bp = p.value * 200e6 * 1e-4, bt = t.value * 200e6 * 1e-4, n = Math.round((bt - bp) / c.value * k.value), l0 = -p.value * y.value * 200, h = -d * y.value * 200;
      f.plot.innerHTML = bars([{ label: 'Bonds', off: l0 < 0 ? 50 + l0 * 1 : 50, w: Math.abs(l0), color: C1, text: h1(l0) }, { label: 'Derivative', off: h < 0 ? 50 + h : 50, w: Math.abs(h), color: C2, text: h1(h) }, { label: 'Together', off: l0 + h < 0 ? 50 + l0 + h : 50, w: Math.abs(l0 + h), color: C3, text: h1(l0 + h) }]);
      f.out.innerHTML = `<span><b>${Math.abs(d) < 1e-9 ? 'Nothing to do' : d < 0 ? 'Payer swap' : 'Receiver swap'}</b>, notional <b>${n1(Math.abs(N))} million</b></span><span>Or futures: <b>${n === 0 ? 'none' : (n < 0 ? 'sell ' : 'buy ') + n0(Math.abs(n))}</b></span><span>Result: <b>${h1(l0 + h)} million</b></span>`;
      explain(f.calc, [
        ['Notional of the swap:', T`\frac{${F(t.value, 1)} - ${F(p.value, 1)}}{${d < 0 ? '-' : ''}${F(s.value, 1)}}\cdot 200 = ${F(Math.abs(N), 1)}\ \text{million}`],
        ['A payer swap has negative duration (gains when rates rise), a receiver swap a positive one.', null],
        ['Basis point values of the portfolio, now and as a target:', T`${F(p.value, 1)}\cdot 200\,000\,000\cdot 0.0001 = ${F(bp, 0)},\quad ${F(bt, 0)}`],
        ['Number of futures:', T`\frac{${F(bt, 0)} - ${F(bp, 0)}}{${c.value}}\cdot ${F(k.value, 2)} = ${F(n, 0)}`],
        ['Effect of the yield change on bonds and derivative together:', T`-${F(t.value, 1)}\cdot ${neg(y.value * 100, 2)}\%\cdot 200 = ${F(l0 + h, 1)}\ \text{million}`],
      ]);
    }
    upd();
  }

  function vizLock(root) {
    const f = frame(root, 'Locking in a loan rate: FRA and short-rate futures', 'In three months we borrow 50 million for 180 days at reference rate + 0.6%.');
    const k = slider(f.ctr, { label: 'Forward rate in the FRA', min: 0, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Reference rate at the time of the loan', min: 0, max: 0.09, step: 0.0025, value: 0.0475, format: p2 }, upd);
    function upd() {
      const L = x => 50000 * (x + 0.006) / 2, G = x => 50000 * (x - k.value) / 2, X = linspace(0, 0.09, 40);
      draw(f.plot, { height: 220, x: { domain: [0, 0.09], label: 'Reference rate', format: p0 }, y: { domain: [-2200, 2600], label: 'Thousand', format: n0 }, legend: [{ label: 'interest on the loan', color: C2 }, { label: 'gain on the FRA', color: C1 }, { label: 'net cost', color: C3 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, L(x)]), color: C2, width: 2.5 }, { type: 'line', data: X.map(x => [x, G(x)]), color: C1, width: 2.5 }, { type: 'line', data: X.map(x => [x, L(x) - G(x)]), color: C3, width: 3 }, { type: 'vline', value: m.value, color: MUTED }] });
      f.out.innerHTML = `<span>Net cost: <b>${n0(L(0) + 50000 * k.value / 2)} thousand</b>, always</span><span>Futures price: <b>${F(100 - 100 * k.value, 2)}</b> → <b>${F(100 - 100 * m.value, 2)}</b></span>`;
      explain(f.calc, [
        ['Interest on the loan:', T`50\,000\cdot(${P(m.value, 2)} + 0.60\%)\cdot\frac{180}{360} = ${F(L(m.value), 1)}`],
        ['Payment of the FRA (long position; at the end of the loan):', T`50\,000\cdot(${P(m.value, 2)} - ${P(k.value, 2)})\cdot\frac{180}{360} = ${F(G(m.value), 1)}`],
        ['Net:', T`${F(L(m.value), 1)} - ${neg(G(m.value), 1)} = ${F(L(m.value) - G(m.value), 1)}`],
        ['In practice the FRA is settled at the beginning of the loan, with the discounted amount.', null],
        ['With futures the borrower <b>sells</b> contracts, since their price is 100 − rate; the depositor buys.', null],
      ]);
    }
    upd();
  }

  function vizCtd(root) {
    const f = frame(root, 'Which bond is cheapest to deliver?', 'Three deliverable bonds; no accrued interest.');
    const q = slider(f.ctr, { label: 'Futures settlement price', min: 90, max: 130, step: 0.25, value: 112, format: n2 }, upd);
    const b = [0, 1, 2].map(i => slider(f.ctr, { label: 'Price of bond ' + 'ABC'[i], min: 70, max: 140, step: 0.25, value: [103.5, 114, 92.25][i], format: n2 }, upd));
    const cf = [0.9205, 1.0118, 0.8154];
    function upd() {
      const L = b.map((x, i) => q.value * cf[i] - x.value), m = L.indexOf(Math.max(...L));
      f.plot.innerHTML = table(['Bond', 'Price', 'Conversion factor', 'Amount received', 'Gain or loss'], b.map((x, i) => ['ABC'[i], F(x.value, 2), F(cf[i], 4), F(q.value * cf[i], 2), h2(L[i])]), [m]);
      f.out.innerHTML = `<span>Cheapest to deliver: <b>bond ${'ABC'[m]}</b></span>`;
      explain(f.calc, [
        ...b.map((x, i) => ['Bond ' + 'ABC'[i] + ':', T`${F(q.value, 2)}\cdot ${cf[i]} - ${F(x.value, 2)} = ${F(L[i], 2)}`]),
        ['The seller chooses the smallest loss. If yields are above the notional coupon, long-duration bonds tend to be cheapest; if below, short-duration ones.', null],
        ['If the cheapest bond changes, the duration of the futures changes as well: this is a risk of the hedge.', null],
      ]);
    }
    upd();
  }

  function vizXccy(root) {
    const f = frame(root, 'Dollar loan directly or through euros?', 'A European company needs 60 million dollars; rate 1.20 dollars per euro. Floating rates, yearly.');
    const u = slider(f.ctr, { label: 'Dollar reference rate', min: 0, max: 0.07, step: 0.0025, value: 0.045, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Euro reference rate', min: 0, max: 0.06, step: 0.0025, value: 0.03, format: p2 }, upd);
    const a = slider(f.ctr, { label: 'Own spread on a dollar loan', min: 0, max: 0.03, step: 0.0005, value: 0.0125, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Own spread on a euro loan', min: 0, max: 0.03, step: 0.0005, value: 0.007, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Cross-currency basis', min: -0.01, max: 0.005, step: 0.0005, value: -0.002, format: p2 }, upd);
    function upd() {
      const D = u.value + a.value, S = u.value + c.value - b.value;
      f.plot.innerHTML = bars([{ label: 'Direct dollar loan', off: 0, w: D * 700, color: C2, text: p2(D) }, { label: 'Euro loan + swap', off: 0, w: S * 700, color: C1, text: p2(S) }]);
      f.out.innerHTML = `<span>Saving with the swap: <b>${p2(D - S)}</b>, <b>${n0((D - S) * 60000)} thousand dollars a year</b></span>`;
      explain(f.calc, [
        ['Initial exchange:', T`\frac{60}{1.20} = 50\ \text{million euros}`],
        ['Interest on the euro loan, and what the swap pays:', T`${P(e.value, 2)} + ${P(c.value, 2)} = ${P(e.value + c.value, 2)},\qquad ${P(e.value, 2)} ${b.value < 0 ? '-' : '+'} ${P(Math.abs(b.value), 2)} = ${P(e.value + b.value, 2)}`],
        ['The gap remains with the company:', T`${P(c.value, 2)} - (${P(b.value, 2)}) = ${P(c.value - b.value, 2)}`],
        ['Total in dollars (approximately, as the gap is paid in euros):', T`${P(u.value, 2)} + ${P(c.value - b.value, 2)} = ${P(S, 2)}`],
        ['Negative basis: whoever needs dollars pays for them. Whoever has dollars, gets it: this is how American investors gain extra yield on hedged foreign bonds.', null],
      ]);
    }
    upd();
  }

  function vizBeta(root) {
    const f = frame(root, 'Beta by futures, and equitising cash', 'Share portfolio of 150 million, cash of 30 million. Index futures: price 4,000, multiplier 50, beta 1.');
    const b = slider(f.ctr, { label: 'Beta of the shares now', min: 0.4, max: 1.6, step: 0.05, value: 1.1, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'Target beta (for the shares and the cash)', min: 0, max: 1.8, step: 0.05, value: 1.2, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Index return', min: -0.2, max: 0.2, step: 0.01, value: -0.06, format: p0 }, upd);
    function upd() {
      const F1 = 200e3, a = (t.value - b.value) * 150e6 / F1, c = t.value * 30e6 / F1, N = Math.round(a + c), sh = b.value * r.value * 150, fu = N * 0.2 * r.value;
      f.plot.innerHTML = table(['Part', 'Exposure', 'Gain or loss, million'], [['Shares', n1(b.value * 150), h2(sh)], ['Futures', n1(N * 0.2), h2(fu)], ['Together', n1(b.value * 150 + N * 0.2), h2(sh + fu)]], [2]);
      f.out.innerHTML = `<span>Contracts: <b>${N === 0 ? 'none' : (N > 0 ? 'buy ' : 'sell ') + n0(Math.abs(N))}</b></span><span>Return of the total: <b>${p2((sh + fu) / 180)}</b> (target: ${p2(t.value * r.value)})</span>`;
      explain(f.calc, [
        ['One contract:', T`4000\cdot 50 = 200\,000`],
        ['For the shares:', T`\frac{${F(t.value, 2)} - ${F(b.value, 2)}}{1}\cdot\frac{150\,000\,000}{200\,000} = ${F(a, 1)}`],
        ['For the cash (its beta is 0):', T`\frac{${F(t.value, 2)} - 0}{1}\cdot\frac{30\,000\,000}{200\,000} = ${F(c, 1)}`],
        ['Together:', T`${F(a, 1)} + ${neg(c, 1)} \approx ${N}`],
        ['Interest on cash, dividends and basis are neglected.', null],
      ]);
    }
    upd();
  }

  function vizVar(root) {
    const f = frame(root, 'Variance swap: a convex bet on volatility', 'Vega notional: 100 thousand per volatility point. One-year swap.');
    const k = slider(f.ctr, { label: 'Strike', min: 10, max: 40, step: 1, value: 20, format: v => v + '%' }, upd);
    const r = slider(f.ctr, { label: 'Realised volatility over the full year', min: 5, max: 60, step: 1, value: 32, format: v => v + '%' }, upd);
    const m = slider(f.ctr, { label: 'Months elapsed (for the interim value)', min: 1, max: 11, step: 1, value: 9, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Realised volatility until then', min: 5, max: 60, step: 1, value: 22, format: v => v + '%' }, upd);
    const i = slider(f.ctr, { label: 'Implied volatility for the remaining time', min: 5, max: 60, step: 1, value: 28, format: v => v + '%' }, upd);
    function upd() {
      const nv = 100 / (2 * k.value), pay = x => nv * (x * x - k.value ** 2), X = linspace(5, 60, 80), w = m.value / 12, ev = w * h.value ** 2 + (1 - w) * i.value ** 2, val = nv * (ev - k.value ** 2) / (1 + 0.03 * (1 - w));
      const ys = X.map(pay);
      draw(f.plot, { height: 230, x: { domain: [5, 60], label: 'Realised volatility, %', format: n0 }, y: { domain: [Math.min(...ys, (5 - k.value) * 100) * 1.1, Math.max(...ys) * 1.05], label: 'Payoff, thousand', format: n0 }, legend: [{ label: 'variance swap', color: C1 }, { label: 'volatility swap', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, j) => [x, ys[j]]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, (x - k.value) * 100]), color: C2, width: 2, dash: '5 4' }, { type: 'points', data: [[r.value, pay(r.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Payoff at the end: <b>${n0(pay(r.value))} thousand</b> (volatility swap: ${n0((r.value - k.value) * 100)})</span><span>Value after ${m.value} months: <b>${n0(val)} thousand</b></span>`;
      explain(f.calc, [
        ['Variance notional:', T`\frac{100\,000}{2\cdot ${k.value}} = ${F(nv * 1000, 0)}`],
        ['Payoff at the end:', T`${F(nv * 1000, 0)}\cdot(${r.value}^2 - ${k.value}^2) = ${F(pay(r.value), 0)}\ \text{thousand}`],
        ['Before the end: expected variance = time-weighted average:', T`\frac{${m.value}}{12}\cdot ${h.value}^2 + \frac{${12 - m.value}}{12}\cdot ${i.value}^2 = ${F(ev, 1)}`],
        ['Value (interest 3%, simple):', T`\frac{${F(nv * 1000, 0)}\cdot(${F(ev, 1)} - ${k.value ** 2})}{1 + 0.03\cdot\frac{${12 - m.value}}{12}} = ${F(val, 0)}\ \text{thousand}`],
      ]);
    }
    upd();
  }

  function vizVix(root) {
    const f = frame(root, 'Volatility futures: what does insurance cost?', 'A volatility index and its futures. If the index does not move, the futures price slides to it.');
    const s = slider(f.ctr, { label: 'Index today', min: 10, max: 50, step: 0.5, value: 15, format: n1 }, upd);
    const l = slider(f.ctr, { label: 'Long-term level', min: 12, max: 30, step: 0.5, value: 20, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Index at the expiry of the 3-month futures', min: 10, max: 60, step: 0.5, value: 15, format: n1 }, upd);
    function upd() {
      const g = m => l.value + (s.value - l.value) * Math.exp(-0.3 * m), F3 = g(3), c = s.value < l.value;
      draw(f.plot, { height: 210, x: { domain: [0, 9], label: 'Months until expiry', format: n0 }, y: { domain: [8, 62], label: 'Futures price', format: n0 }, series: [{ type: 'line', data: linspace(0, 9, 40).map(m => [m, g(m)]), color: C1, width: 3 }, { type: 'points', data: [[3, F3]], color: C3, r: 7 }, { type: 'points', data: [[0, x.value]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span><b>${s.value === l.value ? 'Flat curve' : c ? 'Contango' : 'Backwardation'}</b></span><span>3-month futures: <b>${F(F3, 2)}</b></span><span>Buyer’s result: <b>${h2(x.value - F3)} points</b></span><span>If the index stays: <b>${h2(s.value - F3)}</b></span>`;
      explain(f.calc, [
        ['The price of the futures is an expectation, not a cost of carry: the index itself cannot be bought.', null],
        ['Result at expiry:', T`${F(x.value, 1)} - ${F(F3, 2)} = ${F(x.value - F3, 2)}`],
        ['Roll yield if nothing happens:', T`${F(s.value, 1)} - ${F(F3, 2)} = ${F(s.value - F3, 2)}`],
        ['In contango the buyer of insurance loses month by month, the seller earns, until one bad week takes it all.', null],
      ]);
    }
    upd();
  }

  function vizFed(root) {
    const f = frame(root, 'Probability of a rate decision from futures', 'What does the market expect of the central bank’s next meeting?');
    const p = slider(f.ctr, { label: 'Price of the futures', min: 93, max: 98, step: 0.01, value: 95.52, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Middle of the current target band', min: 0.02, max: 0.07, step: 0.00125, value: 0.04375, format: v => n3(v * 100) + '%' }, upd);
    const d = slider(f.ctr, { label: 'Expected step', min: -0.005, max: 0.005, step: 0.0025, value: 0.0025, format: p2 }, upd);
    function upd() {
      const e = (100 - p.value) / 100, q = d.value ? (e - c.value) / d.value : NaN, ok = q >= 0 && q <= 1;
      f.plot.innerHTML = bars([{ label: 'Step', off: 0, w: ok ? q * 90 : 0, color: C1, text: ok ? p0(q) : '–' }, { label: 'No change', off: 0, w: ok ? (1 - q) * 90 : 0, color: MUTED, text: ok ? p0(1 - q) : '–' }]);
      f.out.innerHTML = `<span>Rate in the price: <b>${p2(e)}</b></span><span>${ok ? 'Probability: <b>' + p0(q) + '</b>' : 'This step alone does not explain the price: <b>choose another direction or size</b>'}</span>`;
      explain(f.calc, [
        ['Effective rate implied by the futures:', T`100 - ${F(p.value, 2)} = ${F(e * 100, 2)}\%`],
        ['Probability of the step:', d.value ? T`\frac{${F(e * 100, 2)} - ${F(c.value * 100, 3)}}{${F((c.value + d.value) * 100, 3)} - ${F(c.value * 100, 3)}} = ${P(q, 0)}` : null],
        ['Assumption: only two outcomes are possible, and the price contains no risk premium.', null],
      ]);
    }
    upd();
  }

  function vizAlloc(root) {
    const f = frame(root, 'Changing the mix without selling anything', 'Portfolio of 500 million: shares (beta 1.15) and bonds (duration 7).');
    const n = slider(f.ctr, { label: 'Share weight now', min: 0, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Target share weight', min: 0, max: 1, step: 0.05, value: 0.55, format: p0 }, upd);
    function upd() {
      const d = (t.value - n.value) * 500, ne = Math.round(d * 1e6 * 1.15 / 200e3), nb = Math.round(-d * 1e6 * 7 * 1e-4 / 95 * 0.88);
      f.plot.innerHTML = table(['', 'Now, million', 'Target', 'Change', 'Futures'], [['Shares', n0(n.value * 500), n0(t.value * 500), h0(d), (ne < 0 ? 'sell ' : ne ? 'buy ' : '') + n0(Math.abs(ne))], ['Bonds', n0(500 - n.value * 500), n0(500 - t.value * 500), h0(-d), (nb < 0 ? 'sell ' : nb ? 'buy ' : '') + n0(Math.abs(nb))]]);
      explain(f.calc, [
        ['Index futures of 200,000 with beta 1:', T`\frac{${F(d, 0)}\,000\,000}{200\,000}\cdot 1.15 = ${ne}`],
        ['Bond futures: basis point value of the cheapest-to-deliver 95, conversion factor 0.88:', T`\frac{${F(-d, 0)}\,000\,000\cdot 7\cdot 0.0001}{95}\cdot 0.88 = ${nb}`],
        ['Advantages: quick, cheap, the managers’ work is undisturbed. Disadvantages: margin, basis risk, rolling, and the active return of the shares remains.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3der/swaps', level: 'III',
    kicker: 'CFA Level III · Derivatives and Risk Management',
    title: 'Swaps, Forwards, and Futures Strategies',
    lead: 'A pension fund wants fewer shares by tomorrow morning, but its best managers should not sell anything. With swaps and futures the exposure can be separated from the assets: interest rate risk, currency, shares, even volatility can be bought and sold alone.',
    tex: T`N_f = \frac{\htmlClass{c-prem}{\beta_T} - \htmlClass{c-beta}{\beta_P}}{\beta_f}\cdot\frac{MV}{F}`,
    legend: [['c-beta', 'what we have'], ['c-prem', 'what we want']],
    story: [
      ['sw-ir', '<path d="M12 48 C40 20 70 16 108 14" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 30 H108" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="7 5"/>', 'Interest rates', 'Swap, FRA, bond futures'],
      ['sw-fx', '<circle cx="42" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="78" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Currency and shares', 'Basis, beta, cash'],
      ['sw-vol', '<path d="M8 40 L22 36 L34 42 L46 10 L54 52 L66 30 L80 38 L94 34 L110 37" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Volatility', 'Futures and variance swaps'],
      ['sw-alloc', '<path d="M60 32 V8 A24 24 0 0 1 84 32 Z" fill="var(--hero-accent)"/><path d="M56 36 H80 A24 24 0 1 1 56 12 Z" fill="currentColor"/>', 'Allocation', 'Rebalancing, expectations'],
    ],
    secs: [
      ['sw-theory', 'Theory', 'Theory: exposure without assets', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Payer swap</b><p>Pays fixed, receives floating interest.</p></div>
<div><b>Receiver swap</b><p>Receives fixed, pays floating interest.</p></div>
<div><b>FRA</b><p>Agreement today on the interest of a future loan.</p></div>
<div><b>Basis point value</b><p>Change in value for a yield change of 0.01%.</p></div>
<div><b>Conversion factor</b><p>Makes different deliverable bonds comparable.</p></div>
<div><b>Cross-currency basis</b><p>Extra cost or gain of exchanging currencies in a swap.</p></div>
<div><b>Cash equitisation</b><p>Making cash behave as shares by futures.</p></div>
<div><b>Variance swap</b><p>Exchange of realised for agreed variance.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first famous currency swap was made in <b>1981</b>: the World Bank wanted Swiss francs and German marks cheaply, IBM had old debt in them and wanted dollars. Salomon Brothers connected the two, and both gained. Variance swaps spread in the late 1990s. In February 2018 a fund that sold volatility futures lost more than 90% of its value in one day, after years of beautiful, calm earnings. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>All sizing formulas are the same: <b>(what we want − what we have) ÷ what one contract gives</b>. For bonds the unit is duration or basis point value, for shares beta, for currency the amount.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The yield curve moves in parallel.</b> If it twists, a duration hedge is not exact.</p>
<p><b>2. The hedge moves with what we hold.</b> The difference is basis risk.</p>
<p><b>3. Beta and duration are stable.</b> They change; the hedge has to be adjusted.</p>
<p><b>4. We can meet the margin calls.</b> A good hedge may need cash at the worst time.</p>
</div>`],
      ['sw-ir', 'Interest rates', 'Changing interest rate risk', T`
<deal pay>
<viz dur>
<div class="fgrid">
<div class="fcard"><span class="flabel">Notional of a swap</span>$$\small \frac{D_T - D_P}{D_S}\cdot MV$$</div>
<div class="fcard"><span class="flabel">Bond futures</span>$$\small \frac{BPV_T - BPV_P}{BPV_{CTD}}\cdot CF$$</div>
<div class="fcard"><span class="flabel">Full hedge</span>$$\small -\frac{BPV_P}{BPV_{CTD}}\cdot CF$$</div>
</div>
<viz ctd>
<viz lock>
<table class="t"><tr><th></th><th>FRA</th><th>Short-rate futures</th></tr>
<tr><td>Form</td><td>tailor-made, over the counter</td><td>standard, on an exchange</td></tr>
<tr><td>Fear of rising rates</td><td><b>long</b> FRA</td><td><b>short</b> futures (price = 100 − rate)</td></tr>
<tr><td>Settlement</td><td>once, discounted</td><td>daily, with margin</td></tr></table>
<p><b>Why is the bond hedge not perfect?</b> The cheapest-to-deliver may change; duration is only a linear approximation; the curve does not only move in parallel; credit spreads also move.</p>`],
      ['sw-fx', 'Currency and shares', 'Currency and equity exposure', T`
<deal xc>
<viz xccy>
<p><b>Forwards and futures for currency:</b> a known amount on a known day is hedged by a forward of the same amount; with futures: $N = \dfrac{\text{amount}}{\text{contract size}}$, and if dates differ, a part of the risk remains.</p>
<table class="t"><tr><th>Equity swap</th><th>We receive</th><th>We pay</th></tr>
<tr><td>Increasing exposure</td><td>index return</td><td>floating or fixed interest</td></tr>
<tr><td>Reducing exposure</td><td>interest</td><td>index return (if negative, we receive that, too)</td></tr>
<tr><td>Changing market</td><td>return of index A</td><td>return of index B</td></tr></table>
<p><b>Advantages:</b> no transaction costs of shares, access to closed markets, taxes on sales may be avoided. <b>Disadvantages:</b> no voting rights, counterparty risk, over the counter, usually less liquid; the settlement needs cash even though the shares have not been sold.</p>
<viz beta>`],
      ['sw-vol', 'Volatility', 'Volatility as an asset class', T`
<viz vix>
<p>Volatility indexes measure the implied volatility of index options for the next 30 days. Correlation with share returns is strongly negative, above all in a crisis. The effect always returns towards the mean. Options on them are European and cash-settled.</p>
<viz var>
<p>Realised variance is calculated from daily logarithmic returns, <b>without subtracting the mean</b>: $\sigma^2 = \dfrac{252}{N-1}\sum R_i^2$. So variances of consecutive periods can be added.</p>
<div class="note">The buyer of a variance swap gains more from large volatility than they lose from equally lower one: convexity. For this reason the strike is usually above the expected volatility: the seller asks a price for it.</div>`],
      ['sw-alloc', 'Allocation', 'Asset allocation, rebalancing, market expectations', T`
<viz alloc>
<table class="t"><tr><th>Goal</th><th>Derivative</th></tr>
<tr><td>More shares, fewer bonds</td><td>long index futures, short bond futures</td></tr>
<tr><td>Rebalancing after a rise in shares</td><td>short index, long bond futures</td></tr>
<tr><td>Growth instead of value shares</td><td>equity swap: pay value index, receive growth index</td></tr>
<tr><td>Corporate instead of government bonds</td><td>total return swap: pay government, receive corporate index</td></tr>
<tr><td>Concentrated own shares</td><td>total return swap: pay the share’s return, receive interest</td></tr></table>
<viz fed>
<table class="t"><tr><th>Expectation of…</th><th>From…</th></tr>
<tr><td>inflation</td><td>inflation swaps, break-even inflation</td></tr>
<tr><td>central bank rate</td><td>overnight rate futures</td></tr>
<tr><td>volatility</td><td>volatility futures, options</td></tr>
<tr><td>currency volatility</td><td>currency options</td></tr></table>`],
      ['sw-prac', 'In practice', 'How is it done in practice? Overnight change of 8 percentage points', T`
<ol class="steps">
<li><b>Decision</b><span class="who">investment committee</span><p>Shares 68% → 60% of 1.2 billion: 96 million.</p></li>
<li><b>Is it allowed?</b><p>Investment policy, derivatives limit, contract with a clearing broker.</p></li>
<li><b>Measuring</b><span class="who">overlay manager</span><p>Beta to three indexes; duration and basis point value of bonds.</p></li>
<li><b>Contracts</b><p>Sell index futures in three markets, buy ten-year bond futures.</p></li>
<li><b>Margin</b><p>6 million initial margin + 12 million reserve for a 10% move.</p></li>
<li><b>Daily</b><p>Settlement, exposure, differences from the target.</p></li>
<li><b>Later</b><p>Either cash trades replace the futures in weeks, or they are rolled quarterly.</p></li>
<li><b>Measurement</b><p>Cost: roll, basis, margin; compared to 0.25% of physical trading.</p></li>
</ol>`],
    ],
    deals: {
      pay: { w: 740, h: 180, aria: 'Floating loan turned into fixed by a payer swap', nodes: { L: { x: 110, y: 75, label: 'Lender', sub: 'floating loan', kind: 'mkt', w: 140 }, C: { x: 370, y: 75, label: 'Company', sub: 'wants fixed', kind: 'me', w: 140 }, D: { x: 630, y: 75, label: 'Swap dealer', kind: 'bank', w: 140 } }, edges: [{ from: 'C', to: 'L', label: 'ref + 0.5%', color: 'c2' }, { from: 'C', to: 'D', label: 'fixed 3.2%', color: 'c4', lane: 1 }, { from: 'D', to: 'C', label: 'ref', color: 'c1', lane: 1 }], caption: 'The floating rate goes through the company; 3.2% + 0.5% = 3.7% fixed remains, whatever rates do.' },
      xc: { w: 740, h: 180, aria: 'Currency swap during its life', nodes: { L: { x: 110, y: 75, label: 'Euro bank', sub: 'cheap loan', kind: 'mkt', w: 140 }, C: { x: 370, y: 75, label: 'Company', sub: 'needs dollars', kind: 'me', w: 140 }, D: { x: 630, y: 75, label: 'Swap dealer', kind: 'bank', w: 140 } }, edges: [{ from: 'C', to: 'L', label: 'euro + spread', color: 'c2' }, { from: 'C', to: 'D', label: 'dollar rate', color: 'c4', lane: 1 }, { from: 'D', to: 'C', label: 'euro + basis', color: 'c1', lane: 1 }], caption: 'At the start principal is exchanged at the spot rate, at the end back at the same rate. So there is no currency risk on the principal.' },
    },
    viz: { dur: vizDur, ctd: vizCtd, lock: vizLock, xccy: vizXccy, beta: vizBeta, vix: vizVix, var: vizVar, alloc: vizAlloc, fed: vizFed },
    qa: [
      ['Why does a payer swap have negative duration?', 'Because it is the same as issuing a fixed-rate bond and buying a floating-rate one. The value of the debt has large duration, that of the floating asset almost none; so when rates rise the position gains. Added to a bond portfolio it reduces duration, while a receiver swap increases it.', ['issued fixed, bought floating', 'gains with rising rates', 'reduces duration']],
      ['What does negative cross-currency basis mean, and who gains from it?', 'That somebody who gets dollars through a currency swap receives less than the reference rate on the foreign currency given, so synthetic dollars are dearer. The cause is demand for dollars and the limits of bank balance sheets on arbitrage. Holders of dollars gain: buying foreign bonds and swapping back to dollars gives them extra yield.', ['synthetic dollars dearer', 'limits to arbitrage', 'dollar holders gain']],
      ['Why is a variance swap’s payoff convex in volatility, and why is this valuable?', 'The payoff is proportional to realised variance, the square of volatility. If volatility rises above the strike, the gain grows at an increasing rate; if it falls, the loss grows more slowly. So it protects strongly in a crisis. In return its strike is above expected volatility.', ['square of volatility', 'gain accelerates', 'price: higher strike']],
      ['Why does buying volatility futures permanently cost money?', 'The curve is usually in contango: the further the expiry, the dearer the futures. As expiry approaches, the price slides to the lower index, so roll yield is negative. The insurance pays only when volatility jumps; so it should be bought to a limited extent or only for given periods.', ['contango', 'negative roll', 'limited insurance']],
      ['When is it better to change asset allocation with futures rather than by trading?', 'If the change is temporary or urgent, transaction costs or taxes would be high, or the work of active managers should not be disturbed. In return margin has to be held, contracts rolled, and there is basis risk between portfolio and index. For a permanent change physical trading may follow gradually.', ['quick, cheap, temporary', 'margin, roll, basis', 'gradual replacement']],
    ],
    probs: [
      ['Calculate the swap notional (3 points)', 'Portfolio 90 million, duration 7.4, target 5.0. Swap duration 3.2 in absolute value. Which swap, how much?', [
        ['Type', 'Payer: duration has to fall.'],
        ['Notional', T`$$\frac{5.0 - 7.4}{-3.2}\cdot 90 = 67.5\ \text{million}$$`]]],
      ['Bond futures (4 points)', 'Portfolio 40 million, duration 8. Cheapest-to-deliver: price 104,000 per contract, duration 9.1, conversion factor 0.92. Full hedge?', [
        ['Portfolio', T`$$40\,000\,000\cdot 8\cdot 0.0001 = 32\,000$$`],
        ['Bond', T`$$104\,000\cdot 9.1\cdot 0.0001 = 94.64$$`],
        ['Contracts', T`$$\frac{32\,000}{94.64}\cdot 0.92 = 311\ \text{sold}$$`]]],
      ['Variance swap (5 points)', 'Vega notional 50,000, strike 25%, one year. After six months: realised 30%, implied for the rest 24%, interest 4%. Value for the buyer?', [
        ['Notional', T`$$50\,000/50 = 1000$$`],
        ['Expected variance', T`$$0.5\cdot 900 + 0.5\cdot 576 = 738$$`],
        ['Difference', T`$$738 - 625 = 113$$`],
        ['Value', T`$$\frac{113\,000}{1.02} = 110\,784$$`]]],
      ['Determine the futures (5 points)', 'Fund of 300 million: shares 60% (beta 0.9), bonds 40%. Target: 75/25 for four months. Index futures: 3,000, multiplier 100, beta 1. How many contracts? If the index rises by 5%, what is the gain?', [
        ['Change', T`$$0.15\cdot 300 = 45\ \text{million}$$`],
        ['Contracts', T`$$\frac{45\,000\,000}{300\,000}\cdot 0.9 = 135\ \text{bought}$$`],
        ['Gain', T`$$135\cdot 300\,000\cdot 0.05 = 2.025\ \text{million}$$`],
        ['Bonds', 'In parallel, bond futures have to be sold for 45 million of exposure.']]],
      ['Infer the probability (3 points)', 'Target band 5.00–5.25%. Futures price 95.05. What is the probability of a cut of 0.25?', [
        ['Rate', T`$$100 - 95.05 = 4.95\%$$`],
        ['Probability', T`$$\frac{4.95 - 5.125}{4.875 - 5.125} = 70\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Benedikta Falkenrath is the overlay manager of the 800 million fund of Norrland University. Shares: 480 million, beta 1.05; bonds: 320 million, duration 6. The committee wants shares at 50% for half a year. Index futures: price 2,400, multiplier 100, beta 1.</p><p>The committee also wants to reduce the duration of the bonds to 4.5 by a swap; duration of a suitable swap: 5 in absolute value. The university will take up a loan of 25 million in four months for 90 days, and fears rising rates.</p><p>A colleague proposes a one-year variance swap as protection: strike 18%, vega notional 80,000. The volatility index is at 14, three-month futures at 17. The central bank’s band is 3.75–4.00%, the futures price 96.00.</p>',
    mcq: [
      ['Number of index futures:', ['350 sold', '333 sold', '350 bought'], 0, '80 million/240,000 · 1.05.'],
      ['In parallel, for the bond exposure:', ['bond futures have to be bought', 'bond futures have to be sold', 'nothing is needed'], 0, 'Share exposure falls from 60% to 50%, so bonds must rise to 50%. This is achieved by buying bond futures.'],
      ['Swap for the present bonds of 320 million:', ['payer, 96 million', 'receiver, 96 million', 'payer, 480 million'], 0, '(4.5 − 6)/(−5) · 320.'],
      ['Against rising loan rates the university may:', ['buy an FRA', 'buy short-rate futures', 'sell an FRA'], 0, 'The buyer of an FRA receives the difference when rates rise. Short-rate futures would have to be sold, not bought, since their price falls when rates rise.'],
      ['Variance notional of the swap:', ['2,222', '4,444', '80,000'], 0, '80,000/36.'],
      ['Payoff if realised volatility is 26%:', ['782,000', '640,000', '391,000'], 0, '2,222 · (676 − 324).'],
      ['A volatility swap with the same vega notional would then pay:', ['less', 'more', 'the same'], 0, 'Convexity.'],
      ['The volatility futures curve is in:', ['contango', 'backwardation', 'a flat state'], 0, 'The three-month futures (17) is above the index (14), the normal state in calm times.'],
      ['If the index stays at 14, the futures buyer’s result in three months:', ['−3 points', '+3 points', '0'], 0, 'At maturity the futures equals the index: 14 − 17 = −3 points. This is the cost of rolling volatility protection.'],
      ['Probability of a rise of 0.25:', ['50%', '25%', '100%'], 0, '(4.00 − 3.875)/0.25.'],
      ['The most important risk of the index hedge if the shares are mostly small companies:', ['basis risk', 'reinvestment risk', 'delivery option'], 0, 'The futures follows large companies. Small ones may fall more or at a different time.'],
      ['An advantage of futures over selling the shares is that:', ['managers’ work is not disturbed', 'no cash is needed at all', 'active return is hedged, too'], 0, 'The portfolio of the managers remains unchanged. Margin is still needed, and the active return is precisely what is not hedged.'],
    ],
    sum: {
      formulas: [['swap', T`$\frac{D_T - D_P}{D_S}\cdot MV$`, ''], ['bond futures', T`$\frac{BPV_T - BPV_P}{BPV_{CTD}}\cdot CF$`, ''], ['index futures', T`$\frac{\beta_T - \beta_P}{\beta_f}\cdot\frac{MV}{F}$`, ''], ['variance notional', T`$\frac{N_{vega}}{2K}$`, ''], ['variance swap', T`$N_{var}(\sigma^2 - K^2)$`, 'at expiry'], ['rate step', T`$q = \frac{r_f - r_0}{r_1 - r_0}$`, 'probability']],
      mistakes: [['Long FRA = long rate futures.', 'Opposite: the futures price falls when rates rise.'], ['A payer swap increases duration.', 'Reduces it.'], ['Principal of a currency swap is risky.', 'Exchanged back at the initial rate.'], ['The volatility index can be bought.', 'Only its futures and options.']],
      terms: [['cheapest-to-deliver', 'bond whose delivery is best for the seller'], ['overlay', 'derivative layer above physical assets'], ['roll yield', 'result of the futures price approaching the spot price'], ['total return swap', 'exchange of full return for interest'], ['vega notional', 'gain for one volatility point'], ['basis risk', 'hedge and position move differently']],
      goals: [['Interest rate swaps, forwards, futures', '<a href="#sw-ir">Part 1</a>, T1, P1–P2'], ['Currency and equity', '<a href="#sw-fx">Part 2</a>, T2'], ['Volatility futures, variance swaps', '<a href="#sw-vol">Part 3</a>, T3–T4, P3'], ['Targeted risk, allocation, expectations', '<a href="#sw-alloc">Part 4</a>, T5, P4–P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3der/options">Options Strategies</a>. Next: <a href="#/cfa3der/fx">Currency Management: An Introduction</a>.',
    },
    defs: { N: ['Number of contracts or notional', ''], b: ['Beta', 'T: target, P: portfolio, f: futures.'], M: ['Market value', ''], F: ['Value of one futures contract', 'Price · multiplier.'], D: ['Duration', 'T: target, P: portfolio, S: swap.'], B: ['Basis point value', ''], CF: ['Conversion factor', ''], s: ['Realised volatility', ''], K: ['Volatility strike', ''], R: ['Daily logarithmic return', ''], r: ['Rate', 'f: in the futures, 0: now, 1: after the step.'], q: ['Probability of the step', ''] },
    symbols: [['N_f', 'N'], ['N', 'N'], ['N_{vega}', 'N'], ['N_{var}', 'N'], [T`\beta_T`, 'b'], [T`\beta_P`, 'b'], [T`\beta_f`, 'b'], ['MV', 'M'], ['F', 'F'], ['D_T', 'D'], ['D_P', 'D'], ['D_S', 'D'], ['BPV_T', 'B'], ['BPV_P', 'B'], ['BPV_{CTD}', 'B'], ['CF', 'CF'], [T`\sigma^2`, 's'], ['K', 'K'], ['K^2', 'K'], ['R_i^2', 'R'], ['r_f', 'r'], ['r_0', 'r'], ['r_1', 'r'], ['q', 'q']],
    terms: [['contango', 'Longer maturities are dearer.'], ['margin', 'Collateral, adjusted daily.'], ['clearing broker', 'Firm through which exchange contracts are settled.'], ['notional', 'Amount on which payments are calculated.'], ['break-even inflation', 'Difference of nominal and inflation-linked yields.'], ['Counterparty risk', 'The other side may not pay.', 'counterparty']],
  });
})();
