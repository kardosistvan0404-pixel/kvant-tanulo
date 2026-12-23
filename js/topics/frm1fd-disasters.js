/* FRM Part I · Foundations of Risk Management · Learning From Financial Disasters
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizSl(root) {
    const f = frame(root, 'Riding the yield curve until it flips', 'A savings bank lends 100 million for 30 years at a fixed rate and pays its depositors a short-term rate.');
    const a = slider(f.ctr, { label: 'Fixed mortgage rate', min: 0.04, max: 0.12, step: 0.0025, value: 0.08, format: p2 }, upd);
    const s0x = slider(f.ctr, { label: 'Short-term rate at the start', min: 0.02, max: 0.1, step: 0.0025, value: 0.055, format: p2 }, upd);
    const j = slider(f.ctr, { label: 'Rise from the third to the fifth year (points)', min: 0, max: 0.12, step: 0.005, value: 0.08, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Equity (million)', min: 1, max: 15, step: 0.5, value: 6, format: n1 }, upd);
    function upd() {
      const r = t => s0x.value + j.value * Math.min(1, Math.max(0, t - 2) / 3), N = [], E = [e.value]; for (let t = 1; t <= 8; t++) { const x = 100 * a.value - (100 - E[t - 1]) * r(t) - 0.8; N.push(x); E.push(E[t - 1] + x); }
      const fail = E.findIndex(x => x < 0);
      draw(f.plot, { height: 210, x: { domain: [0, 8], label: 'Year', format: n0 }, y: { domain: [Math.min(0, ...N, ...E) - 0.5, Math.max(...N, ...E) + 0.5], label: 'Million', format: n0 }, legend: [{ label: 'equity', color: C1 }, { label: 'annual result', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: E.map((x, i) => [i, x]), color: C1, width: 3 }, { type: 'line', data: N.map((x, i) => [i + 1, x]), color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Result in the first year: <b>${s2(N[0])}</b></span><span>In the fifth: <b>${s2(N[4])}</b></span><span>${fail > 0 ? `<b>Equity gone in year ${fail}</b>` : 'Survives eight years'}</span>`;
      explain(f.calc, [
        ['Fifth year, with 0.8 million of costs:', T`100\cdot ${P(a.value, 2)} - ${F(100 - E[4], 1)}\cdot ${P(r(5), 2)} - 0.8 = ${F(N[4], 2)}`],
        ['The bank earned well for decades on the difference between long and short interest rates. This was not skill but payment for a risk that had not yet materialised. Variable-rate loans, longer funding or swaps would have removed it.', null],
      ]);
    }
    upd();
  }

  function vizLeh(root) {
    const f = frame(root, 'Leverage 31, financed overnight', 'Balance sheet of 700 billion, financed mainly with repurchase agreements that are renewed daily.');
    const L = slider(f.ctr, { label: 'Assets divided by equity', min: 10, max: 40, step: 1, value: 31, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Fall in the value of assets', min: 0, max: 0.08, step: 0.0025, value: 0.02, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Haircut demanded by lenders', min: 0.02, max: 0.25, step: 0.01, value: 0.08, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Liquidity reserve (billion)', min: 0, max: 100, step: 5, value: 35, format: n0 }, upd);
    function upd() {
      const E = 700 / L.value, E1 = E - 700 * d.value, A = 700 * (1 - d.value), F0 = 700 - E, F1 = A * (1 - h.value), need = Math.max(0, F0 - F1), gap = Math.max(0, need - c.value);
      f.plot.innerHTML = bars([{ label: 'Equity before', w: 100 * E / 120, color: C1, text: n1(E) }, { label: 'Equity after', w: Math.min(100, 100 * Math.max(0, E1) / 120), color: E1 < 0 ? C2 : C4, text: n1(E1) }, { label: 'Money that is not renewed', w: Math.min(100, 100 * need / 120), color: C2, text: n1(need) }, { label: 'Reserve', w: 100 * c.value / 120, color: C5, text: n0(c.value) }]);
      f.out.innerHTML = `<span>Loss needed to wipe out equity: <b>${p1(1 / L.value)}</b></span><span>${gap > 0 ? `<b>Shortfall of ${n1(gap)} billion</b>, although equity is ${E1 > 0 ? 'still positive' : 'negative'}` : 'Reserve is sufficient'}</span>`;
      explain(f.calc, [
        ['Equity after the price fall:', T`\frac{700}{${L.value}} - 700\cdot ${P(d.value, 2)} = ${F(E1, 1)}`],
        ['Funding that lenders still give:', T`${F(A, 0)}\cdot(1 - ${P(h.value, 0)}) = ${F(F1, 0)}\ \text{instead of } ${F(F0, 0)}`],
        ['A bank with such funding dies of illiquidity before it is insolvent on paper. Investment banks were also tempted to make leverage look lower at the end of each quarter through short “sales” with an agreement to repurchase.', null],
      ]);
    }
    upd();
  }

  function vizBar(root) {
    const f = frame(root, 'Barings: the bet on nothing happening', 'Sale of straddles (a call and a put) on the Nikkei index with a strike of 19,000, plus futures bought to push the market up.');
    const s = slider(f.ctr, { label: 'Nikkei', min: 15000, max: 21000, step: 100, value: 17800, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Straddles sold (thousand)', min: 0, max: 60, step: 5, value: 35, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Premium per straddle (index points)', min: 400, max: 2000, step: 100, value: 1000, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Futures bought (thousand)', min: 0, max: 80, step: 5, value: 40, format: n0 }, upd);
    function upd() {
      const V = x => (n.value * (p.value - Math.abs(x - 19000)) * 500 + q.value * (x - 19000) * 500) / 1e6, X = linspace(15000, 21000, 61);
      draw(f.plot, { height: 220, x: { domain: [15000, 21000], label: 'Nikkei', format: n0 }, y: { domain: [Math.min(-10, ...X.map(V)) * 1.05, Math.max(10, ...X.map(V)) * 1.1], label: 'Billion yen', format: n0 }, legend: [{ label: 'result', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, V(x)]), color: C1, width: 3 }, { type: 'vline', value: 19000, color: MUTED }, { type: 'points', data: [[s.value, V(s.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Result: <b>${s1(V(s.value))}</b> billion yen</span><span>Barings’ equity: about 70 billion yen</span>`;
      explain(f.calc, [
        ['Straddles (500 yen per index point):', T`${n.value}{,}000\cdot(${F(p.value, 0)} - |${F(s.value, 0)} - 19{,}000|)\cdot 500 = ${F(n.value * (p.value - Math.abs(s.value - 19000)) / 2000, 1)}\ \text{billion}`],
        ['Futures:', T`${q.value}{,}000\cdot(${F(s.value, 0)} - 19{,}000)\cdot 500 = ${F(q.value * (s.value - 19000) / 2000, 1)}\ \text{billion}`],
        ['The numbers are simplified. After the Kobe earthquake in January 1995 the index fell by over 1,000 points within a week. The trader bought more futures in order to support the market and thus multiplied the loss: about 830 million pounds in the end.', null],
      ]);
    }
    upd();
  }

  function vizLtcm(root) {
    const f = frame(root, 'LTCM: right in the end, bankrupt before', 'Bets that yield spreads converge. Capital at the start 4.8 billion.');
    const L = slider(f.ctr, { label: 'Leverage (assets / capital)', min: 5, max: 40, step: 1, value: 25, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Widening of spreads (basis points)', min: -40, max: 80, step: 2, value: 40, format: s0 }, upd);
    const d = slider(f.ctr, { label: 'Duration of the positions', min: 2, max: 12, step: 0.5, value: 7, format: n1 }, upd);
    const k = slider(f.ctr, { label: 'Part that moves together', min: 0, max: 1, step: 0.05, value: 0.9, format: p0 }, upd);
    function upd() {
      const V = x => -4.8 * L.value * d.value * x / 1e4 * k.value, C = 4.8 + V(w.value), X = linspace(-40, 80, 40);
      draw(f.plot, { height: 200, x: { domain: [-40, 80], label: 'Widening (basis points)', format: n0 }, y: { domain: [Math.min(-1, 4.8 + V(80)) - 0.5, 4.8 + V(-40) + 0.5], label: 'Remaining capital (billion)', format: n0 }, series: [{ type: 'hline', value: 0, color: C2 }, { type: 'line', data: X.map(x => [x, 4.8 + V(x)]), color: C1, width: 3 }, { type: 'points', data: [[w.value, C]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Capital: <b>${n2(C)}</b> billion</span><span>Leverage now: <b>${C > 0 ? n0((4.8 * L.value + V(w.value)) / C) : 'infinite'}</b></span><span>Spread widening that ruins the fund: <b>${k.value ? n0(1e4 / (L.value * d.value * k.value)) : 'none'}</b>${k.value ? ' basis points' : ''}</span>`;
      explain(f.calc, [
        ['Loss:', T`4.8\cdot ${L.value}\cdot ${F(d.value, 1)}\cdot\frac{${w.value}}{10{,}000}\cdot ${F(k.value, 2)} = ${F(-V(w.value), 2)}`],
        ['The fund held dozens of different positions that had hardly been correlated historically. After Russia’s default in August 1998 all investors wanted the same thing, liquidity and safety, and all positions lost at the same time. Most of the bets would have paid off later.', null],
      ]);
    }
    upd();
  }

  function vizNied(root) {
    const f = frame(root, 'Pennies in front of the steamroller', 'A fund sells deep out-of-the-money put options month after month; premium 2% of capital, loss if the market falls by more than 5% in the period.');
    const g = slider(f.ctr, { label: 'Premium a month (% of capital)', min: 0.005, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Exposure (multiple of capital)', min: 5, max: 60, step: 5, value: 30, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Actual probability of a crash a month', min: 0.002, max: 0.04, step: 0.002, value: 0.01, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Market fall in the crash', min: 0.05, max: 0.25, step: 0.01, value: 0.09, format: p0 }, upd);
    function upd() {
      const L = m.value * Math.max(0, c.value - 0.05), T1 = 60, S = t => (1 - p.value) ** t, W = [1]; for (let i = 1; i <= T1; i++) W.push(W[i - 1] * (1 + g.value));
      draw(f.plot, { height: 200, x: { domain: [0, 60], label: 'Month', format: n0 }, y: { domain: [0, Math.max(...W) * 1.05], label: 'Value of 1 invested', format: n1 }, legend: [{ label: 'as long as no crash comes', color: C1 }, { label: 'expected value if a crash ruins', color: C2 }], series: [{ type: 'line', data: W.map((x, i) => [i, x]), color: C1, width: 3 }, { type: 'line', data: W.map((x, i) => [i, x * S(i) + (L < 1 ? (1 - S(i)) * x * (1 - L) : 0)]), color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Loss in the crash: <b>${p0(L)}</b> of capital${L >= 1 ? ', ruin' : ''}</span><span>Five years without a crash: <b>${p0(S(60))}</b></span>`;
      explain(f.calc, [
        ['Loss in the crash:', T`${m.value}\cdot(${P(c.value, 0)} - 5\%) = ${P(L, 0)}\ \text{of capital}`],
        ['Probability of a splendid record over five years:', T`(1 - ${F(p.value, 3)})^{60} = ${P(S(60), 0)}`],
        ['In October 1997 the fund of a successful speculator, Victor Niederhoffer, was destroyed in one day when the American market fell by 7%. He had assumed that a fall of more than 5% on a day was practically impossible. (In the red curve several smaller crashes are approximated by one.)', null],
      ]);
    }
    upd();
  }

  function vizWhale(root) {
    const f = frame(root, 'London Whale: the limit is breached, so the model is changed', 'VaR of a credit portfolio (million). Limit 95.');
    const v = slider(f.ctr, { label: 'VaR with the old model', min: 60, max: 180, step: 2, value: 132, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Reduction by the new model', min: 0, max: 0.6, step: 0.02, value: 0.5, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Growth of positions afterwards', min: 0, max: 2, step: 0.1, value: 0.4, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Actual loss as a multiple of true VaR', min: 1, max: 50, step: 1, value: 33, format: n0 }, upd);
    function upd() {
      const a = v.value * (1 - c.value), b = a * (1 + g.value), t = v.value * (1 + g.value), m = Math.max(t, 95);
      f.plot.innerHTML = bars([{ label: 'Old model', w: 100 * v.value / m, color: v.value > 95 ? C2 : C1, text: n0(v.value) }, { label: 'New model, same positions', w: 100 * a / m, color: a > 95 ? C2 : C1, text: n0(a) }, { label: 'New model, larger positions', w: 100 * b / m, color: b > 95 ? C2 : C1, text: n0(b) }, { label: 'Old model, larger positions', w: 100 * t / m, color: C4, text: n0(t) }, { label: 'Limit', w: 9500 / m, color: MUTED, text: '95' }]);
      f.out.innerHTML = `<span>Reported: <b>${b > 95 ? 'breach' : 'within the limit'}</b></span><span>True risk: <b>${p0(t / 95)}</b> of the limit</span><span>Loss: <b>${n1(t * e.value / 1000)}</b> billion</span>`;
      explain(f.calc, [
        ['Reported after the change:', T`${v.value}\cdot(1 - ${F(c.value, 2)})\cdot(1 + ${F(g.value, 1)}) = ${F(b, 0)}`],
        ['By the old yardstick:', T`${v.value}\cdot(1 + ${F(g.value, 1)}) = ${F(t, 0)}`],
        ['JPMorgan’s investment office lost over 6 billion US dollars in 2012. The new model was calculated in spreadsheets with values copied by hand and contained an error that halved volatility. Several hundred limit breaches had been reported and waved through. Lesson: a model must never be replaced by those whose limit it measures.', null],
      ]);
    }
    upd();
  }

  function vizOrange(root) {
    const f = frame(root, 'Orange County: a cautious fund with leverage', 'Own money 7.5 billion, invested in government-related bonds; bonds are pledged to borrow more and buy again.');
    const L = slider(f.ctr, { label: 'Borrowed (billion)', min: 0, max: 20, step: 0.5, value: 13, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'Average duration', min: 0.5, max: 8, step: 0.1, value: 2.7, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Rise in interest rates (points)', min: -0.02, max: 0.04, step: 0.0025, value: 0.03, format: p2 }, upd);
    function upd() {
      const A = 7.5 + L.value, V = x => -A * d.value * x, X = linspace(-0.02, 0.04, 40), W = x => -7.5 * d.value * x;
      draw(f.plot, { height: 200, x: { domain: [-0.02, 0.04], label: 'Change in interest rates', format: p0 }, y: { domain: [Math.min(-1, V(0.04)) * 1.05, Math.max(1, V(-0.02)) * 1.1], label: 'Billion', format: n1 }, legend: [{ label: 'with leverage', color: C2 }, { label: 'without', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, W(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, V(x)]), color: C2, width: 3 }, { type: 'points', data: [[r.value, V(r.value)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Result: <b>${s2(V(r.value))}</b> billion (${h0(V(r.value) / 7.5)} of own money)</span><span>Effective duration: <b>${n1(d.value * A / 7.5)}</b></span>`;
      explain(f.calc, [
        ['Loss:', T`(7.5 + ${F(L.value, 1)})\cdot ${F(d.value, 1)}\cdot ${P(r.value, 2)} = ${F(-V(r.value), 2)}`],
        ['Duration in terms of own money:', T`${F(d.value, 1)}\cdot\frac{${F(A, 1)}}{7.5} = ${F(d.value * A / 7.5, 1)}`],
        ['Treasurer Robert Citron had achieved two points more than others for years, and nobody asked how. When the Federal Reserve raised rates in 1994, the fund lost around 1.6 billion, and one of the richest counties in America declared bankruptcy. Neither he nor the supervisory board had understood the products.', null],
      ]);
    }
    upd();
  }

  function vizSwap(root) {
    const f = frame(root, 'A financing with a hidden bet', 'A company pays 0.75 points less than the market rate on 200 million, as long as interest rates do not rise. Otherwise a formula with a multiplier applies.');
    const r = slider(f.ctr, { label: 'Interest rate in one year', min: 0.02, max: 0.09, step: 0.0025, value: 0.0625, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Threshold', min: 0.03, max: 0.07, step: 0.0025, value: 0.05, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Multiplier', min: 1, max: 25, step: 1, value: 12, format: n0 }, upd);
    function upd() {
      const S = x => -0.0075 + k.value * Math.max(0, x - b.value), X = linspace(0.02, 0.09, 50), v = S(r.value);
      draw(f.plot, { height: 200, x: { domain: [0.02, 0.09], label: 'Interest rate', format: p0 }, y: { domain: [-0.05, Math.max(0.05, S(0.09)) * 1.05], label: 'Surcharge on the market rate', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, S(x)]), color: C2, width: 3 }, { type: 'points', data: [[r.value, v]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Surcharge: <b>${h2(v)}</b></span><span>Extra cost a year: <b>${s1(200 * v)}</b> million</span>`;
      explain(f.calc, [
        ['Surcharge:', T`-0.75\% + ${k.value}\cdot\max(0,\ ${P(r.value, 2)} - ${P(b.value, 2)}) = ${P(v, 2)}`],
        ['The saving of 0.75 points was the premium for options which the company had sold without noticing. In 1994 several clients sued Bankers Trust over such swaps; recorded telephone calls showed that the bank’s employees had counted on their not understanding. The numbers here are invented.', null],
      ]);
    }
    upd();
  }

  const vizWhich = root => caseLab(root, 'Which risk was the main cause?', 'Choose the best description.', [
    ['American savings banks, 1980s', 0, 'Part 1', 'Long fixed-rate loans, short deposits.'],
    ['Continental Illinois 1984: large deposits from abroad withdrawn within ten days', 1, 'Part 1', ''],
    ['Barings 1995: trader controls his own settlement', 2, 'Part 3', ''],
    ['LTCM 1998: correlations taken from calm years', 3, 'Part 2', 'Combined with leverage and liquidity.'],
    ['Northern Rock 2007', 1, 'Part 1', ''],
    ['Niederhoffer 1997: a daily fall of over 5% considered impossible', 3, 'Part 2', ''],
    ['Bangladesh’s central bank 2016: forged payment orders in the SWIFT system', 2, 'Part 4', 'Cyber attack, an operational risk: 81 million US dollars were stolen, almost a billion had been attempted.'],
    ['Orange County 1994', 0, 'Part 3', 'With leverage and a lack of supervision.'],
  ], ['Interest rate risk', 'Funding liquidity', 'Operational risk', 'Model risk']);

  const vizFlag = root => caseLab(root, 'Which warning signal can be seen?', 'Every case contained signals beforehand. Classify them.', [
    ['Profits are much higher than the strategy described should permit.', 0, 'Part 3', 'Barings: “arbitrage” with fantastic profits.'],
    ['The same person trades and confirms the transactions.', 1, 'Part 3', ''],
    ['Reported debt falls at the end of each quarter and rises again a week later.', 2, 'Part 4', 'Lehman.'],
    ['Partners who lend to a partnership of the firm are its own finance director.', 1, 'Part 4', 'Enron: conflict of interest.'],
    ['The risk department asks for a change of model immediately after a limit breach.', 2, 'Part 2', 'London Whale.'],
    ['A municipal fund earns two points more than all others in “safe” bonds.', 0, 'Part 3', ''],
    ['A trader never takes a holiday.', 1, 'Part 3', ''],
  ], ['Unexplained profit', 'Missing separation of duties', 'Embellished figures']);

  KT.chapter({
    id: 'frm1fd/disasters', level: 'F1',
    kicker: 'FRM Part I · Foundations of Risk Management · Chapter 9',
    title: 'Learning From Financial Disasters',
    lead: 'Disasters are the teachers of risk management, and their fees are high. This chapter tells of twelve of them. The names change, the patterns do not: borrowed short and lent long, a model that was right until yesterday, a profit that nobody questioned, and somebody who warned too quietly.',
    tex: T`\text{ruin}\ \Leftarrow\ \htmlClass{c-beta}{\text{leverage}}\times\htmlClass{c-prem}{\text{surprise}} \gt \text{capital}`,
    legend: [['c-beta', 'our own choice'], ['c-prem', 'not our choice']],
    story: [
      ['di-liq', '<path d="M36 8 H84 L76 56 H44 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M40 34 H80 L76 56 H44 Z" fill="var(--hero-accent)"/><path d="M80 44 C96 44 96 54 104 58" stroke="currentColor" stroke-width="4" fill="none"/>', 'Interest and liquidity', 'Borrowed short, lent long'],
      ['di-mod', '<path d="M10 50 C34 50 40 14 58 14 S84 50 110 50" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="102" cy="26" r="8" fill="var(--hero-accent)"/>', 'Models and hedges', 'Right until yesterday'],
      ['di-rog', '<circle cx="60" cy="20" r="11" fill="currentColor"/><path d="M36 56 C36 34 84 34 84 56" fill="currentColor"/><path d="M44 20 H76" stroke="var(--hero-accent)" stroke-width="6"/>', 'Traders and products', 'Profit without questions'],
      ['di-gov', '<rect x="20" y="12" width="80" height="42" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M30 42 L48 30 L62 36 L90 20" stroke="currentColor" stroke-width="4" fill="none"/><path d="M26 58 L94 8" stroke="var(--hero-accent)" stroke-width="5"/>', 'Governance and reputation', 'Enron, Volkswagen, cyber'],
    ],
    secs: [
      ['di-theory', '0. Theory', 'What disasters have in common', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Leverage</b><p>Assets relative to own money. At 25, a loss of 4% is enough for ruin.</p></div>
<div><b>Maturity transformation</b><p>Borrowing short-term, lending long-term.</p></div>
<div><b>Liquidity crisis</b><p>Solvent on paper, but without money.</p></div>
<div><b>Rogue trader</b><p>Acts secretly beyond their powers.</p></div>
<div><b>Straddle</b><p>Call and put with the same strike; the seller bets on calm.</p></div>
<div><b>Convergence trade</b><p>Bet that two related prices will approach each other.</p></div>
<div><b>Haircut</b><p>Deduction made by a lender when valuing collateral.</p></div>
<div><b>Separation of duties</b><p>Whoever trades must not settle, book or control.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Engineers have examined accidents systematically since the nineteenth century, aviation keeps a public file on every crash. Finance long preferred silence. The collapse of Barings in 1995 was the turning point: the report of the Bank of England was read by bankers all over the world, and soon afterwards the term “operational risk” appeared in supervisory rules. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three ingredients</h3>
<deal dd>
<p>Hardly any disaster has a single cause. An <b>exposure</b> (often hidden or misunderstood) meets a <b>surprise</b>, and <b>leverage or short-term funding</b> leaves no time to wait for better days. A fourth ingredient makes it possible: nobody with authority asked questions as long as profits were good.</p>
<h3>Assumptions that turned out to be false</h3>
<div class="assume">
<p><b>1. “This cannot happen.”</b> A fall of more than 5% in a day, a run on a British bank, all markets closed simultaneously. It happened.</p>
<p><b>2. “We can always get money.”</b> Lenders withdraw together, and exactly when everybody needs them.</p>
<p><b>3. “He is our best man.”</b> High unexplained profit is a warning signal, not a certificate.</p>
<p><b>4. “It is legal, so it is all right.”</b> Clients, courts and voters judge differently.</p>
</div>`],
      ['di-liq', '1. Interest and liquidity', 'Savings banks, Continental, Northern Rock, Lehman', T`
<viz vizSl>
<p>In America more than 1,000 of about 3,200 savings banks disappeared between 1986 and 1995; the clean-up cost taxpayers over 100 billion US dollars. After interest rate risk had eaten up their capital, many sought rescue in risky loans: gambling for resurrection.</p>
<table class="t"><thead><tr><th>Case</th><th>What happened?</th><th>Lesson</th></tr></thead><tbody>
<tr><td><b>Continental Illinois</b> (1984)</td><td>energy loans bought from a tiny bank defaulted; the bank had few branches and lived on large deposits, of which 6 billion left within ten days</td><td>credit problems become funding problems; concentration of lenders is a risk</td></tr>
<tr><td><b>Northern Rock</b> (2007)</td><td>growth of 20% a year, financed by securitisation and money markets; all sources dried up at once, queues in front of branches</td><td>geographical diversification of funding does not help if all markets freeze</td></tr>
<tr><td><b>Lehman Brothers</b> (2008)</td><td>expanded property business after the turn of the market; assets about 31 times equity; financed overnight</td><td>leverage plus short-term money plus doubtful values</td></tr>
</tbody></table>
<viz vizLeh>
<p>There are no free solutions: long-term funding costs more, short-term loans are not wanted by customers, and liquid reserves earn little. Liquidity management consists of choosing this price consciously.</p>`],
      ['di-mod', '2. Models and hedges', 'Metallgesellschaft, Niederhoffer, LTCM, London Whale', T`
<p><b>Metallgesellschaft (1993):</b> long-term delivery contracts were hedged with short-term futures. When oil fell, margin payments exceeded the firm’s strength. The calculation is in <a href="#/frm1fd/firms">How Do Firms Manage Financial Risk?</a>. Lesson: with dynamic hedging, rolling over and cash flow belong to the plan.</p>
<viz vizNied>
<viz vizLtcm>
<p>Fourteen banks, called together by the Federal Reserve of New York, took over the fund for 3.6 billion US dollars in September 1998. Lessons: correlation and liquidity change together; stress tests must include <b>market impact</b> and the behaviour of imitators; lenders had not known how much the others had lent.</p>
<viz vizWhale>`],
      ['di-rog', '3. Traders and products', 'Barings, Orange County, Bankers Trust, Sachsen', T`
<viz vizBar>
<p>Nick Leeson was head trader in Singapore <b>and</b> head of settlement. Losses vanished into the error account 88888, while London celebrated his “riskless” profits and sent money for the margin calls. Lessons: separate trading and settlement; question unusual profits; reconcile cash flows with reported positions; heed audit reports. An audit had criticised his double role months earlier.</p>
<viz vizOrange>
<viz vizSwap>
<p><b>Sachsen Landesbank (2007):</b> a regional state-owned bank ran vehicles in Dublin with a volume many times its own capital, which bought American mortgage securities with short-term paper. When this could no longer be sold, the bank had to provide 17 billion euros and was sold over a weekend. Lesson: off-balance-sheet does not mean off-risk; and high returns from a business nobody at headquarters understands are a warning.</p>`],
      ['di-gov', '4. Governance and reputation', 'Enron, Volkswagen, cyber attacks', T`
<table class="t"><thead><tr><th>Case</th><th>What happened?</th><th>Lesson</th></tr></thead><tbody>
<tr><td><b>Enron</b> (2001)</td><td>booked future profits at once; hid debts in partnerships run by its own finance director; auditors also earned consulting fees</td><td>independent audit, real supervision by the board; led to the Sarbanes–Oxley Act</td></tr>
<tr><td><b>Volkswagen</b> (2015)</td><td>software recognised emission tests in about 11 million cars; the share lost a third within days, total costs exceeded 30 billion euros</td><td>reputation risk arises from conduct; a culture in which engineers dare not say “it cannot be done”</td></tr>
<tr><td><b>Bangladesh Bank</b> (2016)</td><td>intruders sent genuine-looking payment orders via SWIFT; a spelling error stopped most of them</td><td>security is as strong as the weakest participant in the network</td></tr>
</tbody></table>
<viz vizWhich>
<viz vizFlag>`],
      ['di-prac', 'In practice', 'How to learn from a disaster that hit others', T`
<ol class="steps">
<li><b>Collect facts</b><span class="who">risk</span><p>Official investigation reports rather than newspapers.</p></li>
<li><b>Timeline</b><span class="who">risk</span><p>When could it have been recognised for the first time, and by whom?</p></li>
<li><b>Chain</b><span class="who">risk, audit</span><p>Exposure, surprise, amplifier, failed control.</p></li>
<li><b>Translate</b><span class="who">workshop</span><p>Where do we have the same ingredients? Not the same product, the same pattern.</p></li>
<li><b>Calculate</b><span class="who">risk</span><p>What would the event cost us? How long does our liquidity last?</p></li>
<li><b>Test controls</b><span class="who">audit</span><p>Can one of our traders confirm their own transactions? Try it.</p></li>
<li><b>Decide</b><span class="who">risk committee</span><p>At most three measures, each with an owner and a date.</p></li>
<li><b>Tell the story</b><span class="who">training</span><p>Nobody remembers paragraphs, everybody remembers account 88888.</p></li>
</ol>`],
    ],
    deals: {
      dd: { w: 740, h: 170, aria: 'Ingredients of a disaster', nodes: { E: { x: 80, y: 70, label: 'Exposure', sub: 'hidden, misunderstood', kind: 'mkt', w: 135 }, S: { x: 270, y: 70, label: 'Surprise', sub: 'the “impossible”', kind: 'mkt', w: 125 }, L: { x: 460, y: 70, label: 'Leverage', sub: 'no time to wait', kind: 'bank', w: 125 }, R: { x: 655, y: 70, label: 'Disaster', sub: 'nobody had asked', kind: 'me', w: 125 } }, edges: [{ from: 'E', to: 'S', label: '', color: 'c1' }, { from: 'S', to: 'L', label: '', color: 'c2' }, { from: 'L', to: 'R', label: '', color: 'c2' }], caption: 'Remove one link and the same surprise merely costs money.' },
    },
    viz: { vizSl, vizLeh, vizNied, vizLtcm, vizWhale, vizBar, vizOrange, vizSwap, vizWhich, vizFlag },
    qa: [
      ['Describe the causes of the American savings bank crisis and the lesson for interest rate risk.', 'Savings banks granted long-term fixed-rate mortgages and financed them with short-term deposits. As long as the yield curve sloped upwards they earned the difference. When inflation and tight monetary policy raised short rates sharply around 1980, they paid more than they received, and capital melted away. Many then took on high credit risks. Assets and liabilities must therefore be matched in terms of interest rate sensitivity, or the gap hedged.', ['maturity mismatch', 'rise in short rates', 'gambling for resurrection']],
      ['Why did LTCM fail, although most of its bets were sound in the long run?', 'The fund’s leverage was about 25, so that small losses consumed its capital. The positions had been considered independent, but after Russia’s default in 1998 all investors fled into liquidity, and spreads widened everywhere at the same time. The positions were so large that they could not be closed without moving prices. Models based on calm years underestimated correlation and liquidity risk. The fund could not wait for convergence.', ['leverage', 'correlation in crises', 'liquidity, market impact']],
      ['Which controls failed at Barings, and which should have revealed the matter?', 'The trader was simultaneously responsible for settlement and could hide losses in an error account. Headquarters did not reconcile the money sent to Singapore with reported positions, accepted implausibly high profits from alleged arbitrage and did not follow up an audit warning. Separation of duties, independent confirmation, reconciliation of margin payments and an explanation of profit would have revealed it within days.', ['separation of duties', 'reconciliation', 'unexplained profit']],
      ['Compare Lehman Brothers and Northern Rock as funding crises.', 'Both financed long-term, hard-to-sell property assets with short-term money from professional lenders and had grown rapidly. Lehman was an investment bank with extreme leverage and doubtful valuations, financed by daily repo; its lenders demanded larger haircuts and withdrew. Northern Rock’s loans were largely sound, but securitisation and money markets closed at the same time. One became insolvent, the other was supported by the state and nationalised.', ['common pattern', 'differences in assets and leverage', 'outcome']],
      ['What does the Volkswagen case teach about reputation risk?', 'Reputation risk is usually the consequence of another risk, here deliberate violation of the law. Direct costs such as fines and recalls were joined by lost trust, falling sales, a lower share price and harm to an entire industry. A formal code of conduct had existed; what was missing was a culture in which employees could say that a target could not be reached legally. Reputation cannot be insured, only protected through conduct.', ['secondary risk', 'indirect costs', 'culture']],
    ],
    probs: [
      ['Yield curve (3 points)', 'Savings bank: 100 million of loans at 8%, 94 million of deposits, costs 0.8 million. Result with a short-term rate of 5.5% and of 13.5%?', [
        ['5.5%', T`$$8 - 5.17 - 0.8 = +2.03$$`],
        ['13.5%', T`$$8 - 12.69 - 0.8 = -5.49:\ \text{almost all equity of 6 in one year}$$`]]],
      ['Leverage (3 points)', 'Assets 700 billion, assets/equity 31. Which fall in value wipes out equity? With a fall of 2% and a haircut of 6%: how much funding is missing?', [
        ['Ruin', T`$$1/31 = 3.2\%$$`],
        ['Funding', T`$$700 - 22.6 = 677.4;\quad 686\cdot 0.94 = 644.8$$`],
        ['Missing', T`$$32.6\ \text{billion}$$`]]],
      ['Convergence (3 points)', 'Capital 4.8 billion, leverage 25, duration 7. Which widening of all spreads destroys the fund?', [
        ['Assets', T`$$4.8\cdot 25 = 120$$`],
        ['Condition', T`$$120\cdot 7\cdot x = 4.8\ \Rightarrow\ x = 0.571\% = 57\ \text{basis points}$$`]]],
      ['Straddle (2 points)', 'A trader sells a straddle, strike 19,000, for 1,000 points. Range of profit? Result at 17,800?', [
        ['Profit', T`$$18{,}000\ \text{to}\ 20{,}000$$`],
        ['17,800', T`$$1{,}000 - 1{,}200 = -200\ \text{points}$$`]]],
      ['Leveraged fund (3 points)', 'Own money 7.5 billion, 13 billion borrowed, duration 2.7. Rates rise by 3 points. Loss, and as a share of own money? And without borrowing?', [
        ['With', T`$$20.5\cdot 2.7\cdot 3\% = 1.66\ \text{billion} = 22\%$$`],
        ['Without', T`$$7.5\cdot 2.7\cdot 3\% = 0.61\ \text{billion} = 8.1\%$$`]]],
    ],
    mcq: [
      ['The American savings bank crisis was triggered mainly by:', ['a rise in short-term interest rates against fixed long-term income', 'the default of energy companies', 'a cyber attack', 'speculation in currencies'], 0, 'They had lent for 30 years at a fixed rate and paid savers more and more. This is a pure maturity mismatch.'],
      ['What was the decisive organisational weakness at Barings?', ['the same person was responsible for trading and settlement', 'too many risk managers', 'lack of computers', 'too small a bonus'], 0, 'He could record his own losses in a hidden account. No second person checked.'],
      ['Nick Leeson’s short straddles would have earned money if:', ['the Nikkei had hardly moved', 'the Nikkei had fallen strongly', 'the Nikkei had risen strongly', 'volatility had increased'], 0, 'He had sold calls and puts and earned the premium if nothing happened. After the earthquake in Kobe prices fell.'],
      ['Which case best illustrates the danger of changing a model in order to comply with a limit?', ['London Whale', 'Continental Illinois', 'Enron', 'Orange County'], 0, 'A new VaR model halved the risk figure so that the limit was respected. The position itself grew.'],
      ['LTCM’s stress tests were insufficient above all because they:', ['underestimated common movement and illiquidity in crises', 'ignored equity markets', 'were carried out too often', 'assumed no leverage'], 0, 'All strategies seemed different, but in 1998 everyone fled into liquid paper at the same time. Positions could no longer be sold.'],
      ['Orange County’s fund lost money in 1994 because:', ['interest rates rose while it held leveraged bonds', 'its issuers defaulted', 'interest rates fell', 'an employee stole money'], 0, 'Borrowed money bought long bonds. When the Fed raised rates, prices fell and lenders demanded money.'],
      ['Bankers Trust’s clients suffered mainly from:', ['leveraged structures they did not understand', 'exchange-traded futures', 'insolvency of Bankers Trust', 'inflation-linked bonds'], 0, 'Companies such as Procter &amp; Gamble bought swaps whose payments multiplied changes in interest rates, without understanding the price.'],
      ['An assets-to-equity ratio of 20 means that equity is exhausted by a fall in assets of:', ['5%', '20%', '2%', '10%'], 0, 'If 1 part of 20 is equity, 1/20 = 5% of loss is enough.'],
      ['Which case is primarily about governance and accounting fraud?', ['Enron', 'Metallgesellschaft', 'Northern Rock', 'Niederhoffer'], 0, 'Debts were hidden in special purpose entities and profits invented. The other cases concern liquidity or market bets.'],
      ['Metallgesellschaft’s American subsidiary got into difficulties because:', ['futures losses were payable at once while gains on contracts lay in the future', 'customers did not pay', 'oil prices rose', 'options expired worthless'], 0, 'When oil fell, margin had to be paid immediately. The customers’ fixed prices were worth more, but only over ten years.'],
      ['A trader in “riskless arbitrage” reports record profits. The best reaction of the risk manager:', ['demand an explanation of the source of profit and check positions', 'raise the limit', 'ignore it, as profits are not a risk', 'increase the bonus'], 0, 'Riskless and very profitable do not go together. Barings and Société Générale would have been discovered through this question.'],
      ['Northern Rock had diversified its funding geographically. Why did this not help?', ['All wholesale markets froze at the same time.', 'It had no loans.', 'Deposits were prohibited.', 'Exchange rates collapsed.'], 0, 'Different countries, but the same kind of lender. What matters is the type of source, not its location.'],
    ],
    sum: {
      formulas: [['ruin', T`$\text{loss} \ge 1/L$`, 'L = assets / equity'], ['loss on bonds', T`$A\cdot D\cdot\Delta y$`, 'A including borrowed money'], ['funding gap', T`$F_0 - A(1 - h)$`, 'higher haircut h'], ['short straddle', T`$p - |S - K|$`, 'bet on calm']],
      mistakes: [['The model was to blame.', 'Model, leverage and missing questions together.'], ['Solvent, therefore safe.', 'Liquidity kills faster.'], ['High profit proves skill.', 'First ask where it comes from.'], ['Such things happen only to others.', 'The pattern counts, not the product.']],
      terms: [['S&L', 'American savings and loan association'], ['rogue trader', 'exceeds powers secretly'], ['SIV, conduit', 'off-balance-sheet vehicle'], ['Repo 105', 'cosmetic reduction of debt at Lehman'], ['convergence trade', 'bet on shrinking differences'], ['gambling for resurrection', 'high risks in a hopeless situation']],
      goals: [['Interest rate risk: savings banks', 'Part 1, T1, P1'], ['Funding liquidity: Lehman, Continental, Northern Rock', 'Part 1, T4, P2'], ['Hedging strategies: Metallgesellschaft', 'Part 2'], ['Model risk: Niederhoffer, LTCM, London Whale', '<a href="#di-mod">Part 2</a>, T2, P3'], ['Rogue trading: Barings', '<a href="#di-rog">Part 3</a>, T3, P4'], ['Financial engineering: Bankers Trust, Orange County, Sachsen', 'Part 3, P5'], ['Reputation, governance, cyber', '<a href="#di-gov">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fd/erm">Enterprise Risk Management</a>. Next: <a href="#/frm1fd/crisis">Anatomy of the Great Financial Crisis</a>.',
    },
    defs: { L: ['Leverage', 'assets divided by equity'], A: ['Assets', ''], D: ['Duration', 'sensitivity to interest rates in years'], dy: ['Change in yield', ''], F0: ['Previous funding', ''], h: ['Haircut', ''], p: ['Premium received', ''], S: ['Index level', ''], K: ['Strike price', ''] },
    symbols: [['L', 'L'], ['A', 'A'], ['D', 'D'], [T`\Delta y`, 'dy'], ['F_0', 'F0'], ['h', 'h'], ['p', 'p'], ['S', 'S'], ['K', 'K']],
    terms: [['margin calls', 'Demands for additional security when a position loses money.'], ['repo', 'Sale of securities with an agreement to repurchase them: a secured loan.'], ['arbitrage', 'Profit from price differences without risk.'], ['market impact', 'Movement of the price caused by one’s own transaction.'], ['Sarbanes–Oxley Act', 'American law of 2002 on accounting, audit and responsibility of management.']],
  });
})();
