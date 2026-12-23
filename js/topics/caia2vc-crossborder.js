/* CAIA Level II · Volatility and Complexity · Cross-Border Real Estate Investing (chapter 40)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizRet(root) {
    const f = frame(root, 'A house abroad: two returns multiplied', 'An investor in the euro area owns an office building in Canada.');
    const r = slider(f.ctr, { label: 'Return of the property in Canadian dollars', min: -0.3, max: 0.4, step: 0.01, value: 0.08, format: h0 }, upd);
    const x = slider(f.ctr, { label: 'Change of the Canadian dollar against the euro', min: -0.4, max: 0.4, step: 0.01, value: -0.05, format: h0 }, upd);
    function upd() {
      const ex = (1 + r.value) * (1 + x.value) - 1, ap = r.value + x.value, m = 1.1 * Math.max(Math.abs(r.value), Math.abs(x.value), Math.abs(ex), Math.abs(ap), 0.05), b = (l, v, c) => ({ label: l, off: v < 0 ? 50 + 50 * v / m : 50, w: 50 * Math.abs(v) / m, color: c, text: h1(v) });
      f.plot.innerHTML = bars([b('Property', r.value, C1), b('Currency', x.value, C4), b('Sum (approximation)', ap, MUTED), b('Exact, in euros', ex, C3)]);
      f.out.innerHTML = `<span>Return in euros: <b>${h2(ex)}</b></span><span>Error of the approximation: <b>${h2(ap - ex)}</b></span>`;
      explain(f.calc, [
        ['Exact:', T`(1 + ${pr(r.value, 2)})(1 + ${pr(x.value, 2)}) - 1 = ${P(ex, 2)}`],
        ['Approximation:', T`${P(r.value, 0)} + ${br(x.value, 0)} = ${P(ap, 0)}`],
        ['The difference is the product of both returns. It is negligible for small movements, but not in a currency crisis.', null],
      ]);
    }
    upd();
  }

  function vizVar(root) {
    const f = frame(root, 'Does currency add risk or remove it?', 'Volatility in the investor’s home currency, depending on correlation.');
    const a = slider(f.ctr, { label: 'Volatility of the property in local currency', min: 0.02, max: 0.35, step: 0.01, value: 0.12, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Volatility of the exchange rate', min: 0.01, max: 0.35, step: 0.01, value: 0.09, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Correlation of local return and currency', min: -1, max: 1, step: 0.05, value: -0.5, format: s2 }, upd);
    function upd() {
      const V = x => Math.sqrt(Math.max(0, a.value ** 2 + b.value ** 2 + 2 * x * a.value * b.value)), X = linspace(-1, 1, 80), be = -b.value / (2 * a.value);
      draw(f.plot, { height: 200, x: { domain: [-1, 1], label: 'Correlation', format: n1 }, y: { domain: [0, (a.value + b.value) * 1.08], label: 'Volatility in home currency', format: p0 }, legend: [{ label: 'total', color: C1 }, { label: 'property alone', color: MUTED }], series: [{ type: 'hline', value: a.value, color: MUTED }, { type: 'line', data: X.map(x => [x, V(x)]), color: C1, width: 3 }, { type: 'points', data: [[c.value, V(c.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Total volatility: <b>${p1(V(c.value))}</b></span><span>Correlation 0: <b>${p1(V(0))}</b></span><span>${be > -1 ? `Below correlation <b>${s2(be)}</b> the currency reduces risk` : 'With this currency volatility the total is always higher'}</span>`;
      explain(f.calc, [
        ['Variance:', T`${F(a.value, 2)}^2 + ${F(b.value, 2)}^2 + 2\cdot(${F(c.value, 2)})\cdot ${F(a.value, 2)}\cdot ${F(b.value, 2)} = ${F(V(c.value) ** 2, 4)}`],
        ['Volatility:', T`\sqrt{${F(V(c.value) ** 2, 4)}} = ${P(V(c.value), 1)}`],
        ['The usual view assumes a correlation of zero, that is, currency always comes on top. But if a devaluation raises local prices, correlation is negative, and part of the currency risk disappears by itself.', null],
      ]);
    }
    upd();
  }

  function vizGold(root) {
    const f = frame(root, 'Gold in Zurich: hedging creates the risk', 'A German investor buys gold for 10,000 euros in Swiss francs (starting rate 1.00) and sells it a year later.');
    const g = slider(f.ctr, { label: 'Change of the gold price in euros', min: -0.3, max: 0.4, step: 0.01, value: 0.05, format: h0 }, upd);
    const x = slider(f.ctr, { label: 'Franc after one year (euros per franc)', min: 0.6, max: 1.4, step: 0.02, value: 0.8, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Forward rate agreed at the start', min: 0.8, max: 1.2, step: 0.01, value: 0.99, format: n2 }, upd);
    function upd() {
      const eur = 10000 * (1 + g.value), chf = eur / x.value, notional = 10000, hd = notional * h.value + (chf - notional) * x.value;
      f.plot.innerHTML = table(['Way', 'Proceeds', 'In euros', 'Return'], [['Gold in Frankfurt', n0(eur) + ' EUR', n0(eur), h1(eur / 10000 - 1)], ['Gold in Zurich, not hedged', n0(chf) + ' CHF', n0(chf * x.value), h1(chf * x.value / 10000 - 1)], ['Gold in Zurich, 10,000 CHF sold forward', n0(chf) + ' CHF', n0(hd), h1(hd / 10000 - 1)]], [2]);
      f.out.innerHTML = `<span>The “hedge” changes the result by <b>${s0(hd - eur)}</b> euros</span>`;
      explain(f.calc, [
        ['Price in Zurich by the law of one price:', T`\frac{${F(eur, 0)}}{${F(x.value, 2)}} = ${F(chf, 0)}\ \text{francs}`],
        ['Result of the forward:', T`10{,}000\cdot(${F(h.value, 2)} - ${F(x.value, 2)}) = ${F(notional * (h.value - x.value), 0)}\ \text{euros}`],
        ['Without a hedge both ways bring exactly the same: a weaker franc is offset by a higher price in francs. The forward adds a bet against the franc to a gold investment that never had any franc risk.', null],
      ]);
    }
    upd();
  }

  function vizHedge(root) {
    const f = frame(root, 'How much should be hedged?', 'Pass-through: by what share of a currency movement local prices adjust in the opposite direction.');
    const b = slider(f.ctr, { label: 'Pass-through', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Hedge ratio', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of the currency', min: 0.02, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Own volatility of the asset', min: 0, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const V = q => Math.sqrt(((1 - b.value - q) * v.value) ** 2 + e.value ** 2), X = linspace(0, 1, 50);
      draw(f.plot, { height: 190, x: { domain: [0, 1], label: 'Hedge ratio', format: p0 }, y: { domain: [0, Math.max(...X.map(V), 0.02) * 1.1], label: 'Volatility in home currency', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, V(x)]), color: C1, width: 3 }, { type: 'vline', value: 1 - b.value, color: MUTED }, { type: 'points', data: [[h.value, V(h.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Volatility: <b>${p1(V(h.value))}</b></span><span>Least risk with a hedge ratio of <b>${p0(1 - b.value)}</b>: ${p1(V(1 - b.value))}</span><span>Not hedged: ${p1(V(0))}, fully hedged: ${p1(V(1))}</span>`;
      explain(f.calc, [
        ['Remaining currency exposure:', T`1 - ${F(b.value, 2)} - ${F(h.value, 2)} = ${F(1 - b.value - h.value, 2)}`],
        ['Volatility:', T`\sqrt{(${F(1 - b.value - h.value, 2)}\cdot ${P(v.value, 0)})^2 + (${P(e.value, 0)})^2} = ${P(V(h.value), 1)}`],
        ['Bond with fixed payments: pass-through 0, hedge everything. Gold: pass-through 1, hedge nothing. An office building with ten-year leases is closer to the bond, a hotel for international guests closer to gold.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'Sticky prices: when does the loss disappear?', 'Value of a building in the investor’s currency after a devaluation at time 0.');
    const d = slider(f.ctr, { label: 'Devaluation of the foreign currency', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Adjustment of local prices per year', min: 0, max: 1, step: 0.05, value: 0.25, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Lasting damage to the economy', min: 0, max: 0.4, step: 0.05, value: 0.05, format: p0 }, upd);
    function upd() {
      const loc = t => 1 + (1 / (1 - d.value) - 1) * (1 - (1 - a.value) ** t), H = t => 100 * loc(t) * (1 - d.value) * (1 - c.value * Math.min(1, t / 2)), X = linspace(0, 15, 90), pts = X.map(t => [t, H(t)]);
      draw(f.plot, { height: 210, x: { domain: [-1, 15], label: 'Years after the devaluation', format: n0 }, y: { domain: [Math.min(...pts.map(p => p[1])) * 0.9, 106], label: 'Value in home currency', format: n0 }, series: [{ type: 'line', data: [[-1, 100], [0, 100]], color: C1, width: 3 }, { type: 'line', data: [[0, 100], [0, H(0)]], color: C2, width: 2, dash: true }, { type: 'line', data: pts, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Immediately: <b>${n0(H(0))}</b></span><span>After 3 years: <b>${n0(H(3))}</b></span><span>After 10 years: <b>${n0(H(10))}</b></span><span>Local price after 10 years: ${n0(100 * loc(10))}</span>`;
      explain(f.calc, [
        ['Full adjustment would require local prices of:', T`\frac{100}{1 - ${F(d.value, 2)}} = ${F(100 / (1 - d.value), 0)}`],
        ['After three years adjusted:', T`1 - (1 - ${F(a.value, 2)})^3 = ${P(1 - (1 - a.value) ** 3, 0)}\ \text{of the way}`],
        ['Whoever must sell or report shortly after a devaluation has currency risk. Whoever stays for fifteen years has much less of it. That is why the horizon belongs to the hedging decision.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'A mortgage in the foreign currency as a hedge', 'Property of 100, currency falls. Results for equity in home currency.');
    const l = slider(f.ctr, { label: 'Loan in foreign currency, % of the price', min: 0, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Change of the foreign currency', min: -0.5, max: 0.3, step: 0.05, value: -0.25, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Pass-through to the local property price', min: -0.5, max: 1, step: 0.1, value: 0.5, format: h0 }, upd);
    function upd() {
      const fx = 1 + d.value, loc = 100 * (1 + b.value * (1 / fx - 1)), E0 = 100 - 100 * l.value, E1 = (loc - 100 * l.value) * fx, U = loc * fx / 100 - 1, R = Math.max(-1, E1 / E0 - 1), Eh = loc * fx - 100 * l.value, Rh = Math.max(-1, Eh / E0 - 1);
      f.plot.innerHTML = table(['In home currency', 'Before', 'After', 'Return on equity'], [['Without a loan', '100', n1(loc * fx), h1(U)], ['Loan in foreign currency', n1(E0), n1(E1), h1(R)], ['Loan in home currency', n1(E0), n1(Eh), h1(Rh)]], [1]);
      f.out.innerHTML = `<span>Local property price: 100 → <b>${n1(loc)}</b></span><span>Debt in home currency: ${n0(100 * l.value)} → <b>${n1(100 * l.value * fx)}</b></span>`;
      explain(f.calc, [
        ['Equity with a foreign loan:', T`(${F(loc, 1)} - ${F(100 * l.value, 0)})\cdot ${F(fx, 2)} = ${F(E1, 1)}`],
        ['The loan in the same currency becomes smaller together with the currency. Hence only equity is exposed to the exchange rate, not the entire property value.', null],
        ['If local prices react at least partially, the borrower may even gain from the devaluation. If they fall as well (negative pass-through, economy in crisis), leverage works against the owner. With a loan in home currency there is no protection at all.', null],
      ]);
    }
    upd();
  }

  function vizQuanto(root) {
    const f = frame(root, 'Five ways to a foreign index', 'An American investor buys a Japanese index for one year; both interest rates are zero.');
    const r = slider(f.ctr, { label: 'Change of the index in yen', min: -0.4, max: 0.5, step: 0.01, value: 0.12, format: h0 }, upd);
    const x = slider(f.ctr, { label: 'Change of the yen against the US dollar', min: -0.3, max: 0.3, step: 0.01, value: -0.08, format: h0 }, upd);
    function upd() {
      const a = r.value, b = x.value, dir = (1 + a) * (1 + b) - 1;
      f.plot.innerHTML = table(['Way', 'Collateral', 'Return in US dollars'], [['Buy the shares directly', '', h2(dir)], ['Ordinary future', 'yen', h2(dir)], ['Ordinary future', 'US dollars', h2(a * (1 + b))], ['Quanto future', 'yen', h2(a + b)], ['Quanto future', 'US dollars', h2(a)]], [1, 4]);
      f.out.innerHTML = `<span>Exact replication: ordinary future with collateral in yen</span><span>No currency effect: quanto with collateral in US dollars (<b>${h1(a)}</b>)</span>`;
      explain(f.calc, [
        ['Direct:', T`(1 + ${pr(a, 2)})(1 + ${pr(b, 2)}) - 1 = ${P(dir, 2)}`],
        ['Ordinary future, collateral in US dollars:', T`${pr(a, 2)}\cdot(1 + ${pr(b, 2)}) = ${P(a * (1 + b), 2)}`],
        ['With a quanto each index point pays a fixed amount of US dollars, whatever the yen does. The seller bears the risk of hedging a quantity of yen which varies with the index; if index and currency are correlated, this is included in the futures price.', null],
      ]);
    }
    upd();
  }

  const irr = cf => { let lo = -0.95, hi = 1; const N = y => cf.reduce((u, c, i) => u + c / (1 + y) ** i, 0); for (let k = 0; k < 70; k++) { const m = (lo + hi) / 2; if (N(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; };

  function vizTax(root) {
    const f = frame(root, 'What remains after taxes and costs?', 'Purchase price 100, direct ownership by a foreigner.');
    const y = slider(f.ctr, { label: 'Net rent before tax, % of the price', min: 0.02, max: 0.12, step: 0.0025, value: 0.055, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Growth of rent and value', min: -0.02, max: 0.08, step: 0.005, value: 0.02, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Round-trip cost (purchase and sale)', min: 0, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Tax on rent', min: 0, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Tax on capital gains', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Holding period (years)', min: 1, max: 20, step: 1, value: 7, format: n0 }, upd);
    function upd() {
      const R = N => { const e = 100 * (1 + g.value) ** N; return irr([-100 * (1 + c.value / 2), ...Array.from({ length: N }, (_, i) => 100 * y.value * (1 + g.value) ** i * (1 - t.value) + (i === N - 1 ? e * (1 - c.value / 2) - k.value * Math.max(0, e - 100) : 0))]); }, X = Array.from({ length: 20 }, (_, i) => i + 1), G = y.value + g.value, Y = X.map(R);
      draw(f.plot, { height: 210, x: { domain: [1, 20], label: 'Holding period (years)', format: n0 }, y: { domain: [Math.min(-0.02, ...Y) * 1.05, Math.max(G, ...Y) + 0.01], label: 'Return a year', format: p0 }, legend: [{ label: 'before costs and taxes', color: MUTED }, { label: 'after', color: C1 }], series: [{ type: 'hline', value: G, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[n.value, R(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Before: <b>${p1(G)}</b></span><span>After: <b>${p1(R(n.value))}</b></span><span>Lost: <b>${n1(100 * (G - R(n.value)))}</b> points a year</span>`;
      explain(f.calc, [
        ['Before:', T`${P(y.value, 2)} + ${P(g.value, 1)} = ${P(G, 1)}`],
        ['Costs spread over the years, roughly:', T`\frac{${P(c.value, 0)}}{${n.value}} = ${P(c.value / n.value, 1)}\ \text{a year}`],
        ['Tax on rent:', T`${P(t.value, 0)}\cdot ${P(y.value, 2)} = ${P(t.value * y.value, 1)}\ \text{a year}`],
        ['Transaction costs make short holding periods abroad pointless. The tax on rent cannot be escaped by waiting; there only the structure helps, for example a double taxation treaty or a listed fund.', null],
      ]);
    }
    upd();
  }

  function vizFront(root) {
    const f = frame(root, 'Diversification: free lunch with a service charge', 'Mix of a home portfolio (6% return, 9% volatility) and foreign real estate (13% volatility).');
    const m = slider(f.ctr, { label: 'Foreign return before extra cost', min: 0.03, max: 0.1, step: 0.0025, value: 0.0675, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Extra cost: information, fees, tax', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -0.2, max: 1, step: 0.05, value: 0.35, format: s2 }, upd);
    const w = slider(f.ctr, { label: 'Share abroad', min: 0, max: 1, step: 0.05, value: 0.25, format: p0 }, upd);
    function upd() {
      const V = x => Math.sqrt(((1 - x) * 0.09) ** 2 + (x * 0.13) ** 2 + 2 * x * (1 - x) * r.value * 0.09 * 0.13), R = (x, k) => (1 - x) * 0.06 + x * (m.value - k), X = linspace(0, 1, 60), ys = [0.06, m.value, m.value - c.value], sr = x => (R(x, c.value) - 0.02) / V(x), best = X.reduce((a, x) => (sr(x) > sr(a) ? x : a), 0);
      draw(f.plot, { height: 210, x: { domain: [Math.max(0, Math.min(...X.map(V)) - 0.005), 0.135], label: 'Volatility', format: p0 }, y: { domain: [Math.min(...ys) - 0.004, Math.max(...ys) + 0.004], label: 'Expected return', format: p1 }, legend: [{ label: 'before extra cost', color: MUTED }, { label: 'after', color: C1 }], series: [{ type: 'line', data: X.map(x => [V(x), R(x, 0)]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(x => [V(x), R(x, c.value)]), color: C1, width: 3 }, { type: 'points', data: [[V(w.value), R(w.value, c.value)]], color: C2, r: 7 }, { type: 'points', data: [[0.09, 0.06]], color: C3, r: 6 }] });
      f.out.innerHTML = `<span>Return <b>${p2(R(w.value, c.value))}</b>, volatility <b>${p1(V(w.value))}</b></span><span>Return per unit of risk (riskless rate 2%): <b>${n2(sr(w.value))}</b>, at home only ${n2(sr(0))}</span><span>Best share: about <b>${p0(best)}</b></span>`;
      explain(f.calc, [
        ['Return:', T`${F(1 - w.value, 2)}\cdot 6\% + ${F(w.value, 2)}\cdot(${P(m.value, 2)} - ${P(c.value, 2)}) = ${P(R(w.value, c.value), 2)}`],
        ['Real estate cycles of different countries do not run in parallel, so a share abroad reduces risk even without a higher return. But information and administration cost money, and in crises correlation rises. The benefit does not vanish, but the best share shrinks.', null],
      ]);
    }
    upd();
  }

  function vizLemon(root) {
    const f = frame(root, 'The foreign bidder wins when wrong', 'A building worth 100. Four local bidders and one foreigner estimate its value; each bids 5% below their estimate, and the highest bid wins.');
    const a = slider(f.ctr, { label: 'Estimation error of the locals', min: 0.01, max: 0.15, step: 0.01, value: 0.04, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Estimation error of the foreigner', min: 0.01, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const R = rng(401), W = [], L = []; for (let i = 0; i < 3000; i++) { let m = 0; for (let k = 0; k < 4; k++) m = Math.max(m, 95 * (1 + a.value * normal(R))); const x = 95 * (1 + b.value * normal(R)); if (x > m) W.push(x); else L.push(m); }
      const ff = W.length ? mean(W) : NaN, ll = L.length ? mean(L) : NaN;
      f.plot.innerHTML = table(['Winner', 'Share of auctions', 'Average price', 'Gain compared with the value of 100'], [['Local bidder', p0(L.length / 3000), n1(ll), s1(100 - ll)], ['Foreign bidder', p0(W.length / 3000), W.length ? n1(ff) : '—', W.length ? s1(100 - ff) : '—']], [1]);
      f.out.innerHTML = `<span>Disadvantage of the foreigner per purchase: <b>${W.length ? n1(ff - ll) : 'n/a'}</b> points</span>`;
      explain(f.calc, [
        ['All estimates are correct on average. But the poorly informed bidder wins mainly when having overestimated the value: the winner’s curse.', null],
        ['Remedies: buy better information (costs money), bid lower (wins less often), or invest with a local partner whose own money is at stake. Studies confirm that foreigners in the same markets often achieved lower returns than locals.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Should the currency be hedged?', 'Unlevered purchase by a euro investor, horizon one to three years.', [
    ['One-year government bond in US dollars', 0, 'Part 2', 'Fixed nominal payment: no adjustment.'],
    ['Gold bars in a vault in New York', 1, 'Part 2', 'The law of one price does the job.'],
    ['Crude oil refinery in Texas', 1, 'Part 2', 'Input and output are priced worldwide.'],
    ['Apartments in Ohio with rents that hardly change', 0, 'Part 2', 'Local, sticky prices.'],
    ['Office tower in Sydney, let for ten years at a fixed rent in Australian dollars', 0, 'Part 2', 'Economically almost a bond.'],
    ['Copper mine in Chile, sales in the world market', 1, 'Part 2', ''],
  ], ['Largely yes', 'Hardly or not at all']);

  const vizRisk = root => caseLab(root, 'Which obstacle is it?', 'Assign each event.', [
    ['After an election the new government freezes all rents.', 0, 'Part 4', ''],
    ['The central bank forbids transferring profits abroad.', 1, 'Part 4', 'Restriction on repatriation, counted among economic risks here.'],
    ['A second mortgage, registered with forged papers, turns up after the purchase.', 2, 'Part 4', ''],
    ['The local manager awards the renovation to a relative’s firm at double the price.', 3, 'Part 4', ''],
    ['The property is expropriated for far less than its market value.', 0, 'Part 4', ''],
    ['The commercial property tax is raised within a consolidation programme.', 1, 'Part 4', 'Changes in tax and monetary policy.'],
  ], ['Political', 'Economic', 'Legal', 'Agency']);

  KT.chapter({
    id: 'caia2vc/crossborder', level: 'C2',
    kicker: 'CAIA Level II · Volatility and Complexity · Chapter 40',
    title: 'Complexity and the Case of Cross-Border Real Estate Investing',
    lead: 'Whoever buys a building abroad buys a currency along with it. Or not? The answer is surprising: for some assets currency risk is an illusion, and hedging creates the risk it is supposed to remove. This chapter shows how to tell the difference, and what else stands between an investor and a house in a foreign country.',
    tex: T`\sigma_d^2 = \sigma_r^2 + \htmlClass{c-beta}{\sigma_{fx}^2} + \htmlClass{c-prem}{2\,\text{cov}(fx, r)}`,
    legend: [['c-beta', 'currency'], ['c-prem', 'adjustment of local prices']],
    story: [
      ['xb-cur', '<circle cx="42" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="78" cy="32" r="22" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Currency risk', 'Three components'],
      ['xb-lop', '<path d="M60 10 V54 M24 20 H96 M24 20 L14 40 H34 Z M96 20 L86 40 H106 Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="10" r="5" fill="var(--hero-accent)"/>', 'Law of one price', 'When hedging does harm'],
      ['xb-quanto', '<path d="M12 48 L40 30 L62 38 L104 12" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 56 H108" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="8 5"/>', 'Quanto futures', 'Index without the currency'],
      ['xb-obst', '<path d="M12 54 V30 L30 16 L48 30 V54 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M62 54 V14 M78 54 V14 M94 54 V14 M56 24 H102 M56 42 H102" stroke="var(--hero-accent)" stroke-width="4"/>', 'Taxes and obstacles', 'The border costs something'],
    ],
    secs: [
      ['xb-theory', '0. Theory', 'What does an exchange rate change in a house?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Exchange rate</b><p>Here always: units of the investor’s home currency per unit of foreign currency. It rises when the foreign currency gains value.</p></div>
<div><b>Nominal and real</b><p>Nominal is measured in money, real in purchasing power.</p></div>
<div><b>Law of one price</b><p>The same good costs the same everywhere after conversion, provided that trading is free and costless.</p></div>
<div><b>Purchasing power parity</b><p>The same idea for whole baskets of goods: valid at best in the long run.</p></div>
<div><b>Price stickiness</b><p>Prices react slowly to new circumstances, such as rents fixed by contract.</p></div>
<div><b>Forward contract</b><p>Agreement today on the exchange rate of a later date.</p></div>
<div><b>Quanto</b><p>Derivative whose payment is converted at a rate fixed in advance.</p></div>
<div><b>Agency relationship</b><p>Someone decides on behalf of someone else, with interests of their own.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The law of one price is one of the oldest ideas in economics: merchants carried grain and silver to wherever it was more expensive, until the difference no longer covered the journey. In the 1920s Gustav Cassel used <b>purchasing power parity</b> to determine reasonable exchange rates after the First World War. The Economist has tested it since 1986, not quite seriously, with the price of a hamburger. For houses the argument is weaker: no ship can carry a cheap flat from Lisbon to Zurich. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: ask how local prices react</h3>
<p>If a currency loses 20% and the building in that currency rises 25%, the foreign owner has lost <b>nothing</b>. If the local price remains the same, 20% is lost. The same currency movement, two completely different risks. Thus the decisive question is not “How volatile is the currency?” but <b>“How does the local price of my asset react to the currency?”</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Correlation of zero (traditional view).</b> It says that currency risk always adds to other risk. That is roughly right for the short term with sticky prices, but wrong for goods traded worldwide and over long periods.</p>
<p><b>2. Perfect markets (opposite view).</b> No costs, taxes or barriers: then currency risk of real assets disappears completely. Buildings are far from that ideal.</p>
<p><b>3. The home currency is the right yardstick.</b> This is a matter of convention. Whoever consumes goods from all over the world has no reason to measure wealth in one currency only.</p>
<p><b>4. The devaluation is neutral.</b> In practice it often accompanies a crisis that harms the economy and property prices as well. Then currency and price fall together.</p>
</div>`],
      ['xb-cur', '1. Currency risk', 'Return and risk in home currency', T`
<h3>Return</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Return in home currency</span>$$R = (1 + r)(1 + fx) - 1 \approx r + fx$$</div><div class="fcard"><span class="flabel">Variance</span>$$\sigma_d^2 = \sigma_{fx}^2 + \sigma_r^2 + 2\,\text{cov}(fx, r)$$</div></div>
<viz vizRet>
<h3>Risk: three components</h3>
<p>A foreign building can be viewed as a portfolio of two assets held in full at the same time: property and currency. Hence the formula of the two-asset portfolio:</p>
<ol><li>variance of the property in its own currency,</li><li>variance of the exchange rate,</li><li>twice the covariance between them.</li></ol>
<table class="t"><thead><tr><th>Correlation</th><th>Volatility in home currency</th><th>Meaning</th></tr></thead><tbody>
<tr><td>+1</td><td>$\sigma_r + \sigma_{fx}$</td><td>worst case: currency and asset fall together</td></tr>
<tr><td>0</td><td>$\sqrt{\sigma_r^2 + \sigma_{fx}^2}$</td><td>traditional assumption</td></tr>
<tr><td>−1</td><td>$|\sigma_r - \sigma_{fx}|$</td><td>local price moves against the currency; equal volatilities cancel completely</td></tr>
</tbody></table>
<viz vizVar>
<p>Real estate income usually fluctuates little. This is precisely why the exchange rate easily becomes the largest risk of an unlevered foreign building, whereas for stocks it is hardly noticeable. More on the technique of hedging is in <a href="#/cfa3der/fx">Currency Management</a>.</p>`],
      ['xb-lop', '2. Law of one price', 'When is hedging right, when wrong?', T`
<h3>Extreme case 1: gold</h3>
<p>Gold can be traded worldwide within seconds. After conversion it costs the same everywhere, otherwise arbitrageurs step in. Hence it does not matter in which currency you buy and sell it.</p>
<viz vizGold>
<p><b>Conclusion:</b> with arbitrageable assets currency risk is an illusion, and a hedge <b>creates</b> currency risk.</p>
<h3>Extreme case 2: a short bond</h3>
<p>A good one-year bond pays 100 francs, whatever happens to the franc. Its price in francs cannot adjust, so the entire currency movement hits the investor. Here a forward is fully appropriate.</p>
<h3>In between: everything else</h3>
<viz vizHedge>
<table class="t"><thead><tr><th>Asset</th><th>Local price after a devaluation</th><th>Need for hedging</th></tr></thead><tbody>
<tr><td>short high-quality bonds, cash</td><td>unchanged</td><td>high</td></tr>
<tr><td>assets with sticky revenues: let property, local services, infrastructure with fixed charges</td><td>slowly adjusting</td><td>medium to high, falling with the horizon</td></tr>
<tr><td>firms with worldwide sales, hotels for foreign guests</td><td>partly adjusting</td><td>low to medium</td></tr>
<tr><td>commodities, precious metals, refineries</td><td>immediately adjusting</td><td>low to none</td></tr>
</tbody></table>
<viz vizCase>
<h3>Price stickiness and time</h3>
<viz vizTime>
<h3>Leverage changes the answer</h3>
<viz vizLev>
<p>Debt in the foreign currency is a <b>short position</b> in this currency. The borrower gains when it loses value. A local mortgage is therefore the most natural currency hedge for real estate, and at the same time raises financial risk. Finally, note that the hedge itself has a cost: with forwards the interest rate difference and cash outflows upon settlement, although the building pays nothing out.</p>`],
      ['xb-quanto', '3. Quanto futures', 'A foreign index without foreign money', T`
<p>An ordinary future on the Nikkei pays in yen. A <b>quanto</b> pays the same number of index points in US dollars at a fixed rate. The adjustment changes not only the size but the <b>nature</b> of the risk. The usual contract multiplier (such as 50 or 250 per point), by contrast, only changes size.</p>
<viz vizQuanto>
<table class="t"><thead><tr><th>Goal</th><th>Tool</th></tr></thead><tbody>
<tr><td>exactly like a direct purchase, with currency</td><td>ordinary future, full collateral in foreign currency</td></tr>
<tr><td>index only, no currency</td><td>quanto, collateral in home currency</td></tr>
<tr><td>almost only the index</td><td>ordinary future, collateral in home currency: only profit and loss depend on the currency</td></tr>
</tbody></table>
<p>The payment with a fixed rate $\bar X$ and with the later rate $X_T$:</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Quanto future</span>$$(S_T - F_0)\cdot \bar X$$</div><div class="fcard"><span class="flabel">Ordinary future</span>$$(S_T - F_0)\cdot X_T$$</div></div>`],
      ['xb-obst', '4. Taxes and obstacles', 'What does the border cost?', T`
<h3>Why go abroad at all?</h3>
<p>Real estate accounts for more than half of the world’s wealth (Savills estimated about 228 trillion US dollars in 2017). Whoever stays at home foregoes most of it. Two reasons speak for going abroad: <b>alpha</b> in less efficient markets, and <b>diversification</b>, since economic cycles do not run in parallel.</p>
<viz vizFront>
<h3>Taxes and transaction costs</h3>
<viz vizTax>
<p>The differences between countries are enormous: tax on foreigners’ rental income ranged from nothing to almost half in a comparison of developed countries, and total costs of purchase and sale from a few percent to over 10%. Principle for <b>tax clienteles</b>: whoever pays high taxes should prefer real estate with tax advantages; a tax-exempt pension fund should avoid it, since the advantage is already contained in the price. But “tax-exempt” often applies only at home: abroad <b>withholding tax</b> may be due.</p>
<h3>Agency relationships</h3>
<ol>
<li><b>The market for managers is inefficient.</b> A high fee does not guarantee a good manager; selection skill is therefore worth something.</li>
<li><b>Private access requires more care.</b> With few co-investors nobody else supervises.</li>
<li><b>Alpha is a main source of return.</b> With unique buildings the manager makes the difference.</li>
</ol>
<p>Whoever can select and supervise managers may overweight private foreign property. Whoever cannot is better off with <b>listed</b> real estate, where many informed investors have already set the price.</p>
<h3>Information</h3>
<viz vizLemon>
<h3>Liquidity</h3>
<p>Unique objects, long negotiations, commissions, notary and transfer taxes: a total of up to 10% and more. Shares in partnerships can hardly be resold and come in fixed sizes. A quick switch from London to New York at the turn of the cycle remains a theory for unlisted property.</p>
<h3>Political, economic and legal risks</h3>
<viz vizRisk>
<table class="t"><thead><tr><th>Risk</th><th>Example</th><th>Protection</th></tr></thead><tbody>
<tr><td><b>Political</b></td><td>rent freeze, expropriation, zoning changes</td><td>country limit, investment treaty, insurance</td></tr>
<tr><td><b>Economic</b></td><td>tax increase, bans on foreign owners, capital controls</td><td>holding structure, local financing</td></tr>
<tr><td><b>Legal</b></td><td>doubtful title, hidden charges, forged papers</td><td>local lawyer, land register, title insurance</td></tr>
</tbody></table>`],
      ['xb-prac', 'In practice', 'A pension fund buys an office abroad', T`
<ol class="steps">
<li><b>Reason</b><span class="who">investment committee</span><p>Diversification, return, or both? Compare with listed foreign real estate, which can be bought tomorrow.</p></li>
<li><b>Country list</b><span class="who">strategy team</span><p>Property rights, taxes, market size, repatriation. Limit per country.</p></li>
<li><b>Partner</b><span class="who">manager selection</span><p>Local manager with own capital in the project; ask for all previous projects, including failures.</p></li>
<li><b>Tax structure</b><span class="who">tax adviser, before the bid</span><p>Which holding company, which treaty, what remains of 5.5% of rent?</p></li>
<li><b>Examination on site</b><span class="who">lawyers, engineers</span><p>Title, charges, leases, condition of the building; see <a href="#/caia2dd/operations">operational due diligence</a>.</p></li>
<li><b>Currency plan</b><span class="who">treasury</span><p>Estimate pass-through and horizon. Local mortgage for half of the price; hedge the known rents of the next two years, not the building’s value for eternity.</p></li>
<li><b>Operation</b><span class="who">manager, quarterly report</span><p>Return in local and in home currency separately, so that luck with currency does not appear as skill.</p></li>
<li><b>Exit</b><span class="who">all</span><p>Plan at least a year; check transfer rules and capital gains tax before the sale contract.</p></li>
</ol>`],
    ],
    viz: { vizRet, vizVar, vizGold, vizHedge, vizCase, vizTime, vizLev, vizQuanto, vizFront, vizTax, vizLemon, vizRisk },
    qa: [
      ['Explain why currency hedging of gold held abroad creates risk.', 'Gold obeys the law of one price: after conversion its price is the same everywhere. If the foreign currency falls, the gold price in that currency rises accordingly, so the investor’s return in home currency does not depend on the currency chosen. A forward sale of the foreign currency adds a gain or loss that has nothing to do with the gold price. The investor therefore obtains currency risk that did not exist before.', ['law of one price', 'offsetting movement', 'forward as a bet']],
      ['Which three components determine the risk of a foreign building in home currency, and which is usually overlooked?', 'The variance of the property return in local currency, the variance of the exchange rate, and twice their covariance. The covariance is usually overlooked or set to zero. If local prices rise after a devaluation, it is negative and currency risk is smaller than the traditional view suggests; if currency and property fall together in a crisis, it is positive.', ['two variances', 'covariance', 'sign depends on the case']],
      ['How does a mortgage in foreign currency affect currency risk?', 'It is a short position in the foreign currency. When the currency falls, the debt in home currency falls as well, so only the equity is exposed. If local property prices adjust at least partly, the levered owner may even profit. The price of this is greater financial risk: if local property prices fall, leverage magnifies the loss.', ['short position', 'only equity exposed', 'financial risk']],
      ['Compare a direct purchase of foreign shares with ordinary and quanto futures.', 'An ordinary future with full collateral in foreign currency replicates the direct purchase including currency effects. With collateral in home currency only the futures profit or loss is subject to the exchange rate. A quanto pays index points at a fixed rate in home currency; together with collateral in home currency the return depends only on the index, not on the currency.', ['replication', 'location of collateral', 'fixed rate']],
      ['Which investors should overweight private foreign real estate, and which should avoid it?', 'Overweight: investors who have access to excellent local managers, can monitor them, possess information, have a long horizon and a suitable tax position. Avoid: investors without these abilities. In inefficient markets they systematically buy too dear, pay high fees and cannot exit quickly. For them listed real estate offers diversification at prices set by informed investors.', ['manager access', 'information', 'listed alternative']],
    ],
    probs: [
      ['Return (3 points)', 'A building in Canada returns 8% in local currency; the Canadian dollar falls 5% against the euro. Exact and approximate return in euros? By how much would the local value have to rise to offset a 20% devaluation?', [
        ['Exact', T`$$1.08\cdot 0.95 - 1 = 2.6\%$$`],
        ['Approximation', T`$$8 - 5 = 3\%$$`],
        ['Offset', T`$$\frac{1}{0.8} - 1 = 25\%$$`]]],
      ['Risk (4 points)', 'Local volatility 12%, exchange rate 9%. Volatility in home currency for correlations of 0, +1, −1 and −0.5?', [
        ['0', T`$$\sqrt{0.0144 + 0.0081} = 15.0\%$$`],
        ['+1 and −1', T`$$12 + 9 = 21\%;\quad |12 - 9| = 3\%$$`],
        ['−0.5', T`$$\sqrt{0.0225 - 0.0108} = 10.8\%$$`],
        ['Interpretation', 'With −0.5 the total is already lower than the local volatility of 12%.']]],
      ['Gold (4 points)', 'Gold for 10,000 euros is bought in francs at a rate of 1.00. A year later gold costs 10,500 in euros and the franc 0.80 euros. Proceeds in francs? Return unhedged? Return if 10,000 francs were sold forward at 0.99?', [
        ['Francs', T`$$10{,}500/0.80 = 13{,}125$$`],
        ['Unhedged', T`$$13{,}125\cdot 0.80/10{,}000 - 1 = 5.0\%$$`],
        ['Forward', T`$$10{,}000\cdot(0.99 - 0.80) = +1{,}900\ \Rightarrow\ 24.0\%$$`],
        ['Interpretation', 'This time the bet was won. With a stronger franc it would have been lost.']]],
      ['Leverage (4 points)', 'Property 100, loan 60, both in foreign currency at a rate of 1. The currency falls 25%, the local property price rises to 116.7. Return with and without a loan in home currency?', [
        ['Without', T`$$116.7\cdot 0.75 = 87.5\ \Rightarrow\ -12.5\%$$`],
        ['With', T`$$(116.7 - 60)\cdot 0.75 = 42.5\ \Rightarrow\ +6.3\%\ \text{on } 40$$`],
        ['Reason', 'The debt lost 15 in home currency.']]],
      ['Quanto (4 points)', 'Index +12% in yen, yen −8% against the US dollar, interest rates zero. Return in US dollars: direct purchase; ordinary future with collateral in US dollars; quanto with collateral in yen; quanto with collateral in US dollars.', [
        ['Direct', T`$$1.12\cdot 0.92 - 1 = 3.04\%$$`],
        ['Ordinary, US dollars', T`$$12\%\cdot 0.92 = 11.04\%$$`],
        ['Quanto, yen', T`$$12\% - 8\% = 4\%$$`],
        ['Quanto, US dollars', T`$$12\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> The Dutch pension fund <b>Waterkant</b> (home currency euro, tax-exempt at home) considers two investments in the fictitious country of Merania, whose currency, the mer, stands at 0.50 euros.</p><p><b>A:</b> an office building for 200 million mer, let for eight years at fixed rents; expected return 7% in mer, volatility 8%. <b>B:</b> an unlevered share in a platinum mine selling its entire output on the world market.</p><p>Volatility of the exchange rate: 15%. Consultant Joris Haverkamp assumes zero correlation between A’s return and the currency in the first years. The purchase and sale of a building cost 14% in total; withholding tax of 20% is levied on the rents. The bank offers a mortgage of 120 million mer at a local rate.</p><p>A board member says: “We hedge every foreign investment 100%. Then we have no more currency risk.”</p>',
    mcq: [
      ['The volatility of A in euros, unhedged, without a loan:', ['17.0%', '23.0%', '7.0%', '11.5%'], 0, '√(0.08² + 0.15²).'],
      ['The mer falls to 0.40 euros in the first year, and A returns 7% in mer. Return in euros:', ['−14.4%', '−13.0%', '+7.0%', '−20.0%'], 0, '1.07 · 0.80 − 1.'],
      ['For B the board member’s rule is:', ['wrong: a full hedge would create currency risk', 'right: a mine is a foreign asset', 'right, because of its high volatility', 'without effect'], 0, 'Platinum is priced in dollars worldwide. If the mer falls, the mine earns more mer, so there is hardly any exposure that could be hedged.'],
      ['For A in the first years hedging is:', ['largely justified, because rents are fixed in mer', 'unnecessary because of the law of one price', 'harmful', 'only possible with a quanto'], 0, 'The payments are fixed in mer for eight years. If the mer falls, their value in euros falls by the same amount.'],
      ['With the mortgage of 120 million mer the amount exposed to the currency is at first:', ['80 million mer', '200 million mer', '120 million mer', '320 million mer'], 0, 'Only the equity.'],
      ['The mortgage acts with respect to the mer as:', ['a short position', 'a long position', 'a quanto future', 'an option'], 0, 'Debt in mer falls in value along with the building, if the currency falls. This is a natural hedge of part of the investment.'],
      ['With a holding period of four years the transaction costs alone amount to about:', ['3.5% a year', '14% a year', '0.7% a year', '1.4% a year'], 0, '14% / 4.'],
      ['Waterkant’s tax-exempt status:', ['does not automatically protect it from withholding tax abroad', 'applies in all countries', 'makes tax-favoured property especially attractive', 'removes capital gains tax everywhere'], 0, 'The exemption is granted by the home state. Merania may tax unless a treaty says otherwise.'],
      ['After a devaluation Merania’s inflation rises. Over ten years the correlation between A’s return and the currency should be:', ['negative', 'zero', 'positive', 'exactly +1'], 0, 'Local prices adjust.'],
      ['If a devaluation is accompanied by a deep recession, the correlation may in the short term be:', ['positive', '−1', 'undefined', 'necessarily zero'], 0, 'Then rents and values fall together with the currency, so an unhedged investor loses twice.'],
      ['Waterkant has no local contacts. The most sensible alternative:', ['listed real estate from Merania or a local partner with own capital', 'a larger direct investment', 'bids above the market value', 'renouncing any due diligence'], 0, 'Locals know better what they are selling. A listed vehicle or a partner with its own money reduces this disadvantage.'],
      ['Performance should be reported:', ['separately in mer and in euros', 'only in mer', 'only in euros', 'only after hedging'], 0, 'Otherwise one would not know whether building or currency brought the result. They are two decisions, often by two persons.'],
    ],
    sum: {
      formulas: [['return', T`$(1+r)(1+fx) - 1$`, T`approximately $r + fx$`], ['variance', T`$\sigma_r^2 + \sigma_{fx}^2 + 2\rho\,\sigma_r\sigma_{fx}$`, ''], ['correlation +1 / −1', T`$\sigma_r + \sigma_{fx}$ / $|\sigma_r - \sigma_{fx}|$`, ''], ['risk-minimising hedge', '1 − pass-through', 'bond 100%, gold 0%'], ['quanto', T`$(S_T - F_0)\bar X$`, 'rate fixed in advance']],
      mistakes: [['Foreign = always hedge.', 'Ask how local prices react.'], ['Loan abroad = more currency risk.', 'It reduces it.'], ['Tax-exempt = tax-exempt everywhere.', 'Withholding tax.'], ['Diversification is a free lunch.', 'Information and fees cost money.']],
      terms: [['price stickiness', 'slow reaction of prices'], ['pass-through', 'share of a currency movement offset by local prices'], ['quanto', 'payment converted at a fixed rate'], ['round-trip cost', 'cost of purchase and sale together'], ['repatriation', 'bringing profits home'], ['home effect', 'locals achieve better returns than foreigners']],
      goals: [['Currency risk', '<a href="#xb-cur">Part 1</a>, T2, P1–P2'], ['Law of one price', '<a href="#xb-lop">Part 2</a>, T1, T3, P3–P4'], ['Quanto futures', '<a href="#xb-quanto">Part 3</a>, T4, P5'], ['Taxes and obstacles', '<a href="#xb-obst">Part 4</a>, T5']],
      note: 'Previous: <a href="#/caia2vc/insurance">Insurance-Linked and Hybrid Securities</a>. Next: <a href="#/caia2vc/crypto">Crypto Assets: Investing and Trading</a>.',
    },
    defs: { R: ['Return in home currency', ''], r: ['Return in local currency', ''], fx: ['Change of the foreign currency', 'measured in home currency'], sd: ['Volatility in home currency', ''], sr: ['Volatility of the asset in local currency', ''], sf: ['Volatility of the exchange rate', ''], rho: ['Correlation', 'between fx and r'], ST: ['Index at maturity', ''], F0: ['Futures price at the start', ''], Xb: ['Exchange rate fixed in advance', ''], XT: ['Exchange rate at maturity', ''] },
    symbols: [['R', 'R'], ['r', 'r'], ['fx', 'fx'], [T`\sigma_d`, 'sd'], [T`\sigma_r`, 'sr'], [T`\sigma_{fx}`, 'sf'], [T`\rho`, 'rho'], ['S_T', 'ST'], ['F_0', 'F0'], [T`\bar X`, 'Xb'], ['X_T', 'XT']],
    terms: [['withholding tax', 'Tax deducted at source before money goes abroad.'], ['arbitrageurs', 'Traders who exploit price differences without risk.'], ['devaluation', 'Loss of value of a currency.'], ['title insurance', 'Insurance against defects in ownership.'], ['pass-through', 'Share of the currency movement that local prices offset.'], ['capital controls', 'State restrictions on moving money across borders.'], ['tax clienteles', 'Investor groups that prefer certain assets because of their tax position.']],
  });
})();
