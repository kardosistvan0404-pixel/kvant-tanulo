/* CFA Level III pathway · Private Wealth · Advising the Wealthy
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, normCdf, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), g0 = sp(n0), g1 = sp(n1), g2 = sp(n2), mi = v => n1(v) + ' million', yr = v => n0(v) + ' years';
  const ann = (r, n) => r === 0 ? n : (1 - (1 + r) ** -n) / r;

  function vizDbl(root) {
    const f = frame(root, 'Three ways of relieving double taxation', 'Foreign income of 100. The source country taxes first, then comes the country of residence.');
    const s = slider(f.ctr, { label: 'Tax in the source country', min: 0, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Tax in the country of residence', min: 0, max: 0.5, step: 0.01, value: 0.32, format: p0 }, upd);
    function upd() {
      const a = s.value, b = h.value, R = [['No relief', b], ['Deduction', b * (1 - a)], ['Credit', Math.max(0, b - a)], ['Exemption', 0]];
      f.plot.innerHTML = table(['Method', 'Source country', 'Residence', 'Together', 'You keep'], R.map(([l, x]) => [l, n1(100 * a), n1(100 * x), '<b>' + n1(100 * (a + x)) + '</b>', n1(100 * (1 - a - x))]));
      f.out.innerHTML = `<span>Best for the taxpayer: <b>${a >= b ? 'credit and exemption are equal' : 'exemption'}</b></span><span>Relief of the credit: <b>${n1(100 * Math.min(a, b))}</b></span>`;
      explain(f.calc, [
        ['Exemption: only the source country taxes.', T`100\cdot ${F(a, 2)} = ${F(100 * a, 1)}`],
        ['Credit: the higher of the two rates.', T`100\cdot\max(${F(a, 2)};\ ${F(b, 2)}) = ${F(100 * Math.max(a, b), 1)}`],
        ['Deduction: foreign tax only reduces the tax base.', T`100\cdot(${F(a, 2)} + ${F(b, 2)} - ${F(a, 2)}\cdot ${F(b, 2)}) = ${F(100 * (a + b - a * b), 1)}`],
        ['The deduction is only partial relief: both states still tax the same income.', null],
      ]);
    }
    upd();
  }

  const vizConf = root => caseLab(root, 'Which conflict, or which tiebreaker?', 'Taxation by residence, by source, and the order of the OECD model.', [
    ['Lina lives in Country A, which taxes worldwide income, and receives rent from Country B, which taxes everything arising there.', 0, '', 'Residence–source: the most frequent conflict, relieved by exemption, credit or deduction.', ['Residence–source', 'Residence–residence', 'Source–source']],
    ['Two countries both consider Omar resident: one because of 190 days, the other because of his family.', 1, '', 'Both would tax worldwide income.', ['Residence–source', 'Residence–residence', 'Source–source']],
    ['Two states both say that the profit of the same online service arose there.', 2, '', 'Both claim to be the source.', ['Residence–source', 'Residence–residence', 'Source–source']],
    ['In a treaty dispute about residence, what is examined first?', 0, '', 'First: permanent home; then the centre of economic interests; then habitual abode; finally citizenship.', ['Where is the permanent home?', 'Which passport is held?', 'Where is the bank account?']],
    ['Which country taxes the gain on a holiday home under the model treaty?', 1, '', 'For real estate the location decides.', ['The country of residence', 'The country of the property', 'The country of citizenship']],
    ['A US citizen has been living in Singapore for ten years. Does US income tax still apply?', 0, '', 'The USA taxes its citizens’ worldwide income; only relief or renouncing helps.', ['Yes, by citizenship', 'No, because of residence', 'Only on US shares']],
  ], ['', '', '']);

  function vizExit(root) {
    const f = frame(root, 'Emigrate? Exit tax against a lower yearly tax', 'Wealth of 20 million. The deemed gain is taxed on departure; those who stay pay the same tax only on a later sale.');
    const b = slider(f.ctr, { label: 'Cost base', min: 0, max: 20, step: 1, value: 8, format: mi }, upd);
    const x = slider(f.ctr, { label: 'Exit tax / capital gains tax', min: 0, max: 0.4, step: 0.01, value: 0.24, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Yearly tax on returns at home', min: 0, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'In the new country', min: 0, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const r = 0.06, X = x.value * (20 - b.value), S = n => 20 * (1 + r * (1 - a.value)) ** n - X, L = n => (20 - X) * (1 + r * (1 - c.value)) ** n, N = linspace(0, 25, 50); let be = null; for (let n = 0; n <= 25; n += 0.1) if (L(n) >= S(n) - 1e-9 && n > 0) { be = n; break; }
      const Y = N.flatMap(n => [S(n), L(n)]);
      draw(f.plot, { height: 200, x: { domain: [0, 25], label: 'Years', format: n0 }, y: { domain: [Math.min(...Y) * 0.9, Math.max(...Y) * 1.03], label: 'Wealth after all taxes, million', format: n0 }, legend: [{ label: 'stays', color: C4 }, { label: 'leaves', color: C1 }], series: [{ type: 'line', data: N.map(n => [n, S(n)]), color: C4, width: 2.5 }, { type: 'line', data: N.map(n => [n, L(n)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Exit tax now: <b>${n2(X)} million</b></span><span>${be === null ? 'Leaving <b>does not pay</b> within 25 years' : be < 0.15 ? 'Leaving is better <b>from the start</b>' : `Leaving is better after <b>${n1(be)} years</b>`}</span><span>Difference after 10 years: <b>${g2(L(10) - S(10))} million</b></span>`;
      explain(f.calc, [
        ['Exit tax on the deemed sale:', T`${F(x.value, 2)}\cdot(20 - ${b.value}) = ${F(X, 2)}`],
        ['If the client leaves, after 10 years (6% return):', T`(20 - ${F(X, 2)})\cdot(1 + 0.06\cdot ${F(1 - c.value, 2)})^{10} = ${F(L(10), 2)}`],
        ['If the client stays, and pays the tax on the old gain only at that time:', T`20\cdot(1 + 0.06\cdot ${F(1 - a.value, 2)})^{10} - ${F(X, 2)} = ${F(S(10), 2)}`],
        ['Money is only one side: the home, the family, the school and genuine relocation count as well. Tax offices examine whether the move is real.', null],
      ]);
    }
    upd();
  }

  function vizGift(root) {
    const f = frame(root, 'Give now or leave it in the will?', 'Relative value above 1: the gift is better. The same amount is given in all three cases.');
    const n = slider(f.ctr, { label: 'Expected years until death', min: 1, max: 40, step: 1, value: 15, format: n0 }, upd);
    const rg = slider(f.ctr, { label: 'After-tax return of the recipient', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const re = slider(f.ctr, { label: 'After-tax return of the giver', min: 0, max: 0.1, step: 0.005, value: 0.045, format: p1 }, upd);
    const tg = slider(f.ctr, { label: 'Gift tax', min: 0, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    const te = slider(f.ctr, { label: 'Estate tax', min: 0, max: 0.6, step: 0.01, value: 0.4, format: p0 }, upd);
    function upd() {
      const q = ((1 + rg.value) / (1 + re.value)) ** n.value / (1 - te.value), a = q, b = q * (1 - tg.value), c = q * (1 - tg.value + tg.value * te.value), M = Math.max(a, 1.2);
      f.plot.innerHTML = bars([['Tax-free gift', a, C1], ['Taxable, recipient pays', b, C4], ['Taxable, giver pays', c, C3], ['Bequest (reference)', 1, MUTED]].map(([l, v, col]) => ({ label: l, off: 0, w: 100 * v / M, color: col, text: n2(v) })));
      f.out.innerHTML = `<span>${b > 1 ? 'A gift is better in every case' : a > 1 ? 'Only as long as there is an exemption, or if the giver pays the tax and its value is above 1' : 'A bequest is better'}</span>`;
      explain(f.calc, [
        ['Tax-free gift:', T`\frac{${F(1 + rg.value, 3)}^{${n.value}}}{${F(1 + re.value, 3)}^{${n.value}}\cdot(1 - ${F(te.value, 2)})} = ${F(a, 2)}`],
        ['Recipient pays the gift tax:', T`${F(a, 2)}\cdot(1 - ${F(tg.value, 2)}) = ${F(b, 2)}`],
        ['Giver pays it: the tax paid leaves the estate, so estate tax is also reduced:', T`${F(a, 2)}\cdot(1 - ${F(tg.value, 2)} + ${F(tg.value, 2)}\cdot ${F(te.value, 2)}) = ${F(c, 2)}`],
        ['If returns are equal, time drops out: only tax rates decide. If the giver earns more, a long time favours the bequest.', null],
      ]);
    }
    upd();
  }

  function vizProp(root) {
    const f = frame(root, 'Who gets what? Two property regimes', 'Million. A brought own wealth into the marriage; during it both acquired assets, and A inherited something. Simplified rules; local law decides.');
    const b = slider(f.ctr, { label: 'A’s wealth before marriage', min: 0, max: 10, step: 0.5, value: 3, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Earned by A during marriage', min: 0, max: 20, step: 0.5, value: 9, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Earned by B', min: 0, max: 20, step: 0.5, value: 1, format: n1 }, upd);
    const i = slider(f.ctr, { label: 'A’s inheritance, kept separately', min: 0, max: 10, step: 0.5, value: 2, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Part of the inheritance mixed into the joint account', min: 0, max: 1, step: 0.1, value: 0, format: p0 }, upd);
    function upd() {
      const mix = i.value * m.value, com = a.value + c.value + mix, own = b.value + i.value - mix, tot = own + com, M = Math.max(tot, 1), R = [['Community: A', own + com / 2, C1], ['Community: B', com / 2, C3], ['Separate: A', own + a.value + mix / 2, C1], ['Separate: B', c.value + mix / 2, C3]];
      f.plot.innerHTML = bars(R.map(([l, v, col]) => ({ label: l, off: 0, w: 100 * v / M, color: col, text: n1(v) })));
      f.out.innerHTML = `<span>B receives <b>${n1(com / 2)}</b> in a community regime, <b>${n1(c.value + mix / 2)}</b> in a separate one</span><span>Total: <b>${n1(tot)}</b></span>`;
      explain(f.calc, [
        ['Community of property: what was acquired in marriage is halved.', T`\frac{${F(a.value, 1)} + ${F(c.value, 1)} + ${F(mix, 1)}}{2} = ${F(com / 2, 1)}`],
        ['Separate property: everyone keeps their own; only what was mixed is shared:', T`${F(c.value, 1)} + \frac{${F(mix, 1)}}{2} = ${F(c.value + mix / 2, 1)}`],
        ['An inheritance should therefore be kept in a separate account, with documents. A prenuptial agreement may be invalid in some countries.', null],
      ]);
    }
    upd();
  }

  function vizConc(root) {
    const f = frame(root, 'One share or diversified? Mean, median, danger', 'Value 100 with zero cost base; 8% expected return in both cases. Selling now costs the tax; tax is due on the final gain, too.');
    const s = slider(f.ctr, { label: 'Volatility of the single share', min: 0.2, max: 0.7, step: 0.05, value: 0.45, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Capital gains tax', min: 0, max: 0.4, step: 0.01, value: 0.22, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 2, max: 30, step: 1, value: 15, format: n0 }, upd);
    function upd() {
      const N = n.value, m = 1.08 ** N, st = 100 * (1 - t.value), q = s.value, d = 0.16, A = z => 100 * m * Math.exp(-q * q * N / 2 + q * Math.sqrt(N) * z) * (1 - t.value), B = z => { const V = st * m * Math.exp(-d * d * N / 2 + d * Math.sqrt(N) * z); return V - (V - st) * t.value; }, EA = 100 * m * (1 - t.value), EB = st * m - st * (m - 1) * t.value, pl = (st0, v, L) => normCdf((Math.log(L / (st0 * m)) + v * v * N / 2) / (v * Math.sqrt(N))), Z = linspace(-1.6449, 1.6449, 40), M = Math.max(A(0.7), B(1.6449));
      const pa = pl(100, q, st / (1 - t.value)), pb = pl(st, d, st);
      draw(f.plot, { height: 210, x: { domain: [5, 95], label: 'Percentile of outcomes', format: n0 }, y: { domain: [0, M], label: 'Final value after tax', format: n0 }, legend: [{ label: 'single share', color: C2 }, { label: 'diversified', color: C1 }], series: [{ type: 'hline', value: st, color: MUTED }, { type: 'line', data: Z.filter(z => A(z) <= M).map(z => [100 * normCdf(z), A(z)]), color: C2, width: 3 }, { type: 'line', data: Z.map(z => [100 * normCdf(z), B(z)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Mean: <b>${n0(EA)}</b> / <b>${n0(EB)}</b></span><span>Median: <b>${n0(A(0))}</b> / <b>${n0(B(0))}</b></span><span>Chance of ending below today’s after-tax value: <b>${p0(pa)}</b> / <b>${p0(pb)}</b></span>`;
      explain(f.calc, [
        ['After-tax value today, that is the starting amount of the diversified portfolio:', T`100\cdot(1 - ${F(t.value, 2)}) = ${F(st, 0)}`],
        ['The median of a lognormal outcome is lower than the mean:', T`100\cdot 1.08^{${N}}\cdot e^{-${F(q, 2)}^2\cdot ${N}/2}\cdot ${F(1 - t.value, 2)} = ${F(A(0), 0)}`],
        ['The average of the single share is driven up by a few huge winners. The typical owner ends up with much less; company-specific risk is not rewarded.', null],
      ]);
    }
    upd();
  }

  function vizStage(root) {
    const f = frame(root, 'Selling at once or over several years', 'Yearly gain up to 200: 10%, from 200 to 600: 18%, above: 28% (thousand). The time value of money is ignored.');
    const g = slider(f.ctr, { label: 'Total gain', min: 200, max: 6000, step: 100, value: 1500, format: v => n0(v) + ' thousand' }, upd);
    const n = slider(f.ctr, { label: 'Number of years', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const tax = x => 0.1 * Math.min(x, 200) + 0.18 * Math.max(0, Math.min(x, 600) - 200) + 0.28 * Math.max(0, x - 600), S = Array.from({ length: 10 }, (_, i) => (i + 1) * tax(g.value / (i + 1))), M = S[0], y = g.value / n.value;
      f.plot.innerHTML = bars(S.map((v, i) => ({ label: (i + 1) + (i ? ' years' : ' year'), off: 0, w: 100 * v / M, color: i + 1 === n.value ? C3 : C1, text: n0(v) })));
      f.out.innerHTML = `<span>Tax at once: <b>${n0(S[0])} thousand</b> (${p1(S[0] / g.value)})</span><span>Over ${n.value} years: <b>${n0(S[n.value - 1])} thousand</b> (${p1(S[n.value - 1] / g.value)})</span>`;
      explain(f.calc, [
        ['Gain a year:', T`\frac{${g.value}}{${n.value}} = ${F(y, 0)}`],
        ['Tax a year:', T`0.10\cdot ${F(Math.min(y, 200), 0)} + 0.18\cdot ${F(Math.max(0, Math.min(y, 600) - 200), 0)} + 0.28\cdot ${F(Math.max(0, y - 600), 0)} = ${F(tax(y), 0)}`],
        ['Meanwhile concentration risk remains: a fall in price may cost more than the tax saved. Hence the hedge or a completion portfolio for the unsold part.', null],
      ]);
    }
    upd();
  }

  function vizSale(root) {
    const f = frame(root, 'Which buyer? The price is not everything', 'Company value about 40 million, zero cost base, 20% tax on receipt, 8% discount rate. Prices offered: strategic 42, financial 37, employees 45, recapitalisation for 38.');
    const d = slider(f.ctr, { label: 'Employees’ yearly chance of default', min: 0, max: 0.25, step: 0.01, value: 0.08, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly growth of the retained share', min: -0.1, max: 0.3, step: 0.01, value: 0.1, format: sp(p0) }, upd);
    function upd() {
      const v = 1.08, note = 45 * 0.85 / 8, q = Array.from({ length: 8 }, (_, i) => note * (1 - d.value) ** (i + 1) / v ** (i + 1)).reduce((a, b) => a + b, 0), k = ((1 + g.value) / v) ** 4;
      const R = [['Strategic buyer', 42, 0, 'none'], ['Financial buyer (20% kept)', 37 * 0.8, 37 * 0.2 * k, 'stays 4 years'], ['Management buyout (85% note)', 45 * 0.15, q, 'may get it back'], ['Leveraged recapitalisation (35% kept)', 38 * 0.65, 38 * 0.35 * k, 'continues to run it']], M = Math.max(...R.map(x => x[1] + x[2]), 42) * 0.8;
      f.plot.innerHTML = bars(R.flatMap(([l, a, b]) => [{ label: l, off: 0, w: 100 * 0.8 * a / M, color: C3, text: n1(0.8 * a) + ' now' }, { label: '', off: 100 * 0.8 * a / M, w: 100 * 0.8 * b / M, color: C4, text: b ? n1(0.8 * b) + ' later' : '–' }]));
      f.out.innerHTML = `<span>Employees’ offer together: <b>${n1(0.8 * (45 * 0.15 + q))}</b> instead of the nominal ${n1(36)}</span><span>Recapitalisation: <b>${n1(0.8 * 38 * (0.65 + 0.35 * k))}</b></span>`;
      explain(f.calc, [
        ['Strategic buyer, after tax:', T`42\cdot 0.8 = 33.6`],
        ['Employees: 15% at once, the rest in 8 yearly instalments, which may stop at any time:', T`0.8\cdot\left(6.75 + ${F(note, 2)}\cdot\sum_{t=1}^{8}\frac{(1 - ${F(d.value, 2)})^t}{1.08^t}\right) = ${F(0.8 * (6.75 + q), 1)}`],
        ['Retained share after four years, at today’s value:', T`\left(\frac{${F(1 + g.value, 2)}}{1.08}\right)^4 = ${F(k, 2)}\ \text{times}`],
        ['Those who want a clean break choose the strategic buyer; those who want to stay on, the recapitalisation.', null],
      ]);
    }
    upd();
  }

  function vizRE(root) {
    const f = frame(root, 'Money from a building without selling it', 'Office building worth 12 million, no debt, cost base 2 million, tax 25%. Rent after costs 6.5% of today’s value.');
    const l = slider(f.ctr, { label: 'Loan to value', min: 0.1, max: 0.8, step: 0.05, value: 0.45, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Mortgage rate (interest only)', min: 0.02, max: 0.12, step: 0.0025, value: 0.05, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Later change of the building’s value', min: -0.5, max: 0.5, step: 0.05, value: -0.2, format: sp(p0) }, upd);
    function upd() {
      const L = 12 * l.value, rent = 12 * 0.065, int = L * r.value, sale = 12 - 0.25 * 10, E0 = 12 - L, E1 = 12 * (1 + d.value) - L;
      f.plot.innerHTML = bars([{ label: 'Cash from a sale', off: 0, w: 100 * sale / 12, color: C4, text: n1(sale) }, { label: 'Cash from a mortgage', off: 0, w: 100 * L / 12, color: C3, text: n1(L) }, { label: 'Rent a year × 10', off: 0, w: 100 * rent * 10 / 12, color: C1, text: n2(rent) }, { label: 'Interest a year × 10', off: 0, w: Math.min(100, 100 * int * 10 / 12), color: C2, text: n2(int) }]);
      f.out.innerHTML = `<span>Rent covers interest <b>${n1(rent / int)} times</b></span><span>Change of equity in the building: <b>${sp(p0)((E1 - E0) / E0)}</b> for a ${sp(p0)(d.value)} change of value</span>${E1 < 0 ? '<span><b>Equity is negative</b>: with a non-recourse loan the bank bears the rest</span>' : ''}`;
      explain(f.calc, [
        ['Sale, after tax:', T`12 - 0.25\cdot(12 - 2) = ${F(sale, 1)}`],
        ['Mortgage: cash without tax, control and future growth remain.', T`${F(l.value, 2)}\cdot 12 = ${F(L, 1)}`],
        ['Interest and leverage:', T`${F(L, 1)}\cdot ${P(r.value, 2)} = ${F(int, 2)};\qquad \frac{12}{12 - ${F(L, 1)}} = ${F(12 / E0, 2)}`],
        ['Property-specific risk decreases if the cash is diversified, but leverage increases market risk. Good with low fixed rates and a growing economy, bad with floating rates in a recession.', null],
      ]);
    }
    upd();
  }

  function bs(S, K, r, s, t, call) { const d1 = (Math.log(S / K) + (r + s * s / 2) * t) / (s * Math.sqrt(t)), d2 = d1 - s * Math.sqrt(t), c = S * normCdf(d1) - K * Math.exp(-r * t) * normCdf(d2); return call ? c : c - S + K * Math.exp(-r * t); }
  function vizCollar(root) {
    const f = frame(root, 'Hedging a share position: four shapes', 'Share price 100, one year, interest rate 3%. Value of the position at expiry, with the premium.');
    const k = slider(f.ctr, { label: 'Floor (strike of the put bought)', min: 80, max: 100, step: 1, value: 92, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility', min: 0.15, max: 0.6, step: 0.01, value: 0.32, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Share price at expiry', min: 40, max: 180, step: 1, value: 70, format: n0 }, upd);
    function upd() {
      const p = bs(100, k.value, 0.03, s.value, 1, false), lo = k.value - 18, p2v = bs(100, lo, 0.03, s.value, 1, false), pr = 1.03; let a = 90, b = 600; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; bs(100, m, 0.03, s.value, 1, true) > p ? a = m : b = m; }
      const Kc = (a + b) / 2, fn = { put: v => Math.max(v, k.value) - p * pr, spr: v => v + Math.max(0, k.value - v) - Math.max(0, lo - v) - (p - p2v) * pr, col: v => Math.min(Math.max(v, k.value), Kc), box: () => 100 * pr }, X = linspace(40, 180, 140), v = x.value;
      draw(f.plot, { height: 230, x: { domain: [40, 180], label: 'Share price at expiry', format: n0 }, y: { domain: [40, 180], label: 'Value of the position', format: n0 }, legend: [{ label: 'no hedge', color: MUTED }, { label: 'protective put', color: C1 }, { label: 'put spread', color: C5 }, { label: 'zero-cost collar', color: C4 }, { label: 'short sale against the box', color: C3 }], series: [{ type: 'vline', value: v, color: MUTED }, { type: 'line', data: X.map(z => [z, z]), color: MUTED, width: 1.5 }, { type: 'line', data: X.map(z => [z, fn.put(z)]), color: C1, width: 2.5 }, { type: 'line', data: X.map(z => [z, fn.spr(z)]), color: C5, width: 2 }, { type: 'line', data: X.map(z => [z, fn.col(z)]), color: C4, width: 3 }, { type: 'line', data: X.map(z => [z, 100 * pr]), color: C3, width: 2 }] });
      f.out.innerHTML = `<span>At ${n0(v)}: put <b>${n1(fn.put(v))}</b>, spread <b>${n1(fn.spr(v))}</b>, collar <b>${n1(fn.col(v))}</b>, short sale <b>${n1(103)}</b></span><span>Collar: floor <b>${n0(k.value)}</b>, cap <b>${n1(Kc)}</b></span>`;
      explain(f.calc, [
        ['Put premium today (Black–Scholes) and with a year’s interest:', T`${F(p, 2)}\cdot 1.03 = ${F(p * pr, 2)}`],
        ['Put spread: also sells a put at ' + n0(lo) + ', so protection ends there:', T`${F(p, 2)} - ${F(p2v, 2)} = ${F(p - p2v, 2)}`],
        ['Zero-cost collar: the strike at which the call sold is worth exactly the same:', T`K_{call} = ${F(Kc, 1)}`],
        ['Short sale against the box: no risk remains, only the risk-free return. For this very reason many tax offices consider it a sale (constructive sale).', null],
      ]);
    }
    upd();
  }

  function vizMon(root) {
    const f = frame(root, 'How much cash can be obtained from a share position?', 'The better the hedge, the larger the loan. Typical ratios; the prepaid variable forward pays 88%.');
    const v = slider(f.ctr, { label: 'Value of the position', min: 3, max: 50, step: 1, value: 15, format: mi }, upd);
    const b = slider(f.ctr, { label: 'Cost base', min: 0, max: 1, step: 0.05, value: 0.1, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Tax', min: 0, max: 0.45, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const V = v.value, sale = V * (1 - t.value * (1 - b.value)), R = [['Sale', sale, 'due now', 'none'], ['Line of credit, no hedge', 0.5 * V, 'deferred', 'full'], ['Collar + loan', 0.8 * V, 'deferred, if the range is wide enough', 'between the two strikes'], ['Prepaid variable forward', 0.88 * V, 'deferred until delivery', 'some upside'], ['Total return swap + loan', 0.95 * V, 'uncertain', 'none'], ['Short sale against the box', 0.97 * V, 'often counts as a sale', 'none'], ['Exchange fund', 0, 'deferred', 'diversified, but no cash']];
      f.plot.innerHTML = table(['Tool', 'Cash now, million', 'Tax', 'Price risk remaining'], R.map(r => [r[0], n2(r[1]), r[2], r[3]]));
      f.out.innerHTML = `<span>Tax due on a sale: <b>${n2(V - sale)} million</b></span><span>More cash than a sale is offered by: <b>${R.slice(1, 6).filter(r => r[1] > sale).map(r => r[0].toLowerCase()).join(', ') || 'none'}</b></span>`;
      explain(f.calc, [
        ['Sale:', T`${V} - ${F(t.value, 2)}\cdot(${V} - ${F(b.value * V, 2)}) = ${F(sale, 2)}`],
        ['Monetisation has two steps: hedge, then borrow against it. A loan is not taxable income.', null],
        ['Tax is only deferred, not cancelled. (In some countries it is cancelled for heirs by a step-up in basis.)', null],
      ]);
    }
    upd();
  }

  function vizAth(root) {
    const f = frame(root, 'A sportsperson’s nine years of earnings have to last for fifty', 'After-tax, real figures. The same living standard is wanted all life long.');
    const n = slider(f.ctr, { label: 'Years of earning', min: 3, max: 40, step: 1, value: 9, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Years afterwards', min: 10, max: 60, step: 1, value: 50, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Real return', min: 0, max: 0.06, step: 0.0025, value: 0.025, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Part actually saved', min: 0, max: 0.9, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const A = N => r.value ? ((1 + r.value) ** N - 1) / r.value : N, B = ann(r.value, l.value), a = A(n.value), S = B / (a + B), later = s.value * a / B, X = linspace(3, 40, 37);
      draw(f.plot, { height: 200, x: { domain: [3, 40], label: 'Years of earning', format: n0 }, y: { domain: [0, 1], label: 'Part of income to be saved', format: p0 }, series: [{ type: 'line', data: X.map(q => [q, B / (A(q) + B)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, S]], color: C4, r: 7 }, { type: 'points', data: [[n.value, s.value]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Saving needed: <b>${p0(S)}</b></span><span>If only ${p0(s.value)} is saved: spends ${p0(1 - s.value)} of income while earning, later <b>${p0(later)}</b></span>`;
      explain(f.calc, [
        ['Future value of saving 1 a year, and price of 1 a year for the later period:', T`${F(a, 2)};\qquad ${F(B, 2)}`],
        ['Equal living standard, if 1 − s = s · a / b:', T`s = \frac{${F(B, 2)}}{${F(a, 2)} + ${F(B, 2)}} = ${P(S, 0)}`],
        ['An employee with 40 years of earning needs a third or less; an athlete 50 to 75%. Injury may end the career even earlier, so insurance is also needed.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3pw/advising', level: 'III',
    kicker: 'CFA Level III pathway · Private Wealth',
    title: 'Advising the Wealthy',
    lead: 'A wealthy client may have three passports, two marriages, a company which nobody in the family wants, and shares which must not be sold. In this chapter such situations are untangled with tax rules, family law, sale strategies and derivatives.',
    tex: T`RV = \frac{\htmlClass{c-beta}{(1 + r_g)^n}\,(1 - T_g)}{\htmlClass{c-prem}{(1 + r_e)^n}\,(1 - T_e)}`,
    legend: [['c-beta', 'grows at the recipient'], ['c-prem', 'grows at the giver, then estate tax']],
    story: [
      ['ad-juris', '<circle cx="60" cy="32" r="25" fill="none" stroke="currentColor" stroke-width="4"/><path d="M35 32 H85 M60 7 C40 22 40 42 60 57 M60 7 C80 22 80 42 60 57" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Several countries', 'Citizenship, residence, double taxation'],
      ['ad-family', '<circle cx="36" cy="20" r="9" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="84" cy="20" r="9" fill="none" stroke="currentColor" stroke-width="4"/><path d="M45 20 H75 M60 20 V42" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="60" cy="50" r="7" fill="var(--hero-accent)"/>', 'Complex families', 'Property regimes, gift or bequest'],
      ['ad-owner', '<rect x="14" y="24" width="36" height="32" fill="none" stroke="currentColor" stroke-width="4"/><path d="M14 24 L32 10 L50 24" fill="none" stroke="currentColor" stroke-width="4"/><path d="M58 40 H98 M88 30 L100 40 L88 50" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Business owners', 'Concentration, sale, succession'],
      ['ad-exec', '<path d="M8 50 H40 L80 14 H112" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 58 L100 6" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/>', 'Executives, athletes, artists', 'Collar, monetisation, short careers'],
    ],
    secs: [
      ['ad-theory', 'Theory', 'Theory: the more wealth, the more special the problem', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Tax domicile</b><p>The country of residence for tax.</p></div>
<div><b>Source / residence</b><p>Tax by where income arises / where we live.</p></div>
<div><b>Exit tax</b><p>Tax on deemed sale at departure.</p></div>
<div><b>Community property</b><p>What is acquired in marriage belongs to both.</p></div>
<div><b>Bequest</b><p>Transfer by will, after death.</p></div>
<div><b>Concentrated position</b><p>An asset of 25% or more of wealth.</p></div>
<div><b>Monetisation</b><p>Cash without a taxable sale.</p></div>
<div><b>Collar</b><p>Put bought and call sold: floor and cap.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Double taxation became a serious matter after the First World War, when income tax rates had risen steeply everywhere. The <b>League of Nations</b> asked four economists for a study in 1923, and from their proposals grew the first model treaties, the ancestors of today’s OECD model. The saying about the third generation losing the fortune exists in many languages: “from shirtsleeves to shirtsleeves”, “from clogs to clogs”, and in Japan: “rice paddies to rice paddies”. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>For these clients risk is usually concentrated in one place: one company, one share, one career, one country. The adviser’s task is the same everywhere: take risk away from the essential goals in such a way that tax, control and family peace suffer as little as possible.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Tax rules are known and stable.</b> A treaty or an exemption may change within a year.</p>
<p><b>2. The relocation is genuine.</b> A letterbox address does not change residence.</p>
<p><b>3. The hedge does not count as a sale.</b> This has to be confirmed by a tax lawyer.</p>
<p><b>4. The buyer pays.</b> The value of a promissory note depends on the credit risk of the buyer.</p>
</div>`],
      ['ad-juris', 'Countries', 'Citizenship, residence and tax', T`
<p><b>Ways to citizenship:</b> birth, descent, naturalisation, marriage, investment (“golden visa”, golden passport). A visa gives residence, not necessarily citizenship.</p>
<table class="t"><tr><th>Advantages of several citizenships</th><th>Disadvantages</th></tr>
<tr><td>diversification, wider investments</td><td>administration, declarations</td></tr>
<tr><td>free movement, education, health care</td><td>double taxation</td></tr>
<tr><td>lawful tax optimisation</td><td>military service</td></tr>
<tr><td>political safety net</td><td>uncertain identity, foreign political risk</td></tr></table>
<viz conf>
<viz dbl>
<p><b>Model treaty:</b> priority of the residence country, except for real estate; withholding tax is limited (typically 15% on dividends, 10% on interest); information is exchanged; <b>treaty shopping</b> is restricted. Few treaties cover estate and gift tax.</p>
<viz exit>
<p>Some countries continue to tax for a few years after departure (shadow period). Evidence of a genuine move: home, family, work and doctor in the new country.</p>`],
      ['ad-family', 'Family', 'Complex family situations', T`
<table class="t"><tr><th>Legal system</th><th>Feature</th></tr>
<tr><td>Civil law</td><td>codes; the judge applies them. Often a compulsory share for heirs</td></tr>
<tr><td>Common law</td><td>court decisions shape the law; freedom of will, trust</td></tr>
<tr><td>Sharia</td><td>religious rules, with fixed shares in inheritance</td></tr></table>
<viz prop>
<p><b>Divorce:</b> full list of assets, valuation, liquidity for two households, the home, pension accounts (beneficiaries must be updated!), agreements before and after marriage. <b>Unmarried partners</b> have few automatic rights in many countries: a cohabitation agreement, a will, a trust and documented ownership are necessary. The same holds for same-sex couples wherever the law does not recognise them. In <b>blended families</b> the surviving spouse and the children of the first marriage often have opposing interests.</p>
<h3>Gift or bequest?</h3>
<viz gift>
<p>Beyond numbers: loss of control, maturity of the recipient, own needs, exemptions which can be used each year and by both spouses, and creditors of the recipient.</p>`],
      ['ad-owner', 'Owners', 'Entrepreneurs and business owners', T`
<p>The human capital of an entrepreneur is like a share, moreover the same share which makes up the wealth. Three typical concentrations: private company, listed share, real estate.</p>
<viz conc>
<p><b>Obstacles to selling</b> are often emotional: loyalty (“my father founded it”), endowment effect, overconfidence, status quo; or cognitive: anchoring, illusion of control. Good question: “If you had this amount in cash, would you buy this company with it today?”</p>
<viz stage>
<deal recap>
<viz sale>
<table class="t"><tr><th>Way out</th><th>Advantage</th><th>Price</th></tr>
<tr><td>Strategic buyer</td><td>highest price, clean break</td><td>loss of control</td></tr>
<tr><td>Financial buyer</td><td>quick, for mature companies</td><td>lower price, must stay on</td></tr>
<tr><td>Management buyout</td><td>knows the company</td><td>credit risk, may be returned</td></tr>
<tr><td>Recapitalisation</td><td>cash + future growth</td><td>indebted company</td></tr>
<tr><td>Employee ownership plan (ESOP)</td><td>tax advantage, gradual</td><td>administration</td></tr>
<tr><td>Flotation (IPO)</td><td>high value</td><td>costs, publicity, lock-up</td></tr>
<tr><td>Family</td><td>continuity</td><td>little cash</td></tr></table>
<p><b>Completion portfolio:</b> the rest of wealth is composed so as to complement the concentrated position; it reduces risk, but gives no cash.</p>
<viz re>
<p><b>Succession:</b> family council, common values, preparation of successors; voting shares retained and non-voting ones transferred; estate freeze: future growth goes to the heirs. For a minority stake in a private company the taxable value is reduced by discounts.</p>`],
      ['ad-exec', 'Executives', 'Executives, sportspeople, artists', T`
<p><b>Executives’ pay:</b> salary, bonus, shares and options, deferred pay. Their salary, bonus and wealth depend on the same company. As <b>insiders</b> they may sell only in certain periods, with disclosure, sometimes by a plan fixed in advance.</p>
<viz collar>
<table class="t"><tr><th>To make protection cheaper</th><th>Price</th></tr>
<tr><td>lower strike</td><td>the first loss is ours</td></tr>
<tr><td>shorter term</td><td>rollover risk</td></tr>
<tr><td>put spread</td><td>no protection in a crash</td></tr>
<tr><td>knock-out put</td><td>ceases above a given price</td></tr>
<tr><td>selling a call</td><td>upside is limited</td></tr></table>
<viz mon>
<deal exch>
<p><b>Tax of options:</b> premium received may be taxed as ordinary income, while premium paid only increases the cost base: this mismatch makes the “zero-cost” collar costly after tax. <b>OTC</b> contracts can be tailored but carry counterparty risk; <b>exchange-traded</b> ones are transparent and easy to close.</p>
<viz ath>
<p><b>Athletes and artists:</b> short or irregular earnings, sudden wealth, many “friends” with investment ideas. A budget, tax reserve, disability cover, simple investments, and a second career are what they need most. Artists often have lean years first, then a longer success stage.</p>`],
      ['ad-prac', 'In practice', 'How is it done in practice? Sale of a family brewery', T`
<ol class="steps">
<li><b>Situation</b><span class="who">adviser</span><p>Owner (61), brewery 35 million = 88% of wealth; two children, neither wants to run it.</p></li>
<li><b>Primary capital</b><p>Need for retirement: 14 million; available today: 3 million.</p></li>
<li><b>Emotional side</b><p>Family discussion: what should the name stand for in twenty years?</p></li>
<li><b>Before the sale</b><span class="who">tax lawyer</span><p>10% of non-voting shares given to the children, at a minority discount.</p></li>
<li><b>Bidding</b><span class="who">M&A bank</span><p>Strategic buyer 36, private equity 31 with a 25% stake retained, employees 38 with a note.</p></li>
<li><b>Decision</b><p>Strategic buyer: 80% cash, 20% after two years, bank guarantee.</p></li>
<li><b>Investment</b><p>14 million: safety and market bucket; the rest: endowment, foundation, new ventures.</p></li>
<li><b>Governance</b><p>Yearly family meeting; the children manage the foundation together.</p></li>
</ol>`],
    ],
    deals: {
      recap: { w: 740, h: 290, aria: 'Leveraged recapitalisation of a family company', nodes: { O: { x: 100, y: 145, label: 'Owner', sub: '100% → 35%', kind: 'me', w: 130 }, C: { x: 380, y: 145, label: 'Company', kind: 'bank', w: 130 }, F: { x: 640, y: 60, label: 'Fund', sub: '0% → 65%', kind: 'mkt', w: 120 }, B: { x: 640, y: 230, label: 'Bank', kind: 'mkt', w: 110 } }, edges: [{ from: 'O', to: 'C', label: '65% of shares', color: 'c1', lane: 1 }, { from: 'C', to: 'O', label: 'cash', color: 'c3', lane: 1 }, { from: 'F', to: 'C', label: 'capital', color: 'c3' }, { from: 'B', to: 'C', label: 'loan', color: 'c4' }], caption: 'Partly cashed out, but still on board: the owner sells most of the shares, and hopes for a second sale with the fund.' },
      exch: { w: 740, h: 280, aria: 'Exchange fund', nodes: { A: { x: 105, y: 45, label: 'Share A', sub: 'low cost base', kind: 'me', w: 140 }, B: { x: 105, y: 135, label: 'Share B', sub: 'low cost base', kind: 'me', w: 140 }, C: { x: 105, y: 225, label: 'Share C', sub: 'low cost base', kind: 'me', w: 140 }, E: { x: 385, y: 135, label: 'Exchange fund', kind: 'bank', w: 150 }, U: { x: 635, y: 135, label: 'Fund units', sub: 'old cost base', kind: 'mkt', w: 130 } }, edges: [{ from: 'A', to: 'E', label: '', color: 'c1' }, { from: 'B', to: 'E', label: 'contribute', color: 'c1' }, { from: 'C', to: 'E', label: '', color: 'c1' }, { from: 'E', to: 'U', label: 'to each', color: 'c3' }], caption: 'Everyone gives a different share, and receives a part of the whole. Diversified, tax deferred; the holding period lasts several years.' },
    },
    viz: { dbl: vizDbl, conf: vizConf, exit: vizExit, gift: vizGift, prop: vizProp, conc: vizConc, stage: vizStage, sale: vizSale, re: vizRE, collar: vizCollar, mon: vizMon, ath: vizAth },
    qa: [
      ['Compare the three methods of relief from double taxation.', 'Exemption: the residence country does not tax foreign income, so the source rate is final. Credit: foreign tax is subtracted from domestic tax, so the higher rate is paid. Deduction: foreign tax only reduces the base, so the burden is a + b − a·b, partial relief. For the taxpayer exemption is best whenever the foreign rate is lower.', ['source rate', 'the higher of the two', 'a + b − ab']],
      ['When is a lifetime gift better than a bequest?', 'If the relative value exceeds 1: no or low gift tax, high estate tax, and the recipient earns a higher after-tax return. If the giver pays gift tax, the estate decreases by it as well, which is a further advantage. Against it: loss of control, own later needs, immature recipients, and step-up in basis at death in some countries.', ['RV > 1', 'giver pays: + Tg·Te', 'loss of control']],
      ['Why does a high average not justify keeping a single share?', 'The expected value is raised by a few extreme winners; with 45% volatility the median is far below the mean, and the probability of loss is large even after 15 years. Company-specific risk brings no additional expected return. The tax due on sale is a known cost, compared with which the risk of falling into poverty is greater.', ['median < mean', 'unrewarded risk', 'tax as the price of safety']],
      ['Which ways out would you recommend to an owner who wants a clean break, and to one who wants to go on working?', 'Clean break: strategic buyer, high price, mostly cash. A buyout by employees with a large promissory note would be a poor choice because of credit risk and possible return of the company. Going on: leveraged recapitalisation or financial buyer, which gives cash and lets the owner participate in further growth.', ['strategic', 'note = credit risk', 'recapitalisation']],
      ['How can an executive obtain cash from shares that should not be sold?', 'First a hedge, then a loan: collar, prepaid variable forward, total return swap, short forward. The more complete the hedge, the higher the loan, but also the greater the risk of a constructive sale. Insider rules, disclosure and public perception are limits. An exchange fund diversifies without tax, but gives no cash.', ['hedge + borrow', 'loan to value rises', 'constructive sale']],
    ],
    probs: [
      ['Double taxation (3 points)', 'Foreign income of 400 thousand; source tax 25%, residence tax 38%. Total tax with exemption, credit and deduction?', [
        ['Exemption', T`$$400\cdot 0.25 = 100$$`],
        ['Credit', T`$$400\cdot 0.38 = 152\quad(100 + 52)$$`],
        ['Deduction', T`$$400\cdot(0.25 + 0.38 - 0.095) = 214$$`]]],
      ['Gift or bequest (5 points)', 'Time until death 12 years. Giver: 6% return, tax on it 30%. Recipient: 6%, tax 15%. Gift tax 35%, estate tax 40%. Relative value for a tax-free gift, and for a taxable one paid by the recipient and by the giver?', [
        ['After-tax returns', T`$$6\%\cdot 0.85 = 5.1\%;\qquad 6\%\cdot 0.7 = 4.2\%$$`],
        ['Tax-free', T`$$\frac{1.051^{12}}{1.042^{12}\cdot 0.6} = \frac{1.8166}{1.6384\cdot 0.6} = 1.85$$`],
        ['Recipient pays', T`$$1.848\cdot 0.65 = 1.20$$`],
        ['Giver pays', T`$$1.848\cdot(0.65 + 0.35\cdot 0.4) = 1.46$$`],
        ['Recommendation', 'Give in every case, first within the exemption; if tax is due, the giver should pay it, provided enough remains for own needs.']]],
      ['Staged sale (4 points)', 'Gain 900 thousand. Tax: up to 150: 12%, 150–500: 20%, above: 30%. Tax at once and evenly in three years?', [
        ['At once', T`$$18 + 70 + 120 = 208$$`],
        ['Three years', T`$$3\cdot(18 + 0.2\cdot 150) = 3\cdot 48 = 144$$`],
        ['Weighing', '64 thousand saved and deferral, but two thirds of the concentration remains for a while: hedge.']]],
      ['Primary capital (4 points)', 'A couple needs 12 million of primary capital. Wealth: home 1.5, bonds and shares 2.5, company 22 million (cost base 2, tax 20%). Is there a shortage? Is a sale enough? A buyer offers 85% cash and a note for the rest.', [
        ['Shortage', T`$$12 - (1.5 + 2.5) = 8$$`],
        ['Sale after tax', T`$$22 - 0.2\cdot 20 = 18$$`],
        ['Cash part', T`$$0.85\cdot 18 = 15.3 \gt 8$$`],
        ['Assessment', 'The cash alone covers primary goals; the note (about 2.7 million) belongs to the aspirational bucket.']]],
      ['Collar and taxes (4 points)', 'Shares worth 6 million. Put premium paid 240 thousand, call premium received 240 thousand. Premium received is taxed at 35%, premium paid increases the cost base (20% on a later sale). Current tax, later saving, and consequence?', [
        ['Now', T`$$240\cdot 0.35 = 84$$`],
        ['Later saving', T`$$240\cdot 0.20 = 48$$`],
        ['Consequence', 'The “zero-cost” collar costs at least 36 thousand after tax, and even more in present value.']]],
    ],
    vignette: '<p><b>Case.</b> <b>Ingrid Falk</b> (58) is a citizen and resident of Nordia, which taxes worldwide income at 40%, and gives credit for foreign tax. She has 500 thousand a year of income from Sudia, where the tax is 25%.</p><p>Her wealth: company 30 million (cost base zero), securities 4 million, home 2 million. The primary capital she needs is 15 million. Capital gains tax is 20%. She would like to retire next year and have nothing more to do with the company.</p><p>She would like to give 1 million to her daughter. Gift tax would be 30%, estate tax 45%; both earn 5% after tax. Expected time: 20 years.</p><p>Her husband, <b>Tor</b>, is an executive of a listed company with 5 million of its shares.</p>',
    mcq: [
      ['Tax payable in Nordia on the income from Sudia, thousand:', ['75', '200', '125'], 0, '200 − 125 credit.'],
      ['Total tax if Nordia allowed only a deduction, thousand:', ['275', '200', '325'], 0, '500·(0.25 + 0.40 − 0.10).'],
      ['With exemption, thousand:', ['125', '200', '75'], 0, 'Only tax in Sudia.'],
      ['Shortage of primary capital, million:', ['9', '15', '21'], 0, '15 − 6.'],
      ['After-tax proceeds of the company, million:', ['24', '30', '6'], 0, '30·0.8.'],
      ['The most suitable way out for Ingrid:', ['strategic buyer, mostly cash', 'management buyout with 80% promissory note', 'leveraged recapitalisation with a 35% stake'], 0, 'She wants a clean break.'],
      ['Relative value of a tax-free gift:', ['1.82', '1.00', '1.27'], 0, '1/(1 − 0.45).'],
      ['Relative value if Ingrid pays the gift tax:', ['1.52', '1.27', '0.70'], 0, '(1 − 0.3 + 0.135)/0.55.'],
      ['Tor wants to protect himself without cost. Suitable:', ['a zero-cost collar', 'buying further shares', 'a covered call alone'], 0, 'The call premium finances the put.'],
      ['What restricts Tor above all?', ['insider rules and blackout periods', 'property regime', 'treaty shopping'], 0, 'As an executive he may know material nonpublic information and may sell only in certain windows or according to a plan fixed in advance.'],
      ['The tool most likely considered a constructive sale:', ['short sale against the box', 'line of credit without a hedge', 'exchange fund'], 0, 'All risk is removed.'],
      ['Which goes first in the tiebreaker of the model treaty?', ['permanent home', 'citizenship', 'location of bank accounts'], 0, 'The OECD model examines in turn permanent home, centre of vital interests, habitual abode and citizenship.'],
    ],
    sum: {
      formulas: [['credit method', T`$\max(t_s;\ t_r)$`, ''], ['deduction method', T`$t_s + t_r - t_s t_r$`, ''], ['exit tax', T`$x\cdot(V - B)$`, 'deemed sale'], ['gift, tax-free', T`$\frac{(1 + r_g)^n}{(1 + r_e)^n(1 - T_e)}$`, 'after-tax returns'], ['recipient / giver pays', T`$\times(1 - T_g)\ /\ \times(1 - T_g + T_g T_e)$`, ''], ['saving for an equal living standard', T`$s = \frac{b}{a + b}$`, 'a: accumulation, b: price of later spending']],
      mistakes: [['With a credit both taxes are paid.', 'Only the higher of the two.'], ['The highest price is the best offer.', 'Cash, tax, certainty and obligations count.'], ['A hedge is always free of tax.', 'A complete one may count as a sale.'], ['A completion portfolio gives cash.', 'It only reduces risk.']],
      terms: [['deemed disposition', 'the law treats the asset as if it had been sold'], ['naturalisation', 'acquiring citizenship after residence'], ['prenuptial agreement', 'contract before marriage about property'], ['promissory note', 'written promise to pay'], ['estate freeze', 'fixing the present value; growth goes to the heirs'], ['blackout period', 'time when insiders must not trade']],
      goals: [['Citizenship and residence', '<a href="#ad-juris">Part 1</a>, T1, P1'], ['Complex families', '<a href="#ad-family">Part 2</a>, T2, P2'], ['Business owners', '<a href="#ad-owner">Part 3</a>, T3–T4, P3–P4'], ['Executives and others', '<a href="#ad-exec">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pw/preserving">Preserving the Wealth</a>. Next: <a href="#/cfa3pw/transfer">Transferring the Wealth</a>.',
    },
    defs: { RV: ['Relative value of a gift', 'Above 1 the gift is better.'], rg: ['Recipient’s after-tax return', ''], re: ['Giver’s after-tax return', ''], n: ['Years until death', ''], Tg: ['Gift tax rate', ''], Te: ['Estate tax rate', ''], ts: ['Tax in the source country', ''], tr: ['Tax in the country of residence', ''], x: ['Exit tax rate', ''], V: ['Market value', ''], B: ['Cost base', ''], s: ['Part of income saved', ''], a: ['Future value of saving 1 a year', ''], b: ['Price of spending 1 a year later on', ''], K: ['Strike of the call sold', 'Where its premium equals that of the put.'], t: ['Years', ''] },
    symbols: [['RV', 'RV'], ['r_g', 'rg'], ['r_e', 're'], ['n', 'n'], ['T_g', 'Tg'], ['T_e', 'Te'], ['t_s', 'ts'], ['t_r', 'tr'], ['x', 'x'], ['V', 'V'], ['B', 'B'], ['s', 's'], ['a', 'a'], ['b', 'b'], ['K_{call}', 'K'], ['t', 't']],
    terms: [['treaty shopping', 'Using a treaty by means of an address in a country to which one has no real connection.'], ['withholding tax', 'Tax deducted at source from dividends or interest.'], ['constructive sale', 'The law treats a complete hedge as a sale.'], ['step-up in basis', 'At death the cost base is raised to market value.'], ['compulsory share', 'Part of the estate which certain heirs cannot be deprived of.'], ['promissory note', 'Written promise of the buyer to pay later.'], ['lock-up', 'Period after a flotation when owners must not sell.'], ['minority discount', 'Deduction because the stake gives no control.'], ['non-recourse loan', 'Loan for which only the collateral is liable.'], ['disability cover', 'Insurance against loss of the ability to work.']],
  });
})();
