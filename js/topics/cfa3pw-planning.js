/* CFA Level III pathway · Private Wealth · Wealth Planning
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, normInv, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), g0 = sp(n0), g1 = sp(n1), th = v => n0(v) + ' thousand', ml = v => n1(v) + ' million', yr = v => n0(v) + ' years';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });
  const ann = (g, r, n) => Math.abs(r - g) < 1e-9 ? n / (1 + r) : (1 - ((1 + g) / (1 + r)) ** n) / (r - g);

  function vizBs(root) {
    const f = frame(root, 'Extended balance sheet of a family', 'Investments 900, home 600, mortgage 250 (thousand). Discount rate for salary 5%, for spending 3%, both real.');
    const s = slider(f.ctr, { label: 'Yearly salary after tax', min: 0, max: 200, step: 5, value: 85, format: th }, upd);
    const n = slider(f.ctr, { label: 'Working years left', min: 0, max: 40, step: 1, value: 18, format: yr }, upd);
    const c = slider(f.ctr, { label: 'Essential yearly spending', min: 20, max: 160, step: 5, value: 60, format: th }, upd);
    const L = slider(f.ctr, { label: 'Years of spending ahead', min: 10, max: 60, step: 1, value: 42, format: yr }, upd);
    function upd() {
      const H = s.value * ann(0, 0.05, n.value), S = c.value * ann(0, 0.03, L.value), A = 1500 + H, D = 250 + S, k = 100 / Math.max(A, D);
      f.plot.innerHTML = bars([{ label: 'Investments, home', off: 0, w: 1500 * k, color: C1, text: '1,500' }, { label: 'Human capital', off: 1500 * k, w: H * k, color: C4, text: n0(H) }, { label: 'Mortgage', off: 0, w: 250 * k, color: C2, text: '250' }, { label: 'Future spending', off: 250 * k, w: S * k, color: C5, text: n0(S) }]);
      f.out.innerHTML = `<span>Ordinary net worth: <b>1,250</b></span><span>Discretionary wealth: <b>${g0(A - D)} thousand</b></span><span><b>${A > D ? 'essentials are covered; the rest is for other goals' : 'not even the essentials are covered'}</b></span>`;
      explain(f.calc, [
        ['Human capital:', T`${s.value}\cdot\frac{1 - 1.05^{-${n.value}}}{0.05} = ${F(H, 0)}`],
        ['Present value of essential spending:', T`${c.value}\cdot\frac{1 - 1.03^{-${L.value}}}{0.03} = ${F(S, 0)}`],
        ['Discretionary wealth = all assets − all liabilities:', T`(1{,}500 + ${F(H, 0)}) - (250 + ${F(S, 0)}) = ${F(A - D, 0)}`],
        ['A young person’s largest asset is usually future salary, an old person’s largest liability future spending. An ordinary balance sheet shows neither.', null],
      ]);
    }
    upd();
  }

  function vizPv(root) {
    const f = frame(root, 'How much money does retirement need today?', 'Spending at the end of each retirement year, growing with inflation of 2.5%.');
    const s = slider(f.ctr, { label: 'Yearly need at today’s prices', min: 10, max: 150, step: 5, value: 50, format: th }, upd);
    const a = slider(f.ctr, { label: 'Years until retirement', min: 0, max: 35, step: 1, value: 14, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Years in retirement', min: 10, max: 40, step: 1, value: 25, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0.02, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const c0 = s.value * 1.025 ** (a.value + 1), V = c0 * ann(0.025, r.value, n.value), W = V / (1 + r.value) ** a.value;
      f.plot.innerHTML = bars([{ label: 'Sum of all payments', off: 0, w: 100, color: MUTED, text: n0(c0 * (1.025 ** n.value - 1) / 0.025) }, { label: 'Value at retirement', off: 0, w: V / (c0 * (1.025 ** n.value - 1) / 0.025) * 100, color: C4, text: n0(V) }, { label: 'Needed today', off: 0, w: W / (c0 * (1.025 ** n.value - 1) / 0.025) * 100, color: C1, text: n0(W) }]);
      f.out.innerHTML = `<span>Needed today: <b>${n0(W)} thousand</b></span><span>First payment: <b>${n1(c0)} thousand</b></span>`;
      explain(f.calc, [
        ['First payment, one year after retirement:', T`${s.value}\cdot 1.025^{${a.value + 1}} = ${F(c0, 1)}`],
        Math.abs(r.value - 0.025) < 1e-9 ? ['Discount rate = growth, so every payment is worth the same:', T`\frac{${n.value}\cdot ${F(c0, 1)}}{1.025} = ${F(V, 0)}`] : ['Value at retirement (growing annuity):', T`${F(c0, 1)}\cdot\frac{1 - (1.025/${F(1 + r.value, 3)})^{${n.value}}}{${F(r.value, 3)} - 0.025} = ${F(V, 0)}`],
        ['Today:', T`\frac{${F(V, 0)}}{${F(1 + r.value, 3)}^{${a.value}}} = ${F(W, 0)}`],
        ['For an essential goal use a cautious (low) discount rate: the plan must also succeed when returns disappoint.', null],
      ]);
    }
    upd();
  }

  const SUB = [['A', 0.03, 0.02], ['B', 0.045, 0.05], ['C', 0.06, 0.09], ['D', 0.075, 0.13], ['E', 0.09, 0.18]];
  function vizGoal(root) {
    const f = frame(root, 'Which sub-portfolio for which goal?', 'Five sub-portfolios: expected return and volatility A 3%/2%, B 4.5%/5%, C 6%/9%, D 7.5%/13%, E 9%/18%.');
    const w = slider(f.ctr, { label: 'Wealth', min: 800, max: 3000, step: 50, value: 1900, format: th }, upd);
    const e = slider(f.ctr, { label: 'Certainty for essential goals', min: 0.8, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Certainty for discretionary goals', min: 0.51, max: 0.8, step: 0.01, value: 0.7, format: p0 }, upd);
    function upd() {
      const G = [['Retirement, essentials', 1300, 15, e.value], ['Education', 260, 8, e.value], ['Own business', 200, 4, d.value], ['Foundation', 1200, 30, d.value]];
      const best = (n, q) => SUB.map(s => [s[0], s[1] - normInv(q) * s[2] / Math.sqrt(n)]).reduce((a, x) => x[1] > a[1] ? x : a);
      const R = G.map(([l, v, n, q]) => { const [k, r] = best(n, q); return [l, v, n, q, k, r, v / (1 + r) ** n]; }), S = R.reduce((a, x) => a + x[6], 0);
      f.plot.innerHTML = table(['Goal', 'Target, thousand', 'Years', 'Certainty', 'Sub-portfolio', 'Return reached with that certainty', 'Needed today'], R.map(x => [x[0], n0(x[1]), String(x[2]), p0(x[3]), x[4], p1(x[5]), n0(x[6])]));
      f.out.innerHTML = `<span>All goals: <b>${n0(S)} thousand</b></span><span>${w.value >= S ? 'Surplus' : 'Missing'}: <b>${n0(Math.abs(w.value - S))} thousand</b></span>`;
      const x = R[0], s = SUB.find(q => q[0] === x[4]);
      explain(f.calc, [
        ['For retirement we look for the portfolio with the highest return at the given certainty:', T`r_{min} = \mu - z\cdot\frac{\sigma}{\sqrt{n}} = ${P(s[1], 1)} - ${F(normInv(x[3]), 2)}\cdot\frac{${P(s[2], 0)}}{\sqrt{15}} = ${P(x[5], 1)}`],
        ['Money needed today:', T`\frac{1{,}300}{${F(1 + x[5], 3)}^{15}} = ${F(x[6], 0)}`],
        ['A long horizon and a lower certainty allow more risk; a near, essential goal does not. If money is short, the lowest-ranked goal has to give way: legacy, then philanthropy, then discretionary spending.', null],
      ]);
    }
    upd();
  }

  const vizClass = root => caseLab(root, 'Where does it belong?', '', [
    ['Family company worth 12 million, 80% of all wealth.', 2, '', 'Concentrated risk with a chance of large gain.', ['Safety portfolio', 'Market portfolio', 'Aspirational portfolio']],
    ['Diversified portfolio of shares and bonds.', 1, '', '', ['Safety portfolio', 'Market portfolio', 'Aspirational portfolio']],
    ['Cash for two years of spending, and the home.', 0, '', 'Target real return: zero, preservation.', ['Safety portfolio', 'Market portfolio', 'Aspirational portfolio']],
    ['University fees starting in six years: “this must be there”.', 1, '', '', ['Essential, short term', 'Essential, intermediate term', 'Discretionary, long term']],
    ['A sailing boat in 20 years, “if it works out”.', 2, '', '', ['Essential, long term', 'Discretionary, short term', 'Discretionary, long term']],
    ['Family forest, managed by the brother-in-law.', 0, '', 'Internally managed: less liquid, depends on key family members.', ['Internally managed', 'Externally managed', 'Neither']],
  ], ['', '', '']);

  function vizLoc(root) {
    const f = frame(root, 'Asset location: which asset in which account?', 'Half of the money can be held in a tax-exempt account. Shares: 8% return, bonds: 5%, before tax.');
    const e = slider(f.ctr, { label: 'Shares', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Tax on interest', min: 0, max: 0.5, step: 0.01, value: 0.4, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Effective tax on shares', min: 0, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const w = e.value, B = 1 - w, g = bx => { const ex = 0.5 - bx; return bx * 0.05 + (B - bx) * 0.05 * (1 - a.value) + ex * 0.08 + (w - ex) * 0.08 * (1 - b.value); }, lo = Math.max(0, 0.5 - w), hi = Math.min(0.5, B), R = [['Bonds first in the exempt account', hi, C3], ['Evenly', B / 2, C4], ['Shares first in the exempt account', lo, C1]], m = Math.max(...R.map(r => g(r[1]))), k = 90 / 0.08;
      f.plot.innerHTML = bars(R.map(([l, x, c]) => ({ label: l, off: 0, w: g(x) * k, color: c, text: p2(g(x)) })));
      const dt = 0.05 * a.value - 0.08 * b.value;
      f.out.innerHTML = `<span>Better: <b>${Math.abs(dt) < 1e-9 || hi === lo ? 'no difference' : dt > 0 ? 'bonds in the exempt account' : 'shares in the exempt account'}</b></span><span>Advantage over the worst: <b>${n0((m - Math.min(...R.map(r => g(r[1])))) * 1e4)} basis points</b> a year</span>`;
      explain(f.calc, [
        ['Tax burden on bonds and on shares:', T`5\%\cdot ${P(a.value, 0)} = ${P(0.05 * a.value, 2)};\qquad 8\%\cdot ${P(b.value, 0)} = ${P(0.08 * b.value, 2)}`],
        ['Bonds first:', T`\small ${F(hi, 3)}\cdot 5\% + ${F(B - hi, 3)}\cdot ${P(0.05 * (1 - a.value), 2)} + ${F(0.5 - hi, 3)}\cdot 8\% + ${F(w - 0.5 + hi, 3)}\cdot ${P(0.08 * (1 - b.value), 2)} = ${P(g(hi), 2)}`],
        ['The exempt account belongs to the asset with the larger tax burden, not to the one with the higher return. Asset allocation does not change, only the place.', null],
      ]);
    }
    upd();
  }

  function vizAcc(root) {
    const f = frame(root, 'Three accounts: when should tax be paid?', '10,000 of pre-tax income is saved. In the ordinary account the yearly return is taxed at 20%.');
    const c = slider(f.ctr, { label: 'Income tax now', min: 0, max: 0.55, step: 0.01, value: 0.4, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Income tax at withdrawal', min: 0, max: 0.55, step: 0.01, value: 0.28, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Return', min: 0.01, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 40, step: 1, value: 25, format: n0 }, upd);
    function upd() {
      const q = (1 + r.value) ** n.value, V = [['Ordinary (taxable)', 10000 * (1 - c.value) * (1 + 0.8 * r.value) ** n.value, C2], ['Tax-deferred', 10000 * q * (1 - l.value), C1], ['Tax-exempt', 10000 * (1 - c.value) * q, C4]], M = Math.max(...V.map(v => v[1])), b = V.reduce((x, y) => y[1] > x[1] + 1e-6 ? y : x);
      f.plot.innerHTML = bars(V.map(v => ({ label: v[0], off: 0, w: v[1] / M * 100, color: v[2], text: n0(v[1]) })));
      f.out.innerHTML = `<span>Best: <b>${Math.abs(c.value - l.value) < 1e-9 ? 'deferred and exempt are equal' : b[0]}</b></span>`;
      explain(f.calc, [
        ['Tax-deferred: all is taxed at the end.', T`10{,}000\cdot ${F(1 + r.value, 3)}^{${n.value}}\cdot(1 - ${F(l.value, 2)}) = ${F(V[1][1], 0)}`],
        ['Tax-exempt: tax only at the beginning.', T`10{,}000\cdot(1 - ${F(c.value, 2)})\cdot ${F(1 + r.value, 3)}^{${n.value}} = ${F(V[2][1], 0)}`],
        ['Ordinary: tax at the beginning and each year.', T`10{,}000\cdot(1 - ${F(c.value, 2)})\cdot ${F(1 + 0.8 * r.value, 4)}^{${n.value}} = ${F(V[0][1], 0)}`],
        ['The deferred account wins if tax falls after retirement; the exempt one if it rises. If we do not know, the two should be divided.', null],
      ]);
    }
    upd();
  }

  function vizHarv(root) {
    const f = frame(root, 'Tax loss harvesting: how much is it really worth?', 'We sell a losing security and buy a similar one. Realised gain elsewhere: 80 thousand.');
    const l = slider(f.ctr, { label: 'Unrealised loss', min: 0, max: 150, step: 5, value: 50, format: th }, upd);
    const t = slider(f.ctr, { label: 'Capital gains tax', min: 0.05, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'New security is sold in', min: 0, max: 30, step: 1, value: 10, format: yr }, upd);
    const r = slider(f.ctr, { label: 'Return on the tax saved', min: 0, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    function upd() {
      const u = Math.min(l.value, 80), S = u * t.value, Q = S / (1 + r.value) ** n.value, k = 100 / 32;
      f.plot.innerHTML = bars([{ label: 'Tax saved now', off: 0, w: S * k, color: C3, text: n2(S) }, { label: 'Later extra tax, today’s value', off: 0, w: Q * k, color: C2, text: n2(Q) }, { label: 'Real gain', off: Q * k, w: (S - Q) * k, color: C1, text: n2(S - Q) }]);
      f.out.innerHTML = `<span>Tax this year: <b>${n1((80 - u) * t.value)} thousand</b> instead of ${n1(80 * t.value)}</span><span>Real gain from deferral: <b>${n2(S - Q)} thousand</b></span>${l.value > 80 ? `<span>Loss carried forward: <b>${n0(l.value - 80)} thousand</b></span>` : ''}`;
      explain(f.calc, [
        ['Tax saved:', T`\min(${l.value};\ 80)\cdot ${F(t.value, 2)} = ${F(S, 2)}`],
        ['The new purchase price is lower, so the same tax comes back at the sale; its present value:', T`\frac{${F(S, 2)}}{${F(1 + r.value, 3)}^{${n.value}}} = ${F(Q, 2)}`],
        ['Mostly deferral, not disappearance: an interest-free loan from the state. The wash sale rule denies the loss if the same security is bought back within a fixed time (30 days in the USA).', null],
      ]);
    }
    upd();
  }

  function vizWorld(root) {
    const f = frame(root, 'Foreign dividend of 100: what remains in three tax systems?', '');
    const w = slider(f.ctr, { label: 'Foreign withholding tax', min: 0, max: 0.35, step: 0.01, value: 0.15, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Tax at home', min: 0, max: 0.5, step: 0.01, value: 0.28, format: p0 }, upd);
    function upd() {
      const R = [['Territorial', 1 - w.value, C3], ['Worldwide, with credit', 1 - Math.max(w.value, h.value), C4], ['Worldwide, no relief', 1 - w.value - h.value, C2]];
      f.plot.innerHTML = bars(R.map(([l, v, c]) => ({ label: l, off: 0, w: v * 100, color: c, text: n1(v * 100) })));
      f.out.innerHTML = `<span>To pay at home with credit: <b>${n1(Math.max(0, h.value - w.value) * 100)}</b></span>${w.value > h.value ? `<span>Lost credit: <b>${n1((w.value - h.value) * 100)}</b></span>` : ''}`;
      explain(f.calc, [
        ['Territorial: only the foreign tax.', T`100\cdot(1 - ${F(w.value, 2)}) = ${F(R[0][1] * 100, 1)}`],
        ['Worldwide with credit: the higher of the two rates applies.', T`100\cdot(1 - \max(${F(w.value, 2)};\ ${F(h.value, 2)})) = ${F(R[1][1] * 100, 1)}`],
        ['Without relief, double taxation:', T`100\cdot(1 - ${F(w.value, 2)} - ${F(h.value, 2)}) = ${F(R[2][1] * 100, 1)}`],
        ['Order of questions: citizenship, residence, location of the asset and income, form of ownership. US citizens are taxed on their worldwide income wherever they live.', null],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'Liquidity need and required return', 'The client retires and sells the company (tax base zero, 20% tax). Investments now: 3,000 thousand; other after-tax income 80 thousand a year; inflation 3%.');
    const s = slider(f.ctr, { label: 'Sale price of the company', min: 0, max: 10000, step: 250, value: 4000, format: th }, upd);
    const c = slider(f.ctr, { label: 'Yearly spending', min: 100, max: 500, step: 10, value: 260, format: th }, upd);
    const g = slider(f.ctr, { label: 'Gifts and debt repayment now', min: 0, max: 3000, step: 100, value: 900, format: th }, upd);
    const m = slider(f.ctr, { label: 'Reserve', min: 0, max: 24, step: 3, value: 12, format: v => n0(v) + ' months of spending' }, upd);
    function upd() {
      const X = s.value * 0.2, net = s.value - X - g.value - c.value + 80, W = 3000 + net, R = c.value * m.value / 12, I = W - R, need = c.value * 1.03 - 80 * 1, ok = I > 0, rr = ok ? need / I + 0.03 : NaN;
      f.plot.innerHTML = table(['This year', 'Thousand'], [['Sale of company', g0(s.value)], ['Tax on the sale', g0(-X)], ['Gifts, debt', g0(-g.value)], ['Spending', g0(-c.value)], ['Other income', '+80'], ['Net flow', g0(net)], ['Portfolio at the end', n0(W)], ['of which reserve', n0(R)]], [5]);
      f.out.innerHTML = `<span>To invest: <b>${n0(I)} thousand</b></span><span>Required nominal return next year: <b>${ok ? p1(rr) : 'cannot be reached'}</b></span><span>${ok && rr > 0.08 ? '<b>Unrealistic without high risk: spend less or give less</b>' : ''}</span>`;
      explain(f.calc, [
        ['Net flow:', T`${s.value} - ${F(X, 0)} - ${g.value} - ${c.value} + 80 = ${F(net, 0)}`],
        ['Spending next year from the portfolio:', T`${c.value}\cdot 1.03 - 80 = ${F(need, 1)}`],
        ok ? ['Required return = spending rate + inflation:', T`\frac{${F(need, 1)}}{${F(I, 0)}} + 3\% = ${P(rr, 1)}`] : ['Nothing remains to invest.', null],
        ['Liquidity events (sale, inheritance, gifts, end of salary) have to be listed by date. Private equity commitments also need cash.', null],
      ]);
    }
    upd();
  }

  const ZZ = (() => { const R = rng(11); return Array.from({ length: 500 }, () => Array.from({ length: 45 }, () => normal(R))); })();
  function vizSpend(root) {
    const f = frame(root, 'How long will the money last? 500 simulated retirements', 'Starting wealth 1,000 thousand; expected return 6.5%, inflation 2.5%.');
    const s = slider(f.ctr, { label: 'First-year spending', min: 0.02, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 15, max: 45, step: 1, value: 30, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Spending is cut in bad times by', min: 0, max: 0.4, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const Q = Array.from({ length: n.value + 1 }, () => []); let ok = 0;
      ZZ.forEach(z => { let W = 1000; Q[0].push(W); for (let t = 1; t <= n.value; t++) { const real = W / 1.025 ** (t - 1), sp1 = 1000 * s.value * 1.025 ** (t - 1) * (real < 800 ? 1 - c.value : 1); W = Math.max(0, (W - sp1) * (1.065 + v.value * z[t - 1])); Q[t].push(W / 1.025 ** t); } if (W > 0) ok++; });
      const q = Q.map(x => [...x].sort((a, b) => a - b)), g = k => q.map((x, t) => [t, x[Math.floor(k * 499)]]), hi = g(0.9), M = Math.max(1200, ...hi.map(x => x[1]));
      draw(f.plot, { height: 220, x: { domain: [0, n.value], label: 'Years', format: n0 }, y: { domain: [0, M * 1.05], label: 'Real wealth, thousand', format: n0 }, legend: [{ label: 'best tenth', color: C3 }, { label: 'median', color: C1 }, { label: 'worst tenth', color: C2 }], series: [{ type: 'line', data: hi, color: C3, width: 2 }, { type: 'line', data: g(0.5), color: C1, width: 3 }, { type: 'line', data: g(0.1), color: C2, width: 2 }] });
      f.out.innerHTML = `<span>The money lasts in <b>${p0(ok / 500)}</b> of the cases</span><span>First year: <b>${n1(1000 * s.value)} thousand</b></span>`;
      explain(f.calc, [
        ['Spending in year t, following inflation:', T`${F(1000 * s.value, 1)}\cdot 1.025^{t-1};\quad \text{in year 3: } ${F(1000 * s.value * 1.025 ** 2, 1)}`],
        ['Wealth: spending is taken out first, and then comes the return.', T`W_t = (W_{t-1} - C_t)(1 + r_t)`],
        ['“Bad times”: real wealth below 800. A flexible client may start with higher spending, because a cut of 10–20% greatly reduces the danger of running out.', null],
        ['The 4% rule is a rule of thumb for 30 years and average markets, not a guarantee.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3pw/planning', level: 'III',
    kicker: 'CFA Level III pathway · Private Wealth',
    title: 'Wealth Planning',
    lead: 'Clients do not want a Sharpe ratio. They want a school for the children, a calm old age, and perhaps a foundation bearing their name. Here we translate wishes into numbers, numbers into portfolios, and then take away tax and see whether there is enough cash.',
    tex: T`W_{0} = \sum \frac{\htmlClass{c-beta}{G_k}}{(1 + \htmlClass{c-prem}{r_k})^{n_k}}`,
    legend: [['c-beta', 'amount of a goal'], ['c-prem', 'return reached with the desired certainty']],
    story: [
      ['pl-goal', '<path d="M60 6 L108 58 H12 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M44 24 H76 M28 41 H92" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="16" r="5" fill="var(--hero-accent)"/>', 'Goals-based planning', 'Balance sheet, goals, sub-portfolios'],
      ['pl-whole', '<rect x="10" y="22" width="28" height="30" fill="currentColor"/><rect x="46" y="12" width="28" height="40" fill="var(--hero-accent)"/><rect x="82" y="30" width="28" height="22" fill="none" stroke="currentColor" stroke-width="4"/>', 'Comprehensive planning', 'Company, structure, three buckets'],
      ['pl-tax', '<circle cx="42" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="4"/><path d="M42 32 L42 10 A22 22 0 0 1 61 43 Z" fill="var(--hero-accent)"/><path d="M78 48 L106 16 M82 18 h2 M100 46 h2" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>', 'Taxes', 'Location, accounts, systems'],
      ['pl-liq', '<path d="M60 6 C76 28 84 36 84 44 A24 16 0 0 1 36 44 C36 36 44 28 60 6 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M42 44 Q52 38 60 44 T78 44" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Liquidity and spending', 'Reserve, 4% rule, required return'],
    ],
    secs: [
      ['pl-theory', 'Theory', 'Theory: risk is not volatility, but a missed goal', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Goals-based planning</b><p>Separate portfolio for each goal, with its own horizon and certainty.</p></div>
<div><b>Extended balance sheet</b><p>Contains also future salary and future spending.</p></div>
<div><b>Human capital</b><p>Present value of future earnings.</p></div>
<div><b>Discretionary wealth</b><p>What remains above all liabilities.</p></div>
<div><b>Asset location</b><p>Which asset in which account.</p></div>
<div><b>Tax loss harvesting</b><p>Selling at a loss to reduce this year’s tax.</p></div>
<div><b>Tax avoidance / evasion</b><p>Lawful planning / crime.</p></div>
<div><b>4% rule</b><p>First year 4% of wealth, then rising with inflation.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>People have always kept money in separate jars. <b>Hersh Shefrin</b> and <b>Meir Statman</b> gave this a theory in 2000: the behavioural portfolio is a pyramid with layers of different risk. <b>Ashvin Chhabra</b> described the three buckets (safety, market, aspiration) in 2005, noticing that most great fortunes had been created by a concentrated risk. The 4% rule was calculated in 1994 by an American adviser, <b>William Bengen</b>, from historical returns. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>For a client the real risk is that the money will not be there when it is needed. Therefore we first ask: how much, when, with what certainty? The asset allocation comes from the answers, not from a questionnaire. The sum of the sub-portfolios is somewhat less efficient than one optimised portfolio, but the client understands it and holds on to it in bad times.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Goals can be stated in numbers.</b> They change with life, so the plan has to be reviewed every year.</p>
<p><b>2. Correlations between sub-portfolios are ignored.</b> The price of simplicity is a small loss of efficiency.</p>
<p><b>3. Tax rules remain.</b> They will not; the plan must not stand on a single loophole.</p>
<p><b>4. Income and lifespan are known.</b> Ranges and simulation are needed instead of single figures.</p>
</div>`],
      ['pl-goal', 'Goals', 'Goals-based financial plan', T`
<ol class="steps">
<li><b>Balance sheet</b><p>Explicit and implicit assets and liabilities.</p></li>
<li><b>Goals</b><p>Time (up to 5 years short, 5–15 intermediate, above that long), importance (essential, nice to have, aspirational), amount.</p></li>
<li><b>Present value</b><p>Discount rate suited to horizon and certainty.</p></li>
<li><b>Sub-portfolios</b><p>Near and essential: safe. Distant and discretionary: riskier.</p></li>
<li><b>Sum, check</b><p>Overall allocation, surplus, stress, yearly review.</p></li>
</ol>
<viz bs>
<deal goals>
<viz pv>
<viz goal>
<p><b>Usual order of priority:</b> essential living costs, discretionary living costs, philanthropy, legacy. The more important, the higher the certainty (for example 95%, 75%, 60%). <b>Monte Carlo</b> simulation shows the probability of success of the whole plan.</p>`],
      ['pl-whole', 'Whole picture', 'Comprehensive planning: company, structure, risk', T`
<table class="t"><tr><th></th><th>Internally managed</th><th>Externally managed</th></tr>
<tr><td>Examples</td><td>family company, own property, human capital</td><td>funds, mandates, family office</td></tr>
<tr><td>Liquidity</td><td>low</td><td>higher</td></tr>
<tr><td>Special risk</td><td>key person, family dispute</td><td>manager’s strategy, honesty</td></tr></table>
<viz cls>
<h3>Three buckets of the wealth allocation framework</h3>
<table class="t"><tr><th>Bucket</th><th>Aim</th><th>Content</th></tr>
<tr><td>Safety</td><td>essentials; real return of 0%</td><td>cash, high-quality bonds, home</td></tr>
<tr><td>Market</td><td>long-term living standard</td><td>diversified, liquid shares and bonds</td></tr>
<tr><td>Aspirational</td><td>large gain, new wealth</td><td>family company, venture capital, leveraged property</td></tr></table>
<p><b>Structuring of assets</b> has three considerations: <b>ownership</b> (directly, through a holding; joint or separate property of spouses; transactions among relatives at arm’s length prices), <b>tax</b> (company and owner, double taxation, transfer between generations) and <b>risk</b> (life, critical illness, property, liability insurance; lawful protection from creditors).</p>
<p><b>What to do with the family company?</b> Keep it with governance and a succession plan; sell it, and diversify; or keep it, and build the rest of the portfolio so that it balances the risk of the company.</p>`],
      ['pl-tax', 'Taxes', 'Taxes in the plan', T`
<p><b>Rules of thumb:</b> dividends and capital gains are often taxed less than interest; long-term gains less than short-term ones, so frequent trading is expensive; the time of selling can be chosen; momentum strategies cut losses quickly and let gains run, so they defer tax; style limits may force sales.</p>
<viz loc>
<viz acc>
<viz harv>
<table class="t"><tr><th>System</th><th>What is taxed?</th></tr>
<tr><td>Tax haven</td><td>(almost) nothing</td></tr>
<tr><td>Territorial</td><td>only domestic income</td></tr>
<tr><td>Worldwide</td><td>residents’ entire income; relief by credit or treaty</td></tr>
<tr><td>By citizenship</td><td>citizens’ entire income everywhere (USA)</td></tr></table>
<viz world>
<table class="t"><tr><th>Regime of income tax</th><th>Income</th><th>Investment</th></tr>
<tr><td>Common progressive</td><td>progressive</td><td>some favourable treatment of interest, dividends and gains</td></tr>
<tr><td>Heavy dividend / capital gain / interest tax</td><td>progressive</td><td>the named one is taxed as ordinary income, the others favourably</td></tr>
<tr><td>Light capital gain tax</td><td>progressive</td><td>only gains are treated favourably</td></tr>
<tr><td>Flat and light / flat and heavy</td><td>flat</td><td>with / with hardly any favourable treatment</td></tr></table>
<p><b>Foreign property:</b> direct ownership is simple, but may be subject to the country’s estate tax; ownership through a company may avoid it, but gains may be taxed higher. A specialist is always needed. <b>CRS</b> and <b>FATCA</b> make information exchange automatic: what is not declared becomes known.</p>`],
      ['pl-liq', 'Liquidity', 'Liquidity and spending', T`
<table class="t"><tr><th>Stage of life</th><th>Need for liquidity</th><th>Illiquid assets</th></tr>
<tr><td>Accumulation (to about 50)</td><td>low, salary covers</td><td>may be considerable</td></tr>
<tr><td>Before retirement (50–65)</td><td>rising</td><td>reduce</td></tr>
<tr><td>Retirement (65+)</td><td>high</td><td>little</td></tr></table>
<viz liq>
<p><b>Sources of income:</b> bond ladder (each year a maturity), dividend-paying and preferred shares, property and infrastructure with inflation-linked income.</p>
<viz spend>
<table class="t"><tr><th>Spending rule</th><th>How does it work?</th></tr>
<tr><td>Essential first</td><td>then discretionary, then saving</td></tr>
<tr><td>Fixed percentage</td><td>the given part of income is spent, the rest reinvested</td></tr>
<tr><td>Adaptive</td><td>follows portfolio performance</td></tr>
<tr><td>Limits</td><td>floor and ceiling</td></tr></table>`],
      ['pl-prac', 'In practice', 'How is it done in practice? A plan for a veterinarian couple', T`
<ol class="steps">
<li><b>Conversation</b><span class="who">adviser</span><p>Both 48; clinic worth 2.4 million; investments 1.1 million; two children.</p></li>
<li><b>Balance sheet</b><p>With human capital: discretionary wealth +0.9 million.</p></li>
<li><b>Goals</b><p>Schools from year 4 (180 thousand), retirement at 62 (1.5 million at that time), sailing boat (“if possible”).</p></li>
<li><b>Buckets</b><p>Schools: bonds. Retirement: 55% shares. Boat: only from the surplus.</p></li>
<li><b>Taxes</b><span class="who">tax adviser</span><p>Bonds to the pension account; sale of the clinic in two parts, in two tax years.</p></li>
<li><b>Risk</b><p>Disability cover: the clinic stops without them.</p></li>
<li><b>Liquidity</b><p>Eight months of spending in deposits.</p></li>
<li><b>Simulation, review</b><p>Success of retirement: 88%; with two more years of work 95%. They decide at 55.</p></li>
</ol>`],
    ],
    deals: {
      goals: { type: 'cf', n: 5, ticks: ['now', 'year 5', 'year 10', 'year 15', 'year 20', 'later'], rowH: 74, left: 150, right: 70, aria: 'Goals of a family on a timeline', rows: [{ name: 'Income', sub: 'salary, sale', flows: [{ t: 0, v: 1, text: 'savings', color: 'c3' }, { t: 1, v: 1, text: 'salary', color: 'c3' }, { t: 2, v: 1, text: 'salary', color: 'c3' }, { t: 3, v: 1, text: 'sale of firm', color: 'c1' }] }, { name: 'Goals', sub: 'by priority', flows: [{ t: 1, v: -1, text: 'school', color: 'c2' }, { t: 2, v: -1, text: 'home loan', color: 'c2' }, { t: 3, v: -1, text: 'pension starts', color: 'c4' }, { t: 4, v: -1, text: 'pension', color: 'c4' }, { t: 5, v: -1, text: 'foundation', color: 'c5' }] }], caption: 'The first table of every plan: when does money come in, when does it go out, and for what.' },
    },
    viz: { bs: vizBs, pv: vizPv, goal: vizGoal, cls: vizClass, loc: vizLoc, acc: vizAcc, harv: vizHarv, world: vizWorld, liq: vizLiq, spend: vizSpend },
    qa: [
      ['How is a goals-based portfolio constructed, and how does it differ from a mean-variance one?', 'We record the goals with time, importance and amount, calculate their present value, and assign to each a sub-portfolio whose return is reached with the desired probability. The sum gives the overall allocation. Since correlations between sub-portfolios are ignored, it is not perfectly efficient, but clearer, and the client keeps to it more easily.', ['time, priority, amount', 'sub-portfolio by goal', 'less efficient, more understandable']],
      ['What does the wealth allocation framework add to this?', 'It starts from the assets, not only from the goals: safety, market and aspirational buckets. The family company is a large, concentrated, aspirational risk. The question is whether essentials are covered from the safety bucket even if the company fails. The three buckets are not optimised together.', ['three buckets', 'company = aspirational', 'essentials independent of it']],
      ['What is the difference between asset allocation and asset location?', 'Allocation decides what proportion of each asset class we hold; location, in which account. Tax-inefficient assets, for example bonds with highly taxed interest, belong in tax-exempt or deferred accounts, tax-efficient shares in the ordinary one. After-tax return increases without changing market risk.', ['what', 'where', 'larger tax burden sheltered']],
      ['Is tax loss harvesting an actual gain?', 'It reduces this year’s tax, but also lowers the cost base of the new security, so future tax is higher. The gain is the return earned on the deferred tax, and possibly a lower later rate. The wash sale rule, costs and small deviation from the original security have to be considered.', ['tax now lower', 'cost base lower', 'time value']],
      ['What does a sustainable level of spending depend on?', 'On lifespan, inflation, asset allocation, flexibility of spending, and tax. The 4% rule means inflation-indexed spending from 4% for 30 years. With a longer horizon or lower returns less is safe; a client willing to cut in bad years can afford more. Early bad returns are especially dangerous.', ['lifespan, inflation', '4% rule', 'flexibility, sequence of returns']],
    ],
    probs: [
      ['Assign sub-portfolios (5 points)', 'Portfolios: A (safe), B (moderate), C (growth). Goals: (1) mortgage 100 thousand in 2 years, essential; (2) school 240 thousand in 9 years, essential; (3) holiday home 300 thousand in 18 years, nice to have. Discount rates 2.5%, 4%, 7%. Wealth 500. Allocate and use the surplus.', [
        ['Mortgage → A', T`$$100/1.025^2 = 95.2$$`],
        ['School → B', T`$$240/1.04^9 = 168.6$$`],
        ['Holiday home → C', T`$$300/1.07^{18} = 88.8$$`],
        ['Surplus', T`$$500 - 352.6 = 147.4:\ \text{to C, or as a reserve in case returns fall short}$$`]]],
      ['Asset location (4 points)', 'Ordinary and exempt account of equal size; allocation 60% shares, 40% bonds. Shares 9%, taxed effectively at 15%; bonds 5%, at 40%. Best location and after-tax return? And if shares had priority in the exempt account?', [
        ['Tax burden', T`$$9\%\cdot 0.15 = 1.35\%;\quad 5\%\cdot 0.4 = 2.0\%\ \Rightarrow\ \text{bonds to the exempt account}$$`],
        ['Best', T`$$\small 0.4\cdot 5\% + 0.1\cdot 9\% + 0.5\cdot 7.65\% = 6.725\%$$`],
        ['Shares first', T`$$\small 0.5\cdot 9\% + 0.1\cdot 7.65\% + 0.4\cdot 3\% = 6.465\%$$`]]],
      ['Deferred or exempt (3 points)', 'Income tax now 32%, expected at withdrawal 25%. 20 years, 6%. After-tax value of 1,000 pre-tax in each?', [
        ['Deferred', T`$$1{,}000\cdot 1.06^{20}\cdot 0.75 = 2{,}405$$`],
        ['Exempt', T`$$1{,}000\cdot 0.68\cdot 1.06^{20} = 2{,}181$$`],
        ['Decision', 'The deferred one, because tax will be lower.']]],
      ['Required return (4 points)', 'Portfolio of 6 million after a sale; a reserve of 200 thousand is separate. Next year’s spending 310 thousand, pension after tax 90 thousand. Inflation 2.5%. Required return?', [
        ['Spending from the portfolio', T`$$310 - 90 = 220$$`],
        ['Rate', T`$$220/5{,}800 = 3.79\%$$`],
        ['With inflation', T`$$3.79\% + 2.5\% = 6.29\%\quad(\text{exactly } 6.39\%)$$`]]],
      ['Evaluate (5 points)', 'An entrepreneur couple: company 18 million, home 2 million, index funds 1.5 million, cash 0.1 million. Essential spending: 200 thousand a year for 35 years, now paid from the company. Evaluate by the three buckets, and recommend.', [
        ['Safety', 'Home 2, cash 0.1: only half a year’s spending. Far too little.'],
        ['Market', '1.5 million.'],
        ['Aspirational', '18 million, 83%: income and wealth depend on the same firm.'],
        ['Recommendation', T`$$\text{PV at 2\% real: } 200\cdot 25.0 = 5.0\ \text{million safe assets}$$ from dividends, partial sale or loan; then broaden the market bucket.`]]],
    ],
    vignette: '<p><b>Case.</b> <b>Nadia and Oscar Feld</b> (both 52) have investments of 2.2 million (half in an ordinary, half in a tax-exempt account), a home, and a printing company worth 6 million (cost base zero). Goals: (1) retirement from the age of 65, essential: present value 1.3 million; (2) son’s studies in 7 years, essential: 150 thousand at that time; (3) foundation in 25 years, “if it is possible”: 1 million at that time.</p><p>Sub-portfolios: L (short bonds, 3%), M (mixed, 5%), H (shares, 7.5%), with the desired probabilities. Their allocation: 50% shares, 50% bonds. Shares yield 8% (effective tax 15%), bonds 5% (tax 40%).</p><p>This year they realised a gain of 60 thousand; another security shows a loss of 40 thousand. Capital gains tax is 25%.</p>',
    mcq: [
      ['Present value of the son’s studies in the appropriate portfolio M:', ['107 thousand', '122 thousand', '90 thousand'], 0, '150/1.05⁷.'],
      ['The foundation should be financed from:', ['H', 'L', 'M'], 0, 'Long-term, discretionary.'],
      ['Present value of the foundation in H:', ['164 thousand', '295 thousand', '478 thousand'], 0, '1,000/1.075²⁵.'],
      ['Surplus of the 2.2 million after the three goals:', ['about 630 thousand', 'about 900 thousand', 'none'], 0, '2,200 − 1,300 − 107 − 164.'],
      ['Which asset belongs in the tax-exempt account?', ['bonds', 'shares', 'it does not matter'], 0, 'Tax burden 2.0% versus 1.2%.'],
      ['After-tax return with the best location:', ['5.9%', '5.5%', '6.5%'], 0, '0.5·5% + 0.5·6.8%.'],
      ['Tax saved this year by harvesting the loss:', ['10 thousand', '15 thousand', '5 thousand'], 0, '25% of 40.'],
      ['The advantage of tax loss harvesting is primarily:', ['deferral of tax', 'final disappearance of tax', 'a higher cost base'], 0, 'The new purchase has a lower cost base, so the tax follows later. The gain lies in the time value of the money saved.'],
      ['In the wealth allocation framework the printing company belongs to the bucket:', ['aspirational', 'market', 'safety'], 0, 'A concentrated company of one’s own may make the family very rich, but may also be lost. The safety bucket contains the home and reserves.'],
      ['Tax if the company is sold at its value:', ['1.5 million', '0.9 million', 'none'], 0, '25% of 6 million.'],
      ['Compared with a mean-variance portfolio, the sum of the sub-portfolios:', ['is usually less efficient, but easier to understand', 'always has a higher Sharpe ratio', 'takes all correlations into account'], 0, 'Each goal is optimised separately, so correlations between them are ignored. In return, clients see which money serves which purpose.'],
      ['Failing to declare foreign interest is:', ['tax evasion', 'tax avoidance', 'tax deferral'], 0, 'Concealing taxable income is illegal. Avoidance and deferral use what the law permits.'],
    ],
    sum: {
      formulas: [['discretionary wealth', T`$A + H - L - S$`, 'with human capital and future spending'], ['return with given certainty', T`$\mu - z\cdot\frac{\sigma}{\sqrt{n}}$`, ''], ['tax-deferred', T`$X(1 + r)^n(1 - t_n)$`, ''], ['tax-exempt', T`$X(1 - t_0)(1 + r)^n$`, ''], ['required return', T`$\frac{C}{W} + \pi$`, 'or multiplied: (1 + C/W)(1 + π) − 1'], ['4% rule', T`$0.04\cdot W_0(1 + \pi)^{t-1}$`, 'year t']],
      mistakes: [['Asset with the higher return in the exempt account.', 'The one with the larger tax burden.'], ['4% of the current wealth each year.', '4% of the starting wealth, indexed.'], ['Home counted among goals’ sources.', 'It cannot be spent.'], ['Reserve included in the invested sum.', 'Leave it out.']],
      terms: [['wash sale', 'repurchase within the prohibited period'], ['withholding tax', 'tax deducted at source from non-residents'], ['holding company', 'company which owns others'], ['arm’s length', 'price as between strangers'], ['bond ladder', 'bonds with staggered maturities'], ['community property', 'joint property of spouses']],
      goals: [['Goals-based plan', '<a href="#pl-goal">Part 1</a>, T1, P1'], ['Holistic management of exposures', '<a href="#pl-whole">Part 2</a>, T2, P5'], ['Taxation', '<a href="#pl-tax">Part 3</a>, T3–T4, P2–P3'], ['Liquidity strategies', '<a href="#pl-liq">Part 4</a>, T5, P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pw/wealthy">Working with the Wealthy</a>. Next: <a href="#/cfa3pw/investment">Investment Planning</a>.',
    },
    defs: { W: ['Wealth', 'Index: time (0 = today or at retirement).'], G: ['Amount of goal k', 'At the time when it is needed.'], rk: ['Return reached with the desired certainty', ''], n: ['Years', ''], A: ['Financial assets and property', ''], H: ['Human capital', 'Present value of future earnings.'], L: ['Debts', ''], S: ['Present value of future spending', ''], mu: ['Expected return', ''], s: ['Volatility', ''], z: ['Quantile of the normal distribution', '1.645 for 95% certainty.'], X: ['Amount saved before tax', ''], r: ['Return', ''], t: ['Tax rate', '0: now; n: at withdrawal.'], C: ['Spending from the portfolio', ''], p: ['Inflation', ''], ti: ['Year', ''] },
    symbols: [['W', 'W'], ['W_0', 'W'], ['W_{0}', 'W'], ['W_t', 'W'], ['W_{t-1}', 'W'], ['G_k', 'G'], ['r_k', 'rk'], ['r_{min}', 'rk'], ['n_k', 'n'], ['n', 'n'], ['A', 'A'], ['H', 'H'], ['L', 'L'], ['S', 'S'], ['\\mu', 'mu'], ['\\sigma', 's'], ['z', 'z'], ['X', 'X'], ['r', 'r'], ['r_t', 'r'], ['t_n', 't'], ['t_0', 't'], ['C', 'C'], ['C_t', 'C'], ['\\pi', 'p'], ['t', 'ti']],
    terms: [['Monte Carlo', 'Simulation of many random futures.'], ['CRS', 'Common Reporting Standard: automatic exchange of tax information.'], ['FATCA', 'US rule: foreign institutions report US persons.'], ['preferred shares', 'Shares with fixed dividend and priority over common ones.'], ['momentum strategies', 'Buy rising securities and sell falling ones.'], ['estate tax', 'Tax on wealth left at death.'], ['treaty', 'Agreement between two countries, here against double taxation.'], ['stress', 'Test with very bad market movements.']],
  });
})();
