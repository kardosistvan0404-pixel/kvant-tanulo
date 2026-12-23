/* CFA Level III · Asset Allocation · Capital Market Expectations, Part 2: Forecasting Asset Class Returns
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, rng, normal, sdev, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizYtm(root) {
    const f = frame(root, 'Is yield to maturity the return we get?', 'A bond portfolio with a yield of 4%. Yields change once, at the beginning.');
    const D = slider(f.ctr, { label: 'Macaulay duration', min: 1, max: 15, step: 0.5, value: 7, format: n1 }, upd);
    const h = slider(f.ctr, { label: 'Investment horizon, years', min: 1, max: 15, step: 0.5, value: 4, format: n1 }, upd);
    const d = slider(f.ctr, { label: 'Change of yield', min: -0.03, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const y = 0.04 + d.value, g = H => ((1.04 / (1 + y)) ** D.value * (1 + y) ** H) ** (1 / H) - 1, r = g(h.value), ys = linspace(1, 15, 100).map(H => g(H)), lo = Math.min(...ys, 0), hi = Math.max(...ys, 0.06);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [1, 15], label: 'Horizon, years', format: n0 }, y: { domain: [lo - 0.01, hi + 0.01], label: 'Return a year', format: p0 }, series: [{ type: 'hline', value: 0.04, color: MUTED }, { type: 'vline', value: D.value, color: C4 }, { type: 'line', data: linspace(1, 15, 140).map(H => [H, g(H)]), color: C1, width: 3 }, { type: 'points', data: [[h.value, r]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Realised return: <b>${p2(r)}</b></span><span>Yield at the start: 4.00%</span><span>${Math.abs(h.value - D.value) < 0.01 ? 'horizon = duration: the two effects cancel' : (h.value < D.value) === (d.value < 0) && d.value !== 0 ? '<b>higher</b> than the yield' : d.value === 0 ? 'equal to the yield' : '<b>lower</b> than the yield'}</span>`;
      explain(f.calc, [
        ['Price jump at the beginning (treating the portfolio as a single payment at its duration):', T`\left(\frac{1.04}{${F(1 + y, 4)}}\right)^{${n1(D.value)}} - 1 = ${P((1.04 / (1 + y)) ** D.value - 1, 1)}`],
        ['Afterwards it grows at the new yield. Over the horizon, a year:', T`${P(r, 2)}`],
        ['Horizon shorter than duration: the price effect wins, falling yields are good. Longer: the reinvestment effect wins, rising yields are good.', null],
      ]);
    }
    upd();
  }

  function vizBuild(root) {
    const f = frame(root, 'Building up a bond return', 'Riskless rate + premiums, in turn.');
    const r = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.06, step: 0.001, value: 0.022, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Term premium for one year of duration', min: 0, max: 0.003, step: 0.0001, value: 0.001, format: p2 }, upd);
    const D = slider(f.ctr, { label: 'Duration', min: 0, max: 15, step: 0.5, value: 6, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Credit spread', min: 0, max: 0.08, step: 0.001, value: 0.018, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Of it, expected loss', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Liquidity premium', min: 0, max: 0.02, step: 0.001, value: 0.004, format: p1 }, upd);
    function upd() {
      const T1 = t.value * D.value, c = s.value * (1 - l.value), x = [['Riskless rate', r.value, C1], ['Term premium', T1, C5], ['Credit premium', c, C2], ['Liquidity premium', q.value, C4]], tot = x.reduce((a, b) => a + b[1], 0), M = Math.max(tot, 1e-6); let o = 0;
      f.plot.innerHTML = bars([...x.map(([a, v, k]) => { const b = { label: a, off: o / M * 100, w: v / M * 100, color: k, text: p2(v) }; o += v; return b; }), { label: 'Expected return', w: tot > 0 ? 100 : 0, color: C3, text: p2(tot) }]);
      f.out.innerHTML = `<span>Expected return: <b>${p2(tot)}</b></span><span>Promised yield: ${p2(tot + s.value * l.value)}</span>`;
      explain(f.calc, [
        ['Term premium:', T`${P(t.value, 2)}\cdot ${F(D.value, 1)} = ${P(T1, 2)}`],
        ['Of the spread only the part above expected loss is a premium:', T`${P(s.value, 1)}\cdot(1 - ${P(l.value, 0)}) = ${P(c, 2)}`],
        ['Sum:', T`${x.map(z => P(z[1], 2)).join(' + ')} = ${P(tot, 2)}`],
      ]);
    }
    upd();
  }

  function vizGK(root) {
    const f = frame(root, 'Grinold and Kroner: three sources of the share return', 'Income + growth + repricing.');
    const d = slider(f.ctr, { label: 'Dividend yield', min: 0, max: 0.06, step: 0.001, value: 0.025, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Change of the number of shares', min: -0.03, max: 0.03, step: 0.001, value: -0.008, format: p1 }, upd);
    const i = slider(f.ctr, { label: 'Inflation', min: 0, max: 0.06, step: 0.001, value: 0.021, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Real earnings growth (total)', min: -0.02, max: 0.05, step: 0.001, value: 0.018, format: p1 }, upd);
    const pe = slider(f.ctr, { label: 'Change of P/E a year', min: -0.04, max: 0.04, step: 0.001, value: -0.005, format: p1 }, upd);
    function upd() {
      const inc = d.value - s.value, gr = i.value + g.value, t = inc + gr + pe.value, M = Math.max(Math.abs(inc), Math.abs(gr), Math.abs(pe.value), Math.abs(t), 0.01), z = (a, v, c) => ({ label: a, off: v < 0 ? 40 - Math.abs(v) / M * 40 : 40, w: Math.abs(v) / M * (v < 0 ? 40 : 60), color: v < 0 ? C2 : c, text: p1(v) });
      f.plot.innerHTML = bars([z('Income', inc, C1), z('Growth', gr, C5), z('Repricing', pe.value, C4), z('Expected return', t, C3)]);
      f.out.innerHTML = `<span>Expected return: <b>${p1(t)}</b></span><span>${s.value < 0 ? 'The company buys back shares: this is income too' : s.value > 0 ? 'New shares are issued: dilution' : 'Number of shares is constant'}</span>`;
      explain(f.calc, [
        ['Income return: dividend − change of the number of shares.', T`${P(d.value, 1)} - (${P(s.value, 1)}) = ${P(inc, 1)}`],
        ['Nominal earnings growth:', T`${P(i.value, 1)} + (${P(g.value, 1)}) = ${P(gr, 1)}`],
        ['Repricing: change of P/E.', T`${P(pe.value, 1)}`],
        ['Together:', T`${P(inc, 1)} + (${P(gr, 1)}) + (${P(pe.value, 1)}) = ${P(t, 1)}`],
      ]);
    }
    upd();
  }

  function vizST(root) {
    const f = frame(root, 'Singer and Terhaar: how closed is the market?', 'Riskless rate 2%. Global portfolio: Sharpe ratio 0.28.');
    const s = slider(f.ctr, { label: 'Volatility of the market', min: 0.05, max: 0.4, step: 0.01, value: 0.24, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation with the global portfolio', min: 0, max: 1, step: 0.05, value: 0.7, format: n2 }, upd);
    const q = slider(f.ctr, { label: 'Degree of integration', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const S = slider(f.ctr, { label: 'Sharpe ratio of the closed market', min: 0.1, max: 0.6, step: 0.01, value: 0.35, format: n2 }, upd);
    const l = slider(f.ctr, { label: 'Illiquidity premium', min: 0, max: 0.04, step: 0.0025, value: 0.005, format: p2 }, upd);
    function upd() {
      const a = r.value * s.value * 0.28 + l.value, b = s.value * S.value + l.value, m = q.value * a + (1 - q.value) * b, M = Math.max(a, b, 0.01);
      f.plot.innerHTML = bars([{ label: 'Fully integrated', w: a / M * 100, color: C1, text: p2(a) }, { label: 'Fully segmented', w: b / M * 100, color: C2, text: p2(b) }, { label: 'Weighted premium', w: m / M * 100, color: C3, text: p2(m) }]);
      f.out.innerHTML = `<span>Risk premium: <b>${p2(m)}</b></span><span>Expected return: <b>${p2(m + 0.02)}</b></span>`;
      explain(f.calc, [
        ['Integrated: only the part of the risk that moves with the world is rewarded.', T`${F(r.value, 2)}\cdot ${P(s.value, 0)}\cdot 0.28 + ${P(l.value, 2)} = ${P(a, 2)}`],
        ['Segmented: locals bear the whole risk (correlation with itself 1).', T`1\cdot ${P(s.value, 0)}\cdot ${F(S.value, 2)} + ${P(l.value, 2)} = ${P(b, 2)}`],
        ['Weighted average:', T`${P(q.value, 0)}\cdot ${P(a, 2)} + ${P(1 - q.value, 0)}\cdot ${P(b, 2)} = ${P(m, 2)}`],
        ['When a market opens, the required premium falls, and prices rise meanwhile. So opening markets are attractive.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Property: capitalisation rate and return', 'Net operating income 5 million a year.');
    const c = slider(f.ctr, { label: 'Capitalisation rate', min: 0.03, max: 0.1, step: 0.0025, value: 0.055, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Growth of net income', min: -0.02, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    const e = slider(f.ctr, { label: 'Capitalisation rate at sale', min: 0.03, max: 0.1, step: 0.0025, value: 0.06, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Years until sale', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const ch = (e.value / c.value) ** (1 / h.value) - 1, L = c.value + g.value, R = L - ch, V = 5 / c.value, M = Math.max(Math.abs(R), Math.abs(L), Math.abs(ch), 0.01), z = (l, v, k) => ({ label: l, off: v < 0 ? 40 - Math.abs(v) / M * 40 : 40, w: Math.abs(v) / M * (v < 0 ? 40 : 60), color: v < 0 ? C2 : k, text: p1(v) });
      f.plot.innerHTML = bars([z('Long run: cap rate + growth', L, C1), z('Effect of repricing', -ch, C4), z('Expected return', R, C3)]);
      f.out.innerHTML = `<span>Value now: <b>${n1(V)} million</b></span><span>Expected return: <b>${p2(R)}</b></span>`;
      explain(f.calc, [
        ['Value:', T`5/${P(c.value, 2)} = ${F(V, 1)}`],
        ['Over an infinite horizon:', T`E(R) = ${P(c.value, 2)} + (${P(g.value, 2)}) = ${P(L, 2)}`],
        ['Yearly change of the capitalisation rate until the sale:', T`\left(\frac{${P(e.value, 2)}}{${P(c.value, 2)}}\right)^{1/${h.value}} - 1 = ${P(ch, 2)}`],
        ['A rising capitalisation rate lowers the price, so it is subtracted:', T`${P(L, 2)} - (${P(ch, 2)}) = ${P(R, 2)}`],
      ]);
    }
    upd();
  }

  function vizEM(root) {
    const f = frame(root, 'Emerging country: how many warning signs?', 'Rules of thumb, not laws. Set the data of a country.');
    const d = slider(f.ctr, { label: 'Budget deficit, % of GDP', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Public debt, % of GDP', min: 0.1, max: 1.2, step: 0.05, value: 0.6, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Real growth', min: -0.02, max: 0.09, step: 0.005, value: 0.035, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Current account deficit, % of GDP', min: -0.05, max: 0.12, step: 0.005, value: 0.055, format: p1 }, upd);
    const x = slider(f.ctr, { label: 'Foreign debt, % of GDP', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Reserves / short-term debt', min: 0.2, max: 3, step: 0.1, value: 0.9, format: p0 }, upd);
    function upd() {
      const L = [['Budget deficit', p1(d.value), 'above 4%', d.value > 0.04], ['Public debt', p0(b.value), 'above 70 to 80%', b.value > 0.7], ['Real growth', p1(g.value), 'below 4%', g.value < 0.04], ['Current account deficit', p1(c.value), 'above 4%', c.value > 0.04], ['Foreign debt', p0(x.value), 'above 50%', x.value > 0.5], ['Reserves / short-term debt', p0(r.value), 'below 100% (above 200% strong)', r.value < 1]], k = L.filter(z => z[3]).length;
      f.plot.innerHTML = table(['Indicator', 'Value', 'Warning if', ''], L.map(z => [z[0], z[1], z[2], z[3] ? `<b style="color:${C2}">warning</b>` : `<span style="color:${C3}">in order</span>`]));
      f.out.innerHTML = `<span>Warnings: <b>${k} of 6</b></span>`;
      explain(f.calc, [
        ['Ability to pay: the first six rows. Willingness to pay: politics, courts, earlier defaults, property rights. A sovereign cannot be forced to pay.', null],
        ['For share investors transparency, expropriation, minority rights and closed ownership are the additional risks: a country can grow well while foreigners earn nothing.', null],
      ]);
    }
    upd();
  }

  const vizFx = root => caseLab(root, 'Will the currency strengthen or weaken?', 'Decide by the theory named in the case.', [
    ['Purchasing power parity: inflation at home 6%, abroad 2%. In the long run the home currency …', 1, '', 'By about 4% a year. Works over many years, not over months.'],
    ['The current account deficit was 1% of GDP, and has suddenly risen to 7%, lastingly. The currency …', 1, '', 'A larger and lasting deficit has to be financed by foreigners, who want a cheaper currency.'],
    ['The deficit is large, but comes from investment in profitable factories. The currency …', 0, '', 'Investment-driven deficits can last longer, and the capital inflow supports the currency.'],
    ['Capital mobility: the central bank unexpectedly raises real rates. In the first days the currency …', 0, '', 'It overshoots: strengthens at once, and is then expected to weaken.'],
    ['Uncovered interest parity: the home rate is higher by 3 points. According to the theory the currency …', 1, '', 'By 3% a year. In practice it often does not happen, this is what the carry trade lives on.'],
    ['Investors abroad already hold very many of our bonds, and the government issues still more. The currency …', 1, '', 'Portfolio balance: they accept more only for a lower price or a higher yield.'],
    ['Expected riskless rate, term, credit, equity and liquidity premiums are all higher here, and money flows in. The currency for now …', 0, '', 'Hot money strengthens it, up to the point where expected weakening offsets the higher return.'],
  ], ['strengthens', 'weakens']);

  function vizArch(root) {
    const f = frame(root, 'Volatility comes in waves', 'Simulation of a model with memory: calm and stormy periods alternate.');
    const a = slider(f.ctr, { label: 'Memory α', min: 0, max: 0.95, step: 0.01, value: 0.85, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Reaction to surprise β', min: 0, max: 0.3, step: 0.01, value: 0.1, format: n2 }, upd);
    const s0 = slider(f.ctr, { label: 'Volatility today, a year', min: 0.05, max: 0.6, step: 0.01, value: 0.35, format: p0 }, upd);
    let seed = 9; button(f, 'New path', () => { seed++; upd(); });
    function upd() {
      const k = Math.min(0.99, a.value + b.value), lr = 0.0256, g = lr * (1 - k), X = [], E = [], R = rng(seed); let v = s0.value ** 2;
      for (let t = 0; t <= 60; t++) { X.push([t, Math.sqrt(v)]); E.push([t, Math.sqrt(lr + k ** t * (s0.value ** 2 - lr))]); const e = normal(R) ** 2 * v; v = g + (k - Math.min(b.value, k)) * v + Math.min(b.value, k) * e; }
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 60], label: 'Weeks from now', format: n0 }, y: { domain: [0, Math.max(0.65, ...X.map(q => q[1])) * 1.03], label: 'Volatility', format: p0 }, legend: [{ label: 'one possible path', color: C1 }, { label: 'expected', color: C4 }], series: [{ type: 'hline', value: 0.16, color: MUTED }, { type: 'line', data: X, color: C1, width: 2 }, { type: 'line', data: E, color: C4, width: 3 }] });
      const hl = k > 0 ? Math.log(0.5) / Math.log(k) : 0;
      f.out.innerHTML = `<span>Persistence α + β: <b>${n2(k)}</b></span><span>Half of the shock disappears in <b>${n1(hl)}</b> weeks</span><span>Long-run volatility: 16%</span>`;
      explain(f.calc, [
        ['Variance next period:', T`\sigma_t^2 = \gamma + \alpha\sigma_{t-1}^2 + \beta\eta_t^2`],
        ['Long-run variance is where it returns to:', T`\frac{\gamma}{1 - \alpha - \beta} = 0.16^2`],
        ['The nearer the sum is to 1, the longer the storm. (In the chart the sum is at most 0.99.)', null],
      ]);
    }
    upd();
  }

  function vizSmooth(root) {
    const f = frame(root, 'Smoothed returns: the hidden risk of property and private equity', 'What we see is a mixture of the true return and of the last observed one.');
    const l = slider(f.ctr, { label: 'Smoothing λ', min: 0, max: 0.9, step: 0.05, value: 0.6, format: n2 }, upd);
    const o = slider(f.ctr, { label: 'Observed volatility', min: 0.02, max: 0.15, step: 0.005, value: 0.06, format: p1 }, upd);
    let seed = 5; button(f, 'New path', () => { seed++; upd(); });
    function upd() {
      const L = l.value, k = Math.sqrt((1 + L) / (1 - L)), tr = o.value * k, R = rng(seed), a = [[0, 100]], b = [[0, 100]]; let p = 0.06, x = 100, y = 100;
      for (let t = 1; t <= 40; t++) { const r = 0.06 + tr * normal(R); p = (1 - L) * r + L * p; x = Math.max(1, x * (1 + r)); y *= 1 + p; a.push([t, x]); b.push([t, y]); }
      const A = [...a, ...b].map(q => q[1]);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 40], label: 'Year', format: n0 }, y: { domain: [0, Math.max(...A) * 1.06], label: 'Value', format: n0 }, legend: [{ label: 'true', color: C2 }, { label: 'reported', color: C1 }], series: [{ type: 'line', data: a, color: C2, width: 2 }, { type: 'line', data: b, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Observed volatility: <b>${p1(o.value)}</b></span><span>True volatility: <b>${p1(tr)}</b></span>`;
      explain(f.calc, [
        ['Ratio of variances:', T`\frac{1 + \lambda}{1 - \lambda} = \frac{${F(1 + L, 2)}}{${F(1 - L, 2)}} = ${F(k * k, 2)}`],
        ['True volatility:', T`${P(o.value, 1)}\cdot\sqrt{${F(k * k, 2)}} = ${P(tr, 1)}`],
        ['Without correction the optimiser would buy far too much of it: low risk, low correlation, good return.', null],
      ]);
    }
    upd();
  }

  function vizShrink(root) {
    const f = frame(root, 'Covariance matrix: how many numbers have to be estimated?', 'Sample, factor model, or a mixture of the two (shrinkage).');
    const n = slider(f.ctr, { label: 'Number of assets', min: 5, max: 200, step: 5, value: 60, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Number of factors', min: 1, max: 10, step: 1, value: 4, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Weight of the sample', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const a = n.value * (n.value - 1) / 2, b = n.value * k.value + k.value * (k.value + 1) / 2, M = Math.max(a, b), c = w.value * 0.018 + (1 - w.value) * 0.026;
      f.plot.innerHTML = bars([{ label: 'Sample: covariances', w: a / M * 100, color: C2, text: n0(a) }, { label: 'Factor model: inputs', w: b / M * 100, color: C3, text: n0(b) }]);
      f.out.innerHTML = `<span>One covariance, sample 0.018, factor model 0.026: mixture <b>${n3(c)}</b></span>`;
      explain(f.calc, [
        ['Sample covariances:', T`\frac{${n.value}\cdot ${n.value - 1}}{2} = ${a}`],
        ['Factor model: sensitivities and factor covariances.', T`${n.value}\cdot ${k.value} + \frac{${k.value}\cdot ${k.value + 1}}{2} = ${b}`],
        ['Shrinkage estimate:', T`${F(w.value, 2)}\cdot 0.018 + ${F(1 - w.value, 2)}\cdot 0.026 = ${F(c, 4)}`],
        ['The sample is unbiased but noisy, and useless if there are more assets than observations. The factor model is biased but stable. The mixture usually beats both.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3aa/cme2', level: 'III',
    kicker: 'CFA Level III · Asset Allocation',
    title: 'Capital Market Expectations, Part 2: Forecasting Asset Class Returns',
    lead: 'From the economy to concrete numbers: how much will bonds, shares, property and foreign currencies return, and how risky are they? For each asset class there is a simple building block model, whose parts can be debated one by one. That is much better than a number from the air.',
    tex: T`E(R_e) = \htmlClass{c-beta}{\tfrac{D}{P} - \%\Delta S} + \htmlClass{c-prem}{i + g} + \%\Delta PE`,
    legend: [['c-beta', 'income: dividends and buybacks'], ['c-prem', 'nominal growth of earnings']],
    story: [
      ['c2-bond', '<rect x="14" y="40" width="20" height="14" fill="currentColor"/><rect x="38" y="30" width="20" height="24" fill="currentColor" opacity=".7"/><rect x="62" y="20" width="20" height="34" fill="currentColor" opacity=".5"/><rect x="86" y="8" width="20" height="46" fill="var(--hero-accent)"/>', 'Bonds', 'Yield, premiums, countries'],
      ['c2-equity', '<path d="M12 50 L36 38 L58 42 L82 20 L108 12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 54 H108" stroke="currentColor" stroke-width="3"/>', 'Shares', 'Growth and equilibrium models'],
      ['c2-prop', '<path d="M16 54 V26 L38 12 L60 26 V54 Z" fill="currentColor" opacity=".6"/><circle cx="88" cy="32" r="18" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M80 40 L96 24 M80 24 H96 V40" stroke="var(--hero-accent)" stroke-width="3" fill="none"/>', 'Property and currencies', 'Capitalisation rate, flows'],
      ['c2-vol', '<path d="M10 32 L18 28 L24 36 L30 30 L38 8 L46 56 L54 12 L62 50 L70 26 L78 36 L86 30 L94 34 L108 32" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Risk', 'Waves, smoothing, matrices'],
    ],
    secs: [
      ['c2-theory', 'Theory', 'Theory: three families of models', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Yield to maturity</b><p>The discount rate that gives back the price of the bond.</p></div>
<div><b>Risk premium</b><p>Expected return above the riskless rate.</p></div>
<div><b>P/E, repricing</b><p>Change of the multiple that investors pay.</p></div>
<div><b>Global market portfolio</b><p>All investable assets of the world together.</p></div>
<div><b>Integrated market</b><p>Capital flows freely; the same risk has the same price.</p></div>
<div><b>Segmented market</b><p>Closed: locals hold it, risk is priced locally.</p></div>
<div><b>Capitalisation rate</b><p>Net operating income / value of the property.</p></div>
<div><b>Shrinkage</b><p>Weighted average of the sample and another estimate.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 2002 share prices had already fallen a lot from the peak of the technology bubble, but many plans still counted on 10% a year. <b>Richard Grinold</b> and <b>Kenneth Kroner</b> simply added up what a share return can consist of, and arrived at a much lower number. The method spread because it can be discussed: whoever wants 10% has to say which part it would come from. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<table class="t"><tr><th>Family</th><th>Idea</th><th>Strength and weakness</th></tr>
<tr><td>Statistical</td><td>past means, shrinkage, time series</td><td>objective; past is not future</td></tr>
<tr><td>Discounted cash flow</td><td>the return that explains the price</td><td>looks forward; good for the long run, weak in the short run</td></tr>
<tr><td>Risk premium</td><td>riskless rate + reward for each risk</td><td>transparent; premiums are uncertain</td></tr></table>
<p>To these are added surveys and expert judgement, for control.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Cash flows are reinvested at the yield.</b> Yield to maturity is the return only in this case, and if we hold the bond until maturity.</p>
<p><b>2. A changing P/E does not go on for ever.</b> The model of Grinold and Kroner has no horizon, so the repricing has to be spread over a chosen number of years.</p>
<p><b>3. The global portfolio is known.</b> In equilibrium models all premiums are measured against it.</p>
<p><b>4. Data have been corrected.</b> For smoothing, illiquidity and survivorship.</p>
</div>`],
      ['c2-bond', 'Bonds', 'Fixed-income returns, emerging countries', T`
<viz ytm>
<viz build>
<h3>What drives the term premium?</h3>
<table class="t"><tr><th>Driver</th><th>Premium higher if</th></tr>
<tr><td>Uncertainty of inflation</td><td>inflation is high, therefore uncertain</td></tr>
<tr><td>Recession hedge</td><td>bonds fall together with growth (inflation from the supply side). If demand drives inflation, bonds protect, and the premium is low.</td></tr>
<tr><td>Supply and demand</td><td>many long bonds are issued</td></tr>
<tr><td>Business cycle</td><td>bottom of the cycle, steep curve</td></tr></table>
<p><b>Credit premium.</b> With excellent ratings the spread is mainly driven by the danger of downgrade, with weak ones by default. Large spreads and a steep curve are good signs. The credit premium is often higher at short maturities.</p>
<p><b>Liquidity</b> is best for new, large, plain bonds of a well-known issuer, priced near par.</p>
<h3>Emerging market bonds</h3>
<viz em>`],
      ['c2-equity', 'Shares', 'Equity returns', T`
<viz gk>
<div class="fgrid">
<div class="fcard"><span class="flabel">Grinold and Kroner</span>$$\footnotesize E(R_e) = \frac{D}{P} - \%\Delta S + i + g + \%\Delta PE$$</div>
<div class="fcard"><span class="flabel">Gordon, for a whole market</span>$$E(R_e) = \frac{D_1}{P} + g$$</div>
</div>
<viz st>
<div class="fgrid">
<div class="fcard"><span class="flabel">Integrated market</span>$$RP_i^{G} = \rho_{i,M}\,\sigma_i\left(\frac{RP_M}{\sigma_M}\right)$$</div>
<div class="fcard"><span class="flabel">Segmented market</span>$$RP_i^{S} = \sigma_i\left(\frac{RP_i}{\sigma_i}\right)$$</div>
</div>
<div class="box warn"><b>Do not confuse.</b> Volatility comes from the market examined, correlation is needed only in the integrated case. The illiquidity premium is added to both, if there is one.</div>`],
      ['c2-prop', 'Property and currencies', 'Property and exchange rates', T`
<viz cap>
<p><b>Cycle of property.</b> Boom: rising rents, many new buildings. They are completed in the downturn, and then too many are empty. Prime buildings are less cyclical. Capitalisation rates rise with interest rates and vacancy, fall with plentiful credit and strong demand.</p>
<p><b>Premiums:</b> term (long leases), credit (tenant may not pay), equity above corporate bonds, and liquidity, estimated at 2 to 4% a year. Listed real estate companies move with shares in the short run, with property in the long run.</p>
<h3>Exchange rates</h3>
<viz fx>
<table class="t"><tr><th>Approach</th><th>What matters</th></tr>
<tr><td>Purchasing power parity</td><td>difference of inflation, long run</td></tr>
<tr><td>Current account</td><td>sustained balance, not a yearly one</td></tr>
<tr><td>Capital mobility</td><td>expected risk-adjusted return; overshooting</td></tr>
<tr><td>Portfolio balance</td><td>composition of world wealth; who is willing to hold how much</td></tr></table>`],
      ['c2-vol', 'Risk', 'Forecasting volatility; changing the portfolio', T`
<viz arch>
<viz smooth>
<viz shrink>
<h3>From forecast to weights</h3>
<table class="t"><tr><th>What do we see?</th><th>What do we change?</th></tr>
<tr><td>Trend growth rises unexpectedly</td><td>more shares, fewer long bonds</td></tr>
<tr><td>A market is opening (integration)</td><td>more of that market</td></tr>
<tr><td>Bottom of the cycle</td><td>more shares, weaker credit, cyclical sectors</td></tr>
<tr><td>End of expansion</td><td>quality, longer government bonds</td></tr>
<tr><td>Structural change in policy (tax, inflation target)</td><td>reassess; an expected rate step is already in the price</td></tr>
<tr><td>Lasting current account deficit</td><td>less of that currency, more abroad</td></tr></table>`],
      ['c2-prac', 'In practice', 'How is it done in practice? A one-page forecast', T`
<ol class="steps">
<li><b>Government bond, 10 years</b><p>Yield 2.9%, duration 8.5, horizon 10 years: near the yield. 2.9%.</p></li>
<li><b>Corporate bond</b><p>+1.4% spread, −0.4% expected loss: 3.9%.</p></li>
<li><b>Shares in Europe</b><p>3.1% + 0.4% buyback + 2.0% + 1.1% − 0.6% = 6.0%.</p></li>
<li><b>Control with equilibrium</b><p>Singer and Terhaar gives 5.4%. The two are averaged: 5.7%.</p></li>
<li><b>Property</b><p>4.8% + 1.8% = 6.6%, minus 0.7% costs. Volatility corrected from 5% to 11%.</p></li>
<li><b>Currency</b><p>Dollar: overvalued by 10% against purchasing power; 1% weakening a year.</p></li>
<li><b>Range and signature</b><p>For each number a low and a high scenario, and a sentence of reasons.</p></li>
</ol>`],
    ],
    viz: { ytm: vizYtm, build: vizBuild, em: vizEM, gk: vizGK, st: vizST, cap: vizCap, fx: vizFx, arch: vizArch, smooth: vizSmooth, shrink: vizShrink },
    qa: [
      ['When does the realised return of a bond portfolio exceed its yield to maturity?', 'If yields fall and the horizon is shorter than the Macaulay duration, because the price gain exceeds the loss on reinvestment. Also if yields rise and the horizon is longer than the duration. If the horizon equals the duration, the two effects roughly cancel. All this assumes there is no default.', ['price effect', 'reinvestment effect', 'duration vs. horizon']],
      ['Explain the elements of the Grinold–Kroner model.', 'Income return is the dividend yield minus the change in the number of shares, so buybacks add to it. Nominal earnings growth is inflation plus real growth. Repricing is the yearly change of P/E. The first two are more stable; the last is uncertain, and is zero in the long run.', ['income with buyback', 'nominal growth', 'repricing']],
      ['What does the Singer–Terhaar model assume about markets?', 'Markets are partly integrated, partly segmented. In the integrated case the premium is the product of correlation with the global portfolio, own volatility and the global Sharpe ratio. In the segmented case the correlation is 1 and the local Sharpe ratio is used. The two are weighted by the degree of integration, and an illiquidity premium is added.', ['two CAPMs', 'correlation 1', 'weighted average']],
      ['Why must smoothed returns be corrected?', 'Appraisals adapt slowly, so reported volatility and correlation are too low. An optimiser would overweight the asset. If the observed return is a weighted average of the true one and of the previous observed one, true variance is (1 + λ)/(1 − λ) times the observed.', ['appraisal', 'too low risk', 'correction']],
      ['Compare a sample and a factor-based covariance matrix.', 'The sample one is unbiased and consistent, but needs many estimates, and is unusable if there are fewer observations than assets. The factor-based one needs far fewer inputs and is more stable, but biased and inconsistent. Shrinkage takes a weighted average of the two, and generally has a smaller error.', ['unbiased but noisy', 'stable but biased', 'shrinkage']],
    ],
    probs: [
      ['Calculate the expected share return (4 points)', 'Dividend yield 2.2%, the number of shares falls by 1.0% a year, inflation 2.4%, real earnings growth 1.9%. P/E is 21, and returns to 18 in 10 years.', [
        ['Repricing', T`$$(18/21)^{1/10} - 1 = -1.53\%$$`],
        ['Income', T`$$2.2 + 1.0 = 3.2\%$$`],
        ['Together', T`$$3.2 + 4.3 - 1.53 = 5.97\%$$`]]],
      ['Calculate the premium (6 points)', 'Market K: volatility 28%, correlation with the global portfolio 0.65, integration 70%, local Sharpe ratio 0.32, illiquidity premium 0.6%. Global Sharpe ratio 0.27, riskless rate 2.5%.', [
        ['Integrated', T`$$0.65\cdot 28\%\cdot 0.27 + 0.6\% = 5.51\%$$`],
        ['Segmented', T`$$28\%\cdot 0.32 + 0.6\% = 9.56\%$$`],
        ['Weighted', T`$$0.7\cdot 5.51 + 0.3\cdot 9.56 = 6.73\%$$`],
        ['Expected return', T`$$2.5 + 6.73 = 9.23\%$$`]]],
      ['Determine and justify (3 points)', 'A bond portfolio: yield 5%, modified duration 5.7. Horizon 8 years. Yields are expected to rise by 1 point soon. Will the realised return be higher or lower than 5%?', [
        ['Macaulay duration', T`$$5.7\cdot 1.05 = 5.99\ \text{years}$$`],
        ['Comparison', 'The horizon (8 years) is longer.'],
        ['Answer', 'Higher: the gain from reinvesting at higher yields exceeds the initial price loss.']]],
      ['Property (4 points)', 'Net operating income 9 million, value 150 million, income growth 2.5%. Expected return in the long run? And if the capitalisation rate falls by 1% a year (in proportion) during the horizon?', [
        ['Capitalisation rate', T`$$9/150 = 6.0\%$$`],
        ['Long run', T`$$6.0 + 2.5 = 8.5\%$$`],
        ['With repricing', T`$$8.5 - (-1.0) = 9.5\%$$`]]],
      ['Correct the volatility (2 points)', 'Property fund: observed volatility 5%, λ = 0.7.', [
        ['Calculation', T`$$5\%\cdot\sqrt{1.7/0.3} = 5\%\cdot 2.38 = 11.9\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Matthias Adeyemi prepares forecasts for a pension fund. European shares: dividend yield 3.0%, net issue of shares 0.5% a year, inflation 2.0%, real earnings growth 1.5%, P/E falls by 0.8% a year. Market Z: volatility 25%, correlation with the global portfolio 0.6, integration 50%, local Sharpe ratio 0.36; global Sharpe ratio 0.30; riskless rate 2%; no illiquidity premium.</p><p>The property portfolio has a net operating income of 6 million and a value of 120 million; income grows by 2% a year. Its reported volatility is 4%, with λ = 0.6. Bond portfolio: yield 4%, Macaulay duration 7, horizon 3 years. A covariance matrix is needed for 80 assets, for which there are 60 monthly observations. Emerging country Y has reserves of 85% of short-term debt.</p>',
    mcq: [
      ['Expected return of European shares by Grinold and Kroner:', ['5.2%', '6.2%', '6.8%'], 0, '3.0 − 0.5 + 3.5 − 0.8.'],
      ['Risk premium of Z with full integration:', ['4.5%', '7.5%', '9.0%'], 0, '0.6·25·0.30.'],
      ['Expected return of Z by Singer and Terhaar:', ['8.75%', '6.75%', '11.0%'], 0, '2 + (4.5 + 9.0)/2.'],
      ['If the integration of Z rises, its required premium:', ['falls', 'rises', 'does not change'], 0, 'Integrated investors only demand a premium for global risk: 0.6 · 25% · 0.30 = 4.5%, whereas in a segmented market it is 25% · 0.36 = 9%. More integration moves the premium towards the lower value.'],
      ['The capitalisation rate of the property portfolio:', ['5%', '7%', '20%'], 0, 'Net operating income divided by value: 6/120 = 5%.'],
      ['The long-term expected return of property:', ['7%', '5%', '3%'], 0, 'For a property held for ever: capitalisation rate plus income growth, 5% + 2% = 7%.'],
      ['Corrected volatility of property:', ['8.0%', '6.4%', '16.0%'], 0, '√(1.6/0.4) = 2.'],
      ['If yields fall soon, the realised return of the bond portfolio over three years:', ['exceeds 4%', 'is below 4%', 'is exactly 4%'], 0, 'Horizon shorter than duration.'],
      ['The sample covariance matrix here:', ['cannot be used on its own', 'is the best choice', 'is biased'], 0, 'More assets than observations.'],
      ['The number of covariances for 80 assets:', ['3,160', '6,400', '320'], 0, '80·79/2.'],
      ['The reserves of country Y:', ['are a warning sign', 'are strong', 'say nothing about the risk'], 0, 'Below 100%.'],
      ['Purchasing power parity helps to forecast exchange rates mainly:', ['in the long run', 'in the next weeks', 'after an interest rate decision'], 0, 'Prices of goods adjust slowly. Over weeks and months capital flows and interest rates dominate.'],
    ],
    sum: {
      formulas: [['share return', T`$\frac{D}{P} - \%\Delta S + i + g + \%\Delta PE$`, 'buyback: ΔS negative, adds'], ['integrated premium', T`$\rho\,\sigma_i\cdot SR_M$`, '+ illiquidity'], ['segmented premium', T`$\sigma_i\cdot SR_i$`, 'correlation 1'], ['property', 'cap rate + NOI growth − change of cap rate', ''], ['true variance', T`$\frac{1+\lambda}{1-\lambda}\cdot$ observed`, 'smoothing'], ['volatility over time', T`$\gamma + \alpha\sigma_{t-1}^2 + \beta\eta_t^2$`, 'α + β < 1']],
      mistakes: [['Buyback subtracted.', '−(−1%) = +1%.'], ['Correlation used in the segmented case.', 'It is 1.'], ['The whole spread is a premium.', 'Expected loss has to be deducted.'], ['Reported volatility of property used.', 'Corrected for smoothing.']],
      terms: [['build-up model', 'riskless rate + premiums'], ['overshooting', 'exchange rate first moves too far'], ['consistency (estimator)', 'converges to the true value with more data'], ['downgrade bias', 'excellent ratings can only fall'], ['volatility clustering', 'storms and calm in waves'], ['net issue', 'new shares minus buybacks']],
      goals: [['Expectations for bonds, risks of emerging countries', '<a href="#c2-bond">Part 1</a>, T1, P3'], ['Expectations for shares', '<a href="#c2-equity">Part 2</a>, T2–T3, P1–P2'], ['Property and exchange rates', '<a href="#c2-prop">Part 3</a>, P4'], ['Volatility, changes of weights', '<a href="#c2-vol">Part 4</a>, T4–T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3aa/cme1">Part 1: Framework and Macro</a>. Next: <a href="#/cfa3aa/overview">Overview of Asset Allocation</a>.',
    },
    defs: { R: ['Expected return of shares', ''], D: ['Dividend yield', 'Dividend / price. 1: next year’s.'], S: ['Change of the number of shares', 'Negative for buybacks.'], i: ['Expected inflation', ''], g: ['Growth of earnings', 'Real in the Grinold–Kroner model, nominal in the Gordon model.'], P: ['Change of the price/earnings ratio', 'Repricing.'], rp: ['Risk premium', 'G: integrated, S: segmented, M: global market.'], s: ['Volatility', 'i: market examined, M: global portfolio, t: period.'], r: ['Correlation with the global portfolio', ''], c: ['Constant', 'With it long-run variance is γ/(1 − α − β).'], a: ['Weight of last variance', 'Memory.'], b: ['Weight of the last surprise', ''], e: ['Surprise', 'Unexpected part of the return.'], l: ['Smoothing parameter', 'Weight of the last reported return.'] },
    symbols: [['E(R_e)', 'R'], ['E(R)', 'R'], [T`\frac{D}{P}`, 'D'], [T`\frac{D_1}{P}`, 'D'], [T`\%\Delta S`, 'S'], [T`\%\Delta PE`, 'P'], ['i', 'i'], ['g', 'g'], ['RP_i^{G}', 'rp'], ['RP_i^{S}', 'rp'], ['RP_M', 'rp'], ['RP_i', 'rp'], [T`\rho_{i,M}`, 'r'], [T`\sigma_i`, 's'], [T`\sigma_M`, 's'], [T`\sigma_t^2`, 's'], [T`\sigma_{t-1}^2`, 's'], [T`\gamma`, 'c'], [T`\alpha`, 'a'], [T`\beta`, 'b'], [T`\eta_t^2`, 'e'], [T`\lambda`, 'l']],
    terms: [['carry trade', 'Borrowing in a low-yield currency, investing in a high-yield one.'], ['Hot money', 'Short-term capital seeking higher yields.'], ['Listed real estate companies', 'Companies on the exchange that own property (REITs).'], ['expropriation', 'Seizure of property by the state.'], ['Macaulay duration', 'Average time of the payments of a bond.'], ['vacancy', 'Proportion of empty space.'], ['appraisals', 'Estimates of value by an expert, without a sale.']],
  });
})();
